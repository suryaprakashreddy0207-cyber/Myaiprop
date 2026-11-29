import fs from "node:fs";
import "./lib/error-capture";

import { consumeLastCapturedError, isAbortError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { stripBasePath } from "./lib/base-path";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

function resolveCustomDomainHtml(request: Request): string | null {
  if (request.method !== "GET") return null;
  try {
    const url = new URL(request.url);
    const cleanPath = stripBasePath(url.pathname);
    if (cleanPath !== "/" && cleanPath !== "") return null;
    const rawHost =
      request.headers.get("x-forwarded-host") || request.headers.get("host") || url.host || "";
    const host = rawHost.split(",")[0].split(":")[0].trim().toLowerCase();
    if (
      !host ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".run.app") ||
      host.endsWith(".aistudio.dev")
    ) {
      return null;
    }

    const regPath = "/tmp/myaibro_published_apps.json";
    if (!fs.existsSync(regPath)) return null;
    const parsed = JSON.parse(fs.readFileSync(regPath, "utf8")) as Record<
      string,
      { customDomain?: string; preview_html?: string }
    >;
    const direct = parsed[host];
    if (direct?.preview_html) return direct.preview_html;
    for (const key of Object.keys(parsed)) {
      const entry = parsed[key];
      if (entry?.customDomain?.toLowerCase() === host && entry.preview_html) {
        return entry.preview_html;
      }
    }
  } catch {
    return null;
  }
  return null;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(
  response: Response,
  request: Request,
): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  const captured = consumeLastCapturedError();
  if (request.signal?.aborted || (captured != null && isAbortError(captured))) {
    return new Response(null, { status: 499, statusText: "Client Closed Request" });
  }

  console.error(captured ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const customDomainHtml = resolveCustomDomainHtml(request);
      if (customDomainHtml) {
        return new Response(customDomainHtml, {
          status: 200,
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response, request);
    } catch (error) {
      if (request.signal?.aborted || isAbortError(error)) {
        return new Response(null, { status: 499, statusText: "Client Closed Request" });
      }
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
