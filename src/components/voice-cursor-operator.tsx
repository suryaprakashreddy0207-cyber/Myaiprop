import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowUp,
  Atom,
  AudioLines,
  Camera,
  Cast,
  Check,
  ChevronDown,
  ChevronUp,
  Equal,
  FileText,
  FolderKanban,
  History,
  ImagePlus,
  Keyboard,
  Layers,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  Monitor,
  MonitorUp,
  MoreHorizontal,
  MousePointer2,
  Paperclip,
  Pause,
  PhoneOff,
  Play,
  Plug,
  Plus,
  Presentation,
  RotateCcw,
  Send,
  Settings,
  SlidersHorizontal,
  Square,
  SwitchCamera,
  Trash2,
  Video,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AstraVoiceOrb } from "@/components/astra-voice-orb";
import { MyGenLinuxDesktop } from "@/components/mygen-linux-desktop";
import { onAuthStateChanged } from "firebase/auth";
import { toast } from "sonner";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { withBasePath } from "@/lib/base-path";
import { isAbortError } from "@/lib/error-capture";
import {
  appendVoiceMemoryExchange,
  clearVoiceMemory,
  loadLocalVoiceMemory,
  loadVoiceMemory,
  type VoiceMemorySnapshot,
} from "@/lib/voice-memory";
import type {
  ScreenElementHint,
  VoiceAttachmentPayload,
  VoiceCursorPlanResult,
} from "@/routes/api/voice-cursor-plan";

type VoiceAttachment = VoiceAttachmentPayload & {
  id: string;
  kind: "image" | "file";
  previewUrl?: string;
};

type OperatorPhase =
  | "listening"
  | "thinking"
  | "acting"
  | "typing"
  | "speaking"
  | "autonomous"
  | "muted";

type CursorMode = "pointer" | "typing" | "clicking";

type SkydiveMission = {
  goal: string;
  startedAt: number;
  targetHours: number;
  cycleCount: number;
  currentMilestone: string;
  completedSteps: string[];
  paused: boolean;
};

const MISSION_STORAGE_KEY = "mygen_skydive_mission_v1";

const VOICE_ONBOARDED_KEY = "myai_voice_onboarded_v1";
const VOICE_PERSONA_KEY = "myai_voice_persona_id";

const MYCROFT_TTS_PERSONAS = [
  { id: "alan", name: "Alan", style: "British Classic" },
  { id: "apope", name: "Apope", style: "Warm Studio" },
  { id: "kusal", name: "Kusal", style: "Clear Neutral" },
  { id: "ljs", name: "LJSpeech", style: "Soft & Bright" },
] as const;

type VoiceCursorContextValue = {
  active: boolean;
  phase: OperatorPhase;
  activate: () => void;
  deactivate: () => void;
  toggle: () => void;
  runCommand: (commandText: string) => void;
};

const VoiceCursorContext = createContext<VoiceCursorContextValue>({
  active: false,
  phase: "listening",
  activate: () => {},
  deactivate: () => {},
  toggle: () => {},
  runCommand: () => {},
});

export function useVoiceCursor() {
  return useContext(VoiceCursorContext);
}

const KNOWN_INTERNAL_ROUTES: Array<{
  keywords: RegExp;
  route: string;
  label: string;
}> = [
  { keywords: /\b(chat|assistant|messages?)\b/i, route: "/chat/default", label: "Chat" },
  {
    keywords: /\b(build|builder|no[\s-]?code|code\s+studio|app\s+builder)\b/i,
    route: "/build",
    label: "Builder",
  },
  {
    keywords: /\b(slides?|presentations?|deck|ppt)\b/i,
    route: "/presentations",
    label: "Presentations",
  },
  {
    keywords: /\b(projects?|workspace)\b/i,
    route: "/projects",
    label: "Projects",
  },
  { keywords: /\b(research|deep\s+research)\b/i, route: "/chat/default", label: "AI Chat (Deep Research)" },
  { keywords: /\b(imagination|video|videos|studio)\b/i, route: "/imagination", label: "Imagination" },
  { keywords: /\b(plugins?|connectors?|extensions?)\b/i, route: "/plugins", label: "Plugins" },
  { keywords: /\b(download|install\s+app)\b/i, route: "/download", label: "Download" },
];

const KNOWN_EXTERNAL_URLS: Record<string, { url: string; label: string }> = {
  youtube: { url: "https://www.youtube.com", label: "YouTube" },
  gmail: { url: "https://mail.google.com", label: "Gmail" },
  mail: { url: "https://mail.google.com", label: "Gmail" },
  google: { url: "https://www.google.com", label: "Google" },
  github: { url: "https://github.com", label: "GitHub" },
  maps: { url: "https://maps.google.com", label: "Google Maps" },
  spotify: { url: "https://open.spotify.com", label: "Spotify" },
  drive: { url: "https://drive.google.com", label: "Google Drive" },
  sheets: { url: "https://sheets.google.com", label: "Google Sheets" },
  docs: { url: "https://docs.google.com", label: "Google Docs" },
  calendar: { url: "https://calendar.google.com", label: "Google Calendar" },
  whatsapp: { url: "https://web.whatsapp.com", label: "WhatsApp" },
  chatgpt: { url: "https://chatgpt.com", label: "ChatGPT" },
  canva: { url: "https://www.canva.com", label: "Canva" },
};

type MicroSoundKind =
  | "activate"
  | "deactivate"
  | "command"
  | "click"
  | "type"
  | "error";

function formatElapsedHms(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function VoiceCursorOperatorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const [active, setActive] = useState(false);
  const [uiMode, setUiMode] = useState<"voice" | "cursor">("voice");
  const [phase, setPhase] = useState<OperatorPhase>("listening");
  const [micMuted, setMicMuted] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [assistantReply, setAssistantReply] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [statusText, setStatusText] = useState(
    "Listening… say something",
  );
  const [sessionTurns, setSessionTurns] = useState<
    Array<{
      id: string;
      role: "user" | "assistant";
      text: string;
      attachments?: Array<{ id: string; name: string; kind: "image" | "file"; previewUrl?: string }>;
    }>
  >([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const [mediaMenuOpen, setMediaMenuOpen] = useState(false);
  const [sectionsMenuOpen, setSectionsMenuOpen] = useState(false);
  const [voicePickerOpen, setVoicePickerOpen] = useState(false);
  const [mediaMode, setMediaMode] = useState<"none" | "camera" | "screen">("none");
  const [cameraFacing, setCameraFacing] = useState<"environment" | "user">("environment");
  const [screenPromptOpen, setScreenPromptOpen] = useState(false);
  const [screenShareScope, setScreenShareScope] = useState<"entire" | "app">("entire");
  const [screenScopeMenuOpen, setScreenScopeMenuOpen] = useState(false);
  const [cursorChoiceOpen, setCursorChoiceOpen] = useState(false);
  const [win11Open, setWin11Open] = useState(false);
  const [composerText, setComposerText] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<VoiceAttachment[]>([]);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [cursorPos, setCursorPos] = useState({ xPct: 50, yPct: 48 });
  const [cursorMode, setCursorMode] = useState<CursorMode>("pointer");
  const [cursorLabel, setCursorLabel] = useState("");
  const [clickBurstKey, setClickBurstKey] = useState(0);
  const [waveBars, setWaveBars] = useState<number[]>([0.2, 0.35, 0.5, 0.3, 0.2]);
  const [quickCommandOpen, setQuickCommandOpen] = useState(false);
  const [quickCommandText, setQuickCommandText] = useState("");
  const [voicePersona, setVoicePersona] = useState<{ id: string; name: string }>(() => {
    if (typeof window === "undefined") return { id: "alan", name: "Alan" };
    try {
      const savedId = localStorage.getItem(VOICE_PERSONA_KEY);
      const match = MYCROFT_TTS_PERSONAS.find((p) => p.id === savedId);
      return match ? { id: match.id, name: match.name } : { id: "alan", name: "Alan" };
    } catch {
      return { id: "alan", name: "Alan" };
    }
  });
  const [selectedModel, setSelectedModel] = useState<"myai" | "terra">(() => {
    if (typeof window === "undefined") return "myai";
    try {
      return localStorage.getItem("myai_voice_model") === "terra" ? "terra" : "myai";
    } catch {
      return "myai";
    }
  });
  const [autoListen, setAutoListen] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return localStorage.getItem("myai_voice_auto_listen") !== "false";
    } catch {
      return true;
    }
  });
  const [voiceProviderLabel, setVoiceProviderLabel] = useState("Mycroft TTS");
  const activeModelLabel = selectedModel === "terra" ? "MyGen 2.0 Terra" : "MyGen 1.1";

  // Persistent friendly partner memory
  const [memorySnapshot, setMemorySnapshot] = useState<VoiceMemorySnapshot>(() =>
    loadLocalVoiceMemory(),
  );
  const [memoryOpen, setMemoryOpen] = useState(false);

  // Skydive Autonomous 5-10h Mission State
  const [mission, setMission] = useState<SkydiveMission | null>(null);
  const [missionExpanded, setMissionExpanded] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  const missionRef = useRef<SkydiveMission | null>(null);
  const memoryRef = useRef<VoiceMemorySnapshot>(memorySnapshot);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const lastAssistantTurnRef = useRef("");
  const srGotResultRef = useRef(false);
  const srSilentSessionRef = useRef(false);
  const speechEnergySinceRef = useRef<number | null>(null);
  const pendingAttachmentsRef = useRef<VoiceAttachment[]>([]);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const mediaModeRef = useRef<"none" | "camera" | "screen">("none");
  const cameraFacingRef = useRef<"environment" | "user">("environment");
  const liveWatchTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const liveFirstFrameTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const livePrevSigRef = useRef<number[] | null>(null);
  const liveWatchInFlightRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioLevelRef = useRef(0);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const vadActiveRef = useRef(false);
  const activeRef = useRef(false);
  const micMutedRef = useRef(false);
  const soundEnabledRef = useRef(true);
  const isSpeakingRef = useRef(false);
  const greetingPlayingRef = useRef(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [voiceError, setVoiceError] = useState<{ message: string; retryText: string } | null>(null);
  const speakingGuardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const unlockedAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeBufferSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const speechPlaybackUrlRef = useRef<string | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const ttsCacheRef = useRef<
    Map<string, { b64: string; mime: string; providerLabel: string }>
  >(new Map());
  const voicePersonaRef = useRef(voicePersona);
  const selectedModelRef = useRef<"myai" | "terra">(selectedModel);
  const autoListenRef = useRef<boolean>(autoListen);
  const srFailCountRef = useRef(0);
  const busyRunningRef = useRef(false);
  const loopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingTranscriptRef = useRef("");
  const lastDispatchedRef = useRef<{ text: string; at: number }>({ text: "", at: 0 });
  const planFetchAbortRef = useRef<AbortController | null>(null);
  const highlightedElRef = useRef<{
    el: HTMLElement;
    outline: string;
    outlineOffset: string;
  } | null>(null);
  const abortRunRef = useRef(0);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    memoryRef.current = memorySnapshot;
  }, [memorySnapshot]);

  useEffect(() => {
    pendingAttachmentsRef.current = pendingAttachments;
  }, [pendingAttachments]);

  useEffect(() => {
    mediaModeRef.current = mediaMode;
  }, [mediaMode]);

  useEffect(() => {
    cameraFacingRef.current = cameraFacing;
  }, [cameraFacing]);

  const stopMediaShare = useCallback(() => {
    if (liveWatchTimerRef.current) {
      clearInterval(liveWatchTimerRef.current);
      liveWatchTimerRef.current = null;
    }
    if (liveFirstFrameTimerRef.current) {
      clearTimeout(liveFirstFrameTimerRef.current);
      liveFirstFrameTimerRef.current = null;
    }
    livePrevSigRef.current = null;
    liveWatchInFlightRef.current = false;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.onended = null;
          track.stop();
        } catch {
          // ignore
        }
      });
      mediaStreamRef.current = null;
    }
    if (previewVideoRef.current) {
      try {
        previewVideoRef.current.pause();
        previewVideoRef.current.srcObject = null;
      } catch {
        // ignore
      }
    }
    mediaModeRef.current = "none";
    setMediaMode("none");
    setScreenPromptOpen(false);
    setScreenScopeMenuOpen(false);
  }, []);

  const attachStreamToPreview = useCallback((stream: MediaStream) => {
    const el = previewVideoRef.current;
    if (!el) return;
    try {
      el.muted = true;
      el.playsInline = true;
      el.setAttribute("playsinline", "true");
      el.setAttribute("webkit-playsinline", "true");
      if (el.srcObject !== stream) {
        el.srcObject = stream;
      }
      const tryPlay = () => {
        void el.play().catch(() => {});
      };
      el.onloadedmetadata = tryPlay;
      tryPlay();
    } catch {
      // ignore
    }
  }, []);

  const setPreviewVideoNode = useCallback(
    (node: HTMLVideoElement | null) => {
      previewVideoRef.current = node;
      if (node && mediaStreamRef.current) {
        attachStreamToPreview(mediaStreamRef.current);
      }
    },
    [attachStreamToPreview],
  );

  useEffect(() => {
    if (mediaMode !== "none" && mediaStreamRef.current && previewVideoRef.current) {
      attachStreamToPreview(mediaStreamRef.current);
    }
  }, [mediaMode, attachStreamToPreview]);

  const startCameraShare = useCallback(
    async (facing: "environment" | "user" = "environment") => {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        toast.info("Live camera unavailable in this browser.");
        return;
      }
      setMediaMenuOpen(false);
      setScreenPromptOpen(false);
      setScreenScopeMenuOpen(false);
      livePrevSigRef.current = null;
      // Stop existing tracks before switching cameras so Android releases hardware cleanly
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => {
          try {
            t.onended = null;
            t.stop();
          } catch {
            // ignore
          }
        });
        mediaStreamRef.current = null;
      }

      let stream: MediaStream | null = null;
      const attempts: MediaStreamConstraints[] = [
        { video: { facingMode: facing, width: { ideal: 960 }, height: { ideal: 720 } }, audio: false },
        { video: { facingMode: { ideal: facing } }, audio: false },
        { video: true, audio: false },
      ];
      for (const constraints of attempts) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraints);
          if (stream && stream.getVideoTracks().length > 0) break;
        } catch {
          stream = null;
        }
      }

      if (!stream) {
        toast.error("Camera permission blocked or unavailable.");
        return;
      }

      if (!activeRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      const [videoTrack] = stream.getVideoTracks();
      if (videoTrack) {
        videoTrack.enabled = true;
        videoTrack.onended = () => stopMediaShare();
      }
      mediaStreamRef.current = stream;
      cameraFacingRef.current = facing;
      setCameraFacing(facing);
      mediaModeRef.current = "camera";
      setMediaMode("camera");
      setStatusText("Live camera active — watching");
      requestAnimationFrame(() => attachStreamToPreview(stream!));
    },
    [attachStreamToPreview, stopMediaShare],
  );

  const flipCameraFacing = useCallback(() => {
    const next: "environment" | "user" =
      cameraFacingRef.current === "environment" ? "user" : "environment";
    void startCameraShare(next);
  }, [startCameraShare]);

  const openScreenSharePrompt = useCallback(() => {
    setMediaMenuOpen(false);
    setSettingsOpen(false);
    setMemoryOpen(false);
    setVoiceMenuOpen(false);
    setSectionsMenuOpen(false);
    setScreenScopeMenuOpen(false);
    setScreenPromptOpen(true);
  }, []);

  const confirmStartScreenShare = useCallback(async () => {
    setScreenPromptOpen(false);
    setScreenScopeMenuOpen(false);
    const md = typeof navigator !== "undefined" ? navigator.mediaDevices : undefined;
    if (!md || typeof md.getDisplayMedia !== "function") {
      toast.error("Screen sharing isn't supported in this browser.");
      return;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => {
        try {
          t.onended = null;
          t.stop();
        } catch {
          // ignore
        }
      });
      mediaStreamRef.current = null;
    }

    let stream: MediaStream | null = null;
    try {
      stream = await md.getDisplayMedia({
        video: {
          displaySurface: screenShareScope === "entire" ? "monitor" : "window",
          frameRate: { ideal: 15, max: 30 },
        } as MediaTrackConstraints,
        audio: false,
      });
    } catch (err: any) {
      const name = String(err?.name || "");
      if (name === "NotAllowedError" || name === "AbortError") {
        return;
      }
      try {
        stream = await md.getDisplayMedia({ video: true, audio: false });
      } catch (err2: any) {
        const name2 = String(err2?.name || "");
        if (name2 !== "NotAllowedError" && name2 !== "AbortError") {
          toast.error("Couldn't start screen sharing.");
        }
        return;
      }
    }

    if (!stream) return;
    if (!activeRef.current) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    const [videoTrack] = stream.getVideoTracks();
    if (videoTrack) {
      videoTrack.enabled = true;
      videoTrack.onended = () => stopMediaShare();
    }
    mediaStreamRef.current = stream;
    mediaModeRef.current = "screen";
    setMediaMode("screen");
    setStatusText("Sharing screen — ask anything");
    requestAnimationFrame(() => attachStreamToPreview(stream!));
  }, [attachStreamToPreview, screenShareScope, stopMediaShare]);

  const captureLiveVideoFrame = useCallback((): VoiceAttachment | null => {
    const video = previewVideoRef.current;
    if (!video || mediaModeRef.current === "none" || video.videoWidth < 16 || video.videoHeight < 16) {
      return null;
    }
    try {
      const maxDim = 640;
      let w = video.videoWidth;
      let h = video.videoHeight;
      if (w > h && w > maxDim) {
        h = Math.round((h * maxDim) / w);
        w = maxDim;
      } else if (h > maxDim) {
        w = Math.round((w * maxDim) / h);
        h = maxDim;
      }
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, w);
      canvas.height = Math.max(1, h);
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.68);
      const isScreen = mediaModeRef.current === "screen";
      return {
        id: `frame-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: isScreen ? "screen-share.jpg" : `${cameraFacingRef.current}-camera.jpg`,
        mimeType: "image/jpeg",
        kind: "image",
        dataUrl,
        previewUrl: dataUrl,
      };
    } catch {
      return null;
    }
  }, []);

  const computeVideoFrameSignature = useCallback((): number[] | null => {
    const video = previewVideoRef.current;
    if (!video || video.videoWidth < 16 || video.videoHeight < 16) return null;
    try {
      const cw = 16;
      const ch = 12;
      const canvas = document.createElement("canvas");
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(video, 0, 0, cw, ch);
      const data = ctx.getImageData(0, 0, cw, ch).data;
      const sig: number[] = [];
      for (let i = 0; i < data.length; i += 4) {
        sig.push((data[i] + data[i + 1] + data[i + 2]) / 3);
      }
      return sig;
    } catch {
      return null;
    }
  }, []);

  const compressImageToDataUrl = useCallback(async (file: File): Promise<string> => {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read image"));
      reader.onload = () => {
        const rawUrl = typeof reader.result === "string" ? reader.result : "";
        if (!rawUrl) {
          reject(new Error("Empty image data"));
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(rawUrl);
        img.onload = () => {
          try {
            const maxDim = 1024;
            let { width, height } = img;
            if (width <= maxDim && height <= maxDim && file.size <= 350_000) {
              resolve(rawUrl);
              return;
            }
            if (width > height && width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, width);
            canvas.height = Math.max(1, height);
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              resolve(rawUrl);
              return;
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/jpeg", 0.8));
          } catch {
            resolve(rawUrl);
          }
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const processSelectedFiles = useCallback(
    async (files: FileList | File[]) => {
      const incoming = Array.from(files || []);
      if (incoming.length === 0) return;

      const remaining = Math.max(0, 4 - pendingAttachmentsRef.current.length);
      if (remaining === 0) {
        toast.info("You can attach up to 4 items at once.");
        return;
      }

      const toProcess = incoming.slice(0, remaining);
      const nextItems: VoiceAttachment[] = [];

      for (const file of toProcess) {
        const mime = (file.type || "").toLowerCase();
        const name = file.name || "attachment";
        const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

        try {
          if (mime.startsWith("image/")) {
            const dataUrl = await compressImageToDataUrl(file);
            nextItems.push({
              id,
              name,
              mimeType: "image/jpeg",
              kind: "image",
              dataUrl,
              previewUrl: dataUrl,
            });
          } else if (
            mime.startsWith("text/") ||
            /\.(txt|md|csv|json|js|ts|tsx|py|html|css|xml|yaml|yml)$/i.test(name)
          ) {
            const textContent = (await file.text()).slice(0, 12_000);
            nextItems.push({
              id,
              name,
              mimeType: mime || "text/plain",
              kind: "file",
              textContent,
            });
          } else if (file.size <= 4 * 1024 * 1024) {
            const dataUrl = await new Promise<string>((resolve, reject) => {
              const r = new FileReader();
              r.onerror = () => reject(new Error("Read error"));
              r.onload = () => resolve(typeof r.result === "string" ? r.result : "");
              r.readAsDataURL(file);
            });
            if (dataUrl) {
              nextItems.push({
                id,
                name,
                mimeType: mime || "application/octet-stream",
                kind: "file",
                dataUrl,
              });
            }
          } else {
            toast.info(`${name} is over 4 MB — pick a smaller file.`);
          }
        } catch {
          toast.error(`Could not attach ${name}`);
        }
      }

      if (nextItems.length > 0) {
        setPendingAttachments((prev) => [...prev, ...nextItems].slice(0, 4));
      }
    },
    [compressImageToDataUrl],
  );

  const removePendingAttachment = useCallback((id: string) => {
    setPendingAttachments((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Hydrate voice chat history & remembered facts from localStorage + Firestore
  useEffect(() => {
    let cancelled = false;
    const syncMemory = () => {
      void loadVoiceMemory()
        .then((snap) => {
          if (cancelled) return;
          memoryRef.current = snap;
          setMemorySnapshot(snap);
        })
        .catch(() => {});
    };
    syncMemory();
    const unsub = onAuthStateChanged(auth, () => {
      syncMemory();
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  useEffect(() => {
    voicePersonaRef.current = voicePersona;
  }, [voicePersona]);
  useEffect(() => {
    selectedModelRef.current = selectedModel;
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("myai_voice_model", selectedModel);
      } catch {
        // ignore storage quota
      }
    }
  }, [selectedModel]);
  useEffect(() => {
    autoListenRef.current = autoListen;
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("myai_voice_auto_listen", String(autoListen));
      } catch {
        // ignore storage quota
      }
    }
  }, [autoListen]);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  useEffect(() => {
    micMutedRef.current = micMuted;
  }, [micMuted]);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);
  useEffect(() => {
    missionRef.current = mission;
    if (typeof window !== "undefined") {
      try {
        if (mission) {
          localStorage.setItem(MISSION_STORAGE_KEY, JSON.stringify(mission));
        } else {
          localStorage.removeItem(MISSION_STORAGE_KEY);
        }
      } catch {
        // ignore storage quota
      }
    }
  }, [mission]);

  // Live 1s timer while an autonomous Skydive mission is running
  useEffect(() => {
    if (!mission) {
      setElapsedMs(0);
      return;
    }
    setElapsedMs(Date.now() - mission.startedAt);
    const id = window.setInterval(() => {
      const m = missionRef.current;
      if (!m) return;
      setElapsedMs(Date.now() - m.startedAt);
    }, 1000);
    return () => window.clearInterval(id);
  }, [mission]);

  const ensureAudioCtx = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      audioCtxRef.current = new AC();
    }
    if (audioCtxRef.current.state === "suspended") {
      void audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const unlockAudioPlayback = useCallback(() => {
    if (typeof window === "undefined") return;
    const ctx = ensureAudioCtx();
    if (ctx) {
      try {
        if (ctx.state === "suspended") {
          void ctx.resume().catch(() => {});
        }
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // ignore unlock failure
      }
    }

    if (!unlockedAudioRef.current) {
      try {
        const el = new Audio();
        el.preload = "auto";
        el.setAttribute("playsinline", "true");
        unlockedAudioRef.current = el;
      } catch {
        // ignore
      }
    }
    if (unlockedAudioRef.current && unlockedAudioRef.current.paused) {
      try {
        unlockedAudioRef.current.src =
          "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
        unlockedAudioRef.current.volume = 0.001;
        void unlockedAudioRef.current.play().catch(() => {});
      } catch {
        // ignore
      }
    }

    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // ignore
      }
    }
  }, [ensureAudioCtx]);

  const playMicroSound = useCallback(
    (kind: MicroSoundKind) => {
      if (!soundEnabledRef.current) return;
      const ctx = ensureAudioCtx();
      if (!ctx) return;

      try {
        const now = ctx.currentTime;
        const playTone = (
          freqStart: number,
          freqEnd: number,
          startOffset: number,
          dur: number,
          peakGain: number,
          type: OscillatorType = "sine",
        ) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freqStart, now + startOffset);
          osc.frequency.exponentialRampToValueAtTime(
            Math.max(40, freqEnd),
            now + startOffset + dur,
          );
          gain.gain.setValueAtTime(0.0001, now + startOffset);
          gain.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.005);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + startOffset);
          osc.stop(now + startOffset + dur + 0.01);
        };

        if (kind === "activate") {
          playTone(523.25, 659.25, 0, 0.12, 0.055, "sine");
          playTone(783.99, 1046.5, 0.07, 0.18, 0.05, "triangle");
        } else if (kind === "deactivate") {
          playTone(659.25, 523.25, 0, 0.1, 0.045, "sine");
          playTone(440, 329.63, 0.06, 0.15, 0.035, "sine");
        } else if (kind === "command") {
          playTone(740, 987.77, 0, 0.09, 0.04, "sine");
        } else if (kind === "click") {
          playTone(1150, 380, 0, 0.024, 0.04, "triangle");
        } else if (kind === "type") {
          const jitter = 640 + Math.random() * 190;
          playTone(jitter, jitter * 0.72, 0, 0.014, 0.015, "triangle");
        } else if (kind === "error") {
          playTone(220, 170, 0, 0.1, 0.035, "sine");
        }
      } catch {
        // ignore Web Audio failure
      }
    },
    [ensureAudioCtx],
  );

  const stopActiveSpeech = useCallback(() => {
    if (speakingGuardTimerRef.current) {
      clearTimeout(speakingGuardTimerRef.current);
      speakingGuardTimerRef.current = null;
    }
    try {
      ttsAbortRef.current?.abort();
    } catch {
      // ignore
    }
    ttsAbortRef.current = null;
    if (activeBufferSourceRef.current) {
      try {
        activeBufferSourceRef.current.onended = null;
        activeBufferSourceRef.current.stop();
        activeBufferSourceRef.current.disconnect();
      } catch {
        // ignore
      }
      activeBufferSourceRef.current = null;
    }
    if (ttsAudioRef.current) {
      try {
        ttsAudioRef.current.onended = null;
        ttsAudioRef.current.onerror = null;
        ttsAudioRef.current.pause();
      } catch {
        // ignore
      }
      ttsAudioRef.current = null;
    }
    if (speechPlaybackUrlRef.current) {
      try {
        URL.revokeObjectURL(speechPlaybackUrlRef.current);
      } catch {
        // ignore
      }
      speechPlaybackUrlRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    isSpeakingRef.current = false;
  }, []);

  const speakShort = useCallback(
    (text: string) => {
      const clean = text.trim().slice(0, 460);
      if (!clean) return;
      setAssistantReply(clean);
      if (lastAssistantTurnRef.current !== clean) {
        lastAssistantTurnRef.current = clean;
        setSessionTurns((prev) => [
          ...prev.slice(-39),
          {
            id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: "assistant",
            text: clean,
          },
        ]);
      }
      if (!soundEnabledRef.current || typeof window === "undefined") return;

      stopActiveSpeech();
      isSpeakingRef.current = true;
      setPhase("speaking");

      const finishSpeech = () => {
        if (speakingGuardTimerRef.current) {
          clearTimeout(speakingGuardTimerRef.current);
          speakingGuardTimerRef.current = null;
        }
        if (speechPlaybackUrlRef.current) {
          try {
            URL.revokeObjectURL(speechPlaybackUrlRef.current);
          } catch {
            // ignore
          }
          speechPlaybackUrlRef.current = null;
        }
        activeBufferSourceRef.current = null;
        greetingPlayingRef.current = false;
        setTimeout(() => {
          isSpeakingRef.current = false;
        }, 120);
        if (activeRef.current) {
          setPhase(
            missionRef.current && !missionRef.current.paused
              ? "autonomous"
              : micMutedRef.current
                ? "muted"
                : "listening",
          );
          if (!micMutedRef.current && (!missionRef.current || missionRef.current.paused)) {
            setStatusText("Listening — I'm right here, friend");
          }
        }
      };

      const speakWithBrowserFallback = () => {
        if (!("speechSynthesis" in window) || !soundEnabledRef.current) {
          finishSpeech();
          return;
        }
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(clean);
          const voices = window.speechSynthesis.getVoices() || [];
          const preferredVoice =
            voices.find(
              (v) =>
                v.lang?.startsWith("en") &&
                /(natural|google|samantha|aria|jenny|ava|allison|daniel)/i.test(v.name),
            ) || voices.find((v) => v.lang?.startsWith("en"));
          if (preferredVoice) {
            utter.voice = preferredVoice;
          }
          utter.rate = 1.02;
          utter.pitch = 1.02;
          utter.volume = 0.96;
          utter.onend = finishSpeech;
          utter.onerror = finishSpeech;
          speakingGuardTimerRef.current = setTimeout(
            finishSpeech,
            Math.max(4500, clean.length * 90),
          );
          window.speechSynthesis.speak(utter);
        } catch {
          finishSpeech();
        }
      };

      const playDecodedBase64Audio = async (
        b64: string,
        mime: string,
        controller: AbortController,
      ): Promise<boolean> => {
        const binaryStr = atob(b64);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }

        // 1. Primary: Play via gesture-unlocked Web AudioContext (immune to async autoplay blocking)
        const ctx = ensureAudioCtx();
        if (ctx) {
          try {
            if (ctx.state === "suspended") {
              await ctx.resume();
            }
            const decoded = await ctx.decodeAudioData(bytes.buffer.slice(0));
            if (ttsAbortRef.current !== controller || !soundEnabledRef.current) return true;
            const src = ctx.createBufferSource();
            const gain = ctx.createGain();
            gain.gain.value = 0.98;
            src.buffer = decoded;
            src.connect(gain);
            gain.connect(ctx.destination);
            activeBufferSourceRef.current = src;
            src.onended = finishSpeech;
            speakingGuardTimerRef.current = setTimeout(
              finishSpeech,
              Math.max(2500, Math.ceil((decoded.duration + 1.5) * 1000)),
            );
            src.start(0);
            return true;
          } catch {
            // Fall through to pre-unlocked HTMLAudioElement playback
          }
        }

        // 2. Secondary: Persistent pre-unlocked HTMLAudioElement + Blob URL
        try {
          const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mime }));
          speechPlaybackUrlRef.current = blobUrl;
          const audio = unlockedAudioRef.current || new Audio();
          ttsAudioRef.current = audio;
          audio.src = blobUrl;
          audio.volume = 0.96;
          audio.onended = finishSpeech;
          audio.onerror = () => speakWithBrowserFallback();
          speakingGuardTimerRef.current = setTimeout(
            finishSpeech,
            Math.max(6000, clean.length * 100),
          );
          await audio.play();
          return true;
        } catch {
          return false;
        }
      };

      const controller = new AbortController();
      ttsAbortRef.current = controller;
      const cacheKey = `${voicePersonaRef.current.id}::${clean}`;
      const canCache = clean.length <= 140;
      const cachedAudio = canCache ? ttsCacheRef.current.get(cacheKey) : undefined;

      if (cachedAudio) {
        void (async () => {
          setVoiceProviderLabel(cachedAudio.providerLabel);
          const ok = await playDecodedBase64Audio(cachedAudio.b64, cachedAudio.mime, controller);
          if (!ok && ttsAbortRef.current === controller) speakWithBrowserFallback();
        })();
        return;
      }

      const fetchTimeout = setTimeout(() => {
        try {
          controller.abort();
        } catch {
          // ignore
        }
      }, 4500);

      void (async () => {
        try {
          // Self-hosted Mycroft TTS only (no Gemini TTS, no ElevenLabs, no third-party voice APIs)
          const res = await fetch(withBasePath("/api/mycroft-tts"), {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "tts",
              text: clean,
              voiceId: voicePersonaRef.current.id,
            }),
          });
          clearTimeout(fetchTimeout);
          if (ttsAbortRef.current !== controller || !soundEnabledRef.current) return;

          if (res.ok) {
            const payload = (await res.json()) as {
              ok?: boolean;
              audioDataUrl?: string;
              mimeType?: string;
              provider?: string;
            };
            if (payload?.ok && payload.audioDataUrl && soundEnabledRef.current) {
              const providerLabel = "Mycroft TTS";
              setVoiceProviderLabel(providerLabel);

              const commaIdx = payload.audioDataUrl.indexOf(",");
              const b64 = commaIdx !== -1 ? payload.audioDataUrl.slice(commaIdx + 1) : "";
              const mime = payload.mimeType || "audio/wav";

              if (b64) {
                if (canCache) {
                  if (ttsCacheRef.current.size >= 40) {
                    const oldest = ttsCacheRef.current.keys().next().value;
                    if (oldest) ttsCacheRef.current.delete(oldest);
                  }
                  ttsCacheRef.current.set(cacheKey, { b64, mime, providerLabel });
                }
                const ok = await playDecodedBase64Audio(b64, mime, controller);
                if (ok) return;
              }
            }
          }
          speakWithBrowserFallback();
        } catch (err) {
          clearTimeout(fetchTimeout);
          if (!isAbortError(err)) {
            speakWithBrowserFallback();
          } else if (ttsAbortRef.current === controller) {
            speakWithBrowserFallback();
          }
        }
      })();
    },
    [ensureAudioCtx, stopActiveSpeech],
  );

  const clearHighlight = useCallback(() => {
    const prev = highlightedElRef.current;
    if (prev) {
      prev.el.style.outline = prev.outline;
      prev.el.style.outlineOffset = prev.outlineOffset;
      highlightedElRef.current = null;
    }
  }, []);

  const highlightElement = useCallback(
    (el: HTMLElement | null) => {
      clearHighlight();
      if (!el || el === document.body || el === document.documentElement) return;
      highlightedElRef.current = {
        el,
        outline: el.style.outline,
        outlineOffset: el.style.outlineOffset,
      };
      el.style.outline = "2px solid rgba(56, 189, 248, 0.92)";
      el.style.outlineOffset = "2px";
    },
    [clearHighlight],
  );

  const scanVisibleScreenElements = useCallback((): {
    hints: ScreenElementHint[];
    byId: Map<string, HTMLElement>;
    screenSummary: string;
    isAppBusy: boolean;
  } => {
    const byId = new Map<string, HTMLElement>();
    const hints: ScreenElementHint[] = [];
    if (typeof window === "undefined" || typeof document === "undefined") {
      return { hints, byId, screenSummary: "", isAppBusy: false };
    }
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);

    const nodes = document.querySelectorAll<HTMLElement>(
      "button, a[href], [role='button'], [role='tab'], input:not([type='hidden']), textarea, select, [contenteditable='true']",
    );

    let idx = 0;
    let isAppBusy = false;

    for (const el of nodes) {
      if (el.closest("[data-voice-cursor-ui='true']")) continue;
      if (el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true") {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (
        rect.width < 8 ||
        rect.height < 8 ||
        rect.bottom < 0 ||
        rect.top > vh ||
        rect.right < 0 ||
        rect.left > vw
      ) {
        continue;
      }

      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
        continue;
      }

      const isEditable =
        el instanceof HTMLTextAreaElement ||
        (el instanceof HTMLInputElement &&
          !["button", "submit", "reset", "checkbox", "radio", "file"].includes(
            el.type.toLowerCase(),
          )) ||
        el.isContentEditable;

      const rawLabel =
        el.getAttribute("aria-label") ||
        el.getAttribute("title") ||
        (isEditable ? (el as HTMLInputElement).placeholder || "Text input" : "") ||
        el.innerText ||
        el.textContent ||
        "";
      const label = rawLabel.replace(/\s+/g, " ").trim().slice(0, 60);
      if (!label && !isEditable) continue;

      if (/^stop$/i.test(label) || /stop working/i.test(label)) {
        isAppBusy = true;
      }

      const id = `vc-${++idx}`;
      byId.set(id, el);
      hints.push({
        id,
        tag: el.tagName.toLowerCase(),
        role: el.getAttribute("role") || el.tagName.toLowerCase(),
        label: label || (isEditable ? "Input field" : el.tagName.toLowerCase()),
        xPct: Math.min(96, Math.max(4, Math.round(((rect.left + rect.width / 2) / vw) * 100))),
        yPct: Math.min(94, Math.max(6, Math.round(((rect.top + rect.height / 2) / vh) * 100))),
        isEditable,
      });

      if (hints.length >= 45) break;
    }

    const mainText = (document.body?.innerText || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(-1100);

    if (/\b(thinking|generating visual|engineering progress)\b/i.test(mainText.slice(-300))) {
      isAppBusy = true;
    }

    return { hints, byId, screenSummary: mainText, isAppBusy };
  }, []);

  const moveCursorToElement = useCallback(
    async (el: HTMLElement, mode: CursorMode = "pointer", label = "") => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const rect = el.getBoundingClientRect();
      const xPct = Math.min(
        95,
        Math.max(
          5,
          Math.round(((rect.left + Math.min(rect.width * 0.5, rect.width - 10)) / vw) * 100),
        ),
      );
      const yPct = Math.min(
        93,
        Math.max(7, Math.round(((rect.top + rect.height * 0.5) / vh) * 100)),
      );
      highlightElement(el);
      setCursorMode(mode);
      if (label) setCursorLabel(label);
      setCursorPos({ xPct, yPct });
      await new Promise((r) => setTimeout(r, 180));
    },
    [highlightElement],
  );

  const setNativeEditableValue = useCallback((el: HTMLElement, value: string) => {
    if (el instanceof HTMLTextAreaElement) {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      )?.set;
      if (setter) setter.call(el, value);
      else el.value = value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      el.scrollTop = el.scrollHeight;
    } else if (el instanceof HTMLInputElement) {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      if (setter) setter.call(el, value);
      else el.value = value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (el.isContentEditable) {
      el.textContent = value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }, []);

  const getEditableValue = useCallback((el: HTMLElement): string => {
    if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
      return el.value || "";
    }
    if (el.isContentEditable) {
      return el.textContent || "";
    }
    return "";
  }, []);

  const findBestEditableElement = useCallback(
    (targetHint?: string): HTMLElement | null => {
      const { hints, byId } = scanVisibleScreenElements();
      const editables = hints.filter((h) => h.isEditable);
      if (editables.length === 0) return null;

      if (targetHint) {
        const q = targetHint.toLowerCase();
        const hit = editables.find((h) => h.label.toLowerCase().includes(q));
        if (hit) return byId.get(hit.id) || null;
      }

      const activeEl = document.activeElement as HTMLElement | null;
      if (
        activeEl &&
        !activeEl.closest("[data-voice-cursor-ui='true']") &&
        (activeEl instanceof HTMLTextAreaElement ||
          (activeEl instanceof HTMLInputElement &&
            !["button", "submit", "hidden", "checkbox", "radio"].includes(activeEl.type)) ||
          activeEl.isContentEditable)
      ) {
        return activeEl;
      }

      const textarea = editables.find((h) => h.tag === "textarea");
      if (textarea) return byId.get(textarea.id) || null;

      return byId.get(editables[0].id) || null;
    },
    [scanVisibleScreenElements],
  );

  const findMatchingElement = useCallback(
    (queryLabel?: string): HTMLElement | null => {
      if (!queryLabel) return null;
      const q = queryLabel.toLowerCase().trim();
      if (!q) return null;
      const { hints, byId } = scanVisibleScreenElements();

      const exact = hints.find((h) => h.label.toLowerCase() === q);
      if (exact) return byId.get(exact.id) || null;

      const includes = hints.find((h) => h.label.toLowerCase().includes(q));
      if (includes) return byId.get(includes.id) || null;

      const words = q.split(/\s+/).filter((w) => w.length > 2);
      if (words.length > 0) {
        let bestScore = 0;
        let bestId = "";
        for (const h of hints) {
          const low = h.label.toLowerCase();
          const score = words.reduce((acc, w) => (low.includes(w) ? acc + 1 : acc), 0);
          if (score > bestScore) {
            bestScore = score;
            bestId = h.id;
          }
        }
        if (bestId) return byId.get(bestId) || null;
      }
      return null;
    },
    [scanVisibleScreenElements],
  );

  const typeWithCursor = useCallback(
    async (
      el: HTMLElement,
      text: string,
      opts?: { replaceExisting?: boolean; submitAfterType?: boolean; runId?: number },
    ) => {
      const runId = opts?.runId ?? abortRunRef.current;
      setPhase("typing");
      await moveCursorToElement(el, "typing", "Typing…");
      if (abortRunRef.current !== runId) return;

      el.focus();
      playMicroSound("click");

      const existing = opts?.replaceExisting ? "" : getEditableValue(el);
      const separator =
        existing && !existing.endsWith(" ") && !existing.endsWith("\n") && !text.startsWith(" ")
          ? " "
          : "";
      let current = existing + separator;

      const chunkSize = text.length > 120 ? 8 : text.length > 40 ? 4 : 2;
      let tickCounter = 0;

      for (let i = 0; i < text.length; i += chunkSize) {
        if (abortRunRef.current !== runId || !activeRef.current) return;
        current += text.slice(i, i + chunkSize);
        setNativeEditableValue(el, current);
        if (tickCounter % 3 === 0) {
          playMicroSound("type");
        }
        tickCounter += 1;
        await new Promise((r) => setTimeout(r, text.length > 90 ? 8 : 14));
      }

      if (opts?.submitAfterType) {
        await new Promise((r) => setTimeout(r, 90));
        if (abortRunRef.current !== runId) return;
        const sendBtn =
          document.querySelector<HTMLElement>("button[aria-label='Send']") ||
          findMatchingElement("Send") ||
          findMatchingElement("Submit") ||
          findMatchingElement("Generate") ||
          findMatchingElement("Build");

        if (sendBtn && !sendBtn.hasAttribute("disabled")) {
          await moveCursorToElement(sendBtn, "clicking", "Sending…");
          setClickBurstKey((k) => k + 1);
          playMicroSound("click");
          sendBtn.click();
        } else {
          el.dispatchEvent(
            new KeyboardEvent("keydown", {
              key: "Enter",
              code: "Enter",
              bubbles: true,
              cancelable: true,
            }),
          );
        }
      }
    },
    [
      findMatchingElement,
      getEditableValue,
      moveCursorToElement,
      playMicroSound,
      setNativeEditableValue,
    ],
  );

  const openExternalSafely = useCallback((url: string, label: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success(`Opened ${label}`);
  }, []);

  const executePlannedSteps = useCallback(
    async (plan: VoiceCursorPlanResult, runId: number, speakReply = true) => {
      const { byId } = scanVisibleScreenElements();

      if (plan.spokenReply) {
        setStatusText(plan.spokenReply);
      }

      for (const step of plan.steps) {
        if (abortRunRef.current !== runId || !activeRef.current) return;
        if (step.action === "speak") {
          // Pure verbal + readout personal assistant response
          continue;
        }
        setPhase(step.action === "type" ? "typing" : "acting");
        setCursorLabel(step.label || "");

        if (step.action === "stop") {
          return;
        }

        if (step.action === "wait") {
          setCursorMode("pointer");
          setCursorLabel(step.label || "Observing…");
          const waitDuration = Math.min(7000, Math.max(900, step.waitMs || 2600));
          await new Promise((r) => setTimeout(r, waitDuration));
        } else if (step.action === "move") {
          setCursorMode("pointer");
          setCursorPos({
            xPct: Math.min(95, Math.max(5, step.xPct ?? 50)),
            yPct: Math.min(93, Math.max(7, step.yPct ?? 50)),
          });
          await new Promise((r) => setTimeout(r, 180));
        } else if (step.action === "click") {
          const targetEl =
            (step.targetId ? byId.get(step.targetId) : null) ||
            findMatchingElement(step.targetLabel);

          if (targetEl) {
            await moveCursorToElement(targetEl, "clicking", step.label || "Clicking");
            setClickBurstKey((k) => k + 1);
            playMicroSound("click");
            targetEl.click();
          } else {
            const xPct = Math.min(95, Math.max(5, step.xPct ?? 50));
            const yPct = Math.min(93, Math.max(7, step.yPct ?? 50));
            setCursorMode("clicking");
            setCursorPos({ xPct, yPct });
            await new Promise((r) => setTimeout(r, 170));
            setClickBurstKey((k) => k + 1);
            playMicroSound("click");
            const cx = (xPct / 100) * window.innerWidth;
            const cy = (yPct / 100) * window.innerHeight;
            const el = document
              .elementsFromPoint(cx, cy)
              .find((n) => !n.closest("[data-voice-cursor-ui='true']")) as HTMLElement | undefined;
            if (el) el.click();
          }
          await new Promise((r) => setTimeout(r, 120));
        } else if (step.action === "type") {
          let editable =
            (step.targetId ? byId.get(step.targetId) : null) ||
            findBestEditableElement(step.targetLabel);

          if (!editable) {
            setCursorLabel("Opening editor");
            navigate({ to: "/chat/default" as any });
            for (let attempt = 0; attempt < 12; attempt++) {
              await new Promise((r) => setTimeout(r, 120));
              editable = findBestEditableElement();
              if (editable) break;
            }
          }

          if (editable && step.textToType) {
            await typeWithCursor(editable, step.textToType, {
              replaceExisting: step.replaceExisting,
              submitAfterType: step.submitAfterType,
              runId,
            });
          }
        } else if (step.action === "scroll") {
          const dir = step.direction === "up" ? -420 : 420;
          setCursorMode("pointer");
          setCursorPos({ xPct: 50, yPct: step.direction === "up" ? 30 : 72 });
          playMicroSound("click");
          const scrollContainers = Array.from(
            document.querySelectorAll<HTMLElement>("[class*='overflow-y-auto']"),
          );
          const targetScroller = scrollContainers.find(
            (el) => el.scrollHeight > el.clientHeight + 20,
          );
          if (targetScroller) {
            targetScroller.scrollBy({ top: dir, behavior: "smooth" });
          } else {
            window.scrollBy({ top: dir, behavior: "smooth" });
          }
          await new Promise((r) => setTimeout(r, 180));
        } else if (step.action === "navigate" && step.route) {
          const navMatch = findMatchingElement(step.route.replace("/", ""));
          if (navMatch) {
            await moveCursorToElement(navMatch, "clicking", step.label || "Opening");
            setClickBurstKey((k) => k + 1);
          }
          playMicroSound("click");
          navigate({ to: step.route as any });
          await new Promise((r) => setTimeout(r, 210));
        } else if (step.action === "open_url" && step.url) {
          setCursorMode("clicking");
          setClickBurstKey((k) => k + 1);
          playMicroSound("click");
          openExternalSafely(step.url, step.label || step.url);
          await new Promise((r) => setTimeout(r, 160));
        } else if (step.action === "chat_send" && step.prompt) {
          let editable = findBestEditableElement();
          if (!editable || !pathnameRef.current.startsWith("/chat")) {
            navigate({ to: "/chat/default" as any });
            for (let attempt = 0; attempt < 12; attempt++) {
              await new Promise((r) => setTimeout(r, 120));
              editable = findBestEditableElement();
              if (editable) break;
            }
          }
          if (editable) {
            await typeWithCursor(editable, step.prompt, {
              replaceExisting: true,
              submitAfterType: true,
              runId,
            });
          } else {
            window.dispatchEvent(
              new CustomEvent("myaipro_send_chat_prompt", { detail: step.prompt }),
            );
          }
        }
      }

      clearHighlight();
      setCursorMode("pointer");
      setCursorLabel("");
      if (speakReply && plan.spokenReply) {
        speakShort(plan.spokenReply);
      } else if (activeRef.current) {
        setPhase(
          missionRef.current && !missionRef.current.paused
            ? "autonomous"
            : micMutedRef.current
              ? "muted"
              : "listening",
        );
      }
    },
    [
      clearHighlight,
      findBestEditableElement,
      findMatchingElement,
      moveCursorToElement,
      navigate,
      openExternalSafely,
      playMicroSound,
      scanVisibleScreenElements,
      speakShort,
      typeWithCursor,
    ],
  );

  const stopMissionOnly = useCallback(() => {
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    try {
      planFetchAbortRef.current?.abort();
    } catch {
      // ignore
    }
    abortRunRef.current += 1;
    setMission(null);
    missionRef.current = null;
    setMissionExpanded(false);
    clearHighlight();
    setCursorLabel("");
    if (activeRef.current) {
      setPhase(micMutedRef.current ? "muted" : "listening");
      setStatusText("Mission stopped — listening for next command");
    }
  }, [clearHighlight]);

  const scheduleNextAutonomousCycle = useCallback(
    (delayMs: number) => {
      if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
      loopTimerRef.current = setTimeout(() => {
        void runNextAutonomousCycle();
      }, delayMs);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  async function runNextAutonomousCycle() {
    const currentMission = missionRef.current;
    if (!activeRef.current || !currentMission || currentMission.paused) return;
    if (busyRunningRef.current) {
      scheduleNextAutonomousCycle(1500);
      return;
    }

    const elapsed = Date.now() - currentMission.startedAt;
    const maxMs = currentMission.targetHours * 3600 * 1000;
    if (elapsed >= maxMs) {
      playMicroSound("command");
      setStatusText(`Completed ${currentMission.targetHours}h autonomous run`);
      stopMissionOnly();
      return;
    }

    busyRunningRef.current = true;
    const runId = ++abortRunRef.current;

    const controller = new AbortController();
    planFetchAbortRef.current = controller;

    try {
      setPhase("autonomous");
      const { hints, screenSummary, isAppBusy } = scanVisibleScreenElements();
      const activeEditable = findBestEditableElement();
      const activeInputValue = activeEditable ? getEditableValue(activeEditable) : "";
      const activeInputLabel = activeEditable
        ? activeEditable.getAttribute("aria-label") ||
          (activeEditable as HTMLInputElement).placeholder ||
          "Active editor"
        : "";

      const nextCycle = currentMission.cycleCount + 1;
      setStatusText(`Cycle #${nextCycle}: ${currentMission.currentMilestone}`);

      const res = await fetch(withBasePath("/api/voice-cursor-plan"), {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          command: currentMission.goal,
          modelId: selectedModelRef.current,
          autonomousMode: true,
          cycleNumber: nextCycle,
          elapsedMinutes: Math.round(elapsed / 60000),
          targetDurationHours: currentMission.targetHours,
          completedSteps: currentMission.completedSteps,
          screenSummary,
          isAppBusy,
          pathname: pathnameRef.current,
          activeInputValue,
          activeInputLabel,
          elements: hints,
        }),
      });

      if (
        abortRunRef.current !== runId ||
        !activeRef.current ||
        !missionRef.current ||
        missionRef.current.paused
      ) {
        return;
      }

      if (res.ok) {
        const plan = (await res.json()) as VoiceCursorPlanResult;
        if (plan?.steps?.some((s) => s.action === "stop")) {
          stopMissionOnly();
          return;
        }
        const milestone = plan.nextMilestone || plan.steps[0]?.label || `Cycle #${nextCycle}`;
        setMission((prev) =>
          prev
            ? {
                ...prev,
                cycleCount: nextCycle,
                currentMilestone: milestone,
                completedSteps: [...prev.completedSteps, milestone].slice(-20),
              }
            : null,
        );

        if (plan.steps?.length) {
          await executePlannedSteps(plan, runId, false);
        }
      }
    } catch (err) {
      if (!isAbortError(err)) {
        // retry smoothly on next cycle
      }
    } finally {
      if (planFetchAbortRef.current === controller) {
        planFetchAbortRef.current = null;
      }
      busyRunningRef.current = false;
      if (activeRef.current && missionRef.current && !missionRef.current.paused) {
        scheduleNextAutonomousCycle(2200);
      }
    }
  }

  const deactivate = useCallback(() => {
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    if (speakingGuardTimerRef.current) {
      clearTimeout(speakingGuardTimerRef.current);
      speakingGuardTimerRef.current = null;
    }
    try {
      planFetchAbortRef.current?.abort();
    } catch {
      // ignore
    }
    planFetchAbortRef.current = null;
    abortRunRef.current += 1;
    busyRunningRef.current = false;
    isSpeakingRef.current = false;
    greetingPlayingRef.current = false;
    setInterimTranscript("");

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    try {
      recognitionRef.current?.abort?.();
      recognitionRef.current?.stop?.();
    } catch {
      // ignore
    }
    recognitionRef.current = null;

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    analyserRef.current = null;
    audioLevelRef.current = 0;

    stopMediaShare();
    stopActiveSpeech();

    clearHighlight();
    playMicroSound("deactivate");
    setActive(false);
    activeRef.current = false;
    setMission(null);
    missionRef.current = null;
    setMissionExpanded(false);
    setLiveTranscript("");
    setAssistantReply("");
    setCursorLabel("");
    setCursorMode("pointer");
    setQuickCommandOpen(false);
    setMemoryOpen(false);
    setSettingsOpen(false);
    setVoiceMenuOpen(false);
    setMediaMenuOpen(false);
    setVoicePickerOpen(false);
    setScreenPromptOpen(false);
    setScreenScopeMenuOpen(false);
    setIsTranscribing(false);
    setVoiceError(null);
    setPendingAttachments([]);
    setIsDraggingFiles(false);
    setSectionsMenuOpen(false);
  }, [clearHighlight, playMicroSound, stopActiveSpeech, stopMediaShare]);

  const handleVoiceCommand = useCallback(
    async (rawText: string, explicitAttachments?: VoiceAttachment[]) => {
      let attachmentsToSend =
        explicitAttachments !== undefined ? explicitAttachments : pendingAttachmentsRef.current;
      // Automatically include a fresh frame from live Camera or Screen Share when user speaks a question
      if (attachmentsToSend.length === 0 && mediaModeRef.current !== "none") {
        const liveFrame = captureLiveVideoFrame();
        if (liveFrame) {
          attachmentsToSend = [liveFrame];
        }
      }
      const command = rawText.trim();
      if ((!command && attachmentsToSend.length === 0) || !activeRef.current) return;
      const effectiveCommand =
        command || "Describe and help me with the attached image or file.";

      const now = Date.now();
      if (
        attachmentsToSend.length === 0 &&
        lastDispatchedRef.current.text.toLowerCase() === effectiveCommand.toLowerCase() &&
        now - lastDispatchedRef.current.at < 1500
      ) {
        return;
      }
      lastDispatchedRef.current = { text: effectiveCommand, at: now };

      const low = effectiveCommand.toLowerCase();

      // Immediate barge-in voice controls even while speaking or executing
      if (
        /^(?:stop|turn\s+off|deactivate|close|exit|bye)(?:\s+(?:cursor|voice|assistant|agent|listening|everything))?$/i.test(
          low,
        )
      ) {
        deactivate();
        return;
      }
      if (/^(?:quiet|shut\s+up|be\s+quiet|cancel)$/i.test(low)) {
        stopActiveSpeech();
        setStatusText("Listening — go ahead");
        setPhase(micMutedRef.current ? "muted" : "listening");
        return;
      }
      if (/^(?:stop\s+(?:working|mission|task|loop)|pause\s+(?:mission|work|working))$/i.test(low)) {
        if (/pause/i.test(low) && missionRef.current) {
          setMission((prev) => (prev ? { ...prev, paused: true } : null));
          setStatusText("Autonomous mission paused");
        } else {
          stopMissionOnly();
        }
        return;
      }
      if (/^(?:resume\s+(?:mission|work|working))$/i.test(low) && missionRef.current) {
        setMission((prev) => (prev ? { ...prev, paused: false } : null));
        scheduleNextAutonomousCycle(300);
        return;
      }

      // Cancel any prior in-flight voice plan fetch smoothly on new user speech
      if (busyRunningRef.current || planFetchAbortRef.current) {
        try {
          planFetchAbortRef.current?.abort();
        } catch {
          // ignore
        }
        planFetchAbortRef.current = null;
        abortRunRef.current += 1;
        busyRunningRef.current = false;
      }

      stopActiveSpeech();
      setInterimTranscript("");
      setComposerText("");
      setVoiceError(null);
      if (attachmentsToSend.length > 0) {
        setPendingAttachments([]);
        pendingAttachmentsRef.current = [];
      }

      busyRunningRef.current = true;
      const runId = ++abortRunRef.current;

      setLiveTranscript(effectiveCommand);
      lastAssistantTurnRef.current = "";
      setSessionTurns((prev) => [
        ...prev.slice(-39),
        {
          id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "user",
          text: command || (attachmentsToSend.length === 1 ? `Sent ${attachmentsToSend[0].name}` : `Sent ${attachmentsToSend.length} attachments`),
          ...(attachmentsToSend.length > 0
            ? {
                attachments: attachmentsToSend.map((att) => ({
                  id: att.id,
                  name: att.name,
                  kind: att.kind,
                  previewUrl: att.previewUrl,
                })),
              }
            : {}),
        },
      ]);
      playMicroSound("command");

      const persistExchange = (replyText: string, memoryNote?: string) => {
        void appendVoiceMemoryExchange({
          userText: effectiveCommand,
          assistantText: replyText,
          memoryNote,
          currentSnapshot: memoryRef.current,
        })
          .then((updated) => {
            memoryRef.current = updated;
            setMemorySnapshot(updated);
          })
          .catch(() => {});
      };

      try {
        // Ultra-fast 0ms local assistant intents
        if (/^(?:what(?:'s|\s+is)\s+the\s+time|what\s+time\s+is\s+it|current\s+time)\??$/i.test(low)) {
          const timeStr = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
          const reply = `It's ${timeStr}, friend.`;
          persistExchange(reply);
          await executePlannedSteps({ ok: true, spokenReply: reply, steps: [{ action: "speak", label: "Replying" }] }, runId, true);
          return;
        }
        if (/^(?:what(?:'s|\s+is)\s+today(?:'s)?\s+date|what\s+day\s+is\s+it|today(?:'s)?\s+date)\??$/i.test(low)) {
          const dateStr = new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric", year: "numeric" });
          const reply = `Today is ${dateStr}.`;
          persistExchange(reply);
          await executePlannedSteps({ ok: true, spokenReply: reply, steps: [{ action: "speak", label: "Replying" }] }, runId, true);
          return;
        }

        if (/^(?:scroll\s+down|page\s+down|go\s+down)$/i.test(low)) {
          persistExchange("Scrolling down for you.");
          await executePlannedSteps(
            {
              ok: true,
              spokenReply: "Scrolling down for you.",
              steps: [{ action: "scroll", direction: "down", label: "Scrolling down" }],
            },
            runId,
          );
          return;
        }
        if (/^(?:scroll\s+up|page\s+up|go\s+up)$/i.test(low)) {
          persistExchange("Scrolling back up.");
          await executePlannedSteps(
            {
              ok: true,
              spokenReply: "Scrolling back up.",
              steps: [{ action: "scroll", direction: "up", label: "Scrolling up" }],
            },
            runId,
          );
          return;
        }
        if (/^(?:go\s+back|back)$/i.test(low)) {
          window.history.back();
          persistExchange("Heading back.");
          speakShort("Heading back.");
          return;
        }
        if (/^(?:clear\s+(?:input|text|box)|erase\s+that)$/i.test(low)) {
          const editable = findBestEditableElement();
          if (editable) {
            await moveCursorToElement(editable, "typing", "Clearing");
            setNativeEditableValue(editable, "");
            persistExchange("All cleared for you.");
            speakShort("All cleared for you.");
            return;
          }
        }
        if (/^(?:press\s+enter|submit|send\s+it)$/i.test(low)) {
          const sendBtn =
            document.querySelector<HTMLElement>("button[aria-label='Send']") ||
            findMatchingElement("Send") ||
            findMatchingElement("Submit");
          if (sendBtn && !sendBtn.hasAttribute("disabled")) {
            await moveCursorToElement(sendBtn, "clicking", "Sending");
            setClickBurstKey((k) => k + 1);
            playMicroSound("click");
            sendBtn.click();
            persistExchange("Sent it over!");
            speakShort("Sent it over!");
            return;
          }
        }

        const literalTypeMatch = command.match(/^type\s+(.+)$/i);
        if (literalTypeMatch && literalTypeMatch[1].trim().length > 0) {
          const toType = literalTypeMatch[1].trim();
          persistExchange("Typed that right in for you.");
          await executePlannedSteps(
            {
              ok: true,
              spokenReply: "Typed that right in for you.",
              steps: [
                {
                  action: "type",
                  label: "Typing",
                  textToType: toType,
                  replaceExisting: false,
                  submitAfterType: false,
                },
              ],
            },
            runId,
          );
          return;
        }

        const openMatch = command.match(
          /^(?:please\s+)?(?:open|launch|switch\s+to|go\s+to)\s+(.+)$/i,
        );
        if (openMatch && openMatch[1]) {
          const targetRaw = openMatch[1].trim().replace(/[.!?]+$/, "");
          const targetLow = targetRaw.toLowerCase();

          if (/\b(voice\s+assistant|voice\s+cursor|agent|agents|freefall|myjenka)\b/i.test(targetLow)) {
            const reply = "I'm right here with you, friend! Just tell me what you'd like to talk about or work on.";
            persistExchange(reply);
            speakShort(reply);
            return;
          }

          const domHit = findMatchingElement(targetRaw);
          if (domHit) {
            const reply = `Opening ${targetRaw} for you.`;
            persistExchange(reply);
            await executePlannedSteps(
              {
                ok: true,
                spokenReply: reply,
                steps: [{ action: "click", targetLabel: targetRaw, label: `Opening ${targetRaw}` }],
              },
              runId,
            );
            return;
          }

          const routeHit = KNOWN_INTERNAL_ROUTES.find((r) => r.keywords.test(targetLow));
          if (routeHit) {
            const reply = `Opening ${routeHit.label} now, friend.`;
            persistExchange(reply);
            await executePlannedSteps(
              {
                ok: true,
                spokenReply: reply,
                steps: [
                  {
                    action: "navigate",
                    route: routeHit.route,
                    label: `Opening ${routeHit.label}`,
                  },
                ],
              },
              runId,
            );
            return;
          }

          for (const [key, info] of Object.entries(KNOWN_EXTERNAL_URLS)) {
            if (targetLow === key || targetLow.includes(key)) {
              const reply = `Opening ${info.label} for you.`;
              persistExchange(reply);
              await executePlannedSteps(
                {
                  ok: true,
                  spokenReply: reply,
                  steps: [{ action: "open_url", url: info.url, label: `Opening ${info.label}` }],
                },
                runId,
              );
              return;
            }
          }
        }

        const clickMatch = command.match(/^(?:please\s+)?(?:click|tap|press|hit)\s+(.+)$/i);
        if (clickMatch && clickMatch[1]) {
          const targetName = clickMatch[1].trim().replace(/[.!?]+$/, "");
          const reply = `Clicking ${targetName}.`;
          persistExchange(reply);
          await executePlannedSteps(
            {
              ok: true,
              spokenReply: reply,
              steps: [{ action: "click", targetLabel: targetName, label: `Clicking ${targetName}` }],
            },
            runId,
          );
          return;
        }

        // Fast chatbot model + Skydive Screen Cursor Planner
        setPhase("thinking");
        setStatusText(`Thinking with ${selectedModelRef.current === "terra" ? "MyGen 2.0 Terra" : "MyGen 1.1"}…`);

        // Skip expensive DOM layout scanning on obvious pure conversational or multimodal utterances
        const needsScreenScan =
          attachmentsToSend.length === 0 &&
          /\b(open|click|tap|press|scroll|type|navigate|write\s+in|fill|go\s+to|launch|create|build|generate|search|send|button|screen|page|menu|app|cursor|autonomous|non[\s-]?stop|hours?)\b/i.test(
            effectiveCommand,
          );
        const scan = needsScreenScan ? scanVisibleScreenElements() : null;
        const activeEditable = needsScreenScan ? findBestEditableElement() : null;
        const activeInputValue = activeEditable ? getEditableValue(activeEditable) : "";
        const activeInputLabel = activeEditable
          ? activeEditable.getAttribute("aria-label") ||
            (activeEditable as HTMLInputElement).placeholder ||
            "Active editor"
          : "";

        const controller = new AbortController();
        planFetchAbortRef.current = controller;
        const planTimeout = setTimeout(() => {
          try {
            controller.abort();
          } catch {
            // ignore
          }
        }, attachmentsToSend.length > 0 ? 8500 : 6000);

        let res: Response;
        try {
          res = await fetch(withBasePath("/api/voice-cursor-plan"), {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              command: effectiveCommand,
              modelId: selectedModelRef.current,
              autonomousMode: false,
              cycleNumber: 1,
              elapsedMinutes: 0,
              screenSummary: scan?.screenSummary || "",
              isAppBusy: scan?.isAppBusy || false,
              pathname: pathnameRef.current,
              activeInputValue,
              activeInputLabel,
              elements: scan?.hints || [],
              recentConversation: memoryRef.current.turns
                .slice(-8)
                .map((t) => ({ role: t.role, text: t.text })),
              memorySummary: (memoryRef.current.summary || "").slice(0, 800),
              rememberedFacts: memoryRef.current.facts.slice(-10),
              ...(attachmentsToSend.length > 0
                ? {
                    attachments: attachmentsToSend.map((att) => ({
                      name: att.name,
                      mimeType: att.mimeType,
                      ...(att.dataUrl ? { dataUrl: att.dataUrl } : {}),
                      ...(att.textContent ? { textContent: att.textContent } : {}),
                    })),
                  }
                : {}),
            }),
          });
        } finally {
          clearTimeout(planTimeout);
          if (planFetchAbortRef.current === controller) {
            planFetchAbortRef.current = null;
          }
        }

        if (abortRunRef.current !== runId || !activeRef.current) return;

        if (res.ok) {
          const plan = (await res.json()) as VoiceCursorPlanResult;

          // Fast path: start Mycroft TTS immediately on pure spoken replies before background persistence
          const isPureSpeak =
            plan &&
            Array.isArray(plan.steps) &&
            plan.steps.length === 1 &&
            plan.steps[0]?.action === "speak" &&
            !plan.shouldContinueLoop;
          if (isPureSpeak && plan.spokenReply) {
            speakShort(plan.spokenReply);
            setStatusText("Listening");
            persistExchange(plan.spokenReply, plan.memoryNote);
            return;
          }

          persistExchange(plan.spokenReply || "", plan.memoryNote);

          if (plan.shouldContinueLoop) {
            const hrs = Math.min(10, Math.max(1, plan.suggestedHours || 5));
            const initialMilestone =
              plan.nextMilestone || plan.steps[0]?.label || "Starting autonomous work";
            const newMission: SkydiveMission = {
              goal: plan.missionGoal || command,
              startedAt: Date.now(),
              targetHours: hrs,
              cycleCount: 1,
              currentMilestone: initialMilestone,
              completedSteps: [initialMilestone],
              paused: false,
            };
            missionRef.current = newMission;
            setMission(newMission);
            setMissionExpanded(true);
          }

          if (plan && Array.isArray(plan.steps) && plan.steps.length > 0) {
            await executePlannedSteps(plan, runId, true);
          } else if (plan?.spokenReply) {
            speakShort(plan.spokenReply);
          }

          if (
            plan.shouldContinueLoop &&
            activeRef.current &&
            missionRef.current &&
            !missionRef.current.paused
          ) {
            scheduleNextAutonomousCycle(2200);
          }
          return;
        }

        const fallbackReply = "I've got you covered — getting right on that.";
        persistExchange(fallbackReply);
        await executePlannedSteps(
          {
            ok: true,
            spokenReply: fallbackReply,
            steps: [{ action: "chat_send", prompt: command, label: "Running command" }],
          },
          runId,
        );
      } catch (err) {
        if (isAbortError(err)) {
          if (activeRef.current && abortRunRef.current === runId) {
            setVoiceError({
              message: "That took too long to answer. Tap Retry to send it again.",
              retryText: command,
            });
            setStatusText("Response timed out · tap Retry");
            setPhase(micMutedRef.current ? "muted" : "listening");
          }
          return;
        }
        playMicroSound("error");
        setVoiceError({
          message: "Couldn't reach the voice assistant right now.",
          retryText: command,
        });
        setStatusText("Connection error · tap Retry");
        if (activeRef.current) {
          setPhase(micMutedRef.current ? "muted" : "listening");
        }
      } finally {
        busyRunningRef.current = false;
      }
    },
    [
      captureLiveVideoFrame,
      deactivate,
      executePlannedSteps,
      findBestEditableElement,
      findMatchingElement,
      getEditableValue,
      moveCursorToElement,
      playMicroSound,
      scanVisibleScreenElements,
      scheduleNextAutonomousCycle,
      setNativeEditableValue,
      speakShort,
      stopActiveSpeech,
      stopMissionOnly,
    ],
  );

  // Continuous RMS-based VAD MediaRecorder fallback loop for browsers/WebViews where SpeechRecognition fails or stalls
  const startVadMediaRecorderLoop = useCallback(
    (stream: MediaStream) => {
      if (!activeRef.current || micMutedRef.current || typeof MediaRecorder === "undefined") return;
      if (vadActiveRef.current) return;
      vadActiveRef.current = true;

      const pickMimeType = () => {
        const candidates = [
          "audio/webm;codecs=opus",
          "audio/webm",
          "audio/mp4",
          "audio/ogg;codecs=opus",
        ];
        for (const candidate of candidates) {
          try {
            if (MediaRecorder.isTypeSupported(candidate)) return candidate;
          } catch {
            // ignore
          }
        }
        return "";
      };

      const startSegment = () => {
        if (!activeRef.current || micMutedRef.current || !vadActiveRef.current) {
          vadActiveRef.current = false;
          return;
        }
        try {
          const mimeType = pickMimeType();
          const mr = mimeType
            ? new MediaRecorder(stream, { mimeType })
            : new MediaRecorder(stream);
          recordedChunksRef.current = [];
          let heardSpeech = false;
          let lastSpeechAt = Date.now();
          const segmentStartAt = Date.now();
          const timeBuf = new Uint8Array(256);

          mr.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) recordedChunksRef.current.push(e.data);
          };

          const vadTimer = window.setInterval(() => {
            if (!activeRef.current || micMutedRef.current || mr.state !== "recording") {
              window.clearInterval(vadTimer);
              return;
            }
            if (isSpeakingRef.current && !greetingPlayingRef.current) {
              // Ignore own reply TTS output (allow user speech right after greeting)
              heardSpeech = false;
              lastSpeechAt = Date.now();
              return;
            }
            const analyser = analyserRef.current;
            let rms = 0;
            if (analyser) {
              analyser.getByteTimeDomainData(timeBuf);
              let sqSum = 0;
              for (let i = 0; i < timeBuf.length; i++) {
                const n = (timeBuf[i] - 128) / 128;
                sqSum += n * n;
              }
              rms = Math.min(1, Math.sqrt(sqSum / timeBuf.length) * 8.5);
            }
            const now = Date.now();
            if (rms > 0.08) {
              if (!heardSpeech) {
                if (greetingPlayingRef.current) {
                  stopActiveSpeech();
                  greetingPlayingRef.current = false;
                }
                setStatusText("Listening… I hear you");
              }
              heardSpeech = true;
              lastSpeechAt = now;
            } else if (heardSpeech && now - lastSpeechAt > 200) {
              window.clearInterval(vadTimer);
              if (mr.state === "recording") mr.stop();
            } else if (now - segmentStartAt > 6_500) {
              window.clearInterval(vadTimer);
              if (mr.state === "recording") mr.stop();
            }
          }, 30);

          mr.onstop = () => {
            window.clearInterval(vadTimer);
            const chunks = recordedChunksRef.current;
            recordedChunksRef.current = [];
            if (heardSpeech && chunks.length > 0 && activeRef.current && !micMutedRef.current) {
              const blob = new Blob(chunks, { type: mr.mimeType || mimeType || "audio/webm" });
              if (blob.size >= 220) {
                setIsTranscribing(true);
                setStatusText("Converting speech…");
                const reader = new FileReader();
                reader.onload = async () => {
                  try {
                    const fastRes = await fetch(withBasePath("/api/transcribe"), {
                      method: "POST",
                      signal: AbortSignal.timeout(4000),
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        audioDataUrl: reader.result,
                        language: navigator.language || "en-US",
                      }),
                    });
                    if (fastRes.ok) {
                      const fd = await fastRes.json();
                      const fastText = fd?.transcript?.trim();
                      if (fastText && (!isSpeakingRef.current || greetingPlayingRef.current)) {
                        setIsTranscribing(false);
                        setInterimTranscript("");
                        setComposerText(fastText);
                        setLiveTranscript(fastText);
                        void handleVoiceCommand(fastText);
                        return;
                      }
                    }
                  } catch {
                    // keep listening for the next phrase
                  }
                  setIsTranscribing(false);
                  if (activeRef.current && !micMutedRef.current && !isSpeakingRef.current) {
                    setStatusText("Go ahead");
                  }
                };
                reader.onerror = () => {
                  setIsTranscribing(false);
                };
                reader.readAsDataURL(blob);
              }
            }
            if (activeRef.current && !micMutedRef.current && vadActiveRef.current) {
              setTimeout(startSegment, 20);
            }
          };

          mr.start(40);
          mediaRecorderRef.current = mr;
        } catch {
          vadActiveRef.current = false;
        }
      };

      startSegment();
    },
    [handleVoiceCommand, stopActiveSpeech],
  );

  // Automatic Live Camera Vision: immediately observes the first real camera frame and reacts as the scene changes
  useEffect(() => {
    if (liveWatchTimerRef.current) {
      clearInterval(liveWatchTimerRef.current);
      liveWatchTimerRef.current = null;
    }
    if (liveFirstFrameTimerRef.current) {
      clearTimeout(liveFirstFrameTimerRef.current);
      liveFirstFrameTimerRef.current = null;
    }
    if (mediaMode !== "camera") return;

    const sendLiveFrame = async (prompt: string) => {
      if (
        !activeRef.current ||
        mediaModeRef.current !== "camera" ||
        busyRunningRef.current ||
        isSpeakingRef.current ||
        liveWatchInFlightRef.current
      ) {
        return;
      }
      const frame = captureLiveVideoFrame();
      if (!frame?.dataUrl) return;
      liveWatchInFlightRef.current = true;
      try {
        const res = await fetch(withBasePath("/api/voice-cursor-plan"), {
          method: "POST",
          signal: AbortSignal.timeout(5000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            command: prompt,
            modelId: selectedModelRef.current,
            autonomousMode: false,
            pathname: pathnameRef.current,
            recentConversation: memoryRef.current.turns
              .slice(-4)
              .map((t) => ({ role: t.role, text: t.text })),
            attachments: [
              {
                name: frame.name,
                mimeType: frame.mimeType,
                dataUrl: frame.dataUrl,
              },
            ],
          }),
        });
        if (
          res.ok &&
          activeRef.current &&
          mediaModeRef.current === "camera" &&
          !isSpeakingRef.current
        ) {
          const plan = (await res.json()) as VoiceCursorPlanResult;
          if (plan?.spokenReply) {
            speakShort(plan.spokenReply);
          }
        }
      } catch {
        // skip transient live vision hiccup
      } finally {
        liveWatchInFlightRef.current = false;
      }
    };

    // React right away once the camera starts emitting real frames
    let initialAttempts = 0;
    const waitForFirstFrame = () => {
      if (!activeRef.current || mediaModeRef.current !== "camera") return;
      const sig = computeVideoFrameSignature();
      if (sig) {
        livePrevSigRef.current = sig;
        void sendLiveFrame(
          "I just turned on my live camera for you. Tell me briefly in one warm sentence what you see live right now.",
        );
        return;
      }
      if (++initialAttempts < 12) {
        liveFirstFrameTimerRef.current = setTimeout(waitForFirstFrame, 300);
      }
    };
    liveFirstFrameTimerRef.current = setTimeout(waitForFirstFrame, 500);

    // Continue watching live automatically whenever the scene meaningfully changes
    liveWatchTimerRef.current = setInterval(() => {
      if (
        !activeRef.current ||
        mediaModeRef.current !== "camera" ||
        busyRunningRef.current ||
        isSpeakingRef.current ||
        liveWatchInFlightRef.current
      ) {
        return;
      }
      const nextSig = computeVideoFrameSignature();
      if (!nextSig) return;
      const prevSig = livePrevSigRef.current;
      livePrevSigRef.current = nextSig;
      if (!prevSig || prevSig.length !== nextSig.length) return;
      let totalDiff = 0;
      for (let i = 0; i < nextSig.length; i++) {
        totalDiff += Math.abs(nextSig[i] - prevSig[i]);
      }
      const avgDiff = totalDiff / nextSig.length;
      if (avgDiff >= 18) {
        void sendLiveFrame(
          "Live camera view updated. Give a very brief, natural 1-sentence observation of what changed or what the person/child is doing.",
        );
      }
    }, 6500);

    return () => {
      if (liveWatchTimerRef.current) {
        clearInterval(liveWatchTimerRef.current);
        liveWatchTimerRef.current = null;
      }
      if (liveFirstFrameTimerRef.current) {
        clearTimeout(liveFirstFrameTimerRef.current);
        liveFirstFrameTimerRef.current = null;
      }
    };
  }, [captureLiveVideoFrame, computeVideoFrameSignature, mediaMode, speakShort]);

  const startMicrophoneAndSpeech = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatusText("Voice mic unavailable — type below");
      setQuickCommandOpen(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: { ideal: true },
          noiseSuppression: { ideal: true },
          autoGainControl: { ideal: true },
        },
      });

      if (!activeRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      micStreamRef.current = stream;

      const ctx = ensureAudioCtx();
      if (ctx) {
        try {
          if (ctx.state === "suspended") {
            await ctx.resume();
          }
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.75;
          source.connect(analyser);
          analyserRef.current = analyser;
        } catch {
          // ignore
        }
      }

      const SR: any =
        typeof window !== "undefined" &&
        ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

      srGotResultRef.current = false;
      speechEnergySinceRef.current = null;

      if (SR && !srSilentSessionRef.current) {
        const startSR = () => {
          if (!activeRef.current || micMutedRef.current || vadActiveRef.current) return;
          try {
            const rec = new SR();
            rec.lang = navigator.language || "en-US";
            rec.interimResults = true;
            rec.continuous = true;
            rec.maxAlternatives = 1;
            recognitionRef.current = rec;

            rec.onresult = (evt: any) => {
              if (!activeRef.current || micMutedRef.current) return;
              srGotResultRef.current = true;
              srSilentSessionRef.current = false;
              srFailCountRef.current = 0;
              speechEnergySinceRef.current = null;
              let fullTranscript = "";
              let finalChunk = "";
              for (let i = Math.max(0, evt.resultIndex); i < evt.results.length; i++) {
                const seg = (evt.results[i][0]?.transcript || "").trim();
                if (!seg) continue;
                fullTranscript = fullTranscript ? `${fullTranscript} ${seg}` : seg;
                if (evt.results[i].isFinal) {
                  finalChunk = finalChunk ? `${finalChunk} ${seg}` : seg;
                }
              }

              const currentText = (finalChunk || fullTranscript).trim();
              if (!currentText) return;

              // Guard against self-echo during non-greeting replies, while always allowing immediate speech after greeting or barge-in stop words
              const isBargeInStop =
                /^(?:stop|quiet|shut\s+up|be\s+quiet|cancel|pause|turn\s+off|hey|hi|hello)/i.test(currentText);
              if (isSpeakingRef.current && !greetingPlayingRef.current && !isBargeInStop) {
                return;
              }
              if (greetingPlayingRef.current) {
                stopActiveSpeech();
                greetingPlayingRef.current = false;
              }

              pendingTranscriptRef.current = currentText;
              setLiveTranscript(currentText);
              setInterimTranscript(finalChunk ? "" : currentText);
              // Mirror spoken words immediately into the Ask anything input box in real time
              setComposerText(currentText);
              setStatusText(currentText);

              if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current);
              }

              if (finalChunk) {
                pendingTranscriptRef.current = "";
                setInterimTranscript("");
                setComposerText("");
                void handleVoiceCommand(finalChunk);
              } else {
                // Ultra-snappy 180ms silence trigger so speech converts & sends almost instantaneously
                silenceTimerRef.current = setTimeout(() => {
                  const buffered = pendingTranscriptRef.current.trim();
                  if (buffered && activeRef.current && !micMutedRef.current) {
                    pendingTranscriptRef.current = "";
                    setInterimTranscript("");
                    setComposerText("");
                    void handleVoiceCommand(buffered);
                  }
                }, 180);
              }
            };

            rec.onend = () => {
              if (activeRef.current && !micMutedRef.current && !vadActiveRef.current) {
                setTimeout(() => {
                  if (activeRef.current && !micMutedRef.current && !vadActiveRef.current) {
                    startSR();
                  }
                }, 80);
              }
            };

            rec.onerror = (e: any) => {
              srFailCountRef.current += 1;
              if (e?.error === "not-allowed") {
                setStatusText("Mic blocked — tap mic or type below");
                setQuickCommandOpen(true);
              } else if (
                e?.error === "network" ||
                e?.error === "audio-capture" ||
                e?.error === "service-not-allowed" ||
                e?.error === "language-not-supported" ||
                e?.error === "aborted" ||
                srFailCountRef.current >= 1
              ) {
                // Seamlessly switch to continuous VAD MediaRecorder + /api/transcribe so speech decoding works on Android & WebViews
                srSilentSessionRef.current = true;
                try {
                  rec.abort?.();
                } catch {
                  // ignore
                }
                recognitionRef.current = null;
                startVadMediaRecorderLoop(stream);
              }
            };

            rec.start();
          } catch {
            startVadMediaRecorderLoop(stream);
          }
        };

        srFailCountRef.current = 0;
        startSR();
      } else {
        startVadMediaRecorderLoop(stream);
      }
    } catch {
      toast.info("Microphone permission unavailable — type your message below.");
      setStatusText("Mic blocked — tap mic or type below");
      setMicMuted(true);
      setPhase("muted");
      setQuickCommandOpen(true);
    }
  }, [ensureAudioCtx, handleVoiceCommand, startVadMediaRecorderLoop, stopActiveSpeech]);

  const activate = useCallback(() => {
    unlockAudioPlayback();
    playMicroSound("activate");
    let needsVoiceOnboarding = false;
    try {
      needsVoiceOnboarding = localStorage.getItem(VOICE_ONBOARDED_KEY) !== "true";
    } catch {
      needsVoiceOnboarding = false;
    }
    const shouldListen = autoListenRef.current && !needsVoiceOnboarding;
    setActive(true);
    activeRef.current = true;
    setUiMode("voice");
    setMicMuted(!shouldListen);
    micMutedRef.current = !shouldListen;
    setPhase(shouldListen ? "listening" : "muted");
    setLiveTranscript("");
    setInterimTranscript("");
    setVoiceError(null);
    setAssistantReply("");
    setIsTranscribing(false);
    setSettingsOpen(false);
    setVoiceMenuOpen(false);
    setMediaMenuOpen(false);
    setScreenPromptOpen(false);
    setScreenScopeMenuOpen(false);
    setMemoryOpen(false);
    setSessionTurns([]);
    setSectionsMenuOpen(false);
    setVoicePickerOpen(needsVoiceOnboarding);
    setComposerText("");
    lastAssistantTurnRef.current = "";
    setStatusText(needsVoiceOnboarding ? "Choose your voice" : shouldListen ? "Go ahead" : "Tap mic to speak");
    setCursorPos({ xPct: 50, yPct: 48 });
    setCursorMode("pointer");
    setCursorLabel("Ready");
    setTimeout(() => {
      if (activeRef.current) setCursorLabel("");
    }, 900);
    if (shouldListen) {
      // Start microphone immediately before greeting so user can speak right away
      void startMicrophoneAndSpeech();
    }
    void loadVoiceMemory()
      .then((snap) => {
        memoryRef.current = snap;
        setMemorySnapshot(snap);
      })
      .catch(() => {});
    if (!needsVoiceOnboarding) {
      greetingPlayingRef.current = true;
      speakShort("Go ahead.");
    }
  }, [playMicroSound, speakShort, startMicrophoneAndSpeech, unlockAudioPlayback]);

  const toggle = useCallback(() => {
    if (activeRef.current) {
      deactivate();
    } else {
      activate();
    }
  }, [activate, deactivate]);

  const toggleMicMute = useCallback(() => {
    unlockAudioPlayback();
    const nextMuted = !micMutedRef.current;
    setMicMuted(nextMuted);
    micMutedRef.current = nextMuted;
    playMicroSound("click");

    if (micStreamRef.current) {
      micStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = !nextMuted;
      });
    }

    if (nextMuted) {
      vadActiveRef.current = false;
      setInterimTranscript("");
      setPhase(missionRef.current && !missionRef.current.paused ? "autonomous" : "muted");
      setStatusText(
        missionRef.current ? `Autonomous Cycle #${missionRef.current.cycleCount}` : "Mic paused — tap mic to resume",
      );
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    } else {
      setPhase(missionRef.current && !missionRef.current.paused ? "autonomous" : "listening");
      setStatusText("Listening — I'm right here, friend");
      if (!micStreamRef.current) {
        void startMicrophoneAndSpeech();
      } else {
        try {
          recognitionRef.current?.start();
        } catch {
          void startMicrophoneAndSpeech();
        }
      }
    }
  }, [playMicroSound, startMicrophoneAndSpeech, unlockAudioPlayback]);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const timeBuf = new Uint8Array(256);

    const tick = () => {
      const analyser = analyserRef.current;
      if (analyser && !micMutedRef.current) {
        analyser.getByteTimeDomainData(timeBuf);
        let sqSum = 0;
        for (let i = 0; i < timeBuf.length; i++) {
          const n = (timeBuf[i] - 128) / 128;
          sqSum += n * n;
        }
        const rms = Math.min(1, Math.sqrt(sqSum / timeBuf.length) * 7);
        audioLevelRef.current = audioLevelRef.current * 0.55 + rms * 0.45;
        setWaveBars([
          Math.max(0.18, Math.min(1, rms * 0.85)),
          Math.max(0.24, Math.min(1, rms * 1.1)),
          Math.max(0.28, Math.min(1, rms * 1.25)),
          Math.max(0.24, Math.min(1, rms * 1.05)),
          Math.max(0.18, Math.min(1, rms * 0.8)),
        ]);

        // If browser SpeechRecognition emits zero results while user speaks > 320ms, keep UI responsive locally
        if (
          rms > 0.08 &&
          !busyRunningRef.current &&
          (!isSpeakingRef.current || greetingPlayingRef.current) &&
          !srGotResultRef.current &&
          !vadActiveRef.current &&
          micStreamRef.current
        ) {
          const now = Date.now();
          if (speechEnergySinceRef.current === null) {
            speechEnergySinceRef.current = now;
          } else if (now - speechEnergySinceRef.current > 320) {
            speechEnergySinceRef.current = null;
            srSilentSessionRef.current = true;
            if (greetingPlayingRef.current) {
              stopActiveSpeech();
              greetingPlayingRef.current = false;
            }
            try {
              recognitionRef.current?.abort?.();
            } catch {
              // ignore
            }
            recognitionRef.current = null;
            startVadMediaRecorderLoop(micStreamRef.current);
          }
        } else if (rms <= 0.06) {
          speechEnergySinceRef.current = null;
        }
      } else {
        audioLevelRef.current =
          phase === "thinking" || phase === "acting" || phase === "autonomous" ? 0.36 : 0.06;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, phase, startVadMediaRecorderLoop, stopActiveSpeech]);

  useEffect(() => {
    if (uiMode === "voice" && transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [sessionTurns, liveTranscript, interimTranscript, isTranscribing, voiceError, uiMode]);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        deactivate();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, deactivate]);

  useEffect(() => {
    return () => {
      if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
      if (speakingGuardTimerRef.current) clearTimeout(speakingGuardTimerRef.current);
      try {
        planFetchAbortRef.current?.abort();
      } catch {
        // ignore
      }
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      try {
        recognitionRef.current?.abort?.();
        recognitionRef.current?.stop?.();
      } catch {
        // ignore
      }
    };
  }, []);

  return (
    <VoiceCursorContext.Provider
      value={{
        active,
        phase,
        activate,
        deactivate,
        toggle,
        runCommand: (txt: string) => void handleVoiceCommand(txt),
      }}
    >
      {children}

      {active && uiMode === "voice" && (
        <div
          data-voice-cursor-ui="true"
          onDragOver={(e) => {
            e.preventDefault();
            if (!isDraggingFiles) setIsDraggingFiles(true);
          }}
          onDragLeave={(e) => {
            if (e.currentTarget.contains(e.relatedTarget as Node)) return;
            setIsDraggingFiles(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingFiles(false);
            if (e.dataTransfer?.files?.length) {
              void processSelectedFiles(e.dataTransfer.files);
            }
          }}
          className="fixed inset-0 z-[125] flex flex-col bg-black text-white select-none overflow-hidden"
          style={{
            paddingTop: "env(safe-area-inset-top, 0px)",
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
          }}
        >
          {/* Hidden file pickers for + Upload options */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) void processSelectedFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) void processSelectedFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf,.pdf,.txt,.md,.csv,.json,.js,.ts,.tsx,.py,.html,.css,.xml,.yaml,.yml"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) void processSelectedFiles(e.target.files);
              e.target.value = "";
            }}
          />

          {isDraggingFiles && (
            <div className="pointer-events-none fixed inset-4 z-50 flex items-center justify-center rounded-3xl border-2 border-dashed border-white/50 bg-black/80 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-2 text-white">
                <ImagePlus className="size-8" />
                <span className="text-sm font-medium">Drop images or files to attach</span>
              </div>
            </div>
          )}

          {/* Compact Top Bar: left Memory (=) circle, right Three-Dots (•••) section switcher */}
          <div className="relative z-30 flex items-center justify-between px-4 pt-3 pb-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                setVoiceMenuOpen(false);
                setMediaMenuOpen(false);
                setSectionsMenuOpen(false);
                setMemoryOpen((v) => !v);
              }}
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-full bg-[#141418] text-white border border-white/[0.08] shadow-[0_2px_12px_rgba(0,0,0,0.45)] transition hover:bg-[#1E1E24] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 cursor-pointer",
                memoryOpen && "bg-[#23232B] border-white/20",
              )}
              title="Memory"
              aria-label="Memory"
            >
              <Equal className="size-4 stroke-[2.2]" />
            </button>

            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                setVoiceMenuOpen(false);
                setMediaMenuOpen(false);
                setMemoryOpen(false);
                setSectionsMenuOpen((v) => !v);
              }}
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-full bg-[#141418] text-white border border-white/[0.08] shadow-[0_2px_12px_rgba(0,0,0,0.45)] transition hover:bg-[#1E1E24] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 cursor-pointer",
                sectionsMenuOpen && "bg-[#23232B] border-white/20",
              )}
              title="Switch section"
              aria-label="Switch section"
            >
              <MoreHorizontal className="size-4 stroke-[2.2]" />
            </button>
          </div>

          {/* Three-Dots Section Switcher Menu */}
          {sectionsMenuOpen && (
            <div className="absolute top-[58px] right-4 z-40 w-52 rounded-2xl border border-white/10 bg-[#121216] p-1.5 text-white shadow-[0_14px_40px_rgba(0,0,0,0.75)] space-y-0.5">
              {[
                { label: "AI Chat", route: "/chat/$threadId" as const, params: { threadId: "default" }, icon: MessageSquare },
                { label: "App Builder", route: "/build" as const, icon: Layers },
                { label: "Presentations", route: "/presentations" as const, icon: Presentation },
                { label: "Projects", route: "/projects" as const, icon: FolderKanban },
                { label: "Plugins", route: "/plugins" as const, icon: Plug },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setSectionsMenuOpen(false);
                      deactivate();
                      if ("params" in item && item.params) {
                        void navigate({ to: item.route, params: item.params });
                      } else {
                        void navigate({ to: item.route });
                      }
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-neutral-100 hover:bg-white/10 transition cursor-pointer"
                  >
                    <Icon className="size-3.5 text-neutral-300 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <div className="my-1 border-t border-white/[0.08]" />
              <button
                type="button"
                onClick={() => {
                  setSectionsMenuOpen(false);
                  setCursorChoiceOpen(true);
                }}
                className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-neutral-100 hover:bg-white/10 transition cursor-pointer"
              >
                <MousePointer2 className="size-3.5 text-neutral-300 shrink-0" />
                <span>Cursor Agent</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSectionsMenuOpen(false);
                  setSessionTurns([]);
                  setLiveTranscript("");
                  setInterimTranscript("");
                  setComposerText("");
                  setAssistantReply("");
                  setVoiceError(null);
                  lastAssistantTurnRef.current = "";
                  setStatusText(micMutedRef.current ? "Muted" : "Go ahead");
                }}
                className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-red-400 hover:bg-red-500/15 transition cursor-pointer"
              >
                <Trash2 className="size-3.5 shrink-0" />
                <span>Clear chat</span>
              </button>
            </div>
          )}

          {/* Memory Drawer (compact dark sheet) */}
          {memoryOpen && (
            <div className="absolute top-[58px] left-4 right-4 sm:right-auto sm:w-[320px] z-40 rounded-2xl border border-white/10 bg-[#121216] p-4 text-[13px] text-white shadow-[0_14px_40px_rgba(0,0,0,0.75)] space-y-3 max-h-[55vh] overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white text-sm">Memory</span>
                <div className="flex items-center gap-1.5">
                  {(memorySnapshot.turns.length > 0 || memorySnapshot.facts.length > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        void clearVoiceMemory().then((empty) => {
                          memoryRef.current = empty;
                          setMemorySnapshot(empty);
                          toast.success("Cleared voice memory");
                        });
                      }}
                      className="inline-flex h-7 items-center gap-1 rounded-full bg-red-500/15 px-2.5 text-[11px] font-semibold text-red-300 hover:bg-red-500/25 cursor-pointer"
                    >
                      <Trash2 className="size-3" />
                      <span>Clear</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setMemoryOpen(false)}
                    className="flex size-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                    aria-label="Close memory"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              </div>

              {memorySnapshot.facts.length > 0 && (
                <div className="space-y-1.5 border-t border-white/[0.08] pt-2.5">
                  <div className="text-[11px] font-semibold text-neutral-400">About you</div>
                  {memorySnapshot.facts.slice(-6).map((fact, idx) => (
                    <div key={`${idx}-${fact.slice(0, 12)}`} className="text-[12px] text-neutral-200 leading-snug">
                      {fact}
                    </div>
                  ))}
                </div>
              )}

              {memorySnapshot.turns.length > 0 ? (
                <div className="space-y-2 border-t border-white/[0.08] pt-2.5">
                  {memorySnapshot.turns.slice(-10).map((turn) => (
                    <div key={turn.id} className="text-[12px] leading-snug">
                      <span className="font-semibold text-white">
                        {turn.role === "user" ? "You · " : `${activeModelLabel} · `}
                      </span>
                      <span className="text-neutral-300">{turn.text}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[12px] text-neutral-400 border-t border-white/[0.08] pt-2.5">
                  No saved voice chats yet.
                </div>
              )}
            </div>
          )}

          {/* Voice Settings Popover (compact dark card) */}
          {settingsOpen && (
            <div className="absolute bottom-[134px] right-4 z-40 w-[min(90vw,280px)] rounded-2xl border border-white/10 bg-[#121216] p-4 text-[13px] text-white shadow-[0_16px_44px_rgba(0,0,0,0.8)] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white text-sm">Voice Settings</div>
                  <div className="text-[10.5px] font-medium text-neutral-400">
                    {activeModelLabel} · {voicePersona.name}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  className="flex size-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  aria-label="Close settings"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-neutral-400">Model</div>
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-white/[0.06] p-1">
                  {(
                    [
                      { id: "myai", label: "MyGen 1.1" },
                      { id: "terra", label: "MyGen 2.0 Terra" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        selectedModelRef.current = m.id;
                        setSelectedModel(m.id);
                      }}
                      className={cn(
                        "h-8 rounded-lg px-1.5 text-center text-[11px] font-semibold transition cursor-pointer",
                        selectedModel === m.id
                          ? "bg-white text-black"
                          : "text-neutral-300 hover:text-white",
                      )}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-neutral-400">Mycroft TTS Voice</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {MYCROFT_TTS_PERSONAS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        unlockAudioPlayback();
                        voicePersonaRef.current = { id: p.id, name: p.name };
                        setVoicePersona({ id: p.id, name: p.name });
                        try {
                          localStorage.setItem(VOICE_PERSONA_KEY, p.id);
                          localStorage.setItem(VOICE_ONBOARDED_KEY, "true");
                        } catch {
                          // ignore storage quota
                        }
                        speakShort(`Hey, it's ${p.name}!`);
                      }}
                      className={cn(
                        "h-9 rounded-lg px-2.5 text-left transition cursor-pointer border flex flex-col justify-center",
                        voicePersona.id === p.id
                          ? "bg-white text-black border-white"
                          : "bg-white/[0.06] text-neutral-100 border-white/[0.06] hover:bg-white/10",
                      )}
                    >
                      <span className="text-[12px] font-semibold leading-tight">{p.name}</span>
                      <span
                        className={cn(
                          "text-[9.5px] leading-tight",
                          voicePersona.id === p.id ? "text-neutral-600" : "text-neutral-400",
                        )}
                      >
                        {p.style}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !autoListenRef.current;
                  autoListenRef.current = next;
                  setAutoListen(next);
                  if (next && activeRef.current && micMutedRef.current) {
                    micMutedRef.current = false;
                    setMicMuted(false);
                    setPhase("listening");
                    setStatusText("Go ahead");
                    if (micStreamRef.current) {
                      micStreamRef.current.getAudioTracks().forEach((t) => {
                        t.enabled = true;
                      });
                    } else {
                      void startMicrophoneAndSpeech();
                    }
                  }
                }}
                className="flex h-9 w-full items-center justify-between rounded-xl bg-white/[0.06] px-3 text-[12px] font-medium text-white hover:bg-white/10 transition cursor-pointer"
              >
                <span>Auto-listen</span>
                <span
                  className={cn(
                    "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
                    autoListen ? "bg-white" : "bg-white/20",
                  )}
                  aria-hidden="true"
                >
                  <span
                    className={cn(
                      "inline-block size-3.5 rounded-full transition-transform",
                      autoListen ? "translate-x-[18px] bg-black" : "translate-x-1 bg-white",
                    )}
                  />
                </span>
              </button>
            </div>
          )}

          {/* First-Time 4-Voice Mycroft TTS Picker */}
          {voicePickerOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 px-4 backdrop-blur-sm">
              <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-[#111116] p-5 text-white shadow-[0_24px_64px_rgba(0,0,0,0.85)] space-y-4">
                <div className="space-y-1 text-center">
                  <h2 className="text-base font-semibold tracking-tight">Choose your voice</h2>
                  <p className="text-[12px] text-neutral-400">
                    Pick one of 4 Mycroft TTS voices. Tap any voice to hear a preview.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {MYCROFT_TTS_PERSONAS.map((p) => {
                    const selected = voicePersona.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          unlockAudioPlayback();
                          voicePersonaRef.current = { id: p.id, name: p.name };
                          setVoicePersona({ id: p.id, name: p.name });
                          try {
                            localStorage.setItem(VOICE_PERSONA_KEY, p.id);
                          } catch {
                            // ignore
                          }
                          speakShort(`Hi, I'm ${p.name}.`);
                        }}
                        className={cn(
                          "relative flex flex-col items-start gap-0.5 rounded-2xl border p-3.5 text-left transition active:scale-[0.97] cursor-pointer",
                          selected
                            ? "border-white bg-white text-black"
                            : "border-white/10 bg-[#1A1A22] text-white hover:bg-[#23232D]",
                        )}
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span className="text-[13.5px] font-semibold">{p.name}</span>
                          {selected && <Check className="size-3.5 shrink-0 stroke-[2.5]" />}
                        </div>
                        <span
                          className={cn(
                            "text-[11px]",
                            selected ? "text-neutral-600" : "text-neutral-400",
                          )}
                        >
                          {p.style}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    unlockAudioPlayback();
                    try {
                      localStorage.setItem(VOICE_PERSONA_KEY, voicePersonaRef.current.id);
                      localStorage.setItem(VOICE_ONBOARDED_KEY, "true");
                    } catch {
                      // ignore
                    }
                    setVoicePickerOpen(false);
                    if (autoListenRef.current) {
                      micMutedRef.current = false;
                      setMicMuted(false);
                      setPhase("listening");
                      setStatusText("Go ahead");
                      void startMicrophoneAndSpeech();
                    }
                    greetingPlayingRef.current = true;
                    speakShort("Go ahead.");
                  }}
                  className="flex h-11 w-full items-center justify-center rounded-full bg-white text-[13.5px] font-semibold text-black hover:bg-neutral-200 active:scale-[0.98] transition cursor-pointer"
                >
                  Start talking with {voicePersona.name}
                </button>
              </div>
            </div>
          )}

          {/* Pure Black Center Stage: live Camera/Screen share preview, compact orbital mark, or chat feed */}
          <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-y-auto px-4 sm:px-6 pt-2 pb-2 [mask-image:linear-gradient(to_bottom,transparent_0%,black_6%,black_100%)]">
            {mediaMode !== "none" && (
              <div className="mx-auto mb-2.5 w-full max-w-md shrink-0">
                <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0E0E13] shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
                  <video
                    ref={setPreviewVideoNode}
                    playsInline
                    muted
                    autoPlay
                    className={cn(
                      "w-full min-h-[190px] max-h-[36vh] sm:max-h-[40vh] object-cover bg-black",
                      mediaMode === "camera" && cameraFacing === "user" && "scale-x-[-1]",
                    )}
                  />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white border border-white/15 backdrop-blur-sm">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>
                      {mediaMode === "screen"
                        ? "Sharing screen"
                        : cameraFacing === "environment"
                          ? "Live · Back camera"
                          : "Live · Front camera"}
                    </span>
                  </div>
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    {mediaMode === "camera" && (
                      <button
                        type="button"
                        onClick={flipCameraFacing}
                        title={
                          cameraFacing === "environment"
                            ? "Switch to front camera"
                            : "Switch to back camera"
                        }
                        aria-label={
                          cameraFacing === "environment"
                            ? "Switch to front camera"
                            : "Switch to back camera"
                        }
                        className="flex size-8 items-center justify-center rounded-full bg-black/75 text-white border border-white/20 hover:bg-black active:scale-95 transition cursor-pointer"
                      >
                        <SwitchCamera className="size-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={stopMediaShare}
                      title="Stop sharing"
                      aria-label="Stop sharing"
                      className="flex size-8 items-center justify-center rounded-full bg-[#FF6360] text-white hover:bg-[#F2524F] active:scale-95 transition cursor-pointer"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {screenPromptOpen && (
              <div
                className="fixed inset-0 z-[100001] flex items-center justify-center bg-black/75 px-5"
                onClick={() => {
                  setScreenScopeMenuOpen(false);
                  setScreenPromptOpen(false);
                }}
              >
                <div
                  className="w-full max-w-[348px] rounded-[28px] bg-[#36302B] px-6 pt-7 pb-6 text-[#F5ECE4] shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex flex-col items-center text-center">
                    <Cast className="size-6 text-[#E6A979] mb-4 stroke-[1.9]" />
                    <h2 className="text-[22px] leading-[1.24] font-normal tracking-[-0.01em] text-[#F5ECE4]">
                      Start recording or casting with MyGen?
                    </h2>
                  </div>

                  <div className="relative mt-6">
                    <button
                      type="button"
                      onClick={() => setScreenScopeMenuOpen((v) => !v)}
                      className="flex h-14 w-full items-center justify-between rounded-[18px] border border-[#9E8B7C] bg-transparent px-5 text-left text-[15px] text-[#F5ECE4] hover:border-[#C5AEA0] transition cursor-pointer"
                    >
                      <span>
                        {screenShareScope === "entire" ? "Entire screen" : "A single app"}
                      </span>
                      <ChevronDown
                        className={cn(
                          "size-5 text-[#E8D8CC] transition-transform",
                          screenScopeMenuOpen && "rotate-180",
                        )}
                      />
                    </button>
                    {screenScopeMenuOpen && (
                      <div className="absolute left-0 right-0 top-[62px] z-20 overflow-hidden rounded-[16px] border border-[#9E8B7C]/60 bg-[#2C2723] shadow-[0_14px_32px_rgba(0,0,0,0.65)]">
                        <button
                          type="button"
                          onClick={() => {
                            setScreenShareScope("entire");
                            setScreenScopeMenuOpen(false);
                          }}
                          className={cn(
                            "flex h-12 w-full items-center justify-between px-5 text-left text-[14.5px] transition cursor-pointer",
                            screenShareScope === "entire"
                              ? "bg-[#E6A979]/15 text-[#F5ECE4]"
                              : "text-[#D9CCC2] hover:bg-white/5",
                          )}
                        >
                          <span>Entire screen</span>
                          {screenShareScope === "entire" && (
                            <Check className="size-4 text-[#E6A979]" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setScreenShareScope("app");
                            setScreenScopeMenuOpen(false);
                          }}
                          className={cn(
                            "flex h-12 w-full items-center justify-between px-5 text-left text-[14.5px] transition cursor-pointer",
                            screenShareScope === "app"
                              ? "bg-[#E6A979]/15 text-[#F5ECE4]"
                              : "text-[#D9CCC2] hover:bg-white/5",
                          )}
                        >
                          <span>A single app</span>
                          {screenShareScope === "app" && (
                            <Check className="size-4 text-[#E6A979]" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="mt-6 text-center text-[13.5px] leading-[1.45] text-[#D7CBC1]">
                    When you&apos;re sharing, recording or casting, MyGen has access to anything
                    visible on your screen or played on your device. So be careful with things
                    like passwords, payment details, messages, photos, audio and video.
                  </p>

                  <div className="mt-7 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setScreenScopeMenuOpen(false);
                        setScreenPromptOpen(false);
                      }}
                      className="h-10 rounded-full border border-[#A59283] bg-transparent px-6 text-[14px] font-medium text-[#F5ECE4] hover:bg-white/5 active:scale-[0.98] transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => void confirmStartScreenShare()}
                      className="h-10 rounded-full bg-[#E6A979] px-7 text-[14px] font-semibold text-[#2A1D12] hover:bg-[#EEB688] active:scale-[0.98] transition cursor-pointer"
                    >
                      Start
                    </button>
                  </div>
                </div>
              </div>
            )}

            {sessionTurns.length === 0 &&
            !interimTranscript &&
            !isTranscribing &&
            !voiceError &&
            mediaMode === "none" ? (
              <div className="flex-1 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => {
                    unlockAudioPlayback();
                    if (isSpeakingRef.current) {
                      stopActiveSpeech();
                      setStatusText("Go ahead");
                      setPhase(micMutedRef.current ? "muted" : "listening");
                    } else {
                      toggleMicMute();
                    }
                  }}
                  aria-label="Voice emblem. Tap to interrupt or mute."
                  className="relative flex items-center justify-center rounded-full p-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 transition active:scale-95"
                >
                  {(phase === "listening" || phase === "speaking") && !micMuted && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute rounded-full border motion-reduce:animate-none",
                        phase === "speaking"
                          ? "size-32 border-white/20 animate-ping [animation-duration:1.8s]"
                          : "size-28 border-white/10 animate-pulse [animation-duration:2.4s]",
                      )}
                    />
                  )}
                  <svg
                    viewBox="0 0 120 120"
                    fill="none"
                    className={cn(
                      "w-24 h-24 sm:w-28 sm:h-28 transition-transform duration-300",
                      phase === "speaking" && "scale-105",
                      phase === "thinking" && "animate-pulse",
                    )}
                    aria-hidden="true"
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r="33"
                      stroke={phase === "speaking" ? "#FFFFFF" : phase === "thinking" ? "#9CA3AF" : "#2D2D35"}
                      strokeWidth="12"
                      strokeDasharray="165 45"
                      strokeDashoffset="28"
                      strokeLinecap="round"
                    />
                    <path
                      d="M17 103 L103 17 L93 34 L27 86 Z"
                      fill={phase === "speaking" ? "#FFFFFF" : phase === "thinking" ? "#9CA3AF" : "#2D2D35"}
                    />
                    <line
                      x1="15"
                      y1="105"
                      x2="105"
                      y2="15"
                      stroke="#000000"
                      strokeWidth="3.5"
                    />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="mt-auto mx-auto w-full max-w-lg space-y-2.5 py-2">
                {sessionTurns.slice(-12).map((turn) => (
                  <div
                    key={turn.id}
                    className={cn(
                      "flex flex-col w-full gap-0.5",
                      turn.role === "user" ? "items-end" : "items-start",
                    )}
                  >
                    <span className="text-[10.5px] font-medium text-neutral-500 px-1">
                      {turn.role === "user" ? "You" : activeModelLabel}
                    </span>
                    <div
                      className={cn(
                        "max-w-[85%] text-[13.5px] leading-snug select-text",
                        turn.role === "user"
                          ? "rounded-2xl rounded-br-sm bg-[#22222A] px-3.5 py-2 text-white font-normal"
                          : "rounded-2xl rounded-bl-sm bg-[#101014] border border-white/[0.08] px-3.5 py-2 text-neutral-100 font-normal",
                      )}
                    >
                      {turn.attachments && turn.attachments.length > 0 && (
                        <div className="mb-1.5 flex flex-wrap gap-1.5">
                          {turn.attachments.map((att) =>
                            att.kind === "image" && att.previewUrl ? (
                              <img
                                key={att.id}
                                src={att.previewUrl}
                                alt={att.name}
                                className="max-h-28 max-w-[140px] rounded-xl object-cover border border-white/15"
                              />
                            ) : (
                              <div
                                key={att.id}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2 py-1 text-[11px] text-neutral-100"
                              >
                                <FileText className="size-3 shrink-0" />
                                <span className="max-w-[130px] truncate">{att.name}</span>
                              </div>
                            ),
                          )}
                        </div>
                      )}
                      {turn.text}
                    </div>
                  </div>
                ))}

                {interimTranscript && (
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="text-[10.5px] font-medium text-neutral-400 px-1">
                      Speaking…
                    </span>
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-white px-3.5 py-2 text-[13.5px] leading-snug font-medium text-black">
                      {interimTranscript}
                    </div>
                  </div>
                )}

                {isTranscribing && (
                  <div className="flex justify-end">
                    <div className="rounded-full bg-[#18181F] px-3 py-1.5 text-[11px] font-medium text-neutral-300">
                      Converting speech…
                    </div>
                  </div>
                )}

                {voiceError && (
                  <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-red-500/40 bg-red-950/60 px-3.5 py-2.5 text-[12.5px] text-red-100">
                    <span className="leading-snug">{voiceError.message}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const retry = voiceError.retryText;
                        setVoiceError(null);
                        void handleVoiceCommand(retry);
                      }}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#FF6360] px-3 text-[11.5px] font-semibold text-white hover:bg-[#F2524F] transition cursor-pointer"
                    >
                      <RotateCcw className="size-3" />
                      <span>Retry</span>
                    </button>
                  </div>
                )}
                <div ref={transcriptEndRef} />
              </div>
            )}
          </div>

          {/* Compact Bottom Floating Controls Stack (pure black theme, matching screenshot proportions) */}
          <div className="relative z-20 mx-auto w-full max-w-md px-3.5 pb-3.5 pt-1 flex flex-col gap-2 shrink-0">
            {/* 1. Compact Floating "Go ahead" Status Pill */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  unlockAudioPlayback();
                  if (isSpeakingRef.current) {
                    stopActiveSpeech();
                    setStatusText("Go ahead");
                    setPhase(micMutedRef.current ? "muted" : "listening");
                  } else {
                    toggleMicMute();
                  }
                }}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-[#141418] border border-white/[0.08] px-4 text-[13px] font-semibold text-white shadow-[0_4px_16px_rgba(0,0,0,0.5)] hover:bg-[#1D1D24] active:scale-[0.98] transition cursor-pointer max-w-[85vw]"
              >
                <AudioLines
                  className={cn(
                    "size-3.5 shrink-0 text-white",
                    (phase === "speaking" || phase === "thinking" || isTranscribing) &&
                      "animate-pulse",
                  )}
                />
                <span className="truncate">
                  {phase === "speaking"
                    ? "Speaking…"
                    : phase === "thinking"
                      ? "Thinking…"
                      : isTranscribing
                        ? "Transcribing…"
                        : interimTranscript
                          ? "Hearing you…"
                          : micMuted
                            ? "Muted"
                            : "Go ahead"}
                </span>
              </button>
            </div>

            {/* 2. Compact Four-Button Floating Pill Dock */}
            <div className="relative grid grid-cols-4 gap-2">
              {mediaMenuOpen && (
                <div className="absolute bottom-[56px] left-0 z-40 w-52 rounded-2xl border border-white/10 bg-[#121216] p-1.5 shadow-[0_14px_38px_rgba(0,0,0,0.8)] space-y-0.5">
                  <button
                    type="button"
                    onClick={() => void startCameraShare("environment")}
                    className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-white hover:bg-white/10 transition cursor-pointer"
                  >
                    <Camera className="size-4 text-neutral-200 shrink-0" />
                    <span>Share camera</span>
                  </button>
                  <button
                    type="button"
                    onClick={openScreenSharePrompt}
                    className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-white hover:bg-white/10 transition cursor-pointer"
                  >
                    <MonitorUp className="size-4 text-neutral-200 shrink-0" />
                    <span>Share screen</span>
                  </button>
                  {mediaMode !== "none" && (
                    <>
                      <div className="my-1 border-t border-white/[0.08]" />
                      {mediaMode === "camera" && (
                        <button
                          type="button"
                          onClick={() => {
                            setMediaMenuOpen(false);
                            flipCameraFacing();
                          }}
                          className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-neutral-100 hover:bg-white/10 transition cursor-pointer"
                        >
                          <SwitchCamera className="size-4 text-neutral-300 shrink-0" />
                          <span>
                            {cameraFacing === "environment"
                              ? "Switch to front"
                              : "Switch to back"}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMediaMenuOpen(false);
                          stopMediaShare();
                        }}
                        className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-red-400 hover:bg-red-500/15 transition cursor-pointer"
                      >
                        <X className="size-4 shrink-0" />
                        <span>Stop sharing</span>
                      </button>
                    </>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  setMemoryOpen(false);
                  setVoiceMenuOpen(false);
                  setSectionsMenuOpen(false);
                  setMediaMenuOpen((v) => !v);
                }}
                title="Share camera or screen"
                aria-label="Share camera or screen"
                className={cn(
                  "flex h-12 items-center justify-center rounded-full border shadow-[0_2px_10px_rgba(0,0,0,0.45)] active:scale-[0.96] transition cursor-pointer",
                  mediaMode !== "none" || mediaMenuOpen
                    ? "bg-white border-white text-black"
                    : "bg-[#141418] border-white/[0.08] text-white hover:bg-[#1E1E25]",
                )}
              >
                <Video className="size-[18px] stroke-[1.9]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  unlockAudioPlayback();
                  const next = !soundEnabledRef.current;
                  setSoundEnabled(next);
                  soundEnabledRef.current = next;
                  if (!next) stopActiveSpeech();
                  if (next) playMicroSound("command");
                }}
                title={soundEnabled ? "Mute speaker" : "Unmute speaker"}
                aria-label={soundEnabled ? "Mute speaker" : "Unmute speaker"}
                className={cn(
                  "flex h-12 items-center justify-center rounded-full border shadow-[0_2px_10px_rgba(0,0,0,0.45)] active:scale-[0.96] transition cursor-pointer",
                  soundEnabled
                    ? "bg-[#141418] border-white/[0.08] text-white hover:bg-[#1E1E25]"
                    : "bg-red-950/70 border-red-500/40 text-red-300 hover:bg-red-900/70",
                )}
              >
                {soundEnabled ? (
                  <Volume2 className="size-[18px] stroke-[1.9]" />
                ) : (
                  <VolumeX className="size-[18px] stroke-[1.9]" />
                )}
              </button>

              <button
                type="button"
                onClick={toggleMicMute}
                title={micMuted ? "Unmute microphone" : "Mute microphone"}
                aria-label={micMuted ? "Unmute microphone" : "Mute microphone"}
                className={cn(
                  "flex h-12 flex-col items-center justify-center gap-0.5 rounded-full border shadow-[0_2px_10px_rgba(0,0,0,0.45)] active:scale-[0.96] transition cursor-pointer",
                  micMuted
                    ? "bg-red-950/70 border-red-500/40 text-red-300 hover:bg-red-900/70"
                    : "bg-[#141418] border-white/[0.08] text-white hover:bg-[#1E1E25]",
                )}
              >
                {micMuted ? (
                  <MicOff className="size-[17px] stroke-[1.9]" />
                ) : (
                  <Mic className="size-[17px] stroke-[1.9]" />
                )}
                <span className="flex items-center gap-[2.5px]" aria-hidden="true">
                  {waveBars.slice(0, 5).map((bar, i) => (
                    <span
                      key={i}
                      className={cn(
                        "block size-[2.5px] rounded-full transition-transform duration-75",
                        micMuted ? "bg-red-300/60" : "bg-white",
                      )}
                      style={{
                        opacity: micMuted ? 0.45 : Math.max(0.28, Math.min(1, bar + 0.12)),
                        transform: micMuted
                          ? "scale(1)"
                          : `scale(${Math.max(0.85, Math.min(1.4, 0.8 + bar * 0.65))})`,
                      }}
                    />
                  ))}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMemoryOpen(false);
                  setVoiceMenuOpen(false);
                  setMediaMenuOpen(false);
                  setSectionsMenuOpen(false);
                  setSettingsOpen((v) => !v);
                }}
                title="Voice & model settings"
                aria-label="Voice and model settings"
                className={cn(
                  "relative flex h-12 items-center justify-center rounded-full border shadow-[0_2px_10px_rgba(0,0,0,0.45)] active:scale-[0.96] transition cursor-pointer",
                  settingsOpen
                    ? "bg-white border-white text-black"
                    : "bg-[#141418] border-white/[0.08] text-white hover:bg-[#1E1E25]",
                )}
              >
                <Settings className="size-[18px] stroke-[1.9]" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 right-0 flex size-5 items-center justify-center rounded-full bg-[#1C1C23] text-white border border-white/15 shadow-sm"
                >
                  <Atom className="size-3 stroke-[2]" />
                </span>
              </button>
            </div>

            {/* 3. Pending Image / File Attachment Chips */}
            {pendingAttachments.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 px-1">
                {pendingAttachments.map((att) => (
                  <div
                    key={att.id}
                    className="relative flex items-center gap-1.5 rounded-xl bg-[#18181F] border border-white/15 pr-1.5 pl-1.5 py-1 text-[11.5px] text-white"
                  >
                    {att.kind === "image" && att.previewUrl ? (
                      <img
                        src={att.previewUrl}
                        alt={att.name}
                        className="size-7 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <div className="flex size-7 items-center justify-center rounded-lg bg-white/10 shrink-0">
                        <FileText className="size-3.5 text-neutral-200" />
                      </div>
                    )}
                    <span className="max-w-[110px] truncate text-neutral-200">{att.name}</span>
                    <button
                      type="button"
                      onClick={() => removePendingAttachment(att.id)}
                      className="flex size-5 items-center justify-center rounded-full bg-white/10 text-neutral-200 hover:bg-white/25 transition cursor-pointer"
                      aria-label={`Remove ${att.name}`}
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 4. Compact Bottom Input Pill + Coral Hang-Up Button */}
            <div className="relative flex items-center gap-2">
              {voiceMenuOpen && (
                <div className="absolute bottom-[56px] left-0 z-40 w-52 rounded-2xl border border-white/10 bg-[#121216] p-1.5 shadow-[0_14px_38px_rgba(0,0,0,0.75)] space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceMenuOpen(false);
                      imageInputRef.current?.click();
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-white hover:bg-white/10 cursor-pointer"
                  >
                    <ImagePlus className="size-3.5 text-neutral-200 shrink-0" />
                    <span>Upload image</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceMenuOpen(false);
                      cameraInputRef.current?.click();
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-white hover:bg-white/10 cursor-pointer"
                  >
                    <Camera className="size-3.5 text-neutral-200 shrink-0" />
                    <span>Take photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-white hover:bg-white/10 cursor-pointer"
                  >
                    <Paperclip className="size-3.5 text-neutral-200 shrink-0" />
                    <span>Upload file</span>
                  </button>
                  <div className="my-1 border-t border-white/[0.08]" />
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceMenuOpen(false);
                      setCursorChoiceOpen(true);
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-neutral-100 hover:bg-white/10 cursor-pointer"
                  >
                    <MousePointer2 className="size-3.5 text-neutral-300 shrink-0" />
                    <span>Cursor Agent</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceMenuOpen(false);
                      setSessionTurns([]);
                      setLiveTranscript("");
                      setInterimTranscript("");
                      setComposerText("");
                      setPendingAttachments([]);
                      setAssistantReply("");
                      setVoiceError(null);
                      lastAssistantTurnRef.current = "";
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-red-400 hover:bg-red-500/15 cursor-pointer"
                  >
                    <Trash2 className="size-3.5 shrink-0" />
                    <span>Clear transcript</span>
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  unlockAudioPlayback();
                  const cmd = composerText.trim();
                  const atts = pendingAttachmentsRef.current;
                  if (!cmd && atts.length === 0) return;
                  setComposerText("");
                  void handleVoiceCommand(cmd, atts);
                }}
                className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#141418] border border-white/[0.08] pl-1.5 pr-1.5 transition focus-within:border-white/25"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSettingsOpen(false);
                    setMemoryOpen(false);
                    setMediaMenuOpen(false);
                    setSectionsMenuOpen(false);
                    setVoiceMenuOpen((v) => !v);
                  }}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#24242C] text-white hover:bg-[#2F2F39] active:scale-95 transition cursor-pointer"
                  title="Upload image or file"
                  aria-label="Upload image or file"
                >
                  <Plus className="size-4 stroke-[2.2]" />
                </button>
                <input
                  type="text"
                  value={composerText}
                  onChange={(e) => setComposerText(e.target.value)}
                  onPaste={(e) => {
                    const files = Array.from(e.clipboardData?.files || []);
                    if (files.length > 0) {
                      e.preventDefault();
                      void processSelectedFiles(files);
                    }
                  }}
                  placeholder={pendingAttachments.length > 0 ? "Ask about this…" : "Ask anything"}
                  className="w-full min-w-0 flex-1 bg-transparent text-[14px] font-normal text-white placeholder:text-neutral-500 outline-none select-text"
                />
                {(composerText.trim() || pendingAttachments.length > 0) && (
                  <button
                    type="submit"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-black hover:bg-neutral-200 active:scale-95 transition cursor-pointer"
                    aria-label="Send message"
                  >
                    <ArrowUp className="size-3.5 stroke-[2.5]" />
                  </button>
                )}
              </form>

              <button
                type="button"
                onClick={deactivate}
                className="flex h-12 w-[66px] sm:w-[74px] shrink-0 items-center justify-center rounded-full bg-[#FF6360] text-white shadow-[0_4px_14px_rgba(255,99,96,0.3)] hover:bg-[#F2524F] active:scale-[0.96] transition cursor-pointer"
                title="End voice call"
                aria-label="End voice call"
              >
                <PhoneOff className="size-5 stroke-[2]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {active && uiMode === "cursor" && (
        <>
          {/* FLOATING CURSOR AGENT BAR — high contrast & larger >=40-44px touch targets */}
          <div
            data-voice-cursor-ui="true"
            className="fixed top-3 left-1/2 z-[120] -translate-x-1/2 w-[min(95vw,600px)] select-none"
          >
            <div className="flex flex-col gap-2">
              <div className="flex h-14 items-center justify-between gap-2 rounded-full border-2 border-[#C8BAF0]/55 bg-[#08080E]/96 px-2.5 shadow-[0_14px_44px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <AstraVoiceOrb
                    audioLevelRef={audioLevelRef}
                    paused={micMuted && phase === "muted"}
                    activePulse={phase === "speaking" || phase === "thinking" || phase === "acting"}
                    onTap={() => {
                      unlockAudioPlayback();
                      if (isSpeakingRef.current) {
                        stopActiveSpeech();
                        setStatusText("Listening — go ahead");
                        setPhase(micMutedRef.current ? "muted" : "listening");
                      } else {
                        toggleMicMute();
                      }
                    }}
                    ariaLabel="Voice Cursor orb"
                    dotScale={0.95}
                    className="size-10 shrink-0"
                  />

                  <div className="flex h-5 items-center gap-0.5 shrink-0" aria-hidden="true">
                    {waveBars.map((bar, idx) => (
                      <span
                        key={idx}
                        className={cn(
                          "w-[3px] rounded-full transition-transform duration-75",
                          phase === "muted"
                            ? "bg-neutral-500"
                            : phase === "typing" || phase === "acting" || phase === "autonomous"
                              ? "bg-emerald-400"
                              : "bg-gradient-to-t from-[#8e4fa0] via-[#f4b6d2] to-[#7f9bc8]",
                        )}
                        style={{
                          height: "20px",
                          transform: `scaleY(${phase === "muted" ? 0.2 : bar})`,
                        }}
                      />
                    ))}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13.5px] font-semibold text-white">
                      {mission && !mission.paused
                        ? `Cycle #${mission.cycleCount} · ${mission.currentMilestone}`
                        : isTranscribing
                          ? "Transcribing…"
                          : liveTranscript || statusText}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {mission && (
                    <button
                      type="button"
                      onClick={() => setMissionExpanded((v) => !v)}
                      className="flex h-10 items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-2.5 text-xs font-mono font-semibold text-emerald-100 tabular-nums hover:bg-emerald-500/30 transition cursor-pointer"
                      title="Toggle Autonomous Run Details"
                    >
                      <span>{formatElapsedHms(elapsedMs)}</span>
                      {missionExpanded ? (
                        <ChevronUp className="size-3.5" />
                      ) : (
                        <ChevronDown className="size-3.5" />
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setUiMode("voice")}
                    className="flex size-10 items-center justify-center rounded-full text-white hover:bg-white/15 transition cursor-pointer"
                    title="Expand full-screen Voice Assistant"
                    aria-label="Expand full-screen Voice Assistant"
                  >
                    <Maximize2 className="size-4" />
                  </button>

                  <button
                    type="button"
                    onClick={toggleMicMute}
                    className={cn(
                      "flex size-10 items-center justify-center rounded-full transition cursor-pointer",
                      micMuted
                        ? "bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                        : "bg-[#7863C4] text-white hover:bg-[#8B76D6]",
                    )}
                    title={micMuted ? "Resume listening" : "Mute microphone"}
                    aria-label={micMuted ? "Resume listening" : "Mute microphone"}
                  >
                    {micMuted ? <MicOff className="size-4" /> : <Mic className="size-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      unlockAudioPlayback();
                      const personas = MYCROFT_TTS_PERSONAS;
                      const curIdx = personas.findIndex((p) => p.id === voicePersona.id);
                      const nextPersona = personas[(curIdx + 1) % personas.length];
                      voicePersonaRef.current = nextPersona;
                      setVoicePersona(nextPersona);
                      toast.success(`${voiceProviderLabel}: ${nextPersona.name}`);
                      speakShort(`Hey friend, it's ${nextPersona.name}! What should we tackle together?`);
                    }}
                    className="hidden sm:inline-flex h-10 items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer whitespace-nowrap"
                    title="Switch Voice Persona"
                  >
                    <span>{voicePersona.name}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      unlockAudioPlayback();
                      const next = !soundEnabledRef.current;
                      setSoundEnabled(next);
                      soundEnabledRef.current = next;
                      if (!next) {
                        stopActiveSpeech();
                      }
                      if (next) playMicroSound("command");
                    }}
                    className={cn(
                      "flex size-10 items-center justify-center rounded-full transition cursor-pointer",
                      soundEnabled
                        ? "text-white hover:bg-white/15"
                        : "text-red-300 hover:bg-white/15",
                    )}
                    title={soundEnabled ? "Mute voice & sounds" : "Enable voice & sounds"}
                    aria-label={soundEnabled ? "Mute voice & sounds" : "Enable voice & sounds"}
                  >
                    {soundEnabled ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setMemoryOpen((v) => !v)}
                    className={cn(
                      "hidden sm:flex size-10 items-center justify-center rounded-full transition cursor-pointer",
                      memoryOpen
                        ? "bg-white text-black"
                        : "text-white hover:bg-white/15",
                    )}
                    title="Remembered chats & partner memory"
                    aria-label="Remembered chats & partner memory"
                  >
                    <History className="size-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setQuickCommandOpen((v) => !v)}
                    className={cn(
                      "flex size-10 items-center justify-center rounded-full transition cursor-pointer",
                      quickCommandOpen
                        ? "bg-white text-black"
                        : "text-white hover:bg-white/15",
                    )}
                    title="Type a message or cursor command"
                    aria-label="Type a message or cursor command"
                  >
                    <Keyboard className="size-4" />
                  </button>

                  <button
                    type="button"
                    onClick={deactivate}
                    className="flex size-10 items-center justify-center rounded-full bg-white text-black hover:bg-neutral-200 transition cursor-pointer"
                    title="Close Voice Cursor (Esc)"
                    aria-label="Close Voice Cursor"
                  >
                    <X className="size-5" />
                  </button>
                </div>
              </div>

              {/* Instant Voice Cursor Reply Bubble */}
              {assistantReply && !missionExpanded && !memoryOpen && (
                <div className="flex items-start justify-between gap-3 rounded-2xl border border-white/25 bg-[#0C0C14]/96 px-4 py-3 text-sm text-white shadow-2xl backdrop-blur-xl">
                  <div className="min-w-0 leading-relaxed">
                    {liveTranscript && (
                      <div className="text-xs font-semibold text-[#F7BBD7] truncate mb-1">
                        You · {liveTranscript}
                      </div>
                    )}
                    <div className="font-medium">{assistantReply}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAssistantReply("")}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full text-neutral-200 hover:bg-white/15 hover:text-white cursor-pointer"
                    aria-label="Dismiss reply"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              {/* Persistent Partner Memory & Recent Voice Chats Drawer */}
              {memoryOpen && (
                <div className="rounded-2xl border border-[#a99bd6]/25 bg-[#050507]/96 p-3 text-xs text-neutral-200 shadow-2xl backdrop-blur-2xl space-y-2.5 max-h-[300px] overflow-y-auto">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">Remembered Conversations</span>
                    <div className="flex items-center gap-1.5">
                      {(memorySnapshot.turns.length > 0 || memorySnapshot.facts.length > 0) && (
                        <button
                          type="button"
                          onClick={() => {
                            void clearVoiceMemory().then((empty) => {
                              memoryRef.current = empty;
                              setMemorySnapshot(empty);
                              toast.success("Cleared voice memory");
                            });
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[11px] text-red-200 hover:bg-red-500/20 transition cursor-pointer"
                        >
                          <Trash2 className="size-3" />
                          <span>Clear</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setMemoryOpen(false)}
                        className="rounded-full p-0.5 text-neutral-400 hover:text-white cursor-pointer"
                        aria-label="Close memory panel"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  {memorySnapshot.facts.length > 0 && (
                    <div className="space-y-1 border-t border-white/10 pt-2">
                      <div className="text-[10px] uppercase tracking-wider text-[#a99bd6]">
                        What I Remember About You
                      </div>
                      <div className="space-y-1 text-[11px] text-neutral-300">
                        {memorySnapshot.facts.slice(-5).map((fact, idx) => (
                          <div key={`${idx}-${fact.slice(0, 12)}`} className="leading-snug">
                            • {fact}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {memorySnapshot.turns.length > 0 ? (
                    <div className="space-y-1.5 border-t border-white/10 pt-2">
                      <div className="text-[10px] uppercase tracking-wider text-neutral-400">
                        Recent Voice Chats
                      </div>
                      <div className="space-y-1.5">
                        {memorySnapshot.turns.slice(-6).map((turn) => (
                          <div key={turn.id} className="leading-snug text-[11px]">
                            <span
                              className={
                                turn.role === "user"
                                  ? "font-medium text-[#f4b6d2]"
                                  : "font-medium text-[#a99bd6]"
                              }
                            >
                              {turn.role === "user" ? "You: " : "MyGen: "}
                            </span>
                            <span className="text-neutral-200">{turn.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] text-neutral-400 border-t border-white/10 pt-2">
                      No past voice chats saved yet — start talking and I&apos;ll remember everything!
                    </div>
                  )}
                </div>
              )}

              {/* Compact Autonomous Run Drawer */}
              {mission && missionExpanded && (
                <div className="rounded-2xl border border-white/15 bg-[#050507]/96 p-3 text-xs text-neutral-200 shadow-2xl backdrop-blur-2xl space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">{mission.goal}</div>
                      <div className="text-[11px] text-neutral-400 font-mono tabular-nums mt-0.5">
                        Cycle #{mission.cycleCount} · {formatElapsedHms(elapsedMs)} /{" "}
                        {String(mission.targetHours).padStart(2, "0")}:00:00
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {[5, 10].map((hrs) => (
                        <button
                          key={hrs}
                          type="button"
                          onClick={() =>
                            setMission((prev) => (prev ? { ...prev, targetHours: hrs } : null))
                          }
                          className={cn(
                            "rounded-md px-2 py-0.5 text-[11px] font-mono tabular-nums transition cursor-pointer",
                            mission.targetHours === hrs
                              ? "bg-[#8f7fc0] text-white font-semibold"
                              : "bg-white/[0.06] text-neutral-400 hover:text-white",
                          )}
                        >
                          {hrs}h
                        </button>
                      ))}
                    </div>
                  </div>

                  {mission.completedSteps.length > 0 && (
                    <div className="border-t border-white/10 pt-2 space-y-1 text-[11px] text-neutral-300">
                      {mission.completedSteps.slice(-3).map((step, idx) => (
                        <div key={`${idx}-${step}`} className="truncate">
                          • {step}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-1.5 border-t border-white/10 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const willPause = !mission.paused;
                        setMission((prev) => (prev ? { ...prev, paused: willPause } : null));
                        if (!willPause) {
                          scheduleNextAutonomousCycle(300);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/15 transition cursor-pointer"
                    >
                      {mission.paused ? <Play className="size-3" /> : <Pause className="size-3" />}
                      <span>{mission.paused ? "Resume" : "Pause"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopMissionOnly}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-500/35 bg-red-500/15 px-2.5 py-1 text-[11px] font-medium text-red-200 hover:bg-red-500/25 transition cursor-pointer"
                    >
                      <Square className="size-3" />
                      <span>Stop Run</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Optional inline command input */}
              {quickCommandOpen && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    unlockAudioPlayback();
                    const cmd = quickCommandText.trim();
                    if (!cmd) return;
                    setQuickCommandText("");
                    void handleVoiceCommand(cmd);
                  }}
                  className="flex h-13 items-center gap-2 rounded-full border-2 border-white/25 bg-[#0B0B12]/96 pl-4 pr-1.5 shadow-2xl backdrop-blur-xl focus-within:border-white"
                >
                  <input
                    type="text"
                    value={quickCommandText}
                    onChange={(e) => setQuickCommandText(e.target.value)}
                    placeholder='Ask MyGen or say "open Builder", "build CRM"'
                    className="flex-1 bg-transparent py-1 text-[14.5px] font-medium text-white placeholder:text-[#A8A8B8] outline-none"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-black hover:bg-neutral-200 transition cursor-pointer"
                    aria-label="Run voice command"
                  >
                    <Send className="size-4" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* LIVE SCREEN CURSOR */}
          <div
            data-voice-cursor-ui="true"
            className="pointer-events-none fixed inset-0 z-[115] overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="absolute transition-[left,top] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                left: `${cursorPos.xPct}%`,
                top: `${cursorPos.yPct}%`,
                transform: "translate(-4px, -4px)",
              }}
            >
              {clickBurstKey > 0 && (
                <span
                  key={clickBurstKey}
                  className="absolute -left-3.5 -top-3.5 size-10 rounded-full border-2 border-[#a99bd6] bg-[#8f7fc0]/20 animate-ping"
                />
              )}

              <div className="relative flex items-start gap-1.5">
                {cursorMode === "typing" ? (
                  <div className="relative flex items-center justify-center">
                    <div className="flex h-7 w-4 items-center justify-center rounded-full border border-emerald-300/80 bg-[#06131f]/90 shadow-[0_0_16px_rgba(52,211,153,0.55)]">
                      <span className="h-4 w-0.5 rounded-full bg-emerald-300 animate-pulse" />
                    </div>
                  </div>
                ) : (
                  <div className="relative drop-shadow-[0_4px_14px_rgba(143,127,192,0.75)]">
                    <svg
                      width="26"
                      height="30"
                      viewBox="0 0 28 32"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M3 2.5L23.5 14.5L13.5 17.5L9.5 27.5L3 2.5Z"
                        fill="#8f7fc0"
                        stroke="#FFFFFF"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}

                {cursorLabel && (
                  <div className="mt-2.5 ml-1 rounded-full border border-[#a99bd6]/40 bg-[#050507]/95 px-2.5 py-0.5 text-[11px] font-medium text-[#f4f4f6] shadow-lg backdrop-blur-md whitespace-nowrap">
                    {cursorLabel}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {cursorChoiceOpen && (
        <div
          className="fixed inset-0 z-[100002] flex items-center justify-center bg-black/75 px-5 backdrop-blur-xs"
          onClick={() => setCursorChoiceOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-3xl border border-white/15 bg-[#121218] p-6 text-white shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-white">
                  Where would you like to go?
                </h2>
                <p className="mt-1 text-[13px] text-neutral-400">
                  Choose Cursor Agent or open Win 11 software.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCursorChoiceOpen(false)}
                aria-label="Close chooser"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-neutral-200 hover:bg-white/20 transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCursorChoiceOpen(false);
                  setUiMode("cursor");
                }}
                className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-white/12 bg-[#1A1A22] px-4 py-5 text-center transition hover:border-white/35 hover:bg-[#23232E] active:scale-[0.98] cursor-pointer"
              >
                <div className="flex size-11 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-300 border border-violet-400/30">
                  <MousePointer2 className="size-5" />
                </div>
                <div>
                  <div className="text-[14px] font-semibold text-white">Cursor Agent</div>
                  <div className="mt-0.5 text-[11px] text-neutral-400">Auto-control screen</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCursorChoiceOpen(false);
                  deactivate();
                  setWin11Open(true);
                }}
                className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-white/12 bg-[#1A1A22] px-4 py-5 text-center transition hover:border-sky-400/50 hover:bg-[#182331] active:scale-[0.98] cursor-pointer"
              >
                <div className="flex size-11 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300 border border-sky-400/30">
                  <Monitor className="size-5" />
                </div>
                <div>
                  <div className="text-[14px] font-semibold text-white">Win 11</div>
                  <div className="mt-0.5 text-[11px] text-neutral-400">Open OS software</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      <MyGenLinuxDesktop
        open={win11Open}
        onClose={() => setWin11Open(false)}
        defaultFullscreen={true}
      />
    </VoiceCursorContext.Provider>
  );
}
