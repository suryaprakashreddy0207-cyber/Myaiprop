import { createFileRoute } from "@tanstack/react-router";
import {
  createMyGenDoc,
  deleteMyGenDoc,
  getMyGenDatabaseInfo,
  listMyGenDocs,
  updateMyGenDoc,
  verifyMyGenDatabaseKey,
} from "@/lib/mygen-db.server";

function extractApiKey(request: Request): string | null {
  const headerKey = request.headers.get("x-mygen-db-key");
  if (headerKey?.trim()) return headerKey.trim();
  const authHeader = request.headers.get("authorization");
  if (authHeader?.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

const CORS_HEADERS = {
  "content-type": "application/json",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
  "access-control-allow-headers": "content-type,authorization,x-mygen-db-key",
};

function jsonRes(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: CORS_HEADERS });
}

export const Route = createFileRoute("/api/mygen-db/$dbId")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),

      GET: async ({ params, request }) => {
        const { dbId } = params;
        const info = getMyGenDatabaseInfo({ dbId });
        if (!info) return jsonRes({ error: "Database not found" }, 404);

        const key = extractApiKey(request);
        if (!verifyMyGenDatabaseKey(dbId, key)) {
          return jsonRes({ error: "Unauthorized: valid MyGen Database API key required" }, 401);
        }

        const url = new URL(request.url);
        const collection = url.searchParams.get("collection");
        if (!collection) {
          return jsonRes({ database: info });
        }
        try {
          const docs = listMyGenDocs(dbId, collection);
          return jsonRes({ collection, documents: docs });
        } catch (err: any) {
          return jsonRes({ error: err?.message || "Invalid collection" }, 400);
        }
      },

      POST: async ({ params, request }) => {
        const { dbId } = params;
        if (!verifyMyGenDatabaseKey(dbId, extractApiKey(request))) {
          return jsonRes({ error: "Unauthorized: valid MyGen Database API key required" }, 401);
        }
        try {
          const url = new URL(request.url);
          const body = (await request.json().catch(() => ({}))) as Record<string, any>;
          const collection = String(body.collection || url.searchParams.get("collection") || "items");
          const data = body.data && typeof body.data === "object" ? body.data : body;
          const cleanData = { ...data };
          delete cleanData.collection;
          const doc = createMyGenDoc(dbId, collection, cleanData);
          return jsonRes({ ok: true, collection, document: doc }, 201);
        } catch (err: any) {
          return jsonRes({ error: err?.message || "Failed to insert document" }, 400);
        }
      },

      PATCH: async ({ params, request }) => {
        const { dbId } = params;
        if (!verifyMyGenDatabaseKey(dbId, extractApiKey(request))) {
          return jsonRes({ error: "Unauthorized: valid MyGen Database API key required" }, 401);
        }
        try {
          const url = new URL(request.url);
          const body = (await request.json().catch(() => ({}))) as Record<string, any>;
          const collection = String(body.collection || url.searchParams.get("collection") || "items");
          const id = String(body.id || url.searchParams.get("id") || "");
          if (!id) return jsonRes({ error: "Document id is required" }, 400);
          const patch = body.data && typeof body.data === "object" ? body.data : body;
          const cleanPatch = { ...patch };
          delete cleanPatch.collection;
          const updated = updateMyGenDoc(dbId, collection, id, cleanPatch);
          if (!updated) return jsonRes({ error: "Document not found" }, 404);
          return jsonRes({ ok: true, collection, document: updated });
        } catch (err: any) {
          return jsonRes({ error: err?.message || "Failed to update document" }, 400);
        }
      },

      DELETE: async ({ params, request }) => {
        const { dbId } = params;
        if (!verifyMyGenDatabaseKey(dbId, extractApiKey(request))) {
          return jsonRes({ error: "Unauthorized: valid MyGen Database API key required" }, 401);
        }
        try {
          const url = new URL(request.url);
          const body = (await request.json().catch(() => ({}))) as Record<string, any>;
          const collection = String(body.collection || url.searchParams.get("collection") || "items");
          const id = String(body.id || url.searchParams.get("id") || "");
          if (!id) return jsonRes({ error: "Document id is required" }, 400);
          const deleted = deleteMyGenDoc(dbId, collection, id);
          if (!deleted) return jsonRes({ error: "Document not found" }, 404);
          return jsonRes({ ok: true, deleted: true, id });
        } catch (err: any) {
          return jsonRes({ error: err?.message || "Failed to delete document" }, 400);
        }
      },
    },
  },
});
