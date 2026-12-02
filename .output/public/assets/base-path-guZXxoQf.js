// src/lib/base-path.ts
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
	if (typeof process !== "undefined" && {}) {
		const envBase = {}.VITE_BASE_PATH || {}.BASE_PATH || {}.NITRO_APP_BASE_URL;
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
export { stripBasePath as n, withBasePath as r, getRouterBasePath as t };
