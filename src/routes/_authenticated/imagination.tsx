import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Download,
  Film,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { TopTabs } from "@/components/top-tabs";
import { cn } from "@/lib/utils";
import { withBasePath } from "@/lib/base-path";

export const Route = createFileRoute("/_authenticated/imagination")({
  head: () => ({
    meta: [
      { title: "Imagination — Video & Image Creator | MyGen" },
      {
        name: "description",
        content:
          "Describe anything to create AI videos via Hugging Face and high-resolution images.",
      },
    ],
  }),
  component: ImaginationPage,
});

type CreationItem = {
  id: string;
  mode: "video" | "image";
  prompt: string;
  style: string;
  aspectRatio: "16:9" | "9:16" | "1:1";
  modelUsed: string;
  mediaUrl: string;
  createdAt: number;
};

const GALLERY_KEY = "mygen_imagination_gallery_v1";

const VIDEO_MODELS = [
  { id: "Wan-AI/Wan2.1-T2V-14B", label: "Wan 2.1 T2V 14B (HD)" },
  { id: "ali-vilab/text-to-video-ms-1.7b", label: "ModelScope Text-to-Video" },
  { id: "cerspense/zeroscope_v2_576w", label: "Zeroscope v2 576w" },
  { id: "THUDM/CogVideoX-2b", label: "CogVideoX 2B" },
] as const;

const IMAGE_MODELS = [
  { id: "auto", label: "MyGen Studio (Auto)" },
  { id: "black-forest-labs/FLUX.1-schnell", label: "FLUX.1 Schnell (Hugging Face)" },
] as const;

const STYLE_PRESETS = [
  "Cinematic",
  "Photorealistic",
  "3D Render",
  "Anime",
  "Cyberpunk",
  "Oil Painting",
] as const;

const STARTER_PROMPTS = [
  "A glowing twilight alpine mountain lake reflecting golden sunrise clouds, smooth drone camera glide",
  "Futuristic electric sports car speeding through rain-slick neon Tokyo streets, 4K cinematic",
  "Tiny astronaut floating through a bioluminescent coral nebula in slow motion",
];

function ImaginationPage() {
  const [mode, setMode] = useState<"video" | "image">("video");
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState<string>("Cinematic");
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1">("16:9");
  const [videoModel, setVideoModel] = useState<string>(VIDEO_MODELS[0].id);
  const [imageModel, setImageModel] = useState<string>(IMAGE_MODELS[0].id);
  const [generating, setGenerating] = useState(false);
  const [missingHfSecret, setMissingHfSecret] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeCreation, setActiveCreation] = useState<CreationItem | null>(null);
  const [gallery, setGallery] = useState<CreationItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(GALLERY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CreationItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setGallery(parsed);
          setActiveCreation(parsed[0]);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistGallery = (next: CreationItem[]) => {
    setGallery(next);
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(next.slice(0, 12)));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleGenerate = async () => {
    const clean = prompt.trim();
    if (!clean || generating) {
      if (!clean) toast.info("Describe what you want to create first.");
      return;
    }

    setGenerating(true);
    setErrorMsg(null);
    setMissingHfSecret(false);

    try {
      const res = await fetch(withBasePath("/api/imagination/generate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          prompt: clean,
          style,
          aspectRatio,
          model: mode === "video" ? videoModel : imageModel,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mediaUrl?: string;
        modelUsed?: string;
        error?: string;
        missingSecret?: string;
      };

      if (!res.ok || !data.ok || !data.mediaUrl) {
        if (data.missingSecret === "HUGGINGFACE_API_KEY") {
          setMissingHfSecret(true);
        }
        const msg = data.error || "Could not generate media. Please try again.";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      const item: CreationItem = {
        id: `imgn-${Date.now()}`,
        mode,
        prompt: clean,
        style,
        aspectRatio,
        modelUsed: data.modelUsed || (mode === "video" ? videoModel : imageModel),
        mediaUrl: data.mediaUrl,
        createdAt: Date.now(),
      };

      setActiveCreation(item);
      persistGallery([item, ...gallery.filter((g) => g.id !== item.id)].slice(0, 12));
      toast.success(mode === "video" ? "Video generated!" : "Image generated!");
    } catch {
      setErrorMsg("Network error while generating media.");
      toast.error("Network error while generating media.");
    } finally {
      setGenerating(false);
    }
  };

  const downloadMedia = (item: CreationItem) => {
    const a = document.createElement("a");
    a.href = item.mediaUrl;
    a.download = `imagination-${item.mode}-${item.id}.${item.mode === "video" ? "mp4" : "png"}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="flex h-[100dvh] flex-col bg-[#08090e] text-neutral-100 font-sans overflow-hidden">
      <TopTabs />

      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Header + Mode Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 text-white shadow-lg">
                  <Sparkles className="size-4.5" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-white">Imagination</h1>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-neutral-400">
                Describe any scene to generate AI videos (Hugging Face) and high-detail images.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 self-start rounded-full border border-white/10 bg-[#12141c] p-1">
              <button
                type="button"
                onClick={() => setMode("video")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer",
                  mode === "video"
                    ? "bg-white text-neutral-950 shadow-sm"
                    : "text-neutral-400 hover:text-white",
                )}
              >
                <Film className="size-3.5" />
                <span>Video Creator</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("image")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer",
                  mode === "image"
                    ? "bg-white text-neutral-950 shadow-sm"
                    : "text-neutral-400 hover:text-white",
                )}
              >
                <ImageIcon className="size-3.5" />
                <span>Image Creator</span>
              </button>
            </div>
          </div>

          {missingHfSecret && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-950/30 p-4 text-xs text-amber-100">
              <KeyRound className="size-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-white">
                  Configure HUGGINGFACE_API_KEY in Settings &gt; Secrets
                </p>
                <p className="text-amber-200/80">
                  Add your Hugging Face token as <code className="font-mono text-amber-300">HUGGINGFACE_API_KEY</code> in{" "}
                  <span className="font-semibold">Settings &gt; Secrets</span> (and{" "}
                  <code className="font-mono text-amber-300">ELEVENLABS_API_KEY</code> for neural voice) to enable live Hugging Face video generation.
                </p>
              </div>
            </div>
          )}

          {/* Main Grid: Controls Left + Canvas Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Prompt & Options Panel */}
            <div className="lg:col-span-5 space-y-4 rounded-2xl border border-white/10 bg-[#10121a] p-4 sm:p-5">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-300 block">
                  Describe your {mode === "video" ? "video scene" : "image"}
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      void handleGenerate();
                    }
                  }}
                  rows={4}
                  placeholder={
                    mode === "video"
                      ? "Describe motion, camera angle, lighting, and subjects..."
                      : "Describe subjects, atmosphere, colors, and composition..."
                  }
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#08090e] p-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-orange-400/50 transition"
                />
              </div>

              {/* Model Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300 block">
                  {mode === "video" ? "Hugging Face Video Model" : "Image Engine"}
                </label>
                <select
                  value={mode === "video" ? videoModel : imageModel}
                  onChange={(e) =>
                    mode === "video" ? setVideoModel(e.target.value) : setImageModel(e.target.value)
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#08090e] px-3 py-2 text-xs text-white outline-none focus:border-orange-400/50"
                >
                  {(mode === "video" ? VIDEO_MODELS : IMAGE_MODELS).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Style Presets */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-neutral-300 block">Visual Style</span>
                <div className="flex flex-wrap gap-1.5">
                  {STYLE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setStyle(preset)}
                      className={cn(
                        "rounded-lg border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer",
                        style === preset
                          ? "border-orange-400/60 bg-orange-500/20 text-orange-200"
                          : "border-white/10 bg-[#08090e] text-neutral-400 hover:text-white",
                      )}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-neutral-300 block">Aspect Ratio</span>
                <div className="grid grid-cols-3 gap-2">
                  {(["16:9", "9:16", "1:1"] as const).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspectRatio(ratio)}
                      className={cn(
                        "rounded-xl border py-1.5 text-xs font-semibold transition cursor-pointer",
                        aspectRatio === ratio
                          ? "border-white/40 bg-white text-neutral-950"
                          : "border-white/10 bg-[#08090e] text-neutral-400 hover:text-white",
                      )}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={generating || !prompt.trim()}
                onClick={() => void handleGenerate()}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-4 text-sm font-semibold text-white shadow-lg hover:brightness-110 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {generating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>
                      {mode === "video" ? "Generating Hugging Face Video…" : "Creating Image…"}
                    </span>
                  </>
                ) : (
                  <>
                    <Wand2 className="size-4" />
                    <span>{mode === "video" ? "Generate Video" : "Generate Image"}</span>
                  </>
                )}
              </button>

              {errorMsg && !missingHfSecret && (
                <p className="rounded-xl border border-red-500/30 bg-red-950/30 px-3 py-2 text-xs text-red-200">
                  {errorMsg}
                </p>
              )}

              {/* Quick Ideas */}
              <div className="space-y-1.5 border-t border-white/10 pt-3">
                <span className="text-[11px] font-medium text-neutral-500 block">
                  Sample prompts
                </span>
                <div className="space-y-1.5">
                  {STARTER_PROMPTS.map((sp, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setPrompt(sp)}
                      className="w-full rounded-xl border border-white/5 bg-[#08090e] px-3 py-2 text-left text-[11px] text-neutral-300 hover:border-white/20 hover:text-white transition cursor-pointer line-clamp-2"
                    >
                      {sp}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Stage Viewer */}
            <div className="lg:col-span-7 flex flex-col rounded-2xl border border-white/10 bg-[#10121a] p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-neutral-300">
                  {activeCreation
                    ? `${activeCreation.mode === "video" ? "Video" : "Image"} · ${activeCreation.modelUsed}`
                    : "Preview Canvas"}
                </span>
                {activeCreation && (
                  <button
                    type="button"
                    onClick={() => downloadMedia(activeCreation)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    <Download className="size-3.5" />
                    <span>Download</span>
                  </button>
                )}
              </div>

              <div className="flex flex-1 min-h-[320px] sm:min-h-[420px] items-center justify-center rounded-xl border border-white/10 bg-[#05060b] overflow-hidden p-2">
                {generating ? (
                  <div className="flex flex-col items-center gap-3 text-center px-4">
                    <Loader2 className="size-8 animate-spin text-orange-400" />
                    <p className="text-sm font-medium text-white">
                      {mode === "video"
                        ? "Rendering video via Hugging Face Inference…"
                        : "Rendering high-definition image…"}
                    </p>
                    <p className="text-xs text-neutral-400 max-w-xs">
                      Video models may take 15–60 seconds on cold start.
                    </p>
                  </div>
                ) : activeCreation ? (
                  activeCreation.mode === "video" ? (
                    <video
                      key={activeCreation.id}
                      src={activeCreation.mediaUrl}
                      controls
                      autoPlay
                      loop
                      playsInline
                      className="max-h-[460px] w-full rounded-lg object-contain"
                    />
                  ) : (
                    <img
                      src={activeCreation.mediaUrl}
                      alt={activeCreation.prompt}
                      referrerPolicy="no-referrer"
                      className="max-h-[460px] w-full rounded-lg object-contain"
                    />
                  )
                ) : (
                  <div className="text-center px-6 space-y-2">
                    <Film className="size-10 mx-auto text-neutral-600" />
                    <p className="text-sm font-medium text-neutral-300">
                      Your creation appears here
                    </p>
                    <p className="text-xs text-neutral-500 max-w-sm">
                      Enter a prompt on the left to generate a video with Hugging Face or create artwork.
                    </p>
                  </div>
                )}
              </div>

              {activeCreation && (
                <p className="mt-3 text-xs text-neutral-400 line-clamp-2">
                  {activeCreation.prompt}
                </p>
              )}
            </div>
          </div>

          {/* Saved Recent Creations */}
          {gallery.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Recent Creations</h2>
                <button
                  type="button"
                  onClick={() => {
                    persistGallery([]);
                    setActiveCreation(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-neutral-400 hover:text-red-300 cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  <span>Clear</span>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {gallery.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveCreation(item)}
                    className={cn(
                      "group overflow-hidden rounded-xl border text-left transition cursor-pointer bg-[#10121a]",
                      activeCreation?.id === item.id
                        ? "border-orange-400/70"
                        : "border-white/10 hover:border-white/25",
                    )}
                  >
                    <div className="aspect-video w-full bg-black overflow-hidden relative">
                      {item.mode === "video" ? (
                        <video
                          src={item.mediaUrl}
                          muted
                          playsInline
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src={item.mediaUrl}
                          alt={item.prompt}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      )}
                      <span className="absolute top-1.5 right-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                        {item.mode}
                      </span>
                    </div>
                    <p className="p-2 text-[11px] text-neutral-300 truncate">{item.prompt}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
