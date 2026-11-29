/**
 * Shared base-path utilities for Vite, Nitro SSR, TanStack Router,
 * client fetch calls, assets, and auth redirects.
 */

const EXTERNAL_OR_SCHEME_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

export function normalizeBasePath(raw?: string | null): string {
  const trimmed = (raw || "/").trim();
  if (!trimmed || trimmed === "/" || trimmed === "." || trimmed === "./") {
    return "/";
  }
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export function getBasePath(): string {
  const viteBase = (import.meta as { env?: Record<string, string | undefined> }).env?.BASE_URL;
  if (typeof viteBase === "string" && viteBase.trim() && viteBase.trim() !== "./") {
    return normalizeBasePath(viteBase);
  }
  if (typeof process !== "undefined" && process.env) {
    const envBase =
      process.env.VITE_BASE_PATH ||
      process.env.BASE_PATH ||
      process.env.NITRO_APP_BASE_URL;
    if (typeof envBase === "string" && envBase.trim()) {
      return normalizeBasePath(envBase);
    }
  }
  return "/";
}

/**
 * TanStack Router expects `basepath` without a trailing slash (or `"/"` for root).
 */
export function getRouterBasePath(): string {
  const base = getBasePath();
  if (base === "/") return "/";
  return base.slice(0, -1);
}

/**
 * Prefixes an app-relative or root-relative path with the configured base path.
 * Leaves absolute HTTP(S)/data/blob/mailto/tel URLs untouched and avoids double-prefixing.
 */
export function withBasePath(path: string): string {
  if (!path) return getBasePath();
  if (EXTERNAL_OR_SCHEME_RE.test(path)) {
    return path;
  }
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const base = getBasePath();
  if (base === "/") {
    return cleanPath;
  }
  const prefix = base.slice(0, -1);
  if (cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)) {
    return cleanPath;
  }
  return `${prefix}${cleanPath}`;
}

/**
 * Strips the configured base path prefix from a URL pathname for route matching.
 */
export function stripBasePath(pathname: string): string {
  if (!pathname) return "/";
  const base = getBasePath();
  if (base === "/") {
    return pathname.startsWith("/") ? pathname : `/${pathname}`;
  }
  const prefix = base.slice(0, -1);
  if (pathname === prefix || pathname === base) {
    return "/";
  }
  if (pathname.startsWith(`${prefix}/`)) {
    return pathname.slice(prefix.length) || "/";
  }
  return pathname;
}
