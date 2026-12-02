import { o as __toESM } from "../_runtime.mjs";
import { H as usePWAInstall, V as getStandaloneLaunchUrl } from "./router-FkzyPdVV.mjs";
import { r as withBasePath } from "./ssr.mjs";
import { t as cn } from "./utils-DWGjSd5x.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Smartphone, D as SquarePlus, F as Share, Tn as CircleCheck, an as ExternalLink, ln as Download } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/pwa-install-card-DWnSPZdl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
			else if (outcome === "dismissed") toast.info("Installation cancelled. You can tap Install App anytime from Settings.");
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
		className: cn("rounded-2xl border p-4 transition", isDark ? "border-blue-500/25 bg-[#0a1632] text-white" : "border-zinc-200 bg-white text-zinc-900", className),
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
						className: cn("mt-1 text-xs leading-relaxed", isDark ? "text-slate-300" : "text-zinc-500"),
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
				className: cn("mt-3 rounded-xl border p-3 text-xs space-y-1.5", isDark ? "border-blue-400/25 bg-[#070e20] text-slate-200" : "border-zinc-200 bg-zinc-50 text-zinc-700"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "font-semibold flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, { className: "size-3.5 text-blue-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Install on iPhone / iPad" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: isDark ? "text-slate-300" : "text-zinc-600",
						children: [
							"1. Tap the ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Share" }),
							" icon in Safari's toolbar."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: cn("flex items-center gap-1", isDark ? "text-slate-300" : "text-zinc-600"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "2. Select" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePlus, { className: "size-3.5 text-blue-400 shrink-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Add to Home Screen" }),
							"."
						]
					})
				]
			}),
			showBrowserInstallHint && !isIOS && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("mt-3 rounded-xl border p-3 text-xs leading-relaxed", isDark ? "border-blue-400/25 bg-[#070e20] text-slate-300" : "border-zinc-200 bg-zinc-50 text-zinc-600"),
				children: isInIframe ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"Browser direct install requires a top-level tab. Click ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Open Tab" }),
					", then open ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Settings → Install App" }),
					"."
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
						className: cn("flex flex-1 min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition active:scale-[0.99] cursor-pointer disabled:opacity-60 whitespace-nowrap", isDark ? "bg-blue-600 text-white hover:bg-blue-500" : "bg-zinc-900 text-white hover:bg-zinc-800"),
						title: isInstallable ? "Install My AI Pro directly onto your device" : "Trigger browser app installation",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: installingNative ? "Installing..." : "Install App" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: downloadingFile,
						onClick: () => void handleDownloadClick(),
						className: cn("flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition active:scale-[0.99] cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0", isDark ? "border-blue-500/25 bg-[#070e20] text-slate-200 hover:bg-blue-950/60" : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: downloadingFile ? "Downloading..." : downloadedFile ? "Download Again" : "Download App" })]
					}),
					isInIframe && typeof window !== "undefined" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: getStandaloneLaunchUrl("/chat/default?install=1"),
						target: "_blank",
						rel: "noopener noreferrer",
						className: cn("flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition whitespace-nowrap shrink-0", isDark ? "border-blue-500/25 bg-[#070e20] text-slate-200 hover:bg-blue-950/60" : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"),
						title: "Open in standalone browser tab for direct device installation",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Tab" })]
					})
				]
			})
		]
	});
}
export { PWAInstallCard as t };
