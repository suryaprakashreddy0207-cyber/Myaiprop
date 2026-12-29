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
  { id: "imagination", label: "Imagination", path: "/imagination", iconName: "Film", enabled: true, category: "creative" },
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
      aiName: "MyGen",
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
        aiName: "MyGen",
        themeId: "cosmic-blue",
        temperature: 0.7,
        creativityMode: "balanced",
        tabs: DEFAULT_TABS,
      };
    }
    const parsed = JSON.parse(raw);
    const rawTabs: CustomTabItem[] =
      Array.isArray(parsed.tabs) && parsed.tabs.length > 0 ? parsed.tabs : DEFAULT_TABS;
    const filteredTabs = rawTabs.filter(
      (t) =>
        t.id !== "agent" &&
        t.path !== "/agent" &&
        t.id !== "voice" &&
        t.path !== "/voice" &&
        t.id !== "video" &&
        t.id !== "cowork" &&
        t.path !== "/cowork" &&
        t.id !== "paper" &&
        t.path !== "/paper-text" &&
        t.id !== "plugins" &&
        t.path !== "/plugins" &&
        t.id !== "research" &&
        t.path !== "/research",
    );
    const byId = new Map(filteredTabs.map((t) => [t.id, t]));
    const sanitizedTabs: CustomTabItem[] = DEFAULT_TABS.map((defTab) => {
      const existing = byId.get(defTab.id);
      return existing
        ? {
            ...defTab,
            ...existing,
            enabled: defTab.id === "build" || defTab.id === "imagination" ? true : existing.enabled,
          }
        : defTab;
    });
    for (const extra of filteredTabs) {
      if (!DEFAULT_TABS.some((d) => d.id === extra.id)) {
        sanitizedTabs.push(extra);
      }
    }

    return {
      aiName: parsed.aiName || "MyGen",
      themeId: parsed.themeId || "cosmic-blue",
      temperature: typeof parsed.temperature === "number" ? parsed.temperature : 0.7,
      creativityMode: parsed.creativityMode || "balanced",
      tabs: sanitizedTabs,
    };
  } catch {
    return {
      aiName: "MyGen",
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
        message: `Restored MyGen to how it was before! Theme: ${previous.themeId}, Name: ${previous.aiName}.`,
      };
    } else {
      // If no history, restore default config
      const def: CustomAIConfig = {
        aiName: "MyGen",
        themeId: "cosmic-blue",
        temperature: 0.7,
        creativityMode: "balanced",
        tabs: DEFAULT_TABS,
      };
      saveCustomAIConfig(def, false);
      return {
        success: true,
        config: def,
        message: "Restored MyGen to default configuration (Cosmic Blue theme, standard tabs).",
      };
    }
  } catch {
    return { success: false, config: loadCustomAIConfig(), message: "Failed to revert configuration" };
  }
}

export function resetToDefaultConfig(): CustomAIConfig {
  const def: CustomAIConfig = {
    aiName: "MyGen",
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

  // 1. Detect Reversion / Undo commands (explicitly targeting My AI / Maya / theme / layout):
  const isRevert =
    s.includes("before how it was") ||
    s.includes("how it was before") ||
    s.includes("revert my ai") ||
    s.includes("revert theme") ||
    s.includes("revert customization") ||
    s.includes("reset my ai") ||
    s.includes("reset maya") ||
    s.includes("reset theme") ||
    s.includes("undo customization") ||
    ((s.includes("make it before") || s.includes("put it back") || s.includes("like before")) &&
      /\b(maya|my ai|myai|theme|tab|tabs|color|layout|interface|appearance)\b/i.test(s));

  if (isRevert) {
    const res = revertToPreviousConfig();
    return {
      handled: true,
      action: "revert",
      message: `🔄 **Reverted MyGen to Previous State!**\n\nI have restored your configuration to how it was before:\n- **Theme**: ${res.config.themeId}\n- **AI Name**: ${res.config.aiName}\n- **Active Tabs**: ${res.config.tabs.filter((t) => t.enabled).map((t) => t.label).join(", ")}\n\nEverything is back to its earlier look and feel.`,
    };
  }

  // 2. Detect direct theme change prompts (must explicitly ask to change/set theme, not ask a CSS/code/general question):
  let targetThemeId: string | null = null;
  if (s.includes("purple") || s.includes("cyberpunk")) targetThemeId = "cyber-purple";
  else if (s.includes("emerald") || s.includes("matrix")) targetThemeId = "emerald-matrix";
  else if (s.includes("sunset") || s.includes("solar")) targetThemeId = "sunset-gold";
  else if (s.includes("crimson") || s.includes("ruby")) targetThemeId = "crimson-ruby";
  else if (s.includes("stealth") || s.includes("titanium") || s.includes("black theme") || s.includes("dark theme")) targetThemeId = "stealth-dark";
  else if (s.includes("cosmic") || s.includes("default theme")) targetThemeId = "cosmic-blue";
  else if (/\b(theme|appearance|palette)\b/i.test(s)) {
    if (s.includes("green")) targetThemeId = "emerald-matrix";
    else if (s.includes("gold") || s.includes("amber") || s.includes("yellow")) targetThemeId = "sunset-gold";
    else if (s.includes("red") || s.includes("rose")) targetThemeId = "crimson-ruby";
    else if (s.includes("blue")) targetThemeId = "cosmic-blue";
    else if (s.includes("neon")) targetThemeId = "cyber-purple";
  }

  const isQuestionOrCode =
    /^(?:what|why|how|write|create|build|generate|explain|code|css|html|react)\b/i.test(s) ||
    /\b(css|tailwind|html|button|background|shirt|car|image|picture|photo|logo|slide|presentation)\b/i.test(s);

  const isThemeCommand =
    Boolean(targetThemeId) &&
    !isQuestionOrCode &&
    (/\b(change|switch|set|update|apply|make)\b[\s\w]{0,20}\b(theme|palette|appearance)\b/i.test(s) ||
      (/^(?:change|switch|set|use|apply)\b/i.test(s) && /\b(theme|color)\b/i.test(s)) ||
      (/\b(change|switch|set|make|turn)\b/i.test(s) && (s.includes("maya") || s.includes("mygen") || s.includes("my ai") || s.includes("app theme"))));

  if (isThemeCommand && targetThemeId) {
    const current = loadCustomAIConfig();
    const updated: CustomAIConfig = { ...current, themeId: targetThemeId };
    saveCustomAIConfig(updated, true);
    const palette = THEME_PALETTES.find((p) => p.themeId === targetThemeId);
    return {
      handled: true,
      action: "customize",
      message: `🎨 **Theme Updated to ${palette?.themeName || targetThemeId}!**\n\nI have customized the full look of MyGen. All buttons, glowing borders, and navigation highlights have shifted to **${palette?.themeName}**.\n\n*(Tip: If you ever want to go back, simply say **"make it before how it was"** and I will restore your previous theme immediately!)*`,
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
        message: `🧩 **Navigation Modules Customized!**\n\nI have updated your MyGen top navigation tabs as requested. Active modules now include:\n${updatedTabs.filter((t) => t.enabled).map((t) => `• **${t.label}**`).join("\n")}\n\n*(Tip: You can say **"make it before how it was"** at any time to undo and restore your previous layout.)*`,
      };
    }
  }

  return { handled: false };
}
