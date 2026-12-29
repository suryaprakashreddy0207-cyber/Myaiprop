import { memo, useMemo, useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";
import {
  Check,
  Copy,
  Share2,
  Download,
  ShoppingBag,
  ExternalLink,
  Smartphone,
  Tablet,
  Monitor,
  PhoneCall,
  MessageSquare,
  MapPin,
  Camera,
  Play,
  Volume2,
  Battery,
  Zap,
  Settings,
  Calculator,
  Mail,
  Music,
  Compass,
  FileText,
  Table as TableIcon,
  Pencil,
  Plus,
  Trash2,
  Eye,
  X,
  ArrowLeft,
  ArrowUpRight,
  Code2,
  Globe,
  Link2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  generatePdfDataUrl,
  triggerPdfDownload,
  extractSpreadsheetFromContent,
  triggerSpreadsheetDownload,
} from "@/lib/pdf-generator";

function parseKeyValue(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*([a-zA-Z_]+)\s*:\s*(.+)\s*$/);
    if (m) out[m[1].toLowerCase()] = m[2].trim();
  }
  return out;
}

import { getUserAddress, setUserAddress } from "@/lib/subscription";

function OrderCard({ raw }: { raw: string }) {
  const [confirmed, setConfirmed] = useState(false);
  const [address, setAddress] = useState(() => getUserAddress());
  const o = parseKeyValue(raw);
  return (
    <div className="my-3 rounded-2xl border border-blue-500/35 bg-[#0c1938] p-4 text-white">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-300">
        <ShoppingBag className="size-3.5" /> Draft order
      </div>
      <p className="text-sm font-medium text-white">{o.item ?? "Item"}</p>
      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-blue-200/75">
        {o.qty && (
          <>
            <dt>Qty</dt>
            <dd className="text-white">{o.qty}</dd>
          </>
        )}
        {o.price && (
          <>
            <dt>Price</dt>
            <dd className="text-white">{o.price}</dd>
          </>
        )}
        {o.retailer && (
          <>
            <dt>Retailer</dt>
            <dd className="text-white">{o.retailer}</dd>
          </>
        )}
        {o.notes && (
          <>
            <dt>Notes</dt>
            <dd className="text-white">{o.notes}</dd>
          </>
        )}
      </dl>
      <div className="mt-3">
        <div className="flex items-center justify-between pb-1 text-[11px] text-blue-200/75">
          <span>Shipping Address</span>
          <button
            type="button"
            onClick={() => {
              if ("geolocation" in navigator) {
                toast.info("Retrieving device location for address...");
                navigator.geolocation.getCurrentPosition(
                  (pos) => {
                    const addr = `Current Location (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`;
                    setAddress(addr);
                    setUserAddress(addr);
                    toast.success("Address auto-filled from current location!");
                  },
                  () => {
                    const saved = getUserAddress() || "Indiranagar, Bengaluru, Karnataka 560038, India";
                    setAddress(saved);
                    toast.info("Saved shipping address auto-filled.");
                  }
                );
              } else {
                const saved = getUserAddress() || "Indiranagar, Bengaluru, Karnataka 560038, India";
                setAddress(saved);
                toast.info("Saved shipping address auto-filled.");
              }
            }}
            className="text-cyan-300 hover:underline font-medium cursor-pointer"
          >
            Auto-fill address
          </button>
        </div>
        <textarea
          value={address}
          onChange={(e) => {
            setAddress(e.target.value);
            setUserAddress(e.target.value);
          }}
          placeholder="Shipping address (street, city, state, postal code)"
          rows={2}
          className="w-full resize-none rounded-xl border border-blue-500/30 bg-[#081226] px-3 py-2 text-xs text-white placeholder:text-blue-300/50 outline-none focus:border-cyan-400"
        />
      </div>
      <div className="mt-3 flex gap-2">
        {o.url && (
          <a
            href={o.url}
            target="_blank"
            rel="noreferrer"
            className="flex flex-1 items-center justify-center gap-1 rounded-full border border-blue-400/30 py-2 text-xs font-medium text-blue-100 hover:bg-blue-600/20"
          >
            <ExternalLink className="size-3" /> Open on retailer
          </a>
        )}
        <button
          disabled={!address.trim() || confirmed}
          onClick={() => {
            setConfirmed(true);
            toast.success(
              "Order confirmed — complete checkout on the retailer's site.",
            );
          }}
          className="flex-1 rounded-full bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 cursor-pointer"
        >
          {confirmed ? "Confirmed ✓" : "Confirm order"}
        </button>
      </div>
    </div>
  );
}

function getDeviceIcon(action: string, app?: string) {
  const a = (app || action || "").toLowerCase();
  if (action === "open_url" || a.startsWith("http") || a.includes("browser") || a.includes("website") || a.includes("url")) return Globe;
  if (a.includes("youtube") || a.includes("video")) return Play;
  if (a.includes("call") || a.includes("phone") || a.includes("dial")) return PhoneCall;
  if (a.includes("message") || a.includes("sms") || a.includes("chat") || a.includes("whatsapp") || a.includes("telegram")) return MessageSquare;
  if (a.includes("map") || a.includes("geo") || a.includes("navigate") || a.includes("location")) return MapPin;
  if (a.includes("camera") || a.includes("photo")) return Camera;
  if (a.includes("music") || a.includes("spotify")) return Music;
  if (a.includes("mail") || a.includes("gmail")) return Mail;
  if (a.includes("calc")) return Calculator;
  if (a.includes("battery")) return Battery;
  if (a.includes("vibrate")) return Smartphone;
  if (a.includes("torch") || a.includes("flashlight")) return Zap;
  if (a.includes("setting")) return Settings;
  return Smartphone;
}

export function DeviceActionCard({ raw }: { raw: string }) {
  const d = parseKeyValue(raw);
  const [executed, setExecuted] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState<string | null>(null);

  const action = d.action || "open_app";
  const appName = d.app || d.name || (action === "open_url" ? "Website" : "Mobile App");
  const title = d.title || (action === "open_url" ? `Open ${appName}` : `Open ${appName} on Mobile`);
  const scheme = d.scheme || "";
  const webFallback = d.web_fallback || d.url || "";
  const intent = d.intent || "";
  const details = d.details || `Control command for your device`;

  const Icon = getDeviceIcon(action, appName);

  const executeAction = useCallback(() => {
    try {
      const openUrlViaAnchor = (url: string) => {
        const a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      };

      if (action === "open_url" && webFallback) {
        openUrlViaAnchor(webFallback);
        toast.success(`Opening ${appName}...`);
        setExecuted(true);
        return;
      }

      if (action === "vibrate") {
        if ("vibrate" in navigator) {
          navigator.vibrate([200, 100, 200, 100, 300]);
          toast.success("Device vibrated!");
        } else {
          toast.info("Vibration is supported on mobile devices.");
        }
        setExecuted(true);
        return;
      }

      if (action === "battery") {
        if ("getBattery" in navigator) {
          (navigator as any).getBattery().then((b: any) => {
            const pct = Math.round(b.level * 100);
            const status = b.charging ? "Charging" : "Discharging";
            setBatteryLevel(`${pct}% (${status})`);
            toast.success(`Battery: ${pct}% - ${status}`);
          });
        } else {
          toast.info("Battery API not supported on this browser.");
        }
        setExecuted(true);
        return;
      }

      if (action === "call" && d.number) {
        window.location.href = `tel:${d.number.replace(/\s+/g, "")}`;
        setExecuted(true);
        return;
      }

      if (action === "sms") {
        const num = d.number || "";
        const body = encodeURIComponent(d.body || "");
        window.location.href = `sms:${num}?body=${body}`;
        setExecuted(true);
        return;
      }

      if (action === "maps") {
        const query = encodeURIComponent(d.query || d.destination || appName);
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        if (isMobile) {
          window.location.href = `geo:0,0?q=${query}`;
          setTimeout(() => {
            openUrlViaAnchor(`https://maps.google.com/?q=${query}`);
          }, 800);
        } else {
          openUrlViaAnchor(`https://maps.google.com/?q=${query}`);
        }
        setExecuted(true);
        return;
      }

      // Open App logic (Mobile Deep Link + Intent + Web Fallback)
      const targetUrl = scheme || intent || webFallback;
      if (!targetUrl) {
        toast.info(`Triggered ${appName}`);
        setExecuted(true);
        return;
      }

      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

      if (isMobile) {
        // Try native app scheme first
        if (scheme) {
          window.location.href = scheme;
        } else if (intent) {
          window.location.href = intent;
        } else if (webFallback) {
          openUrlViaAnchor(webFallback);
        }

        // Fallback to web after 1.2s if app wasn't installed
        if (webFallback && scheme) {
          setTimeout(() => {
            window.location.href = webFallback;
          }, 1200);
        }
      } else {
        // On desktop, open web app or universal link
        if (webFallback || scheme) {
          openUrlViaAnchor(webFallback || scheme);
        }
      }

      toast.success(`Opening ${appName} on your device...`);
      setExecuted(true);
    } catch {
      toast.error(`Could not launch ${appName}`);
    }
  }, [action, appName, scheme, intent, webFallback, d.number, d.body, d.query, d.destination]);

  const executedRef = useRef(false);

  // Auto trigger once on mount for seamless device interaction
  useEffect(() => {
    if (executedRef.current) return;
    const isMobile = typeof navigator !== "undefined" && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile && (action === "open_app" || action === "vibrate")) {
      executedRef.current = true;
      const t = setTimeout(() => {
        executeAction();
      }, 400);
      return () => clearTimeout(t);
    }
  }, [action, executeAction]);

  return (
    <div className="my-3 rounded-2xl border border-blue-500/35 bg-gradient-to-br from-[#0e1b3d] via-[#091229] to-[#060c1d] p-4 shadow-md text-white">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
          <Icon className="size-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-blue-500/20 border border-blue-400/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              {action === "open_url" ? "Website Link" : "Device Action"}
            </span>
            {batteryLevel && (
              <span className="text-[11px] font-mono text-blue-200/80">{batteryLevel}</span>
            )}
          </div>
          <h4 className="truncate text-sm font-semibold text-white mt-0.5">{title}</h4>
          <p className="truncate text-xs text-blue-200/75">{details}</p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 pt-2 border-t border-blue-500/20">
        <button
          onClick={executeAction}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition shadow-sm cursor-pointer",
            executed
              ? "bg-[#0c1938] text-white border border-blue-400/40"
              : "bg-blue-600 text-white hover:bg-blue-500"
          )}
        >
          <Icon className="size-4" />
          <span>
            {executed
              ? `Opened ${appName}`
              : action === "open_url"
                ? `Open Website`
                : `Open on Device`}
          </span>
        </button>

        {webFallback && (
          <a
            href={webFallback}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1 rounded-xl border border-blue-500/30 bg-[#0c1938] px-3 py-2.5 text-xs font-medium text-blue-100 hover:bg-blue-600/25 transition"
          >
            <ExternalLink className="size-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}

function extractYouTubeId(url: string): string | null {
  try {
    const cleanUrl = url.trim().replace(/[>)\s]+$/, "");
    const u = new URL(cleanUrl);
    if (u.hostname === "youtu.be") return u.pathname.slice(1).split("?")[0];
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname === "/watch") return u.searchParams.get("v");
      if (u.pathname.startsWith("/embed/")) return u.pathname.split("/")[2]?.split("?")[0] || null;
      if (u.pathname.startsWith("/shorts/")) return u.pathname.split("/")[2]?.split("?")[0] || null;
      if (u.pathname.startsWith("/v/")) return u.pathname.split("/")[2]?.split("?")[0] || null;
    }
  } catch {
    // Check regex fallback for raw IDs
    const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
    if (m) return m[1];
  }
  return null;
}

export function YouTubePlayerCard({ id, title }: { id: string; title?: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbError, setThumbError] = useState(false);

  const thumbUrl = thumbError
    ? `https://img.youtube.com/vi/${id}/0.jpg`
    : `https://img.youtube.com/vi/${id}/hqdefault.jpg`;

  return (
    <div className="my-3.5 overflow-hidden rounded-2xl border border-black/10 bg-surface shadow-md dark:border-white/10 max-w-lg transition hover:shadow-lg">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 px-3.5 py-2.5 bg-surface/80 backdrop-blur-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex size-6 items-center justify-center rounded-full bg-red-600 text-white shadow-sm shrink-0">
            <Play className="size-3 fill-white ml-0.5" />
          </span>
          <div className="min-w-0">
            <span className="block truncate text-xs font-semibold text-ink">
              {title || "YouTube Video Player"}
            </span>
            <span className="block text-[10px] text-muted-foreground uppercase tracking-wider">
              Integrated Player
            </span>
          </div>
        </div>
        <a
          href={`https://www.youtube.com/watch?v=${id}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition hover:text-ink hover:bg-canvas shrink-0"
        >
          <span>Open on YouTube</span>
          <ExternalLink className="size-3" />
        </a>
      </div>

      {/* Video player / preview */}
      <div className="relative aspect-video w-full bg-black">
        {isPlaying ? (
          <iframe
            className="h-full w-full border-none"
            src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0&enablejsapi=1`}
            title={title || "YouTube video player"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <div
            onClick={() => setIsPlaying(true)}
            className="group relative h-full w-full cursor-pointer overflow-hidden"
          >
            <img
              src={thumbUrl}
              alt={title || "YouTube video thumbnail"}
              onError={() => setThumbError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 opacity-90 group-hover:opacity-100"
            />
            {/* Play Button Overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[1px] transition group-hover:bg-black/20">
              <div className="flex size-14 items-center justify-center rounded-full bg-red-600 text-white shadow-xl transition-transform duration-200 group-hover:scale-110 ring-4 ring-white/30">
                <Play className="size-6 fill-white ml-0.5" />
              </div>
            </div>
            <div className="absolute bottom-2 left-2 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
              Click to Play directly in Chat
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function tokenizeLine(line: string): React.ReactNode {
  const tokenRegex = /(\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|export|from|as|default|const|let|var|function|return|if|else|switch|case|break|continue|for|while|do|async|await|class|extends|new|this|typeof|instanceof|try|catch|finally|throw|def|elif|lambda|pass|yield|with|interface|type|enum|public|private|protected|readonly|implements|package)\b|\b\d+(?:\.\d+)?\b|\b[A-Z][a-zA-Z0-9_]*\b|[{}()[\].,;:+\-*/%=<>!&|^~?]+|[^\s{}()[\].,;:+\-*/%=<>!&|^~?]+|\s+)/g;

  const parts: React.ReactNode[] = [];
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    const text = match[0];
    if (text.startsWith("//") || text.startsWith("#")) {
      parts.push(<span key={key++} className="text-zinc-500 italic">{text}</span>);
    } else if (text.startsWith('"') || text.startsWith("'") || text.startsWith("`")) {
      parts.push(<span key={key++} className="text-emerald-300">{text}</span>);
    } else if (
      /^(import|export|from|as|default|const|let|var|function|return|if|else|switch|case|break|continue|for|while|do|async|await|class|extends|new|this|typeof|instanceof|try|catch|finally|throw|def|elif|lambda|pass|yield|with|interface|type|enum|public|private|protected|readonly|implements|package)$/.test(text)
    ) {
      parts.push(<span key={key++} className="text-purple-400 font-semibold">{text}</span>);
    } else if (/^(true|false|True|False|null|undefined|None)$/.test(text)) {
      parts.push(<span key={key++} className="text-amber-400 font-medium">{text}</span>);
    } else if (/^\d+(?:\.\d+)?$/.test(text)) {
      parts.push(<span key={key++} className="text-amber-300">{text}</span>);
    } else if (/^[A-Z][a-zA-Z0-9_]*$/.test(text)) {
      parts.push(<span key={key++} className="text-sky-300 font-medium">{text}</span>);
    } else {
      parts.push(<span key={key++} className="text-zinc-200">{text}</span>);
    }
  }

  return parts.length > 0 ? parts : line;
}

function isCodePreviewable(lang: string, code: string): boolean {
  if (lang === "html" || lang === "htm" || lang === "svg" || lang === "xml" || lang === "css") {
    return true;
  }
  if (lang === "jsx" || lang === "tsx" || lang === "react") {
    return true;
  }
  if (lang === "javascript" || lang === "js" || lang === "typescript" || lang === "ts") {
    return (
      /return\s*\(?\s*<[a-zA-Z]/.test(code) ||
      /document\.(createElement|getElementById|querySelector|body)/.test(code) ||
      /<!doctype\s+html|<html|<div|<button|<canvas/i.test(code)
    );
  }
  return false;
}

function buildPreviewSrcDoc(lang: string, code: string): string {
  const trimmed = code.trim();

  if (lang === "svg" || (lang === "xml" && trimmed.startsWith("<svg"))) {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>html,body{margin:0;height:100%;display:flex;align-items:center;justify-content:center;background:#0b1120;padding:24px;box-sizing:border-box;}svg{max-width:100%;max-height:100%;height:auto;}</style></head><body>${trimmed}</body></html>`;
  }

  if (lang === "html" || lang === "htm") {
    if (/<html[\s>]|<!doctype/i.test(trimmed)) {
      return trimmed;
    }
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><script src="https://cdn.tailwindcss.com"></script></head><body class="min-h-screen bg-slate-950 text-white p-6 antialiased">${trimmed}</body></html>`;
  }

  if (lang === "css") {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>${trimmed}</style></head><body style="padding:32px;font-family:system-ui,sans-serif;"><div class="card container box preview-demo"><h1>CSS Live Preview</h1><p>Interactive stylesheet preview with sample card &amp; button elements.</p><button class="btn button primary">Primary Action</button></div></body></html>`;
  }

  // Collect named component/icon imports from packages like 'lucide-react' before stripping imports
  const lucideNames: string[] = [];
  const lucideImportRegex = /^\s*import\s*\{([^}]+)\}\s*from\s*['"]lucide-react['"];?\s*$/gm;
  let mLucide: RegExpExecArray | null;
  while ((mLucide = lucideImportRegex.exec(trimmed)) !== null) {
    const names = mLucide[1]
      .split(",")
      .map((part) => part.trim().split(/\s+as\s+/).pop()?.trim() || "")
      .filter((n) => /^[A-Z][A-Za-z0-9_]*$/.test(n));
    lucideNames.push(...names);
  }

  // JSX / TSX / React / DOM JS live sandbox
  const cleanedModule = trimmed
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, "")
    .replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, "")
    .replace(/\bexport\s+default\s+/g, "const __DefaultExport__ = ")
    .replace(/\bexport\s+(?=(?:const|let|var|function|class)\b)/g, "");

  const isReactLike =
    lang === "jsx" ||
    lang === "tsx" ||
    lang === "react" ||
    /return\s*\(?\s*<[a-zA-Z]/.test(cleanedModule) ||
    /\buseState\b|\buseEffect\b/.test(cleanedModule);

  const errorReporterScript = `<script>
    window.addEventListener('error', function(e) {
      var el = document.getElementById('__preview_err__') || document.createElement('div');
      el.id = '__preview_err__';
      el.style.cssText = 'position:fixed;bottom:12px;left:12px;right:12px;z-index:99999;background:rgba(127,29,29,0.95);color:#fecaca;border:1px solid #ef4444;border-radius:12px;padding:12px 16px;font-family:monospace;font-size:12px;white-space:pre-wrap;';
      el.textContent = 'Runtime Error: ' + (e.message || e.error || 'Unknown script error');
      document.body.appendChild(el);
    });
  </script>`;

  if (isReactLike) {
    const safeScript = cleanedModule.replace(/<\/script>/gi, "<\\/script>");
    const uniqueIcons = Array.from(new Set(lucideNames));
    const iconStubs = uniqueIcons
      .map(
        (name) =>
          `const ${name} = typeof window.${name} !== "undefined" ? window.${name} : ((props) => React.createElement("svg", { width: props?.size || 18, height: props?.size || 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", className: props?.className || "" }, React.createElement("circle", { cx: 12, cy: 12, r: 9 })));`,
      )
      .join("\n      ");

    const usesThree = /\bTHREE\b|from\s+['"]three['"]/i.test(trimmed);
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  ${usesThree ? '<script src="https://unpkg.com/three@0.160.0/build/three.min.js"></script>' : ""}
  <style>html,body,#root{margin:0;min-height:100vh;background:#090d16;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;}</style>
</head>
<body>
  <div id="root"></div>
  ${errorReporterScript}
  <script type="text/babel" data-presets="react,typescript">
    const { useState, useEffect, useRef, useMemo, useCallback, Fragment } = React;
    ${usesThree ? "const THREE = window.THREE || {};" : ""}
    ${iconStubs}
    try {
      ${safeScript}
      const Candidate =
        typeof __DefaultExport__ !== "undefined" ? __DefaultExport__ :
        typeof App !== "undefined" ? App :
        typeof Component !== "undefined" ? Component :
        typeof Main !== "undefined" ? Main : null;
      if (Candidate) {
        ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(Candidate));
      } else {
        document.getElementById("root").innerHTML = '<div style="padding:24px;color:#94a3b8;font-size:14px;">Preview ready. Export or name your root component <code>App</code> to render React components.</div>';
      }
    } catch (err) {
      document.getElementById("root").innerHTML = '<div style="padding:24px;color:#fca5a5;font-family:monospace;white-space:pre-wrap;">Preview Error: ' + String(err && err.message || err) + '</div>';
    }
  </script>
</body>
</html>`;
  }

  // Plain JS DOM script
  const safeJs = cleanedModule.replace(/<\/script>/gi, "<\\/script>");
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>html,body{margin:0;min-height:100vh;background:#090d16;color:#f8fafc;padding:24px;font-family:system-ui,sans-serif;}</style>
</head>
<body>
  <div id="app"></div>
  <script>
    try {
      ${safeJs}
    } catch (err) {
      document.body.innerHTML = '<pre style="color:#fca5a5;padding:16px;">' + String(err) + '</pre>';
    }
  </script>
</body>
</html>`;
}

const CHAT_CODE_INITIAL_WINDOW = 360;

const MemoizedCodeLines = memo(function MemoizedCodeLines({
  lines,
  showLineNumbers,
  lineNumberClassName,
}: {
  lines: string[];
  showLineNumbers: boolean;
  lineNumberClassName: string;
}) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setExpanded(false);
  }, [lines]);

  const visibleLines = useMemo(
    () => (expanded || lines.length <= CHAT_CODE_INITIAL_WINDOW ? lines : lines.slice(0, CHAT_CODE_INITIAL_WINDOW)),
    [lines, expanded],
  );

  const renderedTokens = useMemo(() => {
    if (visibleLines.length > 1500) return null;
    return visibleLines.map((l) => tokenizeLine(l));
  }, [visibleLines]);

  const remaining = lines.length - visibleLines.length;

  return (
    <div className="space-y-2">
      <div className="table w-full border-collapse">
        {visibleLines.map((l, idx) => (
          <div key={idx} className="table-row hover:bg-white/5 transition-colors">
            {showLineNumbers && (
              <span className={lineNumberClassName}>
                {idx + 1}
              </span>
            )}
            <span className="table-cell whitespace-pre font-mono">
              {renderedTokens ? renderedTokens[idx] : l}
            </span>
          </div>
        ))}
      </div>
      {remaining > 0 && (
        <div className="pt-2 flex items-center justify-center">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="rounded-xl border border-blue-500/35 bg-blue-600/20 hover:bg-blue-600/35 px-3.5 py-1.5 font-sans text-xs font-semibold text-cyan-200 transition cursor-pointer"
          >
            Show remaining {remaining} lines ({lines.length} total)
          </button>
        </div>
      )}
    </div>
  );
});

const CodeBlock = memo(function CodeBlock({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [showSideCode, setShowSideCode] = useState(false);
  const [viewportMode, setViewportMode] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const rawLang = className?.replace("language-", "").toLowerCase() || "code";
  const lang = rawLang.split(":")[0];
  const text = String(children ?? "").replace(/\n$/, "");

  useEffect(() => {
    if (!showPreview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowPreview(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showPreview]);

  const lines = useMemo(() => text.split("\n"), [text]);
  const canPreview = useMemo(() => isCodePreviewable(lang, text), [lang, text]);

  if (lang === "youtube") {
    const d = parseKeyValue(text);
    const id = d.id || d.videoid || text.trim();
    if (id) {
      return <YouTubePlayerCard id={id} title={d.title} />;
    }
  }

  if (lang === "google_images" || lang === "gallery") {
    const galleryLines = text.split("\n").filter((l) => l.trim().length > 0);
    const items: { url: string; title: string }[] = [];
    for (const l of galleryLines) {
      if (l.includes("http")) {
        const parts = l.split("|");
        const url = (parts[0] || "").trim();
        const title = (parts[1] || "").trim();
        items.push({ url, title });
      }
    }
    if (items.length > 0) {
      return (
        <div className="my-3 grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg">
          {items.map((it, idx) => (
            <SafeMarkdownImage key={idx} src={it.url} alt={it.title} />
          ))}
        </div>
      );
    }
  }

  // Derive smart filename
  let filename = "";
  const firstLineMatch = lines[0]?.match(/^(?:\/{2,3}|#)\s*(?:filename|file):\s*([a-zA-Z0-9_.-]+)/i);
  if (firstLineMatch) {
    filename = firstLineMatch[1];
  } else if (text.includes("whatsapp") || text.includes("baileys") || text.includes("messaging_product")) {
    filename = lang.includes("py") ? "whatsapp_bot.py" : "whatsapp_bot.js";
  } else if (lang === "python" || lang === "py") {
    filename = "main.py";
  } else if (lang === "typescript" || lang === "ts") {
    filename = "app.ts";
  } else if (lang === "tsx") {
    filename = "App.tsx";
  } else if (lang === "jsx") {
    filename = "App.jsx";
  } else if (lang === "javascript" || lang === "js") {
    filename = "index.js";
  } else if (lang === "html" || lang === "htm") {
    filename = "index.html";
  } else if (lang === "css") {
    filename = "styles.css";
  } else if (lang === "json") {
    filename = "package.json";
  }

  function handleDownload() {
    const extMap: Record<string, string> = {
      python: ".py", py: ".py",
      typescript: ".ts", ts: ".ts", tsx: ".tsx",
      javascript: ".js", js: ".js", jsx: ".jsx",
      html: ".html", htm: ".html", svg: ".svg",
      css: ".css", json: ".json",
      sql: ".sql", sh: ".sh", bash: ".sh",
    };
    const targetName = filename || `code_${Date.now()}${extMap[lang] || ".txt"}`;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = targetName;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${targetName}`);
  }

  async function handleCopyCode() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Code copied to clipboard!");
    setTimeout(() => setCopied(false), 1600);
  }

  const fullScreenPreviewModal =
    showPreview && canPreview && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[120] flex flex-col bg-[#060c1d] text-white font-sans"
            role="dialog"
            aria-modal="true"
            aria-label="Full-Screen Code Preview"
          >
            {/* Full-screen top bar */}
            <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-blue-500/25 bg-[#081226] px-3 sm:px-5 shadow-lg">
              {/* Left: Back to Chat arrow + file label */}
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="flex items-center gap-1.5 rounded-full border border-blue-500/35 bg-blue-600/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-600/35 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="size-4 text-cyan-300" />
                  <span>Back to Chat</span>
                </button>
                <div className="hidden sm:flex items-center gap-2 min-w-0">
                  <span className="rounded-md bg-blue-500/20 border border-blue-400/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                    {lang}
                  </span>
                  {filename && (
                    <span className="truncate text-xs font-medium text-blue-200/80">
                      {filename}
                    </span>
                  )}
                </div>
              </div>

              {/* Center: Viewport switcher */}
              <div className="hidden md:flex items-center gap-1 rounded-xl border border-blue-500/25 bg-[#0c1938] p-1">
                <button
                  type="button"
                  onClick={() => setViewportMode("desktop")}
                  className={cn(
                    "flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition cursor-pointer whitespace-nowrap",
                    viewportMode === "desktop"
                      ? "bg-blue-600 text-white"
                      : "text-blue-200/70 hover:text-white",
                  )}
                  title="Desktop View"
                >
                  <Monitor className="size-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode("tablet")}
                  className={cn(
                    "flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition cursor-pointer whitespace-nowrap",
                    viewportMode === "tablet"
                      ? "bg-blue-600 text-white"
                      : "text-blue-200/70 hover:text-white",
                  )}
                  title="Tablet View"
                >
                  <Tablet className="size-3.5" />
                  <span>Tablet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode("mobile")}
                  className={cn(
                    "flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition cursor-pointer whitespace-nowrap",
                    viewportMode === "mobile"
                      ? "bg-blue-600 text-white"
                      : "text-blue-200/70 hover:text-white",
                  )}
                  title="Mobile View"
                >
                  <Smartphone className="size-3.5" />
                  <span>Mobile</span>
                </button>
              </div>

              {/* Right: Side Code Option + Copy + Download */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSideCode((v) => !v)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0",
                    showSideCode
                      ? "border-cyan-400/50 bg-blue-600 text-white shadow-md shadow-blue-600/30"
                      : "border-blue-500/30 bg-[#0c1938] text-blue-100 hover:bg-blue-600/25 hover:text-white",
                  )}
                  title={showSideCode ? "Hide Side Code Panel" : "Show Code Side-by-Side"}
                >
                  <Code2 className="size-3.5 text-cyan-300" />
                  <span>{showSideCode ? "Hide Code" : "Code"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 rounded-full border border-blue-500/30 bg-[#0c1938] px-2.5 py-1.5 text-xs font-medium text-blue-100 hover:bg-blue-600/25 hover:text-white transition cursor-pointer whitespace-nowrap"
                  title="Copy Code"
                >
                  {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                  <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="flex items-center gap-1 rounded-full border border-blue-500/30 bg-[#0c1938] px-2.5 py-1.5 text-xs font-medium text-blue-100 hover:bg-blue-600/25 hover:text-white transition cursor-pointer whitespace-nowrap"
                  title="Download Code"
                >
                  <Download className="size-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </button>
              </div>
            </header>

            {/* Split Full-Screen Preview + Optional Side Code */}
            <div className="flex flex-1 flex-col md:flex-row min-h-0 overflow-hidden bg-[#060c1d]">
              {/* Live Full-Screen Render Surface */}
              <div className="flex-1 flex items-center justify-center overflow-auto bg-[#0b1120] p-0 sm:p-2 md:p-3 min-h-0">
                <div
                  className={cn(
                    "h-full bg-white shadow-2xl overflow-hidden transition-all duration-200 border border-blue-500/20",
                    viewportMode === "desktop"
                      ? "w-full rounded-none sm:rounded-xl"
                      : viewportMode === "tablet"
                        ? "w-full max-w-[768px] rounded-xl"
                        : "w-full max-w-[390px] rounded-2xl",
                  )}
                >
                  <iframe
                    srcDoc={buildPreviewSrcDoc(lang, text)}
                    title="Full-Screen Live Preview"
                    sandbox="allow-scripts allow-forms allow-modals allow-pointer-lock allow-same-origin"
                    className="h-full w-full border-0 bg-white"
                  />
                </div>
              </div>

              {/* Side Code Panel */}
              {showSideCode && (
                <aside className="h-[42vh] md:h-full w-full md:w-[44%] lg:w-[40%] shrink-0 flex flex-col border-t md:border-t-0 md:border-l border-blue-500/25 bg-[#081226]">
                  <div className="flex items-center justify-between border-b border-blue-500/20 px-4 py-2.5 bg-[#0a1530]">
                    <div className="flex items-center gap-2">
                      <Code2 className="size-4 text-cyan-400" />
                      <span className="text-xs font-semibold text-white">
                        {filename || `Source (${lang.toUpperCase()})`}
                      </span>
                      <span className="text-[11px] text-blue-300/70 tabular-nums">
                        {lines.length} lines
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSideCode(false)}
                      className="rounded-lg p-1 text-blue-300 hover:bg-blue-600/20 hover:text-white transition cursor-pointer"
                      title="Close Side Code Panel"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="flex-1 overflow-auto p-4 font-mono text-[12px] leading-relaxed text-zinc-100">
                    <MemoizedCodeLines
                      lines={lines}
                      showLineNumbers
                      lineNumberClassName="table-cell select-none pr-4 text-right text-zinc-500 font-mono text-[11px] w-8 tabular-nums"
                    />
                  </div>
                </aside>
              )}
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="group relative my-3 overflow-hidden rounded-2xl bg-[#0f1117] ring-1 ring-white/10 shadow-xl font-mono">
      {fullScreenPreviewModal}

      {/* IDE Header Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#161822] px-3.5 py-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          {/* Mac window dots */}
          <div className="flex items-center gap-1.5 mr-1">
            <span className="size-2.5 rounded-full bg-[#ff5f56]" />
            <span className="size-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="size-2.5 rounded-full bg-[#27c93f]" />
          </div>

          {/* Language Pill & Optional Filename */}
          <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/80">
            {lang}
          </span>
          {filename && (
            <span className="truncate text-[11px] font-medium text-zinc-400">
              {filename}
            </span>
          )}
          <span className="text-[10px] text-zinc-500 font-sans tabular-nums">
            {lines.length} lines
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5">
          {canPreview && (
            <button
              type="button"
              onClick={() => {
                setShowSideCode(false);
                setShowPreview(true);
              }}
              className="flex items-center gap-1 rounded-md bg-blue-600/80 hover:bg-blue-500 px-2.5 py-1 text-[11px] font-sans font-semibold text-white transition cursor-pointer whitespace-nowrap shadow-sm"
              title="Open Full-Screen Preview with Side Code"
            >
              <Eye className="size-3" />
              <span>Preview</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowLineNumbers((v) => !v)}
            className="rounded-md p-1 text-white/60 hover:bg-white/10 hover:text-white transition cursor-pointer"
            title={showLineNumbers ? "Hide line numbers" : "Show line numbers"}
          >
            <span className="text-[10px] font-bold">#</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="rounded-md p-1 text-white/60 hover:bg-white/10 hover:text-white transition cursor-pointer"
            title="Download file"
          >
            <Download className="size-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(
                new CustomEvent("myaipro_open_blank_workspace", {
                  detail: {
                    title: filename || `${lang.toUpperCase()} Script`,
                    content: text,
                    language: lang,
                    mode: "script",
                  },
                }),
              );
            }}
            className="flex items-center gap-1 rounded-md bg-blue-600/20 border border-blue-400/30 px-2 py-1 text-[11px] font-sans font-medium text-blue-200 hover:text-white hover:bg-blue-600/30 transition cursor-pointer whitespace-nowrap"
            title="Open in Blank Workspace"
          >
            <FileText className="size-3" />
            <span>Blank Place</span>
          </button>

          <button
            type="button"
            onClick={handleCopyCode}
            className="flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-sans font-medium text-white hover:bg-white/20 transition cursor-pointer active:scale-95 whitespace-nowrap"
            title="Copy all code"
          >
            {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      {/* Code Body */}
      <div className="overflow-x-auto p-4 text-[12.5px] leading-relaxed text-zinc-100 selection:bg-purple-500/30">
        <MemoizedCodeLines
          lines={lines}
          showLineNumbers={showLineNumbers}
          lineNumberClassName="table-cell select-none pr-4 text-right text-zinc-600 font-mono text-[11px] w-8 tabular-nums"
        />
      </div>
    </div>
  );
});

export function RichMessage({
  content,
  variant = "dark",
  showDocStudio = false,
}: {
  content: string;
  variant?: "default" | "dark";
  showDocStudio?: boolean;
}) {
  const safeContent = typeof content === "string" ? content : String(content ?? "");
  const isDark = true;
  // 1. Detect markdown links to YouTube: [title](https://youtube.com/...)
  const mdYtRe =
    /\[([^\]]*)\]\((https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)[^\s)]+)\)/gi;

  const ytCards: { id: string; title?: string }[] = [];
  const seenIds = new Set<string>();

  let mdMatch;
  while ((mdMatch = mdYtRe.exec(safeContent)) !== null) {
    const id = extractYouTubeId(mdMatch[2]);
    if (id && !seenIds.has(id)) {
      seenIds.add(id);
      ytCards.push({ id, title: mdMatch[1]?.trim() });
    }
  }

  // 2. Detect standalone YouTube URLs
  const rawYtRe =
    /(https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)[a-zA-Z0-9_-]{11}[^\s)]*)/gi;

  let rawMatch;
  while ((rawMatch = rawYtRe.exec(safeContent)) !== null) {
    const id = extractYouTubeId(rawMatch[1]);
    if (id && !seenIds.has(id)) {
      seenIds.add(id);
      ytCards.push({ id });
    }
  }

  // Clean out standalone & markdown YouTube URLs cleanly without leaving dangling [Title]()
  let cleaned = safeContent;
  if (ytCards.length > 0) {
    cleaned = cleaned.replace(mdYtRe, "").replace(rawYtRe, "").replace(/\[\s*\]\(\s*\)/g, "");
  }

  // Unwrap LaTeX math ($...$ and $$...$$) outside code blocks so math equations never render literal "$" dollar signs
  cleaned = cleaned
    .split(/(```[\s\S]*?```|`[^`]+`)/g)
    .map((segment, idx) => {
      if (idx % 2 === 1) return segment;
      const formatExpr = (expr: string) => {
        let out = expr.trim();
        for (let i = 0; i < 4; i++) {
          out = out.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)");
          out = out.replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)");
          out = out.replace(/\\sqrt\{([^{}]+)\}/g, "√($1)");
        }
        return out
          .replace(/\\times/g, "×")
          .replace(/\\cdot/g, "·")
          .replace(/\\div/g, "÷")
          .replace(/\\pm/g, "±")
          .replace(/\\approx/g, "≈")
          .replace(/\\neq/g, "≠")
          .replace(/\\leq/g, "≤")
          .replace(/\\geq/g, "≥")
          .replace(/\\pi\b/g, "π")
          .replace(/\\left\s*|\\right\s*/g, "")
          .replace(/\\text\{([^{}]+)\}/g, "$1")
          .replace(/\\boxed\{([^{}]+)\}/g, "**$1**");
      };
      return segment
        .replace(/\$\$([\s\S]+?)\$\$/g, (_, inner) => formatExpr(inner))
        .replace(/\\\[([\s\S]+?)\\\]/g, (_, inner) => formatExpr(inner))
        .replace(/\\\(([\s\S]+?)\\\)/g, (_, inner) => formatExpr(inner))
        .replace(/\$([^$\n]{1,140})\$/g, (full, inner) => {
          const trimmed = String(inner).trim();
          if (/[=+\-*/×÷^_\\()<>[\]a-zA-Z]/.test(trimmed) || /^\d+(?:[.,]\d+)?$/.test(trimmed)) {
            return formatExpr(trimmed);
          }
          return full;
        });
    })
    .join("");

  return (
    <div className="w-full max-w-full space-y-3">
      <div
        className={cn(
          "prose prose-sm max-w-none text-sm leading-relaxed prose-p:my-2 prose-pre:my-0 prose-pre:bg-transparent prose-pre:p-0 prose-code:before:hidden prose-code:after:hidden prose-img:my-2 prose-img:rounded-xl",
          isDark
            ? "prose-invert text-white prose-p:text-white prose-headings:text-white prose-strong:text-white prose-li:text-white prose-td:text-white prose-th:text-white prose-blockquote:text-zinc-200"
            : "text-ink",
        )}
      >
        <ReactMarkdown
          components={{
            p({ children }: any) {
              return (
                <div className={cn("my-2", isDark ? "text-white" : "")}>
                  {children}
                </div>
              );
            },
            h1({ children }: any) {
              return (
                <h1 className={cn("font-bold my-2", isDark ? "text-white" : "")}>
                  {children}
                </h1>
              );
            },
            h2({ children }: any) {
              return (
                <h2 className={cn("font-bold my-2", isDark ? "text-white" : "")}>
                  {children}
                </h2>
              );
            },
            h3({ children }: any) {
              return (
                <h3 className={cn("font-semibold my-1.5", isDark ? "text-white" : "")}>
                  {children}
                </h3>
              );
            },
            li({ children }: any) {
              return (
                <li className={cn("my-0.5", isDark ? "text-white marker:text-white/80" : "")}>
                  {children}
                </li>
              );
            },
            strong({ children }: any) {
              return (
                <strong className={cn("font-semibold", isDark ? "text-white" : "")}>
                  {children}
                </strong>
              );
            },
            code({ inline, className, children }: any) {
              const text = String(children ?? "");
              const isBlock =
                inline === false ||
                Boolean(className && /language-/.test(className)) ||
                text.includes("\n");
              if (!isBlock) {
                return (
                  <code
                    className={cn(
                      "rounded px-1.5 py-0.5 font-mono text-[0.85em]",
                      isDark ? "bg-white/15 text-white" : "bg-ink/10",
                    )}
                  >
                    {children}
                  </code>
                );
              }
              const lang = (className || "").replace("language-", "");
              if (lang === "order") return <OrderCard raw={text} />;
              if (lang === "device_action" || lang === "device") {
                return <DeviceActionCard raw={text} />;
              }
              return <CodeBlock className={className}>{children}</CodeBlock>;
            },
            pre({ children }: any) {
              return <>{children}</>;
            },
            img({ src, alt }: any) {
              if (!src) return null;
              return <SafeMarkdownImage src={src} alt={alt || "Image"} />;
            },
            a({ href, children }: any) {
              // If it's a YouTube link, check if it already has a player card
              const ytId = href ? extractYouTubeId(href) : null;
              if (ytId) {
                return (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-red-500 hover:underline"
                  >
                    <Play className="size-3 fill-red-500" />
                    <span>{children || "Watch on YouTube"}</span>
                  </a>
                );
              }
              const isUrlOnly =
                typeof children === "string" &&
                (children.startsWith("http://") ||
                  children.startsWith("https://") ||
                  children.startsWith("www."));

              if (isUrlOnly) {
                return (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/35 bg-[#081228]/90 px-2.5 py-0.5 text-xs font-semibold text-cyan-300 hover:bg-blue-600/25 hover:text-white transition align-middle mx-0.5 max-w-full"
                  >
                    <Globe className="size-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate max-w-[260px]">{children}</span>
                    <ArrowUpRight className="size-3 shrink-0" />
                  </a>
                );
              }

              return (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-blue-400 border-b-2 border-blue-500 pb-0.5 hover:text-cyan-300 hover:border-cyan-400 transition"
                >
                  <span>{children}</span>
                  <ArrowUpRight className="size-3.5 shrink-0" />
                </a>
              );
            },
          }}
        >
          {cleaned}
        </ReactMarkdown>
      </div>

      {/* Render interactive playable YouTube player cards */}
      {ytCards.map(({ id, title }) => (
        <YouTubePlayerCard key={id} id={id} title={title} />
      ))}

      {/* Interactive Document & Spreadsheet Action Bar + Live Editors (explicit doc requests only) */}
      {showDocStudio && <DocumentAndSpreadsheetStudio content={safeContent} />}
    </div>
  );
}

function DocumentAndSpreadsheetStudio({ content = "" }: { content?: string | null }) {
  const safeContent = typeof content === "string" ? content : String(content ?? "");
  const initialSheet = extractSpreadsheetFromContent(safeContent);
  const [sheetTitle, setSheetTitle] = useState(initialSheet?.title || "Data_Spreadsheet");
  const [headers, setHeaders] = useState<string[]>(
    initialSheet?.headers || ["Item", "Category", "Value", "Status"],
  );
  const [rows, setRows] = useState<string[][]>(
    initialSheet?.rows && initialSheet.rows.length > 0
      ? initialSheet.rows
      : [
          ["Row 1", "General", "100", "Active"],
          ["Row 2", "Operations", "250", "Completed"],
        ],
  );
  const [sheetOpen, setSheetOpen] = useState(Boolean(initialSheet));

  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfTitle, setPdfTitle] = useState(() => {
    const m = safeContent.match(/^#{1,3}\s+(.+)$/m);
    return m ? m[1].replace(/\*\*/g, "").trim().slice(0, 60) : "AI_Document_Report";
  });
  const [pdfBody, setPdfBody] = useState(safeContent);

  useEffect(() => {
    setPdfBody(safeContent);
    const extracted = extractSpreadsheetFromContent(safeContent);
    if (extracted) {
      setSheetTitle(extracted.title);
      setHeaders(extracted.headers);
      setRows(extracted.rows);
      setSheetOpen(true);
    }
  }, [safeContent]);

  function updateCell(rIdx: number, cIdx: number, val: string) {
    setRows((prev) =>
      prev.map((r, i) =>
        i === rIdx ? r.map((c, j) => (j === cIdx ? val : c)) : r,
      ),
    );
  }

  function updateHeader(cIdx: number, val: string) {
    setHeaders((prev) => prev.map((h, j) => (j === cIdx ? val : h)));
  }

  function addRow() {
    setRows((prev) => [...prev, headers.map(() => "")]);
  }

  function deleteRow(rIdx: number) {
    setRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== rIdx) : prev));
  }

  function addColumn() {
    const newColName = `Column ${headers.length + 1}`;
    setHeaders((prev) => [...prev, newColName]);
    setRows((prev) => prev.map((r) => [...r, ""]));
  }

  function deleteColumn(cIdx: number) {
    if (headers.length <= 1) return;
    setHeaders((prev) => prev.filter((_, j) => j !== cIdx));
    setRows((prev) => prev.map((r) => r.filter((_, j) => j !== cIdx)));
  }

  function handleDownloadPdf(customBody?: string) {
    try {
      const dataUrl = generatePdfDataUrl({
        title: pdfTitle || "Document",
        subtitle: `Generated & Edited in MyGen • ${new Date().toLocaleDateString()}`,
        content: customBody ?? pdfBody,
      });
      const cleanFile =
        (pdfTitle || "document")
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-")
          .replace(/^-|-$/g, "") || "document";
      triggerPdfDownload(dataUrl, `${cleanFile}.pdf`);
      toast.success(`Downloaded "${cleanFile}.pdf"`);
    } catch {
      toast.error("Failed to generate PDF");
    }
  }

  function handleConvertTextToSheet() {
    const safePdfBody = pdfBody || "";
    const extracted = extractSpreadsheetFromContent(safePdfBody);
    if (extracted) {
      setSheetTitle(extracted.title);
      setHeaders(extracted.headers);
      setRows(extracted.rows);
    } else {
      const bulletLines = safePdfBody
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && !l.startsWith("#"))
        .slice(0, 25);
      setHeaders(["#", "Section / Item", "Details", "Notes"]);
      setRows(
        bulletLines.map((line, idx) => {
          const clean = line.replace(/^[-*+\d.)]+\s*/, "").replace(/\*\*/g, "");
          const parts = clean.split(/[:—–-]\s+/);
          return [
            String(idx + 1),
            parts[0] || clean.slice(0, 40),
            parts.slice(1).join(" - ") || clean,
            "Editable",
          ];
        }),
      );
    }
    setSheetOpen(true);
  }

  return (
    <div className="pt-1 space-y-3">
      {/* Quick Action Toolbar for PDF & Spreadsheet */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleDownloadPdf()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#1b1b1b] px-2.5 py-1.5 text-[11px] font-medium text-neutral-100 hover:bg-white/[0.1] transition"
        >
          <FileText className="size-3.5 text-red-400" />
          <span>Download PDF</span>
        </button>

        <button
          type="button"
          onClick={() => setPdfOpen((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition",
            pdfOpen
              ? "border-white bg-white text-[#141414]"
              : "border-white/[0.12] bg-[#1b1b1b] text-neutral-100 hover:bg-white/[0.1]",
          )}
        >
          <Pencil className="size-3.5" />
          <span>{pdfOpen ? "Close PDF Editor" : "Edit & Export PDF"}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!sheetOpen && !initialSheet) {
              handleConvertTextToSheet();
            } else {
              setSheetOpen((v) => !v);
            }
          }}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition",
            sheetOpen
              ? "border-emerald-500 bg-emerald-600 text-white"
              : "border-white/[0.12] bg-[#1b1b1b] text-neutral-100 hover:bg-white/[0.1]",
          )}
        >
          <TableIcon className="size-3.5 text-emerald-400" />
          <span>{sheetOpen ? "Hide Spreadsheet" : "Open / Edit Spreadsheet"}</span>
        </button>

        {initialSheet && (
          <>
            <button
              type="button"
              onClick={() => {
                triggerSpreadsheetDownload(headers, rows, sheetTitle, "csv");
                toast.success(`Downloaded ${sheetTitle}.csv`);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
            >
              <Download className="size-3.5" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerSpreadsheetDownload(headers, rows, sheetTitle, "xls");
                toast.success(`Downloaded ${sheetTitle}.xls (Excel)`);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
            >
              <Download className="size-3.5" />
              <span>Excel (.xls)</span>
            </button>
          </>
        )}
      </div>

      {/* Interactive PDF Editor Card */}
      {pdfOpen && (
        <div className="rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-4 shadow-md space-y-3 text-neutral-100">
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5">
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-red-400" />
              <span className="text-xs font-semibold text-white">Interactive PDF Studio (Edit &amp; Export)</span>
            </div>
            <button
              type="button"
              onClick={() => setPdfOpen(false)}
              className="rounded-lg p-1 text-neutral-400 hover:text-white"
            >
              <X className="size-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-[11px] font-medium text-neutral-400">
              PDF Document Title
            </label>
            <input
              type="text"
              value={pdfTitle}
              onChange={(e) => setPdfTitle(e.target.value)}
              className="w-full rounded-xl border border-white/[0.12] bg-[#141414] px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-white/30"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[11px] font-medium text-neutral-400">
              Document Content (Edit headings, paragraphs, bullet points, or tables before exporting)
            </label>
            <textarea
              value={pdfBody}
              onChange={(e) => setPdfBody(e.target.value)}
              rows={8}
              className="w-full rounded-xl border border-white/[0.12] bg-[#141414] p-3 text-xs font-mono leading-relaxed text-neutral-100 outline-none focus:border-white/30"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-neutral-400">
              Changes are immediately compiled into a multi-page formatted PDF.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleDownloadPdf(pdfBody)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#141414] hover:bg-neutral-200 transition"
              >
                <Download className="size-3.5" />
                <span>Download Edited PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Editable Spreadsheet Studio */}
      {sheetOpen && (
        <div className="rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-4 shadow-md space-y-3 overflow-hidden text-neutral-100">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <TableIcon className="size-4 text-emerald-400 shrink-0" />
              <input
                type="text"
                value={sheetTitle}
                onChange={(e) => setSheetTitle(e.target.value)}
                className="bg-transparent text-xs font-bold text-white outline-none border-b border-transparent focus:border-emerald-400 truncate"
                title="Click to rename spreadsheet"
              />
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                {rows.length} rows × {headers.length} cols
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#141414] px-2 py-1 text-[11px] font-medium text-neutral-200 hover:bg-white/[0.08]"
              >
                <Plus className="size-3" /> Row
              </button>
              <button
                type="button"
                onClick={addColumn}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#141414] px-2 py-1 text-[11px] font-medium text-neutral-200 hover:bg-white/[0.08]"
              >
                <Plus className="size-3" /> Column
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerSpreadsheetDownload(headers, rows, sheetTitle, "csv");
                  toast.success(`Exported ${sheetTitle}.csv`);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500 transition"
              >
                <Download className="size-3" /> CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerSpreadsheetDownload(headers, rows, sheetTitle, "xls");
                  toast.success(`Exported ${sheetTitle}.xls (Excel)`);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/25 transition"
              >
                <Download className="size-3" /> Excel (.xls)
              </button>
              <button
                type="button"
                onClick={() => {
                  const mdTable = [
                    `# ${sheetTitle}`,
                    "",
                    `| ${headers.join(" | ")} |`,
                    `| ${headers.map(() => "---").join(" | ")} |`,
                    ...rows.map((r) => `| ${headers.map((_, i) => r[i] ?? "").join(" | ")} |`),
                  ].join("\n");
                  handleDownloadPdf(mdTable);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#141414] px-2.5 py-1 text-[11px] font-semibold text-neutral-100 hover:bg-white/[0.08] transition"
              >
                <FileText className="size-3 text-red-400" /> PDF
              </button>
            </div>
          </div>

          <div className="max-h-80 overflow-auto rounded-xl border border-white/[0.12]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#141414] text-white">
                  <th className="w-8 border-r border-white/15 px-2 py-2 text-center text-[10px] font-mono text-white/60">
                    #
                  </th>
                  {headers.map((h, cIdx) => (
                    <th key={cIdx} className="border-r border-white/15 px-2.5 py-2 min-w-[120px]">
                      <div className="flex items-center justify-between gap-1">
                        <input
                          type="text"
                          value={h}
                          onChange={(e) => updateHeader(cIdx, e.target.value)}
                          className="w-full bg-transparent font-semibold text-white outline-none focus:underline"
                        />
                        {headers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteColumn(cIdx)}
                            className="text-white/40 hover:text-red-300 p-0.5"
                            title="Delete column"
                          >
                            <X className="size-3" />
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="w-8 px-2 py-2 text-center text-[10px] text-white/60">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08] bg-[#181818]">
                {rows.map((r, rIdx) => (
                  <tr key={rIdx} className="hover:bg-white/[0.04]">
                    <td className="border-r border-white/[0.08] px-2 py-1.5 text-center font-mono text-[10px] text-neutral-400">
                      {rIdx + 1}
                    </td>
                    {headers.map((_, cIdx) => (
                      <td key={cIdx} className="border-r border-white/[0.08] px-2 py-1">
                        <input
                          type="text"
                          value={r[cIdx] ?? ""}
                          onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}
                          className="w-full bg-transparent text-xs text-neutral-100 outline-none focus:bg-white/[0.06] px-1 py-0.5 rounded"
                        />
                      </td>
                    ))}
                    <td className="px-2 py-1 text-center">
                      <button
                        type="button"
                        onClick={() => deleteRow(rIdx)}
                        className="text-neutral-400 hover:text-red-400 p-0.5"
                        title="Delete row"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-neutral-400">
            Click any cell or column header to edit values in real time, then export as CSV, Excel (.xls), or PDF.
          </p>
        </div>
      )}
    </div>
  );
}

export function SafeMarkdownImage({ src, alt }: { src: string; alt?: string }) {
  const [imgSrc, setImgSrc] = useState(src);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    setImgSrc(src);
    setFailed(false);
    setLoaded(false);
  }, [src]);

  function handleError() {
    if (!failed) {
      setFailed(true);
    }
  }

  function handleDownload(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      const a = document.createElement("a");
      a.href = imgSrc;
      a.download = `google-image-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("Image download started");
    } catch {
      toast.info("Right-click image and choose Save Image As to download.");
    }
  }

  const cleanCaption = (alt || "").replace(/^image\s*\d*$/i, "").trim();

  if (failed) {
    return (
      <div className="my-3 flex max-w-md items-center justify-between gap-3 rounded-2xl border border-white/[0.1] bg-[#1b1b1b] px-3.5 py-2.5 text-xs text-neutral-300">
        <span className="truncate">{cleanCaption || "Google Web Image"}</span>
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20 transition"
        >
          <span>Open Source</span>
          <ExternalLink className="size-3" />
        </a>
      </div>
    );
  }

  return (
    <>
      <figure
        onClick={() => setFullscreen(true)}
        className="group relative my-3 block max-w-lg cursor-pointer overflow-hidden rounded-2xl border border-white/[0.12] bg-[#1b1b1b] shadow-sm transition hover:shadow-md"
      >
        <div className="relative overflow-hidden bg-black/20">
          <img
            src={imgSrc}
            alt={alt || "Google Web Image"}
            referrerPolicy="no-referrer"
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={handleError}
            className={cn(
              "w-full max-h-[380px] rounded-2xl object-cover transition-all duration-300 group-hover:scale-[1.015]",
              loaded ? "opacity-100" : "opacity-60"
            )}
          />

          {/* Top Google Image badge with Google colors */}
          <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm backdrop-blur-md">
            <span className="flex items-center gap-0.5">
              <span className="text-[#4285F4]">G</span>
              <span className="text-[#EA4335]">o</span>
              <span className="text-[#FBBC05]">o</span>
              <span className="text-[#4285F4]">g</span>
              <span className="text-[#34A853]">l</span>
              <span className="text-[#EA4335]">e</span>
            </span>
            <span className="text-white/80 font-normal">Image</span>
          </div>

          {/* Quick actions on hover */}
          <div className="absolute right-2 top-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              onClick={handleDownload}
              className="flex size-7 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-md transition hover:bg-black"
              title="Download Image"
            >
              <Download className="size-3.5" />
            </button>
            <a
              href={imgSrc}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex size-7 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-md transition hover:bg-black"
              title="Open Full Image"
            >
              <ExternalLink className="size-3.5" />
            </a>
          </div>
        </div>

        {cleanCaption && (
          <figcaption className="px-3.5 py-2 text-xs text-muted-foreground truncate border-t border-border/40 bg-surface/30">
            {cleanCaption}
          </figcaption>
        )}
      </figure>

      {/* Lightbox Modal */}
      {fullscreen && (
        <div
          onClick={() => setFullscreen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-black border border-white/10 shadow-2xl"
          >
            <img
              src={imgSrc}
              alt={cleanCaption || "Google Image"}
              className="max-h-[80vh] w-auto object-contain"
            />
            <div className="flex items-center justify-between border-t border-white/10 bg-neutral-900/90 px-4 py-3">
              <span className="truncate text-xs text-neutral-300 font-medium max-w-md">
                {cleanCaption || "Google Web Image"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                >
                  <Download className="size-3.5" /> Download
                </button>
                <button
                  onClick={() => setFullscreen(false)}
                  className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-white/90"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function AssistantImage({ url }: { url: string }) {
  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-black/5 shadow-md">
      <img
        src={url}
        alt="Visual"
        className="w-full rounded-2xl object-cover"
      />
    </div>
  );
}
