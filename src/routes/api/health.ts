import { createFileRoute } from "@tanstack/react-router";
import { resolvedFirebaseConfig } from "@/lib/firebase";
import { isFirebaseAdminConfigured } from "@/lib/firebase-admin.server";

function buildHealthPayload() {
  return {
    ok: true,
    status: "healthy",
    service: "mygen",
    runtime: "node",
    nodeVersion: process.version,
    port: Number(process.env.PORT || process.env.NITRO_PORT || 3000),
    cloudRun: {
      service: process.env.K_SERVICE || null,
      revision: process.env.K_REVISION || null,
    },
    services: {
      aiConfigured: Boolean(
        process.env.GEMINI_API_KEY?.trim() ||
          process.env.OPENROUTER_API_KEY?.trim() ||
          process.env.OPENAI_API_KEY?.trim() ||
          process.env.ANTHROPIC_API_KEY?.trim(),
      ),
      openrouterConfigured: Boolean(process.env.OPENROUTER_API_KEY?.trim()),
      firebaseClientConfigured: Boolean(
        resolvedFirebaseConfig.apiKey && resolvedFirebaseConfig.projectId,
      ),
      firebaseAdminConfigured: isFirebaseAdminConfigured(),
      supabaseConfigured: Boolean(
        (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL)?.trim() &&
          (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY)?.trim(),
      ),
    },
    timestamp: new Date().toISOString(),
  };
}

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () => {
        return new Response(JSON.stringify(buildHealthPayload()), {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
          },
        });
      },
      HEAD: async () => {
        return new Response(null, {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});
