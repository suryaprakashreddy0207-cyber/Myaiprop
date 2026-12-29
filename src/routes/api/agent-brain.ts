import { createFileRoute } from "@tanstack/react-router";
import { GoogleGenAI } from "@google/genai";
import {
  parseFreefallProgram,
  sanitizeMathResponse,
  type AgentBrainExecutionPlan,
} from "@/lib/freefall-brain";

type AgentBrainRequest = {
  prompt: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  clarifyingAnswers?: Array<{ question: string; answer: string }>;
  deviceTarget?: "mobile" | "laptop";
  screenContext?: string;
  skipQuestions?: boolean;
};

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  promise.catch(() => {});
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function safeExtractJsonObject(raw: string): Record<string, any> | null {
  const cleaned = raw.trim();
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : cleaned).trim();
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
}

function evaluateBasicMath(prompt: string): string | null {
  const cleaned = prompt
    .toLowerCase()
    .replace(/\bplus\b/g, "+")
    .replace(/\bminus\b/g, "-")
    .replace(/\b(?:times|multiplied\s+by|x)\b/g, "*")
    .replace(/\bdivided\s+by\b/g, "/");
  const exprMatch = cleaned.match(/(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)/);
  if (!exprMatch) return null;
  const a = Number(exprMatch[1]);
  const op = exprMatch[2];
  const b = Number(exprMatch[3]);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  let result = 0;
  if (op === "+") result = a + b;
  else if (op === "-") result = a - b;
  else if (op === "*") result = a * b;
  else if (op === "/") {
    if (b === 0) return "Cannot divide by 0.";
    result = Number((a / b).toFixed(6));
  }
  return `Step 1: Identify the numbers ${a} and ${b} with operator '${op}'.\nStep 2: ${a} ${op} ${b} = ${result}.`;
}

function buildFallbackPlan(prompt: string): AgentBrainExecutionPlan {
  const lower = prompt.toLowerCase().trim();

  // Direct math answer
  const mathSolvedText = evaluateBasicMath(prompt);
  if (mathSolvedText) {
    const clean = sanitizeMathResponse(mathSolvedText, prompt);
    return {
      status: "ready",
      brainName: "MyJenka Brain · Freefall",
      engine: "freefall",
      modelUsed: "gemini-helium",
      activated: true,
      riskLevel: 0,
      decider: { addressedToAgent: true, target: "math", stepDone: true, risk: 0, needsReplan: false },
      summary: clean,
      spokenReply: clean.split("\n").pop() || clean,
      freefallProgram: [`say "${clean.replace(/"/g, "'")}"`, `done "Solved"`],
      parsedCommands: parseFreefallProgram([`say "${clean.replace(/"/g, "'")}"`]),
    };
  }

  // Navigation intents
  let navigateTo: "/build" | "/chat" | "/projects" | "/presentations" | "/imagination" | undefined;
  if (/\b(imagination|video\s*(?:creator|generator)|image\s*(?:creator|generator))\b/i.test(lower)) {
    navigateTo = "/imagination";
  } else if (/\b(no[\s-]?code|builder|build\s+app)\b/i.test(lower)) {
    navigateTo = "/build";
  } else if (/\b(ai\s*chat|open\s+chat|research)\b/i.test(lower)) {
    navigateTo = "/chat";
  } else if (/\b(presentations?|slides?)\b/i.test(lower)) {
    navigateTo = "/presentations";
  } else if (/\b(projects?)\b/i.test(lower)) {
    navigateTo = "/projects";
  }

  if (navigateTo) {
    const reply = `Opening ${navigateTo.replace("/", "")} for you right now.`;
    return {
      status: "ready",
      brainName: "MyJenka Brain · Freefall",
      engine: "freefall",
      modelUsed: "gemini-helium",
      activated: true,
      riskLevel: 1,
      decider: { addressedToAgent: true, target: navigateTo, stepDone: true, risk: 1, needsReplan: false },
      summary: reply,
      spokenReply: reply,
      navigateTo,
      freefallProgram: [`open "${navigateTo}"`, `say "${reply}"`, `done "Navigated"`],
      parsedCommands: parseFreefallProgram([`open "${navigateTo}"`, `say "${reply}"`]),
    };
  }

  // Greetings & conversational prompts
  if (/^(?:hi|hello|hey|good\s+(?:morning|afternoon|evening)|how\s+are\s+you|who\s+are\s+you)\b/i.test(lower)) {
    const reply =
      "Hello! Freefall and MyJenka Brain are active and listening. Tell me what you want to build, open, calculate, or automate.";
    return {
      status: "ready",
      brainName: "MyJenka Brain · Freefall",
      engine: "freefall",
      modelUsed: "gemini-helium",
      activated: true,
      riskLevel: 0,
      decider: { addressedToAgent: true, target: "voice", stepDone: true, risk: 0, needsReplan: false },
      summary: reply,
      spokenReply: reply,
      freefallProgram: [`say "${reply}"`, `done "Ready"`],
      parsedCommands: parseFreefallProgram([`say "${reply}"`]),
    };
  }

  const isVague =
    prompt.trim().split(/\s+/).length <= 3 &&
    /\b(do|help|fix|make|build|automate|start|create|run|work|something|task|app)\b/i.test(lower) &&
    !/\b(time|date|hello|hi|hey|open\s+\w+)\b/i.test(lower);

  if (isVague) {
    return {
      status: "needs_clarification",
      brainName: "MyJenka Brain · Freefall",
      engine: "freefall",
      modelUsed: "gemini-helium",
      activated: true,
      riskLevel: 1,
      decider: {
        addressedToAgent: true,
        target: null,
        stepDone: false,
        risk: 1,
        needsReplan: true,
      },
      doubtSummary: "Before executing with Freefall, please clarify a couple of quick details so I do exactly what you want.",
      questions: [
        {
          id: "q-goal",
          question: "Where should the Freefall + MyJenka agent execute this task?",
          reason: "Target environment clarifies whether to build an app, write code, or control the screen.",
          options: [
            "Build it inside No-Code Platform",
            "Write & run code right here",
            "Open Imagination Video & Image Studio",
          ],
          allowCustom: true,
        },
        {
          id: "q-confirm",
          question: "How would you like the agent to proceed with mutating steps?",
          reason: "Freefall safety gate confirms preference for clicks, edits, or launches.",
          options: [
            "Ask me before clicking/launching",
            "Execute automatically step by step",
          ],
          allowCustom: true,
        },
      ],
      summary: "I have a quick question before starting this task so the result matches your exact goal.",
      spokenReply: "I have a couple of quick questions before I start. Please choose an option.",
      freefallProgram: ['say "I have a couple of quick questions before I start."'],
      parsedCommands: parseFreefallProgram(['say "I have a couple of quick questions before I start."']),
    };
  }

  const mathSolved = sanitizeMathResponse(
    `MyJenka Brain processed your request: "${prompt.slice(0, 120)}".`,
    prompt,
  );
  const program = [`say "${mathSolved}"`, `task add "${prompt.slice(0, 80).replace(/"/g, "'")}"`, `done "Ready"`];
  return {
    status: "ready",
    brainName: "MyJenka Brain · Freefall",
    engine: "freefall",
    modelUsed: "gemini-helium",
    activated: true,
    riskLevel: 1,
    decider: {
      addressedToAgent: true,
      target: "workspace",
      stepDone: true,
      risk: 1,
      needsReplan: false,
    },
    summary: mathSolved,
    spokenReply: mathSolved,
    taskTitle: prompt.slice(0, 80),
    freefallProgram: program,
    parsedCommands: parseFreefallProgram(program),
  };
}

export const Route = createFileRoute("/api/agent-brain")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as AgentBrainRequest;
          const prompt = (body?.prompt || "").trim();
          if (!prompt) {
            return new Response(
              JSON.stringify({ error: "Missing prompt" }),
              { status: 400, headers: { "content-type": "application/json" } },
            );
          }

          const apiKey = process.env.GEMINI_API_KEY?.trim();
          if (!apiKey) {
            return new Response(
              JSON.stringify(buildFallbackPlan(prompt)),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          const ai = new GoogleGenAI({
            apiKey,
            httpOptions: { headers: { "User-Agent": "aistudio-build" } },
          });

          const clarifyingSection =
            body.clarifyingAnswers && body.clarifyingAnswers.length > 0
              ? `\nUser's Clarifying Answers:\n${body.clarifyingAnswers
                  .map((a, idx) => `${idx + 1}. Q: ${a.question}\n   A: ${a.answer}`)
                  .join("\n")}`
              : "";

          const historyText =
            body.history && body.history.length > 0
              ? `\nRecent Conversation:\n${body.history
                  .slice(-6)
                  .map((h) => `${h.role.toUpperCase()}: ${h.content}`)
                  .join("\n")}`
              : "";

          const systemInstruction = `You are "MyJenka Brain" connected to the "Freefall" autonomous agent protocol (/agent).
You control tasks, screen actions, coding, math reasoning, app building, and natural voice responses.

CRITICAL BEHAVIOR RULES:
1. ALWAYS REPLY DIRECTLY & FAST:
   - Provide a clear, helpful answer in "summary" AND a warm, natural 1-2 sentence spoken response in "spokenReply" for ElevenLabs voice playback.
2. CLARIFY ONLY WHEN GENUINELY AMBIGUOUS:
   - Unless skipQuestions is true OR clarifyingAnswers were already given, only set "status": "needs_clarification" if the user's request is truly ambiguous. For greetings, questions, math, code requests, or explicit instructions, set "status": "ready" and answer immediately!
3. MATH & NUMBERS RULE:
   - For mathematical questions, explain step-by-step using PLAIN NUMBERS ONLY. NEVER insert currency symbols like "$" or word "dollars" unless the user explicitly asked in currency/dollars.
4. FREEFALL LINE COMMAND GRAMMAR:
   - Populate "freefallProgram" with concise verbs: say "...", open "...", click "...", type "...", press "...", scroll "...", wait MS, task add "...", note "...", done "..."
5. NAVIGATION:
   - Use "/imagination" for video or image generation, "/build" for no-code app building, "/chat" for AI Chat and Deep Research, "/projects" for projects, "/presentations" for slides.

Return ONLY valid JSON matching this schema:
{
  "status": "needs_clarification" | "ready",
  "riskLevel": 0 | 1 | 2 | 3 | 4,
  "decider": {
    "addressedToAgent": true,
    "target": string | null,
    "stepDone": boolean,
    "risk": 0 | 1 | 2 | 3 | 4,
    "needsReplan": boolean
  },
  "doubtSummary": string,
  "questions": [
    {
      "id": string,
      "question": string,
      "reason": string,
      "options": [string, string],
      "allowCustom": true
    }
  ],
  "summary": string,
  "spokenReply": string,
  "freefallProgram": [string],
  "navigateTo": "/build" | "/chat" | "/projects" | "/presentations" | "/imagination" | null,
  "openUrl": string | null,
  "typeTarget": string | null,
  "typeText": string | null,
  "clickTarget": string | null,
  "taskTitle": string | null,
  "codeSnippet": {
    "filename": string,
    "language": string,
    "code": string
  } | null
}`;

          const fullInput = `Device target: ${body.deviceTarget || "laptop"}
Skip questions: ${Boolean(body.skipQuestions)}
${body.screenContext ? `Visible screen summary: ${body.screenContext.slice(0, 600)}` : ""}
${historyText}
${clarifyingSection}

USER TASK: ${prompt}`;

          let rawText = "";
          let modelUsed = "gemini-3.5-flash-lite";

          // Fast low-latency models first with tight per-call timeouts
          const candidates: Array<{ model: string; thinking: "low" | "minimal" }> = [
            { model: "gemini-3.5-flash-lite", thinking: "minimal" },
            { model: "gemini-helium", thinking: "low" },
          ];

          for (const candidate of candidates) {
            modelUsed = candidate.model;
            try {
              const interaction = await withTimeout(
                ai.interactions.create({
                  model: candidate.model,
                  input: fullInput,
                  system_instruction: systemInstruction,
                  generation_config: {
                    thinking_level: candidate.thinking,
                  },
                  response_format: {
                    type: "text",
                    mime_type: "application/json",
                  },
                  store: false,
                }),
                9500,
              );
              const textOutput = (interaction.output_text || "").trim();
              if (textOutput) {
                rawText = textOutput;
                break;
              }
            } catch {
              try {
                const res = await withTimeout(
                  ai.models.generateContent({
                    model: candidate.model,
                    contents: `${systemInstruction}\n\n${fullInput}`,
                    config: {
                      responseMimeType: "application/json",
                    },
                  }),
                  7500,
                );
                if (res.text && res.text.trim()) {
                  rawText = res.text.trim();
                  break;
                }
              } catch {
                continue;
              }
            }
          }

          const parsed = rawText ? safeExtractJsonObject(rawText) : null;
          if (!parsed) {
            return new Response(
              JSON.stringify(buildFallbackPlan(prompt)),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          const hasClarified = Boolean(
            body.skipQuestions || (body.clarifyingAnswers && body.clarifyingAnswers.length > 0),
          );
          const rawStatus =
            !hasClarified && parsed.status === "needs_clarification" && Array.isArray(parsed.questions) && parsed.questions.length > 0
              ? "needs_clarification"
              : "ready";

          const cleanSummary = sanitizeMathResponse(
            String(parsed.summary || parsed.doubtSummary || "Task processed by MyJenka Brain."),
            prompt,
          );
          const cleanSpoken = sanitizeMathResponse(
            String(parsed.spokenReply || cleanSummary).slice(0, 320),
            prompt,
          );

          const programLines: string[] = Array.isArray(parsed.freefallProgram)
            ? parsed.freefallProgram.map((l: unknown) => String(l))
            : [`say "${cleanSpoken.replace(/"/g, "'")}"`];

          const risk = ([0, 1, 2, 3, 4].includes(Number(parsed.riskLevel))
            ? Number(parsed.riskLevel)
            : 1) as 0 | 1 | 2 | 3 | 4;

          const plan: AgentBrainExecutionPlan = {
            status: rawStatus,
            brainName: "MyJenka Brain · Freefall",
            engine: "freefall",
            modelUsed,
            activated: true,
            riskLevel: risk,
            decider: {
              addressedToAgent: Boolean(parsed.decider?.addressedToAgent ?? true),
              target: parsed.decider?.target ?? null,
              stepDone: Boolean(parsed.decider?.stepDone ?? rawStatus === "ready"),
              risk,
              needsReplan: Boolean(parsed.decider?.needsReplan ?? false),
            },
            doubtSummary: parsed.doubtSummary ? String(parsed.doubtSummary) : undefined,
            questions:
              rawStatus === "needs_clarification" && Array.isArray(parsed.questions)
                ? parsed.questions.slice(0, 4).map((q: any, i: number) => ({
                    id: String(q.id || `q-${i + 1}`),
                    question: String(q.question || "Please clarify your preference:"),
                    reason: q.reason ? String(q.reason) : undefined,
                    options: Array.isArray(q.options) && q.options.length > 0
                      ? q.options.map((o: unknown) => String(o)).slice(0, 5)
                      : ["Proceed as suggested", "Customize details"],
                    allowCustom: true,
                  }))
                : undefined,
            summary: cleanSummary,
            spokenReply: cleanSpoken,
            freefallProgram: programLines,
            parsedCommands: parseFreefallProgram(programLines),
            navigateTo: parsed.navigateTo || undefined,
            openUrl: parsed.openUrl || undefined,
            typeTarget: parsed.typeTarget || undefined,
            typeText: parsed.typeText || undefined,
            clickTarget: parsed.clickTarget || undefined,
            taskTitle: parsed.taskTitle || undefined,
            codeSnippet: parsed.codeSnippet?.code
              ? {
                  filename: String(parsed.codeSnippet.filename || "agent_task.ts"),
                  language: String(parsed.codeSnippet.language || "typescript"),
                  code: String(parsed.codeSnippet.code),
                }
              : undefined,
          };

          return new Response(JSON.stringify(plan), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        } catch (err: any) {
          return new Response(
            JSON.stringify({
              error: err?.message || "Agent brain error",
            }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
