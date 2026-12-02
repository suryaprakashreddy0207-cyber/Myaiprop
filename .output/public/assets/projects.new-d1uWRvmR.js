import { i as __toESM } from "./rolldown-runtime-BtDSRbSq.js";
import { I as Sparkles, Tt as toast, ot as Folder, qt as useNavigate, tt as LoaderCircle, vt as ArrowLeft, yt as createLucideIcon } from "./index-CLPoAEha.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
import { t as BookOpen } from "./book-open-C0oHCx-q.js";
import { t as PenTool } from "./pen-tool-tDK691P6.js";
import { t as Settings } from "./settings-CNXVKLRo.js";
import { r as createProject } from "./projects-store-DoYG3qOZ.js";
import { t as require_jsx_runtime } from "./jsx-runtime-iS9gvXLo.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var DollarSign = createLucideIcon("dollar-sign", [["line", {
	x1: "12",
	x2: "12",
	y1: "2",
	y2: "22",
	key: "7eqyqh"
}], ["path", {
	d: "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
	key: "1b0p4s"
}]]);
// src/routes/_authenticated/projects.new.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SUGGESTIONS = [
	{
		label: "Homework",
		icon: BookOpen,
		category: "Homework",
		color: "text-blue-400 border-blue-500/40 bg-blue-500/10",
		defaultTitle: "Math & Science Homework",
		instructions: "You are an expert tutor. Break down problem steps clearly, explain underlying formulas, and encourage critical thinking."
	},
	{
		label: "Investing",
		icon: DollarSign,
		category: "Investing",
		color: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
		defaultTitle: "Investment Portfolio & Research",
		instructions: "Analyze financial concepts, market dynamics, and portfolio allocation strategies with balanced, data-driven reasoning."
	},
	{
		label: "Writing",
		icon: PenTool,
		category: "Writing",
		color: "text-purple-400 border-purple-500/40 bg-purple-500/10",
		defaultTitle: "Creative Story & Copywriting",
		instructions: "Act as an experienced editor and creative writer. Provide engaging narrative hooks, punchy structure, and refined prose."
	}
];
function NewProjectPage() {
	const navigate = useNavigate();
	const [title, setTitle] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("General");
	const [instructions, setInstructions] = (0, import_react.useState)("");
	const [showSettings, setShowSettings] = (0, import_react.useState)(false);
	const [isCreating, setIsCreating] = (0, import_react.useState)(false);
	function applySuggestion(s) {
		setTitle(s.defaultTitle);
		setCategory(s.category);
		setInstructions(s.instructions);
	}
	async function handleCreate(e) {
		e.preventDefault();
		if (!title.trim()) return;
		setIsCreating(true);
		try {
			const proj = await createProject({
				title: title.trim(),
				category,
				instructions: instructions.trim()
			});
			toast.success(`Project "${proj.title}" created!`);
			navigate({
				to: "/projects/$projectId",
				params: { projectId: proj.id }
			});
		} catch (err) {
			toast.error(err.message || "Failed to create project");
			setIsCreating(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative flex min-h-[100dvh] w-full flex-col bg-[#070e20] text-blue-100 font-sans overflow-x-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute inset-0 overflow-hidden z-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-0 left-1/3 size-[420px] rounded-full bg-blue-600/10 blur-[140px]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute bottom-10 right-10 size-[360px] rounded-full bg-indigo-600/10 blur-[140px]" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-30 flex h-14 items-center justify-between px-4 bg-[#081226]/90 backdrop-blur-md border-b border-blue-500/20",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => navigate({ to: "/projects" }),
						className: "flex size-10 items-center justify-center rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-200 hover:text-white hover:bg-blue-600/30 transition active:scale-95 cursor-pointer",
						"aria-label": "Back",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-base font-semibold text-white",
						children: "New Project"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setShowSettings(!showSettings),
						className: `flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${showSettings ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm" : "bg-blue-600/20 border border-blue-500/30 text-blue-200 hover:text-white hover:bg-blue-600/30"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Settings" })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "relative z-10 flex-1 flex flex-col justify-between px-4 py-6 max-w-xl mx-auto w-full",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleCreate,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 rounded-2xl bg-[#0c1938] px-4 py-3.5 border border-blue-500/30 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-400 transition shadow-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-5 text-blue-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								autoFocus: true,
								value: title,
								onChange: (e) => setTitle(e.target.value),
								placeholder: "E.g. Party planning, E-commerce app, Machine Learning…",
								className: "w-full bg-transparent text-sm text-white placeholder:text-blue-300/40 outline-none"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-2 overflow-x-auto scrollbar-none py-1",
							children: SUGGESTIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => applySuggestion(s),
								className: "flex shrink-0 items-center gap-1.5 rounded-full border border-blue-500/30 bg-[#0c1938] hover:border-blue-400 px-3.5 py-1.5 text-xs font-medium text-blue-200 hover:text-white transition active:scale-95 cursor-pointer shadow-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "size-3.5 text-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.label })]
							}, s.label))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-blue-200/80 leading-relaxed pt-2 px-1",
							children: "Projects give My AI shared context across chats and files, all in one place."
						}),
						showSettings && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-[#0c1938] p-4 border border-blue-500/30 space-y-3 animate-in fade-in duration-150 shadow-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 text-xs font-semibold text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5 text-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Custom Instructions for My AI" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 3,
								value: instructions,
								onChange: (e) => setInstructions(e.target.value),
								placeholder: "How should My AI behave or respond in this project? (E.g. concise bullet points, specific programming stack, tone...)",
								className: "w-full rounded-xl bg-[#070e20] border border-blue-500/30 p-2.5 text-xs text-white placeholder:text-blue-300/40 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-8 pb-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleCreate,
						disabled: !title.trim() || isCreating,
						className: `flex w-full items-center justify-center gap-2 rounded-full py-3.5 px-6 text-sm font-semibold transition shadow-lg active:scale-95 cursor-pointer ${title.trim() ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/30" : "bg-blue-950/40 border border-blue-500/20 text-blue-300/40 cursor-not-allowed"}`,
						children: isCreating ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), "Creating..."] }) : "Create Project"
					})
				})]
			})
		]
	});
}
export { NewProjectPage as component };
