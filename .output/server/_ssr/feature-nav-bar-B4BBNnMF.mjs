import { o as __toESM } from "../_runtime.mjs";
import { L as cn } from "./router-B7OpMlde.mjs";
import { n as PWAInstallButton, o as loadCustomAIConfig } from "./pwa-install-card-g6sOQEpe.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as Telescope, Kn as Blocks, Un as Bot, Yt as Folder, bt as Mic, nn as FileText, rt as Plug, tn as Film, xt as MessageSquare } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/feature-nav-bar-B4BBNnMF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ICON_MAP = {
	chat: MessageSquare,
	paper: FileText,
	projects: Folder,
	plugins: Plug,
	build: Blocks,
	research: Telescope,
	cowork: Bot,
	video: Film,
	voice: Mic,
	voices: Mic
};
function FeatureNavBar({ activeTab, className, variant = "top" }) {
	const navigate = useNavigate();
	const [tabs, setTabs] = (0, import_react.useState)(() => {
		return loadCustomAIConfig().tabs.filter((t) => t.enabled && t.id !== "plugins" && t.id !== "paper" && t.id !== "voice" && t.id !== "cowork" && t.path !== "/cowork");
	});
	(0, import_react.useEffect)(() => {
		const handleUpdate = () => {
			setTabs(loadCustomAIConfig().tabs.filter((t) => t.enabled && t.id !== "plugins" && t.id !== "paper" && t.id !== "voice" && t.id !== "cowork" && t.path !== "/cowork"));
		};
		window.addEventListener("myaipro_custom_config_updated", handleUpdate);
		return () => window.removeEventListener("myaipro_custom_config_updated", handleUpdate);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("w-full max-w-full px-2 sm:px-4", variant === "top" ? "py-2" : "py-1.5", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative mx-auto flex max-w-4xl items-center gap-2 rounded-full bg-[#1b1b1b]/95 border border-white/[0.1] p-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.55)] backdrop-blur-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-1 min-w-0 items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth px-1",
				children: tabs.map((item) => {
					const isActive = activeTab === item.id || activeTab === item.path;
					const Icon = ICON_MAP[item.id] || MessageSquare;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							if (!isActive) navigate({ to: item.path });
						},
						className: cn("flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer select-none", isActive ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-400 hover:text-white hover:bg-white/[0.06] active:scale-95"),
						title: `Switch to ${item.label}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: cn("size-3.5 shrink-0 transition-colors", isActive ? "text-neutral-950" : "text-neutral-400") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "whitespace-nowrap",
							children: item.label
						})]
					}, item.id);
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallButton, {})]
		})
	});
}
export { FeatureNavBar as t };
