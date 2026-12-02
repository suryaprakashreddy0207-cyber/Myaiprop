import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  X,
  Download,
  Type,
  Sparkles,
  RotateCcw,
  RotateCw,
  Undo2,
  Redo2,
  Brush,
  Sliders,
  Crop,
  Wand2,
  FlipHorizontal2,
  FlipVertical2,
  Eraser,
  Square,
  Circle,
  ArrowUpRight,
  Loader2,
  Check,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { withBasePath } from "@/lib/base-path";
import { cn } from "@/lib/utils";
import { useImageModelsCatalog } from "@/lib/image-model-store";

export interface ImageEditorStudioProps {
  open: boolean;
  imageSrc: string;
  imageName?: string;
  initialText?: string;
  onClose: () => void;
  onSaveProcessed?: (newDataUrl: string) => void;
  onTrainWithImage?: (currentDataUrl: string) => void;
}

type EditorTab = "adjust" | "filters" | "draw" | "crop" | "text" | "ai";
type DrawTool = "brush" | "highlighter" | "eraser" | "rect" | "circle" | "arrow";
type TextStylePreset = "caption" | "meme" | "editorial" | "neon" | "watermark";

interface AdjustmentsState {
  brightness: number;
  contrast: number;
  saturate: number;
  warmth: number;
  sepia: number;
  blur: number;
  vignette: number;
}

const DEFAULT_ADJUSTMENTS: AdjustmentsState = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  warmth: 0,
  sepia: 0,
  blur: 0,
  vignette: 0,
};

const FILTER_PRESETS: Array<{ id: string; label: string; values: AdjustmentsState }> = [
  { id: "original", label: "Original", values: { ...DEFAULT_ADJUSTMENTS } },
  {
    id: "vivid",
    label: "Vivid",
    values: { brightness: 106, contrast: 116, saturate: 142, warmth: 8, sepia: 0, blur: 0, vignette: 10 },
  },
  {
    id: "golden",
    label: "Golden Hour",
    values: { brightness: 108, contrast: 108, saturate: 122, warmth: 38, sepia: 14, blur: 0, vignette: 18 },
  },
  {
    id: "cinema",
    label: "Cinema",
    values: { brightness: 96, contrast: 124, saturate: 92, warmth: -10, sepia: 6, blur: 0, vignette: 35 },
  },
  {
    id: "vintage",
    label: "35mm Film",
    values: { brightness: 102, contrast: 94, saturate: 84, warmth: 18, sepia: 32, blur: 0, vignette: 28 },
  },
  {
    id: "noir",
    label: "B&W Noir",
    values: { brightness: 102, contrast: 138, saturate: 0, warmth: 0, sepia: 0, blur: 0, vignette: 40 },
  },
  {
    id: "cyber",
    label: "Cool Neon",
    values: { brightness: 104, contrast: 128, saturate: 148, warmth: -28, sepia: 0, blur: 0, vignette: 24 },
  },
  {
    id: "matte",
    label: "Soft Matte",
    values: { brightness: 108, contrast: 86, saturate: 95, warmth: 6, sepia: 8, blur: 0, vignette: 12 },
  },
];

const COLOR_SWATCHES = [
  "#ffffff",
  "#0f172a",
  "#38bdf8",
  "#2563eb",
  "#ef4444",
  "#f59e0b",
  "#10b981",
  "#ec4899",
];

function resolveProxiedSource(src: string): string {
  if (!src) return "";
  if (src.startsWith("data:") || src.startsWith("/") || src.startsWith("blob:")) {
    return src;
  }
  if (/^https?:\/\//i.test(src)) {
    return `/api/image-proxy?url=${encodeURIComponent(src)}`;
  }
  return src;
}

export function ImageEditorStudio({
  open,
  imageSrc,
  imageName = "image.png",
  initialText = "",
  onClose,
  onSaveProcessed,
  onTrainWithImage,
}: ImageEditorStudioProps) {
  const { allSelectableModels, activeModelId } = useImageModelsCatalog();
  const [activeTab, setActiveTab] = useState<EditorTab>("adjust");
  const [aiEditModel, setAiEditModel] = useState<string>(() => activeModelId || "auto");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [loadingSource, setLoadingSource] = useState(false);

  // Non-destructive live adjustments
  const [adj, setAdj] = useState<AdjustmentsState>({ ...DEFAULT_ADJUSTMENTS });
  const [activePreset, setActivePreset] = useState<string>("original");

  // Draw tools
  const [drawTool, setDrawTool] = useState<DrawTool>("brush");
  const [brushColor, setBrushColor] = useState("#38bdf8");
  const [brushSize, setBrushSize] = useState(8);
  const [brushOpacity, setBrushOpacity] = useState(100);
  const isDrawingRef = useRef(false);
  const startPtRef = useRef<{ x: number; y: number } | null>(null);
  const snapshotBeforeStrokeRef = useRef<ImageData | null>(null);

  // Text overlay layer
  const [text, setText] = useState(initialText);
  const [textPreset, setTextPreset] = useState<TextStylePreset>("caption");
  const [fontSize, setFontSize] = useState(40);
  const [textColor, setTextColor] = useState("#ffffff");
  const [textBackdrop, setTextBackdrop] = useState(true);
  const [textPos, setTextPos] = useState<{ xPct: number; yPct: number }>({ xPct: 0.5, yPct: 0.86 });
  const draggingTextRef = useRef(false);

  // AI prompt inside editor
  const [aiEditPrompt, setAiEditPrompt] = useState("");
  const [aiBusy, setAiBusy] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseImageRef = useRef<HTMLImageElement | null>(null);

  const currentLayerUrl = historyIdx >= 0 ? history[historyIdx] : "";

  // Load initial image cleanly into history stack
  useEffect(() => {
    if (!open || !imageSrc) return;
    let cancelled = false;
    setLoadingSource(true);
    setAdj({ ...DEFAULT_ADJUSTMENTS });
    setActivePreset("original");
    setText(initialText || "");

    const resolvedSrc = resolveProxiedSource(imageSrc);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      try {
        const tmp = document.createElement("canvas");
        tmp.width = img.naturalWidth || img.width || 1024;
        tmp.height = img.naturalHeight || img.height || 1024;
        const tctx = tmp.getContext("2d");
        if (tctx) {
          tctx.drawImage(img, 0, 0, tmp.width, tmp.height);
          const normalizedUrl = tmp.toDataURL("image/png");
          setHistory([normalizedUrl]);
          setHistoryIdx(0);
          setLoadingSource(false);
          return;
        }
      } catch {
        // Fallback if canvas tainted
      }
      setHistory([resolvedSrc]);
      setHistoryIdx(0);
      setLoadingSource(false);
    };
    img.onerror = () => {
      if (cancelled) return;
      setHistory([imageSrc]);
      setHistoryIdx(0);
      setLoadingSource(false);
    };
    img.src = resolvedSrc;

    return () => {
      cancelled = true;
    };
  }, [open, imageSrc, initialText]);

  const drawTextOverlayOnCtx = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, forceRender = true) => {
      if (!forceRender || !text.trim()) return;
      ctx.save();
      const scale = Math.min(w, h) / 640;
      const actualSize = Math.max(16, fontSize * scale);
      const tx = w * textPos.xPct;
      const ty = h * textPos.yPct;

      if (textPreset === "meme") {
        ctx.font = `900 ${actualSize * 1.25}px Impact, "Arial Black", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = textColor;
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = Math.max(3, actualSize * 0.16);
        ctx.strokeText(text.toUpperCase(), tx, ty);
        ctx.fillText(text.toUpperCase(), tx, ty);
      } else if (textPreset === "editorial") {
        ctx.font = `600 ${actualSize * 1.05}px Georgia, serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0,0,0,0.65)";
        ctx.shadowBlur = 10;
        ctx.fillStyle = textColor;
        ctx.fillText(text, tx, ty);
      } else if (textPreset === "neon") {
        ctx.font = `700 ${actualSize}px monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = textColor;
        ctx.shadowBlur = 22;
        ctx.fillStyle = textColor;
        ctx.fillText(text, tx, ty);
      } else if (textPreset === "watermark") {
        ctx.font = `italic 600 ${actualSize * 0.68}px sans-serif`;
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.fillStyle = "rgba(255,255,255,0.68)";
        ctx.shadowColor = "rgba(0,0,0,0.75)";
        ctx.shadowBlur = 4;
        ctx.fillText(`© ${text}`, w - 24, h - 22);
      } else {
        ctx.font = `600 ${actualSize}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const metrics = ctx.measureText(text);
        if (textBackdrop) {
          const padX = actualSize * 0.58;
          const padY = actualSize * 0.34;
          const boxW = metrics.width + padX * 2;
          const boxH = actualSize + padY * 2;
          ctx.fillStyle = "rgba(5, 11, 24, 0.78)";
          ctx.beginPath();
          ctx.roundRect(tx - boxW / 2, ty - boxH / 2, boxW, boxH, 10);
          ctx.fill();
        }
        ctx.fillStyle = textColor;
        ctx.fillText(text, tx, ty);
      }
      ctx.restore();
    },
    [text, textPreset, fontSize, textColor, textBackdrop, textPos],
  );

  // Re-render current layer + adjustments + text onto main canvas
  const renderScene = useCallback(
    (includeText = true) => {
      const canvas = canvasRef.current;
      if (!canvas || !currentLayerUrl) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        baseImageRef.current = img;
        const w = img.naturalWidth || img.width || 1024;
        const h = img.naturalHeight || img.height || 1024;
        canvas.width = w;
        canvas.height = h;
        ctx.clearRect(0, 0, w, h);

        ctx.save();
        const hueShift = adj.warmth < 0 ? adj.warmth * 0.55 : 0;
        const sepiaBoost = adj.warmth > 0 ? Math.min(100, adj.sepia + adj.warmth * 0.45) : adj.sepia;
        ctx.filter = [
          `brightness(${adj.brightness}%)`,
          `contrast(${adj.contrast}%)`,
          `saturate(${adj.saturate}%)`,
          sepiaBoost > 0 ? `sepia(${sepiaBoost}%)` : "",
          hueShift !== 0 ? `hue-rotate(${hueShift}deg)` : "",
          adj.blur > 0 ? `blur(${adj.blur}px)` : "",
        ]
          .filter(Boolean)
          .join(" ");
        ctx.drawImage(img, 0, 0, w, h);
        ctx.restore();

        // Warm tint wash if positive warmth
        if (adj.warmth > 0) {
          ctx.save();
          ctx.fillStyle = `rgba(255, 154, 48, ${(adj.warmth / 420).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }

        // Vignette overlay
        if (adj.vignette > 0) {
          ctx.save();
          const grad = ctx.createRadialGradient(
            w / 2,
            h / 2,
            Math.min(w, h) * 0.25,
            w / 2,
            h / 2,
            Math.max(w, h) * 0.72,
          );
          grad.addColorStop(0, "rgba(0,0,0,0)");
          grad.addColorStop(1, `rgba(0,0,0,${(adj.vignette / 115).toFixed(3)})`);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }

        if (includeText) {
          drawTextOverlayOnCtx(ctx, w, h, true);
        }
      };
      img.src = currentLayerUrl;
    },
    [currentLayerUrl, adj, drawTextOverlayOnCtx],
  );

  useEffect(() => {
    if (open && currentLayerUrl) {
      renderScene(true);
    }
  }, [open, currentLayerUrl, adj, text, textPreset, fontSize, textColor, textBackdrop, textPos, renderScene]);

  const pushHistory = useCallback(
    (dataUrl: string) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIdx + 1);
        const next = [...sliced, dataUrl].slice(-20);
        setHistoryIdx(next.length - 1);
        return next;
      });
    },
    [historyIdx],
  );

  const bakeAdjustmentsToLayer = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = canvas.toDataURL("image/png");
      setAdj({ ...DEFAULT_ADJUSTMENTS });
      setActivePreset("original");
      if (text.trim()) setText("");
      pushHistory(url);
      toast.success("Changes committed to image layer");
    } catch {
      toast.error("Unable to commit changes");
    }
  };

  const handleUndo = () => {
    if (historyIdx > 0) {
      setAdj({ ...DEFAULT_ADJUSTMENTS });
      setActivePreset("original");
      setHistoryIdx((idx) => idx - 1);
    }
  };

  const handleRedo = () => {
    if (historyIdx < history.length - 1) {
      setAdj({ ...DEFAULT_ADJUSTMENTS });
      setActivePreset("original");
      setHistoryIdx((idx) => idx + 1);
    }
  };

  const handleResetAll = () => {
    if (history.length > 0) {
      setAdj({ ...DEFAULT_ADJUSTMENTS });
      setActivePreset("original");
      setText("");
      pushHistory(history[0]);
      toast.info("Restored original image");
    }
  };

  // Geometric transforms (rotate / flip / aspect crop)
  const applyTransform = (kind: "rotL" | "rotR" | "flipH" | "flipV" | "crop11" | "crop169" | "crop43" | "crop916") => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const out = document.createElement("canvas");
    const octx = out.getContext("2d");
    if (!octx) return;

    if (kind === "rotL" || kind === "rotR") {
      out.width = h;
      out.height = w;
      octx.translate(out.width / 2, out.height / 2);
      octx.rotate(kind === "rotR" ? Math.PI / 2 : -Math.PI / 2);
      octx.drawImage(canvas, -w / 2, -h / 2);
    } else if (kind === "flipH" || kind === "flipV") {
      out.width = w;
      out.height = h;
      octx.translate(kind === "flipH" ? w : 0, kind === "flipV" ? h : 0);
      octx.scale(kind === "flipH" ? -1 : 1, kind === "flipV" ? -1 : 1);
      octx.drawImage(canvas, 0, 0);
    } else {
      const targetRatio =
        kind === "crop11" ? 1 : kind === "crop169" ? 16 / 9 : kind === "crop43" ? 4 / 3 : 9 / 16;
      const curRatio = w / h;
      let cw = w;
      let ch = h;
      if (curRatio > targetRatio) {
        cw = Math.round(h * targetRatio);
      } else {
        ch = Math.round(w / targetRatio);
      }
      const sx = Math.round((w - cw) / 2);
      const sy = Math.round((h - ch) / 2);
      out.width = cw;
      out.height = ch;
      octx.drawImage(canvas, sx, sy, cw, ch, 0, 0, cw, ch);
    }

    try {
      const nextUrl = out.toDataURL("image/png");
      setAdj({ ...DEFAULT_ADJUSTMENTS });
      setActivePreset("original");
      pushHistory(nextUrl);
    } catch {
      toast.error("Transform failed");
    }
  };

  // Pointer drawing handlers for Draw & Text drag
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e);

    if (activeTab === "text" && text.trim()) {
      draggingTextRef.current = true;
      setTextPos({
        xPct: Math.min(0.95, Math.max(0.05, pt.x / canvas.width)),
        yPct: Math.min(0.95, Math.max(0.05, pt.y / canvas.height)),
      });
      return;
    }

    if (activeTab !== "draw") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    startPtRef.current = pt;
    snapshotBeforeStrokeRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);

    if (drawTool === "brush" || drawTool === "highlighter" || drawTool === "eraser") {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = brushSize * (Math.min(canvas.width, canvas.height) / 512);
      ctx.globalAlpha = drawTool === "highlighter" ? 0.42 : brushOpacity / 100;
      ctx.strokeStyle = drawTool === "eraser" ? "#ffffff" : brushColor;
      ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
      ctx.stroke();
      ctx.restore();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e);

    if (draggingTextRef.current && activeTab === "text") {
      setTextPos({
        xPct: Math.min(0.95, Math.max(0.05, pt.x / canvas.width)),
        yPct: Math.min(0.95, Math.max(0.05, pt.y / canvas.height)),
      });
      return;
    }

    if (!isDrawingRef.current || activeTab !== "draw") return;
    const ctx = canvas.getContext("2d");
    if (!ctx || !startPtRef.current) return;

    const scaledBrush = brushSize * (Math.min(canvas.width, canvas.height) / 512);

    if (drawTool === "brush" || drawTool === "highlighter" || drawTool === "eraser") {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = scaledBrush;
      ctx.globalAlpha = drawTool === "highlighter" ? 0.42 : brushOpacity / 100;
      ctx.strokeStyle = drawTool === "eraser" ? "#ffffff" : brushColor;
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
    } else if (snapshotBeforeStrokeRef.current) {
      ctx.putImageData(snapshotBeforeStrokeRef.current, 0, 0);
      ctx.save();
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = Math.max(2, scaledBrush * 0.7);
      ctx.globalAlpha = brushOpacity / 100;
      const sx = startPtRef.current.x;
      const sy = startPtRef.current.y;
      if (drawTool === "rect") {
        ctx.strokeRect(sx, sy, pt.x - sx, pt.y - sy);
      } else if (drawTool === "circle") {
        const rx = Math.abs(pt.x - sx) / 2;
        const ry = Math.abs(pt.y - sy) / 2;
        ctx.beginPath();
        ctx.ellipse((sx + pt.x) / 2, (sy + pt.y) / 2, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (drawTool === "arrow") {
        const angle = Math.atan2(pt.y - sy, pt.x - sx);
        const headLen = Math.max(16, scaledBrush * 2.5);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(pt.x, pt.y);
        ctx.lineTo(pt.x - headLen * Math.cos(angle - Math.PI / 6), pt.y - headLen * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x - headLen * Math.cos(angle + Math.PI / 6), pt.y - headLen * Math.sin(angle + Math.PI / 6));
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingTextRef.current) {
      draggingTextRef.current = false;
      return;
    }
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    startPtRef.current = null;
    snapshotBeforeStrokeRef.current = null;
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        canvas.releasePointerCapture(e.pointerId);
        const dataUrl = canvas.toDataURL("image/png");
        setAdj({ ...DEFAULT_ADJUSTMENTS });
        setActivePreset("original");
        pushHistory(dataUrl);
      } catch {
        // ignore
      }
    }
  };

  // Run AI Prompt Edit directly inside My AI Image Editor
  const handleRunAiEdit = async () => {
    const instruction = aiEditPrompt.trim();
    if (!instruction) {
      toast.error("Enter an edit prompt first");
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    setAiBusy(true);
    try {
      const currentDataUrl = canvas.toDataURL("image/png");
      const ratio: "1:1" | "16:9" | "9:16" | "4:3" =
        canvas.width / canvas.height > 1.45
          ? "16:9"
          : canvas.height / canvas.width > 1.45
            ? "9:16"
            : canvas.width / canvas.height > 1.15
              ? "4:3"
              : "1:1";

      const res = await fetch(withBasePath("/api/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId: "editor-studio",
          messages: [{ role: "user", content: instruction }],
          isImageEdit: true,
          originalImageUrl: currentDataUrl,
          aspectRatio: ratio,
          imageModel: aiEditModel || "auto",
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "AI edit failed" }));
        throw new Error(err.error || "AI edit failed");
      }
      const data = await res.json();
      const editedUrl = data.image_url || data.imageUrl || data.images?.[0];
      if (!editedUrl) {
        throw new Error("No edited image returned");
      }

      setAdj({ ...DEFAULT_ADJUSTMENTS });
      setActivePreset("original");
      setText("");
      pushHistory(editedUrl);
      setAiEditPrompt("");
      toast.success("AI edit applied cleanly");
    } catch (err: any) {
      toast.error(err?.message || "Could not apply AI edit");
    } finally {
      setAiBusy(false);
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `myaipro-edited-${imageName.replace(/\.[^/.]+$/, "")}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("Edited image downloaded");
    } catch {
      toast.error("Failed to export image");
    }
  };

  const handleSaveAndSend = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL("image/png");
      if (onSaveProcessed) {
        onSaveProcessed(dataUrl);
      }
      toast.success("Edited image ready in chat");
      onClose();
    } catch {
      toast.error("Failed to export edited image");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 sm:p-5 backdrop-blur-md">
      <div className="relative flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#081124] text-slate-100 shadow-2xl">
        {/* Top Studio Bar */}
        <header className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#0b162f] px-5 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Wand2 className="size-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                My AI Image Editor
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                Adjustments · Filters · Draw · Crop · Text · AI Transform
              </p>
            </div>
          </div>

          {/* History & Reset Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyIdx <= 0}
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-35 transition cursor-pointer whitespace-nowrap shrink-0"
              title="Undo"
            >
              <Undo2 className="size-3.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyIdx >= history.length - 1}
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-35 transition cursor-pointer whitespace-nowrap shrink-0"
              title="Redo"
            >
              <Redo2 className="size-3.5" />
              <span className="hidden sm:inline">Redo</span>
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              disabled={history.length <= 1 && activePreset === "original" && !text}
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 disabled:opacity-35 transition cursor-pointer whitespace-nowrap shrink-0"
              title="Reset to original"
            >
              <RotateCcw className="size-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="ml-1 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
              aria-label="Close Image Editor"
            >
              <X className="size-5" />
            </button>
          </div>
        </header>

        {/* Main Split Workspace */}
        <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12">
          {/* Left Canvas Viewport */}
          <div className="relative lg:col-span-8 flex flex-col items-center justify-center bg-[#040914] p-4 sm:p-6 overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10">
            {loadingSource ? (
              <div className="flex flex-col items-center gap-2 text-xs text-slate-400">
                <Loader2 className="size-6 animate-spin text-blue-400" />
                <span>Loading canvas…</span>
              </div>
            ) : (
              <div className="relative flex items-center justify-center max-h-full max-w-full">
                <canvas
                  ref={canvasRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className={cn(
                    "max-h-[60vh] lg:max-h-[70vh] max-w-full rounded-lg border border-white/10 object-contain shadow-2xl touch-none",
                    activeTab === "draw"
                      ? "cursor-crosshair"
                      : activeTab === "text" && text.trim()
                        ? "cursor-move"
                        : "cursor-default",
                  )}
                />
              </div>
            )}

            {activeTab === "text" && text.trim() && (
              <p className="mt-2.5 text-[11px] text-slate-400">
                Click or drag anywhere on the canvas to reposition your text
              </p>
            )}
          </div>

          {/* Right Tool Inspector */}
          <aside className="lg:col-span-4 flex flex-col min-h-0 bg-[#0b162f]">
            {/* Tab Switcher */}
            <div className="grid grid-cols-6 gap-1 border-b border-white/10 p-2 bg-[#081124]">
              {(
                [
                  { id: "adjust", label: "Adjust", icon: Sliders },
                  { id: "filters", label: "Looks", icon: Sparkles },
                  { id: "draw", label: "Draw", icon: Brush },
                  { id: "crop", label: "Crop", icon: Crop },
                  { id: "text", label: "Text", icon: Type },
                  { id: "ai", label: "AI Edit", icon: Wand2 },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1 rounded-lg py-2 px-1 text-[10px] font-medium transition cursor-pointer whitespace-nowrap",
                      active
                        ? "bg-blue-600 text-white"
                        : "text-slate-400 hover:bg-white/5 hover:text-slate-200",
                    )}
                  >
                    <Icon className="size-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Tool Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeTab === "adjust" && (
                <div className="space-y-3.5">
                  {(
                    [
                      { key: "brightness", label: "Brightness", min: 50, max: 160, unit: "%" },
                      { key: "contrast", label: "Contrast", min: 50, max: 170, unit: "%" },
                      { key: "saturate", label: "Saturation", min: 0, max: 200, unit: "%" },
                      { key: "warmth", label: "Warmth", min: -60, max: 60, unit: "" },
                      { key: "sepia", label: "Vintage Tone", min: 0, max: 100, unit: "%" },
                      { key: "blur", label: "Soft Blur", min: 0, max: 10, unit: "px" },
                      { key: "vignette", label: "Vignette", min: 0, max: 90, unit: "%" },
                    ] as const
                  ).map((item) => (
                    <div key={item.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-300">{item.label}</span>
                        <span className="font-mono text-slate-400 tabular-nums">
                          {adj[item.key]}
                          {item.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={item.min}
                        max={item.max}
                        value={adj[item.key]}
                        onChange={(e) => {
                          setActivePreset("custom");
                          setAdj((prev) => ({
                            ...prev,
                            [item.key]: parseInt(e.target.value, 10),
                          }));
                        }}
                        className="w-full h-1.5 rounded-lg bg-white/10 accent-blue-500 cursor-pointer"
                      />
                    </div>
                  ))}
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAdj({ ...DEFAULT_ADJUSTMENTS });
                        setActivePreset("original");
                      }}
                      className="flex-1 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 transition cursor-pointer whitespace-nowrap"
                    >
                      Reset Sliders
                    </button>
                    <button
                      type="button"
                      onClick={bakeAdjustmentsToLayer}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition cursor-pointer whitespace-nowrap"
                    >
                      <Check className="size-3.5" />
                      <span>Apply Layer</span>
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "filters" && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-400">
                    Select a tonal look, then fine-tune in Adjust or apply directly.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {FILTER_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setActivePreset(preset.id);
                          setAdj({ ...preset.values });
                        }}
                        className={cn(
                          "rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition cursor-pointer whitespace-nowrap",
                          activePreset === preset.id
                            ? "border-blue-400 bg-blue-600/25 text-white"
                            : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10",
                        )}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={bakeAdjustmentsToLayer}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition cursor-pointer whitespace-nowrap"
                  >
                    <Check className="size-3.5" />
                    <span>Commit Filter</span>
                  </button>
                </div>
              )}

              {activeTab === "draw" && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">Tool</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: "brush", label: "Brush", icon: Brush },
                          { id: "highlighter", label: "Marker", icon: Sparkles },
                          { id: "eraser", label: "Eraser", icon: Eraser },
                          { id: "rect", label: "Box", icon: Square },
                          { id: "circle", label: "Circle", icon: Circle },
                          { id: "arrow", label: "Arrow", icon: ArrowUpRight },
                        ] as const
                      ).map((t) => {
                        const Icon = t.icon;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setDrawTool(t.id)}
                            className={cn(
                              "flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium transition cursor-pointer whitespace-nowrap",
                              drawTool === t.id
                                ? "border-blue-400 bg-blue-600 text-white"
                                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10",
                            )}
                          >
                            <Icon className="size-3.5" />
                            <span>{t.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">Color</span>
                    <div className="flex flex-wrap items-center gap-2">
                      {COLOR_SWATCHES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setBrushColor(c)}
                          className={cn(
                            "size-7 rounded-lg border transition cursor-pointer",
                            brushColor === c ? "ring-2 ring-blue-400 border-white scale-105" : "border-white/20",
                          )}
                          style={{ backgroundColor: c }}
                          aria-label={`Color ${c}`}
                        />
                      ))}
                      <input
                        type="color"
                        value={brushColor}
                        onChange={(e) => setBrushColor(e.target.value)}
                        className="h-7 w-10 rounded border border-white/20 bg-transparent cursor-pointer"
                        aria-label="Custom brush color"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">Stroke Size</span>
                      <span className="font-mono text-slate-400 tabular-nums">{brushSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={48}
                      value={brushSize}
                      onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
                      className="w-full h-1.5 rounded-lg bg-white/10 accent-blue-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">Opacity</span>
                      <span className="font-mono text-slate-400 tabular-nums">{brushOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={100}
                      value={brushOpacity}
                      onChange={(e) => setBrushOpacity(parseInt(e.target.value, 10))}
                      className="w-full h-1.5 rounded-lg bg-white/10 accent-blue-500 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {activeTab === "crop" && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">Rotate &amp; Flip</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => applyTransform("rotL")}
                        className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="size-3.5" />
                        <span>Rotate Left</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyTransform("rotR")}
                        className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition cursor-pointer whitespace-nowrap"
                      >
                        <RotateCw className="size-3.5" />
                        <span>Rotate Right</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyTransform("flipH")}
                        className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition cursor-pointer whitespace-nowrap"
                      >
                        <FlipHorizontal2 className="size-3.5" />
                        <span>Flip Horizontal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyTransform("flipV")}
                        className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition cursor-pointer whitespace-nowrap"
                      >
                        <FlipVertical2 className="size-3.5" />
                        <span>Flip Vertical</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">Aspect Ratio Crop</span>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: "crop11", label: "1:1 Square" },
                          { id: "crop169", label: "16:9 Widescreen" },
                          { id: "crop43", label: "4:3 Classic" },
                          { id: "crop916", label: "9:16 Portrait" },
                        ] as const
                      ).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => applyTransform(c.id)}
                          className="rounded-lg border border-white/10 bg-white/5 py-2 px-2.5 text-xs font-medium text-slate-200 hover:bg-blue-600 hover:border-blue-400 transition cursor-pointer whitespace-nowrap"
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "text" && (
                <div className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300">Text Content</label>
                    <textarea
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Enter text to place on image..."
                      rows={2}
                      className="w-full rounded-lg border border-white/15 bg-[#040914] p-2.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-blue-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">Typography Style</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: "caption", label: "Caption Box" },
                          { id: "meme", label: "Bold Impact" },
                          { id: "editorial", label: "Editorial Serif" },
                          { id: "neon", label: "Neon Mono" },
                          { id: "watermark", label: "Corner Stamp" },
                        ] as const
                      ).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setTextPreset(s.id)}
                          className={cn(
                            "rounded-lg border py-1.5 px-2 text-xs font-medium transition cursor-pointer whitespace-nowrap",
                            textPreset === s.id
                              ? "border-blue-400 bg-blue-600 text-white"
                              : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10",
                          )}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">Font Size</span>
                      <span className="font-mono text-slate-400 tabular-nums">{fontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={18}
                      max={88}
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                      className="w-full h-1.5 rounded-lg bg-white/10 accent-blue-500 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 items-center">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Text Color</label>
                      <input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="h-8 w-full rounded-lg border border-white/15 bg-transparent cursor-pointer"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-300 pt-4 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={textBackdrop}
                        onChange={(e) => setTextBackdrop(e.target.checked)}
                        className="rounded accent-blue-500"
                      />
                      <span>Backdrop Box</span>
                    </label>
                  </div>

                  <button
                    type="button"
                    disabled={!text.trim()}
                    onClick={bakeAdjustmentsToLayer}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition cursor-pointer whitespace-nowrap"
                  >
                    <Check className="size-3.5" />
                    <span>Stamp Text onto Image</span>
                  </button>
                </div>
              )}

              {activeTab === "ai" && (
                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-slate-300 block">
                      AI Edit Engine / Trained Model
                    </label>
                    <select
                      value={aiEditModel}
                      onChange={(e) => setAiEditModel(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#040914] px-2.5 py-2 text-xs text-sky-200 outline-none focus:border-blue-400"
                    >
                      {allSelectableModels.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.badge})
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Describe what to change on your current canvas. My AI Edit preserves unchanged details and applies your edit as a new layer.
                  </p>
                  <textarea
                    value={aiEditPrompt}
                    onChange={(e) => setAiEditPrompt(e.target.value)}
                    placeholder="e.g. Shift sky to warm sunset golden hour, turn into cyberpunk neon style, add snow and frost..."
                    rows={3}
                    className="w-full rounded-lg border border-white/15 bg-[#040914] p-2.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-blue-400"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Golden sunset lighting",
                      "Cyberpunk neon night",
                      "35mm vintage film",
                      "Anime cel-shaded style",
                      "Add winter frost & snow",
                    ].map((quick) => (
                      <button
                        key={quick}
                        type="button"
                        onClick={() => setAiEditPrompt(quick)}
                        className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer whitespace-nowrap"
                      >
                        {quick}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRunAiEdit()}
                    disabled={aiBusy || !aiEditPrompt.trim()}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-45 transition cursor-pointer whitespace-nowrap"
                  >
                    {aiBusy ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>Applying My AI Edit…</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="size-4" />
                        <span>Apply AI Edit</span>
                      </>
                    )}
                  </button>
                  {onTrainWithImage && (
                    <button
                      type="button"
                      onClick={() => {
                        const canvas = canvasRef.current;
                        if (canvas) onTrainWithImage(canvas.toDataURL("image/jpeg", 0.86));
                      }}
                      className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-blue-500/30 bg-[#040914] py-2 text-xs font-semibold text-sky-300 hover:bg-blue-600/20 transition cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="size-3.5" />
                      <span>Use Canvas to Train Custom Model</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Export Actions */}
            <div className="border-t border-white/10 bg-[#081124] p-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 py-2.5 px-3 text-xs font-semibold text-white hover:bg-white/10 transition cursor-pointer whitespace-nowrap"
              >
                <Download className="size-4" />
                <span>Download PNG</span>
              </button>
              {onSaveProcessed && (
                <button
                  type="button"
                  onClick={handleSaveAndSend}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2.5 px-3 text-xs font-semibold text-white hover:bg-blue-500 transition cursor-pointer whitespace-nowrap"
                >
                  <Send className="size-4" />
                  <span>Use in Chat</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
