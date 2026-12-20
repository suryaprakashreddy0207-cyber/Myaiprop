import { createFileRoute } from "@tanstack/react-router";
import {
  getMyGenDatabaseInfo,
  provisionMyGenDatabase,
} from "@/lib/mygen-db.server";

export const Route = createFileRoute("/api/mygen-db/provision")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const dbId = url.searchParams.get("dbId") || undefined;
          const projectId = url.searchParams.get("projectId") || undefined;
          if (!dbId && !projectId) {
            return new Response(
              JSON.stringify({ error: "Provide dbId or projectId" }),
              { status: 400, headers: { "content-type": "application/json" } },
            );
          }
          const info = getMyGenDatabaseInfo({ dbId, projectId });
          if (!info) {
            return new Response(
              JSON.stringify({ error: "MyGen Database not found", exists: false }),
              { status: 404, headers: { "content-type": "application/json" } },
            );
          }
          return new Response(JSON.stringify({ exists: true, database: info }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        } catch (err: any) {
          return new Response(
            JSON.stringify({ error: err?.message || "Failed to read database metadata" }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },

      POST: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as {
            projectId?: string;
            projectName?: string;
            ownerId?: string;
            tables?: string[];
            rotateKey?: boolean;
          };
          const projectId = String(body.projectId || "").trim();
          if (!projectId) {
            return new Response(
              JSON.stringify({ error: "projectId is required" }),
              { status: 400, headers: { "content-type": "application/json" } },
            );
          }
          const result = provisionMyGenDatabase({
            projectId,
            projectName: body.projectName || "MyGen App",
            ownerId: body.ownerId,
            tables: Array.isArray(body.tables) ? body.tables : undefined,
            rotateKey: Boolean(body.rotateKey),
          });
          return new Response(
            JSON.stringify({
              ok: true,
              database: result,
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        } catch (err: any) {
          return new Response(
            JSON.stringify({ error: err?.message || "Failed to provision MyGen Database" }),
            { status: 400, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
