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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { loadCustomAIConfig, type CustomTabItem } from "@/lib/custom-ai-theme";

export type FeatureTabId =
  | "build"
  | "paper"
  | "research"
  | "chat"
  | "plugins"
  | "projects"
  | "cowork"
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
  const [tabs, setTabs] = useState<CustomTabItem[]>(() => {
    return loadCustomAIConfig().tabs.filter((t) => t.enabled && t.id !== "plugins" && t.id !== "paper" && t.id !== "voice" && t.id !== "cowork" && t.path !== "/cowork");
  });

  useEffect(() => {
    const handleUpdate = () => {
      setTabs(loadCustomAIConfig().tabs.filter((t) => t.enabled && t.id !== "plugins" && t.id !== "paper" && t.id !== "voice" && t.id !== "cowork" && t.path !== "/cowork"));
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
      <div className="relative mx-auto flex max-w-3xl items-center rounded-full bg-[#081126]/90 border border-blue-500/25 p-1.5 shadow-[0_4px_24px_rgba(0,0,0,0.6),0_0_20px_rgba(37,99,235,0.2)] backdrop-blur-2xl">
        <div className="flex w-full items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth px-1">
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
                    ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-[0_0_18px_rgba(56,189,248,0.5)] ring-1 ring-cyan-400/80 scale-[1.02]"
                    : "text-blue-200/75 hover:text-white hover:bg-white/10 active:scale-95",
                )}
                title={`Switch to ${item.label}`}
              >
                <Icon
                  className={cn(
                    "size-3.5 shrink-0 transition-colors",
                    isActive ? "text-white" : "text-blue-300/80 group-hover:text-white",
                  )}
                />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
