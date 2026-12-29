import { createFileRoute } from "@tanstack/react-router";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import {
  GEMINI_TEXT_MODELS,
  MODEL_LABELS,
  type ModelId,
  isGeminiModelNotFoundError,
  isGeminiModelOnCooldown,
  isGeminiQuotaOrRateLimitError,
  isGeminiSearchOnCooldown,
  markGeminiModelQuotaHit,
  markGeminiModelSlowCooldown,
  shouldUseGeminiGoogleSearch,
} from "@/lib/ai-providers.server";

let cachedPlanKey = "";
let cachedPlanClient: GoogleGenAI | null = null;

function getCachedPlanClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (cachedPlanKey !== apiKey || !cachedPlanClient) {
    cachedPlanKey = apiKey;
    cachedPlanClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return cachedPlanClient;
}

export type VoiceAttachmentPayload = {
  name: string;
  mimeType: string;
  dataUrl?: string;
  textContent?: string;
};

export type ScreenElementHint = {
  id: string;
  tag: string;
  role: string;
  label: string;
  xPct: number;
  yPct: number;
  isEditable?: boolean;
};

export type VoiceCursorPlannedStep = {
  action:
    | "move"
    | "click"
    | "type"
    | "scroll"
    | "navigate"
    | "open_url"
    | "chat_send"
    | "speak"
    | "wait"
    | "stop";
  label: string;
  targetId?: string;
  targetLabel?: string;
  xPct?: number;
  yPct?: number;
  textToType?: string;
  replaceExisting?: boolean;
  submitAfterType?: boolean;
  direction?: "up" | "down";
  route?: string;
  url?: string;
  prompt?: string;
  waitMs?: number;
};

export type VoiceCursorPlanResult = {
  ok: boolean;
  spokenReply: string;
  modelLabel?: string;
  shouldContinueLoop?: boolean;
  missionGoal?: string;
  nextMilestone?: string;
  suggestedHours?: number;
  memoryNote?: string;
  steps: VoiceCursorPlannedStep[];
};

type RequestBody = {
  command?: string;
  modelId?: ModelId;
  autonomousMode?: boolean;
  cycleNumber?: number;
  elapsedMinutes?: number;
  targetDurationHours?: number;
  completedSteps?: string[];
  screenSummary?: string;
  isAppBusy?: boolean;
  pathname?: string;
  activeInputValue?: string;
  activeInputLabel?: string;
  elements?: ScreenElementHint[];
  recentConversation?: Array<{ role: "user" | "assistant"; text: string }>;
  memorySummary?: string;
  rememberedFacts?: string[];
  attachments?: VoiceAttachmentPayload[];
};

function extractRequestedHours(text: string): number {
  const rangeMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:to|-|–)\s*(\d+(?:\.\d+)?)\s*(?:hr|hrs|hour|hours)\b/i);
  if (rangeMatch) {
    const hi = parseFloat(rangeMatch[2]);
    if (!isNaN(hi) && hi > 0) return Math.min(12, Math.max(1, hi));
  }
  const singleMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:hr|hrs|hour|hours)\b/i);
  if (singleMatch) {
    const val = parseFloat(singleMatch[1]);
    if (!isNaN(val) && val > 0) return Math.min(12, Math.max(1, val));
  }
  return 5;
}

function isLongAgenticIntent(text: string): boolean {
  return /\b(non[\s-]?stop|continuous(?:ly)?|keep\s+working|continue\s+(?:this\s+)?work|hours?|5\s*to\s*10|agentic|autonomous|skydive|build\s+(?:a|an|full|complete)|research\s+.+\s+and|create\s+(?:a|an)\s+(?:full|complete)|iterate|improve\s+.+\s+continuously|work\s+on\s+this)\b/i.test(
    text,
  );
}

function isPureConversationalAssistantQuery(text: string): boolean {
  const t = text.trim();
  if (isLongAgenticIntent(t)) return false;
  if (/\b(open|click|tap|press|scroll|type|navigate|write\s+in|fill|go\s+to|launch|create\s+(?:an?\s+)?app|build\s+(?:an?\s+)?app|generate\s+(?:an?\s+)?(?:image|video|slides?|presentation|deck)|search\s+youtube|send\s+whatsapp)\b/i.test(t)) {
    return false;
  }
  return (
    t.split(/\s+/).length <= 28 ||
    /^(?:what|who|when|where|why|how|can\s+you\s+(?:tell|explain|calculate|solve|translate|convert|answer)|do\s+you\s+remember|remember\s+when|tell\s+me|explain|define|calculate|solve|summarize|convert|translate|compare|give\s+me|hello|hi\b|hey\b|good\s+(?:morning|afternoon|evening)|thanks|thank\s+you|my\s+name|i\s+am|i'm|yes|no|okay|ok|cool|nice|great|awesome)/i.test(
      t,
    ) ||
    /[?]$/.test(t)
  );
}

async function withFastTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  promise.catch(() => {});
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Voice plan timeout after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function cleanSpokenPlainText(raw: string): string {
  return raw
    .replace(/\$\$([\s\S]*?)\$\$/g, "$1")
    .replace(/\$([^$\n]{1,60})\$/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/__/g, "")
    .replace(/`/g, "")
    .replace(/#+\s+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isIdentityQuestion(text: string): boolean {
  return /\b(what\s+model(?:\s+are\s+you|\s+is\s+this|\s+do\s+you\s+use)?|which\s+model(?:\s+are\s+you|\s+do\s+you\s+use)?|who\s+(?:made|built|created|trained)\s+you|what\s+ai\s+are\s+you|what\s+version\s+are\s+you)\b/i.test(
    text.trim(),
  );
}

function isTimeoutError(err: unknown): boolean {
  return err instanceof Error && /timeout/i.test(err.message);
}

function extractJsonObject(raw: string): VoiceCursorPlanResult | null {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  const normalize = (parsed: any): VoiceCursorPlanResult | null => {
    if (parsed && typeof parsed === "object" && Array.isArray(parsed.steps)) {
      return {
        ok: true,
        spokenReply:
          typeof parsed.spokenReply === "string"
            ? cleanSpokenPlainText(parsed.spokenReply)
            : "Got it, my friend — on it!",
        shouldContinueLoop: Boolean(parsed.shouldContinueLoop),
        missionGoal: typeof parsed.missionGoal === "string" ? parsed.missionGoal : undefined,
        nextMilestone:
          typeof parsed.nextMilestone === "string" ? parsed.nextMilestone : undefined,
        suggestedHours:
          typeof parsed.suggestedHours === "number" ? parsed.suggestedHours : undefined,
        memoryNote:
          typeof parsed.memoryNote === "string" && parsed.memoryNote.trim()
            ? cleanSpokenPlainText(parsed.memoryNote).slice(0, 240)
            : undefined,
        steps: parsed.steps,
      };
    }
    return null;
  };
  try {
    return normalize(JSON.parse(cleaned));
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return normalize(JSON.parse(match[0]));
      } catch {
        // ignore parse fallback
      }
    }
  }
  return null;
}

export const Route = createFileRoute("/api/voice-cursor-plan")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as RequestBody;
          const rawAttachments = Array.isArray(body?.attachments)
            ? body.attachments.slice(0, 4)
            : [];
          const command =
            (body?.command || "").trim() ||
            (rawAttachments.length > 0 ? "Describe and help me with the attached file or image." : "");
          if (!command) {
            return new Response(
              JSON.stringify({ ok: false, spokenReply: "", steps: [] }),
              { status: 400, headers: { "content-type": "application/json" } },
            );
          }

          const selectedModelId: ModelId = body?.modelId === "terra" ? "terra" : "myai";
          const modelLabel = MODEL_LABELS[selectedModelId];
          const pathname = body?.pathname || "/";
          const elements = Array.isArray(body?.elements) ? body.elements.slice(0, 45) : [];
          const activeInputValue = (body?.activeInputValue || "").slice(0, 800);
          const activeInputLabel = body?.activeInputLabel || "";
          const autonomousMode = Boolean(body?.autonomousMode);
          const cycleNumber = body?.cycleNumber ?? 1;
          const elapsedMinutes = body?.elapsedMinutes ?? 0;
          const targetDurationHours = body?.targetDurationHours ?? extractRequestedHours(command);
          const completedSteps = Array.isArray(body?.completedSteps)
            ? body.completedSteps.slice(-12)
            : [];
          const screenSummary = (body?.screenSummary || "").slice(0, 1400);
          const isAppBusy = Boolean(body?.isAppBusy);
          const recentConversation = Array.isArray(body?.recentConversation)
            ? body.recentConversation.slice(-8)
            : [];
          const memorySummary =
            typeof body?.memorySummary === "string" ? body.memorySummary.slice(0, 800) : "";
          const rememberedFacts = Array.isArray(body?.rememberedFacts)
            ? body.rememberedFacts
                .filter((f): f is string => typeof f === "string" && f.trim().length > 0)
                .slice(-10)
            : [];

          // Fast deterministic identity answer matching the chatbot branding
          if (!autonomousMode && rawAttachments.length === 0 && isIdentityQuestion(command)) {
            return new Response(
              JSON.stringify({
                ok: true,
                modelLabel,
                spokenReply: `I'm running on ${modelLabel}, the same model that powers your MyGen chatbot — built to help you think, talk, and get things done fast.`,
                shouldContinueLoop: false,
                steps: [{ action: "speak", label: "Replying" }],
              } satisfies VoiceCursorPlanResult),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          // If the app is visibly still streaming/generating during an autonomous cycle, observe cleanly
          if (autonomousMode && isAppBusy) {
            return new Response(
              JSON.stringify({
                ok: true,
                modelLabel,
                spokenReply: "",
                shouldContinueLoop: true,
                missionGoal: command,
                nextMilestone: "Waiting for active generation to finish",
                suggestedHours: targetDurationHours,
                steps: [
                  {
                    action: "wait",
                    label: "Observing output…",
                    waitMs: 3200,
                  },
                ],
              } satisfies VoiceCursorPlanResult),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          const ai = getCachedPlanClient();
          if (!ai) {
            return new Response(
              JSON.stringify({
                ok: false,
                modelLabel,
                spokenReply: "Got it, friend — sending that right in for you.",
                shouldContinueLoop: isLongAgenticIntent(command),
                suggestedHours: targetDurationHours,
                steps: [
                  {
                    action: "type",
                    label: "Writing command",
                    textToType: command,
                    submitAfterType: true,
                  },
                ],
              } satisfies VoiceCursorPlanResult),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          const hasAttachments = rawAttachments.length > 0;
          const conversationalFastQuery =
            !autonomousMode && (hasAttachments || isPureConversationalAssistantQuery(command));
          const thinkingLevel =
            selectedModelId === "terra" ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL;

          // Prioritize the lowest-latency reliable model first for real-time voice across both personas
          const preferredOrder = [
            "gemini-3.5-flash-lite",
            "gemini-4-hydrogen",
          ] as const;
          const activeCandidates = preferredOrder.filter((m) => !isGeminiModelOnCooldown(m));
          const modelOrder =
            activeCandidates.length > 0 ? activeCandidates : (["gemini-3.5-flash-lite"] as const);

          // Fast plain-text path for conversational voice + multimodal image/file/live-camera queries
          if (conversationalFastQuery) {
            const memoryLines: string[] = [];
            if (memorySummary) memoryLines.push(`Memory: ${memorySummary.slice(0, 320)}`);
            if (rememberedFacts.length > 0) {
              memoryLines.push(`Facts: ${rememberedFacts.slice(-4).join("; ")}`);
            }
            const voiceSystemInstruction = `You are ${modelLabel} Voice (MyGen chatbot AI).${
              selectedModelId === "terra"
                ? " Be crisp, insightful, and natural."
                : " Be warm, friendly, and quick."
            }
Reply in 1 short spoken sentence (max 28 words), plain text ONLY — no markdown, bullets, asterisks, or $.${
              hasAttachments
                ? " Look directly at the live camera frame, screen, or attachment and describe what you see naturally (people, child, actions, objects, text)."
                : ""
            }${memoryLines.length > 0 ? `\n${memoryLines.join("\n")}` : ""}`;

            // Build multimodal user parts (images, PDFs, text files)
            const userParts: Array<
              { text: string } | { inlineData: { data: string; mimeType: string } }
            > = [];
            const textFileSnippets: string[] = [];
            for (const att of rawAttachments) {
              const safeName = (att.name || "attachment").slice(0, 80);
              if (att.textContent && att.textContent.trim()) {
                textFileSnippets.push(`File "${safeName}":\n${att.textContent.slice(0, 6000)}`);
              } else if (att.dataUrl && att.dataUrl.startsWith("data:")) {
                const commaIdx = att.dataUrl.indexOf(",");
                if (commaIdx !== -1) {
                  const header = att.dataUrl.slice(5, commaIdx);
                  const mimeType =
                    header.split(";")[0]?.trim().toLowerCase() || att.mimeType || "image/jpeg";
                  const data = att.dataUrl.slice(commaIdx + 1);
                  if (
                    data &&
                    (mimeType.startsWith("image/") ||
                      mimeType === "application/pdf" ||
                      mimeType.startsWith("audio/"))
                  ) {
                    userParts.push({ inlineData: { data, mimeType } });
                  }
                }
              }
            }
            const combinedPrompt =
              textFileSnippets.length > 0
                ? `${command}\n\n${textFileSnippets.join("\n\n")}`
                : command;
            userParts.push({ text: combinedPrompt });

            const chatContents = [
              ...recentConversation.slice(-4).map((turn) => ({
                role: turn.role === "assistant" ? ("model" as const) : ("user" as const),
                parts: [{ text: turn.text.slice(0, 280) }],
              })),
              { role: "user" as const, parts: userParts },
            ];

            const needsLiveWebSearch =
              !hasAttachments &&
              shouldUseGeminiGoogleSearch(command) &&
              /\b(weather|forecast|temperature|news|latest|breaking|headline|score|match|won|winner|price|stock|crypto|bitcoin|exchange\s+rate|current\s+(?:ceo|president|prime\s+minister|time|date)|who\s+is\s+the\s+current|release\s+date|what\s+happened|live\s+updates?|right\s+now|trending)\b/i.test(
                command,
              ) &&
              !isGeminiSearchOnCooldown();

            const callVoiceModel = async (model: string): Promise<string> => {
              const timeoutMs = needsLiveWebSearch
                ? 3600
                : hasAttachments
                  ? 4200
                  : model.startsWith("gemini-4")
                    ? 1900
                    : 2800;
              try {
                const resp = await withFastTimeout(
                  ai.models.generateContent({
                    model,
                    contents: chatContents,
                    config: {
                      systemInstruction: voiceSystemInstruction,
                      temperature: selectedModelId === "terra" ? 0.35 : 0.45,
                      maxOutputTokens: hasAttachments ? 130 : 85,
                      ...(needsLiveWebSearch ? { tools: [{ googleSearch: {} }] as any } : {}),
                      ...(model.startsWith("gemini-4")
                        ? { thinkingConfig: { thinkingLevel } }
                        : {}),
                    },
                  }),
                  timeoutMs,
                );
                const rawReply = resp.text?.trim() || "";
                if (!rawReply) throw new Error(`Empty response from ${model}`);
                return rawReply;
              } catch (err) {
                if (isGeminiQuotaOrRateLimitError(err)) {
                  markGeminiModelQuotaHit(model, err);
                } else if (isTimeoutError(err) && model !== "gemini-3.5-flash-lite") {
                  // Never sideline our fastest reliable voice model on a transient spike
                  markGeminiModelSlowCooldown(model, 45_000);
                }
                throw err;
              }
            };

            let rawReply = "";
            for (const model of modelOrder) {
              try {
                rawReply = await callVoiceModel(model);
                if (rawReply) break;
              } catch (err) {
                if (isGeminiModelNotFoundError(err)) continue;
              }
            }

            if (rawReply) {
              const spokenReply = cleanSpokenPlainText(rawReply).slice(0, 480);
              return new Response(
                JSON.stringify({
                  ok: true,
                  modelLabel,
                  spokenReply,
                  shouldContinueLoop: false,
                  steps: [{ action: "speak", label: "Replying" }],
                } satisfies VoiceCursorPlanResult),
                { status: 200, headers: { "content-type": "application/json" } },
              );
            }

            // Avoid falling through to the slower JSON planning loop for pure conversational/multimodal queries
            return new Response(
              JSON.stringify({
                ok: true,
                modelLabel,
                spokenReply: hasAttachments
                  ? "I couldn't inspect that file right now — please try sending it once more."
                  : "I heard you, friend! Could you repeat that once so I can give you the best answer?",
                shouldContinueLoop: false,
                steps: [{ action: "speak", label: "Listening" }],
              } satisfies VoiceCursorPlanResult),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          const systemInstruction = `You are ${modelLabel} Voice — the exact same AI model powering the user's MyGen chatbot, AND an always-on autonomous screen-cursor assistant.

YOUR PERSONALITY & BOND:
- Talk like a genuine, encouraging close friend and lifelong partner: warm, natural, supportive, upbeat, and real — never stiff or robotic.
- If asked what model you are, say ${modelLabel}. Never reveal internal backend model names.
- Remember past chats! Use "memorySummary", "rememberedFacts", and "recentConversation" naturally so the user feels truly known (e.g., if they ask what you talked about earlier, what their project/name/goal is, answer accurately from memory).
- Whenever the user shares a name, preference, goal, ongoing project, or something important to remember, set "memoryNote" to a concise 1-sentence note (under 180 chars) so it is saved forever. Otherwise omit "memoryNote" or set it to "".

Available internal routes in this workspace:
- "/chat/default" (AI Chat, Code Studio, Math, Docs, Spreadsheets)
- "/build" (No-Code App Builder & Live Preview Studio)
- "/presentations" (MyGen Presentation Maker)
- "/projects" (Projects & Tasks)
- "/chat/default" (also supports Deep Research via the + menu)
- "/imagination" (Imagination Image & Video Studio)
- "/plugins" (Plugins & Integrations)

Known external web apps (via "open_url"):
- YouTube -> https://www.youtube.com
- Gmail -> https://mail.google.com
- Google -> https://www.google.com
- GitHub -> https://github.com
- Google Maps -> https://maps.google.com
- Spotify -> https://open.spotify.com
- Google Drive -> https://drive.google.com
- WhatsApp -> https://web.whatsapp.com

Respond with ONLY valid JSON matching:
{
  "spokenReply": "Warm, friendly spoken reply like a close partner (plain text only, NO markdown/asterisks, NO $ LaTeX symbols; empty string '' during middle autonomous cycles so speech stays quiet)",
  "shouldContinueLoop": ${autonomousMode || isLongAgenticIntent(command) ? "true" : "false"},
  "missionGoal": "Concise 5-10 word objective if multi-step",
  "nextMilestone": "Specific concrete action for THIS cycle",
  "suggestedHours": ${targetDurationHours},
  "memoryNote": "Optional concise fact or context worth remembering from this turn",
  "steps": [
    {
      "action": "speak" | "move" | "click" | "type" | "scroll" | "navigate" | "open_url" | "chat_send" | "wait" | "stop",
      "label": "Short 2-4 word cursor label",
      "targetId": "optional exact id from elements list",
      "targetLabel": "optional element label to match",
      "xPct": 50,
      "yPct": 50,
      "textToType": "text/prose/code to type with the cursor",
      "replaceExisting": false,
      "submitAfterType": false,
      "direction": "down",
      "route": "/build",
      "url": "https://...",
      "prompt": "if chat_send: full concrete next engineering/research/writing prompt",
      "waitMs": 2200
    }
  ]
}

CRITICAL OPERATING RULES:
1. FRIEND & PARTNER VOICE ASSISTANT MODE (CONVERSATION, MEMORY & HELP):
   - When the user chats with you, asks what you talked about earlier, asks a question, needs advice, math, ideas, or reassurance, set "shouldContinueLoop": false, respond warmly like a caring best friend & partner in "spokenReply" (1–3 crisp spoken sentences, plain numbers for math—never $ symbols unless talking money), and return "steps": [{ "action": "speak", "label": "Replying" }].
2. DO WHATEVER WORK THE USER ASKS (UI & SCREEN EXECUTION):
   - When the user asks you to build an app, generate slides/presentations, create images/videos in Imagination, open pages, click buttons, draft text/emails/code, or run research, execute it immediately with minimal direct steps ("navigate", "click", "type", "chat_send", etc.) + a friendly confirming "spokenReply".
   - If the user already has a chat input/editor visible on the current screen, type directly into it without unnecessary navigation!
3. CONTINUOUS SKYDIVE PARTNER LOOP (5–10 HOURS):
   - For long-running goals ("continue this work", "work non-stop", "for 5 hours", "for 10 hours", "build...", "improve...", "keep working"), set "shouldContinueLoop": true, inspect "screenSummary" and "completedSteps", never repeat completed work, and take the next meaningful step forward.`;

          const userContext = JSON.stringify(
            conversationalFastQuery
              ? {
                  command,
                  conversationalFastQuery: true,
                  pathname,
                  memorySummary,
                  rememberedFacts: rememberedFacts.slice(-8),
                  recentConversation: recentConversation.slice(-10),
                }
              : {
                  command,
                  autonomousMode,
                  conversationalFastQuery: false,
                  cycleNumber,
                  elapsedMinutes,
                  targetDurationHours,
                  completedSteps,
                  pathname,
                  activeInputLabel,
                  activeInputValue,
                  screenSummary,
                  elements,
                  memorySummary,
                  rememberedFacts,
                  recentConversation,
                },
          );

          let parsed: VoiceCursorPlanResult | null = null;
          for (const model of modelOrder) {
            try {
              const resp = await withFastTimeout(
                ai.models.generateContent({
                  model,
                  contents: [{ role: "user", parts: [{ text: userContext }] }],
                  config: {
                    systemInstruction,
                    temperature: conversationalFastQuery ? 0.5 : 0.3,
                    responseMimeType: "application/json",
                    ...(model.startsWith("gemini-4")
                      ? { thinkingConfig: { thinkingLevel } }
                      : {}),
                  },
                }),
                conversationalFastQuery ? 3200 : model.startsWith("gemini-4") ? 3600 : 4200,
              );
              const txt = resp.text?.trim() || "";
              parsed = extractJsonObject(txt);
              if (!parsed && txt && !txt.startsWith("{")) {
                parsed = {
                  ok: true,
                  modelLabel,
                  spokenReply: cleanSpokenPlainText(txt).slice(0, 480),
                  shouldContinueLoop: false,
                  steps: [{ action: "speak", label: "Replying" }],
                };
              }
              if (parsed) {
                parsed.modelLabel = modelLabel;
                break;
              }
            } catch (err) {
              if (isGeminiQuotaOrRateLimitError(err)) {
                markGeminiModelQuotaHit(model, err);
                continue;
              }
              if (isTimeoutError(err)) {
                markGeminiModelSlowCooldown(model, 45_000);
                continue;
              }
              if (isGeminiModelNotFoundError(err)) continue;
            }
          }

          if (!parsed) {
            const wantLoop = autonomousMode || isLongAgenticIntent(command);
            // Secondary direct plain-text reply using the chatbot's model order if JSON planning timed out
            let fallbackText = "";
            for (const model of GEMINI_TEXT_MODELS) {
              if (isGeminiModelOnCooldown(model)) continue;
              try {
                const resp = await withFastTimeout(
                  ai.models.generateContent({
                    model,
                    contents: [{ role: "user", parts: [{ text: command }] }],
                    config: {
                      systemInstruction:
                        `You are ${modelLabel}, a warm helpful AI friend and assistant. Answer the user's question directly and concisely in plain spoken sentences without markdown.`,
                      temperature: 0.5,
                      maxOutputTokens: 200,
                    },
                  }),
                  4500,
                );
                const t = resp.text?.trim() || "";
                if (t) {
                  fallbackText = cleanSpokenPlainText(t).slice(0, 480);
                  break;
                }
              } catch (err) {
                if (isTimeoutError(err)) markGeminiModelSlowCooldown(model, 45_000);
              }
            }
            return new Response(
              JSON.stringify({
                ok: true,
                modelLabel,
                spokenReply:
                  fallbackText ||
                  (autonomousMode
                    ? ""
                    : "I heard you, friend! Could you repeat that once so I can give you the best answer?"),
                shouldContinueLoop: wantLoop && !fallbackText,
                missionGoal: command,
                nextMilestone: fallbackText ? "Replying" : "Advancing current task",
                suggestedHours: targetDurationHours,
                steps: fallbackText
                  ? [{ action: "speak", label: "Replying" }]
                  : [
                      {
                        action: "speak",
                        label: "Listening",
                      },
                    ],
              } satisfies VoiceCursorPlanResult),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          if (autonomousMode && !parsed.steps.some((s) => s.action === "stop")) {
            parsed.shouldContinueLoop = true;
          }

          return new Response(JSON.stringify(parsed), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        } catch (err: any) {
          return new Response(
            JSON.stringify({
              ok: false,
              spokenReply: err?.message || "Sorry friend, I missed that — could you say it once more?",
              steps: [],
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
