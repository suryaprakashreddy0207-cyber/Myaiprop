import { yt as createLucideIcon } from "./index-CLPoAEha.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Blocks = createLucideIcon("blocks", [["path", {
	d: "M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2",
	key: "1ah6g2"
}], ["rect", {
	x: "14",
	y: "2",
	width: "8",
	height: "8",
	rx: "1",
	key: "88lufb"
}]]);
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Film = createLucideIcon("film", [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}],
	["path", {
		d: "M7 3v18",
		key: "bbkbws"
	}],
	["path", {
		d: "M3 7.5h4",
		key: "zfgn84"
	}],
	["path", {
		d: "M3 12h18",
		key: "1i2n21"
	}],
	["path", {
		d: "M3 16.5h4",
		key: "1230mu"
	}],
	["path", {
		d: "M17 3v18",
		key: "in4fa5"
	}],
	["path", {
		d: "M17 7.5h4",
		key: "myr1c1"
	}],
	["path", {
		d: "M17 16.5h4",
		key: "go4c1d"
	}]
]);
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Plug = createLucideIcon("plug", [
	["path", {
		d: "M12 22v-5",
		key: "1ega77"
	}],
	["path", {
		d: "M15 8V2",
		key: "18g5xt"
	}],
	["path", {
		d: "M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z",
		key: "1xoxul"
	}],
	["path", {
		d: "M9 8V2",
		key: "14iosj"
	}]
]);
// src/lib/custom-ai-theme.ts
var THEME_PALETTES = [
	{
		themeId: "cosmic-blue",
		themeName: "Cosmic Blue (Default)",
		primaryColor: "#2563eb",
		accentColor: "#38bdf8",
		gradient: "from-blue-600 to-indigo-600",
		glowColor: "rgba(59, 130, 246, 0.4)"
	},
	{
		themeId: "cyber-purple",
		themeName: "Cyberpunk Neon",
		primaryColor: "#9333ea",
		accentColor: "#ec4899",
		gradient: "from-purple-600 to-pink-600",
		glowColor: "rgba(236, 72, 153, 0.4)"
	},
	{
		themeId: "emerald-matrix",
		themeName: "Emerald Matrix",
		primaryColor: "#059669",
		accentColor: "#10b981",
		gradient: "from-emerald-600 to-teal-500",
		glowColor: "rgba(16, 185, 129, 0.4)"
	},
	{
		themeId: "sunset-gold",
		themeName: "Solar Amber",
		primaryColor: "#d97706",
		accentColor: "#f59e0b",
		gradient: "from-amber-500 to-orange-600",
		glowColor: "rgba(245, 158, 11, 0.4)"
	},
	{
		themeId: "crimson-ruby",
		themeName: "Crimson Eclipse",
		primaryColor: "#e11d48",
		accentColor: "#f43f5e",
		gradient: "from-rose-600 to-red-600",
		glowColor: "rgba(244, 63, 94, 0.4)"
	},
	{
		themeId: "stealth-dark",
		themeName: "Stealth Titanium",
		primaryColor: "#475569",
		accentColor: "#94a3b8",
		gradient: "from-slate-700 to-zinc-800",
		glowColor: "rgba(148, 163, 184, 0.3)"
	}
];
var DEFAULT_TABS = [
	{
		id: "chat",
		label: "AI Chat",
		path: "/chat",
		iconName: "MessageSquare",
		enabled: true,
		category: "core"
	},
	{
		id: "projects",
		label: "Projects",
		path: "/projects",
		iconName: "Folder",
		enabled: true,
		category: "developer"
	},
	{
		id: "build",
		label: "No-code",
		path: "/build",
		iconName: "Blocks",
		enabled: true,
		category: "developer"
	},
	{
		id: "research",
		label: "Research",
		path: "/research",
		iconName: "Telescope",
		enabled: true,
		category: "productivity"
	}
];
var STORAGE_KEY = "myaipro_custom_config";
var HISTORY_KEY = "myaipro_custom_config_history";
function loadCustomAIConfig() {
	if (typeof window === "undefined") return {
		aiName: "My AI Pro",
		themeId: "cosmic-blue",
		temperature: .7,
		creativityMode: "balanced",
		tabs: DEFAULT_TABS
	};
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return {
			aiName: "My AI Pro",
			themeId: "cosmic-blue",
			temperature: .7,
			creativityMode: "balanced",
			tabs: DEFAULT_TABS
		};
		const parsed = JSON.parse(raw);
		const sanitizedTabs = (Array.isArray(parsed.tabs) && parsed.tabs.length > 0 ? parsed.tabs : DEFAULT_TABS).filter((t) => t.id !== "voice" && t.path !== "/voice" && t.id !== "video" && t.id !== "cowork" && t.path !== "/cowork" && t.id !== "paper" && t.path !== "/paper-text" && t.id !== "plugins" && t.path !== "/plugins");
		return {
			aiName: parsed.aiName || "My AI Pro",
			themeId: parsed.themeId || "cosmic-blue",
			temperature: typeof parsed.temperature === "number" ? parsed.temperature : .7,
			creativityMode: parsed.creativityMode || "balanced",
			tabs: sanitizedTabs
		};
	} catch {
		return {
			aiName: "My AI Pro",
			themeId: "cosmic-blue",
			temperature: .7,
			creativityMode: "balanced",
			tabs: DEFAULT_TABS
		};
	}
}
/**
* Save configuration and record previous state into history so user can say
* "make it before how it was" to restore it!
*/
function saveCustomAIConfig(config, recordHistory = true) {
	if (typeof window === "undefined") return;
	try {
		if (recordHistory) {
			const current = loadCustomAIConfig();
			const rawHistory = localStorage.getItem(HISTORY_KEY);
			const history = rawHistory ? JSON.parse(rawHistory) : [];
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
function revertToPreviousConfig() {
	if (typeof window === "undefined") return {
		success: false,
		config: loadCustomAIConfig(),
		message: "Cannot revert in SSR"
	};
	try {
		const rawHistory = localStorage.getItem(HISTORY_KEY);
		const history = rawHistory ? JSON.parse(rawHistory) : [];
		if (history.length > 0) {
			const previous = history.pop();
			localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
			saveCustomAIConfig(previous, false);
			return {
				success: true,
				config: previous,
				message: `Restored My AI to how it was before! Theme: ${previous.themeId}, Name: ${previous.aiName}.`
			};
		} else {
			const def = {
				aiName: "My AI Pro",
				themeId: "cosmic-blue",
				temperature: .7,
				creativityMode: "balanced",
				tabs: DEFAULT_TABS
			};
			saveCustomAIConfig(def, false);
			return {
				success: true,
				config: def,
				message: "Restored My AI to default configuration (Cosmic Blue theme, standard tabs)."
			};
		}
	} catch {
		return {
			success: false,
			config: loadCustomAIConfig(),
			message: "Failed to revert configuration"
		};
	}
}
function applyThemeToDocument(themeId) {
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
function interpretCustomAIPrompt(text) {
	const s = text.toLowerCase().trim();
	if (s.includes("before how it was") || s.includes("how it was before") || s.includes("revert my ai") || s.includes("revert theme") || s.includes("revert customization") || s.includes("reset my ai") || s.includes("reset maya") || s.includes("reset theme") || s.includes("undo customization") || (s.includes("make it before") || s.includes("put it back") || s.includes("like before")) && /\b(maya|my ai|myai|theme|tab|tabs|color|layout|interface|appearance)\b/i.test(s)) {
		const res = revertToPreviousConfig();
		return {
			handled: true,
			action: "revert",
			message: `🔄 **Reverted My AI to Previous State!**\n\nI have restored your configuration to how it was before:\n- **Theme**: ${res.config.themeId}\n- **AI Name**: ${res.config.aiName}\n- **Active Tabs**: ${res.config.tabs.filter((t) => t.enabled).map((t) => t.label).join(", ")}\n\nEverything is back to its earlier look and feel.`
		};
	}
	let targetThemeId = null;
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
	const isQuestionOrCode = /^(?:what|why|how|write|create|build|generate|explain|code|css|html|react)\b/i.test(s) || /\b(css|tailwind|html|button|background|shirt|car|image|picture|photo|logo|slide|presentation)\b/i.test(s);
	if (Boolean(targetThemeId) && !isQuestionOrCode && (/\b(change|switch|set|update|apply|make)\b[\s\w]{0,20}\b(theme|palette|appearance)\b/i.test(s) || /^(?:change|switch|set|use|apply)\b/i.test(s) && /\b(theme|color)\b/i.test(s) || /\b(change|switch|set|make|turn)\b/i.test(s) && (s.includes("maya") || s.includes("my ai") || s.includes("app theme"))) && targetThemeId) {
		saveCustomAIConfig({
			...loadCustomAIConfig(),
			themeId: targetThemeId
		}, true);
		const palette = THEME_PALETTES.find((p) => p.themeId === targetThemeId);
		return {
			handled: true,
			action: "customize",
			message: `🎨 **Theme Updated to ${palette?.themeName || targetThemeId}!**\n\nI have customized the full look of My AI. All buttons, glowing borders, and navigation highlights have shifted to **${palette?.themeName}**.\n\n*(Tip: If you ever want to go back, simply say **"make it before how it was"** and I will restore your previous theme immediately!)*`
		};
	}
	if (s.includes("in place of") || s.includes("instead of") || s.includes("add") && s.includes("tab")) {
		const current = loadCustomAIConfig();
		let updatedTabs = [...current.tabs];
		let changed = false;
		if (s.includes("video")) {
			updatedTabs = updatedTabs.map((t) => t.id === "video" ? {
				...t,
				enabled: true
			} : t);
			if (s.includes("project")) updatedTabs = updatedTabs.map((t) => t.id === "projects" ? {
				...t,
				enabled: false
			} : t);
			if (s.includes("co-work") || s.includes("cowork")) updatedTabs = updatedTabs.map((t) => t.id === "cowork" ? {
				...t,
				enabled: false
			} : t);
			if (s.includes("no code") || s.includes("no-code") || s.includes("build")) updatedTabs = updatedTabs.map((t) => t.id === "build" ? {
				...t,
				enabled: false
			} : t);
			changed = true;
		}
		if (changed) {
			saveCustomAIConfig({
				...current,
				tabs: updatedTabs
			}, true);
			return {
				handled: true,
				action: "customize",
				message: `🧩 **Navigation Modules Customized!**\n\nI have updated your My AI top navigation tabs as requested. Active modules now include:\n${updatedTabs.filter((t) => t.enabled).map((t) => `• **${t.label}**`).join("\n")}\n\n*(Tip: You can say **"make it before how it was"** at any time to undo and restore your previous layout.)*`
			};
		}
	}
	return { handled: false };
}
export { saveCustomAIConfig as a, Blocks as c, loadCustomAIConfig as i, THEME_PALETTES as n, Plug as o, interpretCustomAIPrompt as r, Film as s, DEFAULT_TABS as t };
