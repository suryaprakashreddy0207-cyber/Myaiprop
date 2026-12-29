import { createFileRoute } from "@tanstack/react-router";
import {
  clearMyGenCollection,
  createMyGenCollection,
  createMyGenDoc,
  deleteMyGenDoc,
  ensureMyGenDatabaseForProject,
  listMyGenDocs,
  updateMyGenDoc,
} from "@/lib/mygen-db.server";

const CORS_HEADERS = {
  "content-type": "application/json",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS",
  "access-control-allow-headers": "content-type,authorization,x-mygen-db-key",
};

function jsonRes(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: CORS_HEADERS });
}

export const Route = createFileRoute("/api/mygen-db/records")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),

      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const dbId = url.searchParams.get("dbId") || undefined;
          const projectId = url.searchParams.get("projectId") || undefined;
          const projectName = url.searchParams.get("projectName") || "MyGen App";
          const collection = url.searchParams.get("collection") || "users";
          if (!dbId && !projectId) {
            return jsonRes({ error: "Provide dbId or projectId" }, 400);
          }
          const dbInfo = ensureMyGenDatabaseForProject({ dbId, projectId, projectName });
          const documents = listMyGenDocs(dbInfo.dbId, collection);
          return jsonRes({ ok: true, database: dbInfo, collection, documents });
        } catch (err: any) {
          return jsonRes({ error: err?.message || "Failed to load records" }, 400);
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
          if (body.action === "create_collection" && typeof body.collection === "string") {
            const collections = createMyGenCollection(dbInfo.dbId, body.collection);
            return jsonRes({ ok: true, dbId: dbInfo.dbId, collections }, 201);
          }
          const collection = String(body.collection || "items");
          const data = body.data && typeof body.data === "object" ? body.data : {};
          const doc = createMyGenDoc(dbInfo.dbId, collection, data);
          return jsonRes({ ok: true, dbId: dbInfo.dbId, collection, document: doc }, 201);
        } catch (err: any) {
          return jsonRes({ error: err?.message || "Failed to create record" }, 400);
        }
      },

      PATCH: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as Record<string, any>;
          const dbId = typeof body.dbId === "string" ? body.dbId.trim() : undefined;
          const projectId = typeof body.projectId === "string" ? body.projectId.trim() : undefined;
          const id = typeof body.id === "string" ? body.id.trim() : "";
          const collection = String(body.collection || "items");
          if ((!dbId && !projectId) || !id) {
            return jsonRes({ error: "Provide dbId/projectId and document id" }, 400);
          }
          const dbInfo = ensureMyGenDatabaseForProject({ dbId, projectId });
          const updated = updateMyGenDoc(
            dbInfo.dbId,
            collection,
            id,
            body.data && typeof body.data === "object" ? body.data : {},
          );
          if (!updated) return jsonRes({ error: "Record not found" }, 404);
          return jsonRes({ ok: true, dbId: dbInfo.dbId, collection, document: updated });
        } catch (err: any) {
          return jsonRes({ error: err?.message || "Failed to update record" }, 400);
        }
      },

      DELETE: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as Record<string, any>;
          const dbId = typeof body.dbId === "string" ? body.dbId.trim() : undefined;
          const projectId = typeof body.projectId === "string" ? body.projectId.trim() : undefined;
          const collection = String(body.collection || "items");
          if (!dbId && !projectId) {
            return jsonRes({ error: "Provide dbId or projectId" }, 400);
          }
          const dbInfo = ensureMyGenDatabaseForProject({ dbId, projectId });
          if (body.clearAll === true) {
            const removed = clearMyGenCollection(dbInfo.dbId, collection);
            return jsonRes({ ok: true, dbId: dbInfo.dbId, removed });
          }
          const id = typeof body.id === "string" ? body.id.trim() : "";
          if (!id) return jsonRes({ error: "Document id is required" }, 400);
          const deleted = deleteMyGenDoc(dbInfo.dbId, collection, id);
          if (!deleted) return jsonRes({ error: "Record not found" }, 404);
          return jsonRes({ ok: true, deleted: true, id });
        } catch (err: any) {
          return jsonRes({ error: err?.message || "Failed to delete record" }, 400);
        }
      },
    },
  },
});
