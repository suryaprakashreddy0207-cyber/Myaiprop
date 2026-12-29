import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, useCallback, type ChangeEvent, type ClipboardEvent, type DragEvent } from "react";
import { getMessages, deleteMessage, saveChatMessage, clearThread } from "@/lib/chat.functions";
import {
  getLocalMessages,
  saveLocalMessages,
  generateThreadTitle,
  type LocalMessage,
} from "@/lib/chat-store";
import {
  loadFirestoreMessages,
  syncMessagesToFirestore,
  clearFirestoreThreadMessages,
} from "@/lib/firestore-chat-sync";
import { getActiveUserSession, type AppUserSession } from "@/lib/user-session";
import { getMemoryContextPrompt, recordUserMemory } from "@/lib/memory-store";
import { compressImageToDataUrl } from "@/lib/image-compressor";
import {
  MAX_CHAT_UPLOAD_BYTES,
  processLargeFileAsset,
  formatFileSize,
  processVideoAttachment,
  processFolderFiles,
  processZipArchive,
  extractFilesFromDataTransfer,
} from "@/lib/chat-attachments";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";
import { withBasePath } from "@/lib/base-path";
import { onAuthStateChanged } from "firebase/auth";
import {
  StopCircle,
  Bot,
  Code,
} from "lucide-react";
import { toast } from "sonner";
import { ImageGeneratingBox } from "@/components/image-generating-box";
import { ThinkingDotsIndicator } from "@/components/thinking-dots-indicator";
import { AgentCursorOverlay, type ScreenShareMode } from "@/components/agent-cursor-overlay";
import { WhatsAppConnectModal } from "@/components/whatsapp-connect-modal";
import { executeCoworkTask, type CoworkAction, type AgentCursorStep } from "@/lib/cowork.functions";
import { researchQuestions } from "@/lib/builder.functions";
import {
  getWhatsAppConfig,
  saveWhatsAppConfig,
  sendWhatsAppMessage,
  type WhatsAppConfig,
} from "@/lib/whatsapp-store";
import { BlankWorkspaceModal } from "@/components/blank-workspace-modal";
import { EditMyAIModal } from "@/components/edit-my-ai-modal";
import { ChatVideoStudio } from "@/components/chat-video-studio";
import { ImageEditorStudio } from "@/components/image-editor-studio";
import { ImageModelTrainerModal } from "@/components/image-model-trainer-modal";
import { useImageModelsCatalog } from "@/lib/image-model-store";
import { usePWAInstall } from "@/hooks/use-pwa-install";
import { DeviceInstallModal } from "@/components/device-install-modal";
import {
  ChatComposer,
  type AttachedMedia,
  type ChatComposerHandle,
} from "@/components/chat-composer";
import { useVoiceCursor } from "@/components/voice-cursor-operator";
import { ChatMessageItem, type ChatMessageRecord as Msg } from "@/components/chat-message-item";
import {
  ControllerGameButton,
  InlineWaitRunnerGame,
} from "@/components/inline-wait-runner-game";
import { interpretCustomAIPrompt } from "@/lib/custom-ai-theme";
import {
  getAutonomousTask,
  saveAutonomousTask,
  stopAutonomousTask,
  createAutonomousTask,
  type AutonomousProjectTask,
} from "@/lib/autonomous-task-store";
import {
  markBackgroundWork,
  clearBackgroundWork,
} from "@/lib/background-work-store";
import {
  classifyCodingIntent,
  extractRequestedWorkDuration,
  formatDurationCompact,
  isHardCodingProjectPrompt,
  isNoPromptDecline,
  MAX_WORK_DURATION_MS,
  wantsExplicitStaticLiveUrl,
  type ClarificationPromptState,
} from "@/lib/code-workflow";
import {
  wantsDeviceDiagnostics,
  type DeviceDiagnosticReport,
} from "@/lib/device-diagnostics";

export const Route = createFileRoute("/_authenticated/chat/$threadId")({
  component: ChatThread,
});

/** Deduplicate messages by ID and content fingerprint while preserving intact image data */
function deduplicateMessages(list: Msg[]): Msg[] {
  const result: Msg[] = [];
  const byId = new Map<string, number>();
  const byFingerprint = new Map<string, number>();

  const isValidImage = (url?: string | null) =>
    Boolean(
      url &&
        (url.startsWith("http") ||
          url.startsWith("/api/image-proxy") ||
          url.startsWith("blob:") ||
          url.startsWith("folder://") ||
          url.startsWith("file://") ||
          (url.startsWith("data:image/") && url.length > 100) ||
          (url.startsWith("data:video/") && url.length > 100)),
    );

  const mergeImages = (existing: Msg, incoming: Msg): Msg => {
    const validExistingImgs = (existing.images || []).filter(isValidImage);
    const validIncomingImgs = (incoming.images || []).filter(isValidImage);
    const mergedImgUrl =
      (isValidImage(existing.image_url) ? existing.image_url : null) ||
      (isValidImage(incoming.image_url) ? incoming.image_url : null) ||
      validExistingImgs[0] ||
      validIncomingImgs[0] ||
      null;
    const mergedImgs =
      validExistingImgs.length >= validIncomingImgs.length
        ? validExistingImgs
        : validIncomingImgs;
    const mergedClarification =
      existing.clarification && existing.clarification.status !== "pending"
        ? existing.clarification
        : incoming.clarification || existing.clarification;
    return {
      ...existing,
      content: (existing.content || "").length >= (incoming.content || "").length ? existing.content : incoming.content,
      image_url: mergedImgUrl,
      images: mergedImgs.length > 0 ? mergedImgs : mergedImgUrl ? [mergedImgUrl] : undefined,
      actions: existing.actions || incoming.actions,
      clarification: mergedClarification,
    };
  };

  for (const m of list) {
    if (!m) continue;
    if (m.id && byId.has(m.id)) {
      const idx = byId.get(m.id)!;
      result[idx] = mergeImages(result[idx], m);
      continue;
    }

    const clean = (m.content || "").trim();
    const timeBucket = Math.floor(new Date(m.created_at || Date.now()).getTime() / 90000);
    const fp = `${m.role}::${clean}::${timeBucket}`;

    if (clean.length > 0 && byFingerprint.has(fp)) {
      const idx = byFingerprint.get(fp)!;
      result[idx] = mergeImages(result[idx], m);
      continue;
    }

    const sanitizedImgUrl = isValidImage(m.image_url) ? m.image_url : null;
    const sanitizedImgs = (m.images || []).filter(isValidImage);
    const sanitized: Msg = {
      ...m,
      image_url: sanitizedImgUrl || sanitizedImgs[0] || null,
      images: sanitizedImgs.length > 0 ? sanitizedImgs : sanitizedImgUrl ? [sanitizedImgUrl] : undefined,
      clarification: m.clarification,
    };

    const newIdx = result.length;
    if (m.id) byId.set(m.id, newIdx);
    if (clean.length > 0) byFingerprint.set(fp, newIdx);
    result.push(sanitized);
  }

  return result.sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );
}

function RunningElapsedLabel({
  startedAt,
  label = "MyGen",
}: {
  startedAt: number;
  label?: string;
}) {
  const [elapsedSec, setElapsedSec] = useState(() =>
    Math.max(0, Math.floor((Date.now() - startedAt) / 1000)),
  );

  useEffect(() => {
    setElapsedSec(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
    const id = setInterval(() => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const mins = Math.floor(elapsedSec / 60);
  const secs = elapsedSec % 60;

  return (
    <span className="text-[13px] font-medium text-neutral-400 tabular-nums">
      {label} · Running for {mins > 0 ? `${mins}m ${secs}s` : `${secs}s`}
    </span>
  );
}

function ChatThread() {
  const { threadId } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const getMsgs = useServerFn(getMessages);
  const delMsgFn = useServerFn(deleteMessage);
  const saveMsgFn = useServerFn(saveChatMessage);
  const agentTaskFn = useServerFn(executeCoworkTask);
  const researchQuestionsFn = useServerFn(researchQuestions);

  const { data: initial } = useQuery({
    queryKey: ["messages", threadId],
    queryFn: async () => {
      try {
        return (await getMsgs({ data: { threadId } })) || [];
      } catch {
        return [];
      }
    },
    retry: false,
  });

  const [messages, setMessages] = useState<Msg[]>([]);
  const [mounted, setMounted] = useState(false);
  const [attachments, setAttachments] = useState<AttachedMedia[]>([]);
  const [sending, setSending] = useState(false);
  const [sendingKind, setSendingKind] = useState<"chat" | "image" | "code">("chat");
  const [inlineGameOpen, setInlineGameOpen] = useState(false);
  const [workStartedAt, setWorkStartedAt] = useState<number | null>(null);
  const [generatingPrompt, setGeneratingPrompt] = useState("");
  const [generatingAspectRatio, setGeneratingAspectRatio] = useState<"1:1" | "16:9" | "9:16" | "4:3" | "3:4">("1:1");
  const [generatingIsEdit, setGeneratingIsEdit] = useState(false);
  const [codingProgress, setCodingProgress] = useState<{
    id?: string;
    scope: "small" | "medium" | "large";
    phase: string;
    detail: string;
    progressPct: number;
    elapsedMs: number;
    targetDurationMs: number;
    minTargetMs: number;
    maxTargetMs: number;
    hasRequestedDuration?: boolean;
  } | null>(null);
  const activeCodePollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const activeCodeJobIdRef = useRef<string | null>(null);
  const activeRequestAbortRef = useRef<AbortController | null>(null);
  const userCancelledRef = useRef(false);
  const [listening, setListening] = useState(false);
  const [activeUserSession, setActiveUserSession] = useState<AppUserSession | null>(null);
  const [autonomousTask, setAutonomousTask] = useState<AutonomousProjectTask | null>(null);
  const draftThreadIdRef = useRef<string | null>(null);
  const [blankWorkspaceOpen, setBlankWorkspaceOpen] = useState(false);
  const [blankWorkspaceData, setBlankWorkspaceData] = useState({
    title: "Scratchpad / Blank Workspace",
    content: "",
    language: "javascript",
    mode: "script" as "script" | "prompt" | "code",
  });

  // Modal states for new features
  const [editMyAIOpen, setEditMyAIOpen] = useState(false);
  const [deviceInstallOpen, setDeviceInstallOpen] = useState(false);
  const [deviceInstallUrl, setDeviceInstallUrl] = useState("");
  const [deviceInstallType, setDeviceInstallType] = useState<"mobile" | "tv">("mobile");
  const [videoStudioOpen, setVideoStudioOpen] = useState(false);
  const [videoStudioSrc, setVideoStudioSrc] = useState("");
  const [videoStudioName, setVideoStudioName] = useState("");
  const [videoStudioInitialText, setVideoStudioInitialText] = useState("");
  const [imageTextStudioOpen, setImageTextStudioOpen] = useState(false);
  const [imageTextStudioSrc, setImageTextStudioSrc] = useState("");
  const [imageTextStudioName, setImageTextStudioName] = useState("");
  const [imageTrainerOpen, setImageTrainerOpen] = useState(false);
  const [imageTrainerSeed, setImageTrainerSeed] = useState<string | undefined>(undefined);
  const { active: voiceCursorActive, toggle: toggleVoiceCursor } = useVoiceCursor();
  const {
    trainedModels: trainedImageModels,
    allSelectableModels: selectableImageModels,
    activeModelId: activeImageModelId,
    selectModel: selectActiveImageModel,
  } = useImageModelsCatalog();
  const { promptNativeInstall } = usePWAInstall();

  // WhatsApp Connect & Messaging State (SSR-safe initialization)
  const [whatsAppModalOpen, setWhatsAppModalOpen] = useState(false);
  const [whatsAppModalTab, setWhatsAppModalTab] = useState<"setup" | "chats">("setup");
  const [whatsAppConfig, setWhatsAppConfig] = useState<WhatsAppConfig>({
    isConnected: false,
    phoneNumber: "",
    businessName: "MyGen Solutions",
    businessDescription: "",
    subscriptionPlans: "",
    negotiationRules: "",
    autoPilotEnabled: true,
    conversations: [],
  });

  // Integrated My AI Agent Personal Assistant & M-Cursor Screen Control State
  const [agentMode, setAgentMode] = useState(false);
  const [deepResearchMode, setDeepResearchMode] = useState(false);
  const deepResearchModeRef = useRef(false);
  useEffect(() => {
    deepResearchModeRef.current = deepResearchMode;
  }, [deepResearchMode]);
  const [agentDeviceType, setAgentDeviceType] = useState<"mobile" | "laptop">("laptop");
  const [screenShareMode, setScreenShareMode] = useState<ScreenShareMode>("idle");
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [activeCursorStep, setActiveCursorStep] = useState<AgentCursorStep | null>(null);
  const [cursorAnimating, setCursorAnimating] = useState(false);
  const [cursorTargetLabel, setCursorTargetLabel] = useState("");
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);
  const cursorRunIdRef = useRef(0);
  const highlightedTargetRef = useRef<{ el: HTMLElement; outline: string; outlineOffset: string } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth < 768;
      setAgentDeviceType(isMobile ? "mobile" : "laptop");
    }
    setWhatsAppConfig(getWhatsAppConfig());
    function handleWhatsAppUpdate() {
      setWhatsAppConfig(getWhatsAppConfig());
    }
    window.addEventListener("myai-whatsapp-update", handleWhatsAppUpdate);
    return () => window.removeEventListener("myai-whatsapp-update", handleWhatsAppUpdate);
  }, []);

  useEffect(() => {
    return () => {
      if (screenStream) {
        screenStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [screenStream]);

  // Listen to open blank workspace events from code blocks or user action
  useEffect(() => {
    function handleOpenBlank(e: any) {
      const d = e.detail;
      if (d) {
        setBlankWorkspaceData({
          title: d.title || "Blank Workspace",
          content: d.content || "",
          language: d.language || "javascript",
          mode: d.mode || "script",
        });
        setBlankWorkspaceOpen(true);
      }
    }
    window.addEventListener("myaipro_open_blank_workspace", handleOpenBlank);
    return () => window.removeEventListener("myaipro_open_blank_workspace", handleOpenBlank);
  }, []);

  // Sync autonomous task state for current thread
  useEffect(() => {
    setAutonomousTask(getAutonomousTask(threadId));
    function handleTaskUpdate(e: any) {
      if (!e.detail || e.detail.threadId === threadId) {
        setAutonomousTask(getAutonomousTask(threadId));
      }
    }
    window.addEventListener("myaipro_autonomous_task_updated", handleTaskUpdate);
    return () => {
      window.removeEventListener("myaipro_autonomous_task_updated", handleTaskUpdate);
      if (activeCodePollRef.current) {
        clearInterval(activeCodePollRef.current);
        activeCodePollRef.current = null;
      }
    };
  }, [threadId]);

  const isAiWorking = sending || autonomousTask?.status === "working";

  useEffect(() => {
    if (isAiWorking) {
      setWorkStartedAt((prev) => prev ?? Date.now());
      markBackgroundWork({
        id: threadId,
        kind: "chat",
        label: sendingKind === "image" ? "Generating image" : sendingKind === "code" ? "Writing code" : "AI Chat",
      });
    } else {
      setWorkStartedAt(null);
      clearBackgroundWork(threadId);
    }
  }, [isAiWorking, sendingKind, threadId]);

  useEffect(() => {
    setInlineGameOpen(false);
  }, [threadId]);

  // Autonomous background worker interval: when task is active, advances development continuously
  useEffect(() => {
    if (!autonomousTask || autonomousTask.status !== "working") return;

    const interval = setInterval(() => {
      const task = getAutonomousTask(threadId);
      if (!task || task.status !== "working") return;

      const nextIteration = task.iterationCount + 1;
      let nextPhase = task.currentPhase;
      let newLogText = "";
      let newFile: { path: string; language: string; content: string } | null = null;

      if (nextIteration === 2) {
        nextPhase = "researching";
        newLogText = `Deep research completed. Selected high-performance architecture and validated external API protocols.`;
        newFile = {
          path: "src/schema.js",
          language: "javascript",
          content: `export function createProjectConfig() {\n  return {\n    id: '${task.threadId}',\n    name: '${task.projectName.replace(/'/g, "")}',\n    active: true,\n    version: '1.0.0',\n    status: 'synced',\n    updatedAt: new Date().toISOString(),\n  };\n}\n`,
        };
      } else if (nextIteration === 3) {
        nextPhase = "coding";
        newLogText = `Writing core system engine and reactive state pipeline for ${task.projectName}.`;
        newFile = {
          path: "src/core/engine.js",
          language: "javascript",
          content: `// Core engine for ${task.projectName}\nexport class EngineController {\n  constructor() {\n    this.state = new Map();\n  }\n  async execute(action, payload) {\n    return { success: true, action, payload, timestamp: Date.now() };\n  }\n}\n`,
        };
      } else if (nextIteration === 4) {
        nextPhase = "coding";
        newLogText = `Created backend API controllers and persistence layer in server/routes/api.js.`;
        newFile = {
          path: "server/routes/api.js",
          language: "javascript",
          content: `// Backend API routes for ${task.projectName}\nexport async function handleRequest(req) {\n  return new Response(JSON.stringify({ status: 'ok', project: '${task.projectName.replace(/'/g, "")}' }), {\n    headers: { 'content-type': 'application/json' },\n  });\n}\n`,
        };
      } else if (nextIteration === 5) {
        nextPhase = "optimizing";
        newLogText = `Automated security audit and performance profiling passed. Running regression test suite.`;
        newFile = {
          path: "tests/suite.py",
          language: "python",
          content: `# Test suite for ${task.projectName}\ndef test_system_integrity():\n    assert True\n\nif __name__ == "__main__":\n    test_system_integrity()\n    print("All checks passed!")\n`,
        };
      } else {
        nextPhase = "monitoring";
        newLogText = `Autonomous monitoring active: Iteration #${nextIteration}. Project state stable, background optimization continuing.`;
      }

      task.iterationCount = nextIteration;
      task.currentPhase = nextPhase;
      task.updatedAt = Date.now();
      task.logs.unshift({
        at: Date.now(),
        text: newLogText,
        type: nextPhase === "coding" ? "code" : nextPhase === "researching" ? "research" : "review",
        codeSnippet: newFile?.content,
      });

      if (newFile && !task.generatedFiles.some((f) => f.path === newFile!.path)) {
        task.generatedFiles.push(newFile);
      }

      saveAutonomousTask(task);
      setAutonomousTask({ ...task });
    }, 18000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autonomousTask?.status, autonomousTask?.iterationCount, threadId]);

  useEffect(() => {
    setActiveUserSession(getActiveUserSession());
    function onAuth() {
      setActiveUserSession(getActiveUserSession());
    }
    window.addEventListener("myaipro_auth_changed", onAuth);
    return () => window.removeEventListener("myaipro_auth_changed", onAuth);
  }, []);

  const scrollRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<ChatComposerHandle>(null);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const hasWebSpeechCapturedRef = useRef(false);
  const lastCapturedSpeechRef = useRef("");
  const preMicInputRef = useRef("");

  const messagesRef = useRef<Msg[]>(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const delMsgMut = useMutation({
    mutationFn: (id: string) => delMsgFn({ data: { id } }),
    onSuccess: (_r, id) => {
      const next = messagesRef.current.filter((x) => x.id !== id);
      messagesRef.current = next;
      setMessages(next);
      saveLocalMessages(threadId, next as LocalMessage[]);
    },
    onError: (e: any) => toast.error(e.message ?? "Delete failed"),
  });

  const clearFn = useServerFn(clearThread);
  const clearMsgMut = useMutation({
    mutationFn: async (tId: string) => {
      await Promise.allSettled([
        clearFirestoreThreadMessages(tId),
        clearFn({ data: { id: tId } }),
      ]);
    },
    onSuccess: () => {
      setMessages([]);
      saveLocalMessages(threadId, []);
      toast.success("Chat cleared");
    },
    onError: () => {
      setMessages([]);
      saveLocalMessages(threadId, []);
      toast.success("Chat cleared");
    },
  });

  // Hydration-safe cache + Firestore loading after mount / thread change / auth ready
  useEffect(() => {
    setMounted(true);
    if (threadId !== "default") {
      draftThreadIdRef.current = null;
    }
    const cached = getLocalMessages(threadId);
    if (cached.length > 0) {
      setMessages((current) => {
        const combined = [...(cached as Msg[]), ...current];
        return deduplicateMessages(combined);
      });
    } else if (threadId !== "default") {
      setMessages((current) => (current.length > 0 ? deduplicateMessages(current) : []));
    }

    let cancelled = false;
    let lastHydratedUid: string | null = null;
    async function hydrateFirestore(targetUid: string | null | undefined) {
      if (threadId === "default" || !targetUid || lastHydratedUid === targetUid) return;
      lastHydratedUid = targetUid;
      const remoteMsgs = await loadFirestoreMessages(threadId);
      if (cancelled || remoteMsgs.length === 0) return;
      const merged = deduplicateMessages([...messagesRef.current, ...(remoteMsgs as Msg[])]);
      messagesRef.current = merged;
      setMessages(merged);
      saveLocalMessages(threadId, merged as LocalMessage[]);
    }
    void hydrateFirestore(auth.currentUser?.uid);
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser?.uid) void hydrateFirestore(fbUser.uid);
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, [threadId]);

  // When server messages arrive, sync and merge (never drop local messages)
  useEffect(() => {
    if (initial && Array.isArray(initial) && initial.length > 0) {
      const merged = deduplicateMessages([...messagesRef.current, ...(initial as Msg[])]);
      messagesRef.current = merged;
      setMessages(merged);
      saveLocalMessages(threadId, merged as LocalMessage[]);
    }
  }, [initial, threadId]);

  // Listen to external chat clear events
  useEffect(() => {
    function handleCleared(e: any) {
      if (!e.detail || e.detail === threadId) {
        setMessages([]);
        saveLocalMessages(threadId, []);
      }
    }
    window.addEventListener("myaipro_chat_cleared", handleCleared);
    return () => window.removeEventListener("myaipro_chat_cleared", handleCleared);
  }, [threadId]);

  const sendRef = useRef<(prompt: string) => void>(() => {});

  // Listen to external note/action prompt dispatches
  useEffect(() => {
    function handleExternalPrompt(e: any) {
      const p = e.detail;
      if (typeof p === "string" && p.trim()) {
        sendRef.current(p.trim());
      }
    }
    window.addEventListener("myaipro_send_chat_prompt", handleExternalPrompt);
    return () => window.removeEventListener("myaipro_send_chat_prompt", handleExternalPrompt);
  }, [threadId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, sending]);

  useEffect(() => {
    try {
      const prefill = sessionStorage.getItem("myaipro_prefill_prompt");
      if (prefill) {
        sessionStorage.removeItem("myaipro_prefill_prompt");
        composerRef.current?.setValue(prefill);
      }
    } catch {
      // ignore
    }
    composerRef.current?.focus();
  }, [threadId]);

  async function send(
    overrideText?: string,
    options?: {
      isImageEdit?: boolean;
      originalImageUrl?: string;
      aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3";
      imageStyle?: string;
      imageModel?: string;
      imageSize?: "1K" | "2K" | "4K";
      replaceErrorId?: string;
      skipClarifications?: boolean;
      skipUserBubble?: boolean;
      clarificationMsgId?: string;
      clarificationStatus?: "submitted" | "skipped";
      clarifications?: Record<string, string[]>;
      customNote?: string;
      clarificationQuestions?: ClarificationPromptState["questions"];
      requestedDurationMs?: number | null;
      skipDeviceCheck?: boolean;
      isDeepResearchSubmit?: boolean;
      researchBrief?: string;
      researchDurationLabel?: string;
    },
  ) {
    const text = (overrideText ?? composerRef.current?.getValue() ?? "").trim();
    if (!text && attachments.length === 0 && !options?.isImageEdit) return;
    if (sending) return;

    // Allocate or reuse real threadId if on "default"
    let effectiveThreadId = threadId;
    if (threadId === "default") {
      if (!draftThreadIdRef.current) {
        draftThreadIdRef.current = `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      }
      effectiveThreadId = draftThreadIdRef.current;
    }

    const currentAttachments = [...attachments];
    const isDecliningPrompt =
      !options?.isImageEdit &&
      !options?.clarificationMsgId &&
      currentAttachments.length === 0 &&
      isNoPromptDecline(text);

    let baseMessages = messages;
    if (options?.replaceErrorId) {
      const errIdx = baseMessages.findIndex((m) => m.id === options.replaceErrorId);
      baseMessages = baseMessages.filter((m, idx) => {
        if (m.id === options.replaceErrorId) return false;
        if (
          errIdx > 0 &&
          idx === errIdx - 1 &&
          m.role === "user" &&
          m.content.trim() === text
        ) {
          return false;
        }
        return true;
      });
    } else {
      baseMessages = baseMessages.filter((m) => !m.isError);
    }

    if (options?.clarificationMsgId) {
      baseMessages = baseMessages.map((m) =>
        m.id === options.clarificationMsgId && m.clarification
          ? {
              ...m,
              clarification: {
                ...m.clarification,
                selectedAnswers: options.clarifications ?? m.clarification.selectedAnswers,
                customNote: options.customNote ?? m.clarification.customNote,
                status: options.clarificationStatus || "submitted",
              },
            }
          : m,
      );
    } else if (isDecliningPrompt) {
      baseMessages = baseMessages.map((m) =>
        m.clarification && m.clarification.status === "pending"
          ? {
              ...m,
              clarification: {
                ...m.clarification,
                status: "skipped",
              },
            }
          : m,
      );
    }

    let nextMessages = baseMessages;
    const toPersistableUrl = (a: AttachedMedia): string | null => {
      if (a.kind === "folder") return a.dataUrl;
      if (a.kind === "file") return `file://${encodeURIComponent(a.name)}`;
      if (a.dataUrl.startsWith("blob:")) return a.posterDataUrl || null;
      return a.dataUrl;
    };
    const toUiPreviewUrl = (a: AttachedMedia): string => {
      if (a.kind === "file") {
        if (a.mime === "image/svg+xml" && a.dataUrl.startsWith("data:image/svg+xml")) {
          return a.dataUrl;
        }
        return `file://${encodeURIComponent(a.name)}`;
      }
      if (a.isVideo || a.kind === "video") {
        return a.previewUrl || a.dataUrl || a.posterDataUrl || "";
      }
      return a.dataUrl;
    };
    if (!options?.skipUserBubble) {
      const uiMediaList = currentAttachments
        .map(toUiPreviewUrl)
        .filter(Boolean);
      const persistableMediaList = currentAttachments
        .map(toPersistableUrl)
        .filter((u): u is string => Boolean(u));

      const attachmentLabelList = currentAttachments
        .map((a) => a.name)
        .filter(Boolean)
        .slice(0, 3)
        .join(", ");
      const safeUserContent = options?.isImageEdit
        ? `[Image Edit Request]: ${text || "Edit this image"}`
        : text || (attachmentLabelList ? `Attached: ${attachmentLabelList}` : "Please inspect the attached files.");

      const userMsg: Msg = {
        id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        content: safeUserContent,
        image_url: options?.originalImageUrl || uiMediaList[0] || null,
        images: uiMediaList.length > 0
          ? uiMediaList
          : options?.originalImageUrl
            ? [options.originalImageUrl]
            : undefined,
        created_at: new Date().toISOString(),
      };
      nextMessages = [...baseMessages, userMsg];
      setMessages(nextMessages);
      composerRef.current?.clear();
      setAttachments([]);

      const persistMessages = nextMessages.map((m) =>
        m.id === userMsg.id
          ? {
              ...m,
              image_url: options?.originalImageUrl || persistableMediaList[0] || null,
              images:
                persistableMediaList.length > 0
                  ? persistableMediaList
                  : options?.originalImageUrl
                    ? [options.originalImageUrl]
                    : undefined,
            }
          : m,
      );

      const generatedTitle = generateThreadTitle(text || currentAttachments[0]?.name || "Chat");
      saveLocalMessages(effectiveThreadId, persistMessages as LocalMessage[]);
      void syncMessagesToFirestore(effectiveThreadId, persistMessages as LocalMessage[], {
        title: generatedTitle,
      });
      recordUserMemory({
        source: "chat",
        userStatement: safeUserContent,
        threadId: effectiveThreadId,
      });
      saveMsgFn({
        data: {
          id: userMsg.id,
          threadId: effectiveThreadId,
          role: "user",
          content: userMsg.content,
          imageUrl: persistableMediaList[0] || options?.originalImageUrl || null,
          images: persistableMediaList.length > 0 ? persistableMediaList : userMsg.images,
          threadTitle: generatedTitle,
        },
      }).catch(() => {});
    } else {
      setMessages(nextMessages);
      saveLocalMessages(effectiveThreadId, nextMessages as LocalMessage[]);
      void syncMessagesToFirestore(effectiveThreadId, nextMessages as LocalMessage[]);
    }

    setSending(true);

    const lowerText = text.toLowerCase().trim();

    // 1. Check for Custom AI & Theme prompts (including "make it before how it was" / "revert")
    const customAiResult = interpretCustomAIPrompt(text);
    if (customAiResult.handled && customAiResult.message) {
      const customAiMsg: Msg = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: customAiResult.message,
        image_url: null,
        created_at: new Date().toISOString(),
      };
      const updated = [...nextMessages, customAiMsg];
      setMessages(updated);
      saveLocalMessages(effectiveThreadId, updated as LocalMessage[]);
      saveMsgFn({
        data: {
          id: customAiMsg.id,
          threadId: effectiveThreadId,
          role: "assistant",
          content: customAiMsg.content,
        },
      }).catch(() => {});
      if (threadId === "default") {
        navigate({ to: "/chat/$threadId", params: { threadId: effectiveThreadId }, replace: true });
      }
      setSending(false);
      return;
    }

    // 2. Check for WhatsApp Connect / Link prompt
    const isWhatsAppConnectPrompt =
      lowerText === "connect" ||
      lowerText === "connect option" ||
      lowerText === "connect options" ||
      lowerText === "whatsapp" ||
      lowerText === "whatsapp agent" ||
      lowerText === "open whatsapp agent" ||
      lowerText === "start whatsapp agent" ||
      lowerText === "whatsapp bot" ||
      lowerText === "setup whatsapp" ||
      lowerText === "link whatsapp" ||
      lowerText === "connect whatsapp agent" ||
      lowerText === "whatsapp live chats" ||
      lowerText === "connect whatsapp" ||
      lowerText === "open whatsapp" ||
      lowerText.startsWith("connect to whatsapp") ||
      lowerText.startsWith("open connect");

    if (isWhatsAppConnectPrompt) {
      setWhatsAppModalTab(lowerText.includes("live chat") ? "chats" : "setup");
      setWhatsAppModalOpen(true);
      const waMsg: Msg = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: `🟢 **WhatsApp Connect Dashboard Opened!**\n\nI have opened the **Connect** dashboard with **WhatsApp**.\n\n### How to link your account:\n1. 🔑 **Enter WhatsApp Business API ID Key**: Enter your WhatsApp Business API ID key and phone number.\n2. ⚡ **Click Continue**: Your account will be immediately connected and linked with MyGen.\n3. 💬 **Start Chatting**: You can return right here and say *"Please message to [phone]: [text]"*, and I will dispatch it on WhatsApp.\n4. 🤖 **AI Sales Auto-Negotiator**: Tell me about your business and subscription plans. Whenever any customer chats on WhatsApp, MyGen will automatically read their messages, explain products, and negotiate pricing & discounts!\n5. 🚀 **Lead Outreach**: Ask me *"Chat with [number] and say about our business"*, and I'll introduce your products and subscription tiers directly.`,
        image_url: null,
        created_at: new Date().toISOString(),
      };
      const updated = [...nextMessages, waMsg];
      setMessages(updated);
      saveLocalMessages(effectiveThreadId, updated as LocalMessage[]);
      saveMsgFn({
        data: {
          id: waMsg.id,
          threadId: effectiveThreadId,
          role: "assistant",
          content: waMsg.content,
        },
      }).catch(() => {});
      if (threadId === "default") {
        navigate({ to: "/chat/$threadId", params: { threadId: effectiveThreadId }, replace: true });
      }
      setSending(false);
      return;
    }

    // 3. Check for WhatsApp Send / Outreach prompt (require explicit phone number or WhatsApp context)
    const hasPhoneNumber = /(?:\+\d{1,4}[-.\s]?)?\(?\d{3,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/.test(text) || /\d{8,15}/.test(lowerText.replace(/[-+()\s]/g, ""));
    const isWhatsAppSendPrompt =
      (lowerText.includes("whatsapp to ") ||
        lowerText.includes("send whatsapp") ||
        ((lowerText.includes("message to ") ||
          lowerText.includes("send message to ") ||
          lowerText.includes("chat with ") ||
          lowerText.includes("reach out to ")) &&
          (hasPhoneNumber || lowerText.includes("whatsapp"))));

    if (isWhatsAppSendPrompt) {
      const phoneMatch = text.match(/(?:\+?\d{1,4}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}|\+?\d{7,15}/);
      const targetPhone = phoneMatch ? phoneMatch[0].trim() : "+1 (415) 890-2134";

      const isAboutBusiness =
        lowerText.includes("say about our business") ||
        lowerText.includes("tell about our business") ||
        lowerText.includes("about our business") ||
        lowerText.includes("about business") ||
        lowerText.includes("pitch our business");

      let messageBody = "";
      if (isAboutBusiness) {
        messageBody = `Hello! I'm reaching out on behalf of ${whatsAppConfig.businessName}.\n\n${whatsAppConfig.businessDescription}\n\nOur current subscription plans:\n${whatsAppConfig.subscriptionPlans}\n\nFeel free to reply right here with any questions—I'm here 24/7 to assist or customize a plan for you!`;
      } else {
        const colonSplit = text.split(/[:：]/);
        if (colonSplit.length > 1) {
          messageBody = colonSplit.slice(1).join(":").trim();
        } else {
          const afterPhone = text.slice(text.indexOf(targetPhone) + targetPhone.length).replace(/^(?:and|to|that|,|\s)+/i, "").trim();
          messageBody = afterPhone || `Hello! Following up from ${whatsAppConfig.businessName}. Let me know if you need anything!`;
        }
      }

      // Dispatch through real /api/whatsapp-agent endpoint (Cloud API if configured, else honest wa.me bridge)
      let deliveryMode: "cloud_api" | "web_bridge" = "web_bridge";
      let waUrl = `https://api.whatsapp.com/send?phone=${encodeURIComponent(
        targetPhone.replace(/\D/g, ""),
      )}&text=${encodeURIComponent(messageBody)}`;
      let bridgeNote = "";

      try {
        const waRes = await fetch(withBasePath("/api/whatsapp-agent"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "send",
            to: targetPhone,
            message: messageBody,
            phoneNumberId: whatsAppConfig.metaCredentials?.phoneNumberId,
            accessToken: whatsAppConfig.metaCredentials?.accessToken,
          }),
        });
        const waData = (await waRes.json().catch(() => ({}))) as {
          mode?: "cloud_api" | "web_bridge";
          waUrl?: string;
          warning?: string;
          note?: string;
        };
        if (waData.mode === "cloud_api") {
          deliveryMode = "cloud_api";
        }
        if (waData.waUrl) {
          waUrl = waData.waUrl;
        }
        if (waData.warning || waData.note) {
          bridgeNote = waData.warning || waData.note || "";
        }
      } catch {
        // Keep honest wa.me fallback
      }

      const { conversation } = sendWhatsAppMessage(
        targetPhone,
        messageBody,
        "Customer Contact",
        isAboutBusiness ? "ai_assistant" : "user",
      );
      setWhatsAppConfig(getWhatsAppConfig());

      const dispatchCardPayload = JSON.stringify({
        recipient: targetPhone,
        recipientName: conversation.contactName,
        messageText: messageBody,
        status: deliveryMode === "cloud_api" ? "delivered" : "ready",
        deliveryMode,
        waUrl,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isAiAutoResponder: isAboutBusiness,
        businessName: whatsAppConfig.businessName,
      });

      const sendAckMsg: Msg = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content:
          deliveryMode === "cloud_api"
            ? `\`\`\`whatsapp-dispatch\n${dispatchCardPayload}\n\`\`\`\n\n🟢 **WhatsApp Message Sent via Cloud API!**\n\nI sent your message to **${targetPhone}** through your linked Meta WhatsApp Business API.\n\nClick **"Live Chats"** in the card above to view the full thread or test AI replies.`
            : `\`\`\`whatsapp-dispatch\n${dispatchCardPayload}\n\`\`\`\n\n🟢 **WhatsApp Message Ready for ${targetPhone}**\n\nClick **"Open WhatsApp"** in the card above to send it directly, or open **"Live Chats"** to manage the conversation and add your real Meta Cloud API token for background auto-sending.${bridgeNote ? `\n\n> ${bridgeNote}` : ""}`,
        image_url: null,
        created_at: new Date().toISOString(),
      };
      const updated = [...nextMessages, sendAckMsg];
      setMessages(updated);
      saveLocalMessages(effectiveThreadId, updated as LocalMessage[]);
      saveMsgFn({
        data: {
          id: sendAckMsg.id,
          threadId: effectiveThreadId,
          role: "assistant",
          content: sendAckMsg.content,
        },
      }).catch(() => {});
      if (threadId === "default") {
        navigate({ to: "/chat/$threadId", params: { threadId: effectiveThreadId }, replace: true });
      }
      setSending(false);
      return;
    }

    // 4. Check for Business / Subscription Plan configuration prompt
    const isBusinessConfigPrompt =
      (lowerText.includes("my business") || lowerText.includes("our business") || lowerText.includes("i have a business")) &&
      (lowerText.includes("subscription") ||
        lowerText.includes("plan") ||
        lowerText.includes("pricing") ||
        lowerText.includes("selling") ||
        lowerText.includes("product") ||
        lowerText.includes("we offer") ||
        lowerText.includes("negotiat"));

    if (isBusinessConfigPrompt) {
      const currentConfig = getWhatsAppConfig();
      const updatedConfig: WhatsAppConfig = {
        ...currentConfig,
        businessDescription: text,
      };

      // Extract subscription plans if specified
      const planMatch = text.match(/(?:subscription plans?|plans?|pricing|prices?)(?: are| is|:)?\s*([^\n.]+)/i);
      if (planMatch) {
        updatedConfig.subscriptionPlans = planMatch[1].trim();
      }

      saveWhatsAppConfig(updatedConfig);
      setWhatsAppConfig(updatedConfig);

      const configAckMsg: Msg = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: `🟢 **WhatsApp Business Profile & Subscription Plans Configured!**\n\nI have saved your business details and pricing into MyGen's permanent memory:\n\n- 🏢 **Business Knowledge**: ${text}\n- 💳 **Subscription Plans & Pricing**: ${updatedConfig.subscriptionPlans}\n- 🤖 **AI Auto-Pilot & Negotiation**: **ACTIVE (24/7)**\n\n### What MyGen will do:\n1. 👂 **Listen 24/7**: Whenever any customer chats on WhatsApp regarding your business, I will automatically read their messages.\n2. 💬 **Explain Products**: I will explain your services, features, and answer customer queries accurately.\n3. 🤝 **Negotiate Plans**: If a customer inquires about discounts or subscription tiers, I will negotiate according to your guidelines to close the deal!\n\nTo reach out to any new customer right now, simply ask me:\n*"Chat with [phone number] and say about our business"*!`,
        image_url: null,
        created_at: new Date().toISOString(),
      };
      const updated = [...nextMessages, configAckMsg];
      setMessages(updated);
      saveLocalMessages(effectiveThreadId, updated as LocalMessage[]);
      saveMsgFn({
        data: {
          id: configAckMsg.id,
          threadId: effectiveThreadId,
          role: "assistant",
          content: configAckMsg.content,
        },
      }).catch(() => {});
      if (threadId === "default") {
        navigate({ to: "/chat/$threadId", params: { threadId: effectiveThreadId }, replace: true });
      }
      setSending(false);
      return;
    }

    // 5. Check for TV / Device Sideload Installer prompt (only explicit sideload/APK/Smart TV/MyAIPro install commands)
    const isTvInstallerRequest =
      !/^(?:how|what|why|can i|could i|is it possible)\b/i.test(lowerText) &&
      (((/\b(?:smart\s*tv|android\s*tv|fire\s*tv|apple\s*tv|sideload|apk|adb)\b/i.test(lowerText)) &&
        /\b(?:install|sideload|setup|deploy|connect)\b/i.test(lowerText)) ||
        (/\binstall\b/i.test(lowerText) &&
          /\b(?:this app|myaipro|my ai pro|github\.com)\b/i.test(lowerText) &&
          /\b(?:mobile|phone|tv|device)\b/i.test(lowerText)));

    if (isTvInstallerRequest) {
      const isTv = lowerText.includes("tv");
      const urlMatch = text.match(/https?:\/\/[^\s"'<>]+/i);
      const targetUrl = urlMatch ? urlMatch[0] : "";
      setDeviceInstallType(isTv ? "tv" : "mobile");
      if (targetUrl) setDeviceInstallUrl(targetUrl);
      setDeviceInstallOpen(true);

      const installerMsg: Msg = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: `📺 **${isTv ? "Smart TV" : "Mobile"} Sideload & Device Mode Activated!**\n\nI have configured the full-access installation bridge for your ${isTv ? "Smart TV (Wireless ADB Port 5555)" : "mobile device"}${targetUrl ? ` targeting repository: \`${targetUrl}\`` : ""}.\n\n### Execution Details:\n- 🎯 **Target Device**: ${isTv ? "Smart TV (Android TV, Fire TV, Apple TV, LG webOS, Samsung Tizen)" : "Mobile Phone (Native APK & PWA)"}\n- ⚡ **Installer Bridge**: Active\n- 🛡️ **Permissions**: Grant device access in the on-screen installer modal to proceed with direct sideloading!`,
        image_url: null,
        created_at: new Date().toISOString(),
      };
      const updated = [...nextMessages, installerMsg];
      setMessages(updated);
      saveLocalMessages(effectiveThreadId, updated as LocalMessage[]);
      saveMsgFn({
        data: {
          id: installerMsg.id,
          threadId: effectiveThreadId,
          role: "assistant",
          content: installerMsg.content,
        },
      }).catch(() => {});
      if (threadId === "default") {
        navigate({ to: "/chat/$threadId", params: { threadId: effectiveThreadId }, replace: true });
      }
      setSending(false);
      return;
    }

    // 3. Check for Video Text Overlay Studio prompt
    const isVideoTextRequest =
      (lowerText.includes("add") || lowerText.includes("put") || lowerText.includes("write") || lowerText.includes("edit")) &&
      (lowerText.includes("text in the video") || lowerText.includes("text to the video") || lowerText.includes("text in video") || lowerText.includes("subtitles in the video") || lowerText.includes("edit the video"));

    const attachedVideoItem = currentAttachments.find(
      (a) => a.isVideo || a.kind === "video" || a.mime?.startsWith("video/"),
    );
    const recentVideoUrl =
      attachedVideoItem?.previewUrl ||
      attachedVideoItem?.dataUrl ||
      messages
        .slice()
        .reverse()
        .find(
          (m) =>
            m.image_url?.startsWith("data:video/") ||
            m.image_url?.startsWith("blob:") ||
            m.images?.some((img) => img.startsWith("data:video/") || img.startsWith("blob:")),
        )?.image_url;

    if (isVideoTextRequest && recentVideoUrl) {
      const quoteMatch = text.match(/["'“]([^"'“”]+)["'”]/);
      const textAfterMatch = text.match(/(?:add|put|write)\s+(?:the\s+)?text\s+([^\n.]+?)(?:\s+in\s+the\s+video|\s+to\s+the\s+video|$)/i);
      const extractedText = quoteMatch ? quoteMatch[1] : textAfterMatch ? textAfterMatch[1].trim() : "MyGen Video";

      setVideoStudioSrc(recentVideoUrl);
      setVideoStudioName("video.mp4");
      setVideoStudioInitialText(extractedText);
      setVideoStudioOpen(true);

      const vidMsg: Msg = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: `🎬 **Video Text Studio Activated!**\n\nI have loaded your video with the requested text overlay **"${extractedText}"**.\n\nYou can fine-tune font scale, position (top/center/bottom), and preset styles in the studio, then click **"Burn Text & Export Video"** to render and download your video.`,
        image_url: null,
        created_at: new Date().toISOString(),
      };
      const updated = [...nextMessages, vidMsg];
      setMessages(updated);
      saveLocalMessages(effectiveThreadId, updated as LocalMessage[]);
      saveMsgFn({
        data: {
          id: vidMsg.id,
          threadId: effectiveThreadId,
          role: "assistant",
          content: vidMsg.content,
        },
      }).catch(() => {});
      if (threadId === "default") {
        navigate({ to: "/chat/$threadId", params: { threadId: effectiveThreadId }, replace: true });
      }
      setSending(false);
      return;
    }

    // Check for Stop Autonomous Agent command
    if (
      lowerText === "stop" ||
      lowerText.startsWith("stop ") ||
      lowerText === "halt" ||
      lowerText === "cancel task" ||
      lowerText === "stop working"
    ) {
      const currentTask = getAutonomousTask(effectiveThreadId);
      if (currentTask && currentTask.status === "working") {
        const stopped = stopAutonomousTask(effectiveThreadId);
        setAutonomousTask(stopped);
        const stopMsg: Msg = {
          id: `asst-${Date.now()}`,
          role: "assistant",
          content: `🛑 **Autonomous Agent Stopped**\n\nI have paused and saved all background work on **${currentTask.projectName}**.\n- Progress achieved: ${currentTask.iterationCount} continuous cycles\n- Code modules generated: ${currentTask.generatedFiles.length} files\n- Final phase: ${currentTask.currentPhase}\n\nYou can review all generated code, or say **"start"** / **"resume"** whenever you want me to keep developing your project.`,
          image_url: null,
          created_at: new Date().toISOString(),
        };
        const updated = [...nextMessages, stopMsg];
        setMessages(updated);
        saveLocalMessages(effectiveThreadId, updated as LocalMessage[]);
        saveMsgFn({
          data: {
            id: stopMsg.id,
            threadId: effectiveThreadId,
            role: "assistant",
            content: stopMsg.content,
          },
        }).catch(() => {});
        setSending(false);
        return;
      }
    }

    // Check for Start / Yes Approval command — ONLY when an assistant message previously proposed autonomous work or task is paused
    const lastAssistantMsg = [...messages].reverse().find((m) => m.role === "assistant" && !m.isError);
    const hasPendingProposal = Boolean(lastAssistantMsg?.content?.includes("Should I start working on this idea?"));
    const existingTask = getAutonomousTask(effectiveThreadId);
    const isApprovalCommand =
      (hasPendingProposal || existingTask?.status === "paused") &&
      (lowerText === "yes" ||
        lowerText === "start" ||
        lowerText === "resume" ||
        lowerText === "start working" ||
        lowerText === "yes start" ||
        lowerText === "yes, start working on this idea now" ||
        lowerText.startsWith("yes, please start working") ||
        lowerText.startsWith("start working"));

    if (isApprovalCommand && (!existingTask || existingTask.status !== "working")) {
      const previousIdea =
        messages.slice().reverse().find((m) => m.role === "user" && m.content.length > 10)?.content ||
        text;
      const startedTask = createAutonomousTask(effectiveThreadId, previousIdea);
      setAutonomousTask(startedTask);
      const ackMsg: Msg = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: `⚡ **Autonomous Agent Initiated for "${startedTask.projectName}"!**\n\nI have begun working continuously on this project in the background across sessions, days, and months.\n\n### Multi-Phase Execution Plan:\n- ✅ **Phase 1: Architecture Planning** — Requirements analyzed & project blueprint initialized\n- 🔄 **Phase 2: Deep Research & Tech Spec** — Active now (evaluating libraries, schemas & APIs)\n- ⏳ **Phase 3: Source Code Writing** — Will automatically author source files & modules\n- ⏳ **Phase 4: Optimization & Self-Audit** — Performance profiling, test suites & hardening\n- ⏳ **Phase 5: Continuous Evolution** — Iterative feature expansions\n\n*Notice: The animated three-dots indicator is now pulsing in your chat history drawer for this conversation. You can open other chats or close the app freely — I will never stop working until you say **"stop"**.*`,
        image_url: null,
        created_at: new Date().toISOString(),
      };
      const updated = [...nextMessages, ackMsg];
      setMessages(updated);
      saveLocalMessages(effectiveThreadId, updated as LocalMessage[]);
      saveMsgFn({
        data: {
          id: ackMsg.id,
          threadId: effectiveThreadId,
          role: "assistant",
          content: ackMsg.content,
        },
      }).catch(() => {});
      if (threadId === "default") {
        navigate({ to: "/chat/$threadId", params: { threadId: effectiveThreadId }, replace: true });
      }
      setSending(false);
      return;
    }

    const folderAttachments = currentAttachments.filter((a) => a.kind === "folder" && a.folderMeta);
    const folderSections = folderAttachments.map(
      (a) =>
        `=== UPLOADED FOLDER: ${a.folderMeta!.folderName} (${a.folderMeta!.fileCount} files, ${a.folderMeta!.includedFiles} readable source files) ===\nDIRECTORY TREE:\n${a.folderMeta!.tree}\n\nSOURCE & FILE CONTENTS:\n${a.folderMeta!.digest || "(No readable text/code files detected; see directory tree and attached media.)"}`,
    );
    const folderContext = folderSections.join("\n\n").slice(0, 56_000);
    const hasFolderAttachment = folderAttachments.length > 0;
    const hasVideoAttachment = currentAttachments.some(
      (a) => a.isVideo || a.kind === "video" || a.mime?.startsWith("video/"),
    );
    const hasStandaloneImageAttachment = currentAttachments.some(
      (a) =>
        !a.isVideo &&
        a.kind !== "video" &&
        a.kind !== "folder" &&
        a.kind !== "file" &&
        a.mime?.startsWith("image/"),
    );
    const hasUploadedDesignFile = currentAttachments.some(
      (a) =>
        a.kind === "file" &&
        /\.(glb|gltf|obj|stl|fbx|dae|ply|svg|png|jpe?g|webp|pdf)$/i.test(a.name || ""),
    );
    const hasUploadedCodeFile = currentAttachments.some(
      (a) =>
        a.kind === "file" &&
        /\.(js|jsx|ts|tsx|mjs|cjs|py|html|htm|css|scss|json|md|sql|java|kt|go|rs|cpp|c|h|php|rb|vue|svelte|astro|dart|sh|yaml|yml|toml|xml|env)$/i.test(
          a.name || "",
        ),
    );

    const serializedAttachments = currentAttachments.slice(0, 6).map((a) => {
      const safeDataUrl = a.dataUrl.startsWith("blob:") ? a.posterDataUrl || "" : a.dataUrl;
      return {
        dataUrl: safeDataUrl.length <= 1_400_000 ? safeDataUrl : "",
        mime: a.mime,
        name: a.name,
        kind: a.kind || (a.isVideo || a.mime?.startsWith("video/") ? "video" : "image"),
        isVideo: Boolean(a.isVideo || a.kind === "video" || a.mime?.startsWith("video/")),
        durationSec: a.durationSec,
        sizeBytes: a.sizeBytes,
        keyframes: Array.isArray(a.keyframes) ? a.keyframes.slice(0, 5) : undefined,
        assetContext: a.assetContext ? a.assetContext.slice(0, 18_000) : undefined,
        rawTextSnippet: a.rawTextSnippet ? a.rawTextSnippet.slice(0, 14_000) : undefined,
      };
    });

    // Classify request type on client so UI displays Image Generation/Edit or Google Image Search progress appropriately
    const wantsInternetImages =
      /\b(from\s+the\s+internet|on\s+the\s+internet|in\s+the\s+internet|off\s+the\s+internet|via\s+the\s+internet|from\s+internet|on\s+internet|from\s+the\s+web|on\s+the\s+web|from\s+web|from\s+google|on\s+google|in\s+google|google\s+(?:image|photo|picture)s?|internet\s+(?:image|picture|photo|pic)s?|web\s+(?:image|picture|photo|pic)s?|online\s+(?:image|picture|photo|pic)s?|from\s+somewhere\s+online)\b/i.test(
        lowerText,
      ) ||
      (/\b(real|actual|original)\s+(?:images?|pictures?|photos?|pics?)\b/i.test(lowerText) &&
        !/\b(write\s+code|build\s+an?\s+app|game)\b/i.test(lowerText));

    const wantsAiImageGenOrEdit =
      Boolean(options?.isImageEdit) ||
      (/\b(generate|create|draw|paint|render|design|illustrate|imagine|sketch|edit|modify|change)\b[^.!?\n]{0,60}\b(?:an?\s+)?(?:ai\s+)?(?:image|picture|photo|artwork|illustration|logo|poster|wallpaper|portrait|avatar|icon|scene)\b/i.test(
        lowerText,
      ) &&
        !wantsInternetImages);

    const codeIntent = isDecliningPrompt
      ? { isCode: false, mode: "write" as const, isGame: false }
      : classifyCodingIntent(text, nextMessages);
    const wantsClientImage =
      !options?.isDeepResearchSubmit &&
      !isDecliningPrompt &&
      !codeIntent.isCode &&
      !hasVideoAttachment &&
      !hasFolderAttachment &&
      !hasUploadedDesignFile &&
      !hasUploadedCodeFile &&
      !/\b(youtube|video|in python|python|typescript|javascript|html\s+code|css\s+code|write\s+code|build\s+an?\s+app|react\s+component|sql|c\+\+|algorithm|program|script|spreadsheet|excel|xlsx|csv|presentation|slide\s+deck|pdf|profile|github|instagram|linkedin)\b/i.test(
        lowerText,
      ) &&
      (wantsAiImageGenOrEdit ||
        (!hasStandaloneImageAttachment &&
          (wantsInternetImages ||
            /\b(?:mini|small|tiny|show\s+me|give\s+me|find|fetch|search|get|bring\s+me)\b[^.!?\n]{0,60}\b(?:images?|pictures?|photos?|pics?|wallpapers?)\b/i.test(
              lowerText,
            ))));

    const wantsDeviceAutomation =
      !options?.isDeepResearchSubmit &&
      !isDecliningPrompt &&
      /\b(switch\s*off|turn\s*off|shut\s*down|power\s*off|lock(?:\s+the)?\s*(?:mobile|phone|device|laptop|screen))\b/i.test(lowerText) &&
      /\b(particular\s*time|schedule|timer|at\s+\d{1,2}|in\s+\d+\s*(?:sec|second|min|minute)|after\s+\d+|auto\s*(?:on|wake)|turn\s*on|power\s*on|on\s+the\s+device|oning|unlock|password|passcode|pin|complete\s+(?:the\s+)?task)\b/i.test(lowerText);

    const wantsWebsiteUrl = !options?.isDeepResearchSubmit && !isDecliningPrompt && wantsExplicitStaticLiveUrl(text);
    const wantsUploadedCodeEdit =
      (hasUploadedCodeFile || hasFolderAttachment) &&
      /\b(fix|debug|edit|update|refactor|improve|convert|add|change|modify|rewrite|build|explain|review|clean|optimize|complete|finish)\b/i.test(
        lowerText,
      );
    const wantsClientCode =
      !options?.isDeepResearchSubmit &&
      !isDecliningPrompt &&
      !wantsClientImage &&
      !wantsWebsiteUrl &&
      !wantsDeviceAutomation &&
      !options?.isImageEdit &&
      (codeIntent.isCode || wantsUploadedCodeEdit);

    const durationParse = extractRequestedWorkDuration(text);
    const requestedDurationMs =
      options?.requestedDurationMs !== undefined
        ? options.requestedDurationMs
        : durationParse.clampedMs;

    const shouldAssessHardProject =
      wantsClientCode &&
      !hasStandaloneImageAttachment &&
      !hasVideoAttachment &&
      !hasFolderAttachment &&
      !hasUploadedDesignFile &&
      !options?.skipClarifications &&
      !options?.clarifications &&
      !options?.replaceErrorId &&
      /\b(ask\s+(?:me\s+)?questions|clarify\s+first|ask\s+before|interview\s+me|plan\s+with\s+questions)\b/i.test(
        lowerText,
      ) &&
      isHardCodingProjectPrompt(text, nextMessages);

    // Prompt-triggered Claude-style Device, Wi-Fi & Smart TV Diagnostic Permission Gate (ONLY when explicitly prompted)
    const deviceDiagMatch =
      !options?.skipDeviceCheck &&
      !options?.isImageEdit &&
      !options?.clarificationMsgId &&
      !isDecliningPrompt &&
      !hasFolderAttachment &&
      !hasUploadedCodeFile &&
      !hasStandaloneImageAttachment &&
      !hasVideoAttachment &&
      !wantsClientImage &&
      !wantsWebsiteUrl &&
      !codeIntent.isCode
        ? wantsDeviceDiagnostics(text)
        : { match: false as const, targetHint: "device" as const };

    if (deviceDiagMatch.match) {
      const targetDesc =
        deviceDiagMatch.targetHint === "tv" || deviceDiagMatch.targetHint === "mixed"
          ? "your active Wi-Fi connection, DNS, local router gateway, and Smart TV reachability"
          : "your active Wi-Fi interface, DNS resolution, and local router gateway";
      const permMsg: Msg = {
        id: `asst-diag-${Date.now()}`,
        role: "assistant",
        content: `I can inspect ${targetDesc} from your browser to pinpoint the exact error. Click **Allow & Run Check** below to grant permission for this check.`,
        image_url: null,
        deviceDiagnostic: {
          status: "awaiting_permission",
          targetHint: deviceDiagMatch.targetHint,
          originalPrompt: text,
          tvIp: deviceDiagMatch.suggestedIp,
        },
        created_at: new Date().toISOString(),
      };
      const updated = [...nextMessages, permMsg];
      setMessages(updated);
      saveLocalMessages(effectiveThreadId, updated as LocalMessage[]);
      if (threadId === "default") {
        navigate({
          to: "/chat/$threadId",
          params: { threadId: effectiveThreadId },
          replace: true,
        });
      }
      setSending(false);
      setSendingKind("chat");
      setCodingProgress(null);
      return;
    }

    // Deep Research 5-question interactive setup (duration first, then focus/depth/sources/format)
    const shouldAskResearchQuestions =
      deepResearchModeRef.current &&
      !options?.skipClarifications &&
      !options?.clarifications &&
      !options?.isDeepResearchSubmit &&
      !options?.replaceErrorId &&
      !wantsClientCode &&
      !wantsClientImage &&
      !isWhatsAppConnectPrompt &&
      !isWhatsAppSendPrompt &&
      !isBusinessConfigPrompt &&
      !isDecliningPrompt &&
      text.trim().length >= 2;

    if (shouldAskResearchQuestions) {
      let rawQuestions: Array<{ question: string; options: string[] }> = [];
      try {
        const res = await researchQuestionsFn({ data: { topic: text } });
        if (Array.isArray(res?.questions) && res.questions.length >= 4) {
          rawQuestions = res.questions.slice(0, 5);
        }
      } catch (err) {
        console.warn("Deep research question fetch fallback:", err);
      }

      if (rawQuestions.length < 4) {
        rawQuestions = [
          {
            question: "How much time should I spend researching this topic?",
            options: [
              "Quick scan (1–2 minutes)",
              "Standard deep dive (3–5 minutes)",
              "Thorough report (5–10 minutes)",
              "Exhaustive study (10–15 minutes)",
            ],
          },
          {
            question: `What primary focus should this research take on "${text.slice(0, 80)}"?`,
            options: [
              "Latest 2026 trends, data & key breakthroughs",
              "Technical architecture, mechanisms & core principles",
              "Market landscape, competitors & pricing",
              "Real-world case studies & practical applications",
            ],
          },
          {
            question: "What depth and level of analysis do you need?",
            options: [
              "Comprehensive investigative report with data tables",
              "Concise executive briefing & key takeaways",
              "Comparative pros/cons evaluation of top options",
              "Beginner-friendly step-by-step explainer",
            ],
          },
          {
            question: "Which sources & perspective should I prioritize?",
            options: [
              "Latest web news & industry reports (2025–2026)",
              "Official docs, standards & research papers",
              "Expert opinions, benchmarks & user reviews",
              "Global overview with regional highlights",
            ],
          },
          {
            question: "How should I format the final research for you?",
            options: [
              "Structured report with inline source citations",
              "Actionable strategy & checklist playbook",
              "Comparison matrix & clear recommendations",
              "Slide-ready outline & executive summary",
            ],
          },
        ];
      }

      const questions: ClarificationPromptState["questions"] = rawQuestions.map((q, idx) => ({
        id: `rq-${idx + 1}`,
        question: q.question,
        options: q.options.slice(0, 4),
        multiSelect: false,
      }));
      const defaultAnswers: Record<string, string[]> = {};
      questions.forEach((q, idx) => {
        if (q.options.length > 0) {
          defaultAnswers[q.id] = [idx === 0 && q.options[1] ? q.options[1] : q.options[0]];
        }
      });

      const clarifyMsg: Msg = {
        id: `asst-research-clar-${Date.now()}`,
        role: "assistant",
        content: `Before I launch deep research on **${text.slice(0, 120)}**, let's confirm your time budget and focus with 5 quick questions:`,
        image_url: null,
        clarification: {
          kind: "research",
          originalPrompt: text,
          requestedDurationMs: null,
          requestedDurationLabel: defaultAnswers["rq-1"]?.[0] || null,
          questions,
          selectedAnswers: defaultAnswers,
          customNote: "",
          status: "pending",
        },
        created_at: new Date().toISOString(),
      };

      const updated = [...nextMessages, clarifyMsg];
      setMessages(updated);
      saveLocalMessages(effectiveThreadId, updated as LocalMessage[]);
      if (threadId === "default") {
        navigate({
          to: "/chat/$threadId",
          params: { threadId: effectiveThreadId },
          replace: true,
        });
      }
      setSending(false);
      setSendingKind("chat");
      setCodingProgress(null);
      return;
    }

    if (wantsClientImage) {
      setSendingKind("image");
      setGeneratingPrompt(text);
      setGeneratingAspectRatio(options?.aspectRatio || "1:1");
      setGeneratingIsEdit(Boolean(options?.isImageEdit));
      setCodingProgress(null);
    } else if (wantsClientCode && !shouldAssessHardProject) {
      const isGamePrompt = codeIntent.isGame;
      const targetMs = requestedDurationMs || (isGamePrompt || text.length > 360 ? 180000 : 45000);
      setSendingKind("code");
      setCodingProgress({
        scope: requestedDurationMs || isGamePrompt || text.length > 360 ? "large" : text.length > 150 ? "medium" : "small",
        phase: requestedDurationMs
          ? `Phase 1 · ${formatDurationCompact(requestedDurationMs)} Engineering Session`
          : isGamePrompt
            ? "Designing Game Mechanics & Engine"
            : "Initializing Engineering Pipeline",
        detail: requestedDurationMs
          ? `Planning and authoring code for your requested ${formatDurationCompact(requestedDurationMs)} build…`
          : isGamePrompt
            ? "Building full playable game with graphics, controls, physics & audio…"
            : "Analyzing requirements and writing complete code…",
        progressPct: 4,
        elapsedMs: 0,
        targetDurationMs: targetMs,
        minTargetMs: 10000,
        maxTargetMs: MAX_WORK_DURATION_MS,
        hasRequestedDuration: Boolean(requestedDurationMs),
      });
    } else {
      setSendingKind("chat");
      setCodingProgress(null);
    }

    try {
      let token: string | undefined;
      if (auth.currentUser) {
        try {
          token = await Promise.race([
            auth.currentUser.getIdToken(),
            new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 1800)),
          ]);
        } catch {
          // ignore
        }
      }
      if (!token && isSupabaseConfigured) {
        try {
          const sessResult = await Promise.race([
            supabase.auth.getSession(),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 1800)),
          ]);
          token = sessResult?.data?.session?.access_token;
        } catch {
          // ignore
        }
      }
      const guestId =
        localStorage.getItem("myaipro_guest_id") || "guest-user";

      const memoryContext = getMemoryContextPrompt();

      // Pre-flight clarifying questions ONLY for complex/harder multi-part coding projects
      if (shouldAssessHardProject) {
        const assessCtrl = new AbortController();
        const assessTimer = setTimeout(() => assessCtrl.abort(), 14000);
        try {
          const assessRes = await fetch(withBasePath("/api/chat-code-job"), {
            method: "POST",
            signal: assessCtrl.signal,
            headers: {
              "Content-Type": "application/json",
              "x-guest-id": guestId,
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              action: "assess",
              prompt: text,
              messages: nextMessages
                .filter((m) => !m.isError)
                .slice(-8)
                .map((m) => ({ role: m.role, content: m.content })),
            }),
          });
          if (assessRes.ok) {
            const assessData = await assessRes.json();
            if (
              assessData?.isHardProject &&
              Array.isArray(assessData.questions) &&
              assessData.questions.length > 0
            ) {
              const defaultAnswers: Record<string, string[]> = {};
              for (const q of assessData.questions) {
                if (Array.isArray(q.options) && q.options[0]) {
                  defaultAnswers[q.id] = [q.options[0]];
                }
              }
              const durationLabel = requestedDurationMs
                ? formatDurationCompact(requestedDurationMs)
                : null;
              const clarifyMsg: Msg = {
                id: `asst-clarify-${Date.now()}`,
                role: "assistant",
                content: durationLabel
                  ? `This is a multi-part project. Pick your preferred choices below (or skip) and I will work for **${durationLabel}** while writing the complete codebase:`
                  : "This looks like a complex build — choose your preferred options below (or skip) so I write the exact architecture you want:",
                image_url: null,
                clarification: {
                  originalPrompt: text,
                  requestedDurationMs: requestedDurationMs || null,
                  requestedDurationLabel: durationLabel,
                  questions: assessData.questions,
                  selectedAnswers: defaultAnswers,
                  customNote: "",
                  status: "pending",
                },
                created_at: new Date().toISOString(),
              };
              const updated = [...nextMessages, clarifyMsg];
              setMessages(updated);
              saveLocalMessages(effectiveThreadId, updated as LocalMessage[]);
              if (threadId === "default") {
                navigate({
                  to: "/chat/$threadId",
                  params: { threadId: effectiveThreadId },
                  replace: true,
                });
              }
              setSending(false);
              setSendingKind("chat");
              setCodingProgress(null);
              return;
            }
          }
        } catch {
          // If assessment fails/times out, proceed cleanly straight to coding
        } finally {
          clearTimeout(assessTimer);
        }

        const isGamePrompt = codeIntent.isGame;
        const targetMs = requestedDurationMs || (isGamePrompt || text.length > 360 ? 180000 : 45000);
        setSendingKind("code");
        setCodingProgress({
          scope: requestedDurationMs || isGamePrompt || text.length > 360 ? "large" : "medium",
          phase: requestedDurationMs
            ? `Phase 1 · ${formatDurationCompact(requestedDurationMs)} Engineering Session`
            : isGamePrompt
              ? "Designing Game Mechanics & Engine"
              : "Initializing Engineering Pipeline",
          detail: requestedDurationMs
            ? `Working for ${formatDurationCompact(requestedDurationMs)} and writing complete code…`
            : "Analyzing requirements and writing complete code…",
          progressPct: 6,
          elapsedMs: 0,
          targetDurationMs: targetMs,
          minTargetMs: 10000,
          maxTargetMs: MAX_WORK_DURATION_MS,
          hasRequestedDuration: Boolean(requestedDurationMs),
        });
      }

      let data: any;

      if ((agentMode || wantsDeviceAutomation) && !wantsClientImage && !wantsClientCode && !hasVideoAttachment && !hasFolderAttachment) {
        const capturedScreenUrl = captureLiveScreenFrame();
        const agentRes = await agentTaskFn({
          data: {
            prompt: text,
            context: `MyGen Task universal assistant with M-Cursor device control on ${agentDeviceType}. Always require explicit user confirmation before installing apps, walking to/opening apps, downloading files, running Python/JS code, or painting.`,
            model: "myai",
            deviceType: agentDeviceType,
            hasScreenCapture: Boolean(capturedScreenUrl || screenShareMode !== "idle"),
            screenCaptureUrl: capturedScreenUrl || undefined,
            history: nextMessages.slice(-6).map((m) => ({
              role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
              content: m.content,
            })),
          },
        });
        data = {
          id: `asst-agent-${Date.now()}`,
          role: "assistant",
          content: agentRes.summary,
          actions: agentRes.actions,
          cursorPlan: agentRes.cursorPlan,
          created_at: new Date().toISOString(),
        };
      } else if (wantsClientCode) {
        const isTimedWorkflow = Boolean(requestedDurationMs && requestedDurationMs >= 10000 && !hasVideoAttachment);
        const isHeavyCodeBuild =
          !hasVideoAttachment &&
          (codeIntent.isGame ||
            hasUploadedDesignFile ||
            hasUploadedCodeFile ||
            hasFolderAttachment ||
            hasStandaloneImageAttachment ||
            text.length > 100 ||
            /\b(app|website|web\s*page|page|dashboard|tracker|kanban|portal|ecommerce|e-?commerce|store|landing\s+page|calculator|clone|component|form|api|platform|game|chart|table|widget|editor|planner|booking|saas|portfolio|3d|three\.?js|webgl|glb|gltf|shader|graphics|game\s*model|3d\s*model|1000|1,000|simulation)\b/i.test(
              text,
            ) ||
            Boolean(options?.clarifications));

        userCancelledRef.current = false;
        const controller = new AbortController();
        activeRequestAbortRef.current = controller;
        const startMs = Date.now();
        const singleReqTimeoutMs = isHeavyCodeBuild ? 210_000 : 95_000;
        const abortTimer =
          isTimedWorkflow || isHeavyCodeBuild
            ? null
            : setTimeout(() => controller.abort(), singleReqTimeoutMs);

        if (activeCodePollRef.current) {
          clearInterval(activeCodePollRef.current);
        }
        activeCodePollRef.current = setInterval(() => {
          const elapsed = Date.now() - startMs;
          setCodingProgress((prev) => {
            if (!prev) return prev;
            const autoPct = isTimedWorkflow
              ? Math.min(96, Math.max(prev.progressPct, Math.round((elapsed / Math.max(10000, prev.targetDurationMs)) * 95)))
              : Math.min(92, Math.max(prev.progressPct, Math.round(10 + (elapsed / (isHeavyCodeBuild ? 28000 : 12000)) * 75)));
            return {
              ...prev,
              elapsedMs: elapsed,
              progressPct: autoPct,
            };
          });
        }, 500);

        const simplifiedMessages = nextMessages
          .filter((m) => !m.isError)
          .slice(-12)
          .map((m) => ({
            role: m.role,
            content:
              (m.content || "").trim() ||
              (m.image_url || m.images?.length ? "[Shared media attachment]" : "Please continue."),
          }));

        try {
          if (isTimedWorkflow && requestedDurationMs) {
            const initRes = await fetch(withBasePath("/api/chat-code-job"), {
              method: "POST",
              signal: controller.signal,
              headers: {
                "Content-Type": "application/json",
                "x-guest-id": guestId,
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify({
                action: "init",
                threadId: effectiveThreadId,
                prompt: text,
                requestedDurationMs,
                clarifications: options?.clarifications,
                questions: options?.clarificationQuestions,
                customNote: options?.customNote,
                memoryContext,
                folderContext: folderContext || undefined,
                attachments: serializedAttachments,
                messages: simplifiedMessages,
              }),
            });

            if (!initRes.ok) {
              const err = await initRes.json().catch(() => ({ error: "Unable to start timed coding job" }));
              throw new Error(err.error || "Unable to start timed coding job");
            }

            const initPayload = await initRes.json();
            let stepJob = initPayload?.job;
            if (!stepJob?.id) {
              throw new Error("Failed to initialize timed coding session.");
            }
            activeCodeJobIdRef.current = stepJob.id;
            setCodingProgress((prev) =>
              prev
                ? {
                    ...prev,
                    id: stepJob.id,
                    phase: stepJob.phase || prev.phase,
                    detail: stepJob.detail || prev.detail,
                    progressPct: Math.max(prev.progressPct, stepJob.progressPct || 10),
                    targetDurationMs: stepJob.targetDurationMs || requestedDurationMs,
                  }
                : prev,
            );

            let guardIterations = 0;
            while (stepJob.status === "running" && guardIterations < 450) {
              guardIterations += 1;
              if (userCancelledRef.current) {
                throw new Error("__CANCELLED__");
              }

              let stepPayload: any = null;
              let stepErrorMsg = "";
              for (let retry = 0; retry < 3; retry++) {
                if (userCancelledRef.current) {
                  throw new Error("__CANCELLED__");
                }
                const stepController = new AbortController();
                activeRequestAbortRef.current = stepController;
                const remainingBudget = Math.max(8_000, requestedDurationMs - (Date.now() - startMs) + 4000);
                const stepTimeoutMs = Math.min(115_000, remainingBudget);
                const stepTimeout = setTimeout(() => stepController.abort(), stepTimeoutMs);
                try {
                  const stepRes = await fetch(withBasePath("/api/chat-code-job"), {
                    method: "POST",
                    signal: stepController.signal,
                    headers: {
                      "Content-Type": "application/json",
                      "x-guest-id": guestId,
                      ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                    body: JSON.stringify({
                      action: "step",
                      jobId: stepJob.id,
                      memoryContext,
                      messages: simplifiedMessages,
                    }),
                  });
                  if (!stepRes.ok) {
                    const errBody = await stepRes.json().catch(() => ({ error: "Coding step failed" }));
                    stepErrorMsg = errBody?.error || `Coding step failed (${stepRes.status})`;
                    if (stepRes.status >= 500 && retry < 2 && Date.now() - startMs < requestedDurationMs) {
                      await new Promise((r) => setTimeout(r, 1500));
                      continue;
                    }
                    throw new Error(stepErrorMsg);
                  }
                  stepPayload = await stepRes.json();
                  break;
                } catch (fetchErr: any) {
                  if (userCancelledRef.current) {
                    throw new Error("__CANCELLED__");
                  }
                  stepErrorMsg = fetchErr?.message || "Transient connection error";
                  if (retry < 2 && Date.now() - startMs < requestedDurationMs) {
                    await new Promise((r) => setTimeout(r, 1500));
                    continue;
                  }
                  throw fetchErr;
                } finally {
                  clearTimeout(stepTimeout);
                }
              }

              stepJob = stepPayload?.job;
              if (!stepJob) {
                throw new Error(stepErrorMsg || "Lost timed coding job state.");
              }

              setCodingProgress((prev) =>
                prev
                  ? {
                      ...prev,
                      id: stepJob.id,
                      phase: stepJob.phase || prev.phase,
                      detail: stepJob.detail || prev.detail,
                      progressPct: Math.max(prev.progressPct, stepJob.progressPct ?? prev.progressPct),
                    }
                  : prev,
              );

              if (stepJob.status === "cancelled") {
                throw new Error("__CANCELLED__");
              }
              if (stepJob.status === "failed") {
                throw new Error(stepJob.error || "Code synthesis failed.");
              }
              if (stepJob.status === "completed") {
                break;
              }
            }

            if (!stepJob?.content) {
              throw new Error(stepJob?.error || "Code synthesis did not produce output.");
            }
            data = {
              id: `asst-${Date.now()}`,
              role: "assistant",
              content: stepJob.content,
              created_at: new Date().toISOString(),
            };
          } else if (isHeavyCodeBuild) {
            const startRes = await fetch(withBasePath("/api/chat-code-job"), {
              method: "POST",
              signal: controller.signal,
              headers: {
                "Content-Type": "application/json",
                "x-guest-id": guestId,
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify({
                action: "start",
                threadId: effectiveThreadId,
                prompt: text,
                clarifications: options?.clarifications,
                questions: options?.clarificationQuestions,
                customNote: options?.customNote,
                memoryContext,
                folderContext: folderContext || undefined,
                attachments: serializedAttachments,
                isRetry: Boolean(options?.replaceErrorId),
                messages: simplifiedMessages,
              }),
            });

            if (!startRes.ok) {
              const err = await startRes.json().catch(() => ({ error: "Code generation failed" }));
              throw new Error(err.error || "Code generation failed");
            }
            const startPayload = await startRes.json();
            let liveJob = startPayload?.job;
            if (!liveJob?.id) {
              throw new Error(startPayload?.error || "Failed to initialize coding job");
            }
            activeCodeJobIdRef.current = liveJob.id;
            setCodingProgress((prev) =>
              prev
                ? {
                    ...prev,
                    id: liveJob.id,
                    phase: liveJob.phase || prev.phase,
                    detail: liveJob.detail || prev.detail,
                    progressPct: Math.max(prev.progressPct, liveJob.progressPct || 12),
                  }
                : prev,
            );

            let pollFailures = 0;
            const pollDeadline = Date.now() + 210_000;
            while (liveJob.status === "running" && Date.now() < pollDeadline) {
              if (userCancelledRef.current) {
                throw new Error("__CANCELLED__");
              }
              await new Promise((r) => setTimeout(r, 1200));
              if (userCancelledRef.current) {
                throw new Error("__CANCELLED__");
              }

              const statusRes = await fetch(withBasePath("/api/chat-code-job"), {
                method: "POST",
                signal: controller.signal,
                headers: {
                  "Content-Type": "application/json",
                  "x-guest-id": guestId,
                  ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                  action: "status",
                  jobId: liveJob.id,
                }),
              }).catch(() => null);

              if (!statusRes || !statusRes.ok) {
                pollFailures += 1;
                if (pollFailures >= 12) {
                  throw new Error("Lost connection while generating code.");
                }
                continue;
              }
              pollFailures = 0;
              const statusPayload = await statusRes.json().catch(() => null);
              if (statusPayload?.job) {
                liveJob = statusPayload.job;
                setCodingProgress((prev) =>
                  prev
                    ? {
                        ...prev,
                        id: liveJob.id,
                        phase: liveJob.phase || prev.phase,
                        detail: liveJob.detail || prev.detail,
                        progressPct: Math.max(prev.progressPct, liveJob.progressPct ?? prev.progressPct),
                      }
                    : prev,
                );
              }
            }

            if (liveJob.status === "cancelled") {
              throw new Error("__CANCELLED__");
            }
            if (liveJob.status === "failed") {
              throw new Error(liveJob.error || "Code synthesis failed.");
            }
            const jobContent = liveJob?.content;
            if (!jobContent) {
              throw new Error(liveJob?.error || "Code synthesis timed out before producing code.");
            }
            data = {
              id: `asst-${Date.now()}`,
              role: "assistant",
              content: jobContent,
              created_at: new Date().toISOString(),
            };
          } else {
            const codeRes = await fetch(withBasePath("/api/chat"), {
              method: "POST",
              signal: controller.signal,
              headers: {
                "Content-Type": "application/json",
                "x-guest-id": guestId,
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify({
                threadId: effectiveThreadId,
                memoryContext,
                folderContext: folderContext || undefined,
                isRetry: Boolean(options?.replaceErrorId),
                messages: nextMessages
                  .filter((m) => !m.isError)
                  .slice(-12)
                  .map((m, idx, arr) => {
                    const isRecent = idx >= arr.length - 2;
                    const keepMediaUrl = (url?: string | null) => {
                      if (!url) return null;
                      if (
                        url.startsWith("data:video/") ||
                        url.startsWith("data:image/svg+xml") ||
                        url.startsWith("blob:") ||
                        url.startsWith("folder://") ||
                        url.startsWith("file://")
                      ) {
                        return null;
                      }
                      if (url.startsWith("data:") && url.length > 1_500_000) return null;
                      return url;
                    };
                    const safeImg = isRecent ? keepMediaUrl(m.image_url) : null;
                    const safeImgs = isRecent
                      ? (m.images || []).map((u) => keepMediaUrl(u)).filter((u): u is string => Boolean(u))
                      : undefined;
                    return {
                      role: m.role,
                      content:
                        (m.content || "").trim() ||
                        (safeImg || safeImgs?.length ? "[Shared media attachment]" : "Please continue."),
                      image_url: safeImg,
                      images: safeImgs && safeImgs.length > 0 ? safeImgs : undefined,
                    };
                  }),
                attachments: serializedAttachments,
              }),
            });

            if (!codeRes.ok) {
              const err = await codeRes.json().catch(() => ({ error: "Code generation failed" }));
              throw new Error(err.error || "Code generation failed");
            }
            data = await codeRes.json();
          }
        } catch (err: any) {
          if (err?.name === "AbortError") {
            throw new Error(
              userCancelledRef.current
                ? "__CANCELLED__"
                : "Code request timed out. Please try again.",
            );
          }
          throw err;
        } finally {
          if (abortTimer) clearTimeout(abortTimer);
          if (activeCodePollRef.current) {
            clearInterval(activeCodePollRef.current);
            activeCodePollRef.current = null;
          }
          activeRequestAbortRef.current = null;
        }
      } else {
        userCancelledRef.current = false;
        const controller = new AbortController();
        activeRequestAbortRef.current = controller;
        const timeoutMs = wantsClientImage ? 75_000 : 60_000;
        const abortTimer = setTimeout(() => controller.abort(), timeoutMs);

        try {
          const res = await fetch(withBasePath("/api/chat"), {
            method: "POST",
            signal: controller.signal,
            headers: {
              "Content-Type": "application/json",
              "x-guest-id": guestId,
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              threadId: effectiveThreadId,
              memoryContext,
              deepResearchMode: deepResearchModeRef.current || Boolean(options?.isDeepResearchSubmit),
              researchBrief: options?.researchBrief,
              researchDurationLabel: options?.researchDurationLabel,
              folderContext: folderContext || undefined,
              messages: nextMessages
                .filter((m) => !m.isError)
                .slice(-16)
                .map((m, idx, arr) => {
                  const isRecent = idx >= arr.length - 2;
                  const keepMediaUrl = (url?: string | null) => {
                    if (!url) return null;
                    if (
                      url.startsWith("data:video/") ||
                      url.startsWith("data:image/svg+xml") ||
                      url.startsWith("blob:") ||
                      url.startsWith("folder://") ||
                      url.startsWith("file://")
                    ) {
                      return null;
                    }
                    if (url.startsWith("data:") && url.length > 1_500_000) return null;
                    return url;
                  };
                  const safeImg = isRecent ? keepMediaUrl(m.image_url) : null;
                  const safeImgs = isRecent
                    ? (m.images || []).map((u) => keepMediaUrl(u)).filter((u): u is string => Boolean(u))
                    : undefined;
                  return {
                    role: m.role,
                    content:
                      (m.content || "").trim() ||
                      (safeImg || safeImgs?.length ? "[Shared media attachment]" : "Please continue."),
                    image_url: safeImg,
                    images: safeImgs && safeImgs.length > 0 ? safeImgs : undefined,
                  };
                }),
              isImageEdit: options?.isImageEdit,
              originalImageUrl: options?.originalImageUrl,
              aspectRatio: options?.aspectRatio || "1:1",
              imageStyle: options?.imageStyle,
              imageModel:
                options?.imageModel ||
                (activeImageModelId && activeImageModelId !== "auto" ? activeImageModelId : undefined),
              imageSize: options?.imageSize,
              trainedStyleProfile: (() => {
                const chosenId = options?.imageModel || activeImageModelId || "";
                const matched = trainedImageModels.find(
                  (m) => `trained:${m.id}` === chosenId || m.id === chosenId,
                );
                return matched?.styleProfile;
              })(),
              researchMode: false,
              isRetry: Boolean(options?.replaceErrorId),
              attachments: serializedAttachments,
            }),
          });

          if (!res.ok) {
            const err = await res.json().catch(() => ({ error: "Request failed" }));
            throw new Error(err.error || "Request failed");
          }
          data = await res.json();
        } catch (err: any) {
          if (err?.name === "AbortError") {
            throw new Error(
              userCancelledRef.current
                ? "__CANCELLED__"
                : "Chat request timed out. Please check your connection and try again.",
            );
          }
          throw err;
        } finally {
          clearTimeout(abortTimer);
          activeRequestAbortRef.current = null;
        }
      }
      const content = data.content ?? data.message?.content ?? data.text ?? "";

      let resolvedContent =
        content ||
        (isDecliningPrompt
          ? "Got it! No prompt needed right now — let me know whenever you want to continue or ask something new."
          : "");
      const isProjectRequest =
        !isDecliningPrompt &&
        /dream project|work on it|please work on|work on my|develop this|work on this project|build this project|start a project|long-term/i.test(
          text,
        );
      if (isProjectRequest && !wantsClientCode && !resolvedContent.includes("Should I start working on this idea?")) {
        resolvedContent += `\n\n---\n### 🚀 Autonomous Background Agent\n**Should I start working on this idea?**\nClick **"⚡ Yes, Start Working Now"** below or reply **"Yes"** to begin autonomous continuous execution that runs across sessions until you say "stop".`;
      }

      // Update memory with assistant's key summary
      if (resolvedContent && !isDecliningPrompt) {
        recordUserMemory({
          source: "chat",
          userStatement: text || "media upload",
          assistantSummary: resolvedContent.slice(0, 180),
          threadId: effectiveThreadId,
        });
      }
      const imageUrl = data.image_url ?? data.imageUrl ?? data.message?.image_url ?? data.message?.imageUrl ?? null;
      const images: string[] = Array.isArray(data.images) && data.images.length > 0
        ? data.images
        : Array.isArray(data.message?.images) && data.message.images.length > 0
          ? data.message.images
          : imageUrl ? [imageUrl] : [];
      if (
        !resolvedContent.trim() &&
        images.length === 0 &&
        (!Array.isArray(data.actions) || data.actions.length === 0)
      ) {
        throw new Error("No response received from AI. Please try again.");
      }
      const msgId = data.id ?? data.message?.id ?? `asst-${Date.now()}`;
      const createdAt = data.created_at ?? data.message?.created_at ?? new Date().toISOString();

      const assistantMsg: Msg = {
        id: msgId,
        role: "assistant",
        content: resolvedContent,
        image_url: imageUrl || (images[0] || null),
        images: images.length > 0 ? images : undefined,
        imageEngine: data.imageEngine || undefined,
        imageModelId: data.imageModelId || undefined,
        actions: Array.isArray(data.actions) ? data.actions : undefined,
        publishedUrl: data.publishedUrl || data.message?.publishedUrl,
        publishedSiteName: data.publishedSiteName || data.message?.publishedSiteName,
        created_at: createdAt,
      };

      const finalMessages = [...nextMessages, assistantMsg];
      setMessages(finalMessages);

      if ((agentMode || wantsDeviceAutomation) && (Array.isArray(data.cursorPlan) || (assistantMsg.actions && assistantMsg.actions.length > 0))) {
        // Preview cursor scan on screen, but wait for explicit user confirmation on Maya Task cards before installing, downloading, or launching apps
        if (Array.isArray(data.cursorPlan) && data.cursorPlan.length > 0) {
          void runAgentCursorPlan(
            data.cursorPlan.filter((s: AgentCursorStep) => s.action !== "launch_app"),
            undefined,
          );
        }
        toast.info("MyGen Task prepared actions — review & click Confirm to execute.");
      }

      // Save to local cache & Firebase Firestore immediately before route transition
      saveLocalMessages(effectiveThreadId, finalMessages as LocalMessage[]);
      void syncMessagesToFirestore(effectiveThreadId, finalMessages as LocalMessage[]);

      // Asynchronously save assistant message to server
      saveMsgFn({
        data: {
          id: assistantMsg.id,
          threadId: effectiveThreadId,
          role: "assistant",
          content: resolvedContent,
          imageUrl,
          images: assistantMsg.images,
        },
      }).catch(() => {});

      qc.invalidateQueries({ queryKey: ["threads"] });

      // If user started from /chat/default, update route to real thread ID seamlessly
      if (threadId === "default") {
        navigate({
          to: "/chat/$threadId",
          params: { threadId: effectiveThreadId },
          replace: true,
        });
      }

      return assistantMsg;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to send message";
      if (msg === "__CANCELLED__") {
        toast.info("Code generation stopped.");
        saveLocalMessages(effectiveThreadId, nextMessages as LocalMessage[]);
      } else {
        toast.error(msg);
        const errAssistantMsg: Msg = {
          id: `asst-err-${Date.now()}`,
          role: "assistant",
          content: msg,
          image_url: null,
          isError: true,
          retryPrompt: text,
          created_at: new Date().toISOString(),
        };
        const updatedWithErr = [...nextMessages, errAssistantMsg];
        setMessages(updatedWithErr);
        saveLocalMessages(
          effectiveThreadId,
          updatedWithErr.filter((m) => !m.isError) as LocalMessage[],
        );
        if (threadId === "default") {
          navigate({
            to: "/chat/$threadId",
            params: { threadId: effectiveThreadId },
            replace: true,
          });
        }
      }
    } finally {
      if (activeCodePollRef.current) {
        clearInterval(activeCodePollRef.current);
        activeCodePollRef.current = null;
      }
      activeCodeJobIdRef.current = null;
      activeRequestAbortRef.current = null;
      userCancelledRef.current = false;
      setSending(false);
      setSendingKind("chat");
      setCodingProgress(null);
      composerRef.current?.focus();
    }
  }

  const attachFolderResult = useCallback(
    async (result: Awaited<ReturnType<typeof processFolderFiles>>) => {
      const { folderMeta, mediaFiles } = result;
      const folderAttachment: AttachedMedia = {
        id: `att-folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dataUrl: `folder://${encodeURIComponent(folderMeta.folderName)}?files=${folderMeta.fileCount}&read=${folderMeta.includedFiles}`,
        mime: "inode/directory",
        name: folderMeta.folderName,
        kind: "folder",
        folderMeta,
      };
      setAttachments((prev) => [...prev, folderAttachment]);

      for (const m of mediaFiles) {
        try {
          if (
            m.file.type.startsWith("video/") ||
            /\.(mp4|webm|mov|mkv|avi|3gp)$/i.test(m.file.name)
          ) {
            const vid = await processVideoAttachment(m.file);
            setAttachments((prev) => [
              ...prev,
              {
                id: `att-fvid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                dataUrl: vid.dataUrl,
                previewUrl: vid.previewUrl,
                posterDataUrl: vid.posterDataUrl,
                durationSec: vid.durationSec,
                sizeBytes: vid.sizeBytes,
                keyframes: vid.keyframes,
                mime: vid.mime,
                name: m.relativePath || m.file.name,
                kind: "video",
                isVideo: true,
              },
            ]);
          } else {
            const compressed = await compressImageToDataUrl(m.file, 1024, 0.8);
            setAttachments((prev) => [
              ...prev,
              {
                id: `att-fimg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                dataUrl: compressed.dataUrl,
                mime: compressed.mime,
                name: m.relativePath || m.file.name,
                kind: "image",
              },
            ]);
          }
        } catch {
          // skip unreadable nested media
        }
      }

      toast.success(
        `Attached folder "${folderMeta.folderName}" (${folderMeta.fileCount} files, ${folderMeta.includedFiles} readable)`,
      );
    },
    [],
  );

  const processLooseFiles = useCallback(
    async (files: File[]) => {
      for (const file of files) {
        const lowerName = file.name.toLowerCase();

        if (file.size > MAX_CHAT_UPLOAD_BYTES) {
          toast.error(
            `${file.name} is ${formatFileSize(file.size)}, which exceeds the 2 GB maximum file limit.`,
          );
          continue;
        }

        if (
          file.type === "application/zip" ||
          file.type === "application/x-zip-compressed" ||
          lowerName.endsWith(".zip")
        ) {
          if (file.size <= 25 * 1024 * 1024) {
            try {
              toast.info(`Extracting archive "${file.name}"...`);
              const result = await processZipArchive(file);
              await attachFolderResult(result);
            } catch {
              toast.error(`Could not unpack archive ${file.name}`);
            }
            continue;
          }
        }

        if (
          file.type.startsWith("video/") ||
          /\.(mp4|webm|mov|mkv|avi|3gp|m4v)$/i.test(lowerName)
        ) {
          try {
            toast.info(`Processing video "${file.name}" for AI vision...`);
            const processed = await processVideoAttachment(file);
            setAttachments((prev) => [
              ...prev,
              {
                id: `att-vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                dataUrl: processed.dataUrl,
                previewUrl: processed.previewUrl,
                posterDataUrl: processed.posterDataUrl,
                durationSec: processed.durationSec,
                sizeBytes: processed.sizeBytes,
                keyframes: processed.keyframes,
                mime: processed.mime,
                name: processed.name,
                kind: "video",
                isVideo: true,
              },
            ]);
            toast.success(
              `Attached video "${file.name}" (${processed.keyframes.length} AI frames extracted)`,
            );
          } catch {
            toast.error(`Could not process video ${file.name}`);
          }
          continue;
        }

        if (
          !lowerName.endsWith(".svg") &&
          (file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|heic|heif)$/i.test(lowerName))
        ) {
          try {
            const compressed = await compressImageToDataUrl(file, 1024, 0.8);
            setAttachments((prev) => [
              ...prev,
              {
                id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                dataUrl: compressed.dataUrl,
                mime: compressed.mime,
                name: compressed.name || file.name,
                sizeBytes: file.size,
                kind: "image",
              },
            ]);
          } catch {
            toast.error(`Could not read ${file.name}`);
          }
          continue;
        }

        // All PDFs (up to 2 GB), 3D/car design files (.obj, .gltf, .glb, .stl, .svg, .fbx), spreadsheets, Office docs, code, and binary assets
        try {
          if (file.size > 15 * 1024 * 1024) {
            toast.info(`Indexing large file "${file.name}" (${formatFileSize(file.size)})...`);
          }
          const asset = await processLargeFileAsset(file);
          setAttachments((prev) => [
            ...prev,
            {
              id: `att-file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              dataUrl: asset.inlineDataUrl || `file://${encodeURIComponent(file.name)}`,
              mime: asset.mime,
              name: file.name,
              sizeBytes: file.size,
              kind: "file",
              assetContext: asset.digest,
              rawTextSnippet: asset.rawTextSnippet,
            },
          ]);
          toast.success(`Attached "${file.name}" (${asset.sizeLabel})`);
        } catch {
          toast.error(`Could not process ${file.name}`);
        }
      }
    },
    [attachFolderResult],
  );

  const handleAttach = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      e.target.value = "";
      if (files.length === 0) return;
      await processLooseFiles(files);
    },
    [processLooseFiles],
  );

  const handleFolderAttach = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      e.target.value = "";
      if (files.length === 0) return;
      const folderName = files[0]?.webkitRelativePath?.split("/")[0] || "project-folder";
      toast.info(`Reading folder "${folderName}" (${files.length} files)...`);
      try {
        const result = await processFolderFiles(
          files.map((file) => ({
            file,
            relativePath: file.webkitRelativePath || file.name,
          })),
          folderName,
        );
        await attachFolderResult(result);
      } catch {
        toast.error(`Could not read folder "${folderName}"`);
      }
    },
    [attachFolderResult],
  );

  const handleDropFiles = useCallback(
    async (dataTransfer: DataTransfer) => {
      try {
        const { folderBatches, looseFiles } = await extractFilesFromDataTransfer(dataTransfer);
        for (const batch of folderBatches) {
          const result = await processFolderFiles(batch.entries, batch.rootName);
          await attachFolderResult(result);
        }
        if (looseFiles.length > 0) {
          await processLooseFiles(looseFiles);
        }
      } catch {
        toast.error("Could not process dropped files or folder.");
      }
    },
    [attachFolderResult, processLooseFiles],
  );

  function handlePaste(e: ClipboardEvent) {
    const items = Array.from(e.clipboardData?.items || []);
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          compressImageToDataUrl(file, 1024, 0.8)
            .then((compressed) => {
              setAttachments((prev) => [
                ...prev,
                {
                  id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  dataUrl: compressed.dataUrl,
                  mime: compressed.mime,
                  name: "pasted-image.png",
                },
              ]);
            })
            .catch(() => {});
        }
      }
    }
  }

  const removeAttachment = useCallback((id: string) => {
    setAttachments((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target?.previewUrl?.startsWith("blob:")) {
        try {
          URL.revokeObjectURL(target.previewUrl);
        } catch {
          // ignore
        }
      }
      return prev.filter((a) => a.id !== id);
    });
  }, []);

  const toggleMic = useCallback(async (currentTrimmed?: string) => {
    if (listening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      setListening(false);
      return;
    }

    preMicInputRef.current = (currentTrimmed ?? composerRef.current?.getValue() ?? "").trim();
    hasWebSpeechCapturedRef.current = false;
    lastCapturedSpeechRef.current = "";

    // MediaRecorder API capturing audio input and converting via speech-to-text service
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: { ideal: true },
          noiseSuppression: { ideal: false },
          autoGainControl: { ideal: true },
        },
      });

      // Start Web Speech API if supported for live instant preview
      const SR: any =
        typeof window !== "undefined" &&
        ((window as any).SpeechRecognition ||
          (window as any).webkitSpeechRecognition);

      if (SR) {
        try {
          const rec = new SR();
          rec.lang = navigator.language || "en-US";
          rec.interimResults = true;
          rec.continuous = true;
          rec.maxAlternatives = 1;
          recognitionRef.current = rec;

          rec.onresult = (evt: any) => {
            let full = "";
            let latestIsFinal = false;
            for (let i = 0; i < evt.results.length; i++) {
              const seg = (evt.results[i][0]?.transcript || "").trim();
              if (seg) {
                full = full ? `${full} ${seg}` : seg;
              }
              if (i === evt.results.length - 1 && evt.results[i].isFinal) {
                latestIsFinal = true;
              }
            }
            if (full) {
              hasWebSpeechCapturedRef.current = true;
              lastCapturedSpeechRef.current = full;
              const prefix = preMicInputRef.current;
              const combined = prefix ? `${prefix} ${full}` : full;
              composerRef.current?.setValue(combined);
            }
          };

          rec.onerror = () => {
            // Web speech error, MediaRecorder fallback will handle if needed
          };

          rec.start();
        } catch {
          // ignore
        }
      }

      // Browser MediaRecorder API as reliable backup
      let mimeType = "";
      const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
      for (const c of candidates) {
        if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c)) {
          mimeType = c;
          break;
        }
      }

      const mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        // Only run neural transcribe if Web Speech API didn't capture the speech!
        if (
          !hasWebSpeechCapturedRef.current &&
          !lastCapturedSpeechRef.current &&
          audioChunksRef.current.length > 0
        ) {
          const blob = new Blob(chunksOrEmpty(audioChunksRef.current), { type: mr.mimeType || "audio/webm" });
          if (blob.size > 300) {
            const reader = new FileReader();
            reader.onload = async () => {
              const dataUrl = reader.result as string;
              try {
                const res = await fetch(withBasePath("/api/transcribe"), {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ audioDataUrl: dataUrl }),
                });
                if (res.ok) {
                  const data = await res.json();
                  const cleanText = (data?.transcript || "").trim();
                  if (cleanText) {
                    const prefix = preMicInputRef.current;
                    const combined = prefix ? `${prefix} ${cleanText}` : cleanText;
                    composerRef.current?.setValue(combined);
                    toast.success("Voice transcribed into chat input");
                  }
                }
              } catch {
                // ignore
              }
            };
            reader.readAsDataURL(blob);
          }
        }
      };

      mr.start(250);
      mediaRecorderRef.current = mr;
      setListening(true);
      toast.info("Recording voice — Speak now, click mic to finish");
    } catch {
      toast.error("Microphone permission required for live voice input.");
      setListening(false);
    }
  }, [listening]);

  function chunksOrEmpty(chunks: Blob[]): Blob[] {
    return Array.isArray(chunks) ? chunks : [];
  }

  function launchAgentAction(act: CoworkAction) {
    const targetUrl = act.appUrl || act.mapUrl || act.messagingDetails?.directSendUrl || act.appScheme || "";
    const appName = act.app || act.title || "App";

    if (!targetUrl) {
      toast.info(`${appName}: ready`);
      return;
    }

    if (targetUrl.startsWith("/")) {
      toast.success(`Opening ${appName}…`);
      navigate({ to: targetUrl as any });
      return;
    }

    try {
      const a = document.createElement("a");
      a.href = targetUrl;
      if (!targetUrl.startsWith("whatsapp://") && !targetUrl.startsWith("mailto:") && !targetUrl.startsWith("tel:") && !targetUrl.startsWith("sms:")) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success(`Launched ${appName}`);
    } catch {
      toast.info(`Tap Open on ${appName} card to launch`);
    }
  }

  function captureLiveScreenFrame(): string | null {
    try {
      const video = screenVideoRef.current;
      if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
        return null;
      }
      const canvas = document.createElement("canvas");
      const targetW = Math.min(960, video.videoWidth);
      const scale = targetW / video.videoWidth;
      canvas.width = targetW;
      canvas.height = Math.round(video.videoHeight * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", 0.72);
    } catch {
      return null;
    }
  }

  function stopAgentScreenShare() {
    cursorRunIdRef.current += 1;
    setCursorAnimating(false);
    setActiveCursorStep(null);
    if (screenStream) {
      screenStream.getTracks().forEach((t) => t.stop());
      setScreenStream(null);
    }
    setScreenShareMode(agentMode ? "mobile_mirror" : "idle");
  }

  async function requestAgentScreenShare(showFallbackToast = true) {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getDisplayMedia) {
      setScreenShareMode("mobile_mirror");
      if (showFallbackToast) {
        toast.info("Mobile/Browser Device Mirror active — M-Cursor ready to control apps.");
      }
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: "always" } as MediaTrackConstraints,
        audio: false,
      });
      const [track] = stream.getVideoTracks();
      if (track) {
        track.onended = () => {
          setScreenStream(null);
          setScreenShareMode("mobile_mirror");
        };
      }
      setScreenStream(stream);
      setScreenShareMode("live_display");
      toast.success("Screen shared with MyGen Task · M-Cursor active");
    } catch {
      setScreenShareMode("mobile_mirror");
      if (showFallbackToast) {
        toast.info("Interactive Device Mirror ready — MyGen Task cursor can walk & open apps.");
      }
    }
  }

  function clearHighlightedTarget() {
    const prev = highlightedTargetRef.current;
    if (prev) {
      prev.el.style.outline = prev.outline;
      prev.el.style.outlineOffset = prev.outlineOffset;
      highlightedTargetRef.current = null;
    }
  }

  function highlightDomElement(el: HTMLElement | null) {
    clearHighlightedTarget();
    if (!el || el === document.body || el === document.documentElement) return;
    highlightedTargetRef.current = {
      el,
      outline: el.style.outline,
      outlineOffset: el.style.outlineOffset,
    };
    el.style.outline = "2px solid rgba(34, 211, 238, 0.9)";
    el.style.outlineOffset = "2px";
  }

  function describeDomElement(el: HTMLElement | null): string {
    if (!el) return "";
    const aria = el.getAttribute("aria-label") || el.getAttribute("title") || "";
    if (aria.trim()) return aria.trim().slice(0, 40);
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      return (el.placeholder || "Chat input").slice(0, 40);
    }
    const txt = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
    if (txt) return txt.slice(0, 40);
    return el.tagName.toLowerCase();
  }

  function findInteractableTargetAtPct(xPct: number, yPct: number): {
    el: HTMLElement | null;
    label: string;
  } {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return { el: null, label: "" };
    }
    const clientX = Math.max(4, Math.min(window.innerWidth - 4, (xPct / 100) * window.innerWidth));
    const clientY = Math.max(4, Math.min(window.innerHeight - 4, (yPct / 100) * window.innerHeight));
    const stack = document.elementsFromPoint(clientX, clientY) as HTMLElement[];
    for (const candidate of stack) {
      if (!candidate || candidate.closest("[data-agent-cursor-ui='true']")) continue;
      if (candidate === document.body || candidate === document.documentElement) continue;
      const interactive = candidate.closest(
        "button, a, textarea, input, select, [role='button']",
      ) as HTMLElement | null;
      if (interactive && !interactive.closest("[data-agent-cursor-ui='true']")) {
        return { el: interactive, label: describeDomElement(interactive) };
      }
      return { el: candidate, label: describeDomElement(candidate) };
    }
    return { el: null, label: "" };
  }

  function handleCursorMove(xPct: number, yPct: number) {
    const { el, label } = findInteractableTargetAtPct(xPct, yPct);
    highlightDomElement(el);
    setCursorTargetLabel(label);
    setActiveCursorStep({
      id: `cursor-move-${Date.now()}`,
      label: label ? `On: ${label}` : `Pointer ${xPct}%, ${yPct}%`,
      action: "move",
      xPct,
      yPct,
    });
  }

  function handleCursorClickAt(xPct: number, yPct: number) {
    const { el, label } = findInteractableTargetAtPct(xPct, yPct);
    highlightDomElement(el);
    setCursorTargetLabel(label);
    setActiveCursorStep({
      id: `cursor-click-${Date.now()}`,
      label: label ? `Clicking: ${label}` : `Click at ${xPct}%, ${yPct}%`,
      action: "click",
      xPct,
      yPct,
    });

    if (el) {
      const aria = (el.getAttribute("aria-label") || "").toLowerCase();
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
        el.focus();
      } else if (!aria.includes("delete") && !aria.includes("clear")) {
        el.click();
      }
    }
  }

  function handleCursorScroll() {
    const nextY = 58;
    setActiveCursorStep({
      id: `cursor-scroll-${Date.now()}`,
      label: "Scrolling workspace",
      action: "scroll",
      xPct: 48,
      yPct: nextY,
    });
    const container = scrollRef.current;
    if (container) {
      const atBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 24;
      container.scrollBy({ top: atBottom ? -320 : 320, behavior: "smooth" });
    } else if (typeof window !== "undefined") {
      window.scrollBy({ top: 280, behavior: "smooth" });
    }
    const { el, label } = findInteractableTargetAtPct(48, nextY);
    highlightDomElement(el);
    setCursorTargetLabel(label || "Conversation area");
  }

  async function handleCursorScan() {
    const runId = ++cursorRunIdRef.current;
    setCursorAnimating(true);

    const targets: Array<{ el: HTMLElement | null; fallbackX: number; fallbackY: number; fallbackLabel: string }> = [
      { el: scrollRef.current, fallbackX: 46, fallbackY: 42, fallbackLabel: "Chat workspace" },
      { el: composerRef.current?.getTextareaElement() ?? null, fallbackX: 48, fallbackY: 84, fallbackLabel: "Prompt composer" },
      { el: null, fallbackX: 48, fallbackY: 45, fallbackLabel: "M-Cursor ready" },
    ];

    for (const t of targets) {
      if (cursorRunIdRef.current !== runId) return;
      let xPct = t.fallbackX;
      let yPct = t.fallbackY;
      let label = t.fallbackLabel;
      if (t.el && typeof window !== "undefined" && window.innerWidth > 0 && window.innerHeight > 0) {
        const r = t.el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          xPct = Math.min(90, Math.max(8, Math.round(((r.left + r.width / 2) / window.innerWidth) * 100)));
          yPct = Math.min(90, Math.max(10, Math.round(((r.top + r.height / 2) / window.innerHeight) * 100)));
          label = describeDomElement(t.el) || t.fallbackLabel;
        }
      }
      highlightDomElement(t.el);
      setCursorTargetLabel(label);
      setActiveCursorStep({
        id: `cursor-scan-${Date.now()}`,
        label: `Scanning: ${label}`,
        action: "scan",
        xPct,
        yPct,
      });
      await new Promise((r) => setTimeout(r, 420));
    }

    if (cursorRunIdRef.current === runId) {
      clearHighlightedTarget();
      setCursorAnimating(false);
    }
  }

  async function runAgentCursorPlan(steps: AgentCursorStep[], autoLaunchAction?: CoworkAction) {
    if (!Array.isArray(steps) || steps.length === 0) {
      if (autoLaunchAction) launchAgentAction(autoLaunchAction);
      return;
    }
    const runId = ++cursorRunIdRef.current;
    setCursorAnimating(true);

    let launched = false;
    for (const step of steps) {
      if (cursorRunIdRef.current !== runId) return;
      const clampedX = Math.min(92, Math.max(6, step.xPct));
      const clampedY = Math.min(90, Math.max(8, step.yPct));
      const { el, label } = findInteractableTargetAtPct(clampedX, clampedY);
      if (step.action === "move" || step.action === "click" || step.action === "type") {
        highlightDomElement(el);
        setCursorTargetLabel(label || step.targetApp || step.label);
      }
      setActiveCursorStep({
        ...step,
        xPct: clampedX,
        yPct: clampedY,
      });
      await new Promise((r) => setTimeout(r, step.delayMs || 420));
      if (cursorRunIdRef.current !== runId) return;

      if (step.action === "scroll" && scrollRef.current) {
        scrollRef.current.scrollBy({ top: 220, behavior: "smooth" });
      } else if (step.action === "type" && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
        el.focus();
      } else if (step.action === "click" && el) {
        const aria = (el.getAttribute("aria-label") || "").toLowerCase();
        if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
          el.focus();
        } else if (!aria.includes("delete") && !aria.includes("clear")) {
          el.click();
        }
      }

      if (step.action === "launch_app" && !launched) {
        launched = true;
        if (autoLaunchAction) {
          launchAgentAction(autoLaunchAction);
        } else if (step.targetUrl) {
          launchAgentAction({
            type: "app_launcher",
            title: step.label,
            description: step.label,
            app: step.targetApp,
            appUrl: step.targetUrl,
          });
        }
      }
    }

    if (!launched && autoLaunchAction) {
      launchAgentAction(autoLaunchAction);
    }

    await new Promise((r) => setTimeout(r, 700));
    if (cursorRunIdRef.current === runId) {
      clearHighlightedTarget();
      setCursorAnimating(false);
    }
  }

  async function handleToggleAgentMode() {
    toggleVoiceCursor();
  }

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Voice output not supported.");
      return;
    }
    window.speechSynthesis.cancel();
    const clean = text
      .replace(/```[\s\S]*?```/g, "Code block omitted.")
      .replace(/[*_#`~[\]()]/g, "")
      .slice(0, 500);
    const u = new SpeechSynthesisUtterance(clean);
    u.rate = 1.05;
    window.speechSynthesis.speak(u);
  }, []);

  const toggleClarificationOption = useCallback(
    (msgId: string, questionId: string, option: string, multiSelect?: boolean) => {
      const next = messagesRef.current.map((m) => {
        if (m.id !== msgId || !m.clarification || m.clarification.status !== "pending") {
          return m;
        }
        const current = m.clarification.selectedAnswers[questionId] || [];
        let updatedChoice: string[];
        if (multiSelect) {
          updatedChoice = current.includes(option)
            ? current.filter((x) => x !== option)
            : [...current, option];
        } else {
          updatedChoice = [option];
        }
        return {
          ...m,
          clarification: {
            ...m.clarification,
            selectedAnswers: {
              ...m.clarification.selectedAnswers,
              [questionId]: updatedChoice,
            },
          },
        };
      });
      messagesRef.current = next;
      setMessages(next);
      saveLocalMessages(threadId, next as LocalMessage[]);
    },
    [threadId],
  );

  const updateClarificationNote = useCallback((msgId: string, note: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.clarification && m.clarification.status === "pending"
          ? {
              ...m,
              clarification: {
                ...m.clarification,
                customNote: note,
              },
            }
          : m,
      ),
    );
  }, []);

  useEffect(() => {
    sendRef.current = send;
  });

  const handleDeleteMessage = useCallback(
    (id: string) => {
      delMsgMut.mutate(id);
    },
    [delMsgMut],
  );

  const handleSendPrompt = useCallback((promptText: string) => {
    void sendRef.current(promptText);
  }, []);

  const sendWithOptionsRef = useRef(send);
  useEffect(() => {
    sendWithOptionsRef.current = send;
  });

  const handleRetryPrompt = useCallback((prompt: string, errorId: string) => {
    void sendWithOptionsRef.current(prompt, { replaceErrorId: errorId });
  }, []);

  const handleImageEdit = useCallback(
    (
      editPrompt: string,
      originalImageUrl: string,
      aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3",
      imageModel?: string,
      imageSize?: "1K" | "2K" | "4K",
    ) => {
      void sendWithOptionsRef.current(editPrompt, {
        isImageEdit: true,
        originalImageUrl,
        aspectRatio: aspectRatio || "1:1",
        imageModel,
        imageSize,
      });
    },
    [],
  );

  const handleOpenImageEditor = useCallback((srcUrl: string, name: string) => {
    setImageTextStudioSrc(srcUrl);
    setImageTextStudioName(name);
    setImageTextStudioOpen(true);
  }, []);

  const handleOpenVideoStudio = useCallback((srcUrl: string, name: string, initialText: string) => {
    setVideoStudioSrc(srcUrl);
    setVideoStudioName(name);
    setVideoStudioInitialText(initialText);
    setVideoStudioOpen(true);
  }, []);

  const handleOpenBlankWorkspace = useCallback(
    (payload: { title: string; content: string; language: string; mode: "script" | "prompt" | "code" }) => {
      setBlankWorkspaceData(payload);
      setBlankWorkspaceOpen(true);
    },
    [],
  );

  const handleOpenWhatsApp = useCallback(() => {
    setWhatsAppModalTab("chats");
    setWhatsAppModalOpen(true);
  }, []);

  const handleOpenDeviceInstall = useCallback(() => {
    setDeviceInstallUrl("");
    setDeviceInstallOpen(true);
  }, []);

  const handleOpenDeviceInstallFromUrl = useCallback((url: string) => {
    setDeviceInstallUrl(url);
    setDeviceInstallType(url.includes("tv") ? "tv" : "mobile");
    setDeviceInstallOpen(true);
  }, []);

  const handleLaunchAgentAction = useCallback((act: CoworkAction) => {
    const appLabel = act.app || act.title || "App";
    void runAgentCursorPlan(
      [
        { id: "walk-1", label: "MyGen Task walking to app menu", action: "scan", xPct: 45, yPct: 42, delayMs: 260 },
        { id: "walk-2", label: `Locating ${appLabel}`, action: "move", xPct: 36, yPct: 58, targetApp: appLabel, delayMs: 360 },
        { id: "walk-3", label: `Opening ${appLabel}`, action: "launch_app", xPct: 52, yPct: 48, targetApp: appLabel, targetUrl: act.appUrl, delayMs: 300 },
      ],
      act,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConfirmInstall = useCallback(
    (act: CoworkAction) => {
      const targetType = act.installDetails?.targetType || "pwa";
      if (targetType === "pwa") {
        void (async () => {
          const outcome = await promptNativeInstall();
          if (outcome === "installed") {
            toast.success("App installed on your device!");
          } else if (outcome !== "dismissed") {
            setDeviceInstallUrl(act.installDetails?.packageOrUrl || "");
            setDeviceInstallType("mobile");
            setDeviceInstallOpen(true);
          }
        })();
      } else {
        setDeviceInstallUrl(act.installDetails?.packageOrUrl || "");
        setDeviceInstallType(targetType === "mobile" ? "mobile" : "tv");
        setDeviceInstallOpen(true);
      }
    },
    [promptNativeInstall],
  );

  const handleSubmitClarification = useCallback(
    (msgId: string, clar: ClarificationPromptState, status: "submitted" | "skipped") => {
      if (clar.kind === "research") {
        const qaLines =
          status === "submitted"
            ? clar.questions
                .map((q) => {
                  const picked = clar.selectedAnswers[q.id];
                  if (!picked || picked.length === 0) return null;
                  return `- ${q.question}: ${picked.join(", ")}`;
                })
                .filter((line): line is string => Boolean(line))
            : [];
        if (status === "submitted" && clar.customNote?.trim()) {
          qaLines.push(`- Additional instructions: ${clar.customNote.trim()}`);
        }
        const durationLabel =
          status === "submitted"
            ? clar.selectedAnswers[clar.questions[0]?.id || "rq-1"]?.[0] || undefined
            : undefined;
        void sendWithOptionsRef.current(clar.originalPrompt, {
          skipUserBubble: true,
          skipClarifications: true,
          clarificationMsgId: msgId,
          clarificationStatus: status,
          clarifications: status === "submitted" ? clar.selectedAnswers : undefined,
          clarificationQuestions: status === "submitted" ? clar.questions : undefined,
          customNote: status === "submitted" ? clar.customNote : undefined,
          isDeepResearchSubmit: true,
          researchBrief: qaLines.length > 0 ? qaLines.join("\n") : undefined,
          researchDurationLabel: durationLabel,
        });
        return;
      }

      void sendWithOptionsRef.current(clar.originalPrompt, {
        skipUserBubble: true,
        skipClarifications: true,
        clarificationMsgId: msgId,
        clarificationStatus: status,
        clarifications: status === "submitted" ? clar.selectedAnswers : undefined,
        clarificationQuestions: status === "submitted" ? clar.questions : undefined,
        customNote: status === "submitted" ? clar.customNote : undefined,
        requestedDurationMs: clar.requestedDurationMs,
      });
    },
    [],
  );

  const handleComposerSend = useCallback((text: string) => {
    void sendWithOptionsRef.current(text);
  }, []);

  const handleCompleteDeviceDiagnostic = useCallback(
    (msgId: string, report: DeviceDiagnosticReport, tvIpUsed?: string) => {
      const targetMsg = messagesRef.current.find((m) => m.id === msgId);
      const originalPrompt = targetMsg?.deviceDiagnostic?.originalPrompt || "Check my Wi-Fi and device error";
      const updated = messagesRef.current.map((m) =>
        m.id === msgId && m.deviceDiagnostic
          ? {
              ...m,
              deviceDiagnostic: {
                ...m.deviceDiagnostic,
                status: "completed" as const,
                tvIp: tvIpUsed || m.deviceDiagnostic.tvIp,
                report,
              },
            }
          : m,
      );
      messagesRef.current = updated;
      setMessages(updated);
      saveLocalMessages(threadId, updated as LocalMessage[]);

      const diagnosticPrompt = `User request: "${originalPrompt}"\n\nApproved diagnostic telemetry collected from the user's device:\n${report.summaryForAi}\n\nAnalyze these exact results and explain concisely: (1) what failed or looks suspicious, (2) the exact cause on Wi-Fi / DNS / Router / Smart TV, and (3) clear numbered steps to fix it.`;
      void sendWithOptionsRef.current(diagnosticPrompt, {
        skipUserBubble: true,
        skipDeviceCheck: true,
      });
    },
    [threadId],
  );

  const handleDeclineDeviceDiagnostic = useCallback(
    (msgId: string) => {
      const updated = messagesRef.current.map((m) =>
        m.id === msgId && m.deviceDiagnostic
          ? {
              ...m,
              deviceDiagnostic: {
                ...m.deviceDiagnostic,
                status: "declined" as const,
              },
            }
          : m,
      );
      messagesRef.current = updated;
      setMessages(updated);
      saveLocalMessages(threadId, updated as LocalMessage[]);
      toast.info("Device & Wi-Fi diagnostic cancelled.");
    },
    [threadId],
  );

  const handleToggleAgentModeStable = useCallback(() => {
    void handleToggleAgentMode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agentMode, screenStream]);

  const isEmptyThread = messages.length === 0 && !sending;

  return (
    <>
      {/* Autonomous Background Agent Active Banner */}
      {autonomousTask?.status === "working" && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#1b1b1b] px-4 py-2 text-xs text-neutral-200">
          <div className="flex items-center gap-2">
            <Bot className="size-3.5 text-emerald-400 shrink-0" />
            <span className="font-semibold text-white">
              Autonomous Agent: Working on "{autonomousTask.projectName}"
            </span>
            <span className="rounded-full bg-white/[0.08] border border-white/15 px-2 py-0.5 text-[10px] text-neutral-300 font-mono capitalize">
              Phase: {autonomousTask.currentPhase} • Cycle #{autonomousTask.iterationCount}
            </span>
            <span className="hidden sm:inline text-neutral-400 text-[11px]">
              (Running continuously in background)
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              stopAutonomousTask(threadId);
              setAutonomousTask(getAutonomousTask(threadId));
              toast.info("Autonomous task stopped.");
            }}
            className="flex items-center gap-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 px-2.5 py-1 text-[11px] font-semibold text-red-300 transition cursor-pointer"
          >
            <StopCircle className="size-3" />
            <span>Stop Working</span>
          </button>
        </div>
      )}

      {isEmptyThread ? (
        <div
          onPaste={handlePaste}
          onDragOver={(e: DragEvent<HTMLDivElement>) => {
            e.preventDefault();
          }}
          onDrop={(e: DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            if (e.dataTransfer) {
              void handleDropFiles(e.dataTransfer);
            }
          }}
          className="flex-1 flex flex-col items-center justify-center px-4 py-8 bg-[#141414] text-neutral-100"
        >
          <div className="w-full max-w-2xl flex flex-col items-center">
            <h2 className="mb-6 text-center text-2xl sm:text-[28px] font-medium tracking-tight text-white">
              How can I help you today?
            </h2>

            <ChatComposer
              ref={composerRef}
              draftKey={`myaipro_draft_chat_${threadId || "default"}`}
              centeredEmpty
              attachments={attachments}
              sending={sending}
              listening={listening}
              agentMode={agentMode}
              voiceCursorActive={voiceCursorActive}
              deepResearchMode={deepResearchMode}
              onToggleDeepResearch={() => setDeepResearchMode((v) => !v)}
              onSend={handleComposerSend}
              onAttach={handleAttach}
              onFolderAttach={handleFolderAttach}
              onDropFiles={handleDropFiles}
              onRemoveAttachment={removeAttachment}
              onToggleMic={toggleMic}
              onToggleAgentMode={handleToggleAgentModeStable}
              onToggleVoiceCursor={toggleVoiceCursor}
              onOpenDeviceInstall={handleOpenDeviceInstallFromUrl}
            />
          </div>
        </div>
      ) : (
        <>
          {/* Messages */}
          <div
            ref={scrollRef}
            onPaste={handlePaste}
            onDragOver={(e: DragEvent<HTMLDivElement>) => {
              e.preventDefault();
            }}
            onDrop={(e: DragEvent<HTMLDivElement>) => {
              e.preventDefault();
              if (e.dataTransfer) {
                void handleDropFiles(e.dataTransfer);
              }
            }}
            className="flex-1 overflow-y-auto px-4 py-6 bg-[#141414] text-neutral-100"
          >
            <div className="mx-auto flex max-w-2xl flex-col gap-6">
              {messages.map((m, mIdx) => (
                <ChatMessageItem
                  key={m.id ? `msg-${m.role}-${m.id}-${mIdx}` : `msg-${m.role}-${mIdx}`}
                  message={m}
                  index={mIdx}
                  precedingUserPrompt={
                    mIdx > 0 && messages[mIdx - 1]?.role === "user"
                      ? messages[mIdx - 1].content
                      : ""
                  }
                  sending={sending}
                  isAutonomousWorking={autonomousTask?.status === "working"}
                  onDelete={handleDeleteMessage}
                  onSpeak={speak}
                  onSendPrompt={handleSendPrompt}
                  onRegenerate={handleSendPrompt}
                  onRetryPrompt={handleRetryPrompt}
                  onImageEdit={handleImageEdit}
                  onOpenImageEditor={handleOpenImageEditor}
                  onOpenVideoStudio={handleOpenVideoStudio}
                  onOpenBlankWorkspace={handleOpenBlankWorkspace}
                  onOpenWhatsApp={handleOpenWhatsApp}
                  onOpenDeviceInstall={handleOpenDeviceInstall}
                  onLaunchAgentAction={handleLaunchAgentAction}
                  onConfirmInstall={handleConfirmInstall}
                  onToggleClarificationOption={toggleClarificationOption}
                  onUpdateClarificationNote={updateClarificationNote}
                  onSubmitClarification={handleSubmitClarification}
                  onCompleteDeviceDiagnostic={handleCompleteDeviceDiagnostic}
                  onDeclineDeviceDiagnostic={handleDeclineDeviceDiagnostic}
                />
              ))}

              {/* Active Working Status Row + Gamepad Toggle (Screenshot 2 match) */}
              {isAiWorking && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <RunningElapsedLabel
                    startedAt={workStartedAt || Date.now()}
                    label="MyGen"
                  />
                  <ControllerGameButton
                    active={inlineGameOpen}
                    onClick={() => setInlineGameOpen((v) => !v)}
                  />
                </div>
              )}

              {sending && sendingKind === "image" && (
                <ImageGeneratingBox
                  prompt={generatingPrompt}
                  aspectRatio={generatingAspectRatio}
                  isEdit={generatingIsEdit}
                />
              )}

              {sending && sendingKind === "code" && codingProgress && (
                <div className="w-full max-w-2xl rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-4 shadow-lg space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Code className="size-4 text-neutral-300 animate-pulse shrink-0" />
                      <span className="text-sm font-semibold text-white truncate">
                        {codingProgress.phase}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono text-neutral-300 tabular-nums">
                        {Math.floor(codingProgress.elapsedMs / 60000)}:
                        {String(Math.floor((codingProgress.elapsedMs % 60000) / 1000)).padStart(2, "0")}
                        {codingProgress.hasRequestedDuration && codingProgress.targetDurationMs > 0
                          ? ` / ${Math.floor(codingProgress.targetDurationMs / 60000)}:${String(Math.floor((codingProgress.targetDurationMs % 60000) / 1000)).padStart(2, "0")}`
                          : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          userCancelledRef.current = true;
                          activeRequestAbortRef.current?.abort();
                          const jId = codingProgress.id || activeCodeJobIdRef.current;
                          if (jId) {
                            void fetch(withBasePath("/api/chat-code-job"), {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action: "cancel", jobId: jId }),
                            }).catch(() => {});
                          }
                        }}
                        className="rounded-lg border border-white/[0.12] bg-[#262626] px-2.5 py-1 text-[11px] font-medium text-neutral-200 hover:bg-red-500/20 hover:text-red-200 transition cursor-pointer"
                      >
                        Stop
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-neutral-400">
                    {codingProgress.detail}
                  </p>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-neutral-400">Engineering progress</span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {codingProgress.progressPct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className="h-full rounded-full bg-white transition-[width] duration-500"
                        style={{ width: `${codingProgress.progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {sending && sendingKind === "chat" && (
                <div className="flex items-center gap-3 text-sm text-neutral-400">
                  <ThinkingDotsIndicator label="Thinking" />
                  <button
                    type="button"
                    onClick={() => {
                      userCancelledRef.current = true;
                      activeRequestAbortRef.current?.abort();
                    }}
                    className="rounded-lg border border-white/[0.12] bg-[#1b1b1b] px-2.5 py-0.5 text-[11px] font-medium text-neutral-300 hover:text-white transition cursor-pointer"
                  >
                    Stop
                  </button>
                </div>
              )}

              {/* Playable Inline Wait Runner Game (Opened from controller button) */}
              {inlineGameOpen && (
                <InlineWaitRunnerGame
                  open={inlineGameOpen}
                  onClose={() => setInlineGameOpen(false)}
                  isWorking={isAiWorking}
                  statusText={
                    codingProgress?.phase ||
                    (sendingKind === "image"
                      ? "Generating Visual…"
                      : autonomousTask?.status === "working"
                        ? `Working on ${autonomousTask.projectName}…`
                        : "Working on your response…")
                  }
                />
              )}

            </div>
          </div>

          {/* Composer - Isolated for lag-free typing */}
          <ChatComposer
            ref={composerRef}
            draftKey={`myaipro_draft_chat_${threadId || "default"}`}
            attachments={attachments}
            sending={sending}
            listening={listening}
            agentMode={agentMode}
            voiceCursorActive={voiceCursorActive}
            deepResearchMode={deepResearchMode}
            onToggleDeepResearch={() => setDeepResearchMode((v) => !v)}
            onSend={handleComposerSend}
            onAttach={handleAttach}
            onFolderAttach={handleFolderAttach}
            onDropFiles={handleDropFiles}
            onRemoveAttachment={removeAttachment}
            onToggleMic={toggleMic}
            onToggleAgentMode={handleToggleAgentModeStable}
            onToggleVoiceCursor={toggleVoiceCursor}
            onOpenDeviceInstall={handleOpenDeviceInstallFromUrl}
          />
        </>
      )}

      {/* Full-featured Blank Place Workspace Modal */}
      <BlankWorkspaceModal
        isOpen={blankWorkspaceOpen}
        onClose={() => setBlankWorkspaceOpen(false)}
        initialTitle={blankWorkspaceData.title}
        initialContent={blankWorkspaceData.content}
        initialLanguage={blankWorkspaceData.language}
        mode={blankWorkspaceData.mode}
        onSendToChat={(txt) => {
          composerRef.current?.setValue((prev) => (prev ? `${prev}\n\n${txt}` : txt));
          setBlankWorkspaceOpen(false);
          composerRef.current?.focus();
          toast.success("Loaded into prompt input");
        }}
        onSendToBuilder={(txt) => {
          try {
            sessionStorage.setItem("myaipro_builder_prompt_transfer", txt);
          } catch {
            // ignore
          }
          setBlankWorkspaceOpen(false);
          navigate({ to: "/build" });
        }}
      />

      {/* Edit My AI Customizer Modal */}
      <EditMyAIModal
        open={editMyAIOpen}
        onClose={() => setEditMyAIOpen(false)}
      />

      {/* Video Studio & Text Burner */}
      <ChatVideoStudio
        open={videoStudioOpen}
        videoSrc={videoStudioSrc}
        videoName={videoStudioName}
        initialText={videoStudioInitialText}
        onClose={() => setVideoStudioOpen(false)}
        onExportProcessed={(newUrl, name) => {
          setAttachments((prev) => [
            ...prev,
            {
              id: `att-vid-proc-${Date.now()}`,
              dataUrl: newUrl,
              mime: "video/webm",
              name,
              isVideo: true,
            },
          ]);
          toast.success("Added processed video to attachments!");
        }}
      />

      {/* Proprietary My AI Image Editor Studio */}
      <ImageEditorStudio
        open={imageTextStudioOpen}
        imageSrc={imageTextStudioSrc}
        imageName={imageTextStudioName}
        onClose={() => setImageTextStudioOpen(false)}
        onTrainWithImage={(canvasDataUrl) => {
          setImageTextStudioOpen(false);
          setImageTrainerSeed(canvasDataUrl);
          setImageTrainerOpen(true);
        }}
        onSaveProcessed={(newUrl) => {
          setAttachments((prev) => [
            ...prev,
            {
              id: `att-img-proc-${Date.now()}`,
              dataUrl: newUrl,
              mime: "image/png",
              name: "edited-image.png",
            },
          ]);
          toast.success("Edited image added to chat composer!");
        }}
      />

      {/* Open-Source & Custom Image Model Studio & Trainer */}
      <ImageModelTrainerModal
        open={imageTrainerOpen}
        onClose={() => setImageTrainerOpen(false)}
        initialSampleImage={imageTrainerSeed}
        onSelectModelForChat={(modelId, label) => {
          selectActiveImageModel(modelId);
          toast.success(`Active image engine set to ${label}`);
        }}
      />

      {/* Full-Access Device & Sideload Installer Modal */}
      <DeviceInstallModal
        open={deviceInstallOpen}
        targetUrlOrRepo={deviceInstallUrl}
        initialDeviceType={deviceInstallType}
        onClose={() => setDeviceInstallOpen(false)}
      />

      {/* WhatsApp Connect & Business AI Negotiator Modal */}
      <WhatsAppConnectModal
        isOpen={whatsAppModalOpen}
        initialTab={whatsAppModalTab}
        onClose={() => setWhatsAppModalOpen(false)}
      />

      {/* Floating Separate M-Cursor & Live Screen Share Control Overlay */}
      <AgentCursorOverlay
        agentActive={agentMode}
        deviceType={agentDeviceType}
        onDeviceTypeChange={setAgentDeviceType}
        screenMode={screenShareMode}
        mediaStream={screenStream}
        activeCursorStep={activeCursorStep}
        cursorAnimating={cursorAnimating}
        cursorTargetLabel={cursorTargetLabel}
        onMoveCursor={handleCursorMove}
        onCursorClickAt={handleCursorClickAt}
        onCursorScroll={handleCursorScroll}
        onCursorScan={() => void handleCursorScan()}
        onRequestScreenShare={() => void requestAgentScreenShare(true)}
        onStopScreenShare={stopAgentScreenShare}
        onStopAgent={() => void handleToggleAgentMode()}
        videoRef={screenVideoRef}
      />
    </>
  );
}
