import React, { useState, useEffect, useMemo } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Plus,
  MoreHorizontal,
  Search,
  Share2,
  Settings,
  ArrowRight,
  Check,
  Sparkles,
  Lock,
  Trash2,
  Zap,
  ShieldCheck,
} from "lucide-react";
import { ALL_PLUGINS, PluginItem } from "@/lib/plugins-data";
import { PluginIcon } from "@/components/plugin-icon";
import { PluginConnectModal } from "@/components/plugin-connect-modal";
import { PluginsDashboard } from "@/components/plugins-dashboard";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/plugins")({
  head: () => ({
    meta: [
      { title: "Plugins & Extensions Store — My AI Pro" },
      {
        name: "description",
        content:
          "Connect 25+ real plugins to My AI Pro including Canva, GitHub, Gmail, Stripe, Google Drive, Notion, Sonos, Spotify and more.",
      },
    ],
  }),
  component: PluginsPage,
});

const STORAGE_KEY = "myaipro_installed_plugins";

export function PluginsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedPlugin, setSelectedPlugin] = useState<PluginItem | null>(null);
  const [connectModalPlugin, setConnectModalPlugin] = useState<PluginItem | null>(null);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"oauth" | "store">("oauth");

  const [installedMap, setInstalledMap] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // fallback
    }
    // Default initial installed matching user screenshots
    const defaults: Record<string, boolean> = {
      github: true,
      "wolfram-alpha": true,
      zapier: true,
      slack: true,
      notion: true,
      spotify: true,
      canva: true,
    };
    return defaults;
  });

  const [activeMenuPluginId, setActiveMenuPluginId] = useState<string | null>(null);

  // Save to localStorage
  const saveInstalled = (next: Record<string, boolean>) => {
    setInstalledMap(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleInstallToggle = (plugin: PluginItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const isCurrentlyInstalled = Boolean(installedMap[plugin.id]);
    const next = { ...installedMap, [plugin.id]: !isCurrentlyInstalled };
    saveInstalled(next);
    if (!isCurrentlyInstalled) {
      toast.success(`${plugin.name} plugin installed! You can now configure connection settings.`);
      setConnectModalPlugin(plugin);
      setConnectModalOpen(true);
    } else {
      toast.info(`${plugin.name} plugin removed.`);
    }
  };

  const handleTryInChat = (promptText: string) => {
    try {
      sessionStorage.setItem("myaipro_prefill_prompt", promptText);
    } catch {
      // ignore
    }
    navigate({
      to: "/chat",
      search: { q: promptText },
    } as any);
  };

  const handleOpenSetup = (plugin: PluginItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setConnectModalPlugin(plugin);
    setConnectModalOpen(true);
  };

  const installedPlugins = useMemo(() => {
    return ALL_PLUGINS.filter((p) => installedMap[p.id]);
  }, [installedMap]);

  const filteredPlugins = useMemo(() => {
    if (!search.trim()) return ALL_PLUGINS;
    const q = search.toLowerCase();
    return ALL_PLUGINS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.developer.toLowerCase().includes(q)
    );
  }, [search]);

  // Group by category
  const popularPlugins = useMemo(
    () => filteredPlugins.filter((p) => p.category === "Popular"),
    [filteredPlugins]
  );
  const productivityPlugins = useMemo(
    () => filteredPlugins.filter((p) => p.category === "Productivity"),
    [filteredPlugins]
  );
  const newNoteworthyPlugins = useMemo(
    () => filteredPlugins.filter((p) => p.category === "New & Noteworthy"),
    [filteredPlugins]
  );
  const smallBusinessPlugins = useMemo(
    () => filteredPlugins.filter((p) => p.category === "Small Business"),
    [filteredPlugins]
  );

  // Close plugin popup menu when clicking outside
  useEffect(() => {
    const closeMenu = () => setActiveMenuPluginId(null);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, []);

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-black text-white selection:bg-blue-600 selection:text-white">
      {/* CONNECTION & LOGIN SETUP MODAL */}
      {connectModalPlugin && (
        <PluginConnectModal
          plugin={connectModalPlugin}
          isOpen={connectModalOpen}
          onClose={() => setConnectModalOpen(false)}
          onConnectionChange={(pluginId, isConnected) => {
            if (isConnected && !installedMap[pluginId]) {
              saveInstalled({ ...installedMap, [pluginId]: true });
            }
          }}
        />
      )}

      {/* DETAIL VIEW MODAL / SCREEN (Matches Screenshot 3 & 4) */}
      {selectedPlugin ? (
        <div className="flex min-h-screen flex-col bg-black">
          {/* Header */}
          <div className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-black/95 backdrop-blur-md">
            <button
              onClick={() => setSelectedPlugin(null)}
              className="flex size-10 items-center justify-center rounded-full bg-neutral-900 text-neutral-300 hover:text-white hover:bg-neutral-800 transition active:scale-95 cursor-pointer"
              aria-label="Back to plugins catalog"
            >
              <ArrowLeft className="size-5" />
            </button>
            <h1 className="text-base font-semibold text-white">
              {selectedPlugin.name}
            </h1>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleOpenSetup(selectedPlugin)}
                className="flex size-10 items-center justify-center rounded-full bg-neutral-900 text-neutral-300 hover:text-white hover:bg-neutral-800 transition active:scale-95 cursor-pointer"
                aria-label="Configure plugin & login"
                title="Login & Connection Settings"
              >
                <Settings className="size-5" />
              </button>
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: `${selectedPlugin.name} Plugin on My AI Pro`,
                      text: selectedPlugin.fullDescription,
                      url: window.location.href,
                    }).catch(() => {});
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success("Plugin link copied to clipboard!");
                  }
                }}
                className="flex size-10 items-center justify-center rounded-full bg-neutral-900 text-neutral-300 hover:text-white hover:bg-neutral-800 transition active:scale-95 cursor-pointer"
                aria-label="Share plugin"
                title="Share plugin"
              >
                <Share2 className="size-5" />
              </button>
            </div>
          </div>

          {/* Plugin Identity */}
          <div className="px-6 pt-6 pb-4">
            <div className="flex items-start justify-between">
              <button
                type="button"
                onClick={() => handleOpenSetup(selectedPlugin)}
                className="group relative cursor-pointer"
                title="Click to open setup & connection settings"
              >
                <PluginIcon type={selectedPlugin.iconType} size="xl" className="shadow-2xl group-hover:scale-105 transition" />
                <span className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full bg-neutral-900 border border-neutral-700 text-neutral-300 shadow-md group-hover:bg-neutral-800 group-hover:text-white">
                  <Settings className="size-3.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleOpenSetup(selectedPlugin)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer border",
                  installedMap[selectedPlugin.id]
                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25"
                    : "bg-neutral-900 text-neutral-300 border-neutral-800 hover:bg-neutral-800 hover:text-white"
                )}
              >
                <span className={cn("size-2 rounded-full", installedMap[selectedPlugin.id] ? "bg-emerald-400 animate-pulse" : "bg-neutral-500")} />
                <span>{installedMap[selectedPlugin.id] ? "Connected" : "Connect & Login"}</span>
              </button>
            </div>

            <div className="mt-4">
              <h2 className="text-3xl font-extrabold tracking-tight text-white">
                {selectedPlugin.name}
              </h2>
              <p className="mt-1 text-sm text-neutral-400">
                {selectedPlugin.developer}
              </p>
            </div>
          </div>

          {/* Cards & Previews Container */}
          <div className="flex-1 px-4 pb-28">
            {selectedPlugin.detailType === "canva_preview" && selectedPlugin.canvaPreview ? (
              /* Canva Visual Card Preview (Screenshot 3) */
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#a0e4fc] to-[#60bfe0] p-4 text-neutral-900 shadow-xl">
                {/* User Prompt Bubble */}
                <div className="rounded-2xl bg-white/70 backdrop-blur-sm p-4 text-sm font-medium text-neutral-900 shadow-sm leading-relaxed mb-4">
                  {selectedPlugin.canvaPreview.userPrompt}
                </div>

                {/* Generated Content Card */}
                <div className="rounded-2xl bg-white p-3.5 shadow-md">
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {/* Burger Post 1 */}
                    <div className="flex flex-col items-center justify-between rounded-xl bg-[#fff2ea] p-2.5 border border-red-200/80 shadow-xs text-center">
                      <div className="text-[9px] font-black tracking-widest text-red-600">
                        CHOPIFY BURGER
                      </div>
                      <div className="my-2 flex size-16 items-center justify-center rounded-lg bg-gradient-to-tr from-amber-400 to-red-500 shadow-sm text-2xl">
                        🍔
                      </div>
                      <div className="text-[11px] font-black leading-tight text-red-700">
                        FLIPPIN' DELICIOUS BURGERS
                      </div>
                    </div>

                    {/* Burger Post 2 */}
                    <div className="flex flex-col items-center justify-between rounded-xl bg-[#ff2a40] p-2.5 shadow-xs text-center text-white">
                      <div className="text-[9px] font-black tracking-widest text-red-100">
                        CHOPIFY BURGER
                      </div>
                      <div className="my-2 flex size-16 items-center justify-center rounded-lg bg-black/20 shadow-sm text-2xl">
                        🔥
                      </div>
                      <div className="text-[11px] font-black leading-tight text-white">
                        THE BIG CHOPPER
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {selectedPlugin.canvaPreview.botResponse}
                  </p>
                </div>
              </div>
            ) : (
              /* GitHub, Spotify, Gmail, Stripe & All Other Plugins Prompt Card Carousel (Screenshot 4) */
              <div className="rounded-3xl bg-gradient-to-b from-[#bfe8f6] via-[#c6ecf8] to-[#99d7eb] p-4 shadow-xl">
                <div className="flex flex-col gap-3">
                  {selectedPlugin.samplePrompts.map((sp, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleTryInChat(sp.prompt)}
                      className="group flex items-center justify-between gap-3 rounded-2xl bg-[#e5f5fb]/90 hover:bg-white p-4 shadow-sm transition active:scale-[0.99] cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-neutral-800 leading-snug">
                        {sp.prompt}
                      </p>
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-neutral-700 shadow-xs group-hover:bg-neutral-900 group-hover:text-white transition">
                        <ArrowRight className="size-4" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description & Integration Details */}
            <div className="mt-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  About this plugin
                </h3>
                <button
                  onClick={() => handleOpenSetup(selectedPlugin)}
                  className="text-xs text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Settings className="size-3" />
                  <span>Configure</span>
                </button>
              </div>
              <p className="text-sm text-neutral-300 leading-relaxed">
                {selectedPlugin.fullDescription}
              </p>
            </div>
          </div>

          {/* Bottom Fixed Action Button (Screenshot 3 & 4) */}
          <div className="fixed bottom-0 left-0 right-0 z-30 p-4 bg-gradient-to-t from-black via-black/90 to-transparent">
            {installedMap[selectedPlugin.id] ? (
              <button
                type="button"
                onClick={() =>
                  handleTryInChat(
                    selectedPlugin.samplePrompts[0]?.prompt ||
                      `@${selectedPlugin.name} `
                  )
                }
                className="w-full flex items-center justify-center rounded-full bg-white py-3.5 text-base font-bold text-black shadow-2xl hover:bg-neutral-200 active:scale-98 transition cursor-pointer"
              >
                Try in chat
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleOpenSetup(selectedPlugin)}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-white py-3.5 text-base font-bold text-black shadow-2xl hover:bg-neutral-200 active:scale-98 transition cursor-pointer"
              >
                <Zap className="size-4 fill-current text-black" />
                <span>Connect & Install plugin</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* MAIN CATALOG VIEW (Matches Screenshot 1, 2, 5) */
        <div className="flex flex-1 flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-black/95 backdrop-blur-md">
            <button
              onClick={() => navigate({ to: "/chat" })}
              className="flex size-10 items-center justify-center rounded-full bg-neutral-900 text-neutral-200 hover:text-white hover:bg-neutral-800 transition active:scale-95 cursor-pointer"
              aria-label="Back to chat"
            >
              <ArrowLeft className="size-5" />
            </button>

            <div className="flex items-center rounded-full bg-neutral-900 p-0.5 border border-neutral-800 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("oauth")}
                className={cn(
                  "rounded-full px-3 py-1 font-semibold transition cursor-pointer",
                  viewMode === "oauth"
                    ? "bg-white text-black shadow-xs"
                    : "text-neutral-400 hover:text-white"
                )}
              >
                OAuth Connect
              </button>
              <button
                type="button"
                onClick={() => setViewMode("store")}
                className={cn(
                  "rounded-full px-3 py-1 font-semibold transition cursor-pointer",
                  viewMode === "store"
                    ? "bg-white text-black shadow-xs"
                    : "text-neutral-400 hover:text-white"
                )}
              >
                Store View
              </button>
            </div>

            {/* Spacer for symmetrical center */}
            <div className="size-10" />
          </header>

          {viewMode === "oauth" ? (
            <main className="flex-1 px-4 py-4 max-w-6xl mx-auto w-full pb-20">
              <PluginsDashboard
                onSelectIntegration={(item) => {
                  const found = ALL_PLUGINS.find(
                    (p) =>
                      p.id === item.id ||
                      p.name.toLowerCase() === item.name.toLowerCase()
                  );
                  if (found) {
                    setSelectedPlugin(found);
                  }
                }}
              />
            </main>
          ) : (
            <main className="flex-1 px-4 pb-28">
            {/* Installed Section (Screenshot 1) */}
            {installedPlugins.length > 0 && !search && (
              <section className="mb-6">
                <div className="flex items-center gap-1 py-2 text-sm font-bold text-neutral-200">
                  <span>Installed</span>
                  <ChevronRight className="size-4 text-neutral-400" />
                </div>
                <div className="flex items-center gap-3 overflow-x-auto py-1.5 scrollbar-none">
                  {installedPlugins.map((plugin) => (
                    <button
                      key={plugin.id}
                      onClick={() => setSelectedPlugin(plugin)}
                      className="group flex flex-col items-center gap-1 shrink-0 transition active:scale-95 cursor-pointer"
                      title={plugin.name}
                    >
                      <PluginIcon
                        type={plugin.iconType}
                        size="md"
                        className="group-hover:ring-2 group-hover:ring-neutral-400"
                      />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Popular Section (Screenshots 1 & 2) */}
            {popularPlugins.length > 0 && (
              <section className="mb-6">
                <div className="flex items-center gap-1 py-2 text-sm font-bold text-neutral-200">
                  <span>Popular</span>
                  <ChevronRight className="size-4 text-neutral-400" />
                </div>
                <div className="flex flex-col divide-y divide-neutral-900">
                  {popularPlugins.map((plugin) => (
                    <PluginRowItem
                      key={plugin.id}
                      plugin={plugin}
                      isInstalled={Boolean(installedMap[plugin.id])}
                      onSelect={() => setSelectedPlugin(plugin)}
                      onInstallToggle={(e) => handleInstallToggle(plugin, e)}
                      onOpenSetup={(e) => handleOpenSetup(plugin, e)}
                      menuOpen={activeMenuPluginId === plugin.id}
                      onToggleMenu={(e) => {
                        e.stopPropagation();
                        setActiveMenuPluginId(
                          activeMenuPluginId === plugin.id ? null : plugin.id
                        );
                      }}
                      onTryInChat={() =>
                        handleTryInChat(
                          plugin.samplePrompts[0]?.prompt || `@${plugin.name} `
                        )
                      }
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Productivity Section (Screenshot 2) */}
            {productivityPlugins.length > 0 && (
              <section className="mb-6">
                <div className="flex items-center gap-1 py-2 text-sm font-bold text-neutral-200">
                  <span>Productivity</span>
                  <ChevronRight className="size-4 text-neutral-400" />
                </div>
                <div className="flex flex-col divide-y divide-neutral-900">
                  {productivityPlugins.map((plugin) => (
                    <PluginRowItem
                      key={plugin.id}
                      plugin={plugin}
                      isInstalled={Boolean(installedMap[plugin.id])}
                      onSelect={() => setSelectedPlugin(plugin)}
                      onInstallToggle={(e) => handleInstallToggle(plugin, e)}
                      onOpenSetup={(e) => handleOpenSetup(plugin, e)}
                      menuOpen={activeMenuPluginId === plugin.id}
                      onToggleMenu={(e) => {
                        e.stopPropagation();
                        setActiveMenuPluginId(
                          activeMenuPluginId === plugin.id ? null : plugin.id
                        );
                      }}
                      onTryInChat={() =>
                        handleTryInChat(
                          plugin.samplePrompts[0]?.prompt || `@${plugin.name} `
                        )
                      }
                    />
                  ))}
                </div>
              </section>
            )}

            {/* New & Noteworthy Section (Screenshots 1 & 5) */}
            {newNoteworthyPlugins.length > 0 && (
              <section className="mb-6">
                <div className="flex items-center gap-1 py-2 text-sm font-bold text-neutral-200">
                  <span>New & Noteworthy</span>
                  <ChevronRight className="size-4 text-neutral-400" />
                </div>
                <div className="flex flex-col divide-y divide-neutral-900">
                  {newNoteworthyPlugins.map((plugin) => (
                    <PluginRowItem
                      key={plugin.id}
                      plugin={plugin}
                      isInstalled={Boolean(installedMap[plugin.id])}
                      onSelect={() => setSelectedPlugin(plugin)}
                      onInstallToggle={(e) => handleInstallToggle(plugin, e)}
                      onOpenSetup={(e) => handleOpenSetup(plugin, e)}
                      menuOpen={activeMenuPluginId === plugin.id}
                      onToggleMenu={(e) => {
                        e.stopPropagation();
                        setActiveMenuPluginId(
                          activeMenuPluginId === plugin.id ? null : plugin.id
                        );
                      }}
                      onTryInChat={() =>
                        handleTryInChat(
                          plugin.samplePrompts[0]?.prompt || `@${plugin.name} `
                        )
                      }
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Small Business Section (Screenshot 5) */}
            {smallBusinessPlugins.length > 0 && (
              <section className="mb-6">
                <div className="flex items-center gap-1 py-2 text-sm font-bold text-neutral-200">
                  <span>Small Business</span>
                  <ChevronRight className="size-4 text-neutral-400" />
                </div>
                <div className="flex flex-col divide-y divide-neutral-900">
                  {smallBusinessPlugins.map((plugin) => (
                    <PluginRowItem
                      key={plugin.id}
                      plugin={plugin}
                      isInstalled={Boolean(installedMap[plugin.id])}
                      onSelect={() => setSelectedPlugin(plugin)}
                      onInstallToggle={(e) => handleInstallToggle(plugin, e)}
                      onOpenSetup={(e) => handleOpenSetup(plugin, e)}
                      menuOpen={activeMenuPluginId === plugin.id}
                      onToggleMenu={(e) => {
                        e.stopPropagation();
                        setActiveMenuPluginId(
                          activeMenuPluginId === plugin.id ? null : plugin.id
                        );
                      }}
                      onTryInChat={() =>
                        handleTryInChat(
                          plugin.samplePrompts[0]?.prompt || `@${plugin.name} `
                        )
                      }
                    />
                  ))}
                </div>
              </section>
            )}

            {filteredPlugins.length === 0 && (
              <div className="py-16 text-center">
                <Search className="mx-auto size-8 text-neutral-600 mb-2" />
                <p className="text-sm font-semibold text-neutral-400">
                  No plugins found for "{search}"
                </p>
                <button
                  onClick={() => setSearch("")}
                  className="mt-2 text-xs font-medium text-blue-400 underline"
                >
                  Clear search
                </button>
              </div>
            )}
          </main>
          )}

          {/* Sticky Bottom Search Bar (Only in Store View) */}
          {viewMode === "store" && (
            <div className="fixed bottom-0 left-0 right-0 z-30 p-4 bg-gradient-to-t from-black via-black/95 to-transparent">
              <div className="relative mx-auto max-w-xl">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-neutral-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search plugins"
                  className="w-full rounded-full bg-[#1c1c1e] py-3.5 pl-11 pr-4 text-sm text-white placeholder-neutral-500 shadow-2xl focus:outline-hidden focus:ring-1 focus:ring-neutral-400 transition"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-white"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface PluginRowItemProps {
  plugin: PluginItem;
  isInstalled: boolean;
  menuOpen: boolean;
  onSelect: () => void;
  onInstallToggle: (e: React.MouseEvent) => void;
  onOpenSetup: (e: React.MouseEvent) => void;
  onToggleMenu: (e: React.MouseEvent) => void;
  onTryInChat: () => void;
}

function PluginRowItem({
  plugin,
  isInstalled,
  menuOpen,
  onSelect,
  onInstallToggle,
  onOpenSetup,
  onToggleMenu,
  onTryInChat,
}: PluginRowItemProps) {
  return (
    <div
      onClick={onSelect}
      className="group relative flex items-center justify-between py-3.5 transition hover:bg-neutral-900/40 rounded-xl px-2 cursor-pointer"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <PluginIcon type={plugin.iconType} size="md" />
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-white tracking-tight truncate">
            {plugin.name}
          </h4>
          <p className="text-xs text-neutral-400 truncate max-w-xs sm:max-w-md">
            {plugin.shortDescription}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0 relative">
        {isInstalled ? (
          /* Installed: matches `...` button from Screenshot 1 */
          <div className="relative">
            <button
              type="button"
              onClick={onToggleMenu}
              className="flex size-9 items-center justify-center rounded-full text-neutral-300 hover:bg-neutral-800 hover:text-white transition active:scale-90 cursor-pointer"
              aria-label="Plugin options"
            >
              <MoreHorizontal className="size-5" />
            </button>

            {menuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full mt-1 w-48 rounded-xl border border-neutral-800 bg-[#141416] p-1 shadow-2xl z-40 animate-in fade-in zoom-in-95 duration-100"
              >
                <button
                  type="button"
                  onClick={onTryInChat}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-neutral-200 hover:bg-neutral-800 hover:text-white text-left cursor-pointer"
                >
                  <ArrowRight className="size-3.5 text-blue-400" />
                  <span>Try in chat</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSetup}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-neutral-200 hover:bg-neutral-800 hover:text-white text-left cursor-pointer"
                >
                  <Settings className="size-3.5 text-cyan-400" />
                  <span>Setup & Login</span>
                </button>
                <button
                  type="button"
                  onClick={onSelect}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-neutral-200 hover:bg-neutral-800 hover:text-white text-left cursor-pointer"
                >
                  <Sparkles className="size-3.5 text-neutral-400" />
                  <span>View details</span>
                </button>
                <div className="my-1 border-t border-neutral-800" />
                <button
                  type="button"
                  onClick={onInstallToggle}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-red-400 hover:bg-red-500/10 text-left cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  <span>Uninstall</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Not installed: matches `+` button from Screenshot 1, 2, 5 */
          <button
            type="button"
            onClick={onInstallToggle}
            className="flex size-9 items-center justify-center rounded-full text-neutral-300 hover:bg-neutral-800 hover:text-white transition active:scale-90 cursor-pointer"
            aria-label={`Install and connect ${plugin.name}`}
            title={`Install and connect ${plugin.name}`}
          >
            <Plus className="size-5" />
          </button>
        )}
      </div>
    </div>
  );
}
