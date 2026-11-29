import fs from "fs";
// node_modules/.nitro/vite/services/ssr/assets/published-registry.server-D5YP3zFy.js
var PUBLISHED_APPS_FILE = "/tmp/myaibro_published_apps.json";
function normalizeSlug(raw) {
	return raw.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 64) || `app-${Date.now().toString(36)}`;
}
function normalizeDomain(raw) {
	if (!raw) return void 0;
	return raw.toLowerCase().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").trim() || void 0;
}
function loadPublishedAppsFromDisk() {
	try {
		if (fs.existsSync("/tmp/myaibro_published_apps.json")) return JSON.parse(fs.readFileSync(PUBLISHED_APPS_FILE, "utf-8"));
	} catch {}
	return {};
}
function savePublishedAppsToDisk(map) {
	try {
		fs.writeFileSync(PUBLISHED_APPS_FILE, JSON.stringify(map), "utf-8");
	} catch {}
}
function findPublishedAppFromDisk(appId) {
	const rawId = decodeURIComponent(appId || "").trim();
	if (!rawId) return null;
	const lower = rawId.toLowerCase();
	const slug = normalizeSlug(lower);
	const all = loadPublishedAppsFromDisk();
	const direct = all[rawId] || all[lower] || all[slug];
	if (direct) return direct;
	for (const key of Object.keys(all)) {
		const item = all[key];
		if (item.slug === slug || item.name.toLowerCase() === lower || normalizeSlug(item.name) === slug || item.customDomain && item.customDomain.toLowerCase() === lower) return item;
	}
	return null;
}
function publishHtmlToRegistry(input) {
	const cleanSlug = normalizeSlug(input.slug || input.name);
	const normalizedDomain = normalizeDomain(input.customDomain);
	const record = {
		id: input.id || cleanSlug,
		slug: cleanSlug,
		name: input.name,
		description: input.description || `${input.name} — Published on My AI Pro`,
		preview_html: input.preview_html,
		files: input.files || [{
			path: "index.html",
			language: "html",
			content: input.preview_html
		}],
		customDomain: normalizedDomain,
		published_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	const all = loadPublishedAppsFromDisk();
	all[cleanSlug] = record;
	all[input.name] = record;
	all[input.name.toLowerCase()] = record;
	if (input.id) all[input.id] = record;
	if (normalizedDomain) {
		all[normalizedDomain] = record;
		all[normalizedDomain.replace(/^www\./, "")] = record;
	}
	savePublishedAppsToDisk(all);
	return record;
}
export { publishHtmlToRegistry as a, normalizeSlug as i, loadPublishedAppsFromDisk as n, savePublishedAppsToDisk as o, normalizeDomain as r, findPublishedAppFromDisk as t };
