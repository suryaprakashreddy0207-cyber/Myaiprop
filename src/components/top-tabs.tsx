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
  AudioLines,
} from "lucide-react";
import { useVoiceCursor } from "@/components/voice-cursor-operator";
import {
  MAX_PLAN_CREDITS,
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
  const { active: voiceCursorActive, toggle: toggleVoiceCursor } = useVoiceCursor();
  const [credits, setCredits] = useState<number>(MAX_PLAN_CREDITS);
  const [isPro, setIsPro] = useState<boolean>(false);
  const [customTabs, setCustomTabs] = useState<CustomTabItem[]>(() => {
    return loadCustomAIConfig().tabs.filter((t) => t.enabled && t.id !== "agent" && t.path !== "/agent" && t.id !== "plugins" && t.id !== "paper" && t.id !== "voice" && t.id !== "cowork" && t.path !== "/cowork");
  });

  const refreshStatus = () => {
    setCredits(getUserCredits());
    setIsPro(hasProSubscription());
    setCustomTabs(loadCustomAIConfig().tabs.filter((t) => t.enabled && t.id !== "agent" && t.path !== "/agent" && t.id !== "plugins" && t.id !== "paper" && t.id !== "voice" && t.id !== "cowork" && t.path !== "/cowork"));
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
    <nav className="scrollbar-none flex shrink-0 items-center justify-between gap-2 overflow-x-auto border-b border-white/[0.08] px-3.5 py-2 bg-[#141414]">
      <div className="flex shrink-0 items-center gap-2">
        <Link
          to="/build"
          className="flex shrink-0 items-center gap-2.5 pr-3 border-r border-white/[0.08] group hover:opacity-90 transition"
        >
          <img
            src={withBasePath("/logo.png")}
            alt="MyGen Logo"
            className="size-8.5 object-cover rounded-xl ring-1 ring-white/15 group-hover:scale-105 transition"
          />
          <span className="text-sm font-bold text-white tracking-wide font-sans hidden sm:inline">
            MyGen
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-1">
          {customTabs.map((t) => {
            const Icon = ICON_MAP[t.iconName] || MessageSquare;
            return (
              <Link
                key={t.id}
                to={t.path as any}
                className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-neutral-400 transition hover:text-white hover:bg-white/[0.06]"
                activeProps={{
                  className:
                    "bg-white !text-neutral-950 font-semibold shadow-sm hover:bg-neutral-200",
                }}
              >
                <Icon className="size-3.5" />
                <span>{t.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 pr-1">
        <button
          type="button"
          onClick={toggleVoiceCursor}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition whitespace-nowrap cursor-pointer ${
            voiceCursorActive
              ? "border-sky-400/45 bg-sky-500/20 text-sky-200"
              : "border-white/[0.1] bg-white/[0.04] text-neutral-300 hover:bg-white/[0.08] hover:text-white"
          }`}
          title="Activate Voice Assistant & Live Cursor"
          aria-pressed={voiceCursorActive}
        >
          <AudioLines className="size-3.5 shrink-0 text-sky-400" />
          <span className="hidden sm:inline">{voiceCursorActive ? "Listening" : "Voice Assistant"}</span>
        </button>
        <Link
          to="/download"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white transition whitespace-nowrap"
          title="Download MyGen app"
        >
          <span>Download</span>
        </Link>
        <div
          className="flex shrink-0 items-center gap-1.5 text-xs text-neutral-400 tabular-nums whitespace-nowrap"
          title="Plan credits: max 100, uses 1 credit per active minute"
        >
          <span className={credits <= 15 ? "font-semibold text-amber-400" : "font-semibold text-neutral-200"}>
            {credits}
          </span>
          <span className="text-neutral-500">/ 100 credits</span>
        </div>
      </div>
    </nav>
  );
}
