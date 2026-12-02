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
  ArrowDown,
  ArrowUpRight,
  Bot,
  Cpu,
  FileText,
  Film,
  FolderUp,
  Globe,
  ImagePlus,
  Mic,
  Plus,
  Send,
  Smartphone,
  StickyNote,
  StopCircle,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WhatsAppLogo } from "@/components/icons/app-logos";
import type { FolderMeta, VideoKeyframe } from "@/lib/chat-attachments";

export type AttachedMedia = {
  id: string;
  dataUrl: string;
  mime: string;
  name: string;
  kind?: "image" | "video" | "folder";
  isVideo?: boolean;
  previewUrl?: string;
  posterDataUrl?: string;
  durationSec?: number;
  sizeBytes?: number;
  keyframes?: VideoKeyframe[];
  folderMeta?: FolderMeta;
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
  whatsAppConnected: boolean;
  onSend: (text: string) => void;
  onAttach: (e: ChangeEvent<HTMLInputElement>) => void;
  onFolderAttach: (e: ChangeEvent<HTMLInputElement>) => void;
  onDropFiles?: (dataTransfer: DataTransfer) => void;
  onRemoveAttachment: (id: string) => void;
  onToggleMic: (currentTrimmedText: string) => void;
  onToggleAgentMode: () => void;
  onOpenWhatsApp: () => void;
  onOpenNotes: () => void;
  onOpenDeviceInstall: (url: string) => void;
  onOpenImageTrainer?: () => void;
  activeImageModelLabel?: string;
}

export const ChatComposer = forwardRef<ChatComposerHandle, ChatComposerProps>(
  function ChatComposer(
    {
      attachments,
      sending,
      listening,
      agentMode,
      whatsAppConnected,
      onSend,
      onAttach,
      onFolderAttach,
      onDropFiles,
      onRemoveAttachment,
      onToggleMic,
      onToggleAgentMode,
      onOpenWhatsApp,
      onOpenNotes,
      onOpenDeviceInstall,
      onOpenImageTrainer,
      activeImageModelLabel,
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

    const detectedInputUrls = useMemo(() => extractUrlsFromText(input), [input]);

    useImperativeHandle(
      ref,
      () => ({
        getValue: () => input,
        setValue: (next) => setInput(next),
        clear: () => setInput(""),
        focus: () => textareaRef.current?.focus(),
        getTextareaElement: () => textareaRef.current,
      }),
      [input],
    );

    useEffect(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(88, el.scrollHeight)}px`;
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

    return (
      <footer
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "border-t border-blue-500/20 bg-[#081226]/95 px-3 pb-3 pt-2 backdrop-blur-xl transition-colors",
          isDragOver && "bg-blue-950/80 border-cyan-400/60",
        )}
      >
        {/* Attached media / folder carousel strip */}
        {attachments.length > 0 && (
          <div className="mx-auto mb-2 flex max-w-xl items-center gap-2 overflow-x-auto rounded-2xl bg-[#0c1938] border border-blue-500/30 p-2 text-xs shadow-md">
            {attachments.map((att) => {
              const isFolder = att.kind === "folder" || Boolean(att.folderMeta);
              const isVid = att.isVideo || att.kind === "video" || att.mime?.startsWith("video/");

              return (
                <div key={att.id} className="relative group shrink-0">
                  {isFolder && att.folderMeta ? (
                    <div
                      className="flex h-16 min-w-[148px] max-w-[200px] items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-left"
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
                  ) : isVid ? (
                    <div
                      className="relative size-16 rounded-xl overflow-hidden bg-black ring-1 ring-cyan-500/50 flex items-center justify-center"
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
                      <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 text-[8px] font-bold text-cyan-300">
                        {att.durationSec ? `${Math.round(att.durationSec)}s` : "VID"}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={att.dataUrl}
                      alt={att.name}
                      className="size-16 rounded-xl object-cover ring-1 ring-blue-500/40"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveAttachment(att.id)}
                    className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-red-600 text-white shadow transition hover:scale-110 cursor-pointer"
                    aria-label={`Remove ${att.name}`}
                  >
                    <X className="size-3" />
                  </button>
                </div>
              );
            })}
            <label className="flex size-16 shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-500/40 text-blue-300/70 hover:border-blue-400 hover:text-white">
              <Plus className="size-4" />
              <span className="text-[9px] font-medium">Add more</span>
              <input
                type="file"
                multiple
                accept="image/*,video/*,.mp4,.webm,.mov,.mkv,.avi,.3gp,.pdf,.csv,.tsv,.txt,.zip"
                className="hidden"
                onChange={onAttach}
              />
            </label>
          </div>
        )}

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*,.mp4,.webm,.mov,.mkv,.avi,.3gp,.pdf,.csv,.tsv,.txt,.zip"
          className="hidden"
          onChange={onAttach}
        />
        {/* Dedicated Hidden Image Upload Input */}
        <input
          ref={imageUploadInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={onAttach}
        />
        {/* Dedicated Hidden Video Upload Input */}
        <input
          ref={videoUploadInputRef}
          type="file"
          multiple
          accept="video/*,.mp4,.webm,.mov,.mkv,.avi,.3gp"
          className="hidden"
          onChange={onAttach}
        />
        {/* Hidden Folder Input */}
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
          <div className="mx-auto mb-2 flex max-w-xl flex-wrap items-center gap-2 rounded-2xl bg-[#0c1938] p-2 shadow-2xl border border-blue-500/30 animate-in slide-in-from-bottom-2">
            <button
              type="button"
              onClick={() => {
                setPlusMenuOpen(false);
                folderInputRef.current?.click();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 hover:text-white transition cursor-pointer whitespace-nowrap"
              title="Upload a project folder or drop a folder / .zip"
            >
              <FolderUp className="size-4 text-amber-400" />
              <span>Upload Folder</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlusMenuOpen(false);
                videoUploadInputRef.current?.click();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/15 px-3 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/25 hover:text-white transition cursor-pointer whitespace-nowrap"
              title="Upload video(s) for AI analysis & editing"
            >
              <Film className="size-4 text-purple-400" />
              <span>Upload Video</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlusMenuOpen(false);
                imageUploadInputRef.current?.click();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 hover:text-white transition cursor-pointer whitespace-nowrap"
              title="Upload image(s) to analyze or edit"
            >
              <ImagePlus className="size-4 text-cyan-400" />
              <span>Image upload</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlusMenuOpen(false);
                fileInputRef.current?.click();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-600/15 px-3 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-600/30 hover:text-white transition cursor-pointer whitespace-nowrap"
              title="Upload .zip folder archive, PDF, video, CSV, or text files"
            >
              <FileText className="size-4 text-blue-400" />
              <span>Files / .zip</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlusMenuOpen(false);
                onOpenWhatsApp();
              }}
              className={cn(
                "flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer whitespace-nowrap",
                whatsAppConnected
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30"
                  : "border border-blue-500/30 bg-blue-600/15 text-blue-200 hover:bg-blue-600/30 hover:text-white",
              )}
              title="Connect WhatsApp: 24/7 autonomous messaging, customer replies & business negotiations"
            >
              <div className="flex size-4 shrink-0 items-center justify-center">
                <WhatsAppLogo className="size-4" />
              </div>
              <span>Connect</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlusMenuOpen(false);
                onOpenNotes();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition cursor-pointer"
              title="Open Notes & Scratchpad"
            >
              <StickyNote className="size-4 text-amber-400" />
              <span>Note</span>
            </button>

            {onOpenImageTrainer && (
              <button
                type="button"
                onClick={() => {
                  setPlusMenuOpen(false);
                  onOpenImageTrainer();
                }}
                className="flex items-center gap-1.5 rounded-xl border border-indigo-500/35 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25 hover:text-white transition cursor-pointer whitespace-nowrap"
                title="Open Image Model Studio & Train your own open-source FLUX / Qwen / Maya image model"
              >
                <Cpu className="size-4 text-indigo-300" />
                <span>Image Models &amp; Train</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPlusMenuOpen(false)}
              className="ml-auto rounded-lg p-1.5 text-blue-300/70 hover:bg-blue-600/20 hover:text-white transition cursor-pointer"
              aria-label="Close menu"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* Link / URL Detected Preview */}
        {detectedInputUrls.length > 0 && (
          <div className="mx-auto mb-2 flex max-w-xl flex-col gap-2 rounded-2xl bg-[#08132e] border border-blue-500/40 border-l-4 border-l-blue-500 p-2.5 shadow-2xl animate-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-blue-600/20 text-cyan-400 border border-blue-500/30">
                  <Globe className="size-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-300">
                    <span>Link Detected</span>
                  </div>
                  <div className="text-xs font-mono text-white truncate max-w-[280px] sm:max-w-md">
                    {detectedInputUrls[0]}
                  </div>
                </div>
              </div>

              <a
                href={
                  detectedInputUrls[0].startsWith("http")
                    ? detectedInputUrls[0]
                    : `https://${detectedInputUrls[0]}`
                }
                target="_blank"
                rel="noreferrer"
                className="flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md hover:from-blue-500 hover:to-cyan-500 transition cursor-pointer active:scale-95"
                title="Go there in a new tab"
              >
                <span>Go there</span>
                <ArrowUpRight className="size-3.5" />
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-between border-t border-blue-500/20 pt-2 text-[11px] text-blue-300/80 gap-2">
              <div className="flex items-center gap-1.5 text-cyan-300">
                <ArrowDown className="size-3 text-cyan-400 shrink-0" />
                <span>Send to read this link, answer questions, or run tasks on the page</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenDeviceInstall(detectedInputUrls[0])}
                className="flex items-center gap-1 font-semibold text-cyan-400 hover:text-white transition cursor-pointer"
              >
                <Smartphone className="size-3 text-cyan-400" />
                <span>Device Installer</span>
              </button>
            </div>
          </div>
        )}

        {/* Active Maya Task Personal Assistant Bar */}
        {agentMode && (
          <div className="mx-auto mb-2 flex max-w-xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/35 bg-[#091b2e] px-3 py-2 text-xs shadow-lg">
            <div className="flex items-center gap-2 min-w-0">
              <Bot className="size-4 shrink-0 text-emerald-400" />
              <div className="min-w-0">
                <p className="font-semibold text-white truncate">
                  Maya Task Active · Confirmation-Gated Assistant
                </p>
                <p className="text-[11px] text-emerald-200/75 truncate">
                  Install apps, walk to apps, download files, write Python/JS code, or paint anything
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleAgentMode}
                className="rounded-lg border border-blue-500/30 bg-[#070e20] px-2.5 py-1 text-[11px] font-semibold text-blue-200 hover:text-white transition cursor-pointer whitespace-nowrap"
              >
                Turn Off
              </button>
            </div>
          </div>
        )}

        {/* Composer Input Box */}
        <div className="myai-running-border mx-auto max-w-xl shadow-[0_0_20px_rgba(37,99,235,0.18)]">
          <div className="relative z-10 flex items-end gap-1.5 rounded-[20px] bg-[#0c1938] px-2 py-1.5 shadow-inner">
            <button
              type="button"
              onClick={() => setPlusMenuOpen((v) => !v)}
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full transition cursor-pointer",
                plusMenuOpen
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                  : "text-blue-300/70 hover:text-white hover:bg-blue-600/20",
              )}
              title="Upload videos, folders, images, .zip files, or options"
            >
              <Plus className={cn("size-4 transition-transform", plusMenuOpen && "rotate-45")} />
            </button>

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
              rows={1}
              placeholder={
                agentMode
                  ? "Ask Maya Task to install apps, walk to an app, download files, code in Python/JS, or paint…"
                  : attachments.length > 0
                    ? "Ask anything about your attached video, folder, files, or images…"
                    : "Ask My AI anything — links, videos, folders, Python/JS code, or images…"
              }
              className="flex-1 resize-none border-none bg-transparent px-1 py-1 text-[13px] leading-5 outline-none text-white placeholder:text-blue-300/40"
              style={{ maxHeight: 88 }}
            />
            <button
              type="button"
              onClick={() => onToggleMic(input.trim())}
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full transition cursor-pointer",
                listening
                  ? "bg-red-600 text-white animate-pulse"
                  : "text-blue-300/70 hover:text-white hover:bg-blue-600/20",
              )}
              aria-label="Voice input"
            >
              {listening ? <StopCircle className="size-4" /> : <Mic className="size-4" />}
            </button>
            <button
              type="button"
              onClick={() => onSend(input)}
              disabled={sending || (!input.trim() && attachments.length === 0)}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/30 transition hover:brightness-110 disabled:opacity-40 cursor-pointer"
              aria-label="Send"
            >
              <Send className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Footer Controls: Maya Task & Image Model Studio */}
        <div className="mx-auto mt-1.5 flex max-w-xl flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleAgentMode}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider border transition cursor-pointer whitespace-nowrap shrink-0",
                agentMode
                  ? "bg-gradient-to-r from-emerald-600 to-cyan-600 border-emerald-400/70 text-white shadow-md shadow-emerald-500/25"
                  : "border-blue-500/30 bg-[#0c1938] text-blue-200/85 hover:text-white hover:bg-blue-600/25",
              )}
              title="Turn on Maya Task with M-Cursor & confirmation-gated execution"
            >
              <Bot className="size-3.5 shrink-0" />
              <span>Maya Task</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[9px] font-bold leading-none",
                  agentMode ? "bg-white/20 text-white" : "bg-blue-500/20 text-blue-300",
                )}
              >
                {agentMode ? "ON" : "OFF"}
              </span>
            </button>
          </div>

          {onOpenImageTrainer && (
            <button
              type="button"
              onClick={onOpenImageTrainer}
              className="flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-[#0c1938] px-2.5 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-600/20 hover:text-white transition cursor-pointer whitespace-nowrap"
              title="Select open-source FLUX / Qwen image model or train your own model"
            >
              <Cpu className="size-3.5 text-indigo-400 shrink-0" />
              <span className="truncate max-w-[160px]">
                {activeImageModelLabel || "Image Studio"}
              </span>
            </button>
          )}
        </div>
      </footer>
    );
  },
);
