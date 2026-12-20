import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Code2, Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type LiveTypedFile = {
  path: string;
  language: string;
  content: string;
};

interface LiveCodeTyperProps {
  files: LiveTypedFile[];
  isBuilding: boolean;
  phaseLabel?: string;
  onExpandCode?: () => void;
  className?: string;
}

function getFileShortName(filePath: string): string {
  const parts = filePath.split("/");
  return parts[parts.length - 1] || filePath;
}

const KEYWORD_SET = new Set([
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
  "undefined",
]);

function renderSimpleTokens(line: string) {
  if (!line) return "\u00A0";
  const parts = line.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|\b[A-Za-z_]\w*\b)/g);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("//")) {
      return (
        <span key={idx} className="text-zinc-500 italic">
          {part}
        </span>
      );
    }
    if (part.startsWith('"') || part.startsWith("'") || part.startsWith("`")) {
      return (
        <span key={idx} className="text-cyan-300/90">
          {part}
        </span>
      );
    }
    if (KEYWORD_SET.has(part)) {
      return (
        <span key={idx} className="text-pink-400/90 font-medium">
          {part}
        </span>
      );
    }
    if (/^[A-Z][A-Za-z0-9_]*$/.test(part)) {
      return (
        <span key={idx} className="text-sky-300">
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function LiveCodeTyper({
  files,
  isBuilding,
  phaseLabel,
  onExpandCode,
  className,
}: LiveCodeTyperProps) {
  const filteredFiles = useMemo(
    () =>
      files.filter(
        (f) =>
          f.path &&
          f.content &&
          !/^(?:vite\.config|package-lock)/i.test(f.path),
      ),
    [files],
  );

  // Track last-known content per file so new files AND edited files trigger manual typing
  const seenContentRef = useRef<Map<string, string>>(new Map());
  const queueRef = useRef<string[]>([]);
  const [typedPaths, setTypedPaths] = useState<Set<string>>(() => new Set());
  const [activePath, setActivePath] = useState<string>("");
  const [charIndex, setCharIndex] = useState<number>(0);
  const [userPinnedPath, setUserPinnedPath] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Enqueue newly arrived or modified files
  useEffect(() => {
    for (const file of filteredFiles) {
      const prevContent = seenContentRef.current.get(file.path);
      if (prevContent !== file.content) {
        seenContentRef.current.set(file.path, file.content);
        if (!queueRef.current.includes(file.path)) {
          queueRef.current.push(file.path);
        }
        setTypedPaths((prev) => {
          if (!prev.has(file.path)) return prev;
          const next = new Set(prev);
          next.delete(file.path);
          return next;
        });
      }
    }

    if (!activePath && queueRef.current.length > 0) {
      const next = queueRef.current.shift()!;
      setActivePath(next);
      setCharIndex(0);
    } else if (!activePath && filteredFiles.length > 0 && !userPinnedPath) {
      const lastFile = filteredFiles[filteredFiles.length - 1];
      setActivePath(lastFile.path);
      setCharIndex(lastFile.content.length);
    }
  }, [filteredFiles, activePath, userPinnedPath]);

  const activeFile = useMemo(
    () =>
      filteredFiles.find((f) => f.path === (userPinnedPath || activePath)) ||
      filteredFiles[filteredFiles.length - 1] ||
      null,
    [filteredFiles, userPinnedPath, activePath],
  );

  const isCurrentlyTypingActive =
    Boolean(activeFile) &&
    !userPinnedPath &&
    activeFile?.path === activePath &&
    charIndex < activeFile.content.length;

  // Typewriter animation loop
  useEffect(() => {
    if (!activePath || userPinnedPath) return;
    const targetFile = filteredFiles.find((f) => f.path === activePath);
    if (!targetFile) {
      if (queueRef.current.length > 0) {
        const next = queueRef.current.shift()!;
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
          const next = queueRef.current.shift()!;
          setActivePath(next);
          setCharIndex(0);
        }, 120);
        return () => window.clearTimeout(timer);
      }
      return;
    }

    const backlogCount = queueRef.current.length;
    const remainingChars = totalLen - charIndex;
    const step =
      !isBuilding && backlogCount > 0
        ? Math.max(48, Math.ceil(remainingChars / 6))
        : backlogCount >= 3
          ? Math.max(28, Math.ceil(remainingChars / 18))
          : remainingChars > 1800
            ? 24
            : 14;

    const timer = window.setInterval(() => {
      setCharIndex((prev) => Math.min(totalLen, prev + step));
    }, 20);

    return () => window.clearInterval(timer);
  }, [activePath, charIndex, filteredFiles, isBuilding, userPinnedPath]);

  // Auto-scroll code viewport while actively typing
  useEffect(() => {
    if (!scrollRef.current || userPinnedPath) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [charIndex, activePath, userPinnedPath]);

  const displayedCode = useMemo(() => {
    if (!activeFile) return "";
    if (userPinnedPath || activeFile.path !== activePath) {
      return activeFile.content;
    }
    return activeFile.content.slice(0, charIndex);
  }, [activeFile, activePath, charIndex, userPinnedPath]);

  const codeLines = useMemo(() => {
    const split = displayedCode.split("\n");
    return split.length > 160 ? split.slice(-160) : split;
  }, [displayedCode]);

  const firstVisibleLineNumber = useMemo(() => {
    const total = displayedCode.split("\n").length;
    return total > 160 ? total - 159 : 1;
  }, [displayedCode]);

  const totalCharPct = activeFile
    ? Math.min(
        100,
        Math.round(
          ((userPinnedPath || activeFile.path !== activePath
            ? activeFile.content.length
            : charIndex) /
            Math.max(1, activeFile.content.length)) *
            100,
        ),
      )
    : 0;

  return (
    <div
      className={cn(
        "rounded-2xl bg-[#1b1b1c] border border-white/[0.08] overflow-hidden",
        className,
      )}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/[0.07] bg-[#202022]">
        <div className="flex items-center gap-2 min-w-0">
          <Code2 className="w-4 h-4 text-sky-400 shrink-0" />
          <span className="text-[12px] font-medium text-zinc-200 truncate">
            {activeFile
              ? `${isCurrentlyTypingActive ? "Writing" : "Written"} ${activeFile.path}`
              : phaseLabel || "Planning architecture and generating code…"}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeFile && (
            <span className="text-[11px] font-mono text-zinc-400 whitespace-nowrap tabular-nums">
              {totalCharPct}%
            </span>
          )}
          {onExpandCode && (
            <button
              type="button"
              onClick={onExpandCode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2a2a2d] hover:bg-[#323236] border border-white/[0.08] text-[11px] font-medium text-zinc-200 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Full Code</span>
            </button>
          )}
        </div>
      </div>

      {/* File tabs strip */}
      {filteredFiles.length > 0 && (
        <div className="flex items-center gap-1.5 px-3 py-2 border-b border-white/[0.06] bg-[#181819] overflow-x-auto no-scrollbar">
          {filteredFiles.map((f) => {
            const isSelected = (userPinnedPath || activePath) === f.path;
            const isDone = typedPaths.has(f.path) || (!isBuilding && f.path !== activePath);
            return (
              <button
                key={f.path}
                type="button"
                onClick={() => {
                  if (f.path === activePath && isCurrentlyTypingActive) {
                    setUserPinnedPath(null);
                  } else {
                    setUserPinnedPath((prev) => (prev === f.path ? null : f.path));
                  }
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono transition whitespace-nowrap shrink-0 cursor-pointer border",
                  isSelected
                    ? "bg-[#28282b] border-white/[0.14] text-zinc-100"
                    : "bg-transparent border-white/[0.05] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]",
                )}
              >
                {isDone ? (
                  <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                )}
                <span>{getFileShortName(f.path)}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Live manual typing code viewport */}
      <div
        ref={scrollRef}
        className="h-[240px] sm:h-[280px] overflow-y-auto bg-[#121213] px-3 py-3 font-mono text-[11.5px] leading-[1.6] text-zinc-200"
      >
        {!activeFile ? (
          <div className="h-full flex flex-col justify-center gap-2 px-2 text-zinc-400">
            <div className="flex items-center gap-2 text-[12px]">
              <span className="text-sky-400">//</span>
              <span>{phaseLabel || "Planning architecture and generating code…"}</span>
              <span className="inline-block w-2 h-4 bg-sky-400 animate-pulse align-middle" />
            </div>
            <p className="text-[11px] text-zinc-500">
              Source files will type out live here module by module. You can add more instructions below anytime.
            </p>
          </div>
        ) : (
          <div className="min-w-0">
            {codeLines.map((line, idx) => {
              const lineNum = firstVisibleLineNumber + idx;
              const isLastLine = idx === codeLines.length - 1;
              return (
                <div key={lineNum} className="flex items-start gap-3 hover:bg-white/[0.02] px-1 rounded">
                  <span className="w-8 text-right select-none text-zinc-600 shrink-0 tabular-nums text-[10.5px]">
                    {lineNum}
                  </span>
                  <span className="whitespace-pre-wrap break-words min-w-0 flex-1">
                    {renderSimpleTokens(line)}
                    {isLastLine && isCurrentlyTypingActive && (
                      <span className="inline-block w-[7px] h-[14px] ml-0.5 bg-sky-400 animate-pulse align-middle" />
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
