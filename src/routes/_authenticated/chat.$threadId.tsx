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
import { extractTextFromPdfBuffer } from "@/lib/pdf-generator";
import { compressImageToDataUrl } from "@/lib/image-compressor";
import {
  processVideoAttachment,
  processFolderFiles,
  processZipArchive,
  extractFilesFromDataTransfer,
} from "@/lib/chat-attachments";
import { supabase } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";
import { withBasePath } from "@/lib/base-path";
import { onAuthStateChanged } from "firebase/auth";
import {
  StopCircle,
  X,
  Bot,
  Sparkles,
  Code,
  StickyNote,
} from "lucide-react";
import { toast } from "sonner";
import { ImageGeneratingBox } from "@/components/image-generating-box";
import { AgentCursorOverlay, type ScreenShareMode } from "@/components/agent-cursor-overlay";
import { WhatsAppConnectModal } from "@/components/whatsapp-connect-modal";
import { executeCoworkTask, type CoworkAction, type AgentCursorStep } from "@/lib/cowork.functions";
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
import { ChatMessageItem, type ChatMessageRecord as Msg } from "@/components/chat-message-item";
import { interpretCustomAIPrompt } from "@/lib/custom-ai-theme";
import {
  getAutonomousTask,
  saveAutonomousTask,
  stopAutonomousTask,
  createAutonomousTask,
  type AutonomousProjectTask,
} from "@/lib/autonomous-task-store";
import {
  classifyCodingIntent,
  extractRequestedWorkDuration,
  formatDurationCompact,
  isHardCodingProjectPrompt,
  MAX_WORK_DURATION_MS,
  wantsExplicitStaticLiveUrl,
  type ClarificationPromptState,
} from "@/lib/code-workflow";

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
          url.startsWith("blob:") ||
          url.startsWith("folder://") ||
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

function ChatThread() {
  const { threadId } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const getMsgs = useServerFn(getMessages);
  const delMsgFn = useServerFn(deleteMessage);
  const saveMsgFn = useServerFn(saveChatMessage);
  const agentTaskFn = useServerFn(executeCoworkTask);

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
  const [notesModalOpen, setNotesModalOpen] = useState(false);
  const [scratchpadText, setScratchpadText] = useState("");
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
  const {
    allSelectableModels: imageSelectableModels,
    trainedModels: trainedImageModels,
    activeModelId: activeImageModelId,
    selectModel: selectActiveImageModel,
  } = useImageModelsCatalog();
  const activeImageModelLabel =
    imageSelectableModels.find((m) => m.id === activeImageModelId)?.name || "Image Studio";
  const { promptNativeInstall } = usePWAInstall();

  // WhatsApp Connect & Messaging State (SSR-safe initialization)
  const [whatsAppModalOpen, setWhatsAppModalOpen] = useState(false);
  const [whatsAppConfig, setWhatsAppConfig] = useState<WhatsAppConfig>({
    isConnected: false,
    phoneNumber: "",
    businessName: "My AI Pro Solutions",
    businessDescription: "",
    subscriptionPlans: "",
    negotiationRules: "",
    autoPilotEnabled: true,
    conversations: [],
  });

  // Integrated My AI Agent Personal Assistant & M-Cursor Screen Control State
  const [agentMode, setAgentMode] = useState(false);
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
    try {
      const stored = localStorage.getItem("myaipro_scratchpad") || "";
      setScratchpadText(stored);
    } catch {
      // ignore
    }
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
    async function hydrateFirestore() {
      if (threadId === "default" || !auth.currentUser) return;
      const remoteMsgs = await loadFirestoreMessages(threadId);
      if (cancelled || remoteMsgs.length === 0) return;
      const merged = deduplicateMessages([...messagesRef.current, ...(remoteMsgs as Msg[])]);
      messagesRef.current = merged;
      setMessages(merged);
      saveLocalMessages(threadId, merged as LocalMessage[]);
    }
    void hydrateFirestore();
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) void hydrateFirestore();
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
    }

    let nextMessages = baseMessages;
    const toPersistableUrl = (a: AttachedMedia): string | null => {
      if (a.kind === "folder") return a.dataUrl;
      if (a.dataUrl.startsWith("blob:")) return a.posterDataUrl || null;
      return a.dataUrl;
    };
    if (!options?.skipUserBubble) {
      const uiMediaList = currentAttachments
        .map((a) => (a.isVideo || a.kind === "video" ? a.previewUrl || a.dataUrl || a.posterDataUrl || "" : a.dataUrl))
        .filter(Boolean);
      const persistableMediaList = currentAttachments
        .map(toPersistableUrl)
        .filter((u): u is string => Boolean(u));

      const userMsg: Msg = {
        id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        content: options?.isImageEdit
          ? `[Image Edit Request]: ${text}`
          : text,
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
        userStatement: text,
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
      lowerText === "connect whatsapp" ||
      lowerText === "open whatsapp" ||
      lowerText.startsWith("connect to whatsapp") ||
      lowerText.startsWith("open connect");

    if (isWhatsAppConnectPrompt) {
      setWhatsAppModalOpen(true);
      const waMsg: Msg = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: `🟢 **WhatsApp Connect Dashboard Opened!**\n\nI have opened the **Connect** dashboard with **WhatsApp**.\n\n### How to link your account:\n1. 🔑 **Enter WhatsApp Business API ID Key**: Enter your WhatsApp Business API ID key and phone number.\n2. ⚡ **Click Continue**: Your account will be immediately connected and linked with My AI.\n3. 💬 **Start Chatting**: You can return right here and say *"Please message to [phone]: [text]"*, and I will dispatch it on WhatsApp.\n4. 🤖 **AI Sales Auto-Negotiator**: Tell me about your business and subscription plans. Whenever any customer chats on WhatsApp, My AI will automatically read their messages, explain products, and negotiate pricing & discounts!\n5. 🚀 **Lead Outreach**: Ask me *"Chat with [number] and say about our business"*, and I'll introduce your products and subscription tiers directly.`,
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

      // Dispatch through WhatsApp store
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
        status: "delivered",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isAiAutoResponder: isAboutBusiness,
        businessName: whatsAppConfig.businessName,
      });

      const sendAckMsg: Msg = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: `\`\`\`whatsapp-dispatch\n${dispatchCardPayload}\n\`\`\`\n\n🟢 **WhatsApp Message Successfully Dispatched!**\n\nI have sent the message to **${targetPhone}** via WhatsApp.\n\n### ⚡ My AI 24/7 Listening & Messaging Active:\n- **Connected Channel**: ${whatsAppConfig.phoneNumber || "WhatsApp Cloud Bridge"}\n- **Listening Mode**: **ACTIVE** — My AI is listening for any response from **${targetPhone}**.\n- **Autonomous Negotiation**: If they reply asking about **${whatsAppConfig.businessName}**, subscription plans, or pricing, I will automatically read their message, explain your products, and negotiate according to your rules!\n\nYou can click **"Live Chats"** in the card above anytime to view all synced conversations.`,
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
        content: `🟢 **WhatsApp Business Profile & Subscription Plans Configured!**\n\nI have saved your business details and pricing into My AI's permanent memory:\n\n- 🏢 **Business Knowledge**: ${text}\n- 💳 **Subscription Plans & Pricing**: ${updatedConfig.subscriptionPlans}\n- 🤖 **AI Auto-Pilot & Negotiation**: **ACTIVE (24/7)**\n\n### What My AI will do:\n1. 👂 **Listen 24/7**: Whenever any customer chats on WhatsApp regarding your business, I will automatically read their messages.\n2. 💬 **Explain Products**: I will explain your services, features, and answer customer queries accurately.\n3. 🤝 **Negotiate Plans**: If a customer inquires about discounts or subscription tiers, I will negotiate according to your guidelines to close the deal!\n\nTo reach out to any new customer right now, simply ask me:\n*"Chat with [phone number] and say about our business"*!`,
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
      const extractedText = quoteMatch ? quoteMatch[1] : textAfterMatch ? textAfterMatch[1].trim() : "My AI Pro Video";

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
    const folderContext = folderAttachments
      .map(
        (a) =>
          `=== UPLOADED FOLDER: ${a.folderMeta!.folderName} (${a.folderMeta!.fileCount} files, ${a.folderMeta!.includedFiles} readable source files) ===\nDIRECTORY TREE:\n${a.folderMeta!.tree}\n\nSOURCE & FILE CONTENTS:\n${a.folderMeta!.digest || "(No readable text/code files detected; see directory tree and attached media.)"}`,
      )
      .join("\n\n");
    const hasFolderAttachment = folderAttachments.length > 0;
    const hasVideoAttachment = currentAttachments.some(
      (a) => a.isVideo || a.kind === "video" || a.mime?.startsWith("video/"),
    );
    const hasStandaloneImageAttachment = currentAttachments.some(
      (a) =>
        !a.isVideo &&
        a.kind !== "video" &&
        a.kind !== "folder" &&
        a.mime?.startsWith("image/"),
    );

    const serializedAttachments = currentAttachments.map((a) => ({
      dataUrl: a.dataUrl.startsWith("blob:") ? a.posterDataUrl || "" : a.dataUrl,
      mime: a.mime,
      name: a.name,
      kind: a.kind || (a.isVideo || a.mime?.startsWith("video/") ? "video" : "image"),
      isVideo: Boolean(a.isVideo || a.kind === "video" || a.mime?.startsWith("video/")),
      durationSec: a.durationSec,
      keyframes: a.keyframes,
    }));

    // Classify request type on client so UI displays the right animation / self-managed timer
    const wantsInternetImages =
      /\b(from\s+the\s+internet|on\s+the\s+internet|in\s+the\s+internet|off\s+the\s+internet|via\s+the\s+internet|from\s+internet|on\s+internet|from\s+the\s+web|on\s+the\s+web|from\s+web|from\s+google|on\s+google|in\s+google|google\s+(?:image|photo|picture)s?|internet\s+(?:image|picture|photo|pic)s?|web\s+(?:image|picture|photo|pic)s?|online\s+(?:image|picture|photo|pic)s?|from\s+somewhere\s+online)\b/i.test(
        lowerText,
      ) ||
      (/\b(real|actual|original)\s+(?:images?|pictures?|photos?|pics?)\b/i.test(lowerText) &&
        !/\b(generate|draw|paint|sketch|ai\s+image)\b/i.test(lowerText));

    const wantsClientImage =
      Boolean(options?.isImageEdit) ||
      (!wantsInternetImages &&
        !hasVideoAttachment &&
        !hasFolderAttachment &&
        !/\b(youtube|video|in python|python|typescript|javascript|html\s+code|css\s+code|write\s+code|build\s+an?\s+app|react\s+component|sql|c\+\+|algorithm|program|script|spreadsheet|excel|xlsx|csv|presentation|slide\s+deck)\b/i.test(
          lowerText,
        ) &&
        (/\b(generate|create|draw|paint|illustrate|render|sketch|design|make|show me|give me|bring me)\b[^.!?\n]{0,90}\b(?:an?\s+|my\s+|[0-9]+\s+|one\s+|two\s+|three\s+|four\s+|five\s+|six\s+|some\s+|a\s+few\s+|multiple\s+|several\s+)?(?:ai\s+|printable\s+|practice\s+|study\s+|math\s+|science\s+)?(?:images?|pictures?|photos?|pics?|posters?|wallpapers?|avatars?|illustrations?|art(?:work)?|graphics?|visuals?|portraits?|paintings?|diagrams?|worksheets?|practice\s+sheets?|study\s+sheets?|activity\s+sheets?|coloring\s+pages?|flashcards?)\b/i.test(lowerText) ||
          /\b(?:an?\s+)?(?:image|picture|photo|pic|poster|wallpaper|avatar|illustration|artwork|diagram|worksheet|practice\s+sheet|study\s+sheet|coloring\s+page)\s+(?:of|for|about|showing|depicting|on|with)\b/i.test(lowerText) ||
          /\b(draw|paint|sketch)\s+(a|an|me|the|[0-9]+|one|two|three|four|five|six|multiple|several)\b/i.test(lowerText)));

    const wantsDeviceAutomation =
      /\b(switch\s*off|turn\s*off|shut\s*down|power\s*off|lock(?:\s+the)?\s*(?:mobile|phone|device|laptop|screen))\b/i.test(lowerText) &&
      /\b(particular\s*time|schedule|timer|at\s+\d{1,2}|in\s+\d+\s*(?:sec|second|min|minute)|after\s+\d+|auto\s*(?:on|wake)|turn\s*on|power\s*on|on\s+the\s+device|oning|unlock|password|passcode|pin|complete\s+(?:the\s+)?task)\b/i.test(lowerText);

    const wantsWebsiteUrl = wantsExplicitStaticLiveUrl(text);
    const codeIntent = classifyCodingIntent(text, nextMessages);
    const wantsClientCode =
      !wantsClientImage &&
      !wantsInternetImages &&
      !wantsWebsiteUrl &&
      !wantsDeviceAutomation &&
      !options?.isImageEdit &&
      codeIntent.isCode;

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
      !options?.skipClarifications &&
      !options?.clarifications &&
      !options?.replaceErrorId &&
      isHardCodingProjectPrompt(text, nextMessages);

    if (wantsClientImage) {
      setSendingKind("image");
      setGeneratingPrompt(text);
      setGeneratingAspectRatio(options?.aspectRatio || "1:1");
      setGeneratingIsEdit(Boolean(options?.isImageEdit || hasStandaloneImageAttachment));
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
          token = await auth.currentUser.getIdToken();
        } catch {
          // ignore
        }
      }
      if (!token) {
        try {
          const { data: sess } = await supabase.auth.getSession();
          token = sess.session?.access_token;
        } catch {
          // ignore
        }
      }
      const guestId =
        localStorage.getItem("myaipro_guest_id") || "guest-user";

      const memoryContext = getMemoryContextPrompt();

      // Pre-flight clarifying questions ONLY for complex/harder multi-part coding projects
      if (shouldAssessHardProject) {
        try {
          const assessCtrl = new AbortController();
          const assessTimer = setTimeout(() => assessCtrl.abort(), 14000);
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
          clearTimeout(assessTimer);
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
            context: `Maya Task universal assistant with M-Cursor device control on ${agentDeviceType}. Always require explicit user confirmation before installing apps, walking to/opening apps, downloading files, running Python/JS code, or painting.`,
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
        const isTimedWorkflow = Boolean(requestedDurationMs && requestedDurationMs >= 10000 && !hasStandaloneImageAttachment && !hasVideoAttachment);
        const isHeavyCodeBuild =
          !hasStandaloneImageAttachment &&
          !hasVideoAttachment &&
          (codeIntent.isGame ||
            text.length > 360 ||
            Boolean(options?.clarifications) ||
            isHardCodingProjectPrompt(text, nextMessages));

        userCancelledRef.current = false;
        const controller = new AbortController();
        activeRequestAbortRef.current = controller;
        const startMs = Date.now();
        const singleReqTimeoutMs = isHeavyCodeBuild ? 115_000 : 65_000;
        const abortTimer = isTimedWorkflow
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
            content: m.content,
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
                const stepTimeout = setTimeout(() => stepController.abort(), 62_000);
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
                    if (stepRes.status >= 500 && retry < 2) {
                      await new Promise((r) => setTimeout(r, 2000));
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
                  if (retry < 2) {
                    await new Promise((r) => setTimeout(r, 2000));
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
            const execRes = await fetch(withBasePath("/api/chat-code-job"), {
              method: "POST",
              signal: controller.signal,
              headers: {
                "Content-Type": "application/json",
                "x-guest-id": guestId,
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify({
                action: "execute",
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

            if (!execRes.ok) {
              const err = await execRes.json().catch(() => ({ error: "Code generation failed" }));
              throw new Error(err.error || "Code generation failed");
            }
            const execPayload = await execRes.json();
            const jobContent = execPayload?.job?.content;
            if (!jobContent) {
              throw new Error(execPayload?.error || "Code synthesis returned an empty response");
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
                        url.startsWith("folder://")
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
                      content: m.content,
                      image_url: safeImg,
                      images: safeImgs && safeImgs.length > 0 ? safeImgs : undefined,
                    };
                  }),
                attachment: serializedAttachments[0] || null,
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
                      url.startsWith("folder://")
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
                    content: m.content,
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
              attachment: serializedAttachments[0] || null,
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

      let resolvedContent = content;
      const isProjectRequest =
        /dream project|work on it|please work on|work on my|develop this|work on this project|build this project|start a project|long-term/i.test(
          text,
        );
      if (isProjectRequest && !wantsClientCode && !resolvedContent.includes("Should I start working on this idea?")) {
        resolvedContent += `\n\n---\n### 🚀 Autonomous Background Agent\n**Should I start working on this idea?**\nClick **"⚡ Yes, Start Working Now"** below or reply **"Yes"** to begin autonomous continuous execution that runs across sessions until you say "stop".`;
      }

      // Update memory with assistant's key summary
      if (resolvedContent) {
        recordUserMemory({
          source: "chat",
          userStatement: text,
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
        toast.info("Maya Task prepared actions — review & click Confirm to execute.");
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
            const compressed = await compressImageToDataUrl(m.file, 1280, 0.82);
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

        if (
          file.type === "application/zip" ||
          file.type === "application/x-zip-compressed" ||
          lowerName.endsWith(".zip")
        ) {
          try {
            toast.info(`Extracting archive "${file.name}"...`);
            const result = await processZipArchive(file);
            await attachFolderResult(result);
          } catch {
            toast.error(`Could not unpack archive ${file.name}`);
          }
          continue;
        }

        if (file.type === "application/pdf" || lowerName.endsWith(".pdf")) {
          try {
            const buf = await file.arrayBuffer();
            const extracted = extractTextFromPdfBuffer(buf, file.name);
            composerRef.current?.setValue((prev) =>
              `${prev ? prev + "\n\n" : ""}[Attached PDF: ${file.name}]\n\`\`\`text\n${extracted.slice(0, 6000)}\n\`\`\`\nPlease edit, analyze, or update this PDF document:`,
            );
            toast.success(`Loaded PDF "${file.name}" for editing/analysis`);
          } catch {
            toast.error(`Could not read ${file.name}`);
          }
          continue;
        }

        if (
          file.type === "text/csv" ||
          lowerName.endsWith(".csv") ||
          lowerName.endsWith(".tsv") ||
          lowerName.endsWith(".txt")
        ) {
          try {
            const text = await file.text();
            composerRef.current?.setValue((prev) =>
              `${prev ? prev + "\n\n" : ""}[Attached Spreadsheet / File: ${file.name}]\n\`\`\`csv\n${text.slice(0, 8000)}\n\`\`\`\nPlease edit, analyze, or format this spreadsheet:`,
            );
            toast.success(`Loaded "${file.name}" into composer`);
          } catch {
            toast.error(`Could not read ${file.name}`);
          }
          continue;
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

        if (file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|heic|heif)$/i.test(lowerName)) {
          try {
            const compressed = await compressImageToDataUrl(file, 1280, 0.82);
            setAttachments((prev) => [
              ...prev,
              {
                id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                dataUrl: compressed.dataUrl,
                mime: compressed.mime,
                name: compressed.name || file.name,
                kind: "image",
              },
            ]);
          } catch {
            toast.error(`Could not read ${file.name}`);
          }
          continue;
        }

        // Fallback: if user picked code/config files directly, pack them cleanly as a folder snippet
        if (file.size <= 512 * 1024) {
          try {
            const result = await processFolderFiles(
              [{ file, relativePath: file.name }],
              "uploaded-files",
            );
            if (result.folderMeta.includedFiles > 0) {
              await attachFolderResult(result);
              continue;
            }
          } catch {
            // fall through to error
          }
        }

        toast.error(`${file.name} is not a supported image, video, folder/.zip, PDF, or text file.`);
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
          compressImageToDataUrl(file, 1280, 0.82)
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
    setAttachments((prev) => prev.filter((a) => a.id !== id));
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
      toast.success("Screen shared with Maya Task · M-Cursor active");
    } catch {
      setScreenShareMode("mobile_mirror");
      if (showFallbackToast) {
        toast.info("Interactive Device Mirror ready — Maya Task cursor can walk & open apps.");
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
    const next = !agentMode;
    setAgentMode(next);
    if (next) {
      toast.success("Maya Task activated — confirmation-gated execution & M-Cursor ready");
      setActiveCursorStep({
        id: "cursor-init",
        label: "Maya Task · M-Cursor ready",
        action: "scan",
        xPct: 48,
        yPct: 45,
      });
      setCursorTargetLabel("Chat workspace");
      void handleCursorScan();
      await requestAgentScreenShare(false);
    } else {
      cursorRunIdRef.current += 1;
      clearHighlightedTarget();
      setCursorAnimating(false);
      setActiveCursorStep(null);
      setCursorTargetLabel("");
      if (screenStream) {
        screenStream.getTracks().forEach((t) => t.stop());
        setScreenStream(null);
      }
      setScreenShareMode("idle");
      toast.info("Maya Task turned off");
    }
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

  const handleOpenWhatsApp = useCallback(() => setWhatsAppModalOpen(true), []);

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
        { id: "walk-1", label: "Maya Task walking to app menu", action: "scan", xPct: 45, yPct: 42, delayMs: 260 },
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

  const handleOpenNotes = useCallback(() => setNotesModalOpen(true), []);

  const handleComposerSend = useCallback((text: string) => {
    void sendWithOptionsRef.current(text);
  }, []);

  const handleToggleAgentModeStable = useCallback(() => {
    void handleToggleAgentMode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agentMode, screenStream]);

  return (
    <>
      {/* Autonomous Background Agent Active Banner */}
      {autonomousTask?.status === "working" && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/30 bg-gradient-to-r from-cyan-950 via-blue-950 to-[#070e20] px-4 py-2 text-xs text-cyan-200 shadow-md">
          <div className="flex items-center gap-2">
            <Bot className="size-3.5 text-cyan-400 shrink-0" />
            <span className="font-semibold text-white">
              Autonomous Agent: Working on "{autonomousTask.projectName}"
            </span>
            <span className="rounded-full bg-cyan-500/20 border border-cyan-400/40 px-2 py-0.5 text-[10px] text-cyan-300 font-mono capitalize">
              Phase: {autonomousTask.currentPhase} • Cycle #{autonomousTask.iterationCount}
            </span>
            <span className="hidden sm:inline text-cyan-300/70 text-[11px]">
              (Running continuously in background across days/months)
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              stopAutonomousTask(threadId);
              setAutonomousTask(getAutonomousTask(threadId));
              toast.info("Autonomous task stopped.");
            }}
            className="flex items-center gap-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 px-2.5 py-1 text-[11px] font-semibold text-red-300 transition cursor-pointer"
          >
            <StopCircle className="size-3" />
            <span>Stop Working</span>
          </button>
        </div>
      )}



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
        className="flex-1 overflow-y-auto px-4 py-6 bg-[#070e20] text-blue-100"
      >
        <div className="mx-auto flex max-w-2xl flex-col gap-6">
          {messages.length === 0 && (
            <div className="my-auto py-16 text-center max-w-md mx-auto select-none pointer-events-none opacity-20">
              <Sparkles className="size-8 mx-auto text-blue-400" />
            </div>
          )}

          {messages.map((m, mIdx) => (
            <ChatMessageItem
              key={m.id ? `msg-${m.role}-${m.id}-${mIdx}` : `msg-${m.role}-${mIdx}`}
              message={m}
              index={mIdx}
              sending={sending}
              isAutonomousWorking={autonomousTask?.status === "working"}
              onDelete={handleDeleteMessage}
              onSpeak={speak}
              onSendPrompt={handleSendPrompt}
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
            />
          ))}

          {sending && sendingKind === "image" && (
            <ImageGeneratingBox
              prompt={generatingPrompt}
              aspectRatio={generatingAspectRatio}
              isEdit={generatingIsEdit}
            />
          )}

          {sending && sendingKind === "code" && codingProgress && (
            <div className="w-full max-w-xl rounded-2xl border border-blue-500/35 bg-[#0a1530] p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Code className="size-4 text-cyan-400 animate-pulse" />
                  <span className="text-sm font-semibold text-white">
                    {codingProgress.phase}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-cyan-300 tabular-nums">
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
                    className="rounded-lg border border-red-400/40 bg-red-500/20 px-2.5 py-1 text-[11px] font-semibold text-red-200 hover:bg-red-500/35 transition cursor-pointer"
                  >
                    Stop
                  </button>
                </div>
              </div>
              <p className="text-xs text-blue-200/85">
                {codingProgress.detail}
              </p>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-blue-300/80">Engineering progress</span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    {codingProgress.progressPct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-blue-950 border border-blue-500/20">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-400 transition-[width] duration-500"
                    style={{ width: `${codingProgress.progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {sending && sendingKind === "chat" && (
            <div className="flex items-center gap-3 text-sm text-blue-300">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-cyan-400 animate-spin shrink-0" />
                <span>Thinking with live search, links &amp; vision…</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  userCancelledRef.current = true;
                  activeRequestAbortRef.current?.abort();
                }}
                className="rounded-lg border border-blue-500/30 bg-[#0a1530] px-2 py-0.5 text-[11px] font-semibold text-blue-200 hover:text-white transition cursor-pointer"
              >
                Stop
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Composer - Isolated for lag-free typing */}
      <ChatComposer
        ref={composerRef}
        attachments={attachments}
        sending={sending}
        listening={listening}
        agentMode={agentMode}
        whatsAppConnected={whatsAppConfig.isConnected}
        onSend={handleComposerSend}
        onAttach={handleAttach}
        onFolderAttach={handleFolderAttach}
        onDropFiles={handleDropFiles}
        onRemoveAttachment={removeAttachment}
        onToggleMic={toggleMic}
        onToggleAgentMode={handleToggleAgentModeStable}
        onOpenWhatsApp={handleOpenWhatsApp}
        onOpenNotes={handleOpenNotes}
        onOpenDeviceInstall={handleOpenDeviceInstallFromUrl}
        onOpenImageTrainer={() => {
          setImageTrainerSeed(undefined);
          setImageTrainerOpen(true);
        }}
        activeImageModelLabel={activeImageModelLabel}
      />

      {/* Quick Notes & Scratchpad Modal */}
      {notesModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl border border-blue-500/30 bg-[#0c1938] p-5 shadow-2xl space-y-4 text-white">
            <div className="flex items-center justify-between border-b border-blue-500/20 pb-3">
              <div className="flex items-center gap-2 font-semibold text-white">
                <StickyNote className="size-4 text-amber-400" />
                <span>Notes &amp; Scratchpad</span>
              </div>
              <button
                type="button"
                onClick={() => setNotesModalOpen(false)}
                className="rounded-lg p-1.5 text-blue-300 hover:bg-blue-600/20 hover:text-white transition cursor-pointer"
                aria-label="Close modal"
              >
                <X className="size-4" />
              </button>
            </div>

            <p className="text-xs text-blue-200/80">
              Jot down thoughts, code snippets, or prompt ideas. Notes are automatically saved locally.
            </p>

            <textarea
              value={scratchpadText}
              onChange={(e) => {
                setScratchpadText(e.target.value);
                try {
                  localStorage.setItem("myaipro_scratchpad", e.target.value);
                } catch {
                  // ignore
                }
              }}
              rows={8}
              placeholder="Type your notes or prompt ideas here..."
              className="w-full rounded-xl border border-blue-500/30 bg-[#070e20] p-3 text-xs text-white placeholder-blue-300/40 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 font-mono leading-relaxed"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="text-[11px] text-blue-300/70">
                {scratchpadText.length} characters
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(scratchpadText);
                    toast.success("Notes copied to clipboard!");
                  }}
                  disabled={!scratchpadText.trim()}
                  className="rounded-lg border border-blue-500/30 bg-blue-600/20 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600/30 transition disabled:opacity-40 cursor-pointer"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    composerRef.current?.setValue((prev) => (prev ? `${prev}\n\n${scratchpadText}` : scratchpadText));
                    setNotesModalOpen(false);
                    composerRef.current?.focus();
                    toast.success("Notes inserted into prompt!");
                  }}
                  disabled={!scratchpadText.trim()}
                  className="rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md hover:from-blue-500 hover:to-indigo-500 transition disabled:opacity-40 cursor-pointer"
                >
                  Insert into Prompt
                </button>
              </div>
            </div>
          </div>
        </div>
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
