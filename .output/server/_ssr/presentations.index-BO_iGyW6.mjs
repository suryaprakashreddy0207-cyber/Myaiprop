import { o as __toESM } from "../_runtime.mjs";
import { L as cn, T as useImageModelsCatalog, z as useServerFn } from "./router-B7OpMlde.mjs";
import { d as listPresentations, o as generatePresentation, r as deletePresentation, s as generatePresentationOutline, t as SharePresentationModal } from "./share-presentation-modal-CkRLXMUI.mjs";
import { c as saveAllPresentations, o as loadAllPresentations, r as getCurrentUserEmail, t as ImageModelTrainerModal } from "./presentations-store-BauUZc9r.mjs";
import { a as require_jsx_runtime, i as useQueryClient, n as useQuery, o as require_react, t as useMutation } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { $ as Presentation, C as Telescope, It as Layers, Nn as ChevronDown, R as Share2, U as Search, Yt as Folder, _n as Cpu, g as Trash2, it as Play, jn as ChevronRight, jt as LoaderCircle, k as Sparkles, n as X, nt as Plus, s as Users, xt as MessageSquare } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/presentations.index-BO_iGyW6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PresentationsIndexPage() {
	const navigate = useNavigate();
	const qc = useQueryClient();
	const listFn = useServerFn(listPresentations);
	const genFn = useServerFn(generatePresentation);
	const outlineFn = useServerFn(generatePresentationOutline);
	const delFn = useServerFn(deletePresentation);
	const [activeTab, setActiveTab] = (0, import_react.useState)("created");
	const [topic, setTopic] = (0, import_react.useState)("");
	const [count, setCount] = (0, import_react.useState)(5);
	const [selectedModel, setSelectedModel] = (0, import_react.useState)("myai");
	const [selectedStyle, setSelectedStyle] = (0, import_react.useState)("photorealistic");
	const [autoGenerateImages, setAutoGenerateImages] = (0, import_react.useState)(true);
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const [genProgress, setGenProgress] = (0, import_react.useState)(0);
	const [genStage, setGenStage] = (0, import_react.useState)("");
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [decks, setDecks] = (0, import_react.useState)(() => loadAllPresentations());
	const [activeShareDeck, setActiveShareDeck] = (0, import_react.useState)(null);
	const [deleteConfirmDeck, setDeleteConfirmDeck] = (0, import_react.useState)(null);
	const [outline, setOutline] = (0, import_react.useState)(null);
	const [expandedOutlineIdx, setExpandedOutlineIdx] = (0, import_react.useState)(null);
	const [isGeneratingOutline, setIsGeneratingOutline] = (0, import_react.useState)(false);
	const [isTrainerOpen, setIsTrainerOpen] = (0, import_react.useState)(false);
	const { allSelectableModels: imageModels, trainedModels, activeModelId: activeImageModelId, selectModel: selectImageModel } = useImageModelsCatalog();
	const currentEmail = (0, import_react.useMemo)(() => getCurrentUserEmail(), []);
	const { data: serverDecks = [] } = useQuery({
		queryKey: ["presentations"],
		queryFn: () => listFn()
	});
	(0, import_react.useEffect)(() => {
		function refreshDecks() {
			setDecks(loadAllPresentations());
		}
		window.addEventListener("myaipro_presentations_updated", refreshDecks);
		return () => window.removeEventListener("myaipro_presentations_updated", refreshDecks);
	}, []);
	(0, import_react.useEffect)(() => {
		if (serverDecks && Array.isArray(serverDecks) && serverDecks.length > 0) setDecks((prev) => {
			const map = /* @__PURE__ */ new Map();
			for (const d of prev) map.set(d.id, d);
			for (const s of serverDecks) if (!map.has(s.id)) map.set(s.id, {
				id: s.id,
				title: s.title,
				topic: s.topic,
				ownerEmail: currentEmail,
				sharedWith: [],
				slideCount: (s.slides ?? []).length || 5,
				cover: s.cover || s.slides?.[0]?.image_url || null,
				slides: s.slides || [],
				updated_at: s.updated_at || (/* @__PURE__ */ new Date()).toISOString()
			});
			const merged = Array.from(map.values()).sort((a, b) => new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime());
			saveAllPresentations(merged);
			return merged;
		});
	}, [serverDecks, currentEmail]);
	async function handleRequestOutline() {
		if (!topic.trim()) {
			toast.error("Please enter a presentation topic or idea");
			return;
		}
		setIsGeneratingOutline(true);
		try {
			const res = await outlineFn({ data: {
				topic: topic.trim(),
				slideCount: count,
				model: selectedModel
			} });
			if (res && res.slides) {
				setOutline({
					userPrompt: topic.trim(),
					title: res.title || topic.trim(),
					slides: res.slides
				});
				setExpandedOutlineIdx(0);
				toast.success("Presentation outline generated! Confirm to create slides.");
			}
		} catch {
			toast.error("Could not generate outline. Please try again.");
		} finally {
			setIsGeneratingOutline(false);
		}
	}
	const genMut = useMutation({
		mutationFn: async (customOutlineSlides) => {
			const activeTopic = outline?.userPrompt || topic;
			if (!activeTopic.trim()) {
				toast.error("Please enter a presentation topic or idea");
				return;
			}
			setGenerating(true);
			setGenProgress(15);
			setGenStage("Researching key themes & structuring narrative...");
			const startTime = Date.now();
			const targetDuration = 1e4;
			const timer = setInterval(() => {
				const elapsed = Date.now() - startTime;
				const pct = Math.min(95, Math.floor(elapsed / targetDuration * 95));
				setGenProgress(pct);
				if (elapsed < 3e3) setGenStage("Structuring slide flow & executive narrative (1/4)...");
				else if (elapsed < 6e3) setGenStage("Writing concise bullet points & data points (2/4)...");
				else if (elapsed < 9e3) setGenStage(selectedStyle === "ghibli" ? "Generating Studio Ghibli art style aesthetics (3/4)..." : "Applying high-contrast visual themes & typography (3/4)...");
				else setGenStage("Finalizing slides for Canva-style editing (4/4)...");
			}, 350);
			try {
				const isGhibli = selectedStyle === "ghibli" || /ghibli|anime|watercolor/i.test(activeTopic);
				const slidesToUse = customOutlineSlides || outline?.slides;
				const activeTrained = activeImageModelId.startsWith("trained:") ? trainedModels.find((m) => `trained:${m.id}` === activeImageModelId) : void 0;
				const res = await genFn({ data: {
					topic: activeTopic.trim(),
					slideCount: slidesToUse?.length || count,
					style: isGhibli ? "ghibli" : selectedStyle,
					includeImages: autoGenerateImages,
					model: selectedModel,
					imageModel: activeImageModelId,
					trainedStyleProfile: activeTrained?.styleProfile,
					outlineSlides: slidesToUse
				} });
				clearInterval(timer);
				setGenProgress(100);
				setGenStage("Ready!");
				return res;
			} catch (err) {
				clearInterval(timer);
				throw err;
			} finally {
				setGenerating(false);
			}
		},
		onSuccess: (d) => {
			if (!d) return;
			toast.success("Presentation generated successfully!");
			qc.invalidateQueries({ queryKey: ["presentations"] });
			const updatedList = [{
				id: d.id,
				title: d.title ?? (outline?.title || topic),
				topic: (outline?.userPrompt || topic).trim(),
				ownerEmail: currentEmail,
				sharedWith: [],
				slides: d.slides ?? [],
				slideCount: (d.slides ?? []).length,
				cover: d.slides?.[0]?.image_url ?? null,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}, ...decks.filter((p) => p.id !== d.id)];
			setDecks(updatedList);
			saveAllPresentations(updatedList);
			setTopic("");
			setOutline(null);
			navigate({ to: `/presentations/${d.id}` });
		},
		onError: (err) => {
			setGenerating(false);
			setGenProgress(0);
			setGenStage("");
			toast.error(err?.message || "Failed to generate presentation");
		}
	});
	const delMut = useMutation({
		mutationFn: async (id) => {
			const updated = decks.filter((d) => d.id !== id);
			setDecks(updated);
			saveAllPresentations(updated);
			await delFn({ data: { id } }).catch(() => {});
			return id;
		},
		onSuccess: () => {
			toast.success("Presentation deleted");
			qc.invalidateQueries({ queryKey: ["presentations"] });
		}
	});
	const filteredDecks = (0, import_react.useMemo)(() => {
		let list = decks;
		if (activeTab === "created") list = list.filter((d) => {
			if (d.isSharedWithMe) return false;
			if (!d.ownerEmail) return true;
			return d.ownerEmail.toLowerCase() === currentEmail.toLowerCase();
		});
		else list = list.filter((d) => {
			if (d.isSharedWithMe) return true;
			if (d.ownerEmail && d.ownerEmail.toLowerCase() !== currentEmail.toLowerCase()) return true;
			return d.sharedWith && d.sharedWith.some((c) => c.email.toLowerCase() === currentEmail.toLowerCase());
		});
		if (searchQuery.trim()) {
			const q = searchQuery.toLowerCase();
			list = list.filter((d) => d.title.toLowerCase().includes(q) || d.topic && d.topic.toLowerCase().includes(q));
		}
		return list;
	}, [
		decks,
		activeTab,
		currentEmail,
		searchQuery
	]);
	const createdCount = (0, import_react.useMemo)(() => {
		return decks.filter((d) => !d.isSharedWithMe && (!d.ownerEmail || d.ownerEmail.toLowerCase() === currentEmail.toLowerCase())).length;
	}, [decks, currentEmail]);
	const sharedCount = (0, import_react.useMemo)(() => {
		return decks.filter((d) => d.isSharedWithMe || d.ownerEmail && d.ownerEmail.toLowerCase() !== currentEmail.toLowerCase()).length;
	}, [decks, currentEmail]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative flex min-h-[100dvh] w-full flex-col bg-[#141414] text-neutral-100 font-sans overflow-x-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#1b1b1b]/95 px-4 backdrop-blur-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none py-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/chat",
							className: "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-neutral-400 hover:bg-[#242424] hover:text-white transition cursor-pointer shrink-0 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "AI Chat" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/build",
							className: "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-neutral-400 hover:bg-[#242424] hover:text-white transition cursor-pointer shrink-0 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No-Code" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/projects",
							className: "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-neutral-400 hover:bg-[#242424] hover:text-white transition cursor-pointer shrink-0 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Projects & DB" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/research",
							className: "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-neutral-400 hover:bg-[#242424] hover:text-white transition cursor-pointer shrink-0 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Telescope, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Research" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-neutral-950 shadow-sm shrink-0 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presentation, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Presentation Maker" })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/chat",
					className: "rounded-full border border-white/[0.1] bg-[#242424] px-3.5 py-1.5 text-xs font-semibold text-neutral-200 hover:bg-[#2a2a2a] hover:text-white transition cursor-pointer shrink-0 whitespace-nowrap",
					children: "Back to Chat"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "relative z-10 flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 py-8 space-y-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "inline-flex size-14 items-center justify-center rounded-2xl bg-[#242424] border border-white/[0.1] text-white shadow-sm mb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presentation, { className: "size-7" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white",
								children: "Presentation Maker"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mx-auto max-w-lg text-xs sm:text-sm text-neutral-400 leading-relaxed",
								children: "Type any presentation topic, startup pitch, or report. My AI creates structured slides with themes, speaker notes, and an editable Canva-style editor."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-white/[0.12] bg-[#1b1b1b] p-4 sm:p-6 space-y-4 shadow-2xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold uppercase tracking-wider text-neutral-400",
									children: "What would you like to present?"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: topic,
									onChange: (e) => setTopic(e.target.value),
									onKeyDown: (e) => {
										if (e.key === "Enter" && !e.shiftKey) {
											e.preventDefault();
											if (topic.trim() && !isGeneratingOutline && !generating) handleRequestOutline();
										}
									},
									rows: 3,
									placeholder: "E.g. AI Strategy & Enterprise Roadmap, Series A Pitch Deck for FinTech, Climate Tech Innovations...",
									className: "w-full resize-none rounded-2xl border border-white/[0.1] bg-[#242424] p-4 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-white/30 transition"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.08]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 text-xs text-neutral-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-neutral-400 mr-1",
											children: "Slides:"
										}), [
											4,
											5,
											6,
											8,
											10
										].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setCount(n),
											className: cn("rounded-xl px-2.5 py-1 text-xs font-semibold transition cursor-pointer", count === n ? "bg-white text-neutral-950 shadow-xs" : "bg-[#242424] text-neutral-400 hover:text-white border border-white/[0.08]"),
											children: n
										}, n))]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 text-xs text-neutral-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-neutral-400",
											children: "Model:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "inline-flex items-center rounded-xl border border-white/[0.1] bg-[#141414] p-0.5",
											children: [{
												id: "myai",
												label: "My AI 1.1"
											}, {
												id: "terra",
												label: "My AI 2.0 Terra"
											}].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setSelectedModel(m.id),
												className: cn("rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer whitespace-nowrap", selectedModel === m.id ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-400 hover:text-white"),
												children: m.label
											}, m.id))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 text-xs text-neutral-300 overflow-x-auto",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-neutral-400 mr-1",
											children: "Style:"
										}), [
											{
												id: "photorealistic",
												label: "Editorial Photo"
											},
											{
												id: "cinematic",
												label: "Cinematic"
											},
											{
												id: "minimalist",
												label: "Clean Minimal"
											},
											{
												id: "3d_render",
												label: "3D Glass"
											},
											{
												id: "vector",
												label: "Flat Vector"
											},
											{
												id: "ghibli",
												label: "Studio Ghibli"
											}
										].map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setSelectedStyle(st.id),
											className: cn("rounded-xl px-3 py-1 text-xs font-semibold transition cursor-pointer whitespace-nowrap", selectedStyle === st.id ? "bg-white text-neutral-950 shadow-xs" : "bg-[#242424] text-neutral-400 hover:text-white border border-white/[0.08]"),
											children: st.label
										}, st.id))]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-1.5 text-xs text-neutral-300",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium text-neutral-400",
												children: "Image Engine:"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: activeImageModelId,
												onChange: (e) => selectImageModel(e.target.value),
												className: "rounded-xl border border-white/[0.1] bg-[#242424] px-2.5 py-1 text-xs font-semibold text-white outline-none focus:border-white/30 cursor-pointer",
												children: imageModels.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
													value: m.id,
													children: [
														m.name,
														" (",
														m.badge,
														")"
													]
												}, m.id))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setIsTrainerOpen(true),
												className: "rounded-xl border border-white/[0.12] bg-[#242424] px-2.5 py-1 text-[11px] font-bold text-neutral-200 hover:bg-[#2a2a2a] hover:text-white transition cursor-pointer whitespace-nowrap",
												title: "Train a custom image generation/editing model for your slide brand",
												children: "+ Train Model"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 ml-auto w-full sm:w-auto",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: !topic.trim() || isGeneratingOutline || generating,
											onClick: handleRequestOutline,
											className: "flex items-center justify-center gap-2 rounded-2xl bg-white hover:bg-neutral-200 px-5 py-2.5 text-xs font-bold text-neutral-950 shadow-sm active:scale-95 disabled:opacity-40 transition cursor-pointer w-full sm:w-auto whitespace-nowrap",
											children: isGeneratingOutline ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin text-neutral-950" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Planning Outline..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Generate Outline" })] })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: !topic.trim() || generating,
											onClick: () => genMut.mutate(),
											title: "Directly generate slides without reviewing outline",
											className: "hidden sm:inline-flex items-center justify-center rounded-2xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs font-semibold text-neutral-200 hover:text-white hover:bg-[#2a2a2a] transition cursor-pointer whitespace-nowrap",
											children: "Instant"
										})]
									})
								]
							}),
							generating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-3 space-y-2 animate-in fade-in",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs text-neutral-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-medium flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 text-neutral-300 animate-spin" }), genStage]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono text-white tabular-nums",
										children: [genProgress, "%"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-1.5 w-full overflow-hidden rounded-full bg-[#242424]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-white transition-all duration-300",
										style: { width: `${genProgress}%` }
									})
								})]
							})
						]
					}),
					outline && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "max-w-md rounded-3xl bg-[#242424] border border-white/[0.12] p-4 text-xs sm:text-sm text-white shadow-sm leading-relaxed",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: outline.userPrompt
								})
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-[28px] border border-white/[0.12] bg-[#1b1b1b] text-white p-5 sm:p-7 shadow-2xl space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-bold text-base sm:text-lg tracking-tight text-white",
										children: "Presentation outline"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-neutral-400 mt-0.5",
										children: [
											"Topic: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-neutral-200",
												children: outline.title
											}),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [
													"(",
													outline.slides.length,
													" slides)"
												]
											})
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setOutline(null),
										className: "size-8 flex items-center justify-center rounded-full border border-white/[0.1] bg-[#242424] text-neutral-400 hover:text-white hover:bg-[#2a2a2a] transition cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2.5",
									children: outline.slides.map((s, idx) => {
										const isExpanded = expandedOutlineIdx === idx;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl border border-white/[0.1] bg-[#141414] overflow-hidden transition",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setExpandedOutlineIdx(isExpanded ? null : idx),
												className: "w-full flex items-center justify-between p-3.5 sm:p-4 text-left hover:bg-[#242424] transition cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-semibold text-white truncate pr-2",
													children: s.title
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 shrink-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-white/[0.1] bg-[#242424] text-neutral-300 tabular-nums whitespace-nowrap",
														children: ["Slide ", idx + 1]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: cn("size-4 text-neutral-400 transition-transform duration-200", isExpanded && "rotate-180") })]
												})]
											}), isExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "px-4 pb-4 pt-2 space-y-3 border-t border-white/[0.08] bg-[#1b1b1b]",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
														className: "text-[11px] font-bold uppercase tracking-wider text-neutral-400 block mb-1",
														children: "Slide Title:"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "text",
														value: s.title,
														onChange: (e) => {
															const next = [...outline.slides];
															next[idx] = {
																...next[idx],
																title: e.target.value
															};
															setOutline({
																...outline,
																slides: next
															});
														},
														className: "w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-1.5 text-xs text-white outline-none focus:border-white/30"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
														className: "text-[11px] font-bold uppercase tracking-wider text-neutral-400 block mb-1",
														children: "Bullet Points / Core Insights:"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-1.5",
														children: [s.bullets.map((b, bIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center gap-1.5",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-neutral-400 text-xs",
																	children: "•"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																	type: "text",
																	value: b,
																	onChange: (e) => {
																		const next = [...outline.slides];
																		const newBullets = [...next[idx].bullets];
																		newBullets[bIdx] = e.target.value;
																		next[idx] = {
																			...next[idx],
																			bullets: newBullets
																		};
																		setOutline({
																			...outline,
																			slides: next
																		});
																	},
																	className: "flex-1 rounded-lg border border-white/[0.1] bg-[#242424] px-2.5 py-1.5 text-xs text-neutral-100 outline-none focus:border-white/30"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	onClick: () => {
																		const next = [...outline.slides];
																		next[idx] = {
																			...next[idx],
																			bullets: next[idx].bullets.filter((_, i) => i !== bIdx)
																		};
																		setOutline({
																			...outline,
																			slides: next
																		});
																	},
																	className: "text-neutral-500 hover:text-red-400 p-1 cursor-pointer",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
																})
															]
														}, bIdx)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => {
																const next = [...outline.slides];
																next[idx] = {
																	...next[idx],
																	bullets: [...next[idx].bullets, "Key milestone or insight"]
																};
																setOutline({
																	...outline,
																	slides: next
																});
															},
															className: "flex items-center gap-1 text-[11px] font-semibold text-neutral-300 hover:text-white pt-1 transition cursor-pointer",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3" }), " Add bullet point"]
														})]
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex justify-end pt-1",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => {
																if (outline.slides.length <= 1) {
																	toast.error("Outline must have at least one slide");
																	return;
																}
																const next = outline.slides.filter((_, i) => i !== idx);
																setOutline({
																	...outline,
																	slides: next
																});
															},
															className: "flex items-center gap-1 text-[11px] text-red-400 hover:text-red-300 font-semibold cursor-pointer",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3" }), " Delete slide"]
														})
													})
												]
											})]
										}, idx);
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const next = [...outline.slides, {
											title: `New Slide ${outline.slides.length + 1}`,
											bullets: ["Key strategy point or execution finding"]
										}];
										setOutline({
											...outline,
											slides: next
										});
										setExpandedOutlineIdx(next.length - 1);
									},
									className: "w-full flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-white/[0.16] bg-[#141414] py-2.5 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-[#242424] transition cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add another slide to outline" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-white/[0.1] bg-[#141414] p-3.5 space-y-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-bold text-white",
												children: "Slide Visuals & Design Styling"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-2 text-xs font-semibold text-neutral-200 cursor-pointer whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: autoGenerateImages,
												onChange: (e) => setAutoGenerateImages(e.target.checked),
												className: "size-3.5 accent-white rounded cursor-pointer"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Include slide visuals" })]
										})]
									}), autoGenerateImages && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1.5",
										children: "Visual Style Preset:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: [
											{
												id: "photorealistic",
												label: "Photorealistic"
											},
											{
												id: "cinematic",
												label: "Cinematic 35mm"
											},
											{
												id: "ghibli",
												label: "Studio Ghibli"
											},
											{
												id: "3d_render",
												label: "3D Render"
											},
											{
												id: "vector",
												label: "Vector Flat Art"
											},
											{
												id: "minimalist",
												label: "Minimalist Keynote"
											}
										].map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setSelectedStyle(st.id),
											className: cn("rounded-xl px-2.5 py-1 text-xs font-semibold transition cursor-pointer whitespace-nowrap", selectedStyle === st.id ? "bg-white text-neutral-950 shadow-xs" : "bg-[#242424] text-neutral-300 border border-white/[0.08] hover:text-white"),
											children: st.label
										}, st.id))
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: generating,
									onClick: () => genMut.mutate(outline.slides),
									className: "w-full flex items-center justify-center gap-2 rounded-2xl bg-white hover:bg-neutral-200 active:scale-[0.99] p-3.5 text-sm sm:text-base font-bold text-neutral-950 shadow-sm transition cursor-pointer",
									children: generating ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-5 animate-spin text-neutral-950" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Synthesizing Presentation Visuals..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-5 text-neutral-950" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Generate presentation" })] })
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 rounded-full bg-[#1b1b1b] border border-white/[0.1] p-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setActiveTab("created"),
										className: cn("flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap", activeTab === "created" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-400 hover:text-white"),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "size-3.5" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Created by us" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: cn("rounded-full px-1.5 py-0.2 text-[10px] tabular-nums", activeTab === "created" ? "bg-neutral-900/15 text-neutral-950" : "bg-[#242424] text-neutral-300"),
												children: createdCount
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setActiveTab("shared"),
										className: cn("flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap", activeTab === "shared" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-400 hover:text-white"),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "size-3.5" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Shared with us" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: cn("rounded-full px-1.5 py-0.2 text-[10px] tabular-nums", activeTab === "shared" ? "bg-neutral-900/15 text-neutral-950" : "bg-[#242424] text-neutral-300"),
												children: sharedCount
											})
										]
									})]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex items-center min-w-[200px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 size-3.5 text-neutral-400 pointer-events-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: searchQuery,
									onChange: (e) => setSearchQuery(e.target.value),
									placeholder: "Search presentations...",
									className: "w-full rounded-full border border-white/[0.1] bg-[#1b1b1b] pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
								})]
							})]
						}), filteredDecks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl border border-white/[0.08] bg-[#1b1b1b] p-12 text-center space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex size-14 items-center justify-center rounded-2xl bg-[#242424] border border-white/[0.1] mx-auto text-neutral-300",
									children: activeTab === "created" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presentation, { className: "size-7" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "size-7" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-base font-bold text-white",
									children: activeTab === "created" ? "No presentations created yet" : "No presentations shared with you yet"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-neutral-400 max-w-md mx-auto",
									children: activeTab === "created" ? "Type any topic in the prompt box above to generate your first editable slide deck." : "When friends or collaborators share a presentation with your email, it will appear here."
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5",
							children: filteredDecks.map((deck) => {
								const isOwner = !deck.isSharedWithMe && (!deck.ownerEmail || deck.ownerEmail.toLowerCase() === currentEmail.toLowerCase());
								const userRole = deck.userRole || (isOwner ? "owner" : "view");
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "group relative flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#1b1b1b] overflow-hidden shadow-sm hover:border-white/[0.18] transition",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => navigate({ to: `/presentations/${deck.id}` }),
										className: "relative aspect-video w-full overflow-hidden bg-[#141414] cursor-pointer",
										children: [
											deck.cover || deck.slides?.[0]?.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: deck.cover || deck.slides?.[0]?.image_url,
												alt: deck.title,
												className: "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex h-full w-full flex-col justify-between p-4 bg-gradient-to-br from-[#1f1f1f] via-[#181818] to-[#121212] text-left",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] font-mono text-neutral-400 uppercase tracking-widest",
														children: "Slide Preview"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "font-serif text-base font-bold text-white line-clamp-2",
														children: deck.title
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[11px] text-neutral-400",
														children: [deck.slideCount || deck.slides?.length || 5, " structured slides"]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "absolute top-3 left-3 flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "rounded-full bg-black/70 backdrop-blur-md border border-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white",
													children: [deck.slideCount || deck.slides?.length || 5, " slides"]
												}), !isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: cn("rounded-full px-2 py-0.5 text-[10px] font-bold backdrop-blur-md border", userRole === "edit" ? "bg-emerald-500/30 border-emerald-400/40 text-emerald-200" : "bg-black/70 border-white/20 text-neutral-200"),
													children: userRole === "edit" ? "Can edit" : "View only"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition backdrop-blur-xs",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex size-11 items-center justify-center rounded-full bg-white text-zinc-900 shadow-xl",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4 fill-current ml-0.5" })
												})
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 space-y-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											onClick: () => navigate({ to: `/presentations/${deck.id}` }),
											className: "font-bold text-sm text-white line-clamp-1 hover:text-neutral-200 transition cursor-pointer",
											children: deck.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-neutral-400 line-clamp-1 mt-0.5",
											children: deck.topic || "AI Generated Presentation"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between pt-2 border-t border-white/[0.08] text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-neutral-500 font-mono",
												children: new Date(deck.updated_at).toLocaleDateString()
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: (e) => {
															e.stopPropagation();
															setActiveShareDeck(deck);
														},
														className: "flex size-7 items-center justify-center rounded-lg bg-[#242424] border border-white/[0.1] text-neutral-300 hover:bg-[#2a2a2a] hover:text-white transition cursor-pointer",
														title: "Share presentation with friends",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-3.5" })
													}),
													isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: (e) => {
															e.stopPropagation();
															setDeleteConfirmDeck({
																id: deck.id,
																title: deck.title
															});
														},
														className: "flex size-7 items-center justify-center rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 hover:bg-red-500/30 transition cursor-pointer",
														title: "Delete presentation",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => navigate({ to: `/presentations/${deck.id}` }),
														className: "flex items-center gap-1 rounded-xl bg-white hover:bg-neutral-200 px-3 py-1 text-xs font-semibold text-neutral-950 transition cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-3" })]
													})
												]
											})]
										})]
									})]
								}, deck.id);
							})
						})]
					})
				]
			}),
			deleteConfirmDeck && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-5 shadow-2xl text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-bold text-white",
							children: "Delete Presentation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-neutral-300 leading-relaxed",
							children: [
								"Delete “",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-semibold",
									children: deleteConfirmDeck.title
								}),
								"”? This action cannot be undone."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-end gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setDeleteConfirmDeck(null),
								className: "rounded-xl border border-white/[0.1] px-4 py-2 text-xs font-medium text-neutral-300 hover:text-white hover:bg-[#242424] cursor-pointer",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									const targetId = deleteConfirmDeck.id;
									setDeleteConfirmDeck(null);
									delMut.mutate(targetId);
								},
								className: "rounded-xl bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer",
								children: "Delete"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SharePresentationModal, {
				isOpen: Boolean(activeShareDeck),
				onClose: () => setActiveShareDeck(null),
				deck: activeShareDeck,
				onDeckUpdated: (updated) => {
					setDecks((prev) => prev.map((d) => d.id === updated.id ? updated : d));
					setActiveShareDeck(updated);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageModelTrainerModal, {
				open: isTrainerOpen,
				onClose: () => setIsTrainerOpen(false),
				onSelectModelForChat: (modelId) => selectImageModel(modelId)
			})
		]
	});
}
export { PresentationsIndexPage as component };
