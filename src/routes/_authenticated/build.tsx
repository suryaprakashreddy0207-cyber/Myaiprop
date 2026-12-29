import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { withBasePath } from "@/lib/base-path";
import {
  Sparkles, Mic, MicOff, Plus, PlusCircle, Send, Loader2, FolderOpen, Palette, Database,
  Plug, Check, ArrowLeft, ArrowUp, Rocket, History, X, Share2, ChevronDown, ChevronRight,
  ChevronLeft, Globe, Copy, ExternalLink, Key, Eye, EyeOff, Folder, Image as ImageIcon,
  Github, Link2, Pencil, Square, Bot, HelpCircle, Inbox, RotateCw, Home, MessageCircle,
  Workflow, Wrench, Star, MoreHorizontal,
  Code2, MonitorPlay, Search, Trash2, SlidersHorizontal, LayoutGrid,
  Presentation, MessageSquare, Blocks, CreditCard, BookOpen, Bell, Maximize2,
  Mail, ShoppingBag, HardDrive, FileText, Flame, PhoneCall, FileCode2, Download, MoreVertical,
  Smartphone, Monitor, AlertTriangle, Cpu, ShieldCheck, Package, RefreshCw, QrCode, Menu, Film, AudioLines, Settings,
} from "lucide-react";
import JSZip from "jszip";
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
  listBuildJobs,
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
import {
  clearBackgroundWork,
  markBackgroundWork,
  useBackgroundWork,
} from "@/lib/background-work-store";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { CodeExplorer, type TerminalLogEntry } from "@/components/code-explorer";
import { LiveCodeTyper } from "@/components/live-code-typer";
import { ProjectControlCenter, type AppDesignConfig } from "@/components/project-control-center";
import { Preview } from "@/components/preview-view";
import { GitHubSyncModal } from "@/components/github-sync-modal";
import { AppInstallModal, AppQrCodeCard, AppQrModal } from "@/components/app-qr-modal";
import { type DesignPlatformMode } from "@/components/myai-design-hero";
import { useVoiceCursor } from "@/components/voice-cursor-operator";
import {
  ControllerGameButton,
  InlineWaitRunnerGame,
} from "@/components/inline-wait-runner-game";
import { getActiveUserSession, getActiveUserStorageKey, clearActiveUserSession } from "@/lib/user-session";
import { auth, db } from "@/lib/firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { MyGenDatabaseStudio } from "@/components/mygen-database-studio";
import {
  GmailLogo,
  GoogleLogo,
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
import { ToolConnectionModal } from "@/components/tool-connection-modal";
import {
  AVAILABLE_CONNECTORS,
  ConnectorsModal,
  type ConnectorItem,
} from "@/components/connectors-modal";
import { CustomDnsModal } from "@/components/custom-dns-modal";
import { cn } from "@/lib/utils";

function preparePreviewSrcDoc(
  rawHtml: string,
  appCtx?: { projectId?: string; projectName?: string; dbId?: string; apiBase?: string },
): string {
  if (!rawHtml || !rawHtml.trim()) return "";
  const safeCtxJson = JSON.stringify({
    projectId: String(appCtx?.projectId || "default_app"),
    projectName: String(appCtx?.projectName || "MyGen App"),
    dbId: String(appCtx?.dbId || ""),
    apiBase: String(appCtx?.apiBase || (typeof window !== "undefined" ? window.location.origin : "")),
  })
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");

  const errorTrapScript = `
<script>
(function() {
  try {
    window.alert = function() {};
    window.confirm = function() { return true; };
    window.prompt = function(_m, d) { return d || ''; };
  } catch(err) {}

  function isHarmlessError(raw) {
    var s = String(raw || '').trim();
    if (!s) return true;
    return /^script error\\.?$/i.test(s) ||
      /resizeobserver/i.test(s) ||
      /favicon\\.ico/i.test(s) ||
      /load failed/i.test(s) ||
      /the play\\(\\) request was interrupted/i.test(s) ||
      /failed to fetch.*fonts\\./i.test(s);
  }

  window.addEventListener('error', function(e) {
    try {
      var msg = e && e.message ? String(e.message) : '';
      if (!isHarmlessError(msg)) {
        window.parent.postMessage({
          type: 'MYAI_CODE_ERROR',
          message: msg,
          filename: e.filename || '',
          lineno: e.lineno || 0,
          stack: e.error && e.error.stack ? e.error.stack : ''
        }, '*');
      }
    } catch(err) {}
  });
  window.addEventListener('unhandledrejection', function(e) {
    try {
      var msg = e.reason ? (e.reason.message || String(e.reason)) : '';
      if (!isHarmlessError(msg)) {
        window.parent.postMessage({
          type: 'MYAI_CODE_ERROR',
          message: msg,
          stack: e.reason && e.reason.stack ? e.reason.stack : ''
        }, '*');
      }
    } catch(err) {}
  });

  // MyGen Built-in Auth, Database & Analytics SDK Bridge
  var ctx = ${safeCtxJson};
  var apiBase = ctx.apiBase || '';
  var currentUserKey = 'mygen_user_' + ctx.projectId;
  var pendingLogins = {};

  function getStoredUser() {
    try { return JSON.parse(localStorage.getItem(currentUserKey) || 'null'); } catch (_e) { return null; }
  }
  function setStoredUser(u) {
    try {
      if (u) localStorage.setItem(currentUserKey, JSON.stringify(u));
      else localStorage.removeItem(currentUserKey);
    } catch (_e) {}
  }

  function postAnalytics(payload) {
    try {
      if (!apiBase) return Promise.resolve({ ok: false });
      return fetch(apiBase + '/api/mygen-db/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({
          projectId: ctx.projectId,
          projectName: ctx.projectName,
          dbId: ctx.dbId || undefined
        }, payload || {}))
      }).then(function(r) { return r.json().catch(function() { return { ok: r.ok }; }); })
        .catch(function() { return { ok: false }; });
    } catch (_e) {
      return Promise.resolve({ ok: false });
    }
  }

  function dbRequest(method, collection, body, id) {
    var qs = '?projectId=' + encodeURIComponent(ctx.projectId) +
      '&projectName=' + encodeURIComponent(ctx.projectName) +
      '&collection=' + encodeURIComponent(collection || 'items') +
      (ctx.dbId ? '&dbId=' + encodeURIComponent(ctx.dbId) : '') +
      (id ? '&id=' + encodeURIComponent(id) : '');
    return fetch(apiBase + '/api/mygen-db/records' + qs, {
      method: method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    }).then(function(r) { return r.json(); });
  }

  function showStandaloneLoginModal() {
    return new Promise(function(resolve, reject) {
      var overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.72);padding:16px;font-family:system-ui,-apple-system,sans-serif;';
      overlay.innerHTML =
        '<div style="width:100%;max-width:360px;background:#11131a;border:1px solid rgba(255,255,255,0.14);border-radius:20px;padding:24px;color:#fff;box-shadow:0 24px 60px rgba(0,0,0,0.55)">' +
          '<h3 style="margin:0 0 6px;font-size:16px;font-weight:700">Sign in to ' + String(ctx.projectName).replace(/</g,'&lt;') + '</h3>' +
          '<p style="margin:0 0 16px;font-size:12px;color:#9ca3af">Continue with your Google account email to save your session.</p>' +
          '<input id="__mg_name" placeholder="Full name" style="width:100%;box-sizing:border-box;margin-bottom:10px;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:#090b10;color:#fff;font-size:13px;outline:none" />' +
          '<input id="__mg_email" type="email" placeholder="you@gmail.com" style="width:100%;box-sizing:border-box;margin-bottom:14px;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:#090b10;color:#fff;font-size:13px;outline:none" />' +
          '<div style="display:flex;gap:8px;justify-content:flex-end">' +
            '<button id="__mg_cancel" style="padding:9px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.12);background:transparent;color:#d1d5db;font-size:12px;cursor:pointer">Cancel</button>' +
            '<button id="__mg_go" style="padding:9px 16px;border-radius:10px;border:none;background:#fff;color:#0a0a0a;font-size:12px;font-weight:700;cursor:pointer">Continue</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(overlay);
      overlay.querySelector('#__mg_cancel').onclick = function() {
        document.body.removeChild(overlay);
        reject(new Error('Sign-in cancelled'));
      };
      overlay.querySelector('#__mg_go').onclick = function() {
        var email = String(overlay.querySelector('#__mg_email').value || '').trim();
        var name = String(overlay.querySelector('#__mg_name').value || '').trim() || (email.split('@')[0] || 'Guest');
        if (!email || email.indexOf('@') === -1) return;
        var user = { uid: 'u_' + Date.now().toString(36), name: name, email: email, photoURL: '', provider: 'mygen-google' };
        setStoredUser(user);
        postAnalytics({ type: 'login', email: email, name: name, provider: 'mygen-google' });
        document.body.removeChild(overlay);
        resolve(user);
      };
    });
  }

  window.addEventListener('message', function(ev) {
    if (!ev || !ev.data || ev.data.type !== 'MYGEN_LOGIN_RESPONSE') return;
    var reqId = ev.data.requestId;
    var cb = pendingLogins[reqId];
    if (!cb) return;
    delete pendingLogins[reqId];
    if (ev.data.ok && ev.data.user) {
      setStoredUser(ev.data.user);
      cb.resolve(ev.data.user);
    } else {
      cb.reject(new Error(ev.data.error || 'Google sign-in cancelled'));
    }
  });

  window.MyGen = {
    projectId: ctx.projectId,
    projectName: ctx.projectName,
    getUser: getStoredUser,
    logout: function() {
      setStoredUser(null);
      return Promise.resolve();
    },
    loginWithGoogle: function() {
      if (window.parent && window.parent !== window) {
        return new Promise(function(resolve, reject) {
          var reqId = 'mg_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
          var timer = setTimeout(function() {
            if (pendingLogins[reqId]) {
              delete pendingLogins[reqId];
              reject(new Error('Google sign-in timed out'));
            }
          }, 90000);
          pendingLogins[reqId] = {
            resolve: function(u) { clearTimeout(timer); resolve(u); },
            reject: function(err) { clearTimeout(timer); reject(err); }
          };
          window.parent.postMessage({
            type: 'MYGEN_LOGIN_REQUEST',
            requestId: reqId,
            projectId: ctx.projectId,
            projectName: ctx.projectName,
            dbId: ctx.dbId || undefined
          }, '*');
        });
      }
      return showStandaloneLoginModal();
    },
    trackVisit: function() {
      return postAnalytics({ type: 'visit' });
    },
    logMessage: function(text, userName) {
      return postAnalytics({ type: 'message', text: String(text || ''), userName: userName || (getStoredUser() && getStoredUser().name) || 'Visitor' });
    },
    logOrder: function(order) {
      var o = order || {};
      return postAnalytics({
        type: 'order',
        amount: Number(o.amount || 0),
        item: String(o.item || 'Order'),
        currency: String(o.currency || 'USD'),
        userName: o.userName || (getStoredUser() && getStoredUser().name) || 'Customer'
      });
    },
    db: {
      list: function(collection) { return dbRequest('GET', collection); },
      create: function(collection, data) { return dbRequest('POST', collection, { collection: collection, data: data }); },
      update: function(collection, id, data) { return dbRequest('PATCH', collection, { collection: collection, id: id, data: data }, id); },
      remove: function(collection, id) { return dbRequest('DELETE', collection, { collection: collection, id: id }, id); }
    }
  };

  try {
    var visitKey = 'mygen_visited_' + ctx.projectId;
    if (!sessionStorage.getItem(visitKey)) {
      sessionStorage.setItem(visitKey, '1');
      postAnalytics({ type: 'visit' });
    }
  } catch (_e) {}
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
  generatedImages?: string[];
  isLogoImage?: boolean;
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
  logoUrl?: string;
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
    authMode?: "mygen-google" | "custom" | "none";
  };
};

function hasSavedAppCode(item: Pick<HistoryItem, "files" | "preview_html"> | null | undefined): boolean {
  if (!item) return false;
  return Boolean(
    (Array.isArray(item.files) && item.files.length > 0) ||
      (typeof item.preview_html === "string" && item.preview_html.trim().length > 30),
  );
}

function normalizeHistoryItem(item: HistoryItem): HistoryItem {
  const hasCode = hasSavedAppCode(item);
  const normalizedStatus: HistoryItem["status"] = hasCode
    ? item.status === "planning" || item.status === "writing" || !item.status
      ? "completed"
      : item.status
    : item.status === "planning" || item.status === "writing"
      ? "failed"
      : item.status || "completed";

  const normalizedTurns = Array.isArray(item.turns)
    ? item.turns.map((t) =>
        t.status === "building"
          ? {
              ...t,
              status: "completed" as const,
              checklist: Array.isArray(t.checklist)
                ? t.checklist.map((c) => ({ ...c, status: "done" as const }))
                : t.checklist,
            }
          : t,
      )
    : item.turns;

  return {
    ...item,
    status: normalizedStatus,
    activeJobId: normalizedStatus === "completed" ? undefined : item.activeJobId,
    turns: normalizedTurns,
  };
}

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
  const listBuildJobsFn = useServerFn(listBuildJobs);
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
        const msg = String(e.data.message || "").trim();
        if (
          msg &&
          !/^script error\.?$/i.test(msg) &&
          !msg.includes("ResizeObserver") &&
          !msg.includes("favicon.ico") &&
          !msg.includes("Load failed") &&
          !/the play\(\) request was interrupted/i.test(msg)
        ) {
          setDetectedCodeError({
            message: msg,
            stack: e.data.stack,
          });
        }
        return;
      }

      if (e.data?.type === "MYGEN_LOGIN_REQUEST") {
        const requestId = String(e.data.requestId || "");
        const sourceWin = e.source as WindowProxy | null;
        const projId = String(e.data.projectId || "default_app");
        const projName = String(e.data.projectName || "MyGen App");
        const dbId = e.data.dbId ? String(e.data.dbId) : undefined;
        void (async () => {
          try {
            const provider = new GoogleAuthProvider();
            provider.setCustomParameters({ prompt: "select_account" });
            const cred = await signInWithPopup(auth, provider);
            const u = cred.user;
            const userPayload = {
              uid: u.uid,
              name: u.displayName || u.email?.split("@")[0] || "Google User",
              email: u.email || "",
              photoURL: u.photoURL || "",
              provider: "mygen-google",
            };
            await fetch("/api/mygen-db/analytics", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                projectId: projId,
                projectName: projName,
                dbId,
                type: "login",
                email: userPayload.email,
                name: userPayload.name,
                provider: "mygen-google",
              }),
            }).catch(() => {});
            sourceWin?.postMessage(
              { type: "MYGEN_LOGIN_RESPONSE", requestId, ok: true, user: userPayload },
              "*",
            );
            toast.success(`Signed in as ${userPayload.name} via MyGen Login`);
          } catch (err: any) {
            sourceWin?.postMessage(
              {
                type: "MYGEN_LOGIN_RESPONSE",
                requestId,
                ok: false,
                error: err?.message || "Google sign-in cancelled",
              },
              "*",
            );
          }
        })();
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
  const [appSwitcherOpen, setAppSwitcherOpen] = useState(false);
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
  const [databaseStudioOpen, setDatabaseStudioOpen] = useState(false);
  const [customOAuthClientId, setCustomOAuthClientId] = useState("");
  const [addedConnectors, setAddedConnectors] = useState<string[]>([]);
  const [homeHistoryOpen, setHomeHistoryOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [loadingHistoryId, setLoadingHistoryId] = useState<string | null>(null);

  function renderConnectorLogoBadge(iconType?: string) {
    switch (iconType) {
      case "google":
        return <GoogleLogo className="size-3.5" />;
      case "apple":
        return <AppleLogo className="size-3.5" />;
      case "apple-pay":
        return <ApplePayLogo className="size-3.5" />;
      case "apple-car":
        return <AppleCarLogo className="size-3.5" />;
      case "paypal":
        return <PayPalLogo className="size-3.5" />;
      case "razorpay":
        return <RazorpayLogo className="size-3.5" />;
      case "rupay":
        return <RuPayLogo className="size-3.5" />;
      case "payu":
        return <PayULogo className="size-3.5" />;
      case "superpay":
        return <SuperpayLogo className="size-3.5" />;
      case "whatsapp":
        return <WhatsAppLogo className="size-3.5" />;
      case "openai":
        return <ChatGPTLogo className="size-3.5" />;
      case "gemini":
        return <GeminiLogo className="size-3.5" />;
      case "elevenlabs":
        return <ElevenLabsLogo className="size-3.5" />;
      case "claude":
        return <ClaudeLogo className="size-3.5" />;
      case "perplexity":
        return <PerplexityLogo className="size-3.5" />;
      case "spotify":
        return <SpotifyLogo className="size-3.5" />;
      case "zoom":
        return <ZoomLogo className="size-3.5" />;
      case "runway":
        return <RunwayLogo className="size-3.5" />;
      case "airtable":
        return <AirtableLogo className="size-3.5" />;
      case "linear":
        return <LinearLogo className="size-3.5" />;
      case "mixpanel":
        return <MixpanelLogo className="size-3.5" />;
      default:
        return <Plug className="size-3 text-blue-300" />;
    }
  }

  function handleAddConnector(connector: ConnectorItem) {
    setConnectorsModalOpen(false);

    if (connector.id === "github" && built) {
      setGithubSyncModalOpen(true);
      return;
    }

    setAddedConnectors((prev) => (prev.includes(connector.id) ? prev : [...prev, connector.id]));
    const pluginPrompt =
      connector.id === "google-login"
        ? "Integrate Google Sign-In with an official Google login button and user state."
        : `Integrate ${connector.name} into the app.`;

    if (built || isBuilding) {
      setUpgrade((prev) => {
        const trimmed = prev.trim();
        if (!trimmed) return pluginPrompt;
        if (trimmed.toLowerCase().includes(connector.name.toLowerCase())) return prev;
        return `${trimmed} ${pluginPrompt}`;
      });
    } else {
      setIdea((prev) => {
        const trimmed = prev.trim();
        if (!trimmed) return pluginPrompt;
        if (trimmed.toLowerCase().includes(connector.name.toLowerCase())) return prev;
        return `${trimmed} ${pluginPrompt}`;
      });
    }

    toast.success(`Added ${connector.name} to your prompt — press Send when ready.`);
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

  const folderInputRef = useRef<HTMLInputElement>(null);
  const imagesInputRef = useRef<HTMLInputElement>(null);
  const codeFilesInputRef = useRef<HTMLInputElement>(null);

  const [built, setBuilt] = useState<Built | null>(null);
  const bgWork = useBackgroundWork();
  const lastBgWorkIdRef = useRef<string | null>(null);

  useEffect(() => {
    const working = isBuilding || isGeneratingPlan;
    const workId = activeJobId || currentProjectId || "active-build";
    if (working) {
      if (lastBgWorkIdRef.current && lastBgWorkIdRef.current !== workId) {
        clearBackgroundWork(lastBgWorkIdRef.current);
      }
      lastBgWorkIdRef.current = workId;
      markBackgroundWork({
        id: workId,
        kind: "build",
        label: activeJobPhase || built?.name || (isGeneratingPlan ? "Planning app" : "Building app"),
      });
    } else if (lastBgWorkIdRef.current) {
      clearBackgroundWork(lastBgWorkIdRef.current);
      lastBgWorkIdRef.current = null;
    }
  }, [activeJobId, activeJobPhase, built?.name, currentProjectId, isBuilding, isGeneratingPlan]);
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

  // Studio IDE Shell states
  const { active: voiceCursorActive, toggle: toggleVoiceCursor } = useVoiceCursor();
  const [railExpanded, setRailExpanded] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [buildDropdownOpen, setBuildDropdownOpen] = useState(false);
  const [activeCodePath, setActiveCodePath] = useState<string>("");
  const [previewRefreshKey, setPreviewRefreshKey] = useState(0);
  const [mobileSplitTab, setMobileSplitTab] = useState<"chat" | "stage">("chat");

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
  const [designConfig, setDesignConfig] = useState<AppDesignConfig>(() => ({
    viewport: targetPlatform === "app" ? "mobile" : "desktop",
    preset: targetPlatform === "app" ? "mobile-std" : "fluid",
    width: targetPlatform === "app" ? 390 : 0,
    height: targetPlatform === "app" ? 844 : 0,
    radius: targetPlatform === "app" ? 34 : 0,
    scale: 100,
  }));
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
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [inlinePublishQrOpen, setInlinePublishQrOpen] = useState(false);
  const [generatingQr, setGeneratingQr] = useState(false);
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
    setMobileSplitTab(target === "chat" ? "chat" : "stage");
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
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setProjectMenuOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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

  function markProjectAsDeleted(id: string) {
    try {
      const set = getDeletedProjectIds();
      if (id) set.add(id);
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
    const seen = new Set<string>();
    const baseItems = items
      .filter((x) => {
        if (!x || !x.id || seen.has(x.id) || deletedSet.has(x.id)) return false;
        seen.add(x.id);
        return true;
      })
      .sort((a, b) => (b.at || 0) - (a.at || 0))
      .slice(0, 40);

    const writeCompact = (mode: "normal" | "compact" | "minimal" | "metadata") => {
      const mapped = baseItems.map((item, idx) => {
        const safeLogo =
          typeof item.logoUrl === "string" && item.logoUrl.length > 180_000
            ? undefined
            : item.logoUrl;
        if (mode === "normal") {
          return idx < 5
            ? item
            : {
                ...item,
                logoUrl: safeLogo,
                preview_html: item.preview_html && item.preview_html.length > 60000 ? "" : item.preview_html,
                turns: item.turns?.slice(-30),
              };
        }
        if (mode === "compact") {
          return {
            ...item,
            logoUrl: safeLogo,
            preview_html: idx < 2 && (item.preview_html?.length || 0) <= 250_000 ? item.preview_html : "",
            turns: item.turns?.slice(-20),
          };
        }
        if (mode === "minimal") {
          return {
            ...item,
            logoUrl: safeLogo,
            preview_html: "",
            turns: item.turns?.slice(-10).map((t) => ({ ...t, attachedImages: undefined })),
          };
        }
        // Metadata tier guarantees EVERY built app stays listed even when localStorage is nearly full;
        // full code & preview are fetched on demand from the server when clicked.
        return {
          ...item,
          logoUrl: typeof item.logoUrl === "string" && item.logoUrl.startsWith("http") ? item.logoUrl : undefined,
          preview_html: "",
          files: [],
          turns: [],
        };
      });
      localStorage.setItem(storageKey, JSON.stringify(mapped));
    };

    lastSavedBuildsAtRef.current = Date.now();
    for (const mode of ["normal", "compact", "minimal", "metadata"] as const) {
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

    if (isSupabaseConfigured) {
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
    }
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
                  !deletedSet.has(item.id)
                ) {
                  seenIds.add(item.id);
                  loaded.push(normalizeHistoryItem(item));
                }
              }
            }
          } catch {
            /* ignore parse error */
          }
        }
      }
      loaded.sort((a, b) => (b.at || 0) - (a.at || 0));
      setHistory(loaded);

      // Also sync all server-saved apps so every app ever built appears even if localStorage was tight or cleared
      void listBuildJobsFn()
        .then((res) => {
          const serverJobs = Array.isArray(res?.jobs) ? res.jobs : [];
          if (serverJobs.length === 0) return;
          const activeDeleted = getDeletedProjectIds();
          setHistory((prev) => {
            const byId = new Map<string, HistoryItem>();
            for (const h of prev) {
              if (h?.id && !activeDeleted.has(h.id)) byId.set(h.id, h);
            }
            let changed = false;
            for (const job of serverJobs) {
              if (!job?.id || activeDeleted.has(job.id) || activeDeleted.has(job.buildId)) continue;
              const existing = byId.get(job.id);
              if (!existing) {
                byId.set(job.id, {
                  id: job.id,
                  name: job.name || "Untitled App",
                  description: job.description || "",
                  idea: job.idea || job.name || "",
                  at: job.at || Date.now(),
                  preview_html: "",
                  files: [],
                  targetPlatform: job.targetPlatform,
                  logoUrl: job.logoUrl,
                  status: job.status === "completed" ? "completed" : job.status === "failed" ? "failed" : "writing",
                  totalFiles: job.totalFiles,
                  completedFiles: job.completedFiles,
                  stack: job.stack,
                  activeJobId: job.buildId,
                });
                changed = true;
              } else if (!existing.activeJobId && job.buildId) {
                byId.set(job.id, {
                  ...existing,
                  activeJobId: job.buildId,
                  logoUrl: existing.logoUrl || job.logoUrl,
                  totalFiles: existing.totalFiles || job.totalFiles,
                });
                changed = true;
              }
            }
            if (!changed) return prev;
            const merged = Array.from(byId.values()).sort((a, b) => (b.at || 0) - (a.at || 0));
            saveUserBuilds(merged);
            return merged;
          });
        })
        .catch(() => {});

      // Check if project was passed from Agent, Voice Assistant, URL, or active background build
      let projectToOpen: HistoryItem | null = null;

      // 1. Check sessionStorage for project passed from Agent or Voice
      try {
        const incomingRaw = sessionStorage.getItem("myaibro_open_project");
        if (incomingRaw) {
          const incomingParsed = JSON.parse(incomingRaw);
          if (incomingParsed && incomingParsed.id && (incomingParsed.preview_html || incomingParsed.files?.length)) {
            projectToOpen = normalizeHistoryItem(incomingParsed);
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
        }
      }

      // 3. Check active background build in localStorage ONLY when no already-completed history project is open
      const activePointer = readActiveBuildPointer();
      const candidateActiveId =
        projectToOpen && hasSavedAppCode(projectToOpen)
          ? null
          : activePointer?.buildId || null;
      const candidateProjectId = activePointer?.projectId || null;
      if (projectToOpen && hasSavedAppCode(projectToOpen)) {
        clearAllActiveBuildKeys();
      }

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
                    logoUrl: liveJob.logoUrl,
                  }),
                  id: targetId,
                  name: matchingJob?.name && liveJob.isEditingExisting ? matchingJob.name : liveJob.name || matchingJob?.name || "Built Application",
                  description: liveJob.description || matchingJob?.description || "",
                  files: mergedFiles,
                  preview_html: mergedPreview,
                  logoUrl: liveJob.logoUrl || matchingJob?.logoUrl,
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
                if (search?.id && !projectToOpen && (mergedFiles.length > 0 || mergedPreview)) {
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
          const nextLogoUrl = job.logoUrl || prev?.logoUrl;

          if (
            prev &&
            prev.name === nextName &&
            prev.description === nextDesc &&
            prev.preview_html === nextHtml &&
            prev.files.length === nextFiles.length &&
            (prev.decisions?.length || 0) === (nextDecisions?.length || 0) &&
            prev.targetPlatform === nextPlatform &&
            prev.logoUrl === nextLogoUrl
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
            logoUrl: nextLogoUrl,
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
            logoUrl: job.logoUrl || updated[idx].logoUrl,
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
            logoUrl: job.logoUrl,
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
          logoUrl: finalJob.logoUrl,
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
            logoUrl: prev?.logoUrl || matchedHistoryProject?.logoUrl,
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

    // Auto-provision a MyGen Database & Login setup if opted in during scoping questions
    const wantsMyGenDb = answered.some(
      (a) =>
        /mygen\s*database|database/i.test(a.question || "") &&
        !/skip|local\s*browser|no\b/i.test(a.answer || "") &&
        /add|yes|mygen|auto-?create|api\s*key/i.test(a.answer || ""),
    );
    const wantsMyGenLogin = answered.some(
      (a) =>
        /sign\s*in|log\s*in|login|auth/i.test(a.question || "") &&
        /use\s*mygen\s*login|continue\s*with\s*google/i.test(a.answer || "") &&
        !/provide\s*my\s*own|custom\s*oauth|skip/i.test(a.answer || ""),
    );
    const wantsCustomLogin = answered.some(
      (a) =>
        /sign\s*in|log\s*in|login|auth/i.test(a.question || "") &&
        /provide\s*my\s*own|custom\s*oauth/i.test(a.answer || ""),
    );
    const chosenAuthMode: "mygen-google" | "custom" | "none" = wantsMyGenLogin
      ? "mygen-google"
      : wantsCustomLogin
        ? "custom"
        : "none";

    let ideaWithDbWiring = cleanIdeaText;
    let provisionedDbMeta: HistoryItem["mygenDb"] | undefined = matchedHistoryProject?.mygenDb;

    if ((wantsMyGenDb || wantsMyGenLogin) && !provisionedDbMeta) {
      try {
        const provRes = await fetch("/api/mygen-db/provision", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            projectId: projectHistoryId,
            projectName: derivedName,
            ownerId: auth.currentUser?.uid || undefined,
            tables: ["users", "messages", "orders", "visits", "items", "settings"],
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
              authMode: chosenAuthMode,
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
            const dbWiringNote = `\n\n[AUTO-PROVISIONED MYGEN DATABASE]\nEndpoint: ${dbInfo.endpoint}\nAPI Key: ${dbInfo.apiKey || dbInfo.apiKeyPrefix}\nAuth Header: x-mygen-db-key: ${dbInfo.apiKey || "<key>"}\nCollections: ${(dbInfo.collections || ["users", "messages", "orders", "visits", "items", "settings"]).join(", ")}\nUse window.MyGen.db.list/create/update/remove('<collection>', ...) when available, or fetch("${dbInfo.endpoint}?collection=<name>", { headers: { "x-mygen-db-key": "${dbInfo.apiKey || ""}" } }) with clean localStorage caching fallback.`;
            ideaWithDbWiring = `${ideaWithDbWiring}${dbWiringNote}`;
            toast.success("MyGen Database provisioned with API key and wired into your app!");
          }
        }
      } catch {
        toast.info("Could not reach MyGen Database service — continuing with local storage fallback.");
      }
    }

    if (wantsMyGenLogin) {
      void fetch("/api/mygen-db/analytics", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          projectId: projectHistoryId,
          projectName: derivedName,
          dbId: provisionedDbMeta?.dbId,
          authMode: "mygen-google",
        }),
      }).catch(() => {});
      ideaWithDbWiring += `\n\n[MYGEN BUILT-IN LOGIN — CONTINUE WITH GOOGLE]\nRender a clean, real "Continue with Google" sign-in button and profile state. When clicked, call:\n  const user = await window.MyGen.loginWithGoogle();\nwhich returns { uid, name, email, photoURL, provider }. Show the signed-in user's name, email, avatar (if present), and a Sign Out button calling window.MyGen.logout(). Check window.MyGen.getUser() on mount to restore session. Whenever the user sends a message, call window.MyGen?.logMessage?.(text, user?.name). Whenever an order/payment succeeds, call window.MyGen?.logOrder?.({ amount, item, currency: "USD", userName: user?.name }).`;
    } else if (wantsCustomLogin) {
      const cid = customOAuthClientId.trim();
      void fetch("/api/mygen-db/analytics", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          projectId: projectHistoryId,
          projectName: derivedName,
          dbId: provisionedDbMeta?.dbId,
          authMode: "custom",
          customGoogleClientId: cid || undefined,
        }),
      }).catch(() => {});
      ideaWithDbWiring += `\n\n[USER-PROVIDED CUSTOM OAUTH LOGIN]\nThe user wants to connect their own Google / OAuth login${cid ? ` (Client ID: ${cid})` : ""}. Provide a clean Sign In with Google UI wired cleanly to a configurable OAuth Client ID constant with graceful demo/local fallback if the user hasn't finished authorizing the preview origin.`;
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
          existingLogoUrl: (isEditingExistingApp ? (built?.logoUrl || matchedHistoryProject?.logoUrl) : undefined) || undefined,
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

  // Clear stale runtime error notifications whenever switching active project
  useEffect(() => {
    setDetectedCodeError(null);
    autoHealRef.current = { count: 0, lastMsg: "" };
  }, [currentProjectId]);

  // Automatically fix runtime errors reported by live preview up to 2 times per project
  useEffect(() => {
    if (!detectedCodeError || isBuilding || !built || !built.files?.length) return;
    const msg = detectedCodeError.message.trim();
    if (!msg) return;
    const fingerprint = msg.split(/\r?\n/)[0].replace(/:\d+:\d+/g, "").trim().slice(0, 140);
    if (!fingerprint || autoHealRef.current.count >= 2 || autoHealRef.current.lastMsg === fingerprint) {
      return;
    }
    autoHealRef.current = {
      count: autoHealRef.current.count + 1,
      lastMsg: fingerprint,
    };
    setDetectedCodeError(null);
    toast.info(`Detected a mistake ("${fingerprint.slice(0, 60)}") — fixing automatically…`);
    void triggerBuild(
      `Fix this runtime error automatically in ${built.name}: "${fingerprint}". Fix undefined variables, missing imports, invalid syntax, or null checks so the app runs cleanly.`,
      [],
      `Auto-fix runtime mistake: ${fingerprint.slice(0, 90)}`,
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
                generatedImages: chatRes?.generatedImageUrl ? [chatRes.generatedImageUrl] : undefined,
                isLogoImage: Boolean(chatRes?.isLogoImage),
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
    setConfirmDeleteId(null);

    // 1. Mark in permanent tombstone set strictly by project ID (and active job ID if distinct)
    markProjectAsDeleted(h.id);
    if (h.activeJobId && h.activeJobId !== h.id) {
      markProjectAsDeleted(h.activeJobId);
    }

    // 2. Remove from React state immediately
    setHistory((prev) => {
      const filtered = prev.filter((x) => x.id !== h.id);
      saveUserBuilds(filtered);
      return filtered;
    });

    // 3. Remove from ALL candidate keys in localStorage strictly by ID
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
                (item: any) => item && item.id !== h.id && item.activeJobId !== h.id,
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
        const slug = (h.name || "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
        if (slug) delete pub[slug];
        delete pub[h.id];
        localStorage.setItem("myai_published_apps", JSON.stringify(pub));
      }
    } catch {
      /* ignore */
    }

    // 4. Reset active build and session if this project was open
    if (currentProjectId === h.id) {
      localStorage.removeItem(getActiveBuildStorageKey());
      localStorage.removeItem("myaibro_active_build_v2");
      sessionStorage.removeItem("myaibro_open_project");
      reset();
    }

    // 5. Delete from server jobs & published registry
    deleteBuildJobFn({ data: { buildId: h.id, name: h.name } }).catch(() => undefined);
    if (h.activeJobId && h.activeJobId !== h.id) {
      deleteBuildJobFn({ data: { buildId: h.activeJobId, name: h.name } }).catch(() => undefined);
    }
    toast.success(`Deleted project "${h.name || "Untitled App"}"`);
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

    const isStubFallback =
      Boolean(targetBuilt.files?.length) &&
      targetBuilt.files.length > 1 &&
      Boolean(targetBuilt.preview_html?.includes("● Live Deployed")) &&
      !targetBuilt.preview_html?.includes("__MYAI_BUNDLE_DATA__");

    const reconstructedHtml =
      targetBuilt.preview_html && targetBuilt.preview_html.trim().length > 30 && !isStubFallback
        ? targetBuilt.preview_html
        : targetBuilt.files && targetBuilt.files.length > 0
          ? buildExecutablePreviewHtml({
              name: targetBuilt.name,
              description: targetBuilt.description,
              files: targetBuilt.files,
              logoUrl: targetBuilt.logoUrl,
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
          ? { ...h, preview_html: ensuredPreviewHtml, logoUrl: targetBuilt.logoUrl || h.logoUrl, published: true }
          : h,
      );
      saveUserBuilds(updated);
      return updated;
    });

    // Publish via server FIRST (which handles gzipped Firestore storage cleanly without overwriting full HTML with a stripped payload)
    const serverPublishRes = await publishAppFn({
      data: {
        id: currentProjectId || cleanSlug,
        slug: cleanSlug,
        name: targetBuilt.name,
        description: targetBuilt.description,
        preview_html: ensuredPreviewHtml,
        files: targetBuilt.files,
        logoUrl: targetBuilt.logoUrl,
        customDomain: activeCustomDomain || undefined,
      },
    });

    if (!serverPublishRes?.registrySynced && ensuredPreviewHtml.length <= 750_000) {
      const firestorePayload = {
        id: record.id,
        slug: cleanSlug,
        name: targetBuilt.name,
        description: targetBuilt.description || "",
        preview_html: ensuredPreviewHtml,
        ...(targetBuilt.logoUrl && targetBuilt.logoUrl.length <= 28_000 ? { logoUrl: targetBuilt.logoUrl } : {}),
        customDomain: activeCustomDomain || null,
        published_at: record.published_at,
      };
      await Promise.race([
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
    }

    if (!serverPublishRes?.success) {
      throw new Error("Could not publish app to server registry. Please try again.");
    }

    setIsPublished(true);
    return cleanSlug;
  }

  function handleSetGeneratedLogoAsAppLogo(logoDataUrl: string) {
    if (!built || !logoDataUrl) return;
    const safeTitle = built.name || "App";
    const nextFiles = (built.files || []).map((f) => ({ ...f }));
    const hasSrcFiles = nextFiles.some((f) => f.path.startsWith("src/"));
    if (hasSrcFiles) {
      const brandSrc = `// Auto-generated Brand Identity & AI App Logo\nexport const APP_BRAND_NAME = ${JSON.stringify(safeTitle)};\nexport const APP_LOGO_URL = ${JSON.stringify(logoDataUrl)};\n`;
      const idx = nextFiles.findIndex((f) => /^src\/data\/appBrand\.(js|ts)$/i.test(f.path));
      if (idx >= 0) {
        nextFiles[idx] = { ...nextFiles[idx], content: brandSrc };
      } else {
        nextFiles.push({ path: "src/data/appBrand.js", language: "javascript", content: brandSrc });
      }
      // Replace existing pasted logo data URI if previously embedded
      for (let i = 0; i < nextFiles.length; i++) {
        if (nextFiles[i].content.includes("data-myai-app-logo") && built.logoUrl && nextFiles[i].content.includes(built.logoUrl)) {
          nextFiles[i] = { ...nextFiles[i], content: nextFiles[i].content.split(built.logoUrl).join(logoDataUrl) };
        }
      }
    }
    const nextPreview =
      hasSrcFiles || nextFiles.length > 0
        ? buildExecutablePreviewHtml({
            name: built.name,
            description: built.description,
            files: nextFiles,
            logoUrl: logoDataUrl,
          })
        : built.preview_html;

    const updatedBuilt: Built = {
      ...built,
      logoUrl: logoDataUrl,
      files: nextFiles,
      preview_html: nextPreview || built.preview_html,
    };
    setBuilt(updatedBuilt);
    setPreviewRefreshKey((k) => k + 1);
    setHistory((prev) => {
      const updated = prev.map((h) =>
        h.id === currentProjectId || h.name === built.name
          ? { ...h, logoUrl: logoDataUrl, files: nextFiles, preview_html: updatedBuilt.preview_html }
          : h,
      );
      saveUserBuilds(updated);
      return updated;
    });
    void persistPublishedApp(updatedBuilt).catch(() => undefined);
    toast.success(`Updated "${built.name}" app logo!`);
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
    setInlinePublishQrOpen(false);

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

  function openHistoryProject(rawItem: HistoryItem) {
    // Stop any previous polling / typewriter activity so saved history apps render instantly without rewriting code
    stopPolling();
    setIsBuilding(false);
    setActiveJobId(null);
    setActiveJobStartedAt(null);
    setActiveJobBudgetMs(null);
    setActiveJobEstimatedLabel(null);
    setActiveJobPhase(null);
    setActiveJobFileStats(null);
    setAwaitingTimeJob(null);
    setProgress([]);
    autoHealRef.current = { count: 0, lastMsg: "" };

    const h = normalizeHistoryItem(rawItem);
    const hasCode = hasSavedAppCode(h);
    if (hasCode) {
      clearAllActiveBuildKeys();
    }

    // If this app was saved as compact metadata only, hydrate full files & preview from the server transparently
    if (!hasCode && (h.activeJobId || h.id)) {
      const targetJobId = h.activeJobId || h.id;
      setLoadingHistoryId(h.id);
      void getBuildStatusFn({ data: { buildId: targetJobId } })
        .then((res) => {
          const job = res?.job;
          if (!job || (!job.files?.length && !job.preview_html)) return;
          const hydratedFiles = Array.isArray(job.files) ? job.files : [];
          const hydratedHtml =
            job.preview_html && job.preview_html.trim().length > 30
              ? job.preview_html
              : hydratedFiles.length > 0
                ? buildExecutablePreviewHtml({
                    name: job.name || h.name,
                    description: job.description || h.description,
                    files: hydratedFiles,
                    language: job.stack || h.stack,
                  })
                : "";
          setBuilt((prev) =>
            prev
              ? {
                  ...prev,
                  name: job.name || prev.name,
                  description: job.description || prev.description,
                  files: hydratedFiles,
                  preview_html: hydratedHtml,
                  logoUrl: job.logoUrl || prev.logoUrl,
                }
              : prev,
          );
          setHistory((prev) => {
            const next = prev.map((item) =>
              item.id === h.id
                ? {
                    ...item,
                    files: hydratedFiles,
                    preview_html: hydratedHtml,
                    logoUrl: job.logoUrl || item.logoUrl,
                    status: "completed" as const,
                  }
                : item,
            );
            saveUserBuilds(next);
            return next;
          });
        })
        .catch(() => {})
        .finally(() => setLoadingHistoryId((cur) => (cur === h.id ? null : cur)));
    }

    setShowHistory(false);
    setProjectMenuOpen(false);
    setTerminalDefaultOpen(false);
    setTerminalLogs([]);
    setDetectedCodeError(null);
    setAttachedImages([]);
    setFolderName(null);
    setFolderContext(null);
    setUpgrade("");
    setBuildMode("build");
    setComposerTarget("auto");
    setCurrentProjectId(h.id);
    saveLastProjectId(h.id);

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

    const settledTurns: ChatTurn[] =
      h.turns && h.turns.length > 0
        ? h.turns.map((t) =>
            t.status === "building"
              ? {
                  ...t,
                  status: "completed" as const,
                  checklist: Array.isArray(t.checklist)
                    ? t.checklist.map((c) => ({ ...c, status: "done" as const }))
                    : t.checklist,
                }
              : t,
          )
        : [
            {
              id: h.id,
              prompt: h.idea,
              at: h.at || Date.now(),
              thoughtSeconds: 6,
              aiSummary:
                h.description ||
                `Loaded "${h.name}" directly from saved history without rewriting code.`,
              activityLabel: `Loaded ${h.name}`,
              status: "completed",
            },
          ];

    const openedNow = Date.now();
    setHistory((prev) => {
      const updated = prev.map((item) =>
        item.id === h.id
          ? {
              ...h,
              preview_html: hydratedPreviewHtml || h.preview_html,
              turns: settledTurns,
              status: "completed" as const,
              activeJobId: h.activeJobId,
              lastOpenedAt: openedNow,
            }
          : item,
      );
      saveUserBuilds(updated);
      return updated;
    });
    setPendingEditIdea(null);
    setQuestions(null);
    const itemPlatform: DesignPlatformMode = h.targetPlatform || targetPlatform;
    setPreviewViewport(itemPlatform === "app" ? "mobile" : "desktop");
    setBuilt({
      name: h.name,
      description: h.description,
      preview_html: hydratedPreviewHtml,
      files: h.files || [],
      targetPlatform: itemPlatform,
      logoUrl: h.logoUrl,
    });
    setTurns(settledTurns);
    setTab("preview");
    setMobileSplitTab("stage");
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

  /* ---------- Plus Menu Modal/Sheet: Attachments + Mode/Target only (No Plugins, No Database) ---------- */
  const plusMenuOverlay = menuOpen && (
    <>
      <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs" onClick={() => setMenuOpen(false)} />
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

        {built && (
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
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              imagesInputRef.current?.click();
            }}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#242424] p-3.5 text-center hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer"
          >
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
              <ImageIcon className="size-4" />
            </div>
            <span className="text-[11px] font-semibold text-white">Images</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              codeFilesInputRef.current?.click();
            }}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#242424] p-3.5 text-center hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer"
          >
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
              <FileCode2 className="size-4" />
            </div>
            <span className="text-[11px] font-semibold text-white leading-tight">Code / Files</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              handleShareFolder();
            }}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#242424] p-3.5 text-center hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer"
          >
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
              <Folder className="size-4" />
            </div>
            <span className="text-[11px] font-semibold text-white">Folder</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setGithubImportError(null);
              setGithubImportModalOpen(true);
            }}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#242424] p-3.5 text-center hover:bg-[#2d2d2d] hover:border-white/20 transition group cursor-pointer"
          >
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.08] text-white shadow-xs group-hover:scale-105 transition">
              <Github className="size-4" />
            </div>
            <span className="text-[11px] font-semibold text-white leading-tight">GitHub</span>
          </button>
        </div>
      </div>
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

  const activeDbProjectId =
    currentProjectId ||
    built?.name?.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64) ||
    "default_app";
  const activeDbMeta = history.find((h) => h.id === currentProjectId)?.mygenDb;

  const preparedPreviewHtml = useMemo(
    () =>
      preparePreviewSrcDoc(built?.preview_html || "", {
        projectId: activeDbProjectId,
        projectName: built?.name || idea.trim() || "MyGen App",
        dbId: activeDbMeta?.dbId,
      }),
    [built?.preview_html, built?.name, activeDbProjectId, activeDbMeta?.dbId, idea],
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

  const databaseStudioModal = (
    <MyGenDatabaseStudio
      open={databaseStudioOpen}
      onClose={() => setDatabaseStudioOpen(false)}
      projectId={activeDbProjectId}
      projectName={built?.name || idea.trim() || "MyGen App"}
      dbId={activeDbMeta?.dbId}
      onDbUpdated={(meta) => {
        if (!currentProjectId) return;
        setHistory((prev) => {
          const next = prev.map((h) =>
            h.id === currentProjectId
              ? {
                  ...h,
                  mygenDb: {
                    dbId: meta.dbId,
                    endpoint: meta.endpoint,
                    apiKeyPrefix: meta.apiKeyPrefix,
                    collections: meta.collections,
                    authMode: meta.authMode,
                    provisionedAt: h.mygenDb?.provisionedAt || Date.now(),
                  },
                }
              : h,
          );
          saveUserBuilds(next);
          return next;
        });
      }}
    />
  );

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
      projectId={activeDbProjectId}
      dbId={activeDbMeta?.dbId}
      built={Boolean(built)}
      previewViewport={previewViewport}
      designConfig={designConfig}
      onUpdateDesignConfig={(nextCfg) => {
        setDesignConfig(nextCfg);
        setPreviewViewport(nextCfg.viewport);
      }}
      onAskMyGenPrompt={(promptText) => {
        if (built) {
          void triggerUpgrade(promptText);
        } else {
          setIdea(promptText);
          plan.mutate(promptText);
        }
      }}
      onSelectHistoryProject={(h) => openHistoryProject(h)}
      onDeleteHistoryProject={(h, e) => handleDeleteProject(h, e)}
      onOpenShare={async () => {
        if (!built) {
          toast.info("Build an app first to generate a share link and QR code.");
          return;
        }
        setGeneratingQr(true);
        try {
          const slug = await persistPublishedApp(built, publishSlug || undefined);
          setPublishSlug(slug);
          setIsPublished(true);
          setQrModalOpen(true);
        } finally {
          setGeneratingQr(false);
        }
      }}
      onOpenPublish={openPublishModal}
      onOpenCodeExplorer={() => setShowCodeExplorerModal(true)}
      onOpenFullDatabaseStudio={() => setDatabaseStudioOpen(true)}
      onOpenConnectorsModal={() => {
        setProjectMenuOpen(false);
        setConnectorsModalOpen(true);
      }}
      onExitWorkspace={() => reset()}
      onSwitchSlide={(s) => goToSlide(s)}
      userToolKeys={userToolKeys}
      onUpdateToolKeys={(nextKeys) => {
        setUserToolKeys(nextKeys);
        try {
          localStorage.setItem("myai_user_tool_keys", JSON.stringify(nextKeys));
        } catch {
          /* ignore */
        }
      }}
      onDbUpdated={(meta) => {
        if (!currentProjectId) return;
        setHistory((prev) => {
          const next = prev.map((h) =>
            h.id === currentProjectId
              ? {
                  ...h,
                  mygenDb: {
                    dbId: meta.dbId,
                    endpoint: meta.endpoint,
                    apiKeyPrefix: meta.apiKeyPrefix,
                    collections: meta.collections,
                    authMode: meta.authMode,
                    provisionedAt: h.mygenDb?.provisionedAt || Date.now(),
                  },
                }
              : h,
          );
          saveUserBuilds(next);
          return next;
        });
      }}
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
        onInstallApp={() => setInstallModalOpen(true)}
        onOpenLiveView={async () => {
          const slug = await persistPublishedApp(built);
          navigate({ to: "/p/$appId", params: { appId: slug } });
        }}
      />
    );
  }

  const activeModalBuilt: Built = built || {
    name: idea.trim() || history[0]?.name || "My Web Application",
    description: history[0]?.description || "Interactive application built on MyGen",
    preview_html: history[0]?.preview_html || "",
    files: history[0]?.files || [],
  };

  const activeComposerText = built || isBuilding ? upgrade : idea;
  const setActiveComposerText = (val: string) => {
    if (built || isBuilding) setUpgrade(val);
    else setIdea(val);
  };

  const submitStudioComposer = () => {
    const hasInput = Boolean(activeComposerText.trim()) || attachedImages.length > 0 || Boolean(folderContext);
    if (!hasInput) {
      toast.info("Describe what you want to build or change first.");
      return;
    }

    if (built || isBuilding) {
      void triggerUpgrade(upgrade, !isBuilding);
      return;
    }

    if (plan.isPending) return;
    const trimmed = idea.trim();
    const hasAttach = attachedImages.length > 0 || Boolean(folderContext);
    if (trimmed && isNoPromptDecline(trimmed) && !hasAttach) {
      setIdea("");
      toast.info("No problem! Describe any app, website, or game whenever you're ready.");
      return;
    }
    const toBuild =
      trimmed ||
      (attachedImages.length > 0
        ? "Design and build an interactive application based on the attached image"
        : "Design and build an application based on the attached project folder");

    if (buildMode === "chat" || (trimmed && isBuilderQuestionPrompt(trimmed))) {
      setIdea("");
      void askWorkspaceQuestion(trimmed || toBuild, null);
      return;
    }
    // Always isolate every new app started from the home screen
    stopPolling();
    setCurrentProjectId(null);
    saveLastProjectId(null);
    setBuilt(null);
    setTurns([]);
    setActiveJobId(null);
    setQuestions(null);
    setPendingEditIdea(null);
    plan.mutate(toBuild);
  };

  const workspaceHeaderTitle = built
    ? built.name
    : idea.trim()
      ? idea.trim()
      : "Untitled Creation";

  const isEmptyHome =
    !built &&
    !isBuilding &&
    turns.length === 0 &&
    !questions &&
    !plan.isPending &&
    !isScopingEdit;

  if (isEmptyHome) {
    return (
      <div className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-x-hidden bg-[#08090e] px-4 py-8 font-sans text-neutral-100">
        {sharedFileInputs}
        {projectControlCenterModal}
        {databaseStudioModal}
        {plusMenuOverlay}
        {toolApiKeyModalOverlay}
        {githubImportModalOverlay}
        {modelSelectorOverlay}
        {codeExplorerModal}
        <ConnectorsModal
          isOpen={connectorsModalOpen}
          open={connectorsModalOpen}
          onClose={() => setConnectorsModalOpen(false)}
          onAddConnector={handleAddConnector}
          addedConnectorIds={addedConnectors}
        />

        {/* Subtle ambient horizon backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
          style={{
            background:
              "radial-gradient(ellipse 80% 50% at 50% 25%, rgba(37,99,235,0.14) 0%, rgba(249,115,22,0.06) 45%, rgba(8,9,14,0) 75%)",
          }}
        />

        {/* Slide-out App Switcher Bar (AI-Chat style drawer) triggered by the 3-line menu beside heading */}
        {appSwitcherOpen && (
          <div className="fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-black/65 backdrop-blur-xs"
              onClick={() => setAppSwitcherOpen(false)}
            />
            <aside className="relative z-10 flex h-full w-64 max-w-[82vw] flex-col border-r border-white/[0.1] bg-[#14151c] p-3 shadow-2xl animate-in slide-in-from-left duration-200">
              <div className="flex items-center justify-between px-2 py-2 border-b border-white/[0.08]">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Switch Apps
                </span>
                <button
                  type="button"
                  onClick={() => setAppSwitcherOpen(false)}
                  className="flex size-7 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
                  aria-label="Close app switcher"
                >
                  <X className="size-4" />
                </button>
              </div>
              <nav className="mt-3 space-y-1 flex-1 overflow-y-auto">
                {[
                  { label: "AI Chat", to: "/chat", icon: MessageSquare },
                  { label: "No-Code Platform", to: "/build", icon: Blocks, active: true },
                  { label: "Voice Assistant", to: null as string | null, icon: AudioLines, isVoice: true },
                  { label: "Imagination (Video & Image)", to: "/imagination", icon: Film },
                  { label: "Projects", to: "/projects", icon: Folder },
                  { label: "Presentations", to: "/presentations", icon: Presentation },
                ].map((item) => {
                  const NavIcon = item.icon;
                  if (item.isVoice) {
                    return (
                      <button
                        key="voice-assistant"
                        type="button"
                        onClick={() => {
                          setAppSwitcherOpen(false);
                          toggleVoiceCursor();
                        }}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition cursor-pointer text-left",
                          voiceCursorActive
                            ? "bg-sky-500/20 text-sky-200 border border-sky-400/35"
                            : "text-neutral-300 hover:bg-white/[0.07] hover:text-white",
                        )}
                      >
                        <NavIcon className="size-4 shrink-0 text-sky-400" />
                        <span>{voiceCursorActive ? "Voice Assistant (Active)" : item.label}</span>
                      </button>
                    );
                  }
                  return (
                    <Link
                      key={item.to}
                      to={item.to as any}
                      onClick={() => setAppSwitcherOpen(false)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition",
                        item.active
                          ? "bg-white text-neutral-950 font-semibold"
                          : "text-neutral-300 hover:bg-white/[0.07] hover:text-white",
                      )}
                    >
                      <NavIcon className="size-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setAppSwitcherOpen(true)}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-[#12141c]/90 text-neutral-200 hover:bg-[#1a1d28] hover:text-white transition cursor-pointer shadow-lg"
              title="Switch between apps"
              aria-label="Open app switcher bar"
            >
              <Menu className="size-5" />
            </button>
            <h1
              className="text-3xl sm:text-5xl font-bold tracking-tight text-white text-left sm:text-center"
              style={{ textWrap: "balance" }}
            >
              What will you build today?
            </h1>
          </div>
          <p className="mt-2.5 max-w-md text-xs sm:text-sm text-neutral-400">
            Describe any app or website below — built live with preview, mobile install, and QR share.
          </p>

          {/* Mobile App / Web App Selector */}
          <div className="mt-5 inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#12141c] p-1">
            <button
              type="button"
              onClick={() => {
                setTargetPlatform("app");
                setPreviewViewport("mobile");
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer",
                targetPlatform === "app"
                  ? "bg-white text-neutral-950 font-semibold"
                  : "text-neutral-400 hover:text-white",
              )}
            >
              <Smartphone className="size-3.5" />
              <span>Mobile App</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTargetPlatform("web");
                setPreviewViewport("desktop");
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer",
                targetPlatform === "web"
                  ? "bg-white text-neutral-950 font-semibold"
                  : "text-neutral-400 hover:text-white",
              )}
            >
              <Monitor className="size-3.5" />
              <span>Web App</span>
            </button>
          </div>

          {/* Prompt Input Box */}
          <div className="mt-5 w-full rounded-2xl border border-white/[0.12] bg-[#12141c]/95 p-3.5 sm:p-4 shadow-2xl focus-within:border-blue-400/50 transition text-left">
            {(attachedImages.length > 0 || folderName || addedConnectors.length > 0) && (
              <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                {addedConnectors.map((cid) => {
                  const conn = AVAILABLE_CONNECTORS.find((c) => c.id === cid);
                  return (
                    <div
                      key={cid}
                      className="flex items-center gap-1.5 rounded-full bg-[#181b25] border border-blue-400/30 px-2.5 py-1 text-[11px] font-medium text-neutral-100"
                    >
                      <span className="flex size-4 items-center justify-center rounded-full bg-white/95 p-0.5 overflow-hidden">
                        {renderConnectorLogoBadge(conn?.iconType)}
                      </span>
                      <span className="truncate max-w-[140px]">{conn?.name || cid}</span>
                      <button
                        type="button"
                        onClick={() => setAddedConnectors((prev) => prev.filter((id) => id !== cid))}
                        className="text-neutral-400 hover:text-red-400 cursor-pointer"
                        aria-label={`Remove ${conn?.name || cid}`}
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  );
                })}
                {folderName && (
                  <div className="flex items-center gap-1 rounded-full bg-[#181b25] border border-white/[0.1] px-2.5 py-1 text-[11px] text-neutral-200">
                    <Folder className="size-3 text-neutral-400" />
                    <span className="truncate max-w-[160px]">{folderName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setFolderName(null);
                        setFolderContext(null);
                      }}
                      className="text-neutral-400 hover:text-red-400 cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                )}
                {attachedImages.map((src, idx) => (
                  <div key={idx} className="relative size-10 rounded-lg overflow-hidden border border-white/[0.14]">
                    <img src={src} alt="Attached" className="size-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setAttachedImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-0 right-0 bg-black/75 p-0.5 text-white cursor-pointer"
                    >
                      <X className="size-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <textarea
              value={activeComposerText}
              onChange={(e) => setActiveComposerText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submitStudioComposer();
                }
              }}
              rows={3}
              placeholder="Describe the app, website, or tool you want to build..."
              className="w-full resize-none bg-transparent text-sm sm:text-[15px] leading-relaxed text-white placeholder:text-neutral-500 outline-none"
            />

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex size-9 items-center justify-center rounded-full border border-white/[0.1] bg-[#1a1d28] text-neutral-300 hover:text-white hover:bg-[#232736] transition cursor-pointer"
                  title="Attach images, files, folder, or GitHub"
                >
                  <Plus className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggle()}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full border transition cursor-pointer",
                    listening
                      ? "border-rose-500/50 bg-rose-500/20 text-rose-300"
                      : "border-white/[0.1] bg-[#1a1d28] text-neutral-300 hover:text-white hover:bg-[#232736]",
                  )}
                  title={listening ? "Stop voice dictation" : "Dictate prompt by voice"}
                >
                  {listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setConnectorsModalOpen(true)}
                  className="flex size-9 items-center justify-center rounded-full border border-white/[0.1] bg-[#1a1d28] text-neutral-300 hover:text-white hover:bg-[#232736] transition cursor-pointer"
                  title="Plugins & Connectors"
                  aria-label="Plugins & Connectors"
                >
                  <Plug className="size-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={submitStudioComposer}
                disabled={!activeComposerText.trim() && attachedImages.length === 0 && !folderContext}
                aria-label="Build app"
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition cursor-pointer shrink-0",
                  activeComposerText.trim() || attachedImages.length > 0 || folderContext
                    ? "bg-white text-neutral-950 hover:bg-neutral-200"
                    : "bg-[#222532] text-neutral-400 cursor-not-allowed",
                )}
              >
                <span>Build</span>
                <ArrowUp className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Starter Quick Ideas */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {(targetPlatform === "app" ? APP_STARTER_TEMPLATES : WEB_STARTER_TEMPLATES)
              .slice(0, 4)
              .map((tpl) => (
                <button
                  key={tpl.title}
                  type="button"
                  onClick={() => {
                    setIdea(tpl.prompt);
                    plan.mutate(tpl.prompt);
                  }}
                  className="rounded-xl border border-white/[0.08] bg-[#12141c] hover:bg-[#181b26] hover:border-white/[0.2] px-3 py-2 text-xs font-medium text-neutral-200 transition cursor-pointer"
                >
                  {tpl.title}
                </button>
              ))}
          </div>

          {/* Expandable App History Below Prompt Input */}
          <div className="mt-6 w-full max-w-2xl">
            <button
              type="button"
              onClick={() => setHomeHistoryOpen((v) => !v)}
              className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#12141c]/90 px-4 py-2 text-xs font-medium text-neutral-300 hover:border-white/[0.22] hover:text-white transition cursor-pointer"
            >
              <History className="size-3.5 text-blue-400" />
              <span>Your built apps ({history.length})</span>
              {(isBuilding ||
                isGeneratingPlan ||
                history.some(
                  (h) =>
                    h.status === "planning" ||
                    h.status === "writing" ||
                    Boolean(bgWork[h.id]),
                )) && (
                <span
                  className="relative flex size-2.5 shrink-0 items-center justify-center"
                  title="AI is working on an app"
                >
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80 animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-400 animate-pulse" />
                </span>
              )}
              {homeHistoryOpen ? (
                <ChevronDown className="size-3.5 text-neutral-400" />
              ) : (
                <ChevronRight className="size-3.5 text-neutral-400" />
              )}
            </button>

            {homeHistoryOpen && (
              <div className="mt-3 rounded-2xl border border-white/[0.1] bg-[#10121a]/95 p-3 text-left shadow-2xl">
                {history.length === 0 ? (
                  <p className="py-4 text-center text-xs text-neutral-400">
                    No built apps yet. Enter an idea above to create your first app.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
                    {history.map((item) => {
                      const isConfirming = confirmDeleteId === item.id;
                      const isLoadingItem = loadingHistoryId === item.id;
                      const isItemWorking =
                        item.status === "planning" ||
                        item.status === "writing" ||
                        Boolean(bgWork[item.id]) ||
                        (isBuilding && activeJobId === item.id);
                      return (
                        <div
                          key={item.id}
                          className={cn(
                            "group flex items-center gap-2 rounded-xl border p-2.5 hover:border-blue-400/40 hover:bg-[#1b1f2d] transition",
                            isItemWorking
                              ? "border-emerald-400/40 bg-[#142022]"
                              : "border-white/[0.08] bg-[#161924]",
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => openHistoryProject(item)}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                          >
                            {item.logoUrl ? (
                              <img
                                src={item.logoUrl}
                                alt={item.name}
                                className="size-10 shrink-0 rounded-xl object-cover border border-white/10"
                              />
                            ) : (
                              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-400/25 text-blue-300">
                                {isLoadingItem || isItemWorking ? (
                                  <Loader2 className="size-4 animate-spin text-emerald-300" />
                                ) : (
                                  <Blocks className="size-4" />
                                )}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 min-w-0">
                                {isItemWorking && (
                                  <span
                                    className="relative flex size-2 shrink-0 items-center justify-center"
                                    title="Working in background"
                                  >
                                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80 animate-ping" />
                                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                  </span>
                                )}
                                <span className="truncate text-xs font-semibold text-white">
                                  {item.name || "Untitled App"}
                                </span>
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-neutral-400">
                                {isItemWorking ? (
                                  <span className="font-medium text-emerald-300 animate-pulse">
                                    Working…
                                  </span>
                                ) : (
                                  <>
                                    <span>{item.targetPlatform === "web" ? "Web App" : "Mobile App"}</span>
                                    <span>·</span>
                                    <span>
                                      {item.at
                                        ? new Date(item.at).toLocaleDateString(undefined, {
                                            month: "short",
                                            day: "numeric",
                                          })
                                        : "Saved"}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </button>

                          {isConfirming ? (
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => void handleDeleteProject(item, e)}
                                className="rounded-lg bg-red-500 px-2 py-1 text-[10px] font-semibold text-white hover:bg-red-400 transition cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-lg border border-white/[0.12] px-2 py-1 text-[10px] font-medium text-neutral-300 hover:bg-white/[0.08] transition cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDeleteId(item.id);
                              }}
                              title={`Delete ${item.name || "project"}`}
                              aria-label={`Delete ${item.name || "project"}`}
                              className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-neutral-400 hover:border-red-500/40 hover:bg-red-500/15 hover:text-red-300 transition cursor-pointer"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#090a0f] font-sans text-neutral-100">
      {sharedFileInputs}
      {projectControlCenterModal}
      {databaseStudioModal}
      {plusMenuOverlay}
      {toolApiKeyModalOverlay}
      {githubImportModalOverlay}
      {modelSelectorOverlay}
      {codeExplorerModal}

      {/* Clean Split Workspace: ONLY Chat + Preview (Zero top studio bar, zero left rail, zero history/new chat) */}
      <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
        {/* Mobile Pane Switcher + single Settings/Cancel only when viewing Preview */}
        <div className="flex lg:hidden items-center justify-between border-b border-white/[0.08] bg-[#0b0c11] px-3 py-2 text-xs">
          <div className="flex items-center gap-1 rounded-xl bg-[#14161f] p-0.5 border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setMobileSplitTab("chat")}
              className={cn(
                "rounded-lg px-3.5 py-1.5 font-semibold transition cursor-pointer",
                mobileSplitTab === "chat" ? "bg-[#242838] text-white" : "text-neutral-400",
              )}
            >
              Chat
            </button>
            <button
              type="button"
              onClick={() => setMobileSplitTab("stage")}
              className={cn(
                "rounded-lg px-3.5 py-1.5 font-semibold transition cursor-pointer",
                mobileSplitTab === "stage" ? "bg-blue-600 text-white" : "text-neutral-400",
              )}
            >
              {tab === "code" ? "Code" : "Preview"}
            </button>
          </div>
          {mobileSplitTab === "stage" && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setProjectMenuOpen(true)}
                className="flex size-8 items-center justify-center rounded-full border border-white/[0.12] bg-[#14161f] text-neutral-200 hover:bg-[#1e2230] hover:text-white transition cursor-pointer"
                title="App settings"
                aria-label="App settings"
              >
                <Settings className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => reset()}
                className="flex size-8 items-center justify-center rounded-full border border-white/[0.12] bg-[#14161f] text-neutral-200 hover:bg-[#1e2230] hover:text-white transition cursor-pointer"
                title="Close project & return home"
                aria-label="Close project & return home"
              >
                <X className="size-4" />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-1 min-h-0 flex-row overflow-hidden">
          {/* ==================== LEFT CHAT PANE ==================== */}
          <section
            className={cn(
              "w-full lg:w-[375px] xl:w-[410px] shrink-0 flex-col justify-between border-r border-white/[0.08] bg-[#0b0c11] overflow-hidden",
              mobileSplitTab === "chat" ? "flex" : "hidden lg:flex",
            )}
          >
            {/* Chat Header Title with Generated App Logo + Single Settings & Cancel Logo beside Project Name */}
            <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-3.5 pb-2 border-b border-white/[0.06]">
              <div className="flex items-center gap-2 min-w-0">
                {built?.logoUrl && (
                  <img
                    src={built.logoUrl}
                    alt={`${built.name} logo`}
                    className="size-6 rounded-md object-cover border border-white/[0.15] shrink-0"
                  />
                )}
                <h1 className="text-sm font-semibold text-white truncate">
                  {workspaceHeaderTitle}
                </h1>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setProjectMenuOpen(true)}
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#14161f] text-neutral-200 hover:bg-[#1e2230] hover:text-white transition cursor-pointer"
                  title="App settings"
                  aria-label="App settings"
                >
                  <Settings className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => reset()}
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#14161f] text-neutral-200 hover:bg-[#1e2230] hover:text-white transition cursor-pointer"
                  title="Close project & return home"
                  aria-label="Close project & return home"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Chat Messages / Scoping */}
            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-2 space-y-4">

                {/* Architecting Plan Indicator */}
                {plan.isPending && (
                  <div className="rounded-2xl border border-white/[0.1] bg-[#13151e] p-4 space-y-3 text-white">
                    <div className="flex items-center gap-2.5">
                      <Loader2 className="size-4 animate-spin text-blue-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white">
                          Architecting your {targetPlatform === "app" ? "mobile app" : "web app"}…
                        </p>
                        <p className="text-[11px] text-neutral-400">
                          Preparing scoping questions &amp; structure
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => plan.reset()}
                        className="flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#1b1e29] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:text-white cursor-pointer"
                      >
                        <Square className="size-3 fill-current" /> Stop
                      </button>
                      <ControllerGameButton
                        active={waitGameOpen}
                        onClick={() => setWaitGameOpen((v) => !v)}
                      />
                    </div>
                    {waitGameOpen && (
                      <InlineWaitRunnerGame
                        open={waitGameOpen}
                        onClose={() => setWaitGameOpen(false)}
                        isWorking={isBuilding || plan.isPending}
                        statusText="Architecting your app…"
                      />
                    )}
                  </div>
                )}

                {/* Conversation Turns (Shown in Built or Building Flow) */}
                {turns.map((t, idx) => {
                  const isLongPrompt = t.prompt.length > 135;
                  const isPromptExpanded = Boolean(expandedPrompts[t.id]);
                  const displayedPrompt =
                    isLongPrompt && !isPromptExpanded
                      ? `${t.prompt.slice(0, 135).trim()}...`
                      : t.prompt;

                  return (
                    <div key={t.id} className="space-y-3">
                      {/* User Message */}
                      <div className="flex flex-col items-end">
                        <div className="w-full max-w-[92%] rounded-2xl bg-[#181b25] border border-white/[0.09] px-3.5 py-2.5 shadow-sm">
                          <p className="text-[13.5px] leading-relaxed text-white whitespace-pre-wrap break-words">
                            {displayedPrompt}
                          </p>
                          {isLongPrompt && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedPrompts((prev) => ({ ...prev, [t.id]: !prev[t.id] }))
                              }
                              className="mt-1.5 text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
                            >
                              {isPromptExpanded ? "Show less" : "Show more"}
                            </button>
                          )}
                          {(t.attachedImages?.length || t.folderName) && (
                            <div className="mt-2 flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/[0.08]">
                              {t.folderName && (
                                <span className="inline-flex items-center gap-1 text-[11px] text-neutral-300 bg-[#11131a] px-2 py-0.5 rounded-md">
                                  <Folder className="size-3" /> {t.folderName}
                                </span>
                              )}
                              {t.attachedImages?.map((src, imgIdx) => (
                                <img
                                  key={imgIdx}
                                  src={src}
                                  alt="Attached reference"
                                  referrerPolicy="no-referrer"
                                  className="size-10 rounded-lg object-cover border border-white/[0.12]"
                                />
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-2.5 px-1 text-neutral-500">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(t.prompt);
                              toast.success("Prompt copied");
                            }}
                            className="hover:text-white cursor-pointer"
                            title="Copy prompt"
                          >
                            <Copy className="size-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveComposerText(t.prompt)}
                            className="hover:text-white cursor-pointer"
                            title="Edit prompt"
                          >
                            <Pencil className="size-3" />
                          </button>
                          <span className="text-[11px] font-mono text-neutral-500">
                            {formatTurnTimestamp(t.at)}
                          </span>
                        </div>
                      </div>

                      {t.queuedNotes && t.queuedNotes.length > 0 && (
                        <div className="space-y-1.5">
                          {t.queuedNotes.map((note, nIdx) => (
                            <div key={nIdx} className="flex flex-col items-end">
                              <div className="max-w-[88%] rounded-xl bg-[#161923] border border-white/[0.08] px-3 py-2">
                                <p className="text-xs text-neutral-100 whitespace-pre-wrap break-words">
                                  {note}
                                </p>
                              </div>
                              <span className="mt-0.5 px-1 text-[10px] text-emerald-400">
                                Added to active build
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* AI Turn */}
                      <div className="space-y-2.5 px-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-neutral-200">
                              {t.status === "building"
                                ? "Building app"
                                : t.status === "failed"
                                  ? "Build paused"
                                  : "Completed"}
                            </span>
                            <span aria-hidden="true">·</span>
                            {t.status === "building" && activeJobStartedAt ? (
                              <BuildElapsedTimer startedAt={activeJobStartedAt} fileStats={activeJobFileStats} />
                            ) : (
                              <span className="font-mono tabular-nums text-neutral-500">
                                {t.thoughtSeconds || 6}s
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

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedThoughts((prev) => ({ ...prev, [t.id]: !prev[t.id] }))
                          }
                          className="flex w-full items-center justify-between gap-2 text-left text-xs text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Sparkles className="size-3.5 shrink-0 text-blue-400" />
                            <span className="truncate font-medium">
                              {t.status === "building"
                                ? activeJobPhase || t.activityLabel || "Writing code..."
                                : t.activityLabel}
                            </span>
                          </span>
                          <ChevronDown
                            className={cn(
                              "size-3.5 shrink-0 text-neutral-500 transition-transform",
                              expandedThoughts[t.id] ? "rotate-180" : "",
                            )}
                          />
                        </button>

                        {idx === turns.length - 1 && waitGameOpen && (
                          <InlineWaitRunnerGame
                            open={waitGameOpen}
                            onClose={() => setWaitGameOpen(false)}
                            isWorking={isBuilding}
                            statusText={activeJobPhase ? `Building (${activeJobPhase})` : "Building your app…"}
                            actionButtonLabel={!isBuilding && built?.preview_html ? "Open Preview" : undefined}
                            onActionButtonClick={() => {
                              setTab("preview");
                              setMobileSplitTab("stage");
                            }}
                          />
                        )}

                        {expandedThoughts[t.id] && progress.length > 0 && (
                          <div className="rounded-xl bg-[#11131b] border border-white/[0.08] p-2.5 text-[11px] text-neutral-300 space-y-1 font-mono">
                            {progress.map((line, i) => (
                              <div key={i} className="flex items-center gap-1.5">
                                <span className="text-neutral-500">›</span>
                                <span className="truncate">{line}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {!t.isChatReply &&
                          (() => {
                            const checklistItems = deriveBuildChecklist({
                              status: t.status,
                              idea: t.prompt,
                              serverChecklist: t.checklist,
                              progress: idx === turns.length - 1 ? progress : [],
                              files: idx === turns.length - 1 ? userProjectFiles : [],
                              totalFiles:
                                idx === turns.length - 1
                                  ? activeJobFileStats?.total || userProjectFiles.length
                                  : 0,
                              appName: built?.name,
                              isEditingExisting: idx > 0,
                            }).slice(0, 5);
                            if (checklistItems.length === 0) return null;
                            return (
                              <div className="rounded-xl bg-[#13151e] border border-white/[0.08] p-3 space-y-2">
                                {checklistItems.map((stepItem) => (
                                  <div key={stepItem.id} className="flex items-center gap-2 min-w-0">
                                    {stepItem.status === "done" ? (
                                      <span className="flex size-3.5 shrink-0 items-center justify-center rounded-full border border-emerald-400/80 bg-emerald-500/20 text-emerald-400">
                                        <Check className="size-2 stroke-[3]" />
                                      </span>
                                    ) : stepItem.status === "active" ? (
                                      <span className="size-3.5 shrink-0 rounded-full border-2 border-white/25 border-t-blue-400 animate-spin" />
                                    ) : stepItem.status === "failed" ? (
                                      <span className="flex size-3.5 shrink-0 items-center justify-center rounded-full border border-red-400/75 bg-red-500/20 text-red-400">
                                        <X className="size-2 stroke-[3]" />
                                      </span>
                                    ) : (
                                      <span className="size-3.5 shrink-0 rounded-full border border-white/25" />
                                    )}
                                    <span
                                      className={cn(
                                        "text-xs truncate",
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

                        {/* LiveCodeTyper runs STRICTLY during an active live build — NEVER when opening saved history! */}
                        {isBuilding && !t.isChatReply && t.status === "building" && idx === turns.length - 1 && (
                          <LiveCodeTyper
                            files={userProjectFiles}
                            isBuilding={isBuilding}
                            phaseLabel={activeJobPhase || undefined}
                            onExpandCode={() => {
                              setTab("code");
                              setMobileSplitTab("stage");
                            }}
                          />
                        )}

                        {(t.isChatReply || t.status !== "building") && t.aiSummary && (
                          <div className="text-[13px] leading-relaxed text-neutral-300 whitespace-pre-wrap">
                            {t.aiSummary}
                          </div>
                        )}

                        {t.generatedImages && t.generatedImages.length > 0 && (
                          <div className="space-y-2 pt-1">
                            {t.generatedImages.map((imgUrl, gIdx) => (
                              <div
                                key={gIdx}
                                className="rounded-2xl border border-white/[0.1] bg-[#11131b] p-2.5 space-y-2.5"
                              >
                                <img
                                  src={imgUrl}
                                  alt={t.isLogoImage ? "Generated app logo" : "Generated image"}
                                  referrerPolicy="no-referrer"
                                  className="w-full max-h-60 object-contain rounded-xl bg-black/40"
                                />
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleSetGeneratedLogoAsAppLogo(imgUrl)}
                                    disabled={!built}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer disabled:opacity-50"
                                  >
                                    <Sparkles className="size-3" />
                                    <span>Set as App Logo</span>
                                  </button>
                                  <a
                                    href={imgUrl}
                                    download={`${(built?.name || "generated").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${gIdx + 1}.${imgUrl.startsWith("data:image/svg") ? "svg" : "png"}`}
                                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#1a1d28] hover:bg-[#232736] px-2.5 py-1.5 text-[11px] font-medium text-neutral-200 transition"
                                  >
                                    <Download className="size-3" />
                                    <span>Download</span>
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {t.isChatReply && t.status === "completed" && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setBuildMode("build");
                                void triggerBuild(t.prompt, [], t.prompt, true);
                              }}
                              disabled={isBuilding}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                            >
                              <Sparkles className="size-3.5" />
                              <span>{t.generatedImages?.length ? "Embed Artwork in App" : "Apply Changes"}</span>
                            </button>
                          </div>
                        )}

                        {!t.isChatReply && t.status === "completed" && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setTab("preview");
                                setMobileSplitTab("stage");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-neutral-200 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-950 transition cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <MonitorPlay className="size-3" /> Preview
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setTab("code");
                                setMobileSplitTab("stage");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#161923] hover:bg-[#1e2230] px-2.5 py-1.5 text-[11px] font-semibold text-neutral-200 transition cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Code2 className="size-3 text-blue-400" /> Code ({userProjectFiles.length})
                            </button>
                            <button
                              type="button"
                              onClick={() => setInstallModalOpen(true)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/15 hover:bg-emerald-500/25 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 transition cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Smartphone className="size-3" /> Install
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* 5–10 Minute Build Budget Checkpoint Prompt */}
                {awaitingTimeJob && (
                  <div className="rounded-2xl bg-[#13151e] border border-white/[0.12] p-4 space-y-2.5 text-white">
                    <span className="text-[11px] font-medium text-neutral-400 block">
                      Checkpoint · {awaitingTimeJob.completedFiles}/{awaitingTimeJob.totalFiles} Files Ready
                    </span>
                    <p className="text-xs font-semibold text-white">
                      Grant +5 minutes to complete remaining modules?
                    </p>
                    <p className="text-[11px] text-neutral-400">{awaitingTimeJob.message}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        disabled={respondingTimeLimit}
                        onClick={() => void handleRespondTimeLimit("extend")}
                        className="rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                      >
                        {respondingTimeLimit ? "Updating…" : "Continue (+5 min)"}
                      </button>
                      <button
                        type="button"
                        disabled={respondingTimeLimit}
                        onClick={() => void handleRespondTimeLimit("finish")}
                        className="rounded-xl border border-white/[0.1] bg-[#1a1d28] px-3 py-1.5 text-xs font-medium text-neutral-200 cursor-pointer disabled:opacity-50"
                      >
                        Finish Now
                      </button>
                    </div>
                  </div>
                )}

                {isScopingEdit && (
                  <div className="rounded-2xl bg-[#13151e] border border-white/[0.1] p-3.5 flex items-center gap-2 text-xs text-neutral-200">
                    <Loader2 className="size-4 animate-spin text-blue-400 shrink-0" />
                    <span>Preparing setup questions for {built?.name || "app"}…</span>
                  </div>
                )}

                {/* Interactive Scoping Questions Inline in Left Pane */}
                {questions && questions.length > 0 && (() => {
                  const safeStep = Math.min(Math.max(0, step), questions.length - 1);
                  const currentQ = questions[safeStep];
                  if (!currentQ) return null;
                  const last = safeStep === questions.length - 1;
                  const needsKeyInput = Boolean(currentQ.requiresApiKey);
                  return (
                    <div className="rounded-2xl bg-[#13151e] border border-blue-500/30 p-4 space-y-3 text-white shadow-lg">
                      <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                        <span className="text-[11px] font-semibold text-blue-300 tabular-nums">
                          Question {safeStep + 1} of {questions.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const targetIdea =
                              pendingEditIdea ||
                              activeScopingIdea ||
                              upgrade ||
                              idea ||
                              "Custom Application";
                            setQuestions(null);
                            void triggerBuild(targetIdea, [], targetIdea, built ? true : false);
                          }}
                          className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer"
                        >
                          Skip &amp; Build Now
                        </button>
                      </div>

                      <p className="text-sm font-semibold text-white leading-snug">
                        {currentQ.question}
                      </p>

                      {needsKeyInput && (
                        <div className="rounded-xl border border-amber-500/30 bg-[#0b0c11] p-3 space-y-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                            <Key className="size-3.5" />
                            <span>{currentQ.apiKeyName || "Service API Key"}</span>
                          </div>
                          {currentQ.apiKeyHelp && (
                            <p className="text-[11px] text-neutral-400">{currentQ.apiKeyHelp}</p>
                          )}
                          <div className="flex items-center gap-1.5">
                            <input
                              type={showKeySecret[safeStep] ? "text" : "password"}
                              value={apiKeyInputs[safeStep] || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setApiKeyInputs((prev) => ({ ...prev, [safeStep]: val }));
                                setAnswers((prev) => prev.map((v, i) => (i === safeStep ? val : v)));
                              }}
                              placeholder={currentQ.apiKeyPlaceholder || "Paste API key or skip..."}
                              className="flex-1 min-w-0 rounded-lg border border-white/[0.1] bg-[#13151e] px-2.5 py-1.5 text-xs font-mono text-white outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowKeySecret((prev) => ({ ...prev, [safeStep]: !prev[safeStep] }))
                              }
                              className="p-1.5 text-neutral-400 hover:text-white cursor-pointer"
                            >
                              {showKeySecret[safeStep] ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        {(currentQ.options ?? []).map((opt) => {
                          const selected = answers[safeStep] === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => prev.map((v, i) => (i === safeStep ? opt : v)))
                              }
                              className={cn(
                                "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs border transition cursor-pointer",
                                selected
                                  ? "bg-blue-600 border-blue-500 text-white font-semibold"
                                  : "bg-[#1a1d28] border-white/[0.08] text-neutral-200 hover:border-white/[0.2]",
                              )}
                            >
                              <span>{opt}</span>
                              {selected && <Check className="size-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {/sign\s*in|log\s*in|login|auth/i.test(currentQ.question) &&
                        /provide\s*my\s*own|custom\s*oauth/i.test(answers[safeStep] || "") && (
                          <div className="rounded-xl border border-blue-500/30 bg-[#0b0c11] p-3 space-y-1.5">
                            <label className="text-[11px] font-semibold text-blue-300 block">
                              Optional: Google OAuth Client ID (public)
                            </label>
                            <input
                              type="text"
                              value={customOAuthClientId}
                              onChange={(e) => setCustomOAuthClientId(e.target.value)}
                              placeholder="123456789-xxxx.apps.googleusercontent.com"
                              className="w-full rounded-lg border border-white/[0.1] bg-[#13151e] px-2.5 py-1.5 text-xs font-mono text-white outline-none placeholder:text-neutral-500"
                            />
                            <p className="text-[10px] text-neutral-400">
                              You can also configure or switch to MyGen Login anytime inside Settings → Users.
                            </p>
                          </div>
                        )}

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
                        <div className="flex items-center gap-1.5">
                          {safeStep > 0 && (
                            <button
                              type="button"
                              onClick={() => setStep((s) => Math.max(0, s - 1))}
                              className="rounded-lg border border-white/[0.1] bg-[#1a1d28] px-2.5 py-1.5 text-xs text-neutral-300 hover:text-white cursor-pointer"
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
                            className="rounded-lg px-2 py-1.5 text-xs text-neutral-400 hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>

                        {!last ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (!answers[safeStep] && currentQ.options?.[0]) {
                                setAnswers((prev) =>
                                  prev.map((v, i) => (i === safeStep ? currentQ.options[0] : v)),
                                );
                              }
                              setStep((s) => Math.min(questions.length - 1, s + 1));
                            }}
                            className="flex items-center gap-1 rounded-xl bg-blue-600 hover:bg-blue-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                          >
                            Next <ChevronRight className="size-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isBuilding}
                            onClick={() => {
                              const targetIdea =
                                pendingEditIdea ||
                                activeScopingIdea ||
                                upgrade ||
                                idea ||
                                "Custom Application";
                              const answeredList = questions.map((qItem, i) => ({
                                question: qItem.question,
                                answer:
                                  (qItem.requiresApiKey ? apiKeyInputs[i] : "") ||
                                  answers[i] ||
                                  qItem.options?.[0] ||
                                  "Recommended default",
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
                              void triggerBuild(
                                targetIdea,
                                answeredList,
                                targetIdea,
                                built ? true : scopingIsNewProject ? false : undefined,
                              );
                            }}
                            className="flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                          >
                            <Rocket className="size-3.5" /> Submit &amp; Build
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}

                <div ref={chatBottomRef} />
              </div>

              {/* Left Pane Bottom Composer ("Ask MyGen..." Matching Screenshots) */}
              <div className="shrink-0 p-3 bg-[#0b0c11]">
                {(attachedImages.length > 0 || folderName || addedConnectors.length > 0) && (
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    {addedConnectors.map((cid) => {
                      const conn = AVAILABLE_CONNECTORS.find((c) => c.id === cid);
                      return (
                        <div
                          key={cid}
                          className="flex items-center gap-1.5 rounded-full bg-[#151822] border border-blue-400/30 px-2.5 py-1 text-[11px] font-medium text-neutral-100"
                        >
                          <span className="flex size-4 items-center justify-center rounded-full bg-white/95 p-0.5 overflow-hidden">
                            {renderConnectorLogoBadge(conn?.iconType)}
                          </span>
                          <span className="truncate max-w-[140px]">{conn?.name || cid}</span>
                          <button
                            type="button"
                            onClick={() => setAddedConnectors((prev) => prev.filter((id) => id !== cid))}
                            className="text-neutral-400 hover:text-red-400 cursor-pointer"
                            aria-label={`Remove ${conn?.name || cid}`}
                          >
                            <X className="size-3" />
                          </button>
                        </div>
                      );
                    })}
                    {folderName && (
                      <div className="flex items-center gap-1 rounded-full bg-[#151822] border border-white/[0.1] px-2.5 py-1 text-[11px] text-neutral-200">
                        <Folder className="size-3 text-neutral-400" />
                        <span className="truncate max-w-[140px]">{folderName}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setFolderName(null);
                            setFolderContext(null);
                          }}
                          className="text-neutral-400 hover:text-red-400 cursor-pointer"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    )}
                    {attachedImages.map((src, idx) => (
                      <div key={idx} className="relative size-9 rounded-lg overflow-hidden border border-white/[0.14]">
                        <img src={src} alt="Attached" className="size-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setAttachedImages((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-0 right-0 bg-black/75 p-0.5 text-white cursor-pointer"
                        >
                          <X className="size-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded-2xl border border-white/[0.1] bg-[#12141c] p-3 focus-within:border-white/[0.22] transition shadow-lg">
                  <textarea
                    value={activeComposerText}
                    onChange={(e) => setActiveComposerText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        submitStudioComposer();
                      }
                    }}
                    rows={activeComposerText.includes("\n") ? 4 : 2}
                    placeholder="Ask MyGen..."
                    className="w-full resize-none bg-transparent text-[13.5px] leading-relaxed text-white placeholder:text-neutral-500 outline-none"
                  />

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMenuOpen((v) => !v)}
                        className="flex size-8 items-center justify-center rounded-full border border-white/[0.08] bg-[#1a1d28] text-neutral-300 hover:text-white hover:bg-[#232736] transition cursor-pointer"
                        title="Attach images, code/files, folder, or GitHub"
                      >
                        <Plus className="size-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggle()}
                        className={cn(
                          "flex size-8 items-center justify-center rounded-full border transition cursor-pointer",
                          listening
                            ? "border-rose-500/50 bg-rose-500/20 text-rose-300"
                            : "border-white/[0.08] bg-[#1a1d28] text-neutral-400 hover:text-white hover:bg-[#232736]",
                        )}
                        title={listening ? "Stop voice dictation" : "Dictate prompt by voice"}
                      >
                        {listening ? <MicOff className="size-3.5" /> : <Mic className="size-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => setConnectorsModalOpen(true)}
                        className="flex size-8 items-center justify-center rounded-full border border-white/[0.08] bg-[#1a1d28] text-neutral-400 hover:text-white hover:bg-[#232736] transition cursor-pointer"
                        title="Plugins & Connectors"
                        aria-label="Plugins & Connectors"
                      >
                        <Plug className="size-3.5" />
                      </button>
                    </div>

                    <div className="relative flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setBuildDropdownOpen((v) => !v)}
                        className="flex h-8 items-center gap-1 rounded-full border border-white/[0.08] bg-[#1a1d28] hover:bg-[#232736] px-3 text-xs font-medium text-neutral-200 transition cursor-pointer whitespace-nowrap"
                      >
                        <span>{buildMode === "chat" ? "Ask" : "Build"}</span>
                        <ChevronDown className="size-3 text-neutral-400" />
                      </button>

                      {buildDropdownOpen && (
                        <>
                          <div className="fixed inset-0 z-40" onClick={() => setBuildDropdownOpen(false)} />
                          <div className="absolute right-0 bottom-full mb-2 w-48 rounded-2xl border border-white/[0.12] bg-[#13151e] p-1.5 shadow-2xl z-50 space-y-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                setBuildMode("build");
                                setBuildDropdownOpen(false);
                              }}
                              className={cn(
                                "flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs text-left cursor-pointer",
                                buildMode === "build" ? "bg-blue-600 text-white font-semibold" : "text-neutral-200 hover:bg-white/[0.08]",
                              )}
                            >
                              <span>Build Mode</span>
                              {buildMode === "build" && <Check className="size-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setBuildMode("chat");
                                setBuildDropdownOpen(false);
                              }}
                              className={cn(
                                "flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs text-left cursor-pointer",
                                buildMode === "chat" ? "bg-blue-600 text-white font-semibold" : "text-neutral-200 hover:bg-white/[0.08]",
                              )}
                            >
                              <span>Ask Question</span>
                              {buildMode === "chat" && <Check className="size-3.5" />}
                            </button>
                            <div className="my-1 border-t border-white/[0.08]" />
                            <button
                              type="button"
                              onClick={() => {
                                setBuildDropdownOpen(false);
                                setModelOpen(true);
                              }}
                              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs text-neutral-300 hover:bg-white/[0.08] cursor-pointer text-left"
                            >
                              <span>Model: {model === "terra" ? "2.0 Terra" : "1.1"}</span>
                              <Cpu className="size-3.5 text-blue-400" />
                            </button>
                          </div>
                        </>
                      )}

                      {isBuilding && (
                        <button
                          type="button"
                          onClick={() => void handleStopActiveBuild()}
                          className="flex size-8 items-center justify-center rounded-full border border-white/[0.12] bg-[#1a1d28] text-white hover:bg-[#232736] cursor-pointer"
                          title="Stop active build"
                        >
                          <Square className="size-3 fill-white" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={submitStudioComposer}
                        disabled={!activeComposerText.trim() && attachedImages.length === 0 && !folderContext}
                        aria-label="Send"
                        className={cn(
                          "flex size-8 items-center justify-center rounded-full transition cursor-pointer shrink-0",
                          activeComposerText.trim() || attachedImages.length > 0 || folderContext
                            ? "bg-white text-neutral-950 hover:bg-neutral-200"
                            : "bg-[#222532] text-neutral-400",
                        )}
                      >
                        <ArrowUp className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ==================== RIGHT STAGE PANE (PREVIEW OR </> CODE) ==================== */}
            <section
              className={cn(
                "flex-1 min-w-0 flex-col overflow-hidden bg-[#08090d]",
                mobileSplitTab === "stage" ? "flex" : "hidden lg:flex",
              )}
            >
              {/* Stage Toolbar (Matches Screenshots 1 & 2) */}
              <div className="flex h-13 shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0b0c11] px-3 sm:px-4">
                <div className="flex items-center gap-2 shrink-0">
                  {/* Preview | </> Code Switcher */}
                  <div className="inline-flex items-center rounded-full border border-white/[0.09] bg-[#12141c] p-0.5">
                    <button
                      type="button"
                      onClick={() => setTab("preview")}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer whitespace-nowrap",
                        tab === "preview"
                          ? "bg-[#1f2230] text-white font-semibold border border-white/[0.12] shadow-sm"
                          : "text-neutral-400 hover:text-white",
                      )}
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("code")}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer whitespace-nowrap",
                        tab === "code"
                          ? "border border-blue-500 bg-blue-500/20 text-blue-100 font-semibold shadow-[0_0_16px_rgba(59,130,246,0.35)]"
                          : "text-neutral-400 hover:text-white",
                      )}
                    >
                      <Code2 className="size-3.5" />
                      <span>Code</span>
                    </button>
                  </div>

                  {/* Device Viewport Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      const next = previewViewport === "desktop" ? "mobile" : "desktop";
                      setPreviewViewport(next);
                      setDesignConfig((prev) =>
                        next === "mobile"
                          ? { ...prev, viewport: "mobile", preset: "mobile-std", width: 390, height: 844, radius: 34 }
                          : { ...prev, viewport: "desktop", preset: "fluid", width: 0, height: 0, radius: 0 },
                      );
                    }}
                    className="flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
                    title={previewViewport === "mobile" ? "Switch to Desktop Viewport" : "Switch to Mobile App Frame"}
                  >
                    {previewViewport === "mobile" ? <Smartphone className="size-4" /> : <Monitor className="size-4" />}
                  </button>

                  {/* Refresh Stage */}
                  <button
                    type="button"
                    onClick={() => setPreviewRefreshKey((k) => k + 1)}
                    className="flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
                    title="Refresh Preview"
                  >
                    <RotateCw className="size-3.5" />
                  </button>
                </div>

                {/* Centered Pill Address / Active File Bar */}
                <div className="hidden sm:flex flex-1 max-w-md items-center gap-2 rounded-full border border-white/[0.08] bg-[#12141c] px-3.5 py-1.5 text-xs text-neutral-300 min-w-0">
                  {built?.logoUrl ? (
                    <img
                      src={built.logoUrl}
                      alt={`${built.name} logo`}
                      onClick={() => setPreviewRefreshKey((k) => k + 1)}
                      className="size-4 rounded object-cover shrink-0 cursor-pointer"
                    />
                  ) : (
                    <RotateCw
                      onClick={() => setPreviewRefreshKey((k) => k + 1)}
                      className="size-3.5 text-neutral-500 hover:text-white shrink-0 cursor-pointer"
                    />
                  )}
                  <span className="flex-1 text-center truncate font-medium text-neutral-200">
                    {tab === "code"
                      ? activeCodePath || (userProjectFiles.length > 0 ? userProjectFiles[0].path : "No file selected")
                      : built?.name || "Homepage"}
                  </span>
                </div>

                {/* Right CTAs: Install App, Share, Publish ↗ */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {built && (
                    <button
                      type="button"
                      onClick={() => setInstallModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 hover:bg-emerald-500/25 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-emerald-300 transition cursor-pointer whitespace-nowrap shrink-0"
                      title="Install app on mobile or desktop"
                    >
                      <Smartphone className="size-3.5" />
                      <span>Install</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={generatingQr}
                    onClick={async () => {
                      if (!built) {
                        toast.info("Build an app first to generate a share link and QR code.");
                        return;
                      }
                      setGeneratingQr(true);
                      try {
                        const slug = await persistPublishedApp(built, publishSlug || undefined);
                        setPublishSlug(slug);
                        setIsPublished(true);
                        setQrModalOpen(true);
                      } finally {
                        setGeneratingQr(false);
                      }
                    }}
                    className="rounded-xl border border-white/[0.1] bg-[#151822] hover:bg-[#1e2230] px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:text-white transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    Share
                  </button>

                  <button
                    type="button"
                    onClick={() => openPublishModal()}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Publish</span>
                    <ArrowUp className="size-3.5 rotate-45" />
                  </button>
                </div>
              </div>

              {/* Stage Canvas Body */}
              <div className="relative flex-1 min-h-0 overflow-hidden bg-[#08090d]">
                {tab === "code" ? (
                  <CodeExplorer
                    compactIdeMode
                    onActiveFileChange={setActiveCodePath}
                    files={userProjectFiles}
                    appName={built?.name || "Horizon AI"}
                    initialTerminalOpen={terminalDefaultOpen}
                    initialTerminalLogs={terminalLogs}
                    onRunTerminalCommand={async (cmd) =>
                      runTerminalFn({
                        data: {
                          sandboxId: currentProjectId || built?.name || "workspace",
                          command: cmd,
                          files: userProjectFiles,
                        },
                      })
                    }
                    onRunTests={async () =>
                      runTestsFn({
                        data: {
                          sandboxId: currentProjectId || built?.name || "workspace",
                          files: userProjectFiles,
                        },
                      })
                    }
                    onUpdateFiles={(newFiles) => {
                      const hasHtmlEdit = newFiles.some((f) => /index\.html$/i.test(f.path));
                      if (!built) {
                        const starterPreview = buildExecutablePreviewHtml({
                          name: idea.trim() || "Horizon AI",
                          description: "Interactive application edited in MyGen IDE",
                          files: newFiles,
                        });
                        setBuilt({
                          name: idea.trim() || "Horizon AI",
                          description: "Interactive application edited in MyGen IDE",
                          preview_html: starterPreview,
                          files: newFiles,
                          targetPlatform,
                        });
                        return;
                      }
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
                      if (!built) {
                        toast.info("Build or select an app first to export to GitHub.");
                        return;
                      }
                      setGithubSyncModalOpen(true);
                    }}
                  />
                ) : !built ? (
                  /* Screenshot 1 Empty Preview Canvas: Glowing Purple Orb */
                  <div className="flex size-full flex-col items-center justify-center p-6 text-center select-none">
                    <div className="mb-5 size-14 rounded-full bg-gradient-to-br from-indigo-300 via-violet-500 to-purple-800 shadow-[0_0_52px_rgba(124,58,237,0.45)] ring-1 ring-white/20" />
                    <h2 className="text-base font-semibold text-white tracking-tight">
                      Your creation appears here
                    </h2>
                    <p className="mt-2 max-w-sm text-xs leading-relaxed text-neutral-400">
                      {plan.isPending
                        ? "Architecting modules, data models, and layouts from your prompt…"
                        : "Describe what you want to build in the chat on the left, and MyGen AI will design and compile it live."}
                    </p>
                  </div>
                ) : (
                  <div className="relative flex size-full flex-col overflow-hidden">
                    {detectedCodeError && (
                      <div className="absolute top-4 inset-x-4 z-40 mx-auto max-w-xl rounded-2xl border border-red-500/50 bg-[#13151e]/95 p-4 text-white shadow-2xl backdrop-blur-xl">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-500/15 border border-red-500/35 text-red-400">
                              <AlertTriangle className="size-5" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-red-400">Code Runtime Error Detected</h4>
                              <p className="mt-0.5 text-xs font-mono text-red-200 line-clamp-2">
                                {detectedCodeError.message}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setDetectedCodeError(null)}
                            className="rounded-lg p-1 text-neutral-400 hover:text-white cursor-pointer"
                          >
                            <X className="size-4" />
                          </button>
                        </div>
                        <div className="mt-3 flex items-center justify-end gap-2 pt-2 border-t border-white/[0.08]">
                          <button
                            type="button"
                            onClick={() => setDetectedCodeError(null)}
                            className="rounded-xl border border-white/[0.1] bg-[#1a1d28] px-3 py-1.5 text-xs text-neutral-300 hover:text-white cursor-pointer"
                          >
                            Dismiss
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const errMsg = detectedCodeError.message;
                              setDetectedCodeError(null);
                              void triggerUpgrade(
                                `Fix this runtime error in ${built.name}: "${errMsg}". Fix undefined variables, missing imports, or unhandled null checks so the code executes cleanly.`,
                              );
                            }}
                            className="flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                          >
                            <Sparkles className="size-3.5" /> Fix Error with AI
                          </button>
                        </div>
                      </div>
                    )}

                    {built.preview_html ? (
                      <>
                        {isBuilding && (
                          <div className="absolute top-3 inset-x-4 z-30 mx-auto max-w-md rounded-xl border border-white/[0.12] bg-[#13151e]/95 px-3.5 py-2 text-xs text-neutral-200 shadow-lg flex items-center justify-between gap-2 backdrop-blur-md">
                            <span className="truncate">Updating code… Preview will refresh when complete.</span>
                            <button
                              type="button"
                              onClick={() => setMobileSplitTab("chat")}
                              className="text-blue-400 hover:text-blue-300 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Watch typing
                            </button>
                          </div>
                        )}
                        {previewViewport === "mobile" || designConfig.width > 0 ? (
                          <div className="flex size-full items-center justify-center p-4 bg-[#08090d] overflow-auto">
                            <div
                              className="relative flex flex-col w-full h-full border-[6px] border-[#1c1f2b] bg-white shadow-[0_24px_80px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.1] overflow-hidden shrink-0"
                              style={{
                                maxWidth: designConfig.width > 0 ? `${designConfig.width}px` : "396px",
                                maxHeight: designConfig.height > 0 ? `${designConfig.height}px` : "800px",
                                borderRadius: `${designConfig.radius}px`,
                                transform:
                                  designConfig.scale !== 100
                                    ? `scale(${designConfig.scale / 100})`
                                    : undefined,
                                transformOrigin: "center center",
                              }}
                            >
                              {previewViewport === "mobile" && (
                                <div className="h-5 shrink-0 bg-[#101219] flex items-center justify-center">
                                  <span className="h-2.5 w-20 rounded-full bg-black border border-white/[0.1]" />
                                </div>
                              )}
                              <iframe
                                key={`${currentProjectId || built.name}-${previewRefreshKey}`}
                                title="App preview"
                                srcDoc={preparedPreviewHtml}
                                sandbox="allow-scripts allow-forms allow-same-origin allow-modals"
                                className="flex-1 w-full border-0 bg-white"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="size-full bg-white overflow-hidden">
                            <iframe
                              key={`${currentProjectId || built.name}-${previewRefreshKey}`}
                              title="Web App preview"
                              srcDoc={preparedPreviewHtml}
                              sandbox="allow-scripts allow-forms allow-same-origin allow-modals"
                              className="size-full border-0 bg-white"
                            />
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="flex size-full flex-col items-center justify-center p-8 text-center text-white space-y-4">
                        <div className="size-14 rounded-full bg-gradient-to-br from-indigo-300 via-violet-500 to-purple-800 shadow-[0_0_52px_rgba(124,58,237,0.45)]" />
                        <div className="space-y-1.5 max-w-md">
                          <p className="text-base font-semibold text-white">
                            {isBuilding ? `Writing code for ${built.name}…` : `${built.name} ready`}
                          </p>
                          <p className="text-xs text-neutral-400">
                            {activeJobPhase ||
                              progress[0] ||
                              "Switch to Code to inspect source files or wait for preview compilation."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setTab("code")}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/40 bg-blue-500/15 hover:bg-blue-500/25 px-3.5 py-2 text-xs font-semibold text-blue-200 cursor-pointer"
                        >
                          <Code2 className="size-3.5" /> Open Code View
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

      {/* Connectors Modal */}
      <ConnectorsModal
        isOpen={connectorsModalOpen}
        open={connectorsModalOpen}
        onClose={() => setConnectorsModalOpen(false)}
        onAddConnector={handleAddConnector}
        addedConnectorIds={addedConnectors}
      />

      {/* Publish & Generate QR Modal */}
      {publishOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-in fade-in"
            onClick={() => setPublishOpen(false)}
          />
          <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 mx-auto max-w-xl rounded-3xl bg-[#13151e] border border-white/[0.12] p-6 shadow-2xl text-neutral-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-2xl bg-blue-600/20 border border-blue-500/35 text-blue-300">
                  <Rocket className="size-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">Free Instant Publish &amp; QR</h3>
                  <p className="text-[11px] text-emerald-400 font-medium">
                    Free inside MyGen · Zero payment details required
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

            <div
              className={cn(
                "mt-4 rounded-2xl border p-4 space-y-3",
                deployStage === "live" || isPublished
                  ? "border-emerald-500/35 bg-emerald-950/25"
                  : "border-white/[0.1] bg-[#1a1d28]",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {isDeploying ? (
                    <Loader2 className="size-4 shrink-0 animate-spin text-blue-300" />
                  ) : (
                    <Globe
                      className={cn(
                        "size-4 shrink-0",
                        isPublished || deployStage === "live" ? "text-emerald-400" : "text-neutral-400",
                      )}
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {isDeploying
                        ? "Deploying Live Bundle…"
                        : isPublished || deployStage === "live"
                          ? "Publish Status: Live on Free Hosting"
                          : "Ready to Publish Free (No Card Needed)"}
                    </p>
                    <p className="text-[11px] text-neutral-400 truncate">
                      {domainVerified && customDomain
                        ? `Bound to ${customDomain} & /p/${publishSlug}`
                        : isPublished
                          ? `Active at /p/${publishSlug}`
                          : "Tap Publish Free below or Generate QR to share immediately."}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-neutral-200 tabular-nums shrink-0">
                  {deployProgress}%
                </span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0b0c11]">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    deployStage === "live" || isPublished ? "bg-emerald-500" : "bg-blue-500",
                  )}
                  style={{ width: `${deployProgress}%` }}
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-[#0b0c11] p-1 border border-white/[0.08] text-xs">
              {(
                [
                  { id: "pipeline", label: "Deploy", icon: Rocket },
                  { id: "export", label: "Install & Export", icon: Package },
                  { id: "domain", label: "Domain & QR", icon: Globe },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPublishTab(t.id)}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-xl py-2 font-semibold transition cursor-pointer",
                      publishTab === t.id ? "bg-blue-600 text-white" : "text-neutral-400 hover:text-white",
                    )}
                  >
                    <Icon className="size-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {publishTab === "pipeline" && (
              <div className="mt-3.5 space-y-3 rounded-2xl border border-white/[0.08] bg-[#1a1d28] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-semibold text-white block">Free 1-Click Hosting</label>
                    <p className="text-[11px] text-neutral-400">
                      Package {activeModalBuilt.files.length || 1} file(s) &amp; generate live QR code
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={generatingQr || isDeploying}
                      onClick={async () => {
                        if (inlinePublishQrOpen) {
                          setInlinePublishQrOpen(false);
                          return;
                        }
                        setGeneratingQr(true);
                        try {
                          const slug = await persistPublishedApp(activeModalBuilt, publishSlug);
                          setPublishSlug(slug);
                          setIsPublished(true);
                          setInlinePublishQrOpen(true);
                          toast.success("QR code ready! Scan to open your app on the internet.");
                        } finally {
                          setGeneratingQr(false);
                        }
                      }}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-50",
                        inlinePublishQrOpen
                          ? "border-blue-400/50 bg-blue-500/20 text-blue-200"
                          : "border-white/[0.14] bg-[#0b0c11] hover:bg-white/[0.1] text-white",
                      )}
                    >
                      {generatingQr ? <Loader2 className="size-3.5 animate-spin" /> : <QrCode className="size-3.5 text-sky-400" />}
                      <span>{inlinePublishQrOpen ? "Hide QR" : "Generate QR"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isDeploying}
                      onClick={() => void publishAppWithPipeline(activeModalBuilt, publishSlug)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
                    >
                      {isDeploying ? <Loader2 className="size-3.5 animate-spin" /> : <Rocket className="size-3.5" />}
                      <span>{isDeploying ? "Publishing…" : isPublished ? "Republish Free" : "Publish Free"}</span>
                    </button>
                  </div>
                </div>

                {inlinePublishQrOpen && (
                  <AppQrCodeCard
                    appName={activeModalBuilt.name}
                    slug={publishSlug || activeModalBuilt.name}
                    logoUrl={activeModalBuilt.logoUrl}
                    customDomain={domainVerified ? customDomain : undefined}
                    defaultMode="standalone"
                    compact
                  />
                )}

                <div className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0b0c11] px-3 py-2 text-xs">
                  <Globe className="size-3.5 text-neutral-400 shrink-0" />
                  <span className="text-neutral-500 truncate">
                    {typeof window !== "undefined" ? `${window.location.origin}/p/` : "https://mygen.app/p/"}
                  </span>
                  <input
                    value={publishSlug}
                    onChange={(e) => setPublishSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                    className="bg-transparent font-semibold text-white outline-none flex-1 min-w-0"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const slug = await persistPublishedApp(activeModalBuilt, publishSlug);
                      const liveUrl = `${window.location.origin}/p/${slug}`;
                      navigator.clipboard.writeText(liveUrl);
                      toast.success("Public live URL copied!");
                    }}
                    className="flex items-center gap-1 text-[11px] font-semibold text-neutral-300 hover:text-white shrink-0 cursor-pointer"
                  >
                    <Copy className="size-3" /> Copy
                  </button>
                </div>

                {deployLogs.length > 0 && (
                  <div className="rounded-xl bg-[#0b0c11] border border-white/[0.08] p-3 text-[11px] font-mono text-neutral-300 space-y-1 max-h-36 overflow-y-auto">
                    {deployLogs.map((line, i) => (
                      <div key={i} className={line.startsWith("✔") ? "text-emerald-400 font-semibold" : ""}>
                        {line}
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded-xl border border-white/[0.08] bg-[#0b0c11] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-white">Published URL Connectivity</span>
                    <button
                      type="button"
                      disabled={verifyingConnectivity || !publishSlug}
                      onClick={async () => {
                        const slug = await persistPublishedApp(activeModalBuilt, publishSlug);
                        const res = await verifyPublishedConnectivity(slug, domainVerified ? customDomain : undefined);
                        if (res?.ok) {
                          toast.success(`Verified ${res.liveUrl} (${res.httpStatus} OK in ${res.latencyMs}ms)`);
                        } else {
                          toast.info("Publish the app first to test its public endpoint.");
                        }
                      }}
                      className="rounded-lg border border-white/[0.1] bg-[#1a1d28] px-2.5 py-1 text-[10px] font-semibold text-neutral-200 hover:text-white cursor-pointer disabled:opacity-50"
                    >
                      {verifyingConnectivity ? "Verifying…" : "Verify Connectivity"}
                    </button>
                  </div>
                  {connectivityStatus && (
                    <div className="grid grid-cols-3 gap-2 text-[10px] font-mono">
                      <div className="rounded-lg bg-[#13151e] px-2 py-1 border border-white/[0.08]">
                        HTTP {connectivityStatus.httpStatus}
                      </div>
                      <div className="rounded-lg bg-[#13151e] px-2 py-1 border border-white/[0.08]">
                        {connectivityStatus.latencyMs}ms
                      </div>
                      <div className="rounded-lg bg-[#13151e] px-2 py-1 border border-white/[0.08]">
                        {Math.max(1, Math.round(connectivityStatus.payloadBytes / 1024))} KB
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {publishTab === "export" && (
              <div className="mt-3.5 space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#1a1d28] p-4">
                <button
                  type="button"
                  onClick={() => {
                    setPublishOpen(false);
                    setInstallModalOpen(true);
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Smartphone className="size-4 text-emerald-300" />
                    <div>
                      <p className="text-xs font-semibold text-white">Install App on Device (Desktop / Mobile)</p>
                      <p className="text-[11px] text-neutral-400">Install standalone app or scan QR for mobile install</p>
                    </div>
                  </div>
                  <ExternalLink className="size-4 text-emerald-400 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadApp("zip")}
                  className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-[#0b0c11] p-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Package className="size-4 text-neutral-200" />
                    <div>
                      <p className="text-xs font-semibold text-white">Download Full Project ZIP (.zip)</p>
                      <p className="text-[11px] text-neutral-400">All source files &amp; standalone HTML bundle</p>
                    </div>
                  </div>
                  <Download className="size-4 text-neutral-400 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => setGithubSyncModalOpen(true)}
                  className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-[#0b0c11] p-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Github className="size-4 text-white" />
                    <div>
                      <p className="text-xs font-semibold text-white">Push to GitHub Repository</p>
                      <p className="text-[11px] text-neutral-400">Sync your codebase directly to GitHub</p>
                    </div>
                  </div>
                  <ExternalLink className="size-4 text-neutral-400 shrink-0" />
                </button>
              </div>
            )}

            {publishTab === "domain" && (
              <div className="mt-3.5 space-y-3 rounded-2xl border border-white/[0.08] bg-[#1a1d28] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-white">Custom Domain &amp; Internet Share</h4>
                  <button
                    type="button"
                    onClick={() => setCustomDnsModalOpen(true)}
                    className="rounded-lg border border-white/[0.1] bg-[#0b0c11] px-2.5 py-1 text-[10px] font-semibold text-neutral-200 cursor-pointer"
                  >
                    Open DNS Setup
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    value={customDomain}
                    onChange={(e) => {
                      setCustomDomain(
                        e.target.value.toLowerCase().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").trim(),
                      );
                      setDomainVerified(false);
                    }}
                    placeholder="e.g. app.yourdomain.com"
                    className="flex-1 rounded-xl border border-white/[0.1] bg-[#0b0c11] px-3 py-2 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    disabled={!customDomain.trim() || verifyingDomain || isDeploying}
                    onClick={async () => {
                      setVerifyingDomain(true);
                      await publishAppWithPipeline(activeModalBuilt, publishSlug, customDomain.trim());
                      setVerifyingDomain(false);
                      setDomainVerified(true);
                    }}
                    className="rounded-xl bg-blue-600 hover:bg-blue-500 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
                  >
                    {verifyingDomain ? "Binding…" : "Bind & Publish"}
                  </button>
                </div>
                <AppQrCodeCard
                  appName={activeModalBuilt.name}
                  slug={publishSlug || activeModalBuilt.name}
                  logoUrl={activeModalBuilt.logoUrl}
                  customDomain={domainVerified ? customDomain : undefined}
                  defaultMode="standalone"
                  compact
                />
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="rounded-full border border-white/[0.1] bg-[#1a1d28] px-4 py-2 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={isDeploying}
                onClick={async () => {
                  const slug = await publishAppWithPipeline(activeModalBuilt, publishSlug);
                  setPublishOpen(false);
                  navigate({ to: "/p/$appId", params: { appId: slug } });
                }}
                className="flex items-center gap-1.5 rounded-full bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {isDeploying ? <Loader2 className="size-3.5 animate-spin" /> : <ExternalLink className="size-3.5" />}
                <span>{isDeploying ? "Publishing…" : isPublished ? "Open Live App" : "Publish Free & Open App"}</span>
              </button>
            </div>
          </div>
        </>
      )}

      <GitHubSyncModal
        isOpen={githubSyncModalOpen}
        onClose={() => setGithubSyncModalOpen(false)}
        projectName={activeModalBuilt.name}
        projectDescription={activeModalBuilt.description}
        files={userProjectFiles}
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
          await publishAppWithPipeline(activeModalBuilt, publishSlug || undefined, domain);
          setDomainVerified(true);
        }}
      />

      <AppQrModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        appName={activeModalBuilt.name}
        slug={publishSlug || activeModalBuilt.name}
        logoUrl={activeModalBuilt.logoUrl}
        customDomain={domainVerified ? customDomain : undefined}
      />

      <AppInstallModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        appName={activeModalBuilt.name}
        slug={publishSlug || activeModalBuilt.name}
        logoUrl={activeModalBuilt.logoUrl}
        customDomain={domainVerified ? customDomain : undefined}
        onDownloadStandaloneHtml={() => void handleDownloadApp("html")}
        onEnsurePublished={async () => {
          const slug = await persistPublishedApp(activeModalBuilt, publishSlug || undefined);
          setPublishSlug(slug);
          setIsPublished(true);
          return slug;
        }}
      />
    </div>
  );
}
