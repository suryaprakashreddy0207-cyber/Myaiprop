import { o as __toESM } from "../_runtime.mjs";
import { r as withBasePath } from "./ssr.mjs";
import { H as usePWAInstall, L as cn, V as getStandaloneLaunchUrl } from "./router-B7OpMlde.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { Dn as CircleCheck, L as Share, O as SquarePlus, dn as Download, j as Smartphone, sn as ExternalLink } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/pwa-install-card-g6sOQEpe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
		const filteredTabs = (Array.isArray(parsed.tabs) && parsed.tabs.length > 0 ? parsed.tabs : DEFAULT_TABS).filter((t) => t.id !== "voice" && t.path !== "/voice" && t.id !== "video" && t.id !== "cowork" && t.path !== "/cowork" && t.id !== "paper" && t.path !== "/paper-text" && t.id !== "plugins" && t.path !== "/plugins");
		const byId = new Map(filteredTabs.map((t) => [t.id, t]));
		const sanitizedTabs = DEFAULT_TABS.map((defTab) => {
			const existing = byId.get(defTab.id);
			return existing ? {
				...defTab,
				...existing,
				enabled: defTab.id === "build" ? true : existing.enabled
			} : defTab;
		});
		for (const extra of filteredTabs) if (!DEFAULT_TABS.some((d) => d.id === extra.id)) sanitizedTabs.push(extra);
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
function PWAInstallCard({ variant = "dark", className }) {
	const { isInstallable, isInstalled, isIOS, isInIframe, promptNativeInstall, downloadApp } = usePWAInstall();
	const [installingNative, setInstallingNative] = (0, import_react.useState)(false);
	const [downloadingFile, setDownloadingFile] = (0, import_react.useState)(false);
	const [downloadedFile, setDownloadedFile] = (0, import_react.useState)(false);
	const [showIOSGuide, setShowIOSGuide] = (0, import_react.useState)(false);
	const [showBrowserInstallHint, setShowBrowserInstallHint] = (0, import_react.useState)(false);
	if (isInstalled) return null;
	async function handleInstallAppClick() {
		if (installingNative) return;
		setInstallingNative(true);
		setShowBrowserInstallHint(false);
		try {
			const outcome = await promptNativeInstall();
			if (outcome === "installed") toast.success("My AI Pro is installing onto your device with your app logo.");
			else if (outcome === "dismissed") toast.info("Installation cancelled. You can tap Install App anytime from your browser menu.");
			else if (outcome === "ios-instructions") setShowIOSGuide(true);
			else {
				setShowBrowserInstallHint(true);
				if (isInIframe) toast.info("Open the app in a browser tab first, then tap Install App to install directly.");
				else toast.info("Use your browser's Install icon in the address bar or menu, or click Download App.");
			}
		} finally {
			setInstallingNative(false);
		}
	}
	async function handleDownloadClick() {
		if (downloadingFile) return;
		setDownloadingFile(true);
		try {
			if (await downloadApp()) {
				setDownloadedFile(true);
				toast.success("My-AI-Pro.html downloaded to your device with the official logo.");
			}
		} finally {
			setDownloadingFile(false);
		}
	}
	const isDark = variant === "dark";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("rounded-2xl border p-4 transition", isDark ? "border-white/[0.1] bg-[#1b1b1b] text-white" : "border-zinc-200 bg-white text-zinc-900", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: withBasePath("/logo.png"),
					alt: "My AI Pro Logo",
					className: cn("size-12 shrink-0 rounded-xl object-cover", isDark ? "ring-1 ring-white/15" : "ring-1 ring-black/10")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
						className: cn("text-sm font-semibold leading-tight", isDark ? "text-white" : "text-zinc-900"),
						children: "Install or Download My AI Pro"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: cn("mt-1 text-xs leading-relaxed", isDark ? "text-neutral-300" : "text-zinc-500"),
						children: isInstallable ? "Ready to install directly onto your device with the official My AI Pro logo." : "Install directly as a device app or download the portable workspace."
					})]
				})]
			}),
			downloadedFile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs", isDark ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20" : "bg-emerald-50 text-emerald-700 border border-emerald-200"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "truncate",
					children: "Saved My-AI-Pro.html to your Downloads folder"
				})]
			}),
			showIOSGuide && isIOS && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("mt-3 rounded-xl border p-3 text-xs space-y-1.5", isDark ? "border-white/[0.1] bg-[#242424] text-neutral-200" : "border-zinc-200 bg-zinc-50 text-zinc-700"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "font-semibold flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, { className: "size-3.5 text-neutral-300 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Install on iPhone / iPad" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: isDark ? "text-neutral-300" : "text-zinc-600",
						children: [
							"1. Tap the ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Share" }),
							" icon in Safari's toolbar."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: cn("flex items-center gap-1", isDark ? "text-neutral-300" : "text-zinc-600"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "2. Select" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePlus, { className: "size-3.5 text-neutral-300 shrink-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Add to Home Screen" }),
							"."
						]
					})
				]
			}),
			showBrowserInstallHint && !isIOS && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("mt-3 rounded-xl border p-3 text-xs leading-relaxed", isDark ? "border-white/[0.1] bg-[#242424] text-neutral-300" : "border-zinc-200 bg-zinc-50 text-zinc-600"),
				children: isInIframe ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"Browser direct install requires a top-level tab. Click ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Open Tab" }),
					", then use your browser's ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Install app" }),
					" menu."
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"Your browser hasn't surfaced the install prompt yet. Tap your browser's address-bar ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Install" }),
					" icon or menu → ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Install app" }),
					", or use ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Download App" }),
					"."
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3.5 flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: installingNative,
						onClick: () => void handleInstallAppClick(),
						className: cn("flex flex-1 min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition active:scale-[0.99] cursor-pointer disabled:opacity-60 whitespace-nowrap", isDark ? "bg-white text-neutral-950 hover:bg-neutral-200" : "bg-zinc-900 text-white hover:bg-zinc-800"),
						title: isInstallable ? "Install My AI Pro directly onto your device" : "Trigger browser app installation",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: installingNative ? "Installing..." : "Install App" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: downloadingFile,
						onClick: () => void handleDownloadClick(),
						className: cn("flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition active:scale-[0.99] cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0", isDark ? "border-white/[0.1] bg-[#242424] text-neutral-200 hover:bg-[#2d2d2d]" : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: downloadingFile ? "Downloading..." : downloadedFile ? "Download Again" : "Download App" })]
					}),
					isInIframe && typeof window !== "undefined" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: getStandaloneLaunchUrl("/chat/default?install=1"),
						target: "_blank",
						rel: "noopener noreferrer",
						className: cn("flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition whitespace-nowrap shrink-0", isDark ? "border-white/[0.1] bg-[#242424] text-neutral-200 hover:bg-[#2d2d2d]" : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"),
						title: "Open in standalone browser tab for direct device installation",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Tab" })]
					})
				]
			})
		]
	});
}
function PWAInstallButton({ className }) {
	const { isInstallable, isInstalled, isIOS, isInIframe, promptNativeInstall, downloadApp } = usePWAInstall();
	const [installing, setInstalling] = (0, import_react.useState)(false);
	if (isInstalled) return null;
	async function handleClick() {
		if (installing) return;
		setInstalling(true);
		try {
			const outcome = await promptNativeInstall();
			if (outcome === "installed") toast.success("My AI Pro is installing onto your device.");
			else if (outcome === "ios-instructions") toast.info("Tap Share in Safari, then choose Add to Home Screen.");
			else if (outcome === "unavailable") {
				if (isInIframe) {
					toast.info("Opening standalone tab so your browser can install My AI Pro directly.");
					const link = document.createElement("a");
					link.href = getStandaloneLaunchUrl("/chat/default?install=1");
					link.target = "_blank";
					link.rel = "noopener noreferrer";
					document.body.appendChild(link);
					link.click();
					document.body.removeChild(link);
				} else {
					await downloadApp();
					toast.success("Downloaded My-AI-Pro.html portable workspace.");
				}
			}
		} finally {
			setInstalling(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => void handleClick(),
		disabled: installing,
		className: cn("flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#242424] px-3 py-1.5 text-xs font-semibold text-neutral-100 hover:bg-[#2d2d2d] hover:text-white transition-all active:scale-95 cursor-pointer disabled:opacity-60", className),
		title: isInstallable ? "Install My AI Pro on your device" : isIOS ? "Add My AI Pro to Home Screen" : "Install / Open My AI Pro as App",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3.5 shrink-0 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "hidden sm:inline whitespace-nowrap",
			children: installing ? "Installing..." : "Install App"
		})]
	});
}
export { interpretCustomAIPrompt as a, THEME_PALETTES as i, PWAInstallButton as n, loadCustomAIConfig as o, PWAInstallCard as r, saveCustomAIConfig as s, DEFAULT_TABS as t };
