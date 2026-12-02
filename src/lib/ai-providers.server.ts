/** Multi-provider chat + image helpers (server only). */
import fs from "node:fs";
import path from "node:path";
import { generateDomainPreviewHtml } from "@/lib/builder-templates.server";
import {
  renderMyAIArtworkSvgDataUrl,
  applyProprietaryImageEditOverlay,
} from "@/lib/myai-image-engine.server";
import { getTrainedImageModelServer } from "@/lib/image-models.server";
import type { TrainedStyleProfile } from "@/lib/image-model-store";

export type ModelId = "myai" | "terra" | "opus" | "gpt" | "kimi";

export const MODEL_LABELS: Record<ModelId, string> = {
  myai: "My AI 1.1",
  terra: "My AI 2.0 Terra",
  opus: "Opus 4.8",
  gpt: "GPT 5.6",
  kimi: "Kimi K3",
};

type Provider = {
  url: string;
  model: string;
  keyEnv: string;
  kind: "openai" | "anthropic";
};

const PROVIDERS: Record<ModelId, Provider> = {
  myai: {
    url: "https://api.perplexity.ai/chat/completions",
    model: "sonar-pro",
    keyEnv: "PERPLEXITY_API_KEY",
    kind: "openai",
  },
  terra: {
    url: "https://api.perplexity.ai/chat/completions",
    model: "sonar-reasoning-pro",
    keyEnv: "PERPLEXITY_API_KEY",
    kind: "openai",
  },
  opus: {
    url: "https://api.anthropic.com/v1/messages",
    model: "claude-opus-5",
    keyEnv: "ANTHROPIC_API_KEY",
    kind: "anthropic",
  },
  gpt: {
    url: "https://api.openai.com/v1/chat/completions",
    model: "gpt-5.6-sol",
    keyEnv: "OPENAI_API_KEY",
    kind: "openai",
  },
  kimi: {
    url: "https://api.moonshot.ai/v1/chat/completions",
    model: "kimi-k2.7-code",
    keyEnv: "MOONSHOT_API_KEY",
    kind: "openai",
  },
};

/** My AI 1.1 runs on a pool of Perplexity engines — if one is unavailable we silently use the next. */
const MYAI_POOL: string[] = [
  "sonar-pro",
  "sonar-reasoning-pro",
  "sonar-reasoning",
  "sonar",
];

function stripReasoningBlocks(raw: string): string {
  return raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, "")
    .trim();
}

function extractCleanAppTitleFromPrompt(rawPrompt: string): string {
  const quotedName =
    rawPrompt.match(/web app demo for:\s*"([^"]+)"/i)?.[1] ||
    rawPrompt.match(/Existing Application(?: Name)?:\s*"?([^\n"]+)"?/i)?.[1] ||
    rawPrompt.match(/Project idea(?:\s*&\s*requirements)?:\s*([^\n]+)/i)?.[1];
  if (quotedName && quotedName.trim()) {
    return quotedName.trim().slice(0, 60);
  }
  const ideaLine = rawPrompt.match(/Idea:\s*([^\n.!?]+)/i)?.[1];
  if (ideaLine && ideaLine.trim()) {
    return ideaLine.trim().slice(0, 60);
  }
  const stripped = rawPrompt
    .replace(/Build a complete,?\s*stunning,?\s*fully interactive single-page web app demo for:\s*/i, "")
    .replace(/["'\n]/g, " ")
    .trim();
  return stripped.slice(0, 60) || "Modern Application";
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label = "Operation"): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export const GEMINI_TEXT_MODELS = [
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-4-hydrogen",
  "gemini-3.8-flash",
  "gemini-3.1-flash-lite",
] as const;

const geminiModelCooldownUntil = new Map<string, number>();
let geminiSearchCooldownUntil = 0;
let lastSeenGeminiApiKey = "";

function syncCooldownWithActiveKey(): void {
  const currentKey = process.env.GEMINI_API_KEY || "";
  if (currentKey !== lastSeenGeminiApiKey) {
    lastSeenGeminiApiKey = currentKey;
    geminiModelCooldownUntil.clear();
    geminiSearchCooldownUntil = 0;
    unavailableGeminiImageModels.clear();
  }
}

export async function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  syncCooldownWithActiveKey();
  const { GoogleGenAI } = await import("@google/genai");
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

export function isGeminiQuotaOrRateLimitError(err: unknown): boolean {
  if (!err) return false;
  const anyErr = err as { status?: number; code?: number; message?: string };
  if (anyErr?.status === 429 || anyErr?.code === 429) return true;
  const msg = String(anyErr?.message || err || "");
  return /\b429\b|RESOURCE_EXHAUSTED|exceeded your current quota|rate limit|too many requests|quota exceeded/i.test(
    msg,
  );
}

export function isGeminiTransientError(err: unknown): boolean {
  if (!err) return false;
  const anyErr = err as { status?: number; code?: number; message?: string };
  if ([500, 502, 503, 504].includes(Number(anyErr?.status)) || [500, 502, 503, 504].includes(Number(anyErr?.code))) {
    return true;
  }
  const msg = String(anyErr?.message || err || "");
  return /\b(500|502|503|504)\b|UNAVAILABLE|Service Unavailable|high demand|overloaded|timed out|ECONNRESET|ETIMEDOUT|fetch failed/i.test(
    msg,
  );
}

function isDailyQuotaExhaustedError(err: unknown): boolean {
  const msg = String((err as any)?.message || err || "");
  return /PerDay|daily|free_tier|limit:\s*20|RequestsPerDay/i.test(msg);
}

function parseRetryDelayMs(err: unknown): number {
  const msg = String((err as any)?.message || err || "");
  if (isDailyQuotaExhaustedError(err)) {
    // Daily quota exhausted on a free-tier model -> park that specific model for 15 minutes
    return 15 * 60 * 1000;
  }
  const retryInSec = msg.match(/retry in\s+(\d+(?:\.\d+)?)\s*s/i)?.[1];
  if (retryInSec) {
    const ms = Math.ceil(Number(retryInSec) * 1000);
    if (Number.isFinite(ms) && ms > 0) return Math.min(45_000, Math.max(2_000, ms));
  }
  const retryDelay = msg.match(/"retryDelay"\s*:\s*"(\d+)s"/i)?.[1];
  if (retryDelay) {
    const ms = Number(retryDelay) * 1000;
    if (Number.isFinite(ms) && ms > 0) return Math.min(45_000, Math.max(2_000, ms));
  }
  return 8_000;
}

export function clearGeminiTextCooldown(): void {
  for (const m of GEMINI_TEXT_MODELS) {
    geminiModelCooldownUntil.delete(m);
  }
}

export function isGeminiModelOnCooldown(model: string): boolean {
  syncCooldownWithActiveKey();
  const until = geminiModelCooldownUntil.get(model) || 0;
  return Date.now() < until;
}

export function markGeminiModelQuotaHit(model: string, err?: unknown): void {
  syncCooldownWithActiveKey();
  const ms = parseRetryDelayMs(err);
  const prev = geminiModelCooldownUntil.get(model) || 0;
  geminiModelCooldownUntil.set(model, Math.max(prev, Date.now() + ms));
}

export function markGeminiModelSlowCooldown(model: string, durationMs = 90_000): void {
  syncCooldownWithActiveKey();
  const prev = geminiModelCooldownUntil.get(model) || 0;
  geminiModelCooldownUntil.set(model, Math.max(prev, Date.now() + durationMs));
}

export function isGeminiTextOnCooldown(): boolean {
  syncCooldownWithActiveKey();
  return GEMINI_TEXT_MODELS.every((m) => isGeminiModelOnCooldown(m));
}

export function isGeminiSearchOnCooldown(): boolean {
  syncCooldownWithActiveKey();
  return Date.now() < geminiSearchCooldownUntil || isGeminiTextOnCooldown();
}

export function hasExternalTextProviderConfigured(): boolean {
  return Boolean(
    process.env.PERPLEXITY_API_KEY ||
      process.env.OPENAI_API_KEY ||
      process.env.ANTHROPIC_API_KEY ||
      process.env.MOONSHOT_API_KEY,
  );
}

export function markGeminiTextQuotaHit(err?: unknown, model?: string): void {
  if (model) {
    markGeminiModelQuotaHit(model, err);
    return;
  }
  for (const m of GEMINI_TEXT_MODELS) {
    markGeminiModelQuotaHit(m, err);
  }
}

export function markGeminiSearchQuotaHit(err?: unknown): void {
  syncCooldownWithActiveKey();
  const ms = Math.max(60_000, parseRetryDelayMs(err));
  geminiSearchCooldownUntil = Math.max(geminiSearchCooldownUntil, Date.now() + ms);
}

export function shouldUseGeminiGoogleSearch(prompt: string): boolean {
  if (isGeminiSearchOnCooldown()) return false;
  const s = (prompt || "").trim();
  if (s.length < 4) return false;
  if (/^(hi|hello|hey|yo|greetings|thanks|thank you|ok|okay|bye|good morning|good afternoon|good evening|good night|how are you)[!.,?\s]*$/i.test(s)) {
    return false;
  }
  // Exclude conversational/identity questions about My AI itself
  if (
    /^(?:who|what)\s+(?:are\s+you|is\s+your\s+name|created\s+you|made\s+you|built\s+you|model\s+(?:are\s+you|is\s+this))\b|\b(tell\s+me\s+about\s+yourself|introduce\s+yourself)\b/i.test(
      s,
    )
  ) {
    return false;
  }
  return /\b(who|what|when|where|which|latest|current|currently|today|now|recent|news|update|updates|price|rate|exchange|stock|crypto|bitcoin|btc|eth|gold|silver|weather|temperature|forecast|score|match|cricket|ipl|football|president|prime minister|pm|chief minister|cm|governor|election|elections|won|winner|ceo|population|capital|release|2024|2025|2026)\b/i.test(
    s,
  );
}

export function formatGeminiQuotaErrorMessage(err?: unknown): string {
  const msg = String((err as any)?.message || err || "");
  const retryInSec = msg.match(/retry in\s+(\d+(?:\.\d+)?)\s*s/i)?.[1];
  const waitHint = retryInSec ? ` Please try again in ~${Math.ceil(Number(retryInSec))}s.` : " Please wait a moment and try again.";
  return `My AI is temporarily busy due to high request volume.${waitHint} You can also connect your own custom provider key in Chat Settings.`;
}

/**
 * Fast model helper for lightweight scoping questions and classification (~8s budget).
 * Always uses ThinkingLevel.LOW on gemini-4-hydrogen or gemini-3.1-flash-lite so UI scoping never stalls.
 */
export async function askFastModel(
  model: ModelId,
  system: string,
  user: string,
  timeoutMs = 8000,
): Promise<string> {
  if (process.env.GEMINI_API_KEY && !isGeminiTextOnCooldown()) {
    try {
      const { ThinkingLevel } = await import("@google/genai");
      const ai = await getGeminiClient();
      if (ai) {
        const effectiveSystem =
          model === "terra"
            ? `${system ? `${system}\n\n` : ""}[My AI 2.0 Terra Fast Scoping Mode]: Think concisely across UX, data integrity, and architecture.`
            : system;

        for (const candidate of GEMINI_TEXT_MODELS) {
          if (isGeminiModelOnCooldown(candidate)) continue;
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const res = await withTimeout(
                ai.models.generateContent({
                  model: candidate,
                  contents: user,
                  config: {
                    ...(effectiveSystem ? { systemInstruction: effectiveSystem } : {}),
                    ...(candidate.startsWith("gemini-4")
                      ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                      : {}),
                  },
                }),
                timeoutMs,
                `askFastModel(${candidate})`,
              );
              const text = typeof res.text === "function" ? (res.text as any)() : res.text;
              if (text && typeof text === "string" && text.trim().length > 0) {
                const cleaned = stripReasoningBlocks(text);
                if (cleaned) return cleaned;
              }
              break;
            } catch (err) {
              if (isGeminiQuotaOrRateLimitError(err)) {
                markGeminiModelQuotaHit(candidate, err);
                break;
              }
              if (attempt === 0 && isGeminiTransientError(err)) {
                await new Promise((r) => setTimeout(r, 500 + Math.random() * 400));
                continue;
              }
              break;
            }
          }
        }
      }
    } catch {
      // fallback to askModel
    }
  }
  return withTimeout(askModel(model, system, user), timeoutMs, "askFastModelFallback");
}

/**
 * Extended code synthesis helper for complex single-file games, clones, and multi-file architecture passes.
 * Grants generous real execution time so complete interactive apps/games finish cleanly without truncation or placeholders.
 */
export async function askCodeStage(
  model: ModelId,
  system: string,
  user: string,
  timeoutMs = 75000,
): Promise<string> {
  if (process.env.GEMINI_API_KEY && !isGeminiTextOnCooldown()) {
    try {
      const { ThinkingLevel } = await import("@google/genai");
      const ai = await getGeminiClient();
      if (ai) {
        for (const candidate of GEMINI_TEXT_MODELS) {
          if (isGeminiModelOnCooldown(candidate)) continue;
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const res = await withTimeout(
                ai.models.generateContent({
                  model: candidate,
                  contents: user,
                  config: {
                    ...(system ? { systemInstruction: system } : {}),
                    ...(candidate.startsWith("gemini-4")
                      ? { thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM } }
                      : {}),
                  },
                }),
                timeoutMs,
                `askCodeStage(${candidate})`,
              );
              const text = typeof res.text === "function" ? (res.text as any)() : res.text;
              if (text && typeof text === "string" && text.trim().length > 0) {
                const cleaned = stripReasoningBlocks(text);
                if (cleaned) return cleaned;
              }
              break;
            } catch (err) {
              if (isGeminiQuotaOrRateLimitError(err)) {
                markGeminiModelQuotaHit(candidate, err);
                break;
              }
              if (attempt === 0 && isGeminiTransientError(err)) {
                await new Promise((r) => setTimeout(r, 700 + Math.random() * 500));
                continue;
              }
              break;
            }
          }
        }
      }
    } catch {
      // fall through
    }
  }
  return withTimeout(askModel(model, system, user, { allowTemplateFallback: false }), timeoutMs, "askCodeStageFallback");
}

/**
 * Ask a chat model. "myai" and "terra" run on the primary My AI Neural Engine.
 */
export async function askModel(
  model: ModelId,
  system: string,
  user: string,
  options?: { allowTemplateFallback?: boolean; jsonMode?: boolean },
): Promise<string> {
  if (
    /\b(manvith|manvit)\b/i.test(user) ||
    (/\b(co-?ceo|ko-?ceo|managing\s+director|advertising\s+director|co-?founder)\b/i.test(user) &&
     /\b(myai|my\s*ai|myaipro|maya|this company|this app|your company|you)\b/i.test(user))
  ) {
    return "**Manvith** is the **Co-CEO, Managing Director, Advertising Director, and Co-Founder of My AI Pro**.";
  }

  if (
    /\b(ceo|founder|creator|owner)\b/i.test(user) &&
    /\b(myai|my\s*ai|myaipro|maya|this company|this app|your company|you)\b/i.test(user)
  ) {
    if (/\bmaya\b/i.test(user)) {
      return "Maya CEO is **Bhavyash**.";
    }
    return "The CEO of My AI is **Bhavyash**.";
  }

  if (
    /(what|which)\s+(model|ai|architecture|engine)\s+(are\s+you|is\s+this|do\s+you\s+use|is\s+used)/i.test(user) ||
    /are\s+you\s+(gemini|gpt|chatgpt|claude)/i.test(user)
  ) {
    if (model === "terra") {
      return "I am powered by **My AI 2.0 Terra** — our flagship next-generation builder intelligence engine delivering 10x higher architectural reasoning, multi-angle thinking across UX, data integrity, and security, and full-stack code synthesis.";
    }
    return "I am powered by **My AI 1.1** — our high-speed neural engine built for fast reasoning, live knowledge, and responsive code engineering.";
  }

  const wantsJsonOutput =
    Boolean(options?.jsonMode) ||
    /\b(return\s+(?:only\s+)?(?:compact\s+)?json|always\s+return\s+json|output\s+only\s+json)\b/i.test(
      system,
    );

  const effectiveSystem =
    model === "terra"
      ? `${system ? `${system}\n\n` : ""}[My AI 2.0 Terra — Multi-Way Flagship Builder Intelligence (10x Power · 10x Intelligence)]:
Think across multiple angles before producing output:
1. User Journey & Edge Cases: empty states, validation, responsive mobile + desktop layout, interactive feedback.
2. State, Data & Security: clean TypeScript types, race-free updates, input sanitization, safe error handling.
3. Modular Craft & Completeness: write complete, working, unabridged code—never return placeholders or stubs.`
      : system;

  // 1. Primary high-performance neural engine
  if (process.env.GEMINI_API_KEY && !isGeminiTextOnCooldown()) {
    try {
      const { ThinkingLevel } = await import("@google/genai");
      const ai = await getGeminiClient();
      if (ai) {
        const isLightweightJson =
          system.includes("BuilderQuestion") ||
          system.includes("Return ONLY compact JSON") ||
          system.includes("scoping questions");
        if (model === "terra" && !isGeminiModelOnCooldown("gemini-4-hydrogen")) {
          try {
            const terraRes = await withTimeout(
              ai.models.generateContent({
                model: "gemini-4-hydrogen",
                contents: user,
                config: {
                  ...(effectiveSystem ? { systemInstruction: effectiveSystem } : {}),
                  ...(wantsJsonOutput ? { responseMimeType: "application/json" } : {}),
                  thinkingConfig: {
                    thinkingLevel: isLightweightJson ? ThinkingLevel.LOW : ThinkingLevel.MEDIUM,
                  },
                },
              }),
              isLightweightJson ? 10000 : 38000,
              "gemini-4-hydrogen(terra)",
            );
            const terraText =
              typeof terraRes.text === "function" ? (terraRes.text as any)() : terraRes.text;
            if (terraText && typeof terraText === "string" && terraText.trim().length > 0) {
              const cleaned = stripReasoningBlocks(terraText);
              if (cleaned) return cleaned;
            }
          } catch (err) {
            if (isGeminiQuotaOrRateLimitError(err)) {
              markGeminiModelQuotaHit("gemini-4-hydrogen", err);
            }
          }
        }
        for (const m of GEMINI_TEXT_MODELS) {
          if (isGeminiModelOnCooldown(m)) continue;
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const geminiConfig: Record<string, unknown> = {};
              if (effectiveSystem) geminiConfig.systemInstruction = effectiveSystem;
              if (wantsJsonOutput) geminiConfig.responseMimeType = "application/json";
              if (m.startsWith("gemini-4")) {
                geminiConfig.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
              }
              const res = await withTimeout(
                ai.models.generateContent({
                  model: m,
                  contents: user,
                  ...(Object.keys(geminiConfig).length > 0 ? { config: geminiConfig } : {}),
                }),
                28000,
                `gemini(${m})`,
              );
              const text = typeof res.text === "function" ? (res.text as any)() : res.text;
              if (text && typeof text === "string" && text.trim().length > 0) {
                const cleaned = stripReasoningBlocks(text);
                if (cleaned) return cleaned;
              }
              break;
            } catch (err) {
              if (isGeminiQuotaOrRateLimitError(err)) {
                markGeminiModelQuotaHit(m, err);
                break;
              }
              if (attempt === 0 && isGeminiTransientError(err)) {
                await new Promise((r) => setTimeout(r, 600 + Math.random() * 400));
                continue;
              }
              break;
            }
          }
        }
      }
    } catch {
      // fallback to multi-provider order
    }
  }

  const order: ModelId[] =
    model === "myai" || model === "terra"
      ? [model, ...(model === "terra" ? (["myai"] as ModelId[]) : [])]
      : ([model, "myai", "gpt", "opus", "kimi"].filter(
          (m, i, a) => a.indexOf(m) === i,
        ) as ModelId[]);

  let lastErr: unknown = null;
  for (const id of order) {
    const p = PROVIDERS[id];
    if (!p || !process.env[p.keyEnv]) continue;
    const variants = id === "myai" ? MYAI_POOL : [p.model];
    for (const variant of variants) {
      try {
        const out = stripReasoningBlocks(
          await callProvider({ ...p, model: variant }, effectiveSystem, user),
        );
        if (out) return out;
      } catch (e) {
        lastErr = e;
      }
    }
  }

  if (options?.allowTemplateFallback === false) {
    return "";
  }

  // If system prompt explicitly asked for builder scoping questions JSON format
  if (
    system.includes("BuilderQuestion") ||
    (system.includes("scoping questions") && system.includes("JSON") && system.includes("questions"))
  ) {
    return JSON.stringify({
      questions: [
        {
          question: "What is the primary target objective for this project?",
          options: ["Rapid prototype & MVP", "Production enterprise grade", "Data analysis & research"],
        },
        {
          question: "What depth and style of output do you prefer?",
          options: ["Executive high-level summary", "Detailed step-by-step breakdown", "Interactive visual application"],
        },
        {
          question: "What technology or platform is preferred?",
          options: ["Modern Web (React/TypeScript)", "Cross-platform / Mobile", "Python & Data Science"],
        },
      ],
    });
  }

  if (system.includes('{"ideas"') || system.includes("You suggest next features for a codebase")) {
    return JSON.stringify({
      ideas: [
        "Add automated dark mode and theme toggling",
        "Implement one-click CSV and JSON data export",
        "Add real-time notifications and live status alerts",
        "Optimize performance and bundle code-splitting",
        "Add offline caching and PWA service workers",
        "Introduce keyboard shortcuts for core actions",
      ],
    });
  }

  // If system or user asks for project planning or file architecture JSON
  if (
    system.includes("filesToEdit") ||
    system.includes("Return ONLY compact JSON") ||
    system.includes("compact JSON:") ||
    (system.includes("files") && system.includes("JSON")) ||
    (user.includes("files") && system.includes("JSON"))
  ) {
    const cleanName = extractCleanAppTitleFromPrompt(user);
    return JSON.stringify({
      name: cleanName,
      description: `Comprehensive full-stack multi-folder production software built for: ${cleanName}`,
      stack: "React, TypeScript, Tailwind CSS, Node.js, Express",
      files: [
        { path: "src/main.tsx", language: "typescript", purpose: "Application bootstrap, providers, and router mount" },
        { path: "src/App.tsx", language: "typescript", purpose: "Root application shell, routing, and layout orchestration" },
        { path: "src/components/layout/Header.tsx", language: "typescript", purpose: "Top navigation bar, search, notifications, and workspace actions" },
        { path: "src/components/layout/Sidebar.tsx", language: "typescript", purpose: "Collapsible multi-section navigation sidebar and workspace switcher" },
        { path: "src/components/dashboard/Dashboard.tsx", language: "typescript", purpose: "Primary analytics, KPI cards, interactive charts, and activity feed" },
        { path: "src/components/forms/EntityFormModal.tsx", language: "typescript", purpose: "Create and edit form modal with field validation and submission state" },
        { path: "src/components/tables/DataGridTable.tsx", language: "typescript", purpose: "Sortable, filterable data table with bulk actions and pagination" },
        { path: "src/pages/HomePage.tsx", language: "typescript", purpose: "Main workspace page integrating dashboard, forms, and live views" },
        { path: "src/pages/SettingsPage.tsx", language: "typescript", purpose: "Application configuration, API integrations, and user preferences" },
        { path: "src/context/AppContext.tsx", language: "typescript", purpose: "Global state management, persistence, and action dispatchers" },
        { path: "src/hooks/useAppStore.ts", language: "typescript", purpose: "Custom hooks for reactive state filtering, CRUD actions, and local storage sync" },
        { path: "src/services/apiClient.ts", language: "typescript", purpose: "REST API client service layer with error handling and retry logic" },
        { path: "src/types/models.ts", language: "typescript", purpose: "Comprehensive TypeScript interfaces, domain models, and DTO contracts" },
        { path: "src/utils/formatters.ts", language: "typescript", purpose: "Date, currency, string, and export utility helpers" },
        { path: "src/styles/globals.css", language: "css", purpose: "Tailwind CSS imports, custom theme tokens, and animations" },
        { path: "server/index.ts", language: "typescript", purpose: "Backend Express API server entry point and middleware configuration" },
        { path: "server/routes/api.ts", language: "typescript", purpose: "RESTful API routes and controller handlers for data persistence" },
        { path: "server/models/schema.ts", language: "typescript", purpose: "Database schema definitions and validation rules" },
        { path: "tests/app.test.ts", language: "typescript", purpose: "Integration and unit test suite for core application workflows" },
        { path: "public/manifest.json", language: "json", purpose: "Web application manifest and metadata configuration" },
        { path: ".env.example", language: "text", purpose: "Environment variable template for server and client keys" },
        { path: "tsconfig.json", language: "json", purpose: "TypeScript compiler configuration and path aliases" },
        { path: "package.json", language: "json", purpose: "Project metadata, scripts, and full dependency manifest" },
        { path: "README.md", language: "markdown", purpose: "Architecture documentation, folder structure guide, and setup instructions" },
      ],
    });
  }

  // If system or user asks for HTML preview
  if (
    system.includes("HTML document") ||
    system.includes("<!DOCTYPE") ||
    system.includes("cdn.tailwindcss.com") ||
    user.includes("standalone HTML document")
  ) {
    return generateTailoredAppPreviewHtml(user, model);
  }

  // If caller is asking for a specific named file in a multi-file build or in-place edit,
  // return empty string when no external LLM key is active so builder.functions.ts executes
  // its domain-aware per-file synthesizer (or preserves existing file during in-place edits).
  if (
    user.includes("Write the complete,") ||
    user.includes("Target File to Edit In-Place:") ||
    user.includes("Write new file ")
  ) {
    return "";
  }

  // Never emit a sample TSX/CSS code snippet when the caller requested structured JSON
  if (wantsJsonOutput) {
    return "";
  }

  // File-specific code generation fallback for standalone snippets
  const uLower = user.toLowerCase();
  const sLower = system.toLowerCase();
  if (sLower.includes("source code") || sLower.includes("typescript") || sLower.includes("react") || uLower.includes(".tsx") || uLower.includes(".ts") || uLower.includes(".json") || uLower.includes(".css")) {
    if (uLower.includes("package.json") || sLower.includes("package.json")) {
      return JSON.stringify({
        name: "my-app",
        private: true,
        version: "1.0.0",
        type: "module",
        scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
        dependencies: { react: "^19.0.0", "react-dom": "^19.0.0", "lucide-react": "^0.460.0" },
        devDependencies: { typescript: "^5.6.3", vite: "^6.0.0", "@types/react": "^19.0.0", tailwindcss: "^4.0.0" },
      }, null, 2);
    }
    if (uLower.includes("tsconfig.json")) {
      return JSON.stringify({
        compilerOptions: { target: "ES2022", useDefineForClassFields: true, lib: ["ES2022", "DOM", "DOM.Iterable"], module: "ESNext", skipLibCheck: true, moduleResolution: "bundler", jsx: "react-jsx", strict: true },
        include: ["src"],
      }, null, 2);
    }
    if (uLower.includes("globals.css") || uLower.includes(".css")) {
      return `@import "tailwindcss";\n\nbody {\n  margin: 0;\n  font-family: system-ui, -apple-system, sans-serif;\n  background-color: #020617;\n  color: #f8fafc;\n}\n`;
    }

    const cleanTitle = extractCleanAppTitleFromPrompt(user);
    return `import React, { useMemo, useState } from 'react';

export interface WorkspaceItem {
  id: string;
  title: string;
  category: string;
  status: 'Active' | 'Completed';
}

export default function AppWorkspace() {
  const [items, setItems] = useState<WorkspaceItem[]>([
    { id: '1', title: '${cleanTitle.replace(/'/g, "")} Core Workflow', category: 'Core', status: 'Active' },
    { id: '2', title: 'Live State & Validation Sync', category: 'System', status: 'Completed' },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () => items.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())),
    [items, query],
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    setItems((prev) => [
      { id: String(Date.now()), title: inputVal.trim(), category: 'Custom', status: 'Active' },
      ...prev,
    ]);
    setInputVal('');
  };

  return (
    <div className="p-6 max-w-3xl mx-auto bg-slate-900 rounded-3xl border border-slate-800 text-slate-100 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">${cleanTitle.replace(/</g, "&lt;")}</h2>
          <p className="text-xs text-slate-400 mt-0.5">Interactive TypeScript Module</p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter records..."
          className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-indigo-500"
        />
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Add new entry..."
          className="flex-1 px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white outline-none focus:border-indigo-500"
        />
        <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition">
          + Add
        </button>
      </form>

      <div className="space-y-2 pt-1">
        {filtered.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-sm">
            <div>
              <span className="font-medium text-white">{item.title}</span>
              <span className="ml-2 text-xs text-slate-400">{item.category}</span>
            </div>
            <span className="text-xs text-emerald-400">{item.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}`;
  }

  return "";
}

function generateTailoredAppPreviewHtml(prompt: string, model: ModelId = "myai"): string {
  const cleanTitle = extractCleanAppTitleFromPrompt(prompt);
  const editIdea =
    prompt.match(/Edit \/ Feature to Integrate In-Place:\s*"([^"]+)"/i)?.[1] ||
    prompt.match(/Idea:\s*([^\n]+)/i)?.[1] ||
    cleanTitle;
  return generateDomainPreviewHtml({
    appName: cleanTitle,
    description: editIdea.slice(0, 140),
    idea: editIdea,
    model,
  });
}

function _legacyTailoredAppPreviewHtmlUnused(prompt: string, model: ModelId = "myai"): string {
  const cleanTitle = extractCleanAppTitleFromPrompt(prompt).replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const editIdea =
    prompt.match(/Edit \/ Feature to Integrate In-Place:\s*"([^"]+)"/i)?.[1] ||
    prompt.match(/Idea:\s*([^\n]+)/i)?.[1] ||
    cleanTitle;
  const safeIdea = editIdea.replace(/</g, "&lt;").replace(/>/g, "&gt;").slice(0, 140);
  const initialChar = cleanTitle.charAt(0).toUpperCase() || "A";
  const engineLabel = model === "terra" ? "My AI 2.0 Terra" : "My AI 1.1";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${cleanTitle}</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-950 text-slate-100 font-sans min-h-screen antialiased selection:bg-indigo-500 selection:text-white">
  <div class="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
      <div class="flex items-center gap-3">
        <div class="size-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center font-bold text-white text-lg shadow-lg shadow-indigo-500/20">
          ${initialChar}
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white tracking-tight">${cleanTitle}</h1>
          <p class="text-xs text-slate-400 mt-0.5">${safeIdea}</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <div class="inline-flex rounded-xl bg-slate-900 border border-slate-800 p-1 text-xs">
          <button type="button" onclick="switchTab('overview')" id="tab-overview" class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer">Overview</button>
          <button type="button" onclick="switchTab('analytics')" id="tab-analytics" class="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white font-medium cursor-pointer">Analytics</button>
          <button type="button" onclick="switchTab('settings')" id="tab-settings" class="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white font-medium cursor-pointer">Settings</button>
        </div>
        <button type="button" onclick="exportJson()" class="px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 cursor-pointer">Export JSON</button>
      </div>
    </header>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
        <div class="text-xs text-slate-400 uppercase font-semibold">Active Records</div>
        <div id="stat-count" class="text-2xl font-bold text-white mt-1">3</div>
        <span class="text-[11px] text-emerald-400 font-medium mt-1 inline-block">Interactive state synced</span>
      </div>
      <div class="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
        <div class="text-xs text-slate-400 uppercase font-semibold">Completed</div>
        <div id="stat-done" class="text-2xl font-bold text-cyan-400 mt-1">1</div>
        <span class="text-[11px] text-cyan-400 font-medium mt-1 inline-block">Verified workflows</span>
      </div>
      <div class="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
        <div class="text-xs text-slate-400 uppercase font-semibold">Builder Engine</div>
        <div class="text-lg font-bold text-indigo-300 mt-1">${engineLabel}</div>
        <span class="text-[11px] text-emerald-400 font-medium mt-1 inline-block">Responsive &amp; Validated</span>
      </div>
    </div>

    <div id="panel-overview" class="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 class="text-lg font-bold text-white">${cleanTitle} Workspace</h2>
          <p class="text-xs text-slate-400 mt-0.5">Search, add, toggle, and manage live items</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <input id="search-input" oninput="renderItems()" type="search" placeholder="Search items..." class="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 w-40" />
          <form id="record-form" class="flex items-center gap-2">
            <input id="item-input" type="text" required placeholder="New item title..." class="rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs text-white outline-none focus:border-indigo-500 transition w-44 sm:w-56" />
            <button type="submit" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition cursor-pointer shadow-sm shadow-indigo-600/30">+ Add</button>
          </form>
        </div>
      </div>

      <div id="records-list" class="space-y-3"></div>
    </div>

    <div id="panel-analytics" class="hidden bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
      <h2 class="text-lg font-bold text-white">Completion &amp; Activity Analytics</h2>
      <div class="h-3 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800">
        <div id="progress-bar" class="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all" style="width: 33%"></div>
      </div>
      <p id="analytics-summary" class="text-xs text-slate-300">1 of 3 items completed.</p>
    </div>

    <div id="panel-settings" class="hidden bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
      <h2 class="text-lg font-bold text-white">Application Configuration</h2>
      <p class="text-xs text-slate-400">Workspace data is saved locally in your browser session.</p>
      <button type="button" onclick="resetDemo()" class="px-4 py-2 rounded-xl border border-slate-700 bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-slate-200 cursor-pointer">Restore Default Records</button>
    </div>
  </div>

  <script>
    const defaultRecords = [
      { id: '1', title: 'Core ${cleanTitle.replace(/'/g, "")} Pipeline', detail: 'Primary interactive module initialized', done: true },
      { id: '2', title: 'State Validation & Real-Time Filter', detail: 'Schema checks and live list state active', done: false },
      { id: '3', title: 'Responsive Layout & Export Controls', detail: 'Mobile & desktop views verified', done: false }
    ];
    let records = JSON.parse(JSON.stringify(defaultRecords));

    function escapeHtml(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function switchTab(tab) {
      ['overview', 'analytics', 'settings'].forEach(function(name) {
        document.getElementById('panel-' + name).classList.toggle('hidden', name !== tab);
        var btn = document.getElementById('tab-' + name);
        if (name === tab) {
          btn.className = 'px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer';
        } else {
          btn.className = 'px-3 py-1.5 rounded-lg text-slate-400 hover:text-white font-medium cursor-pointer';
        }
      });
    }

    function toggleRecord(id) {
      records = records.map(function(r) { return r.id === id ? Object.assign({}, r, { done: !r.done }) : r; });
      renderItems();
    }

    function deleteRecord(id) {
      records = records.filter(function(r) { return r.id !== id; });
      renderItems();
    }

    function resetDemo() {
      records = JSON.parse(JSON.stringify(defaultRecords));
      renderItems();
      switchTab('overview');
    }

    function exportJson() {
      var blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "app"}-data.json';
      a.click();
    }

    function renderItems() {
      var q = (document.getElementById('search-input').value || '').toLowerCase();
      var filtered = records.filter(function(r) { return r.title.toLowerCase().includes(q) || r.detail.toLowerCase().includes(q); });
      var list = document.getElementById('records-list');
      list.innerHTML = filtered.length === 0
        ? '<p class="text-xs text-slate-400 py-6 text-center">No matching records. Add a new item above.</p>'
        : filtered.map(function(r, idx) {
            return '<div class="flex items-center justify-between gap-3 p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition">'
              + '<div class="flex items-center gap-3 min-w-0">'
              + '<button type="button" onclick="toggleRecord(\\'' + r.id + '\\')" class="size-7 rounded-lg flex items-center justify-center text-xs font-bold cursor-pointer ' + (r.done ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30') + '">' + (r.done ? '✓' : String(idx + 1).padStart(2, '0')) + '</button>'
              + '<div class="min-w-0"><span class="text-sm font-medium block truncate ' + (r.done ? 'line-through text-slate-400' : 'text-white') + '">' + escapeHtml(r.title) + '</span>'
              + '<span class="text-xs text-slate-500 block truncate">' + escapeHtml(r.detail) + '</span></div></div>'
              + '<div class="flex items-center gap-2 shrink-0">'
              + '<span class="text-xs px-2.5 py-1 rounded-full border font-medium ' + (r.done ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30') + '">' + (r.done ? 'Done' : 'Active') + '</span>'
              + '<button type="button" onclick="deleteRecord(\\'' + r.id + '\\')" class="text-xs text-slate-400 hover:text-red-400 px-2 py-1 cursor-pointer">Remove</button>'
              + '</div></div>';
          }).join('');

      var doneCount = records.filter(function(r) { return r.done; }).length;
      document.getElementById('stat-count').innerText = String(records.length);
      document.getElementById('stat-done').innerText = String(doneCount);
      var pct = records.length ? Math.round((doneCount / records.length) * 100) : 0;
      document.getElementById('progress-bar').style.width = pct + '%';
      document.getElementById('analytics-summary').innerText = doneCount + ' of ' + records.length + ' items completed (' + pct + '%).';
    }

    document.getElementById('record-form').addEventListener('submit', function(e) {
      e.preventDefault();
      var input = document.getElementById('item-input');
      var val = input.value.trim();
      if (!val) return;
      records.unshift({ id: String(Date.now()), title: val, detail: 'Added by user', done: false });
      input.value = '';
      renderItems();
    });

    renderItems();
  </script>
</body>
</html>`;
}

async function callProvider(
  p: Provider,
  system: string,
  user: string,
): Promise<string> {
  const key = process.env[p.keyEnv];
  if (!key) throw new Error("No AI provider configured.");

  const body =
    p.kind === "anthropic"
      ? {
          model: p.model,
          max_tokens: 16000,
          system,
          messages: [{ role: "user", content: user }],
        }
      : {
          model: p.model,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
          ...(p.model.startsWith("gpt-5.6")
            ? { reasoning_effort: "none" as const }
            : {}),
        };

  const headers: Record<string, string> =
    p.kind === "anthropic"
      ? {
          "x-api-key": key,
          "anthropic-version": "2023-06-01",
          "Content-Type": "application/json",
        }
      : { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

  const res = await fetch(p.url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`AI error (${res.status}): ${t.slice(0, 200)}`);
  }
  const j: any = await res.json();
  if (p.kind === "anthropic") {
    return (j?.content ?? [])
      .map((c: any) => (c.type === "text" ? c.text : ""))
      .join("");
  }
  return j?.choices?.[0]?.message?.content ?? "";
}

const IMAGE_POOL = [
  "google/gemini-3-pro-image",
  "google/gemini-3.1-flash-lite-image",
];

export type ImageModelPreference =
  | "auto"
  | "gemini-3.1-flash-lite-image"
  | "gemini-nano-banana-2.1"
  | "gemini-3-pro-image"
  | "qwen-2.1"
  | "flux-schnell"
  | "myai-imagine-v2"
  | "myai-edit-v2"
  | "gpt-image-1";

export interface ImageGenOptions {
  aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3" | "3:4";
  speedOptimized?: boolean;
  style?: string;
  skipHfRouter?: boolean;
  imageModel?: string;
  imageSize?: "1K" | "2K" | "4K";
  trainedModelId?: string;
  styleProfile?: TrainedStyleProfile;
}

export interface ImageGenResult {
  imageUrl: string;
  modelUsed: string;
  engineLabel: string;
  companionText?: string;
}

const GEMINI_IMAGE_MODELS = [
  "gemini-3.1-flash-lite-image",
  "gemini-nano-banana-2.1",
  "gemini-3-pro-image",
] as const;

const unavailableGeminiImageModels = new Set<string>();

export function getImageEngineDisplayName(modelId: string): string {
  if (modelId.startsWith("trained:")) {
    const trained = getTrainedImageModelServer(modelId);
    return trained ? `Trained: ${trained.name}` : "Custom Trained Model";
  }
  switch (modelId) {
    case "flux-schnell":
    case "pollinations-flux":
      return "FLUX.1 Schnell (Open-Source)";
    case "qwen-2.1":
      return "Qwen 2.1 Open-Source";
    case "myai-imagine-v1":
    case "myai-imagine-v2":
      return "Maya Imagine v2";
    case "myai-edit-v1":
    case "myai-edit-v2":
      return "Maya Edit v2";
    case "editorial-svg":
      return "Maya Studio";
    default:
      return "Maya Vision";
  }
}

export function resolveRequestedImageEngine(
  prompt?: string,
  explicitModel?: string,
  imageSize?: "1K" | "2K" | "4K",
): {
  preferred: ImageModelPreference;
  resolvedSize?: "1K" | "2K" | "4K";
  cleanedPrompt: string;
} {
  const raw = (prompt || "").trim();
  const explicit = (explicitModel || "").trim().toLowerCase();
  const lower = raw.toLowerCase();

  let resolvedSize: "1K" | "2K" | "4K" | undefined = imageSize;
  if (!resolvedSize) {
    if (/\b4k\b/i.test(lower)) resolvedSize = "4K";
    else if (/\b2k\b/i.test(lower)) resolvedSize = "2K";
    else if (/\b1k\b/i.test(lower)) resolvedSize = "1K";
  }

  let preferred: ImageModelPreference = "auto";

  const checkToken = (src: string): ImageModelPreference | null => {
    if (!src || src === "auto") return null;
    if (/myai-edit-v[12]|maya[\s-]*edit/i.test(src)) {
      return "myai-edit-v2";
    }
    if (/myai-imagine-v[12]|maya[\s-]*imagine/i.test(src)) {
      return "myai-imagine-v2";
    }
    if (
      /gemini-nano-banana-2\.1|nano[\s-]*banana[\s-]*2\.1|nanobanana[\s-]*2\.1|\bnb\s*2\.1\b/i.test(src)
    ) {
      return "gemini-nano-banana-2.1";
    }
    if (/gemini-3-pro-image|nano[\s-]*banana[\s-]*pro|gemini[\s-]*pro[\s-]*image|\bpro[\s-]*image\b/i.test(src)) {
      return "gemini-3-pro-image";
    }
    if (
      /gemini-3\.1-flash-lite-image|nano[\s-]*banana(?:\s*2)?\s*lite|gemini[\s-]*flash[\s-]*image|flash[\s-]*lite[\s-]*image|nano[\s-]*banana/i.test(
        src,
      )
    ) {
      return "gemini-3.1-flash-lite-image";
    }
    if (/qwen[\s-]*2\.1|qwen-image|qwen/i.test(src)) {
      return "qwen-2.1";
    }
    if (/flux[\s.-]*schnell|flux[\s.-]*1|\bflux\b/i.test(src)) {
      return "flux-schnell";
    }
    if (/gpt-image-1|dall-?e|openai\s*image/i.test(src)) {
      return "gpt-image-1";
    }
    return null;
  };

  preferred = checkToken(explicit) || checkToken(lower) || "auto";

  if (preferred === "auto" && (resolvedSize === "2K" || resolvedSize === "4K" || /\b(hd|high[- ]?res(?:olution)?|ultra[- ]?hd|4k|2k)\b/i.test(lower))) {
    preferred = "gemini-nano-banana-2.1";
  }

  // Strip explicit "using model X" instructions so the visual generator renders the subject cleanly
  const cleanedPrompt = raw
    .replace(
      /\b(?:using|with|via|on|in|use|model)\s+(?:the\s+)?(?:gemini-nano-banana-2\.1|gemini-3\.1-flash-lite-image|gemini-3-pro-image|nano[\s-]*banana(?:\s*2\.1|\s*pro|\s*lite|\s*2\s*lite)?|qwen[\s-]*2\.1(?:\s*image)?|flux[\s.-]*1?(?:\s*schnell)?|maya[\s-]*(?:imagine|edit)(?:\s*v[12])?|gpt-image-1|dall-?e(?:\s*3)?)\b/gi,
      "",
    )
    .replace(/\s{2,}/g, " ")
    .trim();

  return {
    preferred,
    resolvedSize,
    cleanedPrompt: cleanedPrompt || raw,
  };
}

/** Build a clean, deterministic subject-aware visual SVG encoded as data URL via My AI Imagine v1 */
export function generateEditorialSlideSvg(
  prompt: string,
  aspectRatio: "1:1" | "16:9" | "9:16" | "4:3" | "3:4" = "16:9",
  style?: string,
): string {
  return renderMyAIArtworkSvgDataUrl(prompt, aspectRatio, style);
}

let cachedDotEnvHfToken: string | null = null;

function readDotEnvHfToken(): string {
  if (cachedDotEnvHfToken !== null) return cachedDotEnvHfToken;
  try {
    const envPath = path.join(process.cwd(), ".env");
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf8");
      const match = content.match(/^(?:HF_TOKEN|HUGGINGFACE_TOKEN|HUGGINGFACE_API_KEY)\s*=\s*(.+)$/m);
      if (match?.[1]) {
        const cleaned = match[1].trim().replace(/^["']|["']$/g, "");
        cachedDotEnvHfToken = cleaned;
        return cleaned;
      }
    }
  } catch {
    // ignore read failure
  }
  cachedDotEnvHfToken = "";
  return "";
}

function getHuggingFaceToken(): string {
  const candidates = [
    readDotEnvHfToken(),
    process.env.HUGGINGFACE_TOKEN || "",
    process.env.HF_TOKEN || "",
    process.env.HUGGINGFACE_API_KEY || "",
    process.env.HUGGING_FACE_HUB_TOKEN || "",
  ]
    .map((v) => v.trim())
    .filter(Boolean);
  return candidates[0] || "";
}

export function isQwen21Configured(): boolean {
  return Boolean(getHuggingFaceToken() || process.env.QWEN_2_1_SPACE_URL || process.env.MAYA_1_1_SPACE_URL);
}

/** Backwards-compatible export alias */
export const isMaya11Configured = isQwen21Configured;

const QWEN_2_1_IMAGE_MODELS = [
  "Qwen/Qwen-Image-2512",
  "Qwen/Qwen-Image-2.1",
  "Qwen/Qwen-Image",
  "black-forest-labs/FLUX.1-schnell",
  "stabilityai/stable-diffusion-xl-base-1.0",
];

const QWEN_2_1_EDIT_MODELS = [
  "Qwen/Qwen-Image-Edit-2509",
  "Qwen/Qwen-Image-Edit-2.1",
  "Qwen/Qwen-Image-Edit",
  "black-forest-labs/FLUX.1-Kontext-dev",
  "timbrooks/instruct-pix2pix",
];

function aspectRatioToDimensions(
  aspectRatio: "1:1" | "16:9" | "9:16" | "4:3" | "3:4" = "1:1",
): [number, number] {
  if (aspectRatio === "16:9") return [1280, 720];
  if (aspectRatio === "9:16") return [720, 1280];
  if (aspectRatio === "4:3") return [1024, 768];
  if (aspectRatio === "3:4") return [768, 1024];
  return [1024, 1024];
}

let hfRouterBlockedUntil = 0;

function getUsableHfTokenForSpace(): string | undefined {
  if (Date.now() < hfRouterBlockedUntil) return undefined;
  const tok = getHuggingFaceToken();
  return tok || undefined;
}

async function callPollinationsImage(
  prompt: string,
  width: number,
  height: number,
  timeoutMs = 13000,
): Promise<string | null> {
  const cleanPromptText = `${prompt}, crisp photography and illustration, sharp focus, no text overlays, no watermark`;
  const clean = encodeURIComponent(cleanPromptText.slice(0, 240));
  for (const modelName of ["flux", "turbo"]) {
    const pollController = new AbortController();
    const pollTimer = setTimeout(() => pollController.abort(), timeoutMs);
    try {
      const uniqueSeed = Math.floor(Math.random() * 1_000_000_000) + (Date.now() % 10000);
      const pUrl = `https://image.pollinations.ai/prompt/${clean}?width=${width}&height=${height}&model=${modelName}&nologo=true&seed=${uniqueSeed}`;
      const dataUrl = await withTimeout(
        (async () => {
          const res = await fetch(pUrl, { signal: pollController.signal });
          if (!res.ok) return null;
          const mime = (res.headers.get("content-type") || "image/jpeg").split(";")[0];
          if (!mime.startsWith("image/")) return null;
          const buf = await res.arrayBuffer();
          if (buf.byteLength > 4096) {
            const b64 = Buffer.from(buf).toString("base64");
            return `data:${mime};base64,${b64}`;
          }
          return null;
        })(),
        timeoutMs,
        `Pollinations image (${modelName})`,
      );
      if (dataUrl) return dataUrl;
    } catch {
      pollController.abort();
    } finally {
      clearTimeout(pollTimer);
    }
  }
  return null;
}

/**
 * Distill & enrich user image requests into a vivid, sharp, high-detail visual prompt
 * so diffusion / Gemini image models render crisp lighting, composition, and accurate subjects
 * (and never fail when users ask for Q&A or multiple things alongside an image).
 */
export async function distillVisualPrompt(rawPrompt: string): Promise<string> {
  const cleaned = (rawPrompt || "").trim();
  if (!cleaned) return "A vibrant, high-detail photographic illustration, sharp focus, studio lighting";

  if (
    /\b(worksheet|practice\s+sheet|study\s+sheet|quiz\s+sheet|flashcard|coloring\s+page|diagram|infographic)\b/i.test(
      cleaned,
    )
  ) {
    return `Clean crisp printable educational worksheet illustration on bright white paper layout, sharp vector graphics, neat boxes and visual exercises for: ${cleaned.slice(0, 180)}`;
  }

  if (process.env.GEMINI_API_KEY && !isGeminiTextOnCooldown()) {
    try {
      const { ThinkingLevel } = await import("@google/genai");
      const ai = await getGeminiClient();
      if (ai) {
        for (const m of GEMINI_TEXT_MODELS) {
          if (isGeminiModelOnCooldown(m)) continue;
          try {
            const res = await withTimeout(
              ai.models.generateContent({
                model: m,
                contents: `Convert this user message into ONE vivid, high-quality image generation prompt (under 45 words). Extract only the visual subject (ignore Q&A questions or text chatter), and add natural lighting, realistic textures, crisp composition, and high aesthetic detail. Avoid watermarks or random gibberish text unless requested.\n\nUser message:\n${cleaned.slice(0, 1200)}`,
                ...(m.startsWith("gemini-4")
                  ? { config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } }
                  : {}),
              }),
              4500,
              `distillVisualPrompt(${m})`,
            );
            const txt = typeof res.text === "function" ? (res.text as any)() : res.text;
            if (txt && typeof txt === "string" && txt.trim().length > 4) {
              return stripReasoningBlocks(txt).replace(/^["']|["']$/g, "").slice(0, 260);
            }
          } catch (err) {
            if (isGeminiQuotaOrRateLimitError(err)) {
              markGeminiModelQuotaHit(m, err);
              continue;
            }
          }
        }
      }
    } catch {
      // ignore
    }
  }

  const imageClauseMatch = cleaned.match(
    /(?:generate|create|draw|make|paint|render|give me|show me)\s+(?:an?\s+)?(?:image|picture|photo|artwork|illustration|poster|diagram|visual)\s+(?:of|showing|depicting|with|about)?\s*([^.!?\n]+)/i,
  );
  const subject = imageClauseMatch?.[1] && imageClauseMatch[1].trim().length > 3
    ? imageClauseMatch[1].trim().slice(0, 200)
    : cleaned.slice(0, 200);

  return `${subject}, cinematic natural lighting, sharp focus, rich textures, ultra-high resolution`;
}

async function callHuggingFaceImageEndpoint(
  modelId: string,
  token: string,
  payload: Record<string, unknown>,
): Promise<string | null> {
  if (Date.now() < hfRouterBlockedUntil) return null;

  const url = `https://router.huggingface.co/hf-inference/models/${modelId}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "image/png, image/jpeg, application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (res.status === 401 || res.status === 402 || res.status === 403 || res.status === 410) {
        hfRouterBlockedUntil = Date.now() + 5 * 60 * 1000;
        return null;
      }

      if (res.status === 404) {
        return null;
      }

      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.startsWith("image/")) {
        const buf = await withTimeout(res.arrayBuffer(), 9000, "HF image body");
        if (buf.byteLength > 1024) {
          return `data:${contentType.split(";")[0]};base64,${Buffer.from(buf).toString("base64")}`;
        }
      }

      if (res.status === 503 && attempt === 0) {
        const errJson: any = await res.json().catch(() => null);
        const waitMs = Math.min(3500, Math.max(1000, Number(errJson?.estimated_time || 2) * 1000));
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }

      return null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

async function resolveImageBuffer(
  base64OrUrl: string,
  fallbackMime = "image/png",
): Promise<{ buffer: Buffer; mime: string } | null> {
  try {
    if (base64OrUrl.startsWith("data:")) {
      const commaIdx = base64OrUrl.indexOf(",");
      if (commaIdx === -1) return null;
      const header = base64OrUrl.slice(0, commaIdx);
      const mimeMatch = header.match(/data:([^;]+)/);
      const mime = mimeMatch ? mimeMatch[1] : fallbackMime;
      const b64 = base64OrUrl.slice(commaIdx + 1).replace(/\s/g, "");
      return { buffer: Buffer.from(b64, "base64"), mime };
    }
    if (/^https?:\/\//i.test(base64OrUrl)) {
      const res = await fetch(base64OrUrl, { signal: AbortSignal.timeout(10000) });
      if (!res.ok) return null;
      const mime = (res.headers.get("content-type") || fallbackMime).split(";")[0];
      const arr = await withTimeout(res.arrayBuffer(), 10000, "resolveImageBuffer body");
      return { buffer: Buffer.from(arr), mime };
    }
    return null;
  } catch {
    return null;
  }
}

async function uploadImageToGradioSpace(
  spaceBase: string,
  imageDataUrlOrUrl: string,
  token?: string,
): Promise<string | null> {
  const resolved = await resolveImageBuffer(imageDataUrlOrUrl, "image/png");
  if (!resolved) return null;
  const ext = resolved.mime.includes("webp") ? "webp" : resolved.mime.includes("jpeg") ? "jpg" : "png";
  const form = new FormData();
  form.append("files", new Blob([new Uint8Array(resolved.buffer)], { type: resolved.mime }), `input.${ext}`);
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const upRes = await fetch(`${spaceBase}/gradio_api/upload`, {
    method: "POST",
    headers,
    body: form,
    signal: AbortSignal.timeout(10000),
  });
  if (!upRes.ok) return null;
  const uploaded = (await upRes.json().catch(() => null)) as string[] | null;
  return Array.isArray(uploaded) && uploaded[0] ? uploaded[0] : null;
}

async function callGradioInferSpace(params: {
  spaceBase: string;
  dataArgs: unknown[];
  token?: string;
  timeoutMs?: number;
}): Promise<string | null> {
  const spaceBase = params.spaceBase.replace(/\/$/, "");
  const timeoutMs = params.timeoutMs ?? 18000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await withTimeout(
      (async () => {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (params.token) {
          headers.Authorization = `Bearer ${params.token}`;
        }

        const submitRes = await fetch(`${spaceBase}/gradio_api/call/infer`, {
          method: "POST",
          headers,
          body: JSON.stringify({ data: params.dataArgs }),
          signal: controller.signal,
        });
        if (!submitRes.ok) return null;
        const { event_id } = (await submitRes.json()) as { event_id?: string };
        if (!event_id) return null;

        const sseRes = await fetch(`${spaceBase}/gradio_api/call/infer/${event_id}`, {
          headers: params.token ? { Authorization: `Bearer ${params.token}` } : undefined,
          signal: controller.signal,
        });
        if (!sseRes.ok) return null;
        const sseText = await sseRes.text();
        if (sseText.includes("event: error")) {
          return null;
        }
        const urlMatch = sseText.match(/"url"\s*:\s*"(https?:\/\/[^"]+)"/);
        if (urlMatch?.[1]) {
          const imgRes = await fetch(urlMatch[1], {
            headers: params.token ? { Authorization: `Bearer ${params.token}` } : undefined,
            signal: controller.signal,
          });
          if (imgRes.ok) {
            const mime = (imgRes.headers.get("content-type") || "image/png").split(";")[0];
            if (!mime.startsWith("image/")) return null;
            const buf = await imgRes.arrayBuffer();
            if (buf.byteLength > 1024) {
              return `data:${mime};base64,${Buffer.from(buf).toString("base64")}`;
            }
          }
        }
        const dataUrlMatch = sseText.match(/data:image\/[a-zA-Z0-9+.-]+;base64,[A-Za-z0-9+/=]+/);
        return dataUrlMatch?.[0] || null;
      })(),
      timeoutMs,
      `Gradio Space (${spaceBase})`,
    );
  } catch {
    controller.abort();
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function callQwen21GradioSpace(params: {
  prompt: string;
  aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3" | "3:4";
  imageDataUrl?: string;
  width: number;
  height: number;
  token?: string;
}): Promise<string | null> {
  const customSpace = (process.env.QWEN_2_1_SPACE_URL || process.env.MAYA_1_1_SPACE_URL || "").trim();
  const candidates = params.imageDataUrl
    ? [customSpace, "https://qwen-qwen-image-edit-2509.hf.space", "https://qwen-qwen-image-edit.hf.space"].filter(Boolean)
    : [customSpace, "https://qwen-qwen-image-2512.hf.space", "https://qwen-qwen-image.hf.space"].filter(Boolean);

  for (const spaceBase of candidates) {
    try {
      let dataArgs: unknown[];
      if (params.imageDataUrl) {
        const uploadedPath = await uploadImageToGradioSpace(spaceBase, params.imageDataUrl, params.token);
        if (!uploadedPath) continue;
        // Exact /infer schema for qwen-qwen-image-edit-2509: [images, prompt, seed, randomize_seed, true_guidance_scale, num_inference_steps, height, width, rewrite_prompt]
        dataArgs = [
          [{ image: { path: uploadedPath } }],
          params.prompt,
          0,
          true,
          4.5,
          28,
          params.height,
          params.width,
          true,
        ];
      } else {
        // Exact /infer schema for qwen-qwen-image-2512: [prompt, seed, randomize_seed, aspect_ratio, guidance_scale, num_inference_steps, prompt_enhance]
        const ratio = params.aspectRatio || "1:1";
        dataArgs = [params.prompt, 0, true, ratio, 4.5, 28, true];
      }

      const out = await callGradioInferSpace({
        spaceBase,
        dataArgs,
        token: params.token,
        timeoutMs: 24000,
      });
      if (out) return out;
      // Retry once anonymously if token failed on public ZeroGPU space
      if (params.token) {
        const anonOut = await callGradioInferSpace({
          spaceBase,
          dataArgs,
          token: undefined,
          timeoutMs: 22000,
        });
        if (anonOut) return anonOut;
      }
    } catch {
      // try next space
    }
  }
  return null;
}

async function callFreeFluxSchnellSpace(
  prompt: string,
  width: number,
  height: number,
  token?: string,
): Promise<string | null> {
  // Clamp to <=1024 for fast reliable inference on public Flux Schnell Space
  const safeW = Math.min(1024, Math.max(512, Math.round(width / 64) * 64));
  const safeH = Math.min(1024, Math.max(512, Math.round(height / 64) * 64));
  const seed = Math.floor(Math.random() * 2_000_000_000);
  const useToken = token || undefined;
  const first = await callGradioInferSpace({
    spaceBase: "https://black-forest-labs-flux-1-schnell.hf.space",
    dataArgs: [prompt, seed, true, safeW, safeH, 8],
    token: useToken,
    timeoutMs: 26000,
  });
  if (first) return first;
  if (useToken) {
    return callGradioInferSpace({
      spaceBase: "https://black-forest-labs-flux-1-schnell.hf.space",
      dataArgs: [prompt, seed + 1, true, safeW, safeH, 8],
      token: undefined,
      timeoutMs: 24000,
    });
  }
  return null;
}

/**
 * Primary Image Generation Pipeline:
 * Honors user-requested models (Gemini 3.1 Flash Lite Image, Nano Banana 2.1, Pro Image, Qwen 2.1, FLUX.1, GPT Image 1),
 * defaults to native @google/genai image generation, and gracefully falls back across HF / Spaces / Pollinations.
 */
export async function generateImageDetailed(
  prompt: string,
  options?: ImageGenOptions,
): Promise<ImageGenResult> {
  const targetRatio = options?.aspectRatio || "1:1";
  const [width, height] = aspectRatioToDimensions(targetRatio);
  const trainedModel =
    getTrainedImageModelServer(options?.trainedModelId) ||
    getTrainedImageModelServer(options?.imageModel) ||
    getTrainedImageModelServer(prompt);
  const activeStyleProfile = options?.styleProfile || trainedModel?.styleProfile;
  const resolvedModelHint = trainedModel ? trainedModel.baseModel : options?.imageModel;

  const { preferred, resolvedSize, cleanedPrompt } = resolveRequestedImageEngine(
    prompt,
    resolvedModelHint,
    options?.imageSize,
  );
  const cleanWithoutTrigger = trainedModel
    ? cleanedPrompt.replace(new RegExp(`\\b${trainedModel.triggerToken}\\b`, "gi"), "").trim() || cleanedPrompt
    : cleanedPrompt;
  const distilled = await distillVisualPrompt(cleanWithoutTrigger);
  const adapterSuffix = activeStyleProfile?.promptAdapter
    ? `, ${activeStyleProfile.promptAdapter}`
    : "";
  const stylePrompt = `${options?.style ? `${distilled}, in ${options.style} style` : distilled}${adapterSuffix}`;
  const fullVisualPrompt = `${stylePrompt}, crisp lighting, sharp focus, ultra high detail, no watermark`;
  const hfToken = getHuggingFaceToken();

  const tagTrained = (res: ImageGenResult): ImageGenResult =>
    trainedModel
      ? {
          ...res,
          modelUsed: `trained:${trainedModel.id}`,
          engineLabel: `Trained: ${trainedModel.name}`,
        }
      : res;

  // Custom user-hosted Gradio / HuggingFace Space on a trained model
  if (trainedModel?.hfSpaceUrl) {
    const customImg = await callGradioInferSpace({
      spaceBase: trainedModel.hfSpaceUrl,
      dataArgs: [fullVisualPrompt, 0, true, targetRatio, 4.5, 24],
      token: getUsableHfTokenForSpace(),
      timeoutMs: 22000,
    });
    if (customImg) {
      return tagTrained({
        imageUrl: customImg,
        modelUsed: `trained:${trainedModel.id}`,
        engineLabel: `Trained: ${trainedModel.name}`,
      });
    }
  }

  // Honor local proprietary Maya Imagine v2 directly when selected or configured as trained base
  if (preferred === "myai-imagine-v2" || preferred === "myai-edit-v2") {
    return tagTrained({
      imageUrl: renderMyAIArtworkSvgDataUrl(cleanWithoutTrigger, targetRatio, options?.style, activeStyleProfile),
      modelUsed: "myai-imagine-v2",
      engineLabel: "Maya Imagine v2",
    });
  }

  const tryGeminiOrder = async (modelOrder: string[]): Promise<ImageGenResult | null> => {
    const res = await callGeminiImageModel(
      fullVisualPrompt,
      targetRatio,
      undefined,
      modelOrder,
      resolvedSize,
    );
    if (!res) return null;
    return {
      imageUrl: res.dataUrl,
      modelUsed: res.modelUsed,
      engineLabel: getImageEngineDisplayName(res.modelUsed),
      companionText: res.companionText,
    };
  };

  const tryQwenAndHf = async (): Promise<ImageGenResult | null> => {
    if (hfToken && Date.now() >= hfRouterBlockedUntil && !options?.skipHfRouter) {
      const models = [
        process.env.QWEN_2_1_IMAGE_MODEL?.trim(),
        process.env.MAYA_1_1_IMAGE_MODEL?.trim(),
        ...QWEN_2_1_IMAGE_MODELS.slice(0, 3),
      ].filter((m, i, a): m is string => Boolean(m) && a.indexOf(m) === i);

      for (const modelId of models) {
        if (Date.now() < hfRouterBlockedUntil) break;
        const result = await callHuggingFaceImageEndpoint(modelId, hfToken, {
          inputs: fullVisualPrompt,
          parameters: {
            width,
            height,
            num_inference_steps: options?.speedOptimized ? 20 : 28,
          },
          options: { wait_for_model: true },
        });
        if (result) {
          return {
            imageUrl: result,
            modelUsed: modelId.toLowerCase().includes("flux") ? "flux-schnell" : "qwen-2.1",
            engineLabel: modelId.toLowerCase().includes("flux") ? "FLUX.1 Schnell" : "Qwen 2.1 Image",
          };
        }
      }
    }

    const qwenSpace = await callQwen21GradioSpace({
      prompt: stylePrompt,
      aspectRatio: targetRatio,
      width,
      height,
      token: getUsableHfTokenForSpace(),
    });
    if (qwenSpace) {
      return {
        imageUrl: qwenSpace,
        modelUsed: "qwen-2.1",
        engineLabel: "Qwen 2.1 Image",
      };
    }
    return null;
  };

  const tryOpenAiImage = async (): Promise<ImageGenResult | null> => {
    const ok = process.env["OPENAI_API_KEY"];
    if (!ok) return null;
    try {
      const res = await withTimeout(
        fetch("https://api.openai.com/v1/images/generations", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${ok}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-image-1",
            prompt: stylePrompt,
            size: targetRatio === "16:9" ? "1536x1024" : "1024x1024",
            n: 1,
          }),
        }),
        18000,
        "OpenAI image",
      );
      const j: any = await res.json();
      const b64 = j?.data?.[0]?.b64_json;
      if (res.ok && b64) {
        return {
          imageUrl: `data:image/png;base64,${b64}`,
          modelUsed: "gpt-image-1",
          engineLabel: "GPT Image 1",
        };
      }
      if (res.ok && j?.data?.[0]?.url) {
        return {
          imageUrl: j.data[0].url as string,
          modelUsed: "gpt-image-1",
          engineLabel: "GPT Image 1",
        };
      }
    } catch {
      // ignore
    }
    return null;
  };

  const tryFluxOrPollinations = async (): Promise<ImageGenResult | null> => {
    const activeToken = getUsableHfTokenForSpace();
    try {
      const raced = await Promise.any([
        callFreeFluxSchnellSpace(
          `${stylePrompt}, high quality, crisp detail, sharp focus`,
          width,
          height,
          activeToken,
        ).then((r) => (r ? { url: r, model: "flux-schnell" } : Promise.reject(new Error("no flux")))),
        callQwen21GradioSpace({
          prompt: stylePrompt,
          aspectRatio: targetRatio,
          width,
          height,
          token: activeToken,
        }).then((r) => (r ? { url: r, model: "qwen-2.1" } : Promise.reject(new Error("no qwen")))),
        callPollinationsImage(stylePrompt, width, height, 15000).then((r) =>
          r ? { url: r, model: "pollinations-flux" } : Promise.reject(new Error("no pollinations")),
        ),
      ]);
      if (raced?.url) {
        return {
          imageUrl: raced.url,
          modelUsed: raced.model,
          engineLabel: getImageEngineDisplayName(raced.model),
        };
      }
    } catch {
      // fallback below
    }
    return null;
  };

  // Honor explicit open-source / non-Gemini model choice first
  if (preferred === "qwen-2.1") {
    const q = await tryQwenAndHf();
    if (q) return tagTrained(q);
  } else if (preferred === "flux-schnell") {
    const activeToken = getUsableHfTokenForSpace();
    const fx = await callFreeFluxSchnellSpace(fullVisualPrompt, width, height, activeToken);
    if (fx) return tagTrained({ imageUrl: fx, modelUsed: "flux-schnell", engineLabel: "FLUX.1 Schnell (Open-Source)" });
    const pol = await callPollinationsImage(stylePrompt, width, height, 15000);
    if (pol) return tagTrained({ imageUrl: pol, modelUsed: "pollinations-flux", engineLabel: "FLUX.1 Schnell (Open-Source)" });
  } else if (preferred === "gpt-image-1") {
    const oai = await tryOpenAiImage();
    if (oai) return tagTrained(oai);
  }

  // Try neural generation, then open-source Qwen 2.1 / FLUX.1 Schnell, then local Maya Imagine v2
  const geminiOrder =
    preferred === "gemini-nano-banana-2.1"
      ? ["gemini-nano-banana-2.1", "gemini-3-pro-image", "gemini-3.1-flash-lite-image"]
      : preferred === "gemini-3-pro-image"
        ? ["gemini-3-pro-image", "gemini-nano-banana-2.1", "gemini-3.1-flash-lite-image"]
        : ["gemini-3.1-flash-lite-image", "gemini-nano-banana-2.1", "gemini-3-pro-image"];

  const geminiRes = await tryGeminiOrder(geminiOrder);
  if (geminiRes) return tagTrained(geminiRes);

  const qwenOrHf = await tryQwenAndHf();
  if (qwenOrHf) return tagTrained(qwenOrHf);

  const lk = process.env["LOVABLE_API_KEY"];
  if (lk) {
    for (const model of IMAGE_POOL) {
      try {
        const res = await withTimeout(
          fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${lk}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model,
              messages: [{ role: "user", content: stylePrompt }],
              modalities: ["image", "text"],
            }),
          }),
          15000,
          "Gateway image",
        );
        if (res.ok) {
          const j: any = await res.json();
          const url = j?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          if (url) {
            const cleanId = model.replace(/^google\//, "");
            return tagTrained({
              imageUrl: url as string,
              modelUsed: cleanId,
              engineLabel: getImageEngineDisplayName(cleanId),
            });
          }
        }
      } catch {
        // try next
      }
    }
  }

  const oaiFallback = await tryOpenAiImage();
  if (oaiFallback) return tagTrained(oaiFallback);

  const racedFallback = await tryFluxOrPollinations();
  if (racedFallback) return tagTrained(racedFallback);

  return tagTrained({
    imageUrl: renderMyAIArtworkSvgDataUrl(cleanWithoutTrigger, targetRatio, options?.style, activeStyleProfile),
    modelUsed: "myai-imagine-v2",
    engineLabel: "Maya Imagine v2",
  });
}

export async function generateImageWithQwen21(
  prompt: string,
  options?: ImageGenOptions,
): Promise<string> {
  const res = await generateImageDetailed(prompt, options);
  return res.imageUrl;
}

/**
 * Multimodal Image Edit Pipeline:
 * Prioritizes native @google/genai image-to-image editing with the actual source image bytes FIRST
 * (honoring requested model like Nano Banana 2.1, Flash Lite Image, Pro Image, or Qwen 2.1 Edit),
 * preserving subject identity & framing while applying ONLY the requested edits.
 */
export async function editImageDetailed(
  base64OrUrl: string,
  mimeType: string,
  editInstruction: string,
  options?: ImageGenOptions,
): Promise<ImageGenResult> {
  const targetRatio = options?.aspectRatio || "1:1";
  const [width, height] = aspectRatioToDimensions(targetRatio);
  const trainedModel =
    getTrainedImageModelServer(options?.trainedModelId) ||
    getTrainedImageModelServer(options?.imageModel) ||
    getTrainedImageModelServer(editInstruction);
  const activeStyleProfile = options?.styleProfile || trainedModel?.styleProfile;
  const resolvedModelHint = trainedModel ? trainedModel.baseModel : options?.imageModel;

  const { preferred, resolvedSize, cleanedPrompt } = resolveRequestedImageEngine(
    editInstruction,
    resolvedModelHint,
    options?.imageSize,
  );
  const baseEdit = cleanedPrompt || editInstruction.trim() || "Enhance lighting and clarity cleanly";
  const rawEdit = activeStyleProfile?.promptAdapter
    ? `${baseEdit}, ${activeStyleProfile.promptAdapter}`
    : baseEdit;
  const hfToken = getUsableHfTokenForSpace();
  const isSvgSource =
    base64OrUrl.startsWith("data:image/svg+xml") ||
    (mimeType || "").toLowerCase().includes("svg");

  const resolvedSource = !isSvgSource
    ? await resolveImageBuffer(base64OrUrl, mimeType || "image/png")
    : null;

  const tagTrained = (res: ImageGenResult): ImageGenResult =>
    trainedModel
      ? {
          ...res,
          modelUsed: `trained:${trainedModel.id}`,
          engineLabel: `Trained: ${trainedModel.name}`,
        }
      : res;

  if (preferred === "myai-edit-v2" || preferred === "myai-imagine-v2") {
    const preserved = resolvedSource
      ? `data:${resolvedSource.mime};base64,${resolvedSource.buffer.toString("base64")}`
      : base64OrUrl;
    if (preserved && (preserved.startsWith("data:image/") || /^https?:\/\//i.test(preserved))) {
      return tagTrained({
        imageUrl: applyProprietaryImageEditOverlay(preserved, baseEdit, targetRatio, activeStyleProfile),
        modelUsed: "myai-edit-v2",
        engineLabel: "Maya Edit v2",
      });
    }
  }

  const tryGeminiEdit = async (): Promise<ImageGenResult | null> => {
    if (!resolvedSource || resolvedSource.mime.includes("svg")) return null;
    const modelOrder =
      preferred === "gemini-nano-banana-2.1"
        ? ["gemini-nano-banana-2.1", "gemini-3-pro-image", "gemini-3.1-flash-lite-image"]
        : preferred === "gemini-3-pro-image"
          ? ["gemini-3-pro-image", "gemini-nano-banana-2.1", "gemini-3.1-flash-lite-image"]
          : ["gemini-3.1-flash-lite-image", "gemini-nano-banana-2.1", "gemini-3-pro-image"];

    const faithfulInstruction = `Edit the attached image faithfully. Keep the original subject, pose, composition, perspective, and core visual elements intact while applying ONLY this requested edit:\n${rawEdit}`;
    const res = await callGeminiImageModel(
      faithfulInstruction,
      targetRatio,
      {
        data: resolvedSource.buffer.toString("base64"),
        mimeType: resolvedSource.mime,
      },
      modelOrder,
      resolvedSize,
    );
    if (!res) return null;
    return {
      imageUrl: res.dataUrl,
      modelUsed: res.modelUsed,
      engineLabel: getImageEngineDisplayName(res.modelUsed),
      companionText: res.companionText,
    };
  };

  const tryQwenEdit = async (): Promise<ImageGenResult | null> => {
    if (isSvgSource) return null;
    const spaceImg = await callQwen21GradioSpace({
      prompt: rawEdit,
      aspectRatio: targetRatio,
      imageDataUrl: base64OrUrl,
      width,
      height,
      token: hfToken,
    });
    if (spaceImg) {
      return {
        imageUrl: spaceImg,
        modelUsed: "qwen-2.1",
        engineLabel: "Qwen 2.1 Open-Source",
      };
    }

    if (hfToken && resolvedSource && Date.now() >= hfRouterBlockedUntil) {
      const editModels = [
        process.env.QWEN_2_1_EDIT_MODEL?.trim(),
        process.env.MAYA_1_1_EDIT_MODEL?.trim(),
        ...QWEN_2_1_EDIT_MODELS,
      ].filter((m, i, a): m is string => Boolean(m) && a.indexOf(m) === i);
      const b64 = resolvedSource.buffer.toString("base64");
      for (const modelId of editModels) {
        if (Date.now() < hfRouterBlockedUntil) break;
        const result = await callHuggingFaceImageEndpoint(modelId, hfToken, {
          inputs: {
            image: b64,
            prompt: rawEdit,
          },
          parameters: {
            prompt: rawEdit,
            guidance_scale: 7.5,
            num_inference_steps: 24,
          },
          options: { wait_for_model: true },
        });
        if (result) {
          return {
            imageUrl: result,
            modelUsed: "qwen-2.1",
            engineLabel: "Qwen 2.1 Open-Source",
          };
        }
      }
    }
    return null;
  };

  if (preferred === "qwen-2.1" || preferred === "flux-schnell") {
    const qEdit = await tryQwenEdit();
    if (qEdit) return tagTrained(qEdit);
    const gEdit = await tryGeminiEdit();
    if (gEdit) return tagTrained(gEdit);
  } else {
    const gEdit = await tryGeminiEdit();
    if (gEdit) return tagTrained(gEdit);
    const qEdit = await tryQwenEdit();
    if (qEdit) return tagTrained(qEdit);
  }

  // Proprietary pixel-preserving Maya Edit v2 compositor fallback (keeps original photo intact!)
  const preservedSource = resolvedSource
    ? `data:${resolvedSource.mime};base64,${resolvedSource.buffer.toString("base64")}`
    : base64OrUrl;
  if (preservedSource && (preservedSource.startsWith("data:image/") || /^https?:\/\//i.test(preservedSource))) {
    return tagTrained({
      imageUrl: applyProprietaryImageEditOverlay(preservedSource, baseEdit, targetRatio, activeStyleProfile),
      modelUsed: "myai-edit-v2",
      engineLabel: "Maya Edit v2",
    });
  }

  return tagTrained({
    imageUrl: renderMyAIArtworkSvgDataUrl(baseEdit, targetRatio, options?.style, activeStyleProfile),
    modelUsed: "myai-imagine-v2",
    engineLabel: "Maya Imagine v2",
  });
}

export async function editImageWithQwen21(
  base64OrUrl: string,
  mimeType: string,
  editInstruction: string,
  options?: ImageGenOptions,
): Promise<string> {
  const res = await editImageDetailed(base64OrUrl, mimeType, editInstruction, options);
  return res.imageUrl;
}

/** Attempt native @google/genai image generation / multimodal editing with per-model cooldowns */
async function callGeminiImageModel(
  prompt: string,
  aspectRatio: "1:1" | "16:9" | "9:16" | "4:3" | "3:4" = "1:1",
  inputImage?: { data: string; mimeType: string },
  modelOrder?: string[],
  imageSize?: "1K" | "2K" | "4K",
): Promise<{ dataUrl: string; modelUsed: string; companionText?: string } | null> {
  if (!process.env.GEMINI_API_KEY) return null;
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });

  const modelsToTry =
    modelOrder && modelOrder.length > 0
      ? modelOrder
      : [...GEMINI_IMAGE_MODELS];

  for (const modelName of modelsToTry) {
    if (unavailableGeminiImageModels.has(modelName) || isGeminiModelOnCooldown(modelName)) {
      continue;
    }
    try {
      const parts: any[] = inputImage
        ? [{ inlineData: { data: inputImage.data, mimeType: inputImage.mimeType } }, { text: prompt }]
        : [{ text: prompt }];

      const supportsResolution =
        modelName === "gemini-nano-banana-2.1" || modelName === "gemini-3-pro-image";
      const imageConfig: Record<string, string> = { aspectRatio };
      if (supportsResolution && imageSize) {
        imageConfig.imageSize = imageSize;
      }

      const response = await withTimeout(
        ai.models.generateContent({
          model: modelName,
          contents: { parts },
          config: {
            imageConfig,
          },
        }),
        22000,
        `Gemini image (${modelName})`,
      );

      let dataUrl = "";
      const texts: string[] = [];
      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data && !dataUrl) {
          const mime = part.inlineData.mimeType || "image/png";
          dataUrl = `data:${mime};base64,${part.inlineData.data}`;
        } else if (part.text) {
          texts.push(part.text);
        }
      }
      if (dataUrl) {
        return {
          dataUrl,
          modelUsed: modelName,
          companionText: texts.join("\n").trim() || undefined,
        };
      }
    } catch (err: any) {
      const msg = String(err?.message || err || "");
      console.warn(`[ImageGen] ${modelName} error:`, msg.slice(0, 220));
      if (isGeminiQuotaOrRateLimitError(err)) {
        markGeminiModelQuotaHit(modelName, err);
        continue;
      }
      if (/\b404\b|not found|not supported for generateContent/i.test(msg)) {
        unavailableGeminiImageModels.add(modelName);
        continue;
      }
      if (/\b(403|permission|billing)\b/i.test(msg)) {
        markGeminiModelQuotaHit(modelName, err);
        continue;
      }
    }
  }
  return null;
}

/** Backwards-compatible aliases */
export const generateImageWithMaya11 = generateImageWithQwen21;
export const editImageWithMaya11 = editImageWithQwen21;
export const generateImageWithMyAI = generateImageWithQwen21;
export const editImageWithMyAI = editImageWithQwen21;

/**
 * Generate a high-quality, non-watermarked visual from a prompt via My AI Image Engine.
 */
export async function generateImage(
  prompt: string,
  options?: ImageGenOptions,
): Promise<string> {
  const res = await generateImageDetailed(prompt, options);
  return res.imageUrl;
}

/**
 * Edit an existing image using neural AI models.
 * Tries gateway multimodal image-to-image, then vision-guided preservation synthesis.
 */
export async function editImageWithAI(
  base64OrUrl: string,
  mimeType: string,
  editInstruction: string,
  options?: ImageGenOptions,
): Promise<string> {
  // 1. Try gateway image-to-image if configured
  const lk = process.env["LOVABLE_API_KEY"];
  if (lk) {
    for (const model of IMAGE_POOL) {
      try {
        const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lk}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "user",
                content: [
                  { type: "text", text: editInstruction },
                  { type: "image_url", image_url: { url: base64OrUrl } },
                ],
              },
            ],
            modalities: ["image", "text"],
          }),
        });
        if (res.ok) {
          const j: any = await res.json();
          const url = j?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          if (url) return url as string;
        }
      } catch {
        // try next
      }
    }
  }

  // 2. Use vision inspection to fuse existing image with the edit instruction
  let enhancedEditPrompt = `${editInstruction}. Consistent subject composition, crisp lighting, high definition, no watermark`;
  const isRasterDataUrl =
    base64OrUrl.startsWith("data:") && !base64OrUrl.startsWith("data:image/svg+xml");
  if (process.env.GEMINI_API_KEY && isRasterDataUrl && !isGeminiTextOnCooldown()) {
    try {
      const commaIdx = base64OrUrl.indexOf(",");
      if (commaIdx !== -1) {
        const data = base64OrUrl.slice(commaIdx + 1).replace(/\s/g, "");
        const ai = await getGeminiClient();
        if (ai) {
          for (const m of GEMINI_TEXT_MODELS) {
            if (isGeminiModelOnCooldown(m)) continue;
            try {
              const res = await withTimeout(
                ai.models.generateContent({
                  model: m,
                  contents: [
                    `Describe the original scene in thorough concrete detail (subjects, colors, pose, lighting, background) and rewrite ONE unified image prompt preserving every unchanged element while applying this exact edit: "${editInstruction}". Output ONLY the final prompt text.`,
                    { inlineData: { mimeType: mimeType || "image/png", data } },
                  ],
                }),
                8000,
                `editImageVision(${m})`,
              );
              const txt = typeof res.text === "function" ? (res.text as any)() : res.text;
              if (txt && txt.trim().length > 10) {
                enhancedEditPrompt = stripReasoningBlocks(txt);
                break;
              }
            } catch (err) {
              if (isGeminiQuotaOrRateLimitError(err)) {
                markGeminiModelQuotaHit(m, err);
                continue;
              }
            }
          }
        }
      }
    } catch {
      // ignore
    }
  }

  return generateImage(enhancedEditPrompt, {
    aspectRatio: options?.aspectRatio || "1:1",
    speedOptimized: true,
    skipHfRouter: true,
    imageModel: options?.imageModel,
    imageSize: options?.imageSize,
  });
}

/** Ask a model for raw code — directly calls code engine for complete, production-ready code. */
export async function askCode(
  model: ModelId,
  system: string,
  user: string,
): Promise<string> {
  const raw = stripReasoningBlocks(await askModel(model, system, user));
  if (!raw) return "";
  const fenced = raw.match(/```[a-zA-Z0-9+#.-]*\s*\n([\s\S]*?)```/);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  if (
    raw.includes("import ") ||
    raw.includes("export ") ||
    raw.includes("function ") ||
    raw.includes("const ") ||
    raw.includes("class ") ||
    raw.includes("<html") ||
    raw.includes("<!DOCTYPE") ||
    raw.trim().startsWith("{") ||
    raw.includes("@import")
  ) {
    return raw.trim();
  }
  if (
    user.includes("Write the complete,") ||
    user.includes("Target File to Edit In-Place:") ||
    user.includes("Write new file ")
  ) {
    return "";
  }
  return raw.trim();
}

/**
 * Multimodal Vision-to-Code & UI Analysis helper.
 * Takes base64 dataUrl screenshots/mockups and extracts exact UI structure or generates pixel-accurate code.
 */
export async function askVisionCode(
  system: string,
  user: string,
  imageDataUrls?: string[],
  options?: { jsonMode?: boolean; allowTemplateFallback?: boolean },
): Promise<string> {
  const wantsJsonOutput =
    Boolean(options?.jsonMode) ||
    /\b(return\s+(?:only\s+)?(?:compact\s+)?json|always\s+return\s+json|output\s+only\s+json)\b/i.test(
      system,
    );

  if (process.env.GEMINI_API_KEY && imageDataUrls && imageDataUrls.length > 0 && !isGeminiTextOnCooldown()) {
    try {
      const ai = await getGeminiClient();
      if (ai) {
        const imageParts = imageDataUrls
          .map((url) => {
            const commaIdx = url.indexOf(",");
            if (commaIdx !== -1 && url.startsWith("data:")) {
              const header = url.slice(0, commaIdx);
              const data = url.slice(commaIdx + 1).replace(/\s/g, "");
              const mimeMatch = header.match(/data:([^;]+)/);
              const mimeType = mimeMatch ? mimeMatch[1] : "image/png";
              return {
                inlineData: {
                  mimeType,
                  data,
                },
              };
            }
            return null;
          })
          .filter(
            (p): p is { inlineData: { mimeType: string; data: string } } => p !== null,
          );

        for (const m of GEMINI_TEXT_MODELS) {
          if (isGeminiModelOnCooldown(m)) continue;
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const res = await ai.models.generateContent({
                model: m,
                contents: [user, ...imageParts],
                config: {
                  systemInstruction: system,
                  ...(wantsJsonOutput ? { responseMimeType: "application/json" } : {}),
                },
              });

              const text = typeof res.text === "function" ? (res.text as any)() : res.text;
              if (text && typeof text === "string" && text.trim().length > 0) {
                return stripReasoningBlocks(text);
              }
              break;
            } catch (err) {
              if (isGeminiQuotaOrRateLimitError(err)) {
                markGeminiModelQuotaHit(m, err);
                break;
              }
              if (attempt === 0 && isGeminiTransientError(err)) {
                await new Promise((r) => setTimeout(r, 600 + Math.random() * 400));
                continue;
              }
              break;
            }
          }
        }
      }
    } catch (err) {
      console.warn("Vision model analysis notice:", err);
    }
  }

  if (wantsJsonOutput) {
    return askModel("myai", system, user, {
      allowTemplateFallback: options?.allowTemplateFallback ?? false,
      jsonMode: true,
    });
  }

  return askCode("myai", system, user);
}

function tryJsonRepairAndParse(candidate: string): any | null {
  const trimmed = candidate.trim().replace(/^\uFEFF/, "");
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    // Attempt conservative string-aware structural repair (comments, trailing commas, unquoted keys)
  }

  let repaired = "";
  let inString = false;
  let stringQuote = '"';
  let escaped = false;
  let lastSignificantChar = "";

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    const next = trimmed[i + 1];

    if (inString) {
      if (escaped) {
        repaired += ch;
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        if (stringQuote === "'" && next === "'") {
          repaired += "'";
          i++;
          continue;
        }
        repaired += ch;
        escaped = true;
        continue;
      }
      if (ch === stringQuote) {
        inString = false;
        repaired += '"';
        lastSignificantChar = '"';
        continue;
      }
      if (stringQuote === "'" && ch === '"') {
        repaired += '\\"';
        continue;
      }
      if (ch === "\n") {
        repaired += "\\n";
        continue;
      }
      if (ch === "\r") {
        repaired += "\\r";
        continue;
      }
      if (ch === "\t") {
        repaired += "\\t";
        continue;
      }
      repaired += ch;
      continue;
    }

    // Outside string: strip JS line/block comments
    if (ch === "/" && next === "/") {
      const nl = trimmed.indexOf("\n", i + 2);
      if (nl === -1) break;
      i = nl - 1;
      continue;
    }
    if (ch === "/" && next === "*") {
      const endComment = trimmed.indexOf("*/", i + 2);
      if (endComment === -1) break;
      i = endComment + 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = true;
      stringQuote = ch;
      repaired += '"';
      continue;
    }

    // Drop trailing commas before } or ]
    if (ch === ",") {
      let j = i + 1;
      while (j < trimmed.length && /\s/.test(trimmed[j])) j++;
      if (trimmed[j] === "}" || trimmed[j] === "]") {
        continue;
      }
      repaired += ch;
      lastSignificantChar = ch;
      continue;
    }

    // Quote unquoted object keys: { key: ... } or , key: ...
    if (
      (lastSignificantChar === "{" || lastSignificantChar === ",") &&
      /[A-Za-z_$]/.test(ch)
    ) {
      let k = i + 1;
      while (k < trimmed.length && /[A-Za-z0-9_$-]/.test(trimmed[k])) k++;
      let afterIdent = k;
      while (afterIdent < trimmed.length && /\s/.test(trimmed[afterIdent])) afterIdent++;
      if (trimmed[afterIdent] === ":") {
        const ident = trimmed.slice(i, k);
        repaired += `"${ident}"`;
        i = k - 1;
        lastSignificantChar = '"';
        continue;
      }
    }

    if (!/\s/.test(ch)) {
      lastSignificantChar = ch;
    }
    repaired += ch;
  }

  try {
    return JSON.parse(repaired);
  } catch {
    return null;
  }
}

function extractBalancedJsonObjects(text: string): string[] {
  const results: string[] = [];
  let inString = false;
  let stringQuote = '"';
  let escaped = false;
  let depth = 0;
  let startIdx = -1;
  let openChar = "{";
  let closeChar = "}";

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === stringQuote) {
        inString = false;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      inString = true;
      stringQuote = ch;
      continue;
    }

    if (depth === 0) {
      if (ch === "{" || ch === "[") {
        depth = 1;
        startIdx = i;
        openChar = ch;
        closeChar = ch === "{" ? "}" : "]";
      }
      continue;
    }

    if (ch === openChar) {
      depth++;
    } else if (ch === closeChar) {
      depth--;
      if (depth === 0 && startIdx !== -1) {
        results.push(text.slice(startIdx, i + 1));
        startIdx = -1;
      }
    }
  }

  return results;
}

export function extractJson(raw: string): any {
  const cleaned = stripReasoningBlocks(raw || "").trim();
  if (!cleaned) {
    throw new Error("AI returned an empty response. Try again.");
  }

  // 1. Direct parse on full cleaned output
  const direct = tryJsonRepairAndParse(cleaned);
  if (direct && typeof direct === "object") {
    return direct;
  }

  // 2. Prefer explicit ```json fenced blocks (using opening marker to last fence or balanced JSON)
  const jsonFenceMatch = cleaned.match(/```json\s*\n?([\s\S]*)/i);
  if (jsonFenceMatch) {
    const afterOpen = jsonFenceMatch[1].replace(/\n?```\s*$/, "").trim();
    const parsedFence = tryJsonRepairAndParse(afterOpen);
    if (parsedFence && typeof parsedFence === "object") {
      return parsedFence;
    }
    for (const candidate of extractBalancedJsonObjects(afterOpen)) {
      const parsed = tryJsonRepairAndParse(candidate);
      if (parsed && typeof parsed === "object") return parsed;
    }
  }

  // 3. Any generic fenced block(s)
  const genericFences = cleaned.matchAll(/```[a-zA-Z0-9_-]*\s*\n?([\s\S]*?)```/g);
  for (const m of genericFences) {
    const inner = (m[1] || "").trim();
    const parsed = tryJsonRepairAndParse(inner);
    if (parsed && typeof parsed === "object") return parsed;
  }

  // 4. Scan balanced JSON objects/arrays in cleaned text (longest/richest first)
  const balancedCandidates = extractBalancedJsonObjects(cleaned).sort(
    (a, b) => b.length - a.length,
  );
  for (const candidate of balancedCandidates) {
    const parsed = tryJsonRepairAndParse(candidate);
    if (parsed && typeof parsed === "object") {
      return parsed;
    }
  }

  throw new Error("AI returned an unexpected format. Try again.");
}

export const editImageWithGemini = editImageWithAI;

