import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { withBasePath } from "@/lib/base-path";
import {
  MessageSquare,
  Folder,
  Plug,
  Blocks,
  Telescope,
  Bot,
  FileText,
  Film,
  Mic,
} from "lucide-react";
import {
  getUserCredits,
  hasProSubscription,
} from "@/lib/subscription";
import {
  loadCustomAIConfig,
  type CustomTabItem,
} from "@/lib/custom-ai-theme";

const ICON_MAP: Record<string, any> = {
  MessageSquare,
  FileText,
  Folder,
  Plug,
  Blocks,
  Telescope,
  Bot,
  Film,
  Mic,
  voice: Mic,
  voices: Mic,
};

export function TopTabs() {
  const [credits, setCredits] = useState<number>(5);
  const [isPro, setIsPro] = useState<boolean>(false);
  const [customTabs, setCustomTabs] = useState<CustomTabItem[]>(() => {
    return loadCustomAIConfig().tabs.filter((t) => t.enabled && t.id !== "plugins" && t.id !== "paper" && t.id !== "voice" && t.id !== "cowork" && t.path !== "/cowork");
  });

  const refreshStatus = () => {
    setCredits(getUserCredits());
    setIsPro(hasProSubscription());
    setCustomTabs(loadCustomAIConfig().tabs.filter((t) => t.enabled && t.id !== "plugins" && t.id !== "paper" && t.id !== "voice" && t.id !== "cowork" && t.path !== "/cowork"));
  };

  useEffect(() => {
    refreshStatus();
    const handleCredits = () => refreshStatus();
    const handleSub = () => refreshStatus();
    const handleConfig = () => refreshStatus();

    window.addEventListener("myaipro_credits_updated", handleCredits);
    window.addEventListener("myaipro_subscription_updated", handleSub);
    window.addEventListener("myaipro_custom_config_updated", handleConfig);

    return () => {
      window.removeEventListener("myaipro_credits_updated", handleCredits);
      window.removeEventListener("myaipro_subscription_updated", handleSub);
      window.removeEventListener("myaipro_custom_config_updated", handleConfig);
    };
  }, []);

  return (
    <nav className="scrollbar-none flex shrink-0 items-center justify-between gap-2 overflow-x-auto border-b border-blue-900/30 px-3.5 py-2 bg-[#060c1d]">
      <div className="flex shrink-0 items-center gap-2">
        <Link
          to="/build"
          className="flex shrink-0 items-center gap-2.5 pr-3 border-r border-blue-800/40 group hover:opacity-90 transition"
        >
          <img
            src={withBasePath("/logo.png")}
            alt="My AI Pro Logo"
            className="size-8.5 object-cover rounded-xl shadow-md shadow-orange-500/30 group-hover:scale-105 transition"
          />
          <span className="text-sm font-bold text-white tracking-wide font-sans hidden sm:inline">
            My AI <span className="text-amber-400">Pro</span>
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-1">
          {customTabs.map((t) => {
            const Icon = ICON_MAP[t.iconName] || MessageSquare;
            return (
              <Link
                key={t.id}
                to={t.path as any}
                className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-blue-300/70 transition hover:text-white hover:bg-blue-600/20"
                activeProps={{
                  className:
                    "bg-gradient-to-r from-blue-600 to-indigo-600 !text-white shadow-sm shadow-blue-500/30 hover:bg-blue-500",
                }}
              >
                <Icon className="size-3.5" />
                <span>{t.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

    </nav>
  );
}
