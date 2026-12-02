import { t as __exportAll } from "./rolldown-runtime-D8jQpDG7.mjs";
import dns from "node:dns/promises";
import net from "node:net";
// node_modules/.nitro/vite/services/ssr/assets/url-reader.server-m-LzCSiS.js
var url_reader_server_exports = /* @__PURE__ */ __exportAll({
	extractUrlsFromPrompt: () => extractUrlsFromPrompt,
	fetchUrlsContext: () => fetchUrlsContext
});
var CODE_OR_MEDIA_EXTENSIONS = /* @__PURE__ */ new Set([
	"ts",
	"tsx",
	"js",
	"jsx",
	"mjs",
	"cjs",
	"py",
	"go",
	"rs",
	"java",
	"kt",
	"swift",
	"cpp",
	"c",
	"h",
	"hpp",
	"css",
	"scss",
	"html",
	"htm",
	"json",
	"yaml",
	"yml",
	"toml",
	"md",
	"txt",
	"csv",
	"tsv",
	"xml",
	"svg",
	"png",
	"jpg",
	"jpeg",
	"webp",
	"gif",
	"mp4",
	"webm",
	"mov",
	"mkv",
	"avi",
	"pdf",
	"zip",
	"sql",
	"sh",
	"env"
]);
var PRIVATE_HOSTNAME_PATTERNS = [
	/^localhost$/i,
	/\.localhost$/i,
	/\.local$/i,
	/\.internal$/i,
	/\.localdomain$/i,
	/^metadata\.google\.internal$/i
];
function isPrivateOrReservedIpv4(ip) {
	const parts = ip.split(".").map((n) => Number.parseInt(n, 10));
	if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
	const [a, b] = parts;
	if (a === 0) return true;
	if (a === 10) return true;
	if (a === 127) return true;
	if (a === 169 && b === 254) return true;
	if (a === 172 && b >= 16 && b <= 31) return true;
	if (a === 192 && b === 168) return true;
	if (a === 100 && b >= 64 && b <= 127) return true;
	if (a === 198 && (b === 18 || b === 19)) return true;
	if (a >= 224) return true;
	return false;
}
function isPrivateOrReservedIp(ip) {
	const clean = ip.replace(/^\[|\]$/g, "").split("%")[0].trim().toLowerCase();
	const version = net.isIP(clean);
	if (version === 4) return isPrivateOrReservedIpv4(clean);
	if (version === 6) {
		if (clean === "::1" || clean === "::" || clean === "0:0:0:0:0:0:0:1") return true;
		if (clean.startsWith("fc") || clean.startsWith("fd")) return true;
		if (clean.startsWith("fe8") || clean.startsWith("fe9") || clean.startsWith("fea") || clean.startsWith("feb")) return true;
		if (clean.startsWith("::ffff:")) {
			const v4 = clean.slice(7);
			if (net.isIPv4(v4)) return isPrivateOrReservedIpv4(v4);
		}
		return false;
	}
	return true;
}
function extractUrlsFromPrompt(text) {
	if (!text) return [];
	const matches = text.match(/(?:https?:\/\/|www\.)[^\s<>"'{}|\\^`]+|\b[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+\b(?:\/[^\s<>"'{}|\\^`]*)?/gi) || [];
	const results = [];
	const seen = /* @__PURE__ */ new Set();
	for (const rawMatch of matches) {
		const cleaned = rawMatch.trim().replace(/[.,;:!?)'"\]]+$/, "");
		if (!cleaned || cleaned.length < 4) continue;
		const idx = text.indexOf(rawMatch);
		if (idx > 0 && text[idx - 1] === "@") continue;
		if (!/^https?:\/\//i.test(cleaned) && !/^www\./i.test(cleaned)) {
			const hostOnly = cleaned.split("/")[0].toLowerCase();
			const lastDot = hostOnly.lastIndexOf(".");
			const tld = lastDot >= 0 ? hostOnly.slice(lastDot + 1) : "";
			if (CODE_OR_MEDIA_EXTENSIONS.has(tld) || /^\d+\.\d+$/.test(hostOnly)) continue;
			if (!/^[a-z]{2,12}$/.test(tld)) continue;
		}
		const normalized = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
		try {
			const parsed = new URL(normalized);
			if (parsed.protocol !== "http:" && parsed.protocol !== "https:") continue;
			const key = parsed.href;
			if (!seen.has(key)) {
				seen.add(key);
				results.push(key);
			}
		} catch {}
		if (results.length >= 3) break;
	}
	return results;
}
async function validatePublicHttpUrl(rawUrl) {
	const parsed = new URL(rawUrl);
	if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("Only HTTP and HTTPS links are supported.");
	if (parsed.username || parsed.password) throw new Error("URLs with embedded credentials are not allowed.");
	const host = parsed.hostname.toLowerCase();
	if (!host || PRIVATE_HOSTNAME_PATTERNS.some((rx) => rx.test(host))) throw new Error(`Blocked private or local hostname: ${host}`);
	if (net.isIP(host)) {
		if (isPrivateOrReservedIp(host)) throw new Error(`Blocked private or reserved IP address: ${host}`);
		return parsed;
	}
	const records = await Promise.race([dns.lookup(host, { all: true }), new Promise((_, reject) => setTimeout(() => reject(/* @__PURE__ */ new Error(`DNS lookup timed out for ${host}`)), 2500))]);
	if (!Array.isArray(records) || records.length === 0) throw new Error(`Could not resolve domain: ${host}`);
	for (const rec of records) if (isPrivateOrReservedIp(rec.address)) throw new Error(`Blocked internal network target for ${host}`);
	return parsed;
}
function decodeHtmlEntities(input) {
	return input.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, "\"").replace(/&#39;/gi, "'").replace(/&#(\d+);/g, (_, num) => {
		const code = Number.parseInt(num, 10);
		return Number.isFinite(code) ? String.fromCharCode(code) : "";
	});
}
function extractReadableHtmlPage(html, baseUrl) {
	const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
	const title = titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, " ").trim()) : "";
	const metaDescMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["'][^>]*>/i) || html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["'][^>]*>/i) || html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([\s\S]*?)["'][^>]*>/i);
	const description = metaDescMatch ? decodeHtmlEntities(metaDescMatch[1].replace(/\s+/g, " ").trim()) : "";
	const headings = [];
	const headingRegex = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi;
	let hm;
	while ((hm = headingRegex.exec(html)) !== null && headings.length < 15) {
		const clean = decodeHtmlEntities(hm[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
		if (clean.length > 1 && !headings.includes(clean)) headings.push(clean.slice(0, 140));
	}
	const links = [];
	const linkRegex = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
	let lm;
	while ((lm = linkRegex.exec(html)) !== null && links.length < 15) {
		const rawHref = lm[1].trim();
		const label = decodeHtmlEntities(lm[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
		if (!rawHref || rawHref.startsWith("javascript:") || rawHref.startsWith("mailto:")) continue;
		try {
			const absHref = new URL(rawHref, baseUrl).href;
			if (label.length >= 2 && !links.some((l) => l.href === absHref)) links.push({
				text: label.slice(0, 80),
				href: absHref
			});
		} catch {}
	}
	return {
		title,
		description,
		headings,
		links,
		text: decodeHtmlEntities(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<noscript[\s\S]*?<\/noscript>/gi, " ").replace(/<svg[\s\S]*?<\/svg>/gi, " ").replace(/<(br|p|div|li|tr|h[1-6]|section|article|header|footer)[^>]*>/gi, "\n").replace(/<[^>]+>/g, " ")).replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, 8500)
	};
}
async function fetchSafePageContent(rawUrl) {
	let currentUrl = await validatePublicHttpUrl(rawUrl);
	let res = null;
	for (let hop = 0; hop < 4; hop++) {
		res = await fetch(currentUrl.href, {
			method: "GET",
			redirect: "manual",
			signal: AbortSignal.timeout(6e3),
			headers: {
				"User-Agent": "Mozilla/5.0 (compatible; MyAIProWebReader/1.0; +https://myaipro.app)",
				Accept: "text/html,application/xhtml+xml,application/json,text/plain;q=0.9,*/*;q=0.8",
				"Accept-Language": "en-US,en;q=0.9"
			}
		});
		if ([
			301,
			302,
			303,
			307,
			308
		].includes(res.status)) {
			const loc = res.headers.get("location");
			if (!loc) break;
			currentUrl = await validatePublicHttpUrl(new URL(loc, currentUrl).href);
			continue;
		}
		break;
	}
	if (!res) throw new Error(`No response received from ${rawUrl}`);
	const contentType = (res.headers.get("content-type") || "text/html").toLowerCase();
	if (!(contentType.includes("html") || contentType.includes("text/") || contentType.includes("json") || contentType.includes("xml"))) return {
		requestedUrl: rawUrl,
		finalUrl: currentUrl.href,
		status: res.status,
		contentType,
		title: currentUrl.hostname,
		description: "",
		headings: [],
		links: [],
		text: `[Non-HTML resource returned HTTP ${res.status} with Content-Type: ${contentType}]`
	};
	const rawText = (await res.text()).slice(0, 6e5);
	if (contentType.includes("json")) return {
		requestedUrl: rawUrl,
		finalUrl: currentUrl.href,
		status: res.status,
		contentType,
		title: `JSON API Response (${currentUrl.hostname})`,
		description: "",
		headings: [],
		links: [],
		text: rawText.slice(0, 8500)
	};
	if (!contentType.includes("html")) return {
		requestedUrl: rawUrl,
		finalUrl: currentUrl.href,
		status: res.status,
		contentType,
		title: currentUrl.hostname,
		description: "",
		headings: [],
		links: [],
		text: rawText.slice(0, 8500)
	};
	const extracted = extractReadableHtmlPage(rawText, currentUrl.href);
	return {
		requestedUrl: rawUrl,
		finalUrl: currentUrl.href,
		status: res.status,
		contentType,
		...extracted
	};
}
async function fetchUrlsContext(urls) {
	const unique = Array.from(new Set(urls)).slice(0, 3);
	if (unique.length === 0) return {
		contextText: "",
		fetchedPages: [],
		errors: []
	};
	const settled = await Promise.allSettled(unique.map((u) => fetchSafePageContent(u)));
	const fetchedPages = [];
	const errors = [];
	for (let i = 0; i < settled.length; i++) {
		const r = settled[i];
		if (r.status === "fulfilled") fetchedPages.push(r.value);
		else errors.push({
			url: unique[i],
			reason: r.reason instanceof Error ? r.reason.message : "Could not load page"
		});
	}
	const blocks = [];
	for (const page of fetchedPages) blocks.push([
		`URL: ${page.finalUrl} (HTTP ${page.status})`,
		page.title ? `Title: ${page.title}` : "",
		page.description ? `Description: ${page.description}` : "",
		page.headings.length > 0 ? `Key Headings: ${page.headings.join(" | ")}` : "",
		page.links.length > 0 ? `Notable Links:\n${page.links.slice(0, 8).map((l) => `- ${l.text}: ${l.href}`).join("\n")}` : "",
		`Extracted Page Content:\n${page.text || "(Empty page body)"}`
	].filter(Boolean).join("\n"));
	for (const err of errors) blocks.push(`URL: ${err.url}\nFetch Status: Unable to read live HTML directly (${err.reason}).`);
	return {
		contextText: blocks.join("\n\n---\n\n"),
		fetchedPages,
		errors
	};
}
export { fetchUrlsContext as n, url_reader_server_exports as r, extractUrlsFromPrompt as t };
