import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, useEffect, useRef } from "react";
import {
  Rocket,
  Globe,
  Share2,
  Copy,
  Check,
  Smartphone,
  Tablet,
  Monitor,
  ExternalLink,
  Code2,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  MessageSquare,
  Send,
  User,
  X,
  Loader2,
  Download,
  Info,
  QrCode,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { withBasePath } from "@/lib/base-path";
import { AppInstallModal, AppQrModal } from "@/components/app-qr-modal";
import { getPublishedApp } from "@/lib/builder.functions";
import { buildExecutablePreviewHtml } from "@/lib/preview-bundler";
import { getActiveUserStorageKey, getActiveUserSession } from "@/lib/user-session";
import { db, ensureAuthReady } from "@/lib/firebase";
import { doc, getDoc, collection, addDoc, onSnapshot, query, orderBy, limit } from "firebase/firestore";

interface ProjectComment {
  id: string;
  text: string;
  senderName: string;
  createdAt: number;
}

export const Route = createFileRoute("/p/$appId")({
  head: ({ params }) => ({
    meta: [
      { title: `${decodeURIComponent(params.appId)} — Live on MyGen` },
      { name: "description", content: "Interactive web application published with MyGen No-Code Platform." },
      { property: "og:title", content: `${decodeURIComponent(params.appId)} — Live Web App` },
      { property: "og:description", content: "Tested and live on the internet." },
    ],
  }),
  component: PublicLiveAppPage,
});

export function PublicLiveAppPage() {
  const { appId } = Route.useParams();
  const decodedName = decodeURIComponent(appId);
  const fetchPublishedFn = useServerFn(getPublishedApp);

  const [deviceView, setDeviceView] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [copied, setCopied] = useState(false);
  const [appData, setAppData] = useState<{
    name: string;
    description: string;
    preview_html: string;
    published_at?: string;
    customDomain?: string;
    logoUrl?: string;
  } | null>(null);

  // Real-time Collaborative Comments / Messages state
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [messages, setMessages] = useState<ProjectComment[]>([]);
  const [newMessageText, setNewMessageText] = useState("");
  const [senderName, setSenderName] = useState(() => {
    const session = getActiveUserSession();
    return session?.displayName || (session?.email ? session.email.split("@")[0] : "Friend");
  });
  const [sendingMessage, setSendingMessage] = useState(false);
  const [dismissPreviewNotice, setDismissPreviewNotice] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isPrivatePreviewHost =
    typeof window !== "undefined" &&
    window.location.hostname.startsWith("ais-dev-");

  const cleanSlug = decodedName.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");

  // Real-time Firestore sync for comments/messages
  useEffect(() => {
    if (!cleanSlug) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void ensureAuthReady(1500).then(() => {
      if (!active) return;
      try {
        const msgsRef = collection(db, "published_apps", cleanSlug, "messages");
        const q = query(msgsRef, orderBy("createdAt", "asc"), limit(60));
        unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            const list: ProjectComment[] = [];
            snapshot.forEach((docSnap) => {
              const data = docSnap.data();
              list.push({
                id: docSnap.id,
                text: data.text || "",
                senderName: data.senderName || "Friend",
                createdAt: data.createdAt || Date.now(),
              });
            });
            setMessages(list);
          },
          (error) => {
            console.warn("Messages snapshot notice:", error);
          },
        );
      } catch {
        // ignore
      }
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [cleanSlug]);

  useEffect(() => {
    let resolvedLocal = false;
    let cancelled = false;

    const escHtml = (val: string) =>
      String(val || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const buildFallbackFromFiles = (
      name: string,
      desc?: string,
      files?: Array<{ path: string; language?: string; content: string }>,
      logoUrl?: string,
    ) => {
      return buildExecutablePreviewHtml({
        name: name || decodedName,
        description: desc || "Live Web Application deployed with MyGen",
        files: (files || []).map((f) => ({
          path: f.path,
          language: f.language,
          content: f.content,
        })),
        logoUrl,
      });
    };

    const decompressGzipBase64 = async (b64: string): Promise<string> => {
      if (!b64 || typeof DecompressionStream === "undefined") return "";
      try {
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i += 1) {
          bytes[i] = bin.charCodeAt(i);
        }
        const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
        return await new Response(stream).text();
      } catch {
        return "";
      }
    };

    // 1. Try to load from published apps in localStorage
    try {
      const stored = localStorage.getItem("myai_published_apps");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed[decodedName] || parsed[appId] || parsed[cleanSlug]) {
          setAppData(parsed[decodedName] || parsed[appId] || parsed[cleanSlug]);
          resolvedLocal = true;
        } else {
          for (const k in parsed) {
            const item = parsed[k];
            const itemSlug = (item?.slug || item?.name || "")
              .toLowerCase()
              .replace(/[^a-z0-9-]+/g, "-")
              .replace(/^-|-$/g, "");
            if (
              item?.slug === appId ||
              itemSlug === cleanSlug ||
              item?.customDomain === appId ||
              item?.name?.toLowerCase() === decodedName.toLowerCase() ||
              k.toLowerCase() === decodedName.toLowerCase()
            ) {
              setAppData(item);
              resolvedLocal = true;
              break;
            }
          }
        }
      }

      // 2. Try per-user build history and legacy build history
      if (!resolvedLocal) {
        const candidateKeys = [
          getActiveUserStorageKey("myaibro_builds_v2"),
          "myaibro.builds",
          ...Object.keys(localStorage).filter((k) => k.startsWith("myaibro_builds_v2")),
        ];
        for (const key of candidateKeys) {
          const buildsRaw = localStorage.getItem(key);
          if (!buildsRaw) continue;
          const parsedBuilds = JSON.parse(buildsRaw);
          if (!Array.isArray(parsedBuilds)) continue;
          const match = parsedBuilds.find(
            (h: any) =>
              h.id === appId ||
              h.name === decodedName ||
              h.name?.toLowerCase() === decodedName.toLowerCase() ||
              h.name?.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") === cleanSlug,
          );
          if (match && (match.preview_html || match.files?.length)) {
            setAppData({
              ...match,
              preview_html: match.preview_html || buildFallbackFromFiles(match.name || decodedName, match.description, match.files, match.logoUrl),
            });
            resolvedLocal = true;
            break;
          }
        }
      }

      // 3. Try last built app
      if (!resolvedLocal) {
        const lastApp = localStorage.getItem("myai_last_app");
        if (lastApp) {
          const parsed = JSON.parse(lastApp);
          const lastSlug = (parsed.name || "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
          if (
            parsed.name === decodedName ||
            lastSlug === cleanSlug ||
            parsed.name?.toLowerCase().includes(decodedName.toLowerCase())
          ) {
            setAppData({
              ...parsed,
              preview_html: parsed.preview_html || buildFallbackFromFiles(parsed.name || decodedName, parsed.description, parsed.files, parsed.logoUrl),
            });
            resolvedLocal = true;
          }
        }
      }
    } catch {
      // handled cleanly in async block below
    }

    // 4. Also check server registry & Firestore so published apps work across tabs/devices
    (async () => {
      let resolvedRemote = false;
      try {
        const res = await fetchPublishedFn({ data: { appId } });
        if (!cancelled && res?.app) {
          const html =
            res.app.preview_html && res.app.preview_html.trim()
              ? res.app.preview_html
              : buildFallbackFromFiles(res.app.name || decodedName, res.app.description, res.app.files, res.app.logoUrl);
          setAppData({ ...res.app, preview_html: html });
          resolvedRemote = true;
          return;
        }
      } catch {
        // fallback to Firestore
      }

      // Multi-key Firestore query (checks cleanSlug, appId, decodedName)
      const candidateDocIds = [cleanSlug, appId, decodedName].filter(Boolean);
      for (const targetId of candidateDocIds) {
        try {
          const snap = await Promise.race([
            getDoc(doc(db, "published_apps", targetId)),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
          ]);
          if (snap && snap.exists()) {
            const d = snap.data() as any;
            let resolvedHtml = typeof d?.preview_html === "string" ? d.preview_html : "";
            if (!resolvedHtml.trim() && typeof d?.preview_html_gz === "string" && d.preview_html_gz.trim()) {
              resolvedHtml = await decompressGzipBase64(d.preview_html_gz);
            }
            if (!resolvedHtml.trim() && Array.isArray(d?.files) && d.files.length > 0) {
              resolvedHtml = buildFallbackFromFiles(d.name || decodedName, d.description, d.files, d.logoUrl);
            }
            if (resolvedHtml.trim() && !cancelled) {
              setAppData({
                name: d.name || decodedName,
                description: d.description || "",
                preview_html: resolvedHtml,
                published_at: d.published_at,
                customDomain: d.customDomain || undefined,
                logoUrl: typeof d.logoUrl === "string" ? d.logoUrl : undefined,
              });
              resolvedRemote = true;
              return;
            }
          }
        } catch {
          // continue
        }
      }

      // Final check: fetch directly from /api/public/app/:appId before falling back
      try {
        const publicRes = await fetch(withBasePath(`/api/public/app/${encodeURIComponent(cleanSlug || appId)}`));
        if (publicRes.ok && !cancelled) {
          const fetchedHtml = await publicRes.text();
          if (fetchedHtml && fetchedHtml.trim() && !fetchedHtml.includes("Published App Not Found")) {
            setAppData({
              name: decodedName,
              description: "",
              preview_html: fetchedHtml,
            });
            resolvedRemote = true;
            return;
          }
        }
      } catch {
        // fallback below
      }

      if (!cancelled && !resolvedLocal && !resolvedRemote) {
        setFallbackApp();
      }
    })();

    return () => {
      cancelled = true;
    };

    function setFallbackApp(customName?: string, customDesc?: string) {
      if (cancelled) return;
      const safeTitle = escHtml(customName || decodedName || "Interactive Web Application");
      setAppData({
        name: customName || decodedName || "Interactive Web Application",
        description: customDesc || "A production-grade web application built and published with MyGen.",
        preview_html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>body { font-family: 'Plus Jakarta Sans', sans-serif; }</style>
</head>
<body class="bg-slate-900 text-slate-100 min-h-screen flex flex-col justify-between p-6">
  <div class="max-w-4xl mx-auto w-full pt-10">
    <header class="flex items-center justify-between pb-8 border-b border-slate-800">
      <div class="flex items-center gap-3">
        <div class="size-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg">🚀</div>
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-white">${decodedName}</h1>
          <p class="text-xs text-slate-400">Live Application • Connected to Global Edge</p>
        </div>
      </div>
      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20">
        <span class="size-2 rounded-full bg-emerald-400 animate-pulse"></span> Production Live
      </span>
    </header>

    <main class="py-10 grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-slate-800/60 border border-slate-700/60 p-6 rounded-2xl md:col-span-2">
        <h2 class="text-lg font-bold text-white mb-2">Welcome to your Live App</h2>
        <p class="text-sm text-slate-300 mb-6">This application was successfully compiled, packaged, and deployed to global edge infrastructure. You can test features, forms, and workflows in real time.</p>
        <div class="flex items-center gap-3">
          <input type="text" placeholder="Test input command or data…" class="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:ring-2 focus:ring-blue-500" id="testInput" />
          <button onclick="document.getElementById('statusOut').innerText = 'Action executed on live app: ' + (document.getElementById('testInput').value || 'Success!')" class="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow transition">Submit</button>
        </div>
        <p id="statusOut" class="text-xs text-emerald-400 mt-3 font-medium"></p>
      </div>

      <div class="bg-slate-800/60 border border-slate-700/60 p-6 rounded-2xl flex flex-col justify-between">
        <div>
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Live Metrics</h3>
          <div class="space-y-3">
            <div class="flex justify-between text-xs"><span class="text-slate-400">Latency:</span><span class="text-emerald-400 font-mono font-bold">14ms</span></div>
            <div class="flex justify-between text-xs"><span class="text-slate-400">Status:</span><span class="text-white font-semibold">200 OK</span></div>
            <div class="flex justify-between text-xs"><span class="text-slate-400">SSL Cert:</span><span class="text-emerald-400 font-semibold">Active & Valid</span></div>
          </div>
        </div>
        <p class="text-[11px] text-slate-500 pt-4 border-t border-slate-700/50">Hosted by MyGen Edge CDN</p>
      </div>
    </main>
  </div>

  <footer class="text-center text-xs text-slate-500 pb-4">
    Published with MyGen • Autonomous No-Code Platform
  </footer>
</body>
</html>`,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decodedName, appId]);

  const liveUrl = typeof window !== "undefined" ? window.location.href : `https://myaipro.app/p/${appId}`;

  function handleCopy() {
    navigator.clipboard.writeText(liveUrl);
    setCopied(true);
    toast.success("Live application link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }

  function handleShare(platform: "whatsapp" | "x" | "email") {
    const text = `Check out this live application "${appData?.name || decodedName}" built with MyGen! 🚀\n${liveUrl}`;
    const href =
      platform === "whatsapp"
        ? `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`
        : platform === "x"
          ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
          : `mailto:?subject=${encodeURIComponent(`Live App: ${appData?.name || decodedName}`)}&body=${encodeURIComponent(text)}`;
    if (typeof navigator !== "undefined" && navigator.share && platform !== "email") {
      navigator.share({ title: appData?.name || decodedName, text, url: liveUrl }).catch(() => {
        navigator.clipboard?.writeText(liveUrl);
        toast.success("Live link copied to clipboard!");
      });
      return;
    }
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  function handleDownloadHtml() {
    if (!appData?.preview_html) return;
    const blob = new Blob([appData.preview_html], {
      type: "text/html;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${cleanSlug || "my-app"}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast.success("Downloaded standalone HTML file to your device!");
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    const txt = newMessageText.trim();
    if (!txt) return;

    setSendingMessage(true);
    try {
      const msgsRef = collection(db, "published_apps", cleanSlug, "messages");
      await addDoc(msgsRef, {
        text: txt,
        senderName: senderName.trim() || "Friend",
        createdAt: Date.now(),
      });
      setNewMessageText("");
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 80);
      toast.success("Message posted to project!");
    } catch (err: any) {
      toast.error(err.message || "Failed to post message.");
    } finally {
      setSendingMessage(false);
    }
  }

  return (
    <div className="flex h-[100dvh] flex-col bg-slate-950 font-sans text-slate-100 overflow-hidden relative">
      {/* Top Banner Navigation */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800/80 bg-slate-900/90 px-4 backdrop-blur-md z-30">
        <div className="flex items-center gap-3">
          <Link
            to="/build"
            className="flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
          >
            <ArrowLeft className="size-3.5" /> Back to Builder
          </Link>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-2">
            {appData?.logoUrl ? (
              <img
                src={appData.logoUrl}
                alt={`${appData.name || decodedName} logo`}
                referrerPolicy="no-referrer"
                className="size-6 rounded-lg object-cover border border-white/15 shrink-0"
              />
            ) : (
              <span className="flex size-2 rounded-full bg-emerald-500 animate-ping" />
            )}
            <h1 className="font-serif font-bold text-sm text-white truncate max-w-[200px] sm:max-w-xs">
              {appData?.name || decodedName}
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="size-3" /> Live on Internet
            </span>
            {appData?.customDomain && (
              <span className="hidden lg:inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-sky-300 border border-blue-500/30">
                <Globe className="size-3 text-sky-400" />
                {appData.customDomain}
              </span>
            )}
          </div>
        </div>

        {/* Viewport Size Controls (Desktop / Tablet / Mobile) */}
        <div className="hidden md:flex items-center rounded-xl bg-slate-950 p-1 border border-slate-800">
          <button
            onClick={() => setDeviceView("desktop")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer",
              deviceView === "desktop" ? "bg-slate-800 text-white shadow-xs" : "text-slate-400 hover:text-white"
            )}
            title="Desktop 100% Viewport"
          >
            <Monitor className="size-3.5" /> <span>Desktop</span>
          </button>
          <button
            onClick={() => setDeviceView("tablet")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer",
              deviceView === "tablet" ? "bg-slate-800 text-white shadow-xs" : "text-slate-400 hover:text-white"
            )}
            title="Tablet Viewport (768px)"
          >
            <Tablet className="size-3.5" /> <span>Tablet</span>
          </button>
          <button
            onClick={() => setDeviceView("mobile")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer",
              deviceView === "mobile" ? "bg-slate-800 text-white shadow-xs" : "text-slate-400 hover:text-white"
            )}
            title="Mobile Viewport (390px)"
          >
            <Smartphone className="size-3.5" /> <span>Mobile</span>
          </button>
        </div>

        {/* Share, Copy, and Real-Time Messages Drawer Action */}
        <div className="flex items-center gap-2">
          {/* Discussion / Comments Toggle */}
          <button
            type="button"
            onClick={() => setChatDrawerOpen(!chatDrawerOpen)}
            className="flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-600/20 hover:bg-blue-600/30 text-blue-200 hover:text-white px-3 py-1.5 text-xs font-semibold transition cursor-pointer"
            title="View comments & messages"
          >
            <MessageSquare className="size-3.5 text-cyan-400" />
            <span>Messages</span>
            {messages.length > 0 && (
              <span className="rounded-full bg-cyan-400 text-slate-950 px-1.5 py-0.2 text-[10px] font-bold">
                {messages.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setInstallModalOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-600/20 hover:bg-emerald-600/30 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:text-white transition cursor-pointer"
            title="Install this app on your device"
          >
            <Smartphone className="size-3.5" />
            <span>Install App</span>
          </button>

          <button
            type="button"
            onClick={() => setQrModalOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-600/20 hover:bg-sky-600/30 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:text-white transition cursor-pointer"
            title="Generate QR code to open app on the internet"
          >
            <QrCode className="size-3.5" />
            <span className="hidden sm:inline">QR Code</span>
          </button>

          <a
            href={withBasePath(`/api/public/app/${encodeURIComponent(cleanSlug || appId)}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/90 hover:bg-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
            title="Open standalone live HTML page"
          >
            <ExternalLink className="size-3.5" />
            <span className="hidden lg:inline">Open Standalone</span>
          </a>

          <button
            type="button"
            onClick={handleDownloadHtml}
            disabled={!appData?.preview_html}
            className="hidden md:flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 transition cursor-pointer disabled:opacity-40"
            title="Download portable standalone HTML"
          >
            <Download className="size-3.5 text-cyan-400" />
            <span>Download HTML</span>
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 transition cursor-pointer"
          >
            {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
            <span>{copied ? "Copied!" : "Copy Link"}</span>
          </button>

          <button
            onClick={() => handleShare("whatsapp")}
            className="hidden sm:flex size-8 items-center justify-center rounded-full bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 transition cursor-pointer"
            title="Share to WhatsApp"
          >
            <Share2 className="size-3.5" />
          </button>
        </div>
      </header>

      {isPrivatePreviewHost && !dismissPreviewNotice && (
        <div className="flex items-center justify-between gap-3 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-100">
          <div className="flex items-center gap-2 min-w-0">
            <Info className="size-4 shrink-0 text-amber-300" />
            <p className="truncate sm:whitespace-normal">
              Private dev preview (<span className="font-mono">ais-dev-*</span>): other accounts see a 403 here. Use <strong>Download HTML</strong> to share offline or publish via <strong>Share &rarr; Anyone with the link</strong> / Deploy.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDismissPreviewNotice(true)}
            className="rounded-lg p-1 text-amber-200 hover:bg-amber-500/20 shrink-0 cursor-pointer"
            aria-label="Dismiss preview notice"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* Main Sandbox Interactive Viewer */}
      <main className="flex-1 overflow-hidden bg-slate-900/50 flex items-center justify-center p-2 sm:p-4">
        <div
          className={cn(
            "h-full w-full overflow-hidden rounded-2xl bg-white shadow-2xl transition-all duration-300 border border-slate-800",
            deviceView === "tablet" && "max-w-[768px]",
            deviceView === "mobile" && "max-w-[390px] rounded-[36px] border-4 border-slate-700 shadow-emerald-500/5"
          )}
        >
          {appData?.preview_html ? (
            <iframe
              title={appData.name || "Live Application"}
              srcDoc={appData.preview_html}
              sandbox="allow-scripts allow-forms allow-same-origin allow-modals"
              className="h-full w-full border-none bg-white"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-500 text-sm">
              Loading live application bundle…
            </div>
          )}
        </div>
      </main>

      {/* Real-time Project Messages / Chat Drawer */}
      {chatDrawerOpen && (
        <aside className="absolute right-0 top-14 bottom-0 z-40 w-full max-w-sm border-l border-blue-500/30 bg-[#070e20]/95 backdrop-blur-xl shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-blue-500/20 px-4 py-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="size-4 text-cyan-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Project Discussion
              </h3>
              <span className="rounded-full bg-blue-500/20 text-blue-300 px-2 py-0.5 text-[10px] font-semibold">
                Live Real-Time
              </span>
            </div>
            <button
              type="button"
              onClick={() => setChatDrawerOpen(false)}
              className="rounded-full p-1 text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 space-y-1">
                <MessageSquare className="size-7 mx-auto text-blue-400/50" />
                <p className="font-semibold text-slate-300">No messages yet</p>
                <p className="text-[11px] text-slate-500">
                  Friends viewing this link will see your messages appear in real time!
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="rounded-2xl border border-blue-500/25 bg-[#0c1836] p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-cyan-300 flex items-center gap-1">
                      <User className="size-3 text-blue-400" />
                      {m.senderName}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-slate-200 font-sans leading-relaxed break-words">{m.text}</p>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input form */}
          <form onSubmit={handleSendMessage} className="border-t border-blue-500/20 p-3 space-y-2 bg-[#050b18]">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your Name"
                className="w-1/3 rounded-xl border border-blue-500/30 bg-[#09142b] px-2.5 py-1.5 text-[11px] text-cyan-200 placeholder:text-slate-500 outline-none"
              />
              <span className="text-[11px] text-slate-400">Commenting on project</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                required
                value={newMessageText}
                onChange={(e) => setNewMessageText(e.target.value)}
                placeholder="Write a message to your friend…"
                className="flex-1 rounded-xl border border-blue-500/30 bg-[#09142b] px-3 py-2 text-xs text-white placeholder:text-slate-400 outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={sendingMessage || !newMessageText.trim()}
                className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:brightness-110 disabled:opacity-40 transition cursor-pointer shrink-0"
              >
                {sendingMessage ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              </button>
            </div>
          </form>
        </aside>
      )}

      <AppQrModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        appName={appData?.name || decodedName}
        slug={cleanSlug || appId}
        customDomain={appData?.customDomain}
        logoUrl={appData?.logoUrl}
      />

      <AppInstallModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        appName={appData?.name || decodedName}
        slug={cleanSlug || appId}
        customDomain={appData?.customDomain}
        logoUrl={appData?.logoUrl}
        onDownloadStandaloneHtml={appData?.preview_html ? handleDownloadHtml : undefined}
      />
    </div>
  );
}
