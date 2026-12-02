import { useState } from "react";
import {
  Wand2,
  Download,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Send,
  Loader2,
  Sliders,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useImageModelsCatalog } from "@/lib/image-model-store";

interface ChatImageCardProps {
  imageUrl: string;
  alt?: string;
  imageEngine?: string;
  imageModel?: string;
  onEdit?: (
    editPrompt: string,
    originalUrl: string,
    aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3",
    imageModel?: string,
    imageSize?: "1K" | "2K" | "4K",
  ) => void;
  onOpenEditor?: (imageUrl: string) => void;
  isEditing?: boolean;
}

const EDIT_PRESETS = [
  { label: "Anime Style", prompt: "Convert into high-quality anime cel-shaded illustration" },
  { label: "Cyberpunk Neon", prompt: "Transform into a futuristic cyberpunk night scene with neon glow" },
  { label: "Sunset Golden Hour", prompt: "Shift lighting to warm golden hour sunset hues" },
  { label: "35mm Vintage Film", prompt: "Apply authentic 35mm retro vintage film tone" },
  { label: "Add Snow & Frost", prompt: "Add gentle falling snowflakes and frosty winter atmosphere" },
  { label: "B&W Noir", prompt: "Transform into dramatic high-contrast monochrome noir" },
  { label: "Studio Lighting", prompt: "Enhance with crisp studio lighting and rich clarity" },
];

export function ChatImageCard({
  imageUrl,
  alt = "My AI Image",
  imageEngine,
  imageModel,
  onEdit,
  onOpenEditor,
  isEditing = false,
}: ChatImageCardProps) {
  const { allSelectableModels, activeModelId } = useImageModelsCatalog();
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [editPrompt, setEditPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16" | "4:3">("1:1");
  const [selectedEditModel, setSelectedEditModel] = useState<string>(
    () => imageModel || activeModelId || "auto",
  );

  function handleDownload() {
    try {
      const a = document.createElement("a");
      a.href = imageUrl;
      a.download = `myaipro-image-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("Image download started");
    } catch {
      toast.info("Right-click image and choose Save Image As to download.");
    }
  }

  function handleApplyEdit(promptText?: string) {
    const text = (promptText ?? editPrompt).trim();
    if (!text) {
      toast.error("Please enter what you would like to edit");
      return;
    }
    if (onEdit) {
      onEdit(text, imageUrl, aspectRatio, selectedEditModel || "auto", "1K");
      setEditPrompt("");
      setShowEditPanel(false);
    }
  }

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#0b162f] shadow-md transition hover:shadow-lg">
      {/* Image Preview */}
      <div className="relative group bg-black/20 overflow-hidden">
        <img
          src={imageUrl}
          alt={alt}
          className="w-full object-cover max-h-[460px] transition-transform duration-300 group-hover:scale-[1.01]"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.dataset.triedFallback) {
              target.dataset.triedFallback = "true";
              const safeAlt = (alt || "My AI Image").replace(/[<>&"']/g, "").slice(0, 48);
              const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#081226"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="40" y="540" fill="#fff" font-family="system-ui,sans-serif" font-size="22" font-weight="600">${safeAlt}</text></svg>`;
              target.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
            }
          }}
        />

        {/* Floating Quick Action Overlay */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {onOpenEditor && (
            <button
              type="button"
              onClick={() => onOpenEditor(imageUrl)}
              className="flex items-center gap-1 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md hover:bg-blue-600 transition cursor-pointer whitespace-nowrap"
              title="Open in My AI Image Editor"
            >
              <Sliders className="size-3" />
              <span>Editor</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowEditPanel((v) => !v)}
            className="flex items-center gap-1 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md hover:bg-blue-600 transition cursor-pointer whitespace-nowrap"
            title="AI Edit this image"
          >
            <Wand2 className="size-3" />
            <span>AI Edit</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex size-7 items-center justify-center rounded-lg bg-black/70 text-white backdrop-blur-md hover:bg-black/90 transition cursor-pointer"
            title="Download image"
          >
            <Download className="size-3.5" />
          </button>
        </div>

        {/* Source / Engine Attribution */}
        <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white/95 backdrop-blur-md">
          <Sparkles className="size-2.5 text-cyan-300" />
          <span>{imageEngine || "My AI Imagine"}</span>
        </div>
      </div>

      {/* Action Footer Bar */}
      <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#081124] px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          {onOpenEditor && (
            <button
              type="button"
              onClick={() => onOpenEditor(imageUrl)}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600/20 border border-blue-500/30 px-2.5 py-1 font-medium text-blue-200 hover:bg-blue-600 hover:text-white transition cursor-pointer whitespace-nowrap"
            >
              <Sliders className="size-3.5" />
              <span>Image Editor</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowEditPanel((v) => !v)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium transition cursor-pointer whitespace-nowrap",
              showEditPanel
                ? "bg-blue-600 text-white"
                : "text-slate-300 hover:bg-white/10 hover:text-white",
            )}
          >
            <Wand2 className="size-3.5" />
            <span>AI Edit</span>
            {showEditPanel ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer whitespace-nowrap"
        >
          <Download className="size-3.5" />
          <span className="hidden sm:inline">Save</span>
        </button>
      </div>

      {/* Expandable AI Image Edit Panel */}
      {showEditPanel && (
        <div className="border-t border-white/10 bg-[#0b162f] p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-white flex items-center gap-1">
                <Sparkles className="size-3 text-cyan-400" />
                Model:
              </span>
              <select
                value={selectedEditModel}
                onChange={(e) => setSelectedEditModel(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#060d1d] px-2 py-0.5 text-[10px] font-medium text-sky-200 outline-none max-w-[170px]"
              >
                {allSelectableModels.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-1 text-[10px]">
              <span className="text-slate-400">Ratio:</span>
              {(["1:1", "16:9", "9:16", "4:3"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setAspectRatio(r)}
                  className={cn(
                    "rounded px-1.5 py-0.5 font-mono text-[9px] transition cursor-pointer",
                    aspectRatio === r
                      ? "bg-blue-600 text-white font-semibold"
                      : "bg-[#060d1d] text-slate-400 hover:text-white",
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Quick 1-Click Style Presets */}
          <div className="flex flex-wrap gap-1">
            {EDIT_PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setEditPrompt(p.prompt);
                  handleApplyEdit(p.prompt);
                }}
                className="rounded-md border border-white/10 bg-[#060d1d] px-2.5 py-0.5 text-[10px] text-slate-200 hover:border-blue-400 hover:text-white transition cursor-pointer whitespace-nowrap"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Custom Edit Input */}
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleApplyEdit();
                }
              }}
              placeholder="Describe what to edit on this image..."
              className="flex-1 rounded-xl border border-white/15 bg-[#060d1d] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-blue-400 transition"
            />
            <button
              type="button"
              onClick={() => handleApplyEdit()}
              disabled={isEditing || !editPrompt.trim()}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-500 active:scale-95 transition disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              {isEditing ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Send className="size-3.5" />
              )}
              <span>Apply</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

