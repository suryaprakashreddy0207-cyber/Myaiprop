import { createFileRoute } from "@tanstack/react-router";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

type TranscribeBody = {
  audioDataUrl?: string;
  language?: string;
};

let cachedKey = "";
let cachedV1Beta: GoogleGenAI | null = null;
let cachedStandard: GoogleGenAI | null = null;

function getCachedTranscribeClients(apiKey: string) {
  if (cachedKey !== apiKey || !cachedV1Beta || !cachedStandard) {
    cachedKey = apiKey;
    cachedV1Beta = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
    cachedStandard = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return { v1Beta: cachedV1Beta, standard: cachedStandard };
}

function normalizeAudioMime(rawMime?: string): string {
  const clean = (rawMime || "").split(";")[0]?.trim().toLowerCase();
  if (!clean) return "audio/webm";
  if (clean === "audio/x-m4a" || clean === "audio/m4a") return "audio/mp4";
  if (clean === "audio/wave" || clean === "audio/x-wav") return "audio/wav";
  return clean;
}

function raceWithTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  promise.catch(() => {});
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timeout`)), ms);
    }),
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

export const Route = createFileRoute("/api/transcribe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const apiKey = process.env.GEMINI_API_KEY?.trim();
          if (!apiKey) {
            return new Response(
              JSON.stringify({
                error:
                  "Voice transcription requires GEMINI_API_KEY in your hosting environment variables.",
                transcript: "",
                success: false,
              }),
              { status: 503, headers: { "content-type": "application/json" } },
            );
          }

          const body = (await request.json()) as TranscribeBody;
          if (!body?.audioDataUrl) {
            return new Response(
              JSON.stringify({ error: "Missing audioDataUrl", transcript: "" }),
              { status: 400, headers: { "content-type": "application/json" } },
            );
          }

          let mimeType = "audio/webm";
          let base64Data = body.audioDataUrl;

          if (body.audioDataUrl.startsWith("data:")) {
            const commaIdx = body.audioDataUrl.indexOf(",");
            if (commaIdx !== -1) {
              const header = body.audioDataUrl.slice(5, commaIdx);
              base64Data = body.audioDataUrl.slice(commaIdx + 1);
              mimeType = normalizeAudioMime(header);
            }
          }

          if (!base64Data || base64Data.length < 220) {
            return new Response(
              JSON.stringify({ transcript: "", success: false, reason: "audio buffer too short" }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          const targetLang = body.language || "en-US";
          // Ultra-short prompt minimizes input tokenization latency for near-instant STT
          const prompt = `Transcribe verbatim (${targetLang}). Return ONLY spoken words. Empty if silence.`;

          let transcript = "";

          const {
            isGeminiModelOnCooldown,
            isGeminiQuotaOrRateLimitError,
            markGeminiModelQuotaHit,
            formatGeminiQuotaErrorMessage,
          } = await import("@/lib/ai-providers.server");

          const clients = getCachedTranscribeClients(apiKey);
          const aiV1Beta = clients.v1Beta;
          const ai = clients.standard;

          let quotaHit = false;
          let lastQuotaErr: unknown = null;

          // Race all available fast neural transcribers in parallel — first non-empty result wins
          const racers: Array<Promise<string>> = [];
          if (!isGeminiModelOnCooldown("gemini-3.5-flash-lite")) {
            racers.push(
              raceWithTimeout(
                ai.models
                  .generateContent({
                    model: "gemini-3.5-flash-lite",
                    contents: [
                      {
                        role: "user",
                        parts: [
                          { inlineData: { data: base64Data, mimeType } },
                          { text: prompt },
                        ],
                      },
                    ],
                    config: {
                      temperature: 0,
                      maxOutputTokens: 80,
                    },
                  })
                  .then((r) => {
                    const t = (r.text || "").trim();
                    if (!t) throw new Error("Empty flash-lite transcript");
                    return t;
                  }),
                2200,
                "flash-lite",
              ).catch((err) => {
                if (isGeminiQuotaOrRateLimitError(err)) {
                  quotaHit = true;
                  lastQuotaErr = err;
                  markGeminiModelQuotaHit("gemini-3.5-flash-lite", err);
                }
                throw err;
              }),
            );
          }

          if (!isGeminiModelOnCooldown("gemini-3.5-transcribe")) {
            racers.push(
              raceWithTimeout(
                aiV1Beta.interactions
                  .create({
                    model: "gemini-3.5-transcribe",
                    input: [
                      { type: "audio", data: base64Data, mime_type: mimeType },
                      { type: "text", text: prompt },
                    ],
                    store: false,
                  })
                  .then((interaction) => {
                    const t = (interaction.output_text || "").trim();
                    if (!t) throw new Error("Empty transcribe output");
                    return t;
                  }),
                2200,
                "gemini-3.5-transcribe",
              ).catch((err) => {
                if (isGeminiQuotaOrRateLimitError(err)) {
                  quotaHit = true;
                  lastQuotaErr = err;
                  markGeminiModelQuotaHit("gemini-3.5-transcribe", err);
                }
                throw err;
              }),
            );
          }

          if (racers.length > 0) {
            try {
              transcript = await Promise.any(racers);
            } catch {
              // Fast racers timed out or returned empty
            }
          }

          // Optional fast fallback only if not on quota cooldown
          if (!transcript && !isGeminiModelOnCooldown("gemini-4-hydrogen")) {
            try {
              const response = await raceWithTimeout(
                ai.models.generateContent({
                  model: "gemini-4-hydrogen",
                  contents: [
                    {
                      role: "user",
                      parts: [
                        { inlineData: { data: base64Data, mimeType } },
                        { text: prompt },
                      ],
                    },
                  ],
                  config: {
                    temperature: 0,
                    maxOutputTokens: 80,
                    thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
                  },
                }),
                1800,
                "gemini-4-hydrogen",
              );
              if (response.text?.trim()) {
                transcript = response.text.trim();
              }
            } catch (err) {
              if (isGeminiQuotaOrRateLimitError(err)) {
                quotaHit = true;
                lastQuotaErr = err;
                markGeminiModelQuotaHit("gemini-4-hydrogen", err);
              }
            }
          }

          if (!transcript && quotaHit) {
            return new Response(
              JSON.stringify({
                error: formatGeminiQuotaErrorMessage(lastQuotaErr),
                transcript: "",
                success: false,
              }),
              { status: 429, headers: { "content-type": "application/json" } },
            );
          }

          transcript = transcript
            .replace(/^["'`]+|["'`]+$/g, "")
            .replace(/^(transcription|transcript|spoken words):\s*/i, "")
            .trim();

          return new Response(
            JSON.stringify({
              transcript,
              success: Boolean(transcript),
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        } catch (err: any) {
          return new Response(
            JSON.stringify({ error: err?.message || "Failed to transcribe", transcript: "" }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
