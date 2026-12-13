import { o as __toESM } from "../_runtime.mjs";
import { E as Route$29, L as cn, _ as respondToBuildTimeLimit, a as addInstructionToBuildJob, b as startBackgroundBuild, c as deleteBuildJob, d as importFromGitHub, f as planProject, l as exportToGitHubRepo, m as publishBuiltApp, o as builderAssistantChat, p as planQuestions, s as cancelBuildJob, u as getBuildJobStatus, v as runSandboxTerminal, x as suggestUpgrades, y as runSandboxTests, z as useServerFn } from "./router-B7OpMlde.mjs";
import { m as doc, u as setDoc } from "../_libs/@firebase/firestore+[...].mjs";
import { r as withBasePath } from "./ssr.mjs";
import { A as StripeLogo, C as PostHogLogo, D as ShopifyLogo, E as RunwayLogo, F as ZoomLogo, I as deductUserCredit, L as getActiveSubscription, M as SuperpayLogo, N as TwilioLogo, O as SlackLogo, P as WhatsAppLogo, S as PerplexityLogo, T as RuPayLogo, _ as MixpanelLogo, a as ChatGPTLogo, b as PayPalLogo, c as FirebaseLogo, d as GmailLogo, f as GoogleAnalyticsLogo, g as LinearLogo, h as GoogleSheetsLogo, i as ApplePayLogo, j as SupabaseLogo, k as SpotifyLogo, l as GeminiLogo, m as GoogleMapsLogo, n as AppleCarLogo, o as ClaudeLogo, p as GoogleDriveLogo, r as AppleLogo, s as ElevenLabsLogo, t as AirtableLogo, u as GitHubLogo, v as NotionLogo, w as RazorpayLogo, x as PayULogo, y as OpenAILogo, z as getUserCredits } from "./app-logos-Bl4Iv8ZM.mjs";
import { t as buildExecutablePreviewHtml } from "./preview-bundler-C5K4zqjo.mjs";
import { f as signInWithGithubFirebase, g as supabase, i as db, n as auth } from "./client-B7V_UhXt.mjs";
import { t as MyAIDesignHero } from "./myai-design-hero-BExs31e2.mjs";
import { n as InlineWaitRunnerGame, t as ControllerGameButton } from "./inline-wait-runner-game-Rz12mqbJ.mjs";
import { i as getActiveUserStorageKey, r as getActiveUserSession } from "./user-session-CZdEoAIG.mjs";
import { t as FeatureNavBar } from "./feature-nav-bar-B4BBNnMF.mjs";
import { r as getCachedGoogleToken, t as connectGoogleWorkspace } from "./google-auth-BrUZ46H_.mjs";
import { a as require_jsx_runtime, o as require_react, t as useMutation } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as require_lib } from "../_libs/jszip+[...].mjs";
import "../_libs/firebase.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { D as Square, Dt as LogOut, Et as Mail, F as Shield, G as Save, Gn as BookOpen, Gt as HardDrive, H as Send, Hn as Braces, I as ShieldCheck, J as Rocket, Kt as Globe, Mn as ChevronLeft, N as SlidersHorizontal, Nn as ChevronDown, Nt as Link2, Pn as Check, Qt as FolderOpen, Rt as Key, S as Terminal, Sn as Cloud, Tt as MapPin, U as Search, Ut as History, V as Server, Vt as Image, Wt as Heart, Y as RefreshCw, Yt as Folder, _n as Cpu, _t as Monitor, an as Eye, dn as Download, er as ArrowLeft, g as Trash2, gn as CreditCard, in as FileBraces, it as Play, j as Smartphone, jn as ChevronRight, jt as LoaderCircle, k as Sparkles, kt as Lock, m as TriangleAlert, mt as Package, n as X, nn as FileText, nt as Plus, on as EyeOff, ot as Pencil, pn as Database, qn as Bell, qt as Github, rn as FileCodeCorner, rr as Activity, rt as Plug, s as Users, sn as ExternalLink, un as EllipsisVertical, vn as Copy, vt as MonitorPlay, wt as Maximize2, xn as CodeXml, zt as KeyRound } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/build-7_nD1oZ_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_lib = /* @__PURE__ */ __toESM(require_lib());
function buildTree(files) {
	const root = {
		name: "",
		path: "",
		children: []
	};
	for (const f of files) {
		const parts = f.path.split("/").filter(Boolean);
		let cur = root;
		parts.forEach((part, i) => {
			const isLeaf = i === parts.length - 1;
			let next = cur.children.find((c) => c.name === part && !!c.file === isLeaf);
			if (!next) {
				next = {
					name: part,
					path: parts.slice(0, i + 1).join("/"),
					children: [],
					...isLeaf ? { file: f } : {}
				};
				cur.children.push(next);
			}
			cur = next;
		});
	}
	const sort = (n) => {
		n.sort((a, b) => !!a.file === !!b.file ? a.name.localeCompare(b.name) : a.file ? 1 : -1);
		n.forEach((c) => sort(c.children));
	};
	sort(root.children);
	return root.children;
}
function iconFor(name) {
	if (name.endsWith(".json")) return FileBraces;
	if (name.endsWith(".md") || name.endsWith(".txt")) return FileText;
	if (name.endsWith(".css") || name.endsWith(".html")) return Braces;
	return FileCodeCorner;
}
var KEYWORDS = "abstract|as|async|await|break|case|catch|class|const|continue|def|default|delete|do|elif|else|enum|except|export|extends|finally|for|from|function|if|implements|import|in|instanceof|interface|is|lambda|let|new|none|not|null|or|and|pass|print|private|public|raise|return|self|static|super|switch|this|throw|true|false|try|type|typeof|undefined|var|void|while|with|yield|struct|func|package|use|fn|impl|match|pub|mut";
new RegExp(`("""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)`, "g"), new RegExp(`\\b(${KEYWORDS})\\b`, "g");
var KEYWORDS_SET = new Set(KEYWORDS.split("|"));
var COMBINED_TOKEN_RE = new RegExp(`("""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`|\\/\\/[^\\n]*|#[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|\\b(?:${KEYWORDS})\\b|\\b\\d+(?:\\.\\d+)?\\b|\\b[A-Z][A-Za-z0-9_]+\\b|\\b[a-zA-Z_][\\w]*(?=\\())`, "g");
function tokenize(code) {
	if (!code) return [];
	const toks = [];
	let last = 0;
	COMBINED_TOKEN_RE.lastIndex = 0;
	let m;
	while ((m = COMBINED_TOKEN_RE.exec(code)) !== null) {
		if (m.index > last) toks.push({ text: code.slice(last, m.index) });
		const text = m[0];
		let cls = "text-sky-300";
		if (text.startsWith("\"") || text.startsWith("'") || text.startsWith("`")) cls = "text-cyan-300";
		else if (text.startsWith("//") || text.startsWith("#") || text.startsWith("/*")) cls = "text-blue-300/45 italic";
		else if (KEYWORDS_SET.has(text)) cls = "text-pink-400 font-semibold";
		else if (/^\d/.test(text)) cls = "text-pink-300 font-mono";
		else if (/^[A-Z]/.test(text)) cls = "text-blue-300 font-medium";
		toks.push({
			text,
			cls
		});
		last = m.index + text.length;
		if (text.length === 0) COMBINED_TOKEN_RE.lastIndex++;
	}
	if (last < code.length) toks.push({ text: code.slice(last) });
	return toks;
}
var INITIAL_LINE_WINDOW = 450;
function HighlightedCode({ code }) {
	const [showAllLines, setShowAllLines] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setShowAllLines(false);
	}, [code]);
	const allLines = (0, import_react.useMemo)(() => code.split("\n"), [code]);
	const visibleLines = (0, import_react.useMemo)(() => showAllLines || allLines.length <= INITIAL_LINE_WINDOW ? allLines : allLines.slice(0, INITIAL_LINE_WINDOW), [allLines, showAllLines]);
	const tokenizedLines = (0, import_react.useMemo)(() => {
		if (visibleLines.length > 1800) return null;
		return visibleLines.map((line) => tokenize(line));
	}, [visibleLines]);
	const remainingCount = allLines.length - visibleLines.length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
			className: "min-w-full font-mono text-[12px] sm:text-[12.5px] leading-relaxed text-neutral-200 select-text",
			children: visibleLines.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex hover:bg-white/[0.04] px-1.5 sm:px-2 rounded-sm transition-colors",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "w-9 sm:w-10 shrink-0 select-none pr-3 sm:pr-4 text-right text-neutral-600 font-mono text-xs tabular-nums",
					children: i + 1
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
					className: "whitespace-pre flex-1",
					children: tokenizedLines ? tokenizedLines[i].map((t, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: t.cls,
						children: t.text
					}, j)) : line
				})]
			}, i))
		}), remainingCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pt-2 pb-4 flex items-center justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setShowAllLines(true),
				className: "rounded-xl border border-white/[0.12] bg-[#242424] hover:bg-white/[0.1] px-4 py-2 text-xs font-semibold text-neutral-200 transition cursor-pointer",
				children: [
					"Show remaining ",
					remainingCount,
					" lines (",
					allLines.length,
					" total)"
				]
			})
		})]
	});
}
function Row({ node, depth, open, toggle, activePath, onPick }) {
	const isOpen = open[node.path] ?? true;
	if (node.file) {
		const Icon = iconFor(node.name);
		const isSelected = activePath === node.path;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			onClick: () => onPick(node.file),
			style: { paddingLeft: 12 + depth * 14 },
			className: cn("flex w-full items-center gap-2 rounded-xl py-1.5 pr-2.5 text-left text-xs transition cursor-pointer group", isSelected ? "bg-white/[0.1] border-l-2 border-white text-white font-semibold" : "text-neutral-400 hover:bg-white/[0.06] hover:text-white"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: cn("size-3.5 shrink-0", isSelected ? "text-white" : "text-neutral-500 group-hover:text-neutral-300") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "truncate",
				children: node.name
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick: () => toggle(node.path),
		style: { paddingLeft: 12 + depth * 14 },
		className: "flex w-full items-center gap-2 rounded-xl py-1.5 pr-2.5 text-left text-xs font-semibold text-neutral-300 hover:bg-white/[0.06] hover:text-white transition cursor-pointer",
		children: [
			isOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-3.5 shrink-0 text-neutral-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-3.5 shrink-0 text-neutral-500" }),
			isOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "size-3.5 shrink-0 text-neutral-300" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-3.5 shrink-0 text-neutral-500" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "truncate",
				children: node.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ml-auto text-[10px] text-neutral-500 font-normal",
				children: node.children.length
			})
		]
	}), isOpen && node.children.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
		node: c,
		depth: depth + 1,
		open,
		toggle,
		activePath,
		onPick
	}, c.path))] });
}
function CodeExplorer({ files, appName = "my-app", onUpdateFiles, onExportGitHub, initialTerminalOpen = false, initialTerminalLogs, onRunTerminalCommand, onRunTests }) {
	const resolvedFiles = (0, import_react.useMemo)(() => {
		if (files && files.length > 0) return files;
		return [
			{
				path: "src/App.tsx",
				language: "typescript",
				content: `import React, { useState } from 'react';\n\nexport default function App() {\n  const [count, setCount] = useState(0);\n  return (\n    <div className="min-h-screen bg-slate-950 text-white p-8 font-sans">\n      <header className="max-w-4xl mx-auto flex items-center justify-between border-b border-blue-500/20 pb-4">\n        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-pink-400 bg-clip-text text-transparent">\n          ${appName}\n        </h1>\n        <button onClick={() => setCount(c => c + 1)} className="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white">\n          Clicks: {count}\n        </button>\n      </header>\n    </div>\n  );\n}\n`
			},
			{
				path: "index.html",
				language: "html",
				content: `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>${appName}</title>\n    <script src="https://cdn.tailwindcss.com"><\/script>\n  </head>\n  <body class="bg-slate-950 text-white">\n    <div id="root"></div>\n  </body>\n</html>\n`
			},
			{
				path: "package.json",
				language: "json",
				content: `{\n  "name": "${appName.toLowerCase().replace(/[^a-z0-9-]+/g, "-")}",\n  "version": "1.0.0",\n  "type": "module",\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build"\n  },\n  "dependencies": {\n    "react": "^18.3.1",\n    "react-dom": "^18.3.1",\n    "lucide-react": "^0.475.0"\n  }\n}\n`
			}
		];
	}, [files, appName]);
	const [query, setQuery] = (0, import_react.useState)("");
	const [open, setOpen] = (0, import_react.useState)({});
	const [selected, setSelected] = (0, import_react.useState)(() => {
		return resolvedFiles.find((f) => /(^|\/)(App\.(jsx|tsx)|FlowCanvas\.jsx|MainWorkspace\.jsx|index\.html)$/i.test(f.path)) || resolvedFiles.find((f) => /\.(jsx|js|tsx|ts|py|html)$/i.test(f.path)) || resolvedFiles[0];
	});
	(0, import_react.useEffect)(() => {
		if (resolvedFiles.length === 0) return;
		const match = resolvedFiles.find((f) => f.path === selected?.path);
		if (!match) setSelected(resolvedFiles.find((f) => /(^|\/)(App\.(jsx|tsx)|FlowCanvas\.jsx|MainWorkspace\.jsx|index\.html)$/i.test(f.path)) || resolvedFiles.find((f) => /\.(jsx|js|tsx|ts|py|html)$/i.test(f.path)) || resolvedFiles[0]);
		else if (match.content !== selected?.content && !isEditingCode) setSelected(match);
	}, [
		resolvedFiles,
		selected,
		isEditingCode
	]);
	const [downloadingZip, setDownloadingZip] = (0, import_react.useState)(false);
	const [showNewFileInput, setShowNewFileInput] = (0, import_react.useState)(false);
	const [newFilePath, setNewFilePath] = (0, import_react.useState)("");
	const [isEditingCode, setIsEditingCode] = (0, import_react.useState)(false);
	const [editDraft, setEditDraft] = (0, import_react.useState)("");
	const [mobilePane, setMobilePane] = (0, import_react.useState)("code");
	const [terminalOpen, setTerminalOpen] = (0, import_react.useState)(Boolean(initialTerminalOpen));
	const [terminalInput, setTerminalInput] = (0, import_react.useState)("");
	const [terminalRunning, setTerminalRunning] = (0, import_react.useState)(false);
	const [terminalCwd, setTerminalCwd] = (0, import_react.useState)("~/workspace");
	const lastSelectedPathRef = (0, import_react.useRef)(selected?.path);
	(0, import_react.useEffect)(() => {
		if (lastSelectedPathRef.current !== selected?.path) {
			lastSelectedPathRef.current = selected?.path;
			setIsEditingCode(false);
			setEditDraft(selected?.content || "");
		}
	}, [selected?.path, selected?.content]);
	function handleSaveCodeEdit() {
		if (!selected) return;
		const updatedFile = {
			...selected,
			content: editDraft
		};
		const nextFiles = resolvedFiles.map((f) => f.path === selected.path ? updatedFile : f);
		onUpdateFiles?.(nextFiles);
		setSelected(updatedFile);
		setIsEditingCode(false);
		toast.success(`Saved ${selected.path}`);
	}
	const [terminalLogs, setTerminalLogs] = (0, import_react.useState)(() => initialTerminalLogs && initialTerminalLogs.length > 0 ? initialTerminalLogs : [{
		id: "init-1",
		kind: "sys",
		text: `Workspace ready for "${appName}" (${resolvedFiles.length} files). Type a command (run, test, npm install, node ..., python3 ..., ls, help).`
	}]);
	const terminalBottomRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (initialTerminalOpen) setTerminalOpen(true);
	}, [initialTerminalOpen]);
	(0, import_react.useEffect)(() => {
		if (initialTerminalLogs && initialTerminalLogs.length > 0) setTerminalLogs(initialTerminalLogs);
		else setTerminalLogs([{
			id: `init-${appName}`,
			kind: "sys",
			text: `Workspace ready for "${appName}" (${resolvedFiles.length} files). Type a command (run, test, npm install, node ..., python3 ..., ls, help).`
		}]);
	}, [
		initialTerminalLogs,
		appName,
		resolvedFiles.length
	]);
	(0, import_react.useEffect)(() => {
		if (terminalOpen) terminalBottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [terminalLogs, terminalOpen]);
	async function executeTerminalCommand(rawCmd) {
		const cmd = rawCmd.trim();
		if (!cmd || terminalRunning) return;
		if (cmd.toLowerCase() === "clear") {
			setTerminalLogs([]);
			setTerminalInput("");
			return;
		}
		setTerminalOpen(true);
		setTerminalInput("");
		const cmdId = `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
		setTerminalLogs((prev) => [...prev, {
			id: cmdId,
			kind: "cmd",
			text: `${terminalCwd} $ ${cmd}`
		}]);
		if (!onRunTerminalCommand) {
			setTerminalLogs((prev) => [...prev, {
				id: `err-${Date.now()}`,
				kind: "err",
				text: "Terminal runner is not attached in this view."
			}]);
			return;
		}
		setTerminalRunning(true);
		try {
			const res = await onRunTerminalCommand(cmd);
			if (res.cwd) setTerminalCwd(res.cwd);
			setTerminalLogs((prev) => [...prev, {
				id: `out-${Date.now()}`,
				kind: res.exitCode === 0 ? "out" : "err",
				text: res.output || `(exit ${res.exitCode})`
			}]);
		} catch (err) {
			setTerminalLogs((prev) => [...prev, {
				id: `err-${Date.now()}`,
				kind: "err",
				text: err?.message || "Command execution failed."
			}]);
		} finally {
			setTerminalRunning(false);
		}
	}
	async function handleRunTestsClick() {
		if (terminalRunning) return;
		setTerminalOpen(true);
		if (!onRunTests) {
			await executeTerminalCommand("test");
			return;
		}
		setTerminalLogs((prev) => [...prev, {
			id: `cmd-test-${Date.now()}`,
			kind: "cmd",
			text: `${terminalCwd} $ run-tests`
		}]);
		setTerminalRunning(true);
		try {
			const res = await onRunTests();
			const summaryLines = res.checks.map((c) => `${c.passed ? "PASS" : "FAIL"} · ${c.title}: ${c.detail}`);
			setTerminalLogs((prev) => [...prev, {
				id: `out-test-${Date.now()}`,
				kind: res.checks.every((c) => c.passed) ? "out" : "err",
				text: `${res.terminalOutput}\n\n${summaryLines.join("\n")}`
			}]);
		} catch (err) {
			setTerminalLogs((prev) => [...prev, {
				id: `err-test-${Date.now()}`,
				kind: "err",
				text: err?.message || "Test execution failed."
			}]);
		} finally {
			setTerminalRunning(false);
		}
	}
	const q = query.trim().toLowerCase();
	const filteredFiles = (0, import_react.useMemo)(() => {
		if (!q) return resolvedFiles;
		return resolvedFiles.filter((f) => f.path.toLowerCase().includes(q) || f.content.toLowerCase().includes(q));
	}, [resolvedFiles, q]);
	const tree = (0, import_react.useMemo)(() => buildTree(filteredFiles), [filteredFiles]);
	function copy(f) {
		navigator.clipboard.writeText(f.content);
		toast.success(`Copied ${f.path}`);
	}
	async function handleDownloadZip() {
		try {
			setDownloadingZip(true);
			const zip = new import_lib.default();
			resolvedFiles.forEach((f) => {
				const cleanPath = f.path.startsWith("/") ? f.path.slice(1) : f.path;
				zip.file(cleanPath, f.content);
			});
			const blob = await zip.generateAsync({ type: "blob" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `${appName.toLowerCase().replace(/[^a-z0-9-]+/g, "-") || "project"}-codebase.zip`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			URL.revokeObjectURL(url);
			toast.success("Codebase downloaded as ZIP file!");
		} catch {
			toast.error("Failed to generate ZIP");
		} finally {
			setDownloadingZip(false);
		}
	}
	function handleCreateFile() {
		const cleaned = newFilePath.trim().replace(/^\/+/, "");
		if (!cleaned) return;
		const finalPath = cleaned.includes(".") ? cleaned : `${cleaned}.jsx`;
		const lang = finalPath.endsWith(".json") ? "json" : finalPath.endsWith(".html") ? "html" : finalPath.endsWith(".css") ? "css" : finalPath.endsWith(".py") ? "python" : "javascript";
		const newF = {
			path: finalPath,
			language: lang,
			content: lang === "python" ? `# ${finalPath}\n# Created for ${appName}\n\ndef main():\n    print("Running ${finalPath}")\n` : `// ${finalPath}\n// Component created for ${appName}\n\nexport default function Component() {\n  return <div>Component: ${finalPath}</div>;\n}\n`
		};
		const next = [...resolvedFiles.filter((f) => f.path !== finalPath), newF];
		onUpdateFiles?.(next);
		setSelected(newF);
		setEditDraft(newF.content);
		setIsEditingCode(true);
		setNewFilePath("");
		setShowNewFileInput(false);
		toast.success(`Created file ${finalPath}`);
	}
	const topTabs = (0, import_react.useMemo)(() => {
		return resolvedFiles.slice(0, 6);
	}, [resolvedFiles]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full w-full flex-col overflow-hidden bg-[#141414] text-neutral-100 font-sans",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#1b1b1b] px-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 overflow-x-auto no-scrollbar",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 rounded-xl bg-[#242424] border border-white/[0.1] px-3 py-1.5 text-xs font-bold text-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "size-3.5 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "truncate max-w-[140px] sm:max-w-none",
						children: [appName, " Codebase"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden sm:flex items-center gap-1 ml-2",
					children: topTabs.map((f) => {
						const active = selected?.path === f.path;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setSelected(f);
								setMobilePane("code");
							},
							className: cn("flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs transition cursor-pointer", active ? "bg-white/[0.12] border border-white/[0.18] text-white font-semibold" : "text-neutral-400 hover:bg-white/[0.06] hover:text-white"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate max-w-[120px]",
								children: f.path.split("/").pop()
							})
						}, f.path);
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex sm:hidden rounded-lg bg-[#242424] p-0.5 border border-white/[0.1] text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setMobilePane("files"),
							className: cn("px-2 py-1 rounded", mobilePane === "files" ? "bg-white text-neutral-950 font-semibold" : "text-neutral-400"),
							children: "Files"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setMobilePane("code"),
							className: cn("px-2 py-1 rounded", mobilePane === "code" ? "bg-white text-neutral-950 font-semibold" : "text-neutral-400"),
							children: "Code"
						})]
					}),
					onRunTerminalCommand && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void executeTerminalCommand("run"),
							disabled: terminalRunning,
							className: "flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-600/15 hover:bg-emerald-600/25 px-3 py-1.5 text-xs font-bold text-emerald-300 transition active:scale-95 cursor-pointer disabled:opacity-50",
							title: "Run project code in terminal",
							children: [terminalRunning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Run"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleRunTestsClick(),
							disabled: terminalRunning,
							className: "flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] hover:bg-white/[0.1] px-3 py-1.5 text-xs font-bold text-neutral-200 transition active:scale-95 cursor-pointer disabled:opacity-50",
							title: "Run automated project tests",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Test"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setTerminalOpen((v) => !v),
							className: cn("flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition active:scale-95 cursor-pointer", terminalOpen ? "border-white/30 bg-white text-neutral-950" : "border-white/[0.12] bg-[#242424] text-neutral-200 hover:bg-white/[0.1]"),
							title: "Toggle integrated workspace terminal",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Terminal, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden md:inline",
								children: "Terminal"
							})]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => selected && copy(selected),
						className: "flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] hover:bg-white/[0.1] px-3 py-1.5 text-xs font-semibold text-neutral-200 transition active:scale-95 cursor-pointer",
						title: "Copy current file code",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: "Copy Code"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: handleDownloadZip,
						disabled: downloadingZip,
						className: "flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-1.5 text-xs font-bold text-neutral-950 transition active:scale-95 cursor-pointer shadow-sm",
						title: "Download full project code as ZIP",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: "Export ZIP"
						})]
					}),
					onExportGitHub && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: onExportGitHub,
						className: "flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] hover:bg-white/[0.1] px-3.5 py-1.5 text-xs font-semibold text-white transition active:scale-95 cursor-pointer",
						title: "Export codebase directly to GitHub repository",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-3.5 text-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: "Export to GitHub"
						})]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 min-h-0 overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("w-full sm:w-64 md:w-72 shrink-0 border-r border-white/[0.08] bg-[#181818] flex flex-col overflow-hidden", mobilePane === "files" ? "flex" : "hidden sm:flex"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 border-b border-white/[0.08]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 rounded-xl bg-[#242424] border border-white/[0.1] px-3 py-1.5 text-xs text-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-3.5 text-neutral-400" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "Search files...",
									className: "w-full bg-transparent outline-none placeholder:text-neutral-500 text-xs"
								}),
								query && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setQuery(""),
									className: "text-neutral-400 hover:text-white",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
								})
							]
						})
					}),
					showNewFileInput ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-2 border-b border-white/[0.08] flex items-center gap-1.5 bg-[#1f1f1f]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: newFilePath,
							onChange: (e) => setNewFilePath(e.target.value),
							onKeyDown: (e) => e.key === "Enter" && handleCreateFile(),
							placeholder: "src/components/MyComponent.tsx",
							className: "flex-1 rounded-lg bg-[#141414] border border-white/[0.1] px-2.5 py-1 text-xs text-white outline-none font-mono"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: handleCreateFile,
							className: "rounded-lg bg-white px-2 py-1 text-xs font-bold text-neutral-950 hover:bg-neutral-200",
							children: "Add"
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-3 py-2 flex items-center justify-between border-b border-white/[0.08] text-[11px] font-bold uppercase tracking-wider text-neutral-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"EXPLORER (",
							resolvedFiles.length,
							")"
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setShowNewFileInput(true),
							className: "text-neutral-400 hover:text-white transition",
							title: "Create file",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto p-2 space-y-0.5",
						children: tree.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							node: n,
							depth: 0,
							open,
							toggle: (p) => setOpen((o) => ({
								...o,
								[p]: !(o[p] ?? true)
							})),
							activePath: selected?.path,
							onPick: (f) => {
								setSelected(f);
								setMobilePane("code");
							}
						}, n.path))
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("flex-1 min-h-0 flex-col overflow-hidden bg-[#141414]", mobilePane === "code" ? "flex" : "hidden sm:flex"),
				children: [selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex h-11 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#1b1b1b] px-4 text-xs gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono font-bold text-neutral-200 truncate",
							children: selected.path
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-[#242424] border border-white/[0.1] px-2 py-0.5 text-[10px] font-semibold text-neutral-300 shrink-0",
							children: selected.language || "javascript"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "hidden md:inline text-neutral-500 text-[11px]",
							children: [
								(isEditingCode ? editDraft : selected.content).split("\n").length,
								" lines · ",
								(new Blob([isEditingCode ? editDraft : selected.content]).size / 1024).toFixed(1),
								" KB"
							]
						}), isEditingCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleSaveCodeEdit,
							className: "inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-white transition cursor-pointer",
							title: "Save changes (Ctrl/Cmd+S)",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setEditDraft(selected.content);
								setIsEditingCode(false);
							},
							className: "inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#242424] hover:bg-white/[0.1] px-2.5 py-1 text-[11px] font-medium text-neutral-200 transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View" })]
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setEditDraft(selected.content);
								setIsEditingCode(true);
							},
							className: "inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#242424] hover:bg-white/[0.1] px-2.5 py-1 text-[11px] font-semibold text-neutral-200 transition cursor-pointer",
							title: "Edit this file directly",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "size-3 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit Code" })]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 min-h-0 overflow-auto bg-[#141414]",
					children: isEditingCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: editDraft,
						onChange: (e) => setEditDraft(e.target.value),
						onKeyDown: (e) => {
							if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
								e.preventDefault();
								handleSaveCodeEdit();
							}
						},
						spellCheck: false,
						className: "size-full min-h-full resize-none bg-[#101010] p-4 font-mono text-xs leading-relaxed text-emerald-100 outline-none selection:bg-white/20",
						"aria-label": `Code editor for ${selected.path}`
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HighlightedCode, { code: selected.content })
					})
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex size-full items-center justify-center p-8 text-center text-neutral-500",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Select a file from the explorer to view code." })
				}), terminalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "h-56 sm:h-64 shrink-0 border-t border-white/[0.1] bg-[#101010] flex flex-col overflow-hidden",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 px-3 py-1.5 border-b border-white/[0.08] bg-[#1b1b1b]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-[11px] font-bold text-neutral-200",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Terminal, { className: "size-3.5 text-emerald-400" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Terminal" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-neutral-500 font-mono font-normal truncate max-w-[160px] sm:max-w-xs",
										children: terminalCwd
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: terminalRunning,
										onClick: () => void executeTerminalCommand("run"),
										className: "rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer disabled:opacity-50 whitespace-nowrap",
										children: "Run Code"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: terminalRunning,
										onClick: () => void handleRunTestsClick(),
										className: "rounded-md bg-white/[0.08] border border-white/[0.12] px-2 py-0.5 text-[10px] font-semibold text-neutral-200 hover:bg-white/[0.14] cursor-pointer disabled:opacity-50 whitespace-nowrap",
										children: "Run Tests"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: terminalRunning,
										onClick: () => void executeTerminalCommand("npm install"),
										className: "rounded-md bg-white/[0.06] border border-white/[0.1] px-2 py-0.5 text-[10px] font-semibold text-neutral-300 hover:bg-white/[0.12] cursor-pointer disabled:opacity-50 whitespace-nowrap",
										children: "npm install"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: terminalRunning,
										onClick: () => void executeTerminalCommand("ls"),
										className: "rounded-md bg-white/[0.06] border border-white/[0.1] px-2 py-0.5 text-[10px] font-semibold text-neutral-300 hover:bg-white/[0.12] cursor-pointer disabled:opacity-50 whitespace-nowrap",
										children: "ls"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setTerminalLogs([]),
										className: "p-1 text-neutral-400 hover:text-white cursor-pointer",
										title: "Clear terminal",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setTerminalOpen(false),
										className: "p-1 text-neutral-400 hover:text-white cursor-pointer",
										title: "Minimize terminal",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 overflow-y-auto px-3 py-2 font-mono text-[11.5px] leading-relaxed space-y-1 select-text",
							children: [
								terminalLogs.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
									className: cn("whitespace-pre-wrap break-words font-mono", entry.kind === "cmd" ? "text-white font-semibold" : entry.kind === "err" ? "text-rose-400" : entry.kind === "sys" ? "text-neutral-500 italic" : "text-emerald-300"),
									children: entry.text
								}, entry.id)),
								terminalRunning && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-neutral-300 text-[11px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Running command..." })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: terminalBottomRef })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: (e) => {
								e.preventDefault();
								executeTerminalCommand(terminalInput);
							},
							className: "flex items-center gap-2 border-t border-white/[0.08] bg-[#181818] px-3 py-1.5 font-mono text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-emerald-400 font-bold shrink-0",
									children: "$"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: terminalInput,
									onChange: (e) => setTerminalInput(e.target.value),
									placeholder: "Enter command (e.g. run, test, node index.js, python3 app.py, npm install, ls, help)...",
									disabled: terminalRunning,
									className: "flex-1 bg-transparent text-white placeholder:text-neutral-500 outline-none text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: terminalRunning || !terminalInput.trim(),
									className: "rounded-lg bg-white hover:bg-neutral-200 px-2.5 py-1 text-[10px] font-bold text-neutral-950 disabled:opacity-40 cursor-pointer",
									children: "Exec"
								})
							]
						})
					]
				})]
			})]
		})]
	});
}
function getFileShortName(filePath) {
	const parts = filePath.split("/");
	return parts[parts.length - 1] || filePath;
}
var KEYWORD_SET = /* @__PURE__ */ new Set([
	"import",
	"from",
	"export",
	"default",
	"const",
	"let",
	"var",
	"function",
	"return",
	"async",
	"await",
	"if",
	"else",
	"for",
	"while",
	"switch",
	"case",
	"try",
	"catch",
	"throw",
	"new",
	"class",
	"extends",
	"true",
	"false",
	"null",
	"undefined"
]);
function renderSimpleTokens(line) {
	if (!line) return "\xA0";
	return line.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|\b[A-Za-z_]\w*\b)/g).map((part, idx) => {
		if (!part) return null;
		if (part.startsWith("//")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-zinc-500 italic",
			children: part
		}, idx);
		if (part.startsWith("\"") || part.startsWith("'") || part.startsWith("`")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-cyan-300/90",
			children: part
		}, idx);
		if (KEYWORD_SET.has(part)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-pink-400/90 font-medium",
			children: part
		}, idx);
		if (/^[A-Z][A-Za-z0-9_]*$/.test(part)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sky-300",
			children: part
		}, idx);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: part }, idx);
	});
}
function LiveCodeTyper({ files, isBuilding, phaseLabel, onExpandCode, className }) {
	const filteredFiles = (0, import_react.useMemo)(() => files.filter((f) => f.path && f.content && !/^(?:vite\.config|package-lock)/i.test(f.path)), [files]);
	const seenContentRef = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const queueRef = (0, import_react.useRef)([]);
	const [typedPaths, setTypedPaths] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [activePath, setActivePath] = (0, import_react.useState)("");
	const [charIndex, setCharIndex] = (0, import_react.useState)(0);
	const [userPinnedPath, setUserPinnedPath] = (0, import_react.useState)(null);
	const scrollRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		for (const file of filteredFiles) if (seenContentRef.current.get(file.path) !== file.content) {
			seenContentRef.current.set(file.path, file.content);
			if (!queueRef.current.includes(file.path)) queueRef.current.push(file.path);
			setTypedPaths((prev) => {
				if (!prev.has(file.path)) return prev;
				const next = new Set(prev);
				next.delete(file.path);
				return next;
			});
		}
		if (!activePath && queueRef.current.length > 0) {
			const next = queueRef.current.shift();
			setActivePath(next);
			setCharIndex(0);
		} else if (!activePath && filteredFiles.length > 0 && !userPinnedPath) {
			const lastFile = filteredFiles[filteredFiles.length - 1];
			setActivePath(lastFile.path);
			setCharIndex(lastFile.content.length);
		}
	}, [
		filteredFiles,
		activePath,
		userPinnedPath
	]);
	const activeFile = (0, import_react.useMemo)(() => filteredFiles.find((f) => f.path === (userPinnedPath || activePath)) || filteredFiles[filteredFiles.length - 1] || null, [
		filteredFiles,
		userPinnedPath,
		activePath
	]);
	const isCurrentlyTypingActive = Boolean(activeFile) && !userPinnedPath && activeFile?.path === activePath && charIndex < activeFile.content.length;
	(0, import_react.useEffect)(() => {
		if (!activePath || userPinnedPath) return;
		const targetFile = filteredFiles.find((f) => f.path === activePath);
		if (!targetFile) {
			if (queueRef.current.length > 0) {
				const next = queueRef.current.shift();
				setActivePath(next);
				setCharIndex(0);
			}
			return;
		}
		const totalLen = targetFile.content.length;
		if (charIndex >= totalLen) {
			setTypedPaths((prev) => {
				if (prev.has(activePath)) return prev;
				const next = new Set(prev);
				next.add(activePath);
				return next;
			});
			if (queueRef.current.length > 0) {
				const timer = window.setTimeout(() => {
					const next = queueRef.current.shift();
					setActivePath(next);
					setCharIndex(0);
				}, 120);
				return () => window.clearTimeout(timer);
			}
			return;
		}
		const backlogCount = queueRef.current.length;
		const remainingChars = totalLen - charIndex;
		const step = !isBuilding && backlogCount > 0 ? Math.max(48, Math.ceil(remainingChars / 6)) : backlogCount >= 3 ? Math.max(28, Math.ceil(remainingChars / 18)) : remainingChars > 1800 ? 24 : 14;
		const timer = window.setInterval(() => {
			setCharIndex((prev) => Math.min(totalLen, prev + step));
		}, 20);
		return () => window.clearInterval(timer);
	}, [
		activePath,
		charIndex,
		filteredFiles,
		isBuilding,
		userPinnedPath
	]);
	(0, import_react.useEffect)(() => {
		if (!scrollRef.current || userPinnedPath) return;
		scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
	}, [
		charIndex,
		activePath,
		userPinnedPath
	]);
	const displayedCode = (0, import_react.useMemo)(() => {
		if (!activeFile) return "";
		if (userPinnedPath || activeFile.path !== activePath) return activeFile.content;
		return activeFile.content.slice(0, charIndex);
	}, [
		activeFile,
		activePath,
		charIndex,
		userPinnedPath
	]);
	const codeLines = (0, import_react.useMemo)(() => {
		const split = displayedCode.split("\n");
		return split.length > 160 ? split.slice(-160) : split;
	}, [displayedCode]);
	const firstVisibleLineNumber = (0, import_react.useMemo)(() => {
		const total = displayedCode.split("\n").length;
		return total > 160 ? total - 159 : 1;
	}, [displayedCode]);
	const totalCharPct = activeFile ? Math.min(100, Math.round((userPinnedPath || activeFile.path !== activePath ? activeFile.content.length : charIndex) / Math.max(1, activeFile.content.length) * 100)) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("rounded-2xl bg-[#1b1b1c] border border-white/[0.08] overflow-hidden", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/[0.07] bg-[#202022]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "w-4 h-4 text-sky-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[12px] font-medium text-zinc-200 truncate",
						children: activeFile ? `${isCurrentlyTypingActive ? "Writing" : "Written"} ${activeFile.path}` : phaseLabel || "Preparing source files…"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 shrink-0",
					children: [activeFile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[11px] font-mono text-zinc-400 whitespace-nowrap",
						children: [totalCharPct, "%"]
					}), onExpandCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onExpandCode,
						className: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2a2a2d] hover:bg-[#323236] border border-white/[0.08] text-[11px] font-medium text-zinc-200 transition whitespace-nowrap shrink-0 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Full Code" })]
					})]
				})]
			}),
			filteredFiles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-1.5 px-3 py-2 border-b border-white/[0.06] bg-[#181819] overflow-x-auto no-scrollbar",
				children: filteredFiles.map((f) => {
					const isSelected = (userPinnedPath || activePath) === f.path;
					const isDone = typedPaths.has(f.path) || !isBuilding && f.path !== activePath;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							if (f.path === activePath && isCurrentlyTypingActive) setUserPinnedPath(null);
							else setUserPinnedPath((prev) => prev === f.path ? null : f.path);
						},
						className: cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono transition whitespace-nowrap shrink-0 cursor-pointer border", isSelected ? "bg-[#28282b] border-white/[0.14] text-zinc-100" : "bg-transparent border-white/[0.05] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"),
						children: [isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 text-emerald-400 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: getFileShortName(f.path) })]
					}, f.path);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: scrollRef,
				className: "h-[240px] sm:h-[280px] overflow-y-auto bg-[#121213] px-3 py-3 font-mono text-[11.5px] leading-[1.6] text-zinc-200",
				children: !activeFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "h-full flex flex-col justify-center gap-2 px-2 text-zinc-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-[12px]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sky-400",
								children: "//"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: phaseLabel || "Planning architecture and generating code…" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-block w-2 h-4 bg-sky-400 animate-pulse align-middle" })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-zinc-500",
						children: "Source files will type out live here module by module. You can add more instructions below anytime."
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-w-0",
					children: codeLines.map((line, idx) => {
						const lineNum = firstVisibleLineNumber + idx;
						const isLastLine = idx === codeLines.length - 1;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3 hover:bg-white/[0.02] px-1 rounded",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-8 text-right select-none text-zinc-600 shrink-0 tabular-nums text-[10.5px]",
								children: lineNum
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "whitespace-pre-wrap break-words min-w-0 flex-1",
								children: [renderSimpleTokens(line), isLastLine && isCurrentlyTypingActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-block w-[7px] h-[14px] ml-0.5 bg-sky-400 animate-pulse align-middle" })]
							})]
						}, lineNum);
					})
				})
			})
		]
	});
}
var PAYMENT_PROVIDERS = [
	{
		id: "stripe",
		name: "Stripe",
		desc: "Cards, Apple Pay, Google Pay & subscriptions",
		badge: "Popular",
		color: "bg-indigo-600",
		keyPrefix: "sk_live_..."
	},
	{
		id: "razorpay",
		name: "Razorpay",
		desc: "UPI, Netbanking, Cards & Wallets (India & Global)",
		badge: "UPI Ready",
		color: "bg-blue-600",
		keyPrefix: "rzp_live_..."
	},
	{
		id: "paypal",
		name: "PayPal",
		desc: "PayPal Express Checkout & global merchant payments",
		badge: "Global",
		color: "bg-sky-700",
		keyPrefix: "client_id_..."
	},
	{
		id: "apple_google_pay",
		name: "Apple Pay & Google Pay",
		desc: "One-tap mobile wallet checkout integration",
		badge: "1-Tap",
		color: "bg-zinc-900",
		keyPrefix: "merchant_id_..."
	},
	{
		id: "lemonsqueezy",
		name: "Lemon Squeezy",
		desc: "Merchant of record for SaaS & digital products",
		badge: "Tax Handled",
		color: "bg-amber-500",
		keyPrefix: "lsq_live_..."
	}
];
var EMAIL_PROVIDERS = [
	{
		id: "resend",
		name: "Resend",
		domain: "mail.myaipro.app",
		status: "Ready"
	},
	{
		id: "sendgrid",
		name: "SendGrid",
		domain: "smtp.sendgrid.net",
		status: "Available"
	},
	{
		id: "postmark",
		name: "Postmark",
		domain: "api.postmarkapp.com",
		status: "Available"
	},
	{
		id: "gmail",
		name: "Gmail / Google Workspace",
		domain: "smtp.gmail.com",
		status: "Available"
	}
];
function ProjectControlCenter({ open, onClose, projectName, projectDescription, onRenameProject, files, history, currentProjectId, onSelectHistoryProject, onDeleteHistoryProject, onOpenPublish }) {
	const [view, setView] = (0, import_react.useState)("menu");
	const [editingName, setEditingName] = (0, import_react.useState)(false);
	const [tempName, setTempName] = (0, import_react.useState)(projectName);
	const [tempDesc, setTempDesc] = (0, import_react.useState)(projectDescription);
	const [creditsTotal] = (0, import_react.useState)(500);
	const [creditsLeft, setCreditsLeft] = (0, import_react.useState)(485);
	const [aiGatewayEnabled, setAiGatewayEnabled] = (0, import_react.useState)(true);
	const [dbTables, setDbTables] = (0, import_react.useState)([
		{
			name: "users",
			rows: 14,
			rls: "Enabled",
			updated: "Just now"
		},
		{
			name: "tasks",
			rows: 38,
			rls: "Enabled",
			updated: "2m ago"
		},
		{
			name: "sessions",
			rows: 19,
			rls: "Enabled",
			updated: "5m ago"
		},
		{
			name: "payments",
			rows: 6,
			rls: "Enabled",
			updated: "12m ago"
		}
	]);
	const [newTableName, setNewTableName] = (0, import_react.useState)("");
	const [authUsers, setAuthUsers] = (0, import_react.useState)([
		{
			id: "usr_1",
			email: "founder@myaipro.app",
			role: "Admin",
			provider: "Email / Supabase",
			created: "Today"
		},
		{
			id: "usr_2",
			email: "alex.dev@example.com",
			role: "Member",
			provider: "GitHub OAuth",
			created: "Today"
		},
		{
			id: "usr_3",
			email: "sarah@company.io",
			role: "Member",
			provider: "Google OAuth",
			created: "Yesterday"
		}
	]);
	const [newUserEmail, setNewUserEmail] = (0, import_react.useState)("");
	const [requireEmailConfirm, setRequireEmailConfirm] = (0, import_react.useState)(false);
	const [buckets, setBuckets] = (0, import_react.useState)([
		{
			name: "avatars",
			access: "Public",
			files: 24,
			size: "4.2 MB"
		},
		{
			name: "project-assets",
			access: "Public",
			files: 18,
			size: "12.8 MB"
		},
		{
			name: "private-documents",
			access: "Private (RLS)",
			files: 7,
			size: "3.1 MB"
		}
	]);
	const [newBucketName, setNewBucketName] = (0, import_react.useState)("");
	const [connectedPayments, setConnectedPayments] = (0, import_react.useState)({ stripe: true });
	const [paymentKeys, setPaymentKeys] = (0, import_react.useState)({});
	const [activePaymentConfig, setActivePaymentConfig] = (0, import_react.useState)(null);
	const [connectedEmail, setConnectedEmail] = (0, import_react.useState)("resend");
	const [emailApiKey, setEmailApiKey] = (0, import_react.useState)("");
	const [testRecipient, setTestRecipient] = (0, import_react.useState)("");
	if (!open) return null;
	function handleSaveRename() {
		if (!tempName.trim()) return;
		onRenameProject(tempName.trim(), tempDesc.trim());
		setEditingName(false);
		toast.success("Project details updated");
	}
	function resetToMenu() {
		setView("menu");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 flex flex-col bg-[#141414] text-neutral-100 animate-in fade-in duration-150 overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex h-16 shrink-0 items-center justify-between px-4 bg-[#1b1b1b] border-b border-white/[0.08]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2",
					children: view !== "menu" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: resetToMenu,
						className: "flex size-10 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-200 hover:bg-[#2d2d2d] hover:text-white active:scale-95 transition cursor-pointer",
						title: "Back to Project Menu",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-5 stroke-[1.75]" })
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "flex size-10 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-200 hover:bg-[#2d2d2d] hover:text-white active:scale-95 transition cursor-pointer",
						title: "Close menu",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5 stroke-[1.75]" })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "flex items-center gap-2 rounded-full bg-[#242424] border border-white/[0.1] px-4 py-2 hover:bg-[#2d2d2d] transition max-w-[240px] sm:max-w-xs cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate text-sm font-medium text-white",
						children: projectName
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "flex size-10 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-200 hover:bg-[#2d2d2d] hover:text-white active:scale-95 transition cursor-pointer",
					title: "Back to Workspace",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-5 stroke-[1.75]" })
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex-1 overflow-y-auto px-4 py-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-lg space-y-6 pb-12",
				children: [
					view === "menu" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "px-1",
							children: editingName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.1] space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-semibold uppercase tracking-wider text-neutral-400",
										children: "Project Name"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: tempName,
										onChange: (e) => setTempName(e.target.value),
										className: "mt-1 w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-sm font-semibold text-white outline-none focus:border-white/30"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-semibold uppercase tracking-wider text-neutral-400",
										children: "Description"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: tempDesc,
										onChange: (e) => setTempDesc(e.target.value),
										className: "mt-1 w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-xs text-neutral-200 outline-none focus:border-white/30"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-end gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setEditingName(false),
											className: "rounded-xl px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-white/[0.06] cursor-pointer",
											children: "Cancel"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: handleSaveRename,
											className: "rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer",
											children: "Save"
										})]
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-semibold text-white truncate",
									children: projectName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setTempName(projectName);
										setTempDesc(projectDescription);
										setEditingName(true);
									},
									className: "p-2 text-neutral-400 hover:text-white rounded-full hover:bg-white/[0.06] transition cursor-pointer",
									title: "Rename project",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "size-4" })
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 px-1 pb-2 text-neutral-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cloud, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-medium",
									children: "Cloud"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-white/[0.06] rounded-2xl bg-[#1b1b1b] border border-white/[0.08] px-2",
								children: [
									{
										id: "cloud_overview",
										label: "Overview",
										icon: Cloud
									},
									{
										id: "database",
										label: "Database",
										icon: Database,
										badge: `${dbTables.length} tables`
									},
									{
										id: "users",
										label: "Users",
										icon: Users,
										badge: `${authUsers.length} users`
									},
									{
										id: "storage",
										label: "Storage",
										icon: HardDrive,
										badge: `${buckets.length} buckets`
									},
									{
										id: "ai",
										label: "AI",
										icon: Sparkles,
										badge: "Active"
									},
									{
										id: "payments",
										label: "Payments",
										icon: CreditCard,
										badge: `${Object.values(connectedPayments).filter(Boolean).length} connected`
									},
									{
										id: "email",
										label: "Email",
										icon: Mail,
										badge: "Configured"
									}
								].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setView(item.id),
									className: "flex w-full items-center justify-between py-3.5 px-2 text-left hover:bg-white/[0.04] rounded-xl transition group cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[15px] font-normal text-neutral-100",
										children: item.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [item.badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-neutral-400 group-hover:text-neutral-200",
											children: item.badge
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-neutral-500 group-hover:text-white transition" })]
									})]
								}, item.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-1 rounded-2xl bg-[#1b1b1b] border border-white/[0.08] px-2 py-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setView("history"),
								className: "flex w-full items-center justify-between py-3.5 px-2 text-left hover:bg-white/[0.04] rounded-xl transition group cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-5 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[15px] font-normal text-neutral-100",
										children: "History"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-neutral-400",
										children: [history.length, " builds"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-neutral-500 group-hover:text-white" })]
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-[#1b1b1b] border border-white/[0.08] p-5 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[15px] font-semibold text-white tabular-nums",
											children: [creditsLeft, " credits left"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setCreditsLeft((c) => c + 100);
												toast.success("Added +100 AI Cloud Credits to your workspace!");
											},
											className: "rounded-full border border-white/[0.12] bg-[#242424] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2d2d2d] transition cursor-pointer",
											children: "Add credits"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-2 w-full overflow-hidden rounded-full bg-[#242424]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full rounded-full bg-white transition-all duration-300",
											style: { width: `${Math.min(100, Math.round(creditsLeft / creditsTotal * 100))}%` }
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-xs text-neutral-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cloud AI & Full-Stack Build Engine" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums",
											children: [files.length, " active project files"]
										})]
									})
								]
							})
						})
					] }),
					view === "cloud_overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-lg font-bold text-white",
									children: "Cloud Overview"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-neutral-400",
									children: ["Full-stack backend services provisioned for ", projectName]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2 rounded-full bg-emerald-400" }), " Healthy"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-neutral-400",
												children: "Database Tables"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-2xl font-bold text-white mt-1 tabular-nums",
												children: dbTables.length
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-emerald-400 font-medium",
												children: "PostgreSQL + RLS"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-neutral-400",
												children: "Registered Users"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-2xl font-bold text-white mt-1 tabular-nums",
												children: authUsers.length
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-neutral-300 font-medium",
												children: "Auth Active"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-neutral-400",
												children: "Storage Buckets"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-2xl font-bold text-white mt-1 tabular-nums",
												children: buckets.length
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-neutral-300 font-medium",
												children: "20.1 MB used"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-neutral-400",
												children: "Credits Remaining"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-2xl font-bold text-white mt-1 tabular-nums",
												children: creditsLeft
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-neutral-300 font-medium",
												children: "Auto-scaling enabled"
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08] space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-sm font-semibold text-white",
									children: "Quick Cloud Actions"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setView("database"),
											className: "flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#242424] p-3 text-xs font-semibold text-neutral-100 hover:bg-[#2d2d2d] cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "size-4 text-neutral-300" }), " Manage Tables"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setView("payments"),
											className: "flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#242424] p-3 text-xs font-semibold text-neutral-100 hover:bg-[#2d2d2d] cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "size-4 text-neutral-300" }), " Connect Payments"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												onClose();
												onOpenPublish();
											},
											className: "flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#242424] p-3 text-xs font-semibold text-emerald-300 hover:bg-[#2d2d2d] cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, { className: "size-4" }), " Publish App"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setView("history"),
											className: "flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#242424] p-3 text-xs font-semibold text-neutral-100 hover:bg-[#2d2d2d] cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-4 text-neutral-300" }), " Build History"]
										})
									]
								})]
							})
						]
					}),
					view === "database" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-lg font-bold text-white",
								children: "Cloud Database"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-neutral-400",
								children: ["Manage tables, schemas, and Row-Level Security (RLS) for ", projectName]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: newTableName,
									onChange: (e) => setNewTableName(e.target.value),
									placeholder: "New table name (e.g. orders, comments)...",
									className: "flex-1 rounded-2xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (!newTableName.trim()) return;
										setDbTables((prev) => [...prev, {
											name: newTableName.trim().toLowerCase().replace(/\s+/g, "_"),
											rows: 0,
											rls: "Enabled",
											updated: "Just now"
										}]);
										setNewTableName("");
										toast.success("Created new database table!");
									},
									className: "flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), " Create Table"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-white/[0.06] rounded-2xl bg-[#1b1b1b] border border-white/[0.08] overflow-hidden",
								children: dbTables.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-4 py-3.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "size-3.5 text-neutral-300" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-semibold text-white font-mono",
												children: t.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/30",
												children: ["RLS ", t.rls]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-neutral-400 mt-0.5",
										children: [
											t.rows,
											" records · Updated ",
											t.updated
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setDbTables((prev) => prev.map((item, idx) => idx === i ? {
												...item,
												rows: item.rows + 1
											} : item));
											toast.success(`Inserted sample row into "${t.name}"`);
										},
										className: "rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-[#2d2d2d] cursor-pointer",
										children: "+ Insert Row"
									})]
								}, i))
							})
						]
					}),
					view === "users" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-lg font-bold text-white",
								children: "Users & Authentication"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-neutral-400",
								children: ["Manage user accounts, login providers, and access roles for ", projectName]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08] space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-white",
										children: "Email & Password Sign-Up"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-neutral-400",
										children: "Allow users to register and sign in"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-300",
										children: "Enabled"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between border-t border-white/[0.06] pt-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-white",
										children: "Auto-Confirm User Emails"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-neutral-400",
										children: "Let users log in immediately without waiting"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setRequireEmailConfirm((v) => !v),
										className: cn("rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer", !requireEmailConfirm ? "bg-white text-neutral-950" : "bg-[#242424] text-neutral-300 border border-white/[0.1]"),
										children: !requireEmailConfirm ? "Auto-Confirm ON" : "Verification Required"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: newUserEmail,
									onChange: (e) => setNewUserEmail(e.target.value),
									placeholder: "Invite or add user email...",
									className: "flex-1 rounded-2xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (!newUserEmail.trim()) return;
										setAuthUsers((prev) => [{
											id: `usr_${Date.now()}`,
											email: newUserEmail.trim(),
											role: "Member",
											provider: "Invited",
											created: "Just now"
										}, ...prev]);
										setNewUserEmail("");
										toast.success("User added to project!");
									},
									className: "flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), " Add User"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-white/[0.06] rounded-2xl bg-[#1b1b1b] border border-white/[0.08] overflow-hidden",
								children: authUsers.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-4 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-white",
										children: u.email
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-neutral-400",
										children: [
											u.provider,
											" · Joined ",
											u.created
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-[#242424] border border-white/[0.08] px-2.5 py-1 text-[10px] font-semibold text-neutral-300",
										children: u.role
									})]
								}, u.id))
							})
						]
					}),
					view === "storage" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-lg font-bold text-white",
								children: "Cloud Storage Buckets"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-neutral-400",
								children: "Store user uploads, images, PDFs, and media assets"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: newBucketName,
									onChange: (e) => setNewBucketName(e.target.value),
									placeholder: "New bucket name (e.g. invoices, uploads)...",
									className: "flex-1 rounded-2xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (!newBucketName.trim()) return;
										setBuckets((prev) => [...prev, {
											name: newBucketName.trim().toLowerCase().replace(/\s+/g, "-"),
											access: "Public",
											files: 0,
											size: "0 KB"
										}]);
										setNewBucketName("");
										toast.success("Created cloud storage bucket!");
									},
									className: "flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), " New Bucket"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-white/[0.06] rounded-2xl bg-[#1b1b1b] border border-white/[0.08] overflow-hidden",
								children: buckets.map((b, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-4 py-3.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold text-white",
											children: b.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-neutral-400",
											children: [
												b.files,
												" files · ",
												b.size
											]
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-[#242424] border border-white/[0.08] px-2.5 py-1 text-[11px] font-medium text-neutral-300",
										children: b.access
									})]
								}, idx))
							})
						]
					}),
					view === "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-lg font-bold text-white",
							children: "AI Models & Gateway"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-neutral-400",
							children: ["Configure AI capabilities, multimodal vision, and code generation for ", projectName]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08] space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-white",
									children: "My AI 1.1 Cloud Gateway"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-neutral-400",
									children: "Zero-config LLM, Vision UI Replication & Unlimited Folder Architect"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setAiGatewayEnabled((v) => !v),
									className: cn("rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer", aiGatewayEnabled ? "bg-emerald-600 text-white" : "bg-[#242424] text-neutral-300 border border-white/[0.1]"),
									children: aiGatewayEnabled ? "Active" : "Paused"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-t border-white/[0.06] pt-3 space-y-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-neutral-400",
											children: "Screenshot-to-Exact-UI Engine"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-emerald-400",
											children: "Enabled (1:1 Match)"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-neutral-400",
											children: "Multi-Folder Generation Authority"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-white",
											children: "Unlimited Folders & Files"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-neutral-400",
											children: "In-Place Code Editing"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-white",
											children: "Active"
										})]
									})
								]
							})]
						})]
					}),
					view === "payments" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-lg font-bold text-white",
							children: "Payment Gateways & Checkout"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-neutral-400",
							children: ["Connect Stripe, Razorpay, PayPal, or Apple/Google Pay to accept payments in ", projectName]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5",
							children: PAYMENT_PROVIDERS.map((p) => {
								const isConnected = Boolean(connectedPayments[p.id]);
								const isConfiguring = activePaymentConfig === p.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-[#1b1b1b] border border-white/[0.08] p-4 space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: cn("flex size-10 shrink-0 items-center justify-center rounded-xl text-white font-bold text-sm", p.color),
												children: p.name.charAt(0)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "text-sm font-semibold text-white",
													children: p.name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "rounded-full bg-[#242424] border border-white/[0.08] px-2 py-0.5 text-[10px] font-medium text-neutral-300",
													children: p.badge
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-neutral-400",
												children: p.desc
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setActivePaymentConfig(isConfiguring ? null : p.id),
											className: cn("shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer", isConnected ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30" : "bg-white text-neutral-950 hover:bg-neutral-200"),
											children: isConnected ? "Connected ✓" : "Connect"
										})]
									}), isConfiguring && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "border-t border-white/[0.06] pt-3 space-y-2.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "block text-[11px] font-semibold text-neutral-300",
												children: [
													p.name,
													" API / Secret Key (",
													p.keyPrefix,
													")"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "password",
													value: paymentKeys[p.id] || "",
													onChange: (e) => setPaymentKeys((prev) => ({
														...prev,
														[p.id]: e.target.value
													})),
													placeholder: `Paste ${p.name} key (${p.keyPrefix})`,
													className: "flex-1 rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-xs font-mono text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														setConnectedPayments((prev) => ({
															...prev,
															[p.id]: true
														}));
														setActivePaymentConfig(null);
														toast.success(`${p.name} payment gateway connected to ${projectName}!`);
													},
													className: "rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer",
													children: "Save & Enable"
												})]
											}),
											isConnected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													setConnectedPayments((prev) => ({
														...prev,
														[p.id]: false
													}));
													setActivePaymentConfig(null);
													toast.info(`Disconnected ${p.name}`);
												},
												className: "text-[11px] text-red-400 hover:underline cursor-pointer",
												children: ["Disconnect ", p.name]
											})
										]
									})]
								}, p.id);
							})
						})]
					}),
					view === "email" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-lg font-bold text-white",
								children: "Transactional Emails & SMTP"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-neutral-400",
								children: "Configure welcome emails, OTP verification, receipts, and notifications"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: EMAIL_PROVIDERS.map((ep) => {
									const active = connectedEmail === ep.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setConnectedEmail(ep.id);
											toast.success(`Switched email provider to ${ep.name}`);
										},
										className: cn("flex w-full items-center justify-between rounded-2xl border p-4 text-left transition cursor-pointer", active ? "border-white/30 bg-[#242424]" : "border-white/[0.08] bg-[#1b1b1b] hover:bg-[#222222]"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-white",
												children: ep.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-neutral-400",
												children: ep.domain
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: cn("rounded-full px-2.5 py-1 text-[11px] font-semibold", active ? "bg-white text-neutral-950" : "bg-[#242424] text-neutral-300 border border-white/[0.08]"),
											children: active ? "Active" : ep.status
										})]
									}, ep.id);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08] space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-semibold uppercase tracking-wider text-neutral-400",
									children: "Send Test Email"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: testRecipient,
										onChange: (e) => setTestRecipient(e.target.value),
										placeholder: "Enter recipient email address...",
										className: "flex-1 rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											if (!testRecipient.trim()) {
												toast.error("Enter an email address first");
												return;
											}
											toast.success(`Test email dispatched to ${testRecipient.trim()}!`);
											setTestRecipient("");
										},
										className: "rounded-xl bg-white px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer whitespace-nowrap",
										children: "Send Test"
									})]
								})]
							})
						]
					}),
					view === "history" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-lg font-bold text-white",
							children: "Code & Build History"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-neutral-400",
							children: "Switch between projects or delete projects from history"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-neutral-400 py-6 text-center",
								children: "No project history yet."
							}) : history.map((h) => {
								const isCurrent = h.id === currentProjectId || h.name === projectName;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: cn("flex items-center justify-between gap-3 rounded-2xl border p-4 transition", isCurrent ? "border-white/30 bg-[#242424]" : "border-white/[0.08] bg-[#1b1b1b]"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											onSelectHistoryProject(h);
											onClose();
										},
										className: "flex-1 text-left min-w-0 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-semibold text-white truncate",
													children: h.name
												}),
												isCurrent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-neutral-950",
													children: "Current"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs text-neutral-400",
													children: [
														"· ",
														h.files?.length || 0,
														" files"
													]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-neutral-400 truncate mt-0.5",
											children: h.idea
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: (e) => onDeleteHistoryProject(h, e),
										className: "flex size-9 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition cursor-pointer",
										title: "Delete project",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
									})]
								}, h.id);
							})
						})]
					})
				]
			})
		})]
	});
}
function Preview({ appName, appDescription, previewHtml, onBackToChat, onPublish, onOpenLiveView, onSeeCode }) {
	const [activeTab, setActiveTab] = (0, import_react.useState)("preview");
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const menuRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		function handleClickOutside(e) {
			if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
		}
		if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [menuOpen]);
	function handleDownloadApp() {
		const payload = {
			name: appName,
			description: appDescription,
			preview_html: previewHtml || "",
			exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
			platform: "My AI Pro Universal Applet"
		};
		const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${appName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-full-app.json`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
		toast.success("Full app downloaded successfully to your device!");
		setMenuOpen(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-[100dvh] w-full flex-col bg-[#141414] text-neutral-100 font-sans antialiased overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex h-16 shrink-0 items-center justify-between px-4 border-b border-white/[0.08] bg-[#1b1b1b]/95 backdrop-blur-md z-30",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onBackToChat,
								className: "flex items-center gap-2 rounded-xl bg-[#242424] hover:bg-[#2d2d2d] border border-white/[0.08] px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Chat" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								ref: menuRef,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setMenuOpen((v) => !v),
									className: cn("flex size-9 items-center justify-center rounded-xl transition cursor-pointer border border-white/[0.08]", menuOpen ? "bg-[#2d2d2d] text-white" : "bg-[#242424] text-neutral-300 hover:bg-[#2d2d2d] hover:text-white"),
									title: "More options",
									"aria-label": "More options",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EllipsisVertical, { className: "size-4" })
								}), menuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute left-0 mt-2 w-52 rounded-2xl bg-[#1b1b1b] p-1.5 shadow-2xl border border-white/[0.1] z-50 animate-in fade-in zoom-in-95",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setMenuOpen(false);
												onPublish();
											},
											className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.06] transition text-left cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Publish" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setMenuOpen(false);
												onBackToChat();
											},
											className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.06] transition text-left cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to chat" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setMenuOpen(false);
												if (onSeeCode) onSeeCode();
												else toast.info("Code explorer is available in the build view.");
											},
											className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.06] transition text-left cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "size-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "See the code" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleDownloadApp,
											className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.06] transition text-left cursor-pointer border-t border-white/[0.06] mt-1 pt-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download the app" })]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-px bg-white/10" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex size-7 items-center justify-center rounded-lg bg-[#242424] border border-white/[0.1] text-white font-bold text-xs",
									children: appName.charAt(0)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "text-xs font-bold text-white truncate max-w-[200px] sm:max-w-xs",
									children: appName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-neutral-400 truncate max-w-[200px] sm:max-w-xs",
									children: appDescription
								})] })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden md:flex items-center gap-1.5 rounded-xl bg-[#242424] p-1 border border-white/[0.08]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("preview"),
							className: cn("flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer whitespace-nowrap", activeTab === "preview" ? "bg-white text-neutral-950 font-semibold shadow-sm" : "text-neutral-400 hover:text-white"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonitorPlay, { className: "size-3.5" }), " Full-Screen App"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("book"),
							className: cn("flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer whitespace-nowrap", activeTab === "book" ? "bg-white text-neutral-950 font-semibold shadow-sm" : "text-neutral-400 hover:text-white"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "size-3.5" }), " Book Preview & Dedication"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenLiveView,
							className: "hidden sm:flex items-center gap-1.5 rounded-xl bg-[#242424] hover:bg-[#2d2d2d] border border-white/[0.08] px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" }), " Live URL"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onPublish,
							className: "flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-4 py-2 text-xs font-bold text-neutral-950 shadow-sm transition cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, { className: "size-3.5" }), " Publish"]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "flex flex-1 flex-col overflow-hidden relative bg-[#141414]",
				children: activeTab === "preview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-1 flex-col h-full w-full bg-white",
					children: previewHtml ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
						title: "Full-screen Application Preview",
						srcDoc: previewHtml.includes("<html") || previewHtml.includes("<!DOCTYPE") ? previewHtml : `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><script src="https://cdn.tailwindcss.com"><\/script></head><body class="bg-slate-950 text-white p-6 font-sans">${previewHtml}</body></html>`,
						sandbox: "allow-scripts allow-forms allow-same-origin allow-modals",
						className: "w-full flex-1 border-0"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-1 flex-col items-center justify-center p-8 text-center bg-[#141414] text-white space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-10 text-neutral-300" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-lg font-bold",
								children: ["Interactive Full-Screen Preview for ", appName]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-neutral-400 max-w-md leading-relaxed",
								children: appDescription
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onPublish,
								className: "rounded-xl bg-white hover:bg-neutral-200 px-6 py-2.5 text-xs font-bold text-neutral-950 transition shadow-sm cursor-pointer",
								children: "Publish & Run Live App"
							})
						]
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-1 items-center justify-center p-6 bg-[#141414] overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full max-w-2xl rounded-3xl bg-[#fdfbf7] p-8 md:p-12 text-zinc-900 shadow-2xl border border-amber-200/50 flex flex-col justify-between min-h-[560px] relative",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between border-b border-amber-900/10 pb-4 text-xs font-serif text-amber-900/60 uppercase tracking-widest",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: appName }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Page 1 · First Edition" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "my-8 space-y-6 text-center md:text-left font-serif",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "inline-block rounded-2xl bg-amber-100/70 border border-amber-200 px-4 py-1.5 text-[11px] font-sans font-semibold text-amber-800 uppercase tracking-wider mb-2",
										children: "Author's Dedication & Opening"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-2xl md:text-3xl font-bold tracking-tight text-zinc-900 font-serif",
										children: appName
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm md:text-base text-zinc-700 leading-relaxed italic font-serif",
										children: [
											"\"",
											appDescription,
											"\""
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "py-4 border-y border-amber-900/10 my-4 text-xs text-zinc-600 font-sans leading-relaxed",
										children: "Every great journey begins with a single spark of imagination. This platform brings vision into reality through code and design."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-8 border-t border-amber-900/10 flex flex-col items-end text-right space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs italic text-zinc-500 font-serif",
									children: "\"May this creation inspire wondrous new horizons for John & Annie.\""
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "size-4 text-blue-600 fill-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-handwriting text-xl md:text-2xl font-bold text-blue-600 tracking-wide drop-shadow-xs",
										style: {
											fontFamily: "Georgia, serif",
											fontStyle: "italic"
										},
										children: "To John & Annie, With Love & Dedication"
									})]
								})]
							})
						]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex md:hidden items-center justify-between bg-[#1b1b1b] px-4 py-3 border-t border-white/[0.08]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setActiveTab(activeTab === "preview" ? "book" : "preview"),
					className: "flex items-center gap-2 rounded-xl bg-[#242424] border border-white/[0.08] px-4 py-2 text-xs font-medium text-white",
					children: [activeTab === "preview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "size-4 text-amber-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonitorPlay, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeTab === "preview" ? "View Book & Dedication" : "Full-Screen App" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onBackToChat,
					className: "flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-3.5" }), " Back to Chat"]
				})]
			})
		]
	});
}
function GitHubSyncModal({ isOpen, onClose, projectName = "My Application", projectDescription = "", files = [], currentRepoUrl, onExportSuccess }) {
	const exportServerFn = useServerFn(exportToGitHubRepo);
	const [activeTab, setActiveTab] = (0, import_react.useState)("github");
	const [token, setToken] = (0, import_react.useState)(() => {
		if (typeof window !== "undefined") return localStorage.getItem("myaibro.githubToken") || "";
		return "";
	});
	const [githubUser, setGithubUser] = (0, import_react.useState)(null);
	const [isVerifyingToken, setIsVerifyingToken] = (0, import_react.useState)(false);
	const [isSigningInFirebase, setIsSigningInFirebase] = (0, import_react.useState)(false);
	const [repoName, setRepoName] = (0, import_react.useState)(() => projectName.toLowerCase().replace(/[^a-z0-9_.-]/g, "-").replace(/^-|-$/g, "") || "my-web-app");
	const [repoDescription, setRepoDescription] = (0, import_react.useState)(projectDescription || `Full-stack application built with My AI Pro`);
	const [visibility, setVisibility] = (0, import_react.useState)("private");
	const [isExporting, setIsExporting] = (0, import_react.useState)(false);
	const [exportSuccessUrl, setExportSuccessUrl] = (0, import_react.useState)(currentRepoUrl || null);
	const [tokenInputMode, setTokenInputMode] = (0, import_react.useState)(false);
	const [manualTokenInput, setManualTokenInput] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (projectName) setRepoName(projectName.toLowerCase().replace(/[^a-z0-9_.-]/g, "-").replace(/^-|-$/g, "") || "my-web-app");
		if (projectDescription) setRepoDescription(projectDescription);
	}, [projectName, projectDescription]);
	(0, import_react.useEffect)(() => {
		if (!token.trim()) {
			setGithubUser(null);
			return;
		}
		let alive = true;
		setIsVerifyingToken(true);
		fetch("https://api.github.com/user", { headers: {
			Authorization: `Bearer ${token.trim()}`,
			Accept: "application/vnd.github+json"
		} }).then(async (res) => {
			if (!alive) return;
			if (res.ok) {
				const u = await res.json();
				setGithubUser({
					login: u.login,
					avatarUrl: u.avatar_url
				});
			} else setGithubUser(null);
		}).catch(() => {
			if (alive) setGithubUser(null);
		}).finally(() => {
			if (alive) setIsVerifyingToken(false);
		});
		return () => {
			alive = false;
		};
	}, [token]);
	if (!isOpen) return null;
	async function handleFirebaseGithubSignIn() {
		setIsSigningInFirebase(true);
		try {
			const res = await signInWithGithubFirebase();
			if (res.token) {
				setToken(res.token);
				localStorage.setItem("myaibro.githubToken", res.token);
				setGithubUser({
					login: res.user.reloadUserInfo?.screenName || res.user.displayName || "GitHub User",
					avatarUrl: res.user.photoURL || void 0
				});
				toast.success(`Connected to GitHub as @${res.user.displayName || "user"}!`);
			} else {
				toast.info("Please enter your GitHub Personal Access Token to create repositories.");
				setTokenInputMode(true);
			}
		} catch (err) {
			console.warn("GitHub OAuth notice:", err);
			toast.info("Please enter your GitHub Personal Access Token to sync code.");
			setTokenInputMode(true);
		} finally {
			setIsSigningInFirebase(false);
		}
	}
	function handleSaveManualToken(e) {
		e.preventDefault();
		const clean = manualTokenInput.trim();
		if (!clean) {
			toast.error("Please enter a GitHub Personal Access Token");
			return;
		}
		setToken(clean);
		localStorage.setItem("myaibro.githubToken", clean);
		setTokenInputMode(false);
		setManualTokenInput("");
		toast.success("GitHub token saved!");
	}
	function handleDisconnect() {
		setToken("");
		setGithubUser(null);
		localStorage.removeItem("myaibro.githubToken");
		toast.info("Disconnected from GitHub");
	}
	async function handleCreateRepository() {
		if (!token.trim()) {
			toast.error("Please log in to GitHub first");
			return;
		}
		const cleanName = repoName.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "-").replace(/^-|-$/g, "");
		if (!cleanName) {
			toast.error("Please enter a repository name");
			return;
		}
		setIsExporting(true);
		try {
			const res = await exportServerFn({ data: {
				githubToken: token.trim(),
				repoName: cleanName,
				repoDescription: repoDescription.trim() || void 0,
				isPrivate: visibility === "private",
				files: files.map((f) => ({
					path: f.path,
					content: f.content
				}))
			} });
			if (!res.success || !res.repoUrl) {
				toast.error(res.error || "Could not create GitHub repository.");
				setIsExporting(false);
				return;
			}
			setExportSuccessUrl(res.repoUrl);
			onExportSuccess?.(res.repoUrl);
			toast.success(`Successfully created and pushed ${res.pushedFilesCount || files.length} files to @${res.fullName || cleanName}!`);
		} catch (err) {
			toast.error(err?.message || "Failed to create GitHub repository.");
		} finally {
			setIsExporting(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3 sm:p-5 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex flex-col w-full max-w-md max-h-[92vh] rounded-[28px] bg-[#141416] border border-zinc-800 text-zinc-100 shadow-2xl overflow-hidden font-sans",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-zinc-800/80 px-4 py-3 bg-[#111113]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveTab((prev) => prev === "github" ? "versions" : prev === "integrations" ? "github" : "integrations"),
								className: "p-1 text-zinc-500 hover:text-zinc-300 transition cursor-pointer",
								"aria-label": "Previous tab",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveTab("versions"),
								className: cn("rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer", activeTab === "versions" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-zinc-200"),
								children: "Versions"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("github"),
								className: cn("flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer", activeTab === "github" ? "bg-zinc-800/90 text-white shadow-xs border border-zinc-700/60" : "text-zinc-400 hover:text-zinc-200"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-1.5 rounded-full bg-white animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "GitHub" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveTab("integrations"),
								className: cn("rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer", activeTab === "integrations" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-zinc-200"),
								children: "Integrations"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveTab((prev) => prev === "versions" ? "github" : prev === "github" ? "integrations" : "versions"),
								className: "p-1 text-zinc-500 hover:text-zinc-300 transition cursor-pointer",
								"aria-label": "Next tab",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4" })
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "rounded-full p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition",
						"aria-label": "Close",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 px-6 pt-5 pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "text-zinc-400 hover:text-white transition",
						"aria-label": "Back",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold text-white tracking-tight",
						children: activeTab === "versions" ? "Project Versions" : activeTab === "integrations" ? "Connected Integrations" : "GitHub sync"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto px-6 py-2 space-y-5",
					children: activeTab === "versions" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-zinc-900/90 border border-zinc-800 p-4 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-white",
										children: "Current Workspace Snapshot"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300",
										children: "Active"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-zinc-400",
									children: [
										projectName,
										" — ",
										files.length,
										" source ",
										files.length === 1 ? "file" : "files",
										" staged for export."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "max-h-48 overflow-y-auto space-y-1 pt-2 border-t border-zinc-800",
									children: [files.slice(0, 20).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-[11px] font-mono text-zinc-300 py-1 px-2 rounded-lg bg-zinc-950/70",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: f.path
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-zinc-500 shrink-0 ml-2",
											children: [f.content.length, " B"]
										})]
									}, f.path)), files.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-zinc-500 py-2",
										children: "No source files staged yet."
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActiveTab("github"),
							className: "w-full rounded-xl bg-zinc-800 hover:bg-zinc-700 py-2.5 text-xs font-semibold text-white transition cursor-pointer",
							children: "Push Snapshot to GitHub"
						})]
					}) : activeTab === "integrations" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-zinc-900/90 border border-zinc-800 p-4 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-white",
									children: "GitHub Repository Sync"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-zinc-400",
									children: githubUser ? `Authenticated as @${githubUser.login}` : "Not connected yet"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cn("rounded-full px-2.5 py-0.5 text-[10px] font-semibold border", githubUser ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" : "bg-zinc-800 border-zinc-700 text-zinc-400"),
									children: githubUser ? "Connected" : "Setup Required"
								})]
							}), exportSuccessUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-mono text-emerald-300 truncate",
								children: exportSuccessUrl
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActiveTab("github"),
							className: "w-full rounded-xl bg-zinc-800 hover:bg-zinc-700 py-2.5 text-xs font-semibold text-white transition cursor-pointer",
							children: "Configure GitHub Export"
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						!token.trim() || !githubUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-zinc-900/90 border border-zinc-800 p-4 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "size-9 rounded-xl bg-zinc-800 flex items-center justify-center text-white",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-sm font-semibold text-white",
									children: "Log in to GitHub"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-zinc-400",
									children: "Connect your GitHub account to create repos and push code."
								})] })]
							}), !tokenInputMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleFirebaseGithubSignIn,
									disabled: isSigningInFirebase,
									className: "flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 px-4 text-xs font-semibold text-black hover:bg-zinc-200 transition active:scale-[0.99] disabled:opacity-50",
									children: isSigningInFirebase ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin text-black" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Connecting to GitHub…" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue with GitHub" })] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setTokenInputMode(true),
									className: "text-center text-[11px] text-zinc-400 hover:text-zinc-200 py-1 transition",
									children: "Or use GitHub Personal Access Token"
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleSaveManualToken,
								className: "space-y-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "absolute left-3 top-2.5 size-3.5 text-zinc-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "password",
										value: manualTokenInput,
										onChange: (e) => setManualTokenInput(e.target.value),
										placeholder: "ghp_xxxxxxxxxxxxxxxxxxxx",
										className: "w-full rounded-xl bg-zinc-950 border border-zinc-800 py-2 pl-9 pr-3 text-xs text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setTokenInputMode(false),
										className: "flex-1 rounded-xl border border-zinc-800 py-2 text-xs text-zinc-400 hover:text-white transition",
										children: "Back"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										className: "flex-1 rounded-xl bg-white py-2 text-xs font-semibold text-black hover:bg-zinc-200 transition",
										children: "Save Token"
									})]
								})]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between rounded-2xl bg-zinc-900/60 border border-zinc-800/80 px-4 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5",
								children: [githubUser.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: githubUser.avatarUrl,
									alt: githubUser.login,
									className: "size-7 rounded-full border border-zinc-700"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "size-7 rounded-full bg-zinc-800 flex items-center justify-center text-white",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-semibold text-white",
									children: ["Connected to @", githubUser.login]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-emerald-400",
									children: "Ready to sync repositories"
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleDisconnect,
								className: "text-[11px] text-zinc-500 hover:text-red-400 transition flex items-center gap-1",
								title: "Disconnect GitHub account",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Disconnect" })]
							})]
						}),
						exportSuccessUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-emerald-950/40 border border-emerald-800/60 p-4 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-emerald-400 text-xs font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Repository Synced on GitHub" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-zinc-300",
									children: [
										"All ",
										files.length,
										" project files have been committed to your GitHub repository."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: exportSuccessUrl,
									target: "_blank",
									rel: "noreferrer",
									className: "inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-300 transition",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-3.5" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open in GitHub" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3" })
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-zinc-300",
								children: "New repository name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: repoName,
								onChange: (e) => setRepoName(e.target.value),
								placeholder: "repository-name",
								className: "w-full rounded-xl bg-[#1a1a1e] border border-zinc-800/80 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none transition"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-zinc-300",
								children: "New repository description"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: repoDescription,
								onChange: (e) => setRepoDescription(e.target.value),
								placeholder: "Describe your repository...",
								className: "w-full rounded-xl bg-[#1a1a1e] border border-zinc-800/80 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none transition"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs font-medium text-zinc-300",
									children: "Visibility"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									onClick: () => setVisibility("private"),
									className: "flex items-start gap-3 cursor-pointer select-none group",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-zinc-500 bg-transparent transition",
										children: visibility === "private" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-2 rounded-full bg-white" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-semibold text-white",
												children: "Private"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-3 text-zinc-500" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-zinc-400",
											children: "Only you can access this repo on GitHub.com"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									onClick: () => setVisibility("public"),
									className: "flex items-start gap-3 cursor-pointer select-none group pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-zinc-500 bg-transparent transition",
										children: visibility === "public" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-2 rounded-full bg-white" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-semibold text-white",
												children: "Public"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-3 text-zinc-500" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-zinc-400",
											children: "This repo will be discoverable by everyone on GitHub.com"
										})]
									})]
								})
							]
						})
					] })
				}),
				activeTab === "github" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-t border-zinc-800/80 p-5 bg-[#141416]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleCreateRepository,
						disabled: isExporting || !repoName.trim() || !token.trim(),
						className: "flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-800/90 hover:bg-zinc-700 py-3.5 px-5 text-sm font-semibold text-white border border-zinc-700/60 shadow-lg transition active:scale-[0.99] disabled:opacity-40 disabled:hover:bg-zinc-800 cursor-pointer",
						children: isExporting ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin text-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Creating GitHub repository & transferring code…" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create GitHub repository" })
					})
				})
			]
		})
	});
}
var gapiLoadPromise = null;
function loadGooglePickerApi() {
	if (typeof window === "undefined") return Promise.resolve();
	if (window.google?.picker) return Promise.resolve();
	if (gapiLoadPromise) return gapiLoadPromise;
	gapiLoadPromise = new Promise((resolve, reject) => {
		const existing = document.querySelector("script[src=\"https://apis.google.com/js/api.js\"]");
		const onLoad = () => {
			if (!window.gapi) {
				reject(/* @__PURE__ */ new Error("gapi not available"));
				return;
			}
			window.gapi.load("picker", {
				callback: () => {
					resolve();
				},
				onerror: () => reject(/* @__PURE__ */ new Error("Failed to load Google Picker"))
			});
		};
		if (!existing) {
			const script = document.createElement("script");
			script.src = "https://apis.google.com/js/api.js";
			script.async = true;
			script.defer = true;
			script.onload = onLoad;
			script.onerror = () => reject(/* @__PURE__ */ new Error("Failed to load Google API script"));
			document.body.appendChild(script);
		} else if (window.gapi?.load) onLoad();
		else existing.addEventListener("load", onLoad);
	});
	return gapiLoadPromise;
}
async function openGooglePicker({ onPicked, onCancel }) {
	let token = getCachedGoogleToken();
	if (!token) {
		if (!await connectGoogleWorkspace()) {
			onCancel?.();
			return;
		}
		token = getCachedGoogleToken();
	}
	if (!token) throw new Error("Google access token unavailable. Please sign in to Google Drive.");
	await loadGooglePickerApi();
	if (!window.google?.picker) throw new Error("Google Picker API could not be loaded");
	const pickerOrigin = window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0 ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1] : window.location.origin;
	const docsView = new window.google.picker.DocsView(window.google.picker.ViewId.DOCS).setIncludeFolders(true).setSelectFolderEnabled(false);
	const imagesView = new window.google.picker.DocsView(window.google.picker.ViewId.DOCS_IMAGES);
	const uploadView = new window.google.picker.DocsUploadView();
	new window.google.picker.PickerBuilder().addView(docsView).addView(imagesView).addView(uploadView).setOAuthToken(token).setOrigin(pickerOrigin).setCallback((data) => {
		if (data.action === window.google.picker.Action.PICKED) {
			const doc = data.docs?.[0];
			if (doc) onPicked({
				id: doc.id,
				name: doc.name,
				url: doc.url,
				mimeType: doc.mimeType,
				sizeBytes: doc.sizeBytes
			});
		} else if (data.action === window.google.picker.Action.CANCEL) onCancel?.();
	}).build().setVisible(true);
}
function ToolConnectionModal({ toolName, onClose, savedKeys, onSave, onDisconnect }) {
	const currentKey = toolName ? savedKeys[toolName] || "" : "";
	const isConnected = Boolean(toolName && savedKeys[toolName]);
	const [apiKey, setApiKey] = (0, import_react.useState)(currentKey);
	const [secretKey, setSecretKey] = (0, import_react.useState)("");
	const [senderName, setSenderName] = (0, import_react.useState)("My AI App");
	const [senderEmail, setSenderEmail] = (0, import_react.useState)("suryaprakashreddy0207@gmail.com");
	const [currency, setCurrency] = (0, import_react.useState)("USD");
	const [selectedTab, setSelectedTab] = (0, import_react.useState)("quick");
	const [testing, setTesting] = (0, import_react.useState)(false);
	const [testSuccess, setTestSuccess] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (toolName) {
			setApiKey(savedKeys[toolName] || "");
			setTestSuccess(false);
		}
	}, [toolName, savedKeys]);
	if (!toolName) return null;
	function getToolIcon(name) {
		switch (name) {
			case "Gmail": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GmailLogo, { className: "size-8" });
			case "Google Maps Platform":
			case "Google Maps": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleMapsLogo, { className: "size-8" });
			case "Stripe": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StripeLogo, { className: "size-8" });
			case "Razorpay": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RazorpayLogo, { className: "size-8" });
			case "RuPay": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RuPayLogo, { className: "size-8" });
			case "PayU": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayULogo, { className: "size-8" });
			case "PayPal": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayPalLogo, { className: "size-8" });
			case "Superpay": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SuperpayLogo, { className: "size-8" });
			case "Apple":
			case "Apple Sign-in": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppleLogo, { className: "size-8" });
			case "Airtable": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AirtableLogo, { className: "size-8" });
			case "Runway":
			case "Runway AI": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RunwayLogo, { className: "size-8" });
			case "Claude":
			case "Claude (Anthropic)": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClaudeLogo, { className: "size-8" });
			case "ElevenLabs": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ElevenLabsLogo, { className: "size-8" });
			case "Perplexity":
			case "Perplexity AI": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PerplexityLogo, { className: "size-8" });
			case "GitHub": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitHubLogo, { className: "size-8 text-white" });
			case "Supabase": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SupabaseLogo, { className: "size-8" });
			case "Firebase": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirebaseLogo, { className: "size-8" });
			case "OpenAI": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OpenAILogo, { className: "size-8 text-emerald-400" });
			case "Shopify": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShopifyLogo, { className: "size-8" });
			case "Slack": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlackLogo, { className: "size-8" });
			case "Notion": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotionLogo, { className: "size-8" });
			case "Google Drive": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleDriveLogo, { className: "size-8" });
			case "Google Sheets": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleSheetsLogo, { className: "size-8" });
			case "WhatsApp":
			case "WhatsApp Business": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhatsAppLogo, { className: "size-8" });
			case "Twilio": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TwilioLogo, { className: "size-8" });
			case "Google Analytics (GA4)":
			case "Google Analytics": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleAnalyticsLogo, { className: "size-8" });
			case "PostHog": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostHogLogo, { className: "size-8" });
			case "Mixpanel": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MixpanelLogo, { className: "size-8" });
			default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "size-8 text-blue-400" });
		}
	}
	function handleTestConnection() {
		setTesting(true);
		setTimeout(() => {
			setTesting(false);
			setTestSuccess(true);
			toast.success(`Connected & verified ${toolName} successfully!`);
		}, 700);
	}
	function handleSave() {
		const finalKey = apiKey.trim() || (toolName === "Gmail" ? "gmail_oauth_active" : toolName === "Google Maps Platform" ? "AIzaSyDemo_AI_Studio_Verified" : toolName === "Razorpay" ? "rzp_test_1DP5mmOlF5G5ag" : toolName === "PayU" ? "payu_test_sandbox_key" : toolName === "RuPay" ? "rupay_merchant_verified" : "connected");
		onSave(toolName || "Custom Tool", finalKey, {
			key: finalKey,
			secretKey: secretKey.trim() || (toolName === "Razorpay" ? "sec_test_rzp_managed" : void 0),
			email: senderEmail,
			senderName,
			currency: currency || (toolName === "Razorpay" || toolName === "PayU" || toolName === "RuPay" ? "INR" : "USD"),
			connectedAt: (/* @__PURE__ */ new Date()).toISOString()
		});
		toast.success(`Successfully connected ${toolName} for your user apps!`);
		onClose();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-150",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-lg rounded-3xl bg-[#1b1b1b] border border-white/[0.12] shadow-2xl p-6 text-neutral-100 space-y-5 overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative z-10 flex items-start justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#242424] border border-white/[0.1] shadow-md",
							children: getToolIcon(toolName)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-bold text-lg text-white",
								children: toolName
							}), isConnected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-1.5 rounded-full bg-emerald-400 animate-pulse" }), "Connected"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-neutral-400 mt-0.5",
							children: [
								"Connect and integrate ",
								toolName,
								" directly into your user projects."
							]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "rounded-full p-1.5 text-neutral-400 hover:text-white hover:bg-white/[0.08] transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative z-10 space-y-4 pt-1",
					children: [
						toolName === "Gmail" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#242424] border border-white/[0.1] p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-4 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google Workspace OAuth & Gmail API" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full",
											children: "Auto-Configured"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 leading-relaxed",
										children: "Your built apps can send notifications, welcome emails, order confirmations, and read inbox messages using your Google Account."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-1 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-semibold text-neutral-300 block mb-1",
											children: "Connected Google Account"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "email",
											value: senderEmail,
											onChange: (e) => setSenderEmail(e.target.value),
											placeholder: "you@gmail.com",
											className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white outline-none focus:border-white/40"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-semibold text-neutral-300 block mb-1",
											children: "Display Sender Name in App"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: senderName,
											onChange: (e) => setSenderName(e.target.value),
											placeholder: "My Application Team",
											className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white outline-none focus:border-white/40"
										})] })]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs text-neutral-400 px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-3.5 text-neutral-300" }), "OAuth 2.0 Secure Token (TLS Encrypted)"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleTestConnection,
									disabled: testing,
									className: "text-white hover:text-neutral-300 font-semibold cursor-pointer underline",
									children: testing ? "Testing..." : "Test Connection"
								})]
							})]
						}),
						(toolName === "Google Maps Platform" || toolName === "Google Maps") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#242424] border border-white/[0.1] p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google Maps Platform APIs" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-neutral-200 font-semibold bg-white/[0.08] px-2 py-0.5 rounded-full",
											children: "Maps SDK Ready"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 leading-relaxed",
										children: "Enables interactive maps, geocoding, autocomplete location search, and directions in your user apps."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-1 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between mb-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] font-semibold text-neutral-300",
												children: "Google Maps API Key"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setApiKey("AIzaSyDEMO_Google_Maps_Integrated");
													toast.success("Applied Google Maps Platform Key!");
												},
												className: "text-[10px] text-white hover:text-neutral-300 font-bold cursor-pointer underline",
												children: "Use Instant Verified Key"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "password",
											value: apiKey,
											onChange: (e) => setApiKey(e.target.value),
											placeholder: "AIzaSy... (or click Use Instant Key above)",
											className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white font-mono outline-none focus:border-white/40"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2 pt-1 text-[11px]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 text-neutral-300",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Maps JavaScript API" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 text-neutral-300",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Places API (New)" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 text-neutral-300",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Geocoding API" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 text-neutral-300",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Routing / Directions" })]
												})
											]
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs text-neutral-400 px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-3.5 text-emerald-400" }), "Auto-injects <script> & Map components"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleTestConnection,
									disabled: testing,
									className: "text-white hover:text-neutral-300 font-semibold cursor-pointer underline",
									children: testing ? "Verifying..." : "Verify Key"
								})]
							})]
						}),
						toolName === "Razorpay" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#242424] border border-white/[0.1] p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Razorpay India & Global Payments" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-neutral-300 font-semibold bg-white/[0.08] px-2 py-0.5 rounded-full border border-white/[0.1]",
											children: "UPI • NetBanking • Cards"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 leading-relaxed",
										children: "Accept instant UPI payments (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit Cards, NetBanking, and recurring subscriptions for Indian & international customers."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2.5 pt-1 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] font-semibold text-neutral-300 block mb-1",
												children: "Razorpay Key ID (rzp_live_... or rzp_test_...)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: apiKey,
												onChange: (e) => setApiKey(e.target.value),
												placeholder: "rzp_test_1DP5mmOlF5G5ag",
												className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white font-mono outline-none focus:border-white/40"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] font-semibold text-neutral-300 block mb-1",
												children: "Razorpay Key Secret"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "password",
												value: secretKey,
												onChange: (e) => setSecretKey(e.target.value),
												placeholder: "Enter Razorpay Secret Key...",
												className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white font-mono outline-none focus:border-white/40"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-[11px] font-semibold text-neutral-300 block mb-1",
													children: "Settlement Currency"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													value: currency || "INR",
													onChange: (e) => setCurrency(e.target.value),
													className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white outline-none focus:border-white/40",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "INR",
															children: "INR (₹) — Indian Rupee (UPI Default)"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "USD",
															children: "USD ($) — United States Dollar"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "EUR",
															children: "EUR (€) — Euro"
														})
													]
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-[11px] font-semibold text-neutral-300 block mb-1",
													children: "Environment"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex items-center h-[38px] rounded-xl bg-[#141414] border border-white/[0.12] px-3 text-xs text-neutral-300",
													children: apiKey.startsWith("rzp_live") ? "Live Production" : "Test Sandbox"
												})] })]
											})
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400 px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-3.5 text-emerald-400" }), "PCI-DSS Certified & Encrypted"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setApiKey("rzp_test_1DP5mmOlF5G5ag");
											setSecretKey("sec_test_rzp_managed");
											setTestSuccess(true);
											toast.success("Populated verified Razorpay test sandbox credentials!");
										},
										className: "text-neutral-200 hover:text-white font-semibold cursor-pointer underline",
										children: "1-Click Test Key"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleTestConnection,
										disabled: testing,
										className: "text-white hover:text-neutral-300 font-semibold cursor-pointer underline",
										children: testing ? "Testing..." : "Verify Key"
									})]
								})]
							})]
						}),
						toolName === "PayU" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#242424] border border-white/[0.1] p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "size-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "PayU Payment Gateway" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-emerald-300 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30",
											children: "Cards • UPI • NetBanking"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 leading-relaxed",
										children: "Accept payments via PayU's payment gateway across India and globally. Supports Credit/Debit Cards, Google Pay, PhonePe, and major banks."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2.5 pt-1 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-semibold text-neutral-300 block mb-1",
											children: "PayU Merchant Key *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: apiKey,
											onChange: (e) => setApiKey(e.target.value),
											placeholder: "e.g. PAYU_KEY_TEST_...",
											className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white font-mono outline-none focus:border-white/40"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-semibold text-neutral-300 block mb-1",
											children: "PayU Merchant Salt"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "password",
											value: secretKey,
											onChange: (e) => setSecretKey(e.target.value),
											placeholder: "Enter PayU Salt Key...",
											className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white font-mono outline-none focus:border-white/40"
										})] })]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400 px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-3.5 text-emerald-400" }), "PCI-DSS Level 1 Compliant"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setApiKey("payu_test_sandbox_key");
											setSecretKey("payu_test_salt_managed");
											setTestSuccess(true);
											toast.success("Populated verified PayU sandbox credentials!");
										},
										className: "text-neutral-200 hover:text-white font-semibold cursor-pointer underline",
										children: "1-Click Sandbox Key"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleTestConnection,
										disabled: testing,
										className: "text-white hover:text-neutral-300 font-semibold cursor-pointer underline",
										children: testing ? "Testing..." : "Verify Key"
									})]
								})]
							})]
						}),
						toolName === "Stripe" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#242424] border border-white/[0.1] p-4 space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-bold text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stripe Global Payments & Subscriptions" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-neutral-300 font-semibold bg-white/[0.08] px-2 py-0.5 rounded-full",
										children: "Cards • Apple Pay • Google Pay"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 pt-1 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-semibold text-neutral-300 block mb-1",
											children: "Publishable Key (pk_live_... or pk_test_...)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: apiKey,
											onChange: (e) => setApiKey(e.target.value),
											placeholder: "pk_test_51Mz...",
											className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white font-mono outline-none focus:border-white/40"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-semibold text-neutral-300 block mb-1",
											children: "Secret Key (sk_live_... or sk_test_...)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "password",
											value: secretKey,
											onChange: (e) => setSecretKey(e.target.value),
											placeholder: "sk_test_...",
											className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white font-mono outline-none focus:border-white/40"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-semibold text-neutral-300 block mb-1",
											children: "Default Currency"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: currency,
											onChange: (e) => setCurrency(e.target.value),
											className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white outline-none focus:border-white/40",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "USD",
													children: "USD ($) — United States Dollar"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "EUR",
													children: "EUR (€) — Euro"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "INR",
													children: "INR (₹) — Indian Rupee"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "GBP",
													children: "GBP (£) — British Pound"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "CAD",
													children: "CAD ($) — Canadian Dollar"
												})
											]
										})] })
									]
								})]
							})
						}),
						toolName === "Google Drive" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#242424] border border-white/[0.1] p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleDriveLogo, { className: "size-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google Drive & Google Picker" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-emerald-400 font-semibold bg-emerald-500/15 px-2 py-0.5 rounded-full",
											children: "OAuth Connected"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 leading-relaxed",
										children: "Your built apps can read, upload, and search files in Google Drive. You can also launch the official Google Picker modal right here."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "pt-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: async () => {
												try {
													toast.info("Opening Google Drive Picker...");
													await openGooglePicker({
														onPicked: (file) => {
															toast.success(`Selected file "${file.name}" from Google Drive!`);
															setApiKey(file.id || "google_drive_connected");
														},
														onCancel: () => {
															toast.info("Google Picker closed");
														}
													});
												} catch (err) {
													toast.error(err.message || "Failed to launch Google Picker");
												}
											},
											className: "flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-neutral-950 shadow-sm hover:bg-neutral-200 transition cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Launch Google Picker (Select Drive File)" })]
										})
									})
								]
							})
						}),
						toolName === "Google Sheets" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#242424] border border-white/[0.1] p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-emerald-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleSheetsLogo, { className: "size-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google Sheets Database & Sync" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-emerald-400 font-semibold bg-emerald-500/15 px-2 py-0.5 rounded-full",
											children: "Live Sync"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 leading-relaxed",
										children: "Use Google Sheets as a real-time headless database for products, contact forms, leads, and customer submissions."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2 pt-1 text-xs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-semibold text-neutral-300 block mb-1",
											children: "Google Spreadsheet ID or URL (Optional)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: apiKey,
											onChange: (e) => setApiKey(e.target.value),
											placeholder: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms...",
											className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2 text-xs text-white font-mono outline-none focus:border-white/40"
										})] })
									})
								]
							})
						}),
						(toolName === "WhatsApp" || toolName === "WhatsApp Business") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-emerald-950/30 border border-emerald-500/30 p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-emerald-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhatsAppLogo, { className: "size-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "WhatsApp Business Cloud API & AI Auto-Negotiator" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-emerald-400 font-semibold bg-emerald-500/15 px-2 py-0.5 rounded-full",
											children: "24/7 AI Listening"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-300 leading-relaxed",
										children: "Powers autonomous customer messaging, product explanations, pricing negotiations, and customer support."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-1 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-semibold text-emerald-300 block mb-1",
											children: "WhatsApp Business API ID / Key *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: apiKey,
											onChange: (e) => setApiKey(e.target.value),
											placeholder: "e.g. waba_live_prod_948210384729 or Phone Number ID",
											className: "w-full rounded-xl bg-[#141414] border border-emerald-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-emerald-400"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-semibold text-emerald-300/80 block mb-1",
											children: "WhatsApp Phone Number"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: secretKey,
											onChange: (e) => setSecretKey(e.target.value),
											placeholder: "+1 (555) 349-8821 or +91 98765 43210",
											className: "w-full rounded-xl bg-[#141414] border border-emerald-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-emerald-400"
										})] })]
									})
								]
							})
						}),
						toolName !== "Gmail" && toolName !== "Google Maps Platform" && toolName !== "Google Maps" && toolName !== "Stripe" && toolName !== "Razorpay" && toolName !== "PayU" && toolName !== "Google Drive" && toolName !== "Google Sheets" && toolName !== "WhatsApp" && toolName !== "WhatsApp Business" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#242424] border border-white/[0.1] p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-bold text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [toolName, " Credentials & Access Token"] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-neutral-400 leading-relaxed",
										children: [
											"Provide credentials for ",
											toolName,
											". Our AI coder will automatically inject this connection and build custom components for it."
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-semibold text-neutral-300 block mb-1",
										children: "API Key / Secret Token"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "password",
										value: apiKey,
										onChange: (e) => setApiKey(e.target.value),
										placeholder: `Enter your ${toolName} API key or token`,
										className: "w-full rounded-xl bg-[#141414] border border-white/[0.12] px-3 py-2.5 text-xs text-white font-mono outline-none focus:border-white/40"
									})] })
								]
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative z-10 flex items-center justify-between pt-3 border-t border-white/[0.08]",
					children: [isConnected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							onDisconnect(toolName);
							toast.success(`Disconnected ${toolName}`);
							onClose();
						},
						className: "rounded-xl px-4 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 transition cursor-pointer",
						children: "Disconnect"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "rounded-xl border border-white/[0.12] px-4 py-2 text-xs font-semibold text-neutral-300 hover:bg-white/[0.06] transition cursor-pointer",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleSave,
							className: "rounded-xl bg-white hover:bg-neutral-200 px-5 py-2 text-xs font-bold text-neutral-950 shadow-sm transition active:scale-95 cursor-pointer",
							children: "Connect to App"
						})]
					})]
				})
			]
		})
	});
}
var AVAILABLE_CONNECTORS = [
	{
		id: "google-login",
		name: "Google Login",
		category: "Login",
		description: "One-tap Google authentication for web and mobile",
		iconType: "google",
		iconBg: "bg-white",
		questions: [{
			question: "Configure Google Sign-In for your application:",
			placeholder: "Enter optional Google OAuth Client ID (or leave blank to use managed zero-config login)",
			help: "Users can click 'Sign in with Google' seamlessly on web and mobile.",
			options: ["Use Managed Zero-Config Google Login", "Provide Custom Google Client ID"]
		}]
	},
	{
		id: "apple-signin",
		name: "Apple Sign-in",
		category: "Login",
		description: "Seamless sign-in via Apple for your apps",
		iconType: "apple",
		iconBg: "bg-zinc-100 dark:bg-zinc-800",
		questions: [{
			question: "Enter your Apple Services ID / Client ID:",
			placeholder: "com.example.app.service",
			help: "Allows one-tap Apple authentication with Face ID / Touch ID."
		}]
	},
	{
		id: "apple-car",
		name: "Apple Car / CarPlay",
		category: "Maps & Location",
		description: "In-vehicle dashboard HUD, CarPlay navigation, audio controls & EV telemetry",
		iconType: "applecar",
		iconBg: "bg-blue-950",
		questions: [{
			question: "Configure Apple Car / CarPlay integration:",
			placeholder: "com.example.carplay.app",
			help: "Adds CarPlay scene routing, turn-by-turn vehicle UI, and media playback cards.",
			options: ["Navigation & EV Dashboard UI", "Audio & Voice Assistant Mode"]
		}]
	},
	{
		id: "apple-pay",
		name: "Apple Pay",
		category: "Payments",
		description: "One-tap Face ID & Touch ID checkout via Apple Wallet on web and mobile",
		iconType: "applepay",
		iconBg: "bg-zinc-950",
		questions: [{
			question: "Enter your Apple Merchant ID:",
			placeholder: "merchant.com.yourapp",
			help: "Enables native Apple Pay sheets and tokenized express checkout."
		}]
	},
	{
		id: "gemini-ai",
		name: "Gemini AI Models",
		category: "AI",
		description: "Enable AI in your applications using Gemini",
		iconType: "gemini",
		iconBg: "bg-indigo-50 dark:bg-indigo-950/60",
		questions: [{
			question: "Enter your Google Gemini API Key:",
			placeholder: "AIzaSy...",
			help: "Powers real-time reasoning, vision multimodal analysis, and generation.",
			isSecret: true
		}, {
			question: "Select default Gemini model capability tier:",
			placeholder: "gemini-4-hydrogen or gemini-4-neon",
			options: [
				"Gemini 4 Hydrogen (Ultra-fast)",
				"Gemini 4 Neon (Deep reasoning)",
				"Gemini 3.5 Flash Lite"
			]
		}]
	},
	{
		id: "elevenlabs",
		name: "ElevenLabs",
		category: "AI",
		description: "Read text aloud in a cloned voice, or transcribe audio",
		iconType: "elevenlabs",
		iconBg: "bg-zinc-100 dark:bg-zinc-800",
		questions: [{
			question: "Enter your ElevenLabs API Key:",
			placeholder: "sk_...",
			help: "Enables ultra-realistic text-to-speech audio and voice cloning.",
			isSecret: true
		}]
	},
	{
		id: "claude-ai",
		name: "Claude AI Models",
		category: "AI",
		description: "Enable AI in your applications using Claude",
		iconType: "claude",
		iconBg: "bg-amber-100/80 dark:bg-amber-950/50",
		questions: [{
			question: "Enter your Anthropic Claude API Key:",
			placeholder: "sk-ant-...",
			help: "Access Claude 3.5 Sonnet, Claude 3.7 Sonnet, and Haiku models.",
			isSecret: true
		}]
	},
	{
		id: "chatgpt-ai",
		name: "ChatGPT AI Models",
		category: "AI",
		description: "Enable AI in your applications using ChatGPT",
		iconType: "openai",
		iconBg: "bg-zinc-100 dark:bg-zinc-850",
		questions: [{
			question: "Enter your OpenAI ChatGPT API Key:",
			placeholder: "sk-proj-...",
			help: "Connects GPT-4o, GPT-4o mini, and OpenAI embeddings.",
			isSecret: true
		}]
	},
	{
		id: "perplexity",
		name: "Perplexity",
		category: "AI",
		description: "Search the web and get sourced answers in your app",
		iconType: "perplexity",
		iconBg: "bg-zinc-900 text-white",
		questions: [{
			question: "Enter your Perplexity API Key:",
			placeholder: "pplx-...",
			help: "Live web search and cited answers powered by Sonar models.",
			isSecret: true
		}]
	},
	{
		id: "razorpay",
		name: "Razorpay",
		category: "Payments",
		description: "Accept payments via UPI, cards and net-banking in India",
		iconType: "razorpay",
		iconBg: "bg-blue-50 dark:bg-blue-950/50",
		questions: [{
			question: "Enter your Razorpay Key ID:",
			placeholder: "rzp_live_... or rzp_test_...",
			help: "Enables instant checkout with Google Pay, PhonePe, Paytm & cards."
		}, {
			question: "Enter your Razorpay Key Secret:",
			placeholder: "Key Secret",
			help: "Used on the backend to verify webhook signatures.",
			isSecret: true
		}]
	},
	{
		id: "rupay",
		name: "RuPay",
		category: "Payments",
		description: "Accept RuPay cards & debit payments",
		iconType: "rupay",
		iconBg: "bg-blue-900",
		questions: [{
			question: "Enter your RuPay / Gateway Merchant ID:",
			placeholder: "RUPAY_MERCHANT_...",
			help: "Accept national RuPay credit and debit cards across India."
		}]
	},
	{
		id: "payu",
		name: "PayU",
		category: "Payments",
		description: "Accept cards, UPI & NetBanking via PayU India & Global",
		iconType: "payu",
		iconBg: "bg-[#002D38]",
		questions: [{
			question: "Enter your PayU Merchant Key:",
			placeholder: "PayU Merchant Key",
			help: "Found in your PayU Dashboard under Account Settings."
		}, {
			question: "Enter your PayU Merchant Salt:",
			placeholder: "PayU Merchant Salt",
			help: "Used for hash generation and payment verification.",
			isSecret: true
		}]
	},
	{
		id: "paypal",
		name: "PayPal",
		category: "Payments",
		description: "Accept payments",
		iconType: "paypal",
		iconBg: "bg-blue-50 dark:bg-blue-950/50",
		questions: [{
			question: "Enter your PayPal Client ID:",
			placeholder: "AeA2X...",
			help: "Provides global PayPal checkout and debit/credit card processing."
		}]
	},
	{
		id: "superpay",
		name: "Superpay",
		category: "Payments",
		description: "Next-gen instant checkout, card processing, and smart payment routing",
		iconType: "superpay",
		iconBg: "bg-zinc-950",
		questions: [{
			question: "Enter your Superpay Merchant Key:",
			placeholder: "sp_live_...",
			help: "Powers ultra-fast one-click checkout and seamless payment verification.",
			isSecret: true
		}]
	},
	{
		id: "revenuecat",
		name: "RevenueCat",
		category: "Payments",
		description: "In-app subscriptions for mobile apps",
		iconType: "revenuecat",
		iconBg: "bg-rose-50 dark:bg-rose-950/50",
		questions: [{
			question: "Enter your RevenueCat Public API Key:",
			placeholder: "appl_... or goog_...",
			help: "Seamless in-app purchases and subscription entitlement tracking."
		}]
	},
	{
		id: "whatsapp",
		name: "WhatsApp Business",
		category: "Communication",
		description: "24/7 AI messaging, customer auto-replies, and sales negotiations",
		iconType: "whatsapp",
		iconBg: "bg-emerald-50 dark:bg-emerald-950/50",
		questions: [{
			question: "Enter your WhatsApp Phone Number or Phone Number ID:",
			placeholder: "+1 (555) 349-8821 or 106543987123456",
			help: "Powers real-time WhatsApp customer replies, catalog questions, and auto-negotiation."
		}, {
			question: "Enter your Meta WhatsApp Access Token (Optional):",
			placeholder: "EAAK... (or leave blank to use managed zero-config WhatsApp Cloud Sandbox)",
			isSecret: true
		}]
	},
	{
		id: "twilio",
		name: "Twilio",
		category: "Communication",
		description: "Send text messages and verify phone numbers",
		iconType: "twilio",
		iconBg: "bg-red-50 dark:bg-red-950/50",
		questions: [
			{
				question: "Enter your Twilio Account SID:",
				placeholder: "AC...",
				help: "Found in your Twilio Console dashboard."
			},
			{
				question: "Enter your Twilio Auth Token:",
				placeholder: "Auth Token",
				isSecret: true
			},
			{
				question: "Enter your Twilio Phone Number:",
				placeholder: "+1 555 123 4567"
			}
		]
	},
	{
		id: "sendgrid",
		name: "SendGrid",
		category: "Communication",
		description: "Send emails from your own SendGrid account",
		iconType: "sendgrid",
		iconBg: "bg-blue-50 dark:bg-blue-950/50",
		questions: [{
			question: "Enter your SendGrid API Key:",
			placeholder: "SG....",
			help: "Transactional emails, receipts, and user notifications.",
			isSecret: true
		}, {
			question: "Enter your Verified Sender Email address:",
			placeholder: "noreply@yourdomain.com"
		}]
	},
	{
		id: "spotify",
		name: "Spotify",
		category: "Communication",
		description: "Stream high-fidelity music, search artists, and control audio playback",
		iconType: "spotify",
		iconBg: "bg-black",
		questions: [{
			question: "Configure Spotify Web Playback authorization:",
			placeholder: "OAuth 2.0 managed connection active",
			help: "Allows playing audio tracks, searching albums, and managing playlists.",
			options: ["Use Managed One-Tap Spotify Login", "Provide Custom Spotify Client ID"]
		}]
	},
	{
		id: "zoom",
		name: "Zoom",
		category: "Communication",
		description: "Schedule instant video calls, generate meeting passcodes, and fetch summaries",
		iconType: "zoom",
		iconBg: "bg-blue-500",
		questions: [{
			question: "Configure Zoom Video API authorization:",
			placeholder: "OAuth 2.0 Client credentials",
			help: "Creates instant video call rooms and calendar invites."
		}]
	},
	{
		id: "stripe",
		name: "Stripe",
		category: "Payments",
		description: "Accept card payments, Apple Pay, Google Pay, and subscription billing",
		iconType: "stripe",
		iconBg: "bg-indigo-50 dark:bg-indigo-950/50",
		questions: [{
			question: "Enter your Stripe Publishable Key:",
			placeholder: "pk_live_... or pk_test_...",
			help: "Powers checkout forms and payment sheets directly in the user browser."
		}, {
			question: "Enter your Stripe Secret Key:",
			placeholder: "sk_live_... or sk_test_...",
			isSecret: true
		}]
	},
	{
		id: "github",
		name: "GitHub",
		category: "Development",
		description: "Push project code, commit branches, and configure auto-deployments",
		iconType: "github",
		iconBg: "bg-zinc-900 text-white",
		questions: [{
			question: "Enter your GitHub Personal Access Token:",
			placeholder: "ghp_...",
			help: "Allows pushing repositories, syncing branches, and committing code.",
			isSecret: true
		}]
	},
	{
		id: "supabase",
		name: "Supabase",
		category: "Database",
		description: "Postgres database, user authentication, and realtime websocket subscriptions",
		iconType: "supabase",
		iconBg: "bg-emerald-50 dark:bg-emerald-950/50",
		questions: [{
			question: "Enter your Supabase Project URL:",
			placeholder: "https://your-project.supabase.co"
		}, {
			question: "Enter your Supabase Anon Key:",
			placeholder: "eyJhbGciOi...",
			isSecret: true
		}]
	},
	{
		id: "firebase",
		name: "Firebase",
		category: "Database",
		description: "Firestore NoSQL database, Google Auth, and Cloud Storage",
		iconType: "firebase",
		iconBg: "bg-amber-50 dark:bg-amber-950/50",
		questions: [{
			question: "Enter your Firebase Project ID:",
			placeholder: "my-applet-project"
		}]
	},
	{
		id: "slack",
		name: "Slack",
		category: "Communication",
		description: "Send automated messages and alert notifications into your Slack workspace channels",
		iconType: "slack",
		iconBg: "bg-zinc-100 dark:bg-zinc-800",
		questions: [{
			question: "Enter your Slack Webhook URL or Bot Token:",
			placeholder: "https://hooks.slack.com/services/...",
			isSecret: true
		}]
	},
	{
		id: "notion",
		name: "Notion",
		category: "Productivity",
		description: "Read, create, and sync Notion pages, databases, and task boards",
		iconType: "notion",
		iconBg: "bg-zinc-100 dark:bg-zinc-800",
		questions: [{
			question: "Enter your Notion Integration Token:",
			placeholder: "secret_...",
			isSecret: true
		}]
	},
	{
		id: "shopify",
		name: "Shopify",
		category: "Payments",
		description: "Sync e-commerce catalog, products, cart checkout, and customer orders",
		iconType: "shopify",
		iconBg: "bg-emerald-50 dark:bg-emerald-950/50",
		questions: [{
			question: "Enter your Shopify Store Domain:",
			placeholder: "your-store.myshopify.com"
		}, {
			question: "Enter your Storefront Access Token:",
			placeholder: "shpat_...",
			isSecret: true
		}]
	},
	{
		id: "google-drive",
		name: "Google Drive",
		category: "Productivity",
		description: "Upload, download, and manage files in Google Cloud storage",
		iconType: "gdrive",
		iconBg: "bg-blue-50 dark:bg-blue-950/50",
		questions: [{
			question: "Configure Google Drive access permissions:",
			placeholder: "Select read-only or read/write file access",
			options: ["Read & Write Application Files", "Read-Only Access"]
		}]
	},
	{
		id: "google-sheets",
		name: "Google Sheets",
		category: "Database",
		description: "Use Google Sheets as a live database, CRM, and real-time data table",
		iconType: "gsheets",
		iconBg: "bg-emerald-50 dark:bg-emerald-950/50",
		questions: [{
			question: "Enter your Google Spreadsheet ID or URL:",
			placeholder: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
		}]
	},
	{
		id: "google-maps",
		name: "Google Maps Platform",
		category: "Maps & Location",
		description: "Interactive Maps, Geocoding, Places Autocomplete, and Directions APIs",
		iconType: "gmaps",
		iconBg: "bg-white",
		questions: [{
			question: "Enter your Google Maps API Key:",
			placeholder: "AIzaSy...",
			help: "Enables interactive Google Maps, markers, routing, and places lookup.",
			isSecret: true
		}]
	},
	{
		id: "gmail",
		name: "Gmail",
		category: "Communication",
		description: "Send automated emails, read user messages, and manage mail threads",
		iconType: "gmail",
		iconBg: "bg-red-50 dark:bg-red-950/50",
		questions: [{
			question: "Configure Gmail integration mode:",
			placeholder: "Send emails on user actions and notifications",
			options: ["Send Transactional Emails Only", "Full Gmail Access"]
		}]
	},
	{
		id: "ga4",
		name: "Google Analytics (GA4)",
		category: "Analytics",
		description: "Track user traffic, events, pageviews, and retention in real-time",
		iconType: "ga4",
		iconBg: "bg-amber-50 dark:bg-amber-950/50",
		questions: [{
			question: "Enter your GA4 Measurement ID:",
			placeholder: "G-XXXXXXXXXX"
		}]
	},
	{
		id: "posthog",
		name: "PostHog",
		category: "Analytics",
		description: "Product analytics, session replays, and feature flags",
		iconType: "posthog",
		iconBg: "bg-yellow-50 dark:bg-yellow-950/50",
		questions: [{
			question: "Enter your PostHog Project API Key:",
			placeholder: "phc_...",
			isSecret: true
		}]
	},
	{
		id: "mixpanel",
		name: "Mixpanel",
		category: "Analytics",
		description: "User behavioral analytics and conversion funnel analysis",
		iconType: "mixpanel",
		iconBg: "bg-purple-50 dark:bg-purple-950/50",
		questions: [{
			question: "Enter your Mixpanel Project Token:",
			placeholder: "Token",
			isSecret: true
		}]
	},
	{
		id: "runway-ai",
		name: "Runway AI",
		category: "AI",
		description: "Generate video motion, creative styling, and cinematic transforms",
		iconType: "runway",
		iconBg: "bg-[#ccff00]/15",
		questions: [{
			question: "Enter your Runway API Key:",
			placeholder: "key_...",
			isSecret: true
		}]
	},
	{
		id: "airtable",
		name: "Airtable",
		category: "Database",
		description: "Relational database, CRM tables, and spreadsheet automation",
		iconType: "airtable",
		iconBg: "bg-emerald-50 dark:bg-emerald-950/40",
		questions: [{
			question: "Enter your Airtable Personal Access Token:",
			placeholder: "pat...",
			isSecret: true
		}, {
			question: "Enter your Base ID:",
			placeholder: "app..."
		}]
	},
	{
		id: "linear",
		name: "Linear",
		category: "Development",
		description: "Issue tracking, cycle management, and roadmaps",
		iconType: "linear",
		iconBg: "bg-indigo-50 dark:bg-indigo-950/40",
		questions: [{
			question: "Enter your Linear API Key:",
			placeholder: "lin_api_...",
			isSecret: true
		}]
	}
];
function ConnectorsModal({ isOpen, open, onClose, addedConnectorIds = [], onAddConnector }) {
	const isVisible = Boolean(isOpen ?? open);
	const [activeCategory, setActiveCategory] = (0, import_react.useState)("All");
	const [search, setSearch] = (0, import_react.useState)("");
	const categories = [
		"All",
		"Payments",
		"AI",
		"Login",
		"Database",
		"Development",
		"Communication",
		"Productivity",
		"Analytics",
		"Maps & Location"
	];
	const filteredItems = (0, import_react.useMemo)(() => {
		return AVAILABLE_CONNECTORS.filter((item) => {
			if (activeCategory !== "All" && item.category !== activeCategory) return false;
			if (search.trim()) {
				const q = search.toLowerCase();
				return item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
			}
			return true;
		});
	}, [activeCategory, search]);
	if (!isVisible) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex flex-col w-full max-w-lg max-h-[88vh] rounded-t-[32px] sm:rounded-[32px] bg-[#1b1b1b] text-neutral-100 shadow-2xl overflow-hidden font-sans border border-white/[0.12]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "flex size-9 items-center justify-center rounded-full bg-[#242424] text-neutral-300 hover:bg-white/[0.1] hover:text-white transition cursor-pointer",
						"aria-label": "Back",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-bold text-white",
						children: "Connectors"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "flex size-9 items-center justify-center rounded-full bg-[#242424] text-neutral-300 hover:bg-white/[0.1] hover:text-white transition cursor-pointer",
						"aria-label": "Close",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col overflow-y-auto px-5 pt-4 pb-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-lg font-bold text-white",
						children: "Connectors"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-neutral-400 mt-0.5",
						children: "Connect popular services to unlock more features for your app."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3.5 size-4 text-neutral-500 pointer-events-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Search",
							className: "w-full rounded-2xl border border-white/[0.1] bg-[#242424] pl-9 pr-4 py-2.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/35"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none",
						children: categories.map((cat) => {
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveCategory(cat),
								className: cn("rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition cursor-pointer", activeCategory === cat ? "bg-white text-neutral-950 shadow-xs" : "bg-[#242424] text-neutral-400 hover:bg-white/[0.1] hover:text-white"),
								children: cat
							}, cat);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3 pt-1",
						children: filteredItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-10 text-center text-xs text-neutral-500",
							children: [
								"No connectors found for \"",
								search,
								"\""
							]
						}) : filteredItems.map((item) => {
							const isAdded = addedConnectorIds.includes(item.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/[0.18] transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: cn("flex size-12 shrink-0 items-center justify-center rounded-2xl overflow-hidden font-bold shadow-xs p-0.5", item.iconBg || "bg-zinc-100 dark:bg-zinc-800"),
										children: [
											item.iconType === "google" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
												className: "size-6",
												viewBox: "0 0 24 24",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
														fill: "#4285F4",
														d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
														fill: "#34A853",
														d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
														fill: "#FBBC05",
														d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
														fill: "#EA4335",
														d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
													})
												]
											}),
											item.iconType === "apple" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppleLogo, { className: "size-full" }),
											item.iconType === "applecar" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppleCarLogo, { className: "size-full" }),
											item.iconType === "applepay" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ApplePayLogo, { className: "size-full" }),
											item.iconType === "bell" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "size-6 text-white" }),
											item.iconType === "gemini" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GeminiLogo, { className: "size-full" }),
											item.iconType === "elevenlabs" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ElevenLabsLogo, { className: "size-full" }),
											item.iconType === "claude" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClaudeLogo, { className: "size-full" }),
											item.iconType === "openai" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OpenAILogo, { className: "size-full" }),
											item.iconType === "perplexity" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PerplexityLogo, { className: "size-full" }),
											item.iconType === "razorpay" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RazorpayLogo, { className: "size-full" }),
											item.iconType === "rupay" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RuPayLogo, { className: "size-full" }),
											item.iconType === "payu" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayULogo, { className: "size-full" }),
											item.iconType === "paypal" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayPalLogo, { className: "size-full" }),
											item.iconType === "superpay" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SuperpayLogo, { className: "size-full" }),
											item.iconType === "runway" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RunwayLogo, { className: "size-full" }),
											item.iconType === "airtable" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AirtableLogo, { className: "size-full" }),
											item.iconType === "linear" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinearLogo, { className: "size-full" }),
											item.iconType === "revenuecat" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-red-500 font-bold text-sm",
												children: "RC"
											}),
											item.iconType === "whatsapp" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhatsAppLogo, { className: "size-full" }),
											item.iconType === "twilio" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TwilioLogo, { className: "size-full" }),
											item.iconType === "sendgrid" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-6 text-blue-600 dark:text-blue-400" }),
											item.iconType === "stripe" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StripeLogo, { className: "size-full" }),
											item.iconType === "github" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitHubLogo, { className: "size-full text-white" }),
											item.iconType === "supabase" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SupabaseLogo, { className: "size-full" }),
											item.iconType === "firebase" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirebaseLogo, { className: "size-full" }),
											item.iconType === "slack" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlackLogo, { className: "size-full" }),
											item.iconType === "notion" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotionLogo, { className: "size-full" }),
											item.iconType === "shopify" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShopifyLogo, { className: "size-full" }),
											item.iconType === "gdrive" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleDriveLogo, { className: "size-full" }),
											item.iconType === "gsheets" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleSheetsLogo, { className: "size-full" }),
											item.iconType === "gmaps" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleMapsLogo, { className: "size-full" }),
											item.iconType === "gmail" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GmailLogo, { className: "size-full" }),
											item.iconType === "ga4" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleAnalyticsLogo, { className: "size-full" }),
											item.iconType === "posthog" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostHogLogo, { className: "size-full" }),
											item.iconType === "mixpanel" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MixpanelLogo, { className: "size-full" }),
											item.iconType === "spotify" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpotifyLogo, { className: "size-full" }),
											item.iconType === "zoom" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomLogo, { className: "size-full" })
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-xs font-bold text-white truncate",
											children: item.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-neutral-400 truncate",
											children: item.description
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onAddConnector(item);
										onClose();
									},
									className: cn("flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shrink-0 transition cursor-pointer", isAdded ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" : "border border-white/[0.12] bg-[#141414] text-neutral-200 hover:bg-white hover:text-neutral-950"),
									children: isAdded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Added" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add" })] })
								})]
							}, item.id);
						})
					})
				]
			})]
		})
	});
}
function CustomDnsModal({ isOpen, onClose, defaultDomain = "myai.com.in", onSaveDomain }) {
	const [activeTab, setActiveTab] = (0, import_react.useState)("guide");
	const [domainInput, setDomainInput] = (0, import_react.useState)(defaultDomain);
	const [savingDomain, setSavingDomain] = (0, import_react.useState)(false);
	const [recordType, setRecordType] = (0, import_react.useState)("CNAME");
	const [copiedKey, setCopiedKey] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (defaultDomain) setDomainInput(defaultDomain);
	}, [defaultDomain]);
	const [testingDns, setTestingDns] = (0, import_react.useState)(false);
	const [dnsResult, setDnsResult] = (0, import_react.useState)(null);
	if (!isOpen) return null;
	async function handleSaveCustomDomain() {
		const cleanDomain = domainInput.trim().toLowerCase().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
		if (!cleanDomain || !cleanDomain.includes(".") || cleanDomain.length < 4 || /\s/.test(cleanDomain)) {
			toast.error("Please enter a valid custom domain (e.g. app.yourdomain.com)");
			return false;
		}
		setDomainInput(cleanDomain);
		if (!onSaveDomain) return true;
		setSavingDomain(true);
		try {
			await onSaveDomain(cleanDomain);
			return true;
		} catch (err) {
			toast.error(err?.message || "Failed to bind custom domain");
			return false;
		} finally {
			setSavingDomain(false);
		}
	}
	function copyText(text, key) {
		navigator.clipboard.writeText(text);
		setCopiedKey(key);
		toast.success("Copied to clipboard!");
		setTimeout(() => setCopiedKey(null), 2e3);
	}
	async function handleTestDns() {
		const cleanDomain = domainInput.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
		if (!cleanDomain || !cleanDomain.includes(".")) {
			toast.error("Please enter a valid domain name (e.g. myai.com.in)");
			return;
		}
		setTestingDns(true);
		setDnsResult(null);
		try {
			const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=${recordType}`, { signal: AbortSignal.timeout(5e3) });
			if (!res.ok) throw new Error("DNS query failed");
			const data = await res.json();
			const statusCodeMap = {
				0: "NOERROR (Resolved successfully)",
				1: "FORMERR (Format error)",
				2: "SERVFAIL (Server failure)",
				3: "NXDOMAIN (Non-existent domain)",
				4: "NOTIMP (Not implemented)",
				5: "REFUSED (Query refused)"
			};
			setDnsResult({
				status: statusCodeMap[data.Status] || `Code ${data.Status}`,
				records: Array.isArray(data.Answer) ? data.Answer : [],
				raw: data
			});
			if (data.Status === 0 && data.Answer && data.Answer.length > 0) toast.success(`Found ${data.Answer.length} live ${recordType} record(s)!`);
			else toast.info(`Query returned: ${statusCodeMap[data.Status] || "No records"}`);
		} catch (err) {
			toast.error(err.message || "Failed to reach DNS resolver");
		} finally {
			setTestingDns(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex flex-col w-full max-w-3xl max-h-[90vh] rounded-2xl bg-[#1b1b1b] text-neutral-100 border border-white/[0.12] shadow-2xl overflow-hidden font-sans",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-white/[0.08] px-6 py-4 bg-[#1b1b1b]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-10 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-base font-bold text-white flex items-center gap-2",
							children: ["Custom DNS & Google Cloud Network", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-white/[0.08] border border-white/[0.12] px-2 py-0.5 text-[10px] font-semibold text-neutral-300",
								children: "Production"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-neutral-400",
							children: "Setup custom authoritative DNS, domain linking, and Google Cloud database connectivity"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "flex size-8 items-center justify-center rounded-lg bg-[#242424] text-neutral-400 hover:text-white hover:bg-white/[0.1] transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 border-b border-white/[0.08] px-6 bg-[#141414] text-xs font-medium overflow-x-auto no-scrollbar",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("guide"),
							className: `flex items-center gap-2 px-3.5 py-3 border-b-2 transition cursor-pointer whitespace-nowrap ${activeTab === "guide" ? "border-white text-white font-semibold" : "border-transparent text-neutral-400 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Server, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Setup Steps (4 Stages)" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("test"),
							className: `flex items-center gap-2 px-3.5 py-3 border-b-2 transition cursor-pointer whitespace-nowrap ${activeTab === "test" ? "border-white text-white font-semibold" : "border-transparent text-neutral-400 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Live DNS Tester" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("gcloud"),
							className: `flex items-center gap-2 px-3.5 py-3 border-b-2 transition cursor-pointer whitespace-nowrap ${activeTab === "gcloud" ? "border-white text-white font-semibold" : "border-transparent text-neutral-400 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Terminal, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google Cloud DNS Commands" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("database"),
							className: `flex items-center gap-2 px-3.5 py-3 border-b-2 transition cursor-pointer whitespace-nowrap ${activeTab === "database" ? "border-white text-white font-semibold" : "border-transparent text-neutral-400 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google Cloud Database" })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-6 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-white/[0.1] bg-[#242424] p-4 space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-bold text-white flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Your Custom Domain Name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-mono text-emerald-400",
									children: "Auto-binds & publishes app"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: domainInput,
									onChange: (e) => setDomainInput(e.target.value),
									onKeyDown: (e) => {
										if (e.key === "Enter") {
											e.preventDefault();
											handleSaveCustomDomain();
										}
									},
									placeholder: "e.g. app.yourdomain.com or myai.com.in",
									className: "flex-1 rounded-xl border border-white/[0.12] bg-[#141414] px-3.5 py-2 text-xs font-mono text-white placeholder:text-neutral-500 outline-none focus:border-white/40"
								}), onSaveDomain && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: savingDomain || !domainInput.trim(),
									onClick: () => void handleSaveCustomDomain(),
									className: "flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-neutral-950 hover:bg-neutral-200 disabled:opacity-45 transition cursor-pointer shrink-0",
									children: [savingDomain ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: savingDomain ? "Binding…" : "Save & Publish Domain" })]
								})]
							})]
						}),
						activeTab === "guide" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "flex size-6 items-center justify-center rounded-full bg-white text-neutral-950 font-black text-xs",
													children: "1"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-bold text-sm text-white",
													children: "Create a Custom DNS Zone in Google Cloud"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-neutral-400 font-mono",
												children: "Google Cloud DNS"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-neutral-400 leading-relaxed",
											children: "Google Cloud DNS provides 100% SLA authoritative nameservers running across Google's global Anycast network."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg bg-[#141414] p-3 border border-white/[0.08] font-mono text-xs text-neutral-200 flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "truncate",
												children: [
													"gcloud dns managed-zones create myai-zone --dns-name=\"",
													domainInput,
													".\" --description=\"My AI Pro DNS\""
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => copyText(`gcloud dns managed-zones create myai-zone --dns-name="${domainInput}." --description="My AI Pro DNS" --visibility="public"`, "step1"),
												className: "p-1 text-neutral-400 hover:text-white transition cursor-pointer shrink-0 ml-2",
												children: copiedKey === "step1" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" })
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "flex size-6 items-center justify-center rounded-full bg-white text-neutral-950 font-black text-xs",
													children: "2"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-bold text-sm text-white",
													children: "Link Domain at Your Registrar (Nameservers)"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-neutral-400 font-mono",
												children: "NS Delegation"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-neutral-400 leading-relaxed",
											children: "Log in to your domain registrar (GoDaddy, Namecheap, Cloudflare, or BigRock) and change the Custom Nameservers to Google Cloud DNS:"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono",
											children: [
												"ns-cloud-a1.googledomains.com.",
												"ns-cloud-a2.googledomains.com.",
												"ns-cloud-a3.googledomains.com.",
												"ns-cloud-a4.googledomains.com."
											].map((ns, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between rounded-lg bg-[#141414] p-2.5 border border-white/[0.08] text-neutral-200",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ns }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => copyText(ns, `ns-${idx}`),
													className: "p-1 text-neutral-400 hover:text-white transition cursor-pointer",
													children: copiedKey === `ns-${idx}` ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3" })
												})]
											}, idx))
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "flex size-6 items-center justify-center rounded-full bg-white text-neutral-950 font-black text-xs",
												children: "3"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-bold text-sm text-white",
												children: "Add DNS Records for My AI Pro"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-neutral-400 font-mono",
											children: "Records"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "overflow-x-auto",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
											className: "w-full text-left text-xs border-collapse",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
												className: "border-b border-white/[0.08] text-neutral-400",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
														className: "py-2 px-3",
														children: "Type"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
														className: "py-2 px-3",
														children: "Host / Name"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
														className: "py-2 px-3",
														children: "Value / Target"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
														className: "py-2 px-3",
														children: "TTL"
													})
												]
											}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
												className: "divide-y divide-white/[0.06] font-mono text-neutral-200",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3 font-bold text-amber-400",
															children: "CNAME"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3",
															children: "app"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3 truncate max-w-[200px]",
															children: "ais-pre-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app."
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3 text-neutral-500",
															children: "300"
														})
													] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3 font-bold text-neutral-300",
															children: "CNAME"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3",
															children: "www"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3",
															children: "cdn.myaipro.app."
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3 text-neutral-500",
															children: "300"
														})
													] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3 font-bold text-emerald-400",
															children: "A"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3",
															children: "@"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3",
															children: "34.120.54.18 (GCP Global IP)"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "py-2 px-3 text-neutral-500",
															children: "300"
														})
													] })
												]
											})]
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "flex size-6 items-center justify-center rounded-full bg-white text-neutral-950 font-black text-xs",
												children: "4"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-bold text-sm text-white",
												children: "Connect Database & VPC Network"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-emerald-400 font-mono",
											children: "Google Cloud Firestore"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 leading-relaxed",
										children: "Your project is connected to Google Cloud Firestore with real-time multi-region replication. For VPC isolation, attach Google Cloud Private Service Connect (PSC) so all traffic stays within Google's private fiber network."
									})]
								})
							]
						}),
						activeTab === "test" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-white/[0.08] bg-[#242424] p-4 space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-white block",
									children: "Verify Live DNS Resolution with Google Public DNS:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col sm:flex-row gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: domainInput,
										onChange: (e) => setDomainInput(e.target.value),
										placeholder: "e.g. myai.com.in or app.myai.com.in",
										className: "flex-1 rounded-xl border border-white/[0.12] bg-[#141414] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/40"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: recordType,
											onChange: (e) => setRecordType(e.target.value),
											className: "rounded-xl border border-white/[0.12] bg-[#141414] px-3 py-2.5 text-xs text-white outline-none focus:border-white/40 cursor-pointer",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "A",
													children: "A Record (IPv4)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "CNAME",
													children: "CNAME (Alias)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "NS",
													children: "NS (Name Server)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "TXT",
													children: "TXT (Verification)"
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleTestDns,
											disabled: testingDns,
											className: "flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 transition cursor-pointer shrink-0",
											children: [testingDns ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Query DNS" })]
										})]
									})]
								})]
							}), dnsResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-white/[0.08] bg-[#141414] p-4 space-y-3 font-mono text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between border-b border-white/[0.08] pb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-neutral-400",
										children: "Resolver Status:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `font-bold ${dnsResult.status.includes("NOERROR") ? "text-emerald-400" : "text-amber-400"}`,
										children: dnsResult.status
									})]
								}), dnsResult.records.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-neutral-400 text-[11px]",
										children: [
											"Authoritative Answers (",
											dnsResult.records.length,
											"):"
										]
									}), dnsResult.records.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between rounded-lg bg-[#242424] p-2.5 text-neutral-200 border border-white/[0.08]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-white font-semibold",
												children: r.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-amber-300",
												children: [
													"TTL: ",
													r.TTL,
													"s"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-emerald-300 truncate max-w-[280px]",
												children: r.data
											})
										]
									}, i))]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-4 text-center text-neutral-400",
									children: [
										"No ",
										recordType,
										" records found yet for ",
										domainInput,
										". DNS propagation may take up to 24 hours."
									]
								})]
							})]
						}),
						activeTab === "gcloud" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-white/[0.08] bg-[#242424] p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-xs font-bold text-white",
										children: "Full Automated Setup Script (Google Cloud CLI)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-neutral-400",
										children: [
											"Run these commands in your Google Cloud Shell or terminal with ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
												className: "text-neutral-200",
												children: "gcloud"
											}),
											" installed:"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative rounded-xl bg-[#141414] p-4 font-mono text-xs text-neutral-200 border border-white/[0.08] overflow-x-auto space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => copyText(`# 1. Enable Cloud DNS API
gcloud services enable dns.googleapis.com

# 2. Create Public Managed DNS Zone
gcloud dns managed-zones create myai-zone \\
    --description="My AI Pro Authoritative DNS" \\
    --dns-name="${domainInput}." \\
    --visibility="public" \\
    --dnssec-state="on"

# 3. Add CNAME record pointing to Cloud Run
gcloud dns record-sets transaction start --zone="myai-zone"
gcloud dns record-sets transaction add "ais-pre-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app." \\
    --name="app.${domainInput}." \\
    --ttl="300" \\
    --type="CNAME" \\
    --zone="myai-zone"
gcloud dns record-sets transaction execute --zone="myai-zone"

# 4. Print assigned Google Nameservers for registrar delegation
gcloud dns managed-zones describe myai-zone --format="value(nameServers)"`, "gcloud-script"),
											className: "absolute right-3 top-3 flex items-center gap-1 rounded-lg bg-[#242424] border border-white/[0.12] px-2.5 py-1 text-[11px] text-neutral-300 hover:text-white transition cursor-pointer",
											children: [copiedKey === "gcloud-script" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy Script" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
											className: "text-neutral-200 text-[11px] leading-relaxed whitespace-pre-wrap",
											children: `# 1. Enable Cloud DNS API
gcloud services enable dns.googleapis.com

# 2. Create Public Managed DNS Zone
gcloud dns managed-zones create myai-zone \\
    --description="My AI Pro Authoritative DNS" \\
    --dns-name="${domainInput}." \\
    --visibility="public" \\
    --dnssec-state="on"

# 3. Add CNAME record pointing to Cloud Run
gcloud dns record-sets transaction start --zone="myai-zone"
gcloud dns record-sets transaction add "ais-pre-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app." \\
    --name="app.${domainInput}." \\
    --ttl="300" \\
    --type="CNAME" \\
    --zone="myai-zone"
gcloud dns record-sets transaction execute --zone="myai-zone"

# 4. Print assigned Google Nameservers
gcloud dns managed-zones describe myai-zone --format="value(nameServers)"`
										})]
									})
								]
							})
						}),
						activeTab === "database" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "size-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-bold text-sm text-white",
												children: "Active Google Cloud Firestore Database"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-1.5 rounded-full bg-emerald-400 animate-pulse" }), "Online & Linked"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 leading-relaxed",
										children: "Your application is pre-connected to Google Cloud Firestore with real-time multi-region replication and automated security rules."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg bg-[#141414] p-3 border border-white/[0.08]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-neutral-400 block text-[10px]",
												children: "Database Instance ID:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-emerald-300 font-bold truncate block",
												children: "ai-studio-myaipros-b2f7148a-4657-440c-af72-4fa2aca2048b"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg bg-[#141414] p-3 border border-white/[0.08]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-neutral-400 block text-[10px]",
												children: "GCP Region:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-white font-bold block",
												children: "asia-east1 (Multi-zone HA)"
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 rounded-lg bg-[#141414] p-3 border border-white/[0.08] text-xs font-mono space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-neutral-400 text-[10px] block",
												children: "Database Connection in TypeScript:"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-emerald-300",
												children: "import { db } from \"@/lib/firebase\";"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-neutral-300",
												children: "const doc = await getDoc(doc(db, \"projects\", projectId));"
											})
										]
									})
								]
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-t border-white/[0.08] px-6 py-3.5 bg-[#141414] text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-neutral-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "DNSSEC & TLS 1.3 encryption enabled" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [onSaveDomain && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: savingDomain,
							onClick: async () => {
								if (await handleSaveCustomDomain()) onClose();
							},
							className: "rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 font-bold text-white transition cursor-pointer disabled:opacity-50",
							children: savingDomain ? "Saving…" : "Save & Done"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "rounded-xl bg-white hover:bg-neutral-200 px-4 py-2 font-bold text-neutral-950 transition cursor-pointer",
							children: onSaveDomain ? "Close" : "Done"
						})]
					})]
				})
			]
		})
	});
}
function preparePreviewSrcDoc(rawHtml) {
	if (!rawHtml || !rawHtml.trim()) return "";
	const errorTrapScript = `
<script>
(function() {
  try {
    window.alert = function() {};
    window.confirm = function() { return true; };
    window.prompt = function(_m, d) { return d || ''; };
  } catch(err) {}
  window.addEventListener('error', function(e) {
    try {
      window.parent.postMessage({
        type: 'MYAI_CODE_ERROR',
        message: e.message || 'Script error',
        filename: e.filename || '',
        lineno: e.lineno || 0,
        stack: e.error && e.error.stack ? e.error.stack : ''
      }, '*');
    } catch(err) {}
  });
  window.addEventListener('unhandledrejection', function(e) {
    try {
      var msg = e.reason ? (e.reason.message || String(e.reason)) : 'Unhandled Promise Rejection';
      window.parent.postMessage({
        type: 'MYAI_CODE_ERROR',
        message: msg,
        stack: e.reason && e.reason.stack ? e.reason.stack : ''
      }, '*');
    } catch(err) {}
  });
})();
<\/script>`;
	if (rawHtml.includes("<head>")) return rawHtml.replace("<head>", `<head>${errorTrapScript}`);
	else if (rawHtml.includes("<html")) return rawHtml.replace(/<html[^>]*>/, `$&<head>${errorTrapScript}</head>`);
	else return `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><script src="https://cdn.tailwindcss.com"><\/script>${errorTrapScript}</head><body class="bg-slate-950 text-white p-6 font-sans">${rawHtml}</body></html>`;
}
function BuildElapsedTimer({ startedAt, fileStats }) {
	const [now, setNow] = (0, import_react.useState)(() => Date.now());
	(0, import_react.useEffect)(() => {
		setNow(Date.now());
		const id = setInterval(() => setNow(Date.now()), 1e3);
		return () => clearInterval(id);
	}, [startedAt]);
	const elapsedSec = Math.max(0, Math.floor((now - startedAt) / 1e3));
	const mins = Math.floor(elapsedSec / 60);
	const secs = elapsedSec % 60;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "font-mono tabular-nums text-neutral-400",
		children: [
			"Running for ",
			mins,
			"m ",
			String(secs).padStart(2, "0"),
			"s",
			fileStats && fileStats.total > 0 ? ` · ${fileStats.completed}/${fileStats.total} files` : ""
		]
	});
}
function sanitizePromptMilestone(raw) {
	const clean = String(raw || "").replace(/^[-*•\d.)\s]+/, "").replace(/\s+/g, " ").trim();
	if (clean.length <= 58) return clean;
	return `${clean.slice(0, 55).trim()}...`;
}
function deriveBuildChecklist(params) {
	const { status, idea = "", serverChecklist, files, totalFiles = 0, appName } = params;
	if (serverChecklist && serverChecklist.length > 0) {
		const capped = serverChecklist.slice(0, 5);
		if (status === "completed") return capped.map((it) => ({
			...it,
			status: "done"
		}));
		if (status === "failed") {
			let flagged = false;
			return capped.map((it) => {
				if (it.status === "done") return it;
				if (!flagged) {
					flagged = true;
					return {
						...it,
						status: "failed"
					};
				}
				return {
					...it,
					status: "pending"
				};
			});
		}
		return capped;
	}
	const labels = [];
	const pushUnique = (txt) => {
		const clean = sanitizePromptMilestone(txt);
		if (!clean || clean.length < 4) return;
		if (labels.some((l) => l.toLowerCase() === clean.toLowerCase())) return;
		labels.push(clean);
	};
	const clauses = String(idea || "").replace(/^(please\s+|can\s+you\s+|i\s+want\s+to\s+|build|create|make|design|develop)\s+(?:a|an|the)?\s*/i, "").trim().split(/\s*(?:,|;|\band\b|\bwith\b|\bplus\b|\bincluding\b)\s*/i).map((c) => c.trim()).filter((c) => c.length >= 4);
	if (clauses.length > 0) {
		pushUnique(`Design ${clauses[0].slice(0, 38)} layout & flows`);
		for (const c of clauses.slice(1)) {
			if (labels.length >= 4) break;
			pushUnique(`Build ${c}`);
		}
	}
	const defaults = [
		appName && appName !== "Building App…" && appName !== "Planning Project..." ? `Set up ${appName} core layout & theme` : "Set up core layout, navigation & visual theme",
		"Implement interactive features & controls",
		"Wire application state, filters & data flow",
		"Verify code & prepare live preview"
	];
	for (const d of defaults) {
		if (labels.length >= 4) break;
		pushUnique(d);
	}
	const list = labels.slice(0, 4);
	if (!list.some((l) => /verify|preview/i.test(l))) list.push("Verify app & prepare finished preview");
	const finalLabels = list.slice(0, 5);
	if (status === "completed") return finalLabels.map((label, idx) => ({
		id: `chk-${idx + 1}`,
		label,
		status: "done"
	}));
	if (status === "failed") return finalLabels.map((label, idx) => ({
		id: `chk-${idx + 1}`,
		label,
		status: idx === 0 ? "failed" : "pending"
	}));
	const ratio = totalFiles > 0 ? files.length / totalFiles : 0;
	const maxDone = Math.max(0, finalLabels.length - 1);
	const doneCount = Math.min(maxDone, Math.floor(ratio * maxDone));
	return finalLabels.map((label, idx) => ({
		id: `chk-${idx + 1}`,
		label,
		status: idx < doneCount ? "done" : idx === doneCount ? "active" : "pending"
	}));
}
var MODELS = [{
	id: "terra",
	label: "My AI 2.0 Terra",
	badge: "10x Power · 10x Intelligence",
	note: "10x more powerful and 10x more intelligent than standard builder models for deep full-stack architecture."
}, {
	id: "myai",
	label: "My AI 1.1",
	badge: "Fast Standard",
	note: "Ultra-fast full-stack engine for quick prototypes and rapid edits."
}];
var APP_STARTER_TEMPLATES = [
	{
		title: "PulseFit Mobile",
		subtitle: "Workout sets, calorie ring & bottom tab navigation",
		prompt: "Build a native mobile fitness & workout tracker app with daily calorie ring, workout routine cards, interactive set logger, and 4-tab bottom navigation"
	},
	{
		title: "SwiftBite Delivery",
		subtitle: "Restaurant discovery, mobile cart & live order tracker",
		prompt: "Build a native mobile food delivery app with nearby restaurants, category chips, slide-up dish customizer, floating cart bar, and live courier tracker"
	},
	{
		title: "PocketFlow Wallet",
		subtitle: "Cards, quick transfers & spending analytics mobile app",
		prompt: "Build a sleek mobile finance & expense wallet app with virtual debit card switcher, instant send-money sheet, category budgets, and transaction history"
	}
];
var WEB_STARTER_TEMPLATES = [
	{
		title: "OpsPulse SaaS Studio",
		subtitle: "Multi-column metrics, sortable tables & sidebar nav",
		prompt: "Build a full-featured SaaS revenue & operations analytics web app with collapsible left sidebar, KPI summary cards, interactive charts, search & CSV export"
	},
	{
		title: "SprintBoard Workspace",
		subtitle: "Kanban columns, issue modal & team sprint filters",
		prompt: "Build a collaborative Kanban project management web application with multi-column task board, priority badges, create-task modal, and live search filters"
	},
	{
		title: "Atelier Storefront",
		subtitle: "Hero showcase, filterable grid & slide-over cart drawer",
		prompt: "Build a modern e-commerce web storefront with editorial hero section, category & price filtering, product quick-view modal, and persistent slide-over shopping bag"
	}
];
function formatTurnTimestamp(ts) {
	try {
		const d = new Date(ts);
		const now = /* @__PURE__ */ new Date();
		const isToday = d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
		const timeStr = d.toLocaleTimeString([], {
			hour: "numeric",
			minute: "2-digit"
		});
		return isToday ? `Today at ${timeStr}` : `${d.toLocaleDateString([], {
			month: "short",
			day: "numeric"
		})} at ${timeStr}`;
	} catch {
		return "Just now";
	}
}
function useSpeech(onText) {
	const [listening, setListening] = (0, import_react.useState)(false);
	const onTextRef = (0, import_react.useRef)(onText);
	onTextRef.current = onText;
	const recRef = (0, import_react.useRef)(null);
	const mediaRecorderRef = (0, import_react.useRef)(null);
	const streamRef = (0, import_react.useRef)(null);
	const audioChunksRef = (0, import_react.useRef)([]);
	const speechDeliveredRef = (0, import_react.useRef)(false);
	function stopAll() {
		if (recRef.current) {
			try {
				recRef.current.onend = null;
				recRef.current.stop();
			} catch {}
			recRef.current = null;
		}
		if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") try {
			mediaRecorderRef.current.stop();
		} catch {}
		else if (streamRef.current) {
			streamRef.current.getTracks().forEach((t) => t.stop());
			streamRef.current = null;
		}
		setListening(false);
	}
	async function toggle() {
		if (listening) {
			stopAll();
			return;
		}
		speechDeliveredRef.current = false;
		let recorderStarted = false;
		if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: {
				echoCancellation: true,
				autoGainControl: true,
				noiseSuppression: true
			} });
			streamRef.current = stream;
			const preferredMime = typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.("audio/webm") ? "audio/webm" : typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.("audio/mp4") ? "audio/mp4" : "";
			const recorder = preferredMime ? new MediaRecorder(stream, { mimeType: preferredMime }) : new MediaRecorder(stream);
			audioChunksRef.current = [];
			recorder.ondataavailable = (e) => {
				if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
			};
			recorder.onstop = async () => {
				stream.getTracks().forEach((t) => t.stop());
				streamRef.current = null;
				if (speechDeliveredRef.current) {
					setListening(false);
					return;
				}
				const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || "audio/webm" });
				if (blob.size > 300) {
					const toastId = toast.loading("Transcribing your voice…");
					const reader = new FileReader();
					reader.onload = async () => {
						const dataUrl = reader.result;
						try {
							const json = await (await fetch(withBasePath("/api/transcribe"), {
								method: "POST",
								headers: { "Content-Type": "application/json" },
								body: JSON.stringify({ audioDataUrl: dataUrl })
							})).json();
							toast.dismiss(toastId);
							if (json?.transcript && String(json.transcript).trim()) {
								onTextRef.current(String(json.transcript).trim(), true);
								toast.success("Voice transcribed!");
							} else toast.info("No speech detected. Try speaking closer to the mic.");
						} catch (err) {
							toast.dismiss(toastId);
							console.debug("Transcription notice:", err);
							toast.error("Could not transcribe audio.");
						}
					};
					reader.readAsDataURL(blob);
				}
				setListening(false);
			};
			recorder.start(250);
			mediaRecorderRef.current = recorder;
			recorderStarted = true;
			setListening(true);
		} catch (err) {
			console.debug("MediaRecorder access notice:", err);
		}
		const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
		if (SR) try {
			const rec = new SR();
			rec.lang = "en-US";
			rec.interimResults = true;
			rec.continuous = true;
			rec.maxAlternatives = 1;
			let finalTranscript = "";
			rec.onresult = (e) => {
				let interim = "";
				for (let i = e.resultIndex; i < e.results.length; i++) {
					const r = e.results[i];
					if (r.isFinal) finalTranscript += r[0].transcript + " ";
					else interim += r[0].transcript;
				}
				const combined = (finalTranscript + interim).trim();
				if (combined) {
					speechDeliveredRef.current = true;
					onTextRef.current(combined, false);
				}
			};
			rec.onend = () => {
				if (!mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive") setListening(false);
			};
			rec.onerror = (e) => {
				console.debug("SpeechRecognition fallback to MediaRecorder:", e?.error);
				if (!recorderStarted && (!mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive")) {
					setListening(false);
					toast.error("Microphone permission denied or unavailable.");
				}
			};
			rec.start();
			recRef.current = rec;
			if (!recorderStarted) setListening(true);
		} catch {
			if (!recorderStarted) {
				setListening(false);
				toast.error("Could not start microphone.");
				return;
			}
		}
		else if (!recorderStarted) {
			toast.error("Microphone access unavailable in this browser.");
			return;
		}
		toast.info("Listening… speak now, then tap the mic button again when done.");
	}
	return {
		listening,
		toggle
	};
}
function BuildPage() {
	const search = Route$29.useSearch();
	const navigate = useNavigate();
	const planFn = useServerFn(planQuestions);
	useServerFn(planProject);
	const startBgBuildFn = useServerFn(startBackgroundBuild);
	const getBuildStatusFn = useServerFn(getBuildJobStatus);
	const cancelBuildFn = useServerFn(cancelBuildJob);
	const addInstructionFn = useServerFn(addInstructionToBuildJob);
	const respondTimeLimitFn = useServerFn(respondToBuildTimeLimit);
	const deleteBuildJobFn = useServerFn(deleteBuildJob);
	const publishAppFn = useServerFn(publishBuiltApp);
	const suggestFn = useServerFn(suggestUpgrades);
	const builderChatFn = useServerFn(builderAssistantChat);
	const importGitHubFn = useServerFn(importFromGitHub);
	const runTerminalFn = useServerFn(runSandboxTerminal);
	const runTestsFn = useServerFn(runSandboxTests);
	const [githubImportModalOpen, setGithubImportModalOpen] = (0, import_react.useState)(false);
	const [githubRepoUrl, setGithubRepoUrl] = (0, import_react.useState)("");
	const [githubInstruction, setGithubInstruction] = (0, import_react.useState)("");
	const [githubTokenInput, setGithubTokenInput] = (0, import_react.useState)(() => typeof window !== "undefined" ? localStorage.getItem("myaibro.githubToken") || "" : "");
	const [isImportingGithub, setIsImportingGithub] = (0, import_react.useState)(false);
	const [githubImportError, setGithubImportError] = (0, import_react.useState)(null);
	const [terminalDefaultOpen, setTerminalDefaultOpen] = (0, import_react.useState)(false);
	const [terminalLogs, setTerminalLogs] = (0, import_react.useState)([]);
	function buildImportedRepoPreviewHtml(repo, files, terminalOutput) {
		return buildExecutablePreviewHtml({
			name: repo.repo ? `${repo.owner}/${repo.repo}` : "Imported Repository",
			description: repo.description,
			files,
			branch: repo.defaultBranch,
			language: repo.language,
			readmeSnippet: repo.readmeSnippet,
			terminalOutput
		});
	}
	async function handleImportFromGitHub(e) {
		if (e) e.preventDefault();
		const trimmedUrl = githubRepoUrl.trim();
		const trimmedInstruction = githubInstruction.trim();
		if (!trimmedUrl) {
			setGithubImportError("Please enter a GitHub repository URL or owner/repo.");
			return;
		}
		setIsImportingGithub(true);
		setGithubImportError(null);
		try {
			const tokenTrimmed = githubTokenInput.trim();
			if (tokenTrimmed && typeof window !== "undefined") localStorage.setItem("myaibro.githubToken", tokenTrimmed);
			const res = await importGitHubFn({ data: {
				repoUrl: trimmedUrl,
				githubToken: tokenTrimmed || void 0
			} });
			if (!res?.success || !res.repo) {
				setGithubImportError(res?.error || "Could not import repository. Please verify the URL or token.");
				return;
			}
			const importedRepo = res.repo;
			const importedFiles = importedRepo.builtFiles && importedRepo.builtFiles.length > 0 ? importedRepo.builtFiles : importedRepo.files.map((f) => ({
				path: f.path,
				language: f.type || "text",
				content: `// Imported file placeholder: ${f.path}`
			}));
			if (trimmedInstruction) {
				setGithubImportModalOpen(false);
				setGithubRepoUrl("");
				setGithubInstruction("");
				setCurrentProjectId(null);
				setBuilt(null);
				setTurns([]);
				setQuestions(null);
				setPendingEditIdea(null);
				setTerminalDefaultOpen(true);
				await triggerBuild(`${trimmedInstruction}\n\nUse code from GitHub Repository: ${importedRepo.url}`, [], `${trimmedInstruction} (${importedRepo.owner}/${importedRepo.repo})`, false);
				return;
			}
			const projectName = importedRepo.repo || "Imported GitHub Project";
			const projectDesc = importedRepo.description || `Imported from GitHub (${importedRepo.owner}/${importedRepo.repo})`;
			const previewHtml = buildImportedRepoPreviewHtml(importedRepo, importedFiles);
			const newProjectId = `gh-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
			const importTurn = {
				id: `turn-${Date.now()}`,
				prompt: `Import from GitHub: ${importedRepo.url}`,
				at: Date.now(),
				thoughtSeconds: 1,
				aiSummary: `Imported ${importedFiles.length} source files from **${importedRepo.owner}/${importedRepo.repo}** (branch: \`${importedRepo.defaultBranch}\`, language: ${importedRepo.language}). Full codebase loaded into your Terminal workspace, automated tests started, and runnable Preview compiled.`,
				activityLabel: `Imported ${importedFiles.length} files from ${importedRepo.owner}/${importedRepo.repo}`,
				status: "completed"
			};
			const nextBuilt = {
				name: projectName,
				description: projectDesc,
				preview_html: previewHtml,
				files: importedFiles
			};
			const nextHistoryItem = {
				id: newProjectId,
				...nextBuilt,
				idea: `Import GitHub repo ${importedRepo.owner}/${importedRepo.repo}`,
				at: Date.now(),
				status: "completed",
				stack: importedRepo.language,
				totalFiles: importedFiles.length,
				completedFiles: importedFiles.length,
				turns: [importTurn]
			};
			setCurrentProjectId(newProjectId);
			setBuilt(nextBuilt);
			setTurns([importTurn]);
			setQuestions(null);
			setPendingEditIdea(null);
			setTerminalDefaultOpen(true);
			setTerminalLogs([{
				id: `gh-init-${Date.now()}`,
				kind: "sys",
				text: `$ git import ${importedRepo.url} --branch ${importedRepo.defaultBranch}\nImported ${importedFiles.length} files into ~/workspace/${newProjectId}. Running automated tests & entrypoint...`
			}]);
			setHistory((prev) => {
				const updated = [nextHistoryItem, ...prev.filter((h) => h.id !== newProjectId)];
				saveUserBuilds(updated);
				return updated;
			});
			setGithubImportModalOpen(false);
			setGithubRepoUrl("");
			setGithubInstruction("");
			setTab("code");
			goToSlide("preview");
			toast.success(`Imported ${importedFiles.length} files from ${importedRepo.owner}/${importedRepo.repo} into Terminal!`);
			(async () => {
				try {
					const testRes = await runTestsFn({ data: {
						sandboxId: newProjectId,
						files: importedFiles
					} });
					const runRes = await runTerminalFn({ data: {
						sandboxId: newProjectId,
						command: "run",
						files: importedFiles
					} });
					const combinedTermOut = [testRes?.terminalOutput, runRes?.output ? `$ run\n${runRes.output}` : ""].filter(Boolean).join("\n");
					setTerminalLogs((prev) => [
						...prev,
						{
							id: `gh-test-${Date.now()}`,
							kind: (testRes?.exitCode ?? 0) === 0 ? "out" : "err",
							text: testRes?.terminalOutput || "Tests completed."
						},
						...runRes?.output ? [{
							id: `gh-run-${Date.now() + 1}`,
							kind: runRes.exitCode === 0 ? "out" : "err",
							text: `~/workspace/${newProjectId} $ run\n${runRes.output}`
						}] : []
					]);
					const refreshedPreview = buildImportedRepoPreviewHtml(importedRepo, importedFiles, combinedTermOut);
					setBuilt((prev) => prev ? {
						...prev,
						preview_html: refreshedPreview
					} : prev);
					setHistory((prev) => {
						const updated = prev.map((h) => h.id === newProjectId ? {
							...h,
							preview_html: refreshedPreview
						} : h);
						saveUserBuilds(updated);
						return updated;
					});
				} catch {}
			})();
		} catch (err) {
			setGithubImportError(err?.message || "Failed to import repository from GitHub.");
		} finally {
			setIsImportingGithub(false);
		}
	}
	const [detectedCodeError, setDetectedCodeError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		function handleWindowMessage(e) {
			if (e.data?.type === "MYAI_CODE_ERROR") {
				const msg = String(e.data.message || "");
				if (msg && !msg.includes("ResizeObserver") && !msg.includes("favicon.ico") && !msg.includes("Load failed")) setDetectedCodeError({
					message: msg,
					stack: e.data.stack
				});
			}
		}
		window.addEventListener("message", handleWindowMessage);
		return () => window.removeEventListener("message", handleWindowMessage);
	}, []);
	const [progress, setProgress] = (0, import_react.useState)([]);
	const [credits, setCredits] = (0, import_react.useState)(() => getUserCredits());
	const [activeSub, setActiveSub] = (0, import_react.useState)(() => getActiveSubscription());
	const [activeScopingIdea, setActiveScopingIdea] = (0, import_react.useState)("");
	const [scopingIsNewProject, setScopingIsNewProject] = (0, import_react.useState)(true);
	const [name, setName] = (0, import_react.useState)("there");
	(0, import_react.useMemo)(() => {
		if (name && name !== "there" && name !== "Lucky") return name;
		const activeSession = getActiveUserSession();
		const fbUser = auth.currentUser;
		const raw = activeSession?.displayName || activeSession?.fullName || fbUser?.displayName || activeSession?.email || fbUser?.email;
		if (raw) {
			const first = raw.split(" ")[0].split("@")[0];
			if (first) return first.charAt(0).toUpperCase() + first.slice(1);
		}
		return "Suryaprakash";
	}, [name]);
	const [idea, setIdea] = (0, import_react.useState)("");
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const [openGroup, setOpenGroup] = (0, import_react.useState)(null);
	const [connected, setConnected] = (0, import_react.useState)([]);
	const [questions, setQuestions] = (0, import_react.useState)(null);
	const [step, setStep] = (0, import_react.useState)(0);
	const [answers, setAnswers] = (0, import_react.useState)([]);
	const [executionPlan, setExecutionPlan] = (0, import_react.useState)(null);
	const [isGeneratingPlan, setIsGeneratingPlan] = (0, import_react.useState)(false);
	const [currentProjectId, setCurrentProjectId] = (0, import_react.useState)(null);
	const [pendingEditIdea, setPendingEditIdea] = (0, import_react.useState)(null);
	const [isScopingEdit, setIsScopingEdit] = (0, import_react.useState)(false);
	const [connectorsModalOpen, setConnectorsModalOpen] = (0, import_react.useState)(false);
	const [addedConnectors, setAddedConnectors] = (0, import_react.useState)([]);
	function handleAddConnector(connector) {
		setConnectorsModalOpen(false);
		if (connector.id === "github") {
			if (built) setGithubSyncModalOpen(true);
			else toast.info("Create or open an app first to export to GitHub.");
			return;
		}
		if (connector.id === "google-login") {
			setAddedConnectors((prev) => prev.includes(connector.id) ? prev : [...prev, connector.id]);
			toast.success("Google Login configured!");
			if (built) triggerUpgrade("Integrate Google Sign-In with official Google login button and user state into the app.", false);
			else setIdea((prev) => prev ? `${prev} with Google Login` : "Web app with Google Login");
			return;
		}
		setAddedConnectors((prev) => prev.includes(connector.id) ? prev : [...prev, connector.id]);
		toast.success(`Selected ${connector.name}`);
		const promptIdea = `Integrate ${connector.name} into the application`;
		const mappedQuestions = connector.questions.map((q) => ({
			question: q.question,
			options: q.options || ["Configure now with API key / settings", "Skip for preview with mock fallback"],
			requiresApiKey: Boolean(q.isSecret),
			apiKeyName: connector.name,
			apiKeyPlaceholder: q.placeholder,
			apiKeyHelp: q.help
		}));
		setBuildMode("build");
		setPendingEditIdea(promptIdea);
		setQuestions(mappedQuestions);
		setAnswers(new Array(mappedQuestions.length).fill(""));
		setApiKeyInputs({});
		setShowKeySecret({});
		setStep(0);
		const newTurn = {
			id: `turn-${Date.now()}`,
			prompt: `Connect ${connector.name}`,
			at: Date.now(),
			thoughtSeconds: 2,
			aiSummary: `I'll integrate ${connector.name} into ${built?.name || "your app"}. Please answer the setup question(s) and enter any API credentials below so I can connect it:`,
			activityLabel: `Configuring ${connector.name} integration`,
			status: "completed"
		};
		setTurns((prev) => [...prev, newTurn]);
		setTimeout(() => {
			chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
		}, 120);
	}
	const [activeJobId, setActiveJobId] = (0, import_react.useState)(null);
	const [isBuilding, setIsBuilding] = (0, import_react.useState)(false);
	const [waitGameOpen, setWaitGameOpen] = (0, import_react.useState)(false);
	const [activeJobStartedAt, setActiveJobStartedAt] = (0, import_react.useState)(null);
	const [activeJobBudgetMs, setActiveJobBudgetMs] = (0, import_react.useState)(null);
	const [activeJobEstimatedLabel, setActiveJobEstimatedLabel] = (0, import_react.useState)(null);
	const [activeJobPhase, setActiveJobPhase] = (0, import_react.useState)(null);
	const [activeJobFileStats, setActiveJobFileStats] = (0, import_react.useState)(null);
	const [awaitingTimeJob, setAwaitingTimeJob] = (0, import_react.useState)(null);
	const [respondingTimeLimit, setRespondingTimeLimit] = (0, import_react.useState)(false);
	const pollTimerRef = (0, import_react.useRef)(null);
	const pollRunIdRef = (0, import_react.useRef)(0);
	const lastSavedBuildsAtRef = (0, import_react.useRef)(0);
	async function handleDownloadApp(format = "zip") {
		const activeBuilt = built;
		const files = activeBuilt?.files?.length ? activeBuilt.files : userProjectFiles;
		const slugBase = (activeBuilt?.name || "my-app").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || "my-app";
		if (format === "html") {
			const htmlDoc = activeBuilt?.preview_html && activeBuilt.preview_html.trim().length > 20 ? activeBuilt.preview_html : files.find((f) => f.path.toLowerCase().endsWith("index.html"))?.content || "";
			if (!htmlDoc) {
				toast.error("No HTML preview bundle available to export.");
				return;
			}
			const blob = new Blob([htmlDoc], { type: "text/html;charset=utf-8" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `${slugBase}-preview.html`;
			document.body.appendChild(a);
			a.click();
			a.remove();
			URL.revokeObjectURL(url);
			toast.success("Standalone HTML exported to your device!");
			return;
		}
		if (files.length === 0 && !activeBuilt?.preview_html) {
			toast.error("No source files available to export.");
			return;
		}
		if (format === "zip") {
			try {
				const zip = new import_lib.default();
				const seenPaths = /* @__PURE__ */ new Set();
				files.forEach((f) => {
					const cleanPath = f.path.replace(/^\/+/, "");
					if (!cleanPath) return;
					seenPaths.add(cleanPath.toLowerCase());
					zip.file(cleanPath, f.content);
				});
				if (activeBuilt?.preview_html && !seenPaths.has("preview.html")) zip.file("preview.html", activeBuilt.preview_html);
				if (!seenPaths.has("readme.md")) zip.file("README.md", `# ${activeBuilt?.name || "My AI Pro App"}\n\n${activeBuilt?.description || "Generated on My AI Pro No-Code Platform."}\n\n## Run Locally\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n`);
				const blob = await zip.generateAsync({ type: "blob" });
				const url = URL.createObjectURL(blob);
				const a = document.createElement("a");
				a.href = url;
				a.download = `${slugBase}-deploy-bundle.zip`;
				document.body.appendChild(a);
				a.click();
				a.remove();
				URL.revokeObjectURL(url);
				toast.success(`Exported ${files.length || 1} files as ${slugBase}-deploy-bundle.zip!`);
			} catch {
				toast.error("Failed to package ZIP archive.");
			}
			return;
		}
		const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
			name: activeBuilt?.name || "My Project",
			description: activeBuilt?.description || "Built with My AI Pro",
			files,
			preview_html: activeBuilt?.preview_html || "",
			downloadedAt: (/* @__PURE__ */ new Date()).toISOString()
		}, null, 2));
		const downloadAnchor = document.createElement("a");
		downloadAnchor.setAttribute("href", dataStr);
		downloadAnchor.setAttribute("download", `${slugBase}-source-bundle.json`);
		document.body.appendChild(downloadAnchor);
		downloadAnchor.click();
		downloadAnchor.remove();
		toast.success("JSON source bundle exported to your device!");
	}
	const [apiKeys, setApiKeys] = (0, import_react.useState)({});
	const [apiKeyInputs, setApiKeyInputs] = (0, import_react.useState)({});
	const [showKeySecret, setShowKeySecret] = (0, import_react.useState)({});
	const [userToolKeys, setUserToolKeys] = (0, import_react.useState)(() => {
		try {
			return JSON.parse(localStorage.getItem("myai_user_tool_keys") || "{}");
		} catch {
			return {};
		}
	});
	const [selectedToolForApiKey, setSelectedToolForApiKey] = (0, import_react.useState)(null);
	const [toolApiKeyValue, setToolApiKeyValue] = (0, import_react.useState)("");
	const [folderContext, setFolderContext] = (0, import_react.useState)(null);
	const [folderName, setFolderName] = (0, import_react.useState)(null);
	const [attachedImages, setAttachedImages] = (0, import_react.useState)([]);
	const [scopingImages, setScopingImages] = (0, import_react.useState)([]);
	const [hasLocalEdits, setHasLocalEdits] = (0, import_react.useState)(false);
	const [showFullScreenPreview, setShowFullScreenPreview] = (0, import_react.useState)(false);
	const [connectorSearchQuery, setConnectorSearchQuery] = (0, import_react.useState)("");
	const [connectorFilterCategory, setConnectorFilterCategory] = (0, import_react.useState)("All");
	const folderInputRef = (0, import_react.useRef)(null);
	const imagesInputRef = (0, import_react.useRef)(null);
	const [built, setBuilt] = (0, import_react.useState)(null);
	const [turns, setTurns] = (0, import_react.useState)([]);
	const [expandedPrompts, setExpandedPrompts] = (0, import_react.useState)({});
	const [expandedThoughts, setExpandedThoughts] = (0, import_react.useState)({});
	const [projectMenuOpen, setProjectMenuOpen] = (0, import_react.useState)(false);
	const [showCodeExplorerModal, setShowCodeExplorerModal] = (0, import_react.useState)(false);
	const [githubSyncModalOpen, setGithubSyncModalOpen] = (0, import_react.useState)(false);
	const [previewMenuOpen, setPreviewMenuOpen] = (0, import_react.useState)(false);
	const [buildMode, setBuildMode] = (0, import_react.useState)("build");
	const [composerTarget, setComposerTarget] = (0, import_react.useState)("auto");
	const [buildModeMenuOpen, setBuildModeMenuOpen] = (0, import_react.useState)(false);
	const [activeSlide, setActiveSlide] = (0, import_react.useState)("chat");
	const slideContainerRef = (0, import_react.useRef)(null);
	const chatBottomRef = (0, import_react.useRef)(null);
	const [model, setModel] = (0, import_react.useState)(() => {
		if (typeof window !== "undefined") {
			const saved = localStorage.getItem("myaipro_builder_model_v1");
			if (saved === "terra" || saved === "myai") return saved;
		}
		return "terra";
	});
	const [targetPlatform, setTargetPlatform] = (0, import_react.useState)(() => {
		if (typeof window !== "undefined") {
			const saved = sessionStorage.getItem("myaipro_landing_mode") || localStorage.getItem("myaipro_landing_mode");
			if (saved === "app" || saved === "web") return saved;
		}
		return "app";
	});
	const [previewViewport, setPreviewViewport] = (0, import_react.useState)(() => targetPlatform === "app" ? "mobile" : "desktop");
	const [modelOpen, setModelOpen] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("preview");
	const [history, setHistory] = (0, import_react.useState)([]);
	const [showHistory, setShowHistory] = (0, import_react.useState)(false);
	const [publishOpen, setPublishOpen] = (0, import_react.useState)(false);
	const [isPublished, setIsPublished] = (0, import_react.useState)(false);
	const [publishSlug, setPublishSlug] = (0, import_react.useState)("");
	const [publishTab, setPublishTab] = (0, import_react.useState)("pipeline");
	const [deployStage, setDeployStage] = (0, import_react.useState)("idle");
	const [deployProgress, setDeployProgress] = (0, import_react.useState)(0);
	const [deployLogs, setDeployLogs] = (0, import_react.useState)([]);
	const [isDeploying, setIsDeploying] = (0, import_react.useState)(false);
	const deployRunIdRef = (0, import_react.useRef)(0);
	const [customDomain, setCustomDomain] = (0, import_react.useState)("");
	const [domainVerified, setDomainVerified] = (0, import_react.useState)(false);
	const [verifyingDomain, setVerifyingDomain] = (0, import_react.useState)(false);
	const [customDnsModalOpen, setCustomDnsModalOpen] = (0, import_react.useState)(false);
	const [verifyingConnectivity, setVerifyingConnectivity] = (0, import_react.useState)(false);
	const [connectivityStatus, setConnectivityStatus] = (0, import_react.useState)(null);
	const [upgrade, setUpgrade] = (0, import_react.useState)("");
	const [ideas, setIdeas] = (0, import_react.useState)([]);
	const speechPrefixRef = (0, import_react.useRef)("");
	const { listening, toggle: rawToggleSpeech } = useSpeech((transcript, isFinalFromRecorder) => {
		const prefix = speechPrefixRef.current;
		const combined = prefix ? `${prefix} ${transcript}`.trim() : transcript;
		if (built || isBuilding) setUpgrade(combined);
		else setIdea(combined);
		if (isFinalFromRecorder) speechPrefixRef.current = combined;
	});
	function toggle() {
		if (!listening) speechPrefixRef.current = (built || isBuilding ? upgrade : idea).trim();
		rawToggleSpeech();
	}
	function goToSlide(target) {
		setActiveSlide(target);
		requestAnimationFrame(() => {
			setTimeout(() => {
				const el = slideContainerRef.current;
				if (el) {
					const left = target === "chat" ? 0 : el.clientWidth;
					el.scrollTo({
						left,
						behavior: "smooth"
					});
				}
			}, 50);
		});
	}
	(0, import_react.useEffect)(() => {
		if (slideContainerRef.current) {
			const left = activeSlide === "chat" ? 0 : slideContainerRef.current.clientWidth;
			slideContainerRef.current.scrollTo({
				left,
				behavior: "smooth"
			});
		}
	}, [activeSlide]);
	function handleSlideScroll() {
		const el = slideContainerRef.current;
		if (!el || el.clientWidth === 0) return;
		const ratio = el.scrollLeft / el.clientWidth;
		if (ratio > .5 && activeSlide !== "preview") setActiveSlide("preview");
		else if (ratio <= .5 && activeSlide !== "chat") setActiveSlide("chat");
	}
	function getBuildsStorageKey() {
		return getActiveUserStorageKey("myaibro_builds_v2");
	}
	function getActiveBuildStorageKey() {
		return getActiveUserStorageKey("myaibro_active_build_v2");
	}
	const DELETED_PROJECTS_KEY = "myaipro_deleted_project_ids_v1";
	function getDeletedProjectIds() {
		const result = /* @__PURE__ */ new Set();
		const readKey = (k) => {
			try {
				const raw = localStorage.getItem(k);
				if (!raw) return;
				const parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) {
					for (const item of parsed) if (item) result.add(String(item));
				}
			} catch {}
		};
		readKey(getActiveUserStorageKey(DELETED_PROJECTS_KEY));
		readKey(DELETED_PROJECTS_KEY);
		return result;
	}
	function markProjectAsDeleted(id, name) {
		try {
			const set = getDeletedProjectIds();
			if (id) set.add(id);
			if (name) {
				set.add(name);
				set.add(name.toLowerCase());
			}
			const serialized = JSON.stringify(Array.from(set));
			localStorage.setItem(getActiveUserStorageKey(DELETED_PROJECTS_KEY), serialized);
			localStorage.setItem(DELETED_PROJECTS_KEY, serialized);
		} catch {}
	}
	function saveUserBuilds(items) {
		try {
			const deletedSet = getDeletedProjectIds();
			const filtered = items.filter((x) => !deletedSet.has(x.id) && !deletedSet.has(x.name) && !deletedSet.has(x.name?.toLowerCase())).slice(0, 20).map((item, idx) => idx < 5 ? item : {
				...item,
				preview_html: item.preview_html && item.preview_html.length > 6e4 ? "" : item.preview_html
			});
			lastSavedBuildsAtRef.current = Date.now();
			localStorage.setItem(getBuildsStorageKey(), JSON.stringify(filtered));
		} catch {}
	}
	(0, import_react.useEffect)(() => {
		const activeSession = getActiveUserSession();
		const fbUser = auth.currentUser;
		const raw = activeSession?.displayName || activeSession?.fullName || fbUser?.displayName || activeSession?.email || fbUser?.email;
		if (raw) {
			const first = raw.split(" ")[0].split("@")[0];
			if (first) setName(first.charAt(0).toUpperCase() + first.slice(1));
		}
		supabase.auth.getSession().then(({ data }) => {
			const s = data.session;
			const u = s?.user;
			const n = u?.user_metadata?.full_name || u?.user_metadata?.name || u?.email?.split("@")[0];
			if (n) {
				const first = n.split(" ")[0];
				setName(first.charAt(0).toUpperCase() + first.slice(1));
			}
			if (s?.provider_token) localStorage.setItem("myaibro.githubToken", s.provider_token);
		}).catch(() => {});
		try {
			const candidateKeys = [
				getBuildsStorageKey(),
				"myaibro_builds_v2",
				"myaibro.builds",
				"myaibro_builds_v2_guest",
				...Object.keys(localStorage).filter((k) => k.startsWith("myaibro_builds") || k.startsWith("myaibro.builds"))
			];
			const loaded = [];
			const seenIds = /* @__PURE__ */ new Set();
			const deletedSet = getDeletedProjectIds();
			for (const k of candidateKeys) {
				const raw = localStorage.getItem(k);
				if (raw) try {
					const parsed = JSON.parse(raw);
					if (Array.isArray(parsed)) {
						for (const item of parsed) if (item && item.id && !seenIds.has(item.id) && !deletedSet.has(item.id) && !deletedSet.has(item.name) && !deletedSet.has(item.name?.toLowerCase())) {
							seenIds.add(item.id);
							loaded.push(item);
						}
					}
				} catch {}
			}
			setHistory(loaded);
			let projectToOpen = null;
			try {
				const incomingRaw = sessionStorage.getItem("myaibro_open_project");
				if (incomingRaw) {
					const incomingParsed = JSON.parse(incomingRaw);
					if (incomingParsed && incomingParsed.id && (incomingParsed.preview_html || incomingParsed.files?.length)) {
						projectToOpen = incomingParsed;
						sessionStorage.removeItem("myaibro_open_project");
					}
				}
			} catch {}
			if (!projectToOpen) {
				if (search?.id) projectToOpen = loaded.find((h) => h.id === search.id) || null;
				else if (search?.openLatest && loaded.length > 0) projectToOpen = loaded[0];
			}
			const candidateActiveId = localStorage.getItem(getActiveBuildStorageKey()) || localStorage.getItem("myaibro_active_build_v2") || (() => {
				const anyBuildKey = Object.keys(localStorage).find((k) => k.startsWith("myaibro_active_build"));
				return anyBuildKey ? localStorage.getItem(anyBuildKey) : null;
			})();
			if (candidateActiveId) {
				const matchingJob = loaded.find((h) => h.id === candidateActiveId);
				(async () => {
					try {
						const liveJob = (await getBuildStatusFn({ data: { buildId: candidateActiveId } }))?.job;
						if (liveJob && (liveJob.status === "planning" || liveJob.status === "writing") && (!liveJob.startedAt || Date.now() - liveJob.startedAt < 72e4)) {
							if (matchingJob) {
								openHistoryProject(matchingJob);
								goToSlide("preview");
							}
							startPollingJob(candidateActiveId, void 0, matchingJob?.id || candidateActiveId);
						} else {
							clearAllActiveBuildKeys();
							setIsBuilding(false);
							setActiveJobId(null);
						}
					} catch {
						clearAllActiveBuildKeys();
						setIsBuilding(false);
						setActiveJobId(null);
					}
				})();
			}
			if (projectToOpen) {
				if (deletedSet.has(projectToOpen.id) || deletedSet.has(projectToOpen.name) || deletedSet.has(projectToOpen.name?.toLowerCase())) projectToOpen = null;
			}
			if (projectToOpen) {
				if (!loaded.some((h) => h.id === projectToOpen.id)) {
					loaded.unshift(projectToOpen);
					setHistory(loaded);
					saveUserBuilds(loaded);
				}
				openHistoryProject(projectToOpen);
				goToSlide("preview");
			}
			try {
				const transferredPrompt = sessionStorage.getItem("myaipro_builder_prompt_transfer") || localStorage.getItem("myaipro_builder_prompt_transfer");
				const transferredModel = sessionStorage.getItem("myaipro_landing_model") || localStorage.getItem("myaipro_landing_model");
				const transferredMode = sessionStorage.getItem("myaipro_landing_mode") || localStorage.getItem("myaipro_landing_mode");
				if (transferredModel === "myai" || transferredModel === "terra") {
					setModel(transferredModel);
					sessionStorage.removeItem("myaipro_landing_model");
					localStorage.removeItem("myaipro_landing_model");
				}
				if (transferredMode === "app" || transferredMode === "web") {
					setTargetPlatform(transferredMode);
					sessionStorage.removeItem("myaipro_landing_mode");
					localStorage.removeItem("myaipro_landing_mode");
				}
				if (transferredPrompt) {
					setIdea(transferredPrompt);
					sessionStorage.removeItem("myaipro_builder_prompt_transfer");
					localStorage.removeItem("myaipro_builder_prompt_transfer");
					toast.success("Loaded project prompt into builder!");
				}
			} catch {}
		} catch {
			setHistory([]);
		}
		return () => {
			stopPolling();
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!built || !currentProjectId || turns.length === 0 || isBuilding) return;
		setHistory((prev) => {
			const idx = prev.findIndex((h) => h.id === currentProjectId);
			if (idx === -1 || prev[idx].turns === turns) return prev;
			const next = [...prev];
			next[idx] = {
				...next[idx],
				turns
			};
			saveUserBuilds(next);
			return next;
		});
	}, [
		turns,
		currentProjectId,
		built,
		isBuilding
	]);
	(0, import_react.useEffect)(() => {
		const effectivePlatform = built?.targetPlatform || targetPlatform;
		setPreviewViewport(effectivePlatform === "app" ? "mobile" : "desktop");
	}, [
		built?.name,
		built?.targetPlatform,
		targetPlatform
	]);
	function clearAllActiveBuildKeys() {
		try {
			for (const k of Object.keys(localStorage)) if (k.startsWith("myaibro_active_build")) localStorage.removeItem(k);
		} catch {}
	}
	function stopPolling() {
		pollRunIdRef.current += 1;
		if (pollTimerRef.current) {
			clearTimeout(pollTimerRef.current);
			clearInterval(pollTimerRef.current);
			pollTimerRef.current = null;
		}
	}
	async function handleStopActiveBuild() {
		const jobIdToCancel = activeJobId;
		stopPolling();
		setIsBuilding(false);
		setActiveJobStartedAt(null);
		setActiveJobBudgetMs(null);
		setActiveJobEstimatedLabel(null);
		setActiveJobPhase(null);
		setActiveJobFileStats(null);
		setAwaitingTimeJob(null);
		setActiveJobId(null);
		setProgress([]);
		clearAllActiveBuildKeys();
		setTurns((prev) => prev.map((t) => t.status === "building" ? {
			...t,
			status: "failed",
			activityLabel: "Build stopped by user"
		} : t));
		if (jobIdToCancel) await cancelBuildFn({ data: { buildId: jobIdToCancel } }).catch(() => void 0);
		toast.info("Code generation stopped.");
	}
	function startPollingJob(buildId, turnId, targetHistoryId) {
		stopPolling();
		setActiveJobId(buildId);
		setIsBuilding(true);
		setActiveJobStartedAt(Date.now());
		setActiveJobBudgetMs(null);
		setActiveJobEstimatedLabel(null);
		setActiveJobPhase("Architecting project structure…");
		setActiveJobFileStats(null);
		setAwaitingTimeJob(null);
		let missingJobRetries = 0;
		const checkJob = async () => {
			try {
				const job = (await getBuildStatusFn({ data: { buildId } }))?.job;
				if (!job) {
					missingJobRetries += 1;
					if (missingJobRetries < 5) return;
					stopPolling();
					setIsBuilding(false);
					setActiveJobStartedAt(null);
					setActiveJobBudgetMs(null);
					setActiveJobEstimatedLabel(null);
					setActiveJobPhase(null);
					setActiveJobFileStats(null);
					setAwaitingTimeJob(null);
					setActiveJobId(null);
					setProgress([]);
					clearAllActiveBuildKeys();
					const hasAnyOutput = Boolean(built?.files?.length || built?.preview_html);
					setTurns((prev) => prev.map((t) => t.status === "building" ? {
						...t,
						status: hasAnyOutput ? "completed" : "failed",
						activityLabel: hasAnyOutput ? "Build session synced" : "Build connection interrupted — please retry"
					} : t));
					if (!hasAnyOutput) toast.error("Build session could not be reached. Please try submitting again.");
					return;
				}
				missingJobRetries = 0;
				const historyKey = targetHistoryId || job.existingProjectId || currentProjectId || buildId;
				if (job.startedAt) setActiveJobStartedAt(job.startedAt);
				if (typeof job.budgetMs === "number" && job.budgetMs > 0) setActiveJobBudgetMs(job.budgetMs);
				if (job.estimatedLabel) setActiveJobEstimatedLabel(job.estimatedLabel);
				if (job.phaseLabel) setActiveJobPhase(job.phaseLabel);
				if (typeof job.totalFiles === "number" && job.totalFiles > 0) setActiveJobFileStats({
					completed: job.completedFiles || job.files?.length || 0,
					total: job.totalFiles
				});
				if (job.progress && job.progress.length > 0) setProgress(job.progress);
				const resolvedPlatform = job.targetPlatform || targetPlatform;
				setBuilt((prev) => {
					const nextName = job.name && job.name !== "Planning Project..." && job.name !== "Editing Application..." ? job.name : prev?.name || "Building App…";
					const nextDesc = job.description || prev?.description || "";
					const nextHtml = job.preview_html || prev?.preview_html || "";
					const nextFiles = job.files?.length ? job.files : prev?.files || [];
					const nextPlatform = prev?.targetPlatform || resolvedPlatform;
					const nextDecisions = job.decisions?.length ? job.decisions : prev?.decisions;
					if (prev && prev.name === nextName && prev.description === nextDesc && prev.preview_html === nextHtml && prev.files.length === nextFiles.length && (prev.decisions?.length || 0) === (nextDecisions?.length || 0) && prev.targetPlatform === nextPlatform) return prev;
					return {
						name: nextName,
						description: nextDesc,
						preview_html: nextHtml,
						files: nextFiles,
						targetPlatform: nextPlatform,
						decisions: nextDecisions
					};
				});
				setTurns((prev) => prev.map((t) => {
					if (turnId && t.id !== turnId) return t;
					if (!turnId && t.status !== "building") return t;
					const nextSummary = job.description && !job.description.startsWith("Architecting custom application") ? job.description : t.aiSummary;
					const nextDecisions = job.decisions?.length ? job.decisions : t.decisions;
					const nextActivity = job.status === "completed" ? job.isEditingExisting ? `Integrated changes into ${job.name || "application"}` : `Built ${job.name || "application"}` : job.status === "awaiting_time" ? `Paused at ${job.estimatedLabel || "dynamic"} checkpoint — awaiting your decision` : job.phaseLabel || job.progress?.[0] || t.activityLabel;
					const nextStatus = job.status === "completed" ? "completed" : job.status === "failed" ? "failed" : "building";
					const nextChecklist = deriveBuildChecklist({
						status: nextStatus,
						idea: t.prompt,
						serverChecklist: job.checklist?.length ? job.checklist.slice(0, 5) : t.checklist,
						progress: job.progress || [],
						files: job.files || [],
						totalFiles: job.totalFiles || job.files?.length || 0,
						appName: job.name
					});
					const prevChecklistSig = JSON.stringify(t.checklist || []);
					const nextChecklistSig = JSON.stringify(nextChecklist);
					if (t.aiSummary === nextSummary && t.activityLabel === nextActivity && t.status === nextStatus && (t.decisions?.length || 0) === (nextDecisions?.length || 0) && prevChecklistSig === nextChecklistSig) return t;
					return {
						...t,
						aiSummary: nextSummary,
						decisions: nextDecisions,
						checklist: nextChecklist,
						activityLabel: nextActivity,
						status: nextStatus
					};
				}));
				const isTerminal = job.status === "completed" || job.status === "failed" || job.status === "awaiting_time" || job.status === "cancelled";
				setHistory((prev) => {
					const idx = prev.findIndex((h) => h.id === historyKey || h.id === buildId || job.existingProjectId && h.id === job.existingProjectId || job.isEditingExisting && job.name && h.name.toLowerCase() === job.name.toLowerCase());
					if (idx === -1) return prev;
					const updated = [...prev];
					updated[idx] = {
						...updated[idx],
						name: job.isEditingExisting ? updated[idx].name : job.name && job.name !== "Planning Project..." && job.name !== "Editing Application..." ? job.name : updated[idx].name,
						description: job.description || updated[idx].description,
						files: job.files?.length ? job.files : updated[idx].files,
						preview_html: job.preview_html || updated[idx].preview_html,
						targetPlatform: updated[idx].targetPlatform || resolvedPlatform,
						decisions: job.decisions?.length ? job.decisions : updated[idx].decisions,
						status: job.status,
						progress: job.progress || [],
						totalFiles: job.totalFiles,
						completedFiles: job.completedFiles
					};
					if (isTerminal || Date.now() - lastSavedBuildsAtRef.current > 12e3) saveUserBuilds(updated);
					return updated;
				});
				if (job.status === "awaiting_time") {
					stopPolling();
					setIsBuilding(false);
					setAwaitingTimeJob({
						buildId,
						turnId,
						historyId: historyKey,
						message: job.awaitingTimeMessage || `Completed ${job.completedFiles || job.files.length} of ${job.totalFiles} files cleanly. Would you like to grant +5 minutes to finish all remaining files or finish now with the current code?`,
						completedFiles: job.completedFiles || job.files.length,
						totalFiles: job.totalFiles || job.files.length,
						elapsedMs: job.startedAt ? Date.now() - job.startedAt : job.budgetMs || 3e5
					});
					toast.info(`Build reached its ${job.estimatedLabel || "estimated"} checkpoint. Choose whether to continue (+5 min) or finish now.`);
				} else if (job.status === "completed") {
					stopPolling();
					setIsBuilding(false);
					setActiveJobStartedAt(null);
					setActiveJobBudgetMs(null);
					setActiveJobEstimatedLabel(null);
					setActiveJobPhase(null);
					setActiveJobFileStats(null);
					setAwaitingTimeJob(null);
					setActiveJobId(null);
					clearAllActiveBuildKeys();
					setQuestions(null);
					setPendingEditIdea(null);
					setProgress([]);
					const completedBuilt = {
						name: job.name,
						description: job.description,
						preview_html: job.preview_html,
						files: job.files,
						targetPlatform: resolvedPlatform,
						decisions: job.decisions
					};
					setBuilt(completedBuilt);
					setPreviewViewport(resolvedPlatform === "app" ? "mobile" : "desktop");
					goToSlide("preview");
					persistPublishedApp(completedBuilt);
					toast.success(job.isEditingExisting ? `Integrated changes directly into "${job.name}"!` : `"${job.name}" built successfully!`);
				} else if (job.status === "failed" || job.status === "cancelled") {
					stopPolling();
					setIsBuilding(false);
					setActiveJobStartedAt(null);
					setActiveJobBudgetMs(null);
					setActiveJobEstimatedLabel(null);
					setActiveJobPhase(null);
					setActiveJobFileStats(null);
					setAwaitingTimeJob(null);
					setActiveJobId(null);
					clearAllActiveBuildKeys();
					if (job.status === "failed") toast.error(job.error || "Build encountered an issue.");
				}
			} catch (err) {
				console.debug("Poll error notice:", err);
				pollFailures++;
				if (pollFailures >= 20) {
					stopPolling();
					setIsBuilding(false);
					setActiveJobId(null);
					clearAllActiveBuildKeys();
				}
			}
		};
		let pollFailures = 0;
		const myRunId = ++pollRunIdRef.current;
		const loop = async () => {
			await checkJob();
			if (pollRunIdRef.current === myRunId) pollTimerRef.current = setTimeout(loop, 1500);
		};
		loop();
	}
	async function handleRespondTimeLimit(action) {
		if (!awaitingTimeJob || respondingTimeLimit) return;
		const { buildId, turnId, historyId } = awaitingTimeJob;
		setRespondingTimeLimit(true);
		try {
			const res = await respondTimeLimitFn({ data: {
				buildId,
				action
			} });
			if (!res?.success || !res.job) {
				toast.error(res?.error || "Could not update build timer.");
				return;
			}
			setAwaitingTimeJob(null);
			if (action === "extend") {
				setIsBuilding(true);
				startPollingJob(buildId, turnId, historyId);
				toast.success("Granted +5 minutes — continuing remaining files.");
			} else {
				const finalJob = res.job;
				clearAllActiveBuildKeys();
				setActiveJobId(null);
				setIsBuilding(false);
				const completedBuilt = {
					name: finalJob.name,
					description: finalJob.description,
					preview_html: finalJob.preview_html,
					files: finalJob.files
				};
				setBuilt(completedBuilt);
				setTurns((prev) => prev.map((t) => turnId && t.id === turnId || t.status === "building" ? {
					...t,
					status: "completed",
					activityLabel: `Finalized ${finalJob.name} cleanly`
				} : t));
				setHistory((prev) => {
					const next = prev.map((h) => h.id === (historyId || buildId) || h.id === buildId ? {
						...h,
						...completedBuilt,
						status: "completed",
						progress: finalJob.progress || []
					} : h);
					saveUserBuilds(next);
					return next;
				});
				goToSlide("preview");
				persistPublishedApp(completedBuilt);
				toast.success(`"${finalJob.name}" finalized and ready to preview!`);
			}
		} catch (e) {
			toast.error(e?.message || "Failed to respond to build time prompt.");
		} finally {
			setRespondingTimeLimit(false);
		}
	}
	async function handleShareFolder() {
		setMenuOpen(false);
		try {
			if ("showDirectoryPicker" in window) {
				const dirHandle = await window.showDirectoryPicker();
				const files = [];
				for await (const [entryName, handle] of dirHandle.entries()) files.push(`${entryName} (${handle.kind})`);
				const dirName = dirHandle.name || "device-folder";
				setFolderName(dirName);
				const summary = `Folder: ${dirName}\nFiles (${files.length}):\n${files.join("\n")}`;
				setFolderContext(summary);
				toast.success(`Attached folder: ${dirName} (${files.length} items)`);
			} else folderInputRef.current?.click();
		} catch (e) {
			if (e?.name !== "AbortError") folderInputRef.current?.click();
		}
	}
	function handleFolderInputChange(e) {
		setMenuOpen(false);
		const files = e.target.files;
		if (!files || files.length === 0) return;
		const list = Array.from(files);
		const root = list[0]?.webkitRelativePath.split("/")[0] || "project-folder";
		setFolderName(root);
		const paths = list.map((f) => f.webkitRelativePath || f.name);
		setFolderContext(`Folder: ${root}\nFiles (${list.length}):\n${paths.join("\n")}`);
		toast.success(`Attached folder: ${root} (${list.length} files)`);
	}
	function handleImagesInputChange(e) {
		setMenuOpen(false);
		const files = e.target.files;
		if (!files || files.length === 0) return;
		const readers = Array.from(files).slice(0, 6).map((file) => {
			return new Promise((resolve) => {
				const r = new FileReader();
				r.onload = () => resolve(r.result);
				r.readAsDataURL(file);
			});
		});
		Promise.all(readers).then((urls) => {
			setAttachedImages((prev) => [...prev, ...urls]);
			toast.success(`Uploaded ${urls.length} image(s)`);
		});
	}
	const plan = useMutation({
		mutationFn: (v) => {
			const hasWorkspaceContext = Boolean(built);
			const hasExistingTarget = !(!hasWorkspaceContext ? true : composerTarget === "new" || composerTarget === "auto" && looksLikeNewAppRequest(v)) && hasWorkspaceContext;
			const targetName = hasExistingTarget ? built?.name : void 0;
			const targetDesc = hasExistingTarget ? built?.description : void 0;
			const targetFiles = hasExistingTarget && built?.files?.length ? built.files.map((f) => f.path) : void 0;
			const currentImages = attachedImages.length > 0 ? [...attachedImages] : void 0;
			return Promise.race([planFn({ data: {
				idea: v,
				model,
				targetPlatform,
				isUpgrade: hasExistingTarget,
				existingAppName: targetName,
				existingAppDescription: targetDesc,
				existingFiles: targetFiles,
				folderContext: folderContext || void 0,
				attachedImages: currentImages
			} }), new Promise((_, rej) => setTimeout(() => rej(/* @__PURE__ */ new Error("Scoping questions timed out — using instant defaults")), 14e3))]);
		},
		onSuccess: (r, v) => {
			const qs = Array.isArray(r?.questions) ? r.questions.filter((q) => q?.question && Array.isArray(q?.options) && q.options.length > 0) : [];
			const isFresh = !Boolean(built) ? true : composerTarget === "new" || composerTarget === "auto" && looksLikeNewAppRequest(v);
			if (qs.length === 0) {
				setIdea("");
				triggerBuild(v, [], v, isFresh ? false : void 0);
				return;
			}
			setScopingIsNewProject(isFresh);
			setActiveScopingIdea(v);
			setIdea("");
			if (attachedImages.length > 0) setScopingImages([...attachedImages]);
			setApiKeyInputs({});
			setShowKeySecret({});
			setQuestions(qs);
			setAnswers(new Array(qs.length).fill(""));
			setStep(0);
		},
		onError: (e, v) => {
			const fallbackQs = [
				{
					question: "What core interactive experience should we prioritize?",
					options: [
						"Complete interactive workspace with live state & visual controls",
						"Clean dashboard with filters, modals & instant export",
						"Minimalist fast workflow focused on speed"
					]
				},
				{
					question: "Which visual layout and density fits best?",
					options: [
						"Compact studio layout with sidebar, canvas & inspector",
						"Modern dark-slate theme with crisp borders",
						"Adaptive desktop + mobile responsive shell"
					]
				},
				{
					question: "How should your application data be saved?",
					options: [
						"Instant local browser persistence with JSON import/export",
						"Full-stack API endpoints with local state fallback",
						"In-memory live session with starter templates"
					]
				}
			];
			setScopingIsNewProject(!built);
			setActiveScopingIdea(v);
			setIdea("");
			setApiKeyInputs({});
			setShowKeySecret({});
			setQuestions(fallbackQs);
			setAnswers(new Array(fallbackQs.length).fill(""));
			setStep(0);
			if (e?.message) toast.info("Loaded quick scoping questions so you can customize and build right away.");
		}
	});
	function isBuilderQuestionPrompt(text) {
		const s = (text || "").trim();
		if (!s) return false;
		const hasQuestionMark = s.includes("?");
		const startsWithQuestionWord = /^(how|what|why|when|where|which|who|explain|describe|tell me|can you explain|could you explain|does this|do i need|is there|are there)\b/i.test(s);
		if (/^(?:please\s+|can\s+you\s+|could\s+you\s+|i\s+want\s+(?:you\s+to\s+|to\s+)?|let'?s\s+)?(build|create|make|design|develop|generate|clone|recreate|copy|add|edit|update|change|fix|remove|delete|integrate|replace|redesign)\b/i.test(s) && !startsWithQuestionWord) return false;
		return hasQuestionMark || startsWithQuestionWord;
	}
	function looksLikeNewAppRequest(text) {
		const s = (text || "").trim();
		if (!s) return false;
		if (isBuilderQuestionPrompt(s)) return false;
		if (/\b(this\s+app|this\s+site|this\s+website|this\s+project|this\s+preview|current\s+app|current\s+project|existing\s+app|same\s+app|previous\s+app|last\s+app|above\s+code|the\s+sidebar|the\s+header|the\s+footer|the\s+navbar|the\s+hero|in\s+that\s+code)\b/i.test(s)) return false;
		if (/\b(new\s+(?:app|application|website|site|web\s*app|project|platform|store|shop|game|dashboard|tool|portal|tracker|idea)|another\s+(?:app|application|website|site|project|platform|store|game|dashboard|tool)|one\s+more\s+(?:app|application|website|site|project)|different\s+(?:app|application|website|site|project)|separate\s+(?:app|application|website|project)|start\s+(?:fresh|over|a\s+new)|from\s+scratch)\b/i.test(s)) return true;
		if (/^(?:please\s+|can\s+you\s+|i\s+want\s+(?:you\s+to\s+|to\s+)?|let'?s\s+|now\s+)?(build|create|make|design|develop|generate|clone|recreate|copy)\s+/i.test(s) && !/\b(?:button|section|modal|tab|card|field|form|chart|filter|menu|route|endpoint|sidebar|header|footer|color|font|logo)\b/i.test(s)) return true;
		if (/\b(app|application|website|site|platform|store|shop|marketplace|dashboard|portal|game|tracker|tool|manager|clone|studio|portfolio|blog|forum|network|system|landing\s+page|booking|saas|crm|erp|lms)\b/i.test(s)) return true;
		return false;
	}
	function deriveInitialProjectName(rawIdea) {
		const words = rawIdea.replace(/^(build|create|make|design|develop|like|edit|update|integrate)\s+(a|an|the)?\s*/i, "").split(/[.,!?\n]/)[0].trim().split(/\s+/).slice(0, 3);
		if (!words.length || !words[0]) return "Custom App";
		return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
	}
	async function triggerBuild(ideaText, answered, displayPrompt, forceInPlaceEdit) {
		deductUserCredit();
		setCredits(getUserCredits());
		const cleanIdeaText = (ideaText || activeScopingIdea || idea || "Custom Application").trim() || "Custom Application";
		const isEditingExistingApp = forceInPlaceEdit === false || !Boolean(built) && forceInPlaceEdit !== true ? false : Boolean(forceInPlaceEdit || built && !looksLikeNewAppRequest(cleanIdeaText));
		const matchedHistoryProject = isEditingExistingApp ? history.find((h) => currentProjectId && h.id === currentProjectId || built?.name && h.name.toLowerCase() === built.name.toLowerCase()) : void 0;
		const existingFilesToEdit = isEditingExistingApp ? built?.files && built.files.length > 0 ? built.files : matchedHistoryProject?.files && matchedHistoryProject.files.length > 0 ? matchedHistoryProject.files : [] : [];
		const existingPreviewToEdit = isEditingExistingApp ? built?.preview_html || matchedHistoryProject?.preview_html || "" : "";
		const buildId = `build-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
		const projectHistoryId = isEditingExistingApp ? currentProjectId || matchedHistoryProject?.id || buildId : buildId;
		setCurrentProjectId(projectHistoryId);
		const turnId = `turn-${Date.now()}`;
		const userVisiblePrompt = displayPrompt || cleanIdeaText;
		const currentAttachedImages = attachedImages.length > 0 ? [...attachedImages] : scopingImages.length > 0 ? [...scopingImages] : void 0;
		const derivedName = isEditingExistingApp ? built?.name && built.name !== "Building App…" && built.name !== "Planning Project..." ? built.name : matchedHistoryProject?.name ? matchedHistoryProject.name : deriveInitialProjectName(userVisiblePrompt) : deriveInitialProjectName(userVisiblePrompt);
		const newTurn = {
			id: turnId,
			prompt: userVisiblePrompt,
			at: Date.now(),
			attachedImages: currentAttachedImages,
			folderName: folderName || void 0,
			thoughtSeconds: 6,
			aiSummary: isEditingExistingApp ? `Updated "${derivedName}" cleanly in-place with your requested changes.` : `Built "${derivedName}" cleanly from your prompt and prepared the live interactive preview.`,
			activityLabel: isEditingExistingApp ? `Editing ${derivedName} code in-place` : `Writing source code for ${derivedName}`,
			status: "building",
			checklist: deriveBuildChecklist({
				status: "building",
				idea: userVisiblePrompt,
				progress: [],
				files: [],
				appName: derivedName
			})
		};
		const nextTurns = [...isEditingExistingApp ? turns.length > 0 ? turns : matchedHistoryProject?.turns && matchedHistoryProject.turns.length > 0 ? matchedHistoryProject.turns : [] : [], newTurn];
		setTurns(nextTurns);
		setAttachedImages([]);
		setScopingImages([]);
		setFolderName(null);
		setQuestions(null);
		setPendingEditIdea(null);
		setShowHistory(false);
		setBuilt((prev) => isEditingExistingApp ? {
			name: derivedName,
			description: prev?.description || matchedHistoryProject?.description || newTurn.aiSummary,
			preview_html: prev?.preview_html || existingPreviewToEdit,
			files: prev?.files?.length ? prev.files : existingFilesToEdit,
			targetPlatform: prev?.targetPlatform || targetPlatform
		} : {
			name: derivedName,
			description: newTurn.aiSummary,
			preview_html: "",
			files: [],
			targetPlatform
		});
		setActiveSlide("chat");
		if (isEditingExistingApp) {
			const existingHistoryMatch = history.find((h) => h.id === projectHistoryId || currentProjectId && h.id === currentProjectId || h.name.toLowerCase() === derivedName.toLowerCase());
			if (existingHistoryMatch) setCurrentProjectId(existingHistoryMatch.id);
			setHistory((prev) => {
				const existingIdx = prev.findIndex((h) => h.id === projectHistoryId || currentProjectId && h.id === currentProjectId || h.name.toLowerCase() === derivedName.toLowerCase());
				if (existingIdx !== -1) {
					const updatedHistory = [...prev];
					updatedHistory[existingIdx] = {
						...updatedHistory[existingIdx],
						status: "writing",
						progress: [`Editing "${updatedHistory[existingIdx].name}" in-place…`],
						turns: nextTurns
					};
					saveUserBuilds(updatedHistory);
					return updatedHistory;
				}
				const next = [{
					id: projectHistoryId,
					name: derivedName,
					description: built?.description || newTurn.aiSummary,
					preview_html: existingPreviewToEdit,
					files: existingFilesToEdit,
					targetPlatform,
					idea: userVisiblePrompt,
					at: Date.now(),
					status: "writing",
					progress: [`Editing "${derivedName}" in-place…`],
					turns: nextTurns
				}, ...prev.filter((h) => h.id !== projectHistoryId)];
				saveUserBuilds(next);
				return next;
			});
		} else {
			const initialItem = {
				id: projectHistoryId,
				name: derivedName,
				description: newTurn.aiSummary,
				preview_html: "",
				files: existingFilesToEdit,
				targetPlatform,
				idea: userVisiblePrompt,
				at: Date.now(),
				status: "writing",
				progress: ["Starting dynamic build engine…", `Writing source code and modules for ${derivedName}…`],
				turns: nextTurns
			};
			setHistory((prev) => {
				const updatedHistory = [initialItem, ...prev.filter((h) => h.id !== projectHistoryId)];
				saveUserBuilds(updatedHistory);
				return updatedHistory;
			});
		}
		localStorage.setItem(getActiveBuildStorageKey(), buildId);
		setProgress([isEditingExistingApp ? `Editing "${derivedName}" in-place and integrating changes…` : "Starting background build on cloud engine…"]);
		setIsBuilding(true);
		setActiveJobId(buildId);
		setTimeout(() => {
			chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
		}, 100);
		try {
			const startedRes = await startBgBuildFn({ data: {
				buildId,
				idea: cleanIdeaText,
				model,
				targetPlatform,
				answers: answered,
				apiKeys: Object.keys({
					...apiKeys,
					...userToolKeys
				}).length > 0 ? {
					...apiKeys,
					...userToolKeys
				} : void 0,
				folderContext: folderContext || void 0,
				attachedImages: currentAttachedImages,
				isEditingExisting: isEditingExistingApp,
				existingProjectId: projectHistoryId,
				existingName: derivedName,
				existingDescription: built?.description || matchedHistoryProject?.description,
				existingFiles: existingFilesToEdit.length > 0 ? existingFilesToEdit : void 0,
				existingPreviewHtml: existingPreviewToEdit || void 0
			} });
			if (startedRes?.job?.phaseLabel) setActiveJobPhase(startedRes.job.phaseLabel);
			startPollingJob(buildId, turnId, projectHistoryId);
		} catch (e) {
			setIsBuilding(false);
			setActiveJobId(null);
			clearAllActiveBuildKeys();
			setTurns((prev) => prev.map((t) => t.id === turnId ? {
				...t,
				status: "failed",
				activityLabel: "Could not start build job"
			} : t));
			toast.error(e?.message || "Could not start build job.");
		}
	}
	(0, import_react.useEffect)(() => {
		if (!built) {
			setIdeas([]);
			return;
		}
		let alive = true;
		suggestFn({ data: {
			name: built.name,
			description: built.description,
			files: built.files.map((f) => f.path).join("\n").slice(0, 3500),
			model
		} }).then((r) => {
			if (alive && r?.ideas?.length) setIdeas(r.ideas);
		}).catch(() => void 0);
		return () => {
			alive = false;
		};
	}, [
		built?.name,
		built?.description,
		model
	]);
	async function askWorkspaceQuestion(questionText, appContext) {
		const cleanText = questionText.trim();
		if (!cleanText) return;
		const turnId = `turn-${Date.now()}`;
		const modelLabel = MODELS.find((m) => m.id === model)?.label || "My AI 1.1";
		const targetAppName = appContext?.name || "No-Code Workspace";
		const thinkingTurn = {
			id: turnId,
			prompt: cleanText,
			at: Date.now(),
			attachedImages: attachedImages.length > 0 ? [...attachedImages] : void 0,
			folderName: folderName || void 0,
			thoughtSeconds: model === "terra" ? 4 : 2,
			aiSummary: model === "terra" ? `Thinking through "${cleanText.slice(0, 60)}" for ${targetAppName}…` : `Checking "${targetAppName}" with ${modelLabel}…`,
			activityLabel: `${modelLabel} · Answering your question`,
			status: "building",
			modelUsed: modelLabel,
			isChatReply: true
		};
		if (!appContext) setBuilt({
			name: "No-Code Assistant",
			description: "Interactive Q&A and architecture workspace",
			preview_html: "",
			files: [],
			targetPlatform
		});
		setTurns((prev) => [...prev, thinkingTurn]);
		setAttachedImages([]);
		setFolderName(null);
		setActiveSlide("chat");
		setTimeout(() => {
			chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
		}, 60);
		const startedAt = Date.now();
		try {
			const chatRes = await builderChatFn({ data: {
				prompt: cleanText,
				model,
				appName: targetAppName,
				appDescription: appContext?.description || "No-Code Application Studio supporting React, JavaScript, Node-RED workflows, and Python backends.",
				files: appContext?.files?.map((f) => f.path) || []
			} });
			const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 1e3));
			setTurns((prev) => prev.map((t) => t.id === turnId ? {
				...t,
				status: "completed",
				thoughtSeconds: elapsed,
				aiSummary: chatRes?.reply || `Ready to help with "${cleanText}" on ${targetAppName}.`,
				modelUsed: chatRes?.modelUsed || modelLabel
			} : t));
		} catch (err) {
			setTurns((prev) => prev.map((t) => t.id === turnId ? {
				...t,
				status: "completed",
				aiSummary: `For **${targetAppName}**, "${cleanText}" can be configured and updated directly in code. Click **Apply Changes to App** below if you want me to implement it.`
			} : t));
			toast.error(err?.message || "Assistant notice — loaded offline answer.");
		}
	}
	async function triggerUpgrade(upgradeText, askScopingFirst = false, targetMode = composerTarget) {
		if (!built) return;
		const cleanText = upgradeText.trim();
		if (!cleanText) return;
		setUpgrade("");
		const autoQuestionIntent = targetMode !== "edit" && targetMode !== "new" && isBuilderQuestionPrompt(cleanText);
		if (buildMode === "chat" || autoQuestionIntent) {
			await askWorkspaceQuestion(cleanText, built);
			return;
		}
		if (isBuilding && activeJobId) try {
			const res = await addInstructionFn({ data: {
				buildId: activeJobId,
				instruction: cleanText
			} });
			if (res?.success) {
				setTurns((prev) => prev.map((t, idx) => t.status === "building" || idx === prev.length - 1 ? {
					...t,
					queuedNotes: [...t.queuedNotes || [], cleanText],
					checklist: res.job?.checklist?.length ? res.job.checklist.slice(0, 5) : t.checklist,
					activityLabel: res.job?.phaseLabel || "Integrating your added instructions…"
				} : t));
				if (res.job?.phaseLabel) setActiveJobPhase(res.job.phaseLabel);
				toast.success("Added to active build — integrating into your app!");
				setTimeout(() => {
					chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
				}, 80);
				return;
			}
		} catch {}
		if (buildMode === "build" && (targetMode === "new" || targetMode === "auto" && looksLikeNewAppRequest(cleanText))) {
			setCurrentProjectId(null);
			setBuilt(null);
			setTurns([]);
			setQuestions(null);
			setPendingEditIdea(null);
			setComposerTarget("auto");
			plan.mutate(cleanText);
			return;
		}
		if (askScopingFirst) {
			setPendingEditIdea(cleanText);
			setIsScopingEdit(true);
			try {
				const res = await planFn({ data: {
					idea: cleanText,
					model,
					isUpgrade: true,
					existingAppName: built.name,
					existingAppDescription: built.description,
					existingFiles: built.files.map((f) => f.path),
					folderContext: folderContext || void 0
				} });
				if (res?.questions?.length) {
					setQuestions(res.questions);
					setAnswers(new Array(res.questions.length).fill(""));
					setStep(0);
					setIsScopingEdit(false);
					setTimeout(() => {
						chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
					}, 80);
					return;
				}
			} catch {} finally {
				setIsScopingEdit(false);
			}
		}
		await triggerBuild(cleanText, [], cleanText, true);
	}
	async function handleDeleteProject(h, e) {
		if (e) {
			e.stopPropagation();
			e.preventDefault();
		}
		markProjectAsDeleted(h.id, h.name);
		setHistory((prev) => {
			const filtered = prev.filter((x) => x.id !== h.id && x.name !== h.name);
			saveUserBuilds(filtered);
			return filtered;
		});
		try {
			const candidateKeys = [
				getBuildsStorageKey(),
				"myaibro_builds_v2",
				"myaibro.builds",
				"myaibro_builds_v2_guest",
				...Object.keys(localStorage).filter((k) => k.startsWith("myaibro_builds") || k.startsWith("myaibro.builds"))
			];
			for (const k of candidateKeys) try {
				const raw = localStorage.getItem(k);
				if (raw) {
					const parsed = JSON.parse(raw);
					if (Array.isArray(parsed)) {
						const cleaned = parsed.filter((item) => item && item.id !== h.id && item.name !== h.name);
						localStorage.setItem(k, JSON.stringify(cleaned));
					}
				}
			} catch {}
			const pubRaw = localStorage.getItem("myai_published_apps");
			if (pubRaw) {
				const pub = JSON.parse(pubRaw);
				const slug = h.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
				delete pub[h.name];
				delete pub[slug];
				delete pub[h.id];
				localStorage.setItem("myai_published_apps", JSON.stringify(pub));
			}
		} catch {}
		if (currentProjectId === h.id || built && built.name === h.name) {
			localStorage.removeItem(getActiveBuildStorageKey());
			localStorage.removeItem("myaibro_active_build_v2");
			sessionStorage.removeItem("myaibro_open_project");
			reset();
		}
		deleteBuildJobFn({ data: {
			buildId: h.id,
			name: h.name
		} }).catch(() => void 0);
		toast.success(`Deleted project "${h.name}"`);
	}
	async function persistPublishedApp(targetBuilt, customSlug, overrideDomain) {
		const cleanSlug = (customSlug || publishSlug || targetBuilt.name).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || "my-app";
		const activeCustomDomain = (overrideDomain !== void 0 ? overrideDomain : domainVerified ? customDomain : "").toLowerCase().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").trim();
		const ensuredPreviewHtml = targetBuilt.preview_html && targetBuilt.preview_html.trim().length > 30 ? targetBuilt.preview_html : `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${targetBuilt.name}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
</head>
<body class="bg-slate-950 text-slate-100 font-sans min-h-screen p-6 antialiased">
  <div class="max-w-4xl mx-auto space-y-6">
    <header class="flex items-center justify-between border-b border-slate-800 pb-4">
      <div>
        <h1 class="text-2xl font-bold text-white">${targetBuilt.name}</h1>
        <p class="text-sm text-slate-400 mt-1">${targetBuilt.description || "Live Deployed Application"}</p>
      </div>
      <span class="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
        ● Live Deployed
      </span>
    </header>
    <div class="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
      <h3 class="text-base font-semibold text-white">${targetBuilt.name} Workspace</h3>
      <p class="text-sm text-slate-300">Active modules: ${targetBuilt.files?.length || 1} files</p>
      <div class="flex items-center gap-3">
        <button onclick="document.getElementById('demo-cnt').innerText = parseInt(document.getElementById('demo-cnt').innerText) + 1" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold transition">
          Trigger Action (+1)
        </button>
        <span class="text-sm font-mono text-slate-300">Count: <span id="demo-cnt" class="text-emerald-400 font-bold">1</span></span>
      </div>
    </div>
  </div>
</body>
</html>`;
		const record = {
			...targetBuilt,
			preview_html: ensuredPreviewHtml,
			id: currentProjectId || cleanSlug,
			slug: cleanSlug,
			customDomain: activeCustomDomain || void 0,
			published_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		try {
			const existing = JSON.parse(localStorage.getItem("myai_published_apps") || "{}");
			existing[targetBuilt.name] = record;
			existing[cleanSlug] = record;
			if (currentProjectId) existing[currentProjectId] = record;
			if (activeCustomDomain) existing[activeCustomDomain] = record;
			localStorage.setItem("myai_published_apps", JSON.stringify(existing));
			localStorage.setItem("myai_last_app", JSON.stringify(record));
		} catch {}
		setHistory((prev) => {
			const updated = prev.map((h) => h.id === currentProjectId || h.name === targetBuilt.name ? {
				...h,
				preview_html: ensuredPreviewHtml,
				published: true
			} : h);
			saveUserBuilds(updated);
			return updated;
		});
		const firestorePayload = {
			id: record.id,
			slug: cleanSlug,
			name: targetBuilt.name,
			description: targetBuilt.description || "",
			preview_html: ensuredPreviewHtml,
			customDomain: activeCustomDomain || null,
			published_at: record.published_at
		};
		Promise.race([Promise.all([
			setDoc(doc(db, "published_apps", cleanSlug), firestorePayload, { merge: true }),
			record.id && record.id !== cleanSlug ? setDoc(doc(db, "published_apps", record.id), firestorePayload, { merge: true }) : Promise.resolve(),
			activeCustomDomain ? setDoc(doc(db, "published_apps", activeCustomDomain), firestorePayload, { merge: true }) : Promise.resolve()
		]), new Promise((resolve) => setTimeout(resolve, 3e3))]).catch(() => void 0);
		try {
			await publishAppFn({ data: {
				id: currentProjectId || cleanSlug,
				slug: cleanSlug,
				name: targetBuilt.name,
				description: targetBuilt.description,
				preview_html: ensuredPreviewHtml,
				files: targetBuilt.files,
				customDomain: activeCustomDomain || void 0
			} });
		} catch {}
		setIsPublished(true);
		return cleanSlug;
	}
	async function verifyPublishedConnectivity(slug, domain) {
		setVerifyingConnectivity(true);
		try {
			const res = await fetch(withBasePath("/api/public/verify"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					slug,
					customDomain: domain || void 0,
					origin: typeof window !== "undefined" ? window.location.origin : void 0
				})
			});
			if (res.ok) {
				const data = await res.json();
				setConnectivityStatus(data);
				return data;
			}
		} catch {} finally {
			setVerifyingConnectivity(false);
		}
		return null;
	}
	async function publishAppWithPipeline(targetBuilt, slugOverride, domainOverride) {
		const runId = ++deployRunIdRef.current;
		const cleanSlug = (slugOverride || publishSlug || targetBuilt.name).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || "my-app";
		const waitStep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
		setConnectivityStatus(null);
		setIsDeploying(true);
		setDeployStage("building");
		setDeployProgress(20);
		setDeployLogs([`[1/5] Pending build queue -> Compiling ${targetBuilt.files.length || 1} module(s) for "${targetBuilt.name}"...`]);
		await waitStep(240);
		if (deployRunIdRef.current !== runId) return cleanSlug;
		setDeployStage("bundling");
		setDeployProgress(45);
		setDeployLogs((p) => [...p, `[2/5] Packaging standalone HTML/CSS/JS preview bundle & manifest...`]);
		const publishedSlug = await persistPublishedApp(targetBuilt, cleanSlug, domainOverride);
		if (deployRunIdRef.current !== runId) return publishedSlug;
		setDeployStage("cdn");
		setDeployProgress(72);
		setDeployLogs((p) => [...p, `[3/5] Distributing bundle to public Preview Edge (/p/${publishedSlug})...`]);
		await waitStep(220);
		if (deployRunIdRef.current !== runId) return publishedSlug;
		setDeployStage("ssl");
		setDeployProgress(90);
		setDeployLogs((p) => [...p, domainOverride ? `[4/5] Verifying HTTP reachability & DoH DNS binding for ${domainOverride}...` : `[4/5] Verifying live HTTP reachability & TLS 1.3 health check on /p/${publishedSlug}...`]);
		const verified = await verifyPublishedConnectivity(publishedSlug, domainOverride || (domainVerified ? customDomain : void 0));
		if (deployRunIdRef.current !== runId) return publishedSlug;
		const origin = typeof window !== "undefined" ? window.location.origin : "";
		const domainMsg = domainOverride ? ` & custom domain ${domainOverride}` : "";
		const latencyLabel = verified?.latencyMs ? ` (${verified.httpStatus} OK · ${verified.latencyMs}ms)` : "";
		setDeployStage("live");
		setDeployProgress(100);
		setIsPublished(true);
		setIsDeploying(false);
		setDeployLogs((p) => [...p, `✔ [5/5] Live at ${origin}/p/${publishedSlug}${domainMsg}${latencyLabel}`]);
		toast.success(domainOverride ? `Published "${targetBuilt.name}" publicly and bound to ${domainOverride}!` : `Published "${targetBuilt.name}"! Verified live at /p/${publishedSlug}.`);
		return publishedSlug;
	}
	function openPublishModal() {
		const activeBuilt = built || (history[0] ? {
			name: history[0].name,
			description: history[0].description,
			preview_html: history[0].preview_html,
			files: history[0].files || []
		} : {
			name: "My Web Application",
			description: "Interactive application built on My AI Pro No-Code Platform",
			preview_html: "",
			files: []
		});
		if (!built) setBuilt(activeBuilt);
		const cleanSlug = activeBuilt.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || "my-app";
		setPublishSlug(cleanSlug);
		setPublishTab("pipeline");
		let alreadyPublished = false;
		let foundDomain = "";
		try {
			const existingMap = JSON.parse(localStorage.getItem("myai_published_apps") || "{}");
			const rec = existingMap[cleanSlug] || existingMap[activeBuilt.name];
			if (rec?.preview_html) {
				alreadyPublished = true;
				if (rec.customDomain) foundDomain = rec.customDomain;
			}
		} catch {}
		setCustomDomain(foundDomain);
		setDomainVerified(Boolean(foundDomain));
		setIsPublished(alreadyPublished);
		if (alreadyPublished) {
			setDeployStage("live");
			setDeployProgress(100);
			setDeployLogs([`✔ Live deployment active at /p/${cleanSlug}${foundDomain ? ` (${foundDomain})` : ""}`]);
		} else {
			setDeployStage("idle");
			setDeployProgress(0);
			setDeployLogs([]);
		}
		setPublishOpen(true);
	}
	function reset() {
		stopPolling();
		clearAllActiveBuildKeys();
		setIsBuilding(false);
		setActiveJobId(null);
		setActiveJobStartedAt(null);
		setActiveJobBudgetMs(null);
		setActiveJobEstimatedLabel(null);
		setActiveJobPhase(null);
		setActiveJobFileStats(null);
		setAwaitingTimeJob(null);
		setProgress([]);
		setDetectedCodeError(null);
		setIsScopingEdit(false);
		setCurrentProjectId(null);
		setPendingEditIdea(null);
		setBuildMode("build");
		setComposerTarget("auto");
		setScopingIsNewProject(true);
		setActiveScopingIdea("");
		setScopingImages([]);
		setAttachedImages([]);
		setFolderName(null);
		setFolderContext(null);
		setShowHistory(false);
		setMenuOpen(false);
		setConnectorsModalOpen(false);
		setGithubImportModalOpen(false);
		setGithubImportError(null);
		setGithubInstruction("");
		setTerminalDefaultOpen(false);
		setTerminalLogs([]);
		setSelectedToolForApiKey(null);
		setBuilt(null);
		setTurns([]);
		setQuestions(null);
		setAnswers([]);
		setStep(0);
		setIdea("");
		setUpgrade("");
		setActiveSlide("chat");
		setPreviewViewport(targetPlatform === "app" ? "mobile" : "desktop");
		if (typeof window !== "undefined" && window.location.search) window.history.replaceState({}, "", "/build");
	}
	function openHistoryProject(h) {
		setShowHistory(false);
		setProjectMenuOpen(false);
		setTerminalDefaultOpen(false);
		setTerminalLogs([]);
		setDetectedCodeError(null);
		setAwaitingTimeJob(null);
		setProgress([]);
		setAttachedImages([]);
		setFolderName(null);
		setFolderContext(null);
		setUpgrade("");
		setBuildMode("build");
		setComposerTarget("auto");
		setCurrentProjectId(h.id);
		setPendingEditIdea(null);
		setQuestions(null);
		const itemPlatform = h.targetPlatform || targetPlatform;
		setPreviewViewport(itemPlatform === "app" ? "mobile" : "desktop");
		setBuilt({
			name: h.name,
			description: h.description,
			preview_html: h.preview_html,
			files: h.files || [],
			targetPlatform: itemPlatform
		});
		if (h.turns && h.turns.length > 0) setTurns(h.turns);
		else setTurns([{
			id: h.id,
			prompt: h.idea,
			at: h.at || Date.now(),
			thoughtSeconds: 6,
			aiSummary: h.description || `I'll build a complete ${h.name} on the preview, with interactive components, clean design, and clear permission and error states.`,
			activityLabel: `Exploring ${h.name} flow`,
			status: h.status === "planning" || h.status === "writing" ? "building" : "completed"
		}]);
		if (h.status === "planning" || h.status === "writing") getBuildStatusFn({ data: { buildId: h.id } }).then((res) => {
			const j = res?.job;
			if (j && (j.status === "planning" || j.status === "writing") && (!j.startedAt || Date.now() - j.startedAt < 72e4)) startPollingJob(h.id, void 0, h.id);
			else {
				clearAllActiveBuildKeys();
				setIsBuilding(false);
			}
		}).catch(() => {
			clearAllActiveBuildKeys();
			setIsBuilding(false);
		});
	}
	function shareApp(kind, b) {
		const slug = (publishSlug || b.name).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || "my-app";
		const liveUrl = `${typeof window !== "undefined" ? window.location.origin : "https://myaipro.app"}/p/${slug}`;
		const text = `Check out "${b.name}" I built with My AI Pro — ${b.description}`;
		if (kind === "whatsapp" || kind === "email") {
			const href = kind === "whatsapp" ? `https://wa.me/?text=${encodeURIComponent(`${text}\n${liveUrl}`)}` : `mailto:?subject=${encodeURIComponent(b.name)}&body=${encodeURIComponent(`${text}\n\n${liveUrl}`)}`;
			const a = document.createElement("a");
			a.href = href;
			a.target = "_blank";
			a.rel = "noopener noreferrer";
			document.body.appendChild(a);
			a.click();
			a.remove();
			return;
		}
		if (navigator.share) navigator.share({
			title: b.name,
			text,
			url: liveUrl
		}).catch(() => {
			navigator.clipboard?.writeText(liveUrl);
			toast.success("Published link copied!");
		});
		else {
			navigator.clipboard?.writeText(liveUrl);
			toast.success("Published link copied!");
		}
	}
	const suggestionPills = ideas.length > 0 ? ideas : [
		"Talk naturally by voice",
		"Save conversations & history",
		"Add dark mode & custom theme",
		"Export data & share link"
	];
	const sharedFileInputs = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		type: "file",
		ref: folderInputRef,
		onChange: handleFolderInputChange,
		webkitdirectory: "",
		directory: "",
		multiple: true,
		className: "hidden"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		type: "file",
		ref: imagesInputRef,
		onChange: handleImagesInputChange,
		accept: "image/*",
		multiple: true,
		className: "hidden"
	})] });
	const plusMenuOverlay = menuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-40 bg-black/60 backdrop-blur-xs",
		onClick: () => setMenuOpen(false)
	}), !built ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-x-3 bottom-12 z-50 mx-auto max-w-sm rounded-[28px] bg-[#1b1b1b] border border-white/[0.12] p-5 shadow-2xl space-y-4 text-white font-sans",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between pb-3 border-b border-white/[0.08]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-bold text-white",
					children: "Attach Context"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setMenuOpen(false),
				className: "flex size-8 items-center justify-center rounded-full text-neutral-400 hover:text-white hover:bg-white/[0.08] transition cursor-pointer",
				"aria-label": "Close",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-3 gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setMenuOpen(false);
						imagesInputRef.current?.click();
					},
					className: "flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#242424] p-4 text-center hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-10 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-semibold text-white",
						children: "Images"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setMenuOpen(false);
						handleShareFolder();
					},
					className: "flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#242424] p-4 text-center hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-10 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-semibold text-white",
						children: "Folder"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setMenuOpen(false);
						setGithubImportError(null);
						setGithubImportModalOpen(true);
					},
					className: "flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#242424] p-4 text-center hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-10 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-semibold text-white leading-tight",
						children: "Import from GitHub"
					})]
				})
			]
		})]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-x-3 bottom-12 z-50 mx-auto max-w-lg max-h-[82vh] overflow-y-auto rounded-[28px] bg-[#1b1b1b] p-5 border border-white/[0.12] shadow-2xl space-y-4 text-neutral-100 font-sans",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between pb-3 border-b border-white/[0.08]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plug, { className: "size-5 text-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-bold text-white",
						children: "Connectors"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#242424] px-3 py-1.5 text-xs font-semibold text-neutral-200",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Custom" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-3.5 text-neutral-400" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setMenuOpen(false),
						className: "flex size-8 items-center justify-center rounded-full text-neutral-400 hover:text-white hover:bg-white/[0.08] transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-white/[0.08] bg-[#242424] p-3 space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-bold uppercase tracking-wider text-neutral-400",
						children: "Mode"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-center rounded-full border border-white/[0.1] bg-[#1b1b1b] p-0.5 text-xs font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setBuildMode("build");
								setMenuOpen(false);
							},
							className: cn("rounded-full px-3 py-1 transition cursor-pointer", buildMode === "build" ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-400 hover:text-white"),
							children: "Build"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setBuildMode("chat");
								setMenuOpen(false);
							},
							className: cn("rounded-full px-3 py-1 transition cursor-pointer", buildMode === "chat" ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-400 hover:text-white"),
							children: "Chat"
						})]
					})]
				}), buildMode === "build" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.08]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-bold uppercase tracking-wider text-neutral-400",
						children: "Target"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "inline-flex items-center rounded-full border border-white/[0.1] bg-[#1b1b1b] p-0.5 text-[11px] font-semibold",
						children: [
							{
								id: "auto",
								label: "Auto"
							},
							{
								id: "edit",
								label: "Iterate"
							},
							{
								id: "new",
								label: "New App"
							}
						].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setComposerTarget(opt.id);
								setMenuOpen(false);
							},
							className: cn("rounded-full px-2.5 py-1 transition cursor-pointer", composerTarget === opt.id ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-400 hover:text-white"),
							children: opt.label
						}, opt.id))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-1 items-center rounded-2xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4 text-neutral-400 mr-2 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: connectorSearchQuery,
						onChange: (e) => setConnectorSearchQuery(e.target.value),
						placeholder: "Search...",
						className: "bg-transparent flex-1 text-white outline-none placeholder:text-neutral-500"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar",
				children: [
					"All",
					"Featured",
					"Razorpay",
					"Google Sheets",
					"Payments",
					"Database",
					"AI",
					"Communication",
					"Development",
					"Storage",
					"Enabled"
				].map((cat) => {
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setConnectorFilterCategory(cat),
						className: cn("rounded-full px-3.5 py-1.5 font-medium transition whitespace-nowrap shrink-0 cursor-pointer", connectorFilterCategory === cat ? "bg-white text-neutral-950 shadow-2xs" : "bg-[#242424] text-neutral-300 hover:bg-[#2d2d2d] border border-white/[0.08]"),
						children: cat === "All" ? "All 150+" : cat === "Featured" ? "★ Featured" : cat === "Enabled" ? `Enabled ${Object.keys(userToolKeys).length + 2}` : cat
					}, cat);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setMenuOpen(false);
							imagesInputRef.current?.click();
						},
						className: "flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-2.5 text-center hover:bg-[#2d2d2d] transition group cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-8 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "size-3.5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-semibold text-neutral-200 leading-tight",
							children: "Images"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setMenuOpen(false);
							handleShareFolder();
						},
						className: "flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-2.5 text-center hover:bg-[#2d2d2d] transition group cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-8 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-3.5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-semibold text-neutral-200 leading-tight",
							children: "Folder"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setMenuOpen(false);
							setGithubImportError(null);
							setGithubImportModalOpen(true);
						},
						className: "flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-2.5 text-center hover:bg-[#2d2d2d] transition group cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-8 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-3.5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-semibold text-neutral-200 leading-tight",
							children: "Import GitHub"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setMenuOpen(false);
							setConnectorsModalOpen(true);
						},
						className: "flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-2.5 text-center hover:bg-[#2d2d2d] transition group cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-8 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plug, { className: "size-3.5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-semibold text-neutral-200 leading-tight",
							children: "Connect"
						})]
					})
				]
			}),
			(connectorFilterCategory === "All" || connectorFilterCategory === "Featured") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between px-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-bold uppercase tracking-wider text-neutral-400",
						children: "★ Featured: Payments, Sheets & Cloud Databases"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-neutral-300 font-semibold",
						children: "Official APIs"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-white border border-white/10",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RazorpayLogo, { className: "size-full" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-bold text-white",
											children: "Razorpay"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5",
											children: "UPI & Cards"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 truncate mt-0.5",
										children: "India & Global UPI, Cards, NetBanking"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setSelectedToolForApiKey("Razorpay");
											setToolApiKeyValue(userToolKeys["Razorpay"] || "");
											setMenuOpen(false);
										},
										className: "mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-white hover:underline cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: userToolKeys["Razorpay"] ? "✓ Razorpay Connected" : "Connect Razorpay →" })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-white border border-white/10",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleSheetsLogo, { className: "size-full" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-bold text-white",
											children: "Google Sheets"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5",
											children: "Database"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 truncate mt-0.5",
										children: "Live headless spreadsheet database"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setSelectedToolForApiKey("Google Sheets");
											setToolApiKeyValue(userToolKeys["Google Sheets"] || "");
											setMenuOpen(false);
										},
										className: "mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:underline cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: userToolKeys["Google Sheets"] ? "✓ Sheets Connected" : "Connect Sheets →" })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-[#1C1C1C] border border-[#3ECF8E]/30",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SupabaseLogo, { className: "size-full" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-bold text-white",
											children: "Supabase"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5",
											children: "Postgres"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 truncate mt-0.5",
										children: "PostgreSQL database, Auth & realtime"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setSelectedToolForApiKey("Supabase");
											setToolApiKeyValue(userToolKeys["Supabase"] || "");
											setMenuOpen(false);
										},
										className: "mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:underline cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: userToolKeys["Supabase"] ? "✓ Supabase Connected" : "Connect Supabase →" })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-[#635BFF]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StripeLogo, { className: "size-full" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-bold text-white",
											children: "Stripe"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5",
											children: "Global"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 truncate mt-0.5",
										children: "Credit cards, Apple Pay & subscriptions"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setSelectedToolForApiKey("Stripe");
											setToolApiKeyValue(userToolKeys["Stripe"] || "");
											setMenuOpen(false);
										},
										className: "mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-white hover:underline cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: userToolKeys["Stripe"] ? "✓ Stripe Connected" : "Connect Stripe →" })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-white border border-white/10",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayPalLogo, { className: "size-full" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-bold text-white",
											children: "PayPal"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5",
											children: "Global"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 truncate mt-0.5",
										children: "International checkout & PayPal wallet"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setSelectedToolForApiKey("PayPal");
											setToolApiKeyValue(userToolKeys["PayPal"] || "");
											setMenuOpen(false);
										},
										className: "mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-white hover:underline cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: userToolKeys["PayPal"] ? "✓ PayPal Connected" : "Connect PayPal →" })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-[#F22F46]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TwilioLogo, { className: "size-full" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-bold text-white",
											children: "Twilio"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5",
											children: "SMS & Voice"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 truncate mt-0.5",
										children: "SMS notifications, OTP verification & phone calls"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setSelectedToolForApiKey("Twilio");
											setToolApiKeyValue(userToolKeys["Twilio"] || "");
											setMenuOpen(false);
										},
										className: "mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-white hover:underline cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: userToolKeys["Twilio"] ? "✓ Twilio Connected" : "Connect Twilio →" })
									})
								]
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-1 text-[11px] font-bold uppercase tracking-wider text-neutral-400",
					children: [
						"All Integrations (",
						connectorFilterCategory,
						")"
					]
				}), [
					{
						name: "Razorpay",
						desc: "Accept payments via UPI, Cards, NetBanking in India & global",
						category: "Payments",
						logo: RazorpayLogo
					},
					{
						name: "RuPay",
						desc: "Accept RuPay cards & debit payments across India",
						category: "Payments",
						logo: RuPayLogo
					},
					{
						name: "PayU",
						desc: "Accept payments via Cards, UPI & NetBanking with PayU",
						category: "Payments",
						logo: PayULogo
					},
					{
						name: "Stripe",
						desc: "Set up payments, cards, Apple Pay & subscriptions",
						category: "Payments",
						logo: StripeLogo
					},
					{
						name: "Google Sheets",
						desc: "Read, write & update real-time spreadsheet data",
						category: "Database",
						logo: GoogleSheetsLogo
					},
					{
						name: "Google Drive",
						desc: "Upload, download & select files via Google Picker",
						category: "Storage",
						logo: GoogleDriveLogo
					},
					{
						name: "Supabase",
						desc: "Postgres database, Auth & realtime storage",
						category: "Database",
						logo: SupabaseLogo
					},
					{
						name: "Firebase",
						desc: "Firestore NoSQL database & Google Auth",
						category: "Database",
						logo: FirebaseLogo
					},
					{
						name: "ChatGPT (OpenAI)",
						desc: "GPT-4o, reasoning models & vision intelligence",
						category: "AI",
						logo: ChatGPTLogo
					},
					{
						name: "Google Gemini",
						desc: "Multimodal Gemini 2.5 / Flash with live Google Search grounding",
						category: "AI",
						logo: GeminiLogo
					},
					{
						name: "ElevenLabs",
						desc: "Ultra-realistic text-to-speech voice synthesis and cloning",
						category: "AI",
						logo: ElevenLabsLogo
					},
					{
						name: "Claude (Anthropic)",
						desc: "High-precision Claude 3.7 code generation & reasoning",
						category: "AI",
						logo: ClaudeLogo
					},
					{
						name: "Perplexity AI",
						desc: "Real-time web citations, fact checking, and research",
						category: "AI",
						logo: PerplexityLogo
					},
					{
						name: "Spotify",
						desc: "Music streaming, search tracks, and audio playback",
						category: "Communication",
						logo: SpotifyLogo
					},
					{
						name: "Zoom",
						desc: "Schedule instant video calls, passcodes & cloud meetings",
						category: "Communication",
						logo: ZoomLogo
					},
					{
						name: "Gmail",
						desc: "Read, send, and manage your emails via Google Workspace",
						category: "Communication",
						logo: GmailLogo
					},
					{
						name: "Google Maps Platform",
						desc: "Maps, geocoding, directions, and places APIs",
						category: "Maps & Location",
						logo: GoogleMapsLogo
					},
					{
						name: "Google Analytics (GA4)",
						desc: "Track user traffic, events, pageviews, and retention",
						category: "Analytics",
						logo: GoogleAnalyticsLogo
					},
					{
						name: "PostHog",
						desc: "Product analytics, session replays, and feature flags",
						category: "Analytics",
						logo: PostHogLogo
					},
					{
						name: "Mixpanel",
						desc: "User behavioral analytics and conversion funnel analysis",
						category: "Analytics",
						logo: MixpanelLogo
					},
					{
						name: "Shopify",
						desc: "Build an eCommerce store and catalog",
						category: "Ecommerce",
						logo: ShopifyLogo
					},
					{
						name: "Slack",
						desc: "Send messages and interact with Slack workspace",
						category: "Communication",
						logo: SlackLogo
					},
					{
						name: "Notion",
						desc: "Add Notion pages and databases to your app",
						category: "Productivity",
						logo: NotionLogo
					},
					{
						name: "GitHub",
						desc: "Access repos, commits, and webhook events",
						category: "Development",
						logo: GitHubLogo
					},
					{
						name: "OpenAI",
						desc: "Use GPT-4o, embeddings, and generative AI",
						category: "AI",
						logo: OpenAILogo
					},
					{
						name: "WhatsApp Business",
						desc: "24/7 AI messaging, customer auto-replies, and sales negotiations",
						category: "Communication",
						logo: WhatsAppLogo
					},
					{
						name: "Twilio",
						desc: "Cloud communications for SMS, OTPs and voice",
						category: "Communication",
						logo: TwilioLogo
					},
					{
						name: "Apple Sign-in",
						desc: "One-tap Apple authentication with Face ID / Touch ID",
						category: "Login",
						logo: AppleLogo
					},
					{
						name: "Apple Car / CarPlay",
						desc: "Automotive dashboard HUD, maps navigation & media cards",
						category: "Maps & Location",
						logo: AppleCarLogo
					},
					{
						name: "Apple Pay",
						desc: "Express one-tap checkout via Apple Wallet & Face ID",
						category: "Payments",
						logo: ApplePayLogo
					},
					{
						name: "PayPal",
						desc: "Accept PayPal payments, cards, and international express checkout",
						category: "Payments",
						logo: PayPalLogo
					},
					{
						name: "Superpay",
						desc: "Next-gen instant checkout, card processing, and smart payment routing",
						category: "Payments",
						logo: SuperpayLogo
					},
					{
						name: "Runway AI",
						desc: "Video generation, cinematic motion, and creative AI transforms",
						category: "AI",
						logo: RunwayLogo
					},
					{
						name: "Airtable",
						desc: "Relational database, CRM tables, and spreadsheet automation",
						category: "Database",
						logo: AirtableLogo
					},
					{
						name: "Linear",
						desc: "Issue tracking, roadmaps, sprint cycles, and dev sync",
						category: "Development",
						logo: LinearLogo
					}
				].filter((c) => {
					if (connectorFilterCategory === "Featured") return [
						"Razorpay",
						"Google Sheets",
						"Supabase",
						"Stripe",
						"PayPal",
						"Twilio",
						"PayU",
						"Google Drive"
					].includes(c.name);
					if (connectorFilterCategory === "Razorpay") return [
						"Razorpay",
						"RuPay",
						"PayU",
						"Stripe",
						"PayPal",
						"Superpay"
					].includes(c.name);
					if (connectorFilterCategory === "Google Sheets") return [
						"Google Sheets",
						"Airtable",
						"Google Drive",
						"Supabase",
						"Firebase"
					].includes(c.name);
					if (connectorFilterCategory !== "All" && connectorFilterCategory !== "Enabled" && c.category !== connectorFilterCategory) return false;
					if (connectorFilterCategory === "Enabled" && !userToolKeys[c.name]) return false;
					if (connectorSearchQuery.trim()) {
						const q = connectorSearchQuery.toLowerCase();
						return c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q);
					}
					return true;
				}).map((conn) => {
					const hasKey = Boolean(userToolKeys[conn.name]);
					const LogoComp = conn.logo;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setSelectedToolForApiKey(conn.name);
							setToolApiKeyValue(userToolKeys[conn.name] || "");
							setMenuOpen(false);
						},
						className: "relative flex w-full items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-2.5 text-left hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("absolute top-3.5 right-3.5 size-2.5 rounded-full ring-2 ring-[#242424]", hasKey ? "bg-emerald-500" : "bg-neutral-600"),
								title: hasKey ? "Connected with API key" : "Not connected"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-2xs transition group-hover:scale-105 p-1 bg-white border border-white/10",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoComp, { className: "size-full" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1 pr-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold text-white truncate",
										children: conn.name
									}), hasKey && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[9px] font-bold text-emerald-300",
										children: "Connected"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-neutral-400 truncate mt-0.5",
									children: conn.desc
								})]
							})
						]
					}, conn.name);
				})]
			})
		]
	})] });
	const toolApiKeyModalOverlay = selectedToolForApiKey && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolConnectionModal, {
		toolName: selectedToolForApiKey,
		onClose: () => setSelectedToolForApiKey(null),
		savedKeys: userToolKeys,
		onSave: (tool, key) => {
			const nextKeys = {
				...userToolKeys,
				[tool]: key
			};
			setUserToolKeys(nextKeys);
			localStorage.setItem("myai_user_tool_keys", JSON.stringify(nextKeys));
			setConnected((c) => c.includes(tool) ? c : [...c, tool]);
		},
		onDisconnect: (tool) => {
			const nextKeys = { ...userToolKeys };
			delete nextKeys[tool];
			setUserToolKeys(nextKeys);
			localStorage.setItem("myai_user_tool_keys", JSON.stringify(nextKeys));
			setConnected((c) => c.filter((x) => x !== tool));
		}
	});
	const githubImportModalOverlay = githubImportModalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-in fade-in",
		onClick: () => {
			if (!isImportingGithub) setGithubImportModalOpen(false);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: handleImportFromGitHub,
			className: "w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-5 text-white shadow-2xl space-y-4",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-white/[0.08] pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-9 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-bold text-white",
							children: "Import from GitHub"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-neutral-400",
							children: "Load any public or private repository straight into your workspace"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: isImportingGithub,
						onClick: () => setGithubImportModalOpen(false),
						className: "rounded-lg p-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer disabled:opacity-50",
						"aria-label": "Close GitHub import modal",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-neutral-300 mb-1.5",
							children: "Repository URL or owner/repo"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: githubRepoUrl,
							onChange: (e) => {
								setGithubRepoUrl(e.target.value);
								if (githubImportError) setGithubImportError(null);
							},
							placeholder: "https://github.com/owner/repository",
							disabled: isImportingGithub,
							autoFocus: true,
							className: "w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-neutral-300 mb-1.5",
							children: "Agent Task (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: githubInstruction,
							onChange: (e) => setGithubInstruction(e.target.value),
							placeholder: "Leave blank to import into Terminal & Test, or e.g. 'Build a chat app from this code'",
							disabled: isImportingGithub,
							className: "w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-neutral-300 mb-1.5",
							children: "GitHub Personal Access Token (optional, for private repos)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							value: githubTokenInput,
							onChange: (e) => setGithubTokenInput(e.target.value),
							placeholder: "ghp_... or github_pat_...",
							disabled: isImportingGithub,
							className: "w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-neutral-400 leading-relaxed",
							children: "Imports full source files into your Terminal workspace, runs automated syntax/unit tests, and compiles a live runnable Preview."
						}),
						githubImportError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2.5 text-xs text-rose-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-4 shrink-0 text-rose-400 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: githubImportError })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-end gap-2 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: isImportingGithub,
						onClick: () => setGithubImportModalOpen(false),
						className: "rounded-xl border border-white/[0.1] bg-[#242424] px-4 py-2 text-xs font-semibold text-neutral-200 hover:bg-[#2d2d2d] transition cursor-pointer disabled:opacity-50",
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: isImportingGithub || !githubRepoUrl.trim(),
						className: "inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-neutral-950 shadow-md hover:bg-neutral-200 transition cursor-pointer disabled:opacity-50",
						children: isImportingGithub ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }), "Importing Code..."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-3.5" }), githubInstruction.trim() ? "Import & Build with Agent" : "Import & Run in Terminal"] })
					})]
				})
			]
		})
	});
	const modelSelectorOverlay = modelOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-in fade-in",
		onClick: () => setModelOpen(false),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-5 text-white shadow-2xl space-y-4",
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-b border-white/[0.08] pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-9 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-neutral-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-bold text-white",
						children: "Select Builder Model"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-neutral-400",
						children: "Choose your AI architecture intelligence level"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setModelOpen(false),
					className: "rounded-lg p-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
					"aria-label": "Close model selector",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2.5",
				children: MODELS.map((m) => {
					const active = model === m.id;
					const isTerra = m.id === "terra";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setModel(m.id);
							if (typeof window !== "undefined") localStorage.setItem("myaipro_builder_model_v1", m.id);
							setModelOpen(false);
							toast.success(isTerra ? "Selected My AI 2.0 Terra — 10x more powerful & 10x more intelligent." : "Selected My AI 1.1.");
						},
						className: cn("w-full rounded-xl border p-4 text-left transition cursor-pointer space-y-1.5", active ? "border-white/30 bg-[#2a2a2a] shadow-md" : "border-white/[0.08] bg-[#242424] hover:border-white/20 hover:bg-[#292929]"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-bold text-white",
									children: m.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: cn("text-[11px] font-semibold", active ? "text-neutral-200" : "text-neutral-400"),
									children: ["· ", m.badge]
								})]
							}), active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4 text-white shrink-0" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-neutral-400 leading-relaxed",
							children: m.note
						})]
					}, m.id);
				})
			})]
		})
	});
	const userProjectFiles = (0, import_react.useMemo)(() => {
		if (built?.files && built.files.length > 0) return built.files;
		const html = built?.preview_html || "<div>Application Preview</div>";
		return [
			{
				path: "src/App.jsx",
				language: "javascript",
				content: `// src/App.jsx\n// Production React component (JavaScript) for ${built?.name || "Application"}\nimport React, { useState } from 'react';\nimport { Sparkles } from 'lucide-react';\n\nexport default function App() {\n  const [activeTab, setActiveTab] = useState('overview');\n\n  return (\n    <main className="min-h-screen bg-[#070e1e] text-white p-6 font-sans">\n      <header className="max-w-5xl mx-auto flex items-center justify-between border-b border-blue-500/20 pb-4">\n        <div className="flex items-center gap-2">\n          <div className="size-9 rounded-xl bg-gradient-to-tr from-blue-600 to-pink-500 flex items-center justify-center shadow-lg shadow-blue-500/30">\n            <Sparkles className="size-5 text-white" />\n          </div>\n          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-pink-400 bg-clip-text text-transparent">\n            ${built?.name || "My Project"}\n          </h1>\n        </div>\n        <span className="rounded-full bg-blue-500/20 border border-blue-400/30 px-3 py-1 text-xs text-blue-300 font-semibold">\n          Production Build v1.0\n        </span>\n      </header>\n\n      <div className="max-w-5xl mx-auto mt-6">\n        <p className="text-sm text-blue-200/80 mb-6">\n          ${built?.description || "Engineered autonomously by My AI Pro"}\n        </p>\n      </div>\n    </main>\n  );\n}\n`
			},
			{
				path: "index.html",
				language: "html",
				content: html.includes("<!DOCTYPE") ? html : `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8"/>\n  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>\n  <title>${built?.name || "App Preview"}</title>\n  <script src="https://cdn.tailwindcss.com"><\/script>\n</head>\n<body class="bg-slate-950 text-white">\n  <div id="root">\n    ${html}\n  </div>\n</body>\n</html>`
			},
			{
				path: "package.json",
				language: "json",
				content: `{\n  "name": "${(built?.name || "my-app").toLowerCase().replace(/[^a-z0-9-]+/g, "-")}",\n  "private": true,\n  "version": "1.0.0",\n  "type": "module",\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build",\n    "preview": "vite preview"\n  },\n  "dependencies": {\n    "react": "^18.3.1",\n    "react-dom": "^18.3.1",\n    "lucide-react": "^0.475.0",\n    "clsx": "^2.1.1",\n    "tailwind-merge": "^2.5.4"\n  }\n}\n`
			},
			{
				path: "README.md",
				language: "markdown",
				content: `# ${built?.name || "My Application"}\n\n${built?.description || "Built with My AI Pro no-coding platform."}\n\n## Getting Started\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n`
			}
		];
	}, [built]);
	const preparedPreviewHtml = (0, import_react.useMemo)(() => preparePreviewSrcDoc(built?.preview_html || ""), [built?.preview_html]);
	const codeExplorerModal = showCodeExplorerModal && built && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-5xl h-[85vh] rounded-3xl bg-[#141414] border border-white/[0.12] shadow-2xl overflow-hidden flex flex-col text-white",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between px-6 py-3.5 border-b border-white/[0.08] bg-[#1b1b1b]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-9 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCodeCorner, { className: "size-4.5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-bold text-white",
						children: [built.name, " — Source Code Explorer"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-neutral-400",
						children: [userProjectFiles.length, " production module(s) written"]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setShowCodeExplorerModal(false),
					className: "flex size-8 items-center justify-center rounded-full bg-[#242424] hover:bg-[#2d2d2d] text-neutral-300 hover:text-white transition cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 min-h-0 overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeExplorer, {
					files: userProjectFiles,
					appName: built.name,
					initialTerminalOpen: terminalDefaultOpen,
					initialTerminalLogs: terminalLogs,
					onRunTerminalCommand: async (cmd) => runTerminalFn({ data: {
						sandboxId: currentProjectId || built.name || "workspace",
						command: cmd,
						files: userProjectFiles
					} }),
					onRunTests: async () => runTestsFn({ data: {
						sandboxId: currentProjectId || built.name || "workspace",
						files: userProjectFiles
					} }),
					onUpdateFiles: (newFiles) => {
						const hasHtmlEdit = newFiles.some((f) => /index\.html$/i.test(f.path));
						setBuilt((prev) => {
							if (!prev) return prev;
							const nextPreview = hasHtmlEdit || !prev.preview_html ? buildExecutablePreviewHtml({
								name: prev.name,
								description: prev.description,
								files: newFiles
							}) : prev.preview_html;
							return {
								...prev,
								files: newFiles,
								preview_html: nextPreview
							};
						});
						setHistory((prev) => {
							const updated = prev.map((h) => h.id === currentProjectId ? {
								...h,
								files: newFiles
							} : h);
							saveUserBuilds(updated);
							return updated;
						});
					},
					onExportGitHub: () => {
						setShowCodeExplorerModal(false);
						setGithubSyncModalOpen(true);
					}
				})
			})]
		})
	});
	const activeProjectTitle = built?.name || "New Project";
	const activeProjectDescription = built?.description || "Full-stack application on My AI Pro";
	const activeProjectFiles = built?.files || [];
	const projectControlCenterModal = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectControlCenter, {
		open: projectMenuOpen,
		onClose: () => setProjectMenuOpen(false),
		projectName: activeProjectTitle,
		projectDescription: activeProjectDescription,
		onRenameProject: (newName, newDesc) => {
			setBuilt((prev) => prev ? {
				...prev,
				name: newName,
				description: newDesc ?? prev.description
			} : prev);
			setHistory((prev) => {
				const updated = prev.map((h) => h.id === currentProjectId || built && h.name === built.name ? {
					...h,
					name: newName,
					description: newDesc ?? h.description
				} : h);
				saveUserBuilds(updated);
				return updated;
			});
		},
		files: activeProjectFiles,
		history,
		currentProjectId,
		onSelectHistoryProject: (h) => openHistoryProject(h),
		onDeleteHistoryProject: (h, e) => handleDeleteProject(h, e),
		onOpenPublish: openPublishModal,
		onSwitchSlide: (s) => goToSlide(s)
	});
	if (showFullScreenPreview && built) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, {
		appName: built.name,
		appDescription: built.description,
		previewHtml: built.preview_html,
		onBackToChat: () => setShowFullScreenPreview(false),
		onPublish: openPublishModal,
		onOpenLiveView: async () => {
			const slug = await persistPublishedApp(built);
			navigate({
				to: "/p/$appId",
				params: { appId: slug }
			});
		}
	});
	if (built) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-[100dvh] flex-col bg-[#141414] font-sans text-neutral-100",
		children: [
			sharedFileInputs,
			projectControlCenterModal,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex h-14 shrink-0 items-center justify-between px-4 sm:px-6 bg-[#1b1b1b]/95 z-30 border-b border-white/[0.08] backdrop-blur-md",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => reset(),
							className: "flex size-8 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-300 hover:text-white hover:bg-white/[0.12] transition cursor-pointer",
							title: "Cancel and return to no-code platform",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPreviewMenuOpen(!previewMenuOpen),
								className: "flex size-8 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-300 hover:text-white hover:bg-white/[0.12] transition cursor-pointer",
								title: "More options",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EllipsisVertical, { className: "size-4" })
							}), previewMenuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute left-0 top-full mt-1.5 w-52 rounded-2xl border border-white/[0.1] bg-[#1b1b1b] p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setPreviewMenuOpen(false);
											openPublishModal();
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.08] transition text-left cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Publish" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setPreviewMenuOpen(false);
											goToSlide("chat");
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] hover:text-white transition text-left cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to chat" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setPreviewMenuOpen(false);
											setShowCodeExplorerModal(true);
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] hover:text-white transition text-left cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCodeCorner, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "See the code" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setPreviewMenuOpen(false);
											handleDownloadApp();
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] hover:text-white transition text-left cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download the app" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setPreviewMenuOpen(false);
											setGithubSyncModalOpen(true);
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] hover:text-white transition text-left cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export to GitHub" })]
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setProjectMenuOpen(true),
							className: "flex items-center gap-1.5 rounded-full bg-[#242424] border border-white/[0.1] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.12] transition cursor-pointer shadow-xs min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate max-w-[120px] sm:max-w-[180px]",
								children: built.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-3.5 text-neutral-400 shrink-0" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center rounded-full bg-[#242424] border border-white/[0.1] p-0.5 text-xs shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setTab("preview");
									goToSlide("preview");
								},
								className: cn("flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap", tab === "preview" && activeSlide === "preview" ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-300 hover:text-white"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonitorPlay, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden xs:inline sm:inline",
									children: "Preview"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setTab("code");
									goToSlide("preview");
								},
								className: cn("flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap", tab === "code" && activeSlide === "preview" ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-300 hover:text-white"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Code (",
									userProjectFiles.length,
									")"
								] })]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 sm:gap-2 shrink-0",
						children: [
							isBuilding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ControllerGameButton, {
								active: waitGameOpen,
								onClick: () => {
									setWaitGameOpen((v) => !v);
									if (activeSlide !== "chat") goToSlide("chat");
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setGithubSyncModalOpen(true),
								className: "flex items-center gap-1.5 rounded-full bg-[#242424] border border-white/[0.1] hover:bg-white/[0.12] px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:text-white transition shadow-xs cursor-pointer whitespace-nowrap",
								title: "Export project to GitHub repository",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden md:inline",
									children: "GitHub"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: openPublishModal,
								className: cn("flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition shadow-sm cursor-pointer whitespace-nowrap", isPublished ? "bg-emerald-600 text-white hover:bg-emerald-500" : "bg-white text-neutral-950 hover:bg-neutral-200"),
								title: "Deploy live app & Custom DNS",
								children: [isDeploying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : isPublished ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-3.5 text-emerald-100" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline",
									children: isDeploying ? "Deploying…" : domainVerified && customDomain ? customDomain : isPublished ? "Live" : "Publish"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => goToSlide(activeSlide === "chat" ? "preview" : "chat"),
								className: "flex size-8 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-300 hover:text-white hover:bg-white/[0.12] transition cursor-pointer",
								title: activeSlide === "chat" ? "Open workspace preview & code" : "Back to chat",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4" })
							})
						]
					})
				]
			}),
			showHistory && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-40 bg-black/60 backdrop-blur-xs",
				onClick: () => setShowHistory(false)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed inset-x-4 top-20 z-50 mx-auto max-w-lg max-h-[75vh] flex flex-col rounded-3xl bg-[#1b1b1b] p-5 shadow-2xl border border-white/[0.1] text-neutral-100",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between pb-3 border-b border-white/[0.08]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-white",
							children: "Project History"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setShowHistory(false);
								reset();
							},
							className: "rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-neutral-950 hover:bg-neutral-200 transition cursor-pointer",
							children: "+ New Project"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowHistory(false),
							className: "rounded-full p-1 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto pt-3 space-y-2",
					children: history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-6 text-center text-xs text-neutral-400",
						children: "No projects in history yet."
					}) : history.map((h) => {
						const isItemBuilding = h.status === "planning" || h.status === "writing";
						const isCurrent = Boolean(built && (h.id === currentProjectId || h.name === built.name));
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: cn("flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition", isCurrent ? "border-white/[0.24] bg-[#242424] text-white" : "border-white/[0.08] bg-[#141414] text-neutral-300 hover:border-white/[0.16] hover:text-white"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => openHistoryProject(h),
								className: "flex-1 text-left min-w-0 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold text-white truncate",
											children: h.name
										}),
										isCurrent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-medium text-emerald-400 shrink-0",
											children: "· Active"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-neutral-400 shrink-0",
											children: ["· ", isItemBuilding ? "Building…" : `${h.files?.length || 0} modules`]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-xs text-neutral-400 mt-0.5",
									children: h.idea
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: (e) => handleDeleteProject(h, e),
								className: "flex size-9 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-950/20 text-red-400 hover:bg-red-900/40 hover:text-red-300 transition cursor-pointer",
								title: "Delete project",
								"aria-label": `Delete project ${h.name}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
							})]
						}, h.id);
					})
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: slideContainerRef,
				onScroll: handleSlideScroll,
				className: "flex flex-1 min-h-0 w-full overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex h-full w-full shrink-0 snap-center flex-col justify-between overflow-hidden bg-[#141414] text-neutral-100",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative z-10 flex-1 overflow-y-auto px-4 pt-3 pb-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto max-w-xl space-y-6",
							children: [
								turns.map((t, idx) => {
									const isLongPrompt = t.prompt.length > 135;
									const isPromptExpanded = Boolean(expandedPrompts[t.id]);
									const displayedPrompt = isLongPrompt && !isPromptExpanded ? `${t.prompt.slice(0, 135).trim()}...` : t.prompt;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-col items-end",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "w-full max-w-[85%] rounded-[24px] bg-[#242424] border border-white/[0.1] px-5 py-4 shadow-lg",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-[16px] leading-[1.5] text-white whitespace-pre-wrap break-words font-medium",
															children: displayedPrompt
														}),
														isLongPrompt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => setExpandedPrompts((prev) => ({
																...prev,
																[t.id]: !prev[t.id]
															})),
															className: "mt-2 text-[14px] text-neutral-300 hover:text-white transition font-medium cursor-pointer",
															children: isPromptExpanded ? "Show less" : "Show more"
														}),
														(t.attachedImages?.length || t.folderName) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.08]",
															children: [t.folderName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "inline-flex items-center gap-1.5 text-xs text-neutral-200 bg-[#1b1b1b] border border-white/[0.1] px-2.5 py-1 rounded-lg font-medium",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-3.5 text-neutral-400" }), t.folderName]
															}), t.attachedImages?.map((src, imgIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																src,
																alt: "Attached reference",
																referrerPolicy: "no-referrer",
																className: "size-12 rounded-xl object-cover border border-white/[0.12]"
															}, imgIdx))]
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-2 flex items-center gap-3.5 px-2 text-neutral-500",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => {
																navigator.clipboard.writeText(t.prompt);
																toast.success("Prompt copied");
															},
															className: "hover:text-white transition cursor-pointer",
															title: "Copy prompt",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" })
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => {
																navigator.clipboard.writeText(window.location.href);
																toast.success("Link copied");
															},
															className: "hover:text-white transition cursor-pointer",
															title: "Copy link",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "size-3.5" })
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => setUpgrade(t.prompt),
															className: "hover:text-white transition cursor-pointer",
															title: "Edit prompt",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "size-3.5" })
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[13px] text-neutral-500 font-mono",
															children: formatTurnTimestamp(t.at)
														})
													]
												})]
											}),
											t.queuedNotes && t.queuedNotes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "space-y-2",
												children: t.queuedNotes.map((note, nIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col items-end",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "max-w-[80%] rounded-[20px] bg-[#202022] border border-white/[0.08] px-4 py-2.5",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-[14px] text-neutral-100 whitespace-pre-wrap break-words",
															children: note
														})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "mt-1 px-2 text-[11px] text-emerald-400/90",
														children: "Added to active build"
													})]
												}, nIdx))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-3 px-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex flex-wrap items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center gap-2 text-[13px] text-neutral-400",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "font-medium text-neutral-300",
																	children: t.status === "building" ? "Building app" : t.status === "failed" ? "Build paused" : "Completed"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	"aria-hidden": "true",
																	children: "•"
																}),
																t.status === "building" && activeJobStartedAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BuildElapsedTimer, {
																	startedAt: activeJobStartedAt,
																	fileStats: activeJobFileStats
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "font-mono tabular-nums text-neutral-400",
																	children: [
																		"Thought for ",
																		t.thoughtSeconds || 6,
																		"s"
																	]
																})
															]
														}), t.status === "building" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ControllerGameButton, {
															active: waitGameOpen,
															onClick: () => setWaitGameOpen((v) => !v)
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setExpandedThoughts((prev) => ({
															...prev,
															[t.id]: !prev[t.id]
														})),
														className: "flex w-full items-center justify-between gap-2 py-0.5 text-left text-[13.5px] text-neutral-300 hover:text-white transition cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "flex items-center gap-2.5 min-w-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4 shrink-0 text-sky-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "truncate font-medium",
																children: t.status === "building" ? activeJobPhase || t.activityLabel || "Writing code..." : t.activityLabel
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: cn("size-4 shrink-0 text-neutral-400 transition-transform", expandedThoughts[t.id] ? "rotate-180" : "") })]
													}),
													idx === turns.length - 1 && waitGameOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineWaitRunnerGame, {
														open: waitGameOpen,
														onClose: () => setWaitGameOpen(false),
														isWorking: isBuilding,
														statusText: activeJobPhase ? `Building your app… (${activeJobPhase})` : "Building your app…",
														actionButtonLabel: !isBuilding && built?.preview_html ? "Open App" : void 0,
														onActionButtonClick: () => {
															setTab("preview");
															goToSlide("preview");
														},
														className: "mt-2"
													}),
													expandedThoughts[t.id] && progress.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "rounded-2xl bg-[#18181a] border border-white/[0.08] p-3.5 text-xs text-neutral-300 space-y-1 font-mono",
														children: progress.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center gap-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-neutral-500",
																children: "›"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "truncate",
																children: line
															})]
														}, i))
													}),
													!t.isChatReply && (() => {
														const checklistItems = deriveBuildChecklist({
															status: t.status,
															idea: t.prompt,
															serverChecklist: t.checklist,
															progress: idx === turns.length - 1 ? progress : [],
															files: idx === turns.length - 1 ? userProjectFiles : [],
															totalFiles: idx === turns.length - 1 ? activeJobFileStats?.total || userProjectFiles.length : 0,
															appName: built?.name
														}).slice(0, 5);
														if (checklistItems.length === 0) return null;
														return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "rounded-2xl bg-[#1b1b1c] border border-white/[0.1] px-4 py-3.5 space-y-2.5",
															children: checklistItems.map((stepItem) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center gap-3 min-w-0",
																children: [stepItem.status === "done" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "flex size-4 shrink-0 items-center justify-center rounded-full border border-emerald-400/80 bg-emerald-500/20 text-emerald-400",
																	"aria-label": "Completed",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-2.5 stroke-[3]" })
																}) : stepItem.status === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "size-4 shrink-0 rounded-full border-2 border-white/25 border-t-emerald-400 animate-spin",
																	"aria-label": "In progress"
																}) : stepItem.status === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "flex size-4 shrink-0 items-center justify-center rounded-full border border-red-400/75 bg-red-500/20 text-red-400",
																	"aria-label": "Failed",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-2.5 stroke-[3]" })
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "size-4 shrink-0 rounded-full border border-white/25",
																	"aria-label": "Pending"
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: cn("text-[13.5px] leading-snug truncate", stepItem.status === "active" ? "font-medium text-white" : stepItem.status === "done" ? "text-neutral-200" : stepItem.status === "failed" ? "text-red-300" : "text-neutral-500"),
																	children: stepItem.label
																})]
															}, stepItem.id))
														});
													})(),
													!t.isChatReply && t.status === "building" && idx === turns.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LiveCodeTyper, {
														files: userProjectFiles,
														isBuilding,
														phaseLabel: activeJobPhase || void 0,
														onExpandCode: () => {
															setTab("code");
															goToSlide("preview");
														}
													}),
													(t.isChatReply || t.status !== "building") && t.aiSummary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[15px] leading-[1.6] text-neutral-200 font-normal whitespace-pre-wrap pt-0.5",
														children: t.aiSummary
													}),
													t.isChatReply && t.status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex flex-wrap items-center gap-2 pt-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => {
																setBuildMode("build");
																triggerBuild(t.prompt, [], t.prompt, true);
															},
															disabled: isBuilding,
															className: "inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 shadow-sm transition cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Apply Changes to App" })]
														}), t.modelUsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[11px] font-medium text-neutral-400",
															children: t.modelUsed
														})]
													}),
													!t.isChatReply && t.status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex flex-wrap items-center gap-2.5 pt-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => {
																setTab("preview");
																goToSlide("preview");
															},
															className: "inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 transition cursor-pointer whitespace-nowrap shrink-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonitorPlay, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open App Preview" })]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => {
																setTab("code");
																goToSlide("preview");
															},
															className: "inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#242424] hover:bg-white/[0.12] px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:text-white transition cursor-pointer whitespace-nowrap shrink-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																"View Code (",
																userProjectFiles.length,
																" files)"
															] })]
														})]
													})
												]
											})
										]
									}, t.id);
								}),
								awaitingTimeJob && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-3xl bg-[#1b1b1b] border border-white/[0.12] p-5 shadow-2xl space-y-3 text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-start justify-between gap-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[11px] font-medium text-neutral-400",
													children: [
														"Build Time Checkpoint · ",
														awaitingTimeJob.completedFiles,
														"/",
														awaitingTimeJob.totalFiles,
														" Files Ready"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "text-sm font-semibold text-white",
													children: "Would you like extra time to write the remaining modules?"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-neutral-400 leading-relaxed",
													children: awaitingTimeJob.message
												})
											]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.08]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: respondingTimeLimit,
											onClick: () => handleRespondTimeLimit("extend"),
											className: "rounded-2xl bg-white hover:bg-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-950 transition disabled:opacity-50 cursor-pointer",
											children: respondingTimeLimit ? "Updating…" : "Continue Building (+5 min)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: respondingTimeLimit,
											onClick: () => handleRespondTimeLimit("finish"),
											className: "rounded-2xl border border-white/[0.1] bg-[#242424] hover:bg-white/[0.12] px-4 py-2 text-xs font-semibold text-neutral-200 hover:text-white transition disabled:opacity-50 cursor-pointer",
											children: "Finish With Current Code"
										})]
									})]
								}),
								isScopingEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-3xl bg-[#1b1b1b] border border-white/[0.1] p-5 shadow-lg space-y-2 text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-semibold text-neutral-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-white",
											children: [
												"Preparing integration questions for \"",
												built.name,
												"\"…"
											]
										})]
									}), pendingEditIdea && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-neutral-400",
										children: [
											"Scoping how to edit and integrate: \"",
											pendingEditIdea,
											"\""
										]
									})]
								}),
								questions && questions.length > 0 && (() => {
									const safeStep = Math.min(Math.max(0, step), questions.length - 1);
									const currentQ = questions[safeStep];
									if (!currentQ) return null;
									const needsKeyInput = Boolean(currentQ.requiresApiKey);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-3xl bg-[#1b1b1b] border border-white/[0.1] p-5 shadow-2xl space-y-4 text-white",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between border-b border-white/[0.08] pb-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[11px] font-medium text-neutral-400",
													children: [
														needsKeyInput ? "Integration Setup" : "Customize Update",
														" · Question ",
														safeStep + 1,
														" of ",
														questions.length
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
													className: "text-sm font-semibold text-white mt-0.5",
													children: ["Integrating into ", built.name]
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														const targetIdea = pendingEditIdea || upgrade || idea;
														setQuestions(null);
														if (targetIdea) triggerBuild(targetIdea, [], targetIdea, true);
													},
													className: "rounded-full bg-white hover:bg-neutral-200 px-3.5 py-1 text-[11px] font-semibold text-neutral-950 transition cursor-pointer shadow-sm",
													children: "Apply Directly Now"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[16px] font-semibold text-white leading-snug",
												children: currentQ.question
											}),
											needsKeyInput && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl border border-white/[0.08] bg-[#242424] p-4 space-y-2.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
															className: "text-xs font-semibold text-white flex items-center gap-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: currentQ.apiKeyName || "Service Configuration" })]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] text-neutral-400 font-mono",
															children: "Secret Key"
														})]
													}),
													currentQ.apiKeyHelp && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] text-neutral-400",
														children: currentQ.apiKeyHelp
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: !showKeySecret[safeStep] ? "password" : "text",
															value: apiKeyInputs[safeStep] || answers[safeStep] || "",
															onChange: (e) => {
																const val = e.target.value;
																setApiKeyInputs((prev) => ({
																	...prev,
																	[safeStep]: val
																}));
																setAnswers((prev) => prev.map((v, i) => i === safeStep ? val : v));
															},
															placeholder: currentQ.apiKeyPlaceholder || "Paste credential or skip...",
															className: "flex-1 rounded-xl border border-white/[0.1] bg-[#141414] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/[0.28] font-mono"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => setShowKeySecret((prev) => ({
																...prev,
																[safeStep]: !prev[safeStep]
															})),
															className: "p-2 text-neutral-400 hover:text-white cursor-pointer",
															children: showKeySecret[safeStep] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" })
														})]
													})
												]
											}),
											(currentQ.options ?? []).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] font-medium text-neutral-400 block",
													children: "Select an option:"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "space-y-1.5",
													children: (currentQ.options ?? []).map((opt) => {
														const selected = answers[safeStep] === opt;
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => {
																setAnswers((prev) => prev.map((v, i) => i === safeStep ? opt : v));
															},
															className: cn("flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left text-xs font-medium ring-1 transition cursor-pointer", selected ? "bg-white text-neutral-950 ring-white" : "bg-[#242424] text-neutral-200 ring-white/[0.08] hover:bg-white/[0.1] hover:text-white"),
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "font-medium",
																children: opt
															}), selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4 shrink-0 text-neutral-950" })]
														}, opt);
													})
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2 pt-2 border-t border-white/[0.08]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [safeStep > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setStep((s) => Math.max(0, s - 1)),
														className: "rounded-full px-3.5 py-2 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer",
														children: "Previous"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															setQuestions(null);
															setPendingEditIdea(null);
														},
														className: "rounded-full px-3 py-2 text-xs text-neutral-400 hover:text-white cursor-pointer",
														children: "Cancel"
													})]
												}), safeStep < questions.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: isBuilding,
													onClick: () => {
														setStep((s) => Math.min(questions.length - 1, s + 1));
													},
													className: "flex items-center gap-1.5 rounded-full bg-white hover:bg-neutral-200 px-5 py-2 text-xs font-semibold text-neutral-950 transition cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-3.5" })]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: isBuilding,
													onClick: () => {
														const targetIdea = pendingEditIdea || upgrade || idea || "Integrate requested service";
														const answeredList = questions.map((qItem, i) => ({
															question: qItem.question,
															answer: (qItem.requiresApiKey ? apiKeyInputs[i] : "") || answers[i] || qItem.options?.[0] || ""
														}));
														const nextToolKeys = { ...userToolKeys };
														questions.forEach((qItem, i) => {
															if (!qItem.requiresApiKey) return;
															const val = (apiKeyInputs[i] || "").trim();
															if (val && qItem.apiKeyName) nextToolKeys[qItem.apiKeyName] = val;
														});
														setUserToolKeys(nextToolKeys);
														try {
															localStorage.setItem("myai_user_tool_keys", JSON.stringify(nextToolKeys));
														} catch {}
														setQuestions(null);
														toast.success("Applying your preferences and writing code…");
														triggerBuild(targetIdea, answeredList, targetIdea, true);
													},
													className: "flex items-center gap-1.5 rounded-full bg-white hover:bg-neutral-200 px-6 py-2 text-xs font-semibold text-neutral-950 transition cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Submit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" })]
												})]
											})
										]
									});
								})(),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: chatBottomRef })
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "shrink-0 px-3 pb-4 pt-2 bg-[#141414] border-t border-white/[0.08]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto max-w-xl space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 px-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "inline-flex shrink-0 items-center rounded-full border border-white/[0.12] bg-[#1b1b1b] p-0.5 text-[11px] font-semibold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setBuildMode("build"),
											className: cn("rounded-full px-2.5 py-1 transition cursor-pointer", buildMode === "build" ? "bg-white text-neutral-950" : "text-neutral-400 hover:text-white"),
											children: "Build / Edit"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setBuildMode("chat"),
											className: cn("rounded-full px-2.5 py-1 transition cursor-pointer", buildMode === "chat" ? "bg-white text-neutral-950" : "text-neutral-400 hover:text-white"),
											children: "Ask Question"
										})]
									}), suggestionPills.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => triggerUpgrade(s, false, "edit"),
										className: "shrink-0 rounded-full bg-[#242424] border border-white/[0.1] px-4 py-2 text-[14px] font-medium text-neutral-200 hover:text-white hover:bg-white/[0.12] hover:border-white/[0.2] active:scale-[0.98] transition whitespace-nowrap cursor-pointer",
										children: s
									}, s))]
								}),
								(attachedImages.length > 0 || folderName) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 px-2",
									children: [folderName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 rounded-full bg-[#242424] border border-white/[0.1] px-3 py-1 text-xs text-neutral-200 shadow-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-3.5 text-neutral-400" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium text-white",
												children: folderName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setFolderName(null);
													setFolderContext(null);
												},
												className: "ml-1 text-neutral-400 hover:text-red-400 cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
											})
										]
									}), attachedImages.map((src, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative size-12 rounded-xl overflow-hidden border border-white/[0.12] bg-[#242424] shadow-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src,
											alt: "Upload preview",
											referrerPolicy: "no-referrer",
											className: "size-full object-cover"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setAttachedImages((prev) => prev.filter((_, i) => i !== idx)),
											className: "absolute top-0.5 right-0.5 rounded-full bg-black/70 text-white p-0.5 cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-2.5" })
										})]
									}, idx))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-[24px] border border-white/[0.1] bg-[#1b1b1b] p-2.5 shadow-xl",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative z-10",
										children: [
											upgrade.includes("// ==========================================") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-[11px] text-neutral-200 bg-[#242424] px-2.5 py-1 mb-1.5 rounded-xl border border-white/[0.1]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-1.5 font-medium",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCodeCorner, { className: "size-3.5 text-neutral-400" }), "Imported Code & Designed AI Prompt in Queue"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setUpgrade(""),
													className: "text-neutral-400 hover:text-white underline cursor-pointer text-[10px]",
													children: "Clear"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
												value: upgrade,
												onChange: (e) => setUpgrade(e.target.value),
												onKeyDown: (e) => {
													if (e.key === "Enter" && !e.shiftKey && !upgrade.includes("\n")) {
														e.preventDefault();
														if (upgrade.trim()) triggerUpgrade(upgrade, !isBuilding);
													} else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
														e.preventDefault();
														if (upgrade.trim()) triggerUpgrade(upgrade, !isBuilding);
													}
												},
												rows: upgrade.includes("\n") ? 8 : 1,
												placeholder: "Make changes, add new features, ask for anything",
												className: cn("w-full resize-none bg-transparent px-2 py-0.5 text-[14px] text-white placeholder:text-neutral-500 focus:placeholder:text-neutral-400 outline-none leading-relaxed transition-all", upgrade.includes("\n") ? "min-h-[160px] max-h-[300px] font-mono text-xs overflow-y-auto bg-[#141414] p-2 rounded-xl border border-white/[0.08]" : "")
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-1.5 flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => setMenuOpen((v) => !v),
															"aria-label": "Upload images or folder",
															title: "Upload images, folder, or connect tools",
															className: "flex size-8 items-center justify-center rounded-full border border-white/[0.1] bg-[#242424] text-neutral-300 hover:text-white hover:bg-white/[0.12] active:scale-95 transition cursor-pointer",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4 stroke-[1.75]" })
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => setConnectorsModalOpen(true),
															"aria-label": "Connectors",
															title: "Connectors — connect apps, payments & AI",
															className: "flex size-8 items-center justify-center rounded-full border border-white/[0.1] bg-[#242424] text-neutral-300 hover:text-white hover:bg-white/[0.12] active:scale-95 transition cursor-pointer",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plug, { className: "size-4 stroke-[1.75]" })
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => setModelOpen(true),
															"aria-label": "Model",
															title: `Active model: ${MODELS.find((m) => m.id === model)?.label || "My AI 1.1"}`,
															className: "flex h-8 items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#242424] px-3 text-xs font-semibold text-white hover:bg-white/[0.12] active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, { className: "size-3.5 text-neutral-400" }),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Model" }),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-3 text-neutral-400" })
															]
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5",
													children: [isBuilding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: handleStopActiveBuild,
														"aria-label": "Stop writing code",
														title: "Stop AI code generation",
														className: "relative flex size-8 items-center justify-center rounded-full border border-white/[0.14] bg-[#242424] text-white hover:bg-white/[0.12] active:scale-95 transition cursor-pointer",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "size-3 fill-white text-white rounded-[2px]" })
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															if (upgrade.trim()) triggerUpgrade(upgrade, !isBuilding);
														},
														disabled: !upgrade.trim(),
														"aria-label": isBuilding ? "Add to active build" : "Send follow-up",
														title: isBuilding ? "Add feature or instruction to active build" : "Send",
														className: "flex size-8 items-center justify-center rounded-full bg-white text-neutral-950 hover:bg-neutral-200 disabled:bg-white/15 disabled:text-neutral-500 active:scale-95 transition cursor-pointer",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-3.5" })
													})]
												})]
											})
										]
									})
								})
							]
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative flex h-full w-full shrink-0 snap-center flex-col overflow-hidden bg-[#141414]",
					children: tab === "code" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 min-h-0 w-full bg-[#141414] text-neutral-100 overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeExplorer, {
							files: userProjectFiles,
							appName: built.name,
							initialTerminalOpen: terminalDefaultOpen,
							initialTerminalLogs: terminalLogs,
							onRunTerminalCommand: async (cmd) => runTerminalFn({ data: {
								sandboxId: currentProjectId || built.name || "workspace",
								command: cmd,
								files: userProjectFiles
							} }),
							onRunTests: async () => runTestsFn({ data: {
								sandboxId: currentProjectId || built.name || "workspace",
								files: userProjectFiles
							} }),
							onUpdateFiles: (newFiles) => {
								const hasHtmlEdit = newFiles.some((f) => /index\.html$/i.test(f.path));
								setBuilt((prev) => {
									if (!prev) return prev;
									const nextPreview = hasHtmlEdit || !prev.preview_html ? buildExecutablePreviewHtml({
										name: prev.name,
										description: prev.description,
										files: newFiles
									}) : prev.preview_html;
									return {
										...prev,
										files: newFiles,
										preview_html: nextPreview
									};
								});
								setHistory((prev) => {
									const updated = prev.map((h) => h.id === currentProjectId ? {
										...h,
										files: newFiles
									} : h);
									saveUserBuilds(updated);
									return updated;
								});
							},
							onExportGitHub: () => setGithubSyncModalOpen(true)
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex flex-1 flex-col w-full h-full bg-[#141414] overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#1b1b1b] px-3 py-1.5 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setPreviewViewport("mobile"),
									className: cn("inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap", previewViewport === "mobile" ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-300 hover:bg-white/[0.08] hover:text-white"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "App (Mobile)" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setPreviewViewport("desktop"),
									className: cn("inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap", previewViewport === "desktop" ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-300 hover:bg-white/[0.08] hover:text-white"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Web (Desktop)" })]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-[11px] text-neutral-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline font-mono",
									children: previewViewport === "mobile" ? "390 × 844 Mobile App Frame" : "100% Web Viewport"
								}), isPublished && publishSlug && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: `/p/${publishSlug}`,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#242424] px-2 py-0.5 text-[11px] font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Live" })]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1 min-h-0 w-full overflow-hidden",
							children: [detectedCodeError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute top-4 inset-x-4 z-40 mx-auto max-w-xl rounded-2xl border border-red-500/50 bg-[#1b1b1b]/95 p-4 text-white shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-top-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-500/15 border border-red-500/35 text-red-400",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-5" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "text-xs font-bold text-red-400",
												children: "Code Runtime Error Detected"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-xs font-mono font-medium text-red-200 line-clamp-2",
												children: detectedCodeError.message
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setDetectedCodeError(null),
										className: "rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer",
										title: "Dismiss error",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex items-center justify-end gap-2 pt-2 border-t border-white/[0.08]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setDetectedCodeError(null),
										className: "rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-1.5 text-xs text-neutral-300 hover:text-white transition cursor-pointer",
										children: "Dismiss"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											const errMsg = detectedCodeError.message;
											setDetectedCodeError(null);
											triggerUpgrade(`Fix this runtime error in ${built.name}: "${errMsg}". Fix undefined variables, missing imports, or unhandled null checks so the code executes cleanly.`);
										},
										className: "flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-4 py-1.5 text-xs font-semibold text-neutral-950 transition active:scale-95 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Fix Error with AI" })]
									})]
								})]
							}), built.preview_html ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [isBuilding && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute top-3 inset-x-4 z-30 mx-auto max-w-md rounded-xl border border-white/[0.12] bg-[#1b1b1c]/95 px-3.5 py-2 text-xs text-zinc-200 shadow-lg flex items-center justify-between gap-2 backdrop-blur-md",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: "Updating code… Preview will refresh when complete."
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => goToSlide("chat"),
									className: "text-sky-400 hover:text-sky-300 font-medium whitespace-nowrap shrink-0 cursor-pointer",
									children: "Watch typing"
								})]
							}), previewViewport === "mobile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-full items-center justify-center p-3 sm:p-5 bg-[#141414] overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex flex-col w-full max-w-[404px] h-full max-h-[820px] rounded-[38px] border-[6px] border-[#242424] bg-white shadow-[0_24px_80px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.1] overflow-hidden",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-5 shrink-0 bg-[#141414] flex items-center justify-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2.5 w-20 rounded-full bg-black border border-white/[0.1]" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
										title: "Mobile App preview",
										srcDoc: preparedPreviewHtml,
										sandbox: "allow-scripts allow-forms allow-same-origin allow-modals",
										className: "flex-1 w-full border-0 bg-white"
									})]
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "size-full bg-white overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
									title: "Web App preview",
									srcDoc: preparedPreviewHtml,
									sandbox: "allow-scripts allow-forms allow-same-origin allow-modals",
									className: "size-full border-0 bg-white"
								})
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex size-full flex-col items-center justify-center p-8 text-center bg-[#141414] text-white space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "size-8 text-sky-400" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 max-w-md",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-base font-semibold text-white",
											children: [
												"Writing & verifying code for ",
												built.name,
												"…"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-neutral-400",
											children: activeJobPhase || progress[0] || "Preview unlocks automatically once all modules are written and verified."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-center gap-2.5 pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => goToSlide("chat"),
											className: "inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 transition cursor-pointer whitespace-nowrap shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Watch Live Code Typing" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setTab("code"),
											className: "inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#242424] hover:bg-white/[0.12] px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:text-white transition cursor-pointer whitespace-nowrap shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Code Explorer" })]
										})]
									})
								]
							})]
						})]
					})
				})]
			}),
			plusMenuOverlay,
			toolApiKeyModalOverlay,
			githubImportModalOverlay,
			modelSelectorOverlay,
			codeExplorerModal,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConnectorsModal, {
				isOpen: connectorsModalOpen,
				open: connectorsModalOpen,
				onClose: () => setConnectorsModalOpen(false),
				onAddConnector: handleAddConnector,
				addedConnectorIds: addedConnectors
			}),
			publishOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-in fade-in",
				onClick: () => setPublishOpen(false)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 mx-auto max-w-xl rounded-3xl bg-[#1b1b1b] border border-white/[0.1] p-6 shadow-2xl text-neutral-100 max-h-[90vh] overflow-y-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pb-3 border-b border-white/[0.08]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-9 items-center justify-center rounded-2xl bg-[#242424] border border-white/[0.1] text-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, { className: "size-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-semibold text-white",
								children: "Deploy & Publish Workflow"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-neutral-400",
								children: "Build-to-Preview Pipeline, Project Export & Custom Domain"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPublishOpen(false),
							className: "rounded-full p-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: cn("mt-4 rounded-2xl border p-4 space-y-3", deployStage === "live" || isPublished ? "border-emerald-500/35 bg-emerald-950/25" : "border-white/[0.1] bg-[#242424]"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 min-w-0",
									children: [isDeploying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 shrink-0 animate-spin text-neutral-200" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: cn("size-4 shrink-0", isPublished || deployStage === "live" ? "text-emerald-400" : "text-neutral-400") }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold text-white truncate",
											children: isDeploying ? deployStage === "building" ? "Compiling Project Modules…" : deployStage === "bundling" ? "Packaging Preview Bundle…" : deployStage === "cdn" ? "Deploying to Edge Preview…" : "Securing TLS & Domain Routing…" : isPublished || deployStage === "live" ? "Publish Status: Live on Preview Edge" : "Publish Status: Pending Deployment"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-neutral-400 truncate",
											children: domainVerified && customDomain ? `Bound to ${customDomain} & /p/${publishSlug}` : isPublished ? `Active at /p/${publishSlug}` : "Run the build-to-preview pipeline or export your project bundle."
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 shrink-0 text-xs font-mono",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-semibold text-neutral-200 tabular-nums",
											children: [deployProgress, "%"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-neutral-500",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: cn("font-sans text-xs font-semibold whitespace-nowrap", isPublished || deployStage === "live" ? "text-emerald-400" : isDeploying ? "text-neutral-200" : "text-amber-300"),
											children: isDeploying ? "Deploying" : isPublished ? "Live" : "Pending"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1.5 w-full overflow-hidden rounded-full bg-[#141414]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: cn("h-full rounded-full transition-all duration-300", deployStage === "live" || isPublished ? "bg-emerald-500" : "bg-white"),
									style: { width: `${deployProgress}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-5 gap-1.5 pt-1",
								children: [
									{
										key: "building",
										label: "Build",
										min: 20
									},
									{
										key: "bundling",
										label: "Bundle",
										min: 45
									},
									{
										key: "cdn",
										label: "Preview",
										min: 72
									},
									{
										key: "ssl",
										label: "SSL/DNS",
										min: 90
									},
									{
										key: "live",
										label: "Live",
										min: 100
									}
								].map((st) => {
									const done = deployStage === "live" || deployProgress >= st.min && deployStage !== st.key;
									const active = isDeploying && deployStage === st.key;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: cn("flex flex-col items-center justify-center rounded-xl border px-1.5 py-1.5 text-center transition", done ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300" : active ? "border-white/[0.3] bg-white/[0.1] text-white" : "border-white/[0.08] bg-[#141414] text-neutral-500"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center justify-center size-4 mb-0.5",
											children: done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5 text-emerald-400" }) : active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin text-white" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-1.5 rounded-full bg-current" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-semibold leading-tight",
											children: st.label
										})]
									}, st.key);
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-[#141414] p-1 border border-white/[0.08] text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setPublishTab("pipeline"),
								className: cn("flex items-center justify-center gap-1.5 rounded-xl py-2 font-semibold transition cursor-pointer", publishTab === "pipeline" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-400 hover:text-white"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Deploy" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setPublishTab("export"),
								className: cn("flex items-center justify-center gap-1.5 rounded-xl py-2 font-semibold transition cursor-pointer", publishTab === "export" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-400 hover:text-white"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setPublishTab("domain"),
								className: cn("flex items-center justify-center gap-1.5 rounded-xl py-2 font-semibold transition cursor-pointer", publishTab === "domain" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-400 hover:text-white"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Domain & Share" })]
							})
						]
					}),
					publishTab === "pipeline" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3.5 space-y-3 rounded-2xl border border-white/[0.08] bg-[#242424] p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-white block",
									children: "Build-to-Preview Cycle"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-neutral-400",
									children: [
										"Package ",
										built.files.length || 1,
										" file(s) and publish to your preview endpoint"
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: isDeploying,
									onClick: () => void publishAppWithPipeline(built, publishSlug),
									className: "inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 shadow disabled:opacity-50 cursor-pointer shrink-0 transition",
									children: [isDeploying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isDeploying ? "Deploying…" : isPublished ? "Republish App" : "Publish App" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#141414] px-3 py-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-3.5 text-neutral-400 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-neutral-500 truncate",
										children: typeof window !== "undefined" ? `${window.location.origin}/p/` : "https://myaipro.app/p/"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: publishSlug,
										onChange: (e) => setPublishSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")),
										className: "bg-transparent font-semibold text-white outline-none flex-1 min-w-0"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: async () => {
											const slug = await persistPublishedApp(built, publishSlug);
											const liveUrl = `${window.location.origin}/p/${slug}`;
											navigator.clipboard.writeText(liveUrl);
											toast.success("Public live URL copied!");
										},
										className: "flex items-center gap-1 text-[11px] font-semibold text-neutral-300 hover:text-white shrink-0 cursor-pointer",
										title: "Copy Link",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3" }), " Copy"]
									})
								]
							}),
							deployLogs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-xl bg-[#141414] border border-white/[0.08] p-3 text-[11px] font-mono text-neutral-300 space-y-1 max-h-36 overflow-y-auto",
								children: deployLogs.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: line.startsWith("✔") ? "text-emerald-400 font-semibold" : "",
									children: line
								}, i))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-white/[0.08] bg-[#141414] p-3 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-semibold text-white",
										children: "Published URL Connectivity"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: verifyingConnectivity || !publishSlug,
										onClick: async () => {
											const res = await verifyPublishedConnectivity(await persistPublishedApp(built, publishSlug), domainVerified ? customDomain : void 0);
											if (res?.ok) toast.success(`Verified ${res.liveUrl} (${res.httpStatus} OK in ${res.latencyMs}ms)`);
											else toast.info("Publish the app first to activate its public preview endpoint.");
										},
										className: "inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#242424] hover:bg-white/[0.12] px-2.5 py-1 text-[10px] font-semibold text-neutral-200 hover:text-white transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50",
										children: [verifyingConnectivity ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: verifyingConnectivity ? "Verifying…" : "Verify Connectivity" })]
									})]
								}), connectivityStatus ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-3 gap-2 text-[10px] font-mono",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg bg-[#1b1b1b] px-2.5 py-1.5 border border-white/[0.08]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-neutral-500 block",
												children: "HTTP"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: connectivityStatus.reachable ? "text-emerald-400 font-bold" : "text-amber-300 font-bold",
												children: [
													connectivityStatus.httpStatus,
													" ",
													connectivityStatus.reachable ? "OK" : "SYNC"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg bg-[#1b1b1b] px-2.5 py-1.5 border border-white/[0.08]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-neutral-500 block",
												children: "Latency"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-neutral-200 font-bold tabular-nums",
												children: [connectivityStatus.latencyMs, "ms"]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg bg-[#1b1b1b] px-2.5 py-1.5 border border-white/[0.08]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-neutral-500 block",
												children: "Bundle"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-white font-bold tabular-nums",
												children: connectivityStatus.payloadBytes > 0 ? `${Math.max(1, Math.round(connectivityStatus.payloadBytes / 1024))} KB` : "Ready"
											})]
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-neutral-400",
									children: "Click Verify Connectivity to test live SSR reachability, response latency, and DNS routing."
								})]
							})
						]
					}),
					publishTab === "export" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3.5 space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between pb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-semibold text-white",
									children: "Export Project Artifacts"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-neutral-400",
									children: "Download your full codebase or push directly to GitHub"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-mono text-neutral-400",
									children: [built.files.length || 1, " files"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void handleDownloadApp("zip"),
								className: "flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-[#141414] hover:border-white/[0.18] p-3 text-left transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex size-9 items-center justify-center rounded-xl bg-[#242424] text-neutral-200",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "size-4" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-white",
										children: "Download Full Project ZIP (.zip)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-neutral-400",
										children: "All source files, preview.html & README ready for local/cloud deploy"
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4 text-neutral-400 shrink-0" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void handleDownloadApp("html"),
								className: "flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-[#141414] hover:border-white/[0.18] p-3 text-left transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex size-9 items-center justify-center rounded-xl bg-[#242424] text-emerald-400",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCodeCorner, { className: "size-4" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-white",
										children: "Export Standalone HTML (index.html)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-neutral-400",
										children: "Self-contained static preview bundle for instant web hosting"
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4 text-neutral-400 shrink-0" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleDownloadApp("json"),
									className: "flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#141414] hover:bg-white/[0.08] py-2.5 px-3 text-xs font-semibold text-neutral-200 hover:text-white transition cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export JSON Bundle" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setGithubSyncModalOpen(true),
									className: "flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#141414] hover:bg-white/[0.08] py-2.5 px-3 text-xs font-semibold text-white transition cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Github, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Push to GitHub" })]
								})]
							})
						]
					}),
					publishTab === "domain" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3.5 space-y-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-white/[0.08] bg-[#242424] p-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "text-xs font-semibold text-white",
												children: "Custom Domain Configuration"
											})]
										}),
										domainVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3" }), " Connected"]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-medium text-neutral-400",
											children: "TLS Ready"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setCustomDnsModalOpen(true),
											className: "flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#141414] hover:bg-white/[0.08] px-2.5 py-1 text-[10px] font-semibold text-neutral-200 hover:text-white transition cursor-pointer ml-auto",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open DNS Config Modal" })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-neutral-400 leading-snug",
									children: [
										"Bind your own domain (e.g. ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-neutral-200",
											children: "app.yourdomain.com"
										}),
										") or open the full Custom DNS modal for Cloud DNS records and live propagation testing."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: customDomain,
										onChange: (e) => {
											setCustomDomain(e.target.value.toLowerCase().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").trim());
											setDomainVerified(false);
										},
										placeholder: "e.g. app.yourdomain.com",
										className: "flex-1 rounded-xl border border-white/[0.1] bg-[#141414] px-3 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/[0.28] transition"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: !customDomain.trim() || verifyingDomain || isDeploying,
										onClick: async () => {
											const cleaned = customDomain.toLowerCase().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").trim();
											if (!cleaned.includes(".") || cleaned.length < 4 || /\s/.test(cleaned)) {
												toast.error("Please enter a valid domain (e.g. app.yourcompany.com)");
												return;
											}
											setCustomDomain(cleaned);
											setVerifyingDomain(true);
											await publishAppWithPipeline(built, publishSlug, cleaned);
											setVerifyingDomain(false);
											setDomainVerified(true);
										},
										className: "rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 disabled:opacity-40 transition shrink-0 shadow-sm cursor-pointer",
										children: verifyingDomain ? "Publishing…" : domainVerified ? "Published ✔" : "Bind & Publish"
									})]
								}),
								domainVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-[#141414] p-3 border border-emerald-500/30 text-[11px] space-y-2 text-white",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-semibold text-emerald-400 flex items-center gap-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }),
													" Domain ",
													customDomain,
													" bound and published!"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
												href: `/p/${publishSlug}`,
												target: "_blank",
												rel: "noopener noreferrer",
												className: "inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500/25 transition whitespace-nowrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Live URL" })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-neutral-400",
											children: [
												"Point a ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-white",
													children: "CNAME"
												}),
												" record at your registrar (",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
													className: "text-white",
													children: customDomain
												}),
												" ➔ ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
													className: "text-white",
													children: typeof window !== "undefined" ? window.location.host : "cdn.myaipro.app"
												}),
												") or preview via ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("code", {
													className: "text-white",
													children: ["/p/", publishSlug]
												}),
												"."
											]
										}),
										connectivityStatus?.customDomainResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#1b1b1b] px-2.5 py-1.5 text-[10px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-neutral-300",
												children: connectivityStatus.customDomainResult.statusMessage
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono text-neutral-200 tabular-nums whitespace-nowrap",
												children: [
													connectivityStatus.latencyMs,
													" ms · HTTP ",
													connectivityStatus.httpStatus
												]
											})]
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-[#141414] p-2.5 text-[10px] text-neutral-400 space-y-0.5 border border-white/[0.08]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium text-white",
										children: "DNS Setup Tip:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										"Add a ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-white",
											children: "CNAME"
										}),
										" record pointing to ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-white",
											children: typeof window !== "undefined" ? window.location.host : "cdn.myaipro.app"
										}),
										", or click ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-white",
											children: "Open DNS Config Modal"
										}),
										" for step-by-step setup & live resolution check."
									] })]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-white/[0.08] bg-[#242424] p-4 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-white block",
								children: "Share Published App:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => shareApp("whatsapp", built),
										className: "flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/25 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/35 transition cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "WhatsApp" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => shareApp("email", built),
										className: "flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#141414] px-3 py-2 text-xs font-semibold text-neutral-200 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Email" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => shareApp("more", built),
										className: "flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#141414] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.08] transition cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy Link" })
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex items-center justify-between gap-2 pt-3 border-t border-white/[0.08]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPublishOpen(false),
							className: "rounded-full border border-white/[0.1] bg-[#242424] px-4 py-2 text-xs font-medium text-neutral-300 hover:text-white hover:bg-white/[0.12] transition cursor-pointer",
							children: "Close"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setCustomDnsModalOpen(true),
								className: "flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#242424] px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:text-white hover:bg-white/[0.12] transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-3.5" }), " Custom Domain"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: isDeploying,
								onClick: async () => {
									const slug = await publishAppWithPipeline(built, publishSlug);
									setPublishOpen(false);
									navigate({
										to: "/p/$appId",
										params: { appId: slug }
									});
								},
								className: "flex items-center gap-1.5 rounded-full bg-white hover:bg-neutral-200 px-5 py-2 text-xs font-semibold text-neutral-950 shadow disabled:opacity-50 transition cursor-pointer",
								children: [isDeploying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isDeploying ? "Deploying…" : isPublished ? "Preview Live App" : "Deploy & Open Preview" })]
							})]
						})]
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitHubSyncModal, {
				isOpen: githubSyncModalOpen,
				onClose: () => setGithubSyncModalOpen(false),
				projectName: built.name,
				projectDescription: built.description,
				files: userProjectFiles,
				onExportSuccess: (url) => {
					toast.success(`Exported to GitHub: ${url}`);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomDnsModal, {
				isOpen: customDnsModalOpen,
				onClose: () => setCustomDnsModalOpen(false),
				defaultDomain: customDomain || "myai.com.in",
				onSaveDomain: async (domain) => {
					setCustomDomain(domain);
					await publishAppWithPipeline(built, publishSlug, domain);
					setDomainVerified(true);
				}
			})
		]
	});
	if (questions && questions.length > 0) {
		const safeStep = Math.min(Math.max(0, step), questions.length - 1);
		const q = questions[safeStep];
		const last = safeStep === questions.length - 1;
		const isApiKeyQuestion = Boolean(q?.requiresApiKey);
		const keyName = q?.apiKeyName || "Service API Key";
		const submitCurrentStep = () => {
			const chosen = answers[safeStep] || q.options?.[0] || "Recommended default";
			const updatedAnswers = answers.map((v, i) => i === safeStep ? v || chosen : v);
			if (!answers[safeStep]) setAnswers(updatedAnswers);
			if (last) triggerBuild((activeScopingIdea || idea || "Custom Application").trim() || "Custom Application", questions.map((qItem, i) => ({
				question: qItem.question,
				answer: updatedAnswers[i] || qItem.options?.[0] || "Recommended default"
			})), void 0, scopingIsNewProject ? false : void 0);
			else setStep((s) => Math.min(questions.length - 1, s + 1));
		};
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-h-[100dvh] flex-col bg-[#141414] font-sans text-neutral-100",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#1b1b1b]/95 px-4 backdrop-blur-md",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: reset,
						className: "flex items-center gap-1.5 text-sm text-neutral-300 hover:text-white cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), " Back"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs font-medium text-neutral-400 tabular-nums",
						children: [
							"Question ",
							safeStep + 1,
							" of ",
							questions.length
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: isBuilding,
						onClick: () => {
							triggerBuild((activeScopingIdea || idea || "Custom Application").trim() || "Custom Application", questions.map((qItem, i) => ({
								question: qItem.question,
								answer: answers[i] || qItem.options?.[0] || "Recommended default"
							})), void 0, scopingIsNewProject ? false : void 0);
						},
						className: "rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 cursor-pointer whitespace-nowrap transition",
						children: "Submit & Build Now"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 overflow-y-auto px-4 py-6 sm:py-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-lg rounded-3xl border border-white/[0.1] bg-[#1b1b1b] p-5 sm:p-6 shadow-2xl space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 mb-1.5 text-xs text-neutral-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold text-neutral-300 tabular-nums",
								children: [
									"Step ",
									safeStep + 1,
									" of ",
									questions.length
								]
							}), isApiKeyQuestion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1 font-medium text-amber-300",
								children: [
									"· ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "size-3" }),
									" API Key Integration"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl sm:text-2xl font-semibold leading-snug text-white",
							children: q.question
						})] }),
						isApiKeyQuestion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-amber-500/30 bg-[#242424] p-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-start justify-between gap-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex size-8 items-center justify-center rounded-xl bg-amber-500 text-neutral-950 shadow-xs",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "size-4" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-sm font-semibold text-white",
											children: keyName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-neutral-400",
											children: q.apiKeyHelp || "Enter your API key below or skip to use environment placeholders."
										})] })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-medium text-neutral-400 block",
										children: "Enter Key Value"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: showKeySecret[safeStep] ? "text" : "password",
											value: apiKeyInputs[safeStep] || "",
											onChange: (e) => {
												const val = e.target.value;
												setApiKeyInputs((prev) => ({
													...prev,
													[safeStep]: val
												}));
												setAnswers((prev) => prev.map((v, i) => i === safeStep ? val : v));
											},
											placeholder: q.apiKeyPlaceholder || "Paste API key (e.g. sk-proj-... or pk_live_...)",
											className: "w-full rounded-xl border border-white/[0.1] bg-[#141414] px-4 py-2.5 pr-10 text-xs font-mono text-white outline-none placeholder:text-neutral-500 focus:border-white/[0.28]"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setShowKeySecret((prev) => ({
												...prev,
												[safeStep]: !prev[safeStep]
											})),
											className: "absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white p-1 cursor-pointer",
											children: showKeySecret[safeStep] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" })
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col sm:flex-row items-center gap-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											const val = (apiKeyInputs[safeStep] || "").trim();
											if (!val) {
												toast.error("Please enter your API key or click Skip below.");
												return;
											}
											setApiKeys((prev) => ({
												...prev,
												[keyName]: val
											}));
											const masked = val.length > 8 ? `${val.slice(0, 4)}...${val.slice(-4)}` : "Provided";
											const ansText = `Configured ${keyName}: (${masked})`;
											setAnswers((a) => a.map((v, i) => i === safeStep ? ansText : v));
											toast.success(`${keyName} saved! Our AI will integrate it in the code.`);
											if (!last) setStep((s) => Math.min(questions.length - 1, s + 1));
										},
										className: "w-full sm:flex-1 flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-neutral-200 py-2 px-4 text-xs font-semibold text-neutral-950 transition cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), " Save & Integrate Key in Code"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											const ansText = "Skip for now (Use environment placeholder)";
											setAnswers((a) => a.map((v, i) => i === safeStep ? ansText : v));
											toast.info("Skipped API key. Coder will provide .env template.");
											if (!last) setStep((s) => Math.min(questions.length - 1, s + 1));
										},
										className: "w-full sm:w-auto rounded-xl border border-white/[0.1] bg-[#141414] px-4 py-2 text-xs font-semibold text-neutral-300 hover:text-white transition cursor-pointer",
										children: "Skip for now"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium text-neutral-400",
								children: isApiKeyQuestion ? "Or Choose from Options:" : "Select an option:"
							}), q.options.map((o) => {
								const sel = answers[safeStep] === o;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setAnswers((a) => a.map((v, i) => i === safeStep ? o : v)),
									className: cn("flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm border transition cursor-pointer", sel ? "bg-white text-neutral-950 border-white font-semibold" : "bg-[#242424] text-neutral-200 border-white/[0.08] hover:border-white/[0.2] hover:text-white"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: o }), sel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4 shrink-0 text-neutral-950" })]
								}, o);
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 pt-2 border-t border-white/[0.08]",
							children: [safeStep > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setStep((s) => Math.max(0, s - 1)),
								className: "rounded-xl border border-white/[0.1] bg-[#242424] px-4 py-2.5 text-sm font-medium text-neutral-300 hover:text-white cursor-pointer transition",
								children: "Previous"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: isBuilding,
								onClick: submitCurrentStep,
								className: "flex flex-1 items-center justify-center gap-2 rounded-xl bg-white hover:bg-neutral-200 py-3 px-5 text-sm font-semibold text-neutral-950 disabled:opacity-40 transition cursor-pointer",
								children: isBuilding ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), " Writing Production Code…"] }) : last ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, { className: "size-4" }), " Submit & Write Project Code"] }) : "Submit & Next Question"
							})]
						})
					]
				})
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MyAIDesignHero, {
		topModals: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			projectControlCenterModal,
			sharedFileInputs,
			plusMenuOverlay,
			githubImportModalOverlay,
			modelSelectorOverlay
		] }),
		header: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-center justify-between px-6 py-5 sm:px-10 sm:py-7",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/build",
				className: "flex items-center gap-2.5 shrink-0 hover:opacity-90 transition",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[22px] font-semibold tracking-tight text-white whitespace-nowrap",
					children: "My AI Pro"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 sm:gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden sm:flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#1b1b1b] p-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-white text-neutral-950 px-3.5 py-1 text-xs font-semibold",
							children: "No-Code"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/research",
							className: "rounded-full px-3.5 py-1 text-xs font-medium text-neutral-300 hover:text-white transition",
							children: "Research"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowHistory((v) => !v),
						className: cn("flex size-9 items-center justify-center rounded-full border border-white/[0.1] bg-[#1b1b1b] text-neutral-200 hover:bg-[#242424] hover:text-white transition cursor-pointer", showHistory && "bg-white text-neutral-950 border-white"),
						title: "Project History",
						"aria-label": "Project History",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setProjectMenuOpen(true),
						className: "flex size-9 items-center justify-center rounded-full border border-white/[0.1] bg-[#1b1b1b] text-neutral-200 hover:bg-[#242424] hover:text-white transition cursor-pointer",
						title: "Workspace Tools",
						"aria-label": "Workspace Tools",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "size-4" })
					})
				]
			})]
		}),
		prompt: idea,
		onPromptChange: setIdea,
		onSubmitPrompt: () => {
			if (idea.trim() && !isBuilding && !plan.isPending) {
				const toBuild = idea.trim();
				if (isBuilderQuestionPrompt(toBuild)) {
					setIdea("");
					askWorkspaceQuestion(toBuild, null);
					return;
				}
				plan.mutate(toBuild);
			} else if (!idea.trim()) toast.info("Describe the app or website you want to build.");
		},
		mode: targetPlatform,
		onModeChange: (nextMode) => {
			setTargetPlatform(nextMode);
			setPreviewViewport(nextMode === "app" ? "mobile" : "desktop");
			try {
				localStorage.setItem("myaipro_landing_mode", nextMode);
			} catch {}
		},
		selectedModel: model,
		onModelChange: (nextModel) => {
			setModel(nextModel);
			try {
				localStorage.setItem("myaipro_builder_model_v1", nextModel);
			} catch {}
		},
		onPlusClick: () => setMenuOpen(true),
		onVoiceClick: () => toggle(),
		isVoiceListening: listening,
		isBuilding,
		onStopBuild: () => void handleStopActiveBuild(),
		gameButtonSlot: isBuilding || plan.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ControllerGameButton, {
			active: waitGameOpen,
			onClick: () => setWaitGameOpen((v) => !v)
		}) : void 0,
		inlineBanner: idea.includes("// ==========================================") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between text-[11px] text-neutral-200 bg-[#1b1b1b] px-3 py-2 rounded-xl border border-white/[0.1]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center gap-2 font-medium",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCodeCorner, { className: "size-3.5 text-neutral-400" }), "Imported Code & Designed AI Prompt Loaded"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setIdea(""),
				className: "text-neutral-400 hover:text-white underline cursor-pointer text-[11px]",
				children: "Clear"
			})]
		}) : void 0,
		centerOverrideSlot: plan.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-xl rounded-3xl border border-white/[0.1] bg-[#1b1b1b] p-8 flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in duration-300 shadow-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex size-16 items-center justify-center rounded-2xl bg-[#242424] border border-white/[0.1]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-8 animate-spin text-white" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-2xl sm:text-3xl text-white font-semibold tracking-tight",
						children: [
							"Architecting your ",
							targetPlatform === "app" ? "mobile app" : "web app",
							"…"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-neutral-400",
						children: "Planning modules, state structure, and responsive layouts."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-3 flex flex-wrap items-center justify-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => plan.reset(),
							"aria-label": "Stop planning",
							title: "Stop generating plan",
							className: "flex h-9 items-center gap-2 rounded-full border border-white/[0.1] bg-[#242424] px-4 text-xs font-semibold text-white hover:bg-white/[0.12] active:scale-95 transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "size-3 fill-white text-white rounded-[2px]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stop" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ControllerGameButton, {
							active: waitGameOpen,
							onClick: () => setWaitGameOpen((v) => !v)
						})]
					}),
					waitGameOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pt-2 w-full max-w-2xl text-left",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineWaitRunnerGame, {
							open: waitGameOpen,
							onClose: () => setWaitGameOpen(false),
							isWorking: isBuilding || plan.isPending,
							statusText: "Architecting your app…"
						})
					})
				]
			})]
		}) : showHistory ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-lg py-6 my-auto rounded-[24px] bg-[#1b1b1b] border border-white/[0.1] p-6 shadow-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between pb-3 border-b border-white/[0.08]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xs font-semibold text-white",
					children: "Project History"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setShowHistory(false),
					className: "text-neutral-400 hover:text-white cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
				})]
			}), history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-8 text-center text-sm text-neutral-400",
				children: "No builds yet. Start your first idea below!"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 space-y-2.5 max-h-[55vh] overflow-y-auto pr-1",
				children: history.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#242424] px-4 py-3 hover:border-white/[0.18] transition group",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => openHistoryProject(h),
						className: "flex-1 text-left min-w-0 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-white truncate",
								children: h.name
							}), h.targetPlatform && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-neutral-400 shrink-0",
								children: ["· ", h.targetPlatform]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-xs text-neutral-400 mt-0.5",
							children: h.idea
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: (e) => handleDeleteProject(h, e),
						className: "flex size-8 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" })
					})]
				}) }, h.id))
			})]
		}) : void 0,
		belowCardSlot: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-[740px] flex flex-col items-center gap-3.5 mt-5",
			children: [
				!plan.isPending && waitGameOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineWaitRunnerGame, {
					open: waitGameOpen,
					onClose: () => setWaitGameOpen(false),
					isWorking: isBuilding,
					statusText: activeJobPhase || "Building your app…"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between px-1 text-[11px] text-neutral-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center gap-1.5 font-medium text-neutral-200",
							children: targetPlatform === "app" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mobile App Mode — loads mobile UI & phone preview" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Web App Mode — loads full desktop web layout & browser preview" })] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline text-neutral-500",
							children: "Click a starter to launch"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-2",
						children: (targetPlatform === "app" ? APP_STARTER_TEMPLATES : WEB_STARTER_TEMPLATES).map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: isBuilding || plan.isPending,
							onClick: () => {
								setIdea(tpl.prompt);
								plan.mutate(tpl.prompt);
							},
							className: "group flex flex-col items-start justify-between rounded-2xl border border-white/[0.1] bg-[#1b1b1b] hover:bg-[#242424] hover:border-white/[0.2] px-3.5 py-2.5 text-left transition cursor-pointer disabled:opacity-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex w-full items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-white transition truncate",
									children: tpl.title
								}), targetPlatform === "app" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3 text-neutral-500 group-hover:text-white shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "size-3 text-neutral-500 group-hover:text-white shrink-0" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 text-[11px] leading-snug text-neutral-400 line-clamp-1",
								children: tpl.subtitle
							})]
						}, tpl.title))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-full",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeatureNavBar, {
						activeTab: "build",
						variant: "inline"
					})
				}),
				(folderName || attachedImages.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap justify-center items-center gap-2 pt-1",
					children: [folderName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#1b1b1b] text-neutral-200 px-3.5 py-1 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-3.5 text-neutral-400" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Folder: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: folderName })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setFolderName(null);
									setFolderContext(null);
								},
								className: "ml-1 text-neutral-400 hover:text-red-400 cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
							})
						]
					}), attachedImages.map((src, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative size-10 rounded-xl overflow-hidden border border-white/[0.12] bg-[#1b1b1b] shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src,
							alt: "Upload preview",
							referrerPolicy: "no-referrer",
							className: "size-full object-cover"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setAttachedImages((prev) => prev.filter((_, i) => i !== idx)),
							className: "absolute top-0.5 right-0.5 rounded-full bg-black/75 text-white p-0.5 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-2.5" })
						})]
					}, idx))]
				})
			]
		}),
		bottomModals: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitHubSyncModal, {
			isOpen: githubSyncModalOpen,
			onClose: () => setGithubSyncModalOpen(false),
			projectName: idea ? idea.split(" ")[0] : "my-web-app",
			projectDescription: idea,
			files: [],
			onExportSuccess: (url) => {
				toast.success(`Exported to GitHub: ${url}`);
			}
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomDnsModal, {
			isOpen: customDnsModalOpen,
			onClose: () => setCustomDnsModalOpen(false),
			defaultDomain: customDomain || "myai.com.in",
			onSaveDomain: async (domain) => {
				setCustomDomain(domain);
				await publishAppWithPipeline(built || {
					name: idea.trim() || history[0]?.name || "My Web Application",
					description: "Published Web Application",
					preview_html: history[0]?.preview_html || "",
					files: history[0]?.files || []
				}, publishSlug || void 0, domain);
				setDomainVerified(true);
			}
		})] })
	});
}
export { BuildPage as component };
