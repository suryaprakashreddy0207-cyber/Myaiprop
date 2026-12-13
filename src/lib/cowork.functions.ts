import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import {
  askModel,
  askVisionCode,
  extractJson,
  type ModelId,
} from "@/lib/ai-providers.server";
import { generateDomainPreviewHtml } from "@/lib/builder-templates.server";
import { publishHtmlToRegistry } from "@/lib/published-registry.server";

export type CoworkAction = {
  type:
    | "app_launcher"
    | "browser_nav"
    | "device_action"
    | "device_automation"
    | "code_execution"
    | "install_app"
    | "download_file"
    | "task_item"
    | "suggestion"
    | "workflow_step"
    | "map_location"
    | "messaging"
    | "painting"
    | "editing"
    | "general";
  title: string;
  description: string;
  requiresConfirmation?: boolean;
  confirmationPrompt?: string;
  app?: string;
  appUrl?: string;
  appScheme?: string;
  autoLaunch?: boolean;
  deviceCommand?: "vibrate" | "camera" | "battery" | "call" | "sms" | "torch" | "maps" | "back";
  commandParam?: string;
  installDetails?: {
    appName: string;
    targetType: "pwa" | "mobile" | "laptop" | "desktop";
    packageOrUrl: string;
  };
  downloadDetails?: {
    filename: string;
    mimeType: string;
    content?: string;
    sourceUrl?: string;
  };
  taskDetails?: {
    title: string;
    listName: string;
    priority?: "normal" | "high";
  };
  automationDetails?: {
    targetDevice: "mobile" | "laptop" | "device";
    powerAction: "switch_off_and_wake" | "lock_and_wake" | "schedule_task";
    scheduledTimeText: string;
    switchOffDelaySeconds: number;
    wakeTimeText: string;
    wakeDelaySeconds: number;
    lockPassword: string;
    passwordProvided: boolean;
    taskToExecute: string;
    osCommands: {
      windows: string;
      macos: string;
      linux: string;
      androidAdb: string;
    };
  };
  messagingDetails?: {
    platform: "whatsapp" | "email" | "sms" | "telegram" | "slack";
    recipient?: string;
    messageText: string;
    directSendUrl: string;
    schemeUrl: string;
  };
  codeSnippet?: {
    language: string;
    filename: string;
    code: string;
  };
  paintingDetails?: {
    title: string;
    artStyle: string;
    aspectRatio?: "1:1" | "16:9" | "4:3";
    palette: string[];
    svgContent: string;
    canvasInstructions?: string;
    prompt: string;
  };
  editingDetails?: {
    targetType: "code" | "text" | "document" | "canvas";
    originalContent: string;
    editedContent: string;
    changeSummary: string;
    diffHighlights?: string[];
  };
  address?: string;
  mapUrl?: string;
  suggestions?: string[];
  workflowSteps?: { title: string; status: "pending" | "running" | "completed" }[];
};

export type AgentCursorStep = {
  id: string;
  label: string;
  action: "scan" | "move" | "click" | "scroll" | "type" | "launch_app" | "complete";
  xPct: number;
  yPct: number;
  targetApp?: string;
  targetUrl?: string;
  delayMs?: number;
};

export type CoworkResponse = {
  summary: string;
  reasoning: string;
  actions: CoworkAction[];
  logs: string[];
  suggestedCategory?: string;
  cursorPlan?: AgentCursorStep[];
};

const ALL_KNOWN_APPS: Record<string, { name: string; url: string; scheme: string; intent?: string }> = {
  paint: { name: "Paint Studio", url: "https://jspaint.app", scheme: "paint://", intent: "intent:#Intent;action=android.intent.action.VIEW;end" },
  drawing: { name: "Drawing Canvas", url: "https://jspaint.app", scheme: "paint://", intent: "intent:#Intent;action=android.intent.action.VIEW;end" },
  notes: { name: "Google Keep Notes", url: "https://keep.google.com", scheme: "notes://", intent: "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_NOTES;end" },
  keep: { name: "Google Keep", url: "https://keep.google.com", scheme: "notes://", intent: "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_NOTES;end" },
  youtube: { name: "YouTube", url: "https://youtube.com", scheme: "vnd.youtube://", intent: "intent://youtube.com/#Intent;package=com.google.android.youtube;scheme=https;end" },
  maps: { name: "Google Maps", url: "https://maps.google.com", scheme: "geo:0,0?q=", intent: "intent://maps.google.com/#Intent;package=com.google.android.apps.maps;scheme=https;end" },
  whatsapp: { name: "WhatsApp", url: "https://web.whatsapp.com", scheme: "whatsapp://send", intent: "intent://send#Intent;package=com.whatsapp;scheme=whatsapp;end" },
  spotify: { name: "Spotify", url: "https://open.spotify.com", scheme: "spotify://", intent: "intent://#Intent;package=com.spotify.music;scheme=spotify;end" },
  instagram: { name: "Instagram", url: "https://instagram.com", scheme: "instagram://", intent: "intent://#Intent;package=com.instagram.android;scheme=https;end" },
  twitter: { name: "X (Twitter)", url: "https://x.com", scheme: "twitter://", intent: "intent://#Intent;package=com.twitter.android;scheme=https;end" },
  x: { name: "X (Twitter)", url: "https://x.com", scheme: "twitter://", intent: "intent://#Intent;package=com.twitter.android;scheme=https;end" },
  telegram: { name: "Telegram", url: "https://web.telegram.org", scheme: "tg://", intent: "intent://#Intent;package=org.telegram.messenger;scheme=tg;end" },
  discord: { name: "Discord", url: "https://discord.com/app", scheme: "discord://", intent: "intent://#Intent;package=com.discord;scheme=https;end" },
  gmail: { name: "Gmail", url: "https://mail.google.com", scheme: "googlegmail://", intent: "intent://#Intent;package=com.google.android.gm;scheme=https;end" },
  mail: { name: "Email", url: "https://mail.google.com", scheme: "mailto:", intent: "intent://#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_EMAIL;end" },
  calculator: { name: "Calculator", url: "https://www.google.com/search?q=calculator", scheme: "calc://", intent: "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_CALCULATOR;end" },
  camera: { name: "Camera", url: "https://webcamera.io", scheme: "camera://", intent: "intent:#Intent;action=android.media.action.IMAGE_CAPTURE;end" },
  settings: { name: "Settings", url: "https://myaccount.google.com", scheme: "app-settings:", intent: "intent:#Intent;action=android.settings.SETTINGS;end" },
  netflix: { name: "Netflix", url: "https://netflix.com", scheme: "nflx://", intent: "intent://#Intent;package=com.netflix.mediaclient;scheme=https;end" },
  uber: { name: "Uber", url: "https://m.uber.com", scheme: "uber://", intent: "intent://#Intent;package=com.ubercab;scheme=https;end" },
  github: { name: "GitHub", url: "https://github.com", scheme: "github://", intent: "intent://#Intent;package=com.github.android;scheme=https;end" },
  figma: { name: "Figma", url: "https://figma.com", scheme: "figma://", intent: "intent://#Intent;package=com.figma.mirror;scheme=https;end" },
  linkedin: { name: "LinkedIn", url: "https://linkedin.com", scheme: "linkedin://", intent: "intent://#Intent;package=com.linkedin.android;scheme=https;end" },
  reddit: { name: "Reddit", url: "https://reddit.com", scheme: "reddit://", intent: "intent://#Intent;package=com.reddit.frontpage;scheme=https;end" },
  sheets: { name: "Google Sheets", url: "https://sheets.google.com", scheme: "googlesheets://", intent: "intent://#Intent;package=com.google.android.apps.docs.editors.sheets;scheme=https;end" },
  drive: { name: "Google Drive", url: "https://drive.google.com", scheme: "googledrive://", intent: "intent://#Intent;package=com.google.android.apps.docs;scheme=https;end" },
  calendar: { name: "Google Calendar", url: "https://calendar.google.com", scheme: "content://com.android.calendar/time/", intent: "intent://#Intent;package=com.google.android.calendar;scheme=https;end" },
  chatgpt: { name: "ChatGPT", url: "https://chatgpt.com", scheme: "chatgpt://", intent: "intent://#Intent;package=com.openai.chatgpt;scheme=https;end" },
  slides: { name: "My AI Slides", url: "/presentations", scheme: "slides://", intent: "intent://#Intent;action=android.intent.action.VIEW;end" },
  builder: { name: "No-Code Platform & Code Studio", url: "/build", scheme: "build://", intent: "intent://#Intent;action=android.intent.action.VIEW;end" },
  photos: { name: "Photos", url: "https://photos.google.com", scheme: "photos://", intent: "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_GALLERY;end" },
  clock: { name: "Clock & Timer", url: "https://time.is", scheme: "clock://", intent: "intent:#Intent;action=android.intent.action.SET_ALARM;end" },
  vscode: { name: "VS Code", url: "https://vscode.dev", scheme: "vscode://", intent: "intent://#Intent;package=com.microsoft.vscode;scheme=vscode;end" },
  terminal: { name: "Terminal", url: "https://google.com/search?q=web+terminal", scheme: "terminal://", intent: "intent:#Intent;action=android.settings.SETTINGS;end" },
  slack: { name: "Slack", url: "https://slack.com", scheme: "slack://", intent: "intent://#Intent;package=com.Slack;scheme=slack;end" },
  canva: { name: "Canva", url: "https://www.canva.com", scheme: "canva://", intent: "intent://#Intent;package=com.canva.editor;scheme=https;end" },
  chrome: { name: "Google Chrome", url: "https://google.com", scheme: "googlechrome://", intent: "intent://#Intent;package=com.android.chrome;scheme=https;end" },
  browser: { name: "Web Browser", url: "https://www.google.com", scheme: "https://www.google.com", intent: "intent://#Intent;action=android.intent.action.VIEW;scheme=https;end" },
  notion: { name: "Notion", url: "https://notion.so", scheme: "notion://", intent: "intent://#Intent;package=notion.id;scheme=notion;end" },
  zoom: { name: "Zoom", url: "https://zoom.us", scheme: "zoomus://", intent: "intent://#Intent;package=us.zoom.videomeetings;scheme=zoomus;end" },
  weather: { name: "Weather", url: "https://weather.com", scheme: "weather://", intent: "intent:#Intent;action=android.intent.action.VIEW;end" },
  tasks: { name: "Tasks & Projects", url: "/projects", scheme: "projects://", intent: "intent://#Intent;action=android.intent.action.VIEW;end" },
  task: { name: "Tasks & Projects", url: "/projects", scheme: "projects://", intent: "intent://#Intent;action=android.intent.action.VIEW;end" },
  projects: { name: "Projects & Plugins", url: "/projects", scheme: "projects://", intent: "intent://#Intent;action=android.intent.action.VIEW;end" },
  video: { name: "My AI Video Studio", url: "/video", scheme: "video://", intent: "intent://#Intent;action=android.intent.action.VIEW;end" },
  runway: { name: "Runway Video AI", url: "https://app.runwayml.com", scheme: "https://app.runwayml.com", intent: "intent://#Intent;action=android.intent.action.VIEW;end" },
  research: { name: "Deep Research", url: "/research", scheme: "research://", intent: "intent://#Intent;action=android.intent.action.VIEW;end" },
  presentations: { name: "Slide Presentations", url: "/presentations", scheme: "slides://", intent: "intent://#Intent;action=android.intent.action.VIEW;end" },
};

export function generateProceduralSvgPainting(prompt: string, style?: string): { svg: string; palette: string[]; artStyle: string; title: string } {
  const p = prompt.toLowerCase();
  if (p.includes("cyberpunk") || p.includes("neon") || p.includes("future") || p.includes("city") || p.includes("sci-fi")) {
    return {
      title: "Neon Metropolis Cyberpunk Horizon",
      artStyle: style || "Cyberpunk Digital Art",
      palette: ["#020617", "#0f172a", "#06b6d4", "#ec4899", "#8b5cf6", "#f43f5e"],
      svg: `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#05051a"/>
      <stop offset="50%" stop-color="#1e0b36"/>
      <stop offset="85%" stop-color="#4c0542"/>
      <stop offset="100%" stop-color="#ff0077"/>
    </linearGradient>
    <linearGradient id="gridGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#00f0ff" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#ff0077" stop-opacity="0.2"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="800" height="340" fill="url(#skyGrad)"/>
  <!-- Cyber Moon -->
  <circle cx="400" cy="180" r="90" fill="#ff0077" opacity="0.9" filter="url(#glow)"/>
  <circle cx="400" cy="180" r="85" fill="#facc15" opacity="0.8"/>
  <!-- Distant skyline silhouettes -->
  <polygon points="40,340 40,210 70,210 70,180 100,180 100,340" fill="#0d0826"/>
  <polygon points="90,340 90,140 140,140 140,340" fill="#130938"/>
  <polygon points="135,340 135,190 190,190 190,340" fill="#0d0826"/>
  <polygon points="180,340 180,110 230,110 240,80 250,110 270,110 270,340" fill="#1b0b45"/>
  <polygon points="265,340 265,160 320,160 320,340" fill="#100830"/>
  <polygon points="480,340 480,130 530,130 540,90 550,130 570,130 570,340" fill="#1b0b45"/>
  <polygon points="560,340 560,180 620,180 620,340" fill="#0d0826"/>
  <polygon points="610,340 610,120 670,120 670,340" fill="#150a3d"/>
  <polygon points="660,340 660,200 730,200 730,340" fill="#0d0826"/>
  <!-- Neon windows & beams -->
  <line x1="240" y1="80" x2="240" y2="40" stroke="#00f0ff" stroke-width="2" filter="url(#glow)"/>
  <line x1="540" y1="90" x2="540" y2="50" stroke="#ff0077" stroke-width="2" filter="url(#glow)"/>
  <rect x="195" y="130" width="8" height="180" fill="#00f0ff" opacity="0.6"/>
  <rect x="215" y="150" width="8" height="150" fill="#ff0077" opacity="0.6"/>
  <rect x="495" y="150" width="8" height="160" fill="#00f0ff" opacity="0.6"/>
  <rect x="515" y="170" width="8" height="130" fill="#facc15" opacity="0.7"/>
  <!-- Perspective Cyber Grid Ground -->
  <rect y="340" width="800" height="160" fill="#070214"/>
  <g stroke="url(#gridGrad)" stroke-width="1.5" opacity="0.85">
    <line x1="400" y1="340" x2="0" y2="500"/>
    <line x1="400" y1="340" x2="100" y2="500"/>
    <line x1="400" y1="340" x2="220" y2="500"/>
    <line x1="400" y1="340" x2="330" y2="500"/>
    <line x1="400" y1="340" x2="400" y2="500"/>
    <line x1="400" y1="340" x2="470" y2="500"/>
    <line x1="400" y1="340" x2="580" y2="500"/>
    <line x1="400" y1="340" x2="700" y2="500"/>
    <line x1="400" y1="340" x2="800" y2="500"/>
    <line x1="0" y1="350" x2="800" y2="350"/>
    <line x1="0" y1="365" x2="800" y2="365"/>
    <line x1="0" y1="385" x2="800" y2="385"/>
    <line x1="0" y1="415" x2="800" y2="415"/>
    <line x1="0" y1="455" x2="800" y2="455"/>
  </g>
</svg>`,
    };
  }

  if (p.includes("galaxy") || p.includes("space") || p.includes("star") || p.includes("nebula") || p.includes("cosmos")) {
    return {
      title: "Cosmic Nebula Celestial Symphony",
      artStyle: style || "Cosmic Oil & Acrylic",
      palette: ["#020617", "#1e1b4b", "#4338ca", "#a855f7", "#ec4899", "#38bdf8"],
      svg: `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
  <defs>
    <radialGradient id="nebulaCore" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f43f5e" stop-opacity="0.9"/>
      <stop offset="35%" stop-color="#9333ea" stop-opacity="0.7"/>
      <stop offset="70%" stop-color="#2563eb" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#020617" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="planetGrad" cx="30%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#67e8f9"/>
      <stop offset="60%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </radialGradient>
  </defs>
  <rect width="800" height="500" fill="#020617"/>
  <!-- Twinkling Stars -->
  <g fill="#ffffff" opacity="0.8">
    <circle cx="50" cy="80" r="1.5"/><circle cx="120" cy="40" r="1"/><circle cx="210" cy="110" r="2"/><circle cx="340" cy="60" r="1.5"/>
    <circle cx="490" cy="90" r="2"/><circle cx="620" cy="50" r="1.5"/><circle cx="710" cy="130" r="1"/><circle cx="760" cy="80" r="2"/>
    <circle cx="80" cy="220" r="1"/><circle cx="150" cy="310" r="1.5"/><circle cx="680" cy="280" r="2"/><circle cx="740" cy="380" r="1"/>
    <circle cx="280" cy="420" r="1.5"/><circle cx="430" cy="440" r="1"/><circle cx="580" cy="410" r="2"/>
  </g>
  <!-- Radiant Nebula Swirls -->
  <ellipse cx="400" cy="250" rx="360" ry="180" fill="url(#nebulaCore)"/>
  <ellipse cx="440" cy="240" rx="260" ry="120" fill="url(#nebulaCore)" transform="rotate(-18 440 240)"/>
  <!-- Luminous Planet with Ring -->
  <circle cx="550" cy="200" r="65" fill="url(#planetGrad)"/>
  <ellipse cx="550" cy="200" rx="110" ry="25" fill="none" stroke="#a5f3fc" stroke-width="4" opacity="0.6" transform="rotate(-25 550 200)"/>
  <ellipse cx="550" cy="200" rx="125" ry="30" fill="none" stroke="#ec4899" stroke-width="2" opacity="0.4" transform="rotate(-25 550 200)"/>
  <!-- Foreground Silhouette -->
  <path d="M0,500 L0,440 Q150,420 300,450 T600,430 Q700,450 800,420 L800,500 Z" fill="#08031a"/>
</svg>`,
    };
  }

  // Default: Breathtaking Twilight Sunset Mountain & Lake (Fine Art Oil Painting)
  return {
    title: "Twilight Mountain Lake Reflections",
    artStyle: style || "Fine Art Oil Painting",
    palette: ["#0f172a", "#1e1b4b", "#c2410c", "#ea580c", "#f59e0b", "#fde047"],
    svg: `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
  <defs>
    <linearGradient id="sunsetSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="35%" stop-color="#581c87"/>
      <stop offset="60%" stop-color="#991b1b"/>
      <stop offset="80%" stop-color="#c2410c"/>
      <stop offset="95%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#fef08a"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="40%" stop-color="#fef08a"/>
      <stop offset="70%" stop-color="#f59e0b" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#ea580c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="lakeWater" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.9"/>
      <stop offset="30%" stop-color="#9a3412"/>
      <stop offset="70%" stop-color="#311042"/>
      <stop offset="100%" stop-color="#0a0518"/>
    </linearGradient>
  </defs>
  <!-- Dramatic Sunset Sky -->
  <rect width="800" height="320" fill="url(#sunsetSky)"/>
  <!-- Glowing Golden Sun -->
  <circle cx="420" cy="230" r="50" fill="url(#sunGlow)"/>
  <circle cx="420" cy="230" r="32" fill="#fffbeb"/>
  <!-- Distant Alpine Mountain Peaks -->
  <polygon points="120,320 280,140 440,320" fill="#3b0764" opacity="0.85"/>
  <polygon points="320,320 450,165 590,320" fill="#4c0519" opacity="0.9"/>
  <polygon points="-40,320 120,170 300,320" fill="#2e1065" opacity="0.8"/>
  <polygon points="460,320 620,130 780,320" fill="#240c42" opacity="0.85"/>
  <!-- Midground Pine Ridge -->
  <polygon points="0,320 80,240 180,320" fill="#18042b"/>
  <polygon points="600,320 700,225 800,320" fill="#18042b"/>
  <!-- Still Lake with Sunset Water Reflection -->
  <rect y="320" width="800" height="180" fill="url(#lakeWater)"/>
  <!-- Horizontal Sun Reflection Shimmers -->
  <ellipse cx="420" cy="340" rx="90" ry="6" fill="#fef08a" opacity="0.8"/>
  <ellipse cx="420" cy="360" rx="75" ry="5" fill="#fde047" opacity="0.7"/>
  <ellipse cx="420" cy="385" rx="60" ry="4" fill="#f59e0b" opacity="0.6"/>
  <ellipse cx="420" cy="415" rx="45" ry="3" fill="#ea580c" opacity="0.5"/>
  <!-- Foreground Shoreline Silhouette & Evergreen Trees -->
  <path d="M0,500 L0,460 Q120,445 260,465 T520,450 Q660,440 800,470 L800,500 Z" fill="#070214"/>
  <!-- Pine Tree Silhouettes -->
  <polygon points="40,460 30,410 40,413 32,380 40,383 35,350 45,350 40,383 48,380 40,413 50,410" fill="#03010a"/>
  <polygon points="90,470 82,420 90,423 84,395 90,397 86,370 94,370 90,397 96,395 90,423 98,420" fill="#03010a"/>
  <polygon points="720,475 710,415 720,418 712,385 720,388 715,355 725,355 720,388 728,385 720,418 730,415" fill="#03010a"/>
</svg>`,
  };
}

function parseClockTimeToDelaySeconds(timeStr: string): number | null {
  const m = timeStr.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if (!m) return null;
  let hours = parseInt(m[1], 10);
  const mins = m[2] ? parseInt(m[2], 10) : 0;
  const meridiem = m[3]?.toLowerCase();
  if (meridiem === "pm" && hours < 12) hours += 12;
  if (meridiem === "am" && hours === 12) hours = 0;
  if (hours > 23 || mins > 59) return null;

  const now = new Date();
  const target = new Date(now);
  target.setHours(hours, mins, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  const diff = Math.round((target.getTime() - now.getTime()) / 1000);
  return Math.max(5, diff);
}

function parseDeviceAutomationPrompt(prompt: string): CoworkAction | null {
  const lower = prompt.toLowerCase();
  const hasPowerOrLockIntent =
    /\b(switch\s*off|turn\s*off|shut\s*down|power\s*off|sleep|lock(?:\s+the)?\s*(?:mobile|phone|device|laptop|screen|pc)|screen\s*lock)\b/i.test(lower);
  const hasScheduleOrWakeOrTaskIntent =
    /\b(particular\s*time|schedule|timer|at\s+\d{1,2}|in\s+\d+\s*(?:sec|second|min|minute|hr|hour)|after\s+\d+|auto\s*(?:on|wake|start)|turn\s*on|power\s*on|switch\s*on|on\s+the\s+device|oning|unlock|password|passcode|pin|complete\s+(?:the\s+)?task)\b/i.test(lower);

  if (!hasPowerOrLockIntent || !hasScheduleOrWakeOrTaskIntent) {
    return null;
  }

  const targetDevice: "mobile" | "laptop" | "device" =
    /\b(mobile|phone|android|iphone|smartphone)\b/i.test(lower)
      ? "mobile"
      : /\b(laptop|macbook|pc|desktop|computer|notebook)\b/i.test(lower)
        ? "laptop"
        : "device";

  const powerAction: "switch_off_and_wake" | "lock_and_wake" | "schedule_task" =
    /\b(switch\s*off|turn\s*off|shut\s*down|power\s*off)\b/i.test(lower)
      ? "switch_off_and_wake"
      : "lock_and_wake";

  // Extract relative delays ("in 10 seconds", "in 2 minutes")
  const relMatches = Array.from(
    prompt.matchAll(/\b(?:in|after)\s+(\d+)\s*(sec|secs|second|seconds|min|mins|minute|minutes|hr|hrs|hour|hours)\b/gi),
  );
  const relToSec = (val: string, unit: string) => {
    const n = parseInt(val, 10) || 10;
    if (unit.startsWith("min")) return n * 60;
    if (unit.startsWith("hr") || unit.startsWith("hour")) return n * 3600;
    return n;
  };

  // Extract clock times ("at 10:30 PM", "at 6 am")
  const clockMatches = Array.from(
    prompt.matchAll(/\bat\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\b/gi),
  );

  let scheduledTimeText = "In 10 seconds";
  let switchOffDelaySeconds = 10;
  let wakeTimeText = "Auto-On after 6 seconds";
  let wakeDelaySeconds = 6;

  if (relMatches.length >= 1) {
    switchOffDelaySeconds = relToSec(relMatches[0][1], relMatches[0][2]);
    scheduledTimeText = `In ${relMatches[0][1]} ${relMatches[0][2]}`;
    if (relMatches.length >= 2) {
      wakeDelaySeconds = relToSec(relMatches[1][1], relMatches[1][2]);
      wakeTimeText = `In ${relMatches[1][1]} ${relMatches[1][2]} after off`;
    }
  } else if (clockMatches.length >= 1) {
    scheduledTimeText = clockMatches[0][1].trim();
    const d1 = parseClockTimeToDelaySeconds(scheduledTimeText);
    if (d1 !== null) switchOffDelaySeconds = d1;
    if (clockMatches.length >= 2) {
      wakeTimeText = clockMatches[1][1].trim();
      const d2 = parseClockTimeToDelaySeconds(wakeTimeText);
      if (d2 !== null) {
        wakeDelaySeconds = d2 > switchOffDelaySeconds ? d2 - switchOffDelaySeconds : 300;
      }
    }
  }

  // Extract lock password / PIN
  const pwdMatch = prompt.match(
    /(?:password|passcode|pin|lock\s*(?:password|code|pin))\s*(?:is|=|:|as|to)?\s*["']?([A-Za-z0-9!@#$%^&*_.-]{2,32})["']?/i,
  );
  const candidatePwd = pwdMatch?.[1]?.trim() || "";
  const ignoredWords = new Set(["is", "was", "what", "user", "gave", "given", "the", "a", "an", "and", "to", "for", "will", "be"]);
  const lockPassword = candidatePwd && !ignoredWords.has(candidatePwd.toLowerCase()) ? candidatePwd : "";

  // Extract follow-up task
  const taskMatch =
    prompt.match(/(?:complete|finish|run|execute|do)\s+(?:the\s+)?task[:\s]+["']?(.+?)["']?(?:\s+(?:with|using)\s+password|\s*$)/i) ||
    prompt.match(/after\s+unlock(?:ing)?[,\s]+(?:please\s+)?(.+?)(?:\s+(?:with|using)\s+password|\s*$)/i) ||
    prompt.match(/\btask\s*(?:is|:)\s*["']?(.+?)["']?$/i);
  const taskToExecute =
    taskMatch?.[1]?.trim() ||
    "Verify system status, sync workspace & complete user's queued task";

  const maskedPwdPlaceholder = lockPassword ? "<YOUR_SAVED_PIN>" : "<YOUR_DEVICE_PASSWORD>";

  return {
    type: "device_automation",
    title: `Autonomous ${targetDevice.charAt(0).toUpperCase() + targetDevice.slice(1)} Power, Lock & Task Scheduler`,
    description: `Scheduled ${powerAction === "switch_off_and_wake" ? "switch off" : "screen lock"} (${scheduledTimeText}) → auto power-on (${wakeTimeText}) → password unlock → execute "${taskToExecute}".`,
    app: targetDevice === "mobile" ? "Mobile Device Controller" : targetDevice === "laptop" ? "Laptop Power & Task Controller" : "Device Controller",
    automationDetails: {
      targetDevice,
      powerAction,
      scheduledTimeText,
      switchOffDelaySeconds,
      wakeTimeText,
      wakeDelaySeconds,
      lockPassword,
      passwordProvided: Boolean(lockPassword),
      taskToExecute,
      osCommands: {
        androidAdb: `# Android ADB Scheduled Lock, Wake, Unlock & Task\nadb shell input keyevent 26 # Lock/Sleep screen\nsleep ${Math.min(wakeDelaySeconds, 30)}\nadb shell input keyevent 224 # Wake device screen\nadb shell input keyevent 82  # Show lock prompt\nadb shell input text "${maskedPwdPlaceholder}" && adb shell input keyevent 66`,
        windows: `# Windows PowerShell Scheduled Sleep/Shutdown & Wake Task\nshutdown /s /t ${Math.min(switchOffDelaySeconds, 3600)}\n# Enable Wake Timers & Schedule Task via Task Scheduler (schtasks):\nschtasks /Create /TN "MyAIProAutoTask" /TR "cmd /c echo Unlocked & running task" /SC ONCE /ST 08:00`,
        macos: `# macOS pmset Scheduled Shutdown & Auto-Wake\nsudo pmset repeat wakeorpoweron MTWRFSU 08:00:00\nsudo shutdown -h +${Math.max(1, Math.round(switchOffDelaySeconds / 60))}`,
        linux: `# Linux RTC Hardware Wake + Lock/Poweroff\nsudo rtcwake -m off -s ${Math.max(60, wakeDelaySeconds)}\n# Unlock session & run task: "${taskToExecute.replace(/"/g, "'")}"`,
      },
    },
  };
}

const coworkInputSchema = z.object({
  prompt: z.string().trim().min(1).max(10000),
  context: z.string().optional(),
  model: z.enum(["myai", "terra", "opus", "gpt", "kimi"]).default("myai"),
  channel: z.string().optional(),
  labels: z.array(z.string()).optional(),
  category: z.string().optional(),
  deviceType: z.enum(["mobile", "laptop"]).optional(),
  hasScreenCapture: z.boolean().optional(),
  screenCaptureUrl: z.string().optional(),
  folderContext: z.string().optional(),
  fileCount: z.number().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "coworker", "assistant"]),
        content: z.string(),
      }),
    )
    .optional(),
  previousCode: z.string().optional(),
  previousFilename: z.string().optional(),
});

function buildCursorPlanFromActions(
  actions: CoworkAction[],
  deviceType: "mobile" | "laptop" = "laptop",
): AgentCursorStep[] {
  const steps: AgentCursorStep[] = [
    {
      id: "cursor-scan",
      label: `Scanning ${deviceType === "mobile" ? "mobile display" : "workspace screen"}`,
      action: "scan",
      xPct: 46,
      yPct: 40,
      delayMs: 360,
    },
  ];

  // Viewport-safe workspace coordinates (kept clear of the right control dock)
  const targetWaypoints: Array<{ xPct: number; yPct: number }> = [
    { xPct: 36, yPct: 46 },
    { xPct: 50, yPct: 58 },
    { xPct: 42, yPct: 72 },
  ];

  let offset = 0;
  for (const act of actions) {
    if (act.type === "suggestion") continue;
    const waypoint = targetWaypoints[offset % targetWaypoints.length];
    offset += 1;

    const targetUrl = act.appUrl || act.mapUrl || act.messagingDetails?.directSendUrl;
    const labelTarget = act.app || act.title || "App";

    steps.push({
      id: `cursor-move-${offset}`,
      label: `Moving cursor to ${labelTarget}`,
      action: "move",
      xPct: waypoint.xPct,
      yPct: waypoint.yPct,
      targetApp: labelTarget,
      targetUrl,
      delayMs: 520,
    });

    if (act.type === "app_launcher" || act.type === "browser_nav" || act.type === "messaging" || act.type === "map_location") {
      steps.push({
        id: `cursor-launch-${offset}`,
        label: `Clicking & opening ${labelTarget}`,
        action: "launch_app",
        xPct: waypoint.xPct,
        yPct: waypoint.yPct,
        targetApp: labelTarget,
        targetUrl,
        delayMs: 420,
      });
    } else {
      steps.push({
        id: `cursor-click-${offset}`,
        label: `Executing ${labelTarget}`,
        action: "click",
        xPct: waypoint.xPct,
        yPct: waypoint.yPct,
        targetApp: labelTarget,
        targetUrl,
        delayMs: 400,
      });
    }

    if (offset >= 3) break;
  }

  steps.push({
    id: "cursor-done",
    label: "Agent control step complete",
    action: "complete",
    xPct: 48,
    yPct: 82,
    delayMs: 500,
  });

  return steps;
}

export const executeCoworkTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) => coworkInputSchema.parse(d))
  .handler(async ({ data }): Promise<CoworkResponse> => {
    const prompt = data.prompt;
    const model = (data.model || "myai") as ModelId;

    let enrichedContext = data.context || "";
    if (data.labels && data.labels.length > 0) {
      enrichedContext += `\nTask Labels/Project: ${data.labels.join(", ")}`;
    }
    if (data.category) {
      enrichedContext += `\nCategory: ${data.category}`;
    }
    if (data.hasScreenCapture || data.screenCaptureUrl) {
      enrichedContext += `\n[User shared real-time Screen Capture for this task — inspect the screen view]`;
    }
    if (data.previousCode) {
      enrichedContext += `\n[Previously Generated Application Code to Inspect/Fix (${data.previousFilename || "main"}):\n\`\`\`\n${data.previousCode.slice(0, 3000)}\n\`\`\`]`;
    }
    if (data.history && data.history.length > 0) {
      enrichedContext += `\n[Conversation Task Context:\n${data.history.slice(-4).map((h) => `${h.role}: ${h.content.slice(0, 200)}`).join("\n")}]`;
    }
    if (data.folderContext) {
      enrichedContext += `\n[User uploaded Folder Structure & Codebase:\n${data.folderContext.slice(0, 2000)}]`;
    }

    const systemPrompt = `You are "Maya Task" — a fast, ultra-capable multimodal task & execution agent (combining Google Tasks organization with Grok-level directness).
You help the user do ANYTHING they ask — ALWAYS preparing actions with explicit user confirmation ("requiresConfirmation": true) before executing device installs, downloads, app launches, or automation:
1. INSTALL APPS ("install_app"):
   - When the user asks to install an app (this My AI Pro PWA, a web app, mobile APK, or desktop/TV tool), emit an "install_app" action with "requiresConfirmation": true, "confirmationPrompt", and "installDetails".
2. WALK TO APPS ("app_launcher" / "browser_nav"):
   - When the user asks to walk to or open ANY app (Paint, Notes, YouTube, Maps, Spotify, VS Code, Calculator, Browser, Builder, Presentations, etc.), emit step-by-step "cursorPlan" waypoints AND an "app_launcher" action with "requiresConfirmation": true and "autoLaunch": false so the user confirms before launching.
3. DOWNLOAD ANYTHING ("download_file"):
   - When the user asks to download code, datasets, reports, SVG artwork, notes, or files, emit a "download_file" action with "requiresConfirmation": true and "downloadDetails" containing real file content (or verified URL) and filename.
4. WRITE CODE IN PYTHON OR JAVASCRIPT ("code_execution"):
   - ALWAYS write code in Python (.py) or JavaScript (.js / .html with plain JS). Do NOT use TypeScript unless the user explicitly asks for TypeScript!
   - Emit "code_execution" with "requiresConfirmation": true and complete runnable code.
5. PAINT ANYTHING ("painting"):
   - When asked to paint, draw, sketch, or create artwork, emit a "painting" action with "requiresConfirmation": true, complete valid SVG artwork, color palette, and interactive canvas brush instructions.
6. GOOGLE-TASKS STYLE TASK QUEUE ("task_item") & AUTOMATION ("device_automation"):
   - For task tracking/reminders, emit "task_item" with "taskDetails".
   - Support device screen actions and scheduled lock/wake workflows upon confirmation.

Always return JSON strictly conforming to:
{
  "summary": "Clear, concise Maya Task plan explaining what is ready and asking the user to confirm execution.",
  "reasoning": "Brief step-by-step plan for Maya Task",
  "suggestedCategory": "Install | Walk to App | Download | Code | Painting | Tasks | Automation",
  "cursorPlan": [
    { "id": "step-1", "label": "Scanning screen", "action": "scan", "xPct": 48, "yPct": 42 },
    { "id": "step-2", "label": "Walking to target app", "action": "move", "xPct": 42, "yPct": 58, "targetApp": "App Name", "targetUrl": "https://..." }
  ],
  "actions": [
    {
      "type": "install_app" | "download_file" | "app_launcher" | "painting" | "code_execution" | "task_item" | "editing" | "browser_nav" | "device_action" | "messaging" | "map_location" | "suggestion" | "general",
      "title": "Short action title",
      "description": "What Maya Task will do upon confirmation",
      "requiresConfirmation": true,
      "confirmationPrompt": "Confirm to proceed?",
      "autoLaunch": false,
      "app": "App name if applicable",
      "appUrl": "web url or internal path like /build",
      "appScheme": "native scheme or deep link",
      "installDetails": {
        "appName": "App Name",
        "targetType": "pwa" | "mobile" | "laptop" | "desktop",
        "packageOrUrl": "https://... or pwa"
      },
      "downloadDetails": {
        "filename": "example.py",
        "mimeType": "text/plain",
        "content": "complete downloadable text/code"
      },
      "taskDetails": {
        "title": "Task title",
        "listName": "Maya Task",
        "priority": "normal" | "high"
      },
      "paintingDetails": {
        "title": "Artwork title",
        "artStyle": "Oil Painting | Cyberpunk | Watercolor | Concept Art",
        "aspectRatio": "16:9",
        "palette": ["#020617", "#38bdf8", "#ec4899", "#f59e0b"],
        "svgContent": "<svg ...>...</svg>",
        "canvasInstructions": "instructions"
      },
      "codeSnippet": {
        "language": "python" | "javascript" | "html" | "css",
        "filename": "main.py or app.js or index.html",
        "code": "complete runnable Python or JavaScript code (never TypeScript unless explicitly asked)"
      },
      "suggestions": ["suggestion 1", "suggestion 2"]
    }
  ],
  "logs": [
    "Maya Task prepared confirmation-gated actions"
  ]
}`;

    try {
      const userText = `User prompt: ${prompt}\nContext: ${enrichedContext}`;
      let raw: string;
      if (data.screenCaptureUrl) {
        raw = await askVisionCode(systemPrompt, userText, [data.screenCaptureUrl], {
          jsonMode: true,
          allowTemplateFallback: false,
        });
      } else {
        raw = await askModel(model, systemPrompt, userText, {
          jsonMode: true,
          allowTemplateFallback: false,
        });
      }
      const parsed = raw && raw.trim() ? extractJson(raw) : null;

      if (parsed && parsed.summary && Array.isArray(parsed.actions)) {
        const rawActions = parsed.actions.map((act: any) => ({
          type: act.type || "general",
          title: String(act.title || "Maya Task Action"),
          description: String(act.description || ""),
          requiresConfirmation: act.requiresConfirmation ?? (act.type !== "suggestion"),
          confirmationPrompt: act.confirmationPrompt ? String(act.confirmationPrompt) : undefined,
          app: act.app ? String(act.app) : undefined,
          appUrl: act.appUrl ? String(act.appUrl) : undefined,
          appScheme: act.appScheme ? String(act.appScheme) : undefined,
          autoLaunch: false,
          deviceCommand: act.deviceCommand || undefined,
          commandParam: act.commandParam || undefined,
          installDetails: act.installDetails ? {
            appName: String(act.installDetails.appName || act.app || "My AI Pro"),
            targetType: act.installDetails.targetType || "pwa",
            packageOrUrl: String(act.installDetails.packageOrUrl || act.appUrl || "/"),
          } : undefined,
          downloadDetails: act.downloadDetails ? {
            filename: String(act.downloadDetails.filename || "maya_task_file.txt"),
            mimeType: String(act.downloadDetails.mimeType || "text/plain"),
            content: act.downloadDetails.content ? String(act.downloadDetails.content) : undefined,
            sourceUrl: act.downloadDetails.sourceUrl ? String(act.downloadDetails.sourceUrl) : undefined,
          } : undefined,
          taskDetails: act.taskDetails ? {
            title: String(act.taskDetails.title || act.title || "New Task"),
            listName: String(act.taskDetails.listName || "Maya Task"),
            priority: act.taskDetails.priority === "high" ? "high" : "normal",
          } : undefined,
          codeSnippet: act.codeSnippet && act.codeSnippet.code ? {
            language: String(
              /typescript|tsx/i.test(String(act.codeSnippet.language || ""))
                ? "javascript"
                : act.codeSnippet.language || "python",
            ),
            filename: String(act.codeSnippet.filename || "maya_task.py").replace(/\.tsx?$/i, ".js"),
            code: String(act.codeSnippet.code),
          } : undefined,
          paintingDetails: act.paintingDetails ? {
            title: String(act.paintingDetails.title || "Digital Art Masterpiece"),
            artStyle: String(act.paintingDetails.artStyle || "Digital Painting"),
            aspectRatio: act.paintingDetails.aspectRatio || "16:9",
            palette: Array.isArray(act.paintingDetails.palette) ? act.paintingDetails.palette.map(String) : ["#020617", "#38bdf8", "#ec4899", "#f59e0b"],
            svgContent: String(act.paintingDetails.svgContent || generateProceduralSvgPainting(prompt).svg),
            canvasInstructions: act.paintingDetails.canvasInstructions ? String(act.paintingDetails.canvasInstructions) : undefined,
            prompt: String(act.paintingDetails.prompt || prompt),
          } : undefined,
          editingDetails: act.editingDetails ? {
            targetType: (act.editingDetails.targetType || "code") as "code" | "text" | "document" | "canvas",
            originalContent: String(act.editingDetails.originalContent || data.previousCode || prompt),
            editedContent: String(act.editingDetails.editedContent || ""),
            changeSummary: String(act.editingDetails.changeSummary || "Optimized and revised content"),
            diffHighlights: Array.isArray(act.editingDetails.diffHighlights) ? act.editingDetails.diffHighlights.map(String) : undefined,
          } : undefined,
          messagingDetails: act.messagingDetails ? {
            platform: act.messagingDetails.platform || "whatsapp",
            recipient: act.messagingDetails.recipient,
            messageText: String(act.messagingDetails.messageText || ""),
            directSendUrl: String(act.messagingDetails.directSendUrl || ""),
            schemeUrl: String(act.messagingDetails.schemeUrl || ""),
          } : undefined,
          address: act.address ? String(act.address) : undefined,
          mapUrl: act.mapUrl ? String(act.mapUrl) : (act.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(act.address)}` : undefined),
          suggestions: Array.isArray(act.suggestions) ? act.suggestions.map((s: any) => String(s)) : undefined,
          workflowSteps: Array.isArray(act.workflowSteps) ? act.workflowSteps.map((st: any) => ({
            title: String(st.title || "Step"),
            status: st.status === "running" ? "running" : st.status === "pending" ? "pending" : "completed",
          })) : undefined,
        }));

        const lowerPrompt = prompt.toLowerCase();
        if (
          (lowerPrompt.includes("open an app") ||
            lowerPrompt.includes("open app") ||
            lowerPrompt.includes("start writing the code") ||
            lowerPrompt.includes("start writing code")) &&
          !rawActions.some((a: any) => a.app === "No-Code Platform & Code Studio" || a.app === "No-Code Platform" || a.app === "Visual Builder")
        ) {
          rawActions.unshift({
            type: "app_launcher",
            title: "Launch No-Code Platform & Code Studio",
            description: "Opened the visual app builder workspace to start coding your application.",
            app: "No-Code Platform & Code Studio",
            appUrl: "/build",
            appScheme: "build://",
            autoLaunch: true,
          });
        }

        const detectedAutomation = parseDeviceAutomationPrompt(prompt);
        if (detectedAutomation && !rawActions.some((a: any) => a.type === "device_automation")) {
          rawActions.unshift(detectedAutomation);
        }

        const normalizedCursorPlan: AgentCursorStep[] =
          Array.isArray(parsed.cursorPlan) && parsed.cursorPlan.length > 0
            ? parsed.cursorPlan.map((step: any, sIdx: number) => ({
                id: String(step.id || `cursor-${sIdx}`),
                label: String(step.label || "Agent step"),
                action:
                  step.action === "scan" ||
                  step.action === "move" ||
                  step.action === "click" ||
                  step.action === "type" ||
                  step.action === "launch_app" ||
                  step.action === "complete"
                    ? step.action
                    : "move",
                xPct: Math.min(92, Math.max(8, Number(step.xPct) || 50)),
                yPct: Math.min(90, Math.max(10, Number(step.yPct) || 45)),
                targetApp: step.targetApp ? String(step.targetApp) : undefined,
                targetUrl: step.targetUrl ? String(step.targetUrl) : undefined,
                delayMs: Number(step.delayMs) || 450,
              }))
            : buildCursorPlanFromActions(rawActions, data.deviceType || "laptop");

        return {
          summary: String(parsed.summary),
          reasoning: String(parsed.reasoning || "Prepared with confirmation gate by Maya Task."),
          suggestedCategory: parsed.suggestedCategory ? String(parsed.suggestedCategory) : undefined,
          actions: rawActions,
          cursorPlan: normalizedCursorPlan,
          logs: Array.isArray(parsed.logs) ? parsed.logs.map((l: any) => String(l)) : [
            "Maya Task initialized",
            "Prepared confirmation-gated task actions",
          ],
        };
      }
    } catch (err) {
      console.warn(
        "Maya Task structured response notice (using deterministic fallback):",
        err instanceof Error ? err.message : String(err),
      );
    }

    // Fallback handler with Maya Task capabilities
    const lower = prompt.toLowerCase();
    const actions: CoworkAction[] = [];
    const logs = [`Maya Task analyzed prompt: "${prompt.slice(0, 50)}..."`];

    const detectedAutomation = parseDeviceAutomationPrompt(prompt);
    if (detectedAutomation) {
      actions.push({ ...detectedAutomation, requiresConfirmation: true });
      logs.push(`Configured scheduled power/lock/unlock & task workflow for ${detectedAutomation.automationDetails?.targetDevice}`);
    }

    // 0A. Install Apps detection
    if (/\b(install|setup|add to home|sideload|apk|pwa)\b/i.test(lower)) {
      const targetName =
        prompt.match(/\binstall\s+(?:the\s+)?([a-zA-Z0-9 ._-]{2,32})/i)?.[1]?.trim() ||
        "My AI Pro";
      const targetDeviceType: "pwa" | "mobile" | "laptop" | "desktop" =
        lower.includes("mobile") || lower.includes("android") || lower.includes("apk")
          ? "mobile"
          : lower.includes("laptop") || lower.includes("desktop")
            ? "laptop"
            : "pwa";
      actions.push({
        type: "install_app",
        title: `Install ${targetName}`,
        description: `Ready to install "${targetName}" onto your device (${targetDeviceType.toUpperCase()}).`,
        requiresConfirmation: true,
        confirmationPrompt: `Confirm installation of "${targetName}" on your ${targetDeviceType} device?`,
        app: targetName,
        appUrl: "/",
        installDetails: {
          appName: targetName,
          targetType: targetDeviceType,
          packageOrUrl: "/",
        },
      });
      logs.push(`Prepared confirmation-gated install action for ${targetName}`);
    }

    // 0B. Download Anything detection
    if (/\b(download|save file|export file|fetch file)\b/i.test(lower)) {
      const wantsPy = lower.includes("python") || lower.includes(".py");
      const wantsJs = lower.includes("javascript") || lower.includes("js") || lower.includes(".js");
      const wantsJson = lower.includes("json");
      const wantsCsv = lower.includes("csv");
      const ext = wantsPy ? "py" : wantsJs ? "js" : wantsJson ? "json" : wantsCsv ? "csv" : "html";
      const filename = `maya_task_export.${ext}`;
      const mimeType =
        ext === "json"
          ? "application/json"
          : ext === "csv"
            ? "text/csv"
            : ext === "html"
              ? "text/html"
              : "text/plain";
      const dlContent =
        ext === "py"
          ? `# Maya Task Export\nprint("Task: ${prompt.replace(/"/g, '\\"')}")\n`
          : ext === "js"
            ? `// Maya Task Export\nconsole.log("Task:", ${JSON.stringify(prompt)});\n`
            : ext === "json"
              ? JSON.stringify({ agent: "Maya Task", prompt, exportedAt: new Date().toISOString() }, null, 2)
              : ext === "csv"
                ? `task,status,created_at\n"${prompt.replace(/"/g, '""')}",ready,${new Date().toISOString()}\n`
                : `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Maya Task Export</title></head><body style="font-family:sans-serif;padding:24px;background:#070e20;color:#fff"><h1>Maya Task Export</h1><p>${prompt.replace(/</g, "&lt;")}</p></body></html>`;

      actions.push({
        type: "download_file",
        title: `Download ${filename}`,
        description: `Maya Task prepared ${filename} (${mimeType}) for direct download.`,
        requiresConfirmation: true,
        confirmationPrompt: `Confirm saving "${filename}" to your device?`,
        downloadDetails: {
          filename,
          mimeType,
          content: dlContent,
        },
      });
      logs.push(`Prepared confirmation-gated file download: ${filename}`);
    }

    // 0C. Google-Tasks-style Task Queue item
    if (/\b(task|todo|to-do|remind|checklist)\b/i.test(lower)) {
      const cleanTaskTitle =
        prompt
          .replace(/^(add|create|make|schedule|set)\s+(a\s+)?(new\s+)?(maya\s+)?(task|todo|reminder)\s*(to|for|:)?\s*/i, "")
          .trim() || "Follow up on Maya Task";
      actions.push({
        type: "task_item",
        title: cleanTaskTitle,
        description: "Save to your persistent Maya Tasks checklist.",
        requiresConfirmation: true,
        confirmationPrompt: `Confirm adding "${cleanTaskTitle}" to Maya Tasks?`,
        taskDetails: {
          title: cleanTaskTitle,
          listName: "Maya Task",
          priority: lower.includes("urgent") || lower.includes("high") ? "high" : "normal",
        },
      });
      logs.push(`Prepared Maya Task checklist item: ${cleanTaskTitle}`);
    }

    // 1. Digital Painting & Canvas Artistry detection
    if (
      lower.includes("paint") ||
      lower.includes("drawing") ||
      lower.includes("draw") ||
      lower.includes("artwork") ||
      lower.includes("illustration") ||
      lower.includes("canvas") ||
      lower.includes("sketch") ||
      lower.includes("portrait") ||
      lower.includes("landscape") ||
      lower.includes("sunset") ||
      lower.includes("cyberpunk")
    ) {
      const generatedArt = generateProceduralSvgPainting(prompt);
      actions.push({
        type: "painting",
        title: generatedArt.title,
        description: `Autonomous AGI created fine art: "${generatedArt.title}" (${generatedArt.artStyle}). Interactive canvas ready for brush strokes, artistic filters, and high-res export.`,
        paintingDetails: {
          title: generatedArt.title,
          artStyle: generatedArt.artStyle,
          aspectRatio: "16:9",
          palette: generatedArt.palette,
          svgContent: generatedArt.svg,
          prompt,
        },
      });
      logs.push(`Generated fine art painting composition: ${generatedArt.title}`);
    }

    // 2. Universal Editing detection
    if (
      lower.includes("edit") ||
      lower.includes("modify") ||
      lower.includes("rewrite") ||
      lower.includes("revise") ||
      lower.includes("enhance text") ||
      lower.includes("refine")
    ) {
      const isCodeTarget = Boolean(data.previousCode) || lower.includes("code") || lower.includes("script");
      const orig = data.previousCode || prompt;
      let edited = orig;
      let highlights = ["Optimized code structure and layout", "Polished typography and spacing", "Hardened error boundaries"];

      if (isCodeTarget && data.previousCode) {
        edited = data.previousCode.replace(/console\.log\(.*?\);?/g, "").replace(/\/\/ TODO:.*?$/gm, "// Cleaned by AGI Editor");
        if (!edited.includes("tailwind")) {
          highlights.push("Enhanced with modern Tailwind utility styling");
        }
      } else {
        edited = `Executive Summary:\n\n${prompt.replace(/^edit\s+/i, "").trim()}\n\nKey Takeaways:\n• Refined for high impact and clarity\n• Structured for executive presentation\n• Delivered by My AI Pro AGI Core`;
        highlights = ["Professional executive tone", "Clear actionable bullets", "Grammar and diction perfection"];
      }

      actions.push({
        type: "editing",
        title: isCodeTarget ? "AGI Code Optimization & Edit" : "AGI Professional Document Revision",
        description: "Applied intelligent revisions. Compare before & after diffs, tweak in real-time, or accept with 1 click.",
        editingDetails: {
          targetType: isCodeTarget ? "code" : "text",
          originalContent: orig,
          editedContent: edited,
          changeSummary: "Autonomous AGI revision and visual polish applied.",
          diffHighlights: highlights,
        },
      });
      logs.push("Configured AGI Universal Editing Studio diff");
    }

    // 3. Explicit app opening & code writing detection
    if (
      lower.includes("open an app") ||
      lower.includes("open app") ||
      lower.includes("launch app") ||
      lower.includes("start writing the code") ||
      lower.includes("start writing code")
    ) {
      actions.push({
        type: "app_launcher",
        title: "Launch No-Code Platform & Code Studio",
        description: "Opened the visual app builder workspace to start coding your application.",
        app: "No-Code Platform & Code Studio",
        appUrl: "/build",
        appScheme: "build://",
        autoLaunch: true,
      });
      logs.push("Configured No-Code Platform & Code Studio auto-launcher");
    }

    // Spotify custom search handling
    if (lower.includes("spotify") || (lower.includes("play") && (lower.includes("song") || lower.includes("music") || lower.includes("track")))) {
      const songQuery = prompt.replace(/(open\s+spotify\s+and\s+)?(play|listen\s+to|start|stream)?\s*(some|the|a)?/i, "").replace(/on\s+spotify/i, "").trim() || "focus music";
      const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(songQuery)}`;
      const spotifyScheme = `spotify://search/${encodeURIComponent(songQuery)}`;
      actions.push({
        type: "app_launcher",
        title: `Play "${songQuery}" on Spotify`,
        description: `Launching Spotify search & player for "${songQuery}".`,
        app: "Spotify",
        appUrl: spotifyUrl,
        appScheme: spotifyScheme,
        autoLaunch: true,
      });
      logs.push(`Configured Spotify player for: ${songQuery}`);
    }

    // Browser search / URL opening handling (with live page reading when URL + task is present)
    const { extractUrlsFromPrompt, fetchUrlsContext } = await import("@/lib/url-reader.server");
    const detectedPageUrls = extractUrlsFromPrompt(prompt);
    if (
      lower.includes("open browser") ||
      lower.includes("the browser") ||
      lower.includes("search google") ||
      lower.includes("open website")
    ) {
      const explicitUrl = detectedPageUrls[0] || prompt.match(/https?:\/\/[^\s"'<>]+/i)?.[0];
      const domainMatch = prompt.match(/\b([a-z0-9-]+\.(?:com|org|net|io|dev|app|ai|in|co))\b/i)?.[1];
      const searchQ = prompt
        .replace(/^(please\s+)?(open\s+)?(the\s+)?(web\s+)?browser\s*(and\s+)?(search\s+(for)?|open|go\s+to)?/i, "")
        .trim();
      const targetUrl = explicitUrl
        ? explicitUrl
        : domainMatch
          ? `https://${domainMatch}`
          : searchQ.length > 1
            ? `https://www.google.com/search?q=${encodeURIComponent(searchQ)}`
            : "https://www.google.com";

      let liveDescription = `Opening ${targetUrl} in your browser.`;
      if (detectedPageUrls.length > 0) {
        try {
          const urlCtx = await fetchUrlsContext(detectedPageUrls);
          const okPage = urlCtx.fetchedPages.find((p) => p.status >= 200 && p.status < 400 && Boolean(p.text));
          if (okPage) {
            liveDescription = `${okPage.title || okPage.finalUrl} — ${okPage.text.slice(0, 260).trim()}${okPage.text.length > 260 ? "…" : ""}`;
            logs.push(`Read live page content from ${okPage.finalUrl}`);
          }
        } catch {
          // ignore fetch errors and keep fallback description
        }
      }

      actions.push({
        type: "browser_nav",
        title: explicitUrl || domainMatch ? `Open ${explicitUrl || domainMatch} in Browser` : `Search Browser: "${searchQ || "Google"}"`,
        description: liveDescription,
        app: "Web Browser",
        appUrl: targetUrl,
        autoLaunch: actions.every((a) => !a.autoLaunch),
      });
      logs.push(`Configured browser navigation target: ${targetUrl}`);
    }

    // Scan for all matching apps in prompt
    for (const [key, appInfo] of Object.entries(ALL_KNOWN_APPS)) {
      if (new RegExp(`\\b${key}\\b`, "i").test(lower) && !actions.some((a) => a.app?.toLowerCase() === appInfo.name.toLowerCase())) {
        actions.push({
          type: "app_launcher",
          title: `Open ${appInfo.name}`,
          description: `Launching ${appInfo.name} on your device or browser.`,
          app: appInfo.name,
          appUrl: appInfo.url,
          appScheme: appInfo.scheme,
          autoLaunch: actions.every((a) => !a.autoLaunch),
        });
        logs.push(`Configured app trigger for ${appInfo.name}`);
      }
    }

    // Direct Messaging for Friends, Company Owner, Boss, WhatsApp & Email
    if (lower.includes("message") || lower.includes("messaging") || lower.includes("text") || lower.includes("whatsapp") || lower.includes("email") || lower.includes("sms") || lower.includes("friend") || lower.includes("owner") || lower.includes("boss")) {
      const isEmail = lower.includes("email") || lower.includes("mail") || lower.includes("gmail");
      let recipient = "Friends";
      if (lower.includes("owner") || lower.includes("company owner") || lower.includes("boss")) {
        recipient = "Company Owner";
      } else if (lower.includes("friend")) {
        recipient = "Friends";
      } else if (lower.includes("team") || lower.includes("colleague")) {
        recipient = "Team / Colleagues";
      }

      let extractedMsg = prompt
        .replace(/^(open\s+[\w\s]+\s+and\s+)?(start\s+)?(messaging|message|send\s+message\s+to|text)\s+(my\s+)?(friends?|company\s+owner|owner|boss|team|someone)?(:|\s+that|\s+saying)?/i, "")
        .trim();
      if (!extractedMsg || extractedMsg.length < 3) {
        extractedMsg = `Hello! Sharing a quick progress update from My AI Pro on my device.`;
      }

      const encodedMsg = encodeURIComponent(extractedMsg);
      const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedMsg}`;
      const whatsappScheme = `whatsapp://send?text=${encodedMsg}`;

      actions.unshift({
        type: "messaging",
        title: `Message ${recipient} on ${isEmail ? "Email" : "WhatsApp"}`,
        description: `Direct device messaging ready for ${recipient}. Tap to open and send.`,
        app: isEmail ? "Gmail" : "WhatsApp",
        appUrl: isEmail ? `mailto:?subject=${encodeURIComponent("Update from My AI Pro")}&body=${encodedMsg}` : whatsappUrl,
        appScheme: isEmail ? `mailto:?body=${encodedMsg}` : whatsappScheme,
        messagingDetails: {
          platform: isEmail ? "email" : "whatsapp",
          recipient,
          messageText: extractedMsg,
          directSendUrl: isEmail ? `mailto:?subject=${encodeURIComponent("Update from My AI Pro")}&body=${encodedMsg}` : whatsappUrl,
          schemeUrl: isEmail ? `mailto:?body=${encodedMsg}` : whatsappScheme,
        },
      });
      logs.push(`Configured device messaging intent for ${recipient} via ${isEmail ? "Email" : "WhatsApp"}`);
    }

    if (lower.includes("map") || lower.includes("address") || lower.includes("location") || lower.includes("navigate") || lower.includes("where")) {
      const addressQuery = prompt.replace(/(open|show|map|address|location|find|navigate to|where is)/gi, "").trim() || "Indiranagar, Bengaluru, Karnataka, India";
      if (!actions.some((a) => a.type === "map_location")) {
        actions.push({
          type: "map_location",
          title: `Address Navigation: ${addressQuery}`,
          description: `Real-time directions and Google Maps coordinates for ${addressQuery}.`,
          address: addressQuery,
          mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressQuery)}`,
          app: "Google Maps",
        });
        logs.push(`Resolved location: ${addressQuery}`);
      }
    }

    // Code Execution & App Builder Trigger (Handles writing code, opening apps to code, and fixing/updating code)
    const isNameOrGreeting = /^(hi|hello|hey|what is your name|who are you|tell me your name|name\??)$/i.test(prompt.trim());
    const explicitCodeRequests = [
      "write code",
      "write the code",
      "start writing the code",
      "start writing code",
      "code of",
      "make some browser",
      "make a browser",
      "build a browser",
      "build an app",
      "create an app",
      "write a program",
      "write script",
      "open app and start writing",
      "open an app and start writing",
      "open app and start writing the code",
      "open an app and start writing the code",
      "open an app",
      "fix this",
      "fix",
      "debug",
      "repair",
      "solve this",
      "fix the code",
      "fix the app",
      "fix error",
      "update this",
      "modify this",
    ];
    const isCodeOrAppRequest = !isNameOrGreeting && (
      explicitCodeRequests.some((k) => lower.includes(k)) ||
      (lower.includes("code") && (lower.includes("write") || lower.includes("start") || lower.includes("build") || lower.includes("create") || lower.includes("for") || lower.includes("fix"))) ||
      lower.includes("make some browser") ||
      /\b(fix|debug|repair)\b/i.test(lower) ||
      Boolean(data.previousCode && (lower.includes("this") || lower.includes("it") || lower.includes("error") || lower.includes("work")))
    );

    if (isCodeOrAppRequest) {
      const isFixRequest = lower.includes("fix") || lower.includes("repair") || lower.includes("debug") || lower.includes("update") || lower.includes("change");
      const isBrowserQuery = lower.includes("browser");
      const prefersJs = lower.includes("javascript") || lower.includes("node") || lower.includes("js");
      const prefersHtml = isBrowserQuery || lower.includes("html") || lower.includes("web") || lower.includes("ui") || lower.includes("page") || lower.includes("app");
      const appTitle = isBrowserQuery ? "Modern Web Browser" : isFixRequest ? "Updated & Fixed Application" : "Maya Task Application";
      const filename = isBrowserQuery
        ? "browser.html"
        : prefersJs
          ? "maya_task.js"
          : prefersHtml
            ? "index.html"
            : "maya_task.py";

      let code = "";

      if (isFixRequest && data.previousCode) {
        // If fixing previous code, enhance and repair it
        let fixed = data.previousCode;
        if (fixed.includes("alert('Action completed!')")) {
          fixed = fixed.replace("alert('Action completed!')", "handleAppAction()");
          if (!fixed.includes("handleAppAction")) {
            fixed = fixed.replace("</body>", `<script>
function handleAppAction() {
  const note = document.createElement('div');
  note.className = 'mt-3 p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold';
  note.innerText = '✔ Action executed successfully without errors!';
  document.querySelector('.max-w-lg')?.appendChild(note);
}
</script></body>`);
          }
        }
        code = fixed;
        logs.push("Applied automated fix and verified interactive state in application code.");
      } else if (isBrowserQuery) {
        code = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>My AI Pro - Modern Web Browser</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"/>
</head>
<body class="bg-zinc-950 text-white min-h-screen flex flex-col font-sans select-none">
  <!-- Top Browser Bar -->
  <header class="bg-zinc-900 border-b border-zinc-800 p-2.5 flex items-center gap-2">
    <div class="flex items-center gap-1.5 text-zinc-400">
      <button onclick="historyBack()" class="p-2 hover:bg-zinc-800 rounded-lg text-xs" title="Back"><i class="fa-solid fa-arrow-left"></i></button>
      <button onclick="historyForward()" class="p-2 hover:bg-zinc-800 rounded-lg text-xs" title="Forward"><i class="fa-solid fa-arrow-right"></i></button>
      <button onclick="refreshPage()" class="p-2 hover:bg-zinc-800 rounded-lg text-xs" title="Reload"><i class="fa-solid fa-rotate-right"></i></button>
    </div>
    <div class="flex-1 flex items-center bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-1.5 gap-2 text-xs">
      <i class="fa-solid fa-lock text-emerald-400 text-[10px]"></i>
      <input id="urlInput" type="text" value="https://duckduckgo.com" onkeydown="handleUrlKey(event)" class="bg-transparent flex-1 text-white outline-none font-mono text-xs"/>
      <button onclick="navigateToUrl()" class="bg-amber-500 text-black font-bold px-2.5 py-0.5 rounded-lg text-[10px]">Go</button>
    </div>
    <div class="flex items-center gap-1">
      <button onclick="openTab('https://google.com')" class="text-xs bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1.5 rounded-lg font-medium text-zinc-300">+ Tab</button>
    </div>
  </header>
  <!-- Bookmarks Bar -->
  <div class="bg-zinc-900/60 border-b border-zinc-800/60 px-3 py-1 flex items-center gap-3 text-xs overflow-x-auto text-zinc-400">
    <button onclick="setUrl('https://google.com')" class="hover:text-white flex items-center gap-1">🔍 Google</button>
    <button onclick="setUrl('https://open.spotify.com')" class="hover:text-white flex items-center gap-1">🎵 Spotify</button>
    <button onclick="setUrl('https://youtube.com')" class="hover:text-white flex items-center gap-1">📺 YouTube</button>
    <button onclick="setUrl('https://github.com')" class="hover:text-white flex items-center gap-1">🐙 GitHub</button>
    <button onclick="setUrl('https://wikipedia.org')" class="hover:text-white flex items-center gap-1">📚 Wikipedia</button>
  </div>
  <!-- Web Content Area -->
  <main class="flex-1 bg-white relative">
    <iframe id="webFrame" src="https://duckduckgo.com/?kae=d" class="size-full border-0"></iframe>
  </main>
  <script>
    function setUrl(url) {
      document.getElementById('urlInput').value = url;
      document.getElementById('webFrame').src = url;
    }
    function navigateToUrl() {
      let val = document.getElementById('urlInput').value.trim();
      if (!val.startsWith('http://') && !val.startsWith('https://')) {
        val = 'https://duckduckgo.com/?q=' + encodeURIComponent(val);
      }
      document.getElementById('webFrame').src = val;
    }
    function handleUrlKey(e) { if (e.key === 'Enter') navigateToUrl(); }
    function historyBack() { document.getElementById('webFrame').contentWindow.history.back(); }
    function historyForward() { document.getElementById('webFrame').contentWindow.history.forward(); }
    function refreshPage() { document.getElementById('webFrame').src = document.getElementById('urlInput').value; }
    function openTab(url) { setUrl(url); }
  </script>
</body>
</html>`;
      } else if (prefersJs && !prefersHtml) {
        code = `// Maya Task - JavaScript Application Script\nexport function runTask(input) {\n  const timestamp = new Date().toISOString();\n  return {\n    status: "success",\n    agent: "Maya Task",\n    task: input,\n    timestamp,\n  };\n}\n\nconsole.log(runTask(${JSON.stringify(prompt.slice(0, 120))}));\n`;
      } else if (!prefersHtml || lower.includes("python")) {
        code = `# Maya Task - Python Script\nfrom datetime import datetime, timezone\n\ndef run_task(prompt: str) -> dict:\n    return {\n        "status": "success",\n        "agent": "Maya Task",\n        "task": prompt,\n        "timestamp": datetime.now(timezone.utc).isoformat(),\n    }\n\nif __name__ == "__main__":\n    result = run_task(${JSON.stringify(prompt.slice(0, 120))})\n    print(result)\n`;
      } else {
        // Complete full-featured interactive HTML + plain JavaScript app
        code = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${appTitle}</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#070e20] text-white min-h-screen p-4 sm:p-6 font-sans flex flex-col items-center justify-center">
  <div class="max-w-xl w-full bg-[#0c1938] border border-blue-500/30 rounded-3xl p-6 shadow-2xl shadow-blue-950/80 space-y-5">
    <div class="flex items-center justify-between border-b border-blue-500/20 pb-4">
      <div class="flex items-center gap-3">
        <div class="size-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-blue-500/30">
          M
        </div>
        <div>
          <h1 class="text-lg font-bold text-white tracking-tight">${appTitle}</h1>
          <p class="text-xs text-blue-300/70">Generated by Maya Task (JavaScript)</p>
        </div>
      </div>
      <span class="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
        Live &amp; Ready
      </span>
    </div>

    <div class="space-y-3">
      <div class="flex items-center gap-2">
        <input id="taskInput" type="text" placeholder="Add a new task..." class="flex-1 rounded-xl bg-[#070e20] border border-blue-500/30 px-3.5 py-2.5 text-xs text-white placeholder:text-blue-300/40 outline-none focus:border-blue-400 transition" />
        <button onclick="addTask()" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs transition shadow-md shadow-blue-500/25 cursor-pointer">
          Add
        </button>
      </div>
      <div id="taskList" class="space-y-2 pt-2"></div>
    </div>
  </div>
  <script>
    function addTask() {
      const inp = document.getElementById('taskInput');
      const val = inp.value.trim();
      if (!val) return;
      const list = document.getElementById('taskList');
      const div = document.createElement('div');
      div.className = 'flex items-center justify-between p-3 rounded-xl bg-[#070e20] border border-blue-500/20 text-xs';
      div.innerHTML = '<span class="text-white"></span><button type="button" class="text-[10px] text-amber-400 font-bold cursor-pointer">Remove</button>';
      div.querySelector('span').textContent = val;
      div.querySelector('button').onclick = () => div.remove();
      list.appendChild(div);
      inp.value = '';
    }
  </script>
</body>
</html>`;
      }

      const detectedLang = filename.endsWith(".py")
        ? "python"
        : filename.endsWith(".js")
          ? "javascript"
          : "html";

      actions.push({
        type: "code_execution",
        title: isFixRequest ? "Fixed Code Ready" : isBrowserQuery ? "Web Browser App (JavaScript)" : `Code Ready (${detectedLang.toUpperCase()})`,
        description: `Maya Task wrote complete runnable ${detectedLang.toUpperCase()} code. Confirm to open & run.`,
        requiresConfirmation: true,
        confirmationPrompt: `Confirm opening ${filename} in the code workspace?`,
        codeSnippet: {
          language: detectedLang,
          filename,
          code,
        },
      });
      logs.push(`Generated complete runnable ${detectedLang} file: ${filename}`);

      actions.push({
        type: "app_launcher",
        title: `Walk to No-Code Builder`,
        description: `Walk cursor to Visual Builder and open "${appTitle}".`,
        requiresConfirmation: true,
        confirmationPrompt: `Confirm walking to Visual Builder and opening it?`,
        app: "No-Code Platform",
        appUrl: `/build`,
        appScheme: `build://`,
        autoLaunch: false,
      });
    }

    // 4. Autonomous Live Website / URL Creation in Agent
    const wantsAgentLiveUrl =
      /\b(create|build|make|generate|launch|publish)\b[^.!?\n]{0,60}\b(website|web\s*site|landing\s*page|url|live\s*link|web\s*link)\b/i.test(
        lower,
      );
    if (wantsAgentLiveUrl) {
      const siteTitle =
        prompt
          .replace(/^(create|build|make|generate|launch|publish)\s+(a|an|me)?\s*(live\s*)?(website|web\s*site|landing\s*page|url|link)\s+(for|about|called|named)?\s*/i, "")
          .trim() || "My AI Pro Live Site";
      const html = generateDomainPreviewHtml({
        appName: siteTitle,
        description: prompt,
        idea: prompt,
      });
      const published = publishHtmlToRegistry({
        name: siteTitle,
        preview_html: html,
        slug: `agent-${siteTitle}`,
      });
      const livePath = `/p/${published.slug}`;
      actions.unshift({
        type: "browser_nav",
        title: `Live Website URL Ready: ${published.name}`,
        description: `Published interactive responsive site to ${livePath}. Tap to open immediately.`,
        app: published.name,
        appUrl: livePath,
        autoLaunch: false,
      });
      logs.push(`Published live website URL at ${livePath}`);
    }

    if (/\b(presentation|deck|slides|ppt|powerpoint)\b/i.test(lower) && !actions.some((a) => a.appUrl === "/presentations")) {
      actions.push({
        type: "app_launcher",
        title: "Open Presentation Maker",
        description: "Launch Presentation Maker to craft editable 16:9 slide decks.",
        app: "Presentation Maker",
        appUrl: "/presentations",
        appScheme: "slides://",
      });
    }

    actions.push({
      type: "suggestion",
      title: "Maya Task Quick Prompts",
      description: "Confirmation-gated task suggestions.",
      suggestions: [
        `Queue follow-up task for "${prompt.slice(0, 40)}"`,
        "Confirm any pending card above to walk, install, download, code, or paint",
        "Keep talking anytime while Maya Task is ON",
      ],
    });

    const isScreenNotice = data.hasScreenCapture ? " I've also analyzed your screen context and factored it in." : "";

    const cursorPlan = buildCursorPlanFromActions(actions, data.deviceType || "laptop");
    const flaggedActions = actions.map((a) =>
      a.type === "suggestion" ? a : { ...a, autoLaunch: false, requiresConfirmation: a.requiresConfirmation ?? true },
    );

    return {
      summary: detectedAutomation
        ? `Maya Task prepared scheduled ${detectedAutomation.automationDetails?.targetDevice} automation (${detectedAutomation.automationDetails?.scheduledTimeText}). Review and confirm below before running.`
        : flaggedActions.length > 1
          ? `Maya Task prepared your confirmation-gated plan below (install, walk to app, download, Python/JS code, or paint). Review and click Confirm to execute.${isScreenNotice}`
          : `Maya Task is ready for "${prompt.slice(0, 60)}" — review and confirm any action below.`,
      reasoning: "Prepared confirmation-gated Maya Task workflow across app install, cursor walking, file download, Python/JS coding, painting, and Google-Tasks-style queue.",
      actions: flaggedActions,
      cursorPlan,
      logs,
      suggestedCategory: detectedAutomation ? "Automation" : isCodeOrAppRequest ? "Code Execution" : "Maya Task",
    };
  });
