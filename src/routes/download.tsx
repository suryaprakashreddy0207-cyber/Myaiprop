import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Laptop,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import { withBasePath } from "@/lib/base-path";
import { usePWAInstall } from "@/hooks/use-pwa-install";

interface ReleaseState {
  appName: string;
  apkAvailable: boolean;
  filename: string | null;
  downloadUrl: string | null;
  sizeBytes: number;
  updatedAt: string | null;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 MB";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "Latest release";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "Latest release";
  }
}

export const Route = createFileRoute("/download")({
  head: () => ({
    meta: [
      { title: "Download MyGen — Android & Desktop App" },
      {
        name: "description",
        content:
          "Download and install the latest MyGen app on Android, Windows, Mac, or Linux. Always stays updated with the newest features.",
      },
      { property: "og:title", content: "Download MyGen — Android & Desktop App" },
      {
        property: "og:description",
        content:
          "Install the latest MyGen app directly on your Android phone or desktop with automatic updates.",
      },
      { property: "og:url", content: "https://mygen.online/download" },
    ],
  }),
  component: DownloadPage,
});

function DownloadPage() {
  const { isInstallable, isInstalled, isIOS, promptNativeInstall, downloadApp } = usePWAInstall();
  const [release, setRelease] = useState<ReleaseState | null>(null);
  const [loadingRelease, setLoadingRelease] = useState(true);
  const [installing, setInstalling] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [liveOrigin, setLiveOrigin] = useState("https://mygen.online");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setLiveOrigin(window.location.origin);
    }
    let active = true;
    fetch(withBasePath("/api/app-release"))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ReleaseState | null) => {
        if (active && data) setRelease(data);
      })
      .catch(() => {
        // leave null on transient fetch failure
      })
      .finally(() => {
        if (active) setLoadingRelease(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleInstallApp = async () => {
    if (isInstalled) {
      toast.success("MyGen is already installed on this device.");
      return;
    }
    setInstalling(true);
    try {
      const outcome = await promptNativeInstall();
      if (outcome === "installed") {
        toast.success("MyGen installed on your device.");
      } else if (outcome === "ios-instructions") {
        setShowInstructions(true);
        toast.info("Tap Share → Add to Home Screen to install MyGen.");
      } else if (outcome === "unavailable") {
        setShowInstructions(true);
        toast.info("Open Chrome menu (⋮) → Install app to add MyGen.");
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleDownloadPortable = async () => {
    await downloadApp();
    toast.success("Downloaded MyGen portable launcher.");
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(liveOrigin);
      setCopiedUrl(true);
      toast.success("App URL copied.");
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      toast.error("Could not copy URL.");
    }
  };

  const pwaBuilderUrl = `https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(liveOrigin)}`;

  return (
    <div className="min-h-[100dvh] bg-[#141414] text-neutral-100 font-sans">
      <div className="mx-auto flex min-h-[100dvh] max-w-5xl flex-col px-5 py-6 sm:px-8">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-neutral-300 hover:text-white transition"
          >
            <img
              src={withBasePath("/logo.png")}
              alt="MyGen"
              className="size-8 rounded-xl object-cover ring-1 ring-white/15"
            />
            <span className="text-base font-semibold tracking-tight text-white">MyGen</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/build"
              className="text-sm font-medium text-neutral-400 hover:text-white transition"
            >
              Open Builder
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-300 hover:text-white transition"
            >
              <ArrowLeft className="size-4" />
              <span>Home</span>
            </Link>
          </div>
        </header>

        {/* Main Download Hero */}
        <main className="flex-1 py-12 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-4">
                <img
                  src={withBasePath("/pwa-192x192.png")}
                  alt="MyGen App Icon"
                  className="size-16 rounded-2xl object-cover ring-1 ring-white/15 shadow-xl"
                />
                <div>
                  <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                    Download MyGen
                  </h1>
                  <p className="mt-1 text-sm text-neutral-400">
                    Always updated · Android &amp; Desktop
                  </p>
                </div>
              </div>

              <p className="max-w-xl text-base leading-relaxed text-neutral-300">
                Get the latest MyGen app right on your phone or computer. Every update
                we publish is delivered automatically so you always run the newest
                version of the builder, chat, databases, and presentations workspace.
              </p>

              {/* Primary CTA buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {release?.apkAvailable && release.downloadUrl ? (
                  <a
                    href={withBasePath(release.downloadUrl)}
                    download={release.filename || "MyGen.apk"}
                    className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-white px-6 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 active:scale-[0.98]"
                  >
                    <Download className="size-4" />
                    <span>Download Android APK</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={installing}
                    onClick={handleInstallApp}
                    className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-white px-6 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                  >
                    {isInstalled ? <Check className="size-4" /> : <Download className="size-4" />}
                    <span>
                      {isInstalled
                        ? "Installed on Device"
                        : installing
                          ? "Installing…"
                          : isInstallable
                            ? "Install Android / Device App"
                            : "Install MyGen App"}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDownloadPortable}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.14] bg-[#1f1f1f] px-5 text-sm font-medium text-neutral-100 transition hover:bg-[#282828] cursor-pointer"
                >
                  <Laptop className="size-4 text-neutral-400" />
                  <span>Download Launcher</span>
                </button>
              </div>

              {release?.apkAvailable ? (
                <p className="text-xs text-neutral-400 tabular-nums">
                  {release.filename} · {formatBytes(release.sizeBytes)} · Updated{" "}
                  {formatDate(release.updatedAt)}
                </p>
              ) : (
                !loadingRelease && (
                  <p className="text-xs text-neutral-400">
                    Installs directly from your browser with no waiting, and auto-updates
                    whenever a new version is published.
                  </p>
                )
              )}

              {/* Step-by-step instructions when native prompt isn't triggered */}
              {(showInstructions || (!isInstallable && !isInstalled)) && (
                <div className="rounded-2xl border border-white/[0.08] bg-[#1b1b1b] p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-white">
                    {isIOS ? "Install on iPhone / iPad" : "Install on Android Chrome"}
                  </h2>
                  {isIOS ? (
                    <ol className="space-y-2 text-sm text-neutral-300 list-decimal list-inside">
                      <li>Open this page in <strong>Safari</strong>.</li>
                      <li>Tap the <strong>Share</strong> icon at the bottom of the screen.</li>
                      <li>Select <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</li>
                    </ol>
                  ) : (
                    <ol className="space-y-2 text-sm text-neutral-300 list-decimal list-inside">
                      <li>Open this page in <strong>Chrome</strong> on your Android phone.</li>
                      <li>Tap the menu icon (<strong>⋮</strong>) in the top-right corner.</li>
                      <li>Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) to download it to your device.</li>
                    </ol>
                  )}
                </div>
              )}
            </div>

            {/* Right Card: Signed Android APK Packaging */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/[0.1] bg-[#1b1b1b] p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.08]">
                    <Smartphone className="size-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Android APK Package
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                      {release?.apkAvailable
                        ? "A packaged Android APK is ready to download directly above."
                        : "Need a standalone .apk file? Package this live URL in one minute with PWABuilder."}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-medium text-neutral-400">
                    Current App URL
                  </span>
                  <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#141414] px-3 py-2">
                    <span className="flex-1 truncate font-mono text-xs text-neutral-200">
                      {liveOrigin}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
                      aria-label="Copy app URL"
                    >
                      {copiedUrl ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                    </button>
                  </div>
                </div>

                <a
                  href={pwaBuilderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.14] bg-[#242424] px-4 text-sm font-medium text-white transition hover:bg-[#2e2e2e]"
                >
                  <span>Generate APK with PWABuilder</span>
                  <ExternalLink className="size-4 text-neutral-400" />
                </a>

                <p className="text-[11px] leading-relaxed text-neutral-500">
                  Tip: Once you drop a signed `.apk` into{" "}
                  <code className="text-neutral-300">public/downloads/mygen-latest.apk</code>,
                  the primary button on this page automatically switches to a direct APK download
                  with file size and release date.
                </p>
              </div>
            </div>
          </div>

          {/* 3 calm highlights */}
          <section className="mt-14 grid gap-6 border-t border-white/[0.08] pt-10 sm:grid-cols-3">
            <div className="space-y-2">
              <RefreshCw className="size-5 text-neutral-300" />
              <h3 className="text-sm font-semibold text-white">Always up to date</h3>
              <p className="text-xs leading-relaxed text-neutral-400">
                Every fix and new feature updates automatically without reinstalling.
              </p>
            </div>
            <div className="space-y-2">
              <Smartphone className="size-5 text-neutral-300" />
              <h3 className="text-sm font-semibold text-white">Full-screen app feel</h3>
              <p className="text-xs leading-relaxed text-neutral-400">
                Opens in its own app window from your home screen with MyGen branding.
              </p>
            </div>
            <div className="space-y-2">
              <ShieldCheck className="size-5 text-neutral-300" />
              <h3 className="text-sm font-semibold text-white">Safe direct install</h3>
              <p className="text-xs leading-relaxed text-neutral-400">
                Served straight from your app domain with zero third-party mirrors.
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
