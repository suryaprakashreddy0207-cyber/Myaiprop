// Ported directly from https://github.com/suryaprakashreddy0207-cyber/Os.git
// Sources: ui/theme/Color.kt, ui/theme/Theme.kt, os/OsModels.kt

export type OsAppId =
  | "FILE_EXPLORER"
  | "BROWSER"
  | "PLAY_STORE"
  | "NOTEPAD"
  | "CALCULATOR"
  | "TERMINAL"
  | "SETTINGS"
  | "TASK_MANAGER"
  | "RECYCLE_BIN";

export interface OsAppMeta {
  id: OsAppId;
  title: string;
}

export const OS_APPS: OsAppMeta[] = [
  { id: "FILE_EXPLORER", title: "File Explorer" },
  { id: "BROWSER", title: "Chrome" },
  { id: "PLAY_STORE", title: "Play Store" },
  { id: "NOTEPAD", title: "Notepad" },
  { id: "CALCULATOR", title: "Calculator" },
  { id: "TERMINAL", title: "Terminal" },
  { id: "SETTINGS", title: "Settings" },
  { id: "TASK_MANAGER", title: "Task Manager" },
  { id: "RECYCLE_BIN", title: "Recycle Bin" },
];

export const OS_APP_TITLES: Record<OsAppId, string> = {
  FILE_EXPLORER: "File Explorer",
  BROWSER: "Chrome",
  PLAY_STORE: "Play Store",
  NOTEPAD: "Notepad",
  CALCULATOR: "Calculator",
  TERMINAL: "Terminal",
  SETTINGS: "Settings",
  TASK_MANAGER: "Task Manager",
  RECYCLE_BIN: "Recycle Bin",
};

export const PINNED_TASKBAR_APPS: OsAppId[] = [
  "FILE_EXPLORER",
  "BROWSER",
  "PLAY_STORE",
  "TERMINAL",
  "NOTEPAD",
  "CALCULATOR",
  "TASK_MANAGER",
  "SETTINGS",
];

export type WallpaperStyle = "BLOOM_DARK" | "BLOOM_LIGHT" | "MIDNIGHT_BLUE";
export const WALLPAPER_OPTIONS: Array<{ id: WallpaperStyle; label: string; src: string }> = [
  { id: "BLOOM_DARK", label: "Bloom Dark", src: "/assets/os-win11/img_wallpaper_bloom_dark.jpg" },
  { id: "BLOOM_LIGHT", label: "Bloom Light", src: "/assets/os-win11/img_wallpaper_bloom_light.jpg" },
  { id: "MIDNIGHT_BLUE", label: "Midnight Flow", src: "/assets/os-win11/img_wallpaper_bloom_dark.jpg" },
];

export type TaskbarAlign = "CENTER" | "LEFT";

export type AccentOption = "SKY" | "COBALT" | "TEAL" | "VIOLET" | "EMERALD";

export const ACCENT_OPTIONS: Array<{ id: AccentOption; label: string; color: string }> = [
  { id: "SKY", label: "Windows Blue", color: "#60CDFF" },
  { id: "COBALT", label: "Classic Blue", color: "#0078D4" },
  { id: "TEAL", label: "Fluent Teal", color: "#00B7C3" },
  { id: "VIOLET", label: "Royal Violet", color: "#8764B8" },
  { id: "EMERALD", label: "Forest Green", color: "#107C10" },
];

export interface OsSettings {
  darkTheme: boolean;
  wallpaper: WallpaperStyle;
  taskbarAlign: TaskbarAlign;
  accent: AccentOption;
  showDesktopIcons: boolean;
  userName: string;
}

export const DEFAULT_OS_SETTINGS: OsSettings = {
  darkTheme: true,
  wallpaper: "BLOOM_DARK",
  taskbarAlign: "CENTER",
  accent: "SKY",
  showDesktopIcons: true,
  userName: "User",
};

export interface WinOsPalette {
  isDark: boolean;
  accent: string;
  windowBg: string;
  windowTitleBar: string;
  windowSidebar: string;
  windowCard: string;
  windowStroke: string;
  taskbarBg: string;
  popupBg: string;
  hoverBg: string;
  textPrimary: string;
  textSecondary: string;
  onAccent: string;
}

export function getWinOsPalette(darkTheme: boolean, accentOpt: AccentOption): WinOsPalette {
  const accentHex = ACCENT_OPTIONS.find((a) => a.id === accentOpt)?.color || "#60CDFF";
  if (darkTheme) {
    return {
      isDark: true,
      accent: accentHex,
      windowBg: "rgba(28, 31, 38, 0.96)",
      windowTitleBar: "rgba(23, 26, 33, 0.98)",
      windowSidebar: "rgba(20, 23, 29, 0.93)",
      windowCard: "#272B34",
      windowStroke: "rgba(255, 255, 255, 0.18)",
      taskbarBg: "rgba(20, 25, 35, 0.85)",
      popupBg: "rgba(28, 33, 43, 0.91)",
      hoverBg: "rgba(255, 255, 255, 0.13)",
      textPrimary: "#F3F6FA",
      textSecondary: "#B4BCCB",
      onAccent: "#051322",
    };
  }
  return {
    isDark: false,
    accent: accentOpt === "SKY" ? "#0078D4" : accentHex,
    windowBg: "rgba(244, 246, 250, 0.97)",
    windowTitleBar: "rgba(234, 238, 245, 0.98)",
    windowSidebar: "rgba(230, 235, 243, 0.95)",
    windowCard: "#FFFFFF",
    windowStroke: "rgba(0, 0, 0, 0.12)",
    taskbarBg: "rgba(234, 240, 248, 0.86)",
    popupBg: "rgba(241, 245, 252, 0.93)",
    hoverBg: "rgba(0, 0, 0, 0.08)",
    textPrimary: "#1A1D24",
    textSecondary: "#5A6373",
    onAccent: "#FFFFFF",
  };
}

export const WIN_COLORS = {
  blue: "#0078D4",
  sky: "#60CDFF",
  statusGreen: "#6CCB5F",
  statusAmber: "#FCE100",
  statusRed: "#FF6B6B",
  folderGold: "#F4C542",
  fileBlue: "#4CC2FF",
  closeHover: "#C42B1C",
} as const;

export type SnapZone =
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "left-23"
  | "right-13";

export interface OsWindowRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function computeSnapBounds(
  zone: SnapZone,
  desktopWidth: number,
  desktopHeight: number,
): OsWindowRect {
  const pad = 6;
  const gap = 6;
  const usableW = Math.max(320, desktopWidth - pad * 2);
  const usableH = Math.max(240, desktopHeight - pad * 2);
  const halfW = Math.floor((usableW - gap) / 2);
  const halfH = Math.floor((usableH - gap) / 2);
  const twoThirdW = Math.floor((usableW - gap) * 0.66);
  const oneThirdW = usableW - gap - twoThirdW;

  switch (zone) {
    case "left":
      return { x: pad, y: pad, width: halfW, height: usableH };
    case "right":
      return { x: pad + halfW + gap, y: pad, width: usableW - halfW - gap, height: usableH };
    case "left-23":
      return { x: pad, y: pad, width: twoThirdW, height: usableH };
    case "right-13":
      return { x: pad + twoThirdW + gap, y: pad, width: oneThirdW, height: usableH };
    case "top-left":
      return { x: pad, y: pad, width: halfW, height: halfH };
    case "top-right":
      return { x: pad + halfW + gap, y: pad, width: usableW - halfW - gap, height: halfH };
    case "bottom-left":
      return { x: pad, y: pad + halfH + gap, width: halfW, height: usableH - halfH - gap };
    case "bottom-right":
      return {
        x: pad + halfW + gap,
        y: pad + halfH + gap,
        width: usableW - halfW - gap,
        height: usableH - halfH - gap,
      };
  }
}

export interface OsWindowState {
  id: string;
  appId: OsAppId;
  customAppId?: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isMinimized: boolean;
  isMaximized: boolean;
  snapZone?: SnapZone | null;
  restoreBounds?: OsWindowRect | null;
  zIndex: number;
  filePathArg?: string;
  urlArg?: string;
  urlNonce?: number;
}

export interface InstalledCustomApp {
  id: string;
  label: string;
  packageName: string;
  category: string;
  kind: "builtin" | "browser" | "webapp";
  url?: string;
  html?: string;
  description: string;
  isNew?: boolean;
}

export interface DownloadNotice {
  id: string;
  title: string;
  subtitle: string;
  customAppId?: string;
  filePath?: string;
  timestampMs: number;
}

export interface OsFileEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  sizeBytes: number;
  lastModifiedMs: number;
  extension: string;
}

export interface SystemTelemetry {
  osVersion: string;
  deviceModel: string;
  batteryPercent: number;
  isCharging: boolean;
  ramUsedMb: number;
  ramTotalMb: number;
  storageUsedGb: number;
  storageTotalGb: number;
  isWifiConnected: boolean;
  isDesktopFormFactor: boolean;
}

export type ActivePopup = "NONE" | "START_MENU" | "QUICK_SETTINGS" | "CALENDAR";
