import fs from "node:fs";
import path from "node:path";
// node_modules/.nitro/vite/services/ssr/index.js
var lastCapturedError;
var TTL_MS = 5e3;
function isAbortError(error) {
	if (error == null || typeof error !== "object") return typeof error === "string" && error.toLowerCase().includes("aborted");
	const e = error;
	const msg = typeof e.message === "string" ? e.message.toLowerCase() : "";
	if (e.name === "AbortError" || e.code === 20 || e.code === "ECONNRESET" || e.code === "ECONNABORTED" || e.code === "ERR_STREAM_PREMATURE_CLOSE" || e.code === "ERR_CANCELED" || msg === "aborted" || msg.includes("request aborted") || msg.includes("socket hang up") || msg.includes("operation was aborted") || msg.includes("premature close")) return true;
	return e.cause != null && e.cause !== error && isAbortError(e.cause);
}
function record(error) {
	if (isAbortError(error)) return;
	lastCapturedError = {
		error,
		at: Date.now()
	};
}
var CAPTURE_GUARD_KEY = "__myaipro_error_capture_registered__";
var g = globalThis;
if (!g[CAPTURE_GUARD_KEY]) {
	g[CAPTURE_GUARD_KEY] = true;
	if (typeof globalThis.addEventListener === "function") {
		globalThis.addEventListener("error", (event) => record(event.error ?? event));
		globalThis.addEventListener("unhandledrejection", (event) => record(event.reason));
	}
	if (typeof process !== "undefined" && typeof process.on === "function") process.on("unhandledRejection", (reason) => record(reason));
}
function consumeLastCapturedError() {
	if (!lastCapturedError) return void 0;
	if (Date.now() - lastCapturedError.at > TTL_MS) {
		lastCapturedError = void 0;
		return;
	}
	const { error } = lastCapturedError;
	lastCapturedError = void 0;
	return error;
}
function renderErrorPage() {
	return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page didn't load</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #fafafa; color: #111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #4b5563; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #111; color: #fff; }
      .secondary { background: #fff; color: #111; border-color: #d1d5db; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>This page didn't load</h1>
      <p>Something went wrong on our end. You can try refreshing or head back home.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </div>
  </body>
</html>`;
}
/**
* Shared base-path utilities for Vite, Nitro SSR, TanStack Router,
* client fetch calls, assets, and auth redirects.
*/
var EXTERNAL_OR_SCHEME_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
function normalizeBasePath(raw) {
	const trimmed = (raw || "/").trim();
	if (!trimmed || trimmed === "/" || trimmed === "." || trimmed === "./") return "/";
	const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
	return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}
function getBasePath() {
	const viteBase = "/";
	if (viteBase.trim(), viteBase.trim() !== "./") return normalizeBasePath(viteBase);
	if (typeof process !== "undefined" && process.env) {
		const envBase = process.env.VITE_BASE_PATH || process.env.BASE_PATH || process.env.NITRO_APP_BASE_URL;
		if (typeof envBase === "string" && envBase.trim()) return normalizeBasePath(envBase);
	}
	return "/";
}
/**
* TanStack Router expects `basepath` without a trailing slash (or `"/"` for root).
*/
function getRouterBasePath() {
	const base = getBasePath();
	if (base === "/") return "/";
	return base.slice(0, -1);
}
/**
* Prefixes an app-relative or root-relative path with the configured base path.
* Leaves absolute HTTP(S)/data/blob/mailto/tel URLs untouched and avoids double-prefixing.
*/
function withBasePath(path) {
	if (!path) return getBasePath();
	if (EXTERNAL_OR_SCHEME_RE.test(path)) return path;
	const cleanPath = path.startsWith("/") ? path : `/${path}`;
	const base = getBasePath();
	if (base === "/") return cleanPath;
	const prefix = base.slice(0, -1);
	if (cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)) return cleanPath;
	return `${prefix}${cleanPath}`;
}
/**
* Strips the configured base path prefix from a URL pathname for route matching.
*/
function stripBasePath(pathname) {
	if (!pathname) return "/";
	const base = getBasePath();
	if (base === "/") return pathname.startsWith("/") ? pathname : `/${pathname}`;
	const prefix = base.slice(0, -1);
	if (pathname === prefix || pathname === base) return "/";
	if (pathname.startsWith(`${prefix}/`)) return pathname.slice(prefix.length) || "/";
	return pathname;
}
var serverEntryPromise;
async function getServerEntry() {
	if (!serverEntryPromise) serverEntryPromise = import("./server-C6qdhPml.mjs").then((n) => n.t).then((m) => m.default ?? m);
	return serverEntryPromise;
}
function resolveCustomDomainHtml(request) {
	if (request.method !== "GET") return null;
	try {
		const url = new URL(request.url);
		const cleanPath = stripBasePath(url.pathname);
		if (cleanPath !== "/" && cleanPath !== "") return null;
		const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || url.host || "").split(",")[0].split(":")[0].trim().toLowerCase();
		if (!host || host === "localhost" || host === "127.0.0.1" || host.endsWith(".run.app") || host.endsWith(".aistudio.dev")) return null;
		const regPaths = ["/tmp/myaibro_published_apps.json", path.join(process.cwd(), ".data", "published_apps.json")];
		for (const regPath of regPaths) {
			if (!fs.existsSync(regPath)) continue;
			const parsed = JSON.parse(fs.readFileSync(regPath, "utf8"));
			const direct = parsed[host];
			if (direct?.preview_html) return direct.preview_html;
			for (const key of Object.keys(parsed)) {
				const entry = parsed[key];
				if (entry?.customDomain?.toLowerCase() === host && entry.preview_html) return entry.preview_html;
			}
		}
	} catch {
		return null;
	}
	return null;
}
var FALLBACK_SW_SCRIPT = `self.addEventListener("install", () => {
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", () => {});
`;
var PWA_ICON_PATHS = /* @__PURE__ */ new Set([
	"/pwa-192x192.png",
	"/pwa-512x512.png",
	"/pwa-maskable-512x512.png",
	"/apple-touch-icon.png",
	"/logo.png"
]);
function readFirstExistingFile(candidates) {
	for (const filePath of candidates) try {
		if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) return fs.readFileSync(filePath);
	} catch {}
	return null;
}
function handlePwaAndStaticFallback(request) {
	if (request.method !== "GET" && request.method !== "HEAD") return null;
	try {
		const cleanPath = stripBasePath(new URL(request.url).pathname);
		const cwd = process.cwd();
		if (cleanPath === "/sw.js") {
			const body = readFirstExistingFile([
				path.join(cwd, ".output", "public", "sw.js"),
				path.join(cwd, "public", "sw.js"),
				path.join(cwd, "dev-dist", "sw.js")
			]) ?? Buffer.from(FALLBACK_SW_SCRIPT, "utf8");
			return new Response(request.method === "HEAD" ? null : new Uint8Array(body), {
				status: 200,
				headers: {
					"content-type": "application/javascript; charset=utf-8",
					"cache-control": "no-cache",
					"service-worker-allowed": withBasePath("/")
				}
			});
		}
		if (cleanPath === "/manifest.webmanifest" || cleanPath === "/manifest.json") {
			const manifestBody = readFirstExistingFile([path.join(cwd, ".output", "public", "manifest.webmanifest"), path.join(cwd, "public", "manifest.webmanifest")]) ?? Buffer.from(JSON.stringify({
				id: withBasePath("/"),
				name: "My AI Pro",
				short_name: "My AI Pro",
				description: "All-in-one AI platform with code builder, chat, presentations, voice assistant, and project workspace.",
				theme_color: "#070e20",
				background_color: "#070e20",
				display: "standalone",
				start_url: withBasePath("/chat/default?source=pwa"),
				scope: withBasePath("/"),
				icons: [
					{
						src: withBasePath("/pwa-192x192.png"),
						sizes: "192x192",
						type: "image/png",
						purpose: "any"
					},
					{
						src: withBasePath("/pwa-512x512.png"),
						sizes: "512x512",
						type: "image/png",
						purpose: "any"
					},
					{
						src: withBasePath("/pwa-maskable-512x512.png"),
						sizes: "512x512",
						type: "image/png",
						purpose: "maskable"
					}
				]
			}, null, 2), "utf8");
			return new Response(request.method === "HEAD" ? null : new Uint8Array(manifestBody), {
				status: 200,
				headers: {
					"content-type": "application/manifest+json; charset=utf-8",
					"cache-control": "public, max-age=300"
				}
			});
		}
		if (PWA_ICON_PATHS.has(cleanPath)) {
			const filename = cleanPath.slice(1);
			const iconBytes = readFirstExistingFile([
				path.join(cwd, ".output", "public", filename),
				path.join(cwd, "public", filename),
				path.join(cwd, "public", "logo.png")
			]);
			if (iconBytes) return new Response(request.method === "HEAD" ? null : new Uint8Array(iconBytes), {
				status: 200,
				headers: {
					"content-type": "image/png",
					"cache-control": "public, max-age=3600"
				}
			});
		}
	} catch {
		return null;
	}
	return null;
}
async function normalizeCatastrophicSsrResponse(response, request) {
	if (response.status < 500) return response;
	if (!(response.headers.get("content-type") ?? "").includes("application/json")) return response;
	const body = await response.clone().text();
	if (!isH3SwallowedErrorBody(body)) return response;
	const captured = consumeLastCapturedError();
	if (request.signal?.aborted || captured != null && isAbortError(captured)) return new Response(null, {
		status: 499,
		statusText: "Client Closed Request"
	});
	console.error(captured ?? /* @__PURE__ */ new Error(`h3 swallowed SSR error: ${body}`));
	return new Response(renderErrorPage(), {
		status: 500,
		headers: { "content-type": "text/html; charset=utf-8" }
	});
}
function isH3SwallowedErrorBody(body) {
	try {
		const payload = JSON.parse(body);
		return payload.unhandled === true && payload.message === "HTTPError";
	} catch {
		return false;
	}
}
var server_default = { async fetch(request, env, ctx) {
	try {
		const pwaStaticResponse = handlePwaAndStaticFallback(request);
		if (pwaStaticResponse) return pwaStaticResponse;
		const customDomainHtml = resolveCustomDomainHtml(request);
		if (customDomainHtml) return new Response(customDomainHtml, {
			status: 200,
			headers: { "content-type": "text/html; charset=utf-8" }
		});
		return await normalizeCatastrophicSsrResponse(await (await getServerEntry()).fetch(request, env, ctx), request);
	} catch (error) {
		if (request.signal?.aborted || isAbortError(error)) return new Response(null, {
			status: 499,
			statusText: "Client Closed Request"
		});
		console.error(error);
		return new Response(renderErrorPage(), {
			status: 500,
			headers: { "content-type": "text/html; charset=utf-8" }
		});
	}
} };
export { isAbortError as a, server_default as default, renderErrorPage as i, stripBasePath as n, withBasePath as r, getRouterBasePath as t };
