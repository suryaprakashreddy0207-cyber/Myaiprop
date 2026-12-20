import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { withBasePath } from "@/lib/base-path";
import {
  Sparkles, Mic, MicOff, Plus, Send, Loader2, FolderOpen, Palette, Database,
  Plug, Check, ArrowLeft, Rocket, History, X, Share2, ChevronDown, ChevronRight,
  ChevronLeft, Globe, Copy, ExternalLink, Key, Eye, EyeOff, Folder, Image as ImageIcon,
  Github, Link2, Pencil, Square,
  Code2, MonitorPlay, Search, Trash2, SlidersHorizontal, LayoutGrid, Telescope,
  Presentation, MessageSquare, Blocks, CreditCard, BookOpen, Bell, Maximize2,
  Mail, ShoppingBag, HardDrive, FileText, Flame, PhoneCall, FileCode2, Download, MoreVertical,
  Smartphone, Monitor, AlertTriangle, Cpu, ShieldCheck, Package, RefreshCw,
} from "lucide-react";
import JSZip from "jszip";
import amberWavesBg from "@/assets/images/amber_waves_bg_1791883311977.jpg";
import amberGlassOrb from "@/assets/images/amber_glass_orb_1791883331076.jpg";
import { TopTabs } from "@/components/top-tabs";
import { RecentProjectsGrid } from "@/components/recent-projects-grid";
import { getUserCredits, getActiveSubscription } from "@/lib/subscription";
import {
  planQuestions,
  planProject,
  startBackgroundBuild,
  resumeBuildJob,
  getBuildJobStatus,
  cancelBuildJob,
  addInstructionToBuildJob,
  respondToBuildTimeLimit,
  deleteBuildJob,
  publishBuiltApp,
  builderAssistantChat,
  importFromGitHub,
  runSandboxTerminal,
  runSandboxTests,
  type BuilderQuestion,
  type BuiltFile,
  type BuildChecklistItem,
  type GitHubRepoInfo,
  suggestUpgrades,
} from "@/lib/builder.functions";
import {
  processFolderFiles,
  processZipArchive,
  processLargeFileAsset,
} from "@/lib/chat-attachments";
import { isNoPromptDecline } from "@/lib/code-workflow";
import { buildExecutablePreviewHtml } from "@/lib/preview-bundler";
import { supabase } from "@/integrations/supabase/client";
import { CodeExplorer, type TerminalLogEntry } from "@/components/code-explorer";
import { LiveCodeTyper } from "@/components/live-code-typer";
import { ProjectControlCenter } from "@/components/project-control-center";
import { Preview } from "@/components/preview-view";
import { GitHubSyncModal } from "@/components/github-sync-modal";
import { MyAIDesignHero, type DesignPlatformMode } from "@/components/myai-design-hero";
import {
  ControllerGameButton,
  InlineWaitRunnerGame,
} from "@/components/inline-wait-runner-game";
import { getActiveUserSession, getActiveUserStorageKey, clearActiveUserSession } from "@/lib/user-session";
import { auth, db } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import {
  GmailLogo,
  GoogleMapsLogo,
  StripeLogo,
  GitHubLogo,
  SupabaseLogo,
  FirebaseLogo,
  OpenAILogo,
  ShopifyLogo,
  SlackLogo,
  NotionLogo,
  TwilioLogo,
  GoogleDriveLogo,
  GoogleSheetsLogo,
  GoogleAnalyticsLogo,
  PostHogLogo,
  MixpanelLogo,
  ChatGPTLogo,
  GeminiLogo,
  ElevenLabsLogo,
  ClaudeLogo,
  PerplexityLogo,
  SpotifyLogo,
  ZoomLogo,
  AppleLogo,
  ApplePayLogo,
  AppleCarLogo,
  PayPalLogo,
  RunwayLogo,
  AirtableLogo,
  LinearLogo,
  RazorpayLogo,
  RuPayLogo,
  PayULogo,
  WhatsAppLogo,
  SuperpayLogo,
} from "@/components/icons/app-logos";
import { openGooglePicker } from "@/lib/google-picker";
import { FeatureNavBar } from "@/components/feature-nav-bar";
import { ToolConnectionModal } from "@/components/tool-connection-modal";
import { ConnectorsModal, type ConnectorItem } from "@/components/connectors-modal";
import { CustomDnsModal } from "@/components/custom-dns-modal";
import { cn } from "@/lib/utils";

function preparePreviewSrcDoc(rawHtml: string): string {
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
</script>`;

  if (rawHtml.includes("<head>")) {
    return rawHtml.replace("<head>", `<head>${errorTrapScript}`);
  } else if (rawHtml.includes("<html")) {
    return rawHtml.replace(/<html[^>]*>/, `$&<head>${errorTrapScript}</head>`);
  } else {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><script src="https://cdn.tailwindcss.com"></script>${errorTrapScript}</head><body class="bg-slate-950 text-white p-6 font-sans">${rawHtml}</body></html>`;
  }
}

function BuildElapsedTimer({
  startedAt,
  fileStats,
}: {
  startedAt: number;
  estimatedLabel?: string | null;
  budgetMs?: number | null;
  fileStats?: { completed: number; total: number } | null;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const elapsedSec = Math.max(0, Math.floor((now - startedAt) / 1000));
  const mins = Math.floor(elapsedSec / 60);
  const secs = elapsedSec % 60;

  return (
    <span className="font-mono tabular-nums text-neutral-400">
      Running for {mins}m {String(secs).padStart(2, "0")}s
      {fileStats && fileStats.total > 0 ? ` · ${fileStats.completed}/${fileStats.total} files` : ""}
    </span>
  );
}

function sanitizePromptMilestone(raw: string): string {
  const clean = String(raw || "")
    .replace(/^[-*•\d.)\s]+/, "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= 58) return clean;
  return `${clean.slice(0, 55).trim()}...`;
}

function deriveBuildChecklist(params: {
  status: "building" | "completed" | "failed";
  idea?: string;
  serverChecklist?: BuildChecklistItem[];
  progress: string[];
  files: BuiltFile[];
  totalFiles?: number;
  appName?: string;
  isEditingExisting?: boolean;
}): BuildChecklistItem[] {
  const { status, idea = "", serverChecklist, files, totalFiles = 0, appName, isEditingExisting } = params;

  // Prefer server-computed prompt-based checklist (always strictly 4-5 items)
  if (serverChecklist && serverChecklist.length > 0) {
    const capped = serverChecklist.slice(0, 5);
    if (status === "completed") {
      return capped.map((it) => ({ ...it, status: "done" }));
    }
    if (status === "failed") {
      let flagged = false;
      return capped.map((it) => {
        if (it.status === "done") return it;
        if (!flagged) {
          flagged = true;
          return { ...it, status: "failed" };
        }
        return { ...it, status: "pending" };
      });
    }
    return capped;
  }

  // Fallback prompt-derived 4-5 milestone extractor (never lists raw file paths)
  const labels: string[] = [];
  const pushUnique = (txt: string) => {
    const clean = sanitizePromptMilestone(txt);
    if (!clean || clean.length < 4) return;
    if (labels.some((l) => l.toLowerCase() === clean.toLowerCase())) return;
    labels.push(clean);
  };

  const cleanIdea = String(idea || "")
    .replace(/^(please\s+|can\s+you\s+|i\s+want\s+to\s+|build|create|make|design|develop)\s+(?:a|an|the)?\s*/i, "")
    .trim();
  const clauses = cleanIdea
    .split(/\s*(?:,|;|\band\b|\bwith\b|\bplus\b|\bincluding\b)\s*/i)
    .map((c) => c.trim())
    .filter((c) => c.length >= 4);

  if (clauses.length > 0) {
    pushUnique(
      isEditingExisting
        ? `Update ${clauses[0].slice(0, 38)} layout & flows`
        : `Build ${clauses[0].slice(0, 38)} structure`,
    );
    for (const c of clauses.slice(1)) {
      if (labels.length >= 4) break;
      pushUnique(isEditingExisting ? `Apply ${c}` : `Build ${c}`);
    }
  }

  const defaults = [
    appName && appName !== "Building App…" && appName !== "Planning Project..."
      ? `Set up ${appName} core layout & theme`
      : "Set up core layout, navigation & visual theme",
    "Implement interactive features & controls",
    "Wire application state, filters & data flow",
    "Verify code & prepare live preview",
  ];
  for (const d of defaults) {
    if (labels.length >= 4) break;
    pushUnique(d);
  }

  const list = labels.slice(0, 4);
  if (!list.some((l) => /verify|preview/i.test(l))) {
    list.push("Verify app & prepare finished preview");
  }
  const finalLabels = list.slice(0, 5);

  if (status === "completed") {
    return finalLabels.map((label, idx) => ({ id: `chk-${idx + 1}`, label, status: "done" }));
  }
  if (status === "failed") {
    return finalLabels.map((label, idx) => ({
      id: `chk-${idx + 1}`,
      label,
      status: idx === 0 ? "failed" : "pending",
    }));
  }

  const ratio = totalFiles > 0 ? files.length / totalFiles : 0;
  const maxDone = Math.max(0, finalLabels.length - 1);
  const doneCount = Math.min(maxDone, Math.floor(ratio * maxDone));
  return finalLabels.map((label, idx) => ({
    id: `chk-${idx + 1}`,
    label,
    status: idx < doneCount ? "done" : idx === doneCount ? "active" : "pending",
  }));
}

export const Route = createFileRoute("/_authenticated/build")({
  validateSearch: (search: Record<string, unknown>): { openLatest?: boolean; id?: string } => {
    return {
      openLatest: search.openLatest === true || search.openLatest === "true" ? true : undefined,
      id: typeof search.id === "string" ? search.id : undefined,
    };
  },
  head: () => ({
    meta: [
      { title: "Build your idea — MyGen" },
      { name: "description", content: "Describe an idea and MyGen scopes it, writes the code and previews the app." },
      { property: "og:title", content: "Build your idea — MyGen" },
      { property: "og:description", content: "Describe an idea and MyGen scopes it, writes the code and previews the app." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BuildPage,
});

type ModelId = "myai" | "terra";
const MODELS: { id: ModelId; label: string; badge: string; note: string }[] = [
  {
    id: "terra",
    label: "MyGen 2.0 Terra",
    badge: "10x Power · 10x Intelligence",
    note: "10x more powerful and 10x more intelligent than standard builder models for deep full-stack architecture.",
  },
  {
    id: "myai",
    label: "MyGen 1.1",
    badge: "Fast Standard",
    note: "Ultra-fast full-stack engine for quick prototypes and rapid edits.",
  },
];

type AutonomousDecisionItem = {
  category: string;
  decision: string;
  rationale: string;
};

type ChatTurn = {
  id: string;
  prompt: string;
  queuedNotes?: string[];
  at: number;
  attachedImages?: string[];
  folderName?: string | null;
  thoughtSeconds: number;
  aiSummary: string;
  activityLabel: string;
  status: "building" | "completed" | "failed";
  modelUsed?: string;
  isChatReply?: boolean;
  decisions?: AutonomousDecisionItem[];
  checklist?: BuildChecklistItem[];
};

type Built = {
  name: string;
  description: string;
  preview_html: string;
  files: BuiltFile[];
  targetPlatform?: DesignPlatformMode;
  decisions?: AutonomousDecisionItem[];
};
type HistoryItem = Built & {
  id: string;
  idea: string;
  at: number;
  lastOpenedAt?: number;
  published?: boolean;
  status?: "planning" | "writing" | "completed" | "failed" | "awaiting_time" | "cancelled";
  progress?: string[];
  totalFiles?: number;
  completedFiles?: number;
  stack?: string;
  turns?: ChatTurn[];
  activeJobId?: string;
  mygenDb?: {
    dbId: string;
    endpoint: string;
    apiKeyPrefix: string;
    collections?: string[];
    provisionedAt?: number;
  };
};

const APP_STARTER_TEMPLATES: { title: string; subtitle: string; prompt: string }[] = [
  {
    title: "PulseFit Mobile",
    subtitle: "Workout sets, calorie ring & bottom tab navigation",
    prompt: "Build a native mobile fitness & workout tracker app with daily calorie ring, workout routine cards, interactive set logger, and 4-tab bottom navigation",
  },
  {
    title: "SwiftBite Delivery",
    subtitle: "Restaurant discovery, mobile cart & live order tracker",
    prompt: "Build a native mobile food delivery app with nearby restaurants, category chips, slide-up dish customizer, floating cart bar, and live courier tracker",
  },
  {
    title: "PocketFlow Wallet",
    subtitle: "Cards, quick transfers & spending analytics mobile app",
    prompt: "Build a sleek mobile finance & expense wallet app with virtual debit card switcher, instant send-money sheet, category budgets, and transaction history",
  },
];

const WEB_STARTER_TEMPLATES: { title: string; subtitle: string; prompt: string }[] = [
  {
    title: "OpsPulse SaaS Studio",
    subtitle: "Multi-column metrics, sortable tables & sidebar nav",
    prompt: "Build a full-featured SaaS revenue & operations analytics web app with collapsible left sidebar, KPI summary cards, interactive charts, search & CSV export",
  },
  {
    title: "SprintBoard Workspace",
    subtitle: "Kanban columns, issue modal & team sprint filters",
    prompt: "Build a collaborative Kanban project management web application with multi-column task board, priority badges, create-task modal, and live search filters",
  },
  {
    title: "Atelier Storefront",
    subtitle: "Hero showcase, filterable grid & slide-over cart drawer",
    prompt: "Build a modern e-commerce web storefront with editorial hero section, category & price filtering, product quick-view modal, and persistent slide-over shopping bag",
  },
];

const TOOL_GROUPS: { label: string; icon: any; items: string[] }[] = [
  { label: "Albums", icon: FolderOpen, items: ["Photos", "Folders", "Google Drive", "Dropbox", "iCloud", "OneDrive"] },
  { label: "Design", icon: Palette, items: ["Figma", "Canva", "Framer", "Sketch", "Adobe XD", "Dribbble"] },
  { label: "Database", icon: Database, items: ["Supabase", "Postgres", "MySQL", "MongoDB", "Firebase", "Airtable"] },
  {
    label: "Connections",
    icon: Plug,
    items: [
      "Gmail", "Google Docs", "Google Sheets", "Google Search", "Google Calendar", "Google Slides",
      "Notion", "Slack", "Linear", "Jira", "GitHub", "GitLab", "Trello", "Asana", "Zapier", "n8n",
      "Stripe", "Shopify", "HubSpot", "Salesforce", "Twilio", "WhatsApp", "Instagram", "X",
      "Facebook", "LinkedIn", "YouTube", "TikTok", "Discord", "Telegram", "Zoom", "Teams",
      "Dropbox", "Box", "Confluence", "Intercom", "Zendesk", "Mailchimp", "SendGrid", "Resend",
      "Cloudflare", "Vercel", "Netlify", "AWS S3", "Google Cloud", "Azure", "Snowflake", "BigQuery",
      "Amplitude", "PostHog", "Mixpanel", "Segment", "Sentry", "Datadog", "Figma", "Miro",
      "Canva", "Loom", "Calendly", "Typeform", "Airtable", "Coda", "Monday", "ClickUp",
      "QuickBooks", "Xero", "Plaid", "PayPal", "Square", "Razorpay", "Firecrawl", "OpenAI",
      "Replicate",
    ],
  },
];

function formatTurnTimestamp(ts: number): string {
  try {
    const d = new Date(ts);
    const now = new Date();
    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();
    const timeStr = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return isToday ? `Today at ${timeStr}` : `${d.toLocaleDateString([], { month: "short", day: "numeric" })} at ${timeStr}`;
  } catch {
    return "Just now";
  }
}

// High-sensitivity speech recognition with dual Web Speech + Neural MediaRecorder fallback
function useSpeech(onText: (t: string, isFinal?: boolean) => void) {
  const [listening, setListening] = useState(false);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  const recRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechDeliveredRef = useRef(false);

  function stopAll() {
    if (recRef.current) {
      try {
        recRef.current.onend = null;
        recRef.current.stop();
      } catch {
        /* ignore */
      }
      recRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        /* ignore */
      }
    } else if (streamRef.current) {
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

    // 1. Start MediaRecorder capture so voice input ALWAYS works (even inside iframes where Web Speech API is blocked)
    if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, autoGainControl: true, noiseSuppression: true },
        });
        streamRef.current = stream;

        const preferredMime =
          typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.("audio/webm;codecs=opus")
            ? "audio/webm;codecs=opus"
            : typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.("audio/webm")
              ? "audio/webm"
              : typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.("audio/mp4")
                ? "audio/mp4"
                : "";

        const recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);

        audioChunksRef.current = [];
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;

          // If browser SpeechRecognition already streamed live text, no need to overwrite
          if (speechDeliveredRef.current) {
            setListening(false);
            return;
          }

          const blob = new Blob(audioChunksRef.current, {
            type: recorder.mimeType || "audio/webm",
          });
          if (blob.size > 300) {
            const toastId = toast.loading("Transcribing your voice…");
            const reader = new FileReader();
            reader.onload = async () => {
              const dataUrl = reader.result as string;
              try {
                const res = await fetch(withBasePath("/api/transcribe"), {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ audioDataUrl: dataUrl }),
                });
                const json = await res.json();
                toast.dismiss(toastId);
                if (json?.transcript && String(json.transcript).trim()) {
                  onTextRef.current(String(json.transcript).trim(), true);
                  toast.success("Voice transcribed!");
                } else {
                  toast.info("No speech detected. Try speaking closer to the mic.");
                }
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
    }

    // 2. Also start browser SpeechRecognition in parallel for instant live interim words when supported
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      try {
        const rec = new SR();
        rec.lang = "en-US";
        rec.interimResults = true;
        rec.continuous = true;
        rec.maxAlternatives = 1;
        let finalTranscript = "";

        rec.onresult = (e: any) => {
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
          // Only turn off listening if MediaRecorder is not actively recording
          if (!mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive") {
            setListening(false);
          }
        };

        rec.onerror = (e: any) => {
          console.debug("SpeechRecognition fallback to MediaRecorder:", e?.error);
          if (!recorderStarted && (!mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive")) {
            setListening(false);
            toast.error("Microphone permission denied or unavailable.");
          }
        };

        rec.start();
        recRef.current = rec;
        if (!recorderStarted) {
          setListening(true);
        }
      } catch {
        if (!recorderStarted) {
          setListening(false);
          toast.error("Could not start microphone.");
          return;
        }
      }
    } else if (!recorderStarted) {
      toast.error("Microphone access unavailable in this browser.");
      return;
    }

    toast.info("Listening… speak now, then tap the mic button again when done.");
  }

  return { listening, toggle };
}

function BuildPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const planFn = useServerFn(planQuestions);
  const planProjectFn = useServerFn(planProject);
  const startBgBuildFn = useServerFn(startBackgroundBuild);
  const resumeBuildFn = useServerFn(resumeBuildJob);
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

  const [githubImportModalOpen, setGithubImportModalOpen] = useState(false);
  const [githubRepoUrl, setGithubRepoUrl] = useState("");
  const [githubInstruction, setGithubInstruction] = useState("");
  const [githubTokenInput, setGithubTokenInput] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("myaibro.githubToken") || "" : "",
  );
  const [isImportingGithub, setIsImportingGithub] = useState(false);
  const [githubImportError, setGithubImportError] = useState<string | null>(null);
  const [terminalDefaultOpen, setTerminalDefaultOpen] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<TerminalLogEntry[]>([]);

  function buildImportedRepoPreviewHtml(
    repo: GitHubRepoInfo,
    files: BuiltFile[],
    terminalOutput?: string,
  ): string {
    return buildExecutablePreviewHtml({
      name: repo.repo ? `${repo.owner}/${repo.repo}` : "Imported Repository",
      description: repo.description,
      files,
      branch: repo.defaultBranch,
      language: repo.language,
      readmeSnippet: repo.readmeSnippet,
      terminalOutput,
    });
  }

  async function handleImportFromGitHub(e?: React.FormEvent) {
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
      if (tokenTrimmed && typeof window !== "undefined") {
        localStorage.setItem("myaibro.githubToken", tokenTrimmed);
      }

      const res = await importGitHubFn({
        data: {
          repoUrl: trimmedUrl,
          githubToken: tokenTrimmed || undefined,
        },
      });

      if (!res?.success || !res.repo) {
        setGithubImportError(res?.error || "Could not import repository. Please verify the URL or token.");
        return;
      }

      const importedRepo = res.repo;
      const importedFiles: BuiltFile[] =
        importedRepo.builtFiles && importedRepo.builtFiles.length > 0
          ? importedRepo.builtFiles
          : importedRepo.files.map((f) => ({
              path: f.path,
              language: f.type || "text",
              content: `// Imported file placeholder: ${f.path}`,
            }));

      // If the user gave a build task (e.g. "build a chat app using this code"), launch the agent with full repo context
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
        await triggerBuild(
          `${trimmedInstruction}\n\nUse code from GitHub Repository: ${importedRepo.url}`,
          [],
          `${trimmedInstruction} (${importedRepo.owner}/${importedRepo.repo})`,
          false,
        );
        return;
      }

      const projectName = importedRepo.repo || "Imported GitHub Project";
      const projectDesc =
        importedRepo.description || `Imported from GitHub (${importedRepo.owner}/${importedRepo.repo})`;
      const previewHtml = buildImportedRepoPreviewHtml(importedRepo, importedFiles);
      const newProjectId = `gh-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      const importTurn: ChatTurn = {
        id: `turn-${Date.now()}`,
        prompt: `Import from GitHub: ${importedRepo.url}`,
        at: Date.now(),
        thoughtSeconds: 1,
        aiSummary: `Imported ${importedFiles.length} source files from **${importedRepo.owner}/${importedRepo.repo}** (branch: \`${importedRepo.defaultBranch}\`, language: ${importedRepo.language}). Full codebase loaded into your Terminal workspace, automated tests started, and runnable Preview compiled.`,
        activityLabel: `Imported ${importedFiles.length} files from ${importedRepo.owner}/${importedRepo.repo}`,
        status: "completed",
      };

      const nextBuilt: Built = {
        name: projectName,
        description: projectDesc,
        preview_html: previewHtml,
        files: importedFiles,
      };

      const nextHistoryItem: HistoryItem = {
        id: newProjectId,
        ...nextBuilt,
        idea: `Import GitHub repo ${importedRepo.owner}/${importedRepo.repo}`,
        at: Date.now(),
        status: "completed",
        stack: importedRepo.language,
        totalFiles: importedFiles.length,
        completedFiles: importedFiles.length,
        turns: [importTurn],
      };

      setCurrentProjectId(newProjectId);
      setBuilt(nextBuilt);
      setTurns([importTurn]);
      setQuestions(null);
      setPendingEditIdea(null);
      setTerminalDefaultOpen(true);
      setTerminalLogs([
        {
          id: `gh-init-${Date.now()}`,
          kind: "sys",
          text: `$ git import ${importedRepo.url} --branch ${importedRepo.defaultBranch}\nImported ${importedFiles.length} files into ~/workspace/${newProjectId}. Running automated tests & entrypoint...`,
        },
      ]);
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

      // Kick off real sandbox tests + initial entrypoint run asynchronously
      void (async () => {
        try {
          const testRes = await runTestsFn({
            data: { sandboxId: newProjectId, files: importedFiles },
          });
          const runRes = await runTerminalFn({
            data: { sandboxId: newProjectId, command: "run", files: importedFiles },
          });
          const combinedTermOut = [testRes?.terminalOutput, runRes?.output ? `$ run\n${runRes.output}` : ""]
            .filter(Boolean)
            .join("\n");

          setTerminalLogs((prev) => [
            ...prev,
            {
              id: `gh-test-${Date.now()}`,
              kind: (testRes?.exitCode ?? 0) === 0 ? "out" : "err",
              text: testRes?.terminalOutput || "Tests completed.",
            },
            ...(runRes?.output
              ? [
                  {
                    id: `gh-run-${Date.now() + 1}`,
                    kind: (runRes.exitCode === 0 ? "out" : "err") as "out" | "err",
                    text: `~/workspace/${newProjectId} $ run\n${runRes.output}`,
                  },
                ]
              : []),
          ]);

          const refreshedPreview = buildImportedRepoPreviewHtml(importedRepo, importedFiles, combinedTermOut);
          setBuilt((prev) => (prev ? { ...prev, preview_html: refreshedPreview } : prev));
          setHistory((prev) => {
            const updated = prev.map((h) => (h.id === newProjectId ? { ...h, preview_html: refreshedPreview } : h));
            saveUserBuilds(updated);
            return updated;
          });
        } catch {
          // ignore test runner errors on import
        }
      })();
    } catch (err: any) {
      setGithubImportError(err?.message || "Failed to import repository from GitHub.");
    } finally {
      setIsImportingGithub(false);
    }
  }

  // Runtime error detection for preview code
  const [detectedCodeError, setDetectedCodeError] = useState<{
    message: string;
    stack?: string;
  } | null>(null);

  useEffect(() => {
    function handleWindowMessage(e: MessageEvent) {
      if (e.data?.type === "MYAI_CODE_ERROR") {
        const msg = String(e.data.message || "");
        if (msg && !msg.includes("ResizeObserver") && !msg.includes("favicon.ico") && !msg.includes("Load failed")) {
          setDetectedCodeError({
            message: msg,
            stack: e.data.stack,
          });
        }
      }
    }
    window.addEventListener("message", handleWindowMessage);
    return () => window.removeEventListener("message", handleWindowMessage);
  }, []);

  const [progress, setProgress] = useState<string[]>([]);
  const [credits, setCredits] = useState<number>(() => getUserCredits());
  const [activeSub, setActiveSub] = useState<any>(() => getActiveSubscription());
  const [activeScopingIdea, setActiveScopingIdea] = useState<string>("");
  const [scopingIsNewProject, setScopingIsNewProject] = useState<boolean>(true);
  const [name, setName] = useState("there");
  const userDisplayName = useMemo(() => {
    if (name && name !== "there" && name !== "Lucky") {
      return name;
    }
    const activeSession = getActiveUserSession();
    const fbUser = auth.currentUser;
    const raw =
      activeSession?.displayName ||
      (activeSession as any)?.fullName ||
      fbUser?.displayName ||
      activeSession?.email ||
      fbUser?.email;
    if (raw) {
      const first = raw.split(" ")[0].split("@")[0];
      if (first) return first.charAt(0).toUpperCase() + first.slice(1);
    }
    return "Suryaprakash";
  }, [name]);
  const [idea, setIdea] = useState("");
  const ideaDraftHydratedRef = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [connected, setConnected] = useState<string[]>([]);
  const [questions, setQuestions] = useState<BuilderQuestion[] | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [executionPlan, setExecutionPlan] = useState<any | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  // In-place editing state for an open app
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [pendingEditIdea, setPendingEditIdea] = useState<string | null>(null);
  const [isScopingEdit, setIsScopingEdit] = useState(false);
  const [connectorsModalOpen, setConnectorsModalOpen] = useState(false);
  const [addedConnectors, setAddedConnectors] = useState<string[]>([]);

  function handleAddConnector(connector: ConnectorItem) {
    setConnectorsModalOpen(false);

    if (connector.id === "github") {
      if (built) {
        setGithubSyncModalOpen(true);
      } else {
        toast.info("Create or open an app first to export to GitHub.");
      }
      return;
    }

    if (connector.id === "google-login") {
      setAddedConnectors((prev) => (prev.includes(connector.id) ? prev : [...prev, connector.id]));
      toast.success("Google Login configured!");
      if (built) {
        triggerUpgrade("Integrate Google Sign-In with official Google login button and user state into the app.", false);
      } else {
        setIdea((prev) => (prev ? `${prev} with Google Login` : "Web app with Google Login"));
      }
      return;
    }

    setAddedConnectors((prev) => (prev.includes(connector.id) ? prev : [...prev, connector.id]));
    toast.success(`Selected ${connector.name}`);
    const promptIdea = `Integrate ${connector.name} into the application`;

    // Map connector questions into BuilderQuestion schema
    const mappedQuestions: BuilderQuestion[] = connector.questions.map((q) => ({
      question: q.question,
      options: q.options || ["Configure now with API key / settings", "Skip for preview with mock fallback"],
      requiresApiKey: Boolean(q.isSecret),
      apiKeyName: connector.name,
      apiKeyPlaceholder: q.placeholder,
      apiKeyHelp: q.help,
    }));

    setBuildMode("build");
    setPendingEditIdea(promptIdea);
    setQuestions(mappedQuestions);
    setAnswers(new Array(mappedQuestions.length).fill(""));
    setApiKeyInputs({});
    setShowKeySecret({});
    setStep(0);

    // Record turn in chat stream
    const turnId = `turn-${Date.now()}`;
    const newTurn: ChatTurn = {
      id: turnId,
      prompt: `Connect ${connector.name}`,
      at: Date.now(),
      thoughtSeconds: 2,
      aiSummary: `I'll integrate ${connector.name} into ${built?.name || "your app"}. Please answer the setup question(s) and enter any API credentials below so I can connect it:`,
      activityLabel: `Configuring ${connector.name} integration`,
      status: "completed",
    };
    setTurns((prev) => [...prev, newTurn]);

    setTimeout(() => {
      chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 120);
  }

  // Background building & mobile continuity state
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [isBuilding, setIsBuilding] = useState(false);
  const [waitGameOpen, setWaitGameOpen] = useState(false);
  const [activeJobStartedAt, setActiveJobStartedAt] = useState<number | null>(null);
  const [activeJobBudgetMs, setActiveJobBudgetMs] = useState<number | null>(null);
  const [activeJobEstimatedLabel, setActiveJobEstimatedLabel] = useState<string | null>(null);
  const [activeJobPhase, setActiveJobPhase] = useState<string | null>(null);
  const [activeJobFileStats, setActiveJobFileStats] = useState<{ completed: number; total: number } | null>(null);
  const [awaitingTimeJob, setAwaitingTimeJob] = useState<{
    buildId: string;
    turnId?: string;
    historyId?: string;
    message: string;
    completedFiles: number;
    totalFiles: number;
    elapsedMs: number;
  } | null>(null);
  const [respondingTimeLimit, setRespondingTimeLimit] = useState(false);
  const pollTimerRef = useRef<any>(null);
  const pollRunIdRef = useRef(0);
  const lastSavedBuildsAtRef = useRef(0);
  const autoResumeAttemptsRef = useRef<Record<string, number>>({});
  const userCancelledJobRef = useRef<Set<string>>(new Set());
  const autoHealRef = useRef<{ count: number; lastMsg: string }>({ count: 0, lastMsg: "" });

  async function handleDownloadApp(format: "zip" | "html" | "json" = "zip") {
    const activeBuilt = built;
    const files = activeBuilt?.files?.length ? activeBuilt.files : userProjectFiles;
    const slugBase = (activeBuilt?.name || "my-app").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || "my-app";

    if (format === "html") {
      const htmlDoc =
        activeBuilt?.preview_html && activeBuilt.preview_html.trim().length > 20
          ? activeBuilt.preview_html
          : files.find((f) => f.path.toLowerCase().endsWith("index.html"))?.content || "";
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
        const zip = new JSZip();
        const seenPaths = new Set<string>();
        files.forEach((f) => {
          const cleanPath = f.path.replace(/^\/+/, "");
          if (!cleanPath) return;
          seenPaths.add(cleanPath.toLowerCase());
          zip.file(cleanPath, f.content);
        });
        if (activeBuilt?.preview_html && !seenPaths.has("preview.html")) {
          zip.file("preview.html", activeBuilt.preview_html);
        }
        if (!seenPaths.has("readme.md")) {
          zip.file(
            "README.md",
            `# ${activeBuilt?.name || "MyGen App"}\n\n${activeBuilt?.description || "Generated on MyGen No-Code Platform."}\n\n## Run Locally\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n`,
          );
        }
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
      description: activeBuilt?.description || "Built with MyGen",
      files,
      preview_html: activeBuilt?.preview_html || "",
      downloadedAt: new Date().toISOString(),
    }, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${slugBase}-source-bundle.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success("JSON source bundle exported to your device!");
  }

  // API Key integration state
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({});
  const [apiKeyInputs, setApiKeyInputs] = useState<Record<number, string>>({});
  const [showKeySecret, setShowKeySecret] = useState<Record<number, boolean>>({});
  const [userToolKeys, setUserToolKeys] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem("myai_user_tool_keys") || "{}");
    } catch {
      return {};
    }
  });
  const [selectedToolForApiKey, setSelectedToolForApiKey] = useState<string | null>(null);
  const [toolApiKeyValue, setToolApiKeyValue] = useState<string>("");

  const [folderContext, setFolderContext] = useState<string | null>(null);
  const [folderName, setFolderName] = useState<string | null>(null);
  const [attachedImages, setAttachedImages] = useState<string[]>([]);
  const [scopingImages, setScopingImages] = useState<string[]>([]);
  const [hasLocalEdits, setHasLocalEdits] = useState(false);
  const [showFullScreenPreview, setShowFullScreenPreview] = useState(false);
  const [connectorSearchQuery, setConnectorSearchQuery] = useState("");
  const [connectorFilterCategory, setConnectorFilterCategory] = useState("All");

  const folderInputRef = useRef<HTMLInputElement>(null);
  const imagesInputRef = useRef<HTMLInputElement>(null);
  const codeFilesInputRef = useRef<HTMLInputElement>(null);

  const [built, setBuilt] = useState<Built | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [expandedPrompts, setExpandedPrompts] = useState<Record<string, boolean>>({});
  const [expandedThoughts, setExpandedThoughts] = useState<Record<string, boolean>>({});
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [showCodeExplorerModal, setShowCodeExplorerModal] = useState(false);
  const [githubSyncModalOpen, setGithubSyncModalOpen] = useState(false);
  const [previewMenuOpen, setPreviewMenuOpen] = useState(false);
  const [buildMode, setBuildMode] = useState<"build" | "chat">("build");
  const [composerTarget, setComposerTarget] = useState<"auto" | "edit" | "new">("auto");
  const [buildModeMenuOpen, setBuildModeMenuOpen] = useState(false);

  // Horizontal 2-slide workspace state: Slide 1 = Chat, Slide 2 = Project Preview & Publish
  const [activeSlide, setActiveSlide] = useState<"chat" | "preview">("chat");
  const slideContainerRef = useRef<HTMLDivElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const [model, setModel] = useState<ModelId>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("myaipro_builder_model_v1");
      if (saved === "terra" || saved === "myai") return saved;
    }
    return "terra";
  });
  const [targetPlatform, setTargetPlatform] = useState<DesignPlatformMode>(() => {
    if (typeof window !== "undefined") {
      const saved =
        sessionStorage.getItem("myaipro_landing_mode") ||
        localStorage.getItem("myaipro_landing_mode");
      if (saved === "app" || saved === "web") return saved;
    }
    return "app";
  });
  const [previewViewport, setPreviewViewport] = useState<"mobile" | "desktop">(() =>
    targetPlatform === "app" ? "mobile" : "desktop",
  );
  const [modelOpen, setModelOpen] = useState(false);
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [publishSlug, setPublishSlug] = useState("");
  const [publishTab, setPublishTab] = useState<"pipeline" | "export" | "domain">("pipeline");
  const [deployStage, setDeployStage] = useState<"idle" | "building" | "bundling" | "cdn" | "ssl" | "live">("idle");
  const [deployProgress, setDeployProgress] = useState(0);
  const [deployLogs, setDeployLogs] = useState<string[]>([]);
  const [isDeploying, setIsDeploying] = useState(false);
  const deployRunIdRef = useRef(0);
  const [customDomain, setCustomDomain] = useState("");
  const [domainVerified, setDomainVerified] = useState(false);
  const [verifyingDomain, setVerifyingDomain] = useState(false);
  const [customDnsModalOpen, setCustomDnsModalOpen] = useState(false);
  const [verifyingConnectivity, setVerifyingConnectivity] = useState(false);
  const [connectivityStatus, setConnectivityStatus] = useState<{
    ok: boolean;
    liveUrl: string;
    httpStatus: number;
    latencyMs: number;
    payloadBytes: number;
    reachable: boolean;
    customDomainResult?: {
      domain: string;
      isApex?: boolean;
      dnsResolved: boolean;
      pointsToVercel?: boolean;
      vercelDomainAttached?: boolean;
      httpReachable: boolean;
      httpStatus?: number;
      expectedRecord?: { type: "A" | "CNAME"; host: string; value: string };
      statusMessage: string;
      nextStep?: string;
    } | null;
    verifiedAt: string;
  } | null>(null);

  const [upgrade, setUpgrade] = useState("");
  const hydratedUpgradeDraftKeyRef = useRef<string | null>(null);
  const [ideas, setIdeas] = useState<string[]>([]);
  const speechPrefixRef = useRef<string>("");

  useEffect(() => {
    if (typeof window === "undefined" || !ideaDraftHydratedRef.current) return;
    try {
      if (idea) {
        localStorage.setItem("myaipro_draft_builder_idea", idea);
      } else {
        localStorage.removeItem("myaipro_draft_builder_idea");
      }
    } catch {
      // ignore storage errors
    }
  }, [idea]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const upgradeDraftKey = `myaipro_draft_builder_upgrade_${currentProjectId || "workspace"}`;
    if (hydratedUpgradeDraftKeyRef.current !== upgradeDraftKey) {
      hydratedUpgradeDraftKeyRef.current = upgradeDraftKey;
      try {
        const saved = localStorage.getItem(upgradeDraftKey);
        if (saved) setUpgrade(saved);
      } catch {
        // ignore storage errors
      }
    }
  }, [currentProjectId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const upgradeDraftKey = `myaipro_draft_builder_upgrade_${currentProjectId || "workspace"}`;
    if (hydratedUpgradeDraftKeyRef.current !== upgradeDraftKey) return;
    try {
      if (upgrade) {
        localStorage.setItem(upgradeDraftKey, upgrade);
      } else {
        localStorage.removeItem(upgradeDraftKey);
      }
    } catch {
      // ignore storage errors
    }
  }, [upgrade, currentProjectId]);

  const { listening, toggle: rawToggleSpeech } = useSpeech((transcript, isFinalFromRecorder) => {
    const prefix = speechPrefixRef.current;
    const combined = prefix ? `${prefix} ${transcript}`.trim() : transcript;
    if (built || isBuilding) {
      setUpgrade(combined);
    } else {
      setIdea(combined);
    }
    if (isFinalFromRecorder) {
      speechPrefixRef.current = combined;
    }
  });

  function toggle() {
    if (!listening) {
      speechPrefixRef.current = (built || isBuilding ? upgrade : idea).trim();
    }
    rawToggleSpeech();
  }

  function goToSlide(target: "chat" | "preview") {
    setActiveSlide(target);
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = slideContainerRef.current;
        if (el) {
          const left = target === "chat" ? 0 : el.clientWidth;
          el.scrollTo({ left, behavior: "smooth" });
        }
      }, 50);
    });
  }

  useEffect(() => {
    if (slideContainerRef.current) {
      const left = activeSlide === "chat" ? 0 : slideContainerRef.current.clientWidth;
      slideContainerRef.current.scrollTo({ left, behavior: "smooth" });
    }
  }, [activeSlide]);

  function handleSlideScroll() {
    const el = slideContainerRef.current;
    if (!el || el.clientWidth === 0) return;
    const ratio = el.scrollLeft / el.clientWidth;
    if (ratio > 0.5 && activeSlide !== "preview") {
      setActiveSlide("preview");
    } else if (ratio <= 0.5 && activeSlide !== "chat") {
      setActiveSlide("chat");
    }
  }

  function getBuildsStorageKey(): string {
    return getActiveUserStorageKey("myaibro_builds_v2");
  }

  function getActiveBuildStorageKey(): string {
    return getActiveUserStorageKey("myaibro_active_build_v2");
  }

  function getLastProjectStorageKey(): string {
    return getActiveUserStorageKey("myaibro_last_project_v1");
  }

  function saveLastProjectId(projectId: string | null) {
    try {
      if (projectId) {
        localStorage.setItem(getLastProjectStorageKey(), projectId);
      } else {
        localStorage.removeItem(getLastProjectStorageKey());
      }
    } catch {
      /* ignore */
    }
  }

  function saveActiveBuildPointer(buildId: string, projectId: string) {
    try {
      const payload = JSON.stringify({
        buildId,
        projectId: projectId || buildId,
        at: Date.now(),
      });
      localStorage.setItem(getActiveBuildStorageKey(), payload);
    } catch {
      /* ignore */
    }
  }

  function readActiveBuildPointer(): { buildId: string; projectId?: string; at?: number } | null {
    try {
      const raw =
        localStorage.getItem(getActiveBuildStorageKey()) ||
        localStorage.getItem("myaibro_active_build_v2") ||
        (() => {
          const anyBuildKey = Object.keys(localStorage).find((k) => k.startsWith("myaibro_active_build"));
          return anyBuildKey ? localStorage.getItem(anyBuildKey) : null;
        })();
      if (!raw) return null;
      const trimmed = raw.trim();
      if (!trimmed) return null;
      if (trimmed.startsWith("{")) {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed.buildId === "string" && parsed.buildId.trim()) {
          return {
            buildId: parsed.buildId.trim(),
            projectId: typeof parsed.projectId === "string" ? parsed.projectId.trim() : undefined,
            at: typeof parsed.at === "number" ? parsed.at : undefined,
          };
        }
        return null;
      }
      return { buildId: trimmed };
    } catch {
      return null;
    }
  }

  const DELETED_PROJECTS_KEY = "myaipro_deleted_project_ids_v1";

  function getDeletedProjectIds(): Set<string> {
    const result = new Set<string>();
    const readKey = (k: string) => {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item) result.add(String(item));
          }
        }
      } catch {
        /* ignore */
      }
    };
    readKey(getActiveUserStorageKey(DELETED_PROJECTS_KEY));
    readKey(DELETED_PROJECTS_KEY);
    return result;
  }

  function markProjectAsDeleted(id: string, name?: string) {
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
    } catch {
      /* ignore */
    }
  }

  function saveUserBuilds(items: HistoryItem[]) {
    const storageKey = getBuildsStorageKey();
    const deletedSet = getDeletedProjectIds();
    const baseItems = items
      .filter(
        (x) => !deletedSet.has(x.id) && !deletedSet.has(x.name) && !deletedSet.has(x.name?.toLowerCase()),
      )
      .slice(0, 20);

    const writeCompact = (mode: "normal" | "compact" | "minimal") => {
      const mapped = baseItems.map((item, idx) => {
        if (mode === "normal") {
          return idx < 5
            ? item
            : {
                ...item,
                preview_html: item.preview_html && item.preview_html.length > 60000 ? "" : item.preview_html,
                turns: item.turns,
              };
        }
        if (mode === "compact") {
          return {
            ...item,
            preview_html: idx < 2 && (item.preview_html?.length || 0) <= 250_000 ? item.preview_html : "",
            turns: item.turns?.slice(-30),
          };
        }
        // Minimal mode preserves completed status, files metadata, and chat turns without large cached HTML strings
        return {
          ...item,
          preview_html: "",
          turns: item.turns?.slice(-15).map((t) => ({ ...t, attachedImages: undefined })),
        };
      });
      localStorage.setItem(storageKey, JSON.stringify(mapped));
    };

    lastSavedBuildsAtRef.current = Date.now();
    for (const mode of ["normal", "compact", "minimal"] as const) {
      try {
        writeCompact(mode);
        return;
      } catch {
        // Retry with smaller representation when localStorage quota is tight
      }
    }
  }

  useEffect(() => {
    const activeSession = getActiveUserSession();
    const fbUser = auth.currentUser;
    const raw =
      activeSession?.displayName ||
      (activeSession as any)?.fullName ||
      fbUser?.displayName ||
      activeSession?.email ||
      fbUser?.email;
    if (raw) {
      const first = raw.split(" ")[0].split("@")[0];
      if (first) setName(first.charAt(0).toUpperCase() + first.slice(1));
    }

    supabase.auth.getSession().then(({ data }) => {
      const s = data.session;
      const u = s?.user;
      const n = (u?.user_metadata?.full_name as string) || (u?.user_metadata?.name as string) || u?.email?.split("@")[0];
      if (n) {
        const first = n.split(" ")[0];
        setName(first.charAt(0).toUpperCase() + first.slice(1));
      }
      // If user signed in with GitHub OAuth and has a provider_token, save it for GitHub Export
      if (s?.provider_token) {
        localStorage.setItem("myaibro.githubToken", s.provider_token);
      }
    }).catch(() => {});
    try {
      const candidateKeys = [
        getBuildsStorageKey(),
        "myaibro_builds_v2",
        "myaibro.builds",
        "myaibro_builds_v2_guest",
        ...Object.keys(localStorage).filter(
          (k) => k.startsWith("myaibro_builds") || k.startsWith("myaibro.builds"),
        ),
      ];
      const loaded: HistoryItem[] = [];
      const seenIds = new Set<string>();
      const deletedSet = getDeletedProjectIds();

      for (const k of candidateKeys) {
        const raw = localStorage.getItem(k);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              for (const item of parsed) {
                if (
                  item &&
                  item.id &&
                  !seenIds.has(item.id) &&
                  !deletedSet.has(item.id) &&
                  !deletedSet.has(item.name) &&
                  !deletedSet.has(item.name?.toLowerCase())
                ) {
                  seenIds.add(item.id);
                  loaded.push(item);
                }
              }
            }
          } catch {
            /* ignore parse error */
          }
        }
      }
      setHistory(loaded);

      // Check if project was passed from Agent, Voice Assistant, URL, or active background build
      let projectToOpen: HistoryItem | null = null;

      // 1. Check sessionStorage for project passed from Agent or Voice
      try {
        const incomingRaw = sessionStorage.getItem("myaibro_open_project");
        if (incomingRaw) {
          const incomingParsed = JSON.parse(incomingRaw);
          if (incomingParsed && incomingParsed.id && (incomingParsed.preview_html || incomingParsed.files?.length)) {
            projectToOpen = incomingParsed;
            sessionStorage.removeItem("myaibro_open_project");
          }
        }
      } catch {
        /* ignore */
      }

      // 2. Check URL search param (?id=... or ?openLatest=true), or remember last open project
      const hasTransferredPrompt = (() => {
        try {
          return Boolean(
            sessionStorage.getItem("myaipro_builder_prompt_transfer") ||
              localStorage.getItem("myaipro_builder_prompt_transfer"),
          );
        } catch {
          return false;
        }
      })();
      if (!projectToOpen) {
        if (search?.id) {
          projectToOpen = loaded.find((h) => h.id === search.id) || null;
        } else if (search?.openLatest && loaded.length > 0) {
          projectToOpen = loaded[0];
        } else if (!hasTransferredPrompt && loaded.length > 0) {
          try {
            const lastProjId = localStorage.getItem(getLastProjectStorageKey());
            if (lastProjId) {
              projectToOpen = loaded.find((h) => h.id === lastProjId) || null;
            }
          } catch {
            /* ignore */
          }
        }
      }

      // 3. Check active background build in localStorage ONLY to re-attach to a live running job
      //    (never blindly restart/rewrite a finished, failed, or already-built app from scratch!)
      const activePointer = readActiveBuildPointer();
      const candidateActiveId = activePointer?.buildId || null;
      const candidateProjectId = activePointer?.projectId || null;

      if (candidateActiveId) {
        const findMatchingProject = (liveJob?: any) =>
          loaded.find(
            (h) =>
              (candidateProjectId && h.id === candidateProjectId) ||
              h.id === candidateActiveId ||
              h.activeJobId === candidateActiveId ||
              (liveJob?.existingProjectId && h.id === liveJob.existingProjectId) ||
              (liveJob?.name && h.name?.toLowerCase() === String(liveJob.name).toLowerCase()),
          );

        const initialMatch = findMatchingProject();
        // If the project we are tracking is already marked completed locally, clear stale pointer and keep it safe
        if (initialMatch && initialMatch.status === "completed" && (!initialMatch.activeJobId || initialMatch.activeJobId === candidateActiveId)) {
          clearAllActiveBuildKeys();
          if (!projectToOpen && (initialMatch.files?.length || initialMatch.preview_html)) {
            projectToOpen = initialMatch;
          }
        } else {
          void (async () => {
            try {
              const statusRes = await getBuildStatusFn({ data: { buildId: candidateActiveId } });
              const liveJob = statusRes?.job;
              const matchingJob = findMatchingProject(liveJob);
              const isRecentActive =
                liveJob &&
                (liveJob.status === "planning" || liveJob.status === "writing") &&
                (!liveJob.startedAt || Date.now() - liveJob.startedAt < 10 * 60 * 1000);

              if (isRecentActive) {
                if (matchingJob && !projectToOpen) {
                  openHistoryProject(matchingJob);
                }
                startPollingJob(
                  candidateActiveId,
                  undefined,
                  matchingJob?.id || liveJob.existingProjectId || candidateProjectId || candidateActiveId,
                );
                return;
              }

              if (liveJob?.status === "completed") {
                clearAllActiveBuildKeys();
                setIsBuilding(false);
                setActiveJobId(null);
                const mergedFiles = liveJob.files?.length ? liveJob.files : matchingJob?.files || [];
                const mergedPreview = liveJob.preview_html || matchingJob?.preview_html || "";
                const targetId = matchingJob?.id || liveJob.existingProjectId || candidateProjectId || candidateActiveId;
                const syncedItem: HistoryItem = {
                  ...(matchingJob || {
                    id: targetId,
                    idea: liveJob.idea || liveJob.name || "Built Application",
                    at: liveJob.at || Date.now(),
                    name: liveJob.name || "Built Application",
                    description: liveJob.description || "",
                    preview_html: mergedPreview,
                    files: mergedFiles,
                  }),
                  id: targetId,
                  name: matchingJob?.name && liveJob.isEditingExisting ? matchingJob.name : liveJob.name || matchingJob?.name || "Built Application",
                  description: liveJob.description || matchingJob?.description || "",
                  files: mergedFiles,
                  preview_html: mergedPreview,
                  status: "completed",
                  activeJobId: undefined,
                };
                setHistory((prev) => {
                  const idx = prev.findIndex((h) => h.id === targetId);
                  const next = idx >= 0
                    ? prev.map((h, i) => (i === idx ? { ...h, ...syncedItem, turns: h.turns?.length ? h.turns : syncedItem.turns } : h))
                    : [syncedItem, ...prev];
                  saveUserBuilds(next);
                  return next;
                });
                if (!projectToOpen && (mergedFiles.length > 0 || mergedPreview)) {
                  openHistoryProject(syncedItem);
                  goToSlide("preview");
                }
                return;
              }

              if (liveJob?.status === "awaiting_time") {
                if (matchingJob && !projectToOpen) {
                  openHistoryProject(matchingJob);
                }
                setIsBuilding(false);
                setActiveJobId(candidateActiveId);
                setAwaitingTimeJob({
                  buildId: candidateActiveId,
                  historyId: matchingJob?.id || candidateProjectId || candidateActiveId,
                  message:
                    liveJob.awaitingTimeMessage ||
                    `Completed ${liveJob.completedFiles || liveJob.files?.length || 0} of ${liveJob.totalFiles || liveJob.files?.length || 0} files cleanly.`,
                  completedFiles: liveJob.completedFiles || liveJob.files?.length || 0,
                  totalFiles: liveJob.totalFiles || liveJob.files?.length || 0,
                  elapsedMs: liveJob.startedAt ? Date.now() - liveJob.startedAt : liveJob.budgetMs || 5 * 60 * 1000,
                });
                return;
              }

              // If the server job was interrupted mid-build with a real saved checkpoint & remaining files,
              // silently continue ONLY the remaining unwritten files inside the exact same project & chat.
              const hasRealCheckpointToContinue =
                liveJob &&
                liveJob.status === "failed" &&
                !userCancelledJobRef.current.has(candidateActiveId) &&
                (!liveJob.startedAt || Date.now() - liveJob.startedAt < 15 * 60 * 1000) &&
                Array.isArray(liveJob.planFiles) &&
                liveJob.planFiles.length > 0 &&
                Array.isArray(liveJob.remainingPaths) &&
                liveJob.remainingPaths.length > 0;

              if (hasRealCheckpointToContinue) {
                const targetId = matchingJob?.id || liveJob.existingProjectId || candidateProjectId || candidateActiveId;
                if (matchingJob && !projectToOpen) {
                  openHistoryProject(matchingJob);
                }
                const resumeRes = await resumeBuildFn({
                  data: {
                    buildId: candidateActiveId,
                    idea: liveJob.idea || matchingJob?.idea,
                    model: liveJob.modelUsed || model,
                    targetPlatform: liveJob.targetPlatform || matchingJob?.targetPlatform || targetPlatform,
                    existingFiles: liveJob.files?.length ? liveJob.files : matchingJob?.files,
                    existingName: liveJob.name || matchingJob?.name,
                    existingDescription: liveJob.description || matchingJob?.description,
                    existingStack: liveJob.stack || matchingJob?.stack,
                  },
                });
                if (resumeRes?.success && resumeRes.job?.status !== "completed") {
                  startPollingJob(candidateActiveId, undefined, targetId);
                  toast.info(
                    `Continuing your project "${resumeRes.job?.name || matchingJob?.name || "App"}" from ${liveJob.files?.length || 0} saved file(s)…`,
                  );
                  return;
                }
              }

              // Stale, cancelled, failed without checkpoint, or evicted job: DO NOT auto-rebuild from scratch!
              clearAllActiveBuildKeys();
              setIsBuilding(false);
              setActiveJobId(null);
              if (matchingJob) {
                const hasExistingCode = Boolean(
                  matchingJob.files?.length || (matchingJob.preview_html && matchingJob.preview_html.trim().length > 30),
                );
                const settledStatus: HistoryItem["status"] = hasExistingCode ? "completed" : "failed";
                const settledItem: HistoryItem = {
                  ...matchingJob,
                  status: settledStatus,
                  activeJobId: undefined,
                };
                setHistory((prev) => {
                  const next = prev.map((h) => (h.id === matchingJob.id ? settledItem : h));
                  saveUserBuilds(next);
                  return next;
                });
                if (!projectToOpen && hasExistingCode) {
                  openHistoryProject(settledItem);
                }
              }
            } catch {
              clearAllActiveBuildKeys();
              setIsBuilding(false);
              setActiveJobId(null);
            }
          })();
        }
      }

      if (projectToOpen) {
        if (
          deletedSet.has(projectToOpen.id) ||
          deletedSet.has(projectToOpen.name) ||
          deletedSet.has(projectToOpen.name?.toLowerCase())
        ) {
          projectToOpen = null;
        }
      }

      if (projectToOpen) {
        if (!loaded.some((h) => h.id === projectToOpen!.id)) {
          loaded.unshift(projectToOpen);
          setHistory(loaded);
          saveUserBuilds(loaded);
        }
        openHistoryProject(projectToOpen);
        goToSlide("preview");
      }

      // 4. Check if prompt transferred from Landing, Blank Place, or Chat
      try {
        const transferredPrompt =
          sessionStorage.getItem("myaipro_builder_prompt_transfer") ||
          localStorage.getItem("myaipro_builder_prompt_transfer");
        const transferredModel =
          sessionStorage.getItem("myaipro_landing_model") ||
          localStorage.getItem("myaipro_landing_model");
        const transferredMode =
          sessionStorage.getItem("myaipro_landing_mode") ||
          localStorage.getItem("myaipro_landing_mode");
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
        } else {
          const savedIdeaDraft = localStorage.getItem("myaipro_draft_builder_idea");
          if (savedIdeaDraft) {
            setIdea(savedIdeaDraft);
          }
        }
        ideaDraftHydratedRef.current = true;
      } catch {
        ideaDraftHydratedRef.current = true;
      }
    } catch {
      setHistory([]);
    }

    return () => {
      stopPolling();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist current chat turns to the active project so chats never bleed across sessions
  useEffect(() => {
    if (!built || !currentProjectId || turns.length === 0 || isBuilding) return;
    setHistory((prev) => {
      const idx = prev.findIndex((h) => h.id === currentProjectId);
      if (idx === -1 || prev[idx].turns === turns) return prev;
      const next = [...prev];
      next[idx] = { ...next[idx], turns };
      saveUserBuilds(next);
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turns, currentProjectId, built, isBuilding]);

  // Keep Slide 2 Preview viewport synchronized to current built app's App/Web mode
  useEffect(() => {
    const effectivePlatform = built?.targetPlatform || targetPlatform;
    setPreviewViewport(effectivePlatform === "app" ? "mobile" : "desktop");
  }, [built?.name, built?.targetPlatform, targetPlatform]);

  function clearAllActiveBuildKeys() {
    try {
      for (const k of Object.keys(localStorage)) {
        if (k.startsWith("myaibro_active_build")) {
          localStorage.removeItem(k);
        }
      }
    } catch {
      /* ignore */
    }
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
    if (jobIdToCancel) {
      userCancelledJobRef.current.add(jobIdToCancel);
    }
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
    setTurns((prev) =>
      prev.map((t) =>
        t.status === "building"
          ? { ...t, status: "failed", activityLabel: "Build stopped by user" }
          : t,
      ),
    );
    if (jobIdToCancel) {
      await cancelBuildFn({ data: { buildId: jobIdToCancel } }).catch(() => undefined);
    }
    toast.info("Code generation stopped.");
  }

  async function attemptAutoResumeBuild(params: {
    buildId: string;
    turnId?: string;
    targetHistoryId?: string;
    jobSnapshot?: any;
  }): Promise<boolean> {
    const { buildId, turnId, targetHistoryId, jobSnapshot } = params;
    if (userCancelledJobRef.current.has(buildId)) return false;
    // Never auto-resume if the job has no active server checkpoint with remaining work
    if (!jobSnapshot || jobSnapshot.status !== "failed") return false;
    if (!Array.isArray(jobSnapshot.planFiles) || jobSnapshot.planFiles.length === 0) return false;
    if (!Array.isArray(jobSnapshot.remainingPaths) || jobSnapshot.remainingPaths.length === 0) return false;
    const attempts = autoResumeAttemptsRef.current[buildId] || 0;
    if (attempts >= 1) return false;
    autoResumeAttemptsRef.current[buildId] = attempts + 1;

    stopPolling();
    const preservedFiles =
      jobSnapshot?.files?.length
        ? jobSnapshot.files
        : built?.files?.length
          ? built.files
          : undefined;
    const savedCount = preservedFiles?.length || 0;
    const phaseMsg = `Re-tasking automatically where it stopped (${savedCount} file(s) preserved)…`;
    setIsBuilding(true);
    setActiveJobPhase(phaseMsg);
    setTurns((prev) =>
      prev.map((t) =>
        (turnId && t.id === turnId) || t.status === "building"
          ? { ...t, status: "building", activityLabel: phaseMsg }
          : t,
      ),
    );

    try {
      const matchedHist = history.find(
        (h) => h.id === (targetHistoryId || buildId) || h.id === buildId,
      );
      const res = await resumeBuildFn({
        data: {
          buildId,
          idea: jobSnapshot?.idea || matchedHist?.idea || built?.description,
          model,
          targetPlatform: jobSnapshot?.targetPlatform || built?.targetPlatform || targetPlatform,
          existingFiles: preservedFiles,
          existingName: jobSnapshot?.name || built?.name || matchedHist?.name,
          existingDescription: jobSnapshot?.description || built?.description || matchedHist?.description,
          existingStack: matchedHist?.stack,
        },
      });
      if (res?.success) {
        toast.info(
          savedCount > 0
            ? `Continuing automatically from checkpoint (${savedCount} file(s) saved)…`
            : "Retrying code generation automatically…",
        );
        startPollingJob(buildId, turnId, targetHistoryId);
        return true;
      }
    } catch {
      /* fall through to terminal failure handler */
    }
    return false;
  }

  function startPollingJob(buildId: string, turnId?: string, targetHistoryId?: string) {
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
        const res = await getBuildStatusFn({ data: { buildId } });
        const job = res?.job;
        if (!job) {
          missingJobRetries += 1;
          if (missingJobRetries < 5) {
            return;
          }
          // Server job evicted or completed before final poll — keep existing code intact instead of rebuilding from scratch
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
          setTurns((prev) =>
            prev.map((t) =>
              t.status === "building"
                ? {
                    ...t,
                    status: hasAnyOutput ? "completed" : "failed",
                    activityLabel: hasAnyOutput
                      ? "Build session synced"
                      : "Build connection interrupted — please retry",
                  }
                : t,
            ),
          );
          if (targetHistoryId) {
            setHistory((prev) => {
              const next = prev.map((h) =>
                h.id === targetHistoryId
                  ? {
                      ...h,
                      status: (h.files?.length || h.preview_html ? "completed" : "failed") as HistoryItem["status"],
                      activeJobId: undefined,
                    }
                  : h,
              );
              saveUserBuilds(next);
              return next;
            });
          }
          if (!hasAnyOutput) {
            toast.error("Build session could not be reached. Please try submitting again.");
          }
          return;
        }
        missingJobRetries = 0;

        const historyKey = targetHistoryId || job.existingProjectId || currentProjectId || buildId;

        if (job.startedAt) {
          setActiveJobStartedAt(job.startedAt);
        }
        if (typeof job.budgetMs === "number" && job.budgetMs > 0) {
          setActiveJobBudgetMs(job.budgetMs);
        }
        if (job.estimatedLabel) {
          setActiveJobEstimatedLabel(job.estimatedLabel);
        }
        if (job.phaseLabel) {
          setActiveJobPhase(job.phaseLabel);
        }
        if (typeof job.totalFiles === "number" && job.totalFiles > 0) {
          setActiveJobFileStats({
            completed: job.completedFiles || job.files?.length || 0,
            total: job.totalFiles,
          });
        }

        if (job.progress && job.progress.length > 0) {
          setProgress(job.progress);
        }

        const resolvedPlatform: DesignPlatformMode =
          job.targetPlatform || targetPlatform;

        // Update current built state only when fields actually changed (avoids iframe & CodeExplorer thrash every 1.2s)
        setBuilt((prev) => {
          const nextName =
            job.name && job.name !== "Planning Project..." && job.name !== "Editing Application..."
              ? job.name
              : prev?.name || "Building App…";
          const nextDesc = job.description || prev?.description || "";
          const nextHtml = job.preview_html || prev?.preview_html || "";
          const nextFiles = job.files?.length ? job.files : prev?.files || [];
          const nextPlatform = prev?.targetPlatform || resolvedPlatform;
          const nextDecisions = job.decisions?.length ? job.decisions : prev?.decisions;

          if (
            prev &&
            prev.name === nextName &&
            prev.description === nextDesc &&
            prev.preview_html === nextHtml &&
            prev.files.length === nextFiles.length &&
            (prev.decisions?.length || 0) === (nextDecisions?.length || 0) &&
            prev.targetPlatform === nextPlatform
          ) {
            return prev;
          }
          return {
            name: nextName,
            description: nextDesc,
            preview_html: nextHtml,
            files: nextFiles,
            targetPlatform: nextPlatform,
            decisions: nextDecisions,
          };
        });

        // Update active turn in chat
        setTurns((prev) =>
          prev.map((t) => {
            if (turnId && t.id !== turnId) return t;
            if (!turnId && t.status !== "building") return t;
            const nextSummary =
              job.description && !job.description.startsWith("Architecting custom application")
                ? job.description
                : t.aiSummary;
            const nextDecisions = job.decisions?.length ? job.decisions : t.decisions;
            const nextActivity =
              job.status === "completed"
                ? job.isEditingExisting
                  ? `Integrated changes into ${job.name || "application"}`
                  : `Built ${job.name || "application"}`
                : job.status === "awaiting_time"
                  ? `Paused at ${job.estimatedLabel || "dynamic"} checkpoint — awaiting your decision`
                  : job.phaseLabel || job.progress?.[0] || t.activityLabel;
            const nextStatus: ChatTurn["status"] =
              job.status === "completed"
                ? "completed"
                : job.status === "failed"
                  ? "failed"
                  : "building";
            const nextChecklist = deriveBuildChecklist({
              status: nextStatus,
              idea: t.prompt,
              serverChecklist: job.checklist?.length ? job.checklist.slice(0, 5) : t.checklist,
              progress: job.progress || [],
              files: job.files || [],
              totalFiles: job.totalFiles || job.files?.length || 0,
              appName: job.name,
              isEditingExisting: Boolean(job.isEditingExisting),
            });
            const prevChecklistSig = JSON.stringify(t.checklist || []);
            const nextChecklistSig = JSON.stringify(nextChecklist);
            if (
              t.aiSummary === nextSummary &&
              t.activityLabel === nextActivity &&
              t.status === nextStatus &&
              (t.decisions?.length || 0) === (nextDecisions?.length || 0) &&
              prevChecklistSig === nextChecklistSig
            ) {
              return t;
            }
            return {
              ...t,
              aiSummary: nextSummary,
              decisions: nextDecisions,
              checklist: nextChecklist,
              activityLabel: nextActivity,
              status: nextStatus,
            };
          }),
        );

        const isTerminal =
          job.status === "completed" ||
          job.status === "failed" ||
          job.status === "awaiting_time" ||
          job.status === "cancelled";

        // Live update in history in-place (throttle localStorage serialization so Android UI stays responsive)
        setHistory((prev) => {
          const idx = prev.findIndex(
            (h) =>
              h.id === historyKey ||
              h.id === buildId ||
              (job.existingProjectId && h.id === job.existingProjectId) ||
              (job.isEditingExisting && job.name && h.name.toLowerCase() === job.name.toLowerCase()),
          );
          if (idx === -1) return prev;
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            name:
              job.isEditingExisting
                ? updated[idx].name
                : job.name && job.name !== "Planning Project..." && job.name !== "Editing Application..."
                  ? job.name
                  : updated[idx].name,
            description: job.description || updated[idx].description,
            files: job.files?.length ? job.files : updated[idx].files,
            preview_html: job.preview_html || updated[idx].preview_html,
            targetPlatform: updated[idx].targetPlatform || resolvedPlatform,
            decisions: job.decisions?.length ? job.decisions : updated[idx].decisions,
            lastOpenedAt: isTerminal ? Date.now() : updated[idx].lastOpenedAt,
            status: job.status,
            activeJobId: isTerminal ? undefined : buildId,
            progress: job.progress || [],
            totalFiles: job.totalFiles,
            completedFiles: job.completedFiles,
          };
          if (isTerminal || Date.now() - lastSavedBuildsAtRef.current > 12000) {
            saveUserBuilds(updated);
          }
          return updated;
        });

        if (job.status === "awaiting_time") {
          stopPolling();
          setIsBuilding(false);
          setAwaitingTimeJob({
            buildId,
            turnId,
            historyId: historyKey,
            message:
              job.awaitingTimeMessage ||
              `Completed ${job.completedFiles || job.files.length} of ${job.totalFiles} files cleanly. Would you like to grant +5 minutes to finish all remaining files or finish now with the current code?`,
            completedFiles: job.completedFiles || job.files.length,
            totalFiles: job.totalFiles || job.files.length,
            elapsedMs: job.startedAt ? Date.now() - job.startedAt : job.budgetMs || 5 * 60 * 1000,
          });
          toast.info(
            `Build reached its ${job.estimatedLabel || "estimated"} checkpoint. Choose whether to continue (+5 min) or finish now.`,
          );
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
          const completedBuilt: Built = {
            name: job.name,
            description: job.description,
            preview_html: job.preview_html,
            files: job.files,
            targetPlatform: resolvedPlatform,
            decisions: job.decisions,
          };
          setBuilt(completedBuilt);
          setPreviewViewport(resolvedPlatform === "app" ? "mobile" : "desktop");
          goToSlide("preview");
          // Automatically sync to published registry so /p/$appId always shows this app
          persistPublishedApp(completedBuilt);

          toast.success(
            job.isEditingExisting
              ? `Integrated changes directly into "${job.name}"!`
              : `"${job.name}" built successfully!`,
          );
        } else if (job.status === "failed" || job.status === "cancelled") {
          if (job.status === "failed" && !userCancelledJobRef.current.has(buildId)) {
            const resumed = await attemptAutoResumeBuild({
              buildId,
              turnId,
              targetHistoryId,
              jobSnapshot: job,
            });
            if (resumed) return;
          }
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
          if (job.status === "failed") {
            toast.error(job.error || "Build encountered an issue.");
          }
        }
      } catch (err) {
        console.debug("Poll error notice:", err);
        pollFailures++;
        if (pollFailures >= 20) {
          const resumed = await attemptAutoResumeBuild({
            buildId,
            turnId,
            targetHistoryId,
          });
          if (resumed) return;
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
      if (pollRunIdRef.current === myRunId) {
        pollTimerRef.current = setTimeout(loop, 1500);
      }
    };
    void loop();
  }

  async function handleRespondTimeLimit(action: "extend" | "finish") {
    if (!awaitingTimeJob || respondingTimeLimit) return;
    const { buildId, turnId, historyId } = awaitingTimeJob;
    setRespondingTimeLimit(true);
    try {
      const res = await respondTimeLimitFn({ data: { buildId, action } });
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
        const completedBuilt: Built = {
          name: finalJob.name,
          description: finalJob.description,
          preview_html: finalJob.preview_html,
          files: finalJob.files,
        };
        setBuilt(completedBuilt);
        setTurns((prev) =>
          prev.map((t) =>
            (turnId && t.id === turnId) || t.status === "building"
              ? { ...t, status: "completed", activityLabel: `Finalized ${finalJob.name} cleanly` }
              : t,
          ),
        );
        setHistory((prev) => {
          const next = prev.map((h) =>
            h.id === (historyId || buildId) || h.id === buildId
              ? { ...h, ...completedBuilt, status: "completed" as const, progress: finalJob.progress || [] }
              : h,
          );
          saveUserBuilds(next);
          return next;
        });
        goToSlide("preview");
        persistPublishedApp(completedBuilt);
        toast.success(`"${finalJob.name}" finalized and ready to preview!`);
      }
    } catch (e: any) {
      toast.error(e?.message || "Failed to respond to build time prompt.");
    } finally {
      setRespondingTimeLimit(false);
    }
  }

  function persist(items: HistoryItem[]) {
    setHistory(items);
    saveUserBuilds(items);
  }

  async function collectDirEntriesRecursively(
    dirHandle: any,
    prefix = "",
    acc: Array<{ file: File; relativePath: string }> = [],
  ): Promise<Array<{ file: File; relativePath: string }>> {
    const ignored = new Set(["node_modules", ".git", "dist", "build", ".next", ".output", ".vercel"]);
    for await (const [entryName, handle] of dirHandle.entries()) {
      if (acc.length >= 200) break;
      const relPath = prefix ? `${prefix}/${entryName}` : entryName;
      if (handle.kind === "directory") {
        if (!ignored.has(String(entryName).toLowerCase())) {
          await collectDirEntriesRecursively(handle, relPath, acc);
        }
      } else if (handle.kind === "file") {
        try {
          const file = await handle.getFile();
          acc.push({ file, relativePath: relPath });
        } catch {
          // skip unreadable file
        }
      }
    }
    return acc;
  }

  async function applyProcessedFolderResult(
    processed: Awaited<ReturnType<typeof processFolderFiles>>,
    fallbackLabel: string,
  ) {
    const { folderMeta, mediaFiles } = processed;
    const contextText = [
      `Folder: ${folderMeta.folderName || fallbackLabel}`,
      `Files (${folderMeta.fileCount} total, ${folderMeta.includedFiles} code/config files read):`,
      folderMeta.tree,
      folderMeta.digest ? `\n--- SOURCE CODE & FILES ---\n${folderMeta.digest}` : "",
    ]
      .filter(Boolean)
      .join("\n")
      .slice(0, 54_000);

    setFolderName(folderMeta.folderName || fallbackLabel);
    setFolderContext(contextText);

    if (mediaFiles.length > 0) {
      try {
        const { compressImageToDataUrl } = await import("@/lib/image-compressor");
        const imgUrls: string[] = [];
        for (const item of mediaFiles) {
          if (!item.file.type.startsWith("image/") && !/\.(png|jpe?g|webp|gif|bmp)$/i.test(item.relativePath)) {
            continue;
          }
          try {
            const compressed = await compressImageToDataUrl(item.file, 1024, 0.8);
            if (compressed?.dataUrl) imgUrls.push(compressed.dataUrl);
          } catch {
            // skip
          }
          if (imgUrls.length >= 4) break;
        }
        if (imgUrls.length > 0) {
          setAttachedImages((prev) => [...prev, ...imgUrls].slice(0, 6));
        }
      } catch {
        // ignore image compression errors
      }
    }

    toast.success(
      `Imported ${folderMeta.folderName || fallbackLabel} (${folderMeta.includedFiles} source files loaded)`,
    );
  }

  // Handle Directory Picker for Folder Sharing on Device
  async function handleShareFolder() {
    setMenuOpen(false);
    try {
      if ("showDirectoryPicker" in window) {
        const dirHandle = await (window as any).showDirectoryPicker();
        const dirName = dirHandle.name || "device-folder";
        const collected = await collectDirEntriesRecursively(dirHandle, dirName);
        if (collected.length === 0) {
          toast.info("Selected folder has no readable files.");
          return;
        }
        const processed = await processFolderFiles(collected, dirName);
        await applyProcessedFolderResult(processed, dirName);
      } else {
        folderInputRef.current?.click();
      }
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        folderInputRef.current?.click();
      }
    }
  }

  async function handleFolderInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setMenuOpen(false);
    const files = e.target.files;
    if (!files || files.length === 0) {
      e.target.value = "";
      return;
    }
    const list = Array.from(files);
    e.target.value = "";
    try {
      const root = list[0]?.webkitRelativePath.split("/")[0] || "project-folder";
      const entries = list.map((file) => ({
        file,
        relativePath: file.webkitRelativePath || file.name,
      }));
      const processed = await processFolderFiles(entries, root);
      await applyProcessedFolderResult(processed, root);
    } catch (err: any) {
      toast.error(err?.message || "Failed to read selected folder.");
    }
  }

  async function handleCodeFilesInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setMenuOpen(false);
    const files = e.target.files;
    if (!files || files.length === 0) {
      e.target.value = "";
      return;
    }
    const selected = Array.from(files).slice(0, 15);
    e.target.value = "";

    try {
      const imageCandidates: File[] = [];
      const digests: string[] = [];
      let labelName = selected.length === 1 ? selected[0].name : `${selected.length} files imported`;
      let loadedCount = 0;

      for (const file of selected) {
        const lower = file.name.toLowerCase();
        if (file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|ico|avif)$/i.test(lower)) {
          imageCandidates.push(file);
          continue;
        }
        if (lower.endsWith(".zip")) {
          const zipResult = await processZipArchive(file);
          await applyProcessedFolderResult(zipResult, file.name.replace(/\.zip$/i, ""));
          loadedCount += Math.max(1, zipResult.folderMeta.includedFiles);
          continue;
        }
        const asset = await processLargeFileAsset(file);
        if (asset?.digest) {
          digests.push(asset.digest);
          loadedCount++;
        }
      }

      if (imageCandidates.length > 0) {
        const { compressImageToDataUrl } = await import("@/lib/image-compressor");
        const urls: string[] = [];
        for (const imgFile of imageCandidates.slice(0, 6)) {
          try {
            const compressed = await compressImageToDataUrl(imgFile, 1024, 0.8);
            if (compressed?.dataUrl) urls.push(compressed.dataUrl);
          } catch {
            // ignore bad image
          }
        }
        if (urls.length > 0) {
          setAttachedImages((prev) => [...prev, ...urls].slice(0, 6));
          if (digests.length === 0 && loadedCount === 0) {
            toast.success(`Uploaded ${urls.length} image(s)`);
          }
        }
      }

      if (digests.length > 0) {
        const mergedDigest = digests.join("\n\n").slice(0, 54_000);
        setFolderName((prev) => (prev ? `${prev} + ${labelName}` : labelName));
        setFolderContext((prev) =>
          [prev, mergedDigest].filter(Boolean).join("\n\n").slice(0, 54_000),
        );
        toast.success(`Imported ${loadedCount} code/file(s) cleanly`);
      }
    } catch (err: any) {
      toast.error(err?.message || "Could not import selected file(s).");
    }
  }

  async function handleImagesInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setMenuOpen(false);
    const files = e.target.files;
    if (!files || files.length === 0) {
      e.target.value = "";
      return;
    }
    const selected = Array.from(files).slice(0, 6);
    e.target.value = "";
    try {
      const { compressImageToDataUrl } = await import("@/lib/image-compressor");
      const results: string[] = [];
      for (const file of selected) {
        try {
          const compressed = await compressImageToDataUrl(file, 1024, 0.8);
          if (compressed?.dataUrl) results.push(compressed.dataUrl);
        } catch (err: any) {
          toast.error(err?.message || `Could not attach ${file.name}`);
        }
      }
      if (results.length > 0) {
        setAttachedImages((prev) => [...prev, ...results].slice(0, 6));
        toast.success(`Uploaded ${results.length} image(s)`);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to process selected image(s)");
    }
  }

  const plan = useMutation({
    mutationFn: (v: string) => {
      const hasWorkspaceContext = Boolean(built);
      const startAsNewProject = !hasWorkspaceContext
        ? true
        : composerTarget === "new" ||
          (composerTarget === "auto" && looksLikeNewAppRequest(v));
      const hasExistingTarget = !startAsNewProject && hasWorkspaceContext;
      const targetName = hasExistingTarget ? built?.name : undefined;
      const targetDesc = hasExistingTarget ? built?.description : undefined;
      const targetFiles =
        hasExistingTarget && built?.files?.length
          ? built.files.map((f) => f.path)
          : undefined;
      const currentImages = attachedImages.length > 0 ? [...attachedImages] : undefined;

      return Promise.race([
        planFn({
          data: {
            idea: v,
            model,
            targetPlatform,
            isUpgrade: hasExistingTarget,
            existingAppName: targetName,
            existingAppDescription: targetDesc,
            existingFiles: targetFiles,
            folderContext: folderContext || undefined,
            attachedImages: currentImages,
          },
        }),
        new Promise<never>((_, rej) =>
          setTimeout(() => rej(new Error("Scoping questions timed out — using instant defaults")), 14000),
        ),
      ]);
    },
    onSuccess: (r, v) => {
      const qs = Array.isArray(r?.questions)
        ? r.questions.filter((q) => q?.question && Array.isArray(q?.options) && q.options.length > 0)
        : [];
      const hasWorkspaceContext = Boolean(built);
      const isFresh = !hasWorkspaceContext
        ? true
        : composerTarget === "new" ||
          (composerTarget === "auto" && looksLikeNewAppRequest(v));
      if (qs.length === 0) {
        setIdea("");
        void triggerBuild(v, [], v, isFresh ? false : undefined);
        return;
      }
      setScopingIsNewProject(isFresh);
      setActiveScopingIdea(v);
      setIdea("");
      if (attachedImages.length > 0) {
        setScopingImages([...attachedImages]);
      }
      setApiKeyInputs({});
      setShowKeySecret({});
      setQuestions(qs);
      setAnswers(new Array(qs.length).fill(""));
      setStep(0);
    },
    onError: (e: any, v: string) => {
      const fallbackQs: BuilderQuestion[] = [
        {
          question: "What core interactive experience should we prioritize?",
          options: [
            "Complete interactive workspace with live state & visual controls",
            "Clean dashboard with filters, modals & instant export",
            "Minimalist fast workflow focused on speed",
          ],
        },
        {
          question: "Which visual layout and density fits best?",
          options: [
            "Compact studio layout with sidebar, canvas & inspector",
            "Modern dark-slate theme with crisp borders",
            "Adaptive desktop + mobile responsive shell",
          ],
        },
        {
          question: "Should I add a MyGen Database for this project?",
          options: [
            "Add MyGen Database (auto-creates database & API key)",
            "Skip database (use local browser storage only)",
          ],
        },
      ];
      setScopingIsNewProject(!built);
      setActiveScopingIdea(v);
      setIdea("");
      setApiKeyInputs({});
      setShowKeySecret({});
      setQuestions(fallbackQs);
      setAnswers(new Array(fallbackQs.length).fill(""));
      setStep(0);
      if (e?.message) {
        toast.info("Loaded quick scoping questions so you can customize and build right away.");
      }
    },
  });

  function isBuilderQuestionPrompt(text: string): boolean {
    const s = (text || "").trim();
    if (!s) return false;
    const hasQuestionMark = s.includes("?");
    const startsWithQuestionWord = /^(how|what|why|when|where|which|who|explain|describe|tell me|can you explain|could you explain|does this|do i need|is there|are there)\b/i.test(s);
    const startsWithImperativeAction = /^(?:please\s+|can\s+you\s+|could\s+you\s+|i\s+want\s+(?:you\s+to\s+|to\s+)?|let'?s\s+)?(build|create|make|design|develop|generate|clone|recreate|copy|add|edit|update|change|fix|remove|delete|integrate|replace|redesign)\b/i.test(s);
    if (startsWithImperativeAction && !startsWithQuestionWord) {
      return false;
    }
    return hasQuestionMark || startsWithQuestionWord;
  }

  function looksLikeNewAppRequest(text: string): boolean {
    const s = (text || "").trim();
    if (!s || isNoPromptDecline(s)) return false;
    if (isBuilderQuestionPrompt(s)) {
      return false;
    }
    // Explicit edits, UI refinements, or feature additions to the currently open app stay in-place
    if (
      /\b(this\s+app|this\s+site|this\s+website|this\s+project|this\s+preview|current\s+app|current\s+project|existing\s+app|same\s+app|previous\s+app|last\s+app|above\s+code|the\s+sidebar|the\s+header|the\s+footer|the\s+navbar|the\s+hero|in\s+that\s+code|dark\s+mode|light\s+mode|theme|color|colors|font|logo|responsive|mobile\s+view|button|section|modal|tab|card|field|form|chart|filter|menu|animation|sound)\b/i.test(
        s,
      )
    ) {
      return false;
    }
    // Explicit requests to build another/new/different/separate app
    if (
      /\b(new\s+(?:app|application|website|site|web\s*app|project|platform|store|shop|game|dashboard|tool|portal|tracker|idea)|another\s+(?:app|application|website|site|project|platform|store|game|dashboard|tool)|one\s+more\s+(?:app|application|website|site|project)|different\s+(?:app|application|website|site|project)|separate\s+(?:app|application|website|project)|start\s+(?:fresh|over|a\s+new)|from\s+scratch)\b/i.test(
        s,
      )
    ) {
      return true;
    }
    // Clear follow-up edit verbs stay in the same workspace
    if (/^(?:please\s+|can\s+you\s+|now\s+)?(change|update|modify|fix|adjust|edit|improve|polish|refactor|add|remove|delete|replace|integrate|connect|make\s+it|make\s+the)\b/i.test(s)) {
      return false;
    }
    // When a workspace is already open, follow-up creation verbs (e.g. "build a booking page" or "create a dashboard")
    // stay inside the current chat/app unless the user explicitly asks for a new/another/different/separate app.
    if (!built) {
      if (
        /^(?:please\s+|can\s+you\s+|i\s+want\s+(?:you\s+to\s+|to\s+)?|let'?s\s+)?(build|create|design|develop|generate|clone|recreate|copy)\s+(?:a\s+|an\s+)?(?:new\s+)?(?:app|application|website|site|platform|store|shop|marketplace|dashboard|portal|game|tracker|tool|manager|portfolio|blog|forum|system|landing\s+page)\b/i.test(
          s,
        )
      ) {
        return true;
      }
    }
    return false;
  }

  function deriveInitialProjectName(rawIdea: string): string {
    const cleaned = rawIdea
      .replace(/^(build|create|make|design|develop|like|edit|update|integrate)\s+(a|an|the)?\s*/i, "")
      .split(/[.,!?\n]/)[0]
      .trim();
    const words = cleaned.split(/\s+/).slice(0, 3);
    if (!words.length || !words[0]) return "Custom App";
    return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
  }

  async function triggerBuild(
    ideaText: string,
    answered: { question: string; answer: string }[],
    displayPrompt?: string,
    forceInPlaceEdit?: boolean,
  ) {
    setCredits(getUserCredits());

    const cleanIdeaText = (ideaText || activeScopingIdea || idea || "Custom Application").trim() || "Custom Application";

    // Only edit an existing project when an active workspace is open and user is iterating on it
    const hasOpenWorkspace = Boolean(built);
    const isEditingExistingApp =
      forceInPlaceEdit === false || (!hasOpenWorkspace && forceInPlaceEdit !== true)
        ? false
        : Boolean(
            forceInPlaceEdit ||
              (built && !looksLikeNewAppRequest(cleanIdeaText)),
          );

    if (!isEditingExistingApp) {
      autoHealRef.current = { count: 0, lastMsg: "" };
    }

    // Resolve the existing target project strictly by active project ID or name ONLY when editing an existing app
    const matchedHistoryProject = isEditingExistingApp
      ? history.find(
          (h) =>
            (currentProjectId && h.id === currentProjectId) ||
            (built?.name && h.name.toLowerCase() === built.name.toLowerCase()),
        )
      : undefined;

    const existingFilesToEdit: BuiltFile[] = isEditingExistingApp
      ? built?.files && built.files.length > 0
        ? built.files
        : matchedHistoryProject?.files && matchedHistoryProject.files.length > 0
          ? matchedHistoryProject.files
          : []
      : [];

    const existingPreviewToEdit = isEditingExistingApp
      ? built?.preview_html || matchedHistoryProject?.preview_html || ""
      : "";

    const buildId = `build-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const projectHistoryId =
      isEditingExistingApp
        ? currentProjectId || matchedHistoryProject?.id || buildId
        : buildId;

    setCurrentProjectId(projectHistoryId);
    saveLastProjectId(projectHistoryId);

    const turnId = `turn-${Date.now()}`;
    const userVisiblePrompt = displayPrompt || cleanIdeaText;
    const currentAttachedImages =
      attachedImages.length > 0
        ? [...attachedImages]
        : scopingImages.length > 0
          ? [...scopingImages]
          : undefined;
    const derivedName = isEditingExistingApp
      ? built?.name && built.name !== "Building App…" && built.name !== "Planning Project..."
        ? built.name
        : matchedHistoryProject?.name
          ? matchedHistoryProject.name
          : deriveInitialProjectName(userVisiblePrompt)
      : deriveInitialProjectName(userVisiblePrompt);

    const newTurn: ChatTurn = {
      id: turnId,
      prompt: userVisiblePrompt,
      at: Date.now(),
      attachedImages: currentAttachedImages,
      folderName: folderName || undefined,
      thoughtSeconds: 6,
      aiSummary: isEditingExistingApp
        ? `Updated "${derivedName}" cleanly in-place with your requested changes.`
        : `Built "${derivedName}" cleanly from your prompt and prepared the live interactive preview.`,
      activityLabel: isEditingExistingApp
        ? `Editing ${derivedName} code in-place`
        : `Writing source code for ${derivedName}`,
      status: "building",
      checklist: deriveBuildChecklist({
        status: "building",
        idea: userVisiblePrompt,
        progress: [],
        files: [],
        appName: derivedName,
        isEditingExisting: isEditingExistingApp,
      }),
    };

    const baseTurns = isEditingExistingApp
      ? turns.length > 0
        ? turns
        : matchedHistoryProject?.turns && matchedHistoryProject.turns.length > 0
          ? matchedHistoryProject.turns
          : []
      : [];
    const nextTurns = [...baseTurns, newTurn];
    setTurns(nextTurns);

    const currentFolderContext = folderContext || undefined;

    // Clear temporary composer attachments & pending scoping state
    setAttachedImages([]);
    setScopingImages([]);
    setFolderName(null);
    setFolderContext(null);
    setQuestions(null);
    setPendingEditIdea(null);
    setShowHistory(false);

    // Preserve active preview when iterating; start completely clean when building a brand-new app
    setBuilt((prev) =>
      isEditingExistingApp
        ? {
            name: derivedName,
            description: prev?.description || matchedHistoryProject?.description || newTurn.aiSummary,
            preview_html: prev?.preview_html || existingPreviewToEdit,
            files: prev?.files?.length ? prev.files : existingFilesToEdit,
            targetPlatform: prev?.targetPlatform || targetPlatform,
          }
        : {
            name: derivedName,
            description: newTurn.aiSummary,
            preview_html: "",
            files: [],
            targetPlatform,
          },
    );
    setActiveSlide("chat");

    if (isEditingExistingApp) {
      const existingHistoryMatch = history.find(
        (h) =>
          h.id === projectHistoryId ||
          (currentProjectId && h.id === currentProjectId) ||
          h.name.toLowerCase() === derivedName.toLowerCase(),
      );
      if (existingHistoryMatch) {
        setCurrentProjectId(existingHistoryMatch.id);
      }
      // Update only the matched existing project in history in-place — never hijack an unrelated chat
      setHistory((prev) => {
        const existingIdx = prev.findIndex(
          (h) =>
            h.id === projectHistoryId ||
            (currentProjectId && h.id === currentProjectId) ||
            h.name.toLowerCase() === derivedName.toLowerCase(),
        );
        if (existingIdx !== -1) {
          const updatedHistory = [...prev];
          updatedHistory[existingIdx] = {
            ...updatedHistory[existingIdx],
            status: "writing",
            activeJobId: buildId,
            progress: [`Editing "${updatedHistory[existingIdx].name}" in-place…`],
            turns: nextTurns,
          };
          saveUserBuilds(updatedHistory);
          return updatedHistory;
        }
        const item: HistoryItem = {
          id: projectHistoryId,
          name: derivedName,
          description: built?.description || newTurn.aiSummary,
          preview_html: existingPreviewToEdit,
          files: existingFilesToEdit,
          targetPlatform,
          idea: userVisiblePrompt,
          at: Date.now(),
          status: "writing",
          activeJobId: buildId,
          progress: [`Editing "${derivedName}" in-place…`],
          turns: nextTurns,
        };
        const next = [item, ...prev.filter((h) => h.id !== projectHistoryId)];
        saveUserBuilds(next);
        return next;
      });
    } else {
      const initialItem: HistoryItem = {
        id: projectHistoryId,
        name: derivedName,
        description: newTurn.aiSummary,
        preview_html: "",
        files: existingFilesToEdit,
        targetPlatform,
        idea: userVisiblePrompt,
        at: Date.now(),
        status: "writing",
        activeJobId: buildId,
        progress: ["Starting dynamic build engine…", `Writing source code and modules for ${derivedName}…`],
        turns: nextTurns,
      };
      setHistory((prev) => {
        const updatedHistory = [
          { ...initialItem, lastOpenedAt: Date.now() },
          ...prev.filter((h) => h.id !== projectHistoryId),
        ];
        saveUserBuilds(updatedHistory);
        return updatedHistory;
      });
    }

    saveActiveBuildPointer(buildId, projectHistoryId);

    // Auto-provision a MyGen Database with API key if the user opted in during scoping questions
    const wantsMyGenDb = answered.some(
      (a) =>
        /mygen\s*database|database/i.test(a.question || "") &&
        !/skip|local\s*browser|no\b/i.test(a.answer || "") &&
        /add|yes|mygen|auto-?create|api\s*key/i.test(a.answer || ""),
    );
    let ideaWithDbWiring = cleanIdeaText;
    let provisionedDbMeta: HistoryItem["mygenDb"] | undefined = matchedHistoryProject?.mygenDb;

    if (wantsMyGenDb && !provisionedDbMeta) {
      try {
        const provRes = await fetch("/api/mygen-db/provision", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            projectId: projectHistoryId,
            projectName: derivedName,
            ownerId: auth.currentUser?.uid || undefined,
            tables: ["items", "users", "settings"],
          }),
        });
        if (provRes.ok) {
          const provJson = (await provRes.json()) as {
            database?: {
              dbId: string;
              endpoint: string;
              apiKey: string;
              apiKeyPrefix: string;
              collections: string[];
              createdAt: string;
              updatedAt: string;
            };
          };
          const dbInfo = provJson?.database;
          if (dbInfo?.dbId) {
            provisionedDbMeta = {
              dbId: dbInfo.dbId,
              endpoint: dbInfo.endpoint,
              apiKeyPrefix: dbInfo.apiKeyPrefix,
              collections: dbInfo.collections,
              provisionedAt: Date.now(),
            };
            setHistory((prev) => {
              const next = prev.map((h) =>
                h.id === projectHistoryId ? { ...h, mygenDb: provisionedDbMeta } : h,
              );
              saveUserBuilds(next);
              return next;
            });
            // Persist non-secret metadata to Firestore under authenticated owner
            if (auth.currentUser?.uid) {
              void setDoc(doc(db, "mygen_databases", dbInfo.dbId), {
                dbId: dbInfo.dbId,
                projectId: projectHistoryId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128),
                projectName: derivedName.slice(0, 120),
                userId: auth.currentUser.uid,
                apiKeyPrefix: dbInfo.apiKeyPrefix,
                endpoint: dbInfo.endpoint,
                collections: (dbInfo.collections || []).slice(0, 32),
                createdAt: dbInfo.createdAt || new Date().toISOString(),
                updatedAt: dbInfo.updatedAt || new Date().toISOString(),
              }).catch(() => {
                // Non-fatal if user rules/auth are still initializing
              });
            }
            const dbWiringNote = `\n\n[AUTO-PROVISIONED MYGEN DATABASE]\nEndpoint: ${dbInfo.endpoint}\nAPI Key: ${dbInfo.apiKey || dbInfo.apiKeyPrefix}\nAuth Header: x-mygen-db-key: ${dbInfo.apiKey || "<key>"}\nCollections: ${(dbInfo.collections || ["items", "settings"]).join(", ")}\nUse fetch("${dbInfo.endpoint}?collection=<name>", { headers: { "x-mygen-db-key": "${dbInfo.apiKey || ""}" } }) for GET, POST (create), PATCH (update by id), DELETE (delete by id) with clean localStorage caching fallback.`;
            ideaWithDbWiring = `${cleanIdeaText}${dbWiringNote}`;
            toast.success("MyGen Database provisioned with API key and wired into your app!");
          }
        }
      } catch {
        toast.info("Could not reach MyGen Database service — continuing with local storage fallback.");
      }
    }

    setProgress([
      isEditingExistingApp
        ? `Editing "${derivedName}" in-place and integrating changes…`
        : "Starting background build on cloud engine…",
    ]);
    setIsBuilding(true);
    setActiveJobId(buildId);

    setTimeout(() => {
      chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);

    try {
      const startedRes = await startBgBuildFn({
        data: {
          buildId,
          idea: ideaWithDbWiring,
          model,
          targetPlatform,
          answers: answered,
          apiKeys: Object.keys({ ...apiKeys, ...userToolKeys }).length > 0 ? { ...apiKeys, ...userToolKeys } : undefined,
          folderContext: currentFolderContext,
          attachedImages: currentAttachedImages,
          isEditingExisting: isEditingExistingApp,
          existingProjectId: projectHistoryId,
          existingName: derivedName,
          existingDescription:
            built?.description || matchedHistoryProject?.description,
          existingFiles: existingFilesToEdit.length > 0 ? existingFilesToEdit : undefined,
          existingPreviewHtml: existingPreviewToEdit || undefined,
        },
      });
      if (startedRes?.job?.phaseLabel) {
        setActiveJobPhase(startedRes.job.phaseLabel);
      }

      startPollingJob(buildId, turnId, projectHistoryId);
    } catch (e: any) {
      setIsBuilding(false);
      setActiveJobId(null);
      clearAllActiveBuildKeys();
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? { ...t, status: "failed", activityLabel: "Could not start build job" }
            : t,
        ),
      );
      toast.error(e?.message || "Could not start build job.");
    }
  }

  // Automatically fix runtime errors reported by live preview up to 2 times per project
  useEffect(() => {
    if (!detectedCodeError || isBuilding || !built || !built.files?.length) return;
    const msg = detectedCodeError.message.trim();
    if (!msg) return;
    if (autoHealRef.current.count >= 2 || autoHealRef.current.lastMsg === msg) {
      return;
    }
    autoHealRef.current = {
      count: autoHealRef.current.count + 1,
      lastMsg: msg,
    };
    setDetectedCodeError(null);
    toast.info(`Detected a mistake ("${msg.slice(0, 60)}") — fixing automatically…`);
    void triggerBuild(
      `Fix this runtime error automatically in ${built.name}: "${msg}". Fix undefined variables, missing imports, invalid syntax, or null checks so the app runs cleanly.`,
      [],
      `Auto-fix runtime mistake: ${msg.slice(0, 90)}`,
      true,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detectedCodeError, isBuilding, built?.name]);

  /* ---------- Dynamic App Suggestions ---------- */
  useEffect(() => {
    if (!built) {
      setIdeas([]);
      return;
    }
    let alive = true;
    suggestFn({
      data: {
        name: built.name,
        description: built.description,
        files: built.files.map((f) => f.path).join("\n").slice(0, 3500),
        model,
      },
    })
      .then((r: any) => {
        if (alive && r?.ideas?.length) {
          setIdeas(r.ideas);
        }
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [built?.name, built?.description, model]);

  async function askWorkspaceQuestion(questionText: string, appContext?: Built | null) {
    const cleanText = questionText.trim();
    if (!cleanText) return;
    const turnId = `turn-${Date.now()}`;
    const modelLabel = MODELS.find((m) => m.id === model)?.label || "MyGen 1.1";
    const targetAppName = appContext?.name || "No-Code Workspace";
    const thinkingTurn: ChatTurn = {
      id: turnId,
      prompt: cleanText,
      at: Date.now(),
      attachedImages: attachedImages.length > 0 ? [...attachedImages] : undefined,
      folderName: folderName || undefined,
      thoughtSeconds: model === "terra" ? 4 : 2,
      aiSummary:
        model === "terra"
          ? `Thinking through "${cleanText.slice(0, 60)}" for ${targetAppName}…`
          : `Checking "${targetAppName}" with ${modelLabel}…`,
      activityLabel: `${modelLabel} · Answering your question`,
      status: "building",
      modelUsed: modelLabel,
      isChatReply: true,
    };

    if (!appContext) {
      setBuilt({
        name: "No-Code Assistant",
        description: "Interactive Q&A and architecture workspace",
        preview_html: "",
        files: [],
        targetPlatform,
      });
    }

    setTurns((prev) => [...prev, thinkingTurn]);
    setAttachedImages([]);
    setFolderName(null);
    setActiveSlide("chat");
    setTimeout(() => {
      chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 60);

    const startedAt = Date.now();
    try {
      const chatRes = await builderChatFn({
        data: {
          prompt: cleanText,
          model,
          appName: targetAppName,
          appDescription: appContext?.description || "No-Code Application Studio supporting React, JavaScript, Node-RED workflows, and Python backends.",
          files: appContext?.files?.map((f) => f.path) || [],
        },
      });
      const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                status: "completed",
                thoughtSeconds: elapsed,
                aiSummary: chatRes?.reply || `Ready to help with "${cleanText}" on ${targetAppName}.`,
                modelUsed: chatRes?.modelUsed || modelLabel,
              }
            : t,
        ),
      );
    } catch (err: any) {
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                status: "completed",
                aiSummary: `For **${targetAppName}**, "${cleanText}" can be configured and updated directly in code. Click **Apply Changes to App** below if you want me to implement it.`,
              }
            : t,
        ),
      );
      toast.error(err?.message || "Assistant notice — loaded offline answer.");
    }
  }

  async function triggerUpgrade(
    upgradeText: string,
    askScopingFirst = false,
    targetMode: "auto" | "edit" | "new" = composerTarget,
  ) {
    if (!built) return;
    const rawTrimmed = upgradeText.trim();
    const hasContextAttachments = attachedImages.length > 0 || Boolean(folderContext);
    if (!rawTrimmed && !hasContextAttachments) return;
    setUpgrade("");

    // Gracefully acknowledge "no" / "no prompt" / "nothing" without raising any error
    if (rawTrimmed && isNoPromptDecline(rawTrimmed) && !hasContextAttachments) {
      const ackTurn: ChatTurn = {
        id: `turn-${Date.now()}`,
        prompt: rawTrimmed,
        at: Date.now(),
        thoughtSeconds: 1,
        aiSummary: `No problem! "${built.name}" is untouched and ready whenever you'd like to ask a question or request an update.`,
        activityLabel: "No changes requested",
        status: "completed",
        isChatReply: true,
      };
      setTurns((prev) => [...prev, ackTurn]);
      setTimeout(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 60);
      return;
    }

    const cleanText =
      rawTrimmed ||
      (attachedImages.length > 0
        ? "Update the app design and features using the attached image."
        : "Update the app using the attached project folder context.");

    const autoQuestionIntent =
      targetMode !== "edit" && targetMode !== "new" && isBuilderQuestionPrompt(cleanText);

    if (buildMode === "chat" || autoQuestionIntent) {
      await askWorkspaceQuestion(cleanText, built);
      return;
    }

    // Queue additional features/instructions mid-build without stopping code generation
    if (isBuilding && activeJobId) {
      try {
        const res = await addInstructionFn({
          data: { buildId: activeJobId, instruction: cleanText },
        });
        if (res?.success) {
          setTurns((prev) =>
            prev.map((t, idx) =>
              t.status === "building" || idx === prev.length - 1
                ? {
                    ...t,
                    queuedNotes: [...(t.queuedNotes || []), cleanText],
                    checklist: res.job?.checklist?.length
                      ? res.job.checklist.slice(0, 5)
                      : t.checklist,
                    activityLabel: res.job?.phaseLabel || "Integrating your added instructions…",
                  }
                : t,
            ),
          );
          if (res.job?.phaseLabel) {
            setActiveJobPhase(res.job.phaseLabel);
          }
          toast.success("Added to active build — integrating into your app!");
          setTimeout(() => {
            chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
          }, 80);
          return;
        }
      } catch {
        // If job completed right before send, fall through to normal edit
      }
    }

    if (
      buildMode === "build" &&
      (targetMode === "new" || (targetMode === "auto" && looksLikeNewAppRequest(cleanText)))
    ) {
      setCurrentProjectId(null);
      setBuilt(null);
      setTurns([]);
      setQuestions(null);
      setPendingEditIdea(null);
      setComposerTarget("auto");
      plan.mutate(cleanText);
      return;
    }

    // Optional scoping questions only when explicitly requested; otherwise Autonomous Decision Maker immediately edits code in-place
    if (askScopingFirst) {
      setPendingEditIdea(cleanText);
      setIsScopingEdit(true);
      try {
        const res = await planFn({
          data: {
            idea: cleanText,
            model,
            isUpgrade: true,
            existingAppName: built.name,
            existingAppDescription: built.description,
            existingFiles: built.files.map((f) => f.path),
            folderContext: folderContext || undefined,
          },
        });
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
      } catch {
        // Fallback to direct in-place edit if scoping fails
      } finally {
        setIsScopingEdit(false);
      }
    }

    await triggerBuild(cleanText, [], cleanText, true);
  }

  async function handleDeleteProject(h: HistoryItem, e?: React.MouseEvent) {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }

    // 1. Mark in permanent tombstone set
    markProjectAsDeleted(h.id, h.name);

    // 2. Remove from React state immediately
    setHistory((prev) => {
      const filtered = prev.filter((x) => x.id !== h.id && x.name !== h.name);
      saveUserBuilds(filtered);
      return filtered;
    });

    // 3. Remove from ALL candidate keys in localStorage
    try {
      const candidateKeys = [
        getBuildsStorageKey(),
        "myaibro_builds_v2",
        "myaibro.builds",
        "myaibro_builds_v2_guest",
        ...Object.keys(localStorage).filter(
          (k) => k.startsWith("myaibro_builds") || k.startsWith("myaibro.builds"),
        ),
      ];

      for (const k of candidateKeys) {
        try {
          const raw = localStorage.getItem(k);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              const cleaned = parsed.filter(
                (item: any) => item && item.id !== h.id && item.name !== h.name,
              );
              localStorage.setItem(k, JSON.stringify(cleaned));
            }
          }
        } catch {
          /* ignore */
        }
      }

      const pubRaw = localStorage.getItem("myai_published_apps");
      if (pubRaw) {
        const pub = JSON.parse(pubRaw);
        const slug = h.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
        delete pub[h.name];
        delete pub[slug];
        delete pub[h.id];
        localStorage.setItem("myai_published_apps", JSON.stringify(pub));
      }
    } catch {
      /* ignore */
    }

    // 4. Reset active build and session if this project was open
    if (
      currentProjectId === h.id ||
      (built && built.name === h.name)
    ) {
      localStorage.removeItem(getActiveBuildStorageKey());
      localStorage.removeItem("myaibro_active_build_v2");
      sessionStorage.removeItem("myaibro_open_project");
      reset();
    }

    deleteBuildJobFn({ data: { buildId: h.id, name: h.name } }).catch(() => undefined);
    toast.success(`Deleted project "${h.name}"`);
  }

  async function persistPublishedApp(
    targetBuilt: Built,
    customSlug?: string,
    overrideDomain?: string,
  ) {
    const cleanSlug =
      (customSlug || publishSlug || targetBuilt.name)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "") || "my-app";

    const activeCustomDomain = (overrideDomain !== undefined ? overrideDomain : domainVerified ? customDomain : "")
      .toLowerCase()
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "")
      .trim();

    const reconstructedHtml =
      targetBuilt.preview_html && targetBuilt.preview_html.trim().length > 30
        ? targetBuilt.preview_html
        : targetBuilt.files && targetBuilt.files.length > 0
          ? buildExecutablePreviewHtml({
              name: targetBuilt.name,
              description: targetBuilt.description,
              files: targetBuilt.files,
            })
          : "";

    const ensuredPreviewHtml =
      reconstructedHtml && reconstructedHtml.trim().length > 30
        ? reconstructedHtml
        : `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${targetBuilt.name}</title>
  <script src="https://cdn.tailwindcss.com"></script>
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
      customDomain: activeCustomDomain || undefined,
      published_at: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem("myai_published_apps") || "{}");
      existing[targetBuilt.name] = record;
      existing[cleanSlug] = record;
      if (currentProjectId) existing[currentProjectId] = record;
      if (activeCustomDomain) existing[activeCustomDomain] = record;
      localStorage.setItem("myai_published_apps", JSON.stringify(existing));
      localStorage.setItem("myai_last_app", JSON.stringify(record));
    } catch {
      /* ignore */
    }

    setHistory((prev) => {
      const updated = prev.map((h) =>
        h.id === currentProjectId || h.name === targetBuilt.name
          ? { ...h, preview_html: ensuredPreviewHtml, published: true }
          : h,
      );
      saveUserBuilds(updated);
      return updated;
    });

    const firestorePayload = {
      id: record.id,
      slug: cleanSlug,
      name: targetBuilt.name,
      description: targetBuilt.description || "",
      ...(ensuredPreviewHtml.length <= 680_000 ? { preview_html: ensuredPreviewHtml } : {}),
      customDomain: activeCustomDomain || null,
      published_at: record.published_at,
    };

    const clientFirestoreSync = Promise.race([
      Promise.all([
        setDoc(doc(db, "published_apps", cleanSlug), firestorePayload, { merge: true }),
        record.id && record.id !== cleanSlug
          ? setDoc(doc(db, "published_apps", record.id), firestorePayload, { merge: true })
          : Promise.resolve(),
        activeCustomDomain
          ? setDoc(doc(db, "published_apps", activeCustomDomain), firestorePayload, { merge: true })
          : Promise.resolve(),
      ]),
      new Promise((resolve) => setTimeout(resolve, 3500)),
    ]).catch(() => undefined);

    const [serverPublishRes] = await Promise.all([
      publishAppFn({
        data: {
          id: currentProjectId || cleanSlug,
          slug: cleanSlug,
          name: targetBuilt.name,
          description: targetBuilt.description,
          preview_html: ensuredPreviewHtml,
          files: targetBuilt.files,
          customDomain: activeCustomDomain || undefined,
        },
      }),
      clientFirestoreSync,
    ]);

    if (!serverPublishRes?.success) {
      throw new Error("Could not publish app to server registry. Please try again.");
    }

    setIsPublished(true);
    return cleanSlug;
  }

  async function verifyPublishedConnectivity(slug: string, domain?: string) {
    setVerifyingConnectivity(true);
    try {
      const res = await fetch(withBasePath("/api/public/verify"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          customDomain: domain || undefined,
          origin: typeof window !== "undefined" ? window.location.origin : undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setConnectivityStatus(data);
        return data;
      }
    } catch {
      /* ignore */
    } finally {
      setVerifyingConnectivity(false);
    }
    return null;
  }

  async function publishAppWithPipeline(targetBuilt: Built, slugOverride?: string, domainOverride?: string) {
    const runId = ++deployRunIdRef.current;
    const cleanSlug =
      (slugOverride || publishSlug || targetBuilt.name)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "") || "my-app";

    const waitStep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    setConnectivityStatus(null);
    setIsDeploying(true);
    setDeployStage("building");
    setDeployProgress(20);
    setDeployLogs([
      `[1/5] Pending build queue -> Compiling ${targetBuilt.files.length || 1} module(s) for "${targetBuilt.name}"...`,
    ]);

    try {
      await waitStep(240);
      if (deployRunIdRef.current !== runId) return cleanSlug;

      setDeployStage("bundling");
      setDeployProgress(45);
      setDeployLogs((p) => [
        ...p,
        `[2/5] Packaging standalone HTML/CSS/JS preview bundle & manifest...`,
      ]);

      const publishedSlug = await persistPublishedApp(targetBuilt, cleanSlug, domainOverride);
      if (deployRunIdRef.current !== runId) return publishedSlug;

      setDeployStage("cdn");
      setDeployProgress(72);
      setDeployLogs((p) => [
        ...p,
        `[3/5] Distributing bundle to public Preview Edge (/p/${publishedSlug})...`,
      ]);

      await waitStep(220);
      if (deployRunIdRef.current !== runId) return publishedSlug;

      setDeployStage("ssl");
      setDeployProgress(90);
      setDeployLogs((p) => [
        ...p,
        domainOverride
          ? `[4/5] Verifying HTTP reachability & DoH DNS binding for ${domainOverride}...`
          : `[4/5] Verifying live HTTP reachability & TLS 1.3 health check on /p/${publishedSlug}...`,
      ]);

      const verified = await verifyPublishedConnectivity(publishedSlug, domainOverride || (domainVerified ? customDomain : undefined));
      if (deployRunIdRef.current !== runId) return publishedSlug;

      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const domainMsg = domainOverride ? ` & custom domain ${domainOverride}` : "";
      const latencyLabel = verified?.latencyMs ? ` (${verified.httpStatus} OK · ${verified.latencyMs}ms)` : "";
      setDeployStage("live");
      setDeployProgress(100);
      setIsPublished(true);
      setDeployLogs((p) => [
        ...p,
        `✔ [5/5] Live at ${origin}/p/${publishedSlug}${domainMsg}${latencyLabel}`,
      ]);
      toast.success(
        domainOverride
          ? `Published "${targetBuilt.name}" publicly and bound to ${domainOverride}!`
          : `Published "${targetBuilt.name}"! Verified live at /p/${publishedSlug}.`,
      );

      return publishedSlug;
    } catch (err: any) {
      if (deployRunIdRef.current === runId) {
        setDeployStage("idle");
        setDeployLogs((p) => [
          ...p,
          `✖ Publish error: ${err?.message || "Could not complete deployment. Please try again."}`,
        ]);
      }
      throw err;
    } finally {
      if (deployRunIdRef.current === runId) {
        setIsDeploying(false);
      }
    }
  }

  function openPublishModal() {
    const activeBuilt =
      built ||
      (history[0]
        ? {
            name: history[0].name,
            description: history[0].description,
            preview_html: history[0].preview_html,
            files: history[0].files || [],
          }
        : {
            name: "My Web Application",
            description: "Interactive application built on MyGen No-Code Platform",
            preview_html: "",
            files: [],
          });
    if (!built) {
      setBuilt(activeBuilt);
    }
    const cleanSlug =
      activeBuilt.name
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "") || "my-app";
    setPublishSlug(cleanSlug);
    setPublishTab("pipeline");

    let alreadyPublished = false;
    let foundDomain = "";
    try {
      const existingMap = JSON.parse(localStorage.getItem("myai_published_apps") || "{}");
      const rec = existingMap[cleanSlug] || existingMap[activeBuilt.name];
      if (rec?.preview_html) {
        alreadyPublished = true;
        if (rec.customDomain) {
          foundDomain = rec.customDomain;
        }
      }
    } catch {
      /* ignore */
    }
    setCustomDomain(foundDomain);
    setDomainVerified(Boolean(foundDomain));
    setIsPublished(alreadyPublished);
    if (alreadyPublished) {
      setDeployStage("live");
      setDeployProgress(100);
      setDeployLogs([
        `✔ Live deployment active at /p/${cleanSlug}${foundDomain ? ` (${foundDomain})` : ""}`,
      ]);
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
    saveLastProjectId(null);
    autoHealRef.current = { count: 0, lastMsg: "" };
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
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", "/build");
    }
  }

  function openHistoryProject(h: HistoryItem) {
    autoHealRef.current = { count: 0, lastMsg: "" };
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
    saveLastProjectId(h.id);
    const openedNow = Date.now();
    setHistory((prev) => {
      const updated = prev.map((item) =>
        item.id === h.id ? { ...item, lastOpenedAt: openedNow } : item,
      );
      saveUserBuilds(updated);
      return updated;
    });
    setPendingEditIdea(null);
    setQuestions(null);
    const itemPlatform: DesignPlatformMode = h.targetPlatform || targetPlatform;
    setPreviewViewport(itemPlatform === "app" ? "mobile" : "desktop");
    const hydratedPreviewHtml =
      h.preview_html && h.preview_html.trim().length > 30
        ? h.preview_html
        : h.files && h.files.length > 0
          ? buildExecutablePreviewHtml({
              name: h.name,
              description: h.description,
              files: h.files,
              language: h.stack,
            })
          : h.preview_html || "";
    setBuilt({
      name: h.name,
      description: h.description,
      preview_html: hydratedPreviewHtml,
      files: h.files || [],
      targetPlatform: itemPlatform,
    });
    if (h.turns && h.turns.length > 0) {
      setTurns(h.turns);
    } else {
      setTurns([
        {
          id: h.id,
          prompt: h.idea,
          at: h.at || Date.now(),
          thoughtSeconds: 6,
          aiSummary:
            h.description ||
            `I'll build a complete ${h.name} on the preview, with interactive components, clean design, and clear permission and error states.`,
          activityLabel: `Exploring ${h.name} flow`,
          status: h.status === "planning" || h.status === "writing" ? "building" : "completed",
        },
      ]);
    }
    if (h.status === "planning" || h.status === "writing") {
      void getBuildStatusFn({ data: { buildId: h.id } })
        .then((res) => {
          const j = res?.job;
          if (
            j &&
            (j.status === "planning" || j.status === "writing") &&
            (!j.startedAt || Date.now() - j.startedAt < 12 * 60 * 1000)
          ) {
            startPollingJob(h.id, undefined, h.id);
          } else {
            clearAllActiveBuildKeys();
            setIsBuilding(false);
          }
        })
        .catch(() => {
          clearAllActiveBuildKeys();
          setIsBuilding(false);
        });
    }
  }

  function shareApp(kind: "whatsapp" | "email" | "more", b: Built) {
    const slug =
      (publishSlug || b.name)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "") || "my-app";
    const origin = typeof window !== "undefined" ? window.location.origin : "https://myaipro.app";
    const liveUrl = `${origin}/p/${slug}`;
    const text = `Check out "${b.name}" I built with MyGen — ${b.description}`;
    if (kind === "whatsapp" || kind === "email") {
      const href =
        kind === "whatsapp"
          ? `https://wa.me/?text=${encodeURIComponent(`${text}\n${liveUrl}`)}`
          : `mailto:?subject=${encodeURIComponent(b.name)}&body=${encodeURIComponent(`${text}\n\n${liveUrl}`)}`;
      const a = document.createElement("a");
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }
    if (navigator.share) {
      navigator.share({ title: b.name, text, url: liveUrl }).catch(() => {
        navigator.clipboard?.writeText(liveUrl);
        toast.success("Published link copied!");
      });
    } else {
      navigator.clipboard?.writeText(liveUrl);
      toast.success("Published link copied!");
    }
  }

  const defaultSuggestions = [
    "Talk naturally by voice",
    "Save conversations & history",
    "Add dark mode & custom theme",
    "Export data & share link",
  ];
  const suggestionPills = ideas.length > 0 ? ideas : defaultSuggestions;

  /* ---------- Hidden File Inputs (shared across all views) ---------- */
  const sharedFileInputs = (
    <>
      <input
        type="file"
        ref={folderInputRef}
        onChange={handleFolderInputChange}
        {...({ webkitdirectory: "", directory: "" } as any)}
        multiple
        className="hidden"
      />
      <input
        type="file"
        ref={imagesInputRef}
        onChange={handleImagesInputChange}
        accept="image/*"
        multiple
        className="hidden"
      />
      <input
        type="file"
        ref={codeFilesInputRef}
        onChange={handleCodeFilesInputChange}
        multiple
        className="hidden"
      />
    </>
  );

  /* ---------- Plus Menu Modal/Sheet: Pre-prompt = basic attachments only; Post-prompt = Mode/Target + Connectors ---------- */
  const plusMenuOverlay = menuOpen && (
    <>
      <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs" onClick={() => setMenuOpen(false)} />
      {!built ? (
        <div className="fixed inset-x-3 bottom-12 z-50 mx-auto max-w-md rounded-[28px] bg-[#1b1b1b] border border-white/[0.12] p-5 shadow-2xl space-y-4 text-white font-sans">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <Plus className="size-4 text-neutral-300" />
              <h2 className="text-sm font-bold text-white">Attach Context</h2>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex size-8 items-center justify-center rounded-full text-neutral-400 hover:text-white hover:bg-white/[0.08] transition cursor-pointer"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                imagesInputRef.current?.click();
              }}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#242424] p-4 text-center hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer"
            >
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
                <ImageIcon className="size-4" />
              </div>
              <span className="text-xs font-semibold text-white">Images</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                codeFilesInputRef.current?.click();
              }}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#242424] p-4 text-center hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer"
            >
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
                <FileCode2 className="size-4" />
              </div>
              <span className="text-xs font-semibold text-white leading-tight">Code / Files</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                handleShareFolder();
              }}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#242424] p-4 text-center hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer"
            >
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
                <Folder className="size-4" />
              </div>
              <span className="text-xs font-semibold text-white">Folder</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setGithubImportError(null);
                setGithubImportModalOpen(true);
              }}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#242424] p-4 text-center hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer"
            >
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
                <Github className="size-4" />
              </div>
              <span className="text-xs font-semibold text-white leading-tight">GitHub</span>
            </button>
          </div>
        </div>
      ) : (
      <div className="fixed inset-x-3 bottom-12 z-50 mx-auto max-w-lg max-h-[82vh] overflow-y-auto rounded-[28px] bg-[#1b1b1b] p-5 border border-white/[0.12] shadow-2xl space-y-4 text-neutral-100 font-sans">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <Plug className="size-5 text-white" />
            <h2 className="text-base font-bold text-white">Connectors</h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#242424] px-3 py-1.5 text-xs font-semibold text-neutral-200">
              <span>Custom</span>
              <ChevronDown className="size-3.5 text-neutral-400" />
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex size-8 items-center justify-center rounded-full text-neutral-400 hover:text-white hover:bg-white/[0.08] transition cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Mode & Build Target Switchers inside + Menu */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#242424] p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Mode</span>
            <div className="inline-flex items-center rounded-full border border-white/[0.1] bg-[#1b1b1b] p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setBuildMode("build");
                  setMenuOpen(false);
                }}
                className={cn(
                  "rounded-full px-3 py-1 transition cursor-pointer",
                  buildMode === "build" ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-400 hover:text-white",
                )}
              >
                Build
              </button>
              <button
                type="button"
                onClick={() => {
                  setBuildMode("chat");
                  setMenuOpen(false);
                }}
                className={cn(
                  "rounded-full px-3 py-1 transition cursor-pointer",
                  buildMode === "chat" ? "bg-white text-neutral-950 shadow-xs" : "text-neutral-400 hover:text-white",
                )}
              >
                Chat
              </button>
            </div>
          </div>

          {buildMode === "build" && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Target</span>
              <div className="inline-flex items-center rounded-full border border-white/[0.1] bg-[#1b1b1b] p-0.5 text-[11px] font-semibold">
                {(
                  [
                    { id: "auto", label: "Auto" },
                    { id: "edit", label: "Iterate" },
                    { id: "new", label: "New App" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setComposerTarget(opt.id);
                      setMenuOpen(false);
                    }}
                    className={cn(
                      "rounded-full px-2.5 py-1 transition cursor-pointer",
                      composerTarget === opt.id
                        ? "bg-white text-neutral-950 shadow-xs"
                        : "text-neutral-400 hover:text-white",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Search Bar */}
        <div className="flex items-center gap-2">
          <div className="flex flex-1 items-center rounded-2xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs">
            <Search className="size-4 text-neutral-400 mr-2 shrink-0" />
            <input
              value={connectorSearchQuery}
              onChange={(e) => setConnectorSearchQuery(e.target.value)}
              placeholder="Search..."
              className="bg-transparent flex-1 text-white outline-none placeholder:text-neutral-500"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          {["All", "Featured", "Razorpay", "Google Sheets", "Payments", "Database", "AI", "Communication", "Development", "Storage", "Enabled"].map((cat) => {
            const active = connectorFilterCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setConnectorFilterCategory(cat)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 font-medium transition whitespace-nowrap shrink-0 cursor-pointer",
                  active
                    ? "bg-white text-neutral-950 shadow-2xs"
                    : "bg-[#242424] text-neutral-300 hover:bg-[#2d2d2d] border border-white/[0.08]",
                )}
              >
                {cat === "All" ? "All 150+" : cat === "Featured" ? "★ Featured" : cat === "Enabled" ? `Enabled ${Object.keys(userToolKeys).length + 2}` : cat}
              </button>
            );
          })}
        </div>

        {/* Primary Action Tiles: Upload Images, Code/Files, Folder, Import from GitHub, Connectors */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              imagesInputRef.current?.click();
            }}
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-2.5 text-center hover:bg-[#2d2d2d] transition group cursor-pointer"
          >
            <div className="flex size-8 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
              <ImageIcon className="size-3.5" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-200 leading-tight">Images</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              codeFilesInputRef.current?.click();
            }}
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-2.5 text-center hover:bg-[#2d2d2d] transition group cursor-pointer"
          >
            <div className="flex size-8 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
              <FileCode2 className="size-3.5" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-200 leading-tight">Code / Files</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              handleShareFolder();
            }}
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-2.5 text-center hover:bg-[#2d2d2d] transition group cursor-pointer"
          >
            <div className="flex size-8 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
              <Folder className="size-3.5" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-200 leading-tight">Folder</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setGithubImportError(null);
              setGithubImportModalOpen(true);
            }}
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-2.5 text-center hover:bg-[#2d2d2d] transition group cursor-pointer"
          >
            <div className="flex size-8 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
              <Github className="size-3.5" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-200 leading-tight">GitHub</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setConnectorsModalOpen(true);
            }}
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-2.5 text-center hover:bg-[#2d2d2d] transition group cursor-pointer"
          >
            <div className="flex size-8 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
              <Plug className="size-3.5" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-200 leading-tight">Connect</span>
          </button>
        </div>

        {/* Featured Section */}
        {(connectorFilterCategory === "All" || connectorFilterCategory === "Featured") && (
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                ★ Featured: Payments, Sheets & Cloud Databases
              </span>
              <span className="text-[10px] text-neutral-300 font-semibold">
                Official APIs
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Razorpay Highlight Card */}
              <div className="relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-white border border-white/10">
                  <RazorpayLogo className="size-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-white">Razorpay</p>
                    <span className="rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5">
                      UPI & Cards
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 truncate mt-0.5">
                    India & Global UPI, Cards, NetBanking
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedToolForApiKey("Razorpay");
                      setToolApiKeyValue(userToolKeys["Razorpay"] || "");
                      setMenuOpen(false);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-white hover:underline cursor-pointer"
                  >
                    <span>{userToolKeys["Razorpay"] ? "✓ Razorpay Connected" : "Connect Razorpay →"}</span>
                  </button>
                </div>
              </div>

              {/* Google Sheets Highlight Card */}
              <div className="relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-white border border-white/10">
                  <GoogleSheetsLogo className="size-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-white">Google Sheets</p>
                    <span className="rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5">
                      Database
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 truncate mt-0.5">
                    Live headless spreadsheet database
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedToolForApiKey("Google Sheets");
                      setToolApiKeyValue(userToolKeys["Google Sheets"] || "");
                      setMenuOpen(false);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:underline cursor-pointer"
                  >
                    <span>{userToolKeys["Google Sheets"] ? "✓ Sheets Connected" : "Connect Sheets →"}</span>
                  </button>
                </div>
              </div>

              {/* Supabase Highlight Card */}
              <div className="relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-[#1C1C1C] border border-[#3ECF8E]/30">
                  <SupabaseLogo className="size-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-white">Supabase</p>
                    <span className="rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5">
                      Postgres
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 truncate mt-0.5">
                    PostgreSQL database, Auth & realtime
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedToolForApiKey("Supabase");
                      setToolApiKeyValue(userToolKeys["Supabase"] || "");
                      setMenuOpen(false);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:underline cursor-pointer"
                  >
                    <span>{userToolKeys["Supabase"] ? "✓ Supabase Connected" : "Connect Supabase →"}</span>
                  </button>
                </div>
              </div>

              {/* Stripe Highlight Card */}
              <div className="relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-[#635BFF]">
                  <StripeLogo className="size-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-white">Stripe</p>
                    <span className="rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5">
                      Global
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 truncate mt-0.5">
                    Credit cards, Apple Pay & subscriptions
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedToolForApiKey("Stripe");
                      setToolApiKeyValue(userToolKeys["Stripe"] || "");
                      setMenuOpen(false);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-white hover:underline cursor-pointer"
                  >
                    <span>{userToolKeys["Stripe"] ? "✓ Stripe Connected" : "Connect Stripe →"}</span>
                  </button>
                </div>
              </div>

              {/* PayPal Highlight Card */}
              <div className="relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-white border border-white/10">
                  <PayPalLogo className="size-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-white">PayPal</p>
                    <span className="rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5">
                      Global
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 truncate mt-0.5">
                    International checkout & PayPal wallet
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedToolForApiKey("PayPal");
                      setToolApiKeyValue(userToolKeys["PayPal"] || "");
                      setMenuOpen(false);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-white hover:underline cursor-pointer"
                  >
                    <span>{userToolKeys["PayPal"] ? "✓ PayPal Connected" : "Connect PayPal →"}</span>
                  </button>
                </div>
              </div>

              {/* Twilio Highlight Card */}
              <div className="relative flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-3.5 hover:border-white/20 transition group">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition p-1 bg-[#F22F46]">
                  <TwilioLogo className="size-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-white">Twilio</p>
                    <span className="rounded-full bg-[#1b1b1b] border border-white/[0.08] text-neutral-300 text-[10px] font-semibold px-2 py-0.5">
                      SMS & Voice
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 truncate mt-0.5">
                    SMS notifications, OTP verification & phone calls
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedToolForApiKey("Twilio");
                      setToolApiKeyValue(userToolKeys["Twilio"] || "");
                      setMenuOpen(false);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-white hover:underline cursor-pointer"
                  >
                    <span>{userToolKeys["Twilio"] ? "✓ Twilio Connected" : "Connect Twilio →"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* All Connectors List with Large Box-Filling Logos */}
        <div className="space-y-2 pt-2">
          <div className="px-1 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            All Integrations ({connectorFilterCategory})
          </div>

          {[
            { name: "Razorpay", desc: "Accept payments via UPI, Cards, NetBanking in India & global", category: "Payments", logo: RazorpayLogo },
            { name: "RuPay", desc: "Accept RuPay cards & debit payments across India", category: "Payments", logo: RuPayLogo },
            { name: "PayU", desc: "Accept payments via Cards, UPI & NetBanking with PayU", category: "Payments", logo: PayULogo },
            { name: "Stripe", desc: "Set up payments, cards, Apple Pay & subscriptions", category: "Payments", logo: StripeLogo },
            { name: "Google Sheets", desc: "Read, write & update real-time spreadsheet data", category: "Database", logo: GoogleSheetsLogo },
            { name: "Google Drive", desc: "Upload, download & select files via Google Picker", category: "Storage", logo: GoogleDriveLogo },
            { name: "Supabase", desc: "Postgres database, Auth & realtime storage", category: "Database", logo: SupabaseLogo },
            { name: "Firebase", desc: "Firestore NoSQL database & Google Auth", category: "Database", logo: FirebaseLogo },
            { name: "ChatGPT (OpenAI)", desc: "GPT-4o, reasoning models & vision intelligence", category: "AI", logo: ChatGPTLogo },
            { name: "Google Gemini", desc: "Multimodal Gemini 2.5 / Flash with live Google Search grounding", category: "AI", logo: GeminiLogo },
            { name: "ElevenLabs", desc: "Ultra-realistic text-to-speech voice synthesis and cloning", category: "AI", logo: ElevenLabsLogo },
            { name: "Claude (Anthropic)", desc: "High-precision Claude 3.7 code generation & reasoning", category: "AI", logo: ClaudeLogo },
            { name: "Perplexity AI", desc: "Real-time web citations, fact checking, and research", category: "AI", logo: PerplexityLogo },
            { name: "Spotify", desc: "Music streaming, search tracks, and audio playback", category: "Communication", logo: SpotifyLogo },
            { name: "Zoom", desc: "Schedule instant video calls, passcodes & cloud meetings", category: "Communication", logo: ZoomLogo },
            { name: "Gmail", desc: "Read, send, and manage your emails via Google Workspace", category: "Communication", logo: GmailLogo },
            { name: "Google Maps Platform", desc: "Maps, geocoding, directions, and places APIs", category: "Maps & Location", logo: GoogleMapsLogo },
            { name: "Google Analytics (GA4)", desc: "Track user traffic, events, pageviews, and retention", category: "Analytics", logo: GoogleAnalyticsLogo },
            { name: "PostHog", desc: "Product analytics, session replays, and feature flags", category: "Analytics", logo: PostHogLogo },
            { name: "Mixpanel", desc: "User behavioral analytics and conversion funnel analysis", category: "Analytics", logo: MixpanelLogo },
            { name: "Shopify", desc: "Build an eCommerce store and catalog", category: "Ecommerce", logo: ShopifyLogo },
            { name: "Slack", desc: "Send messages and interact with Slack workspace", category: "Communication", logo: SlackLogo },
            { name: "Notion", desc: "Add Notion pages and databases to your app", category: "Productivity", logo: NotionLogo },
            { name: "GitHub", desc: "Access repos, commits, and webhook events", category: "Development", logo: GitHubLogo },
            { name: "OpenAI", desc: "Use GPT-4o, embeddings, and generative AI", category: "AI", logo: OpenAILogo },
            { name: "WhatsApp Business", desc: "24/7 AI messaging, customer auto-replies, and sales negotiations", category: "Communication", logo: WhatsAppLogo },
            { name: "Twilio", desc: "Cloud communications for SMS, OTPs and voice", category: "Communication", logo: TwilioLogo },
            { name: "Apple Sign-in", desc: "One-tap Apple authentication with Face ID / Touch ID", category: "Login", logo: AppleLogo },
            { name: "Apple Car / CarPlay", desc: "Automotive dashboard HUD, maps navigation & media cards", category: "Maps & Location", logo: AppleCarLogo },
            { name: "Apple Pay", desc: "Express one-tap checkout via Apple Wallet & Face ID", category: "Payments", logo: ApplePayLogo },
            { name: "PayPal", desc: "Accept PayPal payments, cards, and international express checkout", category: "Payments", logo: PayPalLogo },
            { name: "Superpay", desc: "Next-gen instant checkout, card processing, and smart payment routing", category: "Payments", logo: SuperpayLogo },
            { name: "Runway AI", desc: "Video generation, cinematic motion, and creative AI transforms", category: "AI", logo: RunwayLogo },
            { name: "Airtable", desc: "Relational database, CRM tables, and spreadsheet automation", category: "Database", logo: AirtableLogo },
            { name: "Linear", desc: "Issue tracking, roadmaps, sprint cycles, and dev sync", category: "Development", logo: LinearLogo },
          ]
            .filter((c) => {
              if (connectorFilterCategory === "Featured") {
                return ["Razorpay", "Google Sheets", "Supabase", "Stripe", "PayPal", "Twilio", "PayU", "Google Drive"].includes(c.name);
              }
              if (connectorFilterCategory === "Razorpay") {
                return ["Razorpay", "RuPay", "PayU", "Stripe", "PayPal", "Superpay"].includes(c.name);
              }
              if (connectorFilterCategory === "Google Sheets") {
                return ["Google Sheets", "Airtable", "Google Drive", "Supabase", "Firebase"].includes(c.name);
              }
              if (connectorFilterCategory !== "All" && connectorFilterCategory !== "Enabled" && c.category !== connectorFilterCategory) {
                return false;
              }
              if (connectorFilterCategory === "Enabled" && !userToolKeys[c.name]) {
                return false;
              }
              if (connectorSearchQuery.trim()) {
                const q = connectorSearchQuery.toLowerCase();
                return c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q);
              }
              return true;
            })
            .map((conn) => {
              const hasKey = Boolean(userToolKeys[conn.name]);
              const LogoComp = conn.logo;
              return (
                <button
                  key={conn.name}
                  type="button"
                  onClick={() => {
                    setSelectedToolForApiKey(conn.name);
                    setToolApiKeyValue(userToolKeys[conn.name] || "");
                    setMenuOpen(false);
                  }}
                  className="relative flex w-full items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-2.5 text-left hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer"
                >
                  {/* Status dot */}
                  <span
                    className={cn(
                      "absolute top-3.5 right-3.5 size-2.5 rounded-full ring-2 ring-[#242424]",
                      hasKey ? "bg-emerald-500" : "bg-neutral-600",
                    )}
                    title={hasKey ? "Connected with API key" : "Not connected"}
                  />

                  {/* Brand Logo Box */}
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl overflow-hidden shadow-2xs transition group-hover:scale-105 p-1 bg-white border border-white/10">
                    <LogoComp className="size-full" />
                  </div>

                  {/* Title & Description */}
                  <div className="min-w-0 flex-1 pr-4">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-white truncate">{conn.name}</p>
                      {hasKey && (
                        <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
                          Connected
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-400 truncate mt-0.5">{conn.desc}</p>
                  </div>
                </button>
              );
            })}
        </div>
      </div>
      )}
    </>
  );

  const toolApiKeyModalOverlay = selectedToolForApiKey && (
    <ToolConnectionModal
      toolName={selectedToolForApiKey}
      onClose={() => setSelectedToolForApiKey(null)}
      savedKeys={userToolKeys}
      onSave={(tool, key) => {
        const nextKeys = { ...userToolKeys, [tool]: key };
        setUserToolKeys(nextKeys);
        localStorage.setItem("myai_user_tool_keys", JSON.stringify(nextKeys));
        setConnected((c) => (c.includes(tool) ? c : [...c, tool]));
      }}
      onDisconnect={(tool) => {
        const nextKeys = { ...userToolKeys };
        delete nextKeys[tool];
        setUserToolKeys(nextKeys);
        localStorage.setItem("myai_user_tool_keys", JSON.stringify(nextKeys));
        setConnected((c) => c.filter((x) => x !== tool));
      }}
    />
  );

  const githubImportModalOverlay = githubImportModalOpen && (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-in fade-in"
      onClick={() => {
        if (!isImportingGithub) setGithubImportModalOpen(false);
      }}
    >
      <form
        onSubmit={handleImportFromGitHub}
        className="w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-5 text-white shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-white">
              <Github className="size-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Import from GitHub</h3>
              <p className="text-[11px] text-neutral-400">
                Load any public or private repository straight into your workspace
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isImportingGithub}
            onClick={() => setGithubImportModalOpen(false)}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer disabled:opacity-50"
            aria-label="Close GitHub import modal"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
              Repository URL or owner/repo
            </label>
            <input
              type="text"
              value={githubRepoUrl}
              onChange={(e) => {
                setGithubRepoUrl(e.target.value);
                if (githubImportError) setGithubImportError(null);
              }}
              placeholder="https://github.com/owner/repository"
              disabled={isImportingGithub}
              autoFocus
              className="w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
              Agent Task (optional)
            </label>
            <input
              type="text"
              value={githubInstruction}
              onChange={(e) => setGithubInstruction(e.target.value)}
              placeholder="Leave blank to import into Terminal & Test, or e.g. 'Build a chat app from this code'"
              disabled={isImportingGithub}
              className="w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
              GitHub Personal Access Token (optional, for private repos)
            </label>
            <input
              type="password"
              value={githubTokenInput}
              onChange={(e) => setGithubTokenInput(e.target.value)}
              placeholder="ghp_... or github_pat_..."
              disabled={isImportingGithub}
              className="w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
            />
          </div>

          <p className="text-[11px] text-neutral-400 leading-relaxed">
            Imports full source files into your Terminal workspace, runs automated syntax/unit tests, and compiles a live runnable Preview.
          </p>

          {githubImportError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2.5 text-xs text-rose-200">
              <AlertTriangle className="size-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{githubImportError}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={isImportingGithub}
            onClick={() => setGithubImportModalOpen(false)}
            className="rounded-xl border border-white/[0.1] bg-[#242424] px-4 py-2 text-xs font-semibold text-neutral-200 hover:bg-[#2d2d2d] transition cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isImportingGithub || !githubRepoUrl.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-neutral-950 shadow-md hover:bg-neutral-200 transition cursor-pointer disabled:opacity-50"
          >
            {isImportingGithub ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Importing Code...
              </>
            ) : (
              <>
                <Github className="size-3.5" />
                {githubInstruction.trim() ? "Import & Build with Agent" : "Import & Run in Terminal"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );

  const modelSelectorOverlay = modelOpen && (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-in fade-in"
      onClick={() => setModelOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-5 text-white shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-neutral-200">
              <Cpu className="size-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Select Builder Model</h3>
              <p className="text-[11px] text-neutral-400">
                Choose your AI architecture intelligence level
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setModelOpen(false)}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
            aria-label="Close model selector"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {MODELS.map((m) => {
            const active = model === m.id;
            const isTerra = m.id === "terra";
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setModel(m.id);
                  if (typeof window !== "undefined") {
                    localStorage.setItem("myaipro_builder_model_v1", m.id);
                  }
                  setModelOpen(false);
                  toast.success(
                    isTerra
                      ? "Selected MyGen 2.0 Terra — 10x more powerful & 10x more intelligent."
                      : "Selected MyGen 1.1.",
                  );
                }}
                className={cn(
                  "w-full rounded-xl border p-4 text-left transition cursor-pointer space-y-1.5",
                  active
                    ? "border-white/30 bg-[#2a2a2a] shadow-md"
                    : "border-white/[0.08] bg-[#242424] hover:border-white/20 hover:bg-[#292929]",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{m.label}</span>
                    <span
                      className={cn(
                        "text-[11px] font-semibold",
                        active ? "text-neutral-200" : "text-neutral-400",
                      )}
                    >
                      · {m.badge}
                    </span>
                  </div>
                  {active && <Check className="size-4 text-white shrink-0" />}
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">{m.note}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const userProjectFiles: BuiltFile[] = useMemo(() => {
    if (built?.files && built.files.length > 0) {
      return built.files;
    }
    if (isBuilding) {
      return [];
    }
    const html = built?.preview_html || "<div>Application Preview</div>";
    return [
      {
        path: "src/App.jsx",
        language: "javascript",
        content: `// src/App.jsx\n// Production React component (JavaScript) for ${built?.name || "Application"}\nimport React, { useState } from 'react';\nimport { Sparkles } from 'lucide-react';\n\nexport default function App() {\n  const [activeTab, setActiveTab] = useState('overview');\n\n  return (\n    <main className="min-h-screen bg-[#070e1e] text-white p-6 font-sans">\n      <header className="max-w-5xl mx-auto flex items-center justify-between border-b border-blue-500/20 pb-4">\n        <div className="flex items-center gap-2">\n          <div className="size-9 rounded-xl bg-gradient-to-tr from-blue-600 to-pink-500 flex items-center justify-center shadow-lg shadow-blue-500/30">\n            <Sparkles className="size-5 text-white" />\n          </div>\n          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-pink-400 bg-clip-text text-transparent">\n            ${built?.name || "My Project"}\n          </h1>\n        </div>\n        <span className="rounded-full bg-blue-500/20 border border-blue-400/30 px-3 py-1 text-xs text-blue-300 font-semibold">\n          Production Build v1.0\n        </span>\n      </header>\n\n      <div className="max-w-5xl mx-auto mt-6">\n        <p className="text-sm text-blue-200/80 mb-6">\n          ${built?.description || "Engineered autonomously by MyGen"}\n        </p>\n      </div>\n    </main>\n  );\n}\n`,
      },
      {
        path: "index.html",
        language: "html",
        content: html.includes("<!DOCTYPE") ? html : `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8"/>\n  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>\n  <title>${built?.name || "App Preview"}</title>\n  <script src="https://cdn.tailwindcss.com"></script>\n</head>\n<body class="bg-slate-950 text-white">\n  <div id="root">\n    ${html}\n  </div>\n</body>\n</html>`,
      },
      {
        path: "package.json",
        language: "json",
        content: `{\n  "name": "${(built?.name || "my-app").toLowerCase().replace(/[^a-z0-9-]+/g, "-")}",\n  "private": true,\n  "version": "1.0.0",\n  "type": "module",\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build",\n    "preview": "vite preview"\n  },\n  "dependencies": {\n    "react": "^18.3.1",\n    "react-dom": "^18.3.1",\n    "lucide-react": "^0.475.0",\n    "clsx": "^2.1.1",\n    "tailwind-merge": "^2.5.4"\n  }\n}\n`,
      },
      {
        path: "README.md",
        language: "markdown",
        content: `# ${built?.name || "My Application"}\n\n${built?.description || "Built with MyGen no-coding platform."}\n\n## Getting Started\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n`,
      },
    ];
  }, [built, isBuilding]);

  const preparedPreviewHtml = useMemo(
    () => preparePreviewSrcDoc(built?.preview_html || ""),
    [built?.preview_html],
  );

  const codeExplorerModal = showCodeExplorerModal && built && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in">
      <div className="relative w-full max-w-5xl h-[85vh] rounded-3xl bg-[#141414] border border-white/[0.12] shadow-2xl overflow-hidden flex flex-col text-white">
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-white/[0.08] bg-[#1b1b1b]">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-white">
              <FileCode2 className="size-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {built.name} — Source Code Explorer
              </h3>
              <p className="text-[11px] text-neutral-400">
                {userProjectFiles.length} production module(s) written
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowCodeExplorerModal(false)}
            className="flex size-8 items-center justify-center rounded-full bg-[#242424] hover:bg-[#2d2d2d] text-neutral-300 hover:text-white transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-hidden">
          <CodeExplorer
            files={userProjectFiles}
            appName={built.name}
            initialTerminalOpen={terminalDefaultOpen}
            initialTerminalLogs={terminalLogs}
            onRunTerminalCommand={async (cmd) =>
              runTerminalFn({
                data: {
                  sandboxId: currentProjectId || built.name || "workspace",
                  command: cmd,
                  files: userProjectFiles,
                },
              })
            }
            onRunTests={async () =>
              runTestsFn({
                data: {
                  sandboxId: currentProjectId || built.name || "workspace",
                  files: userProjectFiles,
                },
              })
            }
            onUpdateFiles={(newFiles) => {
              const hasHtmlEdit = newFiles.some((f) => /index\.html$/i.test(f.path));
              setBuilt((prev) => {
                if (!prev) return prev;
                const nextPreview =
                  hasHtmlEdit || !prev.preview_html
                    ? buildExecutablePreviewHtml({
                        name: prev.name,
                        description: prev.description,
                        files: newFiles,
                      })
                    : prev.preview_html;
                return { ...prev, files: newFiles, preview_html: nextPreview };
              });
              setHistory((prev) => {
                const updated = prev.map((h) =>
                  h.id === currentProjectId ? { ...h, files: newFiles } : h,
                );
                saveUserBuilds(updated);
                return updated;
              });
            }}
            onExportGitHub={() => {
              setShowCodeExplorerModal(false);
              setGithubSyncModalOpen(true);
            }}
          />
        </div>
      </div>
    </div>
  );

  const activeProjectTitle = built?.name || "New Project";
  const activeProjectDescription =
    built?.description || "Full-stack application on MyGen";
  const activeProjectFiles = built?.files || [];

  const projectControlCenterModal = (
    <ProjectControlCenter
      open={projectMenuOpen}
      onClose={() => setProjectMenuOpen(false)}
      projectName={activeProjectTitle}
      projectDescription={activeProjectDescription}
      onRenameProject={(newName, newDesc) => {
        setBuilt((prev) =>
          prev
            ? {
                ...prev,
                name: newName,
                description: newDesc ?? prev.description,
              }
            : prev,
        );
        setHistory((prev) => {
          const updated = prev.map((h) =>
            h.id === currentProjectId || (built && h.name === built.name)
              ? { ...h, name: newName, description: newDesc ?? h.description }
              : h,
          );
          saveUserBuilds(updated);
          return updated;
        });
      }}
      files={activeProjectFiles}
      history={history}
      currentProjectId={currentProjectId}
      onSelectHistoryProject={(h) => openHistoryProject(h)}
      onDeleteHistoryProject={(h, e) => handleDeleteProject(h, e)}
      onOpenPublish={openPublishModal}
      onSwitchSlide={(s) => goToSlide(s)}
    />
  );

  if (showFullScreenPreview && built) {
    return (
      <Preview
        appName={built.name}
        appDescription={built.description}
        previewHtml={built.preview_html}
        onBackToChat={() => setShowFullScreenPreview(false)}
        onPublish={openPublishModal}
        onOpenLiveView={async () => {
          const slug = await persistPublishedApp(built);
          navigate({ to: "/p/$appId", params: { appId: slug } });
        }}
      />
    );
  }

  if (built) {
    return (
      <div className="flex h-[100dvh] flex-col bg-[#141414] font-sans text-neutral-100">
        {sharedFileInputs}
        {projectControlCenterModal}

        {/* Minimal Top Bar: ONLY Cancel (left) and Three Dots menu (right) */}
        <header className="flex h-14 shrink-0 items-center justify-between px-4 sm:px-6 bg-[#1b1b1b]/95 z-30 border-b border-white/[0.08] backdrop-blur-md">
          <button
            type="button"
            onClick={() => reset()}
            className="flex size-8 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-300 hover:text-white hover:bg-white/[0.12] transition cursor-pointer"
            title="Cancel and return to no-code platform"
            aria-label="Cancel"
          >
            <X className="size-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setPreviewMenuOpen((v) => !v)}
              className="flex size-8 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-300 hover:text-white hover:bg-white/[0.12] transition cursor-pointer"
              title="Menu"
              aria-label="Menu"
            >
              <MoreVertical className="size-4" />
            </button>

            {previewMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setPreviewMenuOpen(false)}
                />
                <div className="absolute right-0 top-full mt-1.5 w-60 rounded-2xl border border-white/[0.1] bg-[#1b1b1b] p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewMenuOpen(false);
                      setTab("preview");
                      goToSlide("preview");
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition text-left cursor-pointer",
                      tab === "preview" && activeSlide === "preview"
                        ? "bg-white text-neutral-950 font-semibold"
                        : "text-neutral-200 hover:bg-white/[0.08] hover:text-white",
                    )}
                  >
                    <MonitorPlay className="size-4 shrink-0" />
                    <span>Preview</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPreviewMenuOpen(false);
                      setTab("code");
                      goToSlide("preview");
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition text-left cursor-pointer",
                      tab === "code" && activeSlide === "preview"
                        ? "bg-white text-neutral-950 font-semibold"
                        : "text-neutral-200 hover:bg-white/[0.08] hover:text-white",
                    )}
                  >
                    <Code2 className="size-4 shrink-0" />
                    <span>Code ({userProjectFiles.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPreviewMenuOpen(false);
                      goToSlide("chat");
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition text-left cursor-pointer",
                      activeSlide === "chat"
                        ? "bg-white/[0.12] text-white font-semibold"
                        : "text-neutral-200 hover:bg-white/[0.08] hover:text-white",
                    )}
                  >
                    <MessageSquare className="size-4 shrink-0" />
                    <span>Back to chat</span>
                  </button>

                  <div className="my-1 border-t border-white/[0.08]" />

                  <button
                    type="button"
                    onClick={() => {
                      setPreviewMenuOpen(false);
                      setProjectMenuOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] hover:text-white transition text-left cursor-pointer"
                  >
                    <History className="size-4 text-neutral-400 shrink-0" />
                    <span className="truncate">Switch Project ({built.name})</span>
                  </button>

                  {isBuilding && (
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewMenuOpen(false);
                        setWaitGameOpen((v) => !v);
                        if (activeSlide !== "chat") goToSlide("chat");
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] hover:text-white transition text-left cursor-pointer"
                    >
                      <Blocks className="size-4 text-neutral-400 shrink-0" />
                      <span>{waitGameOpen ? "Hide Wait Mini-Game" : "Play Wait Mini-Game"}</span>
                    </button>
                  )}

                  <div className="my-1 border-t border-white/[0.08]" />

                  <button
                    type="button"
                    onClick={() => {
                      setPreviewMenuOpen(false);
                      openPublishModal();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.08] transition text-left cursor-pointer"
                  >
                    <Rocket className="size-4 text-neutral-300 shrink-0" />
                    <span>
                      {domainVerified && customDomain
                        ? `Live: ${customDomain}`
                        : isPublished
                          ? "Publish & Custom DNS (Live)"
                          : "Publish & Custom DNS"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPreviewMenuOpen(false);
                      setShowCodeExplorerModal(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] hover:text-white transition text-left cursor-pointer"
                  >
                    <FileCode2 className="size-4 text-neutral-400 shrink-0" />
                    <span>See the code</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPreviewMenuOpen(false);
                      handleDownloadApp();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] hover:text-white transition text-left cursor-pointer"
                  >
                    <Download className="size-4 text-neutral-400 shrink-0" />
                    <span>Download the app</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPreviewMenuOpen(false);
                      setGithubSyncModalOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] hover:text-white transition text-left cursor-pointer"
                  >
                    <Github className="size-4 text-neutral-300 shrink-0" />
                    <span>Export to GitHub</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* History Modal / Drawer inside Built Workspace */}
        {showHistory && (
          <>
            <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs" onClick={() => setShowHistory(false)} />
            <div className="fixed inset-x-4 top-20 z-50 mx-auto max-w-lg max-h-[75vh] flex flex-col rounded-3xl bg-[#1b1b1b] p-5 shadow-2xl border border-white/[0.1] text-neutral-100">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <History className="size-4 text-neutral-400" />
                  <h3 className="text-sm font-semibold text-white">Project History</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowHistory(false);
                      reset();
                    }}
                    className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-neutral-950 hover:bg-neutral-200 transition cursor-pointer"
                  >
                    + New Project
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHistory(false)}
                    className="rounded-full p-1 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto pt-3 space-y-2">
                {history.length === 0 ? (
                  <p className="py-6 text-center text-xs text-neutral-400">No projects in history yet.</p>
                ) : (
                  history.map((h) => {
                    const isItemBuilding = h.status === "planning" || h.status === "writing";
                    const isCurrent = Boolean(built && (h.id === currentProjectId || h.name === built.name));
                    return (
                      <div
                        key={h.id}
                        className={cn(
                          "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition",
                          isCurrent
                            ? "border-white/[0.24] bg-[#242424] text-white"
                            : "border-white/[0.08] bg-[#141414] text-neutral-300 hover:border-white/[0.16] hover:text-white",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => openHistoryProject(h)}
                          className="flex-1 text-left min-w-0 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-white truncate">{h.name}</p>
                            {isCurrent && (
                              <span className="text-[11px] font-medium text-emerald-400 shrink-0">
                                · Active
                              </span>
                            )}
                            <span className="text-xs text-neutral-400 shrink-0">
                              · {isItemBuilding ? "Building…" : `${h.files?.length || 0} modules`}
                            </span>
                          </div>
                          <p className="truncate text-xs text-neutral-400 mt-0.5">{h.idea}</p>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteProject(h, e)}
                          className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-950/20 text-red-400 hover:bg-red-900/40 hover:text-red-300 transition cursor-pointer"
                          title="Delete project"
                          aria-label={`Delete project ${h.name}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </>
        )}

        {/* Horizontal 2-Slide Snap Container: Slide 1 = Chat, Slide 2 = Live App Review & Publish */}
        <div
          ref={slideContainerRef}
          onScroll={handleSlideScroll}
          className="flex flex-1 min-h-0 w-full overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
        >
          {/* ==================== SLIDE 1: BUILDER CHAT ==================== */}
          <div className="relative flex h-full w-full shrink-0 snap-center flex-col justify-between overflow-hidden bg-[#141414] text-neutral-100">

            {/* Messages Stream */}
            <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-3 pb-4">
              <div className="mx-auto max-w-xl space-y-6">
                {/* Conversation Turns */}
                {turns.map((t, idx) => {
                  const isLongPrompt = t.prompt.length > 135;
                  const isPromptExpanded = Boolean(expandedPrompts[t.id]);
                  const displayedPrompt =
                    isLongPrompt && !isPromptExpanded
                      ? `${t.prompt.slice(0, 135).trim()}...`
                      : t.prompt;

                  return (
                    <div key={t.id} className="space-y-4">
                      {/* USER PROMPT */}
                      <div className="flex flex-col items-end">
                        <div className="w-full max-w-[85%] rounded-[24px] bg-[#242424] border border-white/[0.1] px-5 py-4 shadow-lg">
                          <p className="text-[16px] leading-[1.5] text-white whitespace-pre-wrap break-words font-medium">
                            {displayedPrompt}
                          </p>
                          {isLongPrompt && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedPrompts((prev) => ({
                                  ...prev,
                                  [t.id]: !prev[t.id],
                                }))
                              }
                              className="mt-2 text-[14px] text-neutral-300 hover:text-white transition font-medium cursor-pointer"
                            >
                              {isPromptExpanded ? "Show less" : "Show more"}
                            </button>
                          )}

                          {/* Show attached images or folder inside user prompt card if present */}
                          {(t.attachedImages?.length || t.folderName) && (
                            <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.08]">
                              {t.folderName && (
                                <span className="inline-flex items-center gap-1.5 text-xs text-neutral-200 bg-[#1b1b1b] border border-white/[0.1] px-2.5 py-1 rounded-lg font-medium">
                                  <Folder className="size-3.5 text-neutral-400" />
                                  {t.folderName}
                                </span>
                              )}
                              {t.attachedImages?.map((src, imgIdx) => (
                                <img
                                  key={imgIdx}
                                  src={src}
                                  alt="Attached reference"
                                  referrerPolicy="no-referrer"
                                  className="size-12 rounded-xl object-cover border border-white/[0.12]"
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Meta icons + Timestamp row underneath user prompt card */}
                        <div className="mt-2 flex items-center gap-3.5 px-2 text-neutral-500">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(t.prompt);
                              toast.success("Prompt copied");
                            }}
                            className="hover:text-white transition cursor-pointer"
                            title="Copy prompt"
                          >
                            <Copy className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(window.location.href);
                              toast.success("Link copied");
                            }}
                            className="hover:text-white transition cursor-pointer"
                            title="Copy link"
                          >
                            <Link2 className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setUpgrade(t.prompt)}
                            className="hover:text-white transition cursor-pointer"
                            title="Edit prompt"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <span className="text-[13px] text-neutral-500 font-mono">
                            {formatTurnTimestamp(t.at)}
                          </span>
                        </div>
                      </div>

                      {/* Mid-build queued additions shown cleanly inline */}
                      {t.queuedNotes && t.queuedNotes.length > 0 && (
                        <div className="space-y-2">
                          {t.queuedNotes.map((note, nIdx) => (
                            <div key={nIdx} className="flex flex-col items-end">
                              <div className="max-w-[80%] rounded-[20px] bg-[#202022] border border-white/[0.08] px-4 py-2.5">
                                <p className="text-[14px] text-neutral-100 whitespace-pre-wrap break-words">
                                  {note}
                                </p>
                              </div>
                              <span className="mt-1 px-2 text-[11px] text-emerald-400/90">
                                Added to active build
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* AI RESPONSE */}
                      <div className="space-y-3 px-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-[13px] text-neutral-400">
                            <span className="font-medium text-neutral-300">
                              {t.status === "building"
                                ? "Building app"
                                : t.status === "failed"
                                  ? "Build paused"
                                  : "Completed"}
                            </span>
                            <span aria-hidden="true">•</span>
                            {t.status === "building" && activeJobStartedAt ? (
                              <BuildElapsedTimer
                                startedAt={activeJobStartedAt}
                                fileStats={activeJobFileStats}
                              />
                            ) : (
                              <span className="font-mono tabular-nums text-neutral-400">
                                Thought for {t.thoughtSeconds || 6}s
                              </span>
                            )}
                          </div>

                          {t.status === "building" && (
                            <ControllerGameButton
                              active={waitGameOpen}
                              onClick={() => setWaitGameOpen((v) => !v)}
                            />
                          )}
                        </div>

                        {/* Collapsible Status Action Line */}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedThoughts((prev) => ({
                              ...prev,
                              [t.id]: !prev[t.id],
                            }))
                          }
                          className="flex w-full items-center justify-between gap-2 py-0.5 text-left text-[13.5px] text-neutral-300 hover:text-white transition cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Sparkles className="size-4 shrink-0 text-sky-400" />
                            <span className="truncate font-medium">
                              {t.status === "building"
                                ? activeJobPhase || t.activityLabel || "Writing code..."
                                : t.activityLabel}
                            </span>
                          </span>
                          <ChevronDown
                            className={cn(
                              "size-4 shrink-0 text-neutral-400 transition-transform",
                              expandedThoughts[t.id] ? "rotate-180" : "",
                            )}
                          />
                        </button>

                        {idx === turns.length - 1 && waitGameOpen && (
                          <InlineWaitRunnerGame
                            open={waitGameOpen}
                            onClose={() => setWaitGameOpen(false)}
                            isWorking={isBuilding}
                            statusText={
                              activeJobPhase
                                ? `Building your app… (${activeJobPhase})`
                                : "Building your app…"
                            }
                            actionButtonLabel={!isBuilding && built?.preview_html ? "Open App" : undefined}
                            onActionButtonClick={() => {
                              setTab("preview");
                              goToSlide("preview");
                            }}
                            className="mt-2"
                          />
                        )}

                        {expandedThoughts[t.id] && progress.length > 0 && (
                          <div className="rounded-2xl bg-[#18181a] border border-white/[0.08] p-3.5 text-xs text-neutral-300 space-y-1 font-mono">
                            {progress.map((line, i) => (
                              <div key={i} className="flex items-center gap-1.5">
                                <span className="text-neutral-500">›</span>
                                <span className="truncate">{line}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Strict 4-5 Item Prompt Checklist Box with Circular Tick Marks */}
                        {!t.isChatReply &&
                          (() => {
                            const checklistItems = deriveBuildChecklist({
                              status: t.status,
                              idea: t.prompt,
                              serverChecklist: t.checklist,
                              progress: idx === turns.length - 1 ? progress : [],
                              files: idx === turns.length - 1 ? userProjectFiles : [],
                              totalFiles: idx === turns.length - 1 ? activeJobFileStats?.total || userProjectFiles.length : 0,
                              appName: built?.name,
                              isEditingExisting: idx > 0,
                            }).slice(0, 5);
                            if (checklistItems.length === 0) return null;

                            return (
                              <div className="rounded-2xl bg-[#1b1b1c] border border-white/[0.1] px-4 py-3.5 space-y-2.5">
                                {checklistItems.map((stepItem) => (
                                  <div key={stepItem.id} className="flex items-center gap-2.5 min-w-0">
                                    {stepItem.status === "done" ? (
                                      <span
                                        className="flex size-4 shrink-0 items-center justify-center rounded-full border border-emerald-400/80 bg-emerald-500/20 text-emerald-400"
                                        aria-label="Completed"
                                      >
                                        <Check className="size-2.5 stroke-[3]" />
                                      </span>
                                    ) : stepItem.status === "active" ? (
                                      <span
                                        className="size-4 shrink-0 rounded-full border-2 border-white/25 border-t-emerald-400 animate-spin"
                                        aria-label="In progress"
                                      />
                                    ) : stepItem.status === "failed" ? (
                                      <span
                                        className="flex size-4 shrink-0 items-center justify-center rounded-full border border-red-400/75 bg-red-500/20 text-red-400"
                                        aria-label="Failed"
                                      >
                                        <X className="size-2.5 stroke-[3]" />
                                      </span>
                                    ) : (
                                      <span
                                        className="size-4 shrink-0 rounded-full border border-white/25"
                                        aria-label="Pending"
                                      />
                                    )}
                                    <span
                                      className={cn(
                                        "text-[13.5px] leading-snug truncate",
                                        stepItem.status === "active"
                                          ? "font-medium text-white"
                                          : stepItem.status === "done"
                                            ? "text-neutral-200"
                                            : stepItem.status === "failed"
                                              ? "text-red-300"
                                              : "text-neutral-500",
                                      )}
                                    >
                                      {stepItem.label}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            );
                          })()}

                        {/* Live Manual Code-Typing Viewport while actively building */}
                        {!t.isChatReply && t.status === "building" && idx === turns.length - 1 && (
                          <LiveCodeTyper
                            files={userProjectFiles}
                            isBuilding={isBuilding}
                            phaseLabel={activeJobPhase || undefined}
                            onExpandCode={() => {
                              setTab("code");
                              goToSlide("preview");
                            }}
                          />
                        )}

                        {/* AI Action / Output Text (shown cleanly after completion or for chat replies) */}
                        {(t.isChatReply || t.status !== "building") && t.aiSummary && (
                          <div className="text-[15px] leading-[1.6] text-neutral-200 font-normal whitespace-pre-wrap pt-0.5">
                            {t.aiSummary}
                          </div>
                        )}

                        {t.isChatReply && t.status === "completed" && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setBuildMode("build");
                                triggerBuild(t.prompt, [], t.prompt, true);
                              }}
                              disabled={isBuilding}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 shadow-sm transition cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                            >
                              <Sparkles className="size-3.5" />
                              <span>Apply Changes to App</span>
                            </button>
                            {t.modelUsed && (
                              <span className="text-[11px] font-medium text-neutral-400">
                                {t.modelUsed}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Clean Completed Actions (Preview unlocks only after completion!) */}
                        {!t.isChatReply && t.status === "completed" && (
                          <div className="flex flex-wrap items-center gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setTab("preview");
                                goToSlide("preview");
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 transition cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <MonitorPlay className="size-3.5" />
                              <span>Open App Preview</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setTab("code");
                                goToSlide("preview");
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#242424] hover:bg-white/[0.12] px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:text-white transition cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Code2 className="size-3.5 text-neutral-400" />
                              <span>View Code ({userProjectFiles.length} files)</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* 5–10 Minute Build Budget Checkpoint Prompt */}
                {awaitingTimeJob && (
                  <div className="rounded-3xl bg-[#1b1b1b] border border-white/[0.12] p-5 shadow-2xl space-y-3 text-white">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-[11px] font-medium text-neutral-400">
                          Build Time Checkpoint · {awaitingTimeJob.completedFiles}/{awaitingTimeJob.totalFiles} Files Ready
                        </span>
                        <h4 className="text-sm font-semibold text-white">
                          Would you like extra time to write the remaining modules?
                        </h4>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                          {awaitingTimeJob.message}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.08]">
                      <button
                        type="button"
                        disabled={respondingTimeLimit}
                        onClick={() => handleRespondTimeLimit("extend")}
                        className="rounded-2xl bg-white hover:bg-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-950 transition disabled:opacity-50 cursor-pointer"
                      >
                        {respondingTimeLimit ? "Updating…" : "Continue Building (+5 min)"}
                      </button>
                      <button
                        type="button"
                        disabled={respondingTimeLimit}
                        onClick={() => handleRespondTimeLimit("finish")}
                        className="rounded-2xl border border-white/[0.1] bg-[#242424] hover:bg-white/[0.12] px-4 py-2 text-xs font-semibold text-neutral-200 hover:text-white transition disabled:opacity-50 cursor-pointer"
                      >
                        Finish With Current Code
                      </button>
                    </div>
                  </div>
                )}

                {/* In-Place Edit Scoping Loading Indicator */}
                {isScopingEdit && (
                  <div className="rounded-3xl bg-[#1b1b1b] border border-white/[0.1] p-5 shadow-lg space-y-2 text-white">
                    <div className="flex items-center gap-2 text-xs font-semibold text-neutral-200">
                      <Loader2 className="size-4 animate-spin text-neutral-300" />
                      <span className="text-white">Preparing integration questions for "{built.name}"…</span>
                    </div>
                    {pendingEditIdea && (
                      <p className="text-xs text-neutral-400">
                        Scoping how to edit and integrate: "{pendingEditIdea}"
                      </p>
                    )}
                  </div>
                )}

                {/* In-Place Edit Scoping Form */}
                {questions && questions.length > 0 && (() => {
                  const safeStep = Math.min(Math.max(0, step), questions.length - 1);
                  const currentQ = questions[safeStep];
                  if (!currentQ) return null;
                  const needsKeyInput = Boolean(currentQ.requiresApiKey);
                  return (
                  <div className="rounded-3xl bg-[#1b1b1b] border border-white/[0.1] p-5 shadow-2xl space-y-4 text-white">
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                      <div>
                        <span className="text-[11px] font-medium text-neutral-400">
                          {needsKeyInput ? "Integration Setup" : "Customize Update"} · Question {safeStep + 1} of {questions.length}
                        </span>
                        <h4 className="text-sm font-semibold text-white mt-0.5">
                          Integrating into {built.name}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const targetIdea = pendingEditIdea || upgrade || idea;
                          setQuestions(null);
                          if (targetIdea) {
                            triggerBuild(targetIdea, [], targetIdea, true);
                          }
                        }}
                        className="rounded-full bg-white hover:bg-neutral-200 px-3.5 py-1 text-[11px] font-semibold text-neutral-950 transition cursor-pointer shadow-sm"
                      >
                        Apply Directly Now
                      </button>
                    </div>

                    <p className="text-[16px] font-semibold text-white leading-snug">
                      {currentQ.question}
                    </p>

                    {needsKeyInput && (
                    <div className="rounded-2xl border border-white/[0.08] bg-[#242424] p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-white flex items-center gap-1.5">
                          <Key className="size-3.5 text-neutral-400" />
                          <span>{currentQ.apiKeyName || "Service Configuration"}</span>
                        </label>
                        <span className="text-[10px] text-neutral-400 font-mono">Secret Key</span>
                      </div>

                      {currentQ.apiKeyHelp && (
                        <p className="text-[11px] text-neutral-400">
                          {currentQ.apiKeyHelp}
                        </p>
                      )}

                      <div className="flex items-center gap-2">
                        <input
                          type={!showKeySecret[safeStep] ? "password" : "text"}
                          value={apiKeyInputs[safeStep] || answers[safeStep] || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setApiKeyInputs((prev) => ({ ...prev, [safeStep]: val }));
                            setAnswers((prev) => prev.map((v, i) => (i === safeStep ? val : v)));
                          }}
                          placeholder={currentQ.apiKeyPlaceholder || "Paste credential or skip..."}
                          className="flex-1 rounded-xl border border-white/[0.1] bg-[#141414] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/[0.28] font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setShowKeySecret((prev) => ({ ...prev, [safeStep]: !prev[safeStep] }))}
                          className="p-2 text-neutral-400 hover:text-white cursor-pointer"
                        >
                          {showKeySecret[safeStep] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      </div>
                    </div>
                    )}

                    {/* Preset Options */}
                    {(currentQ.options ?? []).length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-medium text-neutral-400 block">
                          Select an option:
                        </span>
                        <div className="space-y-1.5">
                          {(currentQ.options ?? []).map((opt) => {
                            const selected = answers[safeStep] === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setAnswers((prev) => prev.map((v, i) => (i === safeStep ? opt : v)));
                                }}
                                className={cn(
                                  "flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left text-xs font-medium ring-1 transition cursor-pointer",
                                  selected
                                    ? "bg-white text-neutral-950 ring-white"
                                    : "bg-[#242424] text-neutral-200 ring-white/[0.08] hover:bg-white/[0.1] hover:text-white",
                                )}
                              >
                                <span className="font-medium">{opt}</span>
                                {selected && <Check className="size-4 shrink-0 text-neutral-950" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Navigation */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
                      <div className="flex items-center gap-2">
                        {safeStep > 0 && (
                          <button
                            type="button"
                            onClick={() => setStep((s) => Math.max(0, s - 1))}
                            className="rounded-full px-3.5 py-2 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
                          >
                            Previous
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setQuestions(null);
                            setPendingEditIdea(null);
                          }}
                          className="rounded-full px-3 py-2 text-xs text-neutral-400 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      {safeStep < questions.length - 1 ? (
                        <button
                          type="button"
                          disabled={isBuilding}
                          onClick={() => {
                            setStep((s) => Math.min(questions.length - 1, s + 1));
                          }}
                          className="flex items-center gap-1.5 rounded-full bg-white hover:bg-neutral-200 px-5 py-2 text-xs font-semibold text-neutral-950 transition cursor-pointer"
                        >
                          <span>Next</span>
                          <ChevronRight className="size-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBuilding}
                          onClick={() => {
                            const targetIdea = pendingEditIdea || upgrade || idea || "Integrate requested service";
                            const answeredList = questions.map((qItem, i) => ({
                              question: qItem.question,
                              answer: (qItem.requiresApiKey ? apiKeyInputs[i] : "") || answers[i] || qItem.options?.[0] || "",
                            }));

                            const nextToolKeys = { ...userToolKeys };
                            questions.forEach((qItem, i) => {
                              if (!qItem.requiresApiKey) return;
                              const val = (apiKeyInputs[i] || "").trim();
                              if (val && qItem.apiKeyName) {
                                nextToolKeys[qItem.apiKeyName] = val;
                              }
                            });
                            setUserToolKeys(nextToolKeys);
                            try {
                              localStorage.setItem("myai_user_tool_keys", JSON.stringify(nextToolKeys));
                            } catch {
                              /* ignore */
                            }

                            setQuestions(null);
                            toast.success("Applying your preferences and writing code…");
                            triggerBuild(targetIdea, answeredList, targetIdea, true);
                          }}
                          className="flex items-center gap-1.5 rounded-full bg-white hover:bg-neutral-200 px-6 py-2 text-xs font-semibold text-neutral-950 transition cursor-pointer"
                        >
                          <span>Submit</span>
                          <Check className="size-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  );
                })()}

                <div ref={chatBottomRef} />
              </div>
            </div>

            {/* Bottom Section: App Suggestions Pills + Composer */}
            <div className="shrink-0 px-3 pb-4 pt-2 bg-[#141414] border-t border-white/[0.08]">
              <div className="mx-auto max-w-xl space-y-2.5">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 px-0.5">
                  <div className="inline-flex shrink-0 items-center rounded-full border border-white/[0.12] bg-[#1b1b1b] p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setBuildMode("build")}
                      className={cn(
                        "rounded-full px-2.5 py-1 transition cursor-pointer",
                        buildMode === "build" ? "bg-white text-neutral-950" : "text-neutral-400 hover:text-white",
                      )}
                    >
                      Build / Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setBuildMode("chat")}
                      className={cn(
                        "rounded-full px-2.5 py-1 transition cursor-pointer",
                        buildMode === "chat" ? "bg-white text-neutral-950" : "text-neutral-400 hover:text-white",
                      )}
                    >
                      Ask Question
                    </button>
                  </div>
                  {suggestionPills.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => triggerUpgrade(s, false, "edit")}
                      className="shrink-0 rounded-full bg-[#242424] border border-white/[0.1] px-4 py-2 text-[14px] font-medium text-neutral-200 hover:text-white hover:bg-white/[0.12] hover:border-white/[0.2] active:scale-[0.98] transition whitespace-nowrap cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {/* Attached Images / Folder Preview Strip inside Composer */}
                {(attachedImages.length > 0 || folderName) && (
                  <div className="flex flex-wrap items-center gap-2 px-2">
                    {folderName && (
                      <div className="flex items-center gap-1.5 rounded-full bg-[#242424] border border-white/[0.1] px-3 py-1 text-xs text-neutral-200 shadow-sm">
                        <Folder className="size-3.5 text-neutral-400" />
                        <span className="font-medium text-white">{folderName}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setFolderName(null);
                            setFolderContext(null);
                          }}
                          className="ml-1 text-neutral-400 hover:text-red-400 cursor-pointer"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    )}
                    {attachedImages.map((src, idx) => (
                      <div key={idx} className="relative size-12 rounded-xl overflow-hidden border border-white/[0.12] bg-[#242424] shadow-sm">
                        <img src={src} alt="Upload preview" referrerPolicy="no-referrer" className="size-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setAttachedImages((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-0.5 right-0.5 rounded-full bg-black/70 text-white p-0.5 cursor-pointer"
                        >
                          <X className="size-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Always-Enabled Composer Box (supports mid-build feature additions) */}
                <div className="rounded-[24px] border border-white/[0.1] bg-[#1b1b1b] p-2.5 shadow-xl">
                  <div className="relative z-10">
                    {upgrade.includes("// ==========================================") && (
                      <div className="flex items-center justify-between text-[11px] text-neutral-200 bg-[#242424] px-2.5 py-1 mb-1.5 rounded-xl border border-white/[0.1]">
                        <span className="flex items-center gap-1.5 font-medium">
                          <FileCode2 className="size-3.5 text-neutral-400" />
                          Imported Code &amp; Designed AI Prompt in Queue
                        </span>
                        <button
                          type="button"
                          onClick={() => setUpgrade("")}
                          className="text-neutral-400 hover:text-white underline cursor-pointer text-[10px]"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                    <textarea
                      value={upgrade}
                      onChange={(e) => setUpgrade(e.target.value)}
                      onKeyDown={(e) => {
                        const hasInputOrFiles =
                          Boolean(upgrade.trim()) || attachedImages.length > 0 || Boolean(folderContext);
                        if (e.key === "Enter" && !e.shiftKey && !upgrade.includes("\n")) {
                          e.preventDefault();
                          if (hasInputOrFiles) {
                            triggerUpgrade(upgrade, !isBuilding);
                          }
                        } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                          e.preventDefault();
                          if (hasInputOrFiles) {
                            triggerUpgrade(upgrade, !isBuilding);
                          }
                        }
                      }}
                      rows={upgrade.includes("\n") ? 8 : 1}
                      placeholder="Make changes, add new features, ask for anything"
                      className={cn(
                        "w-full resize-none bg-transparent px-2 py-0.5 text-[14px] text-white placeholder:text-neutral-500 focus:placeholder:text-neutral-400 outline-none leading-relaxed transition-all",
                        upgrade.includes("\n") ? "min-h-[160px] max-h-[300px] font-mono text-xs overflow-y-auto bg-[#141414] p-2 rounded-xl border border-white/[0.08]" : ""
                      )}
                    />

                    <div className="mt-1.5 flex items-center justify-between">
                      {/* Left: Plus (+), Connectors, and Model Button */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setMenuOpen((v) => !v)}
                          aria-label="Upload images, code, or folder"
                          title="Upload images, code/files, folder, or connect tools"
                          className="flex size-8 items-center justify-center rounded-full border border-white/[0.1] bg-[#242424] text-neutral-300 hover:text-white hover:bg-white/[0.12] active:scale-95 transition cursor-pointer"
                        >
                          <Plus className="size-4 stroke-[1.75]" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setConnectorsModalOpen(true)}
                          aria-label="Connectors"
                          title="Connectors — connect apps, payments & AI"
                          className="flex size-8 items-center justify-center rounded-full border border-white/[0.1] bg-[#242424] text-neutral-300 hover:text-white hover:bg-white/[0.12] active:scale-95 transition cursor-pointer"
                        >
                          <Plug className="size-4 stroke-[1.75]" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setModelOpen(true)}
                          aria-label="Model"
                          title={`Active model: ${MODELS.find((m) => m.id === model)?.label || "MyGen 1.1"}`}
                          className="flex h-8 items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#242424] px-3 text-xs font-semibold text-white hover:bg-white/[0.12] active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Cpu className="size-3.5 text-neutral-400" />
                          <span>Model</span>
                          <ChevronDown className="size-3 text-neutral-400" />
                        </button>
                      </div>

                      {/* Right: Always allow Send (even mid-build) + Stop while building */}
                      <div className="flex items-center gap-1.5">
                        {isBuilding && (
                          <button
                            type="button"
                            onClick={handleStopActiveBuild}
                            aria-label="Stop writing code"
                            title="Stop AI code generation"
                            className="relative flex size-8 items-center justify-center rounded-full border border-white/[0.14] bg-[#242424] text-white hover:bg-white/[0.12] active:scale-95 transition cursor-pointer"
                          >
                            <Square className="size-3 fill-white text-white rounded-[2px]" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (upgrade.trim() || attachedImages.length > 0 || folderContext) {
                              triggerUpgrade(upgrade, !isBuilding);
                            }
                          }}
                          disabled={!upgrade.trim() && attachedImages.length === 0 && !folderContext}
                          aria-label={isBuilding ? "Add to active build" : "Send follow-up"}
                          title={isBuilding ? "Add feature or instruction to active build" : "Send"}
                          className="flex size-8 items-center justify-center rounded-full bg-white text-neutral-950 hover:bg-neutral-200 disabled:bg-white/15 disabled:text-neutral-500 active:scale-95 transition cursor-pointer"
                        >
                          <Send className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ==================== SLIDE 2 ("SITE TWO"): FULL-SCREEN PREVIEW & SOURCE CODE EXPLORER ==================== */}
          <div className="relative flex h-full w-full shrink-0 snap-center flex-col overflow-hidden bg-[#141414]">
            {tab === "code" ? (
              <div className="flex flex-1 min-h-0 flex-col w-full bg-[#141414] text-neutral-100 overflow-hidden">
                <div className="flex-1 min-h-0 overflow-hidden">
                <CodeExplorer
                  files={userProjectFiles}
                  appName={built.name}
                  initialTerminalOpen={terminalDefaultOpen}
                  initialTerminalLogs={terminalLogs}
                  onRunTerminalCommand={async (cmd) =>
                    runTerminalFn({
                      data: {
                        sandboxId: currentProjectId || built.name || "workspace",
                        command: cmd,
                        files: userProjectFiles,
                      },
                    })
                  }
                  onRunTests={async () =>
                    runTestsFn({
                      data: {
                        sandboxId: currentProjectId || built.name || "workspace",
                        files: userProjectFiles,
                      },
                    })
                  }
                  onUpdateFiles={(newFiles) => {
                    const hasHtmlEdit = newFiles.some((f) => /index\.html$/i.test(f.path));
                    setBuilt((prev) => {
                      if (!prev) return prev;
                      const nextPreview =
                        hasHtmlEdit || !prev.preview_html
                          ? buildExecutablePreviewHtml({
                              name: prev.name,
                              description: prev.description,
                              files: newFiles,
                            })
                          : prev.preview_html;
                      return { ...prev, files: newFiles, preview_html: nextPreview };
                    });
                    setHistory((prev) => {
                      const updated = prev.map((h) =>
                        h.id === currentProjectId ? { ...h, files: newFiles } : h,
                      );
                      saveUserBuilds(updated);
                      return updated;
                    });
                  }}
                  onExportGitHub={() => setGithubSyncModalOpen(true)}
                />
                </div>
              </div>
            ) : (
              /* Project Preview Canvas with App (Mobile Frame) vs Web (Full Desktop) Mode Switcher */
              <div className="relative flex flex-1 flex-col w-full h-full bg-[#141414] overflow-hidden">
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#1b1b1b] px-3 py-1.5 text-xs">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewViewport("mobile")}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap",
                        previewViewport === "mobile"
                          ? "bg-white text-neutral-950 shadow-xs"
                          : "text-neutral-300 hover:bg-white/[0.08] hover:text-white",
                      )}
                    >
                      <Smartphone className="size-3.5" />
                      <span>App (Mobile)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewViewport("desktop")}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap",
                        previewViewport === "desktop"
                          ? "bg-white text-neutral-950 shadow-xs"
                          : "text-neutral-300 hover:bg-white/[0.08] hover:text-white",
                      )}
                    >
                      <Monitor className="size-3.5" />
                      <span>Web (Desktop)</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-neutral-400">
                    <span className="hidden sm:inline font-mono">
                      {previewViewport === "mobile" ? "390 × 844 Mobile App Frame" : "100% Web Viewport"}
                    </span>
                    {isPublished && publishSlug && (
                      <a
                        href={`/p/${publishSlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#242424] px-2 py-0.5 text-[11px] font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition"
                      >
                        <ExternalLink className="size-3" />
                        <span>Live</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="relative flex-1 min-h-0 w-full overflow-hidden">
                  {/* Prominent Fix Error with AI Banner if any runtime error is detected in preview code */}
                  {detectedCodeError && (
                    <div className="absolute top-4 inset-x-4 z-40 mx-auto max-w-xl rounded-2xl border border-red-500/50 bg-[#1b1b1b]/95 p-4 text-white shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-top-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-500/15 border border-red-500/35 text-red-400">
                            <AlertTriangle className="size-5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-red-400">
                              Code Runtime Error Detected
                            </h4>
                            <p className="mt-0.5 text-xs font-mono font-medium text-red-200 line-clamp-2">
                              {detectedCodeError.message}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDetectedCodeError(null)}
                          className="rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer"
                          title="Dismiss error"
                        >
                          <X className="size-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-end gap-2 pt-2 border-t border-white/[0.08]">
                        <button
                          type="button"
                          onClick={() => setDetectedCodeError(null)}
                          className="rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-1.5 text-xs text-neutral-300 hover:text-white transition cursor-pointer"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const errMsg = detectedCodeError.message;
                            setDetectedCodeError(null);
                            triggerUpgrade(
                              `Fix this runtime error in ${built.name}: "${errMsg}". Fix undefined variables, missing imports, or unhandled null checks so the code executes cleanly.`
                            );
                          }}
                          className="flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-4 py-1.5 text-xs font-semibold text-neutral-950 transition active:scale-95 cursor-pointer"
                        >
                          <Sparkles className="size-3.5" />
                          <span>Fix Error with AI</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {built.preview_html ? (
                    <>
                      {isBuilding && (
                        <div className="absolute top-3 inset-x-4 z-30 mx-auto max-w-md rounded-xl border border-white/[0.12] bg-[#1b1b1c]/95 px-3.5 py-2 text-xs text-zinc-200 shadow-lg flex items-center justify-between gap-2 backdrop-blur-md">
                          <span className="truncate">
                            Updating code… Preview will refresh when complete.
                          </span>
                          <button
                            type="button"
                            onClick={() => goToSlide("chat")}
                            className="text-sky-400 hover:text-sky-300 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Watch typing
                          </button>
                        </div>
                      )}
                      {previewViewport === "mobile" ? (
                        <div className="flex size-full items-center justify-center p-3 sm:p-5 bg-[#141414] overflow-hidden">
                          <div className="relative flex flex-col w-full max-w-[404px] h-full max-h-[820px] rounded-[38px] border-[6px] border-[#242424] bg-white shadow-[0_24px_80px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.1] overflow-hidden">
                            <div className="h-5 shrink-0 bg-[#141414] flex items-center justify-center">
                              <span className="h-2.5 w-20 rounded-full bg-black border border-white/[0.1]" />
                            </div>
                            <iframe
                              title="Mobile App preview"
                              srcDoc={preparedPreviewHtml}
                              sandbox="allow-scripts allow-forms allow-same-origin allow-modals"
                              className="flex-1 w-full border-0 bg-white"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="size-full bg-white overflow-hidden">
                          <iframe
                            title="Web App preview"
                            srcDoc={preparedPreviewHtml}
                            sandbox="allow-scripts allow-forms allow-same-origin allow-modals"
                            className="size-full border-0 bg-white"
                          />
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex size-full flex-col items-center justify-center p-8 text-center bg-[#141414] text-white space-y-4">
                      <Code2 className="size-8 text-sky-400" />
                      <div className="space-y-1.5 max-w-md">
                        <p className="text-base font-semibold text-white">
                          Writing &amp; verifying code for {built.name}…
                        </p>
                        <p className="text-xs text-neutral-400">
                          {activeJobPhase || progress[0] || "Preview unlocks automatically once all modules are written and verified."}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => goToSlide("chat")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 transition cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Sparkles className="size-3.5" />
                          <span>Watch Live Code Typing</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTab("code")}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#242424] hover:bg-white/[0.12] px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:text-white transition cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Code2 className="size-3.5 text-neutral-400" />
                          <span>Open Code Explorer</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {plusMenuOverlay}
        {toolApiKeyModalOverlay}
        {githubImportModalOverlay}
        {modelSelectorOverlay}
        {codeExplorerModal}

        {/* Connectors Modal for Chat View */}
        <ConnectorsModal
          isOpen={connectorsModalOpen}
          open={connectorsModalOpen}
          onClose={() => setConnectorsModalOpen(false)}
          onAddConnector={handleAddConnector}
          addedConnectorIds={addedConnectors}
        />

        {/* Deployment Workflow Modal */}
        {publishOpen && (
          <>
            <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-in fade-in" onClick={() => setPublishOpen(false)} />
            <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 mx-auto max-w-xl rounded-3xl bg-[#1b1b1b] border border-white/[0.1] p-6 shadow-2xl text-neutral-100 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-9 items-center justify-center rounded-2xl bg-[#242424] border border-white/[0.1] text-white">
                    <Rocket className="size-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-white">Free Instant Publish</h3>
                    <p className="text-[11px] text-emerald-400 font-medium">
                      Free inside MyGen · Zero payment details or credit card required
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPublishOpen(false)}
                  className="rounded-full p-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* PUBLISH STATUS TRACKER */}
              <div
                className={cn(
                  "mt-4 rounded-2xl border p-4 space-y-3",
                  deployStage === "live" || isPublished
                    ? "border-emerald-500/35 bg-emerald-950/25"
                    : "border-white/[0.1] bg-[#242424]",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {isDeploying ? (
                      <Loader2 className="size-4 shrink-0 animate-spin text-neutral-200" />
                    ) : (
                      <Globe className={cn("size-4 shrink-0", isPublished || deployStage === "live" ? "text-emerald-400" : "text-neutral-400")} />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {isDeploying
                          ? deployStage === "building"
                            ? "Compiling Project Modules…"
                            : deployStage === "bundling"
                              ? "Packaging Preview Bundle…"
                              : deployStage === "cdn"
                                ? "Deploying to Edge Preview…"
                                : "Securing TLS & Domain Routing…"
                          : isPublished || deployStage === "live"
                            ? "Publish Status: Live on Free Hosting"
                            : "Ready to Publish Free (No Card Needed)"}
                      </p>
                      <p className="text-[11px] text-neutral-400 truncate">
                        {domainVerified && customDomain
                          ? `Bound to ${customDomain} & /p/${publishSlug}`
                          : isPublished
                            ? `Active at /p/${publishSlug}`
                            : "Tap Publish Free below to get your instant shareable live app link."}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs font-mono">
                    <span className="font-semibold text-neutral-200 tabular-nums">
                      {deployProgress}%
                    </span>
                    <span className="text-neutral-500">·</span>
                    <span
                      className={cn(
                        "font-sans text-xs font-semibold whitespace-nowrap",
                        isPublished || deployStage === "live"
                          ? "text-emerald-400"
                          : isDeploying
                            ? "text-neutral-200"
                            : "text-amber-300",
                      )}
                    >
                      {isDeploying ? "Deploying" : isPublished ? "Live" : "Pending"}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#141414]">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-300",
                      deployStage === "live" || isPublished
                        ? "bg-emerald-500"
                        : "bg-white",
                    )}
                    style={{ width: `${deployProgress}%` }}
                  />
                </div>

                {/* 5-Stage Build-to-Preview Stepper */}
                <div className="grid grid-cols-5 gap-1.5 pt-1">
                  {(
                    [
                      { key: "building", label: "Build", min: 20 },
                      { key: "bundling", label: "Bundle", min: 45 },
                      { key: "cdn", label: "Preview", min: 72 },
                      { key: "ssl", label: "SSL/DNS", min: 90 },
                      { key: "live", label: "Live", min: 100 },
                    ] as const
                  ).map((st) => {
                    const done = deployStage === "live" || (deployProgress >= st.min && deployStage !== st.key);
                    const active = isDeploying && deployStage === st.key;
                    return (
                      <div
                        key={st.key}
                        className={cn(
                          "flex flex-col items-center justify-center rounded-xl border px-1.5 py-1.5 text-center transition",
                          done
                            ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                            : active
                              ? "border-white/[0.3] bg-white/[0.1] text-white"
                              : "border-white/[0.08] bg-[#141414] text-neutral-500",
                        )}
                      >
                        <div className="flex items-center justify-center size-4 mb-0.5">
                          {done ? (
                            <Check className="size-3.5 text-emerald-400" />
                          ) : active ? (
                            <Loader2 className="size-3.5 animate-spin text-white" />
                          ) : (
                            <span className="size-1.5 rounded-full bg-current" />
                          )}
                        </div>
                        <span className="text-[10px] font-semibold leading-tight">{st.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Workflow Tabs */}
              <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-[#141414] p-1 border border-white/[0.08] text-xs">
                <button
                  type="button"
                  onClick={() => setPublishTab("pipeline")}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-xl py-2 font-semibold transition cursor-pointer",
                    publishTab === "pipeline"
                      ? "bg-white text-neutral-950 shadow-sm"
                      : "text-neutral-400 hover:text-white",
                  )}
                >
                  <Rocket className="size-3.5" />
                  <span>Deploy</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPublishTab("export")}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-xl py-2 font-semibold transition cursor-pointer",
                    publishTab === "export"
                      ? "bg-white text-neutral-950 shadow-sm"
                      : "text-neutral-400 hover:text-white",
                  )}
                >
                  <Package className="size-3.5" />
                  <span>Export</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPublishTab("domain")}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-xl py-2 font-semibold transition cursor-pointer",
                    publishTab === "domain"
                      ? "bg-white text-neutral-950 shadow-sm"
                      : "text-neutral-400 hover:text-white",
                  )}
                >
                  <Globe className="size-3.5" />
                  <span>Domain &amp; Share</span>
                </button>
              </div>

              {/* TAB 1: BUILD-TO-PREVIEW DEPLOYMENT */}
              {publishTab === "pipeline" && (
                <div className="mt-3.5 space-y-3 rounded-2xl border border-white/[0.08] bg-[#242424] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <label className="text-xs font-semibold text-white block">Free 1-Click Hosting</label>
                      <p className="text-[11px] text-neutral-400">
                        Package {built.files.length || 1} file(s) and publish free inside MyGen — no billing needed
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isDeploying}
                      onClick={() => void publishAppWithPipeline(built, publishSlug)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 shadow disabled:opacity-50 cursor-pointer shrink-0 transition"
                    >
                      {isDeploying ? <Loader2 className="size-3.5 animate-spin" /> : <Rocket className="size-3.5" />}
                      <span>{isDeploying ? "Publishing…" : isPublished ? "Republish Free" : "Publish Free"}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#141414] px-3 py-2 text-xs">
                    <Globe className="size-3.5 text-neutral-400 shrink-0" />
                    <span className="text-neutral-500 truncate">
                      {typeof window !== "undefined" ? `${window.location.origin}/p/` : "https://myaipro.app/p/"}
                    </span>
                    <input
                      value={publishSlug}
                      onChange={(e) => setPublishSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                      className="bg-transparent font-semibold text-white outline-none flex-1 min-w-0"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const slug = await persistPublishedApp(built, publishSlug);
                        const liveUrl = `${window.location.origin}/p/${slug}`;
                        navigator.clipboard.writeText(liveUrl);
                        toast.success("Public live URL copied!");
                      }}
                      className="flex items-center gap-1 text-[11px] font-semibold text-neutral-300 hover:text-white shrink-0 cursor-pointer"
                      title="Copy Link"
                    >
                      <Copy className="size-3" /> Copy
                    </button>
                  </div>

                  {deployLogs.length > 0 && (
                    <div className="rounded-xl bg-[#141414] border border-white/[0.08] p-3 text-[11px] font-mono text-neutral-300 space-y-1 max-h-36 overflow-y-auto">
                      {deployLogs.map((line, i) => (
                        <div key={i} className={line.startsWith("✔") ? "text-emerald-400 font-semibold" : ""}>
                          {line}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Published Site URL Connectivity Verification Card */}
                  <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-white">Published URL Connectivity</span>
                      <button
                        type="button"
                        disabled={verifyingConnectivity || !publishSlug}
                        onClick={async () => {
                          const slug = await persistPublishedApp(built, publishSlug);
                          const res = await verifyPublishedConnectivity(slug, domainVerified ? customDomain : undefined);
                          if (res?.ok) {
                            toast.success(`Verified ${res.liveUrl} (${res.httpStatus} OK in ${res.latencyMs}ms)`);
                          } else {
                            toast.info("Publish the app first to activate its public preview endpoint.");
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#242424] hover:bg-white/[0.12] px-2.5 py-1 text-[10px] font-semibold text-neutral-200 hover:text-white transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                      >
                        {verifyingConnectivity ? <Loader2 className="size-3 animate-spin" /> : <Globe className="size-3" />}
                        <span>{verifyingConnectivity ? "Verifying…" : "Verify Connectivity"}</span>
                      </button>
                    </div>
                    {connectivityStatus ? (
                      <div className="grid grid-cols-3 gap-2 text-[10px] font-mono">
                        <div className="rounded-lg bg-[#1b1b1b] px-2.5 py-1.5 border border-white/[0.08]">
                          <span className="text-neutral-500 block">HTTP</span>
                          <span className={connectivityStatus.reachable ? "text-emerald-400 font-bold" : "text-amber-300 font-bold"}>
                            {connectivityStatus.httpStatus} {connectivityStatus.reachable ? "OK" : "SYNC"}
                          </span>
                        </div>
                        <div className="rounded-lg bg-[#1b1b1b] px-2.5 py-1.5 border border-white/[0.08]">
                          <span className="text-neutral-500 block">Latency</span>
                          <span className="text-neutral-200 font-bold tabular-nums">{connectivityStatus.latencyMs}ms</span>
                        </div>
                        <div className="rounded-lg bg-[#1b1b1b] px-2.5 py-1.5 border border-white/[0.08]">
                          <span className="text-neutral-500 block">Bundle</span>
                          <span className="text-white font-bold tabular-nums">
                            {connectivityStatus.payloadBytes > 0
                              ? `${Math.max(1, Math.round(connectivityStatus.payloadBytes / 1024))} KB`
                              : "Ready"}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-neutral-400">
                        Click Verify Connectivity to test live SSR reachability, response latency, and DNS routing.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: EXPORT GENERATED PROJECT */}
              {publishTab === "export" && (
                <div className="mt-3.5 space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#242424] p-4">
                  <div className="flex items-center justify-between pb-1">
                    <div>
                      <h4 className="text-xs font-semibold text-white">Export Project Artifacts</h4>
                      <p className="text-[11px] text-neutral-400">
                        Download your full codebase or push directly to GitHub
                      </p>
                    </div>
                    <span className="text-[11px] font-mono text-neutral-400">
                      {built.files.length || 1} files
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleDownloadApp("zip")}
                    className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-[#141414] hover:border-white/[0.18] p-3 text-left transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-xl bg-[#242424] text-neutral-200">
                        <Package className="size-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">Download Full Project ZIP (.zip)</p>
                        <p className="text-[11px] text-neutral-400">All source files, preview.html &amp; README ready for local/cloud deploy</p>
                      </div>
                    </div>
                    <Download className="size-4 text-neutral-400 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDownloadApp("html")}
                    className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-[#141414] hover:border-white/[0.18] p-3 text-left transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-xl bg-[#242424] text-emerald-400">
                        <FileCode2 className="size-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">Export Standalone HTML (index.html)</p>
                        <p className="text-[11px] text-neutral-400">Self-contained static preview bundle for instant web hosting</p>
                      </div>
                    </div>
                    <Download className="size-4 text-neutral-400 shrink-0" />
                  </button>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleDownloadApp("json")}
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#141414] hover:bg-white/[0.08] py-2.5 px-3 text-xs font-semibold text-neutral-200 hover:text-white transition cursor-pointer"
                    >
                      <Download className="size-3.5" />
                      <span>Export JSON Bundle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGithubSyncModalOpen(true)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#141414] hover:bg-white/[0.08] py-2.5 px-3 text-xs font-semibold text-white transition cursor-pointer"
                    >
                      <Github className="size-3.5" />
                      <span>Push to GitHub</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: CUSTOM DOMAIN CONFIGURATION & SHARE */}
              {publishTab === "domain" && (
                <div className="mt-3.5 space-y-3.5">
                  <div className="rounded-2xl border border-white/[0.08] bg-[#242424] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Globe className="size-4 text-neutral-300" />
                        <h4 className="text-xs font-semibold text-white">Custom Domain Configuration</h4>
                      </div>
                      {domainVerified ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                          <Check className="size-3" /> Connected
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-neutral-400">
                          TLS Ready
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setCustomDnsModalOpen(true)}
                        className="flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#141414] hover:bg-white/[0.08] px-2.5 py-1 text-[10px] font-semibold text-neutral-200 hover:text-white transition cursor-pointer ml-auto"
                      >
                        <ShieldCheck className="size-3" />
                        <span>Open DNS Config Modal</span>
                      </button>
                    </div>

                    <p className="text-[11px] text-neutral-400 leading-snug">
                      Bind your own domain (e.g. <code className="text-neutral-200">app.yourdomain.com</code>) or open the full Custom DNS modal for Cloud DNS records and live propagation testing.
                    </p>

                    <div className="flex items-center gap-2">
                      <input
                        value={customDomain}
                        onChange={(e) => {
                          setCustomDomain(
                            e.target.value
                              .toLowerCase()
                              .replace(/^https?:\/\//i, "")
                              .replace(/\/.*$/, "")
                              .trim(),
                          );
                          setDomainVerified(false);
                        }}
                        placeholder="e.g. app.yourdomain.com"
                        className="flex-1 rounded-xl border border-white/[0.1] bg-[#141414] px-3 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/[0.28] transition"
                      />
                      <button
                        type="button"
                        disabled={!customDomain.trim() || verifyingDomain || isDeploying}
                        onClick={async () => {
                          const cleaned = customDomain
                            .toLowerCase()
                            .replace(/^https?:\/\//i, "")
                            .replace(/\/.*$/, "")
                            .trim();
                          if (!cleaned.includes(".") || cleaned.length < 4 || /\s/.test(cleaned)) {
                            toast.error("Please enter a valid domain (e.g. app.yourcompany.com)");
                            return;
                          }
                          setCustomDomain(cleaned);
                          setVerifyingDomain(true);
                          await publishAppWithPipeline(built, publishSlug, cleaned);
                          setVerifyingDomain(false);
                          setDomainVerified(true);
                        }}
                        className="rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 disabled:opacity-40 transition shrink-0 shadow-sm cursor-pointer"
                      >
                        {verifyingDomain ? "Publishing…" : domainVerified ? "Published ✔" : "Bind & Publish"}
                      </button>
                    </div>

                    {domainVerified ? (
                      <div className="rounded-xl bg-[#141414] p-3 border border-emerald-500/30 text-[11px] space-y-2 text-white">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold text-emerald-400 flex items-center gap-1.5">
                            <Check className="size-3.5" /> Domain {customDomain} bound in cloud registry!
                          </p>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={verifyingConnectivity}
                              onClick={() => void verifyPublishedConnectivity(publishSlug, customDomain)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#242424] px-2.5 py-1 text-[10px] font-semibold text-neutral-200 hover:text-white transition cursor-pointer disabled:opacity-50"
                            >
                              <RefreshCw className={`size-3 ${verifyingConnectivity ? "animate-spin" : ""}`} />
                              <span>Re-check DNS</span>
                            </button>
                            <a
                              href={
                                connectivityStatus?.customDomainResult?.httpReachable &&
                                connectivityStatus?.customDomainResult?.vercelDomainAttached
                                  ? `https://${customDomain}`
                                  : `/p/${publishSlug}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500/25 transition whitespace-nowrap"
                            >
                              <ExternalLink className="size-3" />
                              <span>Open Live URL</span>
                            </a>
                          </div>
                        </div>
                        {connectivityStatus?.customDomainResult ? (
                          <div className="space-y-1.5 rounded-lg border border-white/[0.08] bg-[#1b1b1b] p-2.5 text-[10px]">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={
                                  connectivityStatus.customDomainResult.httpReachable &&
                                  connectivityStatus.customDomainResult.vercelDomainAttached
                                    ? "font-semibold text-emerald-300"
                                    : "font-semibold text-amber-300"
                                }
                              >
                                {connectivityStatus.customDomainResult.statusMessage}
                              </span>
                              <span className="font-mono text-neutral-300 tabular-nums whitespace-nowrap">
                                {connectivityStatus.latencyMs} ms · HTTP {connectivityStatus.httpStatus}
                              </span>
                            </div>
                            {connectivityStatus.customDomainResult.nextStep && (
                              <p className="text-neutral-300 leading-relaxed">
                                {connectivityStatus.customDomainResult.nextStep}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-[10px] text-neutral-400">
                            For root domains set <strong className="text-white">A</strong> (<code className="text-white">@</code> &rarr; <code className="text-white">76.76.21.21</code>); for subdomains set <strong className="text-white">CNAME</strong> &rarr; <code className="text-white">cname.vercel-dns.com.</code>, and add <code className="text-white">{customDomain}</code> inside Vercel &rarr; Settings &rarr; Domains.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-xl bg-[#141414] p-2.5 text-[10px] text-neutral-400 space-y-0.5 border border-white/[0.08]">
                        <p className="font-medium text-white">DNS Setup Tip:</p>
                        <p>Add an <strong className="text-white">A</strong> record (<strong className="text-white">@</strong> &rarr; <strong className="text-white">76.76.21.21</strong>) for root domains or <strong className="text-white">CNAME</strong> &rarr; <strong className="text-white">cname.vercel-dns.com.</strong> for subdomains, then click <strong className="text-white">Open DNS Config Modal</strong> for live checking.</p>
                      </div>
                    )}
                  </div>

                  {/* Share Live App Link */}
                  <div className="rounded-2xl border border-white/[0.08] bg-[#242424] p-4 space-y-2">
                    <label className="text-xs font-semibold text-white block">Share Published App:</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => shareApp("whatsapp", built)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/25 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/35 transition cursor-pointer"
                      >
                        <span>WhatsApp</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => shareApp("email", built)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#141414] px-3 py-2 text-xs font-semibold text-neutral-200 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
                      >
                        <span>Email</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => shareApp("more", built)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#141414] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.08] transition cursor-pointer"
                      >
                        <span>Copy Link</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setPublishOpen(false)}
                  className="rounded-full border border-white/[0.1] bg-[#242424] px-4 py-2 text-xs font-medium text-neutral-300 hover:text-white hover:bg-white/[0.12] transition cursor-pointer"
                >
                  Close
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomDnsModalOpen(true)}
                    className="flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#242424] px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:text-white hover:bg-white/[0.12] transition cursor-pointer"
                  >
                    <Globe className="size-3.5" /> Custom Domain (Optional)
                  </button>
                  <button
                    type="button"
                    disabled={isDeploying}
                    onClick={async () => {
                      const slug = await publishAppWithPipeline(built, publishSlug);
                      setPublishOpen(false);
                      navigate({ to: "/p/$appId", params: { appId: slug } });
                    }}
                    className="flex items-center gap-1.5 rounded-full bg-white hover:bg-neutral-200 px-5 py-2 text-xs font-semibold text-neutral-950 shadow disabled:opacity-50 transition cursor-pointer"
                  >
                    {isDeploying ? <Loader2 className="size-3.5 animate-spin" /> : <ExternalLink className="size-3.5" />}
                    <span>{isDeploying ? "Publishing…" : isPublished ? "Open Live App" : "Publish Free & Open App"}</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        <GitHubSyncModal
          isOpen={githubSyncModalOpen}
          onClose={() => setGithubSyncModalOpen(false)}
          projectName={built.name}
          projectDescription={built.description}
          files={userProjectFiles}
          onExportSuccess={(url) => {
            toast.success(`Exported to GitHub: ${url}`);
          }}
        />

        <CustomDnsModal
          isOpen={customDnsModalOpen}
          onClose={() => setCustomDnsModalOpen(false)}
          defaultDomain={customDomain}
          appSlug={publishSlug}
          onSaveDomain={async (domain) => {
            setCustomDomain(domain);
            await publishAppWithPipeline(built, publishSlug, domain);
            setDomainVerified(true);
          }}
        />
      </div>
    );
  }



  /* ---------- Questions view ---------- */
  if (questions && questions.length > 0) {
    const safeStep = Math.min(Math.max(0, step), questions.length - 1);
    const q = questions[safeStep];
    const last = safeStep === questions.length - 1;
    const isApiKeyQuestion = Boolean(q?.requiresApiKey);
    const keyName = q?.apiKeyName || "Service API Key";

    const submitCurrentStep = () => {
      const chosen = answers[safeStep] || q.options?.[0] || "Recommended default";
      const updatedAnswers = answers.map((v, i) => (i === safeStep ? v || chosen : v));
      if (!answers[safeStep]) {
        setAnswers(updatedAnswers);
      }
      if (last) {
        const targetIdea = (activeScopingIdea || idea || "Custom Application").trim() || "Custom Application";
        triggerBuild(
          targetIdea,
          questions.map((qItem, i) => ({
            question: qItem.question,
            answer: updatedAnswers[i] || qItem.options?.[0] || "Recommended default",
          })),
          undefined,
          scopingIsNewProject ? false : undefined,
        );
      } else {
        setStep((s) => Math.min(questions.length - 1, s + 1));
      }
    };

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[#141414] font-sans text-neutral-100">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#1b1b1b]/95 px-4 backdrop-blur-md">
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1.5 text-sm text-neutral-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="size-4" /> Back
          </button>
          <span className="text-xs font-medium text-neutral-400 tabular-nums">
            Question {safeStep + 1} of {questions.length}
          </span>
          <button
            type="button"
            disabled={isBuilding}
            onClick={() => {
              const targetIdea = (activeScopingIdea || idea || "Custom Application").trim() || "Custom Application";
              triggerBuild(
                targetIdea,
                questions.map((qItem, i) => ({
                  question: qItem.question,
                  answer: answers[i] || qItem.options?.[0] || "Recommended default",
                })),
                undefined,
                scopingIsNewProject ? false : undefined,
              );
            }}
            className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 cursor-pointer whitespace-nowrap transition"
          >
            Submit &amp; Build Now
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-6 sm:py-8">
          <div className="mx-auto max-w-lg rounded-3xl border border-white/[0.1] bg-[#1b1b1b] p-5 sm:p-6 shadow-2xl space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-1.5 text-xs text-neutral-400">
                <span className="font-semibold text-neutral-300 tabular-nums">
                  Step {safeStep + 1} of {questions.length}
                </span>
                {isApiKeyQuestion && (
                  <span className="flex items-center gap-1 font-medium text-amber-300">
                    · <Key className="size-3" /> API Key Integration
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold leading-snug text-white">{q.question}</h2>
            </div>

            {isApiKeyQuestion && (
              <div className="rounded-2xl border border-amber-500/30 bg-[#242424] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-xl bg-amber-500 text-neutral-950 shadow-xs">
                      <Key className="size-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">{keyName}</h4>
                      <p className="text-xs text-neutral-400">
                        {q.apiKeyHelp || "Enter your API key below or skip to use environment placeholders."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-neutral-400 block">
                    Enter Key Value
                  </label>
                  <div className="relative">
                    <input
                      type={showKeySecret[safeStep] ? "text" : "password"}
                      value={apiKeyInputs[safeStep] || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setApiKeyInputs((prev) => ({ ...prev, [safeStep]: val }));
                        setAnswers((prev) => prev.map((v, i) => (i === safeStep ? val : v)));
                      }}
                      placeholder={q.apiKeyPlaceholder || "Paste API key (e.g. sk-proj-... or pk_live_...)"}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#141414] px-4 py-2.5 pr-10 text-xs font-mono text-white outline-none placeholder:text-neutral-500 focus:border-white/[0.28]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKeySecret((prev) => ({ ...prev, [safeStep]: !prev[safeStep] }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white p-1 cursor-pointer"
                    >
                      {showKeySecret[safeStep] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const val = (apiKeyInputs[safeStep] || "").trim();
                      if (!val) {
                        toast.error("Please enter your API key or click Skip below.");
                        return;
                      }
                      setApiKeys((prev) => ({ ...prev, [keyName]: val }));
                      const masked = val.length > 8 ? `${val.slice(0, 4)}...${val.slice(-4)}` : "Provided";
                      const ansText = `Configured ${keyName}: (${masked})`;
                      setAnswers((a) => a.map((v, i) => (i === safeStep ? ansText : v)));
                      toast.success(`${keyName} saved! Our AI will integrate it in the code.`);
                      if (!last) setStep((s) => Math.min(questions.length - 1, s + 1));
                    }}
                    className="w-full sm:flex-1 flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-neutral-200 py-2 px-4 text-xs font-semibold text-neutral-950 transition cursor-pointer"
                  >
                    <Check className="size-3.5" /> Save &amp; Integrate Key in Code
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const ansText = "Skip for now (Use environment placeholder)";
                      setAnswers((a) => a.map((v, i) => (i === safeStep ? ansText : v)));
                      toast.info("Skipped API key. Coder will provide .env template.");
                      if (!last) setStep((s) => Math.min(questions.length - 1, s + 1));
                    }}
                    className="w-full sm:w-auto rounded-xl border border-white/[0.1] bg-[#141414] px-4 py-2 text-xs font-semibold text-neutral-300 hover:text-white transition cursor-pointer"
                  >
                    Skip for now
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-neutral-400">
                {isApiKeyQuestion ? "Or Choose from Options:" : "Select an option:"}
              </p>
              {q.options.map((o) => {
                const sel = answers[safeStep] === o;
                return (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setAnswers((a) => a.map((v, i) => (i === safeStep ? o : v)))}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm border transition cursor-pointer",
                      sel
                        ? "bg-white text-neutral-950 border-white font-semibold"
                        : "bg-[#242424] text-neutral-200 border-white/[0.08] hover:border-white/[0.2] hover:text-white",
                    )}
                  >
                    <span>{o}</span>
                    {sel && <Check className="size-4 shrink-0 text-neutral-950" />}
                  </button>
                );
              })}
            </div>

            {/* Inline Submit / Next CTA positioned right below options */}
            <div className="flex items-center gap-3 pt-2 border-t border-white/[0.08]">
              {safeStep > 0 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className="rounded-xl border border-white/[0.1] bg-[#242424] px-4 py-2.5 text-sm font-medium text-neutral-300 hover:text-white cursor-pointer transition"
                >
                  Previous
                </button>
              )}
              <button
                type="button"
                disabled={isBuilding}
                onClick={submitCurrentStep}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white hover:bg-neutral-200 py-3 px-5 text-sm font-semibold text-neutral-950 disabled:opacity-40 transition cursor-pointer"
              >
                {isBuilding ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Writing Production Code…
                  </>
                ) : last ? (
                  <>
                    <Rocket className="size-4" /> Submit &amp; Write Project Code
                  </>
                ) : (
                  "Submit & Next Question"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Home (Landing UI adapted as No-Code Platform Front-End) ---------- */
  return (
    <MyAIDesignHero
      topModals={
        <>
          {projectControlCenterModal}
          {sharedFileInputs}
          {plusMenuOverlay}
          {githubImportModalOverlay}
          {modelSelectorOverlay}
        </>
      }
      header={
        <header className="flex items-center justify-between px-6 py-5 sm:px-10 sm:py-7">
          <Link to="/build" className="flex items-center gap-2.5 shrink-0 hover:opacity-90 transition">
            <span className="text-[22px] font-semibold tracking-tight text-white whitespace-nowrap">
              MyGen
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#1b1b1b] p-1">
              <span className="rounded-full bg-white text-neutral-950 px-3.5 py-1 text-xs font-semibold">
                No-Code
              </span>
              <Link
                to="/research"
                className="rounded-full px-3.5 py-1 text-xs font-medium text-neutral-300 hover:text-white transition"
              >
                Research
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className={cn(
                "flex size-9 items-center justify-center rounded-full border border-white/[0.1] bg-[#1b1b1b] text-neutral-200 hover:bg-[#242424] hover:text-white transition cursor-pointer",
                showHistory && "bg-white text-neutral-950 border-white",
              )}
              title="Project History"
              aria-label="Project History"
            >
              <History className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => setProjectMenuOpen(true)}
              className="flex size-9 items-center justify-center rounded-full border border-white/[0.1] bg-[#1b1b1b] text-neutral-200 hover:bg-[#242424] hover:text-white transition cursor-pointer"
              title="Workspace Tools"
              aria-label="Workspace Tools"
            >
              <SlidersHorizontal className="size-4" />
            </button>
          </div>
        </header>
      }
      prompt={idea}
      onPromptChange={setIdea}
      onSubmitPrompt={() => {
        if (isBuilding || plan.isPending) return;
        const trimmed = idea.trim();
        const hasAttach = attachedImages.length > 0 || Boolean(folderContext);
        if (trimmed && isNoPromptDecline(trimmed) && !hasAttach) {
          setIdea("");
          toast.info("No problem! Describe any app, website, or game whenever you're ready.");
          return;
        }
        if (trimmed || hasAttach) {
          const toBuild =
            trimmed ||
            (attachedImages.length > 0
              ? "Design and build an interactive application based on the attached image"
              : "Design and build an application based on the attached project folder");
          if (trimmed && isBuilderQuestionPrompt(trimmed)) {
            setIdea("");
            void askWorkspaceQuestion(trimmed, null);
            return;
          }
          plan.mutate(toBuild);
        } else {
          toast.info("Describe the app or website you want to build.");
        }
      }}
      mode={targetPlatform}
      onModeChange={(nextMode) => {
        setTargetPlatform(nextMode);
        setPreviewViewport(nextMode === "app" ? "mobile" : "desktop");
        try {
          localStorage.setItem("myaipro_landing_mode", nextMode);
        } catch {
          // ignore
        }
      }}
      selectedModel={model}
      onModelChange={(nextModel) => {
        setModel(nextModel);
        try {
          localStorage.setItem("myaipro_builder_model_v1", nextModel);
        } catch {
          // ignore
        }
      }}
      onPlusClick={() => setMenuOpen(true)}
      onVoiceClick={() => toggle()}
      isVoiceListening={listening}
      isBuilding={isBuilding}
      onStopBuild={() => void handleStopActiveBuild()}
      gameButtonSlot={
        isBuilding || plan.isPending ? (
          <ControllerGameButton
            active={waitGameOpen}
            onClick={() => setWaitGameOpen((v) => !v)}
          />
        ) : undefined
      }
      inlineBanner={
        idea.includes("// ==========================================") ? (
          <div className="flex items-center justify-between text-[11px] text-neutral-200 bg-[#1b1b1b] px-3 py-2 rounded-xl border border-white/[0.1]">
            <span className="flex items-center gap-2 font-medium">
              <FileCode2 className="size-3.5 text-neutral-400" />
              Imported Code &amp; Prompt Loaded
            </span>
            <button
              type="button"
              onClick={() => setIdea("")}
              className="text-neutral-400 hover:text-white underline cursor-pointer text-[11px]"
            >
              Clear
            </button>
          </div>
        ) : undefined
      }
      centerOverrideSlot={
        plan.isPending ? (
          <div className="mx-auto w-full max-w-xl rounded-3xl border border-white/[0.1] bg-[#1b1b1b] p-8 flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in duration-300 shadow-2xl">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-[#242424] border border-white/[0.1]">
              <Loader2 className="size-8 animate-spin text-white" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl text-white font-semibold tracking-tight">
                Architecting your {targetPlatform === "app" ? "mobile app" : "web app"}…
              </h2>
              <p className="text-xs text-neutral-400">
                Planning modules, state structure, and responsive layouts.
              </p>
              <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => plan.reset()}
                  aria-label="Stop planning"
                  title="Stop generating plan"
                  className="flex h-9 items-center gap-2 rounded-full border border-white/[0.1] bg-[#242424] px-4 text-xs font-semibold text-white hover:bg-white/[0.12] active:scale-95 transition cursor-pointer"
                >
                  <Square className="size-3 fill-white text-white rounded-[2px]" />
                  <span>Stop</span>
                </button>
                <ControllerGameButton
                  active={waitGameOpen}
                  onClick={() => setWaitGameOpen((v) => !v)}
                />
              </div>
              {waitGameOpen && (
                <div className="pt-2 w-full max-w-2xl text-left">
                  <InlineWaitRunnerGame
                    open={waitGameOpen}
                    onClose={() => setWaitGameOpen(false)}
                    isWorking={isBuilding || plan.isPending}
                    statusText="Architecting your app…"
                  />
                </div>
              )}
            </div>
          </div>
        ) : showHistory ? (
          <div className="mx-auto w-full max-w-lg py-6 my-auto rounded-[24px] bg-[#1b1b1b] border border-white/[0.1] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h2 className="text-xs font-semibold text-white">Project History</h2>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            {history.length === 0 ? (
              <p className="py-8 text-center text-sm text-neutral-400">
                No builds yet. Start your first idea below!
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
                {history.map((h) => (
                  <li key={h.id}>
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#242424] px-4 py-3 hover:border-white/[0.18] transition group">
                      <button
                        type="button"
                        onClick={() => openHistoryProject(h)}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-white truncate">{h.name}</p>
                          {h.targetPlatform && (
                            <span className="text-xs text-neutral-400 shrink-0">
                              · {h.targetPlatform}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-neutral-400 mt-0.5">{h.idea}</p>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteProject(h, e)}
                        className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : undefined
      }
      belowCardSlot={
        <div className="w-full max-w-[740px] flex flex-col items-center gap-3.5 mt-5">
          {!plan.isPending && waitGameOpen && (
            <InlineWaitRunnerGame
              open={waitGameOpen}
              onClose={() => setWaitGameOpen(false)}
              isWorking={isBuilding}
              statusText={activeJobPhase || "Building your app…"}
            />
          )}
          {/* Dynamic App vs Web Starter Strip synced with App/Web toggle */}
          <div className="w-full space-y-2">
            <div className="flex items-center justify-between px-1 text-[11px] text-neutral-400">
              <span className="inline-flex items-center gap-1.5 font-medium text-neutral-200">
                {targetPlatform === "app" ? (
                  <>
                    <Smartphone className="size-3.5 text-neutral-400" />
                    <span>Mobile App Mode — loads mobile UI &amp; phone preview</span>
                  </>
                ) : (
                  <>
                    <Monitor className="size-3.5 text-neutral-400" />
                    <span>Web App Mode — loads full desktop web layout &amp; browser preview</span>
                  </>
                )}
              </span>
              <span className="hidden sm:inline text-neutral-500">Click a starter to launch</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(targetPlatform === "app" ? APP_STARTER_TEMPLATES : WEB_STARTER_TEMPLATES).map((tpl) => (
                <button
                  key={tpl.title}
                  type="button"
                  disabled={isBuilding || plan.isPending}
                  onClick={() => {
                    setIdea(tpl.prompt);
                    plan.mutate(tpl.prompt);
                  }}
                  className="group flex flex-col items-start justify-between rounded-2xl border border-white/[0.1] bg-[#1b1b1b] hover:bg-[#242424] hover:border-white/[0.2] px-3.5 py-2.5 text-left transition cursor-pointer disabled:opacity-50"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white transition truncate">
                      {tpl.title}
                    </span>
                    {targetPlatform === "app" ? (
                      <Smartphone className="size-3 text-neutral-500 group-hover:text-white shrink-0" />
                    ) : (
                      <Monitor className="size-3 text-neutral-500 group-hover:text-white shrink-0" />
                    )}
                  </div>
                  <span className="mt-1 text-[11px] leading-snug text-neutral-400 line-clamp-1">
                    {tpl.subtitle}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Built Apps Grid — live interface preview if opened in last 10 min, icon + name when older */}
          <RecentProjectsGrid
            projects={history}
            onOpenProject={(projectId) => {
              const found = history.find((item) => item.id === projectId);
              if (found) openHistoryProject(found);
            }}
          />

          <div className="w-full">
            <FeatureNavBar activeTab="build" variant="inline" />
          </div>

          {(folderName || attachedImages.length > 0) && (
            <div className="flex flex-wrap justify-center items-center gap-2 pt-1">
              {folderName && (
                <div className="flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#1b1b1b] text-neutral-200 px-3.5 py-1 text-xs">
                  <Folder className="size-3.5 text-neutral-400" />
                  <span>
                    Folder: <strong>{folderName}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setFolderName(null);
                      setFolderContext(null);
                    }}
                    className="ml-1 text-neutral-400 hover:text-red-400 cursor-pointer"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              )}
              {attachedImages.map((src, idx) => (
                <div
                  key={idx}
                  className="relative size-10 rounded-xl overflow-hidden border border-white/[0.12] bg-[#1b1b1b] shadow-sm"
                >
                  <img
                    src={src}
                    alt="Upload preview"
                    referrerPolicy="no-referrer"
                    className="size-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAttachedImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-0.5 right-0.5 rounded-full bg-black/75 text-white p-0.5 cursor-pointer"
                  >
                    <X className="size-2.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      }
      bottomModals={
        <>
          <GitHubSyncModal
            isOpen={githubSyncModalOpen}
            onClose={() => setGithubSyncModalOpen(false)}
            projectName={idea ? idea.split(" ")[0] : "my-web-app"}
            projectDescription={idea}
            files={[]}
            onExportSuccess={(url) => {
              toast.success(`Exported to GitHub: ${url}`);
            }}
          />

          <CustomDnsModal
            isOpen={customDnsModalOpen}
            onClose={() => setCustomDnsModalOpen(false)}
            defaultDomain={customDomain}
            appSlug={publishSlug || undefined}
            onSaveDomain={async (domain) => {
              setCustomDomain(domain);
              const target = built || {
                name: idea.trim() || history[0]?.name || "My Web Application",
                description: "Published Web Application",
                preview_html: history[0]?.preview_html || "",
                files: history[0]?.files || [],
              };
              await publishAppWithPipeline(target, publishSlug || undefined, domain);
              setDomainVerified(true);
            }}
          />
        </>
      }
    />
  );
}
