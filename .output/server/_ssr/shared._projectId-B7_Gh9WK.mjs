import { o as __toESM } from "../_runtime.mjs";
import { r as withBasePath } from "./ssr.mjs";
import { i as Route$14 } from "./router-B7OpMlde.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { H as Send, Kt as Globe, Pn as Check, Yt as Folder, c as User, er as ArrowLeft, jt as LoaderCircle, k as Sparkles, nn as FileText, sn as ExternalLink, vn as Copy, xt as MessageSquare } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/shared._projectId-B7_Gh9WK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PublicSharedProjectPage() {
	const { projectId } = Route$14.useParams();
	const decodedId = decodeURIComponent(projectId);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [project, setProject] = (0, import_react.useState)(null);
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [senderName, setSenderName] = (0, import_react.useState)("Guest");
	const [newMessage, setNewMessage] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const messagesEndRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		let active = true;
		async function load() {
			setLoading(true);
			try {
				const [projRes, msgsRes] = await Promise.all([fetch(withBasePath("/api/projects/share"), {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						action: "get_project",
						projectId: decodedId
					})
				}), fetch(withBasePath("/api/projects/share"), {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						action: "list_messages",
						projectId: decodedId
					})
				})]);
				const projJson = await projRes.json().catch(() => ({}));
				const msgsJson = await msgsRes.json().catch(() => ({}));
				if (!active) return;
				if (projJson?.project) setProject(projJson.project);
				if (Array.isArray(msgsJson?.messages)) setMessages(msgsJson.messages);
			} catch {} finally {
				if (active) setLoading(false);
			}
		}
		load();
		const timer = setInterval(() => {
			fetch(withBasePath("/api/projects/share"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "list_messages",
					projectId: decodedId
				})
			}).then((r) => r.json()).then((d) => {
				if (active && Array.isArray(d?.messages)) setMessages(d.messages);
			}).catch(() => {});
		}, 4500);
		return () => {
			active = false;
			clearInterval(timer);
		};
	}, [decodedId]);
	async function handleCopyLink() {
		const url = typeof window !== "undefined" ? window.location.href : "";
		if (!url) return;
		await navigator.clipboard?.writeText(url);
		setCopied(true);
		toast.success("Public project link copied!");
		setTimeout(() => setCopied(false), 2e3);
	}
	async function handlePostMessage(e) {
		e.preventDefault();
		const text = newMessage.trim();
		if (!text) return;
		setSending(true);
		const msg = {
			id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
			role: "user",
			content: text,
			created_at: (/* @__PURE__ */ new Date()).toISOString(),
			senderName: senderName.trim() || "Guest"
		};
		try {
			if (!(await fetch(withBasePath("/api/projects/share"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "add_message",
					projectId: decodedId,
					message: msg
				})
			})).ok) throw new Error("Failed to post message");
			setMessages((prev) => [...prev, msg]);
			setNewMessage("");
			setTimeout(() => {
				messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
			}, 60);
		} catch (err) {
			toast.error(err?.message || "Could not send message.");
		} finally {
			setSending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-[100dvh] bg-[#070e20] text-slate-100 flex flex-col font-sans",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex h-14 shrink-0 items-center justify-between border-b border-blue-500/20 bg-[#081226]/95 px-4 backdrop-blur-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-[#0c1938] px-3 py-1.5 text-xs font-medium text-blue-200 hover:text-white transition",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Home" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-4 text-emerald-400 shrink-0" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-serif text-base font-bold text-white truncate",
							children: project?.title || "Shared Project"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300",
							children: "Public Access"
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handleCopyLink,
				className: "flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-[#0c1938] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-600/20 transition cursor-pointer",
				children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copied ? "Copied" : "Copy Link" })]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-6",
			children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-center justify-center py-20 gap-3 text-blue-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-7 animate-spin text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "Loading shared project…"
				})]
			}) : !project ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-blue-500/25 bg-[#0c1938]/80 p-8 text-center space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-10 mx-auto text-blue-400/70" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold text-white",
						children: "Project Link Unavailable"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-blue-200/75 max-w-md mx-auto",
						children: "This shared project could not be found or link sharing has not been enabled yet. Ask the project owner to click Share and copy the link again."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/chat/$threadId",
						params: { threadId: "default" },
						className: "inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5" }), "Open My AI Pro"]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-blue-500/25 bg-[#0c1938]/90 p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-bold text-white",
								children: project.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-blue-300/80 mt-0.5",
								children: [
									"Shared by ",
									project.sharedByName || project.ownerName || "My AI Pro User",
									project.category ? ` · ${project.category}` : ""
								]
							})] })
						}),
						project.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-slate-200 leading-relaxed",
							children: project.description
						}),
						project.instructions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-xl border border-blue-500/20 bg-[#070e20] p-3.5 text-xs text-blue-100 whitespace-pre-wrap",
							children: project.instructions
						})
					]
				}),
				Array.isArray(project.sources) && project.sources.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-blue-500/25 bg-[#0c1938]/80 p-5 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-xs font-bold uppercase tracking-wider text-blue-300",
						children: [
							"Attached Sources (",
							project.sources.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2.5 sm:grid-cols-2",
						children: project.sources.map((src) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-blue-500/20 bg-[#070e20] p-3 text-xs space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold text-white flex items-center gap-1.5 truncate",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-3.5 text-cyan-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: src.title
									})]
								}), src.link && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: src.link,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "text-cyan-300 hover:underline shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" })
								})]
							}), src.snippet && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400 line-clamp-2",
								children: src.snippet
							})]
						}, src.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-blue-500/25 bg-[#0c1938]/80 flex flex-col overflow-hidden",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-between border-b border-blue-500/20 px-4 py-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-4 text-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "text-xs font-bold uppercase tracking-wider text-white",
									children: [
										"Shared Discussion (",
										messages.length,
										")"
									]
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-h-96 overflow-y-auto p-4 space-y-3",
							children: [messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-center text-xs text-slate-400 py-8",
								children: "No discussion messages yet. Leave a note for collaborators below."
							}) : messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-blue-500/20 bg-[#070e20] p-3 text-xs space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-[11px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold text-cyan-300 flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "size-3" }), m.senderName || (m.role === "assistant" ? "My AI Pro" : "Member")]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-slate-500 font-mono",
										children: new Date(m.created_at).toLocaleTimeString([], {
											hour: "2-digit",
											minute: "2-digit"
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-200 whitespace-pre-wrap leading-relaxed",
									children: m.content
								})]
							}, m.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: messagesEndRef })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handlePostMessage,
							className: "border-t border-blue-500/20 p-3 bg-[#050b18] flex flex-wrap sm:flex-nowrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: senderName,
									onChange: (e) => setSenderName(e.target.value),
									placeholder: "Your name",
									className: "w-full sm:w-36 rounded-xl border border-blue-500/30 bg-[#09142b] px-3 py-2 text-xs text-cyan-200 placeholder:text-slate-500 outline-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: newMessage,
									onChange: (e) => setNewMessage(e.target.value),
									placeholder: "Write a comment or note…",
									className: "flex-1 rounded-xl border border-blue-500/30 bg-[#09142b] px-3 py-2 text-xs text-white placeholder:text-slate-400 outline-none focus:border-cyan-400"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: sending || !newMessage.trim(),
									className: "flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-40 cursor-pointer shrink-0",
									children: [sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Send" })]
								})
							]
						})
					]
				})
			] })
		})]
	});
}
export { PublicSharedProjectPage as component };
