import { n as createMiddleware } from "./server-C6qdhPml.mjs";
import { a as isAbortError, i as renderErrorPage, n as stripBasePath } from "./ssr.mjs";
import { g as supabase, n as auth } from "./client-DNOrPZ9E.mjs";
import { K as isRedirect, W as isPromise, X as isNotFound } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/start-AvHkBgFf.js
function dedupeSerializationAdapters(deduped, serializationAdapters) {
	for (let i = 0, len = serializationAdapters.length; i < len; i++) {
		const current = serializationAdapters[i];
		if (!deduped.has(current)) {
			deduped.add(current);
			if (current.extends) dedupeSerializationAdapters(deduped, current.extends);
		}
	}
}
function dedupeOptions(options) {
	if (options.serializationAdapters) {
		const deduped = /* @__PURE__ */ new Set();
		dedupeSerializationAdapters(deduped, options.serializationAdapters);
		options.serializationAdapters = Array.from(deduped);
	}
	return options;
}
var createStart = (getOptions) => {
	return {
		getOptions: () => {
			const options = getOptions();
			return isPromise(options) ? Promise.resolve(options).then(dedupeOptions) : dedupeOptions(options);
		},
		createMiddleware
	};
};
var attachSupabaseAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
	let token;
	if (auth.currentUser) try {
		token = await auth.currentUser.getIdToken();
	} catch {}
	if (!token) try {
		const { data } = await supabase.auth.getSession();
		token = data.session?.access_token;
	} catch {}
	return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});
var errorMiddleware = createMiddleware().server(async ({ next, request }) => {
	try {
		return await next();
	} catch (error) {
		if (request?.signal?.aborted || isAbortError(error)) return new Response(null, {
			status: 499,
			statusText: "Client Closed Request"
		});
		if (isRedirect(error) || isNotFound(error) || error instanceof Response || error != null && typeof error === "object" && ("statusCode" in error || "status" in error || "options" in error)) throw error;
		console.error("Server request error:", error);
		const url = request?.url ? new URL(request.url, "http://localhost") : null;
		const normalizedPath = url ? stripBasePath(url.pathname) : "";
		if (normalizedPath.startsWith("/_serverFn") || normalizedPath.startsWith("/api/") || (request?.headers?.get("accept") || "").includes("application/json")) return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Server request failed" }), {
			status: 500,
			headers: { "content-type": "application/json; charset=utf-8" }
		});
		return new Response(renderErrorPage(), {
			status: 500,
			headers: { "content-type": "text/html; charset=utf-8" }
		});
	}
});
var startInstance = createStart(() => ({
	functionMiddleware: [attachSupabaseAuth],
	requestMiddleware: [errorMiddleware]
}));
export { startInstance };
