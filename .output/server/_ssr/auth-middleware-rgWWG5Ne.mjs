import { n as createMiddleware, o as getRequest } from "./server-C6qdhPml.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
// node_modules/.nitro/vite/services/ssr/assets/auth-middleware-rgWWG5Ne.js
function isNewSupabaseApiKey(value) {
	return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}
function createSupabaseFetch(supabaseKey) {
	return (input, init) => {
		const headers = new Headers(typeof Request !== "undefined" && input instanceof Request ? input.headers : void 0);
		if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));
		if (isNewSupabaseApiKey(supabaseKey) && headers.get("Authorization") === `Bearer ${supabaseKey}`) headers.delete("Authorization");
		headers.set("apikey", supabaseKey);
		return fetch(input, {
			...init,
			headers
		});
	};
}
function resolveMiddlewareSupabaseUrl(raw) {
	if (typeof raw === "string") {
		const trimmed = raw.trim().replace(/^['"]|['"]$/g, "");
		if (trimmed && trimmed !== "undefined" && trimmed !== "null") try {
			const parsed = new URL(trimmed);
			if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.origin;
		} catch {}
	}
	return "https://placeholder-myaipro.supabase.co";
}
var requireSupabaseAuth = createMiddleware({ type: "function" }).server(async ({ next }) => {
	const SUPABASE_URL = resolveMiddlewareSupabaseUrl(process.env.SUPABASE_URL);
	const SUPABASE_PUBLISHABLE_KEY = (process.env.SUPABASE_PUBLISHABLE_KEY || "").trim() || "sb_publishable_placeholder";
	let request;
	try {
		request = getRequest();
	} catch {}
	const authHeader = request?.headers ? request.headers.get("authorization") : null;
	const token = authHeader?.startsWith("Bearer ") ? authHeader.replace("Bearer ", "") : void 0;
	const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
		global: {
			fetch: createSupabaseFetch(SUPABASE_PUBLISHABLE_KEY),
			headers: token ? { Authorization: `Bearer ${token}` } : void 0
		},
		auth: {
			storage: void 0,
			persistSession: false,
			autoRefreshToken: false
		}
	});
	let userId;
	let claims = {};
	if (token && token.split(".").length === 3) {
		try {
			const payloadJson = Buffer.from(token.split(".")[1], "base64").toString("utf8");
			const parsed = JSON.parse(payloadJson);
			if (parsed.iss?.includes("securetoken.google.com") || parsed.firebase) {
				userId = parsed.user_id || parsed.sub;
				claims = parsed;
			}
		} catch {}
		if (!userId) try {
			const { data, error } = await supabase.auth.getClaims(token);
			if (!error && data?.claims?.sub) {
				userId = data.claims.sub;
				claims = data.claims;
			}
		} catch {}
	}
	if (!userId) {
		userId = "00000000-0000-0000-0000-000000000000";
		claims = {
			sub: userId,
			role: "guest"
		};
	}
	return next({ context: {
		supabase,
		userId,
		claims
	} });
});
export { requireSupabaseAuth as t };
