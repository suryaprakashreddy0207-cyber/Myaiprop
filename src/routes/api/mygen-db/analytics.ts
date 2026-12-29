import { createFileRoute } from "@tanstack/react-router";
import {
  ensureMyGenDatabaseForProject,
  getMyGenAppAnalytics,
  recordMyGenAppEvent,
  updateMyGenAppSettings,
} from "@/lib/mygen-db.server";

const CORS_HEADERS = {
  "content-type": "application/json",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PATCH,OPTIONS",
  "access-control-allow-headers": "content-type,authorization,x-mygen-db-key",
};

function jsonRes(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: CORS_HEADERS });
}

function detectCountry(request: Request, provided?: string): string {
  if (provided && provided.trim() && provided.trim().toLowerCase() !== "unknown") {
    return provided.trim().slice(0, 60);
  }
  const headerCountry =
    request.headers.get("cf-ipcountry") ||
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("x-appengine-country") ||
    request.headers.get("x-geo-country") ||
    "";
  if (headerCountry && headerCountry !== "XX") {
    return headerCountry.trim().toUpperCase().slice(0, 60);
  }
  return "Unknown";
}

export const Route = createFileRoute("/api/mygen-db/analytics")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),

      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const dbId = url.searchParams.get("dbId") || undefined;
          const projectId = url.searchParams.get("projectId") || undefined;
          const projectName = url.searchParams.get("projectName") || "MyGen App";
          if (!dbId && !projectId) {
            return jsonRes({ error: "Provide dbId or projectId" }, 400);
          }
          const dbInfo = ensureMyGenDatabaseForProject({ dbId, projectId, projectName });
          const analytics = getMyGenAppAnalytics(dbInfo.dbId);
          return jsonRes({ ok: true, database: dbInfo, analytics });
        } catch (err: any) {
          return jsonRes({ error: err?.message || "Failed to load app analytics" }, 500);
        }
      },

      POST: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as Record<string, any>;
          const dbId = typeof body.dbId === "string" ? body.dbId.trim() : undefined;
          const projectId = typeof body.projectId === "string" ? body.projectId.trim() : undefined;
          if (!dbId && !projectId) {
            return jsonRes({ error: "Provide dbId or projectId" }, 400);
          }
          const dbInfo = ensureMyGenDatabaseForProject({
            dbId,
            projectId,
            projectName: typeof body.projectName === "string" ? body.projectName : "MyGen App",
          });
          const typeRaw = String(body.type || "visit");
          const allowedTypes = new Set(["visit", "login", "message", "order", "custom"]);
          if (!allowedTypes.has(typeRaw)) {
            return jsonRes({ error: "Invalid event type" }, 400);
          }
          const saved = recordMyGenAppEvent(dbInfo.dbId, {
            type: typeRaw as "visit" | "login" | "message" | "order" | "custom",
            userEmail: body.userEmail || body.email,
            userName: body.userName || body.name,
            userPhoto: body.userPhoto || body.photoURL,
            provider: body.provider,
            text: body.text,
            amount: body.amount,
            currency: body.currency,
            item: body.item,
            country: detectCountry(request, typeof body.country === "string" ? body.country : undefined),
            device: typeof body.device === "string" ? body.device : undefined,
            userAgent: request.headers.get("user-agent") || "",
            meta: body.meta && typeof body.meta === "object" ? body.meta : undefined,
          });
          const analytics = getMyGenAppAnalytics(dbInfo.dbId);
          return jsonRes({ ok: true, dbId: dbInfo.dbId, event: saved, analytics }, 201);
        } catch (err: any) {
          return jsonRes({ error: err?.message || "Failed to record app event" }, 400);
        }
      },

      PATCH: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as Record<string, any>;
          const dbId = typeof body.dbId === "string" ? body.dbId.trim() : undefined;
          const projectId = typeof body.projectId === "string" ? body.projectId.trim() : undefined;
          if (!dbId && !projectId) {
            return jsonRes({ error: "Provide dbId or projectId" }, 400);
          }
          const dbInfo = ensureMyGenDatabaseForProject({
            dbId,
            projectId,
            projectName: typeof body.projectName === "string" ? body.projectName : "MyGen App",
          });
          const settings = updateMyGenAppSettings(dbInfo.dbId, body.settings || body);
          return jsonRes({ ok: true, dbId: dbInfo.dbId, settings });
        } catch (err: any) {
          return jsonRes({ error: err?.message || "Failed to update app settings" }, 400);
        }
      },
    },
  },
});
