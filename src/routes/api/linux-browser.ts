import { createFileRoute } from "@tanstack/react-router";
import dns from "node:dns/promises";
import net from "node:net";

function isPrivateIp(ip: string): boolean {
  const clean = ip.replace(/^::ffff:/i, "");
  if (net.isIPv4(clean)) {
    const parts = clean.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true;
    return false;
  }
  const lower = clean.toLowerCase();
  if (
    lower === "::1" ||
    lower === "::" ||
    lower.startsWith("fe80:") ||
    lower.startsWith("fc") ||
    lower.startsWith("fd")
  ) {
    return true;
  }
  return false;
}

export async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http and https URLs are supported.");
  }
  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".arpa")
  ) {
    throw new Error("Private or local network hosts are blocked.");
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error("Private IP targets are blocked.");
    return parsed;
  }
  const addrs = await dns.lookup(host, { all: true }).catch(() => []);
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) {
    throw new Error("Resolved to restricted or unreachable address.");
  }
  return parsed;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface SearchHit {
  title: string;
  url: string;
  snippet: string;
  source: string;
}

interface YouTubeHit {
  id: string;
  title: string;
  channel: string;
}

function decodeBingHref(rawHref: string): string {
  const clean = rawHref.replace(/&amp;/g, "&");
  try {
    const parsed = new URL(clean);
    const u = parsed.searchParams.get("u");
    if (u && u.startsWith("a1")) {
      const b64 = u.slice(2).replace(/-/g, "+").replace(/_/g, "/");
      const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
      const decoded = Buffer.from(b64 + pad, "base64").toString("utf8");
      if (/^https?:\/\//i.test(decoded)) return decoded;
    }
  } catch {
    /* keep clean */
  }
  return clean;
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchLiveWebSearch(query: string): Promise<SearchHit[]> {
  const results: SearchHit[] = [];
  const seen = new Set<string>();
  const pushHit = (hit: SearchHit) => {
    const key = hit.url.replace(/\/+$/, "").toLowerCase();
    if (!/^https?:\/\//i.test(hit.url) || seen.has(key)) return;
    seen.add(key);
    results.push(hit);
  };

  await Promise.allSettled([
    (async () => {
      const res = await fetch(
        `https://www.bing.com/search?q=${encodeURIComponent(query)}&setlang=en&cc=US`,
        {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            "Accept-Language": "en-US,en;q=0.9",
          },
          signal: AbortSignal.timeout(7000),
        },
      );
      if (res.ok) {
        const html = await res.text();
        const blocks = html.match(/<li class="b_algo"[\s\S]*?<\/li>/gi) || [];
        for (const block of blocks.slice(0, 10)) {
          const h2 = block.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1] || "";
          const rawHref = h2.match(/href="([^"]+)"/i)?.[1] || "";
          const title = stripTags(h2);
          const url = decodeBingHref(rawHref);
          const pMatch =
            block.match(/<div class="b_caption"[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] ||
            block.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] ||
            "";
          const snippet = stripTags(pMatch);
          if (title && /^https?:\/\//i.test(url)) {
            pushHit({ title, url, snippet, source: "Google Web" });
          }
        }
      }
    })(),
    (async () => {
      const res = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=4&utf8=&format=json`,
        {
          headers: {
            "User-Agent": "MyZenOSBrowser/1.0 (https://github.com/suryaprakashreddy0207-cyber/Os)",
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(5000),
        },
      );
      if (res.ok) {
        const j: any = await res.json().catch(() => null);
        for (const r of j?.query?.search || []) {
          const title = String(r?.title || "").trim();
          if (!title) continue;
          pushHit({
            title: `${title} — Wikipedia`,
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, "_"))}`,
            snippet: stripTags(String(r?.snippet || "")),
            source: "Wikipedia",
          });
        }
      }
    })(),
  ]);

  return results;
}

async function fetchYouTubeVideos(query: string): Promise<YouTubeHit[]> {
  try {
    const res = await fetch(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(query || "trending music technology")}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
        signal: AbortSignal.timeout(7000),
      },
    );
    if (!res.ok) return [];
    const html = await res.text();
    const hits: YouTubeHit[] = [];
    const seen = new Set<string>();
    const rx = /"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]{0,600}?"title":\{"runs":\[\{"text":"([^"]+)"/g;
    let m: RegExpExecArray | null;
    while ((m = rx.exec(html)) !== null && hits.length < 10) {
      const id = m[1];
      const title = m[2]?.replace(/\\u0026/g, "&").replace(/\\"/g, '"') || "YouTube Video";
      if (!seen.has(id)) {
        seen.add(id);
        hits.push({ id, title, channel: "YouTube" });
      }
    }
    return hits;
  } catch {
    return [];
  }
}

function renderChromeNewTabHtml(): string {
  const shortcuts = [
    { name: "YouTube", url: "https://www.youtube.com", color: "#FF0000", letter: "YT" },
    { name: "Wikipedia", url: "https://en.wikipedia.org/wiki/Main_Page", color: "#475569", letter: "W" },
    { name: "GitHub", url: "https://github.com/suryaprakashreddy0207-cyber/Os", color: "#1F2937", letter: "GH" },
    { name: "Hacker News", url: "https://news.ycombinator.com", color: "#EA580C", letter: "HN" },
    { name: "Gmail", url: "https://mail.google.com", color: "#EA4335", letter: "M" },
    { name: "Photopea", url: "https://www.photopea.com", color: "#0D9488", letter: "PP" },
    { name: "Maps", url: "https://www.openstreetmap.org", color: "#2563EB", letter: "MP" },
    { name: "Archive", url: "https://archive.org", color: "#4F46E5", letter: "IA" },
  ];

  const shortcutHtml = shortcuts
    .map(
      (s) => `
      <a href="/api/linux-browser?url=${encodeURIComponent(s.url)}"
         class="shortcut-card">
        <div class="shortcut-badge" style="background:${s.color}">
          ${escapeHtml(s.letter)}
        </div>
        <span class="shortcut-label">${escapeHtml(s.name)}</span>
      </a>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Google</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; background: #202124; color: #f1f3f4; font-family: system-ui, -apple-system, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; }
    .wrap { width: 100%; max-width: 560px; display: flex; flex-direction: column; align-items: center; gap: 24px; }
    .logo { font-size: 54px; font-weight: 700; letter-spacing: -1px; line-height: 1; user-select: none; }
    .search-box { width: 100%; display: flex; align-items: center; gap: 10px; border-radius: 9999px; background: #303134; border: 1px solid rgba(255,255,255,0.12); padding: 10px 16px; box-shadow: 0 8px 24px rgba(0,0,0,0.35); }
    .search-box:focus-within { background: #38393d; border-color: rgba(138,180,248,0.65); }
    .search-box input { flex: 1; min-width: 0; background: transparent; border: 0; outline: none; color: #fff; font-size: 14px; }
    .search-box button { border: 0; border-radius: 9999px; background: #8AB4F8; color: #202124; font-size: 12px; font-weight: 600; padding: 7px 16px; cursor: pointer; }
    .search-box button:hover { background: #aecbfa; }
    .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; width: 100%; max-width: 440px; }
    .shortcut-card { display: flex; flex-direction: column; align-items: center; gap: 8px; border-radius: 12px; padding: 12px 8px; text-decoration: none; color: #e8eaed; transition: background 0.15s; }
    .shortcut-card:hover { background: rgba(255,255,255,0.1); }
    .shortcut-badge { width: 44px; height: 44px; border-radius: 9999px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: #fff; box-shadow: 0 3px 10px rgba(0,0,0,0.35); }
    .shortcut-label { font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 78px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="logo">
      <span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span>
    </div>
    <form action="/api/linux-browser" method="GET" class="search-box">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9aa0a6" stroke-width="2" style="flex-shrink:0">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
      </svg>
      <input name="q" autofocus placeholder="Search Google or type a URL" />
      <button type="submit">Search</button>
    </form>
    <div class="grid">
      ${shortcutHtml}
    </div>
  </div>
  <script>
    try { window.parent && window.parent.postMessage({ type: "mygen-chrome-nav", url: "https://www.google.com", title: "Google" }, "*"); } catch {}
  </script>
</body>
</html>`;
}

function renderYouTubeHtml(query: string, videos: YouTubeHit[], activeVideoId?: string): string {
  const chosenId = activeVideoId || videos[0]?.id || "dQw4w9WgXcQ";
  const chosenTitle = videos.find((v) => v.id === chosenId)?.title || query || "YouTube Player";
  const watchExternalUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(chosenId)}`;
  const listHtml = videos
    .map(
      (v) => `
      <a href="/api/linux-browser?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${v.id}&q=${encodeURIComponent(query)}`)}"
         class="yt-item ${v.id === chosenId ? "yt-item-active" : ""}">
        <img src="https://i.ytimg.com/vi/${escapeHtml(v.id)}/mqdefault.jpg" alt="${escapeHtml(v.title)}" referrerpolicy="no-referrer" class="yt-thumb" />
        <div class="yt-meta">
          <p class="yt-title">${escapeHtml(v.title)}</p>
          <p class="yt-chan">${escapeHtml(v.channel)}</p>
        </div>
      </a>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(chosenTitle)} — YouTube</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; background: #0f0f0f; color: #fff; font-family: system-ui, -apple-system, sans-serif; }
    .yt-header { position: sticky; top: 0; z-index: 20; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; border-bottom: 1px solid rgba(255,255,255,0.1); background: rgba(15,15,15,0.96); padding: 10px 14px; }
    .yt-brand { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; color: #fff; text-decoration: none; }
    .yt-badge { display: inline-flex; height: 20px; width: 28px; align-items: center; justify-content: center; border-radius: 5px; background: #FF0000; font-size: 10px; font-weight: 700; color: #fff; }
    .yt-form { flex: 1; min-width: 180px; max-width: 420px; display: flex; align-items: center; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.16); background: #121212; overflow: hidden; }
    .yt-form input { flex: 1; min-width: 0; border: 0; outline: none; background: transparent; padding: 7px 14px; font-size: 12px; color: #fff; }
    .yt-form button { border: 0; background: #262626; color: #e5e5e5; font-size: 12px; font-weight: 600; padding: 7px 14px; cursor: pointer; }
    .yt-form button:hover { background: #363636; }
    .yt-main { max-width: 1040px; margin: 0 auto; padding: 12px; display: grid; grid-template-columns: 1fr; gap: 14px; }
    @media (min-width: 720px) { .yt-main { grid-template-columns: 2fr 1fr; padding: 16px; } }
    .yt-player-wrap { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: #000; }
    .yt-player-wrap iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
    .yt-now-bar { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-top: 10px; }
    .yt-now-title { margin: 0; font-size: 14px; font-weight: 600; line-height: 1.35; color: #fff; }
    .yt-ext { shrink: 0; white-space: nowrap; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.08); padding: 5px 10px; font-size: 11px; font-weight: 600; color: #f1f3f4; text-decoration: none; }
    .yt-ext:hover { background: rgba(255,255,255,0.16); }
    .yt-list { display: flex; flex-direction: column; gap: 8px; }
    .yt-list-head { margin: 0 0 2px; font-size: 12px; font-weight: 600; color: #a3a3a3; }
    .yt-item { display: flex; align-items: flex-start; gap: 10px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); background: #181818; padding: 8px; text-decoration: none; color: #fff; }
    .yt-item:hover { background: #222; }
    .yt-item-active { border-color: rgba(239,68,68,0.75); background: #271519; }
    .yt-thumb { width: 112px; height: 63px; border-radius: 7px; object-fit: cover; flex-shrink: 0; background: #000; }
    .yt-meta { min-width: 0; flex: 1; }
    .yt-title { margin: 0; font-size: 12px; font-weight: 600; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .yt-chan { margin: 4px 0 0; font-size: 11px; color: #a3a3a3; }
  </style>
</head>
<body>
  <header class="yt-header">
    <a href="/api/linux-browser?url=${encodeURIComponent("https://www.youtube.com")}" class="yt-brand">
      <span class="yt-badge">▶</span>
      <span>YouTube</span>
    </a>
    <form action="/api/linux-browser" method="GET" class="yt-form">
      <input type="hidden" name="yt" value="1" />
      <input name="q" value="${escapeHtml(query)}" placeholder="Search YouTube videos..." />
      <button type="submit">Search</button>
    </form>
  </header>
  <main class="yt-main">
    <div>
      <div class="yt-player-wrap">
        <iframe
          src="https://www.youtube-nocookie.com/embed/${escapeHtml(chosenId)}?autoplay=1&rel=0"
          title="${escapeHtml(chosenTitle)}"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowfullscreen
        ></iframe>
      </div>
      <div class="yt-now-bar">
        <h1 class="yt-now-title">${escapeHtml(chosenTitle)}</h1>
        <a href="${escapeHtml(watchExternalUrl)}" target="_blank" rel="noopener noreferrer" class="yt-ext">Open ↗</a>
      </div>
    </div>
    <div class="yt-list">
      <p class="yt-list-head">Up Next &amp; Results</p>
      ${listHtml || `<p style="font-size:12px;color:#a3a3a3">Search above to browse videos.</p>`}
    </div>
  </main>
  <script>
    try { window.parent && window.parent.postMessage({ type: "mygen-chrome-nav", url: "https://www.youtube.com/watch?v=${escapeHtml(chosenId)}", title: ${JSON.stringify(chosenTitle)} }, "*"); } catch {}
  </script>
</body>
</html>`;
}

function renderSearchPageHtml(query: string, items: SearchHit[]): string {
  const cards = items.length
    ? items
        .map(
          (item) => `
          <div class="res-card">
            <a href="/api/linux-browser?url=${encodeURIComponent(item.url)}" class="res-main">
              <div class="res-url">
                <span class="truncate">${escapeHtml(item.url)}</span>
                <span class="res-src">${escapeHtml(item.source)}</span>
              </div>
              <div class="res-title">${escapeHtml(item.title)}</div>
              <p class="res-snip">${escapeHtml(item.snippet || "Open page inside Chrome")}</p>
            </a>
            <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="res-ext" title="Open in new browser tab">↗</a>
          </div>`,
        )
        .join("")
    : `<div class="empty-card">No search results found for "${escapeHtml(query)}". Try another search or enter a full URL like <a href="/api/linux-browser?url=https%3A%2F%2Fen.wikipedia.org" style="color:#8AB4F8">en.wikipedia.org</a>.</div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(query)} — Google Search</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; background: #202124; color: #e8eaed; font-family: system-ui, -apple-system, sans-serif; padding: 14px 16px; }
    .container { max-width: 720px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
    .bar { display: flex; align-items: center; gap: 8px; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.12); background: #303134; padding: 7px 12px; }
    .bar input { flex: 1; min-width: 0; border: 0; outline: none; background: transparent; color: #fff; font-size: 13px; }
    .bar button { border: 0; border-radius: 9999px; background: #8AB4F8; color: #202124; font-size: 12px; font-weight: 600; padding: 6px 13px; cursor: pointer; }
    .meta { display: flex; justify-content: space-between; font-size: 12px; color: #9aa0a6; }
    .res-card { display: flex; align-items: stretch; gap: 8px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: #292a2d; padding: 11px 12px; transition: border-color 0.15s, background 0.15s; }
    .res-card:hover { border-color: rgba(138,180,248,0.6); background: #323438; }
    .res-main { flex: 1; min-width: 0; text-decoration: none; }
    .res-ext { align-self: flex-start; border-radius: 7px; border: 1px solid rgba(255,255,255,0.12); padding: 4px 8px; font-size: 11px; color: #9aa0a6; text-decoration: none; }
    .res-ext:hover { background: rgba(255,255,255,0.1); color: #fff; }
    .res-url { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; color: #34d399; font-family: ui-monospace, monospace; }
    .truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .res-src { color: #9aa0a6; flex-shrink: 0; }
    .res-title { font-size: 14.5px; font-weight: 600; color: #8AB4F8; margin-top: 4px; }
    .res-snip { font-size: 12px; color: #bdc1c6; margin: 5px 0 0; line-height: 1.45; }
    .empty-card { border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: #292a2d; padding: 16px; font-size: 12.5px; color: #bdc1c6; }
  </style>
</head>
<body>
  <div class="container">
    <form action="/api/linux-browser" method="GET" class="bar">
      <a href="/api/linux-browser?mode=newtab" style="font-weight:700;font-size:15px;text-decoration:none;flex-shrink:0">
        <span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span>
      </a>
      <input name="q" value="${escapeHtml(query)}" placeholder="Search Google or type a URL..." />
      <button type="submit">Search</button>
    </form>
    <div class="meta">
      <span>Results for <strong style="color:#fff">${escapeHtml(query)}</strong></span>
      <a href="/api/linux-browser?mode=newtab" style="color:#8AB4F8;text-decoration:none">Google Home</a>
    </div>
    ${cards}
  </div>
  <script>
    try { window.parent && window.parent.postMessage({ type: "mygen-chrome-nav", url: "https://www.google.com/search?q=${encodeURIComponent(query)}", title: ${JSON.stringify(query + " — Google Search")} }, "*"); } catch {}
  </script>
</body>
</html>`;
}

function renderBlockedSiteCardHtml(targetUrl: URL, snippets: SearchHit[]): string {
  const snippetHtml = snippets
    .slice(0, 4)
    .map(
      (s) => `
      <div class="snip-card">
        <div class="snip-title">${escapeHtml(s.title)}</div>
        <p class="snip-body">${escapeHtml(s.snippet || s.url)}</p>
      </div>`,
    )
    .join("");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(targetUrl.hostname)} — Chrome</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; background: #202124; color: #e8eaed; font-family: system-ui, -apple-system, sans-serif; padding: 20px; }
    .wrap { max-width: 560px; margin: 12px auto; display: flex; flex-direction: column; gap: 12px; }
    .hero { border-radius: 14px; border: 1px solid rgba(255,255,255,0.12); background: #292a2d; padding: 20px; text-align: center; }
    .hero h1 { margin: 0 0 6px; font-size: 17px; }
    .hero p { margin: 0 0 14px; font-size: 12.5px; color: #bdc1c6; line-height: 1.5; }
    .btn { display: inline-block; border-radius: 9999px; background: #8AB4F8; color: #202124; font-weight: 600; font-size: 12.5px; padding: 9px 18px; text-decoration: none; }
    .btn:hover { background: #aecbfa; }
    .snip-card { border-radius: 10px; border: 1px solid rgba(255,255,255,0.08); background: #26272a; padding: 10px 12px; }
    .snip-title { font-size: 13px; font-weight: 600; color: #8AB4F8; }
    .snip-body { margin: 4px 0 0; font-size: 12px; color: #bdc1c6; line-height: 1.4; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hero">
      <h1>${escapeHtml(targetUrl.hostname)}</h1>
      <p>This website blocks embedded preview requests. Open it directly in your browser tab or view quick web snippets below.</p>
      <a class="btn" href="${escapeHtml(targetUrl.href)}" target="_blank" rel="noopener noreferrer">Open ${escapeHtml(targetUrl.hostname)} in Browser Tab ↗</a>
    </div>
    ${snippetHtml}
  </div>
  <script>
    try { window.parent && window.parent.postMessage({ type: "mygen-chrome-nav", url: ${JSON.stringify(targetUrl.href)}, title: ${JSON.stringify(targetUrl.hostname)} }, "*"); } catch {}
  </script>
</body>
</html>`;
}

function renderGmailCardHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Gmail — Google</title>
  <style>
    body { margin: 0; min-height: 100vh; background: #202124; color: #f1f3f4; font-family: system-ui, -apple-system, sans-serif; display: flex; align-items: center; justify-content: center; padding: 24px; }
    .card { width: 100%; max-width: 440px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.12); background: #292a2d; padding: 28px; text-align: center; box-shadow: 0 16px 36px rgba(0,0,0,0.4); }
    .badge { width: 56px; height: 56px; border-radius: 14px; background: #fff; margin: 0 auto 14px; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 26px; color: #EA4335; }
    h1 { margin: 0 0 8px; font-size: 20px; }
    p { margin: 0 0 18px; font-size: 13px; color: #bdc1c6; line-height: 1.5; }
    .btn { display: inline-block; border-radius: 9999px; background: #8AB4F8; color: #202124; font-weight: 600; font-size: 13px; padding: 10px 22px; text-decoration: none; }
    .btn:hover { background: #aecbfa; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">M</div>
    <h1>Gmail</h1>
    <p>Google protects Gmail sign-in from running inside embedded windows. Open Gmail in a full Chrome browser tab to read and send mail.</p>
    <a class="btn" href="https://mail.google.com" target="_blank" rel="noopener noreferrer">Open Gmail in Browser Tab</a>
  </div>
  <script>
    try { window.parent && window.parent.postMessage({ type: "mygen-chrome-nav", url: "https://mail.google.com", title: "Gmail" }, "*"); } catch {}
  </script>
</body>
</html>`;
}

function rewriteRemoteHtml(html: string, targetUrl: URL): string {
  const baseHref = `${targetUrl.origin}${targetUrl.pathname.endsWith("/") ? targetUrl.pathname : `${targetUrl.pathname.slice(0, targetUrl.pathname.lastIndexOf("/") + 1)}`}`;
  let out = html
    .replace(/<meta[^>]+http-equiv=["']?(?:Content-Security-Policy|X-Frame-Options)["']?[^>]*>/gi, "")
    .replace(/\s+integrity=["'][^"']*["']/gi, "")
    .replace(/\b(?:window\.)?(?:top|parent)\s*!==?\s*(?:window\.)?(?:self|window)\b/gi, "false")
    .replace(/\b(?:window\.)?(?:self|window)\s*!==?\s*(?:window\.)?(?:top|parent)\b/gi, "false");

  const baseTag = `<base href="${escapeHtml(baseHref)}" />`;
  const bridgeScript = `<script>
    (function() {
      var targetHref = ${JSON.stringify(targetUrl.href)};
      var fallbackTitle = ${JSON.stringify(targetUrl.hostname.replace(/^www\\./, "") || targetUrl.hostname)};
      try {
        var origPush = window.history.pushState;
        var origReplace = window.history.replaceState;
        window.history.pushState = function() { try { return origPush.apply(this, arguments); } catch {} };
        window.history.replaceState = function() { try { return origReplace.apply(this, arguments); } catch {} };
      } catch {}
      function postNav() {
        try {
          window.parent && window.parent.postMessage({ type: "mygen-chrome-nav", url: targetHref, title: (document.title || "").trim() || fallbackTitle }, "*");
        } catch {}
      }
      postNav();
      document.addEventListener("DOMContentLoaded", postNav);
      window.addEventListener("load", postNav);
      document.addEventListener("click", function(e) {
        var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
        if (!a) return;
        var raw = (a.getAttribute("href") || "").trim();
        if (!raw || raw.startsWith("javascript:") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return;
        if (raw.startsWith("#")) {
          e.preventDefault();
          if (raw === "#") { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
          var id = raw.slice(1);
          var el = document.getElementById(id) || document.getElementsByName(id)[0];
          if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth" });
          return;
        }
        try {
          var abs = new URL(raw, targetHref).href;
          if (abs.startsWith("http://") || abs.startsWith("https://")) {
            e.preventDefault();
            window.location.href = "/api/linux-browser?url=" + encodeURIComponent(abs);
          }
        } catch {}
      }, true);
      document.addEventListener("submit", function(e) {
        var form = e.target;
        if (!form || !form.tagName || form.tagName.toLowerCase() !== "form") return;
        var method = (form.getAttribute("method") || "GET").toUpperCase();
        if (method !== "GET") return;
        try {
          var action = form.getAttribute("action") || targetHref;
          var resolved = new URL(action, targetHref);
          var fd = new FormData(form);
          fd.forEach(function(val, key) {
            if (typeof val === "string") resolved.searchParams.set(key, val);
          });
          e.preventDefault();
          window.location.href = "/api/linux-browser?url=" + encodeURIComponent(resolved.href);
        } catch {}
      }, true);
    })();
  </script>`;

  if (/<head[^>]*>/i.test(out)) {
    out = out.replace(/<head[^>]*>/i, (m) => `${m}\n${baseTag}\n${bridgeScript}`);
  } else {
    out = `${baseTag}\n${bridgeScript}\n${out}`;
  }
  return out;
}

export const Route = createFileRoute("/api/linux-browser")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const reqUrl = new URL(request.url);
        const mode = (reqUrl.searchParams.get("mode") || "").trim();
        const ytFlag = (reqUrl.searchParams.get("yt") || "").trim();
        const q = (reqUrl.searchParams.get("q") || "").trim();
        const rawTarget = (reqUrl.searchParams.get("url") || "").trim();

        if (mode === "newtab" || (!rawTarget && !q)) {
          return new Response(renderChromeNewTabHtml(), {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8" },
          });
        }

        if (ytFlag === "1") {
          const videos = await fetchYouTubeVideos(q || "lofi coding beats");
          return new Response(renderYouTubeHtml(q, videos), {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8" },
          });
        }

        const isDirectUrl = /^https?:\/\/\S+$/i.test(q);
        const isBareDomain = !q.includes(" ") && /^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(q);

        if (q && !rawTarget && !isDirectUrl && !isBareDomain) {
          const results = await fetchLiveWebSearch(q);
          return new Response(renderSearchPageHtml(q, results), {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8" },
          });
        }

        const candidateUrl = rawTarget || (isDirectUrl ? q : isBareDomain ? `https://${q}` : "");

        try {
          const safeUrl = await assertSafePublicUrl(candidateUrl);
          const host = safeUrl.hostname.toLowerCase();

          // Gmail launcher card (Google blocks embedded OAuth/mail frames)
          if (host === "mail.google.com" || host === "gmail.com" || host === "www.gmail.com" || host === "accounts.google.com") {
            return new Response(renderGmailCardHtml(), {
              status: 200,
              headers: { "content-type": "text/html; charset=utf-8" },
            });
          }

          // Smart handler for Google home / Google Search inside proxied Chrome (strictly google.* / www.google.*)
          if (/^(?:www\.)?google\.[a-z.]+$/i.test(host) && (safeUrl.pathname === "/" || safeUrl.pathname.startsWith("/search"))) {
            const gq = safeUrl.searchParams.get("q")?.trim();
            if (!gq) {
              return new Response(renderChromeNewTabHtml(), {
                status: 200,
                headers: { "content-type": "text/html; charset=utf-8" },
              });
            }
            const results = await fetchLiveWebSearch(gq);
            return new Response(renderSearchPageHtml(gq, results), {
              status: 200,
              headers: { "content-type": "text/html; charset=utf-8" },
            });
          }

          // Smart handler for YouTube watch & browse inside Chrome
          if (/(?:^|\.)youtube\.com$|youtu\.be$/i.test(host)) {
            const vidId =
              host === "youtu.be"
                ? safeUrl.pathname.replace(/^\/+/, "").split("/")[0]
                : safeUrl.searchParams.get("v") || "";
            const ytQuery = safeUrl.searchParams.get("search_query") || safeUrl.searchParams.get("q") || "technology music";
            const videos = await fetchYouTubeVideos(ytQuery);
            return new Response(renderYouTubeHtml(ytQuery, videos, vidId || undefined), {
              status: 200,
              headers: { "content-type": "text/html; charset=utf-8" },
            });
          }

          const upstream = await fetch(safeUrl.href, {
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
              Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
              "Accept-Language": "en-US,en;q=0.9",
            },
            redirect: "follow",
            signal: AbortSignal.timeout(10000),
          });

          let finalUrl = safeUrl;
          if (upstream.url && upstream.url !== safeUrl.href) {
            finalUrl = await assertSafePublicUrl(upstream.url).catch(() => safeUrl);
          }

          const ct = (upstream.headers.get("content-type") || "text/html").toLowerCase();
          if (ct.includes("text/html") || ct.includes("application/xhtml")) {
            const rawHtml = await upstream.text();
            if (!upstream.ok || /cf-browser-verification|captcha-delivery|Access Denied/i.test(rawHtml.slice(0, 4000))) {
              const liveResults = await fetchLiveWebSearch(`site:${finalUrl.hostname} ${finalUrl.pathname.replace(/\//g, " ")}`.trim());
              return new Response(renderBlockedSiteCardHtml(finalUrl, liveResults), {
                status: 200,
                headers: { "content-type": "text/html; charset=utf-8" },
              });
            }
            const rewritten = rewriteRemoteHtml(rawHtml.slice(0, 3_000_000), finalUrl);
            return new Response(rewritten, {
              status: 200,
              headers: {
                "content-type": "text/html; charset=utf-8",
                "x-mygen-proxied-url": finalUrl.href,
              },
            });
          }

          if (ct.startsWith("image/") || ct.startsWith("text/plain") || ct.includes("json")) {
            const buf = await upstream.arrayBuffer();
            return new Response(buf, {
              status: 200,
              headers: { "content-type": ct },
            });
          }

          return new Response(
            renderSearchPageHtml(safeUrl.href, [
              {
                title: safeUrl.href,
                url: safeUrl.href,
                snippet: `Unsupported preview content-type (${ct}).`,
                source: "Web",
              },
            ]),
            { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
          );
        } catch (err: any) {
          return new Response(
            renderSearchPageHtml(candidateUrl || q, [
              {
                title: `Unable to load ${candidateUrl || q}`,
                url: candidateUrl || "https://en.wikipedia.org/wiki/Microsoft_Windows",
                snippet: err?.message || "Connection timed out or target blocked.",
                source: "Info",
              },
            ]),
            { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
          );
        }
      },
    },
  },
});
