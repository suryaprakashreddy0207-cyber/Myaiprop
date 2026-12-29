// WinOS 11 Fluent Chrome Browser, Play Store, and Installed Web App host
// Matches OS/app/src/main/java/com/example/ui/apps/BrowserApp.kt & Fluent theme
// Powered by live backend proxy routes (/api/linux-browser, /api/linux-install-app)

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  Home,
  Loader2,
  Play,
  Plus,
  RotateCw,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { withBasePath } from "@/lib/base-path";
import { ChromeAppLogo, PlayStoreAppLogo } from "@/components/winos/winos-chrome";
import type { InstalledCustomApp, WinOsPalette } from "@/components/winos/winos-theme";

interface BrowserTab {
  id: number;
  title: string;
  url: string;
  history: string[];
  historyIndex: number;
}

interface StoreCatalogItem {
  id: string;
  name: string;
  category: string;
  description: string;
  target: string;
}

const BOOKMARKS = [
  { label: "Google", url: "https://www.google.com" },
  { label: "Gmail", url: "https://mail.google.com" },
  { label: "Play Store", url: "https://play.google.com/store" },
  { label: "YouTube", url: "https://www.youtube.com" },
  { label: "GitHub", url: "https://github.com/suryaprakashreddy0207-cyber/Os" },
  { label: "Wikipedia", url: "https://en.wikipedia.org/wiki/Main_Page" },
] as const;

function resolveTarget(raw: string): { displayUrl: string; proxySrc: string; titleHint: string } {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "chrome://newtab") {
    return {
      displayUrl: "https://www.google.com",
      proxySrc: withBasePath("/api/linux-browser?mode=newtab"),
      titleHint: "Google",
    };
  }
  if (/^https?:\/\//i.test(trimmed)) {
    let host = trimmed;
    try {
      host = new URL(trimmed).hostname.replace(/^www\./, "");
    } catch {
      /* keep raw */
    }
    return {
      displayUrl: trimmed,
      proxySrc: withBasePath(`/api/linux-browser?url=${encodeURIComponent(trimmed)}`),
      titleHint: host,
    };
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(trimmed) && !trimmed.includes(" ")) {
    const full = `https://${trimmed}`;
    return {
      displayUrl: full,
      proxySrc: withBasePath(`/api/linux-browser?url=${encodeURIComponent(full)}`),
      titleHint: trimmed.split("/")[0].replace(/^www\./, ""),
    };
  }
  return {
    displayUrl: `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`,
    proxySrc: withBasePath(`/api/linux-browser?q=${encodeURIComponent(trimmed)}`),
    titleHint: `${trimmed} — Search`,
  };
}

function isGoogleAuthOrGmailUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return lower.includes("accounts.google.com") || lower.includes("mail.google.com");
}

function isSafeExternalHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function WinBrowserApp({
  palette,
  initialUrl,
  initialUrlNonce,
  onInstallSite,
  onToast,
}: {
  palette: WinOsPalette;
  initialUrl?: string;
  initialUrlNonce?: number;
  onInstallSite?: (target: string) => void;
  onToast?: (msg: string) => void;
}) {
  const initialResolved = useMemo(() => resolveTarget(initialUrl || "https://www.google.com"), [initialUrl]);
  const nextIdRef = useRef(2);
  const lastAppliedNonceRef = useRef<number | undefined>(initialUrlNonce);
  const [tabs, setTabs] = useState<BrowserTab[]>(() => [
    {
      id: 1,
      title: initialResolved.titleHint,
      url: initialResolved.displayUrl,
      history: [initialResolved.displayUrl],
      historyIndex: 0,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState(1);
  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const [addressText, setAddressText] = useState(activeTab.url);
  const [iframeSrc, setIframeSrc] = useState(initialResolved.proxySrc);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const loadTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setAddressText(activeTab.url);
  }, [activeTab.id, activeTab.url]);

  useEffect(() => {
    if (loadTimerRef.current) window.clearTimeout(loadTimerRef.current);
    if (isLoading) {
      loadTimerRef.current = window.setTimeout(() => setIsLoading(false), 9000);
    }
    return () => {
      if (loadTimerRef.current) window.clearTimeout(loadTimerRef.current);
    };
  }, [isLoading, iframeSrc, reloadNonce]);

  // Listen to link & form navigation inside /api/linux-browser proxy iframe and keep Back/Forward history synced
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type !== "mygen-chrome-nav") return;
      const navUrl = typeof e.data.url === "string" ? e.data.url : "";
      const navTitle = typeof e.data.title === "string" ? e.data.title.trim() : "";
      if (!navUrl) return;
      const displayUrl = navUrl === "chrome://newtab" ? "https://www.google.com" : navUrl;
      setAddressText(displayUrl);
      setIsLoading(false);
      setTabs((prev) =>
        prev.map((t) => {
          if (t.id !== activeTabId) return t;
          const nextTitle = navTitle || t.title;
          const currentHistUrl = t.history[t.historyIndex];
          if (currentHistUrl === displayUrl) {
            if (t.url === displayUrl && t.title === nextTitle) return t;
            return { ...t, url: displayUrl, title: nextTitle };
          }
          const nextHist = t.history.slice(0, t.historyIndex + 1);
          nextHist.push(displayUrl);
          if (nextHist.length > 50) nextHist.shift();
          return {
            ...t,
            url: displayUrl,
            title: nextTitle,
            history: nextHist,
            historyIndex: nextHist.length - 1,
          };
        }),
      );
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [activeTabId]);

  const navigateTab = (raw: string, tabId = activeTab.id, pushHistory = true) => {
    const resolved = resolveTarget(raw);
    setLoadError(null);
    setIsLoading(true);
    setAddressText(resolved.displayUrl);
    setIframeSrc(resolved.proxySrc);
    setReloadNonce((n) => n + 1);
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== tabId) return t;
        if (!pushHistory) {
          return { ...t, url: resolved.displayUrl, title: resolved.titleHint };
        }
        const trimmedHist = t.history.slice(0, t.historyIndex + 1);
        if (trimmedHist[trimmedHist.length - 1] !== resolved.displayUrl) {
          trimmedHist.push(resolved.displayUrl);
        }
        return {
          ...t,
          url: resolved.displayUrl,
          title: resolved.titleHint,
          history: trimmedHist,
          historyIndex: trimmedHist.length - 1,
        };
      }),
    );
  };

  useEffect(() => {
    if (initialUrlNonce === undefined || initialUrlNonce === lastAppliedNonceRef.current) return;
    lastAppliedNonceRef.current = initialUrlNonce;
    if (initialUrl) {
      navigateTab(initialUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl, initialUrlNonce]);

  const goBack = () => {
    if (activeTab.historyIndex <= 0) return;
    const nextIdx = activeTab.historyIndex - 1;
    const targetUrl = activeTab.history[nextIdx];
    const resolved = resolveTarget(targetUrl);
    setIsLoading(true);
    setLoadError(null);
    setIframeSrc(resolved.proxySrc);
    setReloadNonce((n) => n + 1);
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, url: resolved.displayUrl, historyIndex: nextIdx } : t)),
    );
  };

  const goForward = () => {
    if (activeTab.historyIndex >= activeTab.history.length - 1) return;
    const nextIdx = activeTab.historyIndex + 1;
    const targetUrl = activeTab.history[nextIdx];
    const resolved = resolveTarget(targetUrl);
    setIsLoading(true);
    setLoadError(null);
    setIframeSrc(resolved.proxySrc);
    setReloadNonce((n) => n + 1);
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, url: resolved.displayUrl, historyIndex: nextIdx } : t)),
    );
  };

  const switchTab = (tab: BrowserTab) => {
    setActiveTabId(tab.id);
    setLoadError(null);
    setAddressText(tab.url);
    const resolved = resolveTarget(tab.url);
    setIsLoading(true);
    setIframeSrc(resolved.proxySrc);
    setReloadNonce((n) => n + 1);
  };

  const addNewTab = () => {
    const id = nextIdRef.current++;
    const nextTab: BrowserTab = {
      id,
      title: "New Tab",
      url: "https://www.google.com",
      history: ["https://www.google.com"],
      historyIndex: 0,
    };
    setTabs((prev) => [...prev, nextTab]);
    setActiveTabId(id);
    setLoadError(null);
    setAddressText(nextTab.url);
    setIsLoading(true);
    setIframeSrc(withBasePath("/api/linux-browser?mode=newtab"));
    setReloadNonce((n) => n + 1);
  };

  const closeTab = (id: number) => {
    if (tabs.length <= 1) return;
    const remaining = tabs.filter((t) => t.id !== id);
    setTabs(remaining);
    if (activeTabId === id) {
      switchTab(remaining[0]);
    }
  };

  const externalHref = isSafeExternalHttpUrl(activeTab.url) ? activeTab.url : "https://www.google.com";
  const showGmailBanner = isGoogleAuthOrGmailUrl(addressText) || isGoogleAuthOrGmailUrl(activeTab.url);

  return (
    <div className="flex h-full flex-col" style={{ backgroundColor: palette.windowBg }}>
      {/* Fluent Tab Strip matching BrowserApp.kt */}
      <div
        className="flex shrink-0 items-center gap-1 overflow-x-auto px-1.5 py-0.5 sm:px-2 sm:py-1"
        style={{ backgroundColor: palette.windowSidebar }}
      >
        {tabs.map((tab) => {
          const isSelected = tab.id === activeTab.id;
          return (
            <div
              key={tab.id}
              onClick={() => switchTab(tab)}
              className="flex h-7 sm:h-8 max-w-[152px] sm:max-w-[168px] shrink-0 cursor-pointer items-center gap-1.5 rounded-t-[8px] rounded-b-[4px] px-2 sm:px-2.5 transition"
              style={{
                backgroundColor: isSelected ? palette.windowCard : "transparent",
                color: isSelected ? palette.textPrimary : palette.textSecondary,
              }}
            >
              <ChromeAppLogo size={14} />
              <span className="truncate text-[11.5px] sm:text-[12px] font-medium">{tab.title}</span>
              {tabs.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(tab.id);
                  }}
                  aria-label="Close tab"
                  className="ml-0.5 rounded p-0.5 hover:bg-white/10 cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          );
        })}
        <button
          type="button"
          onClick={addNewTab}
          aria-label="New tab"
          className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-md hover:bg-white/10 cursor-pointer"
          style={{ color: palette.textPrimary }}
        >
          <Plus className="size-4" />
        </button>
      </div>

      {/* Fluent Toolbar / Rounded Omnibox */}
      <div
        className="flex shrink-0 items-center gap-0.5 sm:gap-1 px-1 sm:px-1.5 py-1.5"
        style={{ backgroundColor: palette.windowTitleBar }}
      >
        <button
          type="button"
          onClick={goBack}
          disabled={activeTab.historyIndex <= 0}
          aria-label="Back"
          className="flex h-8 w-7 sm:w-8 shrink-0 items-center justify-center rounded-md hover:bg-white/10 disabled:opacity-35 cursor-pointer"
          style={{ color: palette.textPrimary }}
        >
          <ArrowLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={goForward}
          disabled={activeTab.historyIndex >= activeTab.history.length - 1}
          aria-label="Forward"
          className="hidden min-[420px]:flex h-8 w-7 sm:w-8 shrink-0 items-center justify-center rounded-md hover:bg-white/10 disabled:opacity-35 cursor-pointer"
          style={{ color: palette.textPrimary }}
        >
          <ArrowRight className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            const resolved = resolveTarget(activeTab.url);
            setLoadError(null);
            setIsLoading(true);
            setIframeSrc(resolved.proxySrc);
            setReloadNonce((n) => n + 1);
          }}
          aria-label="Reload"
          className="flex h-8 w-7 sm:w-8 shrink-0 items-center justify-center rounded-md hover:bg-white/10 cursor-pointer"
          style={{ color: palette.textPrimary }}
        >
          <RotateCw className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
        </button>
        <button
          type="button"
          onClick={() => navigateTab("https://www.google.com")}
          aria-label="Home"
          className="hidden min-[380px]:flex h-8 w-7 sm:w-8 shrink-0 items-center justify-center rounded-md hover:bg-white/10 cursor-pointer"
          style={{ color: palette.textPrimary }}
        >
          <Home className="size-4" />
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigateTab(addressText);
          }}
          className="flex h-9 min-w-0 flex-1 items-center gap-1 rounded-full pl-3 pr-1"
          style={{
            backgroundColor: palette.windowCard,
            border: `1px solid ${palette.windowStroke}`,
          }}
        >
          <input
            type="text"
            inputMode="search"
            enterKeyHint="go"
            value={addressText}
            onChange={(e) => setAddressText(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            placeholder="Search Google or type a URL"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] outline-none"
            style={{ color: palette.textPrimary }}
          />
          <button
            type="submit"
            aria-label="Go"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: palette.accent, color: palette.onAccent }}
          >
            <Search className="size-3.5" />
          </button>
        </form>

        {onInstallSite && (
          <button
            type="button"
            onClick={() => {
              onInstallSite(activeTab.url);
              onToast?.(`Installing ${activeTab.title}...`);
            }}
            title="Install site as MyZen OS app"
            className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-md hover:bg-white/10 cursor-pointer"
            style={{ color: palette.textSecondary }}
          >
            <Download className="size-4" />
          </button>
        )}

        <a
          href={externalHref}
          target="_blank"
          rel="noopener noreferrer"
          title="Open in browser tab"
          className="flex h-8 w-7 sm:w-8 shrink-0 items-center justify-center rounded-md hover:bg-white/10 cursor-pointer"
          style={{ color: palette.accent }}
        >
          <ExternalLink className="size-4" />
        </a>
      </div>

      {/* Bookmarks Bar matching BrowserApp.kt */}
      <div
        className="flex shrink-0 items-center gap-1.5 overflow-x-auto px-2 py-1"
        style={{ backgroundColor: palette.windowTitleBar }}
      >
        {BOOKMARKS.map((bm) => (
          <button
            key={bm.label}
            type="button"
            onClick={() => navigateTab(bm.url)}
            className="shrink-0 rounded-[6px] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-[11.5px] font-medium transition hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: palette.windowCard,
              border: `1px solid ${palette.windowStroke}`,
              color: palette.textPrimary,
            }}
          >
            {bm.label}
          </button>
        ))}
      </div>

      {/* Gmail / Google Sign-in handoff banner matching BrowserApp.kt */}
      {showGmailBanner && (
        <div
          className="flex shrink-0 items-center gap-2 px-3 py-1.5"
          style={{
            backgroundColor: `${palette.accent}26`,
            borderTop: `1px solid ${palette.accent}66`,
            borderBottom: `1px solid ${palette.accent}66`,
          }}
        >
          <p className="min-w-0 flex-1 text-[11.5px]" style={{ color: palette.textPrimary }}>
            Sign in to Gmail securely in a full browser tab.
          </p>
          <a
            href={externalHref}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-[6px] px-3 py-1 text-[11.5px] font-semibold"
            style={{ backgroundColor: palette.accent, color: palette.onAccent }}
          >
            Open Gmail
          </a>
        </div>
      )}

      {/* Accent loading bar matching LinearProgressIndicator */}
      <div className="h-[3px] w-full shrink-0 overflow-hidden" style={{ backgroundColor: palette.windowStroke }}>
        {isLoading && (
          <div
            className="h-full w-1/2 animate-pulse"
            style={{ backgroundColor: palette.accent }}
          />
        )}
      </div>

      {/* Live Browser Frame */}
      <div className="relative flex-1 min-h-0 w-full">
        {loadError ? (
          <div
            className="flex h-full flex-col items-center justify-center p-6 text-center"
            style={{ backgroundColor: palette.windowBg }}
          >
            <ChromeAppLogo size={54} />
            <p className="mt-3 text-[16px] font-semibold" style={{ color: palette.textPrimary }}>
              Page could not load
            </p>
            <p className="mt-1 text-[12px]" style={{ color: palette.textSecondary }}>
              {loadError}
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigateTab(activeTab.url)}
                className="rounded-[8px] px-4 py-2 text-[12px] font-semibold cursor-pointer"
                style={{ backgroundColor: palette.accent, color: palette.onAccent }}
              >
                Retry
              </button>
              <a
                href={externalHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[8px] px-4 py-2 text-[12px] font-semibold"
                style={{
                  border: `1px solid ${palette.windowStroke}`,
                  color: palette.textPrimary,
                }}
              >
                Open External
              </a>
            </div>
          </div>
        ) : (
          <iframe
            key={`${activeTab.id}-${reloadNonce}`}
            src={iframeSrc}
            title={`Chrome — ${activeTab.title}`}
            onLoad={() => setIsLoading(false)}
            onError={() => {
              setIsLoading(false);
              setLoadError("Connection refused or blocked.");
            }}
            sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-downloads allow-modals allow-presentation"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen"
            className="h-full w-full border-0 bg-[#202124]"
          />
        )}
      </div>
    </div>
  );
}

export function WinPlayStoreApp({
  palette,
  installedApps,
  installing,
  onInstall,
  onOpenApp,
}: {
  palette: WinOsPalette;
  installedApps: InstalledCustomApp[];
  installing: boolean;
  onInstall: (target: string) => Promise<void> | void;
  onOpenApp: (appId: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [catalog, setCatalog] = useState<StoreCatalogItem[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(withBasePath("/api/linux-install-app"))
      .then((r) => r.json())
      .then((data: { catalog?: StoreCatalogItem[] }) => {
        if (active && Array.isArray(data?.catalog)) {
          setCatalog(data.catalog);
        }
      })
      .catch(() => {
        /* ignore */
      })
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q),
    );
  }, [catalog, query]);

  const installedByLabel = useMemo(() => {
    const map = new Map<string, InstalledCustomApp>();
    for (const app of installedApps) {
      map.set(app.label.toLowerCase(), app);
    }
    return map;
  }, [installedApps]);

  return (
    <div className="flex h-full flex-col" style={{ backgroundColor: palette.windowBg }}>
      {/* Fluent Play Store Header */}
      <div
        className="flex shrink-0 flex-wrap items-center gap-3 px-4 py-3"
        style={{
          backgroundColor: palette.windowTitleBar,
          borderBottom: `1px solid ${palette.windowStroke}`,
        }}
      >
        <PlayStoreAppLogo size={30} />
        <div className="min-w-0">
          <p className="text-[14px] font-semibold leading-tight" style={{ color: palette.textPrimary }}>
            Play Store
          </p>
          <p className="text-[11px]" style={{ color: palette.textSecondary }}>
            Install web apps onto WinOS 11
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!query.trim() || installing) return;
            void onInstall(query.trim());
          }}
          className="ml-auto flex h-9 w-full sm:w-[290px] items-center gap-2 rounded-full px-3"
          style={{
            backgroundColor: palette.windowCard,
            border: `1px solid ${palette.windowStroke}`,
          }}
        >
          <Search className="size-3.5 shrink-0" style={{ color: palette.textSecondary }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps or paste URL to install"
            className="min-w-0 flex-1 bg-transparent text-[12px] outline-none"
            style={{ color: palette.textPrimary }}
          />
          <button
            type="submit"
            disabled={!query.trim() || installing}
            className="shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold disabled:opacity-45 cursor-pointer"
            style={{ backgroundColor: palette.accent, color: palette.onAccent }}
          >
            {installing ? "..." : "Install"}
          </button>
        </form>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-5">
        {/* Installed Apps Section */}
        {installedApps.length > 0 && (
          <section className="space-y-2.5">
            <h3 className="text-[12.5px] font-semibold" style={{ color: palette.textPrimary }}>
              Installed on WinOS 11 ({installedApps.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {installedApps.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center gap-3 rounded-[10px] p-3"
                  style={{
                    backgroundColor: palette.windowCard,
                    border: `1px solid ${palette.windowStroke}`,
                  }}
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]"
                    style={{ backgroundColor: `${palette.accent}24`, color: palette.accent }}
                  >
                    {app.kind === "browser" ? (
                      <Globe className="size-5" />
                    ) : (
                      <ShoppingBag className="size-5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold" style={{ color: palette.textPrimary }}>
                      {app.label}
                    </p>
                    <p className="truncate text-[11px]" style={{ color: palette.textSecondary }}>
                      {app.category}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenApp(app.id)}
                    className="flex h-8 shrink-0 items-center gap-1 rounded-[7px] px-3 text-[11.5px] font-semibold cursor-pointer"
                    style={{ backgroundColor: palette.accent, color: palette.onAccent }}
                  >
                    <Play className="size-3" />
                    Open
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Store Catalog */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[12.5px] font-semibold" style={{ color: palette.textPrimary }}>
              Apps & Web Tools
            </h3>
            {installing && (
              <span className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: palette.accent }}>
                <Loader2 className="size-3 animate-spin" />
                Installing...
              </span>
            )}
          </div>

          {loadingCatalog ? (
            <div className="flex items-center justify-center py-8" style={{ color: palette.textSecondary }}>
              <Loader2 className="size-5 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredCatalog.map((item) => {
                const existing = installedByLabel.get(item.name.toLowerCase());
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-[10px] p-3"
                    style={{
                      backgroundColor: palette.windowCard,
                      border: `1px solid ${palette.windowStroke}`,
                    }}
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-[14px] font-bold"
                      style={{
                        backgroundColor: item.id === "chrome" ? "transparent" : `${palette.accent}1F`,
                        color: palette.accent,
                      }}
                    >
                      {item.id === "chrome" ? (
                        <ChromeAppLogo size={34} />
                      ) : (
                        item.name.slice(0, 1).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold" style={{ color: palette.textPrimary }}>
                        {item.name}
                      </p>
                      <p className="truncate text-[11px]" style={{ color: palette.textSecondary }}>
                        {item.category} · {item.description}
                      </p>
                    </div>
                    {existing ? (
                      <button
                        type="button"
                        onClick={() => onOpenApp(existing.id)}
                        className="flex h-8 shrink-0 items-center gap-1 rounded-[7px] px-3 text-[11.5px] font-semibold cursor-pointer"
                        style={{
                          backgroundColor: "rgba(108, 203, 95, 0.18)",
                          color: "#6CCB5F",
                          border: "1px solid rgba(108, 203, 95, 0.4)",
                        }}
                      >
                        <CheckCircle2 className="size-3" />
                        Open
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={installing}
                        onClick={() => void onInstall(item.target)}
                        className="flex h-8 shrink-0 items-center gap-1 rounded-[7px] px-3 text-[11.5px] font-semibold disabled:opacity-45 cursor-pointer"
                        style={{ backgroundColor: palette.accent, color: palette.onAccent }}
                      >
                        <Download className="size-3" />
                        Install
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {!loadingCatalog && filteredCatalog.length === 0 && query.trim() && (
            <div
              className="rounded-[10px] p-4 text-center"
              style={{
                backgroundColor: palette.windowCard,
                border: `1px solid ${palette.windowStroke}`,
              }}
            >
              <p className="text-[12.5px] font-medium" style={{ color: palette.textPrimary }}>
                Install &ldquo;{query.trim()}&rdquo; directly
              </p>
              <p className="mt-1 text-[11.5px]" style={{ color: palette.textSecondary }}>
                WinOS 11 can install any app name or website URL onto your desktop.
              </p>
              <button
                type="button"
                disabled={installing}
                onClick={() => void onInstall(query.trim())}
                className="mt-3 rounded-[8px] px-4 py-1.5 text-[12px] font-semibold cursor-pointer"
                style={{ backgroundColor: palette.accent, color: palette.onAccent }}
              >
                Install {query.trim()}
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function WinInstalledWebApp({
  app,
  palette,
}: {
  app: InstalledCustomApp;
  palette: WinOsPalette;
}) {
  if (app.html) {
    return (
      <iframe
        srcDoc={app.html}
        title={app.label}
        sandbox="allow-scripts allow-forms allow-downloads allow-popups"
        className="h-full w-full border-0 bg-[#181a20]"
      />
    );
  }
  const src = app.url
    ? withBasePath(`/api/linux-browser?url=${encodeURIComponent(app.url)}`)
    : withBasePath(`/api/linux-browser?q=${encodeURIComponent(app.label)}`);
  const extHref = app.url && isSafeExternalHttpUrl(app.url) ? app.url : null;

  return (
    <div className="flex h-full flex-col" style={{ backgroundColor: palette.windowBg }}>
      <div
        className="flex h-9 shrink-0 items-center gap-2 px-3"
        style={{
          backgroundColor: palette.windowTitleBar,
          borderBottom: `1px solid ${palette.windowStroke}`,
        }}
      >
        <Globe className="size-3.5 shrink-0" style={{ color: palette.accent }} />
        <span className="min-w-0 flex-1 truncate text-[11.5px]" style={{ color: palette.textSecondary }}>
          {app.url || app.label}
        </span>
        {extHref && (
          <a
            href={extHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium hover:bg-white/10"
            style={{ color: palette.accent }}
          >
            <ExternalLink className="size-3" />
            Open
          </a>
        )}
      </div>
      <iframe
        src={src}
        title={app.label}
        sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-downloads allow-modals allow-presentation"
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen"
        className="flex-1 w-full border-0 bg-[#202124]"
      />
    </div>
  );
}
