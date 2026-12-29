import fs from "node:fs";
import path from "node:path";
import { createFileRoute } from "@tanstack/react-router";

export const MYCROFT_VOICES = [
  {
    id: "alan",
    name: "Alan",
    style: "British Classic",
    mimicVoice: "en_UK/apope_low",
    espeakVoice: "en-gb",
    pitch: 48,
    speed: 162,
  },
  {
    id: "apope",
    name: "Apope",
    style: "Warm Studio",
    mimicVoice: "en_UK/apope_low",
    espeakVoice: "en-gb-x-rp",
    pitch: 44,
    speed: 158,
  },
  {
    id: "kusal",
    name: "Kusal",
    style: "Clear Neutral",
    mimicVoice: "en_US/vctk_low#p251",
    espeakVoice: "en-us",
    pitch: 50,
    speed: 166,
  },
  {
    id: "ljs",
    name: "LJSpeech",
    style: "Soft & Bright",
    mimicVoice: "en_US/ljspeech_low",
    espeakVoice: "en-us+f3",
    pitch: 60,
    speed: 168,
  },
  {
    id: "awb",
    name: "AWB",
    style: "Calm Scottish",
    mimicVoice: "en_UK/apope_low",
    espeakVoice: "en-gb-scotland",
    pitch: 46,
    speed: 160,
  },
] as const;

export type MycroftVoiceMeta = (typeof MYCROFT_VOICES)[number];

type MycroftRequestBody =
  | { action: "config" }
  | {
      action: "tts";
      text: string;
      voiceId?: string;
      speed?: number;
      pitch?: number;
    };

type CachedWavEntry = {
  provider: "mycroft-tts";
  engine: "mimic3" | "espeak-ng";
  voiceId: string;
  voiceName: string;
  mimeType: "audio/wav";
  audioDataUrl: string;
};

const TTS_CACHE_MAX = 60;
const ttsCache = new Map<string, CachedWavEntry>();

let cachedWasmBinary: Uint8Array | null = null;
let cachedEspeakFactory: ((opts: Record<string, unknown>) => Promise<any>) | null = null;
let synthCounter = 0;

function getCached(key: string): CachedWavEntry | undefined {
  const hit = ttsCache.get(key);
  if (!hit) return undefined;
  ttsCache.delete(key);
  ttsCache.set(key, hit);
  return hit;
}

function setCached(key: string, entry: CachedWavEntry): void {
  if (ttsCache.size >= TTS_CACHE_MAX) {
    const oldest = ttsCache.keys().next().value;
    if (oldest) ttsCache.delete(oldest);
  }
  ttsCache.set(key, entry);
}

export function cleanMycroftSpeechText(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/#+\s+/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[^\w\s.,!?;:'"()-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 600);
}

async function loadEspeakFactory() {
  if (!cachedEspeakFactory) {
    const mod = await import("espeak-ng");
    cachedEspeakFactory = mod.default as (opts: Record<string, unknown>) => Promise<any>;
  }
  if (!cachedWasmBinary) {
    const candidates = [
      path.resolve(process.cwd(), "node_modules/espeak-ng/dist/espeak-ng.wasm"),
      path.resolve(process.cwd(), ".output/server/node_modules/espeak-ng/dist/espeak-ng.wasm"),
    ];
    for (const candidate of candidates) {
      try {
        if (fs.existsSync(candidate)) {
          const buf = fs.readFileSync(candidate);
          cachedWasmBinary = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
          break;
        }
      } catch {
        // continue checking fallback path
      }
    }
  }
  return { factory: cachedEspeakFactory, wasmBinary: cachedWasmBinary };
}

async function synthesizeWithMimic3Server(params: {
  baseUrl: string;
  voice: MycroftVoiceMeta;
  text: string;
}): Promise<Buffer | null> {
  const cleanBase = params.baseUrl.replace(/\/+$/, "");
  const endpoints = [
    `${cleanBase}/api/tts?voice=${encodeURIComponent(params.voice.mimicVoice)}&text=${encodeURIComponent(params.text)}`,
    `${cleanBase}/process?INPUT_TEXT=${encodeURIComponent(params.text)}&VOICE=${encodeURIComponent(params.voice.mimicVoice)}&INPUT_TYPE=TEXT&OUTPUT_TYPE=AUDIO&AUDIO=WAVE`,
  ];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        method: "GET",
        signal: AbortSignal.timeout(4500),
        headers: { Accept: "audio/wav" },
      });
      if (!res.ok) continue;
      const arr = await res.arrayBuffer();
      if (arr.byteLength > 100) {
        return Buffer.from(arr);
      }
    } catch {
      // try next Mimic 3 endpoint format
    }
  }
  return null;
}

export async function synthesizeMycroftWav(params: {
  text: string;
  voiceId?: string;
  speed?: number;
  pitch?: number;
}): Promise<{ ok: true; entry: CachedWavEntry } | { ok: false; error: string }> {
  const cleanText = cleanMycroftSpeechText(params.text || "");
  if (!cleanText) {
    return { ok: false, error: "Empty speech text" };
  }

  const voice =
    MYCROFT_VOICES.find((v) => v.id === params.voiceId) || MYCROFT_VOICES[0];
  const speed = Math.min(260, Math.max(100, Math.round(params.speed ?? voice.speed)));
  const pitch = Math.min(99, Math.max(10, Math.round(params.pitch ?? voice.pitch)));

  const cacheKey = `${voice.id}:${speed}:${pitch}::${cleanText}`;
  const canCache = cleanText.length <= 200;
  if (canCache) {
    const cached = getCached(cacheKey);
    if (cached) {
      return { ok: true, entry: cached };
    }
  }

  // 1. Optional self-hosted Mycroft Mimic 3 HTTP server when configured
  const mimic3Url =
    process.env.MYCROFT_TTS_URL?.trim() || process.env.MIMIC3_URL?.trim() || "";
  if (mimic3Url) {
    const mimicBuf = await synthesizeWithMimic3Server({
      baseUrl: mimic3Url,
      voice,
      text: cleanText,
    });
    if (mimicBuf) {
      const entry: CachedWavEntry = {
        provider: "mycroft-tts",
        engine: "mimic3",
        voiceId: voice.id,
        voiceName: voice.name,
        mimeType: "audio/wav",
        audioDataUrl: `data:audio/wav;base64,${mimicBuf.toString("base64")}`,
      };
      if (canCache) setCached(cacheKey, entry);
      return { ok: true, entry };
    }
  }

  // 2. Built-in self-hosted Mycroft TTS engine (open-source eSpeak-NG WASM, zero external AI APIs)
  try {
    const { factory, wasmBinary } = await loadEspeakFactory();
    const outPath = `/tmp/mycroft-${++synthCounter}-${Date.now()}.wav`;
    const instance = await factory({
      ...(wasmBinary ? { wasmBinary: wasmBinary.slice() } : {}),
      arguments: [
        "-v",
        voice.espeakVoice,
        "-s",
        String(speed),
        "-p",
        String(pitch),
        "-a",
        "140",
        "-w",
        outPath,
        cleanText,
      ],
      print: () => {},
      printErr: () => {},
    });

    const wavBytes = instance.FS.readFile(outPath) as Uint8Array;
    try {
      instance.FS.unlink(outPath);
    } catch {
      // ignore virtual FS cleanup
    }

    if (!wavBytes || wavBytes.byteLength < 64) {
      return { ok: false, error: "Mycroft TTS produced empty audio" };
    }

    const base64 = Buffer.from(
      wavBytes.buffer,
      wavBytes.byteOffset,
      wavBytes.byteLength,
    ).toString("base64");

    const entry: CachedWavEntry = {
      provider: "mycroft-tts",
      engine: "espeak-ng",
      voiceId: voice.id,
      voiceName: voice.name,
      mimeType: "audio/wav",
      audioDataUrl: `data:audio/wav;base64,${base64}`,
    };
    if (canCache) setCached(cacheKey, entry);
    return { ok: true, entry };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Mycroft TTS synthesis failed",
    };
  }
}

export const Route = createFileRoute("/api/mycroft-tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as MycroftRequestBody;
          const mimic3Configured = Boolean(
            process.env.MYCROFT_TTS_URL?.trim() || process.env.MIMIC3_URL?.trim(),
          );

          if (!body || body.action === "config") {
            return new Response(
              JSON.stringify({
                ok: true,
                provider: "mycroft-tts",
                mimic3Configured,
                builtInEngine: "espeak-ng",
                defaultVoiceId: MYCROFT_VOICES[0].id,
                voices: MYCROFT_VOICES.map(({ id, name, style }) => ({
                  id,
                  name,
                  style,
                })),
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          if (body.action === "tts") {
            const result = await synthesizeMycroftWav({
              text: body.text,
              voiceId: body.voiceId,
              speed: body.speed,
              pitch: body.pitch,
            });
            if (result.ok) {
              return new Response(
                JSON.stringify({ ok: true, ...result.entry }),
                { status: 200, headers: { "content-type": "application/json" } },
              );
            }
            return new Response(
              JSON.stringify({
                ok: false,
                provider: "mycroft-tts",
                error: result.error,
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          return new Response(
            JSON.stringify({ ok: false, error: "Unsupported action" }),
            { status: 400, headers: { "content-type": "application/json" } },
          );
        } catch (err) {
          return new Response(
            JSON.stringify({
              ok: false,
              provider: "mycroft-tts",
              error: err instanceof Error ? err.message : "Mycroft TTS error",
            }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
