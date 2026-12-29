import { createFileRoute } from "@tanstack/react-router";
import { MYCROFT_VOICES, synthesizeMycroftWav } from "@/routes/api/mycroft-tts";

type LegacyVoiceRequestBody =
  | { action: "config" }
  | { action: "tts"; text: string; voiceId?: string }
  | { action: "stt" };

export const Route = createFileRoute("/api/elevenlabs-voice")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as LegacyVoiceRequestBody;

          if (!body || body.action === "config") {
            return new Response(
              JSON.stringify({
                ok: true,
                provider: "mycroft-tts",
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
            JSON.stringify({
              ok: false,
              transcript: "",
              provider: "browser-stt",
            }),
            { status: 200, headers: { "content-type": "application/json" } },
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
