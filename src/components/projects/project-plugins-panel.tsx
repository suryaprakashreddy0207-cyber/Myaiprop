import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Check,
  ExternalLink,
  Film,
  FolderOpen,
  Plug,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ALL_PLUGINS, type PluginItem } from "@/lib/plugins-data";
import { PluginIcon } from "@/components/plugin-icon";
import { openGooglePicker, type PickedGoogleFile } from "@/lib/google-picker";
import { addSourceToProject, type ProjectSource } from "@/lib/projects-store";
import { cn } from "@/lib/utils";

const GLOBAL_STORAGE_KEY = "myaipro_installed_plugins";

const DEFAULT_PROJECT_PLUGINS: Record<string, boolean> = {
  "google-drive": true,
  notion: true,
  slack: true,
  canva: true,
  "myai-video": true,
  runway: true,
  "luma-video": false,
  "kling-video": false,
  github: true,
  gmail: true,
};

const FEATURED_PLUGIN_IDS = [
  "google-drive",
  "notion",
  "slack",
  "canva",
  "myai-video",
  "runway",
  "luma-video",
  "kling-video",
];

const VIDEO_AI_IDS = new Set(["myai-video", "runway", "luma-video", "kling-video"]);
const WORKSPACE_IDS = new Set([
  "google-drive",
  "notion",
  "slack",
  "gmail",
  "google-calendar",
  "github",
]);
const DESIGN_VIDEO_IDS = new Set([
  "canva",
  "figma",
  "myai-video",
  "runway",
  "luma-video",
  "kling-video",
]);

type FilterKey = "all" | "workspace" | "design_video" | "productivity" | "connected";

function getStorageKey(projectId?: string) {
  return projectId ? `myaipro_project_plugins_${projectId}` : GLOBAL_STORAGE_KEY;
}

export function getConnectedPluginsCount(projectId?: string): number {
  if (typeof window === "undefined") return 6;
  try {
    const raw =
      localStorage.getItem(getStorageKey(projectId)) ||
      localStorage.getItem(GLOBAL_STORAGE_KEY);
    if (!raw) return Object.values(DEFAULT_PROJECT_PLUGINS).filter(Boolean).length;
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    return Object.values(parsed).filter(Boolean).length;
  } catch {
    return 6;
  }
}

interface ProjectPluginsPanelProps {
  projectId?: string;
  projectTitle?: string;
  onUsePluginPrompt?: (promptText: string) => void;
  onSourceAdded?: (source: ProjectSource) => void;
  onConnectionsUpdated?: () => void;
  onClose?: () => void;
}

export function ProjectPluginsPanel({
  projectId,
  projectTitle,
  onUsePluginPrompt,
  onSourceAdded,
  onConnectionsUpdated,
  onClose,
}: ProjectPluginsPanelProps) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [pickingDrive, setPickingDrive] = useState(false);

  const [connectedMap, setConnectedMap] = useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined") return DEFAULT_PROJECT_PLUGINS;
    try {
      const projRaw = projectId ? localStorage.getItem(getStorageKey(projectId)) : null;
      const globalRaw = localStorage.getItem(GLOBAL_STORAGE_KEY);
      const parsed = projRaw
        ? JSON.parse(projRaw)
        : globalRaw
          ? { ...DEFAULT_PROJECT_PLUGINS, ...JSON.parse(globalRaw) }
          : DEFAULT_PROJECT_PLUGINS;
      return { ...DEFAULT_PROJECT_PLUGINS, ...parsed };
    } catch {
      return DEFAULT_PROJECT_PLUGINS;
    }
  });

  const onConnectionsUpdatedRef = useRef(onConnectionsUpdated);
  onConnectionsUpdatedRef.current = onConnectionsUpdated;

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(getStorageKey(projectId), JSON.stringify(connectedMap));
      localStorage.setItem(GLOBAL_STORAGE_KEY, JSON.stringify(connectedMap));
      onConnectionsUpdatedRef.current?.();
    } catch {
      // ignore storage errors
    }
  }, [connectedMap, projectId]);

  const orderedPlugins = useMemo(() => {
    const rank = (id: string) => {
      const idx = FEATURED_PLUGIN_IDS.indexOf(id);
      return idx === -1 ? 999 : idx;
    };
    return [...ALL_PLUGINS].sort((a, b) => rank(a.id) - rank(b.id));
  }, []);

  const visiblePlugins = useMemo(() => {
    let list = orderedPlugins;
    if (activeFilter === "workspace") {
      list = list.filter((p) => WORKSPACE_IDS.has(p.id));
    } else if (activeFilter === "design_video") {
      list = list.filter((p) => DESIGN_VIDEO_IDS.has(p.id));
    } else if (activeFilter === "productivity") {
      list = list.filter((p) => p.category === "Productivity" || p.id === "notion" || p.id === "slack");
    } else if (activeFilter === "connected") {
      list = list.filter((p) => Boolean(connectedMap[p.id]));
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.fullDescription.toLowerCase().includes(q) ||
          p.developer.toLowerCase().includes(q),
      );
    }
    return list;
  }, [orderedPlugins, activeFilter, search, connectedMap]);

  const connectedCount = useMemo(
    () => ALL_PLUGINS.filter((p) => Boolean(connectedMap[p.id])).length,
    [connectedMap],
  );

  function togglePlugin(plugin: PluginItem) {
    const nextState = !connectedMap[plugin.id];
    setConnectedMap((prev) => ({ ...prev, [plugin.id]: nextState }));
    if (nextState) {
      toast.success(
        `${plugin.name} connected${projectTitle ? ` to "${projectTitle}"` : ""}!`,
      );
    } else {
      toast.info(`${plugin.name} disconnected.`);
    }
  }

  async function handlePickGoogleDrive() {
    setPickingDrive(true);
    try {
      toast.info("Opening Google Drive Picker...");
      await openGooglePicker({
        onPicked: async (file: PickedGoogleFile) => {
          if (projectId && onSourceAdded) {
            const added = await addSourceToProject(projectId, {
              type: "drive",
              title: file.name,
              mimeType: file.mimeType,
              link: file.url,
              snippet: `Google Drive document attached via Project Plugins: ${file.name} (${file.url})`,
            });
            onSourceAdded(added);
            toast.success(`Added "${file.name}" from Google Drive to project sources!`);
          } else if (onUsePluginPrompt) {
            onUsePluginPrompt(
              `@GoogleDrive Analyze and summarize "${file.name}" (${file.url}) for this project.`,
            );
          } else {
            toast.success(`Selected "${file.name}" from Google Drive.`);
          }
          onClose?.();
        },
        onCancel: () => {
          toast.info("Google Drive picker cancelled.");
        },
      });
    } catch (err: any) {
      toast.error(err?.message || "Could not open Google Drive Picker");
    } finally {
      setPickingDrive(false);
    }
  }

  function handleRunPlugin(plugin: PluginItem) {
    if (!connectedMap[plugin.id]) {
      setConnectedMap((prev) => ({ ...prev, [plugin.id]: true }));
    }
    const defaultPrompt =
      plugin.samplePrompts[0]?.prompt ||
      `@${plugin.name.replace(/\s+/g, "")} Assist with "${projectTitle || "this project"}"`;

    if (onUsePluginPrompt) {
      onUsePluginPrompt(defaultPrompt);
      onClose?.();
      toast.success(`Running ${plugin.name} in project`);
      return;
    }

    if (VIDEO_AI_IDS.has(plugin.id)) {
      onClose?.();
      navigate({ to: "/video" });
      return;
    }

    try {
      sessionStorage.setItem("myaipro_prefill_prompt", defaultPrompt);
    } catch {
      // ignore
    }
    onClose?.();
    navigate({ to: "/chat" });
  }

  const filterTabs: { id: FilterKey; label: string }[] = [
    { id: "all", label: "All Plugins" },
    { id: "workspace", label: "Drive, Notion & Slack" },
    { id: "design_video", label: "Canva & Video AI" },
    { id: "productivity", label: "Productivity" },
    { id: "connected", label: `Connected (${connectedCount})` },
  ];

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Header summary & Quick Video Studio launch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.1] bg-[#1b1b1b] p-4 shadow-sm">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Plug className="size-4 text-neutral-300 shrink-0" />
            <h3 className="text-sm font-semibold text-white">
              {projectTitle ? `Plugins for "${projectTitle}"` : "Project Plugins & AI Tools"}
            </h3>
            <span className="rounded-md bg-[#242424] border border-white/[0.1] px-2 py-0.5 text-[11px] font-semibold text-neutral-300 tabular-nums whitespace-nowrap">
              {connectedCount} active
            </span>
          </div>
          <p className="mt-1 text-xs text-neutral-400">
            Connect Google Drive, Notion, Slack, Canva, and AI Video Generation tools directly to your projects.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose?.();
            navigate({ to: "/video" });
          }}
          className="flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 shadow-sm transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <Film className="size-3.5" />
          <span>Open Video AI Studio</span>
        </button>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col gap-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-2.5 size-4 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Google Drive, Notion, Slack, Canva, Video AI…"
            className="w-full rounded-xl border border-white/[0.1] bg-[#1b1b1b] py-2 pl-10 pr-4 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30 transition"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0",
                activeFilter === tab.id
                  ? "bg-white text-neutral-950 shadow-xs"
                  : "bg-[#1b1b1b] text-neutral-400 border border-white/[0.08] hover:text-white",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Plugin Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {visiblePlugins.map((plugin) => {
          const isConnected = Boolean(connectedMap[plugin.id]);
          const isVideoTool = VIDEO_AI_IDS.has(plugin.id);
          const isDrive = plugin.id === "google-drive";

          return (
            <div
              key={plugin.id}
              className={cn(
                "flex flex-col justify-between gap-3 rounded-2xl border p-4 transition",
                isConnected
                  ? "border-white/[0.16] bg-[#1b1b1b]"
                  : "border-white/[0.08] bg-[#1b1b1b]/80 hover:border-white/[0.16]",
              )}
            >
              <div className="flex items-start gap-3">
                <PluginIcon type={plugin.iconType} size="md" className="rounded-xl shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="truncate text-sm font-semibold text-white">{plugin.name}</h4>
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap shrink-0",
                        isConnected
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-[#242424] text-neutral-300 border border-white/[0.08]",
                      )}
                    >
                      {isConnected ? "Connected" : isVideoTool ? "Video AI" : plugin.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-0.5">{plugin.developer}</p>
                  <p className="text-xs text-neutral-300 mt-1.5 line-clamp-2 leading-relaxed">
                    {plugin.shortDescription} — {plugin.fullDescription}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  {isDrive && (
                    <button
                      type="button"
                      disabled={pickingDrive}
                      onClick={handlePickGoogleDrive}
                      className="flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#242424] hover:bg-[#2a2a2a] px-2.5 py-1.5 text-[11px] font-semibold text-neutral-200 transition cursor-pointer whitespace-nowrap"
                    >
                      <FolderOpen className="size-3.5 text-neutral-300" />
                      <span>{pickingDrive ? "Opening…" : "Pick Drive File"}</span>
                    </button>
                  )}

                  {isVideoTool && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        navigate({ to: "/video" });
                      }}
                      className="flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#242424] hover:bg-[#2a2a2a] px-2.5 py-1.5 text-[11px] font-semibold text-neutral-200 transition cursor-pointer whitespace-nowrap"
                    >
                      <ExternalLink className="size-3" />
                      <span>Launch Studio</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRunPlugin(plugin)}
                    className="flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#141414] hover:bg-[#242424] px-2.5 py-1.5 text-[11px] font-semibold text-neutral-200 hover:text-white transition cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="size-3 text-neutral-300" />
                    <span>{onUsePluginPrompt ? "Use in Project" : "Try Tool"}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => togglePlugin(plugin)}
                  className={cn(
                    "flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap shrink-0",
                    isConnected
                      ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/35 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/35"
                      : "bg-white hover:bg-neutral-200 text-neutral-950 shadow-xs",
                  )}
                >
                  {isConnected && <Check className="size-3" />}
                  <span>{isConnected ? "Connected" : "Connect"}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {visiblePlugins.length === 0 && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#1b1b1b] p-8 text-center">
          <p className="text-sm font-medium text-white">No plugins matched "{search}"</p>
          <p className="mt-1 text-xs text-neutral-400">
            Try searching for Google Drive, Notion, Slack, Canva, Runway, or Video Studio.
          </p>
        </div>
      )}
    </div>
  );
}

interface ProjectPluginsModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId?: string;
  projectTitle?: string;
  onUsePluginPrompt?: (promptText: string) => void;
  onSourceAdded?: (source: ProjectSource) => void;
  onConnectionsUpdated?: () => void;
}

export function ProjectPluginsModal({
  isOpen,
  onClose,
  projectId,
  projectTitle,
  onUsePluginPrompt,
  onSourceAdded,
  onConnectionsUpdated,
}: ProjectPluginsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-md">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/[0.12] bg-[#141414] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#1b1b1b] px-5 py-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-neutral-200">
              <Plug className="size-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Project Plugins &amp; AI Video Tools</h2>
              <p className="text-[11px] text-neutral-400">
                Google Drive · Notion · Slack · Canva · Video Generation Tools
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-neutral-400 hover:bg-[#242424] hover:text-white transition cursor-pointer"
            aria-label="Close plugins"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <ProjectPluginsPanel
            projectId={projectId}
            projectTitle={projectTitle}
            onUsePluginPrompt={onUsePluginPrompt}
            onSourceAdded={onSourceAdded}
            onConnectionsUpdated={onConnectionsUpdated}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
}
