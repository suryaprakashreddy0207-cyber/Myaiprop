import fs from "node:fs";
import path from "node:path";

/**
 * Imported Hugging Face model specification & generation config for
 * `moonshotai/Kimi-K3.1-Pro` (KimiK31ForConditionalGeneration).
 */
export const KIMI_HF_MODEL_CONFIG = {
  modelId: "moonshotai/Kimi-K3.1-Pro",
  fallbackModelIds: [
    "moonshotai/Kimi-K3",
    "moonshotai/Kimi-K2.5",
    "moonshotai/Kimi-K2-Instruct",
  ] as readonly string[],
  baseUrl: "https://router.huggingface.co/v1",
  architecture: "KimiK31ForConditionalGeneration",
  pipelineTag: "image-text-to-text",
  maxLength: 1048576,
  bosTokenId: 163584,
  eosTokenId: 163586,
  padTokenId: 163839,
  imagePlaceholderToken: "<|kimi_image_placeholder|>",
  defaultGenerationConfig: {
    temperature: 0.7,
    topP: 0.95,
    maxTokens: 8192,
  },
  inferenceProviders: [
    "together",
    "fireworks-ai",
    "deepinfra",
    "baseten",
    "amazon-bedrock",
    "featherless-ai",
    "parasail",
    "reka",
    "digitalocean",
  ] as readonly string[],
} as const;

export type KimiHfCompletionResult = {
  text: string;
  modelUsed: string;
  provider: "huggingface" | "moonshot" | "openrouter";
};

const failedTokenCooldown = new Map<string, number>();

function tokenFingerprint(token: string): string {
  return `${token.slice(0, 6)}:${token.length}:${token.slice(-4)}`;
}

function readEnvFileVar(keys: string[]): string {
  try {
    const envPath = path.resolve(process.cwd(), ".env");
    if (!fs.existsSync(envPath)) return "";
    const content = fs.readFileSync(envPath, "utf8");
    for (const key of keys) {
      const m = content.match(new RegExp(`^\\s*${key}\\s*=\\s*(.+)\\s*$`, "m"));
      if (m?.[1]) {
        const cleaned = m[1].trim().replace(/^["']|["']$/g, "");
        if (cleaned) return cleaned;
      }
    }
  } catch {
    // ignore read error
  }
  return "";
}

export function getKimiHfRuntimeConfig() {
  const modelId =
    process.env.KIMI_HF_MODEL?.trim() ||
    readEnvFileVar(["KIMI_HF_MODEL"]) ||
    KIMI_HF_MODEL_CONFIG.modelId;

  const baseUrl = (
    process.env.KIMI_HF_BASE_URL?.trim() ||
    readEnvFileVar(["KIMI_HF_BASE_URL"]) ||
    KIMI_HF_MODEL_CONFIG.baseUrl
  ).replace(/\/+$/, "");

  const providerSuffix = (
    process.env.KIMI_HF_PROVIDER?.trim() ||
    readEnvFileVar(["KIMI_HF_PROVIDER"]) ||
    ""
  ).replace(/^:/, "");

  const envFallbacks = (
    process.env.KIMI_HF_FALLBACK_MODELS?.trim() ||
    readEnvFileVar(["KIMI_HF_FALLBACK_MODELS"]) ||
    ""
  )
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const models = Array.from(
    new Set([modelId, ...envFallbacks, ...KIMI_HF_MODEL_CONFIG.fallbackModelIds]),
  ).map((m) => (providerSuffix && !m.includes(":") ? `${m}:${providerSuffix}` : m));

  return {
    modelId,
    baseUrl,
    models,
  };
}

export function resolveHuggingFaceKimiToken(): string {
  const direct = [
    process.env.HF_TOKEN,
    process.env.HUGGINGFACE_API_KEY,
    process.env.HUGGINGFACE_TOKEN,
    process.env.HUGGING_FACE_HUB_TOKEN,
  ]
    .map((v) => (v || "").trim())
    .filter(Boolean);

  if (direct.length > 0) return direct[0];

  return readEnvFileVar([
    "HF_TOKEN",
    "HUGGINGFACE_API_KEY",
    "HUGGINGFACE_TOKEN",
    "HUGGING_FACE_HUB_TOKEN",
  ]);
}

export function resolveMoonshotKimiToken(): string {
  return (
    process.env.MOONSHOT_API_KEY?.trim() ||
    readEnvFileVar(["MOONSHOT_API_KEY"]) ||
    ""
  );
}

export function resolveOpenRouterKimiToken(): string {
  return (
    process.env.OPENROUTER_API_KEY?.trim() ||
    readEnvFileVar(["OPENROUTER_API_KEY"]) ||
    ""
  );
}

export function stripKimiReasoningBlocks(raw: string): string {
  return raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, "")
    .trim();
}

function buildOpenAiUserContent(user: string, imageDataUrls?: string[]) {
  const validImages = (imageDataUrls || []).filter((u) =>
    typeof u === "string" && (u.startsWith("data:image/") || /^https?:\/\//i.test(u)),
  );
  if (validImages.length === 0) return user;

  return [
    ...validImages.map((url) => ({
      type: "image_url" as const,
      image_url: { url },
    })),
    {
      type: "text" as const,
      text: user,
    },
  ];
}

async function postOpenAiCompatibleChat(params: {
  endpoint: string;
  apiKey: string;
  model: string;
  system: string;
  user: string;
  imageDataUrls?: string[];
  jsonMode?: boolean;
  temperature?: number;
  maxTokens?: number;
  timeoutMs: number;
  extraHeaders?: Record<string, string>;
}): Promise<{ ok: boolean; status: number; text: string; errorBody: string }> {
  const messages: Array<{ role: "system" | "user"; content: any }> = [];
  if (params.system?.trim()) {
    messages.push({ role: "system", content: params.system.trim() });
  }
  messages.push({
    role: "user",
    content: buildOpenAiUserContent(params.user, params.imageDataUrls),
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const bodyPayload: Record<string, unknown> = {
      model: params.model,
      messages,
      temperature:
        params.temperature ??
        (params.jsonMode ? 0.6 : KIMI_HF_MODEL_CONFIG.defaultGenerationConfig.temperature),
      top_p: KIMI_HF_MODEL_CONFIG.defaultGenerationConfig.topP,
      max_tokens: params.maxTokens ?? KIMI_HF_MODEL_CONFIG.defaultGenerationConfig.maxTokens,
      stream: false,
    };

    if (params.jsonMode) {
      bodyPayload.response_format = { type: "json_object" };
    }

    const res = await fetch(params.endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        "Content-Type": "application/json",
        ...params.extraHeaders,
      },
      body: JSON.stringify(bodyPayload),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errorBody = await res.text().catch(() => "");
      // Some providers reject response_format even when the model handles JSON natively
      if (params.jsonMode && (res.status === 400 || res.status === 422) && /response_format/i.test(errorBody)) {
        delete bodyPayload.response_format;
        const retryRes = await fetch(params.endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${params.apiKey}`,
            "Content-Type": "application/json",
            ...params.extraHeaders,
          },
          body: JSON.stringify(bodyPayload),
          signal: controller.signal,
        });
        if (retryRes.ok) {
          const retryJson = await retryRes.json().catch(() => null);
          const content = retryJson?.choices?.[0]?.message?.content;
          const text = stripKimiReasoningBlocks(typeof content === "string" ? content : "");
          return { ok: Boolean(text), status: retryRes.status, text, errorBody: "" };
        }
      }
      return { ok: false, status: res.status, text: "", errorBody };
    }

    const json = await res.json().catch(() => null);
    const content = json?.choices?.[0]?.message?.content;
    const rawText =
      typeof content === "string"
        ? content
        : Array.isArray(content)
          ? content.map((part: any) => (typeof part?.text === "string" ? part.text : "")).join("")
          : "";
    const cleaned = stripKimiReasoningBlocks(rawText);
    return { ok: Boolean(cleaned), status: res.status, text: cleaned, errorBody: "" };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      text: "",
      errorBody: err?.message || "Request failed",
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Executes `moonshotai/Kimi-K3.1-Pro` via Hugging Face Inference Providers (`router.huggingface.co/v1`)
 * for presentation generation, editing, and vision-to-deck conversion, with clean fallbacks to
 * Moonshot / OpenRouter Kimi endpoints when configured.
 */
export async function callKimi31ProHuggingFace(params: {
  system: string;
  user: string;
  imageDataUrls?: string[];
  jsonMode?: boolean;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<KimiHfCompletionResult | null> {
  const totalBudgetMs = Math.max(4000, params.timeoutMs ?? 24000);
  const startedAt = Date.now();
  const { baseUrl, models } = getKimiHfRuntimeConfig();

  // 1. Primary server execution via Hugging Face Inference Providers (`moonshotai/Kimi-K3.1-Pro`)
  const hfToken = resolveHuggingFaceKimiToken();
  if (hfToken) {
    const fp = `hf:${tokenFingerprint(hfToken)}`;
    const blockedUntil = failedTokenCooldown.get(fp) || 0;
    if (Date.now() >= blockedUntil) {
      const endpoint = `${baseUrl}/chat/completions`;
      for (const candidateModel of models) {
        const remaining = totalBudgetMs - (Date.now() - startedAt);
        if (remaining < 1800) break;

        const res = await postOpenAiCompatibleChat({
          endpoint,
          apiKey: hfToken,
          model: candidateModel,
          system: params.system,
          user: params.user,
          imageDataUrls: params.imageDataUrls,
          jsonMode: params.jsonMode,
          temperature: params.temperature,
          maxTokens: params.maxTokens,
          timeoutMs: Math.min(remaining, 14000),
        });

        if (res.ok && res.text) {
          return {
            text: res.text,
            modelUsed: candidateModel,
            provider: "huggingface",
          };
        }

        if (res.status === 401 || res.status === 403) {
          // Cache invalid token cooldown briefly so subsequent steps fall back cleanly without delay
          failedTokenCooldown.set(fp, Date.now() + 90_000);
          console.warn(`[kimi-hf] HF auth status ${res.status} on ${candidateModel}; falling back cleanly.`);
          break;
        }
        if (res.status === 402 || res.status === 429) {
          console.warn(`[kimi-hf] HF quota/rate notice (${res.status}) on ${candidateModel}; trying fallback.`);
          continue;
        }
      }
    }
  }

  // 2. Direct Moonshot AI Kimi K3.1 Pro server endpoint (when MOONSHOT_API_KEY is configured)
  const moonshotKey = resolveMoonshotKimiToken();
  if (moonshotKey) {
    for (const m of ["kimi-k3.1-pro", "kimi-k3", "kimi-k2.5"]) {
      const remaining = totalBudgetMs - (Date.now() - startedAt);
      if (remaining < 1800) break;
      const res = await postOpenAiCompatibleChat({
        endpoint: "https://api.moonshot.ai/v1/chat/completions",
        apiKey: moonshotKey,
        model: m,
        system: params.system,
        user: params.user,
        imageDataUrls: params.imageDataUrls,
        jsonMode: params.jsonMode,
        temperature: params.temperature,
        maxTokens: params.maxTokens,
        timeoutMs: Math.min(remaining, 14000),
      });
      if (res.ok && res.text) {
        return {
          text: res.text,
          modelUsed: m,
          provider: "moonshot",
        };
      }
      if (res.status === 401 || res.status === 403) break;
    }
  }

  // 3. OpenRouter Kimi 3.1 Pro / K2.5 fallback (when OPENROUTER_API_KEY is configured)
  const openRouterKey = resolveOpenRouterKimiToken();
  if (openRouterKey) {
    for (const m of ["moonshotai/kimi-k3.1-pro", "moonshotai/kimi-k2.5"]) {
      const remaining = totalBudgetMs - (Date.now() - startedAt);
      if (remaining < 1800) break;
      const res = await postOpenAiCompatibleChat({
        endpoint: "https://openrouter.ai/api/v1/chat/completions",
        apiKey: openRouterKey,
        model: m,
        system: params.system,
        user: params.user,
        imageDataUrls: params.imageDataUrls,
        jsonMode: params.jsonMode,
        temperature: params.temperature,
        maxTokens: params.maxTokens,
        timeoutMs: Math.min(remaining, 14000),
        extraHeaders: {
          "HTTP-Referer": process.env.APP_URL || "http://localhost:3000",
          "X-Title": "MyGen Presentation Studio",
        },
      });
      if (res.ok && res.text) {
        return {
          text: res.text,
          modelUsed: m,
          provider: "openrouter",
        };
      }
      if (res.status === 401 || res.status === 403) break;
    }
  }

  return null;
}
