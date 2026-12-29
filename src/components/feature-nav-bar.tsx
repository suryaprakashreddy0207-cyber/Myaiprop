import React, { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Code2,
  Telescope,
  MessageSquare,
  Plug,
  Folder,
  Monitor,
  Bot,
  Film,
  Blocks,
  FileText,
  Mic,
  AudioLines,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { loadCustomAIConfig, type CustomTabItem } from "@/lib/custom-ai-theme";
import { PWAInstallButton } from "@/components/pwa-install-card";
import { useVoiceCursor } from "@/components/voice-cursor-operator";

export type FeatureTabId =
  | "build"
  | "paper"
  | "research"
  | "chat"
  | "plugins"
  | "projects"
  | "cowork"
  | "imagination"
  | "video"
  | "voice";

export interface FeatureNavBarProps {
  activeTab: FeatureTabId | string;
  className?: string;
  variant?: "top" | "inline";
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  chat: MessageSquare,
  paper: FileText,
  projects: Folder,
  plugins: Plug,
  build: Blocks,
  research: Telescope,
  cowork: Bot,
  imagination: Film,
  video: Film,
  voice: Mic,
  voices: Mic,
};

export function FeatureNavBar({
  activeTab,
  className,
  variant = "top",
}: FeatureNavBarProps) {
  const navigate = useNavigate();
  const { active: voiceCursorActive, toggle: toggleVoiceCursor } = useVoiceCursor();
  const [tabs, setTabs] = useState<CustomTabItem[]>(() => {
    return loadCustomAIConfig().tabs.filter((t) => t.enabled && t.id !== "agent" && t.path !== "/agent" && t.id !== "plugins" && t.id !== "paper" && t.id !== "voice" && t.id !== "cowork" && t.path !== "/cowork");
  });

  useEffect(() => {
    const handleUpdate = () => {
      setTabs(loadCustomAIConfig().tabs.filter((t) => t.enabled && t.id !== "agent" && t.path !== "/agent" && t.id !== "plugins" && t.id !== "paper" && t.id !== "voice" && t.id !== "cowork" && t.path !== "/cowork"));
    };
    window.addEventListener("myaipro_custom_config_updated", handleUpdate);
    return () => window.removeEventListener("myaipro_custom_config_updated", handleUpdate);
  }, []);

  return (
    <div
      className={cn(
        "w-full max-w-full px-2 sm:px-4",
        variant === "top" ? "py-2" : "py-1.5",
        className,
      )}
    >
      <div className="relative mx-auto flex max-w-4xl items-center gap-2 rounded-full bg-[#1b1b1b]/95 border border-white/[0.1] p-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.55)] backdrop-blur-2xl">
        <div className="flex flex-1 min-w-0 items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth px-1">
          {tabs.map((item) => {
            const isActive = activeTab === item.id || activeTab === item.path;
            const Icon = ICON_MAP[item.id] || MessageSquare;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (!isActive) {
                    navigate({ to: item.path as any });
                  }
                }}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer select-none",
                  isActive
                    ? "bg-white text-neutral-950 shadow-sm"
                    : "text-neutral-400 hover:text-white hover:bg-white/[0.06] active:scale-95",
                )}
                title={`Switch to ${item.label}`}
              >
                <Icon
                  className={cn(
                    "size-3.5 shrink-0 transition-colors",
                    isActive ? "text-neutral-950" : "text-neutral-400",
                  )}
                />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={toggleVoiceCursor}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap",
            voiceCursorActive
              ? "border-sky-400/45 bg-sky-500/20 text-sky-200"
              : "border-white/[0.1] bg-white/[0.04] text-neutral-300 hover:bg-white/[0.08] hover:text-white",
          )}
          title="Activate Voice Assistant & Live Cursor"
          aria-pressed={voiceCursorActive}
        >
          <AudioLines className="size-3.5 shrink-0 text-sky-400" />
          <span className="hidden sm:inline">{voiceCursorActive ? "Listening" : "Voice Assistant"}</span>
        </button>
        <PWAInstallButton />
      </div>
    </div>
  );
}
