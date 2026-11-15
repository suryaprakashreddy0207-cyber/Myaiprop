// Custom AI Theme & Module Configuration Store with History Snapshotting
export interface CustomTabItem {
  id: string;
  label: string;
  path: string;
  iconName: string;
  enabled: boolean;
  category: "core" | "creative" | "developer" | "productivity";
}

export interface CustomAITheme {
  themeId: string;
  themeName: string;
  primaryColor: string;
  accentColor: string;
  gradient: string;
  glowColor: string;
}

export const THEME_PALETTES: CustomAITheme[] = [
  {
    themeId: "cosmic-blue",
    themeName: "Cosmic Blue (Default)",
    primaryColor: "#2563eb",
    accentColor: "#38bdf8",
    gradient: "from-blue-600 to-indigo-600",
    glowColor: "rgba(59, 130, 246, 0.4)",
  },
  {
    themeId: "cyber-purple",
    themeName: "Cyberpunk Neon",
    primaryColor: "#9333ea",
    accentColor: "#ec4899",
    gradient: "from-purple-600 to-pink-600",
    glowColor: "rgba(236, 72, 153, 0.4)",
  },
  {
    themeId: "emerald-matrix",
    themeName: "Emerald Matrix",
    primaryColor: "#059669",
    accentColor: "#10b981",
    gradient: "from-emerald-600 to-teal-500",
    glowColor: "rgba(16, 185, 129, 0.4)",
  },
  {
    themeId: "sunset-gold",
    themeName: "Solar Amber",
    primaryColor: "#d97706",
    accentColor: "#f59e0b",
    gradient: "from-amber-500 to-orange-600",
    glowColor: "rgba(245, 158, 11, 0.4)",
  },
  {
    themeId: "crimson-ruby",
    themeName: "Crimson Eclipse",
    primaryColor: "#e11d48",
    accentColor: "#f43f5e",
    gradient: "from-rose-600 to-red-600",
    glowColor: "rgba(244, 63, 94, 0.4)",
  },
  {
    themeId: "stealth-dark",
    themeName: "Stealth Titanium",
    primaryColor: "#475569",
    accentColor: "#94a3b8",
    gradient: "from-slate-700 to-zinc-800",
    glowColor: "rgba(148, 163, 184, 0.3)",
  },
];

export const DEFAULT_TABS: CustomTabItem[] = [
  { id: "chat", label: "AI Chat", path: "/chat", iconName: "MessageSquare", enabled: true, category: "core" },
  { id: "projects", label: "Projects", path: "/projects", iconName: "Folder", enabled: true, category: "developer" },
  { id: "build", label: "No-code", path: "/build", iconName: "Blocks", enabled: true, category: "developer" },
  { id: "research", label: "Research", path: "/research", iconName: "Telescope", enabled: true, category: "productivity" },
  { id: "cowork", label: "Co-worker", path: "/cowork", iconName: "Bot", enabled: true, category: "developer" },
  { id: "paper", label: "Paper Text", path: "/paper-text", iconName: "FileText", enabled: false, category: "productivity" },
  { id: "plugins", label: "Plugins", path: "/plugins", iconName: "Plug", enabled: false, category: "productivity" },
];

export interface CustomAIConfig {
  aiName: string;
  themeId: string;
  temperature: number;
  creativityMode: "balanced" | "coding" | "creative" | "academic";
  tabs: CustomTabItem[];
}

const STORAGE_KEY = "myaipro_custom_config";
const HISTORY_KEY = "myaipro_custom_config_history";

export function loadCustomAIConfig(): CustomAIConfig {
  if (typeof window === "undefined") {
    return {
      aiName: "My AI Pro",
      themeId: "cosmic-blue",
      temperature: 0.7,
      creativityMode: "balanced",
      tabs: DEFAULT_TABS,
    };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        aiName: "My AI Pro",
        themeId: "cosmic-blue",
        temperature: 0.7,
        creativityMode: "balanced",
        tabs: DEFAULT_TABS,
      };
    }
    const parsed = JSON.parse(raw);
    const rawTabs: CustomTabItem[] =
      Array.isArray(parsed.tabs) && parsed.tabs.length > 0 ? parsed.tabs : DEFAULT_TABS;
    const sanitizedTabs = rawTabs
      .filter((t) => t.id !== "voice" && t.path !== "/voice" && t.id !== "video")
      .map((t) => {
        // Disallow plugins and standalone paper from navigation bar
        if (t.id === "plugins" || t.id === "paper") {
          return { ...t, enabled: false };
        }
        return t;
      });

    return {
      aiName: parsed.aiName || "My AI Pro",
      themeId: parsed.themeId || "cosmic-blue",
      temperature: typeof parsed.temperature === "number" ? parsed.temperature : 0.7,
      creativityMode: parsed.creativityMode || "balanced",
      tabs: sanitizedTabs,
    };
  } catch {
    return {
      aiName: "My AI Pro",
      themeId: "cosmic-blue",
      temperature: 0.7,
      creativityMode: "balanced",
      tabs: DEFAULT_TABS,
    };
  }
}

/**
 * Save configuration and record previous state into history so user can say
 * "make it before how it was" to restore it!
 */
export function saveCustomAIConfig(config: CustomAIConfig, recordHistory = true): void {
  if (typeof window === "undefined") return;
  try {
    if (recordHistory) {
      const current = loadCustomAIConfig();
      const rawHistory = localStorage.getItem(HISTORY_KEY);
      const history: CustomAIConfig[] = rawHistory ? JSON.parse(rawHistory) : [];
      // Keep last 10 snapshots
      history.push(current);
      if (history.length > 10) history.shift();
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    applyThemeToDocument(config.themeId);
    window.dispatchEvent(new CustomEvent("myaipro_custom_config_updated", { detail: config }));
  } catch (err) {
    console.error("Failed to save custom config", err);
  }
}

/**
 * Revert to the snapshot before the last modification ("make it before how it was")
 */
export function revertToPreviousConfig(): { success: boolean; config: CustomAIConfig; message: string } {
  if (typeof window === "undefined") {
    return { success: false, config: loadCustomAIConfig(), message: "Cannot revert in SSR" };
  }
  try {
    const rawHistory = localStorage.getItem(HISTORY_KEY);
    const history: CustomAIConfig[] = rawHistory ? JSON.parse(rawHistory) : [];

    if (history.length > 0) {
      const previous = history.pop()!;
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      // Save without adding back to history
      saveCustomAIConfig(previous, false);
      return {
        success: true,
        config: previous,
        message: `Restored My AI to how it was before! Theme: ${previous.themeId}, Name: ${previous.aiName}.`,
      };
    } else {
      // If no history, restore default config
      const def: CustomAIConfig = {
        aiName: "My AI Pro",
        themeId: "cosmic-blue",
        temperature: 0.7,
        creativityMode: "balanced",
        tabs: DEFAULT_TABS,
      };
      saveCustomAIConfig(def, false);
      return {
        success: true,
        config: def,
        message: "Restored My AI to default configuration (Cosmic Blue theme, standard tabs).",
      };
    }
  } catch {
    return { success: false, config: loadCustomAIConfig(), message: "Failed to revert configuration" };
  }
}

export function resetToDefaultConfig(): CustomAIConfig {
  const def: CustomAIConfig = {
    aiName: "My AI Pro",
    themeId: "cosmic-blue",
    temperature: 0.7,
    creativityMode: "balanced",
    tabs: DEFAULT_TABS,
  };
  saveCustomAIConfig(def, true);
  return def;
}

export function applyThemeToDocument(themeId: string): void {
  if (typeof document === "undefined") return;
  const palette = THEME_PALETTES.find((p) => p.themeId === themeId) || THEME_PALETTES[0];
  document.documentElement.style.setProperty("--custom-theme-primary", palette.primaryColor);
  document.documentElement.style.setProperty("--custom-theme-accent", palette.accentColor);
  document.documentElement.style.setProperty("--custom-theme-glow", palette.glowColor);
  document.documentElement.setAttribute("data-myai-theme", palette.themeId);
}

/**
 * Natural language interpreter for chat prompts customizing My AI or reverting changes:
 * e.g. "make it before how it was", "change theme to cyber purple", "customize Maya: add video studio"
 */
export function interpretCustomAIPrompt(text: string): {
  handled: boolean;
  message?: string;
  action?: "revert" | "customize" | "mode";
  modeName?: "video" | "tv" | "worksheet" | "sheet" | "slide";
} {
  const s = text.toLowerCase().trim();

  // 1. Detect Reversion / Undo commands:
  // "make it before how it was", "make it like before", "revert to how it was", "put it back like before", "reset my ai", "restore before"
  const isRevert =
    s.includes("before how it was") ||
    s.includes("how it was before") ||
    s.includes("make it before") ||
    s.includes("like before") ||
    s.includes("put it back") ||
    s.includes("revert my ai") ||
    s.includes("revert theme") ||
    s.includes("restore previous") ||
    s.includes("reset maya") ||
    s.includes("undo customization") ||
    s.includes("undo changes");

  if (isRevert) {
    const res = revertToPreviousConfig();
    return {
      handled: true,
      action: "revert",
      message: `🔄 **Reverted My AI to Previous State!**\n\nI have restored your configuration to how it was before:\n- **Theme**: ${res.config.themeId}\n- **AI Name**: ${res.config.aiName}\n- **Active Tabs**: ${res.config.tabs.filter((t) => t.enabled).map((t) => t.label).join(", ")}\n\nEverything is back to its earlier look and feel.`,
    };
  }

  // 2. Detect direct theme change prompts:
  // "change theme to purple", "set theme to emerald", "cyberpunk theme", "gold color"
  let targetThemeId: string | null = null;
  if (s.includes("purple") || s.includes("cyberpunk") || s.includes("neon")) targetThemeId = "cyber-purple";
  else if (s.includes("emerald") || s.includes("green") || s.includes("matrix")) targetThemeId = "emerald-matrix";
  else if (s.includes("gold") || s.includes("amber") || s.includes("sunset") || s.includes("yellow") || s.includes("solar")) targetThemeId = "sunset-gold";
  else if (s.includes("ruby") || s.includes("red") || s.includes("crimson") || s.includes("rose")) targetThemeId = "crimson-ruby";
  else if (s.includes("stealth") || s.includes("titanium") || s.includes("black theme") || s.includes("dark theme")) targetThemeId = "stealth-dark";
  else if (s.includes("blue") || s.includes("cosmic") || s.includes("default theme")) targetThemeId = "cosmic-blue";

  const isThemeCommand =
    targetThemeId &&
    (/\b(theme|color|look|palette|style)\b/i.test(s) ||
      /\b(change|switch|set|make|turn)\b/i.test(s) && (s.includes("maya") || s.includes("my ai") || s.includes("app")));

  if (isThemeCommand && targetThemeId) {
    const current = loadCustomAIConfig();
    const updated: CustomAIConfig = { ...current, themeId: targetThemeId };
    saveCustomAIConfig(updated, true);
    const palette = THEME_PALETTES.find((p) => p.themeId === targetThemeId);
    return {
      handled: true,
      action: "customize",
      message: `🎨 **Theme Updated to ${palette?.themeName || targetThemeId}!**\n\nI have customized the full look of My AI. All buttons, glowing borders, and navigation highlights have shifted to **${palette?.themeName}**.\n\n*(Tip: If you ever want to go back, simply say **"make it before how it was"** and I will restore your previous theme immediately!)*`,
    };
  }

  // 3. Detect tab replacement prompts:
  // e.g. "add video editor in place of projects", "enable video studio tab"
  if (s.includes("in place of") || s.includes("instead of") || (s.includes("add") && s.includes("tab"))) {
    const current = loadCustomAIConfig();
    let updatedTabs = [...current.tabs];
    let changed = false;

    if (s.includes("video")) {
      updatedTabs = updatedTabs.map((t) => (t.id === "video" ? { ...t, enabled: true } : t));
      if (s.includes("project")) {
        updatedTabs = updatedTabs.map((t) => (t.id === "projects" ? { ...t, enabled: false } : t));
      }
      if (s.includes("co-work") || s.includes("cowork")) {
        updatedTabs = updatedTabs.map((t) => (t.id === "cowork" ? { ...t, enabled: false } : t));
      }
      if (s.includes("no code") || s.includes("no-code") || s.includes("build")) {
        updatedTabs = updatedTabs.map((t) => (t.id === "build" ? { ...t, enabled: false } : t));
      }
      changed = true;
    }

    if (changed) {
      const updated: CustomAIConfig = { ...current, tabs: updatedTabs };
      saveCustomAIConfig(updated, true);
      return {
        handled: true,
        action: "customize",
        message: `🧩 **Navigation Modules Customized!**\n\nI have updated your My AI top navigation tabs as requested. Active modules now include:\n${updatedTabs.filter((t) => t.enabled).map((t) => `• **${t.label}**`).join("\n")}\n\n*(Tip: You can say **"make it before how it was"** at any time to undo and restore your previous layout.)*`,
      };
    }
  }

  return { handled: false };
}
