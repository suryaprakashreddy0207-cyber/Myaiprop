import dns from "node:dns/promises";
import net from "node:net";

export type FetchedUrlPage = {
  requestedUrl: string;
  finalUrl: string;
  status: number;
  contentType: string;
  title: string;
  description: string;
  headings: string[];
  links: Array<{ text: string; href: string }>;
  text: string;
};

const CODE_OR_MEDIA_EXTENSIONS = new Set([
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
  "env",
]);

const PRIVATE_HOSTNAME_PATTERNS = [
  /^localhost$/i,
  /\.localhost$/i,
  /\.local$/i,
  /\.internal$/i,
  /\.localdomain$/i,
  /^metadata\.google\.internal$/i,
];

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split(".").map((n) => Number.parseInt(n, 10));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 benchmark
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.replace(/^\[|\]$/g, "").split("%")[0].trim().toLowerCase();
  const version = net.isIP(clean);
  if (version === 4) {
    return isPrivateOrReservedIpv4(clean);
  }
  if (version === 6) {
    if (clean === "::1" || clean === "::" || clean === "0:0:0:0:0:0:0:1") return true;
    if (clean.startsWith("fc") || clean.startsWith("fd")) return true; // Unique local fc00::/7
    if (clean.startsWith("fe8") || clean.startsWith("fe9") || clean.startsWith("fea") || clean.startsWith("feb")) {
      return true; // Link-local fe80::/10
    }
    if (clean.startsWith("::ffff:")) {
      const v4 = clean.slice(7);
      if (net.isIPv4(v4)) return isPrivateOrReservedIpv4(v4);
    }
    return false;
  }
  return true;
}

export function extractUrlsFromPrompt(text: string): string[] {
  if (!text) return [];
  const regex =
    /(?:https?:\/\/|www\.)[^\s<>"'{}|\\^`]+|\b[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+\b(?:\/[^\s<>"'{}|\\^`]*)?/gi;
  const matches = text.match(regex) || [];
  const results: string[] = [];
  const seen = new Set<string>();

  for (const rawMatch of matches) {
    const cleaned = rawMatch.trim().replace(/[.,;:!?)'"\]]+$/, "");
    if (!cleaned || cleaned.length < 4) continue;

    // Skip email addresses
    const idx = text.indexOf(rawMatch);
    if (idx > 0 && text[idx - 1] === "@") continue;

    // Skip code/media filenames like App.tsx, index.html, data.csv unless explicit http(s)://
    if (!/^https?:\/\//i.test(cleaned) && !/^www\./i.test(cleaned)) {
      const hostOnly = cleaned.split("/")[0].toLowerCase();
      const lastDot = hostOnly.lastIndexOf(".");
      const tld = lastDot >= 0 ? hostOnly.slice(lastDot + 1) : "";
      if (CODE_OR_MEDIA_EXTENSIONS.has(tld) || /^\d+\.\d+$/.test(hostOnly)) {
        continue;
      }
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
    } catch {
      // ignore invalid URL
    }

    if (results.length >= 3) break;
  }

  return results;
}

export async function validatePublicHttpUrl(rawUrl: string): Promise<URL> {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only HTTP and HTTPS links are supported.");
  }
  if (parsed.username || parsed.password) {
    throw new Error("URLs with embedded credentials are not allowed.");
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || PRIVATE_HOSTNAME_PATTERNS.some((rx) => rx.test(host))) {
    throw new Error(`Blocked private or local hostname: ${host}`);
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw new Error(`Blocked private or reserved IP address: ${host}`);
    }
    return parsed;
  }

  const records = await Promise.race([
    dns.lookup(host, { all: true }),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`DNS lookup timed out for ${host}`)), 2500),
    ),
  ]);

  if (!Array.isArray(records) || records.length === 0) {
    throw new Error(`Could not resolve domain: ${host}`);
  }

  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error(`Blocked internal network target for ${host}`);
    }
  }

  return parsed;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number.parseInt(num, 10);
      return Number.isFinite(code) ? String.fromCharCode(code) : "";
    });
}

function extractReadableHtmlPage(
  html: string,
  baseUrl: string,
): {
  title: string;
  description: string;
  headings: string[];
  links: Array<{ text: string; href: string }>;
  text: string;
} {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, " ").trim()) : "";

  const metaDescMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["'][^>]*>/i) ||
    html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["'][^>]*>/i) ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([\s\S]*?)["'][^>]*>/i);
  const description = metaDescMatch
    ? decodeHtmlEntities(metaDescMatch[1].replace(/\s+/g, " ").trim())
    : "";

  const headings: string[] = [];
  const headingRegex = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi;
  let hm: RegExpExecArray | null;
  while ((hm = headingRegex.exec(html)) !== null && headings.length < 15) {
    const clean = decodeHtmlEntities(hm[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    if (clean.length > 1 && !headings.includes(clean)) {
      headings.push(clean.slice(0, 140));
    }
  }

  const links: Array<{ text: string; href: string }> = [];
  const linkRegex = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let lm: RegExpExecArray | null;
  while ((lm = linkRegex.exec(html)) !== null && links.length < 15) {
    const rawHref = lm[1].trim();
    const label = decodeHtmlEntities(lm[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    if (!rawHref || rawHref.startsWith("javascript:") || rawHref.startsWith("mailto:")) continue;
    try {
      const absHref = new URL(rawHref, baseUrl).href;
      if (label.length >= 2 && !links.some((l) => l.href === absHref)) {
        links.push({ text: label.slice(0, 80), href: absHref });
      }
    } catch {
      // ignore invalid relative link
    }
  }

  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<(br|p|div|li|tr|h[1-6]|section|article|header|footer)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const text = decodeHtmlEntities(stripped)
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 8500);

  return { title, description, headings, links, text };
}

export async function fetchSafePageContent(rawUrl: string): Promise<FetchedUrlPage> {
  let currentUrl = await validatePublicHttpUrl(rawUrl);
  let res: Response | null = null;

  for (let hop = 0; hop < 4; hop++) {
    res = await fetch(currentUrl.href, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(6000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; MyAIProWebReader/1.0; +https://myaipro.app)",
        Accept: "text/html,application/xhtml+xml,application/json,text/plain;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const loc = res.headers.get("location");
      if (!loc) break;
      const nextParsed = new URL(loc, currentUrl);
      currentUrl = await validatePublicHttpUrl(nextParsed.href);
      continue;
    }
    break;
  }

  if (!res) {
    throw new Error(`No response received from ${rawUrl}`);
  }

  const contentType = (res.headers.get("content-type") || "text/html").toLowerCase();
  const isTextLike =
    contentType.includes("html") ||
    contentType.includes("text/") ||
    contentType.includes("json") ||
    contentType.includes("xml");

  if (!isTextLike) {
    return {
      requestedUrl: rawUrl,
      finalUrl: currentUrl.href,
      status: res.status,
      contentType,
      title: currentUrl.hostname,
      description: "",
      headings: [],
      links: [],
      text: `[Non-HTML resource returned HTTP ${res.status} with Content-Type: ${contentType}]`,
    };
  }

  const rawText = (await res.text()).slice(0, 600_000);
  if (contentType.includes("json")) {
    return {
      requestedUrl: rawUrl,
      finalUrl: currentUrl.href,
      status: res.status,
      contentType,
      title: `JSON API Response (${currentUrl.hostname})`,
      description: "",
      headings: [],
      links: [],
      text: rawText.slice(0, 8500),
    };
  }

  if (!contentType.includes("html")) {
    return {
      requestedUrl: rawUrl,
      finalUrl: currentUrl.href,
      status: res.status,
      contentType,
      title: currentUrl.hostname,
      description: "",
      headings: [],
      links: [],
      text: rawText.slice(0, 8500),
    };
  }

  const extracted = extractReadableHtmlPage(rawText, currentUrl.href);
  return {
    requestedUrl: rawUrl,
    finalUrl: currentUrl.href,
    status: res.status,
    contentType,
    ...extracted,
  };
}

export async function fetchUrlsContext(urls: string[]): Promise<{
  contextText: string;
  fetchedPages: FetchedUrlPage[];
  errors: Array<{ url: string; reason: string }>;
}> {
  const unique = Array.from(new Set(urls)).slice(0, 3);
  if (unique.length === 0) {
    return { contextText: "", fetchedPages: [], errors: [] };
  }

  const settled = await Promise.allSettled(unique.map((u) => fetchSafePageContent(u)));
  const fetchedPages: FetchedUrlPage[] = [];
  const errors: Array<{ url: string; reason: string }> = [];

  for (let i = 0; i < settled.length; i++) {
    const r = settled[i];
    if (r.status === "fulfilled") {
      fetchedPages.push(r.value);
    } else {
      errors.push({
        url: unique[i],
        reason: r.reason instanceof Error ? r.reason.message : "Could not load page",
      });
    }
  }

  const blocks: string[] = [];
  for (const page of fetchedPages) {
    blocks.push(
      [
        `URL: ${page.finalUrl} (HTTP ${page.status})`,
        page.title ? `Title: ${page.title}` : "",
        page.description ? `Description: ${page.description}` : "",
        page.headings.length > 0 ? `Key Headings: ${page.headings.join(" | ")}` : "",
        page.links.length > 0
          ? `Notable Links:\n${page.links.slice(0, 8).map((l) => `- ${l.text}: ${l.href}`).join("\n")}`
          : "",
        `Extracted Page Content:\n${page.text || "(Empty page body)"}`,
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }

  for (const err of errors) {
    blocks.push(`URL: ${err.url}\nFetch Status: Unable to read live HTML directly (${err.reason}).`);
  }

  return {
    contextText: blocks.join("\n\n---\n\n"),
    fetchedPages,
    errors,
  };
}
