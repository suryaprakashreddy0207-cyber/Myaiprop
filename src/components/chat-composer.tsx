import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import {
  Bot,
  FileText,
  Film,
  FolderUp,
  Link2,
  ImagePlus,
  Mic,
  Plus,
  ArrowRight,
  StopCircle,
  Wrench,
  X,
  AudioLines,
  Telescope,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatFileSize, type FolderMeta, type VideoKeyframe } from "@/lib/chat-attachments";

export type AttachedMedia = {
  id: string;
  dataUrl: string;
  mime: string;
  name: string;
  kind?: "image" | "video" | "folder" | "file";
  isVideo?: boolean;
  previewUrl?: string;
  posterDataUrl?: string;
  durationSec?: number;
  sizeBytes?: number;
  keyframes?: VideoKeyframe[];
  folderMeta?: FolderMeta;
  assetContext?: string;
  rawTextSnippet?: string;
};

export interface ChatComposerHandle {
  getValue: () => string;
  setValue: (next: string | ((prev: string) => string)) => void;
  clear: () => void;
  focus: () => void;
  getTextareaElement: () => HTMLTextAreaElement | null;
}

export function extractUrlsFromText(text: string): string[] {
  if (!text) return [];
  const urlRegex =
    /(?:https?:\/\/|www\.)[^\s<>"'{}|\\^`]+|[a-zA-Z0-9-]+\.(?:com|org|net|io|dev|app|ai|co|edu|gov|tv|me|tech)(?:\/[^\s<>"'{}|\\^`]*)?/gi;
  const matches = text.match(urlRegex) || [];
  return Array.from(new Set(matches.map((u) => u.trim().replace(/[.,;:]+$/, ""))));
}

interface ChatComposerProps {
  attachments: AttachedMedia[];
  sending: boolean;
  listening: boolean;
  agentMode: boolean;
  centeredEmpty?: boolean;
  onSend: (text: string) => void;
  onAttach: (e: ChangeEvent<HTMLInputElement>) => void;
  onFolderAttach: (e: ChangeEvent<HTMLInputElement>) => void;
  onDropFiles?: (dataTransfer: DataTransfer) => void;
  onRemoveAttachment: (id: string) => void;
  onToggleMic: (currentTrimmedText: string) => void;
  onToggleAgentMode: () => void;
  voiceCursorActive?: boolean;
  onToggleVoiceCursor?: () => void;
  deepResearchMode?: boolean;
  onToggleDeepResearch?: () => void;
  onOpenDeviceInstall?: (url: string) => void;
  draftKey?: string;
}

export const ChatComposer = forwardRef<ChatComposerHandle, ChatComposerProps>(
  function ChatComposer(
    {
      attachments,
      sending,
      listening,
      agentMode,
      centeredEmpty = false,
      onSend,
      onAttach,
      onFolderAttach,
      onDropFiles,
      onRemoveAttachment,
      onToggleMic,
      onToggleAgentMode,
      voiceCursorActive = false,
      onToggleVoiceCursor,
      deepResearchMode = false,
      onToggleDeepResearch,
      draftKey,
    },
    ref,
  ) {
    const [input, setInput] = useState("");
    const [plusMenuOpen, setPlusMenuOpen] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const imageUploadInputRef = useRef<HTMLInputElement>(null);
    const videoUploadInputRef = useRef<HTMLInputElement>(null);
    const folderInputRef = useRef<HTMLInputElement>(null);
    const hydratedDraftKeyRef = useRef<string | undefined>(undefined);

    useEffect(() => {
      if (typeof window === "undefined" || !draftKey) return;
      if (hydratedDraftKeyRef.current !== draftKey) {
        hydratedDraftKeyRef.current = draftKey;
        try {
          const saved = localStorage.getItem(draftKey);
          setInput(saved ?? "");
        } catch {
          // ignore storage errors
        }
      }
    }, [draftKey]);

    useEffect(() => {
      if (typeof window === "undefined" || !draftKey) return;
      if (hydratedDraftKeyRef.current !== draftKey) return;
      try {
        if (input) {
          localStorage.setItem(draftKey, input);
        } else {
          localStorage.removeItem(draftKey);
        }
      } catch {
        // ignore storage errors
      }
    }, [draftKey, input]);

    const detectedInputUrls = useMemo(() => extractUrlsFromText(input), [input]);

    useImperativeHandle(
      ref,
      () => ({
        getValue: () => input,
        setValue: (next) => setInput(next),
        clear: () => {
          setInput("");
          if (typeof window !== "undefined" && draftKey) {
            try {
              localStorage.removeItem(draftKey);
            } catch {
              // ignore storage errors
            }
          }
        },
        focus: () => textareaRef.current?.focus(),
        getTextareaElement: () => textareaRef.current,
      }),
      [input, draftKey],
    );

    useEffect(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(116, el.scrollHeight)}px`;
    }, [input]);

    const handleDragOver = (e: DragEvent<HTMLElement>) => {
      if (!onDropFiles) return;
      e.preventDefault();
      e.stopPropagation();
      if (!isDragOver) setIsDragOver(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLElement>) => {
      if (!onDropFiles) return;
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
    };

    const handleDrop = (e: DragEvent<HTMLElement>) => {
      if (!onDropFiles) return;
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      if (e.dataTransfer) {
        onDropFiles(e.dataTransfer);
      }
    };

    const canSend = !sending && (input.trim().length > 0 || attachments.length > 0);
    const WrapperTag = centeredEmpty ? "div" : "footer";

    return (
      <WrapperTag
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          centeredEmpty
            ? "w-full max-w-2xl mx-auto transition-colors"
            : "bg-[#141414] px-3 sm:px-4 pb-4 pt-1.5 transition-colors",
          isDragOver && "rounded-2xl ring-2 ring-white/30 bg-[#1a1a1a]",
        )}
      >
        {/* Attached media / folder carousel strip */}
        {attachments.length > 0 && (
          <div className="mx-auto mb-2.5 flex max-w-2xl items-center gap-2 overflow-x-auto rounded-2xl bg-[#1b1b1b] border border-white/[0.1] p-2 text-xs shadow-lg">
            {attachments.map((att) => {
              const isFolder = att.kind === "folder" || Boolean(att.folderMeta);
              const isVid = att.isVideo || att.kind === "video" || att.mime?.startsWith("video/");
              const isFile =
                att.kind === "file" ||
                att.dataUrl?.startsWith("file://") ||
                att.mime === "application/pdf" ||
                att.mime?.startsWith("model/");

              return (
                <div key={att.id} className="relative group shrink-0">
                  {isFolder && att.folderMeta ? (
                    <div
                      className="flex h-16 min-w-[148px] max-w-[200px] items-center gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-left"
                      title={att.folderMeta.tree}
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/30">
                        <FolderUp className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11px] font-semibold text-white">
                          {att.folderMeta.folderName}
                        </div>
                        <div className="truncate text-[10px] text-amber-200/80">
                          {att.folderMeta.fileCount} files · {att.folderMeta.includedFiles} read
                        </div>
                      </div>
                    </div>
                  ) : isFile ? (
                    <div
                      className="flex h-16 min-w-[152px] max-w-[220px] items-center gap-2.5 rounded-xl border border-white/[0.14] bg-[#242424] px-3 py-2 text-left"
                      title={att.name}
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.08] text-neutral-200 border border-white/10">
                        <FileText className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11px] font-semibold text-white">
                          {att.name}
                        </div>
                        <div className="truncate text-[10px] text-neutral-400">
                          {att.sizeBytes ? formatFileSize(att.sizeBytes) : "Attached file"}
                        </div>
                      </div>
                    </div>
                  ) : isVid ? (
                    <div
                      className="relative size-16 rounded-xl overflow-hidden bg-black ring-1 ring-white/20 flex items-center justify-center"
                      title={`${att.name}${att.keyframes?.length ? ` (${att.keyframes.length} AI frames)` : ""}`}
                    >
                      {att.posterDataUrl ? (
                        <img
                          src={att.posterDataUrl}
                          alt={att.name}
                          className="size-full object-cover opacity-90"
                        />
                      ) : (
                        <video
                          src={att.previewUrl || att.dataUrl}
                          muted
                          playsInline
                          className="size-full object-cover"
                        />
                      )}
                      <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 text-[8px] font-bold text-neutral-200">
                        {att.durationSec ? `${Math.round(att.durationSec)}s` : "VID"}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={att.dataUrl}
                      alt={att.name}
                      className="size-16 rounded-xl object-cover ring-1 ring-white/20"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveAttachment(att.id)}
                    className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-neutral-800 border border-white/20 text-white shadow transition hover:bg-red-600 cursor-pointer"
                    aria-label={`Remove ${att.name}`}
                  >
                    <X className="size-3" />
                  </button>
                </div>
              );
            })}
            <label className="flex size-16 shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 text-neutral-400 hover:border-white/40 hover:text-white transition">
              <Plus className="size-4" />
              <span className="text-[9px] font-medium mt-0.5">Add more</span>
              <input
                type="file"
                multiple
                className="hidden"
                onChange={onAttach}
              />
            </label>
          </div>
        )}

        {/* Hidden File Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={onAttach}
        />
        <input
          ref={imageUploadInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={onAttach}
        />
        <input
          ref={videoUploadInputRef}
          type="file"
          multiple
          accept="video/*,.mp4,.webm,.mov,.mkv,.avi,.3gp"
          className="hidden"
          onChange={onAttach}
        />
        <input
          ref={folderInputRef}
          type="file"
          multiple
          {...({ webkitdirectory: "", directory: "" } as Record<string, string>)}
          className="hidden"
          onChange={onFolderAttach}
        />

        {/* Plus Action Popup Menu */}
        {plusMenuOpen && (
          <div className="mx-auto mb-2.5 flex max-w-2xl flex-wrap items-center gap-2 rounded-2xl bg-[#1b1b1b] p-2 shadow-2xl border border-white/[0.12] animate-in slide-in-from-bottom-2">
            <button
              type="button"
              onClick={() => {
                setPlusMenuOpen(false);
                folderInputRef.current?.click();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition cursor-pointer whitespace-nowrap"
              title="Upload a project folder or drop a folder / .zip"
            >
              <FolderUp className="size-3.5 text-amber-400" />
              <span>Upload Folder</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlusMenuOpen(false);
                videoUploadInputRef.current?.click();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition cursor-pointer whitespace-nowrap"
              title="Upload video(s) for AI analysis & editing"
            >
              <Film className="size-3.5 text-purple-400" />
              <span>Upload Video</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlusMenuOpen(false);
                imageUploadInputRef.current?.click();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition cursor-pointer whitespace-nowrap"
              title="Upload image(s) to analyze or edit"
            >
              <ImagePlus className="size-3.5 text-sky-400" />
              <span>Image upload</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlusMenuOpen(false);
                fileInputRef.current?.click();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition cursor-pointer whitespace-nowrap"
              title="Upload any source code, configs, PDFs, 3D models, docs, or .zip archives"
            >
              <FileText className="size-3.5 text-neutral-300" />
              <span>Code / Files / .zip</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlusMenuOpen(false);
                if (onToggleVoiceCursor) {
                  onToggleVoiceCursor();
                } else {
                  onToggleAgentMode();
                }
              }}
              className={cn(
                "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer whitespace-nowrap border",
                voiceCursorActive || agentMode
                  ? "bg-sky-500/20 text-sky-200 border-sky-400/40"
                  : "border-white/[0.08] bg-white/[0.05] text-neutral-200 hover:bg-white/[0.12] hover:text-white",
              )}
              title="Activate Voice Assistant & Live Cursor"
            >
              <AudioLines className="size-3.5 text-sky-400 shrink-0" />
              <span>Voice Assistant</span>
            </button>

            {onToggleDeepResearch && (
              <button
                type="button"
                onClick={() => {
                  setPlusMenuOpen(false);
                  onToggleDeepResearch();
                }}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer whitespace-nowrap border",
                  deepResearchMode
                    ? "bg-indigo-500/20 text-indigo-200 border-indigo-400/40"
                    : "border-white/[0.08] bg-white/[0.05] text-neutral-200 hover:bg-white/[0.12] hover:text-white",
                )}
                title="Toggle Deep Research mode"
              >
                <Telescope className="size-3.5 text-indigo-400 shrink-0" />
                <span>Deep Research</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPlusMenuOpen(false)}
              className="ml-auto rounded-lg p-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
              aria-label="Close menu"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* Attached Link Indicator */}
        {detectedInputUrls.length > 0 && (
          <div className="mx-auto mb-2.5 flex max-w-2xl flex-wrap items-center gap-2 rounded-2xl bg-[#1b1b1b] border border-white/[0.1] p-2 text-xs shadow-md">
            {detectedInputUrls.map((url, idx) => (
              <div
                key={`composer-link-${idx}`}
                className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.05] px-2.5 py-1 max-w-full"
              >
                <Link2 className="size-3.5 shrink-0 text-neutral-300" />
                <span className="truncate font-mono text-[11px] text-neutral-100 max-w-[260px] sm:max-w-md">
                  {url}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setInput((prev) =>
                      prev.replace(url, "").replace(/\s{2,}/g, " ").trim(),
                    )
                  }
                  className="ml-0.5 rounded-full p-0.5 text-neutral-400 hover:bg-red-500/20 hover:text-red-300 transition cursor-pointer"
                  aria-label={`Remove ${url}`}
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Unified Matte Dark Composer Card (Matches 0529_final reference) */}
        <div className="mx-auto max-w-2xl rounded-2xl border border-white/[0.12] bg-[#1b1b1b] px-3.5 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.45)] focus-within:border-white/25 transition-colors">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend(input);
              }
            }}
            rows={centeredEmpty ? 2 : 1}
            placeholder={
              deepResearchMode
                ? "Ask anything for Deep Research with web sources & detailed analysis…"
                : agentMode
                  ? "Ask MyGen Task to install apps, control screen, code, or automate…"
                  : attachments.length > 0
                    ? "Ask anything about your attached files…"
                    : "Ask me anything..."
            }
            className="w-full resize-none border-none bg-transparent py-1 text-[15px] leading-6 outline-none text-neutral-100 placeholder:text-neutral-500"
            style={{ maxHeight: 116 }}
          />

          <div className="mt-1.5 flex items-center justify-between gap-2">
            {/* Left Toolbar Icons matching reference: +, Wrench (Maya Task), Mic */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPlusMenuOpen((v) => !v)}
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg transition cursor-pointer",
                  plusMenuOpen
                    ? "bg-white/[0.14] text-white"
                    : "text-neutral-400 hover:text-white hover:bg-white/[0.08]",
                )}
                title="Upload folders, videos, images, or files"
                aria-label="Add attachments or tools"
              >
                <Plus className={cn("size-4 transition-transform", plusMenuOpen && "rotate-45")} />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onToggleVoiceCursor) {
                    onToggleVoiceCursor();
                  } else {
                    onToggleAgentMode();
                  }
                }}
                className={cn(
                  "flex items-center gap-1.5 h-8 rounded-lg px-2.5 transition cursor-pointer border",
                  voiceCursorActive || agentMode
                    ? "bg-sky-500/15 text-sky-300 border-sky-400/40"
                    : "border-transparent text-neutral-400 hover:text-white hover:bg-white/[0.08]",
                )}
                title="Activate Voice Assistant & Screen Cursor"
                aria-label="Activate Voice Assistant & Screen Cursor"
                aria-pressed={voiceCursorActive || agentMode}
              >
                <AudioLines className="size-3.5 shrink-0" />
                {(voiceCursorActive || agentMode) && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap">
                    Voice Assistant
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleMic(input.trim())}
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg transition cursor-pointer",
                  listening
                    ? "bg-red-600 text-white animate-pulse"
                    : "text-neutral-400 hover:text-white hover:bg-white/[0.08]",
                )}
                aria-label="Voice input"
                title="Voice input"
              >
                {listening ? <StopCircle className="size-4" /> : <Mic className="size-4" />}
              </button>

              {deepResearchMode && onToggleDeepResearch && (
                <button
                  type="button"
                  onClick={onToggleDeepResearch}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-indigo-400/40 bg-indigo-500/20 px-2.5 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/30 transition cursor-pointer whitespace-nowrap"
                  title="Deep Research active — click to turn off"
                >
                  <Telescope className="size-3.5 shrink-0" />
                  <span>Deep Research</span>
                  <X className="size-3 shrink-0 opacity-80" />
                </button>
              )}
            </div>

            {/* Right Circular Arrow Send Button */}
            <button
              type="button"
              onClick={() => onSend(input)}
              disabled={!canSend}
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full transition cursor-pointer",
                canSend
                  ? "bg-white text-[#141414] hover:bg-neutral-200 shadow-sm"
                  : "bg-white/[0.1] text-neutral-500 cursor-not-allowed",
              )}
              aria-label="Send"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </WrapperTag>
    );
  },
);
