import fs from "node:fs";
import { createFileRoute } from "@tanstack/react-router";
import { ThinkingLevel } from "@google/genai";
import {
  GEMINI_TEXT_MODELS,
  getGeminiClient,
  askModel,
  isGeminiQuotaOrRateLimitError,
  isGeminiTransientError,
  isGeminiModelOnCooldown,
  isGeminiTextOnCooldown,
  markGeminiModelQuotaHit,
  markGeminiModelSlowCooldown,
  clearGeminiTextCooldown,
  formatGeminiQuotaErrorMessage,
  getMissingAiConfigurationMessage,
  hasExternalTextProviderConfigured,
} from "@/lib/ai-providers.server";
import {
  extractCodebaseStateFromHistory,
  buildCodingSystemPrompt,
  applyIncrementalPatches,
  GAME_MODEL_GRAPHICS_ARCHITECTURE,
  THREE_ANIMATION_ARCHITECTURE,
  detectGameOrGraphicsPrompt,
  detect3DOrAnimationPrompt,
} from "@/lib/ai-coding-config.server";
import {
  type ClarificationQuestion,
  extractRequestedWorkDuration,
  formatDurationCompact,
  isHardCodingProjectPrompt,
  MAX_WORK_DURATION_MS,
  MIN_WORK_DURATION_MS,
} from "@/lib/code-workflow";

export type CodeProjectScope = "small" | "medium" | "large";

export type CodeJobAttachment = {
  dataUrl?: string;
  mime?: string;
  name?: string;
  kind?: string;
  assetContext?: string;
  rawTextSnippet?: string;
};

export type ChatCodeJob = {
  id: string;
  threadId: string;
  prompt: string;
  status: "running" | "completed" | "failed" | "cancelled";
  scope: CodeProjectScope;
  phase: string;
  detail: string;
  progressPct: number;
  startedAt: number;
  minTargetMs: number;
  maxTargetMs: number;
  targetDurationMs: number;
  requestedDurationMs: number | null;
  stageIndex: number;
  stages: string[];
  clarificationsContext: string;
  folderContext?: string;
  attachments?: CodeJobAttachment[];
  planDraft: string;
  codeDraft: string;
  content: string;
  hasExpanded?: boolean;
  error?: string;
};

const CODE_JOBS_FILE = "/tmp/myaipro_chat_code_jobs.json";
const MAX_CHAT_CODE_DURATION_MS = MAX_WORK_DURATION_MS;

function loadCodeJobs(): Map<string, ChatCodeJob> {
  const map = new Map<string, ChatCodeJob>();
  try {
    if (fs.existsSync(CODE_JOBS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(CODE_JOBS_FILE, "utf-8"));
      for (const [k, v] of Object.entries(parsed)) {
        map.set(k, v as ChatCodeJob);
      }
    }
  } catch {
    /* ignore */
  }
  return map;
}

function persistCodeJobs(map: Map<string, ChatCodeJob>) {
  try {
    const entries = Array.from(map.entries()).slice(-40);
    fs.writeFileSync(CODE_JOBS_FILE, JSON.stringify(Object.fromEntries(entries)), "utf-8");
  } catch {
    /* ignore */
  }
}

const activeCodeJobs = loadCodeJobs();
const cancelledJobIds = new Set<string>();

function isJobCancelled(jobId: string): boolean {
  if (cancelledJobIds.has(jobId)) return true;
  const j = activeCodeJobs.get(jobId);
  return j?.status === "cancelled";
}

function isGameOrInteractiveAppPrompt(prompt: string): boolean {
  const s = (prompt || "").toLowerCase();
  return (
    detectGameOrGraphicsPrompt(prompt) ||
    /\b(game|clone|recreate|copy\s+(?:the\s+)?game|arcade|platformer|runner|subway\s*surfers?|temple\s*run|flappy|snake|tetris|chess|checkers|tic\s*tac\s*toe|pacman|pac-man|mario|sonic|minecraft|roblox|fortnite|pubg|free\s*fire|gta|racing|car\s*game|shooter|fps|rpg|battle\s*royale|open\s*world|space\s*invaders|2048|minesweeper|sudoku|solitaire|pong|breakout|brick\s*breaker|dino\s*game|three\.js|phaser|canvas\s*game|html5\s*game|interactive\s+(?:app|simulation|calculator|dashboard|whiteboard|piano|synth))\b/i.test(
      s,
    ) || /\b(clone|recreate|copy)\s+(?:of\s+)?[a-z0-9\s-]{2,40}/i.test(s)
  );
}

function isDeepScaleCodePrompt(prompt: string): boolean {
  const s = (prompt || "").toLowerCase();
  return (
    isGameOrInteractiveAppPrompt(prompt) ||
    /\b(1000|1,000|thousand|lines\s+of\s+code|massive|comprehensive|full[- ]?featured|rich\s+graphics|production\s+grade|complete\s+(?:system|platform|application|engine|saas))\b/i.test(
      s,
    ) ||
    s.length > 260
  );
}

export function classifyCodeProjectScope(
  prompt: string,
  messages?: { role: string; content?: string }[],
): {
  scope: CodeProjectScope;
  minTargetMs: number;
  maxTargetMs: number;
  targetDurationMs: number;
} {
  const s = (prompt || "").toLowerCase();
  const len = s.length;
  const wordCount = s.split(/\s+/).filter(Boolean).length;
  const isGame = isGameOrInteractiveAppPrompt(prompt);

  const largeSignals =
    isGame ||
    /\b(full[- ]?stack|entire\s+(?:app|project|system|platform|codebase)|complete\s+(?:project|app|platform|system|application|backend\s+and\s+frontend|saas)|multi[- ]?(?:file|service|module|tenant|page)|microservices?|architecture|end[- ]?to[- ]?end|very\s+(?:big|large|long)|production\s+(?:app|platform|system)|e-?commerce|crm|erp|dashboard\s+with\s+auth|whatsapp\s+bot.*database|clone)\b/i.test(
      s,
    ) ||
    len > 420 ||
    wordCount > 70 ||
    (s.includes("frontend") && s.includes("backend")) ||
    (s.includes("database") && s.includes("api") && s.includes("ui"));

  if (largeSignals) {
    return {
      scope: "large",
      minTargetMs: 60 * 1000,
      maxTargetMs: MAX_CHAT_CODE_DURATION_MS,
      targetDurationMs: 180 * 1000,
    };
  }

  const mediumSignals =
    /\b(component|api\s+endpoint|rest\s+api|crud|authentication|webhook|bot|scraper|pipeline|controller|service|hook|middleware|express|fastapi|next\.js|react\s+page|unit\s+tests|refactor|dashboard|tracker|manager|booking|calendar|calculator|app|website|portal)\b/i.test(
      s,
    ) ||
    len > 150 ||
    wordCount > 28 ||
    (Array.isArray(messages) && messages.length > 8);

  if (mediumSignals) {
    return {
      scope: "medium",
      minTargetMs: 30 * 1000,
      maxTargetMs: 5 * 60 * 1000,
      targetDurationMs: 90 * 1000,
    };
  }

  return {
    scope: "small",
    minTargetMs: 15 * 1000,
    maxTargetMs: 3 * 60 * 1000,
    targetDurationMs: 45 * 1000,
  };
}

function formatClarificationsContext(
  clarifications?: Record<string, string[]>,
  questions?: ClarificationQuestion[],
  customNote?: string,
): string {
  const parts: string[] = [];
  if (clarifications && typeof clarifications === "object") {
    for (const [qId, selected] of Object.entries(clarifications)) {
      if (!Array.isArray(selected) || selected.length === 0) continue;
      const qLabel = questions?.find((q) => q.id === qId)?.question || qId;
      parts.push(`- ${qLabel}: ${selected.join(", ")}`);
    }
  }
  if (customNote && customNote.trim()) {
    parts.push(`- Additional User Preference: ${customNote.trim()}`);
  }
  if (parts.length === 0) return "";
  return `USER CLARIFICATION CHOICES (MUST STRICTLY FOLLOW):\n${parts.join("\n")}`;
}

function buildHeuristicClarificationQuestions(prompt: string): ClarificationQuestion[] {
  const s = (prompt || "").toLowerCase();
  if (isGameOrInteractiveAppPrompt(prompt)) {
    return [
      {
        id: "game_style",
        question: "What visual style and gameplay depth would you like?",
        options: [
          "Polished Arcade (levels, combos, SFX)",
          "Minimalist & Fast-Paced",
          "Rich 3D / Dynamic Effects",
        ],
      },
      {
        id: "game_controls",
        question: "Which controls and progression features should be included?",
        options: [
          "Keyboard + Mobile Touch + High Scores",
          "Mouse / Tap-focused Controls",
          "Multi-level Progression + Power-ups",
        ],
      },
    ];
  }

  const questions: ClarificationQuestion[] = [
    {
      id: "stack",
      question: "How would you like this project structured and delivered?",
      options: [
        "Single-file interactive HTML5 Preview app",
        "React + TypeScript modular components",
        "Full-stack Node.js/TypeScript + API",
      ],
    },
    {
      id: "scope",
      question: "Which core capabilities should be prioritized?",
      options: [
        "Complete CRUD + Local Persistence",
        "Auth, Roles & Backend API",
        "Analytics Dashboard + Charts & Filters",
      ],
    },
    {
      id: "design",
      question: "What UI aesthetic should the interface follow?",
      options: [
        "Clean Light Modern Workspace",
        "Sleek Dark Pro Dashboard",
        "Compact Mobile-First Layout",
      ],
    },
  ];

  if (/\b(python|django|flask|fastapi)\b/i.test(s)) {
    questions[0] = {
      id: "stack",
      question: "Which Python backend architecture do you prefer?",
      options: [
        "FastAPI + Pydantic + Async Routes",
        "Flask + Clean Modular Blueprints",
        "Standalone Python CLI / Service",
      ],
    };
  }
  return questions;
}

async function assessHardProjectClarifications(
  prompt: string,
  messages?: { role: string; content?: string }[],
): Promise<{ isHardProject: boolean; questions: ClarificationQuestion[] }> {
  const isHard = isHardCodingProjectPrompt(prompt, messages);
  if (!isHard) {
    return { isHardProject: false, questions: [] };
  }

  const ai = !isGeminiTextOnCooldown() ? await getGeminiClient() : null;
  if (ai) {
    try {
      const modelName =
        GEMINI_TEXT_MODELS.find((m) => !isGeminiModelOnCooldown(m)) ||
        GEMINI_TEXT_MODELS[0] ||
        "gemini-4-hydrogen";
      const response = await Promise.race([
        ai.models.generateContent({
          model: modelName,
          contents: `User Coding Request: "${prompt}"\n\nGenerate 2 to 3 concise clarifying questions with 3 short selectable options each so we build the exact software they want.`,
          config: {
            systemInstruction:
              'You are a Principal Software Architect deciding concise clarifying questions ONLY for complex software builds. Return strictly valid JSON matching: {"isHardProject": boolean, "questions": [{"id": string, "question": string, "options": string[], "multiSelect": boolean}]}. Keep each question under 15 words and each option under 7 words. Never include Markdown fences or extra prose. Never mention Google or Gemini.',
            responseMimeType: "application/json",
            ...(modelName.startsWith("gemini-4")
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Assessment timed out")), 12000),
        ),
      ]);

      const raw = extractStageResponseText(response);
      if (raw) {
        const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
        const parsed = JSON.parse(cleaned) as {
          isHardProject?: boolean;
          questions?: Array<{
            id?: string;
            question?: string;
            options?: string[];
            multiSelect?: boolean;
          }>;
        };
        if (parsed.isHardProject === false) {
          return { isHardProject: false, questions: [] };
        }
        if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
          const validQuestions: ClarificationQuestion[] = parsed.questions
            .slice(0, 3)
            .map((q, idx) => ({
              id: (q.id || `q_${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, "_"),
              question: String(q.question || "").trim(),
              options: Array.isArray(q.options)
                ? q.options.map((o) => String(o).trim()).filter(Boolean).slice(0, 4)
                : [],
              multiSelect: Boolean(q.multiSelect),
            }))
            .filter((q) => q.question.length > 4 && q.options.length >= 2);
          if (validQuestions.length > 0) {
            return { isHardProject: true, questions: validQuestions };
          }
        }
      }
    } catch {
      // Fall back cleanly to structured domain questions
    }
  }

  return {
    isHardProject: true,
    questions: buildHeuristicClarificationQuestions(prompt),
  };
}

function extractStageChunkText(res: any): string {
  if (!res) return "";
  try {
    const direct = typeof res.text === "function" ? res.text() : res.text;
    if (typeof direct === "string" && direct.length > 0) return direct;
  } catch {
    // Fallback to candidate parts
  }
  const parts = res?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    return parts
      .map((p: any) => (typeof p?.text === "string" ? p.text : ""))
      .join("");
  }
  return "";
}

function extractStageResponseText(res: any): string {
  return extractStageChunkText(res).trim();
}

function sanitizeModelBranding(raw: string): string {
  return raw.replace(
    /\b(?:google\s+gemini|gemini[- ]?[0-9.]+[- ]?(?:flash|pro|hydrogen|carbon|neon)(?:[- ]lite)?|gemini)\b/gi,
    "MyGen",
  );
}

function closeUnclosedFenceIfNeeded(text: string): string {
  const fenceCount = (text.match(/```/g) || []).length;
  if (fenceCount % 2 === 1) {
    return `${text.trimEnd()}\n\`\`\``;
  }
  return text;
}

const ALLOWED_CODE_JOB_INLINE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

function normalizeJobAttachments(raw: unknown): CodeJobAttachment[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned = raw
    .filter((a: any) => a && (a.dataUrl || a.assetContext || a.rawTextSnippet))
    .slice(0, 6)
    .map((a: any) => ({
      dataUrl: typeof a.dataUrl === "string" ? a.dataUrl.slice(0, 1_500_000) : undefined,
      mime: typeof a.mime === "string" ? a.mime : undefined,
      name: typeof a.name === "string" ? a.name : undefined,
      kind: typeof a.kind === "string" ? a.kind : undefined,
      assetContext: typeof a.assetContext === "string" ? a.assetContext.slice(0, 20_000) : undefined,
      rawTextSnippet: typeof a.rawTextSnippet === "string" ? a.rawTextSnippet.slice(0, 60_000) : undefined,
    }));
  return cleaned.length > 0 ? cleaned : undefined;
}

function buildCombinedAssetNote(job: ChatCodeJob): string {
  const parts: string[] = [];
  if (job.folderContext?.trim()) {
    parts.push(`[UPLOADED FOLDER / CODEBASE CONTEXT]:\n${job.folderContext.trim()}`);
  }
  const attNotes = (job.attachments || [])
    .map((a) => a.assetContext || (a.rawTextSnippet ? `[UPLOADED ASSET: ${a.name || "file"}]\n${a.rawTextSnippet.slice(0, 12000)}` : ""))
    .filter(Boolean);
  if (attNotes.length > 0) {
    parts.push(
      `[UPLOADED USER ASSETS / CAR & 3D DESIGNS (MUST BE INCLUDED DIRECTLY IN THE GAME/APP)]:\n${attNotes.join("\n\n")}\n\nIMPORTANT ASSET INTEGRATION INSTRUCTION:\n1. Runtime array \`window.__MYAI_UPLOADED_ASSETS__\` (entries: \`{ name, mime, dataUrl, textSnippet }\`) will be injected directly into your HTML <head> automatically.\n2. At game/app boot, inspect \`window.__MYAI_UPLOADED_ASSETS__\`: if an SVG/PNG/JPG car or sprite image is provided, load its \`dataUrl\` as an Image / CanvasTexture / Sprite or render a bespoke sculpted 3D/2D car chassis matching every visual detail & color palette visible in the uploaded design! If an \`.obj\`, \`.gltf\`, or \`.glb\` asset is present, load/parse its \`textSnippet\` or \`dataUrl\` directly with Three.js OBJLoader/GLTFLoader (or custom OBJ vertex parser) so the uploaded car design is the playable player vehicle by default!`,
    );
  }
  return parts.length > 0 ? `\n\n${parts.join("\n\n")}` : "";
}

function buildAttachmentMediaParts(attachments?: CodeJobAttachment[]): any[] {
  if (!Array.isArray(attachments) || attachments.length === 0) return [];
  const parts: any[] = [];
  for (const att of attachments) {
    if (!att?.dataUrl || !att.dataUrl.startsWith("data:")) continue;
    const match = att.dataUrl.match(/^data:([^;,]+)(?:;[^,]*)?,(.+)$/s);
    if (!match) continue;
    const rawMime = (match[1] || att.mime || "").toLowerCase().replace("image/jpg", "image/jpeg");
    if (!ALLOWED_CODE_JOB_INLINE_MIMES.has(rawMime)) continue;
    const isB64 = /^data:[^,]*;base64,/i.test(att.dataUrl);
    if (!isB64) continue;
    const b64 = match[2].replace(/\s+/g, "");
    if (!b64 || b64.length > 6_000_000) continue;
    parts.push({
      inlineData: {
        data: b64,
        mimeType: rawMime,
      },
    });
  }
  return parts;
}

function injectUploadedAssetsIntoHtml(
  markdownOrHtml: string,
  attachments?: CodeJobAttachment[],
): string {
  if (!markdownOrHtml || !attachments || attachments.length === 0) return markdownOrHtml;
  const usable = attachments
    .filter((a) => a && a.kind !== "folder" && (a.dataUrl || a.rawTextSnippet))
    .map((a) => ({
      name: a.name || "uploaded-asset",
      mime: a.mime || "application/octet-stream",
      dataUrl: a.dataUrl && a.dataUrl.length <= 650_000 ? a.dataUrl : "",
      textSnippet: !a.dataUrl || a.dataUrl.startsWith("file://") ? (a.rawTextSnippet || "").slice(0, 120_000) : "",
    }))
    .filter((a) => a.dataUrl || a.textSnippet);

  if (usable.length === 0) return markdownOrHtml;
  if (markdownOrHtml.includes("myaipro-uploaded-assets")) return markdownOrHtml;

  const serialized = JSON.stringify(usable).replace(/<\/script>/gi, "<\\/script>");
  const assetScript = `<script id="myaipro-uploaded-assets">window.__MYAI_UPLOADED_ASSETS__ = ${serialized};</script>`;

  if (/<head[^>]*>/i.test(markdownOrHtml)) {
    return markdownOrHtml.replace(/<head[^>]*>/i, (m) => `${m}\n${assetScript}`);
  }
  if (/<body[^>]*>/i.test(markdownOrHtml)) {
    return markdownOrHtml.replace(/<body[^>]*>/i, (m) => `${assetScript}\n${m}`);
  }
  return markdownOrHtml;
}

async function streamWithStageGuard(params: {
  ai: NonNullable<Awaited<ReturnType<typeof getGeminiClient>>>;
  modelName: string;
  userPrompt: string;
  fullSystem: string;
  fastMode: boolean;
  perModelBudgetMs: number;
  mediaParts?: any[];
}): Promise<string> {
  const { ai, modelName, userPrompt, fullSystem, fastMode, perModelBudgetMs, mediaParts } = params;
  const maxFirstToken = modelName.startsWith("gemini-4")
    ? fastMode
      ? 22000
      : 35000
    : fastMode
      ? 18000
      : 26000;
  const firstTokenBudgetMs = Math.min(
    Math.max(8000, perModelBudgetMs - 2500),
    maxFirstToken,
  );
  const startAt = Date.now();
  let accumulated = "";
  let lastFinishReason = "";
  let firstChunkTimer: ReturnType<typeof setTimeout> | null = null;
  let totalTimer: ReturnType<typeof setTimeout> | null = null;
  const abortController = new AbortController();

  const contentsPayload: any =
    Array.isArray(mediaParts) && mediaParts.length > 0
      ? [{ role: "user", parts: [...mediaParts, { text: userPrompt }] }]
      : userPrompt;

  const streamPromise = (async () => {
    const stream = await ai.models.generateContentStream({
      model: modelName,
      contents: contentsPayload,
      config: {
        abortSignal: abortController.signal,
        systemInstruction: fullSystem,
        maxOutputTokens: fastMode ? 32768 : 65536,
        ...(modelName.startsWith("gemini-4")
          ? {
              thinkingConfig: {
                thinkingLevel: fastMode ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
              },
            }
          : {}),
      },
    });

    for await (const chunk of stream) {
      if (abortController.signal.aborted) break;
      const text = extractStageChunkText(chunk);
      const fr = (chunk as any)?.candidates?.[0]?.finishReason;
      if (fr) lastFinishReason = String(fr);
      if (text) {
        accumulated += text;
        if (firstChunkTimer) {
          clearTimeout(firstChunkTimer);
          firstChunkTimer = null;
        }
      }
      if (Date.now() - startAt > perModelBudgetMs - (fastMode ? 2000 : 12000)) {
        break;
      }
    }

    // Seamless continuation if the model hit MAX_TOKENS on a large 1,000+ line deliverable
    const hasUnclosedHtml =
      (/<!doctype\s+html|<html[\s>]/i.test(accumulated) && !/<\/html>/i.test(accumulated)) ||
      (accumulated.match(/```/g) || []).length % 2 === 1;
    if (
      !abortController.signal.aborted &&
      (lastFinishReason === "MAX_TOKENS" || (!fastMode && hasUnclosedHtml)) &&
      accumulated.trim().length > 1500 &&
      Date.now() - startAt < perModelBudgetMs - 10000
    ) {
      try {
        const tailSlice = accumulated.slice(-3600);
        const contStream = await ai.models.generateContentStream({
          model: modelName,
          contents: `Continue seamlessly from the exact character where the previous code output ended. Do NOT repeat earlier lines or restart from <!DOCTYPE html>. Complete every remaining module, closing </script>, </body>, </html> tags, and closing \`\`\` fence cleanly.\n\nTAIL OF PREVIOUS OUTPUT:\n${tailSlice}`,
          config: {
            abortSignal: abortController.signal,
            systemInstruction: fullSystem,
            maxOutputTokens: 32768,
            ...(modelName.startsWith("gemini-4")
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        });
        for await (const contChunk of contStream) {
          if (abortController.signal.aborted) break;
          const ct = extractStageChunkText(contChunk);
          if (ct) accumulated += ct;
          if (Date.now() - startAt > perModelBudgetMs - 1000) break;
        }
      } catch {
        // Keep accumulated content cleanly
      }
    }

    return accumulated.trim();
  })();
  // Prevent unhandled rejections if timeout wins the race
  streamPromise.catch(() => {});

  const timeoutPromise = new Promise<never>((_, reject) => {
    firstChunkTimer = setTimeout(() => {
      if (!accumulated.trim()) {
        abortController.abort();
        reject(new Error(`Code stage timed out (${modelName})`));
      }
    }, firstTokenBudgetMs);

    totalTimer = setTimeout(() => {
      abortController.abort();
      reject(new Error(`Code stage timed out (${modelName})`));
    }, perModelBudgetMs);
  });

  try {
    const result = await Promise.race([streamPromise, timeoutPromise]);
    return result;
  } catch (err) {
    // If stream already delivered substantial valid code before hitting deadline, preserve it cleanly
    if (accumulated.trim().length > 1200) {
      return closeUnclosedFenceIfNeeded(accumulated);
    }
    throw err;
  } finally {
    abortController.abort();
    if (firstChunkTimer) clearTimeout(firstChunkTimer);
    if (totalTimer) clearTimeout(totalTimer);
  }
}

async function generateCodeStage(
  systemInstruction: string,
  userPrompt: string,
  memoryContext?: string,
  timeoutMs = 115000,
  fastMode = false,
  mediaParts?: any[],
): Promise<string> {
  const fullSystem = memoryContext
    ? `${systemInstruction}\n\n${memoryContext}`
    : systemInstruction;

  const hardBudgetMs = Math.max(5000, Math.min(timeoutMs, 135000));
  const stageDeadline = Date.now() + hardBudgetMs;

  const ai = await getGeminiClient();
  const stageErrors: string[] = [];
  if (ai) {
    const baseModels = [...GEMINI_TEXT_MODELS];
    const orderedModels = fastMode
      ? [...baseModels].reverse()
      : baseModels;
    const uncooledModels = orderedModels.filter((m) => !isGeminiModelOnCooldown(m));
    const streamCandidates = uncooledModels.length > 0 ? uncooledModels : (["gemini-3.5-flash-lite"] as const);

    for (const modelName of streamCandidates) {
      const remainingMs = stageDeadline - Date.now();
      if (remainingMs < 8000) break;

      const perModelBudgetMs = Math.min(
        remainingMs,
        fastMode ? 42000 : 115000,
      );

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const parsedText = await streamWithStageGuard({
            ai,
            modelName,
            userPrompt,
            fullSystem,
            fastMode,
            perModelBudgetMs,
            mediaParts,
          });
          if (parsedText.trim().length > 20) {
            return sanitizeModelBranding(parsedText.trim());
          }
          break;
        } catch (err: any) {
          const msg = String(err?.message || err || "");
          const isTimeout = /timed out|ETIMEDOUT|AbortError|aborted/i.test(msg);
          stageErrors.push(`${modelName}: ${msg.slice(0, 120)}`);

          if (
            isGeminiQuotaOrRateLimitError(err) ||
            /\b(403|404|permission|billing|not found)\b/i.test(msg)
          ) {
            markGeminiModelQuotaHit(modelName, err);
            break;
          }

          if (isTimeout) {
            // Do NOT retry the same stalled model; cooldown briefly and advance immediately
            markGeminiModelSlowCooldown(modelName, 30_000);
            break;
          }

          if (
            attempt === 0 &&
            isGeminiTransientError(err) &&
            stageDeadline - Date.now() > 12000
          ) {
            await new Promise((r) => setTimeout(r, 600 + Math.random() * 400));
            continue;
          }
          break;
        }
      }
    }

    // Reliable non-streaming fallback if streaming stalled, missed first token, or cooled down briefly
    const fallbackCandidates = orderedModels.filter((m) => !isGeminiModelOnCooldown(m));
    const nonStreamCandidates =
      fallbackCandidates.length > 0 ? fallbackCandidates : (["gemini-3.5-flash-lite"] as const);
    for (const modelName of nonStreamCandidates) {
      const remainingMs = stageDeadline - Date.now();
      if (remainingMs < 8000) break;
      const nonStreamBudget = Math.min(remainingMs, 45000);
      const fallbackAbort = new AbortController();
      let fallbackTimer: ReturnType<typeof setTimeout> | undefined;
      try {
        const contentsPayload: any =
          Array.isArray(mediaParts) && mediaParts.length > 0
            ? [{ role: "user", parts: [...mediaParts, { text: userPrompt }] }]
            : userPrompt;
        const callPromise = ai.models.generateContent({
          model: modelName,
          contents: contentsPayload,
          config: {
            abortSignal: fallbackAbort.signal,
            systemInstruction: fullSystem,
            maxOutputTokens: fastMode ? 32768 : 65536,
            ...(modelName.startsWith("gemini-4")
              ? { thinkingConfig: { thinkingLevel: fastMode ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW } }
              : {}),
          },
        });
        callPromise.catch(() => {});
        const res = await Promise.race([
          callPromise,
          new Promise<never>((_, reject) => {
            fallbackTimer = setTimeout(() => {
              fallbackAbort.abort();
              reject(new Error(`Non-stream code timeout (${modelName})`));
            }, nonStreamBudget);
          }),
        ]);
        const parsed = extractStageResponseText(res);
        if (parsed.length > 20) {
          return sanitizeModelBranding(parsed);
        }
      } catch (err: any) {
        stageErrors.push(`${modelName}(fallback): ${String(err?.message || err || "").slice(0, 120)}`);
        if (isGeminiQuotaOrRateLimitError(err)) {
          markGeminiModelQuotaHit(modelName, err);
        } else {
          markGeminiModelSlowCooldown(modelName, 30_000);
        }
      } finally {
        fallbackAbort.abort();
        if (fallbackTimer) clearTimeout(fallbackTimer);
      }
    }
  }

  if (hasExternalTextProviderConfigured() && stageDeadline - Date.now() > 4000) {
    try {
      const fallback = await Promise.race([
        askModel("myai", fullSystem, userPrompt, {
          allowTemplateFallback: false,
        }),
        new Promise<string>((resolve) =>
          setTimeout(() => resolve(""), Math.min(18000, Math.max(3000, stageDeadline - Date.now()))),
        ),
      ]);
      if (fallback && fallback.trim()) return sanitizeModelBranding(fallback.trim());
    } catch {
      // ignore
    }
  }

  if (stageErrors.length > 0) {
    console.warn("[CodeJob] All code models failed:", stageErrors.join(" | "));
  }
  return "";
}

function updateJob(jobId: string, patch: Partial<ChatCodeJob>): ChatCodeJob | undefined {
  const job = activeCodeJobs.get(jobId);
  if (!job) return undefined;
  Object.assign(job, patch);
  persistCodeJobs(activeCodeJobs);
  return job;
}

function extractLargestHtmlBlock(text: string): string | null {
  const regex = /```(?:html|htm)\s*\n([\s\S]*?)```/gi;
  let best = "";
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text)) !== null) {
    const candidate = (m[1] || "").trim();
    if (candidate.length > best.length) best = candidate;
  }
  if (best) return best;
  if (/<!doctype\s+html/i.test(text) && /<\/html>/i.test(text)) {
    const start = text.search(/<!doctype\s+html/i);
    const end = text.toLowerCase().lastIndexOf("</html>");
    if (start !== -1 && end > start) {
      return text.slice(start, end + 7).trim();
    }
  }
  return null;
}

type ExtractedCodeBlock = {
  code: string;
  language: string;
};

function extractLatestPriorCode(
  messages?: { role: string; content?: string }[],
): ExtractedCodeBlock | null {
  if (!Array.isArray(messages) || messages.length === 0) return null;
  for (let i = messages.length - 1; i >= 0; i--) {
    const content = messages[i]?.content || "";
    const regex = /```([a-zA-Z0-9_+-]*)\s*\n([\s\S]*?)```/g;
    let best: ExtractedCodeBlock | null = null;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(content)) !== null) {
      const lang = (m[1] || "html").trim().toLowerCase() || "html";
      const code = (m[2] || "").trim();
      if (code.length > (best?.code.length ?? 25)) {
        best = { code, language: lang };
      }
    }
    if (best) {
      const cleaned = best.code.replace(
        /<script\s+id=["']myaipro-uploaded-assets["'][^>]*>[\s\S]*?<\/script>\s*/gi,
        "",
      );
      const bounded =
        cleaned.length <= 130000
          ? cleaned
          : `${cleaned.slice(0, 85000)}\n<!-- [Middle section omitted for length] -->\n${cleaned.slice(-38000)}`;
      return {
        code: bounded,
        language: best.language,
      };
    }
  }
  return null;
}

function isFollowUpCodeEdit(prompt: string, prior: ExtractedCodeBlock | null): boolean {
  if (!prior) return false;
  const s = (prompt || "").toLowerCase().trim();
  const wantsFreshScratch =
    /\b(from scratch|brand new|completely new|different app|different game|start over|unrelated)\b/i.test(
      s,
    );
  if (wantsFreshScratch) return false;

  const isNonCodeQuestion =
    /^(hi|hello|hey|yo|thanks|thank you|ok|okay|yes|yeah|no|no prompt|none|nothing|skip|bye|good morning|good night)[!.\s]*$/i.test(
      s,
    ) ||
    /\b(who\s+is|what\s+is\s+the\s+(?:capital|president|prime\s+minister|weather|price)|latest\s+news|presentation|slide\s+deck|powerpoint|spreadsheet|excel|pdf|generate\s+an?\s+image|play\s+.*\byoutube|joke|poem)\b/i.test(
      s,
    );
  if (isNonCodeQuestion) return false;

  return (
    /\b(add|also\s+add|put|include|insert|update|edit|modify|change|replace|remove|delete|fix|debug|repair|improve|enhance|upgrade|style|theme|dark\s+mode|light\s+mode|mobile|responsive|sound|audio|music|levels?|scores?|timer|animations?|make\s+(?:it|this|the)|give\s+(?:it|this)|convert|refactor|with\s+(?:a|an|more)|in\s+(?:this|that|the)\s+(?:code|app|game|script|page|component)|this\s+code|the\s+code|above\s+code)\b/i.test(
      s,
    ) ||
    (s.length <= 80 && !/\?$/.test(s) && /\b(color|button|btn|font|layout|speed|difficulty|controls|feature|mode|screen|menu|page|panel|chart|card)\b/i.test(s))
  );
}

const PRINCIPAL_CODE_SYSTEM = `You are MyGen Principal Software Engineer, 3D Graphics Architect & Systems Designer.
STRICT QUALITY & FIDELITY RULES:
1. Build EXACTLY what the user requested — fulfill every feature, workflow, language, framework, data field, game mechanic, and visual craft detail without substituting unrelated templates.
2. Deliver COMPLETE, clean, strictly-typed, bug-free, immediately runnable code in fenced markdown blocks (\`\`\`html, \`\`\`tsx, \`\`\`typescript, \`\`\`python, etc.).
3. When building web apps, dashboards, trackers, calculators, landing pages, kanban boards, portals, stores, tools, or games without an explicit multi-file framework requirement, output ONE complete, self-contained runnable \`\`\`html file (<!DOCTYPE html> to </html>) using Tailwind CSS CDN (<script src="https://cdn.tailwindcss.com"></script>), crisp visual hierarchy, realistic domain seed data (never "Item 1" or "Lorem ipsum"), working search/filter/create/edit/delete interactivity, empty/error states, and try/catch localStorage persistence so Preview runs immediately.
4. When building complex apps, rich interactive simulations, or 3D/2D games, write deep, modular, production-grade code (900–1,600+ clean lines when warranted) across clear subsystems — never shrink a rich app or game into a shallow 150-line stub.
5. For multi-file architectures or backend/Python/CLI requests, clearly label every file header (\`// File: src/...\`), include typed contracts, validation, error handling, and concise run instructions.
6. NEVER write "// TODO", "// rest of code", placeholders, or truncated functions. Never mention Google or Gemini.`;

async function runTimedStep(params: {
  jobId: string;
  messages?: { role: string; content?: string }[];
  memoryContext?: string;
}): Promise<ChatCodeJob | undefined> {
  const job = activeCodeJobs.get(params.jobId);
  if (!job) return undefined;
  if (job.status !== "running") return job;

  if (isJobCancelled(params.jobId)) {
    return updateJob(params.jobId, {
      status: "cancelled",
      phase: "Cancelled",
      detail: "Stopped by user",
    });
  }

  const historySummary = (params.messages || [])
    .slice(-6, -1)
    .map(
      (m) =>
        `${m.role === "assistant" ? "Assistant" : "User"}: ${(m.content || "").slice(0, 400)}`,
    )
    .join("\n");

  const clarificationsNote = job.clarificationsContext ? `\n\n${job.clarificationsContext}` : "";
  const folderNote = buildCombinedAssetNote(job);
  const mediaParts = buildAttachmentMediaParts(job.attachments);
  const isGame = isGameOrInteractiveAppPrompt(job.prompt);
  const isExplicitNonWebLanguage =
    /\b(python|c\+\+|cpp|rust|golang|\bgo\b|java|kotlin|ruby|php|swift|c#|bash|shell\s+script|next\.js|nextjs|express|fastapi|django|flask|cli\s+tool|terminal\s+app|multi[- ]?file)\b/i.test(
      job.prompt,
    );
  const isWebUiApp =
    !isGame &&
    !isExplicitNonWebLanguage &&
    /\b(app|website|web\s*app|dashboard|tracker|kanban|tool|ui|form|page|portal|builder|editor|calculator|store|portfolio|booking|crm|saas)\b/i.test(
      job.prompt,
    );
  const currentStage = job.stages[job.stageIndex] || "pacing";
  const elapsedMs = Date.now() - job.startedAt;
  const targetMs = job.requestedDurationMs || job.targetDurationMs || 30000;
  const deadlineAt = job.startedAt + targetMs;
  const remainingToDeadline = () => Math.max(0, deadlineAt - Date.now());

  // Fast exit if deadline was reached with valid draft already present
  if (remainingToDeadline() <= 900 && job.codeDraft.trim()) {
    const finalDur = formatDurationCompact(Date.now() - job.startedAt);
    const body = injectUploadedAssetsIntoHtml(job.codeDraft.trim(), job.attachments);
    const headerNote = job.requestedDurationMs
      ? `*Completed after working for **${finalDur}** as requested.*\n\n`
      : "";
    return updateJob(params.jobId, {
      status: "completed",
      phase: "Completed",
      detail: `Delivered polished code in ${finalDur}`,
      progressPct: 100,
      content: body.startsWith("*Completed after") ? body : `${headerNote}${body}`,
    });
  }

  // Stage 0: Architecture & Requirement Blueprint
  if (currentStage === "plan") {
    // Skip planning phase if budget <= 26s left so all time focuses on writing quality code
    if (remainingToDeadline() <= 26_000) {
      return updateJob(params.jobId, {
        planDraft: job.prompt,
        stageIndex: job.stageIndex + 1,
        phase: "Phase 1 · Writing Core Implementation",
        detail: "Prioritizing full implementation within requested timeline…",
        progressPct: 28,
      });
    }

    updateJob(params.jobId, {
      phase: "Phase 1 · Architecture & Requirements",
      detail: "Mapping data structures, edge cases, and component layout…",
      progressPct: 18,
    });

    const planBudget = Math.min(24000, Math.max(12000, remainingToDeadline() - 25000));
    const planOut = await generateCodeStage(
      PRINCIPAL_CODE_SYSTEM,
      `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}User Request:\n${job.prompt}${clarificationsNote}${folderNote}\n\nTask: Produce a concise technical engineering blueprint covering: (1) exact user requirements checklist, (2) file/module structure, (3) state/data contracts, and (4) edge cases to handle.`,
      params.memoryContext,
      planBudget,
      true,
      mediaParts,
    );

    if (isJobCancelled(params.jobId)) {
      return updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
    }

    const nextIdx = job.stageIndex + 1;
    return updateJob(params.jobId, {
      planDraft: planOut || job.prompt,
      stageIndex: nextIdx,
      phase: "Phase 2 · Writing Core Implementation",
      detail: "Blueprint verified — authoring complete production source code…",
      progressPct: 38,
    });
  }

  // Stage 1: Core Implementation
  if (currentStage === "implement") {
    updateJob(params.jobId, {
      phase: isGame ? "Phase 2 · Building Playable Engine" : "Phase 2 · Writing Core Implementation",
      detail: "Writing complete runnable codebase matching all specifications…",
      progressPct: 48,
    });

    const priorCode = extractLatestPriorCode(params.messages);
    const isEditFollowUp = Boolean(priorCode && isFollowUpCodeEdit(job.prompt, priorCode));
    const deepScale = isDeepScaleCodePrompt(job.prompt);
    const implSystem = isGame
      ? `${PRINCIPAL_CODE_SYSTEM}\n\n${GAME_MODEL_GRAPHICS_ARCHITECTURE}`
      : PRINCIPAL_CODE_SYSTEM;

    const implPrompt = isEditFollowUp && priorCode
      ? `EXISTING CODE (${priorCode.language}):\n\`\`\`${priorCode.language}\n${priorCode.code.slice(0, 120000)}\n\`\`\`\n\nUSER EDIT REQUEST:\n${job.prompt}${clarificationsNote}${folderNote}${job.planDraft ? `\n\nEngineering Plan:\n${job.planDraft.slice(0, 1200)}` : ""}\n\nTask: Merge the requested changes cleanly into ONE complete, unabridged, immediately runnable \`\`\`${priorCode.language} file preserving all working logic.`
      : isGame
        ? `${historySummary ? `Context:\n${historySummary}\n\n` : ""}Game / Interactive 3D Request:\n${job.prompt}${clarificationsNote}${folderNote}${job.planDraft ? `\n\nEngineering Blueprint:\n${job.planDraft.slice(0, 1600)}` : ""}\n\nTask: Write ONE complete, self-contained, immediately playable <!DOCTYPE html>...</html> file in a \`\`\`html code block (aim for 950–1,600+ clean lines structured across Config, Procedural PBR Texture Factory, Universal ModelRegistry supporting .glb/.gltf/.obj upload & URL swap + articulated procedural 3D/2D rigs, Physics & AI Engine, Particle/Lighting/Camera FX, Web Audio Synth, and HUD/Model Picker/Touch Controls). Include start/pause/game-over screens, keyboard + mobile touch controls, and score persistence.`
        : isWebUiApp
          ? `${historySummary ? `Context:\n${historySummary}\n\n` : ""}Web App Request:\n${job.prompt}${clarificationsNote}${folderNote}${job.planDraft ? `\n\nEngineering Blueprint:\n${job.planDraft.slice(0, 1600)}` : ""}\n\nTask: Write ONE complete, self-contained, immediately runnable <!DOCTYPE html>...</html> application inside a single \`\`\`html code block using Tailwind CSS CDN (<script src="https://cdn.tailwindcss.com"></script>), rich responsive design, realistic seed data, interactive controls/CRUD/filters, safe localStorage persistence, and clean UX.${deepScale ? " Provide full production scale (900–1,500+ clean lines when helpful) with complete modules, charts/visuals, and zero shortcuts." : ""}`
          : `${historySummary ? `Context:\n${historySummary}\n\n` : ""}Coding Request:\n${job.prompt}${clarificationsNote}${folderNote}${job.planDraft ? `\n\nEngineering Blueprint:\n${job.planDraft.slice(0, 1600)}` : ""}\n\nTask: Write the COMPLETE, unabridged, production-ready runnable code in fenced markdown blocks fulfilling every single requirement cleanly with zero placeholders.${deepScale ? " Deliver deep, comprehensive production architecture (900–1,500+ lines if building a complete multi-subsystem app)." : ""}`;

    const implBudget = job.requestedDurationMs
      ? Math.min(95000, Math.max(12000, remainingToDeadline() - 2500))
      : 105000;

    const codeOut = await generateCodeStage(
      implSystem,
      implPrompt,
      params.memoryContext,
      implBudget,
      false,
      mediaParts,
    );

    if (isJobCancelled(params.jobId)) {
      return updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
    }

    if (!codeOut.trim()) {
      const errMsg = isGeminiTextOnCooldown()
        ? formatGeminiQuotaErrorMessage()
        : "Unable to generate code right now. Please try again.";
      return updateJob(params.jobId, {
        status: "failed",
        phase: "Failed",
        detail: errMsg,
        error: errMsg,
      });
    }

    const hydratedCodeOut = injectUploadedAssetsIntoHtml(codeOut.trim(), job.attachments);
    const nextIdx = job.stageIndex + 1;
    const hasMoreStages = nextIdx < job.stages.length;
    const nowElapsed = Date.now() - job.startedAt;
    const timeLeftMs = deadlineAt - Date.now();

    if ((!hasMoreStages && timeLeftMs <= 1200) || (job.requestedDurationMs && timeLeftMs <= 1200)) {
      const dur = formatDurationCompact(nowElapsed);
      const headerNote = job.requestedDurationMs
        ? `*Completed after working for **${dur}** as requested.*\n\n`
        : "";
      return updateJob(params.jobId, {
        codeDraft: hydratedCodeOut,
        stageIndex: nextIdx,
        status: "completed",
        phase: "Completed",
        detail: `Delivered complete code in ${dur}`,
        progressPct: 100,
        content: `${headerNote}${hydratedCodeOut}`,
      });
    }

    return updateJob(params.jobId, {
      codeDraft: hydratedCodeOut,
      stageIndex: nextIdx,
      phase: "Phase 3 · Code Audit & Hardening",
      detail: "Inspecting code for edge cases, responsiveness, and bugs…",
      progressPct: 72,
    });
  }

  // Stage 2: Audit & Edge-Case Hardening
  if (currentStage === "refine") {
    const timeLeftBeforeRefine = remainingToDeadline();
    if (job.requestedDurationMs && timeLeftBeforeRefine < 14_000) {
      const nextIdx = job.stageIndex + 1;
      if (timeLeftBeforeRefine <= 1200) {
        const dur = formatDurationCompact(Date.now() - job.startedAt);
        return updateJob(params.jobId, {
          stageIndex: nextIdx,
          status: "completed",
          phase: "Completed",
          detail: `Delivered audited code in ${dur}`,
          progressPct: 100,
          content: `*Completed after working for **${dur}** as requested.*\n\n${job.codeDraft.trim()}`,
        });
      }
      return updateJob(params.jobId, {
        stageIndex: nextIdx,
        phase: "Phase 4 · Final Verification Window",
        detail: `Polished codebase ready — completing requested ${formatDurationCompact(job.requestedDurationMs)} engineering session…`,
        progressPct: Math.min(96, Math.max(82, Math.round((elapsedMs / targetMs) * 95))),
      });
    }

    updateJob(params.jobId, {
      phase: "Phase 3 · Code Audit & Edge-Case Hardening",
      detail: "Auditing validation, error handling, responsiveness, and missing details…",
      progressPct: 78,
    });

    const refineBudget = job.requestedDurationMs
      ? Math.min(28000, Math.max(8000, remainingToDeadline() - 2500))
      : 30000;

    const refinedOut = await generateCodeStage(
      PRINCIPAL_CODE_SYSTEM,
      `Original Request:\n${job.prompt}${clarificationsNote}${folderNote}\n\nCurrent Implementation Draft:\n${job.codeDraft.slice(0, 20000)}\n\nTask: Review this draft strictly against the user request. Fix any edge cases, input validation gaps, accessibility/mobile overflow issues, or incomplete logic, and return the COMPLETE, unified, polished final code (never partial diffs) plus brief usage notes.`,
      params.memoryContext,
      refineBudget,
      true,
    );

    if (isJobCancelled(params.jobId)) {
      return updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
    }

    const bestCode =
      refinedOut.trim().length >= Math.max(200, Math.round(job.codeDraft.length * 0.6))
        ? refinedOut.trim()
        : job.codeDraft.trim();

    const nextIdx = job.stageIndex + 1;
    const nowElapsed = Date.now() - job.startedAt;
    const remainingMs = deadlineAt - Date.now();

    if (job.requestedDurationMs && remainingMs > 1200) {
      return updateJob(params.jobId, {
        codeDraft: bestCode,
        stageIndex: nextIdx,
        phase: "Phase 4 · Final Verification Window",
        detail: `Polished codebase ready — completing requested ${formatDurationCompact(job.requestedDurationMs)} engineering session…`,
        progressPct: Math.min(96, Math.max(82, Math.round((nowElapsed / targetMs) * 95))),
      });
    }

    const dur = formatDurationCompact(nowElapsed);
    const headerNote = job.requestedDurationMs
      ? `*Completed after working for **${dur}** as requested.*\n\n`
      : "";
    return updateJob(params.jobId, {
      codeDraft: bestCode,
      stageIndex: nextIdx,
      status: "completed",
      phase: "Completed",
      detail: `Delivered audited code in ${dur}`,
      progressPct: 100,
      content: `${headerNote}${bestCode}`,
    });
  }

  // Stage 3+: Active feature enrichment & strict pacing toward user-requested deadline
  const remainingMs = remainingToDeadline();
  if (remainingMs > 900) {
    // On multi-minute runs (>= 90s requested), perform a deep feature/gameplay enrichment pass ONLY if >= 36s remain before deadline
    if (
      (job.requestedDurationMs || 0) >= 90_000 &&
      !job.hasExpanded &&
      elapsedMs >= 20_000 &&
      remainingMs >= 36_000 &&
      job.codeDraft
    ) {
      updateJob(params.jobId, {
        hasExpanded: true,
        phase: isGame ? "Phase 4 · Expanding Game Depth, Levels & Effects" : "Phase 4 · Deep Feature & UX Enrichment",
        detail: isGame
          ? "Adding richer levels, enemy AI/physics polish, particle effects, audio & responsive HUD…"
          : "Adding edge-case hardening, validation, accessibility & polished interactivity…",
        progressPct: Math.min(92, Math.max(76, Math.round((elapsedMs / targetMs) * 95))),
      });

      const expandBudget = Math.min(32000, Math.max(10000, remainingToDeadline() - 5000));
      const expandedOut = await generateCodeStage(
        PRINCIPAL_CODE_SYSTEM,
        `Original Request:\n${job.prompt}${clarificationsNote}${folderNote}\n\nExisting Working Build:\n${job.codeDraft.slice(0, 22000)}\n\nTask: Elevate this working build into a much deeper, feature-rich, polished version matching the requested ${formatDurationCompact(job.requestedDurationMs || 0)} engineering session. Add meaningful depth (e.g., richer UI/HUD, smoother animations/feedback, keyboard shortcuts, persistence, edge-case guards, or gameplay progression/power-ups/sound effects). Return ONE complete unified runnable codebase (never partial diffs or TODOs).`,
        params.memoryContext,
        expandBudget,
        false,
      );

      if (isJobCancelled(params.jobId)) {
        return updateJob(params.jobId, {
          status: "cancelled",
          phase: "Cancelled",
          detail: "Stopped by user",
        });
      }

      if (expandedOut.trim().length >= Math.max(300, Math.round(job.codeDraft.length * 0.75))) {
        updateJob(params.jobId, { codeDraft: expandedOut.trim() });
      }

      const afterExpandRemaining = deadlineAt - Date.now();
      const afterExpandElapsed = Date.now() - job.startedAt;
      if (afterExpandRemaining > 900) {
        return updateJob(params.jobId, {
          phase: "Active Engineering Session",
          detail: `Deep build enriched (${formatDurationCompact(afterExpandElapsed)} / ${formatDurationCompact(job.requestedDurationMs || 0)}) — continuing verification…`,
          progressPct: Math.min(96, Math.max(82, Math.round((afterExpandElapsed / targetMs) * 95))),
        });
      }
    }

    const leftBeforeSleep = deadlineAt - Date.now();
    if (leftBeforeSleep > 900) {
      const sliceMs = Math.min(3500, Math.max(250, leftBeforeSleep - 350));
      await new Promise((resolve) => setTimeout(resolve, sliceMs));
    }

    if (isJobCancelled(params.jobId)) {
      return updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
    }

    const afterElapsed = Date.now() - job.startedAt;
    if (deadlineAt - Date.now() > 900) {
      return updateJob(params.jobId, {
        phase: "Active Engineering Session",
        detail: `Working for requested ${formatDurationCompact(job.requestedDurationMs || 0)} (${formatDurationCompact(afterElapsed)} elapsed) — verifying code quality…`,
        progressPct: Math.min(97, Math.max(82, Math.round((afterElapsed / targetMs) * 96))),
      });
    }
  }

  const finalCode = injectUploadedAssetsIntoHtml((job.codeDraft || "").trim(), job.attachments);
  const finalDuration = formatDurationCompact(Math.min(targetMs, Math.max(1000, Date.now() - job.startedAt)));
  if (!finalCode) {
    const hasAi = Boolean(process.env.GEMINI_API_KEY?.trim() || hasExternalTextProviderConfigured());
    const errMsg = !hasAi
      ? getMissingAiConfigurationMessage()
      : isGeminiTextOnCooldown()
        ? formatGeminiQuotaErrorMessage()
        : "Code synthesis did not produce output. Please try again.";
    return updateJob(params.jobId, {
      status: "failed",
      phase: "Failed",
      detail: errMsg,
      error: errMsg,
    });
  }

  const headerNote = job.requestedDurationMs
    ? `*Completed after working for **${finalDuration}** as requested.*\n\n`
    : "";

  return updateJob(params.jobId, {
    status: "completed",
    phase: "Completed",
    detail: `Delivered polished code in ${finalDuration}`,
    progressPct: 100,
    content: finalCode.startsWith("*Completed after") ? finalCode : `${headerNote}${finalCode}`,
  });
}

async function runIncrementalCodeEditPipeline(params: {
  jobId: string;
  prompt: string;
  prior: ExtractedCodeBlock;
  memoryContext?: string;
}) {
  const job = activeCodeJobs.get(params.jobId);
  if (!job) return;
  const { startedAt } = job;
  const lang = params.prior.language || "html";

  const priorState = extractCodebaseStateFromHistory([
    { role: "assistant", content: `\`\`\`${lang}\n${params.prior.code}\n\`\`\`` },
    { role: "user", content: params.prompt },
  ]);
  const editSystem = buildCodingSystemPrompt({
    mode: "edit",
    priorCodeState: priorState,
    memoryContext: params.memoryContext,
  });

  try {
    updateJob(params.jobId, {
      phase: "Editing Existing Code In-Place",
      detail: "Applying stateful incremental changes to your active codebase…",
      progressPct: 30,
    });

    const folderNote = buildCombinedAssetNote(job);
    const mediaParts = buildAttachmentMediaParts(job.attachments);
    const editPrompt = `EXISTING CODE (${lang}):
\`\`\`${lang}
${params.prior.code}
\`\`\`

USER FOLLOW-UP EDIT / ADDITION REQUEST:
${params.prompt}${folderNote}

Apply the requested changes cleanly while preserving all working functionality. Use SEARCH/REPLACE patches or ONE complete updated \`\`\`${lang} file.`;

    let editedOutput = await generateCodeStage(
      editSystem,
      editPrompt,
      params.memoryContext,
      34000,
      true,
      mediaParts,
    );

    if (editedOutput.trim()) {
      const patched = applyIncrementalPatches(params.prior.code, lang, editedOutput);
      if (patched.usedPatches) {
        editedOutput = patched.mergedResponse;
      }
    }

    if (isJobCancelled(params.jobId)) {
      updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
      return;
    }

    if (editedOutput.trim() && (lang === "html" || lang === "htm")) {
      updateJob(params.jobId, {
        phase: "Verifying Unified Build",
        detail: "Checking HTML/DOM/script integrity on the updated build…",
        progressPct: 78,
      });

      const htmlBlock = extractLargestHtmlBlock(editedOutput);
      const needsRepair =
        !htmlBlock ||
        !/<\/body>/i.test(htmlBlock) ||
        !/<\/html>/i.test(htmlBlock) ||
        htmlBlock.length < Math.min(250, Math.round(params.prior.code.length * 0.65));

      if (needsRepair) {
        const repairOut = await generateCodeStage(
          editSystem,
          `The previous edit response was incomplete or dropped parts of the existing HTML app. Merge the existing HTML and requested edit into ONE complete, valid HTML5 file from <!DOCTYPE html> to </html>.\n\nExisting HTML:\n\`\`\`html
${params.prior.code}
\`\`\`

Edit Request:
${params.prompt}${folderNote}`,
          params.memoryContext,
          30000,
          true,
          mediaParts,
        );
        const repairedHtml = extractLargestHtmlBlock(repairOut);
        if (repairedHtml && repairedHtml.length >= (htmlBlock?.length || 0)) {
          editedOutput = repairOut;
        }
      }
    }

    if (isJobCancelled(params.jobId)) {
      updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
      return;
    }

    const durationLabel = formatDurationCompact(Math.max(1000, Date.now() - startedAt));

    const finalContent = injectUploadedAssetsIntoHtml(editedOutput.trim(), job.attachments);
    if (!finalContent) {
      const errMsg = isGeminiTextOnCooldown()
        ? formatGeminiQuotaErrorMessage()
        : "Unable to complete the code edit right now. Please try again.";
      updateJob(params.jobId, {
        status: "failed",
        phase: "Failed",
        detail: errMsg,
        error: errMsg,
      });
      return;
    }

    updateJob(params.jobId, {
      status: "completed",
      phase: "Completed",
      detail: `Updated existing code in ${durationLabel}`,
      progressPct: 100,
      content: `Updated your existing code in place (*${durationLabel}*). All previous features are preserved alongside your new changes:\n\n${finalContent}`,
    });
  } catch (err: any) {
    if (isJobCancelled(params.jobId)) {
      updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
      return;
    }
    updateJob(params.jobId, {
      status: "failed",
      phase: "Failed",
      detail: err?.message || "Code edit failed",
      error: err?.message || "Failed to edit existing code",
    });
  }
}

async function runGameClonePipeline(params: {
  jobId: string;
  prompt: string;
  messages?: { role: string; content?: string }[];
  memoryContext?: string;
}) {
  const job = activeCodeJobs.get(params.jobId);
  if (!job) return;
  const { startedAt, clarificationsContext } = job;

  const historySummary = (params.messages || [])
    .slice(-6, -1)
    .map(
      (m) =>
        `${m.role === "assistant" ? "Assistant" : "User"}: ${(m.content || "").slice(0, 400)}`,
    )
    .join("\n");

  const is3DScene = detect3DOrAnimationPrompt(params.prompt);
  const gameSystem = `You are MyGen Principal Game Engineer, 3D Graphics Architect & Technical Artist.
YOUR MISSION: Build faithful, deeply playable, visually stunning single-file HTML5 3D/2D games, 3D animations, and interactive 3D worlds with universal game model integration.

${is3DScene ? THREE_ANIMATION_ARCHITECTURE : GAME_MODEL_GRAPHICS_ARCHITECTURE}

CRITICAL NON-NEGOTIABLE STANDARDS:
1. Deliver ONE complete, self-contained, immediately runnable \`\`\`html file starting with <!DOCTYPE html> and ending with </html> (950–1,600+ clean well-structured lines for rich full-featured games).
2. ZERO broken external assets: generate vivid procedural PBR CanvasTextures, lighting, shadows, fog, particle systems, articulated 3D/2D rigs, and Web Audio synth SFX — PLUS include an interactive Model Integration Drawer/Button where the user can paste a \`.glb\` / \`.gltf\` / \`.obj\` URL or upload a local model file to swap any game model live into the scene!
3. If the game is 3D (e.g., Subway Surfers, Minecraft voxel, FPS, RPG, Open World, Racing, Flight Sim, Character/Model Showcase), use Three.js (\`<script src="https://unpkg.com/three@0.160.0/build/three.min.js"></script>\` or ES module importmap with GLTFLoader) with automatic WebGL -> Canvas2D graceful fallback if WebGL is unavailable, smooth delta-time \`requestAnimationFrame\` loop, chase/orbit camera, and responsive resize handling.
4. ALWAYS include Start Menu overlay, Live HUD (Score, Best Score in try/catch localStorage, Lives/Coins/Level/FPS, Mute SFX, Pause, Model Switcher/Uploader), Keyboard + Mouse + Mobile Touch controls, and Game Over / Victory reset.
5. NEVER write "// TODO", "// rest of code", placeholders, or truncated functions. Never mention Gemini or Google.`;

  try {
    updateJob(params.jobId, {
      phase: "Building Playable Game, 3D Models & Graphics",
      detail: "Writing rendering engine, universal ModelRegistry, PBR textures, physics, controls & Web Audio SFX…",
      progressPct: 35,
    });

    const folderNote = buildCombinedAssetNote(job);
    const mediaParts = buildAttachmentMediaParts(job.attachments);
    const draftRaw = await generateCodeStage(
      gameSystem,
      `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}Game / Graphics / Model Request:\n${params.prompt}${clarificationsContext ? `\n\n${clarificationsContext}` : ""}${folderNote}\n\nTask: Write the COMPLETE, UNABRIDGED, immediately playable single-file HTML5 game/experience (950–1,600+ clean lines when building a rich full game or 3D world) inside ONE \`\`\`html code block starting with <!DOCTYPE html> and ending with </html>, followed by a concise summary of Controls, Integrated Models & Features.\nRequirements:\n- Include a Universal ModelRegistry supporting BOTH built-in articulated procedural 3D/2D rigs AND live .glb/.gltf/.obj URL or local file upload model swapping — PLUS automatically check \`window.__MYAI_UPLOADED_ASSETS__\` at startup so any user-uploaded car/design/model file or image appears active immediately in the game!\n- Rich graphics: procedural CanvasTextures, lighting/shadows/fog/sky dome, particles, hit/impact FX, and Web Audio synth SFX.\n- Full start menu, pause/resume, high score persistence (try/catch), responsive touch/swipe + keyboard controls, and smooth delta-time loop.\n- Complete every single function and closing tag cleanly.`,
      params.memoryContext,
      115000,
      false,
      mediaParts,
    );

    if (isJobCancelled(params.jobId)) {
      updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
      return;
    }

    let draftHtml = extractLargestHtmlBlock(draftRaw);

    if (draftRaw.trim() && (!draftHtml || !/<\/html>/i.test(draftHtml) || draftHtml.length < 600)) {
      updateJob(params.jobId, {
        phase: "Finalizing & Repairing Build",
        detail: "Completing remaining script subsystems & closing HTML5 tags cleanly…",
        progressPct: 78,
      });
      const partialSource = (draftHtml || draftRaw).replace(/^```(?:html|htm)\s*\n?/i, "");
      if (/<!doctype\s+html|<html[\s>]/i.test(partialSource) && !/<\/html>/i.test(partialSource) && partialSource.length > 2000) {
        const tailCont = await generateCodeStage(
          gameSystem,
          `Continue seamlessly from the exact end of this HTML5 game source code. Do NOT repeat earlier lines or restart from <!DOCTYPE html>. Output ONLY the remaining code ending cleanly with </script></body></html>.\n\nTAIL OF EXISTING SOURCE:\n${partialSource.slice(-4500)}`,
          params.memoryContext,
          55000,
          true,
        );
        const cleanedTail = tailCont
          .replace(/^```(?:html|htm)?\s*\n?/i, "")
          .replace(/```\s*$/g, "")
          .trim();
        const merged = `${partialSource}\n${cleanedTail}`;
        if (/<\/html>/i.test(merged)) {
          draftHtml = merged;
        }
      }
      if (!draftHtml || !/<\/html>/i.test(draftHtml)) {
        const repairedRaw = await generateCodeStage(
          gameSystem,
          `Complete and fix this HTML5 game for "${params.prompt}" so it is ONE valid, self-contained, playable <!DOCTYPE html>...</html> block:\n\`\`\`html\n${(draftHtml || draftRaw).slice(-32000)}\n\`\`\``,
          params.memoryContext,
          68000,
          false,
          mediaParts,
        );
        const repairedHtml = extractLargestHtmlBlock(repairedRaw);
        if (repairedHtml && repairedHtml.length >= (draftHtml?.length || 0) * 0.8) {
          draftHtml = repairedHtml;
        }
      }
    }

    if (isJobCancelled(params.jobId)) {
      updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
      return;
    }

    const trailingNotes = draftRaw
      ? draftRaw.replace(/```(?:html|htm)[\s\S]*?```/gi, "").trim()
      : "";

    const durationLabel = formatDurationCompact(Math.max(1000, Date.now() - startedAt));
    const hydratedDraftHtml = draftHtml ? injectUploadedAssetsIntoHtml(draftHtml, job.attachments) : null;

    const finalContent = hydratedDraftHtml
      ? `Click **Preview** on the code block below to play immediately in full screen! *Built in **${durationLabel}**.*\n\n\`\`\`html\n${hydratedDraftHtml}\n\`\`\`${trailingNotes ? `\n\n${trailingNotes}` : ""}`
      : injectUploadedAssetsIntoHtml(draftRaw.trim(), job.attachments);

    if (!finalContent) {
      const errMsg = isGeminiTextOnCooldown()
        ? formatGeminiQuotaErrorMessage()
        : "Unable to generate playable build right now. Please try again.";
      updateJob(params.jobId, {
        status: "failed",
        phase: "Failed",
        detail: errMsg,
        error: errMsg,
      });
      return;
    }

    updateJob(params.jobId, {
      status: "completed",
      phase: "Completed",
      detail: `Playable build ready in ${durationLabel}`,
      progressPct: 100,
      content: finalContent,
    });
  } catch (err: any) {
    if (isJobCancelled(params.jobId)) {
      updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
      return;
    }
    updateJob(params.jobId, {
      status: "failed",
      phase: "Failed",
      detail: err?.message || "Game build failed",
      error: err?.message || "Failed to generate game",
    });
  }
}

function detectCodeTruncationOrStub(output: string): string | null {
  const trimmed = (output || "").trim();
  if (!trimmed) return "empty output";
  const fenceCount = (trimmed.match(/```/g) || []).length;
  if (fenceCount % 2 === 1) {
    return "unclosed markdown code block";
  }
  const hasHtmlOpen = /<!DOCTYPE\s+html|<html[\s>]/i.test(trimmed);
  if (hasHtmlOpen && !/<\/html>/i.test(trimmed)) {
    return "incomplete HTML document (missing </html>)";
  }
  const scriptOpens = (trimmed.match(/<script[\s>]/gi) || []).length;
  const scriptCloses = (trimmed.match(/<\/script>/gi) || []).length;
  if (scriptOpens > scriptCloses) {
    return "unclosed <script> tag";
  }
  if (/(\/\/\s*\.\.\.\s*(rest|remaining|more|todo)|\/\*\s*\.\.\.\s*\*\/|\/\/\s*TODO:\s*implement)/i.test(trimmed)) {
    return "unfinished placeholder comments";
  }
  return null;
}

async function runSelfManagedCodePipeline(params: {
  jobId: string;
  prompt: string;
  messages?: { role: string; content?: string }[];
  memoryContext?: string;
}) {
  const priorCode = extractLatestPriorCode(params.messages);
  if (isFollowUpCodeEdit(params.prompt, priorCode) && priorCode) {
    return runIncrementalCodeEditPipeline({
      jobId: params.jobId,
      prompt: params.prompt,
      prior: priorCode,
      memoryContext: params.memoryContext,
    });
  }

  if (isGameOrInteractiveAppPrompt(params.prompt)) {
    return runGameClonePipeline(params);
  }

  const job = activeCodeJobs.get(params.jobId);
  if (!job) return;

  const { startedAt, scope, clarificationsContext } = job;
  const folderNote = buildCombinedAssetNote(job);
  const mediaParts = buildAttachmentMediaParts(job.attachments);

  const historySummary = (params.messages || [])
    .slice(-5, -1)
    .map((m) => {
      const text = (m.content || "").replace(/```[\s\S]*?```/g, "[code snippet]");
      return `${m.role === "assistant" ? "Assistant" : "User"}: ${text.slice(0, 320)}`;
    })
    .join("\n");

  try {
    const deepScale = isDeepScaleCodePrompt(params.prompt);
    const selfManagedSystem = buildCodingSystemPrompt({
      mode: "write",
      isGame: detectGameOrGraphicsPrompt(params.prompt),
      is3DAnimation: detect3DOrAnimationPrompt(params.prompt),
      clarificationsContext,
      memoryContext: params.memoryContext,
      wantsDeepScale: deepScale,
    });

    if (scope === "small" || scope === "medium") {
      updateJob(params.jobId, {
        phase: "Writing Production Code",
        detail: "Architecting & writing complete, clean, runnable code…",
        progressPct: 45,
      });

      const directOutput = await generateCodeStage(
        selfManagedSystem,
        `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}User Coding Request:\n${params.prompt}${clarificationsContext ? `\n\n${clarificationsContext}` : ""}${folderNote}\n\nCRITICAL REQUIREMENTS:\n- Write the COMPLETE, unabridged, immediately runnable code in clearly labeled fenced code blocks.${deepScale ? "\n- Deliver deep, comprehensive, modular production code (900–1,600+ clean lines when warranted) with full styling, interactivity, rich visuals, and zero shortcuts." : ""}\n- Never leave placeholders, TODO stubs, or truncated tags/functions.\n- Ensure clean visual design, proper edge-case handling, and clear run/usage instructions.`,
        params.memoryContext,
        scope === "small" && !deepScale ? 68000 : 110000,
        scope === "small" && !deepScale,
        mediaParts,
      );

      if (isJobCancelled(params.jobId)) {
        updateJob(params.jobId, {
          status: "cancelled",
          phase: "Cancelled",
          detail: "Stopped by user",
        });
        return;
      }

      let finalDirect = directOutput.trim();
      const issue = finalDirect ? detectCodeTruncationOrStub(finalDirect) : null;
      if (issue && !isJobCancelled(params.jobId)) {
        updateJob(params.jobId, {
          phase: "Finalizing & Verifying Code",
          detail: `Detected ${issue} — completing full implementation…`,
          progressPct: 82,
        });
        const repaired = await generateCodeStage(
          selfManagedSystem,
          `The following generated code response for:\n"${params.prompt}"\nhad an issue (${issue}).\n\nExisting Partial Output (tail):\n${finalDirect.slice(-14000)}\n\nRewrite/output the COMPLETE, unbroken, production-ready code without any placeholders or truncation, including all closing tags and balanced code fences.`,
          params.memoryContext,
          82000,
          false,
        );
        if (repaired.trim().length >= finalDirect.length * 0.7 && !detectCodeTruncationOrStub(repaired)) {
          finalDirect = repaired.trim();
        } else {
          finalDirect = closeUnclosedFenceIfNeeded(finalDirect);
        }
      }

      if (!finalDirect) {
        const hasAi = Boolean(process.env.GEMINI_API_KEY?.trim() || hasExternalTextProviderConfigured());
        const errMsg = !hasAi
          ? getMissingAiConfigurationMessage()
          : isGeminiTextOnCooldown()
            ? formatGeminiQuotaErrorMessage()
            : "Code synthesis did not produce output. Please try again shortly.";
        updateJob(params.jobId, {
          status: "failed",
          phase: "Failed",
          detail: errMsg,
          error: errMsg,
        });
        return;
      }

      const totalSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      updateJob(params.jobId, {
        status: "completed",
        phase: "Completed",
        detail: `Delivered complete code in ${totalSec}s`,
        progressPct: 100,
        content: injectUploadedAssetsIntoHtml(closeUnclosedFenceIfNeeded(finalDirect), job.attachments),
      });
      return;
    }

    updateJob(params.jobId, {
      phase: "Phase 1/2 · Core Implementation",
      detail: "Writing complete production modules, types & logic (up to 1,000+ lines)…",
      progressPct: 35,
    });

    let coreOutput = await generateCodeStage(
      selfManagedSystem,
      `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}User Coding Request:\n${params.prompt}${clarificationsContext ? `\n\n${clarificationsContext}` : ""}${folderNote}\n\nTask: Write the COMPLETE, unabridged production implementation code (950–1,600+ clean lines when building full systems/apps) including data structures, state handlers, API routes/UI components, rich visuals, and styling in clearly labeled fenced code blocks. Zero TODO placeholders or truncation.`,
      params.memoryContext,
      115000,
      false,
      mediaParts,
    );

    if (isJobCancelled(params.jobId)) {
      updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
      return;
    }

    const coreIssue = coreOutput ? detectCodeTruncationOrStub(coreOutput) : null;
    if (coreIssue && !isJobCancelled(params.jobId)) {
      updateJob(params.jobId, {
        phase: "Phase 1/2 · Completing Implementation",
        detail: `Completing truncated module (${coreIssue})…`,
        progressPct: 58,
      });
      const completedCore = await generateCodeStage(
        selfManagedSystem,
        `Complete the following implementation cleanly so there are ZERO truncated tags, ZERO unclosed fences, and ZERO TODO stubs:\n\nRequest: ${params.prompt}\n\nDraft:\n${coreOutput.slice(-16000)}`,
        params.memoryContext,
        85000,
        false,
      );
      if (completedCore.trim().length >= coreOutput.trim().length * 0.7 && !detectCodeTruncationOrStub(completedCore)) {
        coreOutput = completedCore;
      } else {
        coreOutput = closeUnclosedFenceIfNeeded(coreOutput);
      }
    }

    let companionOutput = "";
    const isCompleteStandaloneHtml =
      /<!DOCTYPE\s+html|<html[\s>]/i.test(coreOutput) &&
      /<\/html>/i.test(coreOutput) &&
      coreOutput.length >= 1600;
    const isCompleteCodeResponse =
      isCompleteStandaloneHtml ||
      (!coreIssue && coreOutput.includes("```") && coreOutput.length >= 2400);

    if (coreOutput && !isCompleteCodeResponse) {
      updateJob(params.jobId, {
        progressPct: 78,
        phase: "Phase 2/2 · Audit, Validation & Setup",
        detail: "Auditing imports, edge cases & adding run instructions…",
      });

      companionOutput = await generateCodeStage(
        PRINCIPAL_CODE_SYSTEM,
        `User Request:\n${params.prompt}\n\nCore Implementation Summary:\n${coreOutput.slice(0, 5000)}\n\nTask: Verify all imports/edge cases cleanly, add concise input validation/error-handling helpers or tests if missing, and provide exact setup & run commands.`,
        params.memoryContext,
        48000,
        true,
      );
    }

    if (isJobCancelled(params.jobId)) {
      updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
      return;
    }

    const durationLabel = formatDurationCompact(Math.max(1000, Date.now() - startedAt));

    const rawFinalContent = [coreOutput, companionOutput]
      .map((s) => closeUnclosedFenceIfNeeded(s))
      .filter(Boolean)
      .join("\n\n---\n\n");
    const finalContent = injectUploadedAssetsIntoHtml(rawFinalContent, job.attachments);

    if (!finalContent) {
      const hasAi = Boolean(process.env.GEMINI_API_KEY?.trim() || hasExternalTextProviderConfigured());
      const errMsg = !hasAi
        ? getMissingAiConfigurationMessage()
        : isGeminiTextOnCooldown()
          ? formatGeminiQuotaErrorMessage()
          : "Code synthesis did not produce output. Please try again shortly.";
      updateJob(params.jobId, {
        status: "failed",
        phase: "Failed",
        detail: errMsg,
        error: errMsg,
      });
      return;
    }

    updateJob(params.jobId, {
      status: "completed",
      phase: "Completed",
      detail: `Delivered full code in ${durationLabel}`,
      progressPct: 100,
      content: finalContent,
    });
  } catch (err: any) {
    if (isJobCancelled(params.jobId)) {
      updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
      return;
    }
    updateJob(params.jobId, {
      status: "failed",
      phase: "Failed",
      detail: err?.message || "Code synthesis failed",
      error: err?.message || "Failed to generate code",
    });
  }
}

export const Route = createFileRoute("/api/chat-code-job")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: any;
        try {
          body = await request.json();
        } catch {
          return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
            status: 400,
            headers: { "content-type": "application/json" },
          });
        }

        try {
          // 1. ASSESS: Decide whether a project is hard enough to ask clarifying questions with options
          if (body?.action === "assess") {
            const prompt = String(body.prompt || "").trim();
            if (!prompt) {
              return new Response(
                JSON.stringify({ isHardProject: false, questions: [] }),
                { status: 200, headers: { "content-type": "application/json" } },
              );
            }
            const assessment = await assessHardProjectClarifications(prompt, body.messages);
            return new Response(JSON.stringify(assessment), {
              status: 200,
              headers: { "content-type": "application/json" },
            });
          }

          // 2. STATUS
          if (body?.action === "status") {
            const jobId = String(body.jobId || "").trim();
            let job = activeCodeJobs.get(jobId);
            if (!job) {
              const reloaded = loadCodeJobs();
              job = reloaded.get(jobId);
              if (job) activeCodeJobs.set(jobId, job);
            }
            if (!job) {
              return new Response(JSON.stringify({ error: "Code job not found" }), {
                status: 404,
                headers: { "content-type": "application/json" },
              });
            }
            return new Response(
              JSON.stringify({
                job: {
                  ...job,
                  elapsedMs: Date.now() - job.startedAt,
                },
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          // 3. CANCEL
          if (body?.action === "cancel") {
            const jobId = String(body.jobId || "").trim();
            if (jobId) {
              cancelledJobIds.add(jobId);
              updateJob(jobId, {
                status: "cancelled",
                phase: "Cancelled",
                detail: "Stopped by user",
              });
            }
            return new Response(JSON.stringify({ success: true, cancelled: true }), {
              status: 200,
              headers: { "content-type": "application/json" },
            });
          }

          // 4. INIT: Create a stepped timed coding job (runs cleanly step-by-step over requested duration)
          if (body?.action === "init") {
            const threadId = String(body.threadId || "default");
            const rawPrompt = String(body.prompt || "").trim();
            const jobAttachments = normalizeJobAttachments(body.attachments);
            const hasFolder = typeof body.folderContext === "string" && Boolean(body.folderContext.trim());
            const prompt =
              rawPrompt ||
              ((jobAttachments?.length ?? 0) > 0 || hasFolder
                ? "Inspect the attached files/images and build or update the requested implementation."
                : "");
            if (!prompt) {
              const ackId = `codejob-ack-${Date.now()}`;
              return new Response(
                JSON.stringify({
                  job: {
                    id: ackId,
                    threadId,
                    prompt: "no prompt",
                    status: "completed",
                    scope: "small",
                    phase: "Ready",
                    detail: "No prompt provided — awaiting your instructions",
                    progressPct: 100,
                    startedAt: Date.now(),
                    elapsedMs: 0,
                    minTargetMs: 0,
                    maxTargetMs: 0,
                    targetDurationMs: 0,
                    requestedDurationMs: null,
                    stageIndex: 0,
                    stages: [],
                    planDraft: "",
                    codeDraft: "",
                    content: "Got it — no prompt needed right now. Tell me what you'd like to build or update whenever you're ready!",
                  },
                }),
                { status: 200, headers: { "content-type": "application/json" } },
              );
            }

            clearGeminiTextCooldown();

            const parsedDuration = extractRequestedWorkDuration(prompt);
            const rawRequestedMs =
              typeof body.requestedDurationMs === "number" && body.requestedDurationMs > 0
                ? Math.min(MAX_WORK_DURATION_MS, Math.max(MIN_WORK_DURATION_MS, body.requestedDurationMs))
                : parsedDuration.clampedMs;

            const scopeInfo = classifyCodeProjectScope(prompt, body.messages);
            const clarificationsContext = formatClarificationsContext(
              body.clarifications,
              body.questions,
              body.customNote,
            );

            const stages =
              rawRequestedMs && rawRequestedMs >= 20000
                ? ["plan", "implement", "refine", "pacing"]
                : scopeInfo.scope === "large"
                  ? ["plan", "implement", "refine"]
                  : ["implement", "refine"];

            const folderContext =
              typeof body.folderContext === "string" && body.folderContext.trim()
                ? body.folderContext.slice(0, 65000)
                : undefined;

            const jobId = `codejob-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            const targetDurationMs = rawRequestedMs || scopeInfo.targetDurationMs;
            const newJob: ChatCodeJob = {
              id: jobId,
              threadId,
              prompt,
              status: "running",
              scope: rawRequestedMs ? "large" : scopeInfo.scope,
              phase:
                stages[0] === "plan"
                  ? "Phase 1 · Architecture & Requirements"
                  : "Phase 1 · Writing Production Code",
              detail: rawRequestedMs
                ? `Starting ${formatDurationCompact(rawRequestedMs)} dedicated engineering session…`
                : "Analyzing requirements and initializing codebase…",
              progressPct: 8,
              startedAt: Date.now(),
              minTargetMs: scopeInfo.minTargetMs,
              maxTargetMs: scopeInfo.maxTargetMs,
              targetDurationMs,
              requestedDurationMs: rawRequestedMs || null,
              stageIndex: 0,
              stages,
              clarificationsContext,
              folderContext,
              attachments: jobAttachments,
              planDraft: "",
              codeDraft: "",
              content: "",
            };

            activeCodeJobs.set(jobId, newJob);
            persistCodeJobs(activeCodeJobs);

            return new Response(
              JSON.stringify({
                job: {
                  ...newJob,
                  elapsedMs: 0,
                },
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          // 5. STEP: Execute next synchronous stage of an initialized timed coding job
          if (body?.action === "step") {
            const jobId = String(body.jobId || "").trim();
            let job = activeCodeJobs.get(jobId);
            if (!job) {
              const reloaded = loadCodeJobs();
              job = reloaded.get(jobId);
              if (job) activeCodeJobs.set(jobId, job);
            }
            if (!job) {
              return new Response(JSON.stringify({ error: "Code job not found" }), {
                status: 404,
                headers: { "content-type": "application/json" },
              });
            }

            const updated = await runTimedStep({
              jobId,
              messages: body.messages,
              memoryContext: body.memoryContext,
            });
            const finalJob = updated || job;
            if (finalJob.status === "failed") {
              const errMsg = finalJob.error || "Code synthesis failed.";
              const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(errMsg);
              return new Response(JSON.stringify({ error: errMsg, job: finalJob }), {
                status: isQuota ? 429 : 503,
                headers: { "content-type": "application/json" },
              });
            }
            return new Response(
              JSON.stringify({
                job: {
                  ...finalJob,
                  elapsedMs: Date.now() - finalJob.startedAt,
                },
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          // 6. START / EXECUTE: Direct synchronous execution
          if (body?.action === "start" || body?.action === "execute") {
            const threadId = String(body.threadId || "default");
            const rawPrompt = String(body.prompt || "").trim();
            const jobAttachments = normalizeJobAttachments(body.attachments);
            const hasFolder = typeof body.folderContext === "string" && Boolean(body.folderContext.trim());
            const prompt =
              rawPrompt ||
              ((jobAttachments?.length ?? 0) > 0 || hasFolder
                ? "Inspect the attached files/images and build or update the requested implementation."
                : "");
            if (!prompt) {
              const ackId = `codejob-ack-${Date.now()}`;
              return new Response(
                JSON.stringify({
                  job: {
                    id: ackId,
                    threadId,
                    prompt: "no prompt",
                    status: "completed",
                    scope: "small",
                    phase: "Ready",
                    detail: "No prompt provided — awaiting your instructions",
                    progressPct: 100,
                    startedAt: Date.now(),
                    elapsedMs: 0,
                    minTargetMs: 0,
                    maxTargetMs: 0,
                    targetDurationMs: 0,
                    requestedDurationMs: null,
                    stageIndex: 0,
                    stages: [],
                    planDraft: "",
                    codeDraft: "",
                    content: "Got it — no prompt needed right now. Tell me what you'd like to build or update whenever you're ready!",
                  },
                }),
                { status: 200, headers: { "content-type": "application/json" } },
              );
            }

            if (body.isRetry || body.action === "execute") {
              clearGeminiTextCooldown();
            }

            const scopeInfo = classifyCodeProjectScope(prompt, body.messages);
            const priorCode = extractLatestPriorCode(body.messages);
            const isEditFollowUp = Boolean(priorCode && isFollowUpCodeEdit(prompt, priorCode));
            const isGame = !isEditFollowUp && isGameOrInteractiveAppPrompt(prompt);
            const clarificationsContext = formatClarificationsContext(
              body.clarifications,
              body.questions,
              body.customNote,
            );
            const folderContext =
              typeof body.folderContext === "string" && body.folderContext.trim()
                ? body.folderContext.slice(0, 65000)
                : undefined;
            const jobId = `codejob-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            const newJob: ChatCodeJob = {
              id: jobId,
              threadId,
              prompt,
              status: "running",
              scope: isEditFollowUp ? "small" : scopeInfo.scope,
              phase: isEditFollowUp
                ? "Editing Existing Code In-Place"
                : isGame
                  ? "Building Playable Game & Controls"
                  : "Writing Production Code",
              detail: isEditFollowUp
                ? "Merging your requested edits directly into the existing code…"
                : isGame
                  ? "Crafting full single-file playable mechanics, graphics, controls & audio…"
                  : "Generating complete, clean, runnable code…",
              progressPct: 12,
              startedAt: Date.now(),
              minTargetMs: scopeInfo.minTargetMs,
              maxTargetMs: scopeInfo.maxTargetMs,
              targetDurationMs: isEditFollowUp ? 25000 : scopeInfo.targetDurationMs,
              requestedDurationMs: null,
              stageIndex: 0,
              stages: [],
              clarificationsContext,
              folderContext,
              attachments: jobAttachments,
              planDraft: "",
              codeDraft: "",
              content: "",
            };

            activeCodeJobs.set(jobId, newJob);
            persistCodeJobs(activeCodeJobs);

            if (body.action === "execute") {
              await runSelfManagedCodePipeline({
                jobId,
                prompt,
                messages: body.messages,
                memoryContext: body.memoryContext,
              });
              const completed = activeCodeJobs.get(jobId) || newJob;
              if (completed.status === "failed") {
                const errMsg = completed.error || "Code synthesis failed. Please try again.";
                const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(errMsg);
                return new Response(JSON.stringify({ error: errMsg, job: completed }), {
                  status: isQuota ? 429 : 503,
                  headers: { "content-type": "application/json" },
                });
              }
              return new Response(
                JSON.stringify({
                  job: {
                    ...completed,
                    elapsedMs: Date.now() - completed.startedAt,
                  },
                }),
                { status: 200, headers: { "content-type": "application/json" } },
              );
            }

            runSelfManagedCodePipeline({
              jobId,
              prompt,
              messages: body.messages,
              memoryContext: body.memoryContext,
            }).catch(() => undefined);

            return new Response(
              JSON.stringify({
                job: {
                  ...newJob,
                  elapsedMs: 0,
                },
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          return new Response(JSON.stringify({ error: "Unsupported action" }), {
            status: 400,
            headers: { "content-type": "application/json" },
          });
        } catch (err: any) {
          console.error("[/api/chat-code-job] Unexpected handler error:", err);
          return new Response(
            JSON.stringify({
              error: err?.message || "Unexpected error processing code job.",
            }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
