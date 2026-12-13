import React, { useState, useEffect } from "react";
import {
  X,
  Sparkles,
  Palette,
  LayoutGrid,
  Cpu,
  Check,
  RotateCcw,
  Sliders,
  Film,
  Image as ImageIcon,
  MessageSquare,
  FileText,
  Folder,
  Plug,
  Blocks,
  Telescope,
  Bot,
  Mic,
  Laptop,
  CheckCircle2,
} from "lucide-react";
import {
  loadCustomAIConfig,
  saveCustomAIConfig,
  THEME_PALETTES,
  DEFAULT_TABS,
  type CustomAIConfig,
  type CustomTabItem,
} from "@/lib/custom-ai-theme";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PWAInstallCard } from "@/components/pwa-install-card";

interface EditMyAIModalProps {
  open: boolean;
  onClose: () => void;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  MessageSquare,
  FileText,
  Folder,
  Plug,
  Blocks,
  Telescope,
  Bot,
  Film,
  ImageIcon,
  Mic,
  Laptop,
};

export function EditMyAIModal({ open, onClose }: EditMyAIModalProps) {
  const [config, setConfig] = useState<CustomAIConfig>(() => loadCustomAIConfig());
  const [activeTab, setActiveTab] = useState<"modules" | "appearance" | "model">("modules");

  useEffect(() => {
    if (open) {
      setConfig(loadCustomAIConfig());
    }
  }, [open]);

  if (!open) return null;

  const handleToggleTab = (id: string) => {
    setConfig((prev) => {
      const updated = prev.tabs.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t));
      return { ...prev, tabs: updated };
    });
  };

  const handleSelectTheme = (themeId: string) => {
    setConfig((prev) => ({ ...prev, themeId }));
  };

  const handleSave = () => {
    saveCustomAIConfig(config);
    toast.success("My AI configuration updated successfully!");
    onClose();
  };

  const handleReset = () => {
    const defaultConfig: CustomAIConfig = {
      aiName: "My AI Pro",
      themeId: "cosmic-blue",
      temperature: 0.7,
      creativityMode: "balanced",
      tabs: DEFAULT_TABS,
    };
    setConfig(defaultConfig);
    saveCustomAIConfig(defaultConfig);
    toast.info("Reset to default My AI configuration");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col rounded-3xl border border-white/[0.12] bg-[#1b1b1b] text-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4 bg-[#1b1b1b]">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-white/[0.08] border border-white/[0.1]">
              <Sliders className="size-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Edit My AI
                <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-semibold text-neutral-300 border border-white/[0.1]">
                  Customizer
                </span>
              </h2>
              <p className="text-xs text-neutral-400">
                Customize navigation modules, appearance themes, and AI personality
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-neutral-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-white/[0.08] px-6 py-2.5 bg-[#141414]">
          <button
            type="button"
            onClick={() => setActiveTab("modules")}
            className={cn(
              "flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
              activeTab === "modules"
                ? "bg-white text-neutral-950 shadow-sm"
                : "text-neutral-400 hover:text-white hover:bg-white/[0.06]",
            )}
          >
            <LayoutGrid className="size-3.5" />
            <span>Modules & Navigation</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("appearance")}
            className={cn(
              "flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
              activeTab === "appearance"
                ? "bg-white text-neutral-950 shadow-sm"
                : "text-neutral-400 hover:text-white hover:bg-white/[0.06]",
            )}
          >
            <Palette className="size-3.5" />
            <span>Theme & Colors</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("model")}
            className={cn(
              "flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
              activeTab === "model"
                ? "bg-white text-neutral-950 shadow-sm"
                : "text-neutral-400 hover:text-white hover:bg-white/[0.06]",
            )}
          >
            <Cpu className="size-3.5" />
            <span>AI Model & Identity</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <PWAInstallCard variant="dark" />
          {activeTab === "modules" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">Customize Navigation Modules</h3>
                <p className="text-xs text-neutral-400">
                  Select which modules appear in your top navigation bar. You can customize workspace tabs anytime.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {config.tabs
                  .filter((t) => t.id !== "plugins" && t.id !== "paper" && t.id !== "voice")
                  .map((tab) => {
                  const Icon = ICON_MAP[tab.iconName] || LayoutGrid;
                  return (
                    <div
                      key={tab.id}
                      onClick={() => handleToggleTab(tab.id)}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-2xl border transition cursor-pointer select-none",
                        tab.enabled
                          ? "bg-[#242424] border-white/30 text-white"
                          : "bg-[#141414]/60 border-white/[0.08] text-neutral-400 hover:border-white/20 hover:text-neutral-200",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex size-8 items-center justify-center rounded-xl transition",
                            tab.enabled
                              ? "bg-white/15 text-white border border-white/20"
                              : "bg-white/[0.04] text-neutral-500 border border-white/[0.06]",
                          )}
                        >
                          <Icon className="size-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold">{tab.label}</div>
                          <div className="text-[10px] text-neutral-500 capitalize">{tab.category}</div>
                        </div>
                      </div>

                      <div
                        className={cn(
                          "flex size-5 items-center justify-center rounded-lg border transition",
                          tab.enabled
                            ? "bg-white border-white text-neutral-950"
                            : "border-white/20 bg-transparent",
                        )}
                      >
                        {tab.enabled && <Check className="size-3 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">Color & Visual Theme</h3>
                <p className="text-xs text-neutral-400">
                  Select your favorite visual accent palette. This updates buttons and active indicators across My AI Pro.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {THEME_PALETTES.map((palette) => {
                  const isSelected = config.themeId === palette.themeId;
                  return (
                    <div
                      key={palette.themeId}
                      onClick={() => handleSelectTheme(palette.themeId)}
                      className={cn(
                        "flex items-center justify-between p-3.5 rounded-2xl border transition cursor-pointer",
                        isSelected
                          ? "border-white/50 bg-[#242424] ring-1 ring-white/30"
                          : "border-white/[0.08] bg-[#141414]/60 hover:border-white/20 hover:bg-[#242424]/70",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="size-8 rounded-xl shadow-md border border-white/20"
                          style={{
                            background: `linear-gradient(135deg, ${palette.primaryColor}, ${palette.accentColor})`,
                          }}
                        />
                        <div>
                          <div className="text-xs font-semibold text-white">{palette.themeName}</div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span
                              className="size-2 rounded-full"
                              style={{ backgroundColor: palette.primaryColor }}
                            />
                            <span
                              className="size-2 rounded-full"
                              style={{ backgroundColor: palette.accentColor }}
                            />
                          </div>
                        </div>
                      </div>

                      {isSelected && (
                        <CheckCircle2 className="size-5 text-white" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "model" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">AI Model & Personality</h3>
                <p className="text-xs text-neutral-400">
                  The underlying engine is powered by the ultra-fast My AI multimodal intelligence stack.
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.1] bg-[#242424] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-neutral-200" />
                    <span className="text-xs font-bold text-white">My AI Pro Multimodal Engine</span>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    Active & Preserved
                  </span>
                </div>
                <p className="text-[11px] text-neutral-300 leading-relaxed">
                  Video comprehension, high-speed coding, live web grounding, image generation, and sheet analysis remain preserved across all custom skins.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-300">Custom AI Name</label>
                <input
                  type="text"
                  value={config.aiName}
                  onChange={(e) => setConfig((prev) => ({ ...prev, aiName: e.target.value }))}
                  placeholder="My AI Pro"
                  className="w-full rounded-xl border border-white/[0.12] bg-[#242424] px-3.5 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/40"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-300">Response Style</label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "balanced", label: "Balanced & Smart", desc: "Default versatile assistant" },
                      { id: "coding", label: "Software Engineer", desc: "Prefers full code & architecture" },
                      { id: "creative", label: "Creative & Visual", desc: "Vivid, generative thinking" },
                      { id: "academic", label: "Academic & Thorough", desc: "Deep analytical explanations" },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, creativityMode: mode.id }))}
                      className={cn(
                        "flex flex-col items-start p-2.5 rounded-xl border text-left transition cursor-pointer",
                        config.creativityMode === mode.id
                          ? "bg-[#242424] border-white/40 text-white"
                          : "bg-[#141414]/60 border-white/[0.08] text-neutral-400 hover:bg-[#242424]/70",
                      )}
                    >
                      <span className="text-xs font-semibold">{mode.label}</span>
                      <span className="text-[10px] text-neutral-500 mt-0.5">{mode.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-4 bg-[#141414]/80">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset Defaults</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-white/[0.06] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-2 rounded-xl bg-white px-5 py-2 text-xs font-bold text-neutral-950 shadow-sm hover:bg-neutral-200 active:scale-95 transition cursor-pointer"
            >
              <Check className="size-4" />
              <span>Save & Apply</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
