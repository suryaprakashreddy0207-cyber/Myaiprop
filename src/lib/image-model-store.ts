import { useCallback, useEffect, useState } from "react";

export type BuiltInImageModelId =
  | "auto"
  | "gpt-image-1"
  | "gemini-nano-banana-3"
  | "qwen-2.1"
  | "myai-imagine-v2"
  | "myai-edit-v2";

export interface ImageModelCatalogEntry {
  id: string;
  name: string;
  family: "open-source" | "proprietary" | "trained";
  kind: "generate-and-edit" | "generate" | "edit";
  badge: string;
  description: string;
  baseModel?: string;
}

export interface TrainedStyleProfile {
  palette: string[]; // 4 hex swatches learned from training samples
  lighting: string;
  texture: string;
  composition: string;
  subjectFocus: string;
  brushwork: string;
  mood: string;
  promptAdapter: string;
  negativeAdapter: string;
}

export interface TrainedImageModel {
  id: string;
  name: string;
  triggerToken: string;
  baseModel: "qwen-2.1" | "myai-imagine-v2";
  hfSpaceUrl?: string;
  hfRepoId?: string;
  trainingNotes?: string;
  trainingSamplesPreview: string[]; // thumbnails (capped cleanly)
  epochs: number;
  learningRate: string;
  status: "ready" | "training";
  createdAt: string;
  updatedAt: string;
  styleProfile: TrainedStyleProfile;
  metrics: {
    sampleCount: number;
    consistencyScore: number;
    trainingLoss: number;
  };
}

export const BUILT_IN_IMAGE_MODELS: ImageModelCatalogEntry[] = [
  {
    id: "auto",
    name: "MyGen Auto Hybrid",
    family: "proprietary",
    kind: "generate-and-edit",
    badge: "Default",
    description:
      "Routes automatically across GPT Images, MyGen Studio HD, Qwen 2.1, and MyGen Imagine v2.",
  },
  {
    id: "gpt-image-1",
    name: "GPT Images (OpenAI)",
    family: "proprietary",
    kind: "generate-and-edit",
    badge: "GPT Image 1",
    description:
      "OpenAI GPT Image 1 generation & editing (requires OPENAI_API_KEY; falls back to MyGen engines if unset).",
  },
  {
    id: "gemini-nano-banana-3",
    name: "MyGen Studio HD",
    family: "proprietary",
    kind: "generate-and-edit",
    badge: "Studio HD",
    description:
      "Flagship high-definition image creation, crisp UI artwork & precision visual editing (1K–4K).",
  },
  {
    id: "qwen-2.1",
    name: "Qwen 2.1 Image & Edit",
    family: "open-source",
    kind: "generate-and-edit",
    badge: "Open-Source",
    description:
      "Open-source Qwen-Image-2512 & Qwen-Image-Edit-2509 for faithful prompt & instruction edits.",
  },
  {
    id: "myai-imagine-v2",
    name: "MyGen Imagine v2",
    family: "proprietary",
    kind: "generate",
    badge: "Local Engine",
    description:
      "Built-in multi-layer procedural & artistic synthesizer (zero external downtime).",
  },
  {
    id: "myai-edit-v2",
    name: "MyGen Edit v2",
    family: "proprietary",
    kind: "edit",
    badge: "Pixel-Safe",
    description:
      "Non-destructive pixel-preserving lighting, atmosphere, and style compositor.",
  },
];

const STORAGE_KEY_MODELS = "myaipro_trained_image_models_v1";
const STORAGE_KEY_ACTIVE_MODEL = "myaipro_active_image_model_v1";
const EVENT_NAME = "myaipro:image-models-updated";

export function loadLocalTrainedModels(): TrainedImageModel[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_MODELS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((m) => ({
      ...m,
      baseModel: m?.baseModel === "myai-imagine-v2" ? "myai-imagine-v2" : "qwen-2.1",
    }));
  } catch {
    return [];
  }
}

export function saveLocalTrainedModels(models: TrainedImageModel[]): void {
  if (typeof window === "undefined") return;
  try {
    const compact = models.slice(0, 24).map((m) => ({
      ...m,
      trainingSamplesPreview: (m.trainingSamplesPreview || []).slice(0, 3),
    }));
    window.localStorage.setItem(STORAGE_KEY_MODELS, JSON.stringify(compact));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // ignore storage quota overflow
  }
}

export function upsertLocalTrainedModel(model: TrainedImageModel): void {
  const existing = loadLocalTrainedModels();
  const next = [model, ...existing.filter((m) => m.id !== model.id)];
  saveLocalTrainedModels(next);
}

export function removeLocalTrainedModel(id: string): void {
  const next = loadLocalTrainedModels().filter((m) => m.id !== id);
  saveLocalTrainedModels(next);
  if (getActiveImageModelId() === `trained:${id}`) {
    setActiveImageModelId("auto");
  }
}

export function getActiveImageModelId(): string {
  if (typeof window === "undefined") return "auto";
  try {
    const val = window.localStorage.getItem(STORAGE_KEY_ACTIVE_MODEL) || "auto";
    return val === "flux-schnell" ? "auto" : val;
  } catch {
    return "auto";
  }
}

export function setActiveImageModelId(modelId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY_ACTIVE_MODEL, modelId || "auto");
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // ignore
  }
}

export function useImageModelsCatalog() {
  const [trainedModels, setTrainedModels] = useState<TrainedImageModel[]>(() =>
    loadLocalTrainedModels(),
  );
  const [activeModelId, setActiveModelState] = useState<string>(() =>
    getActiveImageModelId(),
  );
  const [syncing, setSyncing] = useState(false);

  const refresh = useCallback(async () => {
    setTrainedModels(loadLocalTrainedModels());
    setActiveModelState(getActiveImageModelId());
    if (typeof window === "undefined") return;
    setSyncing(true);
    try {
      const res = await fetch("/api/image-models");
      if (res.ok) {
        const data = (await res.json()) as { trainedModels?: TrainedImageModel[] };
        if (Array.isArray(data.trainedModels)) {
          const local = loadLocalTrainedModels();
          const map = new Map<string, TrainedImageModel>();
          for (const m of data.trainedModels) map.set(m.id, m);
          for (const m of local) {
            if (!map.has(m.id)) map.set(m.id, m);
          }
          const merged = Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.updatedAt || b.createdAt).getTime() -
              new Date(a.updatedAt || a.createdAt).getTime(),
          );
          setTrainedModels(merged);
          saveLocalTrainedModels(merged);
        }
      }
    } catch {
      // keep local catalog
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const onUpdate = () => {
      setTrainedModels(loadLocalTrainedModels());
      setActiveModelState(getActiveImageModelId());
    };
    window.addEventListener(EVENT_NAME, onUpdate);
    return () => window.removeEventListener(EVENT_NAME, onUpdate);
  }, [refresh]);

  const selectModel = useCallback((id: string) => {
    setActiveImageModelId(id);
    setActiveModelState(id);
  }, []);

  const trainedCatalogEntries: ImageModelCatalogEntry[] = trainedModels.map((m) => ({
    id: `trained:${m.id}`,
    name: m.name,
    family: "trained",
    kind: "generate-and-edit",
    badge: `Trained · ${m.triggerToken}`,
    baseModel: m.baseModel,
    description: `${m.styleProfile.mood} (${m.metrics.sampleCount} samples · ${m.metrics.consistencyScore}% fit)`,
  }));

  return {
    builtInModels: BUILT_IN_IMAGE_MODELS,
    trainedModels,
    allSelectableModels: [...trainedCatalogEntries, ...BUILT_IN_IMAGE_MODELS],
    activeModelId,
    selectModel,
    refresh,
    syncing,
  };
}
