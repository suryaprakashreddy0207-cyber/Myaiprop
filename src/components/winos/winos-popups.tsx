// Ported directly from https://github.com/suryaprakashreddy0207-cyber/Os.git
// Sources: ui/components/LockScreen.kt, ui/components/TaskbarAndPopups.kt

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BatteryCharging,
  BatteryFull,
  Bluetooth,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flashlight,
  FlashlightOff,
  Folder,
  Globe,
  Grid2x2,
  Lock,
  LogOut,
  Moon,
  Power,
  RefreshCw,
  Search,
  Settings,
  Sun,
  Terminal,
  Unlock,
  Volume2,
  Wallpaper,
  Wifi,
  WifiOff,
} from "lucide-react";
import type {
  ActivePopup,
  DownloadNotice,
  InstalledCustomApp,
  OsAppId,
  OsWindowState,
  SystemTelemetry,
  TaskbarAlign,
  WinOsPalette,
} from "@/components/winos/winos-theme";
import { OS_APPS, PINNED_TASKBAR_APPS, WIN_COLORS } from "@/components/winos/winos-theme";
import { OsAppBadgeIcon, WinLogoIcon } from "@/components/winos/winos-chrome";

function useClockNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export function WinLockScreen({
  wallpaperSrc,
  userName,
  telemetry,
  onUnlock,
}: {
  wallpaperSrc: string;
  userName: string;
  telemetry: SystemTelemetry;
  onUnlock: () => void;
}) {
  const now = useClockNow();
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  const dateStr = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });

  return (
    <div
      onClick={onUnlock}
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden cursor-pointer select-none"
    >
      <img
        src={wallpaperSrc}
        alt="Lock screen wallpaper"
        className="absolute inset-0 h-full w-full object-cover"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-[#060C18]/35" />

      <div className="relative z-10 mt-12 flex flex-col items-center">
        <div className="text-[64px] font-semibold leading-none tracking-[-2px] text-white sm:text-[78px]">
          {timeStr}
        </div>
        <div className="mt-2 text-[17px] font-medium text-white/90 sm:text-[19px]">
          {dateStr}
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-3">
        <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-[#1C273A]/60 backdrop-blur-md text-[28px] font-bold text-white border border-white/20">
          {(userName.trim()[0] || "U").toUpperCase()}
        </div>
        <div className="text-[17px] font-medium text-white">{userName}</div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUnlock();
          }}
          className="flex items-center gap-2 rounded-[8px] px-5 py-2 text-[13px] font-semibold text-white transition hover:brightness-110 cursor-pointer"
          style={{ backgroundColor: WIN_COLORS.blue }}
        >
          <Unlock className="size-4" />
          Sign in
        </button>
      </div>

      <div className="relative z-10 mb-5 flex w-full items-center justify-end gap-4 px-6 text-white">
        {telemetry.isWifiConnected ? <Wifi className="size-4" /> : <WifiOff className="size-4" />}
        <div className="flex items-center gap-1 text-[12px]">
          {telemetry.isCharging ? (
            <BatteryCharging className="size-4" />
          ) : (
            <BatteryFull className="size-4" />
          )}
          {telemetry.batteryPercent >= 0 && <span>{telemetry.batteryPercent}%</span>}
        </div>
      </div>
    </div>
  );
}

export function Win11Taskbar({
  palette,
  align,
  isCompact,
  openWindows,
  activeWindowId,
  activePopup,
  telemetry,
  onToggleStartMenu,
  onToggleQuickSettings,
  onToggleCalendar,
  onAppIconClick,
  onShowDesktop,
}: {
  palette: WinOsPalette;
  align: TaskbarAlign;
  isCompact: boolean;
  openWindows: OsWindowState[];
  activeWindowId: string | null;
  activePopup: ActivePopup;
  telemetry: SystemTelemetry;
  onToggleStartMenu: () => void;
  onToggleQuickSettings: () => void;
  onToggleCalendar: () => void;
  onAppIconClick: (appId: OsAppId) => void;
  onShowDesktop: () => void;
}) {
  const now = useClockNow();
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  const dateStr = now.toLocaleDateString([], { month: "numeric", day: "numeric", year: "numeric" });

  const visibleApps: OsAppId[] = isCompact
    ? ["FILE_EXPLORER", "BROWSER", "PLAY_STORE"]
    : PINNED_TASKBAR_APPS;

  const iconsRow = (
    <div className="flex items-center gap-1">
      {/* Start Button */}
      <TaskbarSlot
        palette={palette}
        isSelected={activePopup === "START_MENU"}
        hasOpenWindow={false}
        onClick={onToggleStartMenu}
        title="Start"
      >
        <WinLogoIcon size={22} />
      </TaskbarSlot>

      {/* Taskbar Search Pill */}
      {!isCompact && (
        <button
          type="button"
          onClick={onToggleStartMenu}
          className="flex h-[32px] items-center gap-1.5 rounded-full px-3 text-[12px] transition hover:opacity-90 cursor-pointer"
          style={{
            backgroundColor: palette.isDark ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.68)",
            border: `1px solid ${palette.windowStroke}`,
            color: palette.textSecondary,
          }}
        >
          <Search className="size-3.5" />
          <span>Search</span>
        </button>
      )}

      {visibleApps.map((appId) => {
        const matching = openWindows.filter((w) => w.appId === appId && !w.customAppId);
        const isOpen = matching.length > 0;
        const isActive = matching.some((w) => w.id === activeWindowId && !w.isMinimized);
        return (
          <TaskbarSlot
            key={appId}
            palette={palette}
            isSelected={isActive}
            hasOpenWindow={isOpen}
            onClick={() => onAppIconClick(appId)}
            title={OS_APPS.find((a) => a.id === appId)?.title || appId}
          >
            <OsAppBadgeIcon appId={appId} size={26} />
          </TaskbarSlot>
        );
      })}
    </div>
  );

  return (
    <div
      className="relative flex h-[50px] w-full shrink-0 items-center px-2 select-none"
      style={{
        backgroundColor: palette.taskbarBg,
        borderTop: `1px solid ${palette.windowStroke}`,
        backdropFilter: "blur(22px)",
      }}
    >
      <div
        className={
          align === "CENTER" && !isCompact
            ? "absolute left-1/2 -translate-x-1/2"
            : "flex items-center"
        }
      >
        {iconsRow}
      </div>

      {/* System Tray */}
      <div className="ml-auto flex items-center gap-0.5">
        <button
          type="button"
          onClick={onToggleQuickSettings}
          title="Quick Settings"
          className="flex h-[40px] items-center gap-1.5 rounded-[6px] px-2 transition cursor-pointer"
          style={{
            backgroundColor: activePopup === "QUICK_SETTINGS" ? palette.hoverBg : "transparent",
            color: palette.textPrimary,
          }}
        >
          {telemetry.isWifiConnected ? <Wifi className="size-3.5" /> : <WifiOff className="size-3.5" />}
          {!isCompact && <Volume2 className="size-3.5" />}
          {telemetry.isCharging ? (
            <BatteryCharging className="size-3.5" />
          ) : (
            <BatteryFull className="size-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleCalendar}
          title="Calendar"
          className="flex h-[40px] flex-col items-end justify-center rounded-[6px] px-2 leading-tight transition cursor-pointer"
          style={{
            backgroundColor: activePopup === "CALENDAR" ? palette.hoverBg : "transparent",
          }}
        >
          <span className="text-[11.5px] font-medium" style={{ color: palette.textPrimary }}>
            {timeStr}
          </span>
          {!isCompact && (
            <span className="text-[9.5px]" style={{ color: palette.textSecondary }}>
              {dateStr}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onShowDesktop}
          title="Show desktop"
          aria-label="Show desktop"
          className="ml-1 h-[28px] w-[6px] rounded-[2px] transition hover:opacity-80 cursor-pointer"
          style={{ backgroundColor: palette.windowStroke }}
        />
      </div>
    </div>
  );
}

function TaskbarSlot({
  palette,
  isSelected,
  hasOpenWindow,
  onClick,
  title,
  children,
}: {
  palette: WinOsPalette;
  isSelected: boolean;
  hasOpenWindow: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="relative flex h-[40px] w-[40px] items-center justify-center rounded-[7px] transition hover:bg-white/10 cursor-pointer"
      style={{
        backgroundColor: isSelected ? palette.hoverBg : "transparent",
      }}
    >
      {children}
      {(hasOpenWindow || isSelected) && (
        <span
          className="absolute bottom-[2px] h-[3px] rounded-full transition-all"
          style={{
            width: isSelected ? 15 : 6,
            backgroundColor: isSelected ? palette.accent : palette.textSecondary,
          }}
        />
      )}
    </button>
  );
}

export function Win11StartMenu({
  palette,
  userName,
  downloadedApps,
  recentDownloads,
  onOpenOsApp,
  onOpenCustomApp,
  onOpenDownloadNotice,
  onLock,
  onRestartDesktop,
  onResetWorkspace,
}: {
  palette: WinOsPalette;
  userName: string;
  downloadedApps: InstalledCustomApp[];
  recentDownloads: DownloadNotice[];
  onOpenOsApp: (appId: OsAppId) => void;
  onOpenCustomApp: (app: InstalledCustomApp) => void;
  onOpenDownloadNotice: (notice: DownloadNotice) => void;
  onLock: () => void;
  onRestartDesktop: () => void;
  onResetWorkspace: () => void;
}) {
  const [search, setSearch] = useState("");
  const [showAllApps, setShowAllApps] = useState(false);
  const [showPowerMenu, setShowPowerMenu] = useState(false);

  const q = search.trim().toLowerCase();
  const matchingOsApps = useMemo(
    () => (q ? OS_APPS.filter((a) => a.title.toLowerCase().includes(q)) : OS_APPS),
    [q],
  );
  const matchingCustom = useMemo(
    () => (q ? downloadedApps.filter((a) => a.label.toLowerCase().includes(q)) : downloadedApps),
    [q, downloadedApps],
  );

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="flex h-[460px] max-h-[82%] w-[460px] max-w-[94%] flex-col overflow-hidden rounded-[12px] shadow-2xl"
      style={{
        backgroundColor: palette.popupBg,
        border: `1px solid ${palette.windowStroke}`,
        backdropFilter: "blur(24px)",
      }}
    >
      <div className="flex flex-1 min-h-0 flex-col px-5 pt-4 pb-2.5">
        {/* Search */}
        <div
          className="flex items-center gap-2 rounded-full px-3.5 py-2"
          style={{
            backgroundColor: palette.isDark ? "rgba(39,43,52,0.75)" : "rgba(255,255,255,0.85)",
            border: `1px solid ${palette.windowStroke}`,
          }}
        >
          <Search className="size-4 shrink-0" style={{ color: palette.accent }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for apps, settings, and documents"
            className="w-full bg-transparent text-[12.5px] outline-none placeholder:opacity-65"
            style={{ color: palette.textPrimary }}
          />
        </div>

        <div className="mt-3.5 flex flex-1 min-h-0 flex-col overflow-y-auto pr-0.5">
          {showAllApps || q ? (
            <>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12.5px] font-semibold" style={{ color: palette.textPrimary }}>
                  {q ? "Search Results" : "All Apps"}
                </span>
                {!q && (
                  <button
                    type="button"
                    onClick={() => setShowAllApps(false)}
                    className="flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-[11.5px] cursor-pointer"
                    style={{ backgroundColor: palette.windowCard, color: palette.textPrimary }}
                  >
                    <ArrowLeft className="size-3" /> Back
                  </button>
                )}
              </div>
              <div className="space-y-1">
                {matchingOsApps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => onOpenOsApp(app.id)}
                    className="flex w-full items-center gap-3 rounded-[8px] px-2.5 py-2 transition hover:bg-white/10 cursor-pointer"
                  >
                    <OsAppBadgeIcon appId={app.id} size={28} />
                    <span className="text-[13px] font-medium" style={{ color: palette.textPrimary }}>
                      {app.title}
                    </span>
                    <span className="ml-auto text-[10.5px]" style={{ color: palette.textSecondary }}>
                      System
                    </span>
                  </button>
                ))}
                {matchingCustom.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => onOpenCustomApp(app)}
                    className="flex w-full items-center gap-3 rounded-[8px] px-2.5 py-2 transition hover:bg-white/10 cursor-pointer"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-white/10">
                      <Globe className="size-4 text-[#60CDFF]" />
                    </div>
                    <span className="text-[13px] font-medium" style={{ color: palette.textPrimary }}>
                      {app.label}
                    </span>
                    <span className="ml-auto text-[10.5px]" style={{ color: palette.textSecondary }}>
                      {app.category}
                    </span>
                  </button>
                ))}
                {matchingOsApps.length === 0 && matchingCustom.length === 0 && (
                  <p className="py-6 text-center text-[12px]" style={{ color: palette.textSecondary }}>
                    No apps matching &ldquo;{search}&rdquo;
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12.5px] font-semibold" style={{ color: palette.textPrimary }}>
                  Pinned
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllApps(true)}
                  className="flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-[11.5px] transition hover:opacity-90 cursor-pointer"
                  style={{
                    backgroundColor: palette.windowCard,
                    border: `1px solid ${palette.windowStroke}`,
                    color: palette.textPrimary,
                  }}
                >
                  All apps <ArrowRight className="size-3" />
                </button>
              </div>

              {/* Balanced 3x3 Pinned WinOS 11 Grid */}
              <div className="grid grid-cols-3 gap-1.5">
                {OS_APPS.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => onOpenOsApp(app.id)}
                    className="flex flex-col items-center gap-1.5 rounded-[8px] px-2 py-2.5 transition hover:bg-white/10 cursor-pointer"
                  >
                    <OsAppBadgeIcon appId={app.id} size={34} />
                    <span
                      className="truncate max-w-full text-[11px] font-medium"
                      style={{ color: palette.textPrimary }}
                    >
                      {app.title}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-3 mb-1.5 text-[12.5px] font-semibold" style={{ color: palette.textPrimary }}>
                Downloaded
              </div>
              {recentDownloads.length > 0 ? (
                <div className="space-y-1.5">
                  {recentDownloads.slice(0, 3).map((notice) => (
                    <button
                      key={notice.id}
                      type="button"
                      onClick={() => onOpenDownloadNotice(notice)}
                      className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left transition hover:bg-white/10 cursor-pointer"
                      style={{ backgroundColor: `${palette.windowCard}8C` }}
                    >
                      <CheckCircle2 className="size-4 text-[#6CCB5F] shrink-0" />
                      <div className="min-w-0">
                        <div className="truncate text-[12px] font-medium" style={{ color: palette.textPrimary }}>
                          {notice.title}
                        </div>
                        <div className="truncate text-[10.5px]" style={{ color: palette.textSecondary }}>
                          {notice.subtitle}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : downloadedApps.length > 0 ? (
                <div className="grid grid-cols-2 gap-1.5">
                  {downloadedApps.slice(0, 4).map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => onOpenCustomApp(app)}
                      className="flex items-center gap-2 rounded-[8px] px-2 py-1.5 transition hover:bg-white/10 cursor-pointer"
                    >
                      <Globe className="size-4 text-[#60CDFF] shrink-0" />
                      <span className="truncate text-[11.5px]" style={{ color: palette.textPrimary }}>
                        {app.label}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] leading-relaxed" style={{ color: palette.textSecondary }}>
                  Apps &amp; files you download from Chrome or Play Store appear here automatically.
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {/* Bottom User & Power Bar */}
      <div
        className="relative flex h-[48px] shrink-0 items-center justify-between px-5"
        style={{
          borderTop: `1px solid ${palette.windowStroke}`,
          backgroundColor: palette.isDark ? "rgba(0,0,0,0.22)" : "rgba(0,0,0,0.06)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-bold"
            style={{ backgroundColor: `${palette.accent}40`, color: palette.textPrimary }}
          >
            {(userName.trim()[0] || "U").toUpperCase()}
          </div>
          <span className="text-[12.5px] font-medium" style={{ color: palette.textPrimary }}>
            {userName}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowPowerMenu((v) => !v)}
          className="rounded-[6px] p-1.5 transition hover:bg-white/10 cursor-pointer"
          style={{ color: palette.textPrimary }}
          aria-label="Power options"
        >
          <Power className="size-4" />
        </button>

        {showPowerMenu && (
          <div
            className="absolute bottom-[50px] right-4 w-[184px] rounded-[8px] p-1 shadow-xl"
            style={{
              backgroundColor: palette.windowCard,
              border: `1px solid ${palette.windowStroke}`,
            }}
          >
            <PopupMenuItem
              palette={palette}
              icon={<Lock className="size-3.5" />}
              label="Lock"
              onClick={() => {
                setShowPowerMenu(false);
                onLock();
              }}
            />
            <PopupMenuItem
              palette={palette}
              icon={<RefreshCw className="size-3.5" />}
              label="Restart Desktop"
              onClick={() => {
                setShowPowerMenu(false);
                onRestartDesktop();
              }}
            />
            <PopupMenuItem
              palette={palette}
              icon={<LogOut className="size-3.5" />}
              label="Reset Files & Apps"
              onClick={() => {
                setShowPowerMenu(false);
                onResetWorkspace();
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function PopupMenuItem({
  palette,
  icon,
  label,
  onClick,
}: {
  palette: WinOsPalette;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-left text-[12px] transition hover:bg-white/10 cursor-pointer"
      style={{ color: palette.textPrimary }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export function Win11QuickSettings({
  palette,
  telemetry,
  nightLight,
  torchOn,
  wifiEnabled,
  bluetoothEnabled,
  onToggleWifi,
  onToggleBluetooth,
  onToggleNightLight,
  onToggleFlashlight,
  onToggleDarkMode,
  onOpenOsSettings,
}: {
  palette: WinOsPalette;
  telemetry: SystemTelemetry;
  nightLight: boolean;
  torchOn: boolean;
  wifiEnabled: boolean;
  bluetoothEnabled: boolean;
  onToggleWifi: () => void;
  onToggleBluetooth: () => void;
  onToggleNightLight: () => void;
  onToggleFlashlight: () => void;
  onToggleDarkMode: () => void;
  onOpenOsSettings: () => void;
}) {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-[310px] rounded-[12px] p-4 shadow-2xl"
      style={{
        backgroundColor: palette.popupBg,
        border: `1px solid ${palette.windowStroke}`,
        backdropFilter: "blur(24px)",
      }}
    >
      <div className="grid grid-cols-3 gap-2">
        <QuickTile
          palette={palette}
          label="Wi-Fi"
          active={wifiEnabled}
          icon={wifiEnabled ? <Wifi className="size-4" /> : <WifiOff className="size-4" />}
          onClick={onToggleWifi}
        />
        <QuickTile
          palette={palette}
          label="Bluetooth"
          active={bluetoothEnabled}
          icon={<Bluetooth className="size-4" />}
          onClick={onToggleBluetooth}
        />
        <QuickTile
          palette={palette}
          label="Night light"
          active={nightLight}
          icon={<Moon className="size-4" />}
          onClick={onToggleNightLight}
        />
        <QuickTile
          palette={palette}
          label="Flashlight"
          active={torchOn}
          icon={torchOn ? <Flashlight className="size-4" /> : <FlashlightOff className="size-4" />}
          onClick={onToggleFlashlight}
        />
        <QuickTile
          palette={palette}
          label={palette.isDark ? "Dark" : "Light"}
          active={!palette.isDark}
          icon={<Sun className="size-4" />}
          onClick={onToggleDarkMode}
        />
        <QuickTile
          palette={palette}
          label="Sound"
          active={false}
          icon={<Volume2 className="size-4" />}
          onClick={onOpenOsSettings}
        />
      </div>

      <div
        className="mt-3 flex items-center justify-between pt-3"
        style={{ borderTop: `1px solid ${palette.windowStroke}` }}
      >
        <div className="flex items-center gap-1.5 text-[11.5px]" style={{ color: palette.textPrimary }}>
          {telemetry.isCharging ? (
            <BatteryCharging className="size-4" />
          ) : (
            <BatteryFull className="size-4" />
          )}
          <span>
            {telemetry.batteryPercent >= 0
              ? `${telemetry.batteryPercent}%${telemetry.isCharging ? " · Charging" : ""}`
              : "Power Ready"}
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenOsSettings}
          className="rounded-[6px] p-1.5 transition hover:bg-white/10 cursor-pointer"
          style={{ color: palette.textPrimary }}
          aria-label="Open Settings"
        >
          <Settings className="size-4" />
        </button>
      </div>
    </div>
  );
}

function QuickTile({
  palette,
  label,
  active,
  icon,
  onClick,
}: {
  palette: WinOsPalette;
  label: string;
  active: boolean;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-1 cursor-pointer"
    >
      <div
        className="flex h-[42px] w-full items-center justify-center rounded-[8px] transition hover:opacity-90"
        style={{
          backgroundColor: active ? palette.accent : palette.windowCard,
          border: `1px solid ${active ? palette.accent : palette.windowStroke}`,
          color: active ? palette.onAccent : palette.textPrimary,
        }}
      >
        {icon}
      </div>
      <span className="truncate text-[10.5px]" style={{ color: palette.textPrimary }}>
        {label}
      </span>
    </button>
  );
}

export function Win11CalendarPopup({ palette }: { palette: WinOsPalette }) {
  const [monthOffset, setMonthOffset] = useState(0);
  const today = new Date();
  const displayDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const monthTitle = displayDate.toLocaleDateString([], { month: "long", year: "numeric" });
  const daysInMonth = new Date(displayDate.getFullYear(), displayDate.getMonth() + 1, 0).getDate();
  const startDay = displayDate.getDay();
  const isCurrentMonth =
    displayDate.getFullYear() === today.getFullYear() &&
    displayDate.getMonth() === today.getMonth();

  const cells: number[] = [
    ...Array.from({ length: startDay }, () => 0),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-[292px] rounded-[12px] p-4 shadow-2xl"
      style={{
        backgroundColor: palette.popupBg,
        border: `1px solid ${palette.windowStroke}`,
        backdropFilter: "blur(24px)",
      }}
    >
      <div
        className="pb-2.5 text-[13.5px] font-semibold"
        style={{ color: palette.textPrimary, borderBottom: `1px solid ${palette.windowStroke}` }}
      >
        {today.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <span className="text-[12.5px] font-semibold" style={{ color: palette.textPrimary }}>
          {monthTitle}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setMonthOffset((m) => m - 1)}
            className="rounded p-1 hover:bg-white/10 cursor-pointer"
            style={{ color: palette.textPrimary }}
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setMonthOffset((m) => m + 1)}
            className="rounded p-1 hover:bg-white/10 cursor-pointer"
            style={{ color: palette.textPrimary }}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-7 text-center text-[10.5px]" style={{ color: palette.textSecondary }}>
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5 text-center">
        {cells.map((day, idx) => {
          const isToday = isCurrentMonth && day === today.getDate();
          return (
            <div key={idx} className="flex items-center justify-center py-0.5">
              {day > 0 ? (
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[11.5px]"
                  style={{
                    backgroundColor: isToday ? palette.accent : "transparent",
                    color: isToday ? palette.onAccent : palette.textPrimary,
                    fontWeight: isToday ? 700 : 400,
                  }}
                >
                  {day}
                </span>
              ) : (
                <span className="h-7 w-7" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DesktopContextMenu({
  palette,
  x,
  y,
  onRefresh,
  onOpenExplorer,
  onOpenTerminal,
  onOpenSettings,
  onToggleWallpaper,
}: {
  palette: WinOsPalette;
  x: number;
  y: number;
  onRefresh: () => void;
  onOpenExplorer: () => void;
  onOpenTerminal: () => void;
  onOpenSettings: () => void;
  onToggleWallpaper: () => void;
}) {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="absolute w-[206px] rounded-[10px] p-1.5 shadow-2xl z-[1000]"
      style={{
        left: x,
        top: y,
        backgroundColor: palette.popupBg,
        border: `1px solid ${palette.windowStroke}`,
        backdropFilter: "blur(22px)",
      }}
    >
      <PopupMenuItem palette={palette} icon={<RefreshCw className="size-3.5" />} label="Refresh" onClick={onRefresh} />
      <PopupMenuItem palette={palette} icon={<Folder className="size-3.5" />} label="Open File Explorer" onClick={onOpenExplorer} />
      <PopupMenuItem palette={palette} icon={<Wallpaper className="size-3.5" />} label="Next Wallpaper" onClick={onToggleWallpaper} />
      <div className="my-1 h-px" style={{ backgroundColor: palette.windowStroke }} />
      <PopupMenuItem palette={palette} icon={<Terminal className="size-3.5" />} label="Open in Terminal" onClick={onOpenTerminal} />
      <PopupMenuItem palette={palette} icon={<Grid2x2 className="size-3.5" />} label="Personalize" onClick={onOpenSettings} />
    </div>
  );
}
