import {
  editImageDetailed,
  generateImageDetailed,
} from "@/lib/ai-providers.server";

export const HF_VIDEO_MODELS = [
  { id: "Wan-AI/Wan2.1-T2V-14B", label: "Wan 2.1 T2V 14B (HD)" },
  { id: "ali-vilab/text-to-video-ms-1.7b", label: "ModelScope Text-to-Video" },
  { id: "cerspense/zeroscope_v2_576w", label: "Zeroscope v2 576w" },
  { id: "THUDM/CogVideoX-2b", label: "CogVideoX 2B" },
] as const;

export function getHfKey(): string {
  return (
    process.env.HUGGINGFACE_API_KEY?.trim() ||
    process.env.HF_TOKEN?.trim() ||
    process.env.HUGGINGFACE_TOKEN?.trim() ||
    ""
  );
}

export async function callHfVideoInference(
  modelId: string,
  token: string,
  prompt: string,
  timeoutMs = 75_000,
): Promise<{ ok: true; dataUrl: string; mimeType: string } | { ok: false; error: string }> {
  const endpoint = `https://router.huggingface.co/hf-inference/models/${modelId}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        options: { wait_for_model: true },
      }),
    });

    const contentType = (res.headers.get("content-type") || "").toLowerCase();

    if (!res.ok) {
      let detail = `Hugging Face returned HTTP ${res.status}`;
      try {
        const errJson = (await res.json()) as { error?: string; estimated_time?: number };
        if (errJson?.error) {
          detail = errJson.error;
          if (typeof errJson.estimated_time === "number") {
            detail += ` (model loading, ~${Math.ceil(errJson.estimated_time)}s)`;
          }
        }
      } catch {
        // ignore JSON parse failure
      }
      return { ok: false, error: detail };
    }

    if (contentType.includes("application/json")) {
      const json = (await res.json().catch(() => ({}))) as {
        video?: string;
        url?: string;
        error?: string;
      };
      if (json.url) {
        return { ok: true, dataUrl: json.url, mimeType: "video/mp4" };
      }
      if (json.video) {
        const dataUrl = json.video.startsWith("data:")
          ? json.video
          : `data:video/mp4;base64,${json.video}`;
        return { ok: true, dataUrl, mimeType: "video/mp4" };
      }
      return {
        ok: false,
        error: json.error || "Unexpected JSON response from Hugging Face video endpoint.",
      };
    }

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength < 100) {
      return { ok: false, error: "Received empty video payload from Hugging Face." };
    }
    const mime = contentType.includes("webm") ? "video/webm" : "video/mp4";
    return {
      ok: true,
      dataUrl: `data:${mime};base64,${buf.toString("base64")}`,
      mimeType: mime,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Hugging Face video request failed";
    return { ok: false, error: message };
  } finally {
    clearTimeout(timer);
  }
}

export async function generateImaginationVideo(params: {
  prompt: string;
  style?: string;
  model?: string;
  timeoutMs?: number;
}): Promise<
  | { ok: true; mediaUrl: string; mimeType: string; modelUsed: string }
  | { ok: false; error: string; missingSecret?: string; status: number; modelUsed?: string }
> {
  const hfToken = getHfKey();
  if (!hfToken) {
    return {
      ok: false,
      missingSecret: "HUGGINGFACE_API_KEY",
      status: 400,
      error:
        "Hugging Face API key is not configured. Add HUGGINGFACE_API_KEY in Settings > Secrets to generate AI videos.",
    };
  }

  const styledPrompt = params.style
    ? `${params.prompt}, ${params.style} aesthetic, crisp cinematic lighting`
    : params.prompt;

  const defaultModel = process.env.HUGGINGFACE_VIDEO_MODEL?.trim() || HF_VIDEO_MODELS[0].id;
  const requestedModel = String(params.model || "").trim() || defaultModel;

  const candidateModels = [
    requestedModel,
    ...HF_VIDEO_MODELS.map((m) => m.id).filter((id) => id !== requestedModel),
  ];

  let lastError = "Video generation failed";
  let lastModel = requestedModel;

  for (let i = 0; i < candidateModels.length; i++) {
    const modelId = candidateModels[i];
    lastModel = modelId;
    const result = await callHfVideoInference(
      modelId,
      hfToken,
      styledPrompt,
      params.timeoutMs ?? (i === 0 ? 55_000 : 35_000),
    );
    if (result.ok) {
      return {
        ok: true,
        mediaUrl: result.dataUrl,
        mimeType: result.mimeType,
        modelUsed: modelId,
      };
    }

    lastError = result.error;
    const isAuthError = /invalid username or password|unauthorized|forbidden|401|403|invalid token/i.test(
      result.error,
    );
    if (isAuthError) {
      return {
        ok: false,
        modelUsed: modelId,
        missingSecret: "HUGGINGFACE_API_KEY",
        status: 401,
        error:
          "Hugging Face API key is missing or invalid. Add a valid HUGGINGFACE_API_KEY in Settings > Secrets to generate AI videos.",
      };
    }
    // Try next HF video model on transient/503/404 if requested model wasn't explicit, or up to 2 models
    if (i >= 1) break;
  }

  return {
    ok: false,
    modelUsed: lastModel,
    status: 502,
    error: lastError,
  };
}

export async function generateImaginationImage(params: {
  prompt: string;
  aspectRatio?: "16:9" | "9:16" | "1:1" | "4:3";
  style?: string;
  model?: string;
  speedOptimized?: boolean;
  allowSvgFallback?: boolean;
  styleProfile?: any;
}): Promise<{
  mediaUrl: string;
  mimeType: string;
  modelUsed: string;
  engineLabel: string;
}> {
  const aspectRatio = params.aspectRatio || "16:9";
  const styledPrompt = params.style
    ? `${params.prompt}, ${params.style} aesthetic, crisp editorial lighting, no embedded text`
    : params.prompt;
  const hfToken = getHfKey();

  // Try HF FLUX.1-schnell if key present & explicitly requested (or fast check when appropriate)
  if (hfToken && params.model === "black-forest-labs/FLUX.1-schnell") {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14_000);
    try {
      const res = await fetch(
        "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
        {
          method: "POST",
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${hfToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: styledPrompt,
            options: { wait_for_model: true },
          }),
        },
      );
      if (res.ok) {
        const ct = res.headers.get("content-type") || "image/png";
        if (!ct.includes("application/json")) {
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.byteLength > 512) {
            return {
              mediaUrl: `data:${ct};base64,${buf.toString("base64")}`,
              mimeType: ct,
              modelUsed: "black-forest-labs/FLUX.1-schnell",
              engineLabel: "MyGen Imagination Flux",
            };
          }
        }
      }
    } catch {
      // fall through cleanly to Gemini/OpenRouter/Web/Vector engine
    } finally {
      clearTimeout(timer);
    }
  }

  const ratioForEngine: "1:1" | "16:9" | "9:16" | "4:3" =
    aspectRatio === "9:16" || aspectRatio === "1:1" || aspectRatio === "4:3"
      ? aspectRatio
      : "16:9";

  const img = await generateImageDetailed(params.prompt, {
    aspectRatio: ratioForEngine,
    style: params.style || undefined,
    speedOptimized: params.speedOptimized,
    allowSvgFallback: params.allowSvgFallback,
    styleProfile: params.styleProfile,
  });

  return {
    mediaUrl: img.imageUrl,
    mimeType: img.imageUrl.startsWith("data:image/svg+xml") ? "image/svg+xml" : "image/png",
    modelUsed: img.modelUsed,
    engineLabel: img.engineLabel || "MyGen Visual Studio",
  };
}

export async function editImaginationImage(params: {
  currentImageUrl: string;
  editPrompt: string;
  style?: string;
  aspectRatio?: "16:9" | "9:16" | "1:1" | "4:3";
  styleProfile?: any;
}): Promise<{
  mediaUrl: string;
  engineLabel: string;
}> {
  const ratio = params.aspectRatio || "16:9";
  try {
    if (params.currentImageUrl && !params.currentImageUrl.startsWith("data:image/svg+xml")) {
      const edited = await editImageDetailed(
        params.currentImageUrl,
        "image/png",
        `Edit visual: ${params.editPrompt}${params.style ? `. Match style: ${params.style}` : ""}`,
        {
          aspectRatio: ratio,
          style: params.style,
          styleProfile: params.styleProfile,
        },
      );
      if (edited?.imageUrl) {
        return {
          mediaUrl: edited.imageUrl,
          engineLabel: edited.engineLabel || "MyGen Visual Editor",
        };
      }
    }
  } catch {
    // Fall through cleanly to fresh visual generation
  }

  const generated = await generateImaginationImage({
    prompt: `${params.editPrompt}. Refined editorial presentation visual, 16:9, no embedded text`,
    aspectRatio: ratio,
    style: params.style,
    speedOptimized: true,
    allowSvgFallback: true,
    styleProfile: params.styleProfile,
  });
  return {
    mediaUrl: generated.mediaUrl,
    engineLabel: generated.engineLabel,
  };
}
