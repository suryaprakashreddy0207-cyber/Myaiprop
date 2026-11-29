import { Component, memo, useMemo, type ReactNode } from "react";
import {
  AlertCircle,
  AppWindow,
  ArrowDown,
  ArrowUpRight,
  Cast,
  Check,
  Clock,
  Code,
  Copy,
  ExternalLink,
  FileCode2,
  Film,
  Globe,
  HelpCircle,
  ListTodo,
  MapPin,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getStandaloneAppOrigin } from "@/hooks/use-pwa-install";
import { RichMessage } from "@/components/rich-message";
import { ChatImageCard } from "@/components/chat-image-card";
import { ScheduledDeviceAutomationCard } from "@/components/scheduled-device-automation-card";
import { ChatWhatsAppCard, extractWhatsAppCardData } from "@/components/chat-whatsapp-card";
import { ChatPresentationCard } from "@/components/chat-presentation-card";
import { ChatSpreadsheetCard } from "@/components/chat-spreadsheet-card";
import { extractPresentationDeck, extractSpreadsheetData } from "@/lib/chat-content-parser";
import { extractUrlsFromText } from "@/components/chat-composer";
import type { CoworkAction } from "@/lib/cowork.functions";
import type { ClarificationPromptState } from "@/lib/code-workflow";
import type { AutonomousProjectTask } from "@/lib/autonomous-task-store";

export type ChatMessageRecord = {
  id: string;
  role: "user" | "assistant";
  content: string;
  image_url: string | null;
  images?: string[];
  imageEngine?: string;
  imageModelId?: string;
  actions?: CoworkAction[];
  publishedUrl?: string;
  publishedSiteName?: string;
  clarification?: ClarificationPromptState;
  isError?: boolean;
  retryPrompt?: string;
  created_at: string;
};

class MessageErrorBoundary extends Component<
  { children: ReactNode; fallbackText?: string },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallbackText?: string }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 px-3 py-2 text-xs text-amber-200 whitespace-pre-wrap">
          {this.props.fallbackText || "Unable to render formatted response."}
        </div>
      );
    }
    return this.props.children;
  }
}

interface ChatMessageItemProps {
  message: ChatMessageRecord;
  index: number;
  sending: boolean;
  isAutonomousWorking: boolean;
  onDelete: (id: string) => void;
  onSpeak: (text: string) => void;
  onSendPrompt: (text: string) => void;
  onRetryPrompt: (prompt: string, errorId: string) => void;
  onImageEdit: (
    editPrompt: string,
    originalImageUrl: string,
    aspectRatio: "1:1" | "16:9" | "9:16" | "4:3",
    imageModel?: string,
    imageSize?: "1K" | "2K" | "4K",
  ) => void;
  onOpenImageEditor: (srcUrl: string, name: string) => void;
  onOpenVideoStudio: (srcUrl: string, name: string, initialText: string) => void;
  onOpenBlankWorkspace: (payload: {
    title: string;
    content: string;
    language: string;
    mode: "script" | "prompt" | "code";
  }) => void;
  onOpenWhatsApp: () => void;
  onOpenDeviceInstall: () => void;
  onLaunchAgentAction: (act: CoworkAction) => void;
  onToggleClarificationOption: (
    msgId: string,
    questionId: string,
    option: string,
    multiSelect?: boolean,
  ) => void;
  onUpdateClarificationNote: (msgId: string, note: string) => void;
  onSubmitClarification: (msgId: string, clar: ClarificationPromptState, status: "submitted" | "skipped") => void;
}

export const ChatMessageItem = memo(function ChatMessageItem({
  message: m,
  index: mIdx,
  sending,
  isAutonomousWorking,
  onDelete,
  onSpeak,
  onSendPrompt,
  onRetryPrompt,
  onImageEdit,
  onOpenImageEditor,
  onOpenVideoStudio,
  onOpenBlankWorkspace,
  onOpenWhatsApp,
  onOpenDeviceInstall,
  onLaunchAgentAction,
  onToggleClarificationOption,
  onUpdateClarificationNote,
  onSubmitClarification,
}: ChatMessageItemProps) {
  const userUrls = useMemo(
    () => (m.role === "user" && m.content ? extractUrlsFromText(m.content) : []),
    [m.role, m.content],
  );
  const waData = useMemo(
    () => (m.role === "assistant" && m.content ? extractWhatsAppCardData(m.content) : null),
    [m.role, m.content],
  );
  const deckData = useMemo(
    () => (m.role === "assistant" && m.content ? extractPresentationDeck(m.content) : null),
    [m.role, m.content],
  );
  const sheetData = useMemo(
    () => (m.role === "assistant" && m.content ? extractSpreadsheetData(m.content) : null),
    [m.role, m.content],
  );
  const standaloneOrigin = useMemo(() => getStandaloneAppOrigin(), []);

  if (m.role === "user") {
    return (
      <div className="group flex flex-col items-end gap-2">
        {Array.isArray(m.images) && m.images.length > 0 ? (
          <div
            className={cn(
              "grid gap-2 max-w-[85%]",
              m.images.length === 1
                ? "grid-cols-1"
                : m.images.length === 2
                  ? "grid-cols-2"
                  : "grid-cols-3",
            )}
          >
            {m.images.map((imgUrl, idx) => {
              const isVid =
                imgUrl.startsWith("data:video/") || imgUrl.match(/\.(mp4|webm|mov|mkv)/i);
              if (isVid) {
                return (
                  <div
                    key={`user-vid-${m.id || mIdx}-${idx}`}
                    className="flex flex-col gap-1.5 rounded-2xl overflow-hidden border border-cyan-500/40 bg-black/90 p-2 shadow-lg"
                  >
                    <video
                      src={imgUrl}
                      controls
                      playsInline
                      className="max-h-56 w-full rounded-xl object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => onOpenVideoStudio(imgUrl, "my-video.mp4", "My AI Pro Video")}
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-1.5 text-xs font-bold text-white hover:brightness-110 transition cursor-pointer"
                    >
                      <Film className="size-3.5" />
                      <span>Edit Video / Add Text</span>
                    </button>
                  </div>
                );
              }
              return (
                <div
                  key={`user-img-${m.id || mIdx}-${idx}`}
                  className="relative group rounded-xl overflow-hidden shadow-md ring-1 ring-blue-500/30"
                >
                  <img
                    src={imgUrl}
                    alt={`attachment-${idx}`}
                    className="max-h-48 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenImageEditor(imgUrl, "image.png")}
                    className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 flex items-center gap-1 rounded-lg bg-black/80 backdrop-blur px-2 py-1 text-[10px] font-semibold text-white border border-white/20 transition hover:bg-blue-600 cursor-pointer"
                  >
                    <Sliders className="size-3 text-cyan-400" />
                    <span>Image Editor</span>
                  </button>
                </div>
              );
            })}
          </div>
        ) : m.image_url ? (
          m.image_url.startsWith("data:video/") ||
          m.image_url.match(/\.(mp4|webm|mov|mkv)/i) ? (
            <div className="flex flex-col gap-1.5 rounded-2xl overflow-hidden border border-cyan-500/40 bg-black/90 p-2 shadow-lg max-w-sm">
              <video
                src={m.image_url}
                controls
                playsInline
                className="max-h-56 w-full rounded-xl object-contain"
              />
              <button
                type="button"
                onClick={() => onOpenVideoStudio(m.image_url!, "my-video.mp4", "My AI Pro Video")}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-1.5 text-xs font-bold text-white hover:brightness-110 transition cursor-pointer"
              >
                <Film className="size-3.5" />
                <span>Edit Video / Add Text</span>
              </button>
            </div>
          ) : (
            <div className="relative group max-w-[75%] rounded-2xl overflow-hidden shadow-md ring-1 ring-blue-500/30">
              <img src={m.image_url} alt="attachment" className="w-full object-cover" />
              <button
                type="button"
                onClick={() => onOpenImageEditor(m.image_url!, "image.png")}
                className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 flex items-center gap-1 rounded-lg bg-black/80 backdrop-blur px-2.5 py-1 text-[11px] font-semibold text-white border border-white/20 transition hover:bg-blue-600 cursor-pointer"
              >
                <Sliders className="size-3.5 text-cyan-400" />
                <span>Open Image Editor</span>
              </button>
            </div>
          )
        ) : null}

        {m.content && (
          <div className="flex max-w-[85%] items-start gap-1">
            <button
              onClick={() => onDelete(m.id)}
              className="mt-1 rounded-md p-1 text-blue-300/40 opacity-0 transition group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
              aria-label="Delete message"
            >
              <Trash2 className="size-3.5" />
            </button>
            <div className="flex flex-col items-end gap-2 max-w-full">
              <div className="rounded-[20px] rounded-tr-md bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm leading-relaxed text-white shadow-md shadow-blue-500/20 break-words">
                {m.content}
              </div>

              {userUrls.map((u, uIdx) => (
                <div
                  key={`user-url-${uIdx}`}
                  className="flex flex-col gap-2 rounded-2xl border border-blue-400/40 border-l-4 border-l-blue-400 bg-[#07132e] p-3 text-xs text-white shadow-xl w-full max-w-md animate-in fade-in"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Globe className="size-4 shrink-0 text-cyan-400" />
                      <span className="truncate font-mono text-xs text-blue-100">{u}</span>
                    </div>
                    <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-300">
                      LINK
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-blue-500/25 pt-2">
                    <div className="flex items-center gap-1 text-[11px] text-blue-300/80">
                      <ArrowDown className="size-3 text-cyan-400" />
                      <span>Click to visit</span>
                    </div>
                    <a
                      href={u.startsWith("http") ? u : `https://${u}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-3 py-1.5 text-xs font-bold text-white hover:from-blue-500 hover:to-cyan-500 transition cursor-pointer shadow-md"
                    >
                      <span>Go there</span>
                      <ArrowUpRight className="size-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="group flex w-full flex-col items-start gap-2">
      {/* Assistant images */}
      {Array.isArray(m.images) && m.images.length > 0 ? (
        m.images.length === 1 ? (
          <div className="relative group max-w-xl">
            <ChatImageCard
              imageUrl={m.images[0]}
              alt={m.content || "My AI Image"}
              imageEngine={m.imageEngine}
              imageModel={m.imageModelId}
              isEditing={sending}
              onOpenEditor={(srcUrl) => onOpenImageEditor(srcUrl, "image.png")}
              onEdit={onImageEdit}
            />
          </div>
        ) : (
          <div
            className={cn(
              "grid gap-3 w-full max-w-2xl",
              m.images.length === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
            )}
          >
            {m.images.map((imgUrl, imgIdx) => (
              <div key={`asst-img-${m.id || mIdx}-${imgIdx}`} className="flex flex-col gap-1">
                <ChatImageCard
                  imageUrl={imgUrl}
                  alt={`${m.content || "My AI Image"} (${imgIdx + 1})`}
                  imageEngine={m.imageEngine}
                  imageModel={m.imageModelId}
                  isEditing={sending}
                  onOpenEditor={(srcUrl) => onOpenImageEditor(srcUrl, `image-${imgIdx + 1}.png`)}
                  onEdit={onImageEdit}
                />
              </div>
            ))}
          </div>
        )
      ) : m.image_url ? (
        <div className="flex flex-col gap-1 max-w-xl">
          <ChatImageCard
            imageUrl={m.image_url}
            alt={m.content || "My AI Image"}
            imageEngine={m.imageEngine}
            imageModel={m.imageModelId}
            isEditing={sending}
            onOpenEditor={(srcUrl) => onOpenImageEditor(srcUrl, "image.png")}
            onEdit={onImageEdit}
          />
        </div>
      ) : null}

      {/* Assistant Rich Markdown or Error */}
      {m.isError ? (
        <div className="max-w-xl rounded-2xl border border-red-500/35 bg-red-950/35 px-4 py-3 text-sm text-red-100 shadow-lg space-y-2.5">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="size-4 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-semibold text-red-200">Response Unavailable</div>
              <p className="text-xs text-red-100/85 leading-relaxed break-words">{m.content}</p>
            </div>
          </div>
          {m.retryPrompt && (
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                disabled={sending}
                onClick={() => onRetryPrompt(m.retryPrompt!, m.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/35 border border-red-400/40 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="size-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}
        </div>
      ) : m.content ? (
        <div className="max-w-[90%] text-blue-100">
          <MessageErrorBoundary fallbackText={m.content}>
            <RichMessage content={m.content} />
          </MessageErrorBoundary>
        </div>
      ) : null}

      {/* Interactive Hard-Project Clarifying Questions & Options */}
      {m.clarification && (
        <div className="mt-1 w-full max-w-xl rounded-2xl border border-cyan-500/35 bg-[#091532] p-4 shadow-xl space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-500/20 pb-2.5">
            <div className="flex items-center gap-2">
              <HelpCircle className="size-4 text-cyan-400 shrink-0" />
              <span className="text-xs font-bold text-white">
                Project Scope &amp; Architecture Choices
              </span>
            </div>
            {m.clarification.requestedDurationLabel && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-200">
                <Clock className="size-3" />
                <span>Timed build: {m.clarification.requestedDurationLabel}</span>
              </span>
            )}
          </div>

          {m.clarification.status === "pending" ? (
            <>
              <div className="space-y-3">
                {m.clarification.questions.map((q) => {
                  const chosen = m.clarification!.selectedAnswers[q.id] || [];
                  return (
                    <div key={q.id} className="space-y-1.5">
                      <div className="text-xs font-medium text-blue-100">{q.question}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {q.options.map((opt) => {
                          const active = chosen.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={sending}
                              onClick={() =>
                                onToggleClarificationOption(m.id, q.id, opt, q.multiSelect)
                              }
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer disabled:opacity-50 text-left",
                                active
                                  ? "border-cyan-400 bg-cyan-500/20 text-white shadow-sm shadow-cyan-500/20"
                                  : "border-blue-500/30 bg-[#070e20] text-blue-200/80 hover:border-blue-400 hover:text-white",
                              )}
                            >
                              {active && <Check className="size-3 text-cyan-300 shrink-0" />}
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <input
                type="text"
                value={m.clarification.customNote || ""}
                disabled={sending}
                onChange={(e) => onUpdateClarificationNote(m.id, e.target.value)}
                placeholder="Optional extra requirements or preferences..."
                className="w-full rounded-xl border border-blue-500/30 bg-[#070e20] px-3 py-2 text-xs text-white placeholder:text-blue-300/45 outline-none focus:border-cyan-400"
              />

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => onSubmitClarification(m.id, m.clarification!, "submitted")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-3.5 py-1.5 text-xs font-bold text-white shadow hover:brightness-110 transition cursor-pointer disabled:opacity-50"
                >
                  <Code className="size-3.5" />
                  <span>Start Coding</span>
                </button>
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => onSubmitClarification(m.id, m.clarification!, "skipped")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/35 bg-[#070e20] px-3 py-1.5 text-xs font-semibold text-blue-200 hover:text-white transition cursor-pointer disabled:opacity-50"
                >
                  <span>Skip &amp; Build Now</span>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-1.5 text-[11px] text-blue-200/80">
              {m.clarification.status === "skipped" ? (
                <div className="italic text-blue-300/75">
                  Skipped preferences — built with smart defaults.
                </div>
              ) : (
                m.clarification.questions.map((q) => {
                  const picked = m.clarification!.selectedAnswers[q.id];
                  if (!picked || picked.length === 0) return null;
                  return (
                    <div key={q.id} className="flex flex-wrap items-baseline gap-1.5">
                      <span className="text-blue-300/70">{q.question}</span>
                      <span className="font-semibold text-cyan-200">{picked.join(", ")}</span>
                    </div>
                  );
                })
              )}
              {m.clarification.customNote?.trim() && (
                <div>
                  <span className="text-blue-300/70">Note: </span>
                  <span className="text-white">{m.clarification.customNote}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Published Live Website URL Card */}
      {m.publishedUrl && (
        <div className="mt-1 w-full max-w-xl rounded-2xl border border-cyan-500/40 border-l-4 border-l-cyan-400 bg-[#081533] p-3.5 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/35">
                <Globe className="size-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  {m.publishedSiteName || "Live Website Published"}
                </div>
                <div className="text-[11px] font-mono text-cyan-300 truncate">
                  {`${standaloneOrigin}${m.publishedUrl}`}
                </div>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300 whitespace-nowrap shrink-0">
              Live URL
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-blue-500/20">
            <a
              href={`${standaloneOrigin}${m.publishedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-1.5 text-xs font-bold text-white shadow hover:brightness-110 transition whitespace-nowrap"
            >
              <ExternalLink className="size-3.5" />
              <span>Open Live Website</span>
            </a>
            <button
              type="button"
              onClick={() => {
                const fullUrl = `${standaloneOrigin}${m.publishedUrl}`;
                navigator.clipboard.writeText(fullUrl);
                toast.success("Website URL copied!");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/35 bg-[#070e20] px-3 py-1.5 text-xs font-semibold text-blue-200 hover:text-white transition cursor-pointer whitespace-nowrap"
            >
              <Copy className="size-3.5" />
              <span>Copy Link</span>
            </button>
          </div>
        </div>
      )}

      {/* WhatsApp Card */}
      {waData && <ChatWhatsAppCard data={waData} onOpenLiveViewer={onOpenWhatsApp} />}

      {/* Presentation Card */}
      {deckData && <ChatPresentationCard deck={deckData} />}

      {/* Spreadsheet Card */}
      {sheetData && <ChatSpreadsheetCard sheet={sheetData} />}

      {/* Device & TV Installer Trigger Card */}
      {m.content &&
        /\b(install.*(?:mobile|phone|tv|device|apk|sideload)|repository.*install)\b/i.test(
          m.content,
        ) && (
          <div className="mt-2 w-full max-w-xl rounded-2xl border border-cyan-500/40 bg-cyan-950/30 p-3.5 backdrop-blur flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-xl bg-cyan-600/30 text-cyan-400 border border-cyan-500/40">
                <Cast className="size-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Full-Access Device & Sideload Bridge</div>
                <div className="text-[10px] text-cyan-300/70">
                  Install on Mobile or Smart TV with Wireless ADB
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenDeviceInstall}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-md hover:from-cyan-400 hover:to-blue-500 transition cursor-pointer"
            >
              <span>Grant & Install</span>
            </button>
          </div>
        )}

      {/* Interactive Autonomous Agent Confirmation Card */}
      {m.content?.includes("Should I start working on this idea?") && (
        <div className="mt-2 w-full max-w-xl rounded-xl border border-cyan-500/40 bg-gradient-to-r from-cyan-950/60 to-blue-950/70 p-3 shadow-lg backdrop-blur">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
            <Sparkles className="size-4 animate-spin text-cyan-400" />
            Autonomous Continuous Agent Execution
          </div>
          <p className="mt-1 text-xs text-blue-200/90 leading-relaxed">
            Launch an unstoppable autonomous background agent. It will continuously iterate, plan,
            research, write production code, and test features across sessions until you say stop.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {isAutonomousWorking ? (
              <div className="flex items-center gap-2 text-xs text-cyan-300 font-medium bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-500/30">
                <Sparkles className="size-3.5 text-cyan-400 animate-spin" />
                Currently running autonomous iteration cycle
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onSendPrompt(
                    "Yes, please start working on this idea now! Execute continuous multi-phase development.",
                  )
                }
                className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md hover:from-cyan-400 hover:to-blue-500 cursor-pointer transition active:scale-95"
              >
                <Play className="size-3.5 fill-current" />
                ⚡ Yes, Start Working Now
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onOpenBlankWorkspace({
                  title: "Project Architecture & Requirements",
                  content: `# Dream Project Architecture Spec\n\n## Objective\n\n## Core Capabilities\n- Continuous agent runtime\n- Database schema & integrations\n- Frontend & backend services\n\n## Target Milestones\n1. Phase 1: Foundation\n2. Phase 2: Core Engine\n3. Phase 3: Automation & Testing\n`,
                  language: "markdown",
                  mode: "prompt",
                })
              }
              className="flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-900/30 px-3 py-1.5 text-xs font-medium text-blue-200 hover:bg-blue-800/40 cursor-pointer transition"
            >
              <FileCode2 className="size-3.5 text-cyan-400" />
              Open in Blank Place
            </button>
          </div>
        </div>
      )}

      {/* Integrated My AI Agent Action Launchers & Device Automation */}
      {Array.isArray(m.actions) && m.actions.length > 0 && (
        <div className="mt-1 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
          {m.actions
            .filter((act) => act.type !== "suggestion")
            .map((act, aIdx) => {
              if (act.type === "device_automation" && act.automationDetails) {
                return (
                  <ScheduledDeviceAutomationCard
                    key={`agent-auto-${m.id}-${aIdx}`}
                    title={act.title}
                    description={act.description}
                    details={act.automationDetails}
                    onExecuteTask={onSendPrompt}
                  />
                );
              }
              const targetUrl =
                act.appUrl || act.mapUrl || act.messagingDetails?.directSendUrl || "";
              const isInternalRoute = targetUrl.startsWith("/");
              return (
                <div
                  key={`agent-act-${m.id}-${aIdx}`}
                  className="flex flex-col justify-between gap-2 rounded-2xl border border-blue-500/30 bg-[#0c1938] p-3 text-xs shadow-md"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-blue-600/25 border border-blue-500/35 text-cyan-300">
                      {act.type === "browser_nav" ? (
                        <Globe className="size-4" />
                      ) : act.type === "map_location" ? (
                        <MapPin className="size-4" />
                      ) : act.type === "code_execution" ? (
                        <Code className="size-4" />
                      ) : (
                        <AppWindow className="size-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate font-semibold text-white">{act.title}</h4>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-blue-200/75">
                        {act.description}
                      </p>
                    </div>
                  </div>

                  {act.codeSnippet?.code ? (
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenBlankWorkspace({
                            title: act.codeSnippet?.filename || "Agent Code",
                            content: act.codeSnippet?.code || "",
                            language: act.codeSnippet?.language || "typescript",
                            mode: "code",
                          })
                        }
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer whitespace-nowrap"
                      >
                        <Play className="size-3" />
                        <span>Open &amp; Edit Code</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(act.codeSnippet?.code || "");
                          toast.success("Code copied!");
                        }}
                        className="rounded-xl border border-blue-500/30 bg-[#070e20] px-2.5 py-1.5 text-[11px] text-blue-200 hover:text-white cursor-pointer"
                        title="Copy code"
                      >
                        <Copy className="size-3.5" />
                      </button>
                    </div>
                  ) : targetUrl ? (
                    <button
                      type="button"
                      onClick={() => onLaunchAgentAction(act)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer whitespace-nowrap"
                    >
                      {isInternalRoute ? (
                        <ListTodo className="size-3.5" />
                      ) : (
                        <ExternalLink className="size-3.5" />
                      )}
                      <span>Open {act.app || "Now"}</span>
                    </button>
                  ) : null}
                </div>
              );
            })}
        </div>
      )}

      {/* Message footer actions */}
      <div className="flex items-center gap-1">
        {m.content && !m.image_url && (
          <button
            onClick={() => onSpeak(m.content)}
            className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] text-blue-300/70 transition hover:text-white hover:bg-blue-600/20 cursor-pointer"
          >
            <Volume2 className="size-3" /> Listen
          </button>
        )}
        <button
          onClick={() => onDelete(m.id)}
          className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] text-blue-300/40 opacity-0 transition group-hover:opacity-100 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
          aria-label="Delete message"
        >
          <Trash2 className="size-3" /> Delete
        </button>
      </div>
    </div>
  );
});

export type { AutonomousProjectTask };
