// MyZen OS (WinOS 11) Desktop Operating System Shell
// Fully ported from https://github.com/suryaprakashreddy0207-cyber/Os.git
// Sources: MainActivity.kt, os/OsViewModel.kt, os/OsSystemHelper.kt
// Exact unmodified repository source is stored in /MyZen OS/

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  Hand,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Minus,
  MousePointer2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { withBasePath } from "@/lib/base-path";
import {
  WinBrowserApp,
  WinInstalledWebApp,
  WinPlayStoreApp,
} from "@/components/winos/winos-browser-store";
import {
  DEFAULT_OS_SETTINGS,
  OS_APP_TITLES,
  WALLPAPER_OPTIONS,
  computeSnapBounds,
  getWinOsPalette,
  type ActivePopup,
  type DownloadNotice,
  type InstalledCustomApp,
  type OsAppId,
  type OsSettings,
  type OsWindowState,
  type SnapZone,
  type SystemTelemetry,
} from "@/components/winos/winos-theme";
import { WINOS_PATHS, WinOsFileSystem, baseName } from "@/components/winos/winos-fs";
import {
  DesktopIconTile,
  DownloadedAppDesktopTile,
  FloatingOsWindow,
  Win11DownloadNotificationBanner,
  WinLogoIcon,
} from "@/components/winos/winos-chrome";
import {
  DesktopContextMenu,
  Win11CalendarPopup,
  Win11QuickSettings,
  Win11StartMenu,
  Win11Taskbar,
  WinLockScreen,
} from "@/components/winos/winos-popups";
import {
  WinCalculatorApp,
  WinFileExplorerApp,
  WinNotepadApp,
  WinSettingsApp,
  WinTaskManagerApp,
  WinTerminalApp,
} from "@/components/winos/winos-apps";

export type LinuxAppId =
  | "chrome"
  | "store"
  | "mygen"
  | "terminal"
  | "blender"
  | "video"
  | "files"
  | "camera"
  | "phone"
  | "messages"
  | "gmail"
  | "photos"
  | "youtube"
  | "calculator"
  | "alarms"
  | "maps"
  | "settings"
  | string;

export interface LinuxDesktopCommand {
  id: string;
  prompt: string;
  autoMinimize?: boolean;
}

const SETTINGS_KEY = "winos11_settings_v1";
const DOWNLOADED_APPS_KEY = "winos11_downloaded_apps_v1";
const PINNED_APPS_KEY = "winos11_pinned_custom_v1";

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown) {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    /* ignore quota errors */
  }
}

const ALL_DESKTOP_APPS: OsAppId[] = [
  "FILE_EXPLORER",
  "BROWSER",
  "PLAY_STORE",
  "NOTEPAD",
  "CALCULATOR",
  "TERMINAL",
  "SETTINGS",
  "TASK_MANAGER",
  "RECYCLE_BIN",
];

function getDefaultWindowSize(appId: OsAppId): [number, number] {
  switch (appId) {
    case "CALCULATOR":
      return [310, 440];
    case "NOTEPAD":
      return [560, 410];
    case "TERMINAL":
      return [580, 390];
    case "SETTINGS":
      return [650, 440];
    case "TASK_MANAGER":
      return [580, 410];
    case "BROWSER":
    case "PLAY_STORE":
      return [700, 450];
    case "FILE_EXPLORER":
    case "RECYCLE_BIN":
    default:
      return [650, 430];
  }
}

export function MyGenLinuxDesktop({
  open,
  onClose,
  incomingCommand,
  onCommandConsumed,
  defaultFullscreen = false,
}: {
  open: boolean;
  onClose: () => void;
  incomingCommand?: LinuxDesktopCommand | null;
  onCommandConsumed?: () => void;
  defaultFullscreen?: boolean;
}) {
  const fsRef = useRef<WinOsFileSystem | null>(null);
  if (!fsRef.current) {
    fsRef.current = new WinOsFileSystem();
  }
  const fs = fsRef.current;

  const [settings, setSettings] = useState<OsSettings>(() => ({
    ...DEFAULT_OS_SETTINGS,
    ...loadJson<Partial<OsSettings>>(SETTINGS_KEY, {}),
  }));
  const [windows, setWindows] = useState<OsWindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [activePopup, setActivePopup] = useState<ActivePopup>("NONE");
  const [contextMenu, setContextMenu] = useState<{ visible: boolean; x: number; y: number }>({
    visible: false,
    x: 0,
    y: 0,
  });
  const [isLocked, setIsLocked] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [nightLight, setNightLight] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [wifiEnabled, setWifiEnabled] = useState(true);
  const [bluetoothEnabled, setBluetoothEnabled] = useState(false);
  const [fsRevision, setFsRevision] = useState(0);

  const [downloadedApps, setDownloadedApps] = useState<InstalledCustomApp[]>(() =>
    loadJson<InstalledCustomApp[]>(DOWNLOADED_APPS_KEY, []),
  );
  const [pinnedAppIds, setPinnedAppIds] = useState<string[]>(() =>
    loadJson<string[]>(PINNED_APPS_KEY, []),
  );
  const [recentDownloads, setRecentDownloads] = useState<DownloadNotice[]>([]);
  const [activeDownloadBanner, setActiveDownloadBanner] = useState<DownloadNotice | null>(null);
  const [installing, setInstalling] = useState(false);

  // Outer chat box shell state
  const [fullscreen, setFullscreen] = useState(Boolean(defaultFullscreen));
  const [minimizedBox, setMinimizedBox] = useState(false);
  const [snapPreviewZone, setSnapPreviewZone] = useState<SnapZone | null>(null);
  const [snapBarOpen, setSnapBarOpen] = useState(false);

  // Agent cursor & takeover state
  const [userTookOver, setUserTookOver] = useState(false);
  const [agentStatus, setAgentStatus] = useState<string | null>(null);
  const [agentCursor, setAgentCursor] = useState<{ x: number; y: number; visible: boolean }>({
    x: 50,
    y: 50,
    visible: false,
  });

  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 760, height: 480 });
  const nextZRef = useRef(1);
  const cascadeRef = useRef(0);
  const urlNonceRef = useRef(1);
  const lastCmdIdRef = useRef<string | null>(null);
  const windowsRef = useRef<OsWindowState[]>(windows);
  windowsRef.current = windows;

  useEffect(() => {
    if (open && defaultFullscreen) {
      setFullscreen(true);
      setMinimizedBox(false);
    }
  }, [open, defaultFullscreen]);

  const [telemetry, setTelemetry] = useState<SystemTelemetry>({
    osVersion: "WinOS 11 Web Runtime",
    deviceModel: "WinOS 11 PC",
    batteryPercent: -1,
    isCharging: false,
    ramUsedMb: 2048,
    ramTotalMb: 8192,
    storageUsedGb: 18.4,
    storageTotalGb: 128,
    isWifiConnected: true,
    isDesktopFormFactor: true,
  });

  const palette = useMemo(
    () => getWinOsPalette(settings.darkTheme, settings.accent),
    [settings.darkTheme, settings.accent],
  );

  const wallpaperSrc = useMemo(() => {
    const found = WALLPAPER_OPTIONS.find((w) => w.id === settings.wallpaper);
    return found?.src || "/assets/os-win11/img_wallpaper_bloom_dark.jpg";
  }, [settings.wallpaper]);

  const isCompact = canvasSize.width < 540;

  // Measure desktop canvas cleanly
  useEffect(() => {
    if (!open || minimizedBox) return;
    const el = canvasRef.current;
    if (!el) return;
    const update = () => {
      setCanvasSize({ width: el.clientWidth || 760, height: el.clientHeight || 480 });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, minimizedBox, fullscreen]);

  // Real browser telemetry polling
  useEffect(() => {
    if (!open) return;
    const sample = async () => {
      const nav = navigator as Navigator & {
        deviceMemory?: number;
        getBattery?: () => Promise<{ level: number; charging: boolean }>;
      };
      const totalRamMb = Math.round((nav.deviceMemory || 8) * 1024);
      const perfMem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
      const usedRamMb = perfMem
        ? Math.min(totalRamMb, Math.max(512, Math.round(perfMem.usedJSHeapSize / (1024 * 1024)) + 1150))
        : Math.round(totalRamMb * 0.28);

      let storageTotalGb = 128;
      let storageUsedGb = 18.4;
      try {
        if (navigator.storage?.estimate) {
          const est = await navigator.storage.estimate();
          if (est.quota && est.quota > 0) {
            storageTotalGb = est.quota / (1024 * 1024 * 1024);
            storageUsedGb = (est.usage || 0) / (1024 * 1024 * 1024);
          }
        }
      } catch {
        /* ignore */
      }

      let batteryPercent = -1;
      let isCharging = false;
      try {
        if (nav.getBattery) {
          const bat = await nav.getBattery();
          batteryPercent = Math.round(bat.level * 100);
          isCharging = Boolean(bat.charging);
        }
      } catch {
        /* ignore */
      }

      const ua = navigator.userAgent || "";
      const deviceModel = /Android/i.test(ua)
        ? "WinOS 11 · Android"
        : /Mac/i.test(ua)
          ? "WinOS 11 · macOS"
          : /Windows/i.test(ua)
            ? "WinOS 11 · Windows PC"
            : "WinOS 11 PC";

      setTelemetry({
        osVersion: "WinOS 11 · Build 26100",
        deviceModel,
        batteryPercent,
        isCharging,
        ramUsedMb: usedRamMb,
        ramTotalMb: totalRamMb,
        storageUsedGb,
        storageTotalGb,
        isWifiConnected: navigator.onLine,
        isDesktopFormFactor: window.innerWidth >= 640,
      });
    };
    void sample();
    const timer = window.setInterval(() => void sample(), 8000);
    return () => window.clearInterval(timer);
  }, [open]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  const updateSettings = useCallback((fn: (prev: OsSettings) => OsSettings) => {
    setSettings((prev) => {
      const next = fn(prev);
      saveJson(SETTINGS_KEY, next);
      return next;
    });
  }, []);

  const dismissPopups = useCallback(() => {
    setActivePopup("NONE");
    setContextMenu((c) => (c.visible ? { ...c, visible: false } : c));
  }, []);

  const togglePopup = useCallback((popup: ActivePopup) => {
    setContextMenu((c) => ({ ...c, visible: false }));
    setActivePopup((prev) => (prev === popup ? "NONE" : popup));
  }, []);

  const focusWindow = useCallback((id: string) => {
    const z = ++nextZRef.current;
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMinimized: false, zIndex: z } : w)),
    );
    setActiveWindowId(id);
  }, []);

  const minimizeWindow = useCallback(
    (id: string) => {
      const next = windowsRef.current.map((w) => (w.id === id ? { ...w, isMinimized: true } : w));
      windowsRef.current = next;
      setWindows(next);
      if (activeWindowId === id) {
        const top = next.filter((w) => !w.isMinimized).sort((a, b) => b.zIndex - a.zIndex)[0];
        setActiveWindowId(top?.id ?? null);
      }
    },
    [activeWindowId],
  );

  const snapWindow = useCallback(
    (id: string, zone: SnapZone) => {
      const z = ++nextZRef.current;
      const bounds = computeSnapBounds(zone, canvasSize.width, canvasSize.height);
      const next = windowsRef.current.map((w) => {
        if (w.id !== id) return w;
        const restore =
          w.restoreBounds ??
          (!w.snapZone && !w.isMaximized
            ? { x: w.x, y: w.y, width: w.width, height: w.height }
            : null);
        return {
          ...w,
          x: bounds.x,
          y: bounds.y,
          width: bounds.width,
          height: bounds.height,
          isMaximized: false,
          isMinimized: false,
          snapZone: zone,
          restoreBounds: restore,
          zIndex: z,
        };
      });
      windowsRef.current = next;
      setWindows(next);
      setActiveWindowId(id);
      setSnapPreviewZone(null);
    },
    [canvasSize.height, canvasSize.width],
  );

  // Re-fit snapped windows automatically when desktop canvas resizes
  useEffect(() => {
    setWindows((prev) => {
      let changed = false;
      const next = prev.map((w) => {
        if (!w.snapZone || w.isMaximized) return w;
        const b = computeSnapBounds(w.snapZone, canvasSize.width, canvasSize.height);
        if (b.x === w.x && b.y === w.y && b.width === w.width && b.height === w.height) return w;
        changed = true;
        return { ...w, ...b };
      });
      if (changed) windowsRef.current = next;
      return changed ? next : prev;
    });
  }, [canvasSize.width, canvasSize.height]);

  const toggleMaximizeWindow = useCallback((id: string) => {
    const z = ++nextZRef.current;
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        if (w.isMaximized || w.snapZone) {
          const r = w.restoreBounds;
          return {
            ...w,
            isMaximized: false,
            snapZone: null,
            restoreBounds: null,
            ...(r ? { x: r.x, y: r.y, width: r.width, height: r.height } : {}),
            isMinimized: false,
            zIndex: z,
          };
        }
        return {
          ...w,
          isMaximized: true,
          snapZone: null,
          restoreBounds: { x: w.x, y: w.y, width: w.width, height: w.height },
          isMinimized: false,
          zIndex: z,
        };
      }),
    );
    setActiveWindowId(id);
  }, []);

  const closeWindow = useCallback(
    (id: string) => {
      const next = windowsRef.current.filter((w) => w.id !== id);
      windowsRef.current = next;
      setWindows(next);
      if (activeWindowId === id) {
        const top = next.filter((w) => !w.isMinimized).sort((a, b) => b.zIndex - a.zIndex)[0];
        setActiveWindowId(top?.id ?? null);
      }
    },
    [activeWindowId],
  );

  const moveWindow = useCallback((id: string, dx: number, dy: number) => {
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== id || w.isMaximized) return w;
        if (w.snapZone) {
          const r = w.restoreBounds;
          return {
            ...w,
            snapZone: null,
            restoreBounds: null,
            width: r ? r.width : w.width,
            height: r ? r.height : w.height,
            x: w.x + dx,
            y: w.y + dy,
          };
        }
        return { ...w, x: w.x + dx, y: w.y + dy };
      }),
    );
  }, []);

  const openApp = useCallback(
    (appId: OsAppId, opts?: { filePathArg?: string; urlArg?: string }) => {
      dismissPopups();
      setIsLocked(false);

      const prev = windowsRef.current;
      const existing = prev.find(
        (w) =>
          w.appId === appId &&
          !w.customAppId &&
          (!opts?.filePathArg || w.filePathArg === opts.filePathArg),
      );
      if (existing) {
        const z = ++nextZRef.current;
        const nextUrlNonce = opts?.urlArg ? ++urlNonceRef.current : existing.urlNonce;
        const next = prev.map((w) =>
          w.id === existing.id
            ? {
                ...w,
                isMinimized: false,
                zIndex: z,
                urlArg: opts?.urlArg ?? w.urlArg,
                urlNonce: nextUrlNonce,
              }
            : w,
        );
        windowsRef.current = next;
        setWindows(next);
        setActiveWindowId(existing.id);
        return;
      }

      const [width, height] = getDefaultWindowSize(appId);
      const cascade = (cascadeRef.current % 6) * 24;
      cascadeRef.current += 1;
      const id = `win-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const title =
        appId === "NOTEPAD" && opts?.filePathArg
          ? `${baseName(opts.filePathArg)} - Notepad`
          : OS_APP_TITLES[appId];
      const nextWin: OsWindowState = {
        id,
        appId,
        title,
        x: Math.min(88 + cascade, Math.max(12, canvasSize.width - width - 20)),
        y: Math.min(24 + cascade, Math.max(8, canvasSize.height - height - 20)),
        width,
        height,
        isMinimized: false,
        isMaximized: isCompact,
        zIndex: ++nextZRef.current,
        filePathArg: opts?.filePathArg,
        urlArg: opts?.urlArg,
        urlNonce: opts?.urlArg ? ++urlNonceRef.current : undefined,
      };
      const next = [...prev, nextWin];
      windowsRef.current = next;
      setWindows(next);
      setActiveWindowId(id);
    },
    [canvasSize.height, canvasSize.width, dismissPopups, isCompact],
  );

  const tileWorkspaceLayout = useCallback(
    (layout: "split" | "split-67" | "quad") => {
      const visible = windowsRef.current.filter((w) => !w.isMinimized);
      const needed = layout === "quad" ? 4 : 2;
      const defaultFillApps: OsAppId[] = ["BROWSER", "FILE_EXPLORER", "TERMINAL", "NOTEPAD"];
      let pool = [...visible];

      if (pool.length < needed) {
        for (const appId of defaultFillApps) {
          if (pool.length >= needed) break;
          if (!pool.some((w) => w.appId === appId)) {
            openApp(appId);
            pool = windowsRef.current.filter((w) => !w.isMinimized);
          }
        }
      }

      const zones: SnapZone[] =
        layout === "quad"
          ? ["top-left", "top-right", "bottom-left", "bottom-right"]
          : layout === "split-67"
            ? ["left-23", "right-13"]
            : ["left", "right"];

      const ordered = [...windowsRef.current.filter((w) => !w.isMinimized)].sort(
        (a, b) => b.zIndex - a.zIndex,
      );
      ordered.slice(0, zones.length).forEach((win, idx) => {
        snapWindow(win.id, zones[idx]);
      });
      setSnapBarOpen(false);
      showToast(
        layout === "quad"
          ? "Tiled windows into 4-Quadrant Snap Layout"
          : layout === "split-67"
            ? "Tiled windows into 2/3 + 1/3 Snap Layout"
            : "Tiled windows into Left / Right Split View",
      );
    },
    [openApp, showToast, snapWindow],
  );

  const openCustomApp = useCallback(
    (app: InstalledCustomApp) => {
      dismissPopups();
      setIsLocked(false);
      const prev = windowsRef.current;
      const existing = prev.find((w) => w.customAppId === app.id);
      if (existing) {
        const z = ++nextZRef.current;
        const next = prev.map((w) =>
          w.id === existing.id ? { ...w, isMinimized: false, zIndex: z } : w,
        );
        windowsRef.current = next;
        setWindows(next);
        setActiveWindowId(existing.id);
        return;
      }
      const cascade = (cascadeRef.current % 6) * 24;
      cascadeRef.current += 1;
      const id = `win-c-${Date.now()}`;
      const win: OsWindowState = {
        id,
        appId: "BROWSER",
        customAppId: app.id,
        title: app.label,
        x: 64 + cascade,
        y: 22 + cascade,
        width: 680,
        height: 440,
        isMinimized: false,
        isMaximized: isCompact,
        zIndex: ++nextZRef.current,
        urlArg: app.url,
      };
      const next = [...prev, win];
      windowsRef.current = next;
      setWindows(next);
      setActiveWindowId(id);
    },
    [dismissPopups, isCompact],
  );

  const pushDownloadNotice = useCallback((notice: DownloadNotice) => {
    setRecentDownloads((prev) => [notice, ...prev.filter((n) => n.id !== notice.id)].slice(0, 12));
    setActiveDownloadBanner(notice);
    window.setTimeout(() => {
      setActiveDownloadBanner((cur) => (cur?.id === notice.id ? null : cur));
    }, 7500);
  }, []);

  const installAppByNameOrUrl = useCallback(
    async (rawTarget: string) => {
      const target = rawTarget.trim();
      if (!target) return;
      setInstalling(true);
      showToast(`Installing ${target}...`);
      try {
        const res = await fetch(withBasePath("/api/linux-install-app"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ appName: target, name: target }),
        });
        type InstallPayload = Partial<InstalledCustomApp> & { name?: string };
        const data = (await res.json().catch(() => ({}))) as InstallPayload & {
          app?: InstallPayload;
          error?: string;
        };
        const appPayload: InstallPayload = data?.app || data;
        const label = appPayload?.label || appPayload?.name || target;
        const url =
          appPayload?.url ||
          (/^https?:\/\//i.test(target)
            ? target
            : target.includes(".") && !target.includes(" ")
              ? `https://${target}`
              : undefined);
        const newApp: InstalledCustomApp = {
          id: appPayload?.id || `app-${Date.now()}`,
          label,
          packageName:
            appPayload?.packageName ||
            `winos.app.${label.toLowerCase().replace(/[^a-z0-9]+/g, "") || "custom"}`,
          category: appPayload?.category || "Web App",
          kind: appPayload?.html ? "webapp" : "browser",
          url,
          html: appPayload?.html,
          description: appPayload?.description || `Installed ${label}`,
          isNew: true,
        };
        setDownloadedApps((prev) => {
          const next = [newApp, ...prev.filter((a) => a.label.toLowerCase() !== label.toLowerCase())];
          saveJson(DOWNLOADED_APPS_KEY, next);
          return next;
        });
        setPinnedAppIds((prev) => {
          const next = Array.from(new Set([...prev, newApp.id]));
          saveJson(PINNED_APPS_KEY, next);
          return next;
        });
        pushDownloadNotice({
          id: `dl-${Date.now()}`,
          title: newApp.label,
          subtitle: "App downloaded & ready to open",
          customAppId: newApp.id,
          timestampMs: Date.now(),
        });
      } catch {
        showToast(`Could not install ${target}`);
      } finally {
        setInstalling(false);
      }
    },
    [pushDownloadNotice, showToast],
  );

  const togglePinCustomApp = useCallback(
    (app: InstalledCustomApp) => {
      setPinnedAppIds((prev) => {
        const exists = prev.includes(app.id);
        const next = exists ? prev.filter((id) => id !== app.id) : [...prev, app.id];
        saveJson(PINNED_APPS_KEY, next);
        showToast(exists ? `Removed ${app.label} from desktop` : `Added ${app.label} to WinOS 11`);
        return next;
      });
    },
    [showToast],
  );

  const onTaskbarAppClicked = useCallback(
    (appId: OsAppId) => {
      dismissPopups();
      const matching = windows.filter((w) => w.appId === appId && !w.customAppId);
      if (matching.length === 0) {
        openApp(appId);
        return;
      }
      const top = matching.sort((a, b) => b.zIndex - a.zIndex)[0];
      if (!top.isMinimized && activeWindowId === top.id) {
        minimizeWindow(top.id);
      } else {
        focusWindow(top.id);
      }
    },
    [activeWindowId, dismissPopups, focusWindow, minimizeWindow, openApp, windows],
  );

  const showDesktop = useCallback(() => {
    dismissPopups();
    const prev = windowsRef.current;
    const anyVisible = prev.some((w) => !w.isMinimized);
    if (anyVisible) {
      const next = prev.map((w) => ({ ...w, isMinimized: true }));
      windowsRef.current = next;
      setWindows(next);
      setActiveWindowId(null);
    } else {
      const next = prev.map((w) => ({ ...w, isMinimized: false }));
      const top = [...next].sort((a, b) => b.zIndex - a.zIndex)[0];
      windowsRef.current = next;
      setWindows(next);
      setActiveWindowId(top?.id ?? null);
    }
  }, [dismissPopups]);

  const cycleWindowFocus = useCallback(() => {
    if (windows.length === 0) return;
    const idx = windows.findIndex((w) => w.id === activeWindowId);
    const next = windows[(idx + 1) % windows.length];
    if (next) focusWindow(next.id);
  }, [activeWindowId, focusWindow, windows]);

  // Keyboard shortcuts matching MainActivity.kt
  useEffect(() => {
    if (!open || minimizedBox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === "e") {
        e.preventDefault();
        openApp("FILE_EXPLORER");
      } else if (e.ctrlKey && e.key === "Escape") {
        e.preventDefault();
        togglePopup("START_MENU");
      } else if (e.altKey && e.key === "Tab") {
        e.preventDefault();
        cycleWindowFocus();
      } else if (e.altKey && e.key === "F4" && activeWindowId) {
        e.preventDefault();
        closeWindow(activeWindowId);
      } else if (e.key === "Escape" && (activePopup !== "NONE" || contextMenu.visible)) {
        dismissPopups();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activePopup,
    activeWindowId,
    closeWindow,
    contextMenu.visible,
    cycleWindowFocus,
    dismissPopups,
    minimizedBox,
    open,
    openApp,
    togglePopup,
  ]);

  // Handle incoming chat agent commands with animated cursor
  useEffect(() => {
    if (!open || !incomingCommand || incomingCommand.id === lastCmdIdRef.current) return;
    if (userTookOver) return;
    lastCmdIdRef.current = incomingCommand.id;

    const text = incomingCommand.prompt.trim();
    const lower = text.toLowerCase();

    const run = async () => {
      setAgentStatus(`Executing: ${text.slice(0, 42)}${text.length > 42 ? "…" : ""}`);
      setAgentCursor({ x: 24, y: 26, visible: true });
      await new Promise((r) => setTimeout(r, 320));

      const installMatch = lower.match(/\binstall\s+(.+)/);
      const urlMatch = text.match(/https?:\/\/\S+/i);

      const snapZoneRequested: SnapZone | null = /\btop[\s-]?left\b/.test(lower)
        ? "top-left"
        : /\btop[\s-]?right\b/.test(lower)
          ? "top-right"
          : /\bbottom[\s-]?left\b/.test(lower)
            ? "bottom-left"
            : /\bbottom[\s-]?right\b/.test(lower)
              ? "bottom-right"
              : /\b(snap|tile|dock).*\bleft\b|\bleft\s+(split|half|side)\b/.test(lower)
                ? "left"
                : /\b(snap|tile|dock).*\bright\b|\bright\s+(split|half|side)\b/.test(lower)
                  ? "right"
                  : null;

      if (/\b(quadrant|four\s+split|4[\s-]?way)\b/.test(lower)) {
        tileWorkspaceLayout("quad");
      } else if (/\b(split\s*(?:view|screen)|side\s*by\s*side|tile\s+windows)\b/.test(lower)) {
        tileWorkspaceLayout("split");
      } else if (snapZoneRequested) {
        const targetWin =
          windowsRef.current.find((w) => w.id === activeWindowId) ||
          windowsRef.current.find((w) => !w.isMinimized);
        if (targetWin) {
          snapWindow(targetWin.id, snapZoneRequested);
        } else {
          openApp("BROWSER", { urlArg: "https://www.google.com" });
          const created = windowsRef.current[windowsRef.current.length - 1];
          if (created) snapWindow(created.id, snapZoneRequested);
        }
      } else if (installMatch) {
        setAgentCursor({ x: 18, y: 40, visible: true });
        await installAppByNameOrUrl(installMatch[1].trim());
      } else if (/\bgmail\b/.test(lower)) {
        setAgentCursor({ x: 14, y: 28, visible: true });
        openApp("BROWSER", { urlArg: "https://mail.google.com" });
      } else if (/\b(play\s*store|app\s*store|microsoft\s*store|store)\b/.test(lower)) {
        openApp("PLAY_STORE");
      } else if (/\b(chrome|google|browser|browse|search)\b/.test(lower) || urlMatch) {
        setAgentCursor({ x: 14, y: 28, visible: true });
        const q = text
          .replace(/\b(could you|can you|please|open|launch|start|go to|navigate to|in|on|with|using|google|chrome|browser|search|browse|look up|find)\b/gi, " ")
          .replace(/\s+/g, " ")
          .replace(/^(?:for|about)\s+/i, "")
          .trim();
        openApp("BROWSER", {
          urlArg: urlMatch ? urlMatch[0] : q.length > 1 ? q : "https://www.google.com",
        });
      } else if (/\byoutube\b/.test(lower)) {
        openApp("BROWSER", { urlArg: "https://www.youtube.com" });
      } else if (/\bwikipedia\b/.test(lower)) {
        openApp("BROWSER", { urlArg: "https://en.wikipedia.org/wiki/Main_Page" });
      } else if (/\bgithub\b/.test(lower)) {
        openApp("BROWSER", { urlArg: "https://github.com/suryaprakashreddy0207-cyber/Os" });
      } else if (/\b(terminal|powershell|cmd|shell)\b/.test(lower)) {
        openApp("TERMINAL");
      } else if (/\b(notepad|note|mail|email)\b/.test(lower)) {
        openApp("NOTEPAD");
      } else if (/\b(calc|calculator)\b/.test(lower)) {
        openApp("CALCULATOR");
      } else if (/\b(settings|wallpaper|theme)\b/.test(lower)) {
        openApp("SETTINGS");
      } else if (/\b(task\s*manager|ram|memory|processes)\b/.test(lower)) {
        openApp("TASK_MANAGER");
      } else if (/\b(recycle|trash|bin)\b/.test(lower)) {
        openApp("RECYCLE_BIN");
      } else if (/\b(files|explorer|folder|documents)\b/.test(lower)) {
        openApp("FILE_EXPLORER");
      } else {
        openApp("BROWSER", { urlArg: "https://www.google.com" });
      }

      await new Promise((r) => setTimeout(r, 420));
      setAgentCursor((c) => ({ ...c, visible: false }));
      setAgentStatus(null);
      onCommandConsumed?.();
    };

    void run();
  }, [
    activeWindowId,
    incomingCommand,
    installAppByNameOrUrl,
    onCommandConsumed,
    open,
    openApp,
    snapWindow,
    tileWorkspaceLayout,
    userTookOver,
  ]);

  if (!open) return null;

  const pinnedDesktopCustomApps = downloadedApps.filter((a) => pinnedAppIds.includes(a.id));

  return (
    <div
      className={cn(
        "overflow-hidden border border-white/15 bg-[#0C0F14] shadow-2xl transition-all",
        fullscreen
          ? "fixed inset-2 z-[90] flex flex-col rounded-xl"
          : minimizedBox
            ? "mx-auto my-2 w-full max-w-[780px] rounded-xl"
            : "mx-auto my-3 flex w-full max-w-[820px] flex-col rounded-xl",
      )}
    >
      {/* Compact Outer Shell Title Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/10 bg-[#14171D] px-3">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="/assets/os-win11/ic_winos_logo.jpg"
            alt="MyZen OS"
            className="h-5 w-5 rounded-[5px] object-cover shrink-0"
            referrerPolicy="no-referrer"
          />
          <span className="truncate text-xs font-semibold text-white">MyZen OS</span>
          {agentStatus && !userTookOver && (
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-sky-500/15 px-2 py-0.5 text-[10.5px] font-medium text-sky-300 truncate max-w-[230px]">
              <Bot className="size-3 shrink-0" />
              <span className="truncate">{agentStatus}</span>
            </span>
          )}
        </div>

        <div className="relative flex items-center gap-1 shrink-0">
          <div className="relative">
            <button
              type="button"
              onClick={() => setSnapBarOpen((v) => !v)}
              className={cn(
                "flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-medium transition cursor-pointer border",
                snapBarOpen
                  ? "bg-sky-500/20 text-sky-200 border-sky-400/40"
                  : "bg-white/[0.06] text-neutral-200 hover:bg-white/[0.12] border-white/10",
              )}
              title="Windows 11 Snap Layouts (Left, Right, Quadrants)"
            >
              <LayoutGrid className="size-3" />
              <span className="hidden sm:inline">Snap Layouts</span>
            </button>
            {snapBarOpen && (
              <>
                <div className="fixed inset-0 z-[85]" onClick={() => setSnapBarOpen(false)} />
                <div className="absolute right-0 top-full mt-1.5 z-[95] w-56 rounded-xl border border-white/15 bg-[#161b24]/95 p-2.5 shadow-2xl backdrop-blur-xl space-y-2">
                  <p className="text-[10.5px] font-semibold text-neutral-400 px-1">
                    Tile Open Windows
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => tileWorkspaceLayout("split")}
                      className="flex flex-col items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] p-2 hover:bg-sky-500/20 hover:border-sky-400/50 transition cursor-pointer"
                      title="50/50 Left & Right Split"
                    >
                      <div className="grid grid-cols-2 gap-0.5 w-10 h-6">
                        <span className="rounded-[2px] bg-sky-400/75" />
                        <span className="rounded-[2px] bg-sky-400/75" />
                      </div>
                      <span className="text-[9.5px] text-neutral-200">50 / 50</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => tileWorkspaceLayout("split-67")}
                      className="flex flex-col items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] p-2 hover:bg-sky-500/20 hover:border-sky-400/50 transition cursor-pointer"
                      title="2/3 Left + 1/3 Right Split"
                    >
                      <div className="grid grid-cols-3 gap-0.5 w-10 h-6">
                        <span className="col-span-2 rounded-[2px] bg-sky-400/75" />
                        <span className="col-span-1 rounded-[2px] bg-sky-400/75" />
                      </div>
                      <span className="text-[9.5px] text-neutral-200">2/3 + 1/3</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => tileWorkspaceLayout("quad")}
                      className="flex flex-col items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] p-2 hover:bg-sky-500/20 hover:border-sky-400/50 transition cursor-pointer"
                      title="4-Quadrant Split"
                    >
                      <div className="grid grid-cols-2 grid-rows-2 gap-0.5 w-10 h-6">
                        <span className="rounded-[1.5px] bg-sky-400/75" />
                        <span className="rounded-[1.5px] bg-sky-400/75" />
                        <span className="rounded-[1.5px] bg-sky-400/75" />
                        <span className="rounded-[1.5px] bg-sky-400/75" />
                      </div>
                      <span className="text-[9.5px] text-neutral-200">4-Quad</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setUserTookOver((v) => !v);
              showToast(!userTookOver ? "You took over MyZen OS" : "Agent control resumed");
            }}
            className={cn(
              "flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-medium transition cursor-pointer",
              userTookOver
                ? "bg-amber-500/20 text-amber-200 border border-amber-400/35"
                : "bg-white/[0.06] text-neutral-200 hover:bg-white/[0.12] border border-white/10",
            )}
          >
            {userTookOver ? <Bot className="size-3" /> : <Hand className="size-3" />}
            <span>{userTookOver ? "Resume agent" : "Take over"}</span>
          </button>

          <button
            type="button"
            onClick={() => setMinimizedBox((v) => !v)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-neutral-300 hover:bg-white/10 cursor-pointer"
            title={minimizedBox ? "Restore" : "Minimize"}
          >
            <Minus className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMinimizedBox(false);
              setFullscreen((v) => !v);
            }}
            className="flex h-7 w-7 items-center justify-center rounded-md text-neutral-300 hover:bg-white/10 cursor-pointer"
            title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {fullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md text-neutral-300 hover:bg-[#C42B1C] hover:text-white cursor-pointer"
            title="Close MyZen OS"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Main Authentic WinOS 11 Viewport */}
      {!minimizedBox && (
        <div
          className={cn(
            "relative flex w-full flex-col overflow-hidden",
            fullscreen ? "flex-1 min-h-0" : "h-[500px] sm:h-[540px]",
          )}
          style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
        >
          {isLocked ? (
            <WinLockScreen
              wallpaperSrc={wallpaperSrc}
              userName={settings.userName}
              telemetry={telemetry}
              onUnlock={() => setIsLocked(false)}
            />
          ) : (
            <>
              {/* Desktop Canvas */}
              <div
                ref={canvasRef}
                data-winos-canvas="true"
                onClick={dismissPopups}
                onContextMenu={(e) => {
                  e.preventDefault();
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.min(e.clientX - rect.left, Math.max(8, rect.width - 216));
                  const y = Math.min(e.clientY - rect.top, Math.max(8, rect.height - 190));
                  setActivePopup("NONE");
                  setContextMenu({ visible: true, x, y });
                }}
                className="relative flex-1 min-h-0 w-full overflow-hidden"
              >
                {/* Exact Bloom Wallpaper from Os.git */}
                <img
                  src={wallpaperSrc}
                  alt="WinOS 11 Desktop Wallpaper"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
                  referrerPolicy="no-referrer"
                />

                {/* Fluent Drag-to-Edge Snap Ghost Preview Overlay */}
                {snapPreviewZone && (() => {
                  const previewRect = computeSnapBounds(
                    snapPreviewZone,
                    canvasSize.width,
                    canvasSize.height,
                  );
                  return (
                    <div
                      className="pointer-events-none absolute z-[950] rounded-[10px] border-2 border-[#60CDFF]/85 bg-[#60CDFF]/20 backdrop-blur-md shadow-[0_0_32px_rgba(96,205,255,0.35)] transition-all duration-150"
                      style={{
                        left: previewRect.x,
                        top: previewRect.y,
                        width: previewRect.width,
                        height: previewRect.height,
                      }}
                    />
                  );
                })()}

                {/* Desktop Icons Grid */}
                {settings.showDesktopIcons && (
                  <div className="relative z-0 flex h-full w-fit flex-col flex-wrap content-start gap-1.5 p-3">
                    <DesktopIconTile
                      label="This PC"
                      isThisPc
                      onOpen={() => openApp("FILE_EXPLORER")}
                    />
                    {ALL_DESKTOP_APPS.map((appId) => (
                      <DesktopIconTile
                        key={appId}
                        label={OS_APP_TITLES[appId]}
                        appId={appId}
                        onOpen={() => openApp(appId)}
                      />
                    ))}
                    {pinnedDesktopCustomApps.map((app) => (
                      <DownloadedAppDesktopTile
                        key={app.id}
                        app={app}
                        accent={palette.accent}
                        onOpen={() => openCustomApp(app)}
                      />
                    ))}
                  </div>
                )}

                {/* Floating OS Windows */}
                {windows.map((win) => {
                  const customApp = win.customAppId
                    ? downloadedApps.find((a) => a.id === win.customAppId)
                    : undefined;
                  return (
                    <FloatingOsWindow
                      key={win.id}
                      windowState={win}
                      palette={palette}
                      isActive={win.id === activeWindowId}
                      desktopWidth={canvasSize.width}
                      desktopHeight={canvasSize.height}
                      onFocus={() => focusWindow(win.id)}
                      onMove={(dx, dy) => moveWindow(win.id, dx, dy)}
                      onSnapWindow={(zone) => snapWindow(win.id, zone)}
                      onDragSnapPreview={setSnapPreviewZone}
                      onDragSnapCommit={(zone) => {
                        if (zone) snapWindow(win.id, zone);
                      }}
                      onMinimize={() => minimizeWindow(win.id)}
                      onToggleMaximize={() => toggleMaximizeWindow(win.id)}
                      onClose={() => closeWindow(win.id)}
                    >
                      {customApp ? (
                        <WinInstalledWebApp app={customApp} palette={palette} />
                      ) : win.appId === "FILE_EXPLORER" || win.appId === "RECYCLE_BIN" ? (
                        <WinFileExplorerApp
                          fs={fs}
                          fsRevision={fsRevision}
                          palette={palette}
                          startInRecycleBin={win.appId === "RECYCLE_BIN"}
                          onFsChanged={() => setFsRevision((r) => r + 1)}
                          onOpenInNotepad={(path) => openApp("NOTEPAD", { filePathArg: path })}
                          onToast={showToast}
                        />
                      ) : win.appId === "BROWSER" ? (
                        <WinBrowserApp
                          palette={palette}
                          initialUrl={win.urlArg}
                          initialUrlNonce={win.urlNonce}
                          onInstallSite={(target) => {
                            void installAppByNameOrUrl(target);
                          }}
                          onToast={showToast}
                        />
                      ) : win.appId === "PLAY_STORE" ? (
                        <WinPlayStoreApp
                          palette={palette}
                          installedApps={downloadedApps}
                          installing={installing}
                          onInstall={installAppByNameOrUrl}
                          onOpenApp={(appId) => {
                            const found = downloadedApps.find((a) => a.id === appId);
                            if (found) {
                              if (found.id === "chrome" || /chrome/i.test(found.label)) {
                                openApp("BROWSER");
                              } else {
                                openCustomApp(found);
                              }
                            }
                          }}
                        />
                      ) : win.appId === "NOTEPAD" ? (
                        <WinNotepadApp
                          fs={fs}
                          palette={palette}
                          initialFilePath={win.filePathArg}
                          onTitleChanged={(t) =>
                            setWindows((prev) =>
                              prev.map((w) => (w.id === win.id ? { ...w, title: t } : w)),
                            )
                          }
                          onFsChanged={() => setFsRevision((r) => r + 1)}
                          onToast={showToast}
                        />
                      ) : win.appId === "CALCULATOR" ? (
                        <WinCalculatorApp palette={palette} />
                      ) : win.appId === "TERMINAL" ? (
                        <WinTerminalApp
                          fs={fs}
                          telemetry={telemetry}
                          downloadedApps={downloadedApps}
                          onFsChanged={() => setFsRevision((r) => r + 1)}
                          onOpenOsApp={(appId, arg) =>
                            openApp(
                              appId,
                              appId === "BROWSER" ? { urlArg: arg } : { filePathArg: arg },
                            )
                          }
                          onInstallApp={(q) => {
                            void installAppByNameOrUrl(q);
                          }}
                        />
                      ) : win.appId === "SETTINGS" ? (
                        <WinSettingsApp
                          palette={palette}
                          settings={settings}
                          telemetry={telemetry}
                          downloadedApps={downloadedApps}
                          pinnedAppIds={pinnedAppIds}
                          onUpdateSettings={updateSettings}
                          onOpenCustomApp={openCustomApp}
                          onTogglePinCustomApp={togglePinCustomApp}
                        />
                      ) : (
                        <WinTaskManagerApp
                          palette={palette}
                          telemetry={telemetry}
                          openWindows={windows}
                          onFocusWindow={focusWindow}
                          onEndTask={closeWindow}
                        />
                      )}
                    </FloatingOsWindow>
                  );
                })}

                {/* Start Menu */}
                {activePopup === "START_MENU" && (
                  <div
                    className={cn(
                      "absolute bottom-2.5 z-[999]",
                      settings.taskbarAlign === "LEFT" && !isCompact
                        ? "left-2.5"
                        : "left-1/2 -translate-x-1/2",
                    )}
                  >
                    <Win11StartMenu
                      palette={palette}
                      userName={settings.userName}
                      downloadedApps={downloadedApps}
                      recentDownloads={recentDownloads}
                      onOpenOsApp={(id) => openApp(id)}
                      onOpenCustomApp={openCustomApp}
                      onOpenDownloadNotice={(n) => {
                        setActiveDownloadBanner(null);
                        dismissPopups();
                        if (n.customAppId) {
                          const app = downloadedApps.find((a) => a.id === n.customAppId);
                          if (app) openCustomApp(app);
                        } else if (n.filePath) {
                          openApp("NOTEPAD", { filePathArg: n.filePath });
                        }
                      }}
                      onLock={() => {
                        dismissPopups();
                        setIsLocked(true);
                      }}
                      onRestartDesktop={() => {
                        setWindows([]);
                        setActiveWindowId(null);
                        dismissPopups();
                        showToast("Desktop restarted");
                      }}
                      onResetWorkspace={() => {
                        fs.resetWorkspace();
                        setFsRevision((r) => r + 1);
                        setDownloadedApps([]);
                        setPinnedAppIds([]);
                        setRecentDownloads([]);
                        saveJson(DOWNLOADED_APPS_KEY, []);
                        saveJson(PINNED_APPS_KEY, []);
                        dismissPopups();
                        showToast("Workspace reset to default WinOS 11 files");
                      }}
                    />
                  </div>
                )}

                {/* Quick Settings */}
                {activePopup === "QUICK_SETTINGS" && (
                  <div className="absolute bottom-2.5 right-2.5 z-[999]">
                    <Win11QuickSettings
                      palette={palette}
                      telemetry={telemetry}
                      nightLight={nightLight}
                      torchOn={torchOn}
                      wifiEnabled={wifiEnabled}
                      bluetoothEnabled={bluetoothEnabled}
                      onToggleWifi={() => {
                        setWifiEnabled((v) => !v);
                        showToast(!wifiEnabled ? "Wi-Fi ON" : "Wi-Fi OFF");
                      }}
                      onToggleBluetooth={() => {
                        setBluetoothEnabled((v) => !v);
                        showToast(!bluetoothEnabled ? "Bluetooth ON" : "Bluetooth OFF");
                      }}
                      onToggleNightLight={() => {
                        setNightLight((v) => !v);
                        showToast(!nightLight ? "Night Light ON" : "Night Light OFF");
                      }}
                      onToggleFlashlight={() => {
                        setTorchOn((v) => !v);
                        showToast(!torchOn ? "Flashlight ON" : "Flashlight OFF");
                      }}
                      onToggleDarkMode={() => {
                        updateSettings((p) => ({
                          ...p,
                          darkTheme: !p.darkTheme,
                          wallpaper: !p.darkTheme ? "BLOOM_DARK" : "BLOOM_LIGHT",
                        }));
                      }}
                      onOpenOsSettings={() => openApp("SETTINGS")}
                    />
                  </div>
                )}

                {/* Calendar Popup */}
                {activePopup === "CALENDAR" && (
                  <div className="absolute bottom-2.5 right-2.5 z-[999]">
                    <Win11CalendarPopup palette={palette} />
                  </div>
                )}

                {/* Desktop Right-Click Context Menu */}
                {contextMenu.visible && (
                  <DesktopContextMenu
                    palette={palette}
                    x={contextMenu.x}
                    y={contextMenu.y}
                    onRefresh={() => {
                      setFsRevision((r) => r + 1);
                      dismissPopups();
                      showToast("Desktop refreshed");
                    }}
                    onOpenExplorer={() => openApp("FILE_EXPLORER")}
                    onOpenTerminal={() => openApp("TERMINAL")}
                    onOpenSettings={() => openApp("SETTINGS")}
                    onToggleWallpaper={() => {
                      const idx = WALLPAPER_OPTIONS.findIndex((w) => w.id === settings.wallpaper);
                      const next = WALLPAPER_OPTIONS[(idx + 1) % WALLPAPER_OPTIONS.length];
                      updateSettings((p) => ({
                        ...p,
                        wallpaper: next.id,
                        darkTheme: next.id !== "BLOOM_LIGHT",
                      }));
                      dismissPopups();
                    }}
                  />
                )}

                {/* Download Banner */}
                {activeDownloadBanner && (
                  <div className="absolute bottom-3 right-3 z-[1200]">
                    <Win11DownloadNotificationBanner
                      notice={activeDownloadBanner}
                      palette={palette}
                      onOpen={() => {
                        const n = activeDownloadBanner;
                        setActiveDownloadBanner(null);
                        if (n.customAppId) {
                          const app = downloadedApps.find((a) => a.id === n.customAppId);
                          if (app) openCustomApp(app);
                        } else if (n.filePath) {
                          openApp("NOTEPAD", { filePathArg: n.filePath });
                        }
                      }}
                      onDismiss={() => setActiveDownloadBanner(null)}
                    />
                  </div>
                )}

                {/* Toast */}
                {toast && !activeDownloadBanner && (
                  <div
                    className="pointer-events-none absolute bottom-3 right-3 z-[1100] rounded-[8px] px-3.5 py-2 text-[12px] shadow-xl"
                    style={{
                      backgroundColor: palette.popupBg,
                      border: `1px solid ${palette.accent}8C`,
                      color: palette.textPrimary,
                      backdropFilter: "blur(18px)",
                    }}
                  >
                    {toast}
                  </div>
                )}

                {/* Animated Agent Cursor */}
                {agentCursor.visible && !userTookOver && (
                  <div
                    className="pointer-events-none absolute z-[1300] transition-all duration-300"
                    style={{ left: `${agentCursor.x}%`, top: `${agentCursor.y}%` }}
                  >
                    <MousePointer2 className="size-5 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]" />
                  </div>
                )}

                {/* Subtle Night Light Warm Tint Overlay */}
                {nightLight && (
                  <div className="pointer-events-none absolute inset-0 z-[1500] bg-[#FF9E44]/[0.14]" />
                )}

                {/* Flashlight Screen Glow */}
                {torchOn && (
                  <div className="pointer-events-none absolute inset-0 z-[1400] bg-white/30" />
                )}
              </div>

              {/* Exact Windows 11 Taskbar */}
              <Win11Taskbar
                palette={palette}
                align={settings.taskbarAlign}
                isCompact={isCompact}
                openWindows={windows}
                activeWindowId={activeWindowId}
                activePopup={activePopup}
                telemetry={telemetry}
                onToggleStartMenu={() => togglePopup("START_MENU")}
                onToggleQuickSettings={() => togglePopup("QUICK_SETTINGS")}
                onToggleCalendar={() => togglePopup("CALENDAR")}
                onAppIconClick={onTaskbarAppClicked}
                onShowDesktop={showDesktop}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}

// Re-export WinLogoIcon / WINOS_PATHS for convenience
export { WinLogoIcon, WINOS_PATHS };
