import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Info,
  Loader2,
  QrCode,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { withBasePath } from "@/lib/base-path";
import { cn } from "@/lib/utils";

export type QrTargetMode = "standalone" | "showcase";

export function cleanAppSlug(raw: string): string {
  return (
    String(raw || "")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "") || "my-app"
  );
}

export function getPublicInternetOrigin(): string {
  if (typeof window === "undefined") {
    return "https://myaipro.app";
  }
  const { protocol, hostname, port, origin } = window.location;
  if (hostname.startsWith("ais-dev-")) {
    const publicHost = hostname.replace(/^ais-dev-/, "ais-pre-");
    return `https://${publicHost}${port && port !== "80" && port !== "443" ? `:${port}` : ""}`;
  }
  if (protocol === "http:" && hostname !== "localhost" && hostname !== "127.0.0.1") {
    return origin.replace(/^http:/i, "https:");
  }
  return origin;
}

export function resolvePublicInternetUrl(
  slug: string,
  mode: QrTargetMode = "standalone",
  customDomain?: string,
  extraQuery?: string,
): string {
  const safeSlug = cleanAppSlug(slug);
  const trimmedDomain = (customDomain || "")
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .trim();

  if (trimmedDomain && mode === "standalone") {
    return `https://${trimmedDomain}${extraQuery ? `?${extraQuery}` : ""}`;
  }

  const origin = getPublicInternetOrigin();
  const path =
    mode === "standalone"
      ? withBasePath(`/api/public/app/${encodeURIComponent(safeSlug)}`)
      : withBasePath(`/p/${encodeURIComponent(safeSlug)}`);

  return `${origin}${path}${extraQuery ? `?${extraQuery}` : ""}`;
}

interface AppQrCodeCardProps {
  appName: string;
  slug: string;
  customDomain?: string;
  logoUrl?: string;
  defaultMode?: QrTargetMode;
  extraQuery?: string;
  compact?: boolean;
}

export function AppQrCodeCard({
  appName,
  slug,
  customDomain,
  logoUrl,
  defaultMode = "standalone",
  extraQuery,
  compact = false,
}: AppQrCodeCardProps) {
  const [mode, setMode] = useState<QrTargetMode>(defaultMode);
  const [customUrlOverride, setCustomUrlOverride] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [generating, setGenerating] = useState(true);
  const [copied, setCopied] = useState(false);

  const safeSlug = cleanAppSlug(slug);
  const resolvedUrl =
    customUrlOverride.trim() ||
    resolvePublicInternetUrl(safeSlug, mode, customDomain, extraQuery);

  const isLocalhostUrl =
    /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?/i.test(resolvedUrl);

  useEffect(() => {
    let active = true;
    setGenerating(true);
    QRCode.toDataURL(resolvedUrl, {
      width: compact ? 240 : 320,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#090d16",
        light: "#ffffff",
      },
    })
      .then((dataUrl) => {
        if (active) {
          setQrDataUrl(dataUrl);
          setGenerating(false);
        }
      })
      .catch(() => {
        if (active) setGenerating(false);
      });

    return () => {
      active = false;
    };
  }, [resolvedUrl, compact]);

  function handleCopyUrl() {
    navigator.clipboard.writeText(resolvedUrl);
    setCopied(true);
    toast.success("Public internet URL copied!");
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadQr() {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `${safeSlug}-qr-code.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success("QR code image downloaded!");
  }

  return (
    <div className="space-y-3 rounded-2xl border border-white/[0.1] bg-[#141414] p-4 text-neutral-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-xl bg-white/10 text-white overflow-hidden shrink-0">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`${appName || safeSlug} logo`}
                referrerPolicy="no-referrer"
                className="size-full object-cover"
              />
            ) : (
              <QrCode className="size-4" />
            )}
          </div>
          <div>
            <h4 className="text-xs font-semibold text-white">
              Scan to Open App on Internet
            </h4>
            <p className="text-[11px] text-neutral-400">
              Scan with any phone camera to launch "{appName || safeSlug}" live
            </p>
          </div>
        </div>

        <div className="flex items-center rounded-xl bg-[#1b1b1b] p-0.5 border border-white/[0.08] text-[11px]">
          <button
            type="button"
            onClick={() => {
              setMode("standalone");
              setCustomUrlOverride("");
            }}
            className={cn(
              "rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer",
              mode === "standalone"
                ? "bg-white text-neutral-950"
                : "text-neutral-400 hover:text-white",
            )}
          >
            Direct App
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("showcase");
              setCustomUrlOverride("");
            }}
            className={cn(
              "rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer",
              mode === "showcase"
                ? "bg-white text-neutral-950"
                : "text-neutral-400 hover:text-white",
            )}
          >
            Showcase
          </button>
        </div>
      </div>

      <div className={cn("flex flex-col sm:flex-row items-center gap-4", compact && "gap-3")}>
        {/* Scannable High-Contrast QR Box */}
        <div className="relative flex shrink-0 items-center justify-center rounded-2xl bg-white p-3 shadow-lg">
          {generating || !qrDataUrl ? (
            <div className={cn("flex items-center justify-center", compact ? "size-36" : "size-44")}>
              <Loader2 className="size-6 animate-spin text-neutral-600" />
            </div>
          ) : (
            <img
              src={qrDataUrl}
              alt={`QR code for ${appName || safeSlug}`}
              className={cn("rounded-lg object-contain", compact ? "size-36" : "size-44")}
            />
          )}
        </div>

        <div className="flex-1 w-full min-w-0 space-y-2.5">
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 block mb-1">
              Live Internet URL Encoded in QR
            </label>
            <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#1b1b1b] px-2.5 py-1.5">
              <Globe className="size-3.5 text-emerald-400 shrink-0" />
              <input
                type="text"
                value={customUrlOverride || resolvedUrl}
                onChange={(e) => setCustomUrlOverride(e.target.value)}
                aria-label="QR destination URL"
                className="w-full min-w-0 bg-transparent text-[11px] font-mono text-neutral-100 outline-none"
              />
            </div>
          </div>

          {isLocalhostUrl && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2 text-[10px] text-amber-200 leading-snug">
              <Info className="size-3.5 shrink-0 mt-0.5 text-amber-300" />
              <span>
                Running on localhost. Replace <code className="font-mono">localhost</code> above with your LAN IP or deployed domain if scanning from a separate phone.
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] hover:bg-white/[0.12] px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
            >
              {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
              <span>{copied ? "Copied!" : "Copy URL"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadQr}
              disabled={!qrDataUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] hover:bg-white/[0.12] px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-40"
            >
              <Download className="size-3.5" />
              <span>Save QR PNG</span>
            </button>

            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-950 transition"
            >
              <ExternalLink className="size-3.5" />
              <span>Open Live</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AppQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  appName: string;
  slug: string;
  customDomain?: string;
  logoUrl?: string;
}

export function AppQrModal({
  isOpen,
  onClose,
  appName,
  slug,
  customDomain,
  logoUrl,
}: AppQrModalProps) {
  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm animate-in fade-in"
        onClick={onClose}
      />
      <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 mx-auto max-w-lg rounded-3xl bg-[#1b1b1b] border border-white/[0.12] p-5 shadow-2xl text-neutral-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-[#242424] border border-white/[0.1] text-white overflow-hidden">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={`${appName || "Published App"} logo`}
                  referrerPolicy="no-referrer"
                  className="size-full object-cover"
                />
              ) : (
                <QrCode className="size-4" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-white truncate">
                QR Code for {appName || "Published App"}
              </h3>
              <p className="text-[11px] text-emerald-400 font-medium">
                Live internet link · Instant mobile &amp; desktop access
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
            aria-label="Close QR modal"
          >
            <X className="size-4" />
          </button>
        </div>

        <AppQrCodeCard
          appName={appName}
          slug={slug}
          customDomain={customDomain}
          logoUrl={logoUrl}
          defaultMode="standalone"
        />
      </div>
    </>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface AppInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  appName: string;
  slug: string;
  customDomain?: string;
  logoUrl?: string;
  onDownloadStandaloneHtml?: () => void;
  onEnsurePublished?: () => Promise<string>;
}

export function AppInstallModal({
  isOpen,
  onClose,
  appName,
  slug,
  customDomain,
  logoUrl,
  onDownloadStandaloneHtml,
  onEnsurePublished,
}: AppInstallModalProps) {
  const [resolvedSlug, setResolvedSlug] = useState(() => cleanAppSlug(slug));
  const [preparing, setPreparing] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setResolvedSlug(cleanAppSlug(slug));
  }, [slug]);

  useEffect(() => {
    function handlePrompt(e: Event) {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    }
    window.addEventListener("beforeinstallprompt", handlePrompt);
    return () => window.removeEventListener("beforeinstallprompt", handlePrompt);
  }, []);

  const onEnsurePublishedRef = useRef(onEnsurePublished);
  onEnsurePublishedRef.current = onEnsurePublished;

  useEffect(() => {
    const ensureFn = onEnsurePublishedRef.current;
    if (!isOpen || !ensureFn) return;
    let active = true;
    setPreparing(true);
    ensureFn()
      .then((publishedSlug) => {
        if (active && publishedSlug) {
          setResolvedSlug(cleanAppSlug(publishedSlug));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setPreparing(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const localStandalonePath = withBasePath(
    `/api/public/app/${encodeURIComponent(resolvedSlug)}?install=1`,
  );

  async function handleDirectBrowserInstall() {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          toast.success(`"${appName}" installed!`);
        }
        setDeferredPrompt(null);
        return;
      } catch {
        // Fallback handled via anchor link
      }
    }
    toast.info("Open the standalone app link and tap Install / Add to Home Screen in your browser menu.");
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm animate-in fade-in"
        onClick={onClose}
      />
      <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 mx-auto max-w-xl rounded-3xl bg-[#1b1b1b] border border-white/[0.12] p-5 sm:p-6 shadow-2xl text-neutral-100 max-h-[90vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-white text-neutral-950 overflow-hidden">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={`${appName || "Your App"} logo`}
                  referrerPolicy="no-referrer"
                  className="size-full object-cover"
                />
              ) : (
                <Smartphone className="size-4" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-white truncate">
                Install {appName || "Your App"}
              </h3>
              <p className="text-[11px] text-neutral-400">
                Install on desktop, Android, iPhone, or save an offline app file
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
            aria-label="Close install modal"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Option 1: Install as Standalone Web App (PWA) */}
        <div className="rounded-2xl border border-white/[0.1] bg-[#242424] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-emerald-400" />
                <span>Install as Standalone App (Desktop &amp; Mobile)</span>
              </h4>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Launches your built app in its own app window with home-screen icon &amp; offline manifest.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {deferredPrompt ? (
                <button
                  type="button"
                  onClick={() => void handleDirectBrowserInstall()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 shadow transition cursor-pointer"
                >
                  <Download className="size-3.5" />
                  <span>Install Now</span>
                </button>
              ) : (
                <a
                  href={localStandalonePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 shadow transition"
                >
                  {preparing ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <ExternalLink className="size-3.5" />
                  )}
                  <span>Launch &amp; Install</span>
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-neutral-300">
            <div className="rounded-xl bg-[#141414] border border-white/[0.08] p-2.5">
              <span className="font-semibold text-white block mb-0.5">Desktop / Android Chrome</span>
              Open the standalone app link, then tap the browser address bar <strong>Install</strong> icon or menu → <strong>Install app</strong>.
            </div>
            <div className="rounded-xl bg-[#141414] border border-white/[0.08] p-2.5">
              <span className="font-semibold text-white block mb-0.5">iPhone / iPad Safari</span>
              Scan the QR below on iOS, tap <strong>Share</strong>, and choose <strong>Add to Home Screen</strong>.
            </div>
          </div>
        </div>

        {/* Option 2: Download Offline Runnable HTML App */}
        {onDownloadStandaloneHtml && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.1] bg-[#242424] p-4">
            <div className="min-w-0">
              <h4 className="text-xs font-semibold text-white">
                Download Offline App File (.html)
              </h4>
              <p className="text-[11px] text-neutral-400">
                Single-file app you can double-click and run anytime without internet.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onDownloadStandaloneHtml();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.14] bg-[#141414] hover:bg-white/[0.12] px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer shrink-0"
            >
              <Download className="size-3.5" />
              <span>Download</span>
            </button>
          </div>
        )}

        {/* Option 3: Scan QR to Install on Mobile */}
        <AppQrCodeCard
          appName={appName}
          slug={resolvedSlug}
          customDomain={customDomain}
          logoUrl={logoUrl}
          defaultMode="standalone"
          extraQuery="install=1"
          compact
        />
      </div>
    </>
  );
}
