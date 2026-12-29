import { createFileRoute } from "@tanstack/react-router";
import {
  generateImaginationImage,
  generateImaginationVideo,
} from "@/lib/imagination-media.server";

type GenerateRequest = {
  mode?: "video" | "image";
  prompt?: string;
  aspectRatio?: "16:9" | "9:16" | "1:1";
  style?: string;
  model?: string;
};

export const Route = createFileRoute("/api/imagination/generate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as GenerateRequest;
          const mode = body.mode === "image" ? "image" : "video";
          const rawPrompt = String(body.prompt || "").trim();
          const aspectRatio =
            body.aspectRatio === "9:16" || body.aspectRatio === "1:1" ? body.aspectRatio : "16:9";
          const style = String(body.style || "").trim();

          if (!rawPrompt) {
            return new Response(
              JSON.stringify({ ok: false, error: "Please enter a prompt first." }),
              { status: 400, headers: { "content-type": "application/json" } },
            );
          }

          if (mode === "video") {
            const result = await generateImaginationVideo({
              prompt: rawPrompt,
              style,
              model: body.model,
            });
            if (!result.ok) {
              return new Response(
                JSON.stringify({
                  ok: false,
                  modelUsed: result.modelUsed,
                  ...(result.missingSecret ? { missingSecret: result.missingSecret } : {}),
                  error: result.error,
                }),
                { status: result.status, headers: { "content-type": "application/json" } },
              );
            }

            return new Response(
              JSON.stringify({
                ok: true,
                mode: "video",
                mediaUrl: result.mediaUrl,
                mimeType: result.mimeType,
                modelUsed: result.modelUsed,
                prompt: rawPrompt,
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          const img = await generateImaginationImage({
            prompt: rawPrompt,
            aspectRatio,
            style: style || undefined,
            model: body.model,
          });

          return new Response(
            JSON.stringify({
              ok: true,
              mode: "image",
              mediaUrl: img.mediaUrl,
              mimeType: img.mimeType,
              modelUsed: img.engineLabel || img.modelUsed,
              prompt: rawPrompt,
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        } catch (err) {
          const message = err instanceof Error ? err.message : "Imagination generation failed";
          return new Response(
            JSON.stringify({ ok: false, error: message }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
