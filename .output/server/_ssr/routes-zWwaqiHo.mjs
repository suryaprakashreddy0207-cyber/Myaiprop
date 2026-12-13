import { o as __toESM } from "../_runtime.mjs";
import { F as resolveQueuedDestination, N as ensureLocalSessionSynced, P as isUserAuthenticated } from "./router-B7OpMlde.mjs";
import { f as onAuthStateChanged } from "../_libs/firebase__auth.mjs";
import { a as ensureAuthReady, n as auth } from "./client-B7V_UhXt.mjs";
import { t as MyAIDesignHero } from "./myai-design-hero-BExs31e2.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import "../_libs/firebase.mjs";
import { kt as Lock } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-zWwaqiHo.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function IndexPage() {
	const navigate = useNavigate();
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const [mode, setMode] = (0, import_react.useState)("app");
	const [selectedModel, setSelectedModel] = (0, import_react.useState)("terra");
	const [loginRequiredNotice, setLoginRequiredNotice] = (0, import_react.useState)(null);
	const enterAppIfAuthenticated = (0, import_react.useCallback)((preferBuild = false) => {
		if (!isUserAuthenticated()) return false;
		ensureLocalSessionSynced();
		if (resolveQueuedDestination(preferBuild) === "/build") navigate({
			to: "/build",
			replace: true
		});
		else navigate({
			to: "/chat/$threadId",
			params: { threadId: "default" },
			replace: true
		});
		return true;
	}, [navigate]);
	(0, import_react.useEffect)(() => {
		let active = true;
		ensureAuthReady().catch(() => null).finally(() => {
			if (active) enterAppIfAuthenticated();
		});
		const unsubFirebase = onAuthStateChanged(auth, (fbUser) => {
			if (!active || !fbUser) return;
			enterAppIfAuthenticated();
		});
		const handleAuthChanged = () => {
			if (!active) return;
			enterAppIfAuthenticated();
		};
		window.addEventListener("myaipro_auth_changed", handleAuthChanged);
		return () => {
			active = false;
			unsubFirebase();
			window.removeEventListener("myaipro_auth_changed", handleAuthChanged);
		};
	}, [enterAppIfAuthenticated]);
	const persistPendingPrompt = (text) => {
		const trimmed = text.trim();
		try {
			if (trimmed) {
				sessionStorage.setItem("myaipro_builder_prompt_transfer", trimmed);
				localStorage.setItem("myaipro_builder_prompt_transfer", trimmed);
			}
			sessionStorage.setItem("myaipro_landing_mode", mode);
			sessionStorage.setItem("myaipro_landing_model", selectedModel);
			localStorage.setItem("myaipro_landing_mode", mode);
			localStorage.setItem("myaipro_landing_model", selectedModel);
		} catch {}
	};
	const openLoginInterface = (withBuildRedirect) => {
		if (prompt.trim()) persistPendingPrompt(prompt);
		if (enterAppIfAuthenticated(withBuildRedirect)) return;
		navigate({
			to: "/auth",
			search: withBuildRedirect ? { redirect: "/build" } : {}
		});
	};
	const handlePromptAction = (reason) => {
		const trimmed = prompt.trim();
		if (trimmed) persistPendingPrompt(trimmed);
		if (enterAppIfAuthenticated(Boolean(trimmed))) return;
		setLoginRequiredNotice(reason || (trimmed ? "Please log in to continue generating your design from this prompt." : "Please log in to enter a prompt and start designing."));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MyAIDesignHero, {
		header: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-center justify-between px-6 py-5 sm:px-10 sm:py-7",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[22px] font-semibold tracking-tight text-white whitespace-nowrap",
					children: "My AI"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full border border-white/25 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium tracking-[0.1em] text-white/80 uppercase whitespace-nowrap",
					children: "BETA"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => openLoginInterface(false),
				className: "rounded-full bg-white px-6 py-2 text-sm font-medium text-neutral-950 shadow-sm hover:bg-neutral-200 active:scale-[0.98] transition cursor-pointer whitespace-nowrap shrink-0",
				children: "Try now"
			})]
		}),
		prompt,
		onPromptChange: (val) => {
			setPrompt(val);
			if (loginRequiredNotice) setLoginRequiredNotice(null);
		},
		onSubmitPrompt: () => handlePromptAction(),
		mode,
		onModeChange: setMode,
		selectedModel,
		onModelChange: setSelectedModel,
		onPlusClick: () => handlePromptAction("Please log in to attach files or images."),
		onVoiceClick: () => handlePromptAction("Please log in to use voice input."),
		inlineBanner: loginRequiredNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-400/35 bg-indigo-500/15 px-3.5 py-2.5 text-left animate-in fade-in slide-in-from-bottom-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex size-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/25 text-indigo-200",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-3.5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs sm:text-[13px] text-indigo-100 leading-snug",
					children: loginRequiredNotice
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setLoginRequiredNotice(null),
					className: "rounded-xl px-2.5 py-1.5 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white transition cursor-pointer",
					children: "Dismiss"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => openLoginInterface(Boolean(prompt.trim())),
					className: "rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-950 shadow hover:bg-neutral-200 transition cursor-pointer whitespace-nowrap",
					children: "Log in"
				})]
			})]
		}) : void 0
	});
}
export { IndexPage as component };
