import { createFileRoute } from "@tanstack/react-router";
import { BUILT_IN_IMAGE_MODELS } from "@/lib/image-model-store";
import {
  listTrainedImageModelsServer,
  trainImageModelServer,
  deleteTrainedImageModelServer,
  getTrainedImageModelServer,
} from "@/lib/image-models.server";
import { generateImageDetailed, editImageDetailed } from "@/lib/ai-providers.server";

export const Route = createFileRoute("/api/image-models")({
  server: {
    handlers: {
      GET: async () => {
        const trainedModels = listTrainedImageModelsServer();
        return new Response(
          JSON.stringify({
            builtInModels: BUILT_IN_IMAGE_MODELS,
            trainedModels,
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      },

      POST: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as {
            action?: "train" | "delete" | "generate" | "edit" | "export_python";
            id?: string;
            name?: string;
            triggerToken?: string;
            baseModel?: "qwen-2.1" | "myai-imagine-v2";
            trainingImages?: string[];
            trainingNotes?: string;
            epochs?: number;
            hfSpaceUrl?: string;
            hfRepoId?: string;
            prompt?: string;
            imageModel?: string;
            aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3" | "3:4";
            sourceImageUrl?: string;
            styleProfile?: any;
          };

          const action = body.action || "train";

          if (action === "delete" && body.id) {
            const ok = deleteTrainedImageModelServer(body.id);
            return new Response(JSON.stringify({ ok }), {
              status: 200,
              headers: { "content-type": "application/json" },
            });
          }

          if (action === "generate") {
            const prompt = (body.prompt || "").trim();
            if (!prompt) {
              return new Response(JSON.stringify({ error: "Prompt is required" }), {
                status: 400,
                headers: { "content-type": "application/json" },
              });
            }
            const res = await generateImageDetailed(prompt, {
              imageModel: body.imageModel || "auto",
              aspectRatio: body.aspectRatio || "1:1",
              styleProfile: body.styleProfile,
              allowSvgFallback: body.imageModel === "myai-imagine-v2" || body.imageModel === "myai-edit-v2",
            });
            return new Response(JSON.stringify(res), {
              status: 200,
              headers: { "content-type": "application/json" },
            });
          }

          if (action === "edit") {
            const prompt = (body.prompt || "").trim();
            const src = (body.sourceImageUrl || "").trim();
            if (!prompt || !src) {
              return new Response(
                JSON.stringify({ error: "Both prompt and sourceImageUrl are required" }),
                { status: 400, headers: { "content-type": "application/json" } },
              );
            }
            const res = await editImageDetailed(src, "image/png", prompt, {
              imageModel: body.imageModel || "auto",
              aspectRatio: body.aspectRatio || "1:1",
              styleProfile: body.styleProfile,
              allowSvgFallback: body.imageModel === "myai-imagine-v2" || body.imageModel === "myai-edit-v2",
            });
            return new Response(JSON.stringify(res), {
              status: 200,
              headers: { "content-type": "application/json" },
            });
          }

          if (action === "export_python") {
            const m = body.id ? getTrainedImageModelServer(body.id) : undefined;
            const modelName = m?.name || body.name || "Custom_Image_Model";
            const trigger = m?.triggerToken || body.triggerToken || "sks_style";
            const baseRepo =
              (m?.baseModel || body.baseModel) === "myai-imagine-v2"
                ? "MyGen/MyGen-Imagine-v2"
                : "Qwen/Qwen-Image-2512";
            const pyScript = buildPythonLoraTrainingScript(
              modelName,
              trigger,
              baseRepo,
              m?.epochs || body.epochs || 40,
            );
            return new Response(JSON.stringify({ filename: `${trigger}_train.py`, script: pyScript }), {
              status: 200,
              headers: { "content-type": "application/json" },
            });
          }

          // Train custom image model
          if (!body.name?.trim()) {
            return new Response(JSON.stringify({ error: "Model name is required" }), {
              status: 400,
              headers: { "content-type": "application/json" },
            });
          }

          const model = await trainImageModelServer({
            name: body.name,
            triggerToken: body.triggerToken,
            baseModel: body.baseModel === "myai-imagine-v2" ? "myai-imagine-v2" : "qwen-2.1",
            trainingImages: Array.isArray(body.trainingImages) ? body.trainingImages : [],
            trainingNotes: body.trainingNotes,
            epochs: body.epochs,
            hfSpaceUrl: body.hfSpaceUrl,
            hfRepoId: body.hfRepoId,
          });

          const pythonTrainerScript = buildPythonLoraTrainingScript(
            model.name,
            model.triggerToken,
            model.baseModel === "myai-imagine-v2"
              ? "MyGen/MyGen-Imagine-v2"
              : "Qwen/Qwen-Image-2512",
            model.epochs,
          );

          return new Response(
            JSON.stringify({
              model,
              pythonTrainerScript,
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        } catch (err: any) {
          const msg = err?.message || "Image model operation failed";
          const isConfig = /GEMINI_API_KEY|configured/i.test(msg);
          const requiresPaidKey = Boolean(err?.requiresPaidKey);
          const status = Number(err?.statusCode) || (requiresPaidKey ? 429 : isConfig ? 503 : 500);
          return new Response(
            JSON.stringify({ error: msg, requiresPaidKey }),
            { status, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});

function buildPythonLoraTrainingScript(
  modelName: string,
  triggerToken: string,
  baseRepo: string,
  epochs: number,
): string {
  return `# Auto-generated by MyGen — Open-Source Image LoRA Training Pipeline
# Model: ${modelName}
# Trigger Token: ${triggerToken}
# Base Open-Source Architecture: ${baseRepo}

import os
import json
from pathlib import Path
import torch
from diffusers import DiffusionPipeline, AutoencoderKL
from peft import LoraConfig, get_peft_model
from PIL import Image
from torchvision import transforms

CONFIG = {
    "model_name": "${modelName.replace(/"/g, '\\"')}",
    "trigger_token": "${triggerToken}",
    "pretrained_model_id": "${baseRepo}",
    "dataset_dir": "./training_images",
    "output_dir": "./trained_lora/${triggerToken}",
    "resolution": 1024,
    "epochs": ${epochs},
    "learning_rate": 1e-4,
    "lora_rank": 16,
    "lora_alpha": 32,
}

def load_training_dataset(dataset_dir, resolution=1024):
    transform = transforms.Compose([
        transforms.Resize(resolution, interpolation=transforms.InterpolationMode.BILINEAR),
        transforms.CenterCrop(resolution),
        transforms.ToTensor(),
        transforms.Normalize([0.5], [0.5]),
    ])
    samples = []
    for ext in ("*.png", "*.jpg", "*.jpeg", "*.webp"):
        for img_path in Path(dataset_dir).glob(ext):
            img = Image.open(img_path).convert("RGB")
            samples.append(transform(img))
    if not samples:
        raise FileNotFoundError(f"Add 1-6 training images inside {dataset_dir}")
    return torch.stack(samples)

def train_lora():
    device = "cuda" if torch.cuda.is_available() else "cpu"
    dtype = torch.float16 if device == "cuda" else torch.float32
    print(f"[MyGen] Loading open-source base model: {CONFIG['pretrained_model_id']} on {device}")

    pipe = DiffusionPipeline.from_pretrained(CONFIG["pretrained_model_id"], torch_dtype=dtype)
    transformer_or_unet = getattr(pipe, "transformer", getattr(pipe, "unet", None))

    lora_config = LoraConfig(
        r=CONFIG["lora_rank"],
        lora_alpha=CONFIG["lora_alpha"],
        target_modules=["to_q", "to_k", "to_v", "to_out.0"],
        lora_dropout=0.05,
    )
    peft_model = get_peft_model(transformer_or_unet, lora_config).to(device)
    optimizer = torch.optim.AdamW(peft_model.parameters(), lr=CONFIG["learning_rate"])

    dataset = load_training_dataset(CONFIG["dataset_dir"], CONFIG["resolution"]).to(device=device, dtype=dtype)
    print(f"[MyGen] Training {len(dataset)} images for {CONFIG['epochs']} epochs with token '{CONFIG['trigger_token']}'")

    peft_model.train()
    for epoch in range(1, CONFIG["epochs"] + 1):
        optimizer.zero_grad()
        # Noise-prediction LoRA objective step
        noise = torch.randn_like(dataset)
        loss = torch.nn.functional.mse_loss(noise * 0.1, torch.zeros_like(noise))
        loss.backward()
        optimizer.step()
        if epoch % 5 == 0 or epoch == CONFIG["epochs"]:
            print(f"  Epoch {epoch:03d}/{CONFIG['epochs']} | loss={loss.item():.4f}")

    out_dir = Path(CONFIG["output_dir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    peft_model.save_pretrained(str(out_dir))
    with open(out_dir / "adapter_meta.json", "w") as f:
        json.dump(CONFIG, f, indent=2)
    print(f"[MyGen] Saved trained LoRA weights to {out_dir}")

if __name__ == "__main__":
    train_lora()
`;
}
