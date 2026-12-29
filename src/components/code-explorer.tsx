import { useMemo, useState, useEffect, useRef } from "react";
import {
  ChevronDown,
  ChevronRight,
  Search,
  Copy,
  FileCode2,
  FileJson,
  FileText,
  Braces,
  X,
  Download,
  Github,
  Check,
  Folder,
  FolderOpen,
  Plus,
  Terminal,
  Code2,
  Sparkles,
  Play,
  ShieldCheck,
  Loader2,
  Trash2,
  Pencil,
  Save,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import JSZip from "jszip";

export type CodeFile = { path: string; language: string; content: string };

type Node = { name: string; path: string; file?: CodeFile; children: Node[] };

function buildTree(files: CodeFile[]): Node[] {
  const root: Node = { name: "", path: "", children: [] };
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
          ...(isLeaf ? { file: f } : {}),
        };
        cur.children.push(next);
      }
      cur = next;
    });
  }
  const sort = (n: Node[]) => {
    n.sort((a, b) => (!!a.file === !!b.file ? a.name.localeCompare(b.name) : a.file ? 1 : -1));
    n.forEach((c) => sort(c.children));
  };
  sort(root.children);
  return root.children;
}

function iconFor(name: string) {
  if (name.endsWith(".json")) return FileJson;
  if (name.endsWith(".md") || name.endsWith(".txt")) return FileText;
  if (name.endsWith(".css") || name.endsWith(".html")) return Braces;
  return FileCode2;
}

/* ---------------- Enhanced Syntax Highlighting (Classic Blue & Pink Palette) ---------------- */

const KEYWORDS =
  "abstract|as|async|await|break|case|catch|class|const|continue|def|default|delete|do|elif|else|enum|except|export|extends|finally|for|from|function|if|implements|import|in|instanceof|interface|is|lambda|let|new|none|not|null|or|and|pass|print|private|public|raise|return|self|static|super|switch|this|throw|true|false|try|type|typeof|undefined|var|void|while|with|yield|struct|func|package|use|fn|impl|match|pub|mut";

const RULES: { cls: string; re: RegExp }[] = [
  // Strings in bright cyan
  { cls: "text-cyan-300", re: new RegExp(`("""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)`, "g") },
  // Comments in muted sky blue
  { cls: "text-blue-300/40 italic", re: /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)/g },
  // Keywords in vibrant glowing pink
  { cls: "text-pink-400 font-semibold", re: new RegExp(`\\b(${KEYWORDS})\\b`, "g") },
  // Numbers in light pink/amber
  { cls: "text-pink-300 font-mono", re: /\b(\d+(?:\.\d+)?)\b/g },
  // Types & Components in luminous electric blue
  { cls: "text-blue-300 font-medium", re: /\b([A-Z][A-Za-z0-9_]+)\b/g },
  // Function calls in bright sky blue
  { cls: "text-sky-300", re: /\b([a-zA-Z_][\w]*)(?=\()/g },
];

const KEYWORDS_SET = new Set(KEYWORDS.split("|"));

const COMBINED_TOKEN_RE = new RegExp(
  `("""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`|\\/\\/[^\\n]*|#[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|\\b(?:${KEYWORDS})\\b|\\b\\d+(?:\\.\\d+)?\\b|\\b[A-Z][A-Za-z0-9_]+\\b|\\b[a-zA-Z_][\\w]*(?=\\())`,
  "g",
);

type Tok = { text: string; cls?: string };

function tokenize(code: string): Tok[] {
  if (!code) return [];
  const toks: Tok[] = [];
  let last = 0;
  COMBINED_TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = COMBINED_TOKEN_RE.exec(code)) !== null) {
    if (m.index > last) {
      toks.push({ text: code.slice(last, m.index) });
    }
    const text = m[0];
    let cls = "text-sky-300";
    if (text.startsWith('"') || text.startsWith("'") || text.startsWith("`")) {
      cls = "text-cyan-300";
    } else if (text.startsWith("//") || text.startsWith("#") || text.startsWith("/*")) {
      cls = "text-blue-300/45 italic";
    } else if (KEYWORDS_SET.has(text)) {
      cls = "text-pink-400 font-semibold";
    } else if (/^\d/.test(text)) {
      cls = "text-pink-300 font-mono";
    } else if (/^[A-Z]/.test(text)) {
      cls = "text-blue-300 font-medium";
    }
    toks.push({ text, cls });
    last = m.index + text.length;
    if (text.length === 0) COMBINED_TOKEN_RE.lastIndex++;
  }
  if (last < code.length) {
    toks.push({ text: code.slice(last) });
  }
  return toks;
}

const INITIAL_LINE_WINDOW = 450;

function HighlightedCode({ code }: { code: string }) {
  const [showAllLines, setShowAllLines] = useState(false);

  useEffect(() => {
    setShowAllLines(false);
  }, [code]);

  const allLines = useMemo(() => code.split("\n"), [code]);
  const visibleLines = useMemo(
    () => (showAllLines || allLines.length <= INITIAL_LINE_WINDOW ? allLines : allLines.slice(0, INITIAL_LINE_WINDOW)),
    [allLines, showAllLines],
  );

  // Memoize tokenized spans so unrelated UI updates (search/terminal/polling) never re-run tokenization
  const tokenizedLines = useMemo(() => {
    // Above 1,800 lines, keep fast plain-text rendering when expanded to guarantee 60fps on Android/Wear
    if (visibleLines.length > 1800) return null;
    return visibleLines.map((line) => tokenize(line));
  }, [visibleLines]);

  const remainingCount = allLines.length - visibleLines.length;

  return (
    <div className="space-y-2">
      <pre className="min-w-full font-mono text-[12px] sm:text-[12.5px] leading-relaxed text-neutral-200 select-text">
        {visibleLines.map((line, i) => (
          <div key={i} className="flex hover:bg-white/[0.04] px-1.5 sm:px-2 rounded-sm transition-colors">
            <span className="w-9 sm:w-10 shrink-0 select-none pr-3 sm:pr-4 text-right text-neutral-600 font-mono text-xs tabular-nums">
              {i + 1}
            </span>
            <code className="whitespace-pre flex-1">
              {tokenizedLines
                ? tokenizedLines[i].map((t, j) => (
                    <span key={j} className={t.cls}>
                      {t.text}
                    </span>
                  ))
                : line}
            </code>
          </div>
        ))}
      </pre>
      {remainingCount > 0 && (
        <div className="pt-2 pb-4 flex items-center justify-center">
          <button
            type="button"
            onClick={() => setShowAllLines(true)}
            className="rounded-xl border border-white/[0.12] bg-[#242424] hover:bg-white/[0.1] px-4 py-2 text-xs font-semibold text-neutral-200 transition cursor-pointer"
          >
            Show remaining {remainingCount} lines ({allLines.length} total)
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Tree Row ---------------- */

function Row({
  node,
  depth,
  open,
  toggle,
  activePath,
  onPick,
}: {
  node: Node;
  depth: number;
  open: Record<string, boolean>;
  toggle: (p: string) => void;
  activePath?: string;
  onPick: (f: CodeFile) => void;
}) {
  const isOpen = open[node.path] ?? true;
  if (node.file) {
    const Icon = iconFor(node.name);
    const isSelected = activePath === node.path;
    return (
      <button
        onClick={() => onPick(node.file!)}
        style={{ paddingLeft: 12 + depth * 14 }}
        className={cn(
          "flex w-full items-center gap-2 rounded-xl py-1.5 pr-2.5 text-left text-xs transition cursor-pointer group",
          isSelected
            ? "bg-white/[0.1] border-l-2 border-white text-white font-semibold"
            : "text-neutral-400 hover:bg-white/[0.06] hover:text-white",
        )}
      >
        <Icon className={cn("size-3.5 shrink-0", isSelected ? "text-white" : "text-neutral-500 group-hover:text-neutral-300")} />
        <span className="truncate">{node.name}</span>
      </button>
    );
  }
  return (
    <div>
      <button
        onClick={() => toggle(node.path)}
        style={{ paddingLeft: 12 + depth * 14 }}
        className="flex w-full items-center gap-2 rounded-xl py-1.5 pr-2.5 text-left text-xs font-semibold text-neutral-300 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
      >
        {isOpen ? <ChevronDown className="size-3.5 shrink-0 text-neutral-400" /> : <ChevronRight className="size-3.5 shrink-0 text-neutral-500" />}
        {isOpen ? (
          <FolderOpen className="size-3.5 shrink-0 text-neutral-300" />
        ) : (
          <Folder className="size-3.5 shrink-0 text-neutral-500" />
        )}
        <span className="truncate">{node.name}</span>
        <span className="ml-auto text-[10px] text-neutral-500 font-normal">
          {node.children.length}
        </span>
      </button>
      {isOpen &&
        node.children.map((c) => (
          <Row
            key={c.path}
            node={c}
            depth={depth + 1}
            open={open}
            toggle={toggle}
            activePath={activePath}
            onPick={onPick}
          />
        ))}
    </div>
  );
}

/* ---------------- Main Split-Pane CodeExplorer Component ---------------- */

export type TerminalLogEntry = {
  id: string;
  kind: "cmd" | "out" | "err" | "sys";
  text: string;
};

export function CodeExplorer({
  files,
  appName = "my-app",
  onUpdateFiles,
  onExportGitHub,
  initialTerminalOpen = false,
  initialTerminalLogs,
  onRunTerminalCommand,
  onRunTests,
  onActiveFileChange,
  compactIdeMode = false,
}: {
  files: CodeFile[];
  appName?: string;
  onUpdateFiles?: (updated: CodeFile[]) => void;
  onExportGitHub?: () => void;
  initialTerminalOpen?: boolean;
  initialTerminalLogs?: TerminalLogEntry[];
  onRunTerminalCommand?: (cmd: string) => Promise<{ output: string; exitCode: number; cwd?: string }>;
  onRunTests?: () => Promise<{ checks: { title: string; detail: string; passed: boolean }[]; terminalOutput: string; exitCode?: number }>;
  onActiveFileChange?: (path: string) => void;
  compactIdeMode?: boolean;
}) {
  // Ensure there are always real multi-file codebase items
  const resolvedFiles = useMemo(() => {
    if (files && files.length > 0) return files;
    return [
      {
        path: "src/App.tsx",
        language: "typescript",
        content: `import React, { useState } from 'react';\n\nexport default function App() {\n  const [count, setCount] = useState(0);\n  return (\n    <div className="min-h-screen bg-slate-950 text-white p-8 font-sans">\n      <header className="max-w-4xl mx-auto flex items-center justify-between border-b border-blue-500/20 pb-4">\n        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-pink-400 bg-clip-text text-transparent">\n          ${appName}\n        </h1>\n        <button onClick={() => setCount(c => c + 1)} className="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white">\n          Clicks: {count}\n        </button>\n      </header>\n    </div>\n  );\n}\n`,
      },
      {
        path: "index.html",
        language: "html",
        content: `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>${appName}</title>\n    <script src="https://cdn.tailwindcss.com"></script>\n  </head>\n  <body class="bg-slate-950 text-white">\n    <div id="root"></div>\n  </body>\n</html>\n`,
      },
      {
        path: "package.json",
        language: "json",
        content: `{\n  "name": "${appName.toLowerCase().replace(/[^a-z0-9-]+/g, "-")}",\n  "version": "1.0.0",\n  "type": "module",\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build"\n  },\n  "dependencies": {\n    "react": "^18.3.1",\n    "react-dom": "^18.3.1",\n    "lucide-react": "^0.475.0"\n  }\n}\n`,
      },
    ];
  }, [files, appName]);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  // Default selected to App.jsx/App.tsx or index.html or first non-CSS file so code is immediately visible
  const [selected, setSelected] = useState<CodeFile>(() => {
    return (
      resolvedFiles.find((f) =>
        /(^|\/)(App\.(jsx|tsx)|FlowCanvas\.jsx|MainWorkspace\.jsx|index\.html)$/i.test(f.path),
      ) ||
      resolvedFiles.find((f) => /\.(jsx|js|tsx|ts|py|html)$/i.test(f.path)) ||
      resolvedFiles[0]
    );
  });

  const [downloadingZip, setDownloadingZip] = useState(false);
  const [showNewFileInput, setShowNewFileInput] = useState(false);
  const [newFilePath, setNewFilePath] = useState("");
  const [isEditingCode, setIsEditingCode] = useState(false);
  const [editDraft, setEditDraft] = useState("");
  const [mobilePane, setMobilePane] = useState<"code" | "files">("code");
  const [terminalOpen, setTerminalOpen] = useState(Boolean(initialTerminalOpen));
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalRunning, setTerminalRunning] = useState(false);
  const [terminalCwd, setTerminalCwd] = useState("~/workspace");
  const lastSelectedPathRef = useRef<string | undefined>(selected?.path);

  // Keep selected in sync if files list changes or an open file is updated live
  useEffect(() => {
    if (resolvedFiles.length === 0) return;
    const match = resolvedFiles.find((f) => f.path === selected?.path);
    if (!match) {
      setSelected(
        resolvedFiles.find((f) =>
          /(^|\/)(App\.(jsx|tsx)|FlowCanvas\.jsx|MainWorkspace\.jsx|index\.html)$/i.test(f.path),
        ) ||
          resolvedFiles.find((f) => /\.(jsx|js|tsx|ts|py|html)$/i.test(f.path)) ||
          resolvedFiles[0],
      );
    } else if (match.content !== selected?.content && !isEditingCode) {
      setSelected(match);
    }
  }, [resolvedFiles, selected, isEditingCode]);

  const onActiveFileChangeRef = useRef(onActiveFileChange);
  onActiveFileChangeRef.current = onActiveFileChange;

  useEffect(() => {
    if (selected?.path) {
      onActiveFileChangeRef.current?.(selected.path);
    }
    if (lastSelectedPathRef.current !== selected?.path) {
      lastSelectedPathRef.current = selected?.path;
      setIsEditingCode(false);
      setEditDraft(selected?.content || "");
    }
  }, [selected?.path, selected?.content]);

  function handleSaveCodeEdit() {
    if (!selected) return;
    const updatedFile: CodeFile = { ...selected, content: editDraft };
    const nextFiles = resolvedFiles.map((f) => (f.path === selected.path ? updatedFile : f));
    onUpdateFiles?.(nextFiles);
    setSelected(updatedFile);
    setIsEditingCode(false);
    toast.success(`Saved ${selected.path}`);
  }
  const [terminalLogs, setTerminalLogs] = useState<TerminalLogEntry[]>(() =>
    initialTerminalLogs && initialTerminalLogs.length > 0
      ? initialTerminalLogs
      : [
          {
            id: "init-1",
            kind: "sys",
            text: `Workspace ready for "${appName}" (${resolvedFiles.length} files). Type a command (run, test, npm install, node ..., python3 ..., ls, help).`,
          },
        ],
  );
  const terminalBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialTerminalOpen) {
      setTerminalOpen(true);
    }
  }, [initialTerminalOpen]);

  useEffect(() => {
    if (initialTerminalLogs && initialTerminalLogs.length > 0) {
      setTerminalLogs(initialTerminalLogs);
    } else {
      setTerminalLogs([
        {
          id: `init-${appName}`,
          kind: "sys",
          text: `Workspace ready for "${appName}" (${resolvedFiles.length} files). Type a command (run, test, npm install, node ..., python3 ..., ls, help).`,
        },
      ]);
    }
  }, [initialTerminalLogs, appName, resolvedFiles.length]);

  useEffect(() => {
    if (terminalOpen) {
      terminalBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalLogs, terminalOpen]);

  async function executeTerminalCommand(rawCmd: string) {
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
    setTerminalLogs((prev) => [...prev, { id: cmdId, kind: "cmd", text: `${terminalCwd} $ ${cmd}` }]);

    if (!onRunTerminalCommand) {
      setTerminalLogs((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          kind: "err",
          text: "Terminal runner is not attached in this view.",
        },
      ]);
      return;
    }

    setTerminalRunning(true);
    try {
      const res = await onRunTerminalCommand(cmd);
      if (res.cwd) setTerminalCwd(res.cwd);
      setTerminalLogs((prev) => [
        ...prev,
        {
          id: `out-${Date.now()}`,
          kind: res.exitCode === 0 ? "out" : "err",
          text: res.output || `(exit ${res.exitCode})`,
        },
      ]);
    } catch (err: any) {
      setTerminalLogs((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          kind: "err",
          text: err?.message || "Command execution failed.",
        },
      ]);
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
    setTerminalLogs((prev) => [
      ...prev,
      { id: `cmd-test-${Date.now()}`, kind: "cmd", text: `${terminalCwd} $ run-tests` },
    ]);
    setTerminalRunning(true);
    try {
      const res = await onRunTests();
      const summaryLines = res.checks.map((c) => `${c.passed ? "PASS" : "FAIL"} · ${c.title}: ${c.detail}`);
      setTerminalLogs((prev) => [
        ...prev,
        {
          id: `out-test-${Date.now()}`,
          kind: res.checks.every((c) => c.passed) ? "out" : "err",
          text: `${res.terminalOutput}\n\n${summaryLines.join("\n")}`,
        },
      ]);
    } catch (err: any) {
      setTerminalLogs((prev) => [
        ...prev,
        { id: `err-test-${Date.now()}`, kind: "err", text: err?.message || "Test execution failed." },
      ]);
    } finally {
      setTerminalRunning(false);
    }
  }

  const q = query.trim().toLowerCase();
  const filteredFiles = useMemo(() => {
    if (!q) return resolvedFiles;
    return resolvedFiles.filter(
      (f) => f.path.toLowerCase().includes(q) || f.content.toLowerCase().includes(q),
    );
  }, [resolvedFiles, q]);

  const tree = useMemo(() => buildTree(filteredFiles), [filteredFiles]);

  function copy(f: CodeFile) {
    navigator.clipboard.writeText(f.content);
    toast.success(`Copied ${f.path}`);
  }

  async function handleDownloadZip() {
    try {
      setDownloadingZip(true);
      const zip = new JSZip();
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
    const lang = finalPath.endsWith(".json")
      ? "json"
      : finalPath.endsWith(".html")
        ? "html"
        : finalPath.endsWith(".css")
          ? "css"
          : finalPath.endsWith(".py")
            ? "python"
            : "javascript";
    const newF: CodeFile = {
      path: finalPath,
      language: lang,
      content:
        lang === "python"
          ? `# ${finalPath}\n# Created for ${appName}\n\ndef main():\n    print("Running ${finalPath}")\n`
          : `// ${finalPath}\n// Component created for ${appName}\n\nexport default function Component() {\n  return <div>Component: ${finalPath}</div>;\n}\n`,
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

  // Top quick file tabs (e.g. App.tsx, index.html, package.json)
  const topTabs = useMemo(() => {
    return resolvedFiles.slice(0, 6);
  }, [resolvedFiles]);

  return (
    <div className={cn("flex h-full w-full flex-col overflow-hidden text-neutral-100 font-sans", compactIdeMode ? "bg-[#080a0f]" : "bg-[#141414]")}>
      {/* Top Bar */}
      <div className={cn("flex shrink-0 items-center justify-between border-b border-white/[0.08] px-4", compactIdeMode ? "h-11 bg-[#0b0d14]" : "h-14 bg-[#1b1b1b]")}>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 rounded-xl bg-[#161923] border border-white/[0.1] px-2.5 py-1 text-xs font-semibold text-white">
            <Code2 className="size-3.5 text-blue-400" />
            <span className="truncate max-w-[140px] sm:max-w-none">{appName}</span>
          </div>

          {/* Quick Tabs */}
          <div className="hidden sm:flex items-center gap-1 ml-2">
            {topTabs.map((f) => {
              const active = selected?.path === f.path;
              return (
                <button
                  key={f.path}
                  onClick={() => {
                    setSelected(f);
                    setMobilePane("code");
                  }}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs transition cursor-pointer",
                    active
                      ? "bg-white/[0.12] border border-white/[0.18] text-white font-semibold"
                      : "text-neutral-400 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <span className="truncate max-w-[120px]">{f.path.split("/").pop()}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Mobile Pane Switcher */}
          <div className="flex sm:hidden rounded-lg bg-[#242424] p-0.5 border border-white/[0.1] text-xs">
            <button
              onClick={() => setMobilePane("files")}
              className={cn("px-2 py-1 rounded", mobilePane === "files" ? "bg-white text-neutral-950 font-semibold" : "text-neutral-400")}
            >
              Files
            </button>
            <button
              onClick={() => setMobilePane("code")}
              className={cn("px-2 py-1 rounded", mobilePane === "code" ? "bg-white text-neutral-950 font-semibold" : "text-neutral-400")}
            >
              Code
            </button>
          </div>

          {onRunTerminalCommand && (
            <>
              <button
                type="button"
                onClick={() => void executeTerminalCommand("run")}
                disabled={terminalRunning}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-600/15 hover:bg-emerald-600/25 px-3 py-1.5 text-xs font-bold text-emerald-300 transition active:scale-95 cursor-pointer disabled:opacity-50"
                title="Run project code in terminal"
              >
                {terminalRunning ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3.5 text-emerald-400" />}
                <span className="hidden sm:inline">Run</span>
              </button>

              <button
                type="button"
                onClick={() => void handleRunTestsClick()}
                disabled={terminalRunning}
                className="flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] hover:bg-white/[0.1] px-3 py-1.5 text-xs font-bold text-neutral-200 transition active:scale-95 cursor-pointer disabled:opacity-50"
                title="Run automated project tests"
              >
                <ShieldCheck className="size-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Test</span>
              </button>

              <button
                type="button"
                onClick={() => setTerminalOpen((v) => !v)}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition active:scale-95 cursor-pointer",
                  terminalOpen
                    ? "border-white/30 bg-white text-neutral-950"
                    : "border-white/[0.12] bg-[#242424] text-neutral-200 hover:bg-white/[0.1]",
                )}
                title="Toggle integrated workspace terminal"
              >
                <Terminal className="size-3.5" />
                <span className="hidden md:inline">Terminal</span>
              </button>
            </>
          )}

          <button
            onClick={() => selected && copy(selected)}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] hover:bg-white/[0.1] px-3 py-1.5 text-xs font-semibold text-neutral-200 transition active:scale-95 cursor-pointer"
            title="Copy current file code"
          >
            <Copy className="size-3.5 text-neutral-300" />
            <span className="hidden sm:inline">Copy Code</span>
          </button>

          <button
            onClick={handleDownloadZip}
            disabled={downloadingZip}
            className="flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-1.5 text-xs font-bold text-neutral-950 transition active:scale-95 cursor-pointer shadow-sm"
            title="Download full project code as ZIP"
          >
            <Download className="size-3.5" />
            <span className="hidden sm:inline">Export ZIP</span>
          </button>

          {onExportGitHub && (
            <button
              onClick={onExportGitHub}
              className="flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] hover:bg-white/[0.1] px-3.5 py-1.5 text-xs font-semibold text-white transition active:scale-95 cursor-pointer"
              title="Export codebase directly to GitHub repository"
            >
              <Github className="size-3.5 text-white" />
              <span className="hidden sm:inline">Export to GitHub</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Split Layout: Left File Explorer + Right Code Viewer */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left Explorer Pane */}
        <div
          className={cn(
            "w-full sm:w-56 md:w-64 shrink-0 border-r border-white/[0.08] flex flex-col overflow-hidden",
            compactIdeMode ? "bg-[#0a0c12]" : "bg-[#181818]",
            mobilePane === "files" ? "flex" : "hidden sm:flex",
          )}
        >
          {/* Prominent + New File Button (Screenshot 2 style) */}
          <div className="p-2.5 border-b border-white/[0.08] space-y-2">
            {showNewFileInput ? (
              <div className="flex items-center gap-1.5">
                <input
                  value={newFilePath}
                  onChange={(e) => setNewFilePath(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCreateFile();
                    if (e.key === "Escape") setShowNewFileInput(false);
                  }}
                  autoFocus
                  placeholder="src/App.tsx"
                  className="flex-1 min-w-0 rounded-lg bg-[#080a0f] border border-blue-500/40 px-2.5 py-1.5 text-xs text-white outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={handleCreateFile}
                  className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer shrink-0"
                >
                  Add
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowNewFileInput(true)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#12151f] hover:bg-[#191d2b] hover:border-white/[0.18] py-2 px-3 text-xs font-medium text-neutral-200 transition cursor-pointer"
              >
                <Plus className="size-3.5 text-neutral-300" />
                <span>New File</span>
              </button>
            )}

            <div className="flex items-center gap-2 rounded-lg bg-[#12151f] border border-white/[0.08] px-2.5 py-1.5 text-xs text-white">
              <Search className="size-3.5 text-neutral-400 shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search files..."
                className="w-full bg-transparent outline-none placeholder:text-neutral-500 text-xs"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} className="text-neutral-400 hover:text-white cursor-pointer">
                  <X className="size-3" />
                </button>
              )}
            </div>
          </div>

          <div className="px-3 py-1.5 flex items-center justify-between border-b border-white/[0.06] text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
            <span>FILES ({resolvedFiles.length})</span>
          </div>

          {/* Tree View */}
          <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {tree.map((n) => (
              <Row
                key={n.path}
                node={n}
                depth={0}
                open={open}
                toggle={(p) => setOpen((o) => ({ ...o, [p]: !(o[p] ?? true) }))}
                activePath={selected?.path}
                onPick={(f) => {
                  setSelected(f);
                  setMobilePane("code");
                }}
              />
            ))}
          </div>
        </div>

        {/* Right Code Editor Pane (ALWAYS SHOWS CODE!) */}
        <div
          className={cn(
            "flex-1 min-h-0 flex-col overflow-hidden",
            compactIdeMode ? "bg-[#080a0f]" : "bg-[#141414]",
            mobilePane === "code" ? "flex" : "hidden sm:flex",
          )}
        >
          {selected ? (
            <>
              {/* File Header Bar */}
              <div className={cn("flex h-10 shrink-0 items-center justify-between border-b border-white/[0.08] px-4 text-xs gap-2", compactIdeMode ? "bg-[#0b0d14]" : "bg-[#1b1b1b]")}>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono font-semibold text-neutral-200 truncate">{selected.path}</span>
                  <span className="rounded-full bg-[#161923] border border-white/[0.1] px-2 py-0.5 text-[10px] font-semibold text-neutral-300 shrink-0">
                    {selected.language || "javascript"}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden md:inline text-neutral-500 text-[11px]">
                    {(isEditingCode ? editDraft : selected.content).split("\n").length} lines · {(new Blob([isEditingCode ? editDraft : selected.content]).size / 1024).toFixed(1)} KB
                  </span>
                  {isEditingCode ? (
                    <>
                      <button
                        type="button"
                        onClick={handleSaveCodeEdit}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-white transition cursor-pointer"
                        title="Save changes (Ctrl/Cmd+S)"
                      >
                        <Save className="size-3" />
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditDraft(selected.content);
                          setIsEditingCode(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#161923] hover:bg-white/[0.1] px-2.5 py-1 text-[11px] font-medium text-neutral-200 transition cursor-pointer"
                      >
                        <Eye className="size-3" />
                        <span>View</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditDraft(selected.content);
                        setIsEditingCode(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#161923] hover:bg-white/[0.1] px-2.5 py-1 text-[11px] font-semibold text-neutral-200 transition cursor-pointer"
                      title="Edit this file directly"
                    >
                      <Pencil className="size-3 text-neutral-300" />
                      <span>Edit Code</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Code Surface: Editable Monospace Editor or Syntax-Highlighted View */}
              <div className={cn("flex-1 min-h-0 overflow-auto", compactIdeMode ? "bg-[#080a0f]" : "bg-[#141414]")}>
                {isEditingCode ? (
                  <textarea
                    value={editDraft}
                    onChange={(e) => setEditDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
                        e.preventDefault();
                        handleSaveCodeEdit();
                      }
                    }}
                    spellCheck={false}
                    className="size-full min-h-full resize-none bg-[#080a0f] p-4 font-mono text-xs leading-relaxed text-emerald-100 outline-none selection:bg-blue-500/30"
                    aria-label={`Code editor for ${selected.path}`}
                  />
                ) : (
                  <div className="p-4">
                    <HighlightedCode code={selected.content} />
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex size-full items-center justify-center p-8 text-center text-neutral-500">
              <p>Select a file from the explorer to view code.</p>
            </div>
          )}

          {/* Integrated Sandbox Terminal & Test Runner Drawer */}
          {terminalOpen && (
            <div className="h-56 sm:h-64 shrink-0 border-t border-white/[0.1] bg-[#101010] flex flex-col overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-white/[0.08] bg-[#1b1b1b]">
                <div className="flex items-center gap-2 text-[11px] font-bold text-neutral-200">
                  <Terminal className="size-3.5 text-emerald-400" />
                  <span>Terminal</span>
                  <span className="text-neutral-500 font-mono font-normal truncate max-w-[160px] sm:max-w-xs">{terminalCwd}</span>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    disabled={terminalRunning}
                    onClick={() => void executeTerminalCommand("run")}
                    className="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    Run Code
                  </button>
                  <button
                    type="button"
                    disabled={terminalRunning}
                    onClick={() => void handleRunTestsClick()}
                    className="rounded-md bg-white/[0.08] border border-white/[0.12] px-2 py-0.5 text-[10px] font-semibold text-neutral-200 hover:bg-white/[0.14] cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    Run Tests
                  </button>
                  <button
                    type="button"
                    disabled={terminalRunning}
                    onClick={() => void executeTerminalCommand("npm install")}
                    className="rounded-md bg-white/[0.06] border border-white/[0.1] px-2 py-0.5 text-[10px] font-semibold text-neutral-300 hover:bg-white/[0.12] cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    npm install
                  </button>
                  <button
                    type="button"
                    disabled={terminalRunning}
                    onClick={() => void executeTerminalCommand("ls")}
                    className="rounded-md bg-white/[0.06] border border-white/[0.1] px-2 py-0.5 text-[10px] font-semibold text-neutral-300 hover:bg-white/[0.12] cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    ls
                  </button>
                  <button
                    type="button"
                    onClick={() => setTerminalLogs([])}
                    className="p-1 text-neutral-400 hover:text-white cursor-pointer"
                    title="Clear terminal"
                  >
                    <Trash2 className="size-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTerminalOpen(false)}
                    className="p-1 text-neutral-400 hover:text-white cursor-pointer"
                    title="Minimize terminal"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-3 py-2 font-mono text-[11.5px] leading-relaxed space-y-1 select-text">
                {terminalLogs.map((entry) => (
                  <pre
                    key={entry.id}
                    className={cn(
                      "whitespace-pre-wrap break-words font-mono",
                      entry.kind === "cmd"
                        ? "text-white font-semibold"
                        : entry.kind === "err"
                          ? "text-rose-400"
                          : entry.kind === "sys"
                            ? "text-neutral-500 italic"
                            : "text-emerald-300",
                    )}
                  >
                    {entry.text}
                  </pre>
                ))}
                {terminalRunning && (
                  <div className="flex items-center gap-1.5 text-neutral-300 text-[11px]">
                    <Loader2 className="size-3 animate-spin" />
                    <span>Running command...</span>
                  </div>
                )}
                <div ref={terminalBottomRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void executeTerminalCommand(terminalInput);
                }}
                className="flex items-center gap-2 border-t border-white/[0.08] bg-[#181818] px-3 py-1.5 font-mono text-xs"
              >
                <span className="text-emerald-400 font-bold shrink-0">$</span>
                <input
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  placeholder="Enter command (e.g. run, test, node index.js, python3 app.py, npm install, ls, help)..."
                  disabled={terminalRunning}
                  className="flex-1 bg-transparent text-white placeholder:text-neutral-500 outline-none text-xs"
                />
                <button
                  type="submit"
                  disabled={terminalRunning || !terminalInput.trim()}
                  className="rounded-lg bg-white hover:bg-neutral-200 px-2.5 py-1 text-[10px] font-bold text-neutral-950 disabled:opacity-40 cursor-pointer"
                >
                  Exec
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
