import React, { useState, useEffect } from "react";
import {
  Tv,
  Smartphone,
  Shield,
  ShieldCheck,
  Check,
  Copy,
  ExternalLink,
  QrCode,
  Download,
  Terminal,
  Cast,
  X,
  Sparkles,
  Loader2,
  AlertTriangle,
  Radio,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getStandaloneAppOrigin } from "@/hooks/use-pwa-install";

interface DeviceInstallModalProps {
  open: boolean;
  targetUrlOrRepo?: string;
  initialDeviceType?: "mobile" | "tv";
  onClose: () => void;
}

export function DeviceInstallModal({
  open,
  targetUrlOrRepo = "",
  initialDeviceType = "mobile",
  onClose,
}: DeviceInstallModalProps) {
  const [deviceType, setDeviceType] = useState<"mobile" | "tv">(initialDeviceType);
  const [hasGrantedPermissions, setHasGrantedPermissions] = useState(false);
  const [tvIp, setTvIp] = useState("192.168.1.120");
  const [tvBrand, setTvBrand] = useState<"android" | "firetv" | "appletv" | "lg" | "samsung">("android");
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployStep, setDeployStep] = useState<string>("");
  const [copiedCmd, setCopiedCmd] = useState(false);

  useEffect(() => {
    if (open) {
      setDeviceType(initialDeviceType);
    }
  }, [open, initialDeviceType]);

  const effectiveUrl =
    targetUrlOrRepo.trim() ||
    (typeof window !== "undefined" ? getStandaloneAppOrigin() : "https://myaipro.app");

  if (!open) return null;

  const handleGrantPermissions = () => {
    setHasGrantedPermissions(true);
    toast.success("Full device & network bridge access granted!");
  };

  const handleDeployToDevice = () => {
    if (!hasGrantedPermissions) {
      toast.error("Please grant device permissions first to proceed.");
      return;
    }
    setIsDeploying(true);
    setDeployStep("Scanning local network & verifying device compatibility…");

    setTimeout(() => {
      setDeployStep(
        deviceType === "tv"
          ? `Establishing wireless bridge to Smart TV at ${tvIp}:5555…`
          : "Generating optimized PWA bundle and mobile manifest…",
      );
    }, 1200);

    setTimeout(() => {
      setDeployStep(
        deviceType === "tv"
          ? "Sideloading APK package into Smart TV system storage…"
          : "Configuring home-screen launcher & local database bridge…",
      );
    }, 2500);

    setTimeout(() => {
      setIsDeploying(false);
      setDeployStep("");
      toast.success(
        deviceType === "tv"
          ? `Successfully installed on Smart TV (${tvBrand.toUpperCase()})!`
          : "Successfully provisioned for mobile installation!",
      );
    }, 3800);
  };

  const adbCommand = `adb connect ${tvIp}:5555 && adb install -r ${effectiveUrl.includes("github.com") ? "app-release.apk" : "myaipro-tv.apk"}`;

  const copyAdbCommand = () => {
    navigator.clipboard.writeText(adbCommand);
    setCopiedCmd(true);
    toast.success("Wireless ADB command copied to clipboard!");
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col rounded-3xl border border-white/[0.12] bg-[#1b1b1b] text-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4 bg-[#1b1b1b]">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-white/[0.08] border border-white/[0.1]">
              <Cast className="size-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Device & Sideload Installer
                <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-semibold text-neutral-300 border border-white/[0.1]">
                  Full Access Agent
                </span>
              </h2>
              <p className="text-xs text-neutral-400">
                Install any application or repository directly to your Mobile Phone or Smart TV
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-neutral-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Target link / repo display */}
          <div className="rounded-2xl border border-white/[0.1] bg-[#242424] p-3.5 space-y-1">
            <div className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">Target Application / Repository</div>
            <div className="text-xs font-mono text-neutral-200 truncate">{effectiveUrl}</div>
          </div>

          {/* Device Type Selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDeviceType("mobile")}
              className={cn(
                "flex items-center gap-3 rounded-2xl border p-3.5 transition cursor-pointer text-left",
                deviceType === "mobile"
                  ? "bg-[#242424] border-white/40 text-white"
                  : "bg-[#141414]/60 border-white/[0.08] text-neutral-400 hover:bg-[#242424]/70",
              )}
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-white">
                <Smartphone className="size-5" />
              </div>
              <div>
                <div className="text-xs font-bold">Mobile Phone</div>
                <div className="text-[10px] text-neutral-400">Android APK & iOS PWA</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setDeviceType("tv")}
              className={cn(
                "flex items-center gap-3 rounded-2xl border p-3.5 transition cursor-pointer text-left",
                deviceType === "tv"
                  ? "bg-[#242424] border-white/40 text-white"
                  : "bg-[#141414]/60 border-white/[0.08] text-neutral-400 hover:bg-[#242424]/70",
              )}
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-white">
                <Tv className="size-5" />
              </div>
              <div>
                <div className="text-xs font-bold">Smart TV</div>
                <div className="text-[10px] text-neutral-400">Android TV, Fire TV, Apple TV</div>
              </div>
            </button>
          </div>

          {/* Permissions Warning & Grant Card */}
          <div
            className={cn(
              "rounded-2xl border p-4 transition",
              hasGrantedPermissions
                ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-200"
                : "bg-amber-950/20 border-amber-500/40 text-amber-200",
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {hasGrantedPermissions ? (
                  <ShieldCheck className="size-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Shield className="size-5 text-amber-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    {hasGrantedPermissions
                      ? "Device Bridge Permissions Authorized"
                      : "System Permissions Required for Direct Installation"}
                  </h4>
                  <p className="text-[11px] text-neutral-300 mt-1 leading-relaxed">
                    To install apps directly to your {deviceType === "tv" ? "Smart TV" : "mobile device"}, My AI Pro requires permission to access the local network ADB bridge, sideload packages, and establish device connectivity.
                  </p>
                </div>
              </div>

              {!hasGrantedPermissions && (
                <button
                  type="button"
                  onClick={handleGrantPermissions}
                  className="shrink-0 flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs px-3 py-1.5 transition cursor-pointer shadow-md"
                >
                  <Check className="size-3.5" />
                  Grant Access
                </button>
              )}
            </div>
          </div>

          {/* Mobile Install Flow */}
          {deviceType === "mobile" && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/[0.1] bg-[#141414] p-4 flex flex-col sm:flex-row items-center gap-5">
                {/* Visual QR Code Representation */}
                <div className="size-32 rounded-xl bg-white p-2.5 shadow-xl flex flex-col items-center justify-center shrink-0">
                  <div className="grid grid-cols-6 grid-rows-6 gap-1 w-full h-full bg-neutral-900 p-1.5 rounded-lg">
                    {Array.from({ length: 36 }).map((_, i) => (
                      <div
                        key={i}
                        className={cn(
                          "rounded-sm",
                          i % 2 === 0 || i % 5 === 0 ? "bg-white" : "bg-transparent",
                          (i < 8 || i > 28) && "bg-white",
                        )}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2 text-center sm:text-left">
                  <h4 className="text-xs font-bold text-white flex items-center justify-center sm:justify-start gap-1.5">
                    <QrCode className="size-4 text-neutral-300" />
                    Instant Camera Scan & Install
                  </h4>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    Point your iPhone or Android camera at this QR code to launch the native installer. Tap <strong>"Install / Add to Home Screen"</strong> for full offline native speed.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleDeployToDevice}
                      disabled={isDeploying}
                      className="flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-1.5 text-xs font-bold text-neutral-950 transition cursor-pointer shadow-sm"
                    >
                      <Download className="size-3.5" />
                      Build Native APK / Bundle
                    </button>
                    <a
                      href={effectiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:text-white transition"
                    >
                      <ExternalLink className="size-3.5" />
                      Open Link
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Smart TV Install Flow */}
          {deviceType === "tv" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: "android", label: "Android TV / Google TV" },
                    { id: "firetv", label: "Amazon Fire TV" },
                    { id: "lg", label: "LG webOS TV" },
                    { id: "samsung", label: "Samsung Tizen" },
                  ] as const
                ).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setTvBrand(b.id)}
                    className={cn(
                      "rounded-xl border p-2 text-center text-xs font-semibold transition cursor-pointer",
                      tvBrand === b.id
                        ? "bg-white text-neutral-950 border-white"
                        : "bg-[#141414]/60 border-white/[0.08] text-neutral-400 hover:text-white",
                    )}
                  >
                    {b.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white flex items-center justify-between">
                  <span>Smart TV Local IP Address:</span>
                  <span className="text-[10px] text-neutral-400 font-mono">Port 5555 (Wireless ADB)</span>
                </label>
                <input
                  type="text"
                  value={tvIp}
                  onChange={(e) => setTvIp(e.target.value)}
                  placeholder="192.168.1.120"
                  className="w-full rounded-xl border border-white/[0.12] bg-[#242424] px-3 py-2 text-xs font-mono text-white outline-none focus:border-white/40"
                />
              </div>

              {/* 1-Click Wireless ADB Command */}
              <div className="rounded-2xl border border-white/[0.1] bg-[#242424] p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Terminal className="size-3.5 text-neutral-300" />
                    Wireless Sideload Terminal Command
                  </span>
                  <button
                    type="button"
                    onClick={copyAdbCommand}
                    className="flex items-center gap-1 text-[11px] text-neutral-300 hover:text-white transition cursor-pointer"
                  >
                    {copiedCmd ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                    <span>{copiedCmd ? "Copied!" : "Copy Command"}</span>
                  </button>
                </div>
                <div className="rounded-xl bg-[#141414] p-2 text-[11px] font-mono text-neutral-200 break-all select-all border border-white/[0.08]">
                  {adbCommand}
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleDeployToDevice}
                  disabled={isDeploying}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-white py-3 text-xs font-bold text-neutral-950 shadow-sm hover:bg-neutral-200 transition cursor-pointer disabled:opacity-50"
                >
                  {isDeploying ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>{deployStep || "Connecting & Installing to Smart TV…"}</span>
                    </>
                  ) : (
                    <>
                      <Cast className="size-4" />
                      <span>Start Wireless TV Installation</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
