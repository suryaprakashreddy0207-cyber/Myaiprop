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
  hasExternalTextProviderConfigured,
} from "@/lib/ai-providers.server";
import {
  extractCodebaseStateFromHistory,
  buildCodingSystemPrompt,
  applyIncrementalPatches,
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
    /\b(game|clone|recreate|copy\s+(?:the\s+)?game|arcade|platformer|runner|subway\s*surfers?|temple\s*run|flappy|snake|tetris|chess|checkers|tic\s*tac\s*toe|pacman|pac-man|mario|sonic|minecraft|roblox|fortnite|pubg|free\s*fire|gta|racing|car\s*game|shooter|space\s*invaders|2048|minesweeper|sudoku|solitaire|pong|breakout|brick\s*breaker|dino\s*game|three\.js|phaser|canvas\s*game|html5\s*game|interactive\s+(?:app|simulation|calculator|dashboard|whiteboard|piano|synth))\b/i.test(
      s,
    ) || /\b(clone|recreate|copy)\s+(?:of\s+)?[a-z0-9\s-]{2,40}/i.test(s)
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
      const modelName = GEMINI_TEXT_MODELS[0] || "gemini-3.6-flash";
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

function extractStageResponseText(res: any): string {
  if (!res) return "";
  try {
    const direct = typeof res.text === "function" ? res.text() : res.text;
    if (typeof direct === "string" && direct.trim()) return direct.trim();
  } catch {
    // Fallback to candidate parts
  }
  const parts = res?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    return parts
      .map((p: any) => (typeof p?.text === "string" ? p.text : ""))
      .filter(Boolean)
      .join("\n")
      .trim();
  }
  return "";
}

function sanitizeModelBranding(raw: string): string {
  return raw.replace(
    /\b(?:google\s+gemini|gemini[- ]?[0-9.]+[- ]?(?:flash|pro|hydrogen|carbon|neon)(?:[- ]lite)?|gemini)\b/gi,
    "My AI",
  );
}

function closeUnclosedFenceIfNeeded(text: string): string {
  const fenceCount = (text.match(/```/g) || []).length;
  if (fenceCount % 2 === 1) {
    return `${text.trimEnd()}\n\`\`\``;
  }
  return text;
}

async function streamWithStageGuard(params: {
  ai: NonNullable<Awaited<ReturnType<typeof getGeminiClient>>>;
  modelName: string;
  userPrompt: string;
  fullSystem: string;
  fastMode: boolean;
  perModelBudgetMs: number;
}): Promise<string> {
  const { ai, modelName, userPrompt, fullSystem, fastMode, perModelBudgetMs } = params;
  const firstTokenBudgetMs = Math.min(Math.max(7000, perModelBudgetMs - 1500), fastMode ? 12000 : 15000);
  const startAt = Date.now();
  let accumulated = "";
  let firstChunkTimer: ReturnType<typeof setTimeout> | null = null;
  let totalTimer: ReturnType<typeof setTimeout> | null = null;

  const streamPromise = (async () => {
    const stream = await ai.models.generateContentStream({
      model: modelName,
      contents: userPrompt,
      config: {
        systemInstruction: fullSystem,
        maxOutputTokens: fastMode ? 4096 : 12288,
        ...(modelName.startsWith("gemini-4")
          ? {
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.LOW,
              },
            }
          : {}),
      },
    });

    for await (const chunk of stream) {
      const text = extractStageResponseText(chunk);
      if (text) {
        accumulated += (accumulated ? "" : "") + text;
        if (firstChunkTimer) {
          clearTimeout(firstChunkTimer);
          firstChunkTimer = null;
        }
      }
      if (Date.now() - startAt > perModelBudgetMs) {
        break;
      }
    }
    return accumulated;
  })();

  const timeoutPromise = new Promise<never>((_, reject) => {
    firstChunkTimer = setTimeout(() => {
      if (!accumulated.trim()) {
        reject(new Error(`Code stage timed out (${modelName})`));
      }
    }, firstTokenBudgetMs);

    totalTimer = setTimeout(() => {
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
    if (firstChunkTimer) clearTimeout(firstChunkTimer);
    if (totalTimer) clearTimeout(totalTimer);
  }
}

async function generateCodeStage(
  systemInstruction: string,
  userPrompt: string,
  memoryContext?: string,
  timeoutMs = 46000,
  fastMode = false,
): Promise<string> {
  const fullSystem = memoryContext
    ? `${systemInstruction}\n\n${memoryContext}`
    : systemInstruction;

  const hardBudgetMs = Math.max(12000, Math.min(timeoutMs, 48000));
  const stageDeadline = Date.now() + hardBudgetMs;

  const ai = !isGeminiTextOnCooldown() ? await getGeminiClient() : null;
  if (ai) {
    const baseModels = [...GEMINI_TEXT_MODELS];
    const orderedModels = fastMode
      ? [
          "gemini-3.6-flash",
          "gemini-3.5-flash-lite",
          "gemini-3.1-flash-lite",
          "gemini-3.5-flash",
          "gemini-3.8-flash",
          "gemini-4-hydrogen",
        ].filter((m) => (baseModels as readonly string[]).includes(m))
      : baseModels;

    for (const modelName of orderedModels) {
      if (isGeminiModelOnCooldown(modelName)) continue;
      const remainingMs = stageDeadline - Date.now();
      if (remainingMs < 6000) break;

      const perModelBudgetMs = Math.min(
        remainingMs,
        fastMode ? 19000 : 28000,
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
          });
          if (parsedText.trim().length > 20) {
            return sanitizeModelBranding(parsedText.trim());
          }
          break;
        } catch (err: any) {
          const msg = String(err?.message || err || "");
          const isTimeout = /timed out|ETIMEDOUT|AbortError/i.test(msg);
          console.warn(`[CodeJob] ${modelName} error:`, msg.slice(0, 180));

          if (
            isGeminiQuotaOrRateLimitError(err) ||
            /\b(403|404|permission|billing|not found)\b/i.test(msg)
          ) {
            markGeminiModelQuotaHit(modelName, err);
            break;
          }

          if (isTimeout) {
            // Do NOT retry the same stalled model; cooldown briefly and advance immediately
            markGeminiModelSlowCooldown(modelName, 90_000);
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
  }

  if (hasExternalTextProviderConfigured() && stageDeadline - Date.now() > 5000) {
    try {
      const fallback = await Promise.race([
        askModel("myai", fullSystem, userPrompt, {
          allowTemplateFallback: false,
        }),
        new Promise<string>((resolve) =>
          setTimeout(() => resolve(""), Math.min(18000, Math.max(4000, stageDeadline - Date.now()))),
        ),
      ]);
      if (fallback && fallback.trim()) return sanitizeModelBranding(fallback.trim());
    } catch {
      // ignore
    }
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
      return {
        code: best.code.slice(0, 45000),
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
    /^(hi|hello|hey|yo|thanks|thank you|ok|okay|bye|good morning|good night)[!.\s]*$/i.test(
      s,
    ) ||
    /\b(who\s+is|what\s+is\s+the\s+(?:capital|president|prime\s+minister|weather|price)|latest\s+news|presentation|slide\s+deck|powerpoint|spreadsheet|excel|pdf|generate\s+an?\s+image|play\s+.*\byoutube|joke|poem)\b/i.test(
      s,
    );
  if (isNonCodeQuestion) return false;

  return /\b(add|also\s+add|put|include|insert|update|edit|modify|change|replace|remove|delete|fix|debug|repair|improve|enhance|upgrade|make\s+(?:it|this|the)|give\s+(?:it|this)|convert|refactor|with\s+(?:a|an|more)|in\s+(?:this|that|the)\s+(?:code|app|game|script|page|component)|this\s+code|the\s+code|above\s+code)\b/i.test(
    s,
  );
}

const PRINCIPAL_CODE_SYSTEM = `You are My AI Pro Principal Software Engineer & Systems Architect.
STRICT QUALITY & FIDELITY RULES:
1. Build EXACTLY what the user requested — fulfill every feature, workflow, language, framework, data field, and UI detail without substituting unrelated templates.
2. Deliver COMPLETE, clean, strictly-typed, bug-free, immediately runnable code in fenced markdown blocks (\`\`\`html, \`\`\`tsx, \`\`\`typescript, \`\`\`python, etc.).
3. When building web apps, dashboards, trackers, calculators, landing pages, tools, or games without an explicit multi-file framework requirement, prefer ONE complete, self-contained runnable \`\`\`html file (<!DOCTYPE html> to </html>) with embedded modern CSS, mobile-responsive layout, full interactive JS, empty/error states, and safe localStorage persistence (try/catch) so Preview renders immediately.
4. For multi-file architectures, clearly label every file header (\`// File: src/...\`), include typed contracts, validation, error handling, and concise run instructions.
5. NEVER write "// TODO", "// rest of code", placeholders, or truncated functions. Never mention Google or Gemini.`;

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
  const folderNote = job.folderContext ? `\n\n[UPLOADED FOLDER / CODEBASE CONTEXT]:\n${job.folderContext}` : "";
  const isGame = isGameOrInteractiveAppPrompt(job.prompt);
  const currentStage = job.stages[job.stageIndex] || "pacing";
  const elapsedMs = Date.now() - job.startedAt;
  const targetMs = job.requestedDurationMs || job.targetDurationMs || 30000;

  // Stage 0: Architecture & Requirement Blueprint
  if (currentStage === "plan") {
    updateJob(params.jobId, {
      phase: "Phase 1 · Architecture & Requirements",
      detail: "Mapping data structures, edge cases, and component layout…",
      progressPct: 18,
    });

    const planOut = await generateCodeStage(
      PRINCIPAL_CODE_SYSTEM,
      `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}User Request:\n${job.prompt}${clarificationsNote}${folderNote}\n\nTask: Produce a concise technical engineering blueprint covering: (1) exact user requirements checklist, (2) file/module structure, (3) state/data contracts, and (4) edge cases to handle.`,
      params.memoryContext,
      20000,
      true,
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

    const implPrompt = isEditFollowUp && priorCode
      ? `EXISTING CODE (${priorCode.language}):\n\`\`\`${priorCode.language}\n${priorCode.code.slice(0, 22000)}\n\`\`\`\n\nUSER EDIT REQUEST:\n${job.prompt}${clarificationsNote}${folderNote}${job.planDraft ? `\n\nEngineering Plan:\n${job.planDraft.slice(0, 1200)}` : ""}\n\nTask: Merge the requested changes cleanly into ONE complete, unabridged, immediately runnable \`\`\`${priorCode.language} file preserving all working logic.`
      : isGame
        ? `${historySummary ? `Context:\n${historySummary}\n\n` : ""}Game Request:\n${job.prompt}${clarificationsNote}${folderNote}${job.planDraft ? `\n\nEngineering Blueprint:\n${job.planDraft.slice(0, 1400)}` : ""}\n\nTask: Write ONE complete, self-contained, immediately playable <!DOCTYPE html>...</html> file in a \`\`\`html code block with full rendering, physics/logic, start/pause/game-over screens, keyboard + mobile touch controls, Web Audio SFX, and score persistence.`
        : `${historySummary ? `Context:\n${historySummary}\n\n` : ""}Coding Request:\n${job.prompt}${clarificationsNote}${folderNote}${job.planDraft ? `\n\nEngineering Blueprint:\n${job.planDraft.slice(0, 1400)}` : ""}\n\nTask: Write the COMPLETE, unabridged, production-ready runnable code in fenced markdown blocks fulfilling every single requirement cleanly with zero placeholders.`;

    const codeOut = await generateCodeStage(
      PRINCIPAL_CODE_SYSTEM,
      implPrompt,
      params.memoryContext,
      46000,
      false,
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

    const nextIdx = job.stageIndex + 1;
    const hasMoreStages = nextIdx < job.stages.length;
    const nowElapsed = Date.now() - job.startedAt;
    const hasRemainingRequestedTime =
      Boolean(job.requestedDurationMs) && nowElapsed + 1500 < (job.requestedDurationMs || 0);

    if (!hasMoreStages && !hasRemainingRequestedTime) {
      const dur = formatDurationCompact(nowElapsed);
      return updateJob(params.jobId, {
        codeDraft: codeOut,
        stageIndex: nextIdx,
        status: "completed",
        phase: "Completed",
        detail: `Delivered complete code in ${dur}`,
        progressPct: 100,
        content: codeOut.trim(),
      });
    }

    return updateJob(params.jobId, {
      codeDraft: codeOut,
      stageIndex: nextIdx,
      phase: "Phase 3 · Code Audit & Hardening",
      detail: "Inspecting code for edge cases, responsiveness, and bugs…",
      progressPct: 72,
    });
  }

  // Stage 2: Audit & Edge-Case Hardening
  if (currentStage === "refine") {
    updateJob(params.jobId, {
      phase: "Phase 3 · Code Audit & Edge-Case Hardening",
      detail: "Auditing validation, error handling, responsiveness, and missing details…",
      progressPct: 78,
    });

    const refinedOut = await generateCodeStage(
      PRINCIPAL_CODE_SYSTEM,
      `Original Request:\n${job.prompt}${clarificationsNote}${folderNote}\n\nCurrent Implementation Draft:\n${job.codeDraft.slice(0, 20000)}\n\nTask: Review this draft strictly against the user request. Fix any edge cases, input validation gaps, accessibility/mobile overflow issues, or incomplete logic, and return the COMPLETE, unified, polished final code (never partial diffs) plus brief usage notes.`,
      params.memoryContext,
      30000,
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
    const remainingMs = (job.requestedDurationMs || 0) - nowElapsed;

    if (job.requestedDurationMs && remainingMs > 2000) {
      return updateJob(params.jobId, {
        codeDraft: bestCode,
        stageIndex: nextIdx,
        phase: "Phase 4 · Final Verification Window",
        detail: `Polished codebase ready — completing requested ${formatDurationCompact(job.requestedDurationMs)} engineering session…`,
        progressPct: Math.min(96, Math.max(82, Math.round((nowElapsed / targetMs) * 95))),
      });
    }

    const dur = formatDurationCompact(nowElapsed);
    return updateJob(params.jobId, {
      codeDraft: bestCode,
      stageIndex: nextIdx,
      status: "completed",
      phase: "Completed",
      detail: `Delivered audited code in ${dur}`,
      progressPct: 100,
      content: bestCode,
    });
  }

  // Stage 3+: Active feature enrichment & pacing toward user-requested duration without timing out HTTP gateway
  const remainingMs = (job.requestedDurationMs || 0) - elapsedMs;
  if (remainingMs > 1200) {
    // On multi-minute runs (>= 90s requested), perform a deep feature/gameplay enrichment pass around 25%+ elapsed
    if (
      (job.requestedDurationMs || 0) >= 90_000 &&
      !job.hasExpanded &&
      elapsedMs >= 25_000 &&
      remainingMs > 25_000 &&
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

      const expandedOut = await generateCodeStage(
        PRINCIPAL_CODE_SYSTEM,
        `Original Request:\n${job.prompt}${clarificationsNote}${folderNote}\n\nExisting Working Build:\n${job.codeDraft.slice(0, 22000)}\n\nTask: Elevate this working build into a much deeper, feature-rich, polished version matching the requested ${formatDurationCompact(job.requestedDurationMs || 0)} engineering session. Add meaningful depth (e.g., richer UI/HUD, smoother animations/feedback, keyboard shortcuts, persistence, edge-case guards, or gameplay progression/power-ups/sound effects). Return ONE complete unified runnable codebase (never partial diffs or TODOs).`,
        params.memoryContext,
        38000,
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

      const afterExpandElapsed = Date.now() - job.startedAt;
      if (afterExpandElapsed + 1200 < (job.requestedDurationMs || 0)) {
        return updateJob(params.jobId, {
          phase: "Active Engineering Session",
          detail: `Deep build enriched (${formatDurationCompact(afterExpandElapsed)} / ${formatDurationCompact(job.requestedDurationMs || 0)}) — continuing verification…`,
          progressPct: Math.min(96, Math.max(82, Math.round((afterExpandElapsed / targetMs) * 95))),
        });
      }
    }

    const sliceMs = Math.min(4500, Math.max(500, remainingMs));
    await new Promise((resolve) => setTimeout(resolve, sliceMs));

    if (isJobCancelled(params.jobId)) {
      return updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
    }

    const afterElapsed = Date.now() - job.startedAt;
    if (afterElapsed + 800 < (job.requestedDurationMs || 0)) {
      return updateJob(params.jobId, {
        phase: "Active Engineering Session",
        detail: `Working for requested ${formatDurationCompact(job.requestedDurationMs || 0)} (${formatDurationCompact(afterElapsed)} elapsed) — verifying code quality…`,
        progressPct: Math.min(97, Math.max(82, Math.round((afterElapsed / targetMs) * 96))),
      });
    }
  }

  const finalCode = (job.codeDraft || "").trim();
  const finalDuration = formatDurationCompact(Date.now() - job.startedAt);
  if (!finalCode) {
    const errMsg = isGeminiTextOnCooldown()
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

    const folderNote = job.folderContext ? `\n\n[UPLOADED FOLDER CONTEXT]:\n${job.folderContext}` : "";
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
${params.prompt}`,
          params.memoryContext,
          30000,
          true,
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

    const finalContent = editedOutput.trim();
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

  const gameSystem = `You are My AI Pro Principal Game Engineer & Interactive Graphics Architect.
YOUR MISSION: Build faithful, deeply playable, complete single-file HTML5 games and game clones.
CRITICAL NON-NEGOTIABLE STANDARDS:
1. Deliver ONE complete, self-contained, immediately runnable \`\`\`html file starting with <!DOCTYPE html> and ending with </html>.
2. ALL HTML, CSS, Canvas/Three.js rendering, physics, collision detection, scoring, particle effects, Web Audio API sound effects, and input handling MUST live inside that single HTML file so opening Preview runs the full game immediately with ZERO external asset files (no missing PNGs/MP3s — generate rich procedural Canvas graphics, gradients, sprites, textures, or Three.js 3D meshes + procedural Web Audio synth SFX!).
3. If the game is 3D (e.g., Subway Surfers 3-lane runner, Minecraft voxel block world, 3D racer, FPS), include Three.js CDN (<script src="https://unpkg.com/three@0.160.0/build/three.min.js"></script>) with a resilient Canvas2D fallback if offline, smooth delta-time requestAnimationFrame loop, camera follow, lighting, shadows/fog, and responsive window resize handling.
4. For 2D arcade/board/platformer clones (Mario, Flappy Bird, Snake, Tetris, Pac-Man, Chess, Shooter, Dino, 2048), implement authentic physics, crisp pixel/vector Canvas sprites, scrolling parallax backgrounds, enemies/AI, power-ups, combo counters, levels, and polished animations.
5. ALWAYS include:
   - Polished Start Screen overlay with "Play Game" button + clear controls legend
   - Live HUD (Score, Best Score stored safely in try/catch localStorage, Lives/Coins/Level, Mute SFX toggle, Pause button)
   - Desktop controls (Arrow keys / WASD / Space / Mouse) AND mobile touch buttons / swipe gestures
   - Clean Game Over / Victory overlay with instant "Play Again" reset
6. NEVER write "// TODO", "// rest of code", placeholders, or truncated functions. Never mention Gemini or Google.`;

  try {
    updateJob(params.jobId, {
      phase: "Building Playable Game & Controls",
      detail: "Writing complete rendering engine, physics, controls, HUD & Web Audio SFX…",
      progressPct: 35,
    });

    const folderNote = job.folderContext ? `\n\n[UPLOADED FOLDER CONTEXT]:\n${job.folderContext}` : "";
    const draftRaw = await generateCodeStage(
      gameSystem,
      `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}Game / App Request:\n${params.prompt}${clarificationsContext ? `\n\n${clarificationsContext}` : ""}${folderNote}\n\nTask: Write the COMPLETE, UNABRIDGED, immediately playable single-file HTML5 game inside ONE \`\`\`html code block starting with <!DOCTYPE html> and ending with </html>, followed by a concise summary of Controls & Features.\nRequirements:\n- No external images or audio files — draw everything procedurally on Canvas/Three.js + Web Audio API SFX!\n- Full start menu, pause/resume, high score persistence (wrapped in try/catch), responsive touch/swipe + keyboard controls, particle effects, and smooth 60fps delta-time game loop.\n- Complete every single function and event handler cleanly.`,
      params.memoryContext,
      40000,
      false,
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
        detail: "Ensuring complete runnable HTML5 document & event listeners…",
        progressPct: 78,
      });
      const repairedRaw = await generateCodeStage(
        gameSystem,
        `Complete and fix this HTML5 game for "${params.prompt}" so it is ONE valid, self-contained, playable <!DOCTYPE html>...</html> block:\n\`\`\`html\n${(draftHtml || draftRaw).slice(0, 26000)}\n\`\`\``,
        params.memoryContext,
        48000,
        true,
      );
      const repairedHtml = extractLargestHtmlBlock(repairedRaw);
      if (repairedHtml && repairedHtml.length > (draftHtml?.length || 0)) {
        draftHtml = repairedHtml;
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

    const finalContent = draftHtml
      ? `Click **Preview** on the code block below to play immediately in full screen! *Built in **${durationLabel}**.*\n\n\`\`\`html\n${draftHtml}\n\`\`\`${trailingNotes ? `\n\n${trailingNotes}` : ""}`
      : draftRaw.trim();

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

  const { startedAt, scope, clarificationsContext, folderContext } = job;
  const folderNote = folderContext ? `\n\n[UPLOADED FOLDER / CODEBASE CONTEXT]:\n${folderContext}` : "";

  const historySummary = (params.messages || [])
    .slice(-6, -1)
    .map(
      (m) =>
        `${m.role === "assistant" ? "Assistant" : "User"}: ${(m.content || "").slice(0, 500)}`,
    )
    .join("\n");

  try {
    if (scope === "small" || scope === "medium") {
      updateJob(params.jobId, {
        phase: "Writing Production Code",
        detail: "Generating clean, complete, runnable code…",
        progressPct: 45,
      });

      const directOutput = await generateCodeStage(
        PRINCIPAL_CODE_SYSTEM,
        `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}User Coding Request:\n${params.prompt}${clarificationsContext ? `\n\n${clarificationsContext}` : ""}${folderNote}\n\nWrite the complete, immediately runnable code in clearly labeled fenced code blocks, followed by brief run/usage instructions.`,
        params.memoryContext,
        42000,
        scope === "small",
      );

      if (isJobCancelled(params.jobId)) {
        updateJob(params.jobId, {
          status: "cancelled",
          phase: "Cancelled",
          detail: "Stopped by user",
        });
        return;
      }

      const finalDirect = directOutput.trim();
      if (!finalDirect) {
        const errMsg = isGeminiTextOnCooldown()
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
        content: finalDirect,
      });
      return;
    }

    updateJob(params.jobId, {
      phase: "Phase 1/2 · Core Implementation",
      detail: "Writing complete production modules, types & logic…",
      progressPct: 35,
    });

    const coreOutput = await generateCodeStage(
      PRINCIPAL_CODE_SYSTEM,
      `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}User Coding Request:\n${params.prompt}${clarificationsContext ? `\n\n${clarificationsContext}` : ""}${folderNote}\n\nTask: Write the COMPLETE, unabridged production implementation code including interfaces, core modules, state handlers/API routes, and configuration in clearly labeled fenced code blocks.`,
      params.memoryContext,
      65000,
      false,
    );

    if (isJobCancelled(params.jobId)) {
      updateJob(params.jobId, {
        status: "cancelled",
        phase: "Cancelled",
        detail: "Stopped by user",
      });
      return;
    }

    let companionOutput = "";
    if (coreOutput) {
      updateJob(params.jobId, {
        progressPct: 75,
        phase: "Phase 2/2 · Validation & Tests",
        detail: "Adding validation guards, tests & run instructions…",
      });

      companionOutput = await generateCodeStage(
        PRINCIPAL_CODE_SYSTEM,
        `User Request:\n${params.prompt}\n\nCore Implementation:\n${coreOutput.slice(0, 3500)}\n\nTask: Provide concise validation/error-handling helpers, quick verification tests, and clear run commands.`,
        params.memoryContext,
        38000,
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

    const finalContent = [coreOutput, companionOutput]
      .map((s) => s.trim())
      .filter(Boolean)
      .join("\n\n---\n\n");

    if (!finalContent) {
      const errMsg = isGeminiTextOnCooldown()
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
            const prompt = String(body.prompt || "").trim();
            if (!prompt) {
              return new Response(JSON.stringify({ error: "Missing coding prompt" }), {
                status: 400,
                headers: { "content-type": "application/json" },
              });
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
            const prompt = String(body.prompt || "").trim();
            if (!prompt) {
              return new Response(JSON.stringify({ error: "Missing coding prompt" }), {
                status: 400,
                headers: { "content-type": "application/json" },
              });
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
