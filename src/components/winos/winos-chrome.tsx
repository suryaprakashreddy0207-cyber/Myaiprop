// Ported directly from https://github.com/suryaprakashreddy0207-cyber/Os.git
// Source: ui/components/FluentChrome.kt

import type { ReactNode } from "react";
import { useRef, useState } from "react";
import {
  Activity,
  Calculator,
  CheckCircle2,
  Copy,
  FileText,
  Folder,
  Globe,
  LayoutGrid,
  Minus,
  Monitor,
  Settings,
  ShoppingBag,
  Square,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  DownloadNotice,
  InstalledCustomApp,
  OsAppId,
  OsWindowState,
  SnapZone,
  WinOsPalette,
} from "@/components/winos/winos-theme";
import { WIN_COLORS } from "@/components/winos/winos-theme";

/** Windows 11 4-pane Fluent glass logo */
export function WinLogoIcon({ size = 24 }: { size?: number }) {
  const gap = Math.max(1.5, Math.round(size * 0.08));
  const radius = Math.max(1, Math.round(size * 0.08));
  return (
    <div
      className="grid grid-cols-2 grid-rows-2 shrink-0"
      style={{ width: size, height: size, gap }}
    >
      <div
        style={{
          borderRadius: radius,
          background: "linear-gradient(135deg, #60CDFF, #0078D4)",
        }}
      />
      <div
        style={{
          borderRadius: radius,
          background: "linear-gradient(135deg, #4CC2FF, #0067C0)",
        }}
      />
      <div
        style={{
          borderRadius: radius,
          background: "linear-gradient(135deg, #33A3F3, #005FB8)",
        }}
      />
      <div
        style={{
          borderRadius: radius,
          background: "linear-gradient(135deg, #7CE8FF, #1990E8)",
        }}
      />
    </div>
  );
}

/** Authentic 4-color Chrome ring vector emblem matching FluentChrome.kt */
export function ChromeAppLogo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="shrink-0" aria-label="Chrome">
      <path d="M 24 24 L 6.68 14 A 20 20 0 0 1 41.32 14 Z" fill="#EA4335" />
      <path d="M 24 24 L 41.32 14 A 20 20 0 0 1 24 44 Z" fill="#FBBC05" />
      <path d="M 24 24 L 24 44 A 20 20 0 0 1 6.68 14 Z" fill="#34A853" />
      <circle cx="24" cy="24" r="9.6" fill="#FFFFFF" />
      <circle cx="24" cy="24" r="7.4" fill="#4285F4" />
    </svg>
  );
}

/** Authentic 4-color Play Store triangle emblem matching FluentChrome.kt */
export function PlayStoreAppLogo({ size = 32 }: { size?: number }) {
  return (
    <div
      className="flex items-center justify-center bg-white border border-black/15 shrink-0"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.24) }}
      aria-label="Play Store"
    >
      <svg width={Math.round(size * 0.64)} height={Math.round(size * 0.64)} viewBox="0 0 100 100">
        <polygon points="8,5 54,50 8,95" fill="#4285F4" />
        <polygon points="8,5 68,35 54,50" fill="#34A853" />
        <polygon points="8,95 54,50 68,65" fill="#EA4335" />
        <polygon points="54,50 68,35 94,50 68,65" fill="#FBBC05" />
      </svg>
    </div>
  );
}

export function OsAppBadgeIcon({
  appId,
  size = 36,
}: {
  appId: OsAppId;
  size?: number;
}) {
  if (appId === "BROWSER") return <ChromeAppLogo size={size} />;
  if (appId === "PLAY_STORE") return <PlayStoreAppLogo size={size} />;

  const map: Record<Exclude<OsAppId, "BROWSER" | "PLAY_STORE">, { bg: string; tint: string; icon: ReactNode }> = {
    FILE_EXPLORER: { bg: "#473712", tint: WIN_COLORS.folderGold, icon: <Folder style={{ width: size * 0.58, height: size * 0.58 }} /> },
    NOTEPAD: { bg: "#123752", tint: WIN_COLORS.sky, icon: <FileText style={{ width: size * 0.56, height: size * 0.56 }} /> },
    CALCULATOR: { bg: "#1C2E3F", tint: "#8BE9FD", icon: <Calculator style={{ width: size * 0.56, height: size * 0.56 }} /> },
    TERMINAL: { bg: "#14181F", tint: "#B4C5E4", icon: <Terminal style={{ width: size * 0.56, height: size * 0.56 }} /> },
    SETTINGS: { bg: "#2D3543", tint: "#A2B5CD", icon: <Settings style={{ width: size * 0.56, height: size * 0.56 }} /> },
    TASK_MANAGER: { bg: "#163A20", tint: WIN_COLORS.statusGreen, icon: <Activity style={{ width: size * 0.56, height: size * 0.56 }} /> },
    RECYCLE_BIN: { bg: "#223142", tint: "#9AC8EB", icon: <Trash2 style={{ width: size * 0.56, height: size * 0.56 }} /> },
  };
  const cfg = map[appId];
  return (
    <div
      className="flex items-center justify-center shrink-0 border"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.24),
        backgroundColor: cfg.bg,
        borderColor: `${cfg.tint}8C`,
        color: cfg.tint,
      }}
    >
      {cfg.icon}
    </div>
  );
}

export function DesktopIconTile({
  label,
  appId,
  isThisPc = false,
  onOpen,
}: {
  label: string;
  appId?: OsAppId;
  isThisPc?: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      className="group flex w-[84px] flex-col items-center rounded-[10px] border border-transparent bg-black/15 px-1.5 py-2 transition hover:border-white/40 hover:bg-white/25 cursor-pointer select-none"
    >
      {isThisPc ? (
        <div
          className="flex h-[46px] w-[46px] items-center justify-center rounded-[12px] border"
          style={{
            backgroundColor: "rgba(0, 120, 212, 0.45)",
            borderColor: "rgba(96, 205, 255, 0.55)",
          }}
        >
          <Monitor className="size-7 text-white" />
        </div>
      ) : appId ? (
        <OsAppBadgeIcon appId={appId} size={46} />
      ) : (
        <div className="flex h-[46px] w-[46px] items-center justify-center rounded-[12px] bg-[#15294A] border border-[#60CDFF]/40">
          <Globe className="size-6 text-[#60CDFF]" />
        </div>
      )}
      <span
        className="mt-1.5 text-center text-[11.5px] font-semibold leading-[14px] text-white line-clamp-2"
        style={{ textShadow: "0 1.5px 4px rgba(0,0,0,0.85)" }}
      >
        {label}
      </span>
    </button>
  );
}

export function DownloadedAppDesktopTile({
  app,
  accent,
  onOpen,
}: {
  app: InstalledCustomApp;
  accent: string;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      className="relative flex w-[84px] flex-col items-center rounded-[10px] border bg-black/20 px-1.5 py-2 transition hover:border-white/60 hover:bg-white/25 cursor-pointer select-none"
      style={{ borderColor: `${accent}80` }}
    >
      <div className="relative flex h-[46px] w-[46px] items-center justify-center rounded-[12px] border border-white/20 bg-white/10">
        {app.kind === "browser" ? (
          <Globe className="size-6 text-[#60CDFF]" />
        ) : (
          <ShoppingBag className="size-6 text-[#6CCB5F]" />
        )}
        <span className="absolute -right-1 -top-1 rounded-[5px] bg-[#107C10] px-1 py-0.5 text-[7px] font-bold tracking-wide text-white">
          NEW
        </span>
      </div>
      <span
        className="mt-1.5 text-center text-[11.5px] font-semibold leading-[14px] text-white line-clamp-2"
        style={{ textShadow: "0 1.5px 4px rgba(0,0,0,0.85)" }}
      >
        {app.label}
      </span>
    </button>
  );
}

function detectCanvasSnapZone(clientX: number, clientY: number, el: HTMLElement): SnapZone | null {
  const canvas = el.closest("[data-winos-canvas='true']");
  if (!canvas) return null;
  const r = canvas.getBoundingClientRect();
  const x = clientX - r.left;
  const y = clientY - r.top;
  const cornerThresh = 56;
  const edgeThresh = 26;

  if (x <= cornerThresh && y <= cornerThresh) return "top-left";
  if (x <= cornerThresh && y >= r.height - cornerThresh) return "bottom-left";
  if (x >= r.width - cornerThresh && y <= cornerThresh) return "top-right";
  if (x >= r.width - cornerThresh && y >= r.height - cornerThresh) return "bottom-right";
  if (x <= edgeThresh) return "left";
  if (x >= r.width - edgeThresh) return "right";
  return null;
}

export function FloatingOsWindow({
  windowState,
  palette,
  isActive,
  desktopWidth,
  desktopHeight,
  onFocus,
  onMove,
  onSnapWindow,
  onDragSnapPreview,
  onDragSnapCommit,
  onMinimize,
  onToggleMaximize,
  onClose,
  children,
}: {
  windowState: OsWindowState;
  palette: WinOsPalette;
  isActive: boolean;
  desktopWidth: number;
  desktopHeight: number;
  onFocus: () => void;
  onMove: (dx: number, dy: number) => void;
  onSnapWindow?: (zone: SnapZone) => void;
  onDragSnapPreview?: (zone: SnapZone | null) => void;
  onDragSnapCommit?: (zone: SnapZone | null) => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const dragRef = useRef<{ lastX: number; lastY: number; previewZone: SnapZone | null } | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [snapMenuOpen, setSnapMenuOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  if (windowState.isMinimized) return null;

  const maximized = windowState.isMaximized;
  const snapped = Boolean(windowState.snapZone);
  const effectiveW = maximized
    ? desktopWidth
    : snapped
      ? Math.max(180, Math.min(windowState.width, desktopWidth - 12))
      : Math.max(260, Math.min(windowState.width, desktopWidth - 12));
  const effectiveH = maximized
    ? desktopHeight
    : snapped
      ? Math.max(140, Math.min(windowState.height, desktopHeight - 12))
      : Math.max(200, Math.min(windowState.height, desktopHeight - 12));
  const left = maximized
    ? 0
    : snapped
      ? Math.max(0, Math.min(windowState.x, Math.max(0, desktopWidth - effectiveW)))
      : Math.max(-effectiveW * 0.35, Math.min(windowState.x, Math.max(0, desktopWidth - 110)));
  const top = maximized
    ? 0
    : snapped
      ? Math.max(0, Math.min(windowState.y, Math.max(0, desktopHeight - effectiveH)))
      : Math.max(0, Math.min(windowState.y, Math.max(0, desktopHeight - 60)));

  const clearHoverTimer = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const snapCellClass = (zone: SnapZone) =>
    windowState.snapZone === zone
      ? "bg-[#60CDFF] border-[#60CDFF]"
      : "bg-white/15 hover:bg-[#60CDFF]/80 border-white/25";

  return (
    <div
      onPointerDown={() => onFocus()}
      className={cn(
        "absolute flex flex-col overflow-hidden",
        !isDragging && "transition-[left,top,width,height,box-shadow] duration-150 ease-out",
      )}
      style={{
        left,
        top,
        width: effectiveW,
        height: effectiveH,
        zIndex: windowState.zIndex,
        borderRadius: maximized ? 0 : 10,
        backgroundColor: palette.windowBg,
        border: maximized
          ? "none"
          : `1px solid ${isActive ? `${palette.accent}A6` : palette.windowStroke}`,
        boxShadow: maximized
          ? "none"
          : isActive
            ? "0 18px 42px rgba(0,0,0,0.48)"
            : "0 8px 24px rgba(0,0,0,0.34)",
        backdropFilter: "blur(18px)",
      }}
    >
      {/* Windows 11 Titlebar */}
      <div
        onDoubleClick={() => onToggleMaximize()}
        onPointerDown={(e) => {
          if (maximized) return;
          if ((e.target as HTMLElement).closest("button") || (e.target as HTMLElement).closest("[data-snap-menu='true']")) return;
          onFocus();
          setSnapMenuOpen(false);
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = { lastX: e.clientX, lastY: e.clientY, previewZone: null };
          setIsDragging(true);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current || maximized) return;
          const dx = e.clientX - dragRef.current.lastX;
          const dy = e.clientY - dragRef.current.lastY;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          onMove(dx, dy);

          const detected = detectCanvasSnapZone(e.clientX, e.clientY, e.currentTarget);
          if (detected !== dragRef.current.previewZone) {
            dragRef.current.previewZone = detected;
            onDragSnapPreview?.(detected);
          }
        }}
        onPointerUp={() => {
          const finalZone = dragRef.current?.previewZone ?? null;
          dragRef.current = null;
          setIsDragging(false);
          onDragSnapPreview?.(null);
          if (finalZone) {
            onDragSnapCommit?.(finalZone);
          }
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          setIsDragging(false);
          onDragSnapPreview?.(null);
        }}
        className="relative flex h-[38px] shrink-0 items-center pl-3 select-none touch-none"
        style={{
          backgroundColor: palette.windowTitleBar,
          borderBottom: `1px solid ${palette.windowStroke}`,
        }}
      >
        <OsAppBadgeIcon appId={windowState.appId} size={18} />
        <span
          className="ml-2.5 flex-1 truncate text-[12.5px] font-semibold"
          style={{ color: palette.textPrimary }}
        >
          {windowState.title}
        </span>

        {/* Snap Layouts Button + Flyout (accessible on click AND hover over Maximize) */}
        <div
          className="relative flex items-center"
          onMouseLeave={() => {
            clearHoverTimer();
            hoverTimerRef.current = setTimeout(() => setSnapMenuOpen(false), 180);
          }}
          onMouseEnter={() => clearHoverTimer()}
        >
          {onSnapWindow && (
            <button
              type="button"
              onClick={() => setSnapMenuOpen((v) => !v)}
              aria-label="Snap Layouts"
              title="Snap Layouts (Left, Right, Quadrants)"
              className="flex h-[38px] w-[36px] items-center justify-center transition hover:bg-white/10 cursor-pointer"
              style={{ color: windowState.snapZone ? palette.accent : palette.textSecondary }}
            >
              <LayoutGrid className="size-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimize"
            className="flex h-[38px] w-[42px] items-center justify-center transition hover:bg-white/10 cursor-pointer"
            style={{ color: palette.textPrimary }}
          >
            <Minus className="size-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setSnapMenuOpen(false);
              onToggleMaximize();
            }}
            onMouseEnter={() => {
              if (!onSnapWindow) return;
              clearHoverTimer();
              hoverTimerRef.current = setTimeout(() => setSnapMenuOpen(true), 240);
            }}
            aria-label={maximized ? "Restore" : "Maximize"}
            title="Maximize (Hover or click grid icon for Snap Layouts)"
            className="flex h-[38px] w-[42px] items-center justify-center transition hover:bg-white/10 cursor-pointer"
            style={{ color: palette.textPrimary }}
          >
            {maximized ? <Copy className="size-3" /> : <Square className="size-3" />}
          </button>

          {snapMenuOpen && onSnapWindow && (
            <div
              data-snap-menu="true"
              onMouseEnter={() => clearHoverTimer()}
              className="absolute right-0 top-[38px] z-[999] w-[228px] rounded-[12px] p-2.5 shadow-2xl border"
              style={{
                backgroundColor: palette.popupBg,
                borderColor: palette.windowStroke,
                backdropFilter: "blur(24px)",
              }}
            >
              <div className="mb-2 flex items-center justify-between px-0.5">
                <span className="text-[10.5px] font-semibold" style={{ color: palette.textSecondary }}>
                  Windows 11 Snap Layouts
                </span>
                {snapped && (
                  <button
                    type="button"
                    onClick={() => {
                      setSnapMenuOpen(false);
                      onToggleMaximize();
                    }}
                    className="text-[10px] font-semibold hover:underline cursor-pointer"
                    style={{ color: palette.accent }}
                  >
                    Restore
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {/* 1. 50/50 Split */}
                <div className="grid grid-cols-2 gap-1 rounded-[7px] bg-black/25 p-1 border border-white/10 h-[44px]">
                  <button
                    type="button"
                    onClick={() => {
                      onSnapWindow("left");
                      setSnapMenuOpen(false);
                    }}
                    title="Snap Left (50%)"
                    aria-label="Snap Left"
                    className={`rounded-[3px] border transition cursor-pointer ${snapCellClass("left")}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onSnapWindow("right");
                      setSnapMenuOpen(false);
                    }}
                    title="Snap Right (50%)"
                    aria-label="Snap Right"
                    className={`rounded-[3px] border transition cursor-pointer ${snapCellClass("right")}`}
                  />
                </div>

                {/* 2. 67/33 Split */}
                <div className="grid grid-cols-3 gap-1 rounded-[7px] bg-black/25 p-1 border border-white/10 h-[44px]">
                  <button
                    type="button"
                    onClick={() => {
                      onSnapWindow("left-23");
                      setSnapMenuOpen(false);
                    }}
                    title="Snap Left Two-Thirds"
                    aria-label="Snap Left Two-Thirds"
                    className={`col-span-2 rounded-[3px] border transition cursor-pointer ${snapCellClass("left-23")}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onSnapWindow("right-13");
                      setSnapMenuOpen(false);
                    }}
                    title="Snap Right One-Third"
                    aria-label="Snap Right One-Third"
                    className={`col-span-1 rounded-[3px] border transition cursor-pointer ${snapCellClass("right-13")}`}
                  />
                </div>

                {/* 3. 4-Quadrant Split */}
                <div className="grid grid-cols-2 grid-rows-2 gap-1 rounded-[7px] bg-black/25 p-1 border border-white/10 h-[44px]">
                  <button
                    type="button"
                    onClick={() => {
                      onSnapWindow("top-left");
                      setSnapMenuOpen(false);
                    }}
                    title="Snap Top-Left Quadrant"
                    aria-label="Snap Top-Left Quadrant"
                    className={`rounded-[2px] border transition cursor-pointer ${snapCellClass("top-left")}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onSnapWindow("top-right");
                      setSnapMenuOpen(false);
                    }}
                    title="Snap Top-Right Quadrant"
                    aria-label="Snap Top-Right Quadrant"
                    className={`rounded-[2px] border transition cursor-pointer ${snapCellClass("top-right")}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onSnapWindow("bottom-left");
                      setSnapMenuOpen(false);
                    }}
                    title="Snap Bottom-Left Quadrant"
                    aria-label="Snap Bottom-Left Quadrant"
                    className={`rounded-[2px] border transition cursor-pointer ${snapCellClass("bottom-left")}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onSnapWindow("bottom-right");
                      setSnapMenuOpen(false);
                    }}
                    title="Snap Bottom-Right Quadrant"
                    aria-label="Snap Bottom-Right Quadrant"
                    className={`rounded-[2px] border transition cursor-pointer ${snapCellClass("bottom-right")}`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-[38px] w-[42px] items-center justify-center transition hover:bg-[#C42B1C] hover:text-white cursor-pointer"
          style={{ color: palette.textPrimary }}
        >
          <X className="size-3.5" />
        </button>
      </div>

      {/* App Content */}
      <div className="relative flex-1 min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

export function Win11DownloadNotificationBanner({
  notice,
  palette,
  onOpen,
  onDismiss,
}: {
  notice: DownloadNotice;
  palette: WinOsPalette;
  onOpen: () => void;
  onDismiss: () => void;
}) {
  return (
    <div
      className="w-[296px] rounded-[12px] p-3.5 shadow-2xl"
      style={{
        backgroundColor: palette.popupBg,
        border: `1.25px solid ${palette.accent}B3`,
        backdropFilter: "blur(20px)",
      }}
    >
      <div className="flex items-center gap-1.5">
        <CheckCircle2 className="size-4 text-[#6CCB5F] shrink-0" />
        <span className="flex-1 text-[11.5px] font-semibold" style={{ color: palette.accent }}>
          You downloaded this
        </span>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded p-1 hover:bg-white/10 cursor-pointer"
          style={{ color: palette.textSecondary }}
          aria-label="Dismiss"
        >
          <X className="size-3.5" />
        </button>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-[10px] shrink-0"
          style={{ backgroundColor: `${palette.accent}33`, color: palette.accent }}
        >
          <CheckCircle2 className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold" style={{ color: palette.textPrimary }}>
            {notice.title}
          </p>
          <p className="truncate text-[11px]" style={{ color: palette.textSecondary }}>
            {notice.subtitle}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="mt-2.5 flex h-9 w-full items-center justify-center rounded-[8px] text-[12px] font-semibold transition hover:opacity-90 cursor-pointer"
        style={{ backgroundColor: palette.accent, color: palette.onAccent }}
      >
        {notice.customAppId ? `Open ${notice.title}` : "Open in WinOS 11"}
      </button>
    </div>
  );
}
