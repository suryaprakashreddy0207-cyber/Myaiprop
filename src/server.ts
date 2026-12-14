import fs from "node:fs";
import path from "node:path";
import "./lib/error-capture";

import { consumeLastCapturedError, isAbortError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { stripBasePath, withBasePath } from "./lib/base-path";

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
      host === "mygen.online" ||
      host === "www.mygen.online" ||
      host.endsWith(".run.app") ||
      host.endsWith(".vercel.app") ||
      host.endsWith(".aistudio.dev")
    ) {
      return null;
    }

    const regPaths = [
      "/tmp/myaibro_published_apps.json",
      path.join(process.cwd(), ".data", "published_apps.json"),
    ];
    for (const regPath of regPaths) {
      if (!fs.existsSync(regPath)) continue;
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
    }
  } catch {
    return null;
  }
  return null;
}

const FALLBACK_SW_SCRIPT = `self.addEventListener("install", () => {
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", () => {});
`;

const PWA_ICON_PATHS = new Set([
  "/pwa-192x192.png",
  "/pwa-512x512.png",
  "/pwa-maskable-512x512.png",
  "/apple-touch-icon.png",
  "/logo.png",
]);

function readFirstExistingFile(candidates: string[]): Buffer | null {
  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        return fs.readFileSync(filePath);
      }
    } catch {
      // try next path
    }
  }
  return null;
}

function handlePwaAndStaticFallback(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  try {
    const url = new URL(request.url);
    const cleanPath = stripBasePath(url.pathname);
    const cwd = process.cwd();

    if (cleanPath === "/sw.js") {
      const existing = readFirstExistingFile([
        path.join(cwd, ".vercel", "output", "static", "sw.js"),
        path.join(cwd, ".output", "public", "sw.js"),
        path.join(cwd, "public", "sw.js"),
      ]);
      const body = existing ?? Buffer.from(FALLBACK_SW_SCRIPT, "utf8");
      return new Response(request.method === "HEAD" ? null : new Uint8Array(body), {
        status: 200,
        headers: {
          "content-type": "application/javascript; charset=utf-8",
          "cache-control": "no-cache",
          "service-worker-allowed": withBasePath("/"),
        },
      });
    }

    if (cleanPath === "/manifest.webmanifest" || cleanPath === "/manifest.json") {
      const existing = readFirstExistingFile([
        path.join(cwd, ".vercel", "output", "static", "manifest.webmanifest"),
        path.join(cwd, ".output", "public", "manifest.webmanifest"),
        path.join(cwd, "public", "manifest.webmanifest"),
      ]);
      const manifestBody =
        existing ??
        Buffer.from(
          JSON.stringify(
            {
              id: withBasePath("/"),
              name: "MyGen",
              short_name: "MyGen",
              description:
                "All-in-one AI platform with code builder, chat, presentations, voice assistant, and project workspace.",
              theme_color: "#070e20",
              background_color: "#070e20",
              display: "standalone",
              start_url: withBasePath("/"),
              scope: withBasePath("/"),
              icons: [
                {
                  src: withBasePath("/pwa-192x192.png"),
                  sizes: "192x192",
                  type: "image/png",
                  purpose: "any",
                },
                {
                  src: withBasePath("/pwa-512x512.png"),
                  sizes: "512x512",
                  type: "image/png",
                  purpose: "any",
                },
                {
                  src: withBasePath("/pwa-maskable-512x512.png"),
                  sizes: "512x512",
                  type: "image/png",
                  purpose: "maskable",
                },
              ],
            },
            null,
            2,
          ),
          "utf8",
        );

      return new Response(request.method === "HEAD" ? null : new Uint8Array(manifestBody), {
        status: 200,
        headers: {
          "content-type": "application/manifest+json; charset=utf-8",
          "cache-control": "public, max-age=300",
        },
      });
    }

    if (PWA_ICON_PATHS.has(cleanPath)) {
      const filename = cleanPath.slice(1);
      const iconBytes = readFirstExistingFile([
        path.join(cwd, ".vercel", "output", "static", filename),
        path.join(cwd, ".output", "public", filename),
        path.join(cwd, "public", filename),
        path.join(cwd, "public", "logo.png"),
      ]);
      if (iconBytes) {
        return new Response(request.method === "HEAD" ? null : new Uint8Array(iconBytes), {
          status: 200,
          headers: {
            "content-type": "image/png",
            "cache-control": "public, max-age=3600",
          },
        });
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
      const pwaStaticResponse = handlePwaAndStaticFallback(request);
      if (pwaStaticResponse) {
        return pwaStaticResponse;
      }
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
