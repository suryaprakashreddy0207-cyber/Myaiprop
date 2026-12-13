import { useState } from "react";
import {
  Download,
  CheckCircle2,
  ExternalLink,
  Smartphone,
  Share,
  PlusSquare,
} from "lucide-react";
import { getStandaloneLaunchUrl, usePWAInstall } from "@/hooks/use-pwa-install";
import { withBasePath } from "@/lib/base-path";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface PWAInstallCardProps {
  variant?: "dark" | "light";
  className?: string;
}

export function PWAInstallCard({ variant = "dark", className }: PWAInstallCardProps) {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isInIframe,
    promptNativeInstall,
    downloadApp,
  } = usePWAInstall();
  const [installingNative, setInstallingNative] = useState(false);
  const [downloadingFile, setDownloadingFile] = useState(false);
  const [downloadedFile, setDownloadedFile] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showBrowserInstallHint, setShowBrowserInstallHint] = useState(false);

  // Hide install prompt once the user has already installed/opened standalone app
  if (isInstalled) {
    return null;
  }

  async function handleInstallAppClick() {
    if (installingNative) return;
    setInstallingNative(true);
    setShowBrowserInstallHint(false);
    try {
      const outcome = await promptNativeInstall();
      if (outcome === "installed") {
        toast.success("My AI Pro is installing onto your device with your app logo.");
      } else if (outcome === "dismissed") {
        toast.info("Installation cancelled. You can tap Install App anytime from your browser menu.");
      } else if (outcome === "ios-instructions") {
        setShowIOSGuide(true);
      } else {
        setShowBrowserInstallHint(true);
        if (isInIframe) {
          toast.info("Open the app in a browser tab first, then tap Install App to install directly.");
        } else {
          toast.info("Use your browser's Install icon in the address bar or menu, or click Download App.");
        }
      }
    } finally {
      setInstallingNative(false);
    }
  }

  async function handleDownloadClick() {
    if (downloadingFile) return;
    setDownloadingFile(true);
    try {
      const ok = await downloadApp();
      if (ok) {
        setDownloadedFile(true);
        toast.success("My-AI-Pro.html downloaded to your device with the official logo.");
      }
    } finally {
      setDownloadingFile(false);
    }
  }

  const isDark = variant === "dark";

  return (
    <div
      className={cn(
        "rounded-2xl border p-4 transition",
        isDark
          ? "border-white/[0.1] bg-[#1b1b1b] text-white"
          : "border-zinc-200 bg-white text-zinc-900",
        className,
      )}
    >
      <div className="flex items-center gap-3.5">
        <img
          src={withBasePath("/logo.png")}
          alt="My AI Pro Logo"
          className={cn(
            "size-12 shrink-0 rounded-xl object-cover",
            isDark ? "ring-1 ring-white/15" : "ring-1 ring-black/10",
          )}
        />
        <div className="min-w-0 flex-1">
          <h4
            className={cn(
              "text-sm font-semibold leading-tight",
              isDark ? "text-white" : "text-zinc-900",
            )}
          >
            Install or Download My AI Pro
          </h4>
          <p
            className={cn(
              "mt-1 text-xs leading-relaxed",
              isDark ? "text-neutral-300" : "text-zinc-500",
            )}
          >
            {isInstallable
              ? "Ready to install directly onto your device with the official My AI Pro logo."
              : "Install directly as a device app or download the portable workspace."}
          </p>
        </div>
      </div>

      {downloadedFile && (
        <div
          className={cn(
            "mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs",
            isDark
              ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
              : "bg-emerald-50 text-emerald-700 border border-emerald-200",
          )}
        >
          <CheckCircle2 className="size-3.5 shrink-0" />
          <span className="truncate">Saved My-AI-Pro.html to your Downloads folder</span>
        </div>
      )}

      {showIOSGuide && isIOS && (
        <div
          className={cn(
            "mt-3 rounded-xl border p-3 text-xs space-y-1.5",
            isDark
              ? "border-white/[0.1] bg-[#242424] text-neutral-200"
              : "border-zinc-200 bg-zinc-50 text-zinc-700",
          )}
        >
          <div className="font-semibold flex items-center gap-1.5">
            <Share className="size-3.5 text-neutral-300 shrink-0" />
            <span>Install on iPhone / iPad</span>
          </div>
          <p className={isDark ? "text-neutral-300" : "text-zinc-600"}>
            1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
          </p>
          <p className={cn("flex items-center gap-1", isDark ? "text-neutral-300" : "text-zinc-600")}>
            <span>2. Select</span>
            <PlusSquare className="size-3.5 text-neutral-300 shrink-0" />
            <strong>Add to Home Screen</strong>.
          </p>
        </div>
      )}

      {showBrowserInstallHint && !isIOS && (
        <div
          className={cn(
            "mt-3 rounded-xl border p-3 text-xs leading-relaxed",
            isDark
              ? "border-white/[0.1] bg-[#242424] text-neutral-300"
              : "border-zinc-200 bg-zinc-50 text-zinc-600",
          )}
        >
          {isInIframe ? (
            <span>
              Browser direct install requires a top-level tab. Click <strong>Open Tab</strong>, then use your browser&apos;s <strong>Install app</strong> menu.
            </span>
          ) : (
            <span>
              Your browser hasn&apos;t surfaced the install prompt yet. Tap your browser&apos;s address-bar <strong>Install</strong> icon or menu &rarr; <strong>Install app</strong>, or use <strong>Download App</strong>.
            </span>
          )}
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={installingNative}
          onClick={() => void handleInstallAppClick()}
          className={cn(
            "flex flex-1 min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition active:scale-[0.99] cursor-pointer disabled:opacity-60 whitespace-nowrap",
            isDark
              ? "bg-white text-neutral-950 hover:bg-neutral-200"
              : "bg-zinc-900 text-white hover:bg-zinc-800",
          )}
          title={
            isInstallable
              ? "Install My AI Pro directly onto your device"
              : "Trigger browser app installation"
          }
        >
          <Smartphone className="size-4 shrink-0" />
          <span>{installingNative ? "Installing..." : "Install App"}</span>
        </button>

        <button
          type="button"
          disabled={downloadingFile}
          onClick={() => void handleDownloadClick()}
          className={cn(
            "flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition active:scale-[0.99] cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0",
            isDark
              ? "border-white/[0.1] bg-[#242424] text-neutral-200 hover:bg-[#2d2d2d]"
              : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100",
          )}
        >
          <Download className="size-3.5 shrink-0" />
          <span>
            {downloadingFile
              ? "Downloading..."
              : downloadedFile
                ? "Download Again"
                : "Download App"}
          </span>
        </button>

        {isInIframe && typeof window !== "undefined" && (
          <a
            href={getStandaloneLaunchUrl("/chat/default?install=1")}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition whitespace-nowrap shrink-0",
              isDark
                ? "border-white/[0.1] bg-[#242424] text-neutral-200 hover:bg-[#2d2d2d]"
                : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100",
            )}
            title="Open in standalone browser tab for direct device installation"
          >
            <ExternalLink className="size-3.5 shrink-0" />
            <span>Open Tab</span>
          </a>
        )}
      </div>
    </div>
  );
}

export function PWAInstallButton({ className }: { className?: string }) {
  const { isInstallable, isInstalled, isIOS, isInIframe, promptNativeInstall, downloadApp } =
    usePWAInstall();
  const [installing, setInstalling] = useState(false);

  if (isInstalled) {
    return null;
  }

  async function handleClick() {
    if (installing) return;
    setInstalling(true);
    try {
      const outcome = await promptNativeInstall();
      if (outcome === "installed") {
        toast.success("My AI Pro is installing onto your device.");
      } else if (outcome === "ios-instructions") {
        toast.info("Tap Share in Safari, then choose Add to Home Screen.");
      } else if (outcome === "unavailable") {
        if (isInIframe) {
          toast.info("Opening standalone tab so your browser can install My AI Pro directly.");
          const link = document.createElement("a");
          link.href = getStandaloneLaunchUrl("/chat/default?install=1");
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else {
          await downloadApp();
          toast.success("Downloaded My-AI-Pro.html portable workspace.");
        }
      }
    } finally {
      setInstalling(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={installing}
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#242424] px-3 py-1.5 text-xs font-semibold text-neutral-100 hover:bg-[#2d2d2d] hover:text-white transition-all active:scale-95 cursor-pointer disabled:opacity-60",
        className,
      )}
      title={
        isInstallable
          ? "Install My AI Pro on your device"
          : isIOS
            ? "Add My AI Pro to Home Screen"
            : "Install / Open My AI Pro as App"
      }
    >
      <Smartphone className="size-3.5 shrink-0 text-neutral-300" />
      <span className="hidden sm:inline whitespace-nowrap">
        {installing ? "Installing..." : "Install App"}
      </span>
    </button>
  );
}

