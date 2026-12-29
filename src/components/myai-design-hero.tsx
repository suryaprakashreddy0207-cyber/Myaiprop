import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUp,
  AudioLines,
  Check,
  ChevronDown,
  Monitor,
  Palette,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Square,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type DesignPlatformMode = "app" | "web";
export type DesignModelId = "myai" | "terra";
export type BeamTheme = "indigo" | "cyan" | "emerald" | "amber";

interface ThemePalette {
  label: string;
  beamCore: string;
  beamMid: string;
  beamOuter: string;
  bottomWash: string;
  cardAura: string;
  dotColor: string;
}

const BEAM_THEMES: Record<BeamTheme, ThemePalette> = {
  indigo: {
    label: "Studio Graphite",
    beamCore: "rgba(255, 255, 255, 0.06)",
    beamMid: "rgba(255, 255, 255, 0.03)",
    beamOuter: "rgba(255, 255, 255, 0.01)",
    bottomWash: "rgba(255, 255, 255, 0.03)",
    cardAura: "rgba(255, 255, 255, 0.02)",
    dotColor: "bg-neutral-400",
  },
  cyan: {
    label: "Soft Silver",
    beamCore: "rgba(255, 255, 255, 0.07)",
    beamMid: "rgba(229, 229, 229, 0.03)",
    beamOuter: "rgba(255, 255, 255, 0.01)",
    bottomWash: "rgba(255, 255, 255, 0.03)",
    cardAura: "rgba(255, 255, 255, 0.02)",
    dotColor: "bg-neutral-300",
  },
  emerald: {
    label: "Aurora Mint",
    beamCore: "rgba(52, 211, 153, 0.08)",
    beamMid: "rgba(16, 185, 129, 0.04)",
    beamOuter: "rgba(16, 185, 129, 0.01)",
    bottomWash: "rgba(16, 185, 129, 0.03)",
    cardAura: "rgba(52, 211, 153, 0.02)",
    dotColor: "bg-emerald-400",
  },
  amber: {
    label: "Warm Amber",
    beamCore: "rgba(251, 191, 36, 0.07)",
    beamMid: "rgba(245, 158, 11, 0.03)",
    beamOuter: "rgba(245, 158, 11, 0.01)",
    bottomWash: "rgba(245, 158, 11, 0.03)",
    cardAura: "rgba(251, 191, 36, 0.02)",
    dotColor: "bg-amber-400",
  },
};

const STUDIO_COLOR_PRESETS: { label: string; hex: string }[] = [
  { label: "Studio White", hex: "#e5e5e5" },
  { label: "Electric Blue", hex: "#3b82f6" },
  { label: "Emerald", hex: "#10b981" },
  { label: "Amber Gold", hex: "#f59e0b" },
  { label: "Coral Rose", hex: "#f43f5e" },
  { label: "Sky Cyan", hex: "#06b6d4" },
  { label: "Tangerine", hex: "#f97316" },
  { label: "Slate Teal", hex: "#14b8a6" },
];

const ACCENT_STORAGE_KEY = "mygen_builder_accent_color";

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(255, 255, 255, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function contrastInk(hex: string): string {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "#0a0a0a";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? "#111111" : "#ffffff";
}

export const DESIGN_MODELS: {
  id: DesignModelId;
  label: string;
  subtitle: string;
}[] = [
  { id: "terra", label: "MyGen 2.0 Terra", subtitle: "Deep UI & multi-file app engine" },
  { id: "myai", label: "MyGen 1.1", subtitle: "Fast generation & live iteration" },
];

export interface MyAIDesignHeroProps {
  header: ReactNode;
  prompt: string;
  onPromptChange: (value: string) => void;
  onSubmitPrompt: () => void;
  mode: DesignPlatformMode;
  onModeChange: (mode: DesignPlatformMode) => void;
  selectedModel: DesignModelId;
  onModelChange: (model: DesignModelId) => void;
  onPlusClick: () => void;
  onVoiceClick: () => void;
  isVoiceListening?: boolean;
  isBuilding?: boolean;
  onStopBuild?: () => void;
  inlineBanner?: ReactNode;
  gameButtonSlot?: ReactNode;
  belowCardSlot?: ReactNode;
  centerOverrideSlot?: ReactNode;
  topModals?: ReactNode;
  bottomModals?: ReactNode;
  className?: string;
}

export function MyAIAmbientBackdrop({
  beamTheme = "indigo",
  accentHex,
}: {
  beamTheme?: BeamTheme;
  accentHex?: string;
}) {
  const activeTheme = BEAM_THEMES[beamTheme] || BEAM_THEMES.indigo;
  const hasCustomAccent = Boolean(accentHex && accentHex.toLowerCase() !== "#e5e5e5");
  const core = hasCustomAccent && accentHex ? hexToRgba(accentHex, 0.14) : activeTheme.beamCore;
  const wash = hasCustomAccent && accentHex ? hexToRgba(accentHex, 0.06) : activeTheme.bottomWash;
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#141414]">
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: `radial-gradient(60% 45% at 50% 42%, ${core} 0%, ${wash} 48%, transparent 100%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage:
            "radial-gradient(ellipse 88% 82% at 50% 46%, #000 45%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 88% 82% at 50% 46%, #000 45%, transparent 100%)",
        }}
      />
    </div>
  );
}

export function MyAIDesignHero({
  header,
  prompt,
  onPromptChange,
  onSubmitPrompt,
  mode,
  onModeChange,
  selectedModel,
  onModelChange,
  onPlusClick,
  onVoiceClick,
  isVoiceListening = false,
  isBuilding = false,
  onStopBuild,
  inlineBanner,
  gameButtonSlot,
  belowCardSlot,
  centerOverrideSlot,
  topModals,
  bottomModals,
  className,
}: MyAIDesignHeroProps) {
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [colorMenuOpen, setColorMenuOpen] = useState(false);
  const [accentHex, setAccentHex] = useState("#e5e5e5");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
      if (saved && /^#[0-9a-fA-F]{6}$/.test(saved)) {
        setAccentHex(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const applyAccentHex = (next: string) => {
    setAccentHex(next);
    if (typeof document !== "undefined") {
      document.documentElement.style.setProperty("--mygen-accent", next);
    }
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const hasCustomAccent = accentHex.toLowerCase() !== "#e5e5e5";
  const accentTextColor = hasCustomAccent ? contrastInk(accentHex) : "#0a0a0a";
  const activeModelObj =
    DESIGN_MODELS.find((m) => m.id === selectedModel) || DESIGN_MODELS[0];

  const isMultilineCode = prompt.includes("\n") && prompt.length > 140;

  return (
    <div
      className={cn(
        "relative flex min-h-[100dvh] flex-col overflow-hidden bg-[#141414] text-neutral-100 font-sans selection:bg-white/20 selection:text-white",
        className,
      )}
    >
      {topModals}

      <MyAIAmbientBackdrop beamTheme="indigo" accentHex={accentHex} />

      {/* Top Navigation Header */}
      <div className="relative z-20 shrink-0">{header}</div>

      {/* Main Centered Stage */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-12 pt-4 sm:px-6 overflow-y-auto">
        {centerOverrideSlot ? (
          centerOverrideSlot
        ) : (
          <>
            <div className="w-full max-w-[760px] text-center">
              <h1 className="mx-auto max-w-[640px] text-4xl font-semibold tracking-[-0.025em] text-white leading-[1.1] sm:text-5xl md:text-[54px] text-balance">
                Build at the speed of thought
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm font-normal text-neutral-400 sm:text-[15.5px]">
                Describe any web app, mobile app, game, or 3D experience and watch it come to life
              </p>
            </div>

            {/* Matte-Dark Prompt Card */}
            <div className="relative mt-10 w-full max-w-[740px]">
              <div
                className="rounded-[24px] border bg-[#1b1b1b] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.65)] transition-all"
                style={{
                  borderColor: hasCustomAccent
                    ? hexToRgba(accentHex, 0.38)
                    : "rgba(255,255,255,0.1)",
                  boxShadow: hasCustomAccent
                    ? `0 24px 70px rgba(0,0,0,0.65), 0 0 0 1px ${hexToRgba(accentHex, 0.14)}, 0 12px 48px ${hexToRgba(accentHex, 0.12)}`
                    : "0 24px 70px rgba(0,0,0,0.65)",
                }}
              >
                <textarea
                  ref={textareaRef}
                  value={prompt}
                  onChange={(e) => onPromptChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !isMultilineCode) {
                      e.preventDefault();
                      onSubmitPrompt();
                    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      onSubmitPrompt();
                    }
                  }}
                  rows={isMultilineCode ? 9 : 3}
                  placeholder={
                    mode === "app"
                      ? "What mobile app should we build together?"
                      : "What web app, game, or tool should we build?"
                  }
                  className={cn(
                    "w-full resize-none bg-transparent leading-relaxed text-white placeholder:text-neutral-500 outline-none",
                    isMultilineCode
                      ? "min-h-[170px] max-h-[340px] rounded-xl border border-white/[0.08] bg-[#242424] p-3 font-mono text-xs overflow-y-auto"
                      : "text-[15px] sm:text-base",
                  )}
                />

                {inlineBanner && <div className="mt-3">{inlineBanner}</div>}

                {/* Bottom Prompt Toolbar */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                  {/* Left Controls: +, App, Web */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onPlusClick}
                      className="flex size-9 items-center justify-center rounded-full bg-[#242424] border border-white/[0.08] text-neutral-300 hover:bg-white/[0.1] hover:text-white transition cursor-pointer"
                      aria-label="Attach files or repository"
                      title="Attach images, folder, or GitHub repository"
                    >
                      <Plus className="size-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onModeChange("app")}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer whitespace-nowrap",
                        mode === "app"
                          ? "bg-white text-neutral-950 font-semibold shadow-sm"
                          : "bg-[#242424] border border-white/[0.08] text-neutral-400 hover:bg-white/[0.08] hover:text-white",
                      )}
                    >
                      <Smartphone className="size-3.5" />
                      <span>App</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onModeChange("web")}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer whitespace-nowrap",
                        mode === "web"
                          ? "bg-white text-neutral-950 font-semibold shadow-sm"
                          : "bg-[#242424] border border-white/[0.08] text-neutral-400 hover:bg-white/[0.08] hover:text-white",
                      )}
                    >
                      <Monitor className="size-3.5" />
                      <span>Web</span>
                    </button>
                  </div>

                  {/* Right Controls: Palette, Model Selector, Voice, Send */}
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setModelMenuOpen(false);
                          setColorMenuOpen((v) => !v);
                        }}
                        className="flex size-9 items-center justify-center rounded-full border border-white/[0.08] text-neutral-300 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
                        style={
                          hasCustomAccent
                            ? { borderColor: hexToRgba(accentHex, 0.55), color: accentHex }
                            : undefined
                        }
                        title="Customize theme color"
                        aria-label="Customize theme color"
                        aria-expanded={colorMenuOpen}
                      >
                        <Palette className="size-4" />
                      </button>

                      {colorMenuOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-20"
                            onClick={() => setColorMenuOpen(false)}
                          />
                          <div className="absolute right-0 bottom-full mb-2 w-64 rounded-2xl border border-white/[0.12] bg-[#1f1f1f] p-3.5 shadow-2xl z-30">
                            <div className="flex items-center justify-between mb-2.5">
                              <span className="text-xs font-semibold text-white">
                                Theme Color
                              </span>
                              <button
                                type="button"
                                onClick={() => applyAccentHex("#e5e5e5")}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
                              >
                                <RotateCcw className="size-3" />
                                <span>Reset</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-4 gap-2">
                              {STUDIO_COLOR_PRESETS.map((swatch) => {
                                const active =
                                  accentHex.toLowerCase() === swatch.hex.toLowerCase();
                                return (
                                  <button
                                    key={swatch.hex}
                                    type="button"
                                    onClick={() => applyAccentHex(swatch.hex)}
                                    title={swatch.label}
                                    aria-label={swatch.label}
                                    className={cn(
                                      "flex h-9 w-full items-center justify-center rounded-xl border transition cursor-pointer",
                                      active
                                        ? "border-white ring-2 ring-white/40 scale-[1.03]"
                                        : "border-white/15 hover:border-white/45",
                                    )}
                                    style={{ backgroundColor: swatch.hex }}
                                  >
                                    {active && (
                                      <Check
                                        className="size-4"
                                        style={{ color: contrastInk(swatch.hex) }}
                                      />
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            <label className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-white/[0.1] bg-[#161616] px-3 py-2 cursor-pointer">
                              <span className="text-xs text-neutral-300">Custom color</span>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[11px] uppercase text-neutral-400 tabular-nums">
                                  {accentHex}
                                </span>
                                <input
                                  type="color"
                                  value={accentHex}
                                  onChange={(e) => applyAccentHex(e.target.value)}
                                  aria-label="Pick custom color"
                                  className="size-6 rounded border-0 bg-transparent cursor-pointer"
                                />
                              </div>
                            </label>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Inline Model Dropdown */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setColorMenuOpen(false);
                          setModelMenuOpen((v) => !v);
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#242424] px-3.5 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/[0.1] hover:text-white transition cursor-pointer whitespace-nowrap"
                      >
                        <Sparkles className="size-3.5 text-neutral-300" />
                        <span>{activeModelObj.label}</span>
                        <span
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: accentHex }}
                        />
                        <ChevronDown className="size-3.5 text-neutral-400" />
                      </button>

                      {modelMenuOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-20"
                            onClick={() => setModelMenuOpen(false)}
                          />
                          <div className="absolute right-0 bottom-full mb-2 w-60 rounded-2xl border border-white/[0.12] bg-[#1f1f1f] p-1.5 shadow-2xl z-30">
                            {DESIGN_MODELS.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  onModelChange(m.id);
                                  setModelMenuOpen(false);
                                }}
                                className={cn(
                                  "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition cursor-pointer",
                                  selectedModel === m.id
                                    ? "bg-white/[0.1] text-white"
                                    : "text-neutral-400 hover:bg-white/[0.06] hover:text-white",
                                )}
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold truncate">{m.label}</div>
                                  <div className="text-[11px] text-neutral-500 truncate">
                                    {m.subtitle}
                                  </div>
                                </div>
                                {selectedModel === m.id && (
                                  <Check className="size-3.5 shrink-0 text-white" />
                                )}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={onVoiceClick}
                      className={cn(
                        "flex size-9 items-center justify-center rounded-full transition cursor-pointer",
                        isVoiceListening
                          ? "bg-red-500/20 text-red-400 ring-1 ring-red-400/50 animate-pulse"
                          : "text-neutral-400 hover:bg-white/[0.08] hover:text-white",
                      )}
                      title={isVoiceListening ? "Stop listening" : "Voice input"}
                      aria-label={isVoiceListening ? "Stop voice input" : "Voice input"}
                    >
                      <AudioLines className="size-4" />
                    </button>

                    {gameButtonSlot}

                    {isBuilding && onStopBuild ? (
                      <button
                        type="button"
                        onClick={onStopBuild}
                        aria-label="Stop building"
                        title="Stop generating"
                        className="relative flex size-9 items-center justify-center rounded-full bg-red-500/20 text-white hover:bg-red-500/35 transition cursor-pointer"
                      >
                        <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-white border-r-neutral-400 animate-spin" />
                        <Square className="size-3 fill-white text-white rounded-[2px] relative z-10" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onSubmitPrompt}
                        className={cn(
                          "flex size-9 items-center justify-center rounded-full transition cursor-pointer",
                          prompt.trim()
                            ? "bg-white text-neutral-950 hover:opacity-90 shadow-sm"
                            : "bg-[#242424] text-neutral-500 hover:bg-white/[0.1] hover:text-white",
                        )}
                        style={
                          prompt.trim() && hasCustomAccent
                            ? { backgroundColor: accentHex, color: accentTextColor }
                            : undefined
                        }
                        title="Submit prompt"
                        aria-label="Submit prompt"
                      >
                        <ArrowUp className="size-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {belowCardSlot}
          </>
        )}
      </main>

      {bottomModals}
    </div>
  );
}
