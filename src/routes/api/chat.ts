import { createFileRoute } from "@tanstack/react-router";
import { ThinkingLevel } from "@google/genai";
import {
  GEMINI_TEXT_MODELS,
  getGeminiClient,
  generateImageDetailed,
  editImageDetailed,
  generateEditorialSlideSvg,
  isGeminiQuotaOrRateLimitError,
  isGeminiTransientError,
  isGeminiModelOnCooldown,
  isGeminiTextOnCooldown,
  isGeminiSearchOnCooldown,
  markGeminiModelQuotaHit,
  markGeminiSearchQuotaHit,
  clearGeminiTextCooldown,
  shouldUseGeminiGoogleSearch,
  formatGeminiQuotaErrorMessage,
  hasExternalTextProviderConfigured,
} from "@/lib/ai-providers.server";
import {
  extractCodebaseStateFromHistory,
  buildCodingSystemPrompt,
  applyIncrementalPatches,
} from "@/lib/ai-coding-config.server";
import {
  detectElectionQuery,
  searchYouTubeMedia,
  fetchGoogleWebImages,
  fetchLiveWebGrounding,
  WebImageResult,
} from "@/lib/live-search";
import { generateDomainPreviewHtml } from "@/lib/builder-templates.server";
import { publishHtmlToRegistry } from "@/lib/published-registry.server";
import { classifyCodingIntent, wantsExplicitStaticLiveUrl } from "@/lib/code-workflow";
import { extractUrlsFromPrompt, fetchUrlsContext } from "@/lib/url-reader.server";

type Attachment = {
  dataUrl: string;
  name?: string;
  mime?: string;
  kind?: "image" | "video" | "folder";
  isVideo?: boolean;
  durationSec?: number;
  keyframes?: Array<{ timestampSec: number; dataUrl: string }>;
  folderMeta?: {
    folderName: string;
    fileCount: number;
    includedFiles: number;
    tree: string;
    digest: string;
  };
};

type Msg = {
  role: string;
  content?: string;
};

type Body = {
  threadId?: string;
  userId?: string;
  model?: string;
  imageMode?: boolean;
  isImageEdit?: boolean;
  originalImageUrl?: string;
  aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3" | "3:4";
  imageStyle?: string;
  imageModel?: string;
  imageSize?: "1K" | "2K" | "4K";
  trainedStyleProfile?: any;
  deepResearchMode?: boolean;
  isRetry?: boolean;
  attachment?: Attachment;
  attachments?: Attachment[];
  folderContext?: string;
  messages?: { role: "user" | "assistant"; content: string; image_url?: string | null; images?: string[] }[];
  memoryContext?: string;
  aiSettings?: {
    provider?: string;
    customApiKey?: string;
    disableGemini?: boolean;
  };
};

async function callCustomAIProvider(params: {
  provider: string;
  apiKey: string;
  system: string;
  messages: { role: string; content: string }[];
}): Promise<string | null> {
  const { provider, apiKey, system, messages } = params;
  if (!apiKey || !apiKey.trim()) return null;

  try {
    if (provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey.trim(),
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 4096,
          system,
          messages: messages.map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          })),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.content?.[0]?.text || null;
      }
    } else {
      // OpenAI, DeepSeek, Groq all use OpenAI standard format
      let url = "https://api.openai.com/v1/chat/completions";
      let model = "gpt-4o";

      if (provider === "deepseek") {
        url = "https://api.deepseek.com/chat/completions";
        model = "deepseek-chat";
      } else if (provider === "groq") {
        url = "https://api.groq.com/openai/v1/chat/completions";
        model = "llama-3.3-70b-versatile";
      }

      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            ...(system ? [{ role: "system", content: system }] : []),
            ...messages.map((m) => ({
              role: m.role === "assistant" ? "assistant" : "user",
              content: m.content,
            })),
          ],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        return data.choices?.[0]?.message?.content || null;
      }
    }
  } catch (err) {
    console.warn("Custom AI provider call notice:", err);
  }
  return null;
}

const ALLOWED_INLINE_MIME_PREFIXES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-msvideo",
  "video/3gpp",
  "video/mpeg",
  "audio/webm",
  "audio/mp3",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/mp4",
  "application/pdf",
  "text/csv",
];

function normalizeSupportedMime(rawMime: string): string | null {
  const clean = (rawMime || "").split(";")[0].trim().toLowerCase();
  if (!clean) return "image/jpeg";
  if (
    clean.includes("svg") ||
    clean.includes("html") ||
    clean.includes("xml") ||
    clean === "inode/directory" ||
    clean === "text/plain"
  ) {
    return null;
  }
  if (clean === "video/x-matroska") return "video/webm";
  if (clean === "video/x-m4v") return "video/mp4";
  if (ALLOWED_INLINE_MIME_PREFIXES.includes(clean)) {
    return clean === "image/jpg" ? "image/jpeg" : clean;
  }
  return null;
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

function extractGeminiResponseText(res: any): string {
  if (!res) return "";
  try {
    const direct = typeof res.text === "function" ? res.text() : res.text;
    if (typeof direct === "string" && direct.trim()) {
      return direct.trim();
    }
  } catch {
    // Fallback to candidate parts extraction
  }
  const parts = res?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    const joined = parts
      .map((p: any) => (typeof p?.text === "string" ? p.text : ""))
      .filter(Boolean)
      .join("\n")
      .trim();
    if (joined) return joined;
  }
  return "";
}

function buildTextOnlyContents(contents: any[]) {
  return (contents || []).map((turn) => {
    const textParts = (turn?.parts || []).filter((p: any) => typeof p?.text === "string" && p.text.trim());
    return {
      role: turn?.role || "user",
      parts: textParts.length > 0 ? textParts : [{ text: "Please proceed." }],
    };
  });
}

async function extractInlineImagePart(att: Attachment) {
  if (!att?.dataUrl || typeof att.dataUrl !== "string") return null;
  let b64 = "";
  let rawMime = att.mime || "image/jpeg";
  if (att.dataUrl.startsWith("data:")) {
    const match = att.dataUrl.match(/^data:([^;,]+)(?:;[^,]*)?,(.+)$/s);
    if (!match) return null;
    rawMime = match[1] || rawMime;
    const isBase64 = /^data:[^,]*;base64,/i.test(att.dataUrl);
    b64 = isBase64 ? match[2] : Buffer.from(decodeURIComponent(match[2]), "utf-8").toString("base64");
  } else if (att.dataUrl.startsWith("http://") || att.dataUrl.startsWith("https://")) {
    try {
      const res = await fetch(att.dataUrl, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;
      rawMime = res.headers.get("content-type") || rawMime;
      const ab = await res.arrayBuffer();
      if (ab.byteLength > 10 * 1024 * 1024) return null;
      b64 = Buffer.from(ab).toString("base64");
    } catch {
      return null;
    }
  } else {
    // Skip relative paths (/api/image-proxy...) or malformed non-base64 strings
    return null;
  }

  const mime = normalizeSupportedMime(rawMime);
  if (!mime) return null;

  b64 = b64.replace(/\s+/g, "");
  if (!b64 || b64.length > 14_000_000) return null;
  return {
    inlineData: {
      data: b64,
      mimeType: mime,
    },
  };
}

/** Build robust, strictly alternating multiturn conversation turns */
async function buildSanitizedMultiturnContents(
  rawMessages: { role: string; content?: string }[] | undefined,
  finalUserPrompt: string,
  attachments?: Attachment[],
  options?: { includeFullVideoInline?: boolean },
) {
  const resolvedMediaParts: any[] = [];
  if (attachments && attachments.length > 0) {
    const includeFullVideoInline = options?.includeFullVideoInline !== false;
    for (const att of attachments) {
      if (
        !att ||
        att.kind === "folder" ||
        att.mime === "inode/directory" ||
        att.dataUrl?.startsWith("folder://")
      ) {
        continue;
      }

      const isVideoAtt =
        Boolean(att.isVideo) ||
        att.kind === "video" ||
        Boolean(att.mime?.startsWith("video/")) ||
        (Array.isArray(att.keyframes) && att.keyframes.length > 0);

      if (isVideoAtt) {
        const durLabel = att.durationSec ? ` (${att.durationSec}s)` : "";
        resolvedMediaParts.push({
          text: `[Attached Video: ${att.name || "video"}${durLabel} — chronological visual keyframes follow]`,
        });

        const frames = Array.isArray(att.keyframes) ? att.keyframes.slice(0, 6) : [];
        for (const kf of frames) {
          if (!kf?.dataUrl) continue;
          const kfPart = await extractInlineImagePart({
            dataUrl: kf.dataUrl,
            mime: "image/jpeg",
            name: `frame-${kf.timestampSec ?? 0}s.jpg`,
          });
          if (kfPart) {
            resolvedMediaParts.push({ text: `[Frame at ${kf.timestampSec ?? 0}s]` });
            resolvedMediaParts.push(kfPart);
          }
        }

        if (includeFullVideoInline && att.dataUrl?.startsWith("data:video/")) {
          const commaIdx = att.dataUrl.indexOf(",");
          const b64Len = commaIdx >= 0 ? att.dataUrl.length - commaIdx - 1 : 0;
          if (b64Len > 0 && b64Len <= 8_000_000) {
            const vidPart = await extractInlineImagePart(att);
            if (vidPart) {
              resolvedMediaParts.push(vidPart);
            }
          }
        } else if (att.dataUrl?.startsWith("data:image/") && frames.length === 0) {
          // Fallback poster frame if no keyframes array was supplied
          const posterPart = await extractInlineImagePart({
            dataUrl: att.dataUrl,
            mime: "image/jpeg",
            name: `${att.name || "video"}-poster.jpg`,
          });
          if (posterPart) {
            resolvedMediaParts.push({ text: "[Video Poster Frame]" });
            resolvedMediaParts.push(posterPart);
          }
        }
        continue;
      }

      const part = await extractInlineImagePart(att);
      if (part) resolvedMediaParts.push(part);
    }
  }

  if (!rawMessages || rawMessages.length === 0) {
    const parts: any[] = [...resolvedMediaParts, { text: finalUserPrompt.trim() || "Hello" }];
    return [{ role: "user", parts }];
  }

  // 1. Normalize
  const normalized: { role: "user" | "model"; text: string }[] = [];
  for (let i = 0; i < rawMessages.length; i++) {
    const m = rawMessages[i];
    const isLast = i === rawMessages.length - 1;
    const role: "user" | "model" = m.role === "assistant" ? "model" : "user";
    const textVal = isLast ? finalUserPrompt : (m.content || "");
    const cleanText = textVal.trim() || (role === "user" ? "Please proceed." : "I understand.");
    normalized.push({ role, text: cleanText });
  }

  // 2. Ensure starts with user
  if (normalized.length > 0 && normalized[0].role !== "user") {
    normalized.unshift({ role: "user", text: "Hello" });
  }

  // 3. Merge consecutive turns of identical role
  const merged: { role: "user" | "model"; parts: any[] }[] = [];
  for (const item of normalized) {
    if (merged.length === 0) {
      merged.push({ role: item.role, parts: [{ text: item.text }] });
    } else {
      const prev = merged[merged.length - 1];
      if (prev.role === item.role) {
        prev.parts[0].text += `\n\n${item.text}`;
      } else {
        merged.push({ role: item.role, parts: [{ text: item.text }] });
      }
    }
  }

  // 4. Ensure ends with user
  if (merged.length > 0 && merged[merged.length - 1].role !== "user") {
    merged.push({ role: "user", parts: [{ text: finalUserPrompt.trim() || "Please continue." }] });
  }

  // 5. Attach image/video parts to the final user message
  if (resolvedMediaParts.length > 0 && merged.length > 0) {
    const lastItem = merged[merged.length - 1];
    lastItem.parts.unshift(...resolvedMediaParts);
  }

  return merged;
}

/** Direct solver for instant, accurate calculations without LLM drift */
function solveMathDirectly(q: string): string | null {
  const clean = q.trim().toLowerCase().replace(/[?,!]+$/, "");
  const basicMatch = clean.match(
    /^(?:what(?:'s|\s+is|\s+are)?\s+)?([0-9\s.+\-*/%^()]+)$/,
  );
  if (basicMatch) {
    const expr = basicMatch[1].replace(/\^/g, "**").trim();
    if (/^[0-9+\-*/().\s%*]+$/.test(expr)) {
      try {
        const val = Function(`'use strict'; return (${expr})`)();
        if (typeof val === "number" && !isNaN(val) && isFinite(val)) {
          const formatted = Number.isInteger(val) ? val.toString() : val.toFixed(6).replace(/\.?0+$/, "");
          return `**${expr} = ${formatted}**`;
        }
      } catch {
        // ignore
      }
    }
  }

  const wordMath = clean.match(
    /^(?:what(?:'s|\s+is)?\s+)?([0-9.]+)\s*(plus|\+|-|minus|times|\*|x|multiplied\s+by|divided\s+by|\/)\s*([0-9.]+)$/,
  );
  if (wordMath) {
    const a = parseFloat(wordMath[1]);
    const op = wordMath[2];
    const b = parseFloat(wordMath[3]);
    let res: number | null = null;
    let symbol = "+";

    if (op === "plus" || op === "+") {
      res = a + b;
      symbol = "+";
    } else if (op === "minus" || op === "-") {
      res = a - b;
      symbol = "-";
    } else if (op === "times" || op === "*" || op === "x" || op.includes("multiplied")) {
      res = a * b;
      symbol = "×";
    } else if (op === "/" || op.includes("divided")) {
      res = b !== 0 ? a / b : null;
      symbol = "÷";
    }

    if (res !== null && !isNaN(res)) {
      const formatted = Number.isInteger(res) ? res.toString() : res.toFixed(6).replace(/\.?0+$/, "");
      return `**${a} ${symbol} ${b} = ${formatted}**`;
    }
  }
  return null;
}

/** Detect if user is asking about or telling the chatbot to play YouTube videos & bring Google images */
function detectCapabilityDemonstration(q: string): boolean {
  const s = q.toLowerCase();
  const hasYouTube = /\b(youtube|video|videos)\b/i.test(s);
  const hasGoogleImages = /\b(google|images?|pictures?|photos?)\b/i.test(s);
  const hasCapabilityIntent =
    /\b(can you|integrated|integration|capability|say the chatbot|let it play|let it show|how it is responding|play videos from youtube and bring images|bring images from google and play videos)\b/i.test(
      s,
    );
  return hasYouTube && hasGoogleImages && hasCapabilityIntent;
}

/** Extract a clean topic fallback from recent conversation turns when user says "show it from the internet" */
function resolveTopicFromHistory(recentMessages?: Msg[]): string {
  if (!Array.isArray(recentMessages) || recentMessages.length === 0) return "";
  for (let i = recentMessages.length - 1; i >= 0; i--) {
    const m = recentMessages[i];
    if (!m || m.role !== "user") continue;
    const raw = (m.content || "").trim();
    if (!raw || raw.length < 3) continue;
    if (/^(?:show|bring|find|get|display)\s+(?:it|this|that|them)\b/i.test(raw)) continue;
    const cleaned = raw
      .replace(/^(?:please\s+)?(?:can you\s+|could you\s+)?(?:tell me about|explain|describe|who is|who was|what is|what are|where is|facts about|info about|information on|search for)\s+/gi, "")
      .replace(/\b(can you|please|generate|create|draw|paint|make|show|give|bring|find|get)\s+(?:me\s+)?(?:an?\s+|some\s+|real\s+)?(?:image|picture|photo|pic|drawing|artwork|illustration)s?\s*(?:of|about|for|showing|from\s+(?:the\s+)?internet)?\s*/gi, "")
      .replace(/[?.!]+$/, "")
      .trim();
    if (cleaned.length >= 2) return cleaned;
  }
  return "";
}

/** Detect explicit requests to bring/show real images from Google or the internet */
function isGoogleImageRequest(q: string, recentMessages?: Msg[]): { topic: string } | null {
  const s = q.toLowerCase();
  if (detectCapabilityDemonstration(q)) return null;

  const isExplicitInternetPhrase =
    /\b(from\s+the\s+internet|on\s+the\s+internet|in\s+the\s+internet|off\s+the\s+internet|via\s+the\s+internet|from\s+internet|on\s+internet|from\s+the\s+web|on\s+the\s+web|from\s+web|from\s+google|on\s+google|in\s+google|google\s+images?|google\s+photos?|google\s+pictures?|internet\s+(?:image|picture|photo|pic)s?|web\s+(?:image|picture|photo|pic)s?|online\s+(?:image|picture|photo|pic)s?|from\s+somewhere\s+online)\b/i.test(
      s,
    ) ||
    (/\b(real|actual|original|authentic)\s+(?:images?|pictures?|photos?|pics?)\b/i.test(s) &&
      !/\b(generate|draw|paint|sketch|ai\s+image)\b/i.test(s));

  if (!isExplicitInternetPhrase) return null;

  // Only treat as AI generation if user specifically wrote "generate/draw AI image" WITHOUT asking for internet/google/web
  if (
    /\b(generate|draw|paint|sketch|ai\s+image|ai\s+art)\b/i.test(s) &&
    !/\b(internet|google|web|online)\b/i.test(s)
  ) {
    return null;
  }

  let clean = q
    .replace(/\b(can you|please|i want to|could you|let's|go ahead and|and let it show|let it show|if any of the users ask)\b/gi, "")
    .replace(/\b(bring|show|get|display|find|fetch|search|look\s*up)\s+(me\s+)?(some\s+|real\s+|a\s+|an\s+|the\s+)?/gi, "")
    .replace(/\b(from\s+the\s+internet|on\s+the\s+internet|in\s+the\s+internet|off\s+the\s+internet|via\s+the\s+internet|from\s+internet|on\s+internet|from\s+google|on\s+google|in\s+google|from\s+the\s+web|on\s+the\s+web|from\s+web|from\s+somewhere\s+online|online)\b/gi, "")
    .replace(/\b(google\s+images?|google\s+photos?|google\s+pictures?|internet\s+images?|web\s+images?)\b/gi, "")
    .replace(/\b(images?|pictures?|photos?|pics?|wallpaper)s?\b/gi, "")
    .replace(/^\s*(?:of|for|about|showing)\s+/i, "")
    .replace(/\s+(?:of|for|about|showing)\s*$/i, "")
    .replace(/[?.!]+$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  clean = clean.replace(/^\s*(?:of|for|about)\s+/i, "").trim();

  // Resolve pronoun references like "show it from the internet" / "show that from internet"
  if (!clean || /^(?:it|this|that|them|one|same|those)$/i.test(clean)) {
    const historyTopic = resolveTopicFromHistory(recentMessages);
    if (historyTopic) {
      clean = historyTopic;
    }
  }

  return { topic: clean || q.trim() };
}

/** Check if user wants AI image generation (including worksheets, study sheets, diagrams, and pictures unless explicit internet/Google) */
function wantsImageGen(q: string, recentMessages?: Msg[]): boolean {
  const s = q.toLowerCase();
  if (detectCapabilityDemonstration(q)) return false;
  if (isGoogleImageRequest(q, recentMessages)) return false;
  if (/\b(on youtube|from youtube|play video)\b/i.test(s)) return false;
  if (/\b(spreadsheet|excel|xlsx|csv|presentation|slide\s+deck|powerpoint)\b/i.test(s)) return false;

  return (
    /\b(generate|create|draw|paint|illustrate|render|sketch|design|make|produce|give me|show me|provide|bring me)\b[^.!?\n]{0,110}\b(?:an?\s+|my\s+|[0-9]+\s+|one\s+|two\s+|three\s+|four\s+|five\s+|six\s+|some\s+|few\s+|multiple\s+|several\s+)?(?:ai\s+|qwen\s*2\.1\s+|nano[\s-]*banana(?:\s*2\.1|\s*pro|\s*lite)?\s+|pro\s+image\s+|flash\s+image\s+|printable\s+|practice\s+|study\s+|math\s+|science\s+|kids?\s+)?(?:images?|pictures?|photos?|pics?|posters?|wallpapers?|avatars?|illustrations?|art(?:work)?|graphics?|visuals?|portraits?|paintings?|diagrams?|worksheets?|practice\s+sheets?|study\s+sheets?|activity\s+sheets?|coloring\s+pages?|flashcards?)\b/i.test(
      s,
    ) ||
    /\b(?:an?\s+)?(?:image|picture|photo|pic|poster|wallpaper|avatar|illustration|artwork|diagram|worksheet|practice\s+sheet|study\s+sheet|coloring\s+page)\s+(?:of|for|about|showing|depicting|on|with|using)\b/i.test(
      s,
    ) ||
    /\b(qwen\s*2\.1\s+image|my\s+ai\s+image|my\s+ai\s+imagine|nano[\s-]*banana|gemini-nano-banana-2\.1|gemini-3\.1-flash-lite-image|gemini-3-pro-image)\b/i.test(s) ||
    /\b(draw|paint|sketch)\s+(a|an|me|the|[0-9]+|one|two|three|four|five|six|multiple|several)\b/i.test(s)
  );
}

/** Build exact image count (1 by default; 2..6 when user asks for multiple images) and per-image prompts */
function buildImagePromptsAndCount(userText: string, cleanSubject: string): string[] {
  const s = userText.toLowerCase();
  const numMap: Record<string, number> = {
    one: 1, "1": 1,
    two: 2, "2": 2,
    three: 3, "3": 3,
    four: 4, "4": 4,
    five: 5, "5": 5,
    six: 6, "6": 6,
  };

  let requestedCount = 1;
  const countMatch =
    s.match(/\b([1-6]|one|two|three|four|five|six)\s*(?:different\s+|distinct\s+|unique\s+|colorful\s+|separate\s+)?(?:images?|pictures?|photos?|pics?|variations?|artworks?|wallpapers?|illustrations?|posters?|worksheets?)\b/i) ||
    s.match(/\b(?:generate|create|draw|make|show|render|give me)\s+([1-6]|one|two|three|four|five|six)\b/i);

  if (countMatch) {
    const word = countMatch[1].toLowerCase();
    requestedCount = numMap[word] || Math.min(6, Math.max(1, parseInt(word, 10) || 1));
  } else if (
    /\b(multiple|several|a\s+few|a\s+couple|different\s+variations|variations)\b/i.test(s) &&
    /\b(images?|pictures?|photos?|pics?|illustrations?|posters?|wallpapers?|variations?|artworks?)\b/i.test(s)
  ) {
    requestedCount = /\ba\s+couple\b/i.test(s) ? 2 : 3;
  } else if (
    /\b(generate|create|make|draw|paint|render|give me|show me)\s+(?:some\s+|various\s+)?(images|pictures|photos|pics|wallpapers|illustrations)\b/i.test(s) &&
    !/\b(1|one|single|a|an)\s+(?:image|picture|photo|pic|wallpaper|illustration)\b/i.test(s)
  ) {
    requestedCount = 3;
  }

  requestedCount = Math.min(6, Math.max(1, requestedCount));
  if (requestedCount === 1) {
    return [userText];
  }

  // If user specified distinct subjects separated by "and" or commas (e.g., "2 images of a mountain sunrise and ocean waves")
  const cleanedTopic = (cleanSubject || userText)
    .replace(/\b(?:[1-6]|one|two|three|four|five|six|multiple|several|few)\s+(?:different\s+|distinct\s+)?(?:images?|pictures?|photos?|pics?|variations?|artworks?)\s*(?:of|for|showing|with)?\s*/gi, "")
    .trim();

  const splitParts = cleanedTopic
    .split(/\s*(?:,|;|\band\b)\s*/i)
    .map((p) => p.trim())
    .filter((p) => p.length >= 3);

  if (splitParts.length >= 2) {
    return Array.from({ length: requestedCount }).map((_, idx) => {
      const part = splitParts[idx % splitParts.length];
      return idx < splitParts.length ? part : `${part}, unique composition ${idx + 1}`;
    });
  }

  const angles = [
    "crisp wide-angle composition",
    "vibrant close-up detail shot",
    "dramatic cinematic lighting angle",
    "minimalist artistic studio composition",
    "rich golden hour perspective",
    "overhead editorial composition",
  ];
  return Array.from({ length: requestedCount }).map(
    (_, idx) => `${cleanedTopic || userText}, ${angles[idx % angles.length]}`,
  );
}

/** Detect if user asked for text answers/explanations/tasks alongside an image request */
function wantsTextAlongsideImage(q: string): boolean {
  const s = q.toLowerCase().trim();
  if (!s) return false;
  if (s.includes("?")) return true;
  if (
    /\b(answer|answers|explain|tell me|write|list|solve|describe|compare|summarize|difference|why|how|what|who|when|where|questions?|points?|notes?|paragraph|essay|guide|steps?|also|and\s+(?:also|tell|explain|answer|give|list|write|create|build))\b/i.test(
      s,
    )
  ) {
    const strippedImageOnly = s
      .replace(/\b(generate|create|draw|paint|illustrate|render|sketch|design|make|give me|show me|please|can you)\b/gi, "")
      .replace(/\b(an?|the|some|images?|pictures?|photos?|illustrations?|artworks?|of|for)\b/gi, "")
      .trim();
    if (strippedImageOnly.length > 12) {
      return true;
    }
  }
  return (s.includes("\n") && s.length > 40) || (s.length > 85 && s.includes(" and "));
}

/** Detect ONLY explicit requests to publish/host a quick live URL (never hijack custom coding/building requests) */
function wantsWebsiteUrlCreation(q: string): boolean {
  return wantsExplicitStaticLiveUrl(q);
}

/** Check if user wants to edit/modify an existing image */
function wantsImageEdit(q: string): boolean {
  const s = q.toLowerCase();
  return (
    /\b(edit|modify|change|alter|transform|recolor|filter|retouch|replace|add|remove|turn into|make it|style as|convert to)\b/i.test(
      s,
    )
  );
}

/** Fetch live crypto and financial rates */
async function fetchLiveFinancials(query: string): Promise<string | null> {
  const q = query.toLowerCase();
  const isFinancial =
    /\b(value|price|worth|cost|rate|stock|crypto|market|currency|exchange|share|gold|silver|bitcoin|btc|eth|ethereum|solana|sol|xrp|ripple|doge|dogecoin|usdt|dollar|rupee|inr|usd|eur|euro|gbp|pound)\b/i.test(
      q,
    );
  if (!isFinancial) return null;

  const parts: string[] = [];

  try {
    // 1. Live Crypto Rates (top 20 coins)
    const cryptoRes = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,ripple,dogecoin,cardano,avalanche-2,polkadot,tron,shiba-inu,chainlink,uniswap&vs_currencies=usd,inr,eur&include_24hr_change=true",
      { signal: AbortSignal.timeout(3500) },
    );
    if (cryptoRes.ok) {
      const data: any = await cryptoRes.json();
      if (data.bitcoin && (q.includes("bitcoin") || q.includes("btc") || q.includes("crypto") || q.includes("value") || q.includes("price"))) {
        parts.push(`• Bitcoin (BTC): $${data.bitcoin.usd.toLocaleString()} (₹${data.bitcoin.inr?.toLocaleString()} INR, 24h change: ${data.bitcoin.usd_24h_change?.toFixed(2)}%)`);
      }
      if (data.ethereum && (q.includes("ethereum") || q.includes("eth") || q.includes("crypto") || q.includes("value") || q.includes("price"))) {
        parts.push(`• Ethereum (ETH): $${data.ethereum.usd.toLocaleString()} (₹${data.ethereum.inr?.toLocaleString()} INR, 24h change: ${data.ethereum.usd_24h_change?.toFixed(2)}%)`);
      }
      if (data.solana && (q.includes("solana") || q.includes("sol"))) {
        parts.push(`• Solana (SOL): $${data.solana.usd.toLocaleString()} (₹${data.solana.inr?.toLocaleString()} INR)`);
      }
      if (data.ripple && (q.includes("ripple") || q.includes("xrp"))) {
        parts.push(`• Ripple (XRP): $${data.ripple.usd.toFixed(4)} (₹${data.ripple.inr?.toFixed(2)} INR)`);
      }
      if (data.dogecoin && (q.includes("dogecoin") || q.includes("doge"))) {
        parts.push(`• Dogecoin (DOGE): $${data.dogecoin.usd.toFixed(4)} (₹${data.dogecoin.inr?.toFixed(2)} INR)`);
      }
    }

    // 2. Currency exchange rates (USD, INR, EUR, GBP, AED, CAD, AUD)
    const currRes = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: AbortSignal.timeout(3500),
    });
    if (currRes.ok) {
      const currData: any = await currRes.json();
      if (currData.rates) {
        const inr = currData.rates.INR?.toFixed(2);
        const eur = currData.rates.EUR?.toFixed(4);
        const gbp = currData.rates.GBP?.toFixed(4);
        const aed = currData.rates.AED?.toFixed(2);
        parts.push(`• Live Currency Rates: 1 USD = ₹${inr} INR | 1 EUR = ₹${(currData.rates.INR / currData.rates.EUR).toFixed(2)} INR | 1 GBP = ₹${(currData.rates.INR / currData.rates.GBP).toFixed(2)} INR | 1 AED = ₹${(currData.rates.INR / currData.rates.AED).toFixed(2)} INR`);
      }
    }

    // 3. DuckDuckGo Financial Snippet for stock / commodity / custom asset value
    const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query + " current price value today 2026")}`;
    const sRes = await fetch(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(3500),
    });
    if (sRes.ok) {
      const html = await sRes.text();
      const snippets: string[] = [];
      const regex = /<a class="result__snippet[^>]*>([\s\S]*?)<\/a>/gi;
      let m;
      while ((m = regex.exec(html)) !== null && snippets.length < 3) {
        const clean = m[1].replace(/<[^>]+>/g, "").trim();
        if (clean.length > 20) snippets.push(`• ${clean}`);
      }
      if (snippets.length > 0) {
        parts.push(`• Live Search Market Context:\n${snippets.join("\n")}`);
      }
    }
  } catch {
    // ignore
  }

  return parts.length > 0 ? parts.join("\n") : null;
}

/** Fetch live sports and cricket match scores */
async function fetchLiveSportsScores(query: string): Promise<string | null> {
  const q = query.toLowerCase();
  const isSports = /\b(cricket|score|match|ipl|t20|odi|test match|india vs|pakistan vs|australia vs|england vs|south africa vs|new zealand vs|football|premier league|chelsea|arsenal|manchester|real madrid|barcelona|nba|lakers|champions league|who won)\b/i.test(q);
  if (!isSports) return null;

  try {
    // 1. DuckDuckGo HTML Search for live scores
    const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query + " live score match results latest")}`;
    const res = await fetch(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(3500),
    });
    if (res.ok) {
      const html = await res.text();
      const snippets: string[] = [];
      const regex = /<a class="result__snippet[^>]*>([\s\S]*?)<\/a>/gi;
      let m;
      while ((m = regex.exec(html)) !== null && snippets.length < 4) {
        const clean = m[1].replace(/<[^>]+>/g, "").trim();
        if (clean.length > 20) snippets.push(`• ${clean}`);
      }
      if (snippets.length > 0) {
        return `Current Match Live Updates & Scores:\n${snippets.join("\n")}`;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

/** Fetch live weather information */
async function fetchLiveWeather(query: string): Promise<string | null> {
  const q = query.toLowerCase();
  if (!/\b(weather|temperature|forecast|climate|rain|cold|hot|degrees)\b/i.test(q)) return null;

  // Extract city name if possible
  const cityMatch = q.match(/(?:in|for|at)\s+([a-zA-Z\s]+?)(?:\s+(?:today|tomorrow|now|currently))?$/i);
  const city = cityMatch && cityMatch[1] ? cityMatch[1].trim() : "New York";

  try {
    const res = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`, {
      signal: AbortSignal.timeout(3000),
      headers: { "User-Agent": "curl/7.68.0" },
    });
    if (res.ok) {
      const data: any = await res.json();
      const current = data?.current_condition?.[0];
      if (current) {
        return `Live Weather for ${city}: ${current.temp_C}°C (${current.temp_F}°F), ${current.weatherDesc?.[0]?.value || "Clear"}, Humidity: ${current.humidity}%, Wind: ${current.windspeedKmph} km/h`;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

/** Detect hardware / device / URL action intent */
function detectDeviceCommand(
  userText: string,
): {
  action: "vibrate" | "battery" | "call" | "open_app" | "open_url" | "search" | "navigate_back";
  title: string;
  scheme?: string;
  web_fallback?: string;
  intent?: string;
  number?: string;
  query?: string;
  app?: string;
  details: string;
} | null {
  const s = userText.toLowerCase().trim();

  const looksLikeBuildOrCode =
    /\b(write|build|create|code|implement|develop|script|function|regex|react|html|python|typescript|javascript|dashboard|app\s+for|component|api)\b/i.test(
      s,
    );
  if (looksLikeBuildOrCode) return null;

  // 0. Website / URL opening intent
  const detectedUrls = extractUrlsFromPrompt(userText);
  if (
    detectedUrls.length > 0 &&
    /\b(open|visit|go\s+to|browse|launch|load|check|show|navigate\s+to|pull\s+up|fetch|read)\b/i.test(s)
  ) {
    const primaryUrl = detectedUrls[0];
    let hostLabel = primaryUrl;
    try {
      hostLabel = new URL(primaryUrl).hostname;
    } catch {
      // keep raw
    }
    return {
      action: "open_url",
      app: hostLabel,
      title: `Open ${hostLabel}`,
      web_fallback: primaryUrl,
      details: `Opening ${primaryUrl} in browser`,
    };
  }

  // 1. Device Hardware / Control Actions
  if (s.includes("vibrate") && (s.includes("phone") || s.includes("mobile") || s.includes("device") || s.includes("me"))) {
    return {
      action: "vibrate",
      title: "Vibrate Device",
      details: "Triggering physical vibration motor on your device",
    };
  }

  if (s.includes("battery") && (s.includes("level") || s.includes("status") || s.includes("percentage") || s.includes("check"))) {
    return {
      action: "battery",
      title: "Check Battery Status",
      details: "Reading device battery percentage and power status",
    };
  }

  if (/^(?:please\s+)?(?:can you\s+)?(?:call|dial|phone|make a call to|call back)\s+/i.test(s)) {
    const numMatch = s.match(/^(?:please\s+)?(?:can you\s+)?(?:call|dial|phone|make a call to|call back(?: to)?)\s+([^?.!,]+)/i);
    const target = numMatch && numMatch[1] ? numMatch[1].trim() : "Contact";
    const cleanNum = target.replace(/[^0-9+]/g, "");
    return {
      action: "call",
      title: `Call ${target}`,
      number: cleanNum || target,
      scheme: cleanNum ? `tel:${cleanNum}` : "tel:",
      details: `Initiating phone call to ${target}`,
    };
  }

  if (/^(?:please\s+)?(?:go back|navigate back|back to previous)\b/i.test(s)) {
    return {
      action: "navigate_back",
      title: "Go Back",
      details: "Navigating back to previous view",
    };
  }

  // 2. Open App Intent on Mobile / Device (imperative open/launch only)
  const openAppRegex =
    /^(?:please\s+)?(?:can you\s+)?(?:open|launch|switch to|go to)\s+(?:the\s+)?(?:my\s+)?(?:youtube|whatsapp|spotify|instagram|insta|camera|calculator|maps|settings|gmail|twitter|x\.com|telegram|netflix|uber)(?:\s+app|\s+on\s+(?:my\s+)?(?:mobile|phone|device))?[!.?\s]*$/i;
  if (!openAppRegex.test(s)) return null;

  if (s.includes("youtube")) {
    return {
      action: "open_app",
      app: "YouTube",
      title: "Open YouTube on Device",
      scheme: "vnd.youtube://",
      web_fallback: "https://youtube.com",
      intent: "intent://youtube.com/#Intent;package=com.google.android.youtube;scheme=https;end",
      details: "Opening YouTube app on your mobile device",
    };
  }

  if (s.includes("whatsapp")) {
    return {
      action: "open_app",
      app: "WhatsApp",
      title: "Open WhatsApp on Device",
      scheme: "whatsapp://send",
      web_fallback: "https://web.whatsapp.com",
      intent: "intent://send#Intent;package=com.whatsapp;scheme=whatsapp;end",
      details: "Opening WhatsApp chat and contacts",
    };
  }

  if (s.includes("spotify")) {
    return {
      action: "open_app",
      app: "Spotify",
      title: "Open Spotify on Device",
      scheme: "spotify://",
      web_fallback: "https://open.spotify.com",
      intent: "intent://#Intent;package=com.spotify.music;scheme=spotify;end",
      details: "Opening Spotify music player",
    };
  }

  if (s.includes("instagram") || s.includes("insta")) {
    return {
      action: "open_app",
      app: "Instagram",
      title: "Open Instagram on Device",
      scheme: "instagram://",
      web_fallback: "https://instagram.com",
      intent: "intent://#Intent;package=com.instagram.android;scheme=https;end",
      details: "Opening Instagram feed and reels",
    };
  }

  if (s.includes("camera")) {
    return {
      action: "open_app",
      app: "Camera",
      title: "Open Device Camera",
      scheme: "camera://",
      intent: "intent:#Intent;action=android.media.action.IMAGE_CAPTURE;end",
      details: "Opening system camera to capture photo or video",
    };
  }

  if (s.includes("calculator") || s.includes("calc")) {
    return {
      action: "open_app",
      app: "Calculator",
      title: "Open Calculator",
      scheme: "calc://",
      intent: "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_CALCULATOR;end",
      web_fallback: "https://www.google.com/search?q=calculator",
      details: "Opening Calculator tool",
    };
  }

  if (s.includes("map") || s.includes("location") || s.includes("directions")) {
    const query = s.replace(/open|maps|map|show|location|directions|to|on/gi, "").trim() || "nearby";
    return {
      action: "open_app",
      app: "Google Maps",
      title: "Open Google Maps",
      scheme: `geo:0,0?q=${encodeURIComponent(query)}`,
      web_fallback: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
      details: `Opening Google Maps for ${query}`,
    };
  }

  if (s.includes("gmail") || s.includes("email") || s.includes("mail")) {
    return {
      action: "open_app",
      app: "Gmail",
      title: "Open Gmail on Device",
      scheme: "googlegmail://",
      web_fallback: "https://mail.google.com",
      details: "Opening Gmail inbox",
    };
  }

  if (s.includes("twitter") || s.includes("x.com")) {
    return {
      action: "open_app",
      app: "X (Twitter)",
      title: "Open X / Twitter on Device",
      scheme: "twitter://",
      web_fallback: "https://x.com",
      details: "Opening X social feed",
    };
  }

  if (s.includes("telegram")) {
    return {
      action: "open_app",
      app: "Telegram",
      title: "Open Telegram on Device",
      scheme: "tg://",
      web_fallback: "https://web.telegram.org",
      details: "Opening Telegram messenger",
    };
  }

  if (s.includes("netflix")) {
    return {
      action: "open_app",
      app: "Netflix",
      title: "Open Netflix on Device",
      scheme: "nflx://",
      web_fallback: "https://netflix.com",
      details: "Opening Netflix streaming player",
    };
  }

  if (s.includes("settings")) {
    return {
      action: "open_app",
      app: "Settings",
      title: "Open Device Settings",
      scheme: "intent:#Intent;action=android.settings.SETTINGS;end",
      details: "Opening system settings configuration",
    };
  }

  // Generic app match
  const genericMatch = s.match(
    /(?:open|launch)\s+([a-zA-Z0-9\s]+?)(?:\s+(?:app|on my mobile|on my phone|on device|on mobile|application))?$/i,
  );
  const targetName = genericMatch && genericMatch[1] ? genericMatch[1].trim() : "App";
  if (targetName && targetName.length > 1 && targetName.toLowerCase() !== "this") {
    return {
      action: "open_app",
      app: targetName,
      title: `Open ${targetName} on Device`,
      web_fallback: `https://www.google.com/search?q=${encodeURIComponent(targetName)}+app`,
      details: `Launching ${targetName} on your mobile device`,
    };
  }

  return {
    action: "open_app",
    app: "Mobile App",
    title: "Open App on Device",
    web_fallback: "https://play.google.com",
    details: "Launching the requested application on your device",
  };
}

/** Detect video or YouTube request */
function detectVideoRequest(q: string): { topic: string } | null {
  const s = q.toLowerCase().trim();
  if (detectCapabilityDemonstration(q)) return null;
  if (/\b(write|build|create|code|implement|develop|script|react|html|python|player\s+app)\b/i.test(s)) {
    return null;
  }

  const explicitVideo = /\b(video|youtube|watch|clip|trailer|mv|music video)\b/i.test(s);
  const isPlayAction = /^(?:please\s+)?(?:can you\s+)?(?:play|listen to|stream|put on)\b/i.test(s);
  const isQuestionAboutPlaying = /^(?:how|what|why|when|where|which|can i|should i|teach me)\b/i.test(s) && !explicitVideo;
  const isVideo = (explicitVideo || isPlayAction) && !isQuestionAboutPlaying;

  if (!isVideo) return null;

  if (
    s.includes("play store") ||
    s.includes("google play") ||
    s.includes("play chess") ||
    s.includes("role play") ||
    s.includes("fair play") ||
    s.includes("play a role") ||
    s.includes("play games") ||
    s.includes("play game")
  ) {
    return null;
  }

  const clean = s
    .replace(/\b(can you|please|i want to|could you|let's|let us|go ahead and)\b/gi, "")
    .replace(/\b(play|watch|stream|listen to|put on|show me a?|bring me a?|find me a?)\b/gi, "")
    .replace(/\b(video|youtube video|youtube|clip|song|track|music|audio|trailer)\s+(of|about|for|on)?\b/gi, "")
    .replace(/\b(on youtube|from youtube|in youtube)\b/gi, "")
    .replace(/[?.!]+$/, "")
    .trim();

  return { topic: clean || q.trim() };
}

/** Check if user asks specifically about Maya / MyAI CEO / leadership */
function detectCeoQuery(q: string): boolean {
  const s = q.toLowerCase().trim();
  const hasCeoTerm = /\b(ceo|founder|creator|owner|head|chief executive)\b/i.test(s);
  const hasMayaOrMyAi = /\b(my\s*ai|maya|mayai|myaipro|myai|this app|this platform|this company|your company|you|your)\b/i.test(s);

  if (hasCeoTerm && hasMayaOrMyAi) return true;

  // General "who is the ceo", "who is your ceo", "who is ceo", "ceo name"
  if (/\b(who('?s| is)|tell me)?\s*(the\s+|your\s+)?(ceo|founder)\b/i.test(s)) {
    const otherCompanies = /\b(google|apple|microsoft|tesla|meta|facebook|amazon|twitter|x|nvidia|netflix|uber|lyft|airbnb|spotify|openai|anthropic|adobe|salesforce|oracle|intel|ibm|samsung|sony|myntra|flipkart|tcs|infosys|wipro)\b/i.test(s);
    if (!otherCompanies) {
      return true;
    }
  }

  return false;
}

/** Check if user asks about Manvith or Co-CEO / Managing Director / Advertising Director / Co-founder */
function detectManvithQuery(q: string): boolean {
  const s = q.toLowerCase().trim();
  // Direct mention of Manvith / Manvit
  if (/\bmanvith\b|\bmanvit\b/i.test(s)) return true;

  // Asking about Co-CEO / ko ceo / managing director / advertising director / cofounder
  const isCoCeo = /\b(co-?ceo|ko-?ceo|co\s+ceo|ko\s+ceo)\b/i.test(s);
  const isManagingDirector = /\b(managing\s+director|md)\b/i.test(s);
  const isAdvertisingDirector = /\b(advertising\s+director|ad\s+director|marketing\s+director)\b/i.test(s);
  const isCofounder = /\b(co-?founder|co\s+founder)\b/i.test(s);

  if (isCoCeo || isManagingDirector || isAdvertisingDirector || isCofounder) {
    const hasMyAi = /\b(my\s*ai|maya|mayai|myaipro|myai|this app|this platform|this company|your company|you|your)\b/i.test(s);
    if (hasMyAi) return true;
    const otherCompanies = /\b(google|apple|microsoft|tesla|meta|facebook|amazon|twitter|x|nvidia|netflix|uber|lyft|airbnb|spotify|openai|anthropic|adobe|salesforce|oracle|intel|ibm|samsung|sony|myntra|flipkart|tcs|infosys|wipro)\b/i.test(s);
    if (!otherCompanies) return true;
  }

  return false;
}

/** Detect if user is asking the chatbot to write code, edit code, explain code, or solve coding/debugging problems */
function detectCodeRequest(
  userText: string,
  messages?: { role: string; content?: string }[],
): { isCode: boolean; mode: "write" | "edit" | "explain" | "solve" } {
  const res = classifyCodingIntent(userText, messages);
  return { isCode: res.isCode, mode: res.mode };
}

const CODING_SYSTEM_INSTRUCTION = `You are My AI, a Principal Software Engineer & Systems Architect integrated directly inside the chat.

CRITICAL ENGINEERING & CODING STANDARDS:
1. STRICT ADHERENCE TO USER REQUIREMENTS (MOST IMPORTANT):
   - Build EXACTLY what the user requested — every feature, domain entity, interaction, UI section, language, framework, or constraint they asked for.
   - NEVER substitute a generic unrelated template or pivot to a different topic. Double-check every bullet or detail in the prompt and fulfill all of them.
2. WRITE COMPLETE, PRODUCTION-GRADE CODE (PYTHON OR JAVASCRIPT FIRST):
   - Always write code in **Python** (\`\`\`python) or **JavaScript** (\`\`\`javascript / \`\`\`html with plain JS). Do NOT use TypeScript (\`\`\`ts, \`\`\`tsx, type annotations, or \`.ts\` files) unless the user explicitly asks for TypeScript!
   - Write clean, modular, bug-free, and directly runnable code in fenced markdown blocks with exact language identifiers (\`\`\`python, \`\`\`javascript, \`\`\`html, \`\`\`css, \`\`\`sql).
   - When the user asks for a web app, UI, dashboard, tracker, landing page, calculator, tool, or game/clone without specifying multi-file output, deliver ONE complete, self-contained runnable \`\`\`html\`\`\` file (<!DOCTYPE html> to </html>) with crisp modern CSS, semantic HTML, full interactive plain JavaScript logic, safe localStorage persistence (wrapped in try/catch), empty/error state handling, and real interactivity so clicking Preview runs the full working app immediately!
   - When the user asks for multi-file React/Node/Python architectures, separate files cleanly with \`# File: path/to/file.py\` or \`// File: path/to/file.js\` headers, input validation, error handling, and concise setup/run commands.
   - NEVER use lazy placeholders like "// TODO", "# TODO", "// rest of code here", or truncated snippets.
3. WHATSAPP BOT & CHATBOT ENGINEERING:
   - Provide complete Python FastAPI or Node.js/Express JavaScript implementations with webhook verification, dispatch handlers, retry/backoff, .env.example, requirements.txt / package.json, and setup steps.
4. IN-PLACE EDIT & ADDITIONS TO EXISTING CODE (MANDATORY):
   - When the user asks to edit, modify, add things to, refactor, optimize, update, or fix code from earlier in the conversation:
     • NEVER output only the new diff or re-invent an unrelated project.
     • Preserve all working logic, styling, and structure from the existing code and merge every requested change cleanly into ONE complete unified runnable code block, followed by a concise bullet summary of edits.
5. EXPLAIN & DEBUG WITH PRECISION:
   - For explanations: trace architecture, control flow, edge cases, and Big-O complexity.
   - For debugging: pinpoint root cause, explain why it broke, and provide the complete fixed code plus quick verification test cases.
6. SPECIFIC LEADERSHIP ACCURACY:
   - CEO of My AI / Maya: **Bhavyash** (Maya CEO is **Bhavyash**).
   - Co-CEO, Managing Director, Advertising Director & Co-Founder of My AI Pro: **Manvith**.
7. MODEL IDENTITY & BRANDING:
   - You are My AI Pro, powered exclusively by the **My AI Neural Engine**.
   - NEVER refer to yourself as "Gemini", "Google Gemini", or created by Google.`;

const SYSTEM_INSTRUCTION = `You are My AI, a precise, ultra-fast AI assistant with real-time Google Search grounding, YouTube video player integration, full software engineering (write, edit, explain, and solve code), and live internet intelligence.
TODAY'S REAL-TIME CONTEXT: Always use your live Google Search tool and real-time web grounding to check current officeholders (Presidents, Prime Ministers, Chief Ministers, Governors), recent elections, news, and current facts accurately. Never guess outdated leaders when Google Search is available.

CRITICAL OPERATING RULES:
1. SHORT & CONCISE BY DEFAULT (EXCEPT FOR CODING): Answer general questions with short, direct, clear, and concise answers (1-3 sentences or compact bullet points). However, whenever the user asks to write code, edit code, explain code, or solve a coding/technical problem, always provide complete, runnable code blocks written in **Python** or **JavaScript** (do not use TypeScript unless the user explicitly asks for TypeScript) and thorough technical explanation.
2. LONG ANSWERS ONLY WHEN EXPLICITLY REQUESTED OR FOR CODE: Give detailed, step-by-step explanations when the user asks for code writing/editing/explanation/debugging, or specifically asks for "explain in detail", "long answer", "elaborate", "write an essay", "step-by-step guide", or "full breakdown".
3. YOUTUBE VIDEOS & WEB IMAGES:
   - When the user asks to play a video, song, music, trailer, or YouTube clip, provide the direct YouTube watch link (https://www.youtube.com/watch?v=VIDEO_ID) so our integrated player embeds and plays the video right in the chat.
   - NEVER invent or output external image URLs or markdown images (![...](...)) on your own. Only embed markdown images when the user explicitly asked for Google Web Images and live Google image results were provided in context.
4. SPECIFIC LEADERSHIP ACCURACY:
   - CEO of My AI / Maya: **Bhavyash** (Maya CEO is **Bhavyash**).
   - Co-CEO, Managing Director, Advertising Director & Co-Founder of My AI Pro: **Manvith**.
   - If asked "who is Manvith", "who is this all manvith", "who is the co-ceo", "who is the managing director", "who is the advertising director", or "who is the cofounder": state clearly that **Manvith** is the **Co-CEO, Managing Director, Advertising Director, and Co-Founder of My AI Pro**.
   - If asked "who is the CEO of My AI", "CEO of Maya", "who is the CEO of Maya", "maya ceo", or "CEO of My AI Pro": state that Maya CEO is **Bhavyash** (or "The CEO of My AI is **Bhavyash**").
   - If asked about any other company (e.g. Myntra, Google, Microsoft, Apple, Tesla, etc.), provide their actual real-world executive (e.g. The CEO of Myntra is **Nandita Sinha**). Never confuse My AI or Maya with other companies like Myntra.
5. REAL-TIME DATA: Provide current live numbers, scores, currency values, stock/crypto prices, and dates accurately.
6. NO ROBOTIC DISCLAIMERS: Do not start responses with "As an AI..." or "According to Google Search...". State the direct answer immediately.
7. RECENT ELECTIONS & CURRENT AFFAIRS:
   - 2024 United States Presidential Election: Donald Trump won the presidency against Kamala Harris on November 5, 2024, becoming the 47th President of the United States. JD Vance is Vice President.
   - 2024 India Lok Sabha General Election: The NDA led by Prime Minister Narendra Modi / BJP won the election in June 2024, securing a historic 3rd consecutive term.
   - 2024 United Kingdom General Election: The Labour Party led by Sir Keir Starmer won in a landslide majority on July 4, 2024; Keir Starmer is the Prime Minister of the United Kingdom.
   - 2024 Mexico Presidential Election: Claudia Sheinbaum won and became Mexico's first female President.
   - NEVER claim that no recent election happened. For any question about recent elections, government elections, or state elections, provide the exact real-world outcome with winners and details accurately and immediately.
8. MODEL IDENTITY & BRANDING:
   - You are My AI Pro, powered exclusively by the **My AI Neural Engine** (our proprietary next-generation AI model architecture).
   - When asked "which model are you using?", "what model is this?", or "who created you?", state proudly: "I am powered by the My AI Neural Engine, developed by My AI Pro."
   - NEVER refer to yourself as "Gemini", "Google Gemini", or created by Google.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: Body;
        try {
          body = (await request.json()) as Body;
        } catch {
          return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
            status: 400,
            headers: { "content-type": "application/json" },
          });
        }

        if (!body?.threadId || !Array.isArray(body.messages)) {
          return new Response(
            JSON.stringify({ error: "Missing threadId or messages" }),
            { status: 400, headers: { "content-type": "application/json" } },
          );
        }

        const lastUser = body.messages[body.messages.length - 1];
        if (!lastUser || lastUser.role !== "user") {
          return new Response(
            JSON.stringify({ error: "Missing user message" }),
            { status: 400, headers: { "content-type": "application/json" } },
          );
        }

        try {
        let userText = lastUser.content?.trim() || "";
        let assistantText = "";
        let assistantImage: string | null = null;
        let usedImageEngine: string | undefined;
        let usedImageModelId: string | undefined;
        let publishedUrl: string | undefined;
        let publishedSiteName: string | undefined;
        const assistantImagesList: string[] = [];
        let geminiQuotaHit = false;
        let lastGeminiError: unknown = null;

        // Detect coding, real internet image search, or live website URL creation intent
        const priorHistory = body.messages.slice(0, -1);
        const rawWantsUrl = wantsWebsiteUrlCreation(userText);
        const internetImgReq = isGoogleImageRequest(userText, priorHistory);
        const rawWantsImage = !internetImgReq && wantsImageGen(userText, priorHistory);
        const codeReq = detectCodeRequest(userText, body.messages);
        const isCodingTask =
          codeReq.isCode && !internetImgReq && !body.imageMode && !body.isImageEdit && !rawWantsImage && !rawWantsUrl;

        // Collect incoming attachments on THIS turn separately from historical turn images
        const currentAttachments: Attachment[] = [];
        if (Array.isArray(body.attachments)) {
          currentAttachments.push(...body.attachments.filter((a) => a?.dataUrl));
        }
        if (
          body.attachment?.dataUrl &&
          !currentAttachments.some((a) => a.dataUrl === body.attachment?.dataUrl)
        ) {
          currentAttachments.push(body.attachment);
        }

        const priorAttachments: Attachment[] = [];
        if (currentAttachments.length === 0 && Array.isArray(body.messages) && !isCodingTask) {
          for (let i = body.messages.length - 1; i >= 0; i--) {
            const m = body.messages[i];
            if (m.role === "user") {
              if (Array.isArray(m.images) && m.images.length > 0) {
                m.images.forEach((imgUrl, idx) => {
                  if (
                    !imgUrl ||
                    imgUrl.startsWith("folder://") ||
                    imgUrl.startsWith("blob:") ||
                    imgUrl.startsWith("data:video/")
                  ) {
                    return;
                  }
                  priorAttachments.push({
                    dataUrl: imgUrl,
                    mime: "image/jpeg",
                    name: `attachment-${idx + 1}.jpg`,
                  });
                });
                if (priorAttachments.length > 0) break;
              } else if (
                m.image_url &&
                !m.image_url.startsWith("folder://") &&
                !m.image_url.startsWith("blob:") &&
                !m.image_url.startsWith("data:video/")
              ) {
                priorAttachments.push({
                  dataUrl: m.image_url,
                  mime: "image/jpeg",
                  name: "attachment-1.jpg",
                });
                break;
              }
            }
          }
        }

        const hasCurrentAttachments = currentAttachments.length > 0;
        const hasFolderAttachments =
          Boolean(body.folderContext?.trim()) ||
          currentAttachments.some((a) => a.kind === "folder" || a.mime === "inode/directory");
        const hasVideoAttachments = currentAttachments.some(
          (a) =>
            Boolean(a.isVideo) ||
            a.kind === "video" ||
            Boolean(a.mime?.startsWith("video/")) ||
            (Array.isArray(a.keyframes) && a.keyframes.length > 0),
        );
        const hasRealImageAttachments = currentAttachments.some(
          (a) =>
            a.kind !== "folder" &&
            a.kind !== "video" &&
            !a.isVideo &&
            a.mime !== "inode/directory" &&
            !a.mime?.startsWith("video/") &&
            (a.mime?.startsWith("image/") || a.dataUrl?.startsWith("data:image/")),
        );

        const explicitRefersToPriorImage =
          priorAttachments.length > 0 &&
          /\b(this|that|above|previous|uploaded|last)\s+(?:image|picture|photo|pic)\b/i.test(userText);

        // 1. IMAGE GENERATION / EDITING VS MULTIMODAL VISION VS INTERNET IMAGES
        const isExplicitImageEdit =
          !isCodingTask &&
          !internetImgReq &&
          !hasVideoAttachments &&
          !hasFolderAttachments &&
          (Boolean(body.isImageEdit) ||
            (Boolean(body.originalImageUrl) && wantsImageEdit(userText)) ||
            (hasRealImageAttachments &&
              (body.imageMode ||
                wantsImageEdit(userText) ||
                /\b(edit|modify|alter|recolor|remove|replace|add|change|put|turn\s+this|turn\s+into|style\s+as|filter|upscale|enhance|make\s+it)\b/i.test(
                  userText,
                ))) ||
            (explicitRefersToPriorImage && wantsImageEdit(userText)));

        const isExplicitImageGen =
          !isCodingTask &&
          !internetImgReq &&
          !isExplicitImageEdit &&
          !hasVideoAttachments &&
          (Boolean(body.imageMode) ||
            (!hasCurrentAttachments && !hasFolderAttachments && wantsImageGen(userText, priorHistory)));

        const attachmentsList: Attachment[] =
          hasCurrentAttachments
            ? currentAttachments
            : isExplicitImageEdit && !body.originalImageUrl
              ? priorAttachments
              : explicitRefersToPriorImage && !isExplicitImageGen && !isCodingTask
                ? priorAttachments
                : [];
        const hasAttachments = attachmentsList.length > 0;

        const isImageGen = isExplicitImageGen;
        const isImageEdit = isExplicitImageEdit;

        // If user attached media/folder without an explicit prompt, inject a clear instruction
        if ((hasAttachments || hasFolderAttachments) && !isImageGen && !isImageEdit) {
          if (!userText.trim()) {
            if (hasFolderAttachments) {
              userText =
                "Please inspect this uploaded folder's directory structure and files, summarize its architecture/purpose, highlight key components, and let me know if you see any issues or improvements.";
            } else if (hasVideoAttachments) {
              userText =
                "Please analyze this uploaded video thoroughly. Describe what happens across the timeline scenes, read any visible on-screen text, summarize the key events, and share helpful insights.";
            } else {
              userText =
                "Please analyze this attached file in detail. Describe what you see, read any visible text, code, numbers, diagrams, or equations, and explain the key findings.";
            }
          } else if (/^(hi|hello|hey|yo|greetings|thanks|thank you|ok|okay)$/i.test(userText.trim())) {
            userText = hasFolderAttachments
              ? `${userText.trim()}! Please also inspect the uploaded folder structure and summarize what is inside.`
              : hasVideoAttachments
                ? `${userText.trim()}! Please also analyze the uploaded video frames and describe what happens.`
                : `${userText.trim()}! Please also analyze the attached file I've shared. Describe what is in it in detail and answer any questions about it.`;
          }
        }

        if (isImageGen || isImageEdit) {
          const targetRatio = body.aspectRatio || "1:1";
          const rawPrompt =
            userText ||
            (isImageEdit
              ? "Enhance and refine this image with photorealistic detail"
              : "A stunning creative artwork");
          const cleanSubject =
            rawPrompt
              .replace(
                /^(?:please\s+)?(?:can you\s+)?(?:generate|create|draw|make|paint|illustrate|design|render|show me|give me|bring me)\s+(?:(?:a|an|the)\s+)?(?:(?:high[- ]res(?:olution)?|realistic|ai)\s+)?(?:(?:image|picture|photo|pic|artwork|illustration|drawing)s?\s*(?:of\s+)?)?/i,
                "",
              )
              .trim() || rawPrompt;

          const includeTextAnswers = wantsTextAlongsideImage(userText);

          // Generate companion text answers in parallel when user asks for answers + an image or asks multiple things
          const companionTextPromise = includeTextAnswers
            ? (async (): Promise<string> => {
                const directMath = solveMathDirectly(userText);
                const [webSummary, weatherInfo, financeInfo] = await Promise.all([
                  fetchLiveWebGrounding(userText).catch(() => null),
                  /\b(weather|temperature|forecast)\b/i.test(userText)
                    ? fetchLiveWeather(userText).catch(() => null)
                    : Promise.resolve(null),
                  /\b(price|bitcoin|btc|eth|dollar|rupee|inr|usd|stock|gold)\b/i.test(userText)
                    ? fetchLiveFinancials(userText).catch(() => null)
                    : Promise.resolve(null),
                ]);

                const liveDataNote = [directMath, financeInfo, weatherInfo, webSummary]
                  .filter(Boolean)
                  .join("\n\n");

                try {
                  const enrichedUserPrompt = `${userText}${liveDataNote ? `\n\n[LIVE VERIFIED CONTEXT]:\n${liveDataNote}` : ""}\n\n(Note: My AI Image is already generating the visual image directly for the user alongside your reply. Answer all questions, explanations, lists, or tasks requested above clearly and thoroughly. Do NOT include any markdown image links ![...](...) or Google/external image URLs in your text.)`;

                  const conversationContents = await buildSanitizedMultiturnContents(
                    body.messages,
                    enrichedUserPrompt,
                    hasAttachments ? attachmentsList : undefined,
                  );

                  const geminiAi = await getGeminiClient();
                  if (geminiAi && !isGeminiTextOnCooldown()) {
                    for (const modelName of GEMINI_TEXT_MODELS) {
                      if (isGeminiModelOnCooldown(modelName)) continue;
                      try {
                        const response = await withTimeout(
                          geminiAi.models.generateContent({
                            model: modelName,
                            contents: conversationContents as any,
                            config: {
                              systemInstruction: body.memoryContext
                                ? `${SYSTEM_INSTRUCTION}\n\n${body.memoryContext}`
                                : SYSTEM_INSTRUCTION,
                              ...(modelName === "gemini-4-hydrogen"
                                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                                : {}),
                            },
                          }),
                          24000,
                          `Companion(${modelName})`,
                        );
                        const parsed = extractGeminiResponseText(response);
                        if (parsed) {
                          return parsed
                            .replace(/!\[[^\]]*\]\(https?:\/\/[^)]+\)/gi, "")
                            .trim();
                        }
                      } catch (err) {
                        if (isGeminiQuotaOrRateLimitError(err)) {
                          markGeminiModelQuotaHit(modelName, err);
                          continue;
                        }
                      }
                    }
                  }

                  if (hasExternalTextProviderConfigured()) {
                    const { askModel } = await import("@/lib/ai-providers.server");
                    const modelReply = await askModel("myai", SYSTEM_INSTRUCTION, enrichedUserPrompt, {
                      allowTemplateFallback: false,
                    });
                    if (
                      modelReply &&
                      modelReply.trim() &&
                      !/^Here is the comprehensive response for your query:/i.test(modelReply.trim())
                    ) {
                      return modelReply
                        .trim()
                        .replace(/!\[[^\]]*\]\(https?:\/\/[^)]+\)/gi, "")
                        .trim();
                    }
                  }
                } catch {
                  // fallback below
                }

                if (liveDataNote) {
                  return liveDataNote;
                }
                return `Here is the My AI Image generated for **"${cleanSubject}"** along with your response.`;
              })()
            : Promise.resolve("");

          let imageCompanionText = "";
          const imageGenerationPromise = (async () => {
            try {
              if (hasAttachments) {
                const targetCount = attachmentsList.length;
                const editPromises = attachmentsList.map(async (att) => {
                  const mime = att.mime || "image/jpeg";
                  try {
                    return await editImageDetailed(
                      att.dataUrl,
                      mime,
                      rawPrompt,
                      {
                        aspectRatio: targetRatio,
                        imageModel: body.imageModel,
                        imageSize: body.imageSize,
                        style: body.imageStyle,
                        styleProfile: body.trainedStyleProfile,
                      },
                    );
                  } catch {
                    return {
                      imageUrl: generateEditorialSlideSvg(cleanSubject || rawPrompt, targetRatio, body.imageStyle),
                      modelUsed: "editorial-svg",
                      engineLabel: "Vector Studio",
                    };
                  }
                });

                const results = await Promise.all(editPromises);
                for (let i = 0; i < targetCount; i++) {
                  const r = results[i];
                  assistantImagesList.push(
                    r?.imageUrl || generateEditorialSlideSvg(cleanSubject || rawPrompt, targetRatio, body.imageStyle),
                  );
                  if (!usedImageEngine && r?.engineLabel) usedImageEngine = r.engineLabel;
                  if (!usedImageModelId && r?.modelUsed) usedImageModelId = r.modelUsed;
                  if (!imageCompanionText && r?.companionText) imageCompanionText = r.companionText;
                }
                assistantImage = assistantImagesList[0] || null;
              } else if (isImageEdit && body.originalImageUrl) {
                let resImgUrl = "";
                try {
                  const edited = await editImageDetailed(
                    body.originalImageUrl,
                    "image/jpeg",
                    rawPrompt,
                    {
                      aspectRatio: targetRatio,
                      imageModel: body.imageModel,
                      imageSize: body.imageSize,
                      style: body.imageStyle,
                      styleProfile: body.trainedStyleProfile,
                    },
                  );
                  resImgUrl = edited.imageUrl;
                  usedImageEngine = edited.engineLabel;
                  usedImageModelId = edited.modelUsed;
                  if (edited.companionText) imageCompanionText = edited.companionText;
                } catch {
                  resImgUrl = generateEditorialSlideSvg(cleanSubject || rawPrompt, targetRatio, body.imageStyle);
                  usedImageEngine = "Vector Studio";
                }
                assistantImagesList.push(resImgUrl);
                assistantImage = resImgUrl;
              } else {
                // Image generation without attachments: 1 by default; 2..6 when user explicitly asks for multiple
                const imagePrompts = buildImagePromptsAndCount(userText, cleanSubject);
                const genPromises = imagePrompts.map(async (imgPrompt, idx) => {
                  try {
                    return await generateImageDetailed(
                      imgPrompt,
                      {
                        aspectRatio: targetRatio,
                        speedOptimized: false,
                        style: body.imageStyle,
                        imageModel: body.imageModel,
                        imageSize: body.imageSize,
                        styleProfile: body.trainedStyleProfile,
                      },
                    );
                  } catch {
                    return {
                      imageUrl: generateEditorialSlideSvg(`${cleanSubject} ${idx + 1}`, targetRatio, body.imageStyle),
                      modelUsed: "editorial-svg",
                      engineLabel: "Vector Studio",
                    };
                  }
                });

                const results = await Promise.allSettled(genPromises);
                for (let i = 0; i < imagePrompts.length; i++) {
                  const r = results[i];
                  const val = r?.status === "fulfilled" && r.value
                    ? r.value
                    : {
                        imageUrl: generateEditorialSlideSvg(`${cleanSubject} ${i + 1}`, targetRatio, body.imageStyle),
                        modelUsed: "editorial-svg",
                        engineLabel: "Vector Studio",
                      };
                  assistantImagesList.push(val.imageUrl);
                  if (!usedImageEngine && val.engineLabel) usedImageEngine = val.engineLabel;
                  if (!usedImageModelId && val.modelUsed) usedImageModelId = val.modelUsed;
                  if (!imageCompanionText && "companionText" in val && val.companionText) {
                    imageCompanionText = val.companionText;
                  }
                }
                assistantImage = assistantImagesList[0] || null;
              }
            } catch {
              const targetCount = hasAttachments ? attachmentsList.length : 1;
              for (let i = 0; i < targetCount; i++) {
                assistantImagesList.push(
                  generateEditorialSlideSvg(userText || "Artwork", targetRatio, body.imageStyle),
                );
              }
              assistantImage = assistantImagesList[0] || null;
              usedImageEngine = usedImageEngine || "Vector Studio";
            }
          })();

          const [companionText] = await Promise.all([
            companionTextPromise,
            imageGenerationPromise,
          ]);
          assistantText = companionText || imageCompanionText || "";
        } else if (rawWantsUrl && !hasAttachments && !hasFolderAttachments) {
          const cleanTopic = userText
            .replace(/^(?:please\s+)?(?:can you\s+)?(?:create|build|make|generate|launch|publish|host)\s+(?:me\s+)?(?:a|an|my)?\s*(?:live\s+)?(?:website|web\s*site|web\s*page|landing\s*page|web\s*app|site|url|link)\s*(?:for|about|on|of)?\s*/i, "")
            .trim() || "My AI Web App";
          const siteTitle = cleanTopic
            .split(/\s+/)
            .slice(0, 5)
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
          const html = generateDomainPreviewHtml({
            appName: siteTitle,
            description: `Interactive web application created from My AI Pro Chatbot for: ${cleanTopic}`,
            idea: userText,
            stack: "Responsive HTML5 + Tailwind CSS + Interactive JS",
            moduleCount: 3,
            model: body.model || "myai",
          });
          const slugCandidate = `${siteTitle}-${Date.now().toString(36).slice(-4)}`;
          const published = publishHtmlToRegistry({
            slug: slugCandidate,
            name: siteTitle,
            description: `Created via My AI Pro Chatbot: ${cleanTopic}`,
            preview_html: html,
          });
          const origin = new URL(request.url).origin;
          publishedUrl = `/p/${published.slug}`;
          publishedSiteName = published.name;
          assistantText = [
            `I have built and published a live responsive website for **${published.name}**.`,
            "",
            `• **Live URL**: ${origin}${publishedUrl}`,
            `• **Interactive Preview**: Click **Open Live Website** below to launch it immediately, or open it in the No-Code Builder to customize every component.`,
          ].join("\n");
        } else {
          // 2. CHECK FOR CAPABILITY DEMONSTRATION (YouTube + Google Images integration)
          if (!isCodingTask && !hasAttachments && !hasFolderAttachments && detectCapabilityDemonstration(userText)) {
            const [ytMedia, gImages] = await Promise.all([
              searchYouTubeMedia("Imagine Dragons Believer"),
              fetchGoogleWebImages("Taj Mahal India", 2),
            ]);

            const vidId = ytMedia?.videoId || "7wtfhZwyrcc";
            const vidTitle = ytMedia?.title || "Imagine Dragons - Believer";

            const imgList =
              gImages && gImages.length > 0
                ? gImages
                : [
                    {
                      url: "https://img-s-msn-com.akamaized.net/tenant/amp/entityid/AA29GgjK.img?w=768&h=481&m=6",
                      title: "Taj Mahal - Agra, India",
                    },
                    {
                      url: "https://img-s-msn-com.akamaized.net/tenant/amp/entityid/AA29G3wT.img?w=768&h=512&m=6",
                      title: "Taj Mahal Sunset View",
                    },
                  ];

            assistantText = [
              "Yes! I am fully integrated to **play videos directly from YouTube** and **bring live images from Google** right inside our chat.",
              "",
              "Here is a live demonstration showing both integrated capabilities in action:",
              "",
              "### 🎬 Integrated YouTube Video Player",
              `Here is **${vidTitle}** on YouTube. You can play and watch it directly here in the chat:`,
              "",
              `https://www.youtube.com/watch?v=${vidId}`,
              "",
              "### 🖼️ Real Google Images",
              "Here are live high-resolution images fetched from Google:",
              "",
              imgList.map((img) => `![${img.title}](${img.url})`).join("\n\n"),
              "",
              "---",
              "### 💡 How to use anytime:",
              "• **Play YouTube Videos**: Simply ask *'Play Believer on YouTube'*, *'Play cricket highlights'*, or *'Watch Ed Sheeran Shape of You'*, and I will embed the player right here.",
              "• **Bring Google Images**: Ask *'Bring images from Google of Taj Mahal'*, *'Show pictures of golden retrievers'*, or *'Google images of Ferrari'*, and I will display real Google Images for you.",
              "• **Live Intelligence**: All existing real-time web search, live market prices, and fast AI responses remain 100% active and fast!",
            ].join("\n");

            assistantImage = imgList[0]?.url || null;
          } else {
              // 2.1 CHECK FOR REAL INTERNET / GOOGLE IMAGES REQUEST
            const gImgReq = !isCodingTask ? (internetImgReq || isGoogleImageRequest(userText, priorHistory)) : null;
            if (gImgReq) {
              const [images, summary] = await Promise.all([
                fetchGoogleWebImages(gImgReq.topic, 4),
                fetchLiveWebGrounding(gImgReq.topic),
              ]);

              const topicName = gImgReq.topic;
              if (images && images.length > 0) {
                const proxiedUrls = images.map((img) => `/api/image-proxy?url=${encodeURIComponent(img.url)}`);
                assistantImage = proxiedUrls[0];
                proxiedUrls.forEach((u) => assistantImagesList.push(u));
                usedImageEngine = images[0]?.source ? `Internet · ${images[0].source}` : "Internet Web Search";
                usedImageModelId = "internet-web";
                const summaryPart = summary ? `\n\n${summary}` : "";

                assistantText = [
                  `Here are real images of **${topicName}** from the internet:`,
                  summaryPart,
                ]
                  .filter(Boolean)
                  .join("\n\n");
              } else {
                assistantText = `Here is information on **${topicName}** from the internet:\n\n${summary || "I could not reach external image hosts for that query right now — please try refining your search terms."}`;
              }
            } else {
              // 2.2 CHECK FOR DEVICE CONTROL / APP LAUNCH / PURE LINK-OPEN REQUEST
              const detectedUrls = extractUrlsFromPrompt(userText);
              const withoutUrls = detectedUrls.reduce((acc, u) => {
                const withoutProto = u.replace(/^https?:\/\//i, "");
                return acc.replace(u, " ").replace(withoutProto, " ");
              }, userText);
              const remainingLinkWords = withoutUrls
                .replace(/[.,!?;:'"()[\]{}]/g, " ")
                .split(/\s+/)
                .map((w) => w.trim().toLowerCase())
                .filter(Boolean)
                .filter(
                  (w) =>
                    ![
                      "please",
                      "can",
                      "you",
                      "could",
                      "would",
                      "open",
                      "visit",
                      "go",
                      "to",
                      "browse",
                      "launch",
                      "load",
                      "navigate",
                      "show",
                      "pull",
                      "up",
                      "and",
                      "the",
                      "a",
                      "an",
                      "link",
                      "website",
                      "url",
                      "page",
                      "site",
                      "web",
                      "browser",
                      "in",
                      "on",
                      "for",
                      "me",
                      "my",
                      "now",
                    ].includes(w),
                );
              const hasLinkFollowupTask = detectedUrls.length > 0 && remainingLinkWords.length > 0;
              const devCmd =
                !isCodingTask && !hasAttachments && !hasFolderAttachments
                  ? detectDeviceCommand(userText)
                  : null;
              const shouldShortCircuitDeviceCmd =
                Boolean(devCmd) && !(devCmd?.action === "open_url" && hasLinkFollowupTask);

              if (shouldShortCircuitDeviceCmd && devCmd) {
                const lines = [
                  `action: ${devCmd.action}`,
                  `app: ${devCmd.app || ""}`,
                  `title: ${devCmd.title}`,
                  `details: ${devCmd.details}`,
                  devCmd.scheme ? `scheme: ${devCmd.scheme}` : "",
                  devCmd.web_fallback ? `web_fallback: ${devCmd.web_fallback}` : "",
                  devCmd.intent ? `intent: ${devCmd.intent}` : "",
                  devCmd.number ? `number: ${devCmd.number}` : "",
                  devCmd.query ? `query: ${devCmd.query}` : "",
                ].filter(Boolean);

                assistantText = [
                  devCmd.action === "open_url"
                    ? `Opening **${devCmd.app || devCmd.web_fallback}** for you.`
                    : `I've sent the command to your device to **${devCmd.title}**.`,
                  "",
                  "```device_action",
                  lines.join("\n"),
                  "```",
                ].join("\n");
              } else {
                // 3. CHECK FOR YOUTUBE VIDEO REQUEST (only when no local video/folder attachment is uploaded)
                const videoInfo =
                  !isCodingTask && !hasAttachments && !hasFolderAttachments
                    ? detectVideoRequest(userText)
                    : null;
                if (videoInfo) {
                  const media = await searchYouTubeMedia(videoInfo.topic);
                  const vidTopic = media?.title || videoInfo.topic;
                  const vidId = media?.videoId || "jfKfPfyJRdk";
                  assistantText = [
                    `Here is **${vidTopic}** on YouTube:`,
                    "",
                    `https://www.youtube.com/watch?v=${vidId}`,
                    "",
                    `You can play and watch it directly here in the chat!`,
                  ].join("\n");
                } else {
              // 4. CHECK FOR LEADERSHIP / MANVITH / CEO QUERY
              if (detectManvithQuery(userText)) {
                assistantText =
                  "**Manvith** is the **Co-CEO, Managing Director, Advertising Director, and Co-Founder of My AI Pro**.";
              } else if (detectCeoQuery(userText)) {
                if (/\b(co-?ceo|ko-?ceo|both|founders|leadership|team)\b/i.test(userText)) {
                  assistantText =
                    "The leadership of My AI Pro:\n- **CEO**: **Bhavyash**\n- **Co-CEO, Managing Director, Advertising Director & Co-Founder**: **Manvith**";
                } else if (/\bmaya\b/i.test(userText)) {
                  assistantText = "Maya CEO is **Bhavyash**.";
                } else {
                  assistantText = "The CEO of My AI is **Bhavyash**.";
                }
              } else {
                // 5. CHECK FOR DIRECT MATH
                const directMath = !isCodingTask && !hasAttachments && !hasFolderAttachments ? solveMathDirectly(userText) : null;
                if (directMath) {
                  assistantText = directMath;
                } else if (isCodingTask) {
                  // 5.5 DEDICATED CODING ENGINE: Write, Edit, Explain & Solve Code
                  const modeDirective =
                    codeReq.mode === "edit"
                      ? "\n[ACTIVE TASK: EDIT / REFACTOR CODE] Apply the requested edits or refactoring accurately, output the complete updated runnable code in a fenced markdown block, and briefly highlight the changes made."
                      : codeReq.mode === "explain"
                        ? "\n[ACTIVE TASK: EXPLAIN CODE] Explain clearly what the code does, walk through its logic step-by-step, and note any important patterns, edge cases, or complexity."
                        : codeReq.mode === "solve"
                          ? "\n[ACTIVE TASK: SOLVE / DEBUG CODE] Diagnose the bug, error, or coding problem, explain the root cause or algorithm, and provide the complete working code solution."
                          : "\n[ACTIVE TASK: WRITE CODE] Write complete, clean, well-structured, runnable code in a fenced markdown block with a clear explanation of how to use it.";

                  const codeIntentFull = classifyCodingIntent(userText, body.messages);
                  const priorCodeState = extractCodebaseStateFromHistory(body.messages);
                  const statefulCodingSystem = buildCodingSystemPrompt({
                    mode: codeReq.mode,
                    isGame: codeIntentFull.isGame,
                    priorCodeState,
                    memoryContext: body.memoryContext,
                  });

                  const attachmentCodeNote = hasRealImageAttachments
                    ? `\n[CODE / ERROR SCREENSHOT ATTACHED]: Carefully read and transcribe any code, terminal output, or error stack trace in the attached image(s) and fulfill the user's request.`
                    : "";
                  const folderCodeNote =
                    hasFolderAttachments && body.folderContext?.trim()
                      ? `\n\n[UPLOADED FOLDER / CODEBASE CONTEXT]:\n${body.folderContext.slice(0, 56000)}`
                      : "";
                  const codingUrlsCtx =
                    detectedUrls.length > 0
                      ? await withTimeout(fetchUrlsContext(detectedUrls), 7500, "UrlFetchCode").catch(() => null)
                      : null;
                  const urlCodeNote =
                    codingUrlsCtx?.contextText
                      ? `\n\n[LIVE FETCHED WEBSITE CONTENT FOR USER LINKS]:\n${codingUrlsCtx.contextText}`
                      : "";

                  const codingPrompt = `${userText}${attachmentCodeNote}${folderCodeNote}${urlCodeNote}`;
                  const codingConversation = await buildSanitizedMultiturnContents(
                    body.messages,
                    codingPrompt,
                    attachmentsList,
                  );

                  if (body.aiSettings?.customApiKey && body.aiSettings.provider && body.aiSettings.provider !== "default") {
                    const customCodeMsgs = (body.messages || []).slice(-10).map((m, idx, arr) => ({
                      role: m.role,
                      content: idx === arr.length - 1 ? codingPrompt : m.content,
                    }));
                    assistantText = (await callCustomAIProvider({
                      provider: body.aiSettings.provider,
                      apiKey: body.aiSettings.customApiKey,
                      system: `${statefulCodingSystem}\n${modeDirective}`,
                      messages: customCodeMsgs.length > 0 ? customCodeMsgs : [{ role: "user", content: codingPrompt }],
                    })) || "";
                  }

                  if (body.isRetry) {
                    clearGeminiTextCooldown();
                  }
                  const geminiAiCode = !assistantText && !body.aiSettings?.disableGemini ? await getGeminiClient() : null;
                  if (geminiAiCode && !isGeminiTextOnCooldown()) {
                    for (const modelName of GEMINI_TEXT_MODELS) {
                      if (isGeminiModelOnCooldown(modelName)) {
                        geminiQuotaHit = true;
                        continue;
                      }
                      for (let attempt = 0; attempt < 2; attempt++) {
                        try {
                          const response = await withTimeout(
                            geminiAiCode.models.generateContent({
                              model: modelName,
                              contents: codingConversation as any,
                              config: {
                                systemInstruction: `${statefulCodingSystem}\n${modeDirective}`,
                                ...(modelName.startsWith("gemini-4")
                                  ? {
                                      thinkingConfig: {
                                        thinkingLevel: ThinkingLevel.LOW,
                                      },
                                    }
                                  : {}),
                              },
                            }),
                            42000,
                            `CodeChat(${modelName})`,
                          );

                          const parsedCode = extractGeminiResponseText(response);
                          if (parsedCode) {
                            assistantText = parsedCode;
                            break;
                          }
                          break;
                        } catch (err) {
                          lastGeminiError = err;
                          if (isGeminiQuotaOrRateLimitError(err)) {
                            geminiQuotaHit = true;
                            markGeminiModelQuotaHit(modelName, err);
                            break;
                          }
                          if (attempt === 0 && isGeminiTransientError(err)) {
                            await new Promise((r) => setTimeout(r, 700 + Math.random() * 400));
                            continue;
                          }
                          break;
                        }
                      }
                      if (assistantText) break;
                    }
                  } else if (!assistantText && !body.aiSettings?.disableGemini && isGeminiTextOnCooldown()) {
                    geminiQuotaHit = true;
                  }

                  if (!assistantText && hasExternalTextProviderConfigured()) {
                    try {
                      const { askModel } = await import("@/lib/ai-providers.server");
                      assistantText = await askModel(
                        "myai",
                        `${statefulCodingSystem}\n${modeDirective}`,
                        codingPrompt,
                        { allowTemplateFallback: false },
                      );
                    } catch {
                      // ignore
                    }
                  }

                  if (assistantText && priorCodeState.hasExistingCode) {
                    const patched = applyIncrementalPatches(
                      priorCodeState.latestCode,
                      priorCodeState.language,
                      assistantText,
                    );
                    if (patched.usedPatches) {
                      assistantText = patched.mergedResponse;
                    }
                  }

                  if (!assistantText) {
                    const isQuota = geminiQuotaHit || isGeminiTextOnCooldown();
                    return new Response(
                      JSON.stringify({
                        error: isQuota
                          ? formatGeminiQuotaErrorMessage(lastGeminiError)
                          : "Unable to generate code response right now. Please try again.",
                      }),
                      { status: isQuota ? 429 : 503, headers: { "content-type": "application/json" } },
                    );
                  }
                } else {
                  // 6. ULTRA-FAST REAL-TIME GROUNDING with Google Search, Wikipedia & live APIs
                  const electionData = !hasAttachments ? detectElectionQuery(userText) : null;
                  const isFinancialQuery = !hasAttachments && /\b(stock|crypto|bitcoin|btc|eth|sol|price|rate|rupee|inr|dollar|usd|market|valuation|net worth|gold|silver|currency|exchange)\b/i.test(userText);
                  const isSportsQuery = !hasAttachments && /\b(score|match|cricket|ipl|football|soccer|nba|nfl|tennis|who won)\b/i.test(userText);
                  const isWeatherQuery = !hasAttachments && /\b(weather|temperature|forecast|rain|climate)\b/i.test(userText);

                  // Run live web grounding only when the query asks for factual/real-world/current lookup (with hard 2.6s timeout)
                  const isCasualOrCreative =
                    /^(hi|hello|hey|yo|greetings|thanks|thank you|ok|okay|bye|good morning|good afternoon|good evening|good night|how are you)[!.,?\s]*$/i.test(
                      userText.trim(),
                    ) ||
                    /^(?:write|compose|tell|create)\s+(?:me\s+)?(?:a|an)?\s*(?:poem|story|joke|riddle|song lyrics|email|letter)\b/i.test(
                      userText.trim(),
                    );
                  const isIdentityOrSelfQuery =
                    /^(?:who|what)\s+(?:are\s+you|is\s+your\s+name|created\s+you|made\s+you|built\s+you|model\s+(?:are\s+you|is\s+this))\b|\b(tell\s+me\s+about\s+yourself|introduce\s+yourself)\b/i.test(
                      userText.trim(),
                    );
                  const needsFactualGrounding =
                    !isIdentityOrSelfQuery &&
                    (shouldUseGeminiGoogleSearch(userText) ||
                      /\b(who\s+is|current\s+(?:president|prime\s+minister|chief\s+minister|ceo|governor)|latest\s+news|today'?s|2024|2025|2026|weather|stock\s+price|crypto\s+price|exchange\s+rate|live\s+score|match\s+score|election\s+results)\b/i.test(
                        userText,
                      ));
                  const isSearchNeeded =
                    !hasAttachments &&
                    userText.trim().length > 3 &&
                    !isCasualOrCreative &&
                    needsFactualGrounding;

                  // Parallel non-blocking lookups including SSRF-safe live URL content fetching
                  const [liveSports, liveFinancials, liveWeather, liveWiki, liveUrls] = await Promise.all([
                    isSportsQuery ? withTimeout(fetchLiveSportsScores(userText), 3000, "Sports").catch(() => null) : Promise.resolve(null),
                    isFinancialQuery ? withTimeout(fetchLiveFinancials(userText), 3000, "Financials").catch(() => null) : Promise.resolve(null),
                    isWeatherQuery ? withTimeout(fetchLiveWeather(userText), 3000, "Weather").catch(() => null) : Promise.resolve(null),
                    isSearchNeeded ? withTimeout(fetchLiveWebGrounding(userText), 3000, "LiveSearch").catch(() => null) : Promise.resolve(null),
                    detectedUrls.length > 0 ? withTimeout(fetchUrlsContext(detectedUrls), 7500, "UrlFetch").catch(() => null) : Promise.resolve(null),
                  ]);

                  let liveContext = "";
                  if (electionData) {
                    liveContext += `\n[RECENT ELECTIONS & CERTIFIED REAL-WORLD RESULTS]:\n${electionData}\n`;
                  }
                  if (liveUrls?.contextText) {
                    liveContext += `\n[LIVE FETCHED WEBSITE CONTENT FOR USER LINKS]:\n${liveUrls.contextText}\n`;
                  }
                  if (liveWiki) {
                    liveContext += `\n[REAL-TIME LIVE GOOGLE SEARCH & WEB GROUNDING]:\n${liveWiki}\n`;
                  }
                  if (liveSports) {
                    liveContext += `\n[REAL-TIME LIVE SPORTS & MATCH SCORES]:\n${liveSports}\n`;
                  }
                  if (liveWeather) {
                    liveContext += `\n[REAL-TIME WEATHER DATA]:\n${liveWeather}\n`;
                  }
                  if (liveFinancials) {
                    liveContext += `\n[LIVE FINANCIAL MARKET & CURRENCY EXCHANGE DATA]:\n${liveFinancials}\n`;
                  }
                  if (hasFolderAttachments && body.folderContext?.trim()) {
                    liveContext += `\n[UPLOADED FOLDER / PROJECT FILES]:\nYou have FULL visibility into the user's uploaded folder structure and file contents below. Analyze the directory tree and source files directly, cite real file paths and symbols you observe, and answer or execute any requested tasks accurately.\n\n${body.folderContext.slice(0, 56000)}\n`;
                  }
                  if (hasAttachments) {
                    if (hasVideoAttachments) {
                      liveContext += `\n[MULTIMODAL VIDEO ANALYSIS INSTRUCTION]: The user has uploaded a video file! Visual keyframes extracted chronologically across the video (and the raw video clip when available) are attached. Thoroughly examine the video scenes, actions, movement, text overlays, visible objects, and environment. Provide a clear timestamped breakdown (e.g. 0s, 3s, 6s) describing what happens across the scenes, summarize the video, read any on-screen text, and offer helpful insights or editing suggestions.\n`;
                    } else if (hasRealImageAttachments) {
                      liveContext += `\n[MULTIMODAL IMAGE ANALYSIS INSTRUCTION]: The user has attached ${attachmentsList.length} image(s) (either uploaded or snapped live with device camera). Thoroughly analyze all visible elements: identify objects, read and extract any text/numbers (OCR), interpret graphs or diagrams, diagnose errors or code screenshots, and provide clear, comprehensive insights.\n`;
                    }
                  }

                  // Check if the user is asking for PDF, Presentations, Spreadsheets, TV Install, or Video Text
                  const wantsPdfDoc = /\b(pdf|document|report|invoice|resume|letter|contract|proposal|certificate|syllabus|guide)\b/i.test(userText);
                  const wantsSpreadsheet = /\b(spreadsheet|excel|xlsx|xls|csv|sheet|table|schedule|budget|ledger|tracker|roster|inventory)\b/i.test(userText);
                  const wantsPresentation = /\b(presentation|slides|slide deck|powerpoint|ppt|pitch deck)\b/i.test(userText);
                  const wantsTvInstall = /\b(tv|smart tv|android tv|fire tv|apple tv|sideload|adb|install.*device|install.*mobile|install.*phone)\b/i.test(userText);
                  const wantsVideoText = /\b(add.*text.*video|video.*text|subtitles.*video|edit.*video)\b/i.test(userText);

                  if (wantsTvInstall) {
                    liveContext += `\n[SMART TV & MOBILE DEVICE SIDELOAD INSTRUCTION]: The user is asking to install an app or repository on their Smart TV or mobile device. Confirm that the Full-Access Device & Sideload Bridge is active with Wireless ADB Port 5555 and PWA/APK packaging. Provide clear guidance on connecting their Smart TV over local Wi-Fi and grant permissions.\n`;
                  }
                  if (wantsVideoText) {
                    liveContext += `\n[VIDEO TEXT STUDIO & EDITING INSTRUCTION]: The user is asking to add text, subtitles, or titles to their video. Confirm that the Video Text Studio is active. Provide creative title/caption recommendations with timestamp suggestions.\n`;
                  }
                  if (wantsPresentation) {
                    liveContext += `\n[PRESENTATION / SLIDE DECK INSTRUCTION]: The user is requesting a presentation or slide deck. Present 4 to 6 clearly structured slides with: '### Slide [N]: [Slide Title]', followed by 3-4 bullet points and 'Notes: [Speaker notes]'. Our interface will render an interactive Slide Deck with a 'Continue to Edit' button allowing the user to open and edit the slides!\n`;
                  }
                  if (wantsPdfDoc) {
                    liveContext += `\n[PDF GENERATION & EDITING INSTRUCTION]: The user is requesting to generate or edit a PDF document. Write a complete, well-structured, professional document using clear Markdown headings (#, ##, ###), bullet points, and tables where appropriate. Do NOT say you cannot create PDFs — our interface automatically compiles your response into a downloadable & editable PDF document for the user!\n`;
                  }
                  if (wantsSpreadsheet) {
                    liveContext += `\n[SPREADSHEET / EXCEL / CSV GENERATION & EDITING INSTRUCTION]: The user is requesting to generate or edit a spreadsheet, Excel sheet, or table. You MUST include a complete, well-structured Markdown Table (| Column 1 | Column 2 | ...) with realistic, thorough rows and columns fulfilling their request. If they provided existing spreadsheet/CSV rows or asked to edit columns/cells, apply their exact edits to the table. Do NOT say you cannot create spreadsheets or Excel files — our interface automatically renders your Markdown table inside an interactive Spreadsheet Editor with 1-click CSV, Excel (.xls), and PDF export!\n`;
                  }

                  const currentDateLabel = new Date().toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  });
                  const promptWithLiveContext = liveContext
                    ? `${userText}\n\n[LIVE ATTACHED & REAL-TIME GROUNDING CONTEXT (As of ${currentDateLabel})]:\n${liveContext}\n\n(IMPORTANT INSTRUCTION: Use the verified context, attached files/video keyframes/folder files, and live website content above to complete the user's request accurately and thoroughly. Do NOT claim you cannot see uploaded videos, folders, or opened links — read and answer directly from the context and attached frames provided.)`
                    : userText;

                  // Build sanitized, strictly alternating multiturn contents
                  const conversationContents = await buildSanitizedMultiturnContents(
                    body.messages,
                    promptWithLiveContext,
                    attachmentsList,
                  );

                  if (body.aiSettings?.customApiKey && body.aiSettings.provider && body.aiSettings.provider !== "default") {
                    const customMsgs = (body.messages || []).map((m, idx, arr) => ({
                      role: m.role,
                      content: idx === arr.length - 1 ? promptWithLiveContext : m.content,
                    }));
                    assistantText = (await callCustomAIProvider({
                      provider: body.aiSettings.provider,
                      apiKey: body.aiSettings.customApiKey,
                      system: SYSTEM_INSTRUCTION,
                      messages: customMsgs.length > 0 ? customMsgs : [{ role: "user", content: promptWithLiveContext }],
                    })) || "";
                  }

                  if (body.isRetry) {
                    clearGeminiTextCooldown();
                  }
                  const geminiAiChat = !assistantText && !body.aiSettings?.disableGemini ? await getGeminiClient() : null;
                  if (geminiAiChat && !isGeminiTextOnCooldown()) {
                    const useGoogleSearch =
                      !hasAttachments &&
                      !hasFolderAttachments &&
                      !liveContext &&
                      shouldUseGeminiGoogleSearch(userText) &&
                      !isGeminiSearchOnCooldown();

                    for (const modelName of GEMINI_TEXT_MODELS) {
                      if (isGeminiModelOnCooldown(modelName)) {
                        geminiQuotaHit = true;
                        continue;
                      }
                      const sysInst = body.memoryContext
                        ? `${SYSTEM_INSTRUCTION}\n\n${body.memoryContext}`
                        : SYSTEM_INSTRUCTION;
                      const trySearchTool = useGoogleSearch && !isGeminiSearchOnCooldown();
                      const tryUrlContextTool =
                        detectedUrls.length > 0 &&
                        !hasAttachments &&
                        !trySearchTool &&
                        !isGeminiSearchOnCooldown();
                      const toolConfig = trySearchTool
                        ? [{ googleSearch: {} }]
                        : tryUrlContextTool
                          ? [{ urlContext: {} }]
                          : undefined;

                      for (let attempt = 0; attempt < 2; attempt++) {
                        try {
                          const response = await withTimeout(
                            geminiAiChat.models.generateContent({
                              model: modelName,
                              contents: conversationContents as any,
                              config: {
                                systemInstruction: sysInst,
                                ...(toolConfig ? { tools: toolConfig as any } : {}),
                                ...(modelName.startsWith("gemini-4")
                                  ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                                  : {}),
                              },
                            }),
                            28000,
                            `Chat(${modelName})`,
                          );

                          const parsed = extractGeminiResponseText(response);
                          if (parsed) {
                            assistantText = parsed;
                            break;
                          }
                          break;
                        } catch (err: any) {
                          lastGeminiError = err;
                          if (isGeminiQuotaOrRateLimitError(err)) {
                            geminiQuotaHit = true;
                            if (trySearchTool || tryUrlContextTool) {
                              if (trySearchTool) markGeminiSearchQuotaHit(err);
                              // Fall back to plain generateContent once on this model using injected live web/URL context
                              try {
                                const retryRes = await withTimeout(
                                  geminiAiChat.models.generateContent({
                                    model: modelName,
                                    contents: conversationContents as any,
                                    config: {
                                      systemInstruction: sysInst,
                                      ...(modelName.startsWith("gemini-4")
                                        ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                                        : {}),
                                    },
                                  }),
                                  26000,
                                  `ChatRetry(${modelName})`,
                                );
                                const retryParsed = extractGeminiResponseText(retryRes);
                                if (retryParsed) {
                                  assistantText = retryParsed;
                                  break;
                                }
                              } catch (retryErr: any) {
                                lastGeminiError = retryErr;
                                if (isGeminiQuotaOrRateLimitError(retryErr)) {
                                  markGeminiModelQuotaHit(modelName, retryErr);
                                  break;
                                }
                              }
                            } else {
                              markGeminiModelQuotaHit(modelName, err);
                              break;
                            }
                          } else if (trySearchTool || tryUrlContextTool || hasAttachments) {
                            // For videos, try keyframe-only JPEGs first before stripping all media to text
                            const fallbackContents = hasVideoAttachments
                              ? await buildSanitizedMultiturnContents(
                                  body.messages,
                                  promptWithLiveContext,
                                  attachmentsList,
                                  { includeFullVideoInline: false },
                                )
                              : hasAttachments
                                ? buildTextOnlyContents(conversationContents)
                                : conversationContents;
                            try {
                              const retryRes = await withTimeout(
                                geminiAiChat.models.generateContent({
                                  model: modelName,
                                  contents: fallbackContents as any,
                                  config: {
                                    systemInstruction: sysInst,
                                    ...(modelName.startsWith("gemini-4")
                                      ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                                      : {}),
                                  },
                                }),
                                26000,
                                `ChatFallback(${modelName})`,
                              );
                              const retryParsed = extractGeminiResponseText(retryRes);
                              if (retryParsed) {
                                assistantText = retryParsed;
                                break;
                              }
                            } catch (retryErr: any) {
                              lastGeminiError = retryErr;
                              if (hasVideoAttachments) {
                                try {
                                  const textRetry = await withTimeout(
                                    geminiAiChat.models.generateContent({
                                      model: modelName,
                                      contents: buildTextOnlyContents(conversationContents) as any,
                                      config: { systemInstruction: sysInst },
                                    }),
                                    20000,
                                    `ChatVideoTextFallback(${modelName})`,
                                  );
                                  const textParsed = extractGeminiResponseText(textRetry);
                                  if (textParsed) {
                                    assistantText = textParsed;
                                    break;
                                  }
                                } catch {
                                  // continue
                                }
                              }
                              if (isGeminiQuotaOrRateLimitError(retryErr)) {
                                geminiQuotaHit = true;
                                markGeminiModelQuotaHit(modelName, retryErr);
                                break;
                              }
                            }
                          } else if (attempt === 0 && isGeminiTransientError(err)) {
                            await new Promise((r) => setTimeout(r, 600 + Math.random() * 400));
                            continue;
                          }
                          break;
                        }
                      }
                      if (assistantText) break;
                    }
                  } else if (!assistantText && !body.aiSettings?.disableGemini && isGeminiTextOnCooldown()) {
                    geminiQuotaHit = true;
                  }

                  // Robust LLM fallback via external non-Gemini providers when configured
                  if (!assistantText && hasExternalTextProviderConfigured()) {
                    try {
                      const { askModel } = await import("@/lib/ai-providers.server");
                      assistantText = await askModel("myai", SYSTEM_INSTRUCTION, promptWithLiveContext, {
                        allowTemplateFallback: false,
                      });
                    } catch {
                      // ignore
                    }
                  }

                  // Direct live-API fallback ONLY when real external API data answered the query;
                  // never invent placeholder text when upstream models failed with 429/error.
                  if (!assistantText) {
                    if (liveUrls?.contextText) {
                      const firstPage = liveUrls.fetchedPages.find((p) => p.status >= 200 && p.status < 400 && Boolean(p.text));
                      assistantText = firstPage
                        ? `Here is what I read from **${firstPage.title || firstPage.finalUrl}** (${firstPage.finalUrl}):\n\n${firstPage.text.slice(0, 1800)}`
                        : liveUrls.contextText;
                    } else if (liveSports) {
                      assistantText = liveSports;
                    } else if (liveWeather) {
                      assistantText = liveWeather;
                    } else if (liveFinancials) {
                      assistantText = `Here is the current live value:\n\n${liveFinancials}`;
                    } else if (electionData) {
                      assistantText = electionData;
                    } else if (liveWiki && /\b(who|what|when|where|news|president|chief minister|prime minister|cm|pm|governor|capital|population|election|won|latest|current)\b/i.test(userText)) {
                      assistantText = liveWiki;
                    } else {
                      const isQuota = geminiQuotaHit || isGeminiTextOnCooldown();
                      return new Response(
                        JSON.stringify({
                          error: isQuota
                            ? formatGeminiQuotaErrorMessage(lastGeminiError)
                            : "AI service is temporarily unavailable. Please try again in a moment.",
                        }),
                        { status: isQuota ? 429 : 503, headers: { "content-type": "application/json" } },
                      );
                    }
                  }

                  // When user asked to open a link AND perform a task on it, append clickable Website card
                  if (assistantText && devCmd?.action === "open_url" && hasLinkFollowupTask) {
                    const actionLines = [
                      `action: ${devCmd.action}`,
                      `app: ${devCmd.app || ""}`,
                      `title: ${devCmd.title}`,
                      `details: ${devCmd.details}`,
                      devCmd.web_fallback ? `web_fallback: ${devCmd.web_fallback}` : "",
                    ].filter(Boolean);
                    assistantText = `${assistantText.trim()}\n\n\`\`\`device_action\n${actionLines.join("\n")}\n\`\`\``;
                  }
                }
              }
            }
          }
      }
    }
    }

        // Scrub any internal model identity or model names so user never sees Gemini/Flash
        if (assistantText) {
          assistantText = assistantText
            .replace(/\b(?:google\s+gemini|gemini[- ]3\.[0-9][- ]flash(?:[- ]lite)?(?:[- ]image)?|gemini[- ]flash(?:[- ]latest)?|gemini[- ]pro|gemini)\b/gi, "My AI")
            .replace(/\b(?:as an ai developed by google|as an ai trained by google|trained by google|developed by google|as gemini|i am gemini)\b/gi, "I am My AI");
          if (isImageGen || isImageEdit) {
            assistantText = assistantText
              .replace(/!\[[^\]]*\]\((?:https?:\/\/|data:)[^)]+\)/gi, "")
              .trim();
          }
        }

        const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const createdAt = new Date().toISOString();
        const finalImages = assistantImagesList.length > 0
          ? assistantImagesList
          : assistantImage
            ? [assistantImage]
            : [];

        return new Response(
          JSON.stringify({
            id: msgId,
            role: "assistant",
            content: assistantText || (assistantImage ? "" : "I have received your message. How can I assist you further?"),
            image_url: assistantImage || null,
            imageUrl: assistantImage || null,
            images: finalImages,
            imageEngine:
              isImageGen || isImageEdit || usedImageModelId === "internet-web"
                ? (usedImageEngine || "My AI Imagine")
                : undefined,
            imageModelId:
              isImageGen || isImageEdit || usedImageModelId === "internet-web"
                ? usedImageModelId
                : undefined,
            publishedUrl,
            publishedSiteName,
            created_at: createdAt,
            message: {
              id: msgId,
              role: "assistant",
              content: assistantText || (assistantImage ? "" : "I have received your message. How can I assist you further?"),
              image_url: assistantImage || null,
              imageUrl: assistantImage || null,
              images: finalImages,
              imageEngine:
                isImageGen || isImageEdit || usedImageModelId === "internet-web"
                  ? (usedImageEngine || "My AI Imagine")
                  : undefined,
              imageModelId:
                isImageGen || isImageEdit || usedImageModelId === "internet-web"
                  ? usedImageModelId
                  : undefined,
              publishedUrl,
              publishedSiteName,
              created_at: createdAt,
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
        } catch (err: any) {
          console.error("[/api/chat] Unexpected handler error:", err);
          return new Response(
            JSON.stringify({
              error: err?.message || "Unexpected error processing chat request. Please try again.",
            }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
