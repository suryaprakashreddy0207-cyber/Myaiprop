import { o as __toESM } from "../_runtime.mjs";
import { r as createProject } from "./projects-store-BYOkvjJG.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { Gn as BookOpen, Yt as Folder, ct as PenTool, er as ArrowLeft, fn as DollarSign, jt as LoaderCircle } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/projects.new-CqgqIL7N.js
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
		className: "relative flex min-h-[100dvh] w-full flex-col bg-[#141414] text-neutral-100 font-sans overflow-x-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "sticky top-0 z-30 flex h-14 items-center justify-between px-4 bg-[#1b1b1b]/95 backdrop-blur-md border-b border-white/[0.08]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => navigate({ to: "/projects" }),
					className: "flex size-10 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-300 hover:text-white hover:bg-[#2a2a2a] transition active:scale-95 cursor-pointer",
					"aria-label": "Back",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-base font-semibold text-white",
					children: "New Project"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "size-10",
					"aria-hidden": "true"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "relative z-10 flex-1 flex flex-col justify-between px-4 py-6 max-w-xl mx-auto w-full",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleCreate,
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 rounded-2xl bg-[#1b1b1b] px-4 py-3.5 border border-white/[0.1] focus-within:border-white/30 transition shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-5 text-neutral-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							autoFocus: true,
							value: title,
							onChange: (e) => setTitle(e.target.value),
							placeholder: "E.g. Party planning, E-commerce app, Machine Learning…",
							className: "w-full bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2 overflow-x-auto scrollbar-none py-1",
						children: SUGGESTIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => applySuggestion(s),
							className: "flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#1b1b1b] hover:border-white/25 hover:bg-[#242424] px-3.5 py-1.5 text-xs font-medium text-neutral-300 hover:text-white transition active:scale-95 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.label })]
						}, s.label))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-neutral-400 leading-relaxed pt-2 px-1",
						children: "Projects give My AI shared context across chats and files, all in one place."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pt-8 pb-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleCreate,
					disabled: !title.trim() || isCreating,
					className: `flex w-full items-center justify-center gap-2 rounded-full py-3.5 px-6 text-sm font-semibold transition shadow-sm active:scale-95 cursor-pointer whitespace-nowrap ${title.trim() ? "bg-white hover:bg-neutral-200 text-neutral-950" : "bg-[#242424] border border-white/[0.08] text-neutral-500 cursor-not-allowed"}`,
					children: isCreating ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), "Creating..."] }) : "Create Project"
				})
			})]
		})]
	});
}
export { NewProjectPage as component };
