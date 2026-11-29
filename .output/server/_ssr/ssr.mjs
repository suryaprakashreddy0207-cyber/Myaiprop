import fs from "node:fs";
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
var serverEntryPromise;
async function getServerEntry() {
	if (!serverEntryPromise) serverEntryPromise = import("./server-wjL9Fsj2.mjs").then((n) => n.t).then((m) => m.default ?? m);
	return serverEntryPromise;
}
function resolveCustomDomainHtml(request) {
	if (request.method !== "GET") return null;
	try {
		const url = new URL(request.url);
		if (url.pathname !== "/" && url.pathname !== "") return null;
		const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || url.host || "").split(",")[0].split(":")[0].trim().toLowerCase();
		if (!host || host === "localhost" || host === "127.0.0.1" || host.endsWith(".run.app") || host.endsWith(".aistudio.dev")) return null;
		const regPath = "/tmp/myaibro_published_apps.json";
		if (!fs.existsSync(regPath)) return null;
		const parsed = JSON.parse(fs.readFileSync(regPath, "utf8"));
		const direct = parsed[host];
		if (direct?.preview_html) return direct.preview_html;
		for (const key of Object.keys(parsed)) {
			const entry = parsed[key];
			if (entry?.customDomain?.toLowerCase() === host && entry.preview_html) return entry.preview_html;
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
export { server_default as default, isAbortError as n, renderErrorPage as t };
