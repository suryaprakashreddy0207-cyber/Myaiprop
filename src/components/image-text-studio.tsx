import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Download,
  Type,
  Sparkles,
  Check,
  RotateCcw,
  Palette,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ImageTextStudioProps {
  open: boolean;
  imageSrc: string;
  imageName?: string;
  initialText?: string;
  onClose: () => void;
  onSaveProcessed?: (newDataUrl: string) => void;
}

export function ImageTextStudio({
  open,
  imageSrc,
  imageName = "image.png",
  initialText = "My AI Pro",
  onClose,
  onSaveProcessed,
}: ImageTextStudioProps) {
  const [text, setText] = useState(initialText);
  const [position, setPosition] = useState<"top" | "center" | "bottom">("bottom");
  const [fontSize, setFontSize] = useState<number>(36);
  const [textColor, setTextColor] = useState("#ffffff");
  const [hasBackground, setHasBackground] = useState(true);
  const [stylePreset, setStylePreset] = useState<"caption" | "meme" | "watermark" | "cyber">("caption");

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (initialText) setText(initialText);
  }, [initialText]);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageSrc) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw original image
      ctx.drawImage(img, 0, 0);

      if (!text.trim()) return;

      ctx.save();
      const w = canvas.width;
      const h = canvas.height;
      const scale = Math.min(w, h) / 600;
      const actualSize = Math.max(16, fontSize * scale);

      let y = h * 0.88;
      if (position === "top") y = h * 0.14;
      if (position === "center") y = h * 0.5;

      if (stylePreset === "meme") {
        ctx.font = `900 ${actualSize * 1.3}px Impact, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = textColor;
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = actualSize * 0.16;
        ctx.strokeText(text.toUpperCase(), w / 2, y);
        ctx.fillText(text.toUpperCase(), w / 2, y);
      } else if (stylePreset === "cyber") {
        ctx.font = `bold ${actualSize}px monospace`;
        ctx.textAlign = "center";
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 20;
        ctx.fillStyle = "#38bdf8";
        ctx.fillText(text, w / 2, y);
      } else if (stylePreset === "watermark") {
        ctx.font = `italic ${actualSize * 0.7}px sans-serif`;
        ctx.textAlign = "right";
        ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
        ctx.shadowBlur = 4;
        ctx.fillText(`© ${text}`, w - 24, h - 24);
      } else {
        // Caption with background pill
        ctx.font = `bold ${actualSize}px Inter, sans-serif`;
        ctx.textAlign = "center";
        const metrics = ctx.measureText(text);

        if (hasBackground) {
          const padX = actualSize * 0.6;
          const padY = actualSize * 0.35;
          const boxW = metrics.width + padX * 2;
          const boxH = actualSize + padY * 2;
          ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
          ctx.beginPath();
          ctx.roundRect(w / 2 - boxW / 2, y - actualSize, boxW, boxH, 12);
          ctx.fill();
        }

        ctx.fillStyle = textColor;
        ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
        ctx.shadowBlur = 6;
        ctx.fillText(text, w / 2, y - actualSize * 0.1);
      }

      ctx.restore();
    };
    img.src = imageSrc;
  };

  useEffect(() => {
    renderCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, position, fontSize, textColor, hasBackground, stylePreset, imageSrc]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `edited-${imageName.replace(/\.[^/.]+$/, "")}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      if (onSaveProcessed) {
        onSaveProcessed(dataUrl);
      }
      toast.success("Image with text saved successfully!");
      onClose();
    } catch {
      toast.error("Failed to export image");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col rounded-3xl border border-blue-500/30 bg-[#070e22] text-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-blue-900/40 px-6 py-4 bg-[#0a1432]/90">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-md">
              <Type className="size-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Image Text Studio
                <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-semibold text-blue-300 border border-blue-400/30">
                  Instant Overlay
                </span>
              </h2>
              <p className="text-xs text-blue-300/70">Add captions, titles, or watermarks directly onto your image</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-blue-300/60 hover:bg-blue-600/20 hover:text-white transition cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Workspace */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden min-h-0">
          <div className="md:col-span-7 flex items-center justify-center bg-black/60 p-4 border-r border-blue-900/30">
            <canvas
              ref={canvasRef}
              className="max-h-[360px] max-w-full rounded-xl object-contain shadow-2xl border border-blue-500/20"
            />
          </div>

          <div className="md:col-span-5 flex flex-col justify-between p-5 overflow-y-auto space-y-4 bg-[#08122a]">
            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-white">Text to Add</label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Enter text to place on image..."
                  rows={2}
                  className="w-full rounded-xl border border-blue-500/30 bg-[#060c1d] p-2.5 text-xs text-white placeholder:text-blue-400/40 outline-none focus:border-cyan-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-white">Style Preset</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: "caption", label: "Pill Caption" },
                      { id: "meme", label: "Impact Meme" },
                      { id: "cyber", label: "Neon Glow" },
                      { id: "watermark", label: "Watermark" },
                    ] as const
                  ).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStylePreset(s.id)}
                      className={cn(
                        "rounded-xl border py-1.5 px-2 text-xs font-semibold transition cursor-pointer text-center",
                        stylePreset === s.id
                          ? "bg-blue-600 border-blue-400 text-white"
                          : "bg-blue-950/30 border-blue-900/30 text-blue-300/70 hover:bg-blue-900/40",
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-white">Position</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["top", "center", "bottom"] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPosition(p)}
                      className={cn(
                        "rounded-xl border py-1.5 text-xs font-semibold uppercase tracking-wider transition cursor-pointer",
                        position === p
                          ? "bg-blue-600 border-blue-400 text-white"
                          : "bg-blue-950/30 border-blue-900/30 text-blue-300/70 hover:bg-blue-900/40",
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-blue-300/80">Font Size</span>
                  <span className="text-white font-bold">{fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={72}
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 rounded-lg bg-blue-950/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="text-[11px] text-blue-300/70 block mb-1">Text Color</label>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="h-8 w-full rounded-lg bg-transparent border border-blue-500/30 cursor-pointer"
                  />
                </div>
                <div className="flex items-center pt-4">
                  <label className="flex items-center gap-2 text-xs text-blue-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasBackground}
                      onChange={(e) => setHasBackground(e.target.checked)}
                      className="rounded accent-blue-500"
                    />
                    <span>Backdrop Pill</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-blue-900/40">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/30 hover:from-blue-500 hover:to-indigo-500 transition cursor-pointer"
              >
                <Download className="size-4" />
                <span>Save & Download Image</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
