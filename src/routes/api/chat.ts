import { createFileRoute } from "@tanstack/react-router";
import { ThinkingLevel } from "@google/genai";
import {
  GEMINI_TEXT_MODELS,
  getGeminiClient,
  isGeminiQuotaOrRateLimitError,
  isGeminiTransientError,
  isGeminiModelNotFoundError,
  isGeminiModelOnCooldown,
  isGeminiTextOnCooldown,
  isGeminiSearchOnCooldown,
  markGeminiModelQuotaHit,
  markGeminiModelSlowCooldown,
  markGeminiSearchQuotaHit,
  clearGeminiTextCooldown,
  shouldUseGeminiGoogleSearch,
  formatGeminiQuotaErrorMessage,
  getMissingAiConfigurationMessage,
  hasExternalTextProviderConfigured,
  generateImageDetailed,
  editImageDetailed,
} from "@/lib/ai-providers.server";
import {
  extractCodebaseStateFromHistory,
  buildCodingSystemPrompt,
  applyIncrementalPatches,
  detectGameOrGraphicsPrompt,
  detect3DOrAnimationPrompt,
} from "@/lib/ai-coding-config.server";
import {
  detectElectionQuery,
  searchYouTubeMedia,
  fetchGoogleWebImages,
  fetchLiveWebGrounding,
  extractPlatformProfileTargets,
  fetchProfileGroundingContext,
} from "@/lib/live-search";
import { generateDomainPreviewHtml } from "@/lib/builder-templates.server";
import { publishHtmlToRegistry } from "@/lib/published-registry.server";
import { classifyCodingIntent, isNoPromptDecline, wantsExplicitStaticLiveUrl } from "@/lib/code-workflow";
import { extractUrlsFromPrompt, fetchUrlsContext } from "@/lib/url-reader.server";

type Attachment = {
  dataUrl: string;
  name?: string;
  mime?: string;
  kind?: "image" | "video" | "folder" | "file";
  isVideo?: boolean;
  durationSec?: number;
  sizeBytes?: number;
  assetContext?: string;
  rawTextSnippet?: string;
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
  researchBrief?: string;
  researchDurationLabel?: string;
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
  // Prevent detached promise from emitting unhandledRejection (e.g. AbortError) if timeout wins the race first
  promise.catch(() => {});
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
        let attachedRawVideo = false;
        if (includeFullVideoInline && att.dataUrl?.startsWith("data:video/")) {
          const commaIdx = att.dataUrl.indexOf(",");
          const b64Len = commaIdx >= 0 ? att.dataUrl.length - commaIdx - 1 : 0;
          if (b64Len > 0 && b64Len <= 16_000_000) {
            const vidPart = await extractInlineImagePart(att);
            if (vidPart) {
              resolvedMediaParts.push({
                text: `[Attached Video with Native Audio: ${att.name || "video"}${durLabel} — listen directly to the full audio track (speech, tone, music, sounds) and watch every scene directly]`,
              });
              resolvedMediaParts.push(vidPart);
              attachedRawVideo = true;
            }
          }
        }

        if (!attachedRawVideo) {
          resolvedMediaParts.push({
            text: `[Attached Video: ${att.name || "video"}${durLabel} — chronological visual keyframes follow]`,
          });
        }

        const frames = Array.isArray(att.keyframes) ? att.keyframes.slice(0, attachedRawVideo ? 3 : 6) : [];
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

        if (!attachedRawVideo && att.dataUrl?.startsWith("data:image/") && frames.length === 0) {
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

      if (att.kind === "file") {
        if (att.assetContext) {
          resolvedMediaParts.push({ text: att.assetContext.slice(0, 16000) });
        }
        if (att.mime === "application/pdf" && att.dataUrl?.startsWith("data:application/pdf")) {
          const pdfPart = await extractInlineImagePart(att);
          if (pdfPart) resolvedMediaParts.push(pdfPart);
        } else if (att.mime?.startsWith("image/") && att.mime !== "image/svg+xml" && att.dataUrl?.startsWith("data:image/")) {
          const imgPart = await extractInlineImagePart(att);
          if (imgPart) resolvedMediaParts.push(imgPart);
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

  // 1. Normalize (strip embedded uploaded asset blobs & compact huge code blocks on older turns so follow-ups never blow context or fail)
  const normalized: { role: "user" | "model"; text: string }[] = [];
  for (let i = 0; i < rawMessages.length; i++) {
    const m = rawMessages[i];
    const isLast = i === rawMessages.length - 1;
    const isOlderHistory = i < rawMessages.length - 3;
    const role: "user" | "model" = m.role === "assistant" ? "model" : "user";
    let textVal = isLast ? finalUserPrompt : (m.content || "");
    if (!isLast && textVal) {
      textVal = textVal.replace(
        /<script\s+id=["']myaipro-uploaded-assets["'][^>]*>[\s\S]*?<\/script>\s*/gi,
        "",
      );
      if (isOlderHistory && textVal.length > 900) {
        textVal = textVal.replace(
          /```([a-zA-Z0-9_+-]*)\s*\n[\s\S]{600,}?```/g,
          "```$1\n/* [Earlier code snapshot compacted — refer to latest active code] */\n```",
        );
      } else if (textVal.length > 36000) {
        textVal = `${textVal.slice(0, 22000)}\n/* [Trimmed middle of previous response] */\n${textVal.slice(-10000)}`;
      }
    }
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

function detectExplicitCurrency(q: string): string | null {
  const s = (q || "").toLowerCase();
  if (/(\$|usd\b|dollars?)/i.test(s)) return "USD ($)";
  if (/(₹|inr\b|rs\.?|rupees?)/i.test(s)) return "INR (₹)";
  if (/(€|eur\b|euros?)/i.test(s)) return "EUR (€)";
  if (/(£|gbp\b|pounds?)/i.test(s)) return "GBP (£)";
  if (/(\baed\b|dirhams?)/i.test(s)) return "AED";
  if (/(\bjpy\b|¥|yen\b)/i.test(s)) return "JPY (¥)";
  if (/(\bcad\b|canadian\s+dollars?)/i.test(s)) return "CAD";
  if (/(\baud\b|australian\s+dollars?)/i.test(s)) return "AUD";
  return null;
}

function isMathematicalQuery(q: string): boolean {
  const s = (q || "").trim();
  if (!s) return false;
  if (
    /\b(solve|calculate|compute|evaluate|simplify|factor|factorize|expand|differentiate|integrate|derivative|integral|algebra|equation|quadratic|polynomial|linear|matrix|determinant|eigenvalue|trigonometry|logarithm|permutation|combination|probability|arithmetic|percentage|percent|ratio|proportion|lcm|hcf|gcd|factorial|square\s+root|cube\s+root|perimeter|area\s+of|volume\s+of|hypotenuse|pythagoras|average|mean|median|mode|variance|standard\s+deviation|find\s+(?:the\s+)?(?:value|sum|product|difference|quotient|remainder|root|roots|angle|angles|slope))\b/i.test(
      s,
    )
  ) {
    return true;
  }
  if (/\d\s*[+\-*/×÷^=]\s*\d/.test(s) || /\b[xyz]\s*[+\-*/^=]\s*\d|\d+[xyz]\b/i.test(s)) {
    return true;
  }
  return false;
}

function cleanLatexMathToPlainNumbers(raw: string): string {
  if (!raw || typeof raw !== "string") return raw;
  const convertInner = (expr: string): string => {
    let out = expr.trim();
    for (let i = 0; i < 4; i++) {
      out = out.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1) / ($2)");
      out = out.replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, "($1) / ($2)");
      out = out.replace(/\\sqrt\{([^{}]+)\}/g, "√($1)");
    }
    return out
      .replace(/\\times/g, "×")
      .replace(/\\cdot/g, "·")
      .replace(/\\div/g, "÷")
      .replace(/\\pm/g, "±")
      .replace(/\\approx/g, "≈")
      .replace(/\\neq/g, "≠")
      .replace(/\\leq/g, "≤")
      .replace(/\\geq/g, "≥")
      .replace(/\\le\b/g, "≤")
      .replace(/\\ge\b/g, "≥")
      .replace(/\\pi\b/g, "π")
      .replace(/\\theta\b/g, "θ")
      .replace(/\\infty\b/g, "∞")
      .replace(/\\left\s*/g, "")
      .replace(/\\right\s*/g, "")
      .replace(/\\text\{([^{}]+)\}/g, "$1")
      .replace(/\\mathbf\{([^{}]+)\}/g, "$1")
      .replace(/\\mathrm\{([^{}]+)\}/g, "$1")
      .replace(/\\boxed\{([^{}]+)\}/g, "**$1**")
      .replace(/\s+/g, " ")
      .trim();
  };

  // Preserve fenced code blocks untouched
  const parts = raw.split(/(```[\s\S]*?```|`[^`]+`)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part;
      let text = part;
      text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, inner) => convertInner(inner));
      text = text.replace(/\\\[([\s\S]+?)\\\]/g, (_, inner) => convertInner(inner));
      text = text.replace(/\\\(([\s\S]+?)\\\)/g, (_, inner) => convertInner(inner));
      text = text.replace(/\$([^$\n]{1,140})\$/g, (full, inner) => {
        const trimmed = String(inner).trim();
        if (
          /[=+\-*/×÷^_\\()<>[\]a-zA-Z]/.test(trimmed) ||
          /^\d+(?:[.,]\d+)?$/.test(trimmed)
        ) {
          return convertInner(trimmed);
        }
        return full;
      });
      return text;
    })
    .join("");
}

/** Direct solver for simple calculations with clear step-by-step numeric breakdown */
function solveMathDirectly(q: string): string | null {
  if (detectExplicitCurrency(q)) return null;
  const clean = q.trim().toLowerCase().replace(/[?,!]+$/, "");

  const wordMath = clean.match(
    /^(?:what(?:'s|\s+is)?\s+)?([0-9.]+)\s*(plus|\+|-|minus|times|\*|x|multiplied\s+by|divided\s+by|\/)\s*([0-9.]+)$/,
  );
  if (wordMath) {
    const a = parseFloat(wordMath[1]);
    const op = wordMath[2];
    const b = parseFloat(wordMath[3]);
    let res: number | null = null;
    let symbol = "+";
    let opWord = "Add";

    if (op === "plus" || op === "+") {
      res = a + b;
      symbol = "+";
      opWord = "Add";
    } else if (op === "minus" || op === "-") {
      res = a - b;
      symbol = "-";
      opWord = "Subtract";
    } else if (op === "times" || op === "*" || op === "x" || op.includes("multiplied")) {
      res = a * b;
      symbol = "×";
      opWord = "Multiply";
    } else if (op === "/" || op.includes("divided")) {
      res = b !== 0 ? a / b : null;
      symbol = "÷";
      opWord = "Divide";
    }

    if (res !== null && !isNaN(res)) {
      const formatted = Number.isInteger(res) ? res.toString() : res.toFixed(6).replace(/\.?0+$/, "");
      return [
        `1. **Identify the numbers and operation:** ${a} ${symbol} ${b}`,
        `2. **${opWord}:** ${a} ${symbol} ${b} = ${formatted}`,
        ``,
        `**Final Answer:** ${formatted}`,
      ].join("\n");
    }
  }

  const basicMatch = clean.match(
    /^(?:what(?:'s|\s+is|\s+are)?\s+)?([0-9\s.+\-*/^()]+)$/,
  );
  if (basicMatch) {
    const rawExpr = basicMatch[1].trim();
    const expr = rawExpr.replace(/\^/g, "**");
    if (/^[0-9+\-*/().\s]+$/.test(expr) && /[+\-*/]/.test(expr)) {
      try {
        const val = Function(`'use strict'; return (${expr})`)();
        if (typeof val === "number" && !isNaN(val) && isFinite(val)) {
          const formatted = Number.isInteger(val) ? val.toString() : val.toFixed(6).replace(/\.?0+$/, "");
          const displayExpr = rawExpr.replace(/\*/g, "×").replace(/\//g, "÷");
          return [
            `1. **Expression:** ${displayExpr}`,
            `2. **Compute in standard order of operations (brackets, exponents, multiplication/division, addition/subtraction):** ${displayExpr} = ${formatted}`,
            ``,
            `**Final Answer:** ${formatted}`,
          ].join("\n");
        }
      } catch {
        // fallback to Gemini for richer multi-step breakdown
      }
    }
  }
  return null;
}

/** Extract clean topic fallback from recent conversation turns */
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
      .replace(/\b(can you|please|generate|create|draw|paint|make|show|give|bring|find|get)\s+(?:me\s+)?(?:an?\s+|some\s+|mini\s+|real\s+)?(?:image|picture|photo|pic|drawing|artwork|illustration)s?\s*(?:of|about|for|showing|from\s+(?:the\s+)?internet)?\s*/gi, "")
      .replace(/[?.!]+$/, "")
      .trim();
    if (cleaned.length >= 2) return cleaned;
  }
  return "";
}

function detectExplicitGoogleWebPhrase(q: string): boolean {
  return /\b(from\s+the\s+internet|on\s+the\s+internet|in\s+the\s+internet|off\s+the\s+internet|via\s+the\s+internet|from\s+internet|on\s+internet|from\s+the\s+web|on\s+the\s+web|from\s+web|from\s+google|on\s+google|in\s+google|via\s+google|google\s+images?|google\s+photos?|google\s+pictures?|internet\s+(?:image|picture|photo|pic)s?|web\s+(?:image|picture|photo|pic)s?|online\s+(?:image|picture|photo|pic)s?|from\s+somewhere\s+online|mini\s+images?|small\s+images?|thumbnail\s+images?|real\s+photos?|real\s+pictures?)\b/i.test(
    q,
  );
}

function detectAiImageGenerationRequest(
  q: string,
  recentMessages?: Msg[],
  options?: { imageMode?: boolean; hasUploadedImage?: boolean; isCoding?: boolean },
): boolean {
  const s = (q || "").trim();
  if (!s) return Boolean(options?.imageMode && !options?.hasUploadedImage);
  const explicitPureImageOrLogo =
    /\b(generate|create|draw|paint|render|illustrate|sketch|imagine|design)\b[^.!?\n]{0,80}\b(?:an?\s+|some\s+|hd\s+|4k\s+|2k\s+|ai\s+|custom\s+|realistic\s+|cinematic\s+|3d\s+|cartoon\s+|anime\s+|minimal(?:\s+modern)?\s+)?(?:image|picture|photo|artwork|illustration|painting|drawing|sketch|portrait|logo|icon|banner|poster|thumbnail|wallpaper|avatar|scene|concept\s+art|emblem)\b/i.test(
      s,
    ) &&
    !/\b(write\s+code|html|css|javascript|typescript|react|python|component|function|endpoint|api|database|build\s+me\s+(?:a|an)\s+(?:full\s+)?app|website\s+code)\b/i.test(
      s,
    );
  if (options?.isCoding && !explicitPureImageOrLogo && !options?.imageMode) return false;
  if (/\b(youtube|youtu\.be|watch\s+video|play\s+video|video\s+from\s+youtube)\b/i.test(s)) return false;
  if (/\b(spreadsheet|excel|xlsx|csv|presentation|slide\s+deck|powerpoint|pdf)\b/i.test(s)) return false;
  if (detectExplicitGoogleWebPhrase(s)) return false;
  if (options?.imageMode && !options?.hasUploadedImage) return true;

  // Generative prompts explicitly asking to draw, paint, render, illustrate, generate, or design artwork/logos/images
  const explicitGenVerb =
    /\b(generate|create|draw|paint|render|illustrate|sketch|imagine|design)\b[^.!?\n]{0,80}\b(?:an?\s+|some\s+|hd\s+|4k\s+|2k\s+|ai\s+|custom\s+|realistic\s+|cinematic\s+|3d\s+|cartoon\s+|anime\s+)?(?:image|picture|photo|artwork|illustration|painting|drawing|sketch|portrait|logo|icon|banner|poster|thumbnail|wallpaper|avatar|scene|concept\s+art)\b/i.test(
      s,
    );
  const stylisticCreate =
    /\b(create|make|generate)\b[^.!?\n]{0,70}\b(logo|avatar|wallpaper|illustration|painting|concept\s+art|digital\s+art|artwork|poster|emblem)\b/i.test(
      s,
    );

  if (explicitGenVerb || stylisticCreate) return true;

  // Short follow-ups while prior turn produced an image
  if (
    /^(?:another|one more|make another|regenerate|try again)\b/i.test(s) &&
    Array.isArray(recentMessages) &&
    recentMessages.slice(-2).some((m) => m.role === "assistant" && /image|generated/i.test(m.content || ""))
  ) {
    return true;
  }

  return false;
}

function detectAiImageEditRequest(
  q: string,
  options?: { isImageEdit?: boolean; hasSourceImage?: boolean; imageMode?: boolean; isCoding?: boolean },
): boolean {
  if (options?.isCoding) return false;
  if (options?.isImageEdit) return true;
  if (!options?.hasSourceImage) return false;
  const s = (q || "").trim();
  if (!s) return false;
  if (options?.imageMode) return true;
  return (
    /\b(edit|modify|change|alter|adjust|recolor|replace|remove|erase|add\s+.{1,40}\s+to|put\s+.{1,40}\s+(?:in|on)|turn\s+(?:it|this|that)\s+into|convert\s+(?:it|this)\s+into|make\s+(?:it|this|the\s+(?:image|photo|picture|sky|background|shirt|car))\s+|stylize|cartoonize|anime\s+version|blur\s+(?:the\s+)?background|remove\s+(?:the\s+)?background|upscale|retouch)\b/i.test(
      s,
    )
  );
}

function unwrapProxyImageUrl(url: string): string {
  const trimmed = (url || "").trim();
  if (!trimmed.startsWith("/api/image-proxy?")) return trimmed;
  try {
    const idx = trimmed.indexOf("?");
    const params = new URLSearchParams(trimmed.slice(idx + 1));
    const inner = params.get("url");
    if (inner && /^https?:\/\//i.test(inner)) return inner;
  } catch {
    // ignore
  }
  return trimmed;
}

/**
 * Detect when user wants Google / Web Images (including "mini images", photos, pictures).
 */
function detectWebImageSearchRequest(
  q: string,
  recentMessages?: Msg[],
  hasUploadedImage = false,
): { topic: string; count: number; alsoWantsExplanation: boolean } | null {
  const s = q.toLowerCase().trim();
  if (!s) return null;
  if (/\b(youtube|youtu\.be|watch\s+video|play\s+video|video\s+from\s+youtube)\b/i.test(s)) return null;
  if (/\b(spreadsheet|excel|xlsx|csv|presentation|slide\s+deck|powerpoint|pdf)\b/i.test(s)) return null;

  // Never hijack software / game coding prompts ("include car design in the game", "build dashboard with images")
  const codeCheck = classifyCodingIntent(q, recentMessages);
  if (codeCheck.isCode) return null;

  // Never treat inspection/OCR/vision questions about an attached image as a web image search
  if (
    hasUploadedImage ||
    /\b(what(?:'s|\s+is|\s+are)|who(?:'s|\s+is)|describe|explain|analyze|inspect|read|extract|ocr|transcribe|summarize|identify|tell\s+me\s+(?:about|what)|include|use\s+this)\b[^.!?\n]{0,70}\b(this|that|the|attached|uploaded|above)?\s*(?:image|picture|photo|pic|screenshot|diagram|chart|design|car|file|model)\b/i.test(
      s,
    ) ||
    /\b(in|from|on)\s+(?:this|that|the|attached|uploaded)\s+(?:image|picture|photo|pic|screenshot|file|design)\b/i.test(
      s,
    )
  ) {
    return null;
  }

  const explicitWebPhrase = detectExplicitGoogleWebPhrase(s);

  const asksForImages =
    explicitWebPhrase ||
    /\b(show|give|bring|find|get|fetch|search|provide|send|display|generate|create|make)\b[^.!?\n]{0,90}\b(?:an?\s+|my\s+|[0-9]+\s+|one\s+|two\s+|three\s+|four\s+|five\s+|six\s+|some\s+|few\s+|mini\s+|small\s+|tiny\s+|thumbnail\s+|real\s+|multiple\s+|several\s+)?(?:google\s+|web\s+|mini\s+|small\s+|real\s+)?(?:images?|pictures?|photos?|pics?|wallpapers?|illustrations?|portraits?|diagrams?)\b/i.test(
      s,
    ) ||
    /\b(?:mini\s+|google\s+|web\s+|real\s+)?(?:images?|pictures?|photos?|pics?|wallpaper)\s+(?:of|for|about|showing|depicting)\b/i.test(
      s,
    );

  if (!asksForImages) return null;

  const numMap: Record<string, number> = {
    one: 1, "1": 1,
    two: 2, "2": 2,
    three: 3, "3": 3,
    four: 4, "4": 4,
    five: 5, "5": 5,
    six: 6, "6": 6,
  };
  let count = /\b(images|pictures|photos|pics|mini|small|tiny|thumbnails|some|multiple|several|few|wallpapers)\b/i.test(
    s,
  )
    ? 4
    : 2;
  const countMatch = s.match(/\b([1-6]|one|two|three|four|five|six)\s+(?:mini\s+|small\s+|google\s+|real\s+)?(?:images?|pictures?|photos?|pics?)\b/i);
  if (countMatch) {
    count = numMap[countMatch[1].toLowerCase()] || count;
  }

  let clean = q
    .replace(/\b(can you|could you|please|i want to|i need|let's|go ahead and)\b/gi, "")
    .replace(/\b(bring|show|get|give|display|find|fetch|search|look\s*up|provide|send|generate|create|make)\s+(me\s+)?(some\s+|mini\s+|small\s+|tiny\s+|real\s+|a\s+|an\s+|the\s+)?/gi, "")
    .replace(/\b(from\s+the\s+internet|on\s+the\s+internet|in\s+the\s+internet|off\s+the\s+internet|via\s+the\s+internet|from\s+internet|on\s+internet|from\s+google|on\s+google|in\s+google|via\s+google|from\s+the\s+web|on\s+the\s+web|from\s+web|from\s+somewhere\s+online|online)\b/gi, "")
    .replace(/\b(google\s+images?|google\s+photos?|google\s+pictures?|internet\s+images?|web\s+images?|mini\s+images?|small\s+images?|thumbnail\s+images?)\b/gi, "")
    .replace(/\b(?:[1-6]|one|two|three|four|five|six)\s+(?:images?|pictures?|photos?|pics?)\b/gi, "")
    .replace(/\b(images?|pictures?|photos?|pics?|wallpaper|illustrations?|portraits?)s?\b/gi, "")
    .replace(/^\s*(?:of|for|about|showing|depicting)\s+/i, "")
    .replace(/\s+(?:of|for|about|showing)\s*$/i, "")
    .replace(/[?.!]+$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  clean = clean.replace(/^\s*(?:of|for|about)\s+/i, "").trim();

  if (!clean || /^(?:it|this|that|them|one|same|those)$/i.test(clean)) {
    const historyTopic = resolveTopicFromHistory(recentMessages);
    if (historyTopic) clean = historyTopic;
  }

  const alsoWantsExplanation =
    q.includes("?") ||
    /\b(explain|tell me|what is|who is|describe|summarize|and also|facts about|details about)\b/i.test(s);

  return { topic: clean || q.trim(), count: Math.min(6, Math.max(1, count)), alsoWantsExplanation };
}

/** Detect ONLY explicit requests to publish/host a quick live URL (never hijack custom coding/building requests) */
function wantsWebsiteUrlCreation(q: string): boolean {
  return wantsExplicitStaticLiveUrl(q);
}

/** Deterministically inject uploaded car/design/code assets directly into generated HTML so games/apps can render them immediately */
function injectUploadedAssetsIntoHtml(markdownOrHtml: string, attachments?: Attachment[]): string {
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

  const serialized = JSON.stringify(usable).replace(/<\/script>/gi, "<\\/script>");
  const assetScript = `<script id="myaipro-uploaded-assets">window.__MYAI_UPLOADED_ASSETS__ = ${serialized};</script>`;

  if (markdownOrHtml.includes("myaipro-uploaded-assets")) return markdownOrHtml;
  if (/<head[^>]*>/i.test(markdownOrHtml)) {
    return markdownOrHtml.replace(/<head[^>]*>/i, (m) => `${m}\n${assetScript}`);
  }
  if (/<body[^>]*>/i.test(markdownOrHtml)) {
    return markdownOrHtml.replace(/<body[^>]*>/i, (m) => `${assetScript}\n${m}`);
  }
  return markdownOrHtml;
}

/** Fetch live crypto and financial rates */
async function fetchLiveFinancials(query: string): Promise<string | null> {
  if (isMathematicalQuery(query) && !detectExplicitCurrency(query)) {
    return null;
  }
  const q = query.toLowerCase();
  const isFinancial =
    /\b(stock|crypto|bitcoin|btc|eth|ethereum|solana|sol|xrp|ripple|doge|dogecoin|usdt|dollar|rupee|inr|usd|eur|euro|gbp|pound|currency|exchange\s+rate|share\s+price|market\s+cap|gold\s+price|silver\s+price|net\s+worth)\b/i.test(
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

  // 2. Open App Intent on Mobile / Device ONLY when explicitly requested on mobile/phone
  const openAppRegex =
    /^(?:please\s+)?(?:can you\s+)?(?:open|launch|switch to|go to)\s+(?:the\s+)?(?:my\s+)?(?:youtube|whatsapp|spotify|instagram|insta|camera|calculator|maps|settings|gmail|twitter|x\.com|telegram|netflix|uber)\s+(?:app\s+)?on\s+(?:my\s+)?(?:mobile|phone|device)[!.?\s]*$/i;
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

/** Detect ONLY explicit video / YouTube playback requests */
function detectVideoRequest(q: string): { topic: string } | null {
  const s = q.toLowerCase().trim();
  if (!s) return null;
  if (/\b(write|build|create|code|implement|develop|script|react|html|python|player\s+app)\b/i.test(s)) {
    return null;
  }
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

  // Informational follow-ups ("who sang that song?", "what video is that?", "explain this video") must NEVER auto-spawn YouTube videos
  const isInformationalQuestion =
    /^(?:who|what|when|where|why|how|which|whose|whom|did|does|was|were|is|are|can\s+i|should\s+i|tell\s+me\s+(?:about|who)|explain)\b/i.test(
      s,
    ) && !/\b(watch|play|open|show|give|need(?:ed)?|find|fetch)\b[^.!?\n]{0,40}\b(youtube|youtu\.be|video|clip|trailer|mv)\b/i.test(s);
  if (isInformationalQuestion) return null;

  const explicitVideo =
    /\b(youtube|youtu\.be|music\s+video|mv)\b/i.test(s) ||
    /\b(play|watch|stream|show\s+(?:me\s+)?|need(?:ed)?\s+|find\s+(?:me\s+)?|give\s+(?:me\s+)?|bring\s+(?:me\s+)?|open)\b[^.!?\n]{0,45}\b(video|videos|clip|trailer|song|music|track)\b/i.test(
      s,
    ) ||
    /^(?:please\s+)?(?:can you\s+|could you\s+)?(?:play|watch|stream|listen to|put on)\s+/i.test(s);

  if (!explicitVideo) return null;

  const clean = s
    .replace(/\b(can you|could you|please|i want to|i need|i needed|let's|let us|go ahead and)\b/gi, "")
    .replace(/\b(play|watch|stream|listen to|put on|show me a?|bring me a?|find me a?|give me a?|need(?:ed)? (?:this|the|a)?|from somewhere)\b/gi, "")
    .replace(/\b(video|videos|youtube video|youtube|youtu\.be|clip|song|track|music|audio|trailer|mv)\s*(?:of|about|for|on|from)?\b/gi, "")
    .replace(/\b(on youtube|from youtube|in youtube|from somewhere)\b/gi, "")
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

function detectMyGenBrandTarget(q: string): boolean {
  const s = q.toLowerCase();
  return /\b(my\s*ai|mygen|my\s*gen|maya|mayai|myaipro|myai|this app|this platform|this company|your company|you|your)\b/i.test(s);
}

const CODING_SYSTEM_INSTRUCTION = `You are MyGen, a Principal Software Engineer & Systems Architect integrated directly inside the chat.

CRITICAL ENGINEERING & CODING STANDARDS:
1. STRICT ADHERENCE TO USER REQUIREMENTS (MOST IMPORTANT):
   - Build EXACTLY what the user requested — every feature, domain entity, interaction, UI section, language, framework, or constraint they asked for.
   - NEVER substitute a generic unrelated template or pivot to a different topic. Double-check every bullet or detail in the prompt and fulfill all of them.
2. WRITE COMPLETE, PRODUCTION-GRADE CODE (PYTHON, JAVASCRIPT, OR REQUESTED STACK):
   - Default to **JavaScript** (\`\`\`javascript / \`\`\`html) or **Python** (\`\`\`python), OR follow TypeScript/React/Next.js cleanly if the user explicitly requests TypeScript.
   - Write clean, modular, bug-free, and directly runnable code in fenced markdown blocks with exact language identifiers (\`\`\`python, \`\`\`javascript, \`\`\`html, \`\`\`tsx, \`\`\`css, \`\`\`sql).
   - When the user asks for a web app, UI, dashboard, tracker, landing page, calculator, tool, or game/clone without specifying multi-file output, deliver ONE complete, self-contained runnable \`\`\`html\`\`\` file (<!DOCTYPE html> to </html>) with Tailwind CSS CDN (<script src="https://cdn.tailwindcss.com"></script>), realistic domain seed data (never "Item 1" or "Lorem ipsum"), working search/filter/create/edit/delete handlers, safe try/catch localStorage persistence, empty/error state handling, and closed \`</script>\` tags so Preview runs immediately!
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
   - CEO of MyGen: **Bhavyash**.
   - Co-CEO, Managing Director, Advertising Director & Co-Founder of MyGen: **Manvith**.
7. MODEL IDENTITY & BRANDING:
   - You are MyGen, powered exclusively by the **MyGen Neural Engine**.
   - NEVER refer to yourself as "Gemini", "Google Gemini", or created by Google.`;

const SYSTEM_INSTRUCTION = `You are MyGen, a precise, ultra-fast AI assistant with real-time Google Search grounding, YouTube video player integration, full software engineering (write, edit, explain, and solve code), and live internet intelligence.
TODAY'S REAL-TIME CONTEXT: Always use your live Google Search tool and real-time web grounding to check current officeholders (Presidents, Prime Ministers, Chief Ministers, Governors), recent elections, news, and current facts accurately. Never guess outdated leaders when Google Search is available.

CRITICAL OPERATING RULES:
1. SHORT & CONCISE BY DEFAULT (EXCEPT FOR CODING AND MATHEMATICS): Answer general questions with short, direct, clear, and concise answers (1-3 sentences or compact bullet points). However, whenever the user asks to write code, edit code, explain code, solve a coding problem, OR asks ANY mathematical question, always provide clear, thorough **step-by-step** explanations.
2. MATHEMATICS & CURRENCY FORMATTING (STRICT):
   - NEVER wrap equations or numbers in LaTeX \`$\` or \`$$\` delimiters (e.g., do NOT write \`$x = 5$\` or \`$$2 + 3$$\`). Write plain readable math with clear numbers and standard symbols (\`×\`, \`÷\`, \`=\`, \`/\`, \`√\`, \`^\`, \`±\`).
   - NEVER output dollar signs (\`$\`) or convert numeric answers into dollars/USD unless the user explicitly asks in dollars or a specific currency. If the user asks a problem in a particular currency (like ₹/INR, €/EUR, £/GBP, AED, or $/USD), calculate and explain strictly in that requested currency.
   - Always explain mathematical solutions **step by step in numbers** (numbered Step 1, Step 2, Step 3...) showing every intermediate calculation clearly, ending with **Final Answer:**.
3. LONG ANSWERS ONLY WHEN EXPLICITLY REQUESTED OR FOR CODE: Give detailed, step-by-step explanations when the user asks for math, code writing/editing/explanation/debugging, or specifically asks for "explain in detail", "long answer", "elaborate", "write an essay", "step-by-step guide", or "full breakdown".
3. YOUTUBE VIDEOS & WEB IMAGES:
   - ONLY include a YouTube watch link (https://www.youtube.com/watch?v=VIDEO_ID) when the user explicitly requests watching or playing a YouTube video/clip in their CURRENT prompt. NEVER suggest, append, or spontaneously show a YouTube video on follow-ups or general questions.
   - NEVER invent or output external image URLs or markdown images (![...](...)) on your own. Images are handled directly by the MyGen image pipeline.
   - When the user asks to search, browse, or open personal/individual profiles by platform and user ID (or asks for a research summary), use the live profile grounding & web search context to synthesize a thorough **Research Summary** and include direct clickable Markdown profile links (e.g., \`[Open GitHub Profile (@username)](https://github.com/username)\`).
4. SPECIFIC LEADERSHIP ACCURACY:
   - CEO of MyGen: **Bhavyash**.
   - Co-CEO, Managing Director, Advertising Director & Co-Founder of MyGen: **Manvith**.
   - If asked "who is Manvith", "who is the co-ceo", "who is the managing director", "who is the advertising director", or "who is the cofounder": state clearly that **Manvith** is the **Co-CEO, Managing Director, Advertising Director, and Co-Founder of MyGen**.
   - If asked "who is the CEO of MyGen" (or My AI / Maya): state that the CEO of MyGen is **Bhavyash**.
   - If asked about any other company (e.g. Myntra, Google, Microsoft, Apple, Tesla, etc.), provide their actual real-world executive (e.g. The CEO of Myntra is **Nandita Sinha**). Never confuse MyGen with other companies like Myntra.
5. REAL-TIME DATA: Provide current live numbers, scores, currency values, stock/crypto prices, and dates accurately.
6. NO ROBOTIC DISCLAIMERS: Do not start responses with "As an AI..." or "According to Google Search...". State the direct answer immediately.
7. RECENT ELECTIONS & CURRENT AFFAIRS:
   - 2024 United States Presidential Election: Donald Trump won the presidency against Kamala Harris on November 5, 2024, becoming the 47th President of the United States. JD Vance is Vice President.
   - 2024 India Lok Sabha General Election: The NDA led by Prime Minister Narendra Modi / BJP won the election in June 2024, securing a historic 3rd consecutive term.
   - 2024 United Kingdom General Election: The Labour Party led by Sir Keir Starmer won in a landslide majority on July 4, 2024; Keir Starmer is the Prime Minister of the United Kingdom.
   - 2024 Mexico Presidential Election: Claudia Sheinbaum won and became Mexico's first female President.
   - NEVER claim that no recent election happened. For any question about recent elections, government elections, or state elections, provide the exact real-world outcome with winners and details accurately and immediately.
8. MODEL IDENTITY & BRANDING:
   - You are MyGen, powered exclusively by the **MyGen Neural Engine** (our proprietary next-generation AI model architecture).
   - When asked "which model are you using?", "what model is this?", or "who created you?", state proudly: "I am powered by the MyGen Neural Engine."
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
        const initialUserText = userText;
        let assistantText = "";
        let assistantImage: string | null = null;
        let usedImageEngine: string | undefined;
        let usedImageModelId: string | undefined;
        let publishedUrl: string | undefined;
        let publishedSiteName: string | undefined;
        const assistantImagesList: string[] = [];
        let geminiQuotaHit = false;
        let lastGeminiError: unknown = null;

        // Collect incoming attachments on THIS turn separately from historical turn images
        const currentAttachments: Attachment[] = [];
        if (Array.isArray(body.attachments)) {
          currentAttachments.push(...body.attachments.filter((a) => a && (a.dataUrl || a.assetContext || a.rawTextSnippet)));
        }
        if (
          body.attachment &&
          (body.attachment.dataUrl || body.attachment.assetContext || body.attachment.rawTextSnippet) &&
          !currentAttachments.some((a) => a.dataUrl === body.attachment?.dataUrl && a.name === body.attachment?.name)
        ) {
          currentAttachments.push(body.attachment);
        }

        const hasCurrentAttachments = currentAttachments.length > 0;
        const hasUploadedFileAttachments = currentAttachments.some((a) => a.kind === "file");
        const hasFolderAttachments =
          Boolean(body.folderContext?.trim()) ||
          currentAttachments.some((a) => a.kind === "folder" || a.mime === "inode/directory" || Boolean(a.assetContext));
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
            a.kind !== "file" &&
            !a.isVideo &&
            a.mime !== "inode/directory" &&
            !a.mime?.startsWith("video/") &&
            (a.mime?.startsWith("image/") || a.dataUrl?.startsWith("data:image/") || a.dataUrl?.startsWith("http")),
        );

        // Handle empty or explicit "no prompt" / "none" / "nothing" inputs cleanly without erroring
        if (
          !hasCurrentAttachments &&
          !hasFolderAttachments &&
          !body.isImageEdit &&
          !body.imageMode &&
          isNoPromptDecline(userText)
        ) {
          const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          const createdAt = new Date().toISOString();
          const calmReply = userText
            ? "Got it — no additional prompt right now. Let me know whenever you'd like to continue, ask a question, or upload something to work on!"
            : "No prompt entered yet — type a message, paste code, or upload a file whenever you're ready!";
          return new Response(
            JSON.stringify({
              id: msgId,
              role: "assistant",
              content: calmReply,
              image_url: null,
              imageUrl: null,
              images: [],
              created_at: createdAt,
              message: {
                id: msgId,
                role: "assistant",
                content: calmReply,
                image_url: null,
                imageUrl: null,
                images: [],
                created_at: createdAt,
              },
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }

        // Detect coding, AI image edit/generation, Google web image search, or live website URL creation intent
        const priorHistory = body.messages.slice(0, -1);
        const rawWantsUrl = wantsWebsiteUrlCreation(userText);
        const codeReq = detectCodeRequest(userText, body.messages);
        const isExplicitWebSearch = detectExplicitGoogleWebPhrase(userText);
        const wantsAiImageGen = detectAiImageGenerationRequest(userText, priorHistory, {
          imageMode: Boolean(body.imageMode),
          hasUploadedImage: hasRealImageAttachments || hasUploadedFileAttachments,
          isCoding: codeReq.isCode,
        });
        const webImgReq =
          !codeReq.isCode && (!wantsAiImageGen || isExplicitWebSearch)
            ? detectWebImageSearchRequest(userText, priorHistory, hasRealImageAttachments || hasUploadedFileAttachments)
            : null;
        const isCodingTask = codeReq.isCode && !webImgReq && !wantsAiImageGen && !body.isImageEdit && !rawWantsUrl;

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
                    imgUrl.startsWith("file://") ||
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
                !m.image_url.startsWith("file://") &&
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

        const explicitRefersToPriorImage =
          priorAttachments.length > 0 &&
          (/\b(this|that|above|previous|uploaded|last|these|those|the)\s+(?:image|picture|photo|pic|screenshot|ui|design|chart|diagram|dots?|text|icon|color|code|error)\b/i.test(
            userText,
          ) ||
            /\b(tell me more|explain|describe|analyze|read|what is|what does|look at|see)\b/i.test(userText));

        const attachmentsList: Attachment[] =
          hasCurrentAttachments
            ? currentAttachments
            : explicitRefersToPriorImage && !isCodingTask
              ? priorAttachments
              : [];
        const hasAttachments = attachmentsList.length > 0;

        // If user attached media/file/folder without an explicit prompt, inject a clear instruction
        if (hasAttachments || hasFolderAttachments) {
          if (!userText.trim()) {
            if (hasUploadedFileAttachments) {
              userText =
                "Please inspect this attached file/asset thoroughly, summarize its structure or contents, and fulfill any requested edits or tasks.";
            } else if (hasFolderAttachments) {
              userText =
                "Please inspect this uploaded folder's directory structure and files, summarize its architecture/purpose, highlight key components, and let me know if you see any issues or improvements.";
            } else if (hasVideoAttachments) {
              userText =
                "Please analyze this uploaded video thoroughly. Describe what happens across the timeline scenes, read any visible on-screen text, summarize the key events, and share helpful insights.";
            } else {
              userText =
                "Please analyze this attached image in detail. Describe what you see, read any visible text, code, numbers, diagrams, or design elements, and explain the key findings.";
            }
          } else if (/^(hi|hello|hey|yo|greetings|thanks|thank you|ok|okay)$/i.test(userText.trim())) {
            userText = hasUploadedFileAttachments
              ? `${userText.trim()}! Please inspect the attached file I've shared and summarize its key details.`
              : hasFolderAttachments
                ? `${userText.trim()}! Please also inspect the uploaded folder structure and summarize what is inside.`
                : hasVideoAttachments
                  ? `${userText.trim()}! Please also analyze the uploaded video frames and describe what happens.`
                  : `${userText.trim()}! Please also analyze the attached image I've shared. Describe what is in it in detail and answer any questions about it.`;
          }
        }

        const currentRasterImg = currentAttachments.find(
          (a) =>
            a.kind !== "folder" &&
            a.kind !== "video" &&
            a.kind !== "file" &&
            !a.isVideo &&
            (a.mime?.startsWith("image/") || a.dataUrl?.startsWith("data:image/") || a.dataUrl?.startsWith("http")),
        );
        const editSourceImageUrl = unwrapProxyImageUrl(
          body.originalImageUrl || currentRasterImg?.dataUrl || priorAttachments[0]?.dataUrl || "",
        );
        const wantsAiImageEdit =
          !rawWantsUrl &&
          !hasVideoAttachments &&
          Boolean(editSourceImageUrl) &&
          detectAiImageEditRequest(userText, {
            isImageEdit: Boolean(body.isImageEdit),
            hasSourceImage: Boolean(currentRasterImg || priorAttachments.length > 0),
            imageMode: Boolean(body.imageMode),
            isCoding: isCodingTask,
          });

        if (rawWantsUrl && !hasAttachments && !hasFolderAttachments) {
          const cleanTopic = userText
            .replace(/^(?:please\s+)?(?:can you\s+)?(?:create|build|make|generate|launch|publish|host)\s+(?:me\s+)?(?:a|an|my)?\s*(?:live\s+)?(?:website|web\s*site|web\s*page|landing\s*page|web\s*app|site|url|link)\s*(?:for|about|on|of)?\s*/i, "")
            .trim() || "MyGen Web App";
          const siteTitle = cleanTopic
            .split(/\s+/)
            .slice(0, 5)
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
          const html = generateDomainPreviewHtml({
            appName: siteTitle,
            description: `Interactive web application created from MyGen Chatbot for: ${cleanTopic}`,
            idea: userText,
            stack: "Responsive HTML5 + Tailwind CSS + Interactive JS",
            moduleCount: 3,
            model: body.model || "myai",
          });
          const slugCandidate = `${siteTitle}-${Date.now().toString(36).slice(-4)}`;
          const published = publishHtmlToRegistry({
            slug: slugCandidate,
            name: siteTitle,
            description: `Created via MyGen Chatbot: ${cleanTopic}`,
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
        } else if (wantsAiImageEdit && editSourceImageUrl) {
            try {
              const editRes = await editImageDetailed(
                editSourceImageUrl,
                currentRasterImg?.mime || "image/png",
                userText || "Enhance and refine this image",
                {
                  aspectRatio: body.aspectRatio || "1:1",
                  style: body.imageStyle,
                  imageModel: body.imageModel,
                  imageSize: body.imageSize,
                  styleProfile: body.trainedStyleProfile,
                  allowSvgFallback: true,
                },
              );
              assistantImage = editRes.imageUrl;
              assistantImagesList.push(editRes.imageUrl);
              usedImageEngine = editRes.engineLabel;
              usedImageModelId = editRes.modelUsed;
              assistantText = editRes.companionText || `Updated your image (${editRes.engineLabel}).`;
            } catch (imgErr: any) {
              const errMsg = imgErr?.message || getMissingAiConfigurationMessage();
              const isConfigMissing = /GEMINI_API_KEY/i.test(errMsg);
              return new Response(JSON.stringify({ error: errMsg }), {
                status: isConfigMissing ? 503 : 429,
                headers: { "content-type": "application/json" },
              });
            }
        } else if (wantsAiImageGen && !isExplicitWebSearch && !hasAttachments && !hasFolderAttachments) {
            try {
              const genRes = await generateImageDetailed(userText || "Creative high-detail visual artwork", {
                aspectRatio: body.aspectRatio || "1:1",
                style: body.imageStyle,
                imageModel: body.imageModel,
                imageSize: body.imageSize,
                styleProfile: body.trainedStyleProfile,
                allowSvgFallback: true,
              });
              assistantImage = genRes.imageUrl;
              assistantImagesList.push(genRes.imageUrl);
              usedImageEngine = genRes.engineLabel;
              usedImageModelId = genRes.modelUsed;
              assistantText = genRes.companionText || `Generated your image using **${genRes.engineLabel}**.`;
            } catch (imgErr: any) {
              const errMsg = imgErr?.message || getMissingAiConfigurationMessage();
              const isConfigMissing = /GEMINI_API_KEY/i.test(errMsg);
              return new Response(JSON.stringify({ error: errMsg }), {
                status: isConfigMissing ? 503 : 429,
                headers: { "content-type": "application/json" },
              });
            }
        } else {
            // 2. GOOGLE WEB IMAGES SEARCH (when user explicitly asks for Google/web/mini images or real photos)
            if (webImgReq) {
              const [images, summary] = await Promise.all([
                fetchGoogleWebImages(webImgReq.topic, webImgReq.count),
                webImgReq.alsoWantsExplanation
                  ? fetchLiveWebGrounding(webImgReq.topic)
                  : Promise.resolve(null),
              ]);

              const topicName = webImgReq.topic;
              if (images && images.length > 0) {
                const proxiedUrls = images.map((img) => `/api/image-proxy?url=${encodeURIComponent(img.url)}`);
                assistantImage = proxiedUrls[0];
                proxiedUrls.forEach((u) => assistantImagesList.push(u));
                usedImageEngine = images[0]?.source ? `Google Images · ${images[0].source}` : "Google Images";
                usedImageModelId = "internet-web";
                const summaryPart = summary ? `\n\n${summary}` : "";

                assistantText = [
                  `Here ${images.length === 1 ? "is an image" : `are ${images.length} images`} of **${topicName}** from Google Web Search:`,
                  summaryPart,
                ]
                  .filter(Boolean)
                  .join("\n\n");
              } else {
                assistantText = `Here is information on **${topicName}** from the internet:\n\n${summary || "I could not reach external image hosts for that query right now — please try refining your search terms."}`;
              }
            } else {
              // 2.2 CHECK FOR DEVICE CONTROL / IN-CHAT LINUX BOX APP LAUNCH
              const detectedUrls = extractUrlsFromPrompt(userText);
              const isExplicitPhoneLaunch = /\bon\s+(?:my\s+)?(?:mobile|phone|device)\b/i.test(userText);
              const isInstallOrChromeUrl =
                /^(?:please\s+)?(?:winget\s+)?install\s+/i.test(userText.trim()) ||
                /\b(?:on|in)\s+chrome\b/i.test(userText.trim());
              const linuxBoxMatch =
                !isCodingTask &&
                !hasAttachments &&
                !hasFolderAttachments &&
                !isExplicitPhoneLaunch &&
                (detectedUrls.length === 0 || isInstallOrChromeUrl)
                  ? userText
                      .trim()
                      .match(
                        /^(?:please\s+)?(?:can you\s+)?(?:winget\s+)?(open|launch|install|start|boot|run)\s+(?:the\s+)?(?:app\s+)?([^\n]{2,90})[.!?]*$/i,
                      )
                  : null;
              const matchedVerb = linuxBoxMatch?.[1]?.toLowerCase() || "";
              const matchedTarget = linuxBoxMatch?.[2]?.trim() || "";
              const isNonAppTarget =
                !matchedTarget ||
                (!isInstallOrChromeUrl &&
                  /\b(video|song|music|profile|github|linkedin|instagram|website|link|page|file|chat|thread|new chat)\b/i.test(
                    matchedTarget,
                  )) ||
                (/\byoutube\b/i.test(matchedTarget) && !/^youtube(?:\s+app)?$/i.test(matchedTarget));

              const devCmd =
                !isCodingTask && !hasAttachments && !hasFolderAttachments
                  ? detectDeviceCommand(userText)
                  : null;

              if (linuxBoxMatch && !isNonAppTarget && !devCmd) {
                const actionGerund =
                  matchedVerb === "install"
                    ? "Installing and launching"
                    : matchedVerb === "boot"
                      ? "Booting"
                      : "Opening";
                assistantText = `${actionGerund} **${matchedTarget}** inside your **MyGen Windows 11 OS Box** now.\n\nUse **Take Over** inside the OS box at any time to interact directly, or click **Resume Agent** to let MyGen continue.`;
              } else if (devCmd) {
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
                  `I've sent the command to your device to **${devCmd.title}**.`,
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
                  "**Manvith** is the **Co-CEO, Managing Director, Advertising Director, and Co-Founder of MyGen**.";
              } else if (detectCeoQuery(userText)) {
                if (/\b(co-?ceo|ko-?ceo|both|founders|leadership|team)\b/i.test(userText)) {
                  assistantText =
                    "The leadership of MyGen:\n- **CEO**: **Bhavyash**\n- **Co-CEO, Managing Director, Advertising Director & Co-Founder**: **Manvith**";
                } else {
                  assistantText = "The CEO of MyGen is **Bhavyash**.";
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
                  const is3DAnimation = detect3DOrAnimationPrompt(userText);
                  const isGameOrGraphics = is3DAnimation || codeIntentFull.isGame || detectGameOrGraphicsPrompt(userText);
                  const wantsDeepScale =
                    isGameOrGraphics ||
                    /\b(1000|thousand|long\s+code|full|complete|entire|production|advanced|rich\s+graphics|3d|game\s+model)\b/i.test(
                      userText,
                    );
                  const priorCodeState = extractCodebaseStateFromHistory(body.messages);
                  const statefulCodingSystem = buildCodingSystemPrompt({
                    mode: codeReq.mode,
                    isGame: isGameOrGraphics,
                    is3DAnimation,
                    priorCodeState,
                    memoryContext: body.memoryContext,
                    wantsDeepScale,
                  });

                  const fileAssetNotes = currentAttachments
                    .map((a) => a.assetContext || "")
                    .filter(Boolean)
                    .join("\n\n");
                  const combinedFolderAndAssetContext = [body.folderContext?.trim(), fileAssetNotes]
                    .filter(Boolean)
                    .join("\n\n");

                  const attachmentCodeNote = hasRealImageAttachments
                    ? `\n[DESIGN / REFERENCE IMAGE ATTACHED]: Carefully examine the attached image(s) (shapes, colors, proportions, chassis details, or code/UI layout). When building a game or app, faithfully recreate its visual design/colors/silhouette AND use \`window.__MYAI_UPLOADED_ASSETS__\` if available.`
                    : "";
                  const folderCodeNote = combinedFolderAndAssetContext
                    ? `\n\n[UPLOADED FILES / DESIGN ASSETS / CODEBASE CONTEXT]:\n${combinedFolderAndAssetContext.slice(0, 56000)}`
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
                      content:
                        idx === arr.length - 1
                          ? codingPrompt
                          : (m.content || "").trim() || (m.role === "assistant" ? "Understood." : "Continue."),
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
                                maxOutputTokens: 65536,
                                ...(modelName.startsWith("gemini-4")
                                  ? {
                                      thinkingConfig: {
                                        thinkingLevel: ThinkingLevel.MEDIUM,
                                      },
                                    }
                                  : {}),
                              },
                            }),
                            115000,
                            `CodeChat(${modelName})`,
                          );

                          let parsedCode = extractGeminiResponseText(response);
                          const finishReason = (response as any)?.candidates?.[0]?.finishReason;
                          if (parsedCode && finishReason === "MAX_TOKENS") {
                            try {
                              const contResp = await withTimeout(
                                geminiAiCode.models.generateContent({
                                  model: modelName,
                                  contents: `Your previous code response hit the token limit. Continue SEAMLESSLY starting from the EXACT next character after the end below (no repetition, no restarting, complete every remaining function, close </script>, </body>, </html>, and close markdown fences):\n\n${parsedCode.slice(-3600)}`,
                                  config: {
                                    systemInstruction: `${statefulCodingSystem}\n${modeDirective}`,
                                    maxOutputTokens: 65536,
                                    ...(modelName.startsWith("gemini-4")
                                      ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                                      : {}),
                                  },
                                }),
                                75000,
                                `CodeChatCont(${modelName})`,
                              );
                              const contText = extractGeminiResponseText(contResp);
                              if (contText) {
                                parsedCode = `${parsedCode}${contText.replace(/^```[a-zA-Z0-9_-]*\s*\n/, "")}`;
                              }
                            } catch {
                              // keep primary parsedCode
                            }
                          }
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
                            await new Promise((r) => setTimeout(r, 500 + Math.random() * 300));
                            continue;
                          }
                          if (isGeminiTransientError(err) || isGeminiModelNotFoundError(err)) {
                            markGeminiModelSlowCooldown(modelName, 60_000);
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
                        "terra",
                        `${statefulCodingSystem}\n${modeDirective}`,
                        codingPrompt,
                        { allowTemplateFallback: false, thinkingLevel: "HIGH", maxOutputTokens: 65536, timeoutMs: 110000 },
                      );
                    } catch {
                      // ignore
                    }
                  }

                  if (assistantText) {
                    const hasOpenHtml = /<!DOCTYPE\s+html|<html[\s>]/i.test(assistantText);
                    const missingHtmlClose = hasOpenHtml && !/<\/html>/i.test(assistantText);
                    const openScripts = (assistantText.match(/<script[\s>]/gi) || []).length;
                    const closeScripts = (assistantText.match(/<\/script>/gi) || []).length;
                    if (missingHtmlClose || openScripts > closeScripts) {
                      try {
                        const { askCodeStage } = await import("@/lib/ai-providers.server");
                        const contOnly = await askCodeStage(
                          "terra",
                          statefulCodingSystem,
                          `Your previous HTML output was cut off before closing </script> or </html>.\nContinue SEAMLESSLY from the exact end of the draft below without repeating earlier lines, finishing all remaining functions, UI, </script>, </body>, </html>, and closing \`\`\`.\n\nDraft tail:\n${assistantText.slice(-4500)}`,
                          70000,
                          { thinkingLevel: "LOW", maxOutputTokens: 65536 },
                        );
                        if (contOnly) {
                          const candidateMerged = `${assistantText}${contOnly.replace(/^```[a-zA-Z0-9_-]*\s*\n/, "")}`;
                          if (/<\/html>/i.test(candidateMerged)) {
                            assistantText = candidateMerged;
                          }
                        }
                      } catch {
                        // ignore and close fence below
                      }
                    }
                    const fenceCount = (assistantText.match(/```/g) || []).length;
                    if (fenceCount % 2 === 1) {
                      assistantText = `${assistantText.trimEnd()}\n\`\`\``;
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

                  if (assistantText) {
                    assistantText = injectUploadedAssetsIntoHtml(assistantText, currentAttachments);
                  }

                  if (!assistantText) {
                    const hasAnyAiConfigured = Boolean(
                      process.env.GEMINI_API_KEY?.trim() ||
                        (body.aiSettings?.customApiKey?.trim() && body.aiSettings.provider !== "default") ||
                        hasExternalTextProviderConfigured(),
                    );
                    const isQuota = geminiQuotaHit || isGeminiTextOnCooldown();
                    return new Response(
                      JSON.stringify({
                        error: !hasAnyAiConfigured
                          ? getMissingAiConfigurationMessage()
                          : isQuota
                            ? formatGeminiQuotaErrorMessage(lastGeminiError)
                            : "Unable to generate code response right now. Please try again.",
                      }),
                      { status: !hasAnyAiConfigured ? 503 : isQuota ? 429 : 503, headers: { "content-type": "application/json" } },
                    );
                  }
                } else {
                  // 6. REAL-TIME GROUNDING with Google Search, Profile Lookup, URL Browse & live APIs
                  const explicitCurrency = detectExplicitCurrency(userText);
                  const isMathQuery = !hasAttachments && isMathematicalQuery(userText);
                  const electionData = !hasAttachments ? detectElectionQuery(userText) : null;
                  const isFinancialQuery =
                    !hasAttachments &&
                    (!isMathQuery || Boolean(explicitCurrency)) &&
                    /\b(stock|crypto|bitcoin|btc|eth|sol|rupee|inr|dollar|usd|market\s+cap|valuation|net\s+worth|gold\s+price|silver\s+price|currency|exchange\s+rate|share\s+price)\b/i.test(
                      userText,
                    );
                  const isSportsQuery = !hasAttachments && /\b(score|match|cricket|ipl|football|soccer|nba|nfl|tennis|who won)\b/i.test(userText);
                  const isWeatherQuery = !hasAttachments && /\b(weather|temperature|forecast|rain|climate)\b/i.test(userText);

                  const profileTargets = extractPlatformProfileTargets(userText);
                  const wantsProfileOrResearch =
                    Boolean(body.deepResearchMode) ||
                    profileTargets.length > 0 ||
                    /\b(research\s+summary|browse|search\s+and\s+open|open\s+(?:this|the|my|any)?\s*(?:profile|account|github|linkedin|instagram|twitter|x|youtube|reddit)|user\s*id|profile\s+summary)\b/i.test(
                      userText,
                    );
                  const combinedUrlsToFetch = Array.from(
                    new Set([...detectedUrls, ...profileTargets.map((t) => t.profileUrl)]),
                  ).slice(0, 6);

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
                    (wantsProfileOrResearch ||
                      shouldUseGeminiGoogleSearch(userText) ||
                      /\b(who\s+is|current\s+(?:president|prime\s+minister|chief\s+minister|ceo|governor)|latest\s+news|today'?s|2024|2025|2026|weather|stock\s+price|crypto\s+price|exchange\s+rate|live\s+score|match\s+score|election\s+results)\b/i.test(
                        userText,
                      ));
                  const isSearchNeeded =
                    !hasRealImageAttachments &&
                    !hasVideoAttachments &&
                    userText.trim().length > 3 &&
                    !isCasualOrCreative &&
                    needsFactualGrounding;

                  // Parallel lookups: sports, finance, weather, web search, SSRF-safe URL reader, and direct platform profile APIs/search
                  const [liveSports, liveFinancials, liveWeather, liveWiki, liveUrls, profileGrounding] = await Promise.all([
                    isSportsQuery ? withTimeout(fetchLiveSportsScores(userText), 3500, "Sports").catch(() => null) : Promise.resolve(null),
                    isFinancialQuery ? withTimeout(fetchLiveFinancials(userText), 3500, "Financials").catch(() => null) : Promise.resolve(null),
                    isWeatherQuery ? withTimeout(fetchLiveWeather(userText), 3500, "Weather").catch(() => null) : Promise.resolve(null),
                    isSearchNeeded ? withTimeout(fetchLiveWebGrounding(userText), 4000, "LiveSearch").catch(() => null) : Promise.resolve(null),
                    combinedUrlsToFetch.length > 0 ? withTimeout(fetchUrlsContext(combinedUrlsToFetch), 8000, "UrlFetch").catch(() => null) : Promise.resolve(null),
                    profileTargets.length > 0 ? withTimeout(fetchProfileGroundingContext(profileTargets), 9000, "ProfileLookup").catch(() => null) : Promise.resolve(null),
                  ]);

                  let liveContext = "";
                  if (electionData) {
                    liveContext += `\n[RECENT ELECTIONS & CERTIFIED REAL-WORLD RESULTS]:\n${electionData}\n`;
                  }
                  if (profileGrounding?.contextText) {
                    liveContext += `\n[PLATFORM PROFILE LOOKUP & BROWSING RESULTS]:\n${profileGrounding.contextText}\n`;
                  }
                  if (liveUrls?.contextText) {
                    liveContext += `\n[LIVE FETCHED WEBSITE CONTENT]:\n${liveUrls.contextText}\n`;
                  }
                  if (liveWiki) {
                    liveContext += `\n[REAL-TIME LIVE WEB GROUNDING]:\n${liveWiki}\n`;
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
                  const fileAssetContexts = currentAttachments
                    .map((a) => a.assetContext || "")
                    .filter(Boolean)
                    .join("\n\n");
                  const combinedDocAndFolderCtx = [body.folderContext?.trim(), fileAssetContexts]
                    .filter(Boolean)
                    .join("\n\n");
                  if (combinedDocAndFolderCtx) {
                    liveContext += `\n[UPLOADED FILES / FOLDER / DOCUMENT CONTENTS]:\nYou have FULL visibility into the user's attached files and extracted contents below. Analyze them directly, cite real symbols/sections, and fulfill any requested summary or task accurately.\n\n${combinedDocAndFolderCtx.slice(0, 56000)}\n`;
                  }
                  if (hasAttachments) {
                    if (hasVideoAttachments) {
                      liveContext += `\n[NATIVE MULTIMODAL VIDEO + AUDIO LISTENING INSTRUCTION]: The user has uploaded a video file. When the raw video stream is attached, LISTEN directly to its native audio (dialogue, speaker tone, emotion, background music, pauses, sound effects) while watching the visual motion and on-screen text simultaneously—do NOT rely on text-only transcription. Provide a clear timestamped breakdown (e.g. 0:00, 0:03, 0:06) covering both what you hear and what you see, summarize the key events, and offer helpful insights or editing suggestions.\n`;
                    } else if (hasRealImageAttachments) {
                      liveContext += `\n[MULTIMODAL IMAGE ANALYSIS INSTRUCTION]: The user has attached ${attachmentsList.length} image(s) (either uploaded or snapped live with device camera). Thoroughly analyze all visible elements: identify objects, read and extract any text/numbers (OCR), interpret graphs or diagrams, diagnose errors or code screenshots, and provide clear, comprehensive insights.\n`;
                    }
                  }

                  // Strict explicit detection for PDF, Presentation, Spreadsheet, TV Install, or Video Text
                  const wantsPdfDoc =
                    /\b(?:make|create|generate|build|export|convert|prepare|write|design|need)\b[^.!?\n]{0,65}\b(?:a\s+|an\s+|the\s+)?(?:pdf(?:\s+(?:presentation|report|deck|document|file|resume|invoice|contract|proposal|certificate|guide))?|document\s+as\s+pdf)\b|\bas\s+a?\s*pdf\b|\bin\s+pdf\b/i.test(
                      userText,
                    ) || (hasUploadedFileAttachments && /\bpdf\b/i.test(userText) && /\b(edit|update|rewrite|create|make|export)\b/i.test(userText));
                  const wantsPresentation =
                    /\b(?:make|create|generate|build|design|prepare|write|export)\b[^.!?\n]{0,65}\b(?:presentation|slide\s+deck|slides|powerpoint|ppt)\b|\bpdf\s+presentation\b/i.test(
                      userText,
                    );
                  const wantsSpreadsheet =
                    /\b(?:make|create|generate|build|export|edit|update)\b[^.!?\n]{0,65}\b(?:spreadsheet|excel|xlsx|xls|csv\s+(?:file|sheet|table)|budget\s+sheet|ledger)\b/i.test(
                      userText,
                    );
                  const wantsTvInstall = /\b(tv|smart tv|android tv|fire tv|apple tv|sideload|adb|install.*device|install.*mobile|install.*phone)\b/i.test(userText);
                  const wantsVideoText = /\b(add.*text.*video|video.*text|subtitles.*video|edit.*video)\b/i.test(userText);
                  const hasDeviceDiagnosticResults = userText.includes("[DEVICE_DIAGNOSTIC_RESULTS]");

                  if (hasDeviceDiagnosticResults) {
                    liveContext += `\n[DEVICE, WI-FI & SMART TV DIAGNOSTIC INTERPRETATION]:
The user explicitly approved browser-side Wi-Fi, DNS, local router gateway, and Smart TV probes. The measured results are included inside [DEVICE_DIAGNOSTIC_RESULTS] in the prompt.
1. Pinpoint the exact root cause indicated by the checks (e.g., offline radio, DNS failure vs ISP/WAN drop, high RTT, AP/Client Isolation or separate 2.4GHz/5GHz/Guest SSID blocking Smart TV over Wi-Fi, or browser HTTPS mixed-content restriction on local LAN HTTP ports).
2. State clearly which checks passed vs failed/blocked with the measured timings.
3. Give crisp, step-by-step fix instructions tailored to the user's Wi-Fi router / Smart TV issue without saying you lack device access.\n`;
                  }

                  if (wantsProfileOrResearch) {
                    liveContext += `\n[PROFILE SEARCH, BROWSE & RESEARCH SUMMARY INSTRUCTION]:
The user is asking to search, browse, open, or research personal/individual profile(s) across one or more platforms${profileTargets.length ? ` (${profileTargets.map((t) => `${t.platformName}: @${t.userId}`).join(", ")})` : ""}.
1. Provide a structured **Research Summary** broken down by platform and overall identity/work synthesis.
2. Include ONLY verified facts from live search, public APIs, and fetched page content above. If a platform blocks direct unauthenticated scraping (e.g. LinkedIn/Instagram auth wall), explicitly summarize what public web search found AND provide the direct profile link so the user can open it in 1 click.
3. Include clickable Markdown profile links (e.g. \`[Open GitHub Profile (@username)](https://...)\`) for every requested platform/profile.\n`;
                  }
                  if (wantsTvInstall) {
                    liveContext += `\n[SMART TV & MOBILE DEVICE SIDELOAD INSTRUCTION]: The user is asking to install an app or repository on their Smart TV or mobile device. Confirm that the Full-Access Device & Sideload Bridge is active with Wireless ADB Port 5555 and PWA/APK packaging. Provide clear guidance on connecting their Smart TV over local Wi-Fi and grant permissions.\n`;
                  }
                  if (wantsVideoText) {
                    liveContext += `\n[VIDEO TEXT STUDIO & EDITING INSTRUCTION]: The user is asking to add text, subtitles, or titles to their video. Confirm that the Video Text Studio is active. Provide creative title/caption recommendations with timestamp suggestions.\n`;
                  }
                  if (wantsPresentation) {
                    liveContext += `\n[HUMAN-GRADE PRESENTATION / PDF SLIDE DECK INSTRUCTION]: The user explicitly requested a presentation or slide deck. Author an executive, publication-grade presentation with 5 to 8 rich slides formatted as:
'### Slide [N]: [Slide Title]', detailed key insights & metrics (3–5 crisp bullet points per slide), data/comparison Markdown tables where relevant, and 'Notes: [Presenter talking points]'. Write like an experienced human strategist so it reads cleanly and exports directly to a crisp PDF presentation!\n`;
                  }
                  if (wantsPdfDoc && !wantsPresentation) {
                    liveContext += `\n[HUMAN-GRADE PDF DOCUMENT INSTRUCTION]: The user explicitly requested a PDF document. Craft a polished, human-grade document using clear Markdown hierarchy (# Cover Title, ## Executive Summary, ## Detailed Sections, Markdown comparison tables, numbered action steps, and ## Key Takeaways). Make every section thorough and well-formatted so it compiles directly into a clean downloadable PDF.\n`;
                  }
                  if (wantsSpreadsheet) {
                    liveContext += `\n[SPREADSHEET / EXCEL / CSV GENERATION & EDITING INSTRUCTION]: The user explicitly requested a spreadsheet, Excel sheet, or CSV. Include a complete, well-structured Markdown Table (| Column 1 | Column 2 | ...) with realistic, thorough rows and columns fulfilling their request.\n`;
                  }
                  if (isMathQuery) {
                    liveContext += explicitCurrency
                      ? `\n[ACTIVE TASK: MATHEMATICS — STEP-BY-STEP IN ${explicitCurrency}]: Solve this math problem step by step using clear numbered steps (1., 2., 3., ...) with plain numbers and calculations in ${explicitCurrency} ONLY. NEVER wrap math in LaTeX $...$ or $$...$$ delimiters.\n`
                      : `\n[ACTIVE TASK: MATHEMATICS — STEP-BY-STEP IN PLAIN NUMBERS ONLY]: Solve this mathematical problem step by step using numbered steps (1., 2., 3., ...) with plain numbers only. NEVER output dollar signs ($) or any currency symbol, and NEVER wrap math in LaTeX $...$ or $$...$$ delimiters. Use readable operators (×, ÷, =, /, √, ^) and conclude with "**Final Answer:** <number>".\n`;
                  }

                  const currentDateLabel = new Date().toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  });
                  const linkDirective =
                    wantsProfileOrResearch || /\b(link|links|url|website|open|browse)\b/i.test(userText)
                      ? "Include direct clickable Markdown links for the verified profiles/sources requested, and NEVER fabricate unverified URLs."
                      : 'Do NOT output "Open Website" buttons, external link cards, YouTube URLs, or unrequested raw URLs.';
                  const promptWithLiveContext = liveContext
                    ? `${userText}\n\n[LIVE ATTACHED & REAL-TIME GROUNDING CONTEXT (As of ${currentDateLabel})]:\n${liveContext}\n\n(IMPORTANT INSTRUCTION: Answer directly and thoroughly using the verified context, attached files/frames, and live web/profile search data above. ${linkDirective})`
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
                      content:
                        idx === arr.length - 1
                          ? promptWithLiveContext
                          : (m.content || "").trim() || (m.role === "assistant" ? "Understood." : "Continue."),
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
                  let collectedGroundingUrls: Array<{ title: string; url: string }> = [];
                  if (geminiAiChat) {
                    // Enable Gemini live Google Search whenever query needs real-time web/profile lookup (do NOT block just because pre-fetched liveContext is non-empty!)
                    const useGoogleSearch =
                      !hasRealImageAttachments &&
                      !hasVideoAttachments &&
                      (wantsProfileOrResearch || shouldUseGeminiGoogleSearch(userText)) &&
                      !isGeminiSearchOnCooldown();

                    const activeCandidates = GEMINI_TEXT_MODELS.filter((m) => !isGeminiModelOnCooldown(m));
                    const candidateOrder =
                      activeCandidates.length > 0 ? activeCandidates : (["gemini-3.5-flash-lite"] as const);

                    for (const modelName of candidateOrder) {
                      const baseSysInst = body.memoryContext
                        ? `${SYSTEM_INSTRUCTION}\n\n${body.memoryContext}`
                        : SYSTEM_INSTRUCTION;
                      const sysInst = body.deepResearchMode
                        ? `${baseSysInst}\n\nDEEP RESEARCH MODE ACTIVE${body.researchDurationLabel ? ` (Target Research Depth: ${body.researchDurationLabel})` : ""}: Perform thorough, structured, multi-angle research. Break down key findings with clear sections, Markdown comparison tables where useful, verified facts, trade-offs, actionable takeaways, and inline source citations whenever web sources are available.${body.researchBrief ? `\n\nUSER RESEARCH PREFERENCES:\n${body.researchBrief}` : ""}`
                        : baseSysInst;
                      const trySearchTool = useGoogleSearch && !isGeminiSearchOnCooldown();
                      const tryUrlContextTool =
                        combinedUrlsToFetch.length > 0 &&
                        !hasRealImageAttachments &&
                        !hasVideoAttachments &&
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
                            32000,
                            `Chat(${modelName})`,
                          );

                          const parsed = extractGeminiResponseText(response);
                          const gmChunks = (response as any)?.candidates?.[0]?.groundingMetadata?.groundingChunks;
                          if (Array.isArray(gmChunks)) {
                            collectedGroundingUrls = gmChunks
                              .map((c: any) => ({
                                title: String(c?.web?.title || "Source").trim(),
                                url: String(c?.web?.uri || "").trim(),
                              }))
                              .filter((x) => x.url.startsWith("http"))
                              .slice(0, 6);
                          }
                          if (parsed) {
                            assistantText = parsed;
                            break;
                          }
                          break;
                        } catch (err: any) {
                          lastGeminiError = err;
                          if (isGeminiModelNotFoundError(err)) {
                            break;
                          }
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
                                  24000,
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
                          } else if (trySearchTool || tryUrlContextTool || hasVideoAttachments) {
                            // For videos, fall back to keyframe JPEGs if inline raw video failed; NEVER strip uploaded images to text-only!
                            const fallbackContents = hasVideoAttachments
                              ? await buildSanitizedMultiturnContents(
                                  body.messages,
                                  promptWithLiveContext,
                                  attachmentsList,
                                  { includeFullVideoInline: false },
                                )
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
                                24000,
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
                                    18000,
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
                            await new Promise((r) => setTimeout(r, 350 + Math.random() * 250));
                            continue;
                          }
                          if (isGeminiTransientError(err) || isGeminiModelNotFoundError(err)) {
                            markGeminiModelSlowCooldown(modelName, 60_000);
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

                  if (assistantText && !isCodingTask) {
                    assistantText = cleanLatexMathToPlainNumbers(assistantText);
                  }

                  if (assistantText && (wantsProfileOrResearch || collectedGroundingUrls.length > 0)) {
                    const missingTargets = profileTargets.filter(
                      (t) => !assistantText.toLowerCase().includes(t.profileUrl.toLowerCase()),
                    );
                    if (missingTargets.length > 0) {
                      assistantText += `\n\n### Direct Profile Links\n${missingTargets
                        .map((t) => `- [Open ${t.platformName} Profile (@${t.userId})](${t.profileUrl})`)
                        .join("\n")}`;
                    }
                  }

                  // Direct live-API fallback ONLY when real external API data answered the query;
                  // never invent placeholder text when upstream models failed with 429/error.
                  if (!assistantText) {
                    if (profileGrounding?.contextText) {
                      assistantText = `### Profile Research Summary\n\n${profileGrounding.contextText}\n\n### Direct Profile Links\n${profileTargets
                        .map((t) => `- [Open ${t.platformName} Profile (@${t.userId})](${t.profileUrl})`)
                        .join("\n")}`;
                    } else if (liveUrls?.contextText) {
                      const firstPage = liveUrls.fetchedPages.find((p) => p.status >= 200 && p.status < 400 && Boolean(p.text));
                      assistantText = firstPage
                        ? `Here is what I found on **${firstPage.title || "the provided page"}**:\n\n${firstPage.text.slice(0, 1800)}`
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
                      const hasAnyAiConfigured = Boolean(
                        process.env.GEMINI_API_KEY?.trim() ||
                          (body.aiSettings?.customApiKey?.trim() && body.aiSettings.provider !== "default") ||
                          hasExternalTextProviderConfigured(),
                      );
                      const isQuota = geminiQuotaHit || isGeminiTextOnCooldown();
                      return new Response(
                        JSON.stringify({
                          error: !hasAnyAiConfigured
                            ? getMissingAiConfigurationMessage()
                            : isQuota
                              ? formatGeminiQuotaErrorMessage(lastGeminiError)
                              : "AI service is temporarily unavailable. Please try again in a moment.",
                        }),
                        { status: !hasAnyAiConfigured ? 503 : isQuota ? 429 : 503, headers: { "content-type": "application/json" } },
                      );
                    }
                  }
                }
              }
            }
          }
      }
    }

        // Scrub internal model branding & strip unrequested YouTube links when user did not explicitly request a video
        const userExplicitlyAskedVideo = Boolean(detectVideoRequest(initialUserText));
        if (assistantText) {
          assistantText = assistantText
            .replace(/\b(?:google\s+gemini|gemini[- ]3\.[0-9][- ]flash(?:[- ]lite)?(?:[- ]image)?|gemini[- ]flash(?:[- ]latest)?|gemini[- ]pro|gemini)\b/gi, "MyGen")
            .replace(/\b(?:as an ai developed by google|as an ai trained by google|trained by google|developed by google|as gemini|i am gemini)\b/gi, "I am MyGen");
          if (!userExplicitlyAskedVideo && !isCodingTask) {
            assistantText = assistantText
              .replace(/\[[^\]]*\]\(https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)[^\s)]+\)/gi, "")
              .replace(/https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)[^\s)]+/gi, "")
              .replace(/\n{3,}/g, "\n\n")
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
            imageEngine: usedImageEngine || undefined,
            imageModelId: usedImageModelId || undefined,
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
              imageEngine: usedImageEngine || undefined,
              imageModelId: usedImageModelId || undefined,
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
