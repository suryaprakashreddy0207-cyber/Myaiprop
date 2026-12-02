import { i as __toESM } from "./rolldown-runtime-BtDSRbSq.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
import { P as Telescope, T as cn, X as MessageSquare, ot as Folder, qt as useNavigate } from "./index-CLPoAEha.js";
import { c as Blocks, i as loadCustomAIConfig, o as Plug, s as Film } from "./custom-ai-theme-C6WlpgxN.js";
import { t as Bot } from "./bot-ByqIfbxi.js";
import { t as FileText } from "./file-text-Qrg5Rd_E.js";
import { t as Mic } from "./mic-BNBX-fc2.js";
import { t as require_jsx_runtime } from "./jsx-runtime-iS9gvXLo.js";
// src/components/feature-nav-bar.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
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
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "relative mx-auto flex max-w-3xl items-center rounded-full bg-[#081126]/90 border border-blue-500/25 p-1.5 shadow-[0_4px_24px_rgba(0,0,0,0.6),0_0_20px_rgba(37,99,235,0.2)] backdrop-blur-2xl",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex w-full items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth px-1",
				children: tabs.map((item) => {
					const isActive = activeTab === item.id || activeTab === item.path;
					const Icon = ICON_MAP[item.id] || MessageSquare;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							if (!isActive) navigate({ to: item.path });
						},
						className: cn("flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer select-none", isActive ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-[0_0_18px_rgba(56,189,248,0.5)] ring-1 ring-cyan-400/80 scale-[1.02]" : "text-blue-200/75 hover:text-white hover:bg-white/10 active:scale-95"),
						title: `Switch to ${item.label}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: cn("size-3.5 shrink-0 transition-colors", isActive ? "text-white" : "text-blue-300/80 group-hover:text-white") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "whitespace-nowrap",
							children: item.label
						})]
					}, item.id);
				})
			})
		})
	});
}
export { FeatureNavBar as t };
