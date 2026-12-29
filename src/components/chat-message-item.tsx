import { Component, memo, useMemo, useState, type ReactNode } from "react";
import {
  AlertCircle,
  Cast,
  Check,
  Clock,
  Code,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Film,
  FolderUp,
  Globe,
  HelpCircle,
  MoreVertical,
  Play,
  RotateCcw,
  Share2,
  Sliders,
  Sparkles,
  Telescope,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { generatePdfDataUrl, triggerPdfDownload } from "@/lib/pdf-generator";
import { getStandaloneAppOrigin } from "@/hooks/use-pwa-install";
import { RichMessage } from "@/components/rich-message";
import { ChatImageCard } from "@/components/chat-image-card";
import { ScheduledDeviceAutomationCard } from "@/components/scheduled-device-automation-card";
import { ChatWhatsAppCard, extractWhatsAppCardData } from "@/components/chat-whatsapp-card";
import { ChatPresentationCard } from "@/components/chat-presentation-card";
import { ChatSpreadsheetCard } from "@/components/chat-spreadsheet-card";
import { MayaTaskActionCard } from "@/components/maya-task-action-card";
import {
  DeviceDiagnosticCard,
  type DeviceDiagnosticState,
} from "@/components/device-diagnostic-card";
import { extractPresentationDeck, extractSpreadsheetData } from "@/lib/chat-content-parser";
import type { CoworkAction } from "@/lib/cowork.functions";
import type { ClarificationPromptState } from "@/lib/code-workflow";
import type { DeviceDiagnosticReport } from "@/lib/device-diagnostics";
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
  deviceDiagnostic?: DeviceDiagnosticState;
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
  precedingUserPrompt?: string;
  sending: boolean;
  isAutonomousWorking: boolean;
  onDelete: (id: string) => void;
  onSpeak: (text: string) => void;
  onSendPrompt: (text: string) => void;
  onRegenerate?: (prompt: string) => void;
  onRetryPrompt: (prompt: string, errorId: string) => void;
  onImageEdit: (
    editPrompt: string,
    originalImageUrl: string,
    aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3",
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
  onConfirmInstall?: (act: CoworkAction) => void;
  onToggleClarificationOption: (
    msgId: string,
    questionId: string,
    option: string,
    multiSelect?: boolean,
  ) => void;
  onUpdateClarificationNote: (msgId: string, note: string) => void;
  onSubmitClarification: (msgId: string, clar: ClarificationPromptState, status: "submitted" | "skipped") => void;
  onCompleteDeviceDiagnostic?: (msgId: string, report: DeviceDiagnosticReport, tvIpUsed?: string) => void;
  onDeclineDeviceDiagnostic?: (msgId: string) => void;
}

export const ChatMessageItem = memo(function ChatMessageItem({
  message: m,
  index: mIdx,
  precedingUserPrompt,
  sending,
  isAutonomousWorking,
  onDelete,
  onSpeak,
  onSendPrompt,
  onRegenerate,
  onRetryPrompt,
  onImageEdit,
  onOpenImageEditor,
  onOpenVideoStudio,
  onOpenBlankWorkspace,
  onOpenWhatsApp,
  onOpenDeviceInstall,
  onLaunchAgentAction,
  onConfirmInstall,
  onToggleClarificationOption,
  onUpdateClarificationNote,
  onSubmitClarification,
  onCompleteDeviceDiagnostic,
  onDeclineDeviceDiagnostic,
}: ChatMessageItemProps) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const isExplicitDocRequest = useMemo(() => {
    if (m.role !== "assistant") return false;
    const prompt = (precedingUserPrompt || "").trim();
    if (
      /\b(?:make|create|generate|build|prepare|write|draft|export|convert|edit|update|turn\s+into|download)\b[^.!?\n]{0,60}\b(?:a\s+|an\s+|this\s+|the\s+)?(?:pdf|presentation|slide\s*deck|slides|powerpoint|pptx?|spreadsheet|excel|xlsx|xls|csv)\b/i.test(
        prompt,
      )
    ) {
      return true;
    }
    if (/\[Attached\s+(?:PDF|Spreadsheet)/i.test(prompt) || /\.(?:pdf|xlsx?|csv)\b/i.test(prompt)) {
      return true;
    }
    return false;
  }, [m.role, precedingUserPrompt]);

  const waData = useMemo(
    () => (m.role === "assistant" && m.content ? extractWhatsAppCardData(m.content) : null),
    [m.role, m.content],
  );
  const deckData = useMemo(
    () =>
      m.role === "assistant" && isExplicitDocRequest && m.content
        ? extractPresentationDeck(m.content)
        : null,
    [m.role, isExplicitDocRequest, m.content],
  );
  const sheetData = useMemo(
    () =>
      m.role === "assistant" && isExplicitDocRequest && m.content
        ? extractSpreadsheetData(m.content)
        : null,
    [m.role, isExplicitDocRequest, m.content],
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
              if (imgUrl.startsWith("folder://")) {
                const [rawPath, query = ""] = imgUrl.slice("folder://".length).split("?");
                const folderName = decodeURIComponent(rawPath || "Project Folder");
                const params = new URLSearchParams(query);
                const filesCount = params.get("files") || "";
                const readCount = params.get("read") || "";
                return (
                  <div
                    key={`user-fld-${m.id || mIdx}-${idx}`}
                    className="flex items-center gap-2.5 rounded-2xl border border-amber-500/40 bg-[#0d1c3d] px-3.5 py-2.5 text-xs text-white shadow-lg"
                  >
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30">
                      <FolderUp className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-white">{folderName}</div>
                      <div className="text-[11px] text-amber-200/80">
                        {filesCount ? `${filesCount} files` : "Uploaded Folder"}
                        {readCount ? ` · ${readCount} source files analyzed` : ""}
                      </div>
                    </div>
                  </div>
                );
              }
              if (imgUrl.startsWith("file://")) {
                const fileName = decodeURIComponent(imgUrl.slice("file://".length) || "Attached File");
                return (
                  <div
                    key={`user-file-${m.id || mIdx}-${idx}`}
                    className="flex items-center gap-2.5 rounded-2xl border border-white/[0.12] bg-[#1b1b1b] px-3.5 py-2.5 text-xs text-neutral-100 shadow-lg"
                  >
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-neutral-200 border border-white/10">
                      <FileText className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-medium text-white max-w-[200px]">{fileName}</div>
                      <div className="text-[10px] text-neutral-400">Uploaded file</div>
                    </div>
                  </div>
                );
              }
              const isVid =
                imgUrl.startsWith("data:video/") ||
                imgUrl.startsWith("blob:") ||
                Boolean(imgUrl.match(/\.(mp4|webm|mov|mkv)(\?|$)/i));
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
                      onClick={() => onOpenVideoStudio(imgUrl, "my-video.mp4", "MyGen Video")}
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
                    className="absolute bottom-2 right-2 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 flex items-center gap-1 rounded-lg bg-black/80 backdrop-blur px-2 py-1 text-[10px] font-semibold text-white border border-white/20 transition hover:bg-blue-600 cursor-pointer"
                  >
                    <Sliders className="size-3 text-cyan-400" />
                    <span>Image Editor</span>
                  </button>
                </div>
              );
            })}
          </div>
        ) : m.image_url ? (
          m.image_url.startsWith("folder://") ? (
            (() => {
              const [rawPath, query = ""] = m.image_url!.slice("folder://".length).split("?");
              const folderName = decodeURIComponent(rawPath || "Project Folder");
              const params = new URLSearchParams(query);
              const filesCount = params.get("files") || "";
              const readCount = params.get("read") || "";
              return (
                <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/40 bg-[#0d1c3d] px-3.5 py-2.5 text-xs text-white shadow-lg max-w-sm">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30">
                    <FolderUp className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-white">{folderName}</div>
                    <div className="text-[11px] text-amber-200/80">
                      {filesCount ? `${filesCount} files` : "Uploaded Folder"}
                      {readCount ? ` · ${readCount} source files analyzed` : ""}
                    </div>
                  </div>
                </div>
              );
            })()
          ) : m.image_url.startsWith("file://") ? (
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/[0.12] bg-[#1b1b1b] px-3.5 py-2.5 text-xs text-neutral-100 shadow-lg max-w-sm">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-neutral-200 border border-white/10">
                <FileText className="size-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate font-medium text-white max-w-[220px]">
                  {decodeURIComponent(m.image_url.slice("file://".length) || "Attached File")}
                </div>
                <div className="text-[10px] text-neutral-400">Uploaded file</div>
              </div>
            </div>
          ) : m.image_url.startsWith("data:video/") ||
            m.image_url.startsWith("blob:") ||
            m.image_url.match(/\.(mp4|webm|mov|mkv)(\?|$)/i) ? (
            <div className="flex flex-col gap-1.5 rounded-2xl overflow-hidden border border-cyan-500/40 bg-black/90 p-2 shadow-lg max-w-sm">
              <video
                src={m.image_url}
                controls
                playsInline
                className="max-h-56 w-full rounded-xl object-contain"
              />
              <button
                type="button"
                onClick={() => onOpenVideoStudio(m.image_url!, "my-video.mp4", "MyGen Video")}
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
                className="absolute bottom-2 right-2 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 flex items-center gap-1 rounded-lg bg-black/80 backdrop-blur px-2.5 py-1 text-[11px] font-semibold text-white border border-white/20 transition hover:bg-blue-600 cursor-pointer"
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
              className="mt-1 rounded-md p-1 text-neutral-500 opacity-90 sm:opacity-0 transition sm:group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
              aria-label="Delete message"
            >
              <Trash2 className="size-3.5" />
            </button>
            <div className="flex flex-col items-end gap-2 max-w-full">
              <div className="rounded-2xl rounded-tr-sm bg-[#242424] border border-white/[0.08] px-4 py-2.5 text-sm leading-relaxed text-neutral-100 shadow-sm break-words">
                {m.content}
              </div>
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
              alt={m.content || "MyGen Image"}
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
                  alt={`${m.content || "MyGen Image"} (${imgIdx + 1})`}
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
            alt={m.content || "MyGen Image"}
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
        <div className="max-w-[92%] text-neutral-100">
          <MessageErrorBoundary fallbackText={m.content}>
            <RichMessage content={m.content} showDocStudio={isExplicitDocRequest} />
          </MessageErrorBoundary>
        </div>
      ) : null}

      {/* Interactive Project or Deep Research Clarifying Questions & Options */}
      {m.clarification && (() => {
        const isResearchClar = m.clarification.kind === "research";
        return (
          <div
            className={cn(
              "mt-1 w-full max-w-xl rounded-2xl border p-4 shadow-xl space-y-3.5",
              isResearchClar
                ? "border-indigo-400/25 bg-[#171824]"
                : "border-white/[0.12] bg-[#1b1b1b]",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5">
              <div className="flex items-center gap-2">
                {isResearchClar ? (
                  <Telescope className="size-4 text-indigo-300 shrink-0" />
                ) : (
                  <HelpCircle className="size-4 text-neutral-300 shrink-0" />
                )}
                <span className="text-xs font-semibold text-white">
                  {isResearchClar
                    ? "Deep Research Setup · Quick Questions"
                    : "Project Scope & Architecture Choices"}
                </span>
              </div>
              {m.clarification.requestedDurationLabel && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                    isResearchClar
                      ? "bg-indigo-500/20 border-indigo-400/35 text-indigo-200"
                      : "bg-white/[0.08] border-white/15 text-neutral-200",
                  )}
                >
                  <Clock className="size-3" />
                  <span>
                    {isResearchClar
                      ? `Research time: ${m.clarification.requestedDurationLabel}`
                      : `Timed build: ${m.clarification.requestedDurationLabel}`}
                  </span>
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
                        <div className="text-xs font-medium text-neutral-200">{q.question}</div>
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
                                    ? isResearchClar
                                      ? "border-indigo-400/60 bg-indigo-500/25 text-white"
                                      : "border-white/40 bg-white/15 text-white"
                                    : "border-white/[0.1] bg-[#141414] text-neutral-300 hover:border-white/25 hover:text-white",
                                )}
                              >
                                {active && <Check className="size-3 text-white shrink-0" />}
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
                  placeholder={
                    isResearchClar
                      ? "Optional: specific sites, regions, metrics, or extra angles..."
                      : "Optional extra requirements or preferences..."
                  }
                  className="w-full rounded-xl border border-white/[0.12] bg-[#141414] px-3 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
                />

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => onSubmitClarification(m.id, m.clarification!, "submitted")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold shadow transition cursor-pointer disabled:opacity-50",
                      isResearchClar
                        ? "bg-indigo-500 text-white hover:bg-indigo-400"
                        : "bg-white text-[#141414] hover:bg-neutral-200",
                    )}
                  >
                    {isResearchClar ? (
                      <Telescope className="size-3.5" />
                    ) : (
                      <Code className="size-3.5" />
                    )}
                    <span>{isResearchClar ? "Start Research" : "Start Coding"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => onSubmitClarification(m.id, m.clarification!, "skipped")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#141414] px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white transition cursor-pointer disabled:opacity-50"
                  >
                    <span>
                      {isResearchClar ? "Skip & Research Now" : "Skip & Build Now"}
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-1.5 text-[11px] text-neutral-300">
                {m.clarification.status === "skipped" ? (
                  <div className="italic text-neutral-400">
                    {isResearchClar
                      ? "Skipped preferences — ran standard deep research."
                      : "Skipped preferences — built with smart defaults."}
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
        );
      })()}

      {/* Prompt-Triggered Device, Wi-Fi & Smart TV Diagnostic Card */}
      {m.deviceDiagnostic && onCompleteDeviceDiagnostic && onDeclineDeviceDiagnostic && (
        <DeviceDiagnosticCard
          messageId={m.id}
          state={m.deviceDiagnostic}
          sending={sending}
          onDiagnosticsComplete={onCompleteDeviceDiagnostic}
          onDiagnosticsDecline={onDeclineDeviceDiagnostic}
        />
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

      {/* Presentation Card (explicit presentation requests only) */}
      {isExplicitDocRequest && deckData && <ChatPresentationCard deck={deckData} />}

      {/* Spreadsheet Card (explicit spreadsheet requests only) */}
      {isExplicitDocRequest && sheetData && <ChatSpreadsheetCard sheet={sheetData} />}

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

      {/* Integrated Maya Task Confirmation-Gated Action Cards */}
      {Array.isArray(m.actions) && m.actions.length > 0 && (
        <div className="mt-1 grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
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
              return (
                <MayaTaskActionCard
                  key={`maya-act-${m.id}-${aIdx}`}
                  action={act}
                  onConfirmWalkAndLaunch={onLaunchAgentAction}
                  onConfirmInstall={onConfirmInstall}
                  onOpenCode={onOpenBlankWorkspace}
                  onSendPrompt={onSendPrompt}
                />
              );
            })}
        </div>
      )}

      {/* Message footer actions: exact 6-icon strip (Copy, Like, Dislike, Sound, Share, More) */}
      <div className="relative flex items-center gap-0.5 pt-0.5 text-neutral-400">
        <button
          type="button"
          onClick={() => {
            const textToCopy = m.content || m.image_url || "";
            if (!textToCopy) return;
            void navigator.clipboard.writeText(textToCopy);
            setCopied(true);
            toast.success("Copied");
            setTimeout(() => setCopied(false), 1800);
          }}
          className="flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
          title="Copy"
          aria-label="Copy response"
        >
          {copied ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}
        </button>

        <button
          type="button"
          onClick={() => {
            const next = feedback === "up" ? null : "up";
            setFeedback(next);
            if (next === "up") toast.success("Thanks for your feedback");
          }}
          className={cn(
            "flex size-8 items-center justify-center rounded-lg transition cursor-pointer",
            feedback === "up"
              ? "text-white bg-white/[0.12]"
              : "text-neutral-400 hover:bg-white/[0.08] hover:text-white",
          )}
          title="Like"
          aria-label="Like response"
        >
          <ThumbsUp className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            const next = feedback === "down" ? null : "down";
            setFeedback(next);
            if (next === "down") toast.info("Feedback recorded");
          }}
          className={cn(
            "flex size-8 items-center justify-center rounded-lg transition cursor-pointer",
            feedback === "down"
              ? "text-white bg-white/[0.12]"
              : "text-neutral-400 hover:bg-white/[0.08] hover:text-white",
          )}
          title="Dislike"
          aria-label="Dislike response"
        >
          <ThumbsDown className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            if (m.content) onSpeak(m.content);
          }}
          className="flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
          title="Read aloud"
          aria-label="Read aloud"
        >
          <Volume2 className="size-4" />
        </button>

        <button
          type="button"
          onClick={async () => {
            const shareText = m.content || m.image_url || "";
            if (!shareText) return;
            try {
              if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
                await navigator.share({ text: shareText });
                return;
              }
            } catch {
              // ignore share sheet cancel & fallback to clipboard
            }
            void navigator.clipboard.writeText(shareText);
            toast.success("Copied response to share");
          }}
          className="flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
          title="Share"
          aria-label="Share response"
        >
          <Share2 className="size-4" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className={cn(
              "flex size-8 items-center justify-center rounded-lg transition cursor-pointer",
              menuOpen
                ? "bg-white/[0.12] text-white"
                : "text-neutral-400 hover:bg-white/[0.08] hover:text-white",
            )}
            title="More options"
            aria-label="More actions"
          >
            <MoreVertical className="size-4" />
          </button>

          {menuOpen && (
            <div className="absolute bottom-9 left-0 z-30 min-w-[168px] rounded-xl border border-white/[0.12] bg-[#1e1e1e] p-1 shadow-2xl">
              {m.content && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    try {
                      const titleMatch = m.content.match(/^#{1,3}\s+(.+)$/m);
                      const cleanTitle = titleMatch
                        ? titleMatch[1].replace(/\*\*/g, "").trim().slice(0, 60)
                        : "Document";
                      const dataUrl = generatePdfDataUrl({
                        title: cleanTitle,
                        subtitle: new Date().toLocaleDateString(),
                        content: m.content,
                      });
                      const fileSlug =
                        cleanTitle
                          .toLowerCase()
                          .replace(/[^a-z0-9-]+/g, "-")
                          .replace(/^-|-$/g, "") || "document";
                      triggerPdfDownload(dataUrl, `${fileSlug}.pdf`);
                      toast.success(`Downloaded "${fileSlug}.pdf"`);
                    } catch {
                      toast.error("Failed to generate PDF");
                    }
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-neutral-200 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
                >
                  <Download className="size-3.5 text-neutral-400" />
                  <span>Download as PDF</span>
                </button>
              )}
              {precedingUserPrompt && onRegenerate && (
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => {
                    setMenuOpen(false);
                    onRegenerate(precedingUserPrompt);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-neutral-200 hover:bg-white/[0.08] hover:text-white transition cursor-pointer disabled:opacity-40"
                >
                  <RotateCcw className="size-3.5 text-neutral-400" />
                  <span>Regenerate</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(m.id);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-red-400 hover:bg-red-500/10 transition cursor-pointer"
              >
                <Trash2 className="size-3.5" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export type { AutonomousProjectTask };
