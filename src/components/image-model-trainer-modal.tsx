import { useState, useRef, type ChangeEvent } from "react";
import {
  X,
  Sparkles,
  Upload,
  Check,
  Trash2,
  Loader2,
  Cpu,
  Download,
  Wand2,
  Sliders,
  Code2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { withBasePath } from "@/lib/base-path";
import {
  useImageModelsCatalog,
  upsertLocalTrainedModel,
  removeLocalTrainedModel,
  type TrainedImageModel,
} from "@/lib/image-model-store";

export interface ImageModelTrainerModalProps {
  open: boolean;
  onClose: () => void;
  initialSampleImage?: string;
  onSelectModelForChat?: (modelId: string, modelLabel: string) => void;
}

function compressSampleToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 768;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(64, Math.round(img.width * scale));
        const h = Math.max(64, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.onerror = () => resolve(String(reader.result || ""));
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export function ImageModelTrainerModal({
  open,
  onClose,
  initialSampleImage,
  onSelectModelForChat,
}: ImageModelTrainerModalProps) {
  const {
    builtInModels,
    trainedModels,
    activeModelId,
    selectModel,
    refresh,
  } = useImageModelsCatalog();

  const [tab, setTab] = useState<"models" | "train" | "test">("train");
  const [name, setName] = useState("Midnight Visual Style");
  const [triggerToken, setTriggerToken] = useState("sks_midnight");
  const [baseModel, setBaseModel] = useState<"qwen-2.1" | "myai-imagine-v2">("qwen-2.1");
  const [epochs, setEpochs] = useState(40);
  const [trainingNotes, setTrainingNotes] = useState(
    "Crisp editorial lighting, midnight sapphire shadows, glowing cyan highlights, high contrast",
  );
  const [hfSpaceUrl, setHfSpaceUrl] = useState("");
  const [samples, setSamples] = useState<string[]>(() =>
    initialSampleImage ? [initialSampleImage] : [],
  );
  const [trainingBusy, setTrainingBusy] = useState(false);
  const [trainStepLabel, setTrainStepLabel] = useState("");
  const [lastPythonScript, setLastPythonScript] = useState("");

  // Test sandbox
  const [testPrompt, setTestPrompt] = useState("Futuristic electric hypercar parked in midnight rain");
  const [testBusy, setTestBusy] = useState(false);
  const [testResult, setTestResult] = useState<{ imageUrl: string; engineLabel: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  async function handleSampleUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []).slice(0, 6);
    e.target.value = "";
    if (files.length === 0) return;

    const added: string[] = [];
    for (const f of files) {
      if (!f.type.startsWith("image/")) continue;
      try {
        const dataUrl = await compressSampleToDataUrl(f);
        if (dataUrl) added.push(dataUrl);
      } catch {
        // skip
      }
    }
    if (added.length > 0) {
      setSamples((prev) => [...prev, ...added].slice(0, 6));
      toast.success(`Added ${added.length} training image${added.length > 1 ? "s" : ""}`);
    }
  }

  async function handleStartTraining() {
    if (!name.trim()) {
      toast.error("Please enter a model name.");
      return;
    }
    setTrainingBusy(true);
    setTrainStepLabel("Extracting visual DNA & color/lighting tensors from dataset...");
    try {
      const res = await fetch(withBasePath("/api/image-models"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "train",
          name: name.trim(),
          triggerToken: triggerToken.trim(),
          baseModel,
          trainingImages: samples,
          trainingNotes: trainingNotes.trim(),
          epochs,
          hfSpaceUrl: hfSpaceUrl.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Training failed" }));
        throw new Error(err.error || "Training failed");
      }
      const data = (await res.json()) as {
        model: TrainedImageModel;
        pythonTrainerScript?: string;
      };
      if (data.model) {
        upsertLocalTrainedModel(data.model);
        const trainedId = `trained:${data.model.id}`;
        selectModel(trainedId);
        onSelectModelForChat?.(trainedId, data.model.name);
        if (data.pythonTrainerScript) {
          setLastPythonScript(data.pythonTrainerScript);
        }
        await refresh();
        toast.success(`Trained "${data.model.name}" (${data.model.metrics.consistencyScore}% fit) and activated!`);
        setTab("test");
      }
    } catch (err: any) {
      toast.error(err?.message || "Could not train image model");
    } finally {
      setTrainingBusy(false);
      setTrainStepLabel("");
    }
  }

  async function handleDeleteTrained(id: string) {
    removeLocalTrainedModel(id);
    try {
      await fetch(withBasePath("/api/image-models"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", id }),
      });
    } catch {
      // ignore
    }
    await refresh();
    toast.success("Removed custom model");
  }

  async function handleDownloadPythonScript(model?: TrainedImageModel) {
    let script = lastPythonScript;
    let filename = `${(model?.triggerToken || triggerToken || "custom_model").replace(/[^a-zA-Z0-9_-]/g, "")}_train.py`;
    if (!script || model) {
      try {
        const res = await fetch(withBasePath("/api/image-models"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "export_python",
            id: model?.id,
            name: model?.name || name,
            triggerToken: model?.triggerToken || triggerToken,
            baseModel: model?.baseModel || baseModel,
            epochs: model?.epochs || epochs,
          }),
        });
        if (res.ok) {
          const j = await res.json();
          script = j.script || "";
          filename = j.filename || filename;
        }
      } catch {
        // ignore
      }
    }
    if (!script) {
      toast.error("Train or configure a model first to export its Python script.");
      return;
    }
    const blob = new Blob([script], { type: "text/x-python;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast.success(`Downloaded ${filename}`);
  }

  async function handleTestGenerate() {
    if (!testPrompt.trim() || testBusy) return;
    setTestBusy(true);
    try {
      const selectedTrained = activeModelId.startsWith("trained:")
        ? trainedModels.find((m) => `trained:${m.id}` === activeModelId)
        : undefined;
      const res = await fetch(withBasePath("/api/image-models"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          prompt: testPrompt.trim(),
          imageModel: activeModelId,
          aspectRatio: "16:9",
          styleProfile: selectedTrained?.styleProfile,
        }),
      });
      if (!res.ok) throw new Error("Generation test failed");
      const data = await res.json();
      setTestResult({
        imageUrl: data.imageUrl,
        engineLabel: data.engineLabel || "MyGen Vision",
      });
    } catch (err: any) {
      toast.error(err?.message || "Test generation failed");
    } finally {
      setTestBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/[0.12] bg-[#1b1b1b] text-neutral-100 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Image Model Studio & Trainer"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-neutral-200">
              <Cpu className="size-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
                Image Generation &amp; Model Training Studio
              </h2>
              <p className="text-xs text-neutral-400">
                Open-source Qwen 2.1, MyGen Imagine v2, or train your own style LoRA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "train", label: "Train Custom Model" },
                { id: "models", label: `All Models (${builtInModels.length + trainedModels.length})` },
                { id: "test", label: "Test Sandbox" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap",
                  tab === t.id
                    ? "bg-white text-neutral-950"
                    : "border border-white/[0.1] bg-[#242424] text-neutral-300 hover:text-white",
                )}
              >
                {t.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              className="ml-1 flex size-9 items-center justify-center rounded-xl text-neutral-400 hover:bg-[#242424] hover:text-white cursor-pointer"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#141414]">
          {tab === "train" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Dataset Uploader */}
              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">
                    1. Reference Dataset ({samples.length}/6 images)
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#242424] px-2.5 py-1 text-[11px] font-semibold text-neutral-200 hover:bg-[#2a2a2a] cursor-pointer"
                  >
                    <Upload className="size-3.5" /> Add Samples
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleSampleUpload(e)}
                  />
                </div>

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="grid grid-cols-3 gap-2 rounded-2xl border border-dashed border-white/[0.16] bg-[#1b1b1b] p-3 min-h-[168px] cursor-pointer hover:border-white/35 transition"
                >
                  {samples.length === 0 ? (
                    <div className="col-span-3 flex flex-col items-center justify-center text-center py-6 space-y-1.5">
                      <Upload className="size-6 text-neutral-400" />
                      <p className="text-xs font-medium text-neutral-200">
                        Upload 1–6 sample images to learn style &amp; palette
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        Optional if training purely from style description
                      </p>
                    </div>
                  ) : (
                    samples.map((src, idx) => (
                      <div
                        key={idx}
                        onClick={(e) => e.stopPropagation()}
                        className="relative aspect-square rounded-xl overflow-hidden border border-white/[0.12] bg-black"
                      >
                        <img src={src} alt={`Sample ${idx + 1}`} className="size-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setSamples((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/75 text-white hover:bg-red-600 cursor-pointer"
                          aria-label="Remove sample"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#1b1b1b] p-3 text-[11px] text-neutral-300 space-y-1.5">
                  <div className="font-semibold text-white flex items-center gap-1.5">
                    <Code2 className="size-3.5 text-neutral-300" /> Open-Source Python LoRA Export
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    Every trained model distills a live visual adapter usable immediately in chat AND lets you export a ready-to-run Python <code className="text-neutral-200">diffusers + peft</code> LoRA training script.
                  </p>
                </div>
              </div>

              {/* Config Form */}
              <div className="lg:col-span-7 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1 block">
                    <span className="text-xs font-medium text-neutral-300">Model Name</span>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Studio Monochrome Product"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-xs text-white outline-none focus:border-white/30"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-xs font-medium text-neutral-300">Trigger Token</span>
                    <input
                      value={triggerToken}
                      onChange={(e) => setTriggerToken(e.target.value)}
                      placeholder="e.g. sks_indigo"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-xs font-mono text-neutral-200 outline-none focus:border-white/30"
                    />
                  </label>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-neutral-300">Base Model Architecture</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        { id: "qwen-2.1", label: "Qwen 2.1 Image", sub: "Open-Source + Edit" },
                        { id: "myai-imagine-v2", label: "MyGen Imagine v2", sub: "Fast Local Engine" },
                      ] as const
                    ).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBaseModel(b.id)}
                        className={cn(
                          "rounded-xl border p-2.5 text-left transition cursor-pointer",
                          baseModel === b.id
                            ? "border-white/50 bg-[#2a2a2a] text-white"
                            : "border-white/[0.08] bg-[#1b1b1b] text-neutral-300 hover:border-white/25",
                        )}
                      >
                        <div className="text-xs font-semibold">{b.label}</div>
                        <div className="text-[10px] text-neutral-400">{b.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <label className="space-y-1 block">
                  <span className="text-xs font-medium text-neutral-300">
                    Style / Subject Training Notes
                  </span>
                  <textarea
                    rows={2}
                    value={trainingNotes}
                    onChange={(e) => setTrainingNotes(e.target.value)}
                    placeholder="Describe brushwork, lighting, color grading, or subject consistency rules..."
                    className="w-full rounded-xl border border-white/[0.1] bg-[#242424] p-2.5 text-xs text-white outline-none focus:border-white/30"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <label className="space-y-1 block">
                    <div className="flex justify-between text-xs">
                      <span className="text-neutral-300">Training Epochs</span>
                      <span className="font-mono text-white tabular-nums">{epochs}</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={100}
                      step={5}
                      value={epochs}
                      onChange={(e) => setEpochs(Number(e.target.value))}
                      className="w-full accent-white cursor-pointer"
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-xs font-medium text-neutral-300">
                      Custom Gradio / HF Space URL (Optional)
                    </span>
                    <input
                      value={hfSpaceUrl}
                      onChange={(e) => setHfSpaceUrl(e.target.value)}
                      placeholder="https://user-my-lora.hf.space"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-1.5 text-xs text-white outline-none focus:border-white/30"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={trainingBusy}
                    onClick={() => void handleStartTraining()}
                    className="flex flex-1 min-h-[42px] items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 cursor-pointer"
                  >
                    {trainingBusy ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>{trainStepLabel || "Training Model..."}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="size-4" />
                        <span>Train &amp; Activate Image Model</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDownloadPythonScript()}
                    className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:text-white hover:bg-[#2a2a2a] cursor-pointer whitespace-nowrap"
                    title="Download Python LoRA fine-tuning script"
                  >
                    <Download className="size-3.5 text-neutral-300" />
                    <span>Python Script (.py)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "models" && (
            <div className="space-y-4">
              {trainedModels.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                    Your Trained Custom Models ({trainedModels.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {trainedModels.map((m) => {
                      const fullId = `trained:${m.id}`;
                      const isActive = activeModelId === fullId;
                      return (
                        <div
                          key={m.id}
                          className={cn(
                            "rounded-2xl border p-3.5 space-y-2.5 transition",
                            isActive
                              ? "border-white/40 bg-[#242424]"
                              : "border-white/[0.08] bg-[#1b1b1b]",
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-white truncate">{m.name}</span>
                                <span className="rounded bg-[#141414] px-1.5 py-0.5 font-mono text-[10px] text-neutral-300 border border-white/[0.1]">
                                  {m.triggerToken}
                                </span>
                              </div>
                              <p className="text-[11px] text-neutral-400 mt-0.5">
                                Base: {m.baseModel} · {m.epochs} epochs · {m.metrics.consistencyScore}% fit · loss {m.metrics.trainingLoss}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleDeleteTrained(m.id)}
                              className="p-1 text-neutral-400 hover:text-red-400 cursor-pointer"
                              title="Delete model"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {(m.styleProfile.palette || []).map((hex, i) => (
                              <span
                                key={i}
                                className="h-4 w-7 rounded border border-white/20"
                                style={{ backgroundColor: hex }}
                                title={hex}
                              />
                            ))}
                            <span className="ml-1 text-[11px] text-neutral-300 truncate">
                              {m.styleProfile.mood}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                selectModel(fullId);
                                onSelectModelForChat?.(fullId, m.name);
                                toast.success(`Active image model set to "${m.name}"`);
                              }}
                              className={cn(
                                "flex-1 rounded-xl py-1.5 text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5",
                                isActive
                                  ? "bg-emerald-600 text-white"
                                  : "bg-white hover:bg-neutral-200 text-neutral-950",
                              )}
                            >
                              {isActive && <Check className="size-3.5" />}
                              <span>{isActive ? "Active in Chat" : "Use Model"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDownloadPythonScript(m)}
                              className="rounded-xl border border-white/[0.1] bg-[#141414] px-2.5 py-1.5 text-[11px] font-medium text-neutral-200 hover:text-white cursor-pointer"
                              title="Download Python LoRA training script"
                            >
                              .py
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Built-in Open-Source &amp; Proprietary Models
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {builtInModels.map((entry) => {
                    const isActive = activeModelId === entry.id;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => {
                          selectModel(entry.id);
                          onSelectModelForChat?.(entry.id, entry.name);
                          toast.success(`Active image model set to ${entry.name}`);
                        }}
                        className={cn(
                          "rounded-2xl border p-3.5 text-left transition cursor-pointer space-y-1",
                          isActive
                            ? "border-white/40 bg-[#242424]"
                            : "border-white/[0.08] bg-[#1b1b1b] hover:border-white/25",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-white">{entry.name}</span>
                          <span className="rounded-md border border-white/[0.1] bg-[#141414] px-2 py-0.5 text-[10px] font-medium text-neutral-300">
                            {isActive ? "Active" : entry.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-400 leading-relaxed">{entry.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === "test" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#1b1b1b] p-3">
                <div className="flex items-center gap-2 text-xs">
                  <Sliders className="size-4 text-neutral-300" />
                  <span className="text-neutral-300">Active Model:</span>
                  <select
                    value={activeModelId}
                    onChange={(e) => selectModel(e.target.value)}
                    className="rounded-lg border border-white/[0.1] bg-[#242424] px-2.5 py-1 text-xs font-semibold text-white outline-none"
                  >
                    {trainedModels.map((m) => (
                      <option key={m.id} value={`trained:${m.id}`}>
                        Trained: {m.name} ({m.triggerToken})
                      </option>
                    ))}
                    {builtInModels.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="text-[11px] text-neutral-400">
                  Tip: Mention a trigger token (e.g. <code className="text-neutral-200">{triggerToken}</code>) in any chat prompt!
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  value={testPrompt}
                  onChange={(e) => setTestPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleTestGenerate();
                    }
                  }}
                  placeholder="Describe an image to test with your active/trained model..."
                  className="flex-1 rounded-xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white outline-none focus:border-white/30"
                />
                <button
                  type="button"
                  disabled={testBusy || !testPrompt.trim()}
                  onClick={() => void handleTestGenerate()}
                  className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  {testBusy ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
                  <span>{testBusy ? "Generating..." : "Test Generate"}</span>
                </button>
              </div>

              {testResult && (
                <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#1b1b1b]">
                  <img
                    src={testResult.imageUrl}
                    alt={testPrompt}
                    className="w-full max-h-[360px] object-contain bg-black"
                  />
                  <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-2 text-xs">
                    <span className="text-neutral-200 font-medium">{testResult.engineLabel}</span>
                    <a
                      href={testResult.imageUrl}
                      download={`maya-model-test-${Date.now()}.png`}
                      className="flex items-center gap-1 text-neutral-300 hover:text-white"
                    >
                      <Download className="size-3.5" /> Save Image
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
