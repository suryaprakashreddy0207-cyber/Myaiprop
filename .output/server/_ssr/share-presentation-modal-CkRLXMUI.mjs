import { o as __toESM } from "../_runtime.mjs";
import { B as getStandaloneAppOrigin, L as cn, R as createSsrRpc, z as useServerFn } from "./router-B7OpMlde.mjs";
import { r as createServerFn } from "./server-BX_8C4e6.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-BqFzgg6e.mjs";
import { i as enumType, l as stringType, n as arrayType, o as numberType, r as booleanType, s as objectType, t as anyType } from "../_libs/zod.mjs";
import { s as removeCollaboratorFromPresentation, u as sharePresentationWithEmail } from "./presentations-store-BauUZc9r.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { Et as Mail, Kt as Globe, Pn as Check, R as Share2, an as Eye, g as Trash2, jt as LoaderCircle, l as UserPlus, lt as PenLine, n as X, sn as ExternalLink, vn as Copy } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/share-presentation-modal-CkRLXMUI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var listPresentations = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("c2c6ec972cc154f6be7e75b4baf87f4973d91a0a7ac269b150e2c214118607f8"));
var getPresentation = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(createSsrRpc("3b27b6b6edbd59611133f8a0dde3e3a874ac1aeadc6ed438cceb18f216f03dfd"));
var deletePresentation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(createSsrRpc("8a71bd307309774c9b78ba909edd398a736cc76f4e856d9be1c5b56575210428"));
var updatePresentation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	title: stringType().trim().min(1).max(200).optional(),
	slides: arrayType(objectType({
		title: stringType().default(""),
		bullets: arrayType(stringType()).default([]),
		notes: stringType().optional(),
		image_url: stringType().max(8e6).optional(),
		image_size: enumType([
			"small",
			"medium",
			"large",
			"full"
		]).optional(),
		image_scale: numberType().optional(),
		image_align: enumType([
			"left",
			"center",
			"right"
		]).optional(),
		image_height: numberType().optional(),
		image_fit: enumType(["cover", "contain"]).optional(),
		slide_layout: stringType().optional(),
		stat_number: stringType().optional(),
		stat_label: stringType().optional()
	}).passthrough()).optional()
}).parse(d)).handler(createSsrRpc("3dc973d8ba4c49fd865779645fe2f4bfe3d4e1a23876c7f0f00141f6991011fe"));
/** Generate a structured presentation outline for user confirmation */
var generatePresentationOutline = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	topic: stringType().trim().min(1).max(500),
	slideCount: numberType().int().min(2).max(15).default(5),
	model: enumType(["myai", "terra"]).optional().default("myai")
}).parse(d)).handler(createSsrRpc("d3fbe3b0003e2d85bd82b3c49181e70dd333933455104499c203da3065d4e1b5"));
var generatePresentation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	topic: stringType().trim().min(1).max(500),
	slideCount: numberType().int().min(2).max(15).default(6),
	style: stringType().optional(),
	includeImages: booleanType().optional(),
	model: enumType(["myai", "terra"]).optional().default("myai"),
	imageModel: stringType().optional(),
	trainedStyleProfile: anyType().optional(),
	outlineSlides: arrayType(objectType({
		title: stringType(),
		bullets: arrayType(stringType()).optional(),
		notes: stringType().optional(),
		layout: stringType().optional()
	})).optional()
}).parse(d)).handler(createSsrRpc("b99c7a339074feb6f328f05beb404e4b21740fbf808c4c78abc249a3a6da5a1a"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType().min(1),
	prompt: stringType().trim().min(3).max(500)
}).parse(d)).handler(createSsrRpc("39e2ce7d6222df4bba1be2454a7ebc4696e033cb87303bfc0c52f4b26642306c"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	prompt: stringType().trim().min(2).max(500),
	style: stringType().optional(),
	model: enumType(["myai", "terra"]).optional().default("myai")
}).parse(d)).handler(createSsrRpc("afb6ba148e25ccf2c15d717f72fa06b1dc7a95419a1895beef9cd00f10304b4c"));
var generateSlideImage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	slideIndex: numberType().int().min(0),
	prompt: stringType().trim().min(2).max(800),
	style: stringType().optional(),
	aspectRatio: enumType([
		"16:9",
		"1:1",
		"4:3"
	]).optional(),
	negativePrompt: stringType().optional(),
	enhancePrompt: booleanType().optional(),
	imageModel: stringType().optional(),
	trainedStyleProfile: anyType().optional()
}).parse(d)).handler(createSsrRpc("70da40594d5a2ce1bbd4156055e8809b8ee8f465e5908e3d1b8b1fc0956f743b"));
var editSlideImage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	slideIndex: numberType().int().min(0),
	currentImageUrl: stringType(),
	editPrompt: stringType().trim().min(2).max(600),
	style: stringType().optional(),
	imageModel: stringType().optional(),
	trainedStyleProfile: anyType().optional()
}).parse(d)).handler(createSsrRpc("7c5fc8adc826c25d519e589f08987ecac00769ac2406740fd4cf16ea09e74ff9"));
/** Illustrate every slide that has no image yet — the "Add images" button. */
var illustrateDeck = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	imageModel: stringType().optional(),
	trainedStyleProfile: anyType().optional(),
	style: stringType().optional()
}).parse(d)).handler(createSsrRpc("3ec7067a92fa59610a85915313854d2740cd5919947d5a9814d07d7d3d163944"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	publishedTitle: stringType().trim().min(2).max(140)
}).parse(d)).handler(createSsrRpc("80abde4a1152033d4cd5e81fc6b42340f0282bae8d490d3427f7fb59650d3005"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(createSsrRpc("eb13ffa7570e640672edb3ed967c54324d47c6febf18400e85379abc86891834"));
createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ search: stringType().trim().max(120).default("") }).parse(d)).handler(createSsrRpc("7b29c015a8ef30d9877d7436cf1f81def08e874049b041fa990246c652e63ea2"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(createSsrRpc("0f0cb15e41861f083d401c65245e75beb9ec5161437bdb8c958aa1a45c011ed8"));
/**
* Presenton AI Slide Copilot
* Allows users to edit and modernize slides using natural language prompts.
*/
var chatWithSlideCopilot = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	deckId: stringType(),
	slideIndex: numberType().int().min(0),
	userPrompt: stringType().trim().min(1).max(1e3),
	currentSlide: anyType(),
	deckTitle: stringType().optional(),
	model: enumType(["myai", "terra"]).optional().default("myai"),
	imageModel: stringType().optional(),
	trainedStyleProfile: anyType().optional()
}).parse(d)).handler(createSsrRpc("408467b699237335a851daea3341acb012d08ca0d7059e02120f7df8608daedc"));
/** Publish any slide deck as a live hosted interactive presentation URL (/p/<slug>) */
var publishPresentationUrl = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	title: stringType().min(1).max(200),
	slides: arrayType(anyType()).min(1),
	slug: stringType().optional(),
	themeBg: stringType().optional(),
	themeFg: stringType().optional(),
	themeAccent: stringType().optional(),
	themeCardBg: stringType().optional(),
	themeBorder: stringType().optional()
}).parse(d)).handler(createSsrRpc("098616621c58dfcfab61d9f3aa2a81df2f9037a84bbb246ce530d30fa2afe768"));
/** Edit an entire presentation deck coherently with a single AI instruction */
var editPresentationDeck = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	title: stringType().trim().min(1).max(200),
	slides: arrayType(anyType()).min(1).max(20),
	instruction: stringType().trim().min(2).max(1200),
	model: enumType(["myai", "terra"]).optional().default("myai")
}).parse(d)).handler(createSsrRpc("93609fbc48c8e5719258fdc50d18b72d512d7f32a4600f066f6bdf6af74cd7f7"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	imageDataUrl: stringType().min(20).max(8e6),
	editInstruction: stringType().trim().max(1e3).optional(),
	targetTopic: stringType().trim().max(300).optional(),
	slideCount: numberType().int().min(3).max(12).optional().default(5),
	style: stringType().optional().default("photorealistic"),
	includeImages: booleanType().optional().default(true)
}).parse(d)).handler(createSsrRpc("7869005311837ca4599dce1c7a864412f2949df4c9a2c5d076a0eb417ad24e2c"));
function SharePresentationModal({ isOpen, onClose, deck, onDeckUpdated }) {
	const [emailInput, setEmailInput] = (0, import_react.useState)("");
	const [selectedRole, setSelectedRole] = (0, import_react.useState)("edit");
	const [copiedLink, setCopiedLink] = (0, import_react.useState)(false);
	const [publishingLive, setPublishingLive] = (0, import_react.useState)(false);
	const [liveUrl, setLiveUrl] = (0, import_react.useState)(null);
	const publishDeckFn = useServerFn(publishPresentationUrl);
	if (!isOpen || !deck) return null;
	const targetDeck = deck;
	const collaborators = targetDeck.sharedWith || [];
	function handleAddCollaborator(e) {
		e.preventDefault();
		const cleanEmail = emailInput.trim().toLowerCase();
		if (!cleanEmail || !cleanEmail.includes("@")) {
			toast.error("Please enter a valid email address");
			return;
		}
		const updated = sharePresentationWithEmail(targetDeck.id, cleanEmail, selectedRole);
		if (updated) {
			onDeckUpdated?.(updated);
			setEmailInput("");
			toast.success(`Shared with ${cleanEmail} (${selectedRole === "edit" ? "Can edit" : "Can view only"})!`);
		}
	}
	function handleRemove(colEmail) {
		const updated = removeCollaboratorFromPresentation(targetDeck.id, colEmail);
		if (updated) {
			onDeckUpdated?.(updated);
			toast.info(`Removed ${colEmail} from collaborators.`);
		}
	}
	async function handleCopyLink() {
		const shareUrl = `${getStandaloneAppOrigin()}/presentations/${targetDeck.id}?share=${selectedRole}`;
		try {
			await navigator.clipboard.writeText(shareUrl);
			setCopiedLink(true);
			toast.success("Presentation share link copied to clipboard!");
			setTimeout(() => setCopiedLink(false), 2500);
		} catch {
			toast.error("Failed to copy link");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex w-full max-w-md flex-col rounded-[28px] border border-white/[0.12] bg-[#1b1b1b] text-white shadow-2xl overflow-hidden font-sans",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-b border-white/[0.08] px-5 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-8 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-bold text-white leading-tight",
						children: "Share Presentation"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-neutral-400 truncate max-w-[240px]",
						children: deck.title
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "flex size-8 items-center justify-center rounded-full text-neutral-400 hover:bg-[#242424] hover:text-white transition cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleAddCollaborator,
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-xs font-semibold text-neutral-300 block",
							children: "Share with friends or team via email:"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "absolute left-3.5 size-4 text-neutral-400 pointer-events-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "email",
									value: emailInput,
									onChange: (e) => setEmailInput(e.target.value),
									placeholder: "friend@company.com",
									className: "w-full rounded-2xl border border-white/[0.1] bg-[#242424] pl-10 pr-3 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 flex rounded-xl border border-white/[0.1] bg-[#141414] p-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setSelectedRole("edit"),
										className: cn("flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap", selectedRole === "edit" ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-400 hover:text-white"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Can edit" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setSelectedRole("view"),
										className: cn("flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap", selectedRole === "view" ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-400 hover:text-white"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View only" })]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: !emailInput.trim(),
									className: "flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-4 py-2 text-xs font-bold text-neutral-950 shadow-sm disabled:opacity-40 transition cursor-pointer shrink-0 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share" })]
								})]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-white/[0.08] bg-[#141414] p-3.5 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-neutral-200",
									children: "Shareable Link"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] text-neutral-400 font-mono",
									children: ["Anyone with link: ", selectedRole === "edit" ? "Can edit" : "View only"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleCopyLink,
								className: "flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.1] bg-[#242424] px-3.5 py-2 text-xs text-neutral-200 hover:bg-[#2a2a2a] hover:text-white transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate text-neutral-300 font-mono text-[11px]",
									children: typeof window !== "undefined" ? `${getStandaloneAppOrigin()}/presentations/${deck.id}?share=${selectedRole}` : `/presentations/${deck.id}`
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 shrink-0 font-semibold text-white",
									children: [copiedLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedLink ? "Copied" : "Copy" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pt-1 flex items-center justify-between gap-2",
								children: liveUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: liveUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 py-2 px-3 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 transition whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Open Live Presentation (",
										liveUrl,
										")"
									] })]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: publishingLive,
									onClick: async () => {
										setPublishingLive(true);
										try {
											const res = await publishDeckFn({ data: {
												id: targetDeck.id,
												title: targetDeck.title,
												slides: targetDeck.slides?.length ? targetDeck.slides : [{
													title: targetDeck.title,
													bullets: ["Presentation overview"]
												}]
											} });
											setLiveUrl(res.url);
											toast.success(`Live URL created: ${res.url}`);
										} catch (err) {
											toast.error(err?.message || "Failed to publish presentation URL");
										} finally {
											setPublishingLive(false);
										}
									},
									className: "flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] py-2 px-3 text-xs font-bold text-white hover:bg-[#2a2a2a] transition cursor-pointer whitespace-nowrap disabled:opacity-50",
									children: [publishingLive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create Public Live Presentation URL" })]
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block",
								children: [
									"People with access (",
									collaborators.length + 1,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 rounded-xl bg-[#242424] p-2.5 text-xs border border-white/[0.08]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 truncate",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex size-7 items-center justify-center rounded-full bg-white text-[11px] font-bold text-neutral-950",
										children: deck.ownerEmail ? deck.ownerEmail[0].toUpperCase() : "Y"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-white truncate",
											children: deck.ownerEmail || "You (Owner)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-neutral-400",
											children: "Deck Creator"
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-[#1b1b1b] border border-white/[0.1] px-2 py-0.5 text-[10px] font-semibold text-neutral-300",
									children: "Owner"
								})]
							}),
							collaborators.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 rounded-xl bg-[#242424] p-2.5 text-xs border border-white/[0.08]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 truncate",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex size-7 items-center justify-center rounded-full bg-[#303030] text-[11px] font-bold text-white",
										children: c.email[0].toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-white truncate",
											children: c.email
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] text-neutral-400",
											children: ["Added ", new Date(c.sharedAt).toLocaleDateString()]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", c.role === "edit" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-[#1b1b1b] text-neutral-300 border border-white/[0.1]"),
										children: c.role === "edit" ? "Can edit" : "View only"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => handleRemove(c.email),
										className: "p-1 text-neutral-400 hover:text-red-400 transition cursor-pointer",
										title: "Remove access",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" })
									})]
								})]
							}, c.email))
						]
					})
				]
			})]
		})
	});
}
export { editSlideImage as a, generateSlideImage as c, listPresentations as d, publishPresentationUrl as f, editPresentationDeck as i, getPresentation as l, chatWithSlideCopilot as n, generatePresentation as o, updatePresentation as p, deletePresentation as r, generatePresentationOutline as s, SharePresentationModal as t, illustrateDeck as u };
