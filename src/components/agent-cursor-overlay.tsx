import { useEffect, useRef, useState } from "react";
import {
  Monitor,
  Smartphone,
  Laptop,
  Share2,
  StopCircle,
  MousePointerClick,
  Minimize2,
  Maximize2,
  X,
  ArrowDown,
  ScanSearch,
  Crosshair,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AgentCursorStep } from "@/lib/cowork.functions";

export type ScreenShareMode = "idle" | "live_display" | "mobile_mirror";

interface AgentCursorOverlayProps {
  agentActive: boolean;
  deviceType: "mobile" | "laptop";
  onDeviceTypeChange: (next: "mobile" | "laptop") => void;
  screenMode: ScreenShareMode;
  mediaStream: MediaStream | null;
  activeCursorStep: AgentCursorStep | null;
  cursorAnimating: boolean;
  cursorTargetLabel?: string;
  onMoveCursor: (xPct: number, yPct: number) => void;
  onCursorClickAt: (xPct: number, yPct: number) => void;
  onCursorScroll: () => void;
  onCursorScan: () => void;
  onRequestScreenShare: () => void;
  onStopScreenShare: () => void;
  onStopAgent: () => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
}

export function AgentCursorOverlay({
  agentActive,
  deviceType,
  onDeviceTypeChange,
  screenMode,
  mediaStream,
  activeCursorStep,
  cursorAnimating,
  cursorTargetLabel,
  onMoveCursor,
  onCursorClickAt,
  onCursorScroll,
  onCursorScan,
  onRequestScreenShare,
  onStopScreenShare,
  onStopAgent,
  videoRef,
}: AgentCursorOverlayProps) {
  const [minimized, setMinimized] = useState(false);
  const [clickBurstKey, setClickBurstKey] = useState(0);
  const [draggingPad, setDraggingPad] = useState(false);
  const dockVideoRef = useRef<HTMLVideoElement | null>(null);
  const padRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stream = mediaStream || null;
    if (videoRef.current && videoRef.current.srcObject !== stream) {
      videoRef.current.srcObject = stream;
    }
    if (dockVideoRef.current && dockVideoRef.current.srcObject !== stream) {
      dockVideoRef.current.srcObject = stream;
    }
  }, [mediaStream, minimized, videoRef]);

  useEffect(() => {
    if (
      activeCursorStep &&
      (activeCursorStep.action === "click" || activeCursorStep.action === "launch_app")
    ) {
      setClickBurstKey((k) => k + 1);
    }
  }, [activeCursorStep]);

  if (!agentActive) return null;

  const cursorX = Math.min(96, Math.max(4, activeCursorStep?.xPct ?? 48));
  const cursorY = Math.min(94, Math.max(6, activeCursorStep?.yPct ?? 45));
  const showFloatingCursor = cursorAnimating || Boolean(activeCursorStep);

  function computePadPct(clientX: number, clientY: number): { xPct: number; yPct: number } | null {
    const el = padRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const xPct = Math.min(95, Math.max(5, Math.round(((clientX - rect.left) / rect.width) * 100)));
    const yPct = Math.min(92, Math.max(8, Math.round(((clientY - rect.top) / rect.height) * 100)));
    return { xPct, yPct };
  }

  return (
    <>
      {/* Hidden capture video element kept alive even if dock is minimized */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="pointer-events-none fixed -left-[9999px] -top-[9999px] size-1 opacity-0"
      />

      {/* Floating Separate AI Agent M-Cursor Overlay */}
      {showFloatingCursor && (
        <div
          data-agent-cursor-ui="true"
          className="pointer-events-none fixed inset-0 z-[80] overflow-hidden"
          aria-hidden="true"
        >
          <div
            className={cn(
              "absolute ease-out",
              draggingPad ? "transition-[left,top] duration-75" : "transition-[left,top] duration-500",
            )}
            style={{
              left: `${cursorX}%`,
              top: `${cursorY}%`,
              transform: "translate(-4px, -4px)",
            }}
          >
            {/* Click Ripple Ring when clicking or launching */}
            {(activeCursorStep?.action === "click" ||
              activeCursorStep?.action === "launch_app") && (
              <span
                key={clickBurstKey}
                className="absolute -left-3 -top-3 size-9 rounded-full border-2 border-cyan-400 bg-cyan-400/20 animate-ping"
              />
            )}

            {/* Separate Pointer + Branded "M" Logo Badge */}
            <div className="relative flex items-start gap-1.5">
              <div className="relative drop-shadow-[0_4px_12px_rgba(37,99,235,0.65)]">
                {/* Crisp Vector Pointer */}
                <svg
                  width="28"
                  height="32"
                  viewBox="0 0 28 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M2.5 2.5L23.5 14.5L13.5 17.5L9.5 27.5L2.5 2.5Z"
                    fill="#2563EB"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* Embedded "M" Agent Logo Disc */}
                <div className="absolute left-3.5 top-4 flex size-6 items-center justify-center rounded-lg border border-cyan-300/80 bg-[#071430] shadow-lg shadow-blue-600/40">
                  <span className="font-sans text-[12px] font-black leading-none tracking-tight text-cyan-300">
                    M
                  </span>
                </div>
              </div>

              {/* Action Tooltip attached to the Agent Cursor */}
              {activeCursorStep?.label && (
                <div className="mt-3 ml-2 flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-[#07122a]/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xl backdrop-blur-md whitespace-nowrap">
                  <MousePointerClick className="size-3 text-cyan-300 shrink-0" />
                  <span>{activeCursorStep.label}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Compact Device Screen-Share & M-Cursor Control Dock */}
      <div
        data-agent-cursor-ui="true"
        className="fixed right-3 top-16 z-40 w-[296px] sm:w-[320px] rounded-2xl border border-blue-500/35 bg-[#08132d]/95 text-white shadow-2xl backdrop-blur-xl"
      >
        {/* Dock Header */}
        <div className="flex items-center justify-between gap-2 border-b border-blue-500/20 px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex size-6 shrink-0 items-center justify-center rounded-lg border border-cyan-400/50 bg-blue-600/30 font-sans text-xs font-black text-cyan-300">
              M
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                MyGen Task · M-Cursor Control
              </div>
              <div className="text-[10px] font-mono text-cyan-300/85 truncate tabular-nums">
                {screenMode === "live_display"
                  ? "Live Screen Shared"
                  : screenMode === "mobile_mirror"
                    ? `${deviceType === "mobile" ? "Mobile" : "Laptop"} Mirror Ready`
                    : "Ready to Walk & Execute"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setMinimized((v) => !v)}
              className="rounded-lg p-1 text-blue-200/75 hover:bg-blue-500/20 hover:text-white transition cursor-pointer"
              title={minimized ? "Expand MyGen Task dock" : "Minimize MyGen Task dock"}
            >
              {minimized ? <Maximize2 className="size-3.5" /> : <Minimize2 className="size-3.5" />}
            </button>
            <button
              type="button"
              onClick={onStopAgent}
              className="rounded-lg p-1 text-red-300/85 hover:bg-red-500/20 hover:text-white transition cursor-pointer"
              title="Turn Off MyGen Task Cursor"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>

        {!minimized && (
          <div className="p-3 space-y-2.5">
            {/* Device Target Switcher + Screen Share Action */}
            <div className="flex items-center justify-between gap-1.5">
              <div className="inline-flex rounded-lg border border-blue-500/30 bg-[#050d20] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => onDeviceTypeChange("mobile")}
                  className={cn(
                    "flex items-center gap-1 rounded-md px-2 py-1 font-medium transition cursor-pointer",
                    deviceType === "mobile"
                      ? "bg-blue-600 text-white"
                      : "text-blue-200/70 hover:text-white",
                  )}
                >
                  <Smartphone className="size-3" />
                  <span>Mobile</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeviceTypeChange("laptop")}
                  className={cn(
                    "flex items-center gap-1 rounded-md px-2 py-1 font-medium transition cursor-pointer",
                    deviceType === "laptop"
                      ? "bg-blue-600 text-white"
                      : "text-blue-200/70 hover:text-white",
                  )}
                >
                  <Laptop className="size-3" />
                  <span>Laptop</span>
                </button>
              </div>

              {screenMode === "live_display" ? (
                <button
                  type="button"
                  onClick={onStopScreenShare}
                  className="flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25 transition cursor-pointer"
                >
                  <StopCircle className="size-3" />
                  <span>Stop Share</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRequestScreenShare}
                  className="flex items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-500 px-2.5 py-1 text-[11px] font-semibold text-white transition cursor-pointer"
                >
                  <Share2 className="size-3" />
                  <span>Share Screen</span>
                </button>
              )}
            </div>

            {/* Live Screen Preview OR Interactive M-Cursor Touchpad & Screen Mirror */}
            <div className="relative overflow-hidden rounded-xl border border-blue-500/25 bg-[#050c1d]">
              {screenMode === "live_display" && mediaStream ? (
                <div className="relative aspect-video w-full bg-black">
                  <video
                    ref={dockVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className="size-full object-cover"
                  />
                  <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-mono text-cyan-300">
                    <Monitor className="size-2.5" />
                    <span>Screen Shared with Agent</span>
                  </div>
                </div>
              ) : (
                <div className="p-2.5 space-y-2">
                  <div className="flex items-center justify-between text-[10px] text-blue-200/80">
                    <span className="truncate font-medium">
                      {deviceType === "mobile" ? "Mobile Touchpad Mirror" : "Screen Trackpad Mirror"}
                    </span>
                    <span className="font-mono text-cyan-300 tabular-nums shrink-0">
                      {cursorX}%, {cursorY}%
                    </span>
                  </div>

                  {/* Interactive Drag/Tap Pad that steers the real M-Cursor on screen */}
                  <div
                    ref={padRef}
                    role="application"
                    aria-label="M-Cursor screen control trackpad"
                    onPointerDown={(e) => {
                      setDraggingPad(true);
                      e.currentTarget.setPointerCapture(e.pointerId);
                      const pos = computePadPct(e.clientX, e.clientY);
                      if (pos) onMoveCursor(pos.xPct, pos.yPct);
                    }}
                    onPointerMove={(e) => {
                      if (!draggingPad) return;
                      const pos = computePadPct(e.clientX, e.clientY);
                      if (pos) onMoveCursor(pos.xPct, pos.yPct);
                    }}
                    onPointerUp={(e) => {
                      if (!draggingPad) return;
                      setDraggingPad(false);
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      }
                      const pos = computePadPct(e.clientX, e.clientY);
                      if (pos) onMoveCursor(pos.xPct, pos.yPct);
                    }}
                    className="relative h-28 w-full cursor-crosshair select-none touch-none overflow-hidden rounded-lg border border-blue-500/30 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.16),rgba(5,12,29,0.96))]"
                  >
                    <div
                      className="pointer-events-none absolute inset-0 opacity-25"
                      style={{
                        backgroundImage:
                          "linear-gradient(to right, rgba(96,165,250,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(96,165,250,0.22) 1px, transparent 1px)",
                        backgroundSize: "24px 24px",
                      }}
                    />

                    {/* Crosshair indicator reflecting live viewport M-Cursor position */}
                    <div
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-75"
                      style={{ left: `${cursorX}%`, top: `${cursorY}%` }}
                    >
                      <div className="flex size-6 items-center justify-center rounded-full border border-cyan-300 bg-blue-600/85 text-[10px] font-black text-white shadow-md shadow-cyan-500/30">
                        M
                      </div>
                    </div>

                    <div className="pointer-events-none absolute inset-x-2 bottom-1.5 flex items-center justify-between text-[10px] text-blue-200/75">
                      <span className="truncate">
                        {cursorTargetLabel || "Drag to steer M-Cursor"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Real Working M-Cursor Action Controls */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => onCursorClickAt(cursorX, cursorY)}
                className="flex items-center justify-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25 transition cursor-pointer"
                title="Click or focus the element currently under the M-Cursor"
              >
                <Crosshair className="size-3 shrink-0" />
                <span>Click</span>
              </button>
              <button
                type="button"
                onClick={onCursorScroll}
                className="flex items-center justify-center gap-1 rounded-lg border border-blue-500/35 bg-blue-500/15 px-2 py-1.5 text-[11px] font-semibold text-blue-200 hover:bg-blue-500/25 transition cursor-pointer"
                title="Scroll screen with M-Cursor"
              >
                <ArrowDown className="size-3 shrink-0" />
                <span>Scroll</span>
              </button>
              <button
                type="button"
                onClick={onCursorScan}
                className="flex items-center justify-center gap-1 rounded-lg border border-indigo-500/35 bg-indigo-500/15 px-2 py-1.5 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/25 transition cursor-pointer"
                title="Scan active workspace controls with M-Cursor"
              >
                <ScanSearch className="size-3 shrink-0" />
                <span>Scan</span>
              </button>
            </div>

            {/* Footer Stop Control */}
            <div className="flex items-center justify-between gap-2 text-[10px] text-blue-200/75">
              <span className="truncate font-mono">
                {activeCursorStep ? activeCursorStep.label : "Ready to control"}
              </span>
              <button
                type="button"
                onClick={onStopAgent}
                className="shrink-0 rounded-md border border-red-500/40 bg-red-500/15 px-2 py-0.5 font-semibold text-red-200 hover:bg-red-500/30 transition cursor-pointer"
              >
                Take Back Control
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
