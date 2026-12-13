import { o as __toESM } from "../_runtime.mjs";
import { L as cn } from "./router-B7OpMlde.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { D as Square, Nn as ChevronDown, Pn as Check, Yn as AudioLines, Zn as ArrowUp, _t as Monitor, j as Smartphone, k as Sparkles, nt as Plus, pt as Palette } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/myai-design-hero-BExs31e2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BEAM_THEMES = {
	indigo: {
		label: "Studio Graphite",
		beamCore: "rgba(255, 255, 255, 0.06)",
		beamMid: "rgba(255, 255, 255, 0.03)",
		beamOuter: "rgba(255, 255, 255, 0.01)",
		bottomWash: "rgba(255, 255, 255, 0.03)",
		cardAura: "rgba(255, 255, 255, 0.02)",
		dotColor: "bg-neutral-400"
	},
	cyan: {
		label: "Soft Silver",
		beamCore: "rgba(255, 255, 255, 0.07)",
		beamMid: "rgba(229, 229, 229, 0.03)",
		beamOuter: "rgba(255, 255, 255, 0.01)",
		bottomWash: "rgba(255, 255, 255, 0.03)",
		cardAura: "rgba(255, 255, 255, 0.02)",
		dotColor: "bg-neutral-300"
	},
	emerald: {
		label: "Aurora Mint",
		beamCore: "rgba(52, 211, 153, 0.08)",
		beamMid: "rgba(16, 185, 129, 0.04)",
		beamOuter: "rgba(16, 185, 129, 0.01)",
		bottomWash: "rgba(16, 185, 129, 0.03)",
		cardAura: "rgba(52, 211, 153, 0.02)",
		dotColor: "bg-emerald-400"
	},
	amber: {
		label: "Warm Amber",
		beamCore: "rgba(251, 191, 36, 0.07)",
		beamMid: "rgba(245, 158, 11, 0.03)",
		beamOuter: "rgba(245, 158, 11, 0.01)",
		bottomWash: "rgba(245, 158, 11, 0.03)",
		cardAura: "rgba(251, 191, 36, 0.02)",
		dotColor: "bg-amber-400"
	}
};
var DESIGN_MODELS = [{
	id: "terra",
	label: "My AI 2.0 Terra",
	subtitle: "Deep UI & multi-file app engine"
}, {
	id: "myai",
	label: "My AI 1.1",
	subtitle: "Fast generation & live iteration"
}];
function MyAIAmbientBackdrop({ beamTheme = "indigo" }) {
	const activeTheme = BEAM_THEMES[beamTheme] || BEAM_THEMES.indigo;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#141414]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "absolute inset-0 transition-all duration-500",
			style: { background: `radial-gradient(60% 45% at 50% 42%, ${activeTheme.beamCore} 0%, ${activeTheme.bottomWash} 48%, transparent 100%)` }
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "absolute inset-0 opacity-30",
			style: {
				backgroundImage: "radial-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px)",
				backgroundSize: "24px 24px",
				maskImage: "radial-gradient(ellipse 88% 82% at 50% 46%, #000 45%, transparent 100%)",
				WebkitMaskImage: "radial-gradient(ellipse 88% 82% at 50% 46%, #000 45%, transparent 100%)"
			}
		})]
	});
}
function MyAIDesignHero({ header, prompt, onPromptChange, onSubmitPrompt, mode, onModeChange, selectedModel, onModelChange, onPlusClick, onVoiceClick, isVoiceListening = false, isBuilding = false, onStopBuild, inlineBanner, gameButtonSlot, belowCardSlot, centerOverrideSlot, topModals, bottomModals, className }) {
	const [modelMenuOpen, setModelMenuOpen] = (0, import_react.useState)(false);
	const [beamTheme, setBeamTheme] = (0, import_react.useState)("indigo");
	const textareaRef = (0, import_react.useRef)(null);
	const cycleTheme = () => {
		const order = [
			"indigo",
			"cyan",
			"emerald",
			"amber"
		];
		const nextIdx = (order.indexOf(beamTheme) + 1) % order.length;
		setBeamTheme(order[nextIdx]);
	};
	const activeTheme = BEAM_THEMES[beamTheme];
	const activeModelObj = DESIGN_MODELS.find((m) => m.id === selectedModel) || DESIGN_MODELS[0];
	const isMultilineCode = prompt.includes("\n") && prompt.length > 140;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("relative flex min-h-[100dvh] flex-col overflow-hidden bg-[#141414] text-neutral-100 font-sans selection:bg-white/20 selection:text-white", className),
		children: [
			topModals,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MyAIAmbientBackdrop, { beamTheme }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative z-20 shrink-0",
				children: header
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-12 pt-4 sm:px-6 overflow-y-auto",
				children: centerOverrideSlot ? centerOverrideSlot : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full max-w-[760px] text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mx-auto max-w-[640px] text-4xl font-semibold tracking-[-0.025em] text-white leading-[1.1] sm:text-5xl md:text-[54px] text-balance",
							children: "Design at the speed of AI"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mx-auto mt-4 max-w-xl text-sm font-normal text-neutral-400 sm:text-[15.5px]",
							children: "Transform ideas into UI designs for mobile and web applications"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative mt-10 w-full max-w-[740px]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-[24px] border border-white/[0.1] bg-[#1b1b1b] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.65)] transition-all",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									ref: textareaRef,
									value: prompt,
									onChange: (e) => onPromptChange(e.target.value),
									onKeyDown: (e) => {
										if (e.key === "Enter" && !e.shiftKey && !isMultilineCode) {
											e.preventDefault();
											onSubmitPrompt();
										} else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
											e.preventDefault();
											onSubmitPrompt();
										}
									},
									rows: isMultilineCode ? 9 : 3,
									placeholder: mode === "app" ? "What native mobile app shall we design?" : "What web application shall we design?",
									className: cn("w-full resize-none bg-transparent leading-relaxed text-white placeholder:text-neutral-500 outline-none", isMultilineCode ? "min-h-[170px] max-h-[340px] rounded-xl border border-white/[0.08] bg-[#242424] p-3 font-mono text-xs overflow-y-auto" : "text-[15px] sm:text-base")
								}),
								inlineBanner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3",
									children: inlineBanner
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex flex-wrap items-center justify-between gap-3 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: onPlusClick,
												className: "flex size-9 items-center justify-center rounded-full bg-[#242424] border border-white/[0.08] text-neutral-300 hover:bg-white/[0.1] hover:text-white transition cursor-pointer",
												"aria-label": "Attach files or repository",
												title: "Attach images, folder, or GitHub repository",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => onModeChange("app"),
												className: cn("inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer whitespace-nowrap", mode === "app" ? "bg-white text-neutral-950 font-semibold shadow-sm" : "bg-[#242424] border border-white/[0.08] text-neutral-400 hover:bg-white/[0.08] hover:text-white"),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "App" })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => onModeChange("web"),
												className: cn("inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer whitespace-nowrap", mode === "web" ? "bg-white text-neutral-950 font-semibold shadow-sm" : "bg-[#242424] border border-white/[0.08] text-neutral-400 hover:bg-white/[0.08] hover:text-white"),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Web" })]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: cycleTheme,
												className: "flex size-9 items-center justify-center rounded-full text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
												title: `Theme accent: ${activeTheme.label}`,
												"aria-label": "Switch ambient theme",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, { className: "size-4" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setModelMenuOpen((v) => !v),
													className: "inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#242424] px-3.5 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/[0.1] hover:text-white transition cursor-pointer whitespace-nowrap",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5 text-neutral-300" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeModelObj.label }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-1.5 rounded-full", activeTheme.dotColor) }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-3.5 text-neutral-400" })
													]
												}), modelMenuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "fixed inset-0 z-20",
													onClick: () => setModelMenuOpen(false)
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "absolute right-0 bottom-full mb-2 w-60 rounded-2xl border border-white/[0.12] bg-[#1f1f1f] p-1.5 shadow-2xl z-30",
													children: DESIGN_MODELS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															onModelChange(m.id);
															setModelMenuOpen(false);
														},
														className: cn("flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition cursor-pointer", selectedModel === m.id ? "bg-white/[0.1] text-white" : "text-neutral-400 hover:bg-white/[0.06] hover:text-white"),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "text-xs font-semibold truncate",
																children: m.label
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "text-[11px] text-neutral-500 truncate",
																children: m.subtitle
															})]
														}), selectedModel === m.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5 shrink-0 text-white" })]
													}, m.id))
												})] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: onVoiceClick,
												className: cn("flex size-9 items-center justify-center rounded-full transition cursor-pointer", isVoiceListening ? "bg-red-500/20 text-red-400 ring-1 ring-red-400/50 animate-pulse" : "text-neutral-400 hover:bg-white/[0.08] hover:text-white"),
												title: isVoiceListening ? "Stop listening" : "Voice input",
												"aria-label": isVoiceListening ? "Stop voice input" : "Voice input",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, { className: "size-4" })
											}),
											gameButtonSlot,
											isBuilding && onStopBuild ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: onStopBuild,
												"aria-label": "Stop building",
												title: "Stop generating",
												className: "relative flex size-9 items-center justify-center rounded-full bg-red-500/20 text-white hover:bg-red-500/35 transition cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 rounded-full border-2 border-transparent border-t-white border-r-neutral-400 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "size-3 fill-white text-white rounded-[2px] relative z-10" })]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: onSubmitPrompt,
												className: cn("flex size-9 items-center justify-center rounded-full transition cursor-pointer", prompt.trim() ? "bg-white text-neutral-950 hover:bg-neutral-200 shadow-sm" : "bg-[#242424] text-neutral-500 hover:bg-white/[0.1] hover:text-white"),
												title: "Submit prompt",
												"aria-label": "Submit prompt",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "size-4" })
											})
										]
									})]
								})
							]
						})
					}),
					belowCardSlot
				] })
			}),
			bottomModals
		]
	});
}
export { MyAIDesignHero as t };
