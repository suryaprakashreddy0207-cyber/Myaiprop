import { createFileRoute } from "@tanstack/react-router";
import {
  GEMINI_TEXT_MODELS,
  getGeminiClient,
  isGeminiModelOnCooldown,
  isGeminiQuotaOrRateLimitError,
  isGeminiTextOnCooldown,
  markGeminiModelQuotaHit,
  markGeminiModelSlowCooldown,
} from "@/lib/ai-providers.server";
import { assertSafePublicUrl } from "@/routes/api/linux-browser";

export type InstalledLinuxAppPayload = {
  id: string;
  slug: string;
  name: string;
  version: string;
  category: string;
  kind: "builtin" | "chrome" | "webapp";
  builtinId?: string;
  url?: string;
  html?: string;
  description: string;
  installLogs: string[];
};

const WEB_APP_PRESETS: Record<
  string,
  { name: string; url: string; category: string; version: string; description: string }
> = {
  wikipedia: {
    name: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Main_Page",
    category: "Reference",
    version: "web-2026.1",
    description: "Free online encyclopedia inside Chrome",
  },
  github: {
    name: "GitHub",
    url: "https://github.com/suryaprakashreddy0207-cyber/Os",
    category: "Developer",
    version: "web-2026.1",
    description: "Source repositories & MyGen OS repo",
  },
  duckduckgo: {
    name: "DuckDuckGo",
    url: "https://lite.duckduckgo.com/lite/",
    category: "Internet",
    version: "web-2026.1",
    description: "Private web search browser",
  },
  youtube: {
    name: "YouTube",
    url: "https://www.youtube.com",
    category: "Media",
    version: "web-2026.1",
    description: "Watch and search videos inside Chrome",
  },
  photopea: {
    name: "Photopea",
    url: "https://www.photopea.com",
    category: "Design",
    version: "web-5.6",
    description: "Online PSD/photo image editor",
  },
  photoshop: {
    name: "Photopea Studio",
    url: "https://www.photopea.com",
    category: "Design",
    version: "web-5.6",
    description: "Browser image & layer editor (Photopea)",
  },
  excalidraw: {
    name: "Excalidraw",
    url: "https://excalidraw.com",
    category: "Design",
    version: "web-2026",
    description: "Hand-drawn diagram & whiteboard tool",
  },
  vscode: {
    name: "VS Code Web",
    url: "https://vscode.dev",
    category: "Developer",
    version: "1.96-web",
    description: "Visual Studio Code in the browser",
  },
  "vs-code": {
    name: "VS Code Web",
    url: "https://vscode.dev",
    category: "Developer",
    version: "1.96-web",
    description: "Visual Studio Code in the browser",
  },
  hackernews: {
    name: "Hacker News",
    url: "https://news.ycombinator.com",
    category: "News",
    version: "web-2026",
    description: "Tech & startup news feed",
  },
  "hacker-news": {
    name: "Hacker News",
    url: "https://news.ycombinator.com",
    category: "News",
    version: "web-2026",
    description: "Tech & startup news feed",
  },
  openstreetmap: {
    name: "OpenStreetMap",
    url: "https://www.openstreetmap.org",
    category: "Maps",
    version: "web-2026",
    description: "Interactive world map & directions",
  },
  archive: {
    name: "Internet Archive",
    url: "https://archive.org",
    category: "Reference",
    version: "web-2026",
    description: "Digital library & software archive",
  },
};

export const STORE_CATALOG_LIST = [
  { id: "chrome", name: "Google Chrome", category: "Internet", description: "Multi-tab live web browser", target: "chrome" },
  { id: "youtube", name: "YouTube", category: "Media", description: "Search & watch videos live", target: "youtube" },
  { id: "vscode", name: "VS Code Web", category: "Developer", description: "Install from vscode.dev", target: "vscode" },
  { id: "photopea", name: "Photopea", category: "Design", description: "Install from photopea.com", target: "photopea" },
  { id: "excalidraw", name: "Excalidraw", category: "Design", description: "Whiteboard & sketching", target: "excalidraw" },
  { id: "github", name: "GitHub", category: "Developer", description: "Install github.com repositories", target: "github" },
  { id: "wikipedia", name: "Wikipedia", category: "Reference", description: "Live online encyclopedia", target: "wikipedia" },
  { id: "hackernews", name: "Hacker News", category: "News", description: "Tech news from ycombinator", target: "hackernews" },
  { id: "notepad", name: "Windows Notepad", category: "Utilities", description: "Rich text & code scratchpad", target: "Windows Notepad" },
  { id: "paint", name: "Windows Paint", category: "Design", description: "Interactive drawing canvas", target: "Windows Paint" },
  { id: "spotify", name: "Music Player", category: "Media", description: "Interactive audio studio", target: "Music Player" },
  { id: "blender", name: "Blender 3D", category: "3D & Design", description: "Interactive 3D mesh viewport", target: "blender" },
];

function sanitizeAppSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "custom-app"
  );
}

function formatAppTitle(raw: string): string {
  return (
    raw
      .trim()
      .split(/\s+/)
      .slice(0, 4)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ") || "Windows App"
  );
}

function buildFallbackMicroAppHtml(appName: string, taskPrompt?: string): string {
  const safeName = appName.replace(/[<>&"]/g, "");
  const safeTask = (taskPrompt || `Interactive ${safeName} running inside Windows Desktop`).replace(/[<>&"]/g, "");
  const lower = appName.toLowerCase();

  if (/\b(notepad|notes|editor|word|writer)\b/i.test(lower)) {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${safeName}</title><script src="https://cdn.tailwindcss.com"></script></head>
<body class="bg-[#1b1c20] text-neutral-100 h-screen flex flex-col font-sans">
  <div class="flex items-center justify-between border-b border-white/10 bg-[#23252b] px-4 py-2 text-xs">
    <span class="font-semibold">${safeName} — Untitled.txt</span>
    <button onclick="saveTxt()" class="rounded-md bg-sky-500 hover:bg-sky-400 px-3 py-1 font-semibold text-slate-950 cursor-pointer">Download .txt</button>
  </div>
  <textarea id="pad" class="flex-1 w-full bg-[#18191d] p-4 font-mono text-sm text-neutral-100 outline-none resize-none" placeholder="Start typing in ${safeName}..."></textarea>
  <script>
    function saveTxt(){
      var blob = new Blob([document.getElementById("pad").value], {type:"text/plain"});
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "document.txt";
      a.click();
    }
  </script>
</body></html>`;
  }

  if (/\b(paint|draw|sketch|canvas)\b/i.test(lower)) {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${safeName}</title><script src="https://cdn.tailwindcss.com"></script></head>
<body class="bg-[#1b1c20] text-neutral-100 h-screen flex flex-col font-sans">
  <div class="flex flex-wrap items-center gap-2 border-b border-white/10 bg-[#23252b] px-3 py-2 text-xs">
    <span class="font-semibold mr-2">${safeName}</span>
    <input id="col" type="color" value="#38bdf8" class="h-7 w-9 rounded border-0 bg-transparent cursor-pointer" />
    <input id="sz" type="range" min="2" max="24" value="5" class="w-24" />
    <button onclick="clr()" class="rounded-md bg-white/10 hover:bg-white/20 px-2.5 py-1 cursor-pointer">Clear</button>
    <button onclick="dl()" class="rounded-md bg-sky-500 hover:bg-sky-400 px-2.5 py-1 font-semibold text-slate-950 cursor-pointer">Save PNG</button>
  </div>
  <div class="flex-1 p-2 flex items-center justify-center">
    <canvas id="c" width="760" height="440" class="w-full h-full rounded-xl bg-white cursor-crosshair"></canvas>
  </div>
  <script>
    var c = document.getElementById("c"), ctx = c.getContext("2d"), drawing = false;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0,0,c.width,c.height);
    function pos(e){ var r = c.getBoundingClientRect(); var p = e.touches ? e.touches[0] : e; return { x:(p.clientX-r.left)*(c.width/r.width), y:(p.clientY-r.top)*(c.height/r.height) }; }
    c.onpointerdown = function(e){ drawing=true; var p=pos(e); ctx.beginPath(); ctx.moveTo(p.x,p.y); };
    c.onpointermove = function(e){ if(!drawing) return; var p=pos(e); ctx.strokeStyle=document.getElementById("col").value; ctx.lineWidth=document.getElementById("sz").value; ctx.lineCap="round"; ctx.lineTo(p.x,p.y); ctx.stroke(); };
    window.onpointerup = function(){ drawing=false; };
    function clr(){ ctx.fillStyle="#ffffff"; ctx.fillRect(0,0,c.width,c.height); }
    function dl(){ var a=document.createElement("a"); a.href=c.toDataURL("image/png"); a.download="windows-paint.png"; a.click(); }
  </script>
</body></html>`;
  }

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${safeName}</title><script src="https://cdn.tailwindcss.com"></script></head>
<body class="bg-[#181a20] text-neutral-100 min-h-screen p-4 font-sans">
  <div class="max-w-xl mx-auto rounded-2xl border border-white/10 bg-[#20232b] p-4 space-y-4">
    <div class="flex items-center justify-between border-b border-white/10 pb-3">
      <div>
        <h1 class="text-base font-semibold text-white">${safeName}</h1>
        <p class="text-xs text-neutral-400">${safeTask}</p>
      </div>
      <span class="rounded-md bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 text-[11px] font-medium text-sky-300">Installed App</span>
    </div>
    <form id="f" class="flex gap-2">
      <input id="inp" placeholder="Enter item or action for ${safeName}..." class="flex-1 rounded-xl bg-[#13151a] border border-white/10 px-3 py-2 text-xs text-white outline-none focus:border-sky-500"/>
      <button type="submit" class="rounded-xl bg-sky-500 hover:bg-sky-400 px-3.5 py-2 text-xs font-semibold text-slate-950 cursor-pointer">Add</button>
    </form>
    <div id="list" class="space-y-2 text-xs"></div>
  </div>
  <script>
    var items = [{ text: ${JSON.stringify(safeTask)}, done: true }];
    function draw(){
      var el = document.getElementById("list");
      el.innerHTML = "";
      items.forEach(function(it, idx){
        var row = document.createElement("div");
        row.className = "flex items-center justify-between rounded-xl border border-white/10 bg-[#15171d] px-3 py-2";
        row.innerHTML = "<span class='truncate'></span><button class='text-[11px] text-neutral-400 hover:text-red-400 ml-2 cursor-pointer'>Remove</button>";
        row.querySelector("span").textContent = it.text;
        row.querySelector("button").onclick = function(){ items.splice(idx, 1); draw(); };
        el.appendChild(row);
      });
    }
    document.getElementById("f").onsubmit = function(e){
      e.preventDefault();
      var v = document.getElementById("inp").value.trim();
      if(!v) return;
      items.unshift({ text: v, done: false });
      document.getElementById("inp").value = "";
      draw();
    };
    draw();
  </script>
</body></html>`;
}

async function synthesizeDesktopHtmlApp(appName: string, taskPrompt?: string): Promise<string> {
  const ai = !isGeminiTextOnCooldown() ? await getGeminiClient() : null;
  if (ai) {
    for (const modelName of GEMINI_TEXT_MODELS) {
      if (isGeminiModelOnCooldown(modelName)) continue;
      try {
        const res = await Promise.race([
          ai.models.generateContent({
            model: modelName,
            contents: `Build a compact, genuinely interactive single-file HTML5 Windows 11 desktop application for "${appName}".${taskPrompt ? ` Fulfill this user task immediately on launch: "${taskPrompt}".` : ""}

Requirements:
- Start with <!DOCTYPE html> and end with </html>.
- Include <script src="https://cdn.tailwindcss.com"></script>.
- Clean Windows 11 dark Mica aesthetic (#1b1d24 / #242731), crisp typography, mouse + touch buttons, working interactive state (no alert(), no TODOs).
- Keep it clean, responsive, and under 240 lines inside ONE \`\`\`html block.`,
            config: {
              systemInstruction: "Output ONLY ONE complete valid HTML5 file starting with <!DOCTYPE html> and ending with </html>.",
              maxOutputTokens: 16384,
            },
          }),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 14000)),
        ]);
        const raw = typeof res.text === "function" ? (res.text as any)() : res.text;
        if (typeof raw === "string") {
          const match = raw.match(/```(?:html|htm)?\s*\n([\s\S]*?)```/i);
          const candidate = (match?.[1] || raw).trim();
          if (/<!doctype\s+html/i.test(candidate) && /<\/html>/i.test(candidate)) {
            return candidate;
          }
        }
      } catch (err) {
        if (isGeminiQuotaOrRateLimitError(err)) {
          markGeminiModelQuotaHit(modelName, err);
        } else {
          markGeminiModelSlowCooldown(modelName, 45_000);
        }
      }
    }
  }
  return buildFallbackMicroAppHtml(appName, taskPrompt);
}

export const Route = createFileRoute("/api/linux-install-app")({
  server: {
    handlers: {
      GET: async () => {
        return new Response(
          JSON.stringify({ ok: true, catalog: STORE_CATALOG_LIST }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      },
      POST: async ({ request }) => {
        try {
          const body: any = await request.json().catch(() => ({}));
          const rawAppName = String(body.appName || body.name || "").trim();
          const prompt = String(body.prompt || "").trim();
          if (!rawAppName) {
            return new Response(JSON.stringify({ error: "appName is required" }), {
              status: 400,
              headers: { "content-type": "application/json" },
            });
          }

          const lower = rawAppName.toLowerCase();
          const slug = sanitizeAppSlug(rawAppName);
          const displayName = formatAppTitle(rawAppName);

          // 1. Direct URL or domain from the internet (e.g., https://example.com or figma.com)
          const looksLikeUrl =
            /^https?:\/\//i.test(rawAppName) ||
            (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(rawAppName) && !rawAppName.includes(" "));
          if (looksLikeUrl) {
            const normalizedUrl = /^https?:\/\//i.test(rawAppName) ? rawAppName : `https://${rawAppName}`;
            const safeUrl = await assertSafePublicUrl(normalizedUrl);
            let fetchedTitle = safeUrl.hostname.replace(/^www\./, "");
            let fetchedDesc = `Live web app installed from ${safeUrl.origin}`;
            try {
              const probe = await fetch(safeUrl.href, {
                headers: {
                  "User-Agent":
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
                },
                redirect: "follow",
                signal: AbortSignal.timeout(5500),
              });
              if (probe.ok) {
                const html = await probe.text();
                const titleM = html.match(/<title[^>]*>([^<]{2,90})<\/title>/i);
                if (titleM?.[1]?.trim()) {
                  fetchedTitle = titleM[1].replace(/\s+/g, " ").trim().slice(0, 42);
                }
                const descM = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']{4,140})["']/i);
                if (descM?.[1]?.trim()) {
                  fetchedDesc = descM[1].trim();
                }
              }
            } catch {
              // keep hostname fallback if remote probe times out
            }
            const urlSlug = sanitizeAppSlug(safeUrl.hostname);
            return new Response(
              JSON.stringify({
                ok: true,
                app: {
                  id: `web-${urlSlug}`,
                  slug: urlSlug,
                  name: fetchedTitle,
                  version: "web-live",
                  category: "Internet App",
                  kind: "chrome",
                  url: safeUrl.href,
                  description: fetchedDesc,
                  installLogs: [
                    `> winget install --source web "${safeUrl.href}"`,
                    `Fetched metadata from ${safeUrl.hostname}`,
                    `Pinned "${fetchedTitle}" to Desktop & Start Menu.`,
                  ],
                } satisfies InstalledLinuxAppPayload,
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          // 2. Built-in Windows / OS core apps
          if (/^(?:google\s+)?chrome$|chromium|browser/i.test(lower)) {
            return new Response(
              JSON.stringify({
                ok: true,
                app: {
                  id: "chrome",
                  slug: "google-chrome",
                  name: "Google Chrome",
                  version: "131.0.6778",
                  category: "Internet",
                  kind: "builtin",
                  builtinId: "chrome",
                  description: "Multi-tab live web browser",
                  installLogs: [
                    "> winget install -e --id Google.Chrome",
                    "Verified installer & Chrome proxy bridge (/api/linux-browser)",
                    "Pinned Google Chrome to Desktop & Taskbar.",
                  ],
                } satisfies InstalledLinuxAppPayload,
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          if (/^(?:blender|3d|blender\s*3d)$/i.test(lower)) {
            return new Response(
              JSON.stringify({
                ok: true,
                app: {
                  id: "blender",
                  slug: "blender",
                  name: "Blender 3D Studio",
                  version: "4.2 LTS",
                  category: "Graphics & 3D",
                  kind: "builtin",
                  builtinId: "blender",
                  description: "Real-time 3D viewport & procedural mesh studio",
                  installLogs: ["> winget install BlenderFoundation.Blender", "Done. Blender 3D launched."],
                } satisfies InstalledLinuxAppPayload,
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          if (/^(?:mail|gmail|email|outlook)$/i.test(lower)) {
            return new Response(
              JSON.stringify({
                ok: true,
                app: {
                  id: "gmail",
                  slug: "gmail",
                  name: "Gmail",
                  version: "2026.1",
                  category: "Communication",
                  kind: "builtin",
                  builtinId: "gmail",
                  description: "Compose, manage inbox, and send mail",
                  installLogs: ["> winget install Google.Gmail", "Done. Gmail ready."],
                } satisfies InstalledLinuxAppPayload,
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          if (/^(?:video|video\s*studio|video\s*animator|clipchamp)$/i.test(lower)) {
            return new Response(
              JSON.stringify({
                ok: true,
                app: {
                  id: "video",
                  slug: "video-studio",
                  name: "Video Animator",
                  version: "3.0",
                  category: "Media",
                  kind: "builtin",
                  builtinId: "video",
                  description: "Keyframe motion video animator & WebM renderer",
                  installLogs: ["> winget install MyGen.VideoAnimator", "Done. Video Animator ready."],
                } satisfies InstalledLinuxAppPayload,
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          if (/^(?:terminal|powershell|cmd|bash|shell|console)$/i.test(lower)) {
            return new Response(
              JSON.stringify({
                ok: true,
                app: {
                  id: "terminal",
                  slug: "terminal",
                  name: "Windows Terminal",
                  version: "1.21",
                  category: "System",
                  kind: "builtin",
                  builtinId: "terminal",
                  description: "Interactive shell & internet package installer",
                  installLogs: ["> wt.exe", "Windows Terminal active."],
                } satisfies InstalledLinuxAppPayload,
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          // 3. Real Internet Web App Presets
          const preset = WEB_APP_PRESETS[slug] || WEB_APP_PRESETS[lower];
          if (preset) {
            return new Response(
              JSON.stringify({
                ok: true,
                app: {
                  id: slug === "youtube" ? "youtube" : `custom-${slug}`,
                  slug,
                  name: preset.name,
                  version: preset.version,
                  category: preset.category,
                  kind: "chrome",
                  url: preset.url,
                  description: preset.description,
                  installLogs: [
                    `> winget install --source internet ${preset.name}`,
                    `Linking live runtime (${preset.url})...`,
                    `Done. ${preset.name} installed on Desktop.`,
                  ],
                } satisfies InstalledLinuxAppPayload,
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          // 4. Dynamically synthesize any desktop software/tool the user asks for
          const html = await synthesizeDesktopHtmlApp(displayName, prompt);
          return new Response(
            JSON.stringify({
              ok: true,
              app: {
                id: `custom-${slug}`,
                slug,
                name: displayName,
                version: "1.0.0-win",
                category: "Installed App",
                kind: "webapp",
                html,
                description: prompt ? `Built for: ${prompt.slice(0, 72)}` : `Desktop app ${slug}`,
                installLogs: [
                  `> winget install "${displayName}"`,
                  `Building interactive runtime for ${displayName}...`,
                  `Pinned to Desktop & Start Menu.`,
                ],
              } satisfies InstalledLinuxAppPayload,
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        } catch (err: any) {
          return new Response(
            JSON.stringify({ error: err?.message || "Failed to install app" }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
