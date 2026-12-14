import { useRef, useState, type PointerEvent } from "react";
import {
  AppWindow,
  Brush,
  Check,
  CheckCircle2,
  Code,
  Copy,
  Download,
  ExternalLink,
  Footprints,
  Globe,
  ListTodo,
  MapPin,
  MessageSquare,
  Palette,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { CoworkAction } from "@/lib/cowork.functions";
import { addMayaTask } from "@/lib/maya-task-store";

interface MayaTaskActionCardProps {
  action: CoworkAction;
  onConfirmWalkAndLaunch?: (act: CoworkAction) => void;
  onConfirmInstall?: (act: CoworkAction) => void;
  onConfirmDownload?: (act: CoworkAction) => void;
  onOpenCode?: (payload: { title: string; content: string; language: string; mode: "code" | "script" | "prompt" }) => void;
  onSendPrompt?: (prompt: string) => void;
}

export function MayaTaskActionCard({
  action,
  onConfirmWalkAndLaunch,
  onConfirmInstall,
  onConfirmDownload,
  onOpenCode,
  onSendPrompt,
}: MayaTaskActionCardProps) {
  const [confirmState, setConfirmState] = useState<"pending" | "confirmed" | "cancelled">(
    action.requiresConfirmation === false ? "confirmed" : "pending",
  );
  const [brushMode, setBrushMode] = useState(false);
  const [brushColor, setBrushColor] = useState(action.paintingDetails?.palette?.[1] || "#38bdf8");
  const [brushSize, setBrushSize] = useState(6);
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  if (action.type === "suggestion") return null;

  const paint = action.paintingDetails;
  const dl = action.downloadDetails;
  const inst = action.installDetails;
  const snippet = action.codeSnippet;
  const targetUrl = action.appUrl || action.mapUrl || action.messagingDetails?.directSendUrl || "";

  const triggerDownload = () => {
    if (dl?.content) {
      const blob = new Blob([dl.content], { type: dl.mimeType || "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = dl.filename || "maya-task-download.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`Downloaded ${dl.filename}`);
      return;
    }
    if (dl?.sourceUrl) {
      const a = document.createElement("a");
      a.href = dl.sourceUrl;
      a.download = dl.filename || "download";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success(`Started download for ${dl.filename || dl.sourceUrl}`);
      return;
    }
    if (snippet?.code) {
      const blob = new Blob([snippet.code], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = snippet.filename || "script.py";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`Downloaded ${snippet.filename || "code file"}`);
    }
  };

  const handleConfirm = () => {
    setConfirmState("confirmed");
    addMayaTask({
      title: action.title,
      description: action.description,
      status: "completed",
      listName: action.taskDetails?.listName || "MyGen Task",
      action,
    });

    if (action.type === "install_app") {
      if (onConfirmInstall) {
        onConfirmInstall(action);
      } else {
        toast.success(`Confirmed app install for ${inst?.appName || action.app || "MyGen"}`);
      }
      return;
    }

    if (action.type === "download_file") {
      if (onConfirmDownload) {
        onConfirmDownload(action);
      } else {
        triggerDownload();
      }
      return;
    }

    if (action.type === "code_execution" && snippet?.code) {
      if (onOpenCode) {
        onOpenCode({
          title: snippet.filename || action.title,
          content: snippet.code,
          language: snippet.language || "python",
          mode: "code",
        });
      }
      return;
    }

    if (action.type === "painting") {
      setBrushMode(true);
      toast.success("MyGen Task canvas unlocked — paint or export anytime!");
      return;
    }

    if (action.type === "task_item") {
      toast.success(`Added "${action.taskDetails?.title || action.title}" to MyGen Tasks!`);
      return;
    }

    if (onConfirmWalkAndLaunch && (targetUrl || action.app)) {
      onConfirmWalkAndLaunch(action);
    } else if (targetUrl) {
      const a = document.createElement("a");
      a.href = targetUrl;
      a.target = targetUrl.startsWith("/") ? "_self" : "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleCancel = () => {
    setConfirmState("cancelled");
    addMayaTask({
      title: action.title,
      description: action.description,
      status: "cancelled",
      listName: "MyGen Task",
    });
    toast.info(`Cancelled "${action.title}"`);
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!brushMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !brushMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleExportPng = () => {
    if (!paint) return;
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = 800;
    exportCanvas.height = 500;
    const ectx = exportCanvas.getContext("2d");
    if (!ectx) return;
    const img = new Image();
    const svgBlob = new Blob([paint.svgContent], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      ectx.drawImage(img, 0, 0, 800, 500);
      if (canvasRef.current) {
        ectx.drawImage(canvasRef.current, 0, 0, 800, 500);
      }
      URL.revokeObjectURL(url);
      const a = document.createElement("a");
      a.href = exportCanvas.toDataURL("image/png");
      a.download = `${paint.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("Saved painting as PNG!");
    };
    img.src = url;
  };

  const iconNode =
    action.type === "install_app" ? (
      <Smartphone className="size-4" />
    ) : action.type === "download_file" ? (
      <Download className="size-4" />
    ) : action.type === "browser_nav" ? (
      <Globe className="size-4" />
    ) : action.type === "app_launcher" ? (
      <Footprints className="size-4" />
    ) : action.type === "map_location" ? (
      <MapPin className="size-4" />
    ) : action.type === "code_execution" ? (
      <Code className="size-4" />
    ) : action.type === "painting" ? (
      <Palette className="size-4" />
    ) : action.type === "messaging" ? (
      <MessageSquare className="size-4" />
    ) : action.type === "task_item" ? (
      <ListTodo className="size-4" />
    ) : (
      <AppWindow className="size-4" />
    );

  const primaryConfirmLabel =
    action.type === "install_app"
      ? `Confirm & Install ${inst?.appName || action.app || "App"}`
      : action.type === "download_file"
        ? `Confirm & Download ${dl?.filename || "File"}`
        : action.type === "app_launcher" || action.type === "browser_nav"
          ? `Confirm Walk & Open ${action.app || "App"}`
          : action.type === "code_execution"
            ? `Confirm & Open ${snippet?.language?.toUpperCase() || "Code"}`
            : action.type === "painting"
              ? "Confirm & Paint Canvas"
              : action.type === "task_item"
                ? "Confirm & Save to MyGen Tasks"
                : "Confirm & Execute";

  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-2.5 rounded-2xl border bg-[#0c1938] p-3.5 text-xs shadow-md transition",
        action.type === "painting" && "sm:col-span-2",
        confirmState === "confirmed"
          ? "border-emerald-500/45"
          : confirmState === "cancelled"
            ? "border-slate-700/60 opacity-65"
            : "border-cyan-500/40",
      )}
    >
      {/* Top Header */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-blue-600/25 border border-blue-500/35 text-cyan-300">
            {iconNode}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h4 className="truncate font-semibold text-white">{action.title}</h4>
              {confirmState === "pending" && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 border border-amber-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-200">
                  <ShieldCheck className="size-2.5" />
                  Confirm Required
                </span>
              )}
              {confirmState === "confirmed" && (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-300">
                  <CheckCircle2 className="size-2.5" />
                  Confirmed
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[11px] text-blue-200/80 leading-relaxed">
              {action.confirmationPrompt && confirmState === "pending"
                ? action.confirmationPrompt
                : action.description}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Painting Canvas Preview */}
      {paint && (
        <div className="space-y-2">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-blue-500/30 bg-[#050b19] select-none">
            <div
              className="size-full pointer-events-none [&>svg]:size-full [&>svg]:object-cover"
              dangerouslySetInnerHTML={{ __html: paint.svgContent }}
            />
            <canvas
              ref={canvasRef}
              width={800}
              height={500}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={() => setIsDrawing(false)}
              onPointerLeave={() => setIsDrawing(false)}
              className={cn(
                "absolute inset-0 size-full touch-none",
                brushMode ? "cursor-crosshair pointer-events-auto z-20" : "pointer-events-none z-10",
              )}
            />
            {brushMode && (
              <div className="absolute left-2.5 top-2.5 z-30 rounded-lg bg-[#070e20]/90 border border-cyan-400/40 px-2.5 py-1 text-[10px] font-semibold text-cyan-200">
                Brush Active — drag to paint directly
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {paint.palette.slice(0, 5).map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => {
                    setBrushColor(col);
                    setBrushMode(true);
                  }}
                  style={{ backgroundColor: col }}
                  className={cn(
                    "size-5 rounded-md border border-white/30 transition hover:scale-110 cursor-pointer",
                    brushColor === col && brushMode && "ring-2 ring-white",
                  )}
                  title={`Paint with ${col}`}
                />
              ))}
              <button
                type="button"
                onClick={() => setBrushMode((v) => !v)}
                className={cn(
                  "flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition cursor-pointer",
                  brushMode
                    ? "bg-amber-500 text-slate-950 border-amber-400"
                    : "bg-[#070e20] border-blue-500/30 text-blue-200 hover:text-white",
                )}
              >
                <Brush className="size-3" />
                <span>{brushMode ? "Drawing" : "Draw"}</span>
              </button>
              {brushMode && (
                <input
                  type="range"
                  min={2}
                  max={24}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-16 accent-cyan-400"
                  title="Brush size"
                />
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleExportPng}
                className="flex items-center gap-1 rounded-lg border border-blue-500/30 bg-[#070e20] px-2.5 py-1 text-[11px] font-semibold text-blue-100 hover:text-white transition cursor-pointer"
              >
                <Download className="size-3" />
                <span>Export PNG</span>
              </button>
              {onSendPrompt && (
                <button
                  type="button"
                  onClick={() => onSendPrompt(`Paint "${paint.title}" with vibrant detail and new lighting`)}
                  className="flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-2.5 py-1 text-[11px] font-semibold text-white transition cursor-pointer"
                >
                  <Sparkles className="size-3" />
                  <span>Repaint</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Code Snippet Preview (Python / JS / HTML) */}
      {snippet?.code && (
        <div className="rounded-xl border border-blue-500/25 bg-[#070e20] overflow-hidden">
          <div className="flex items-center justify-between border-b border-blue-500/20 px-2.5 py-1 text-[10px] font-mono text-cyan-300">
            <span>{snippet.filename} ({snippet.language})</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(snippet.code);
                toast.success("Copied code!");
              }}
              className="flex items-center gap-1 text-blue-200 hover:text-white cursor-pointer"
            >
              <Copy className="size-3" />
              <span>Copy</span>
            </button>
          </div>
          <pre className="max-h-32 overflow-auto p-2.5 text-[11px] font-mono text-blue-100 leading-relaxed">
            <code>{snippet.code}</code>
          </pre>
        </div>
      )}

      {/* Download File Info */}
      {dl && (
        <div className="flex items-center justify-between rounded-xl border border-blue-500/25 bg-[#070e20] px-3 py-2 text-[11px]">
          <span className="font-mono text-cyan-300 truncate">{dl.filename}</span>
          <span className="text-blue-300/70 shrink-0 ml-2">{dl.mimeType}</span>
        </div>
      )}

      {/* Confirmation Gate OR Executed Actions */}
      {confirmState === "pending" ? (
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:brightness-110 px-3 py-2 text-[11px] font-bold text-white shadow-md transition cursor-pointer"
          >
            <Check className="size-3.5" />
            <span className="truncate">{primaryConfirmLabel}</span>
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="flex items-center justify-center gap-1 rounded-xl border border-red-500/35 bg-red-500/10 hover:bg-red-500/20 px-2.5 py-2 text-[11px] font-semibold text-red-200 transition cursor-pointer"
            title="Cancel action"
          >
            <X className="size-3.5" />
            <span>Cancel</span>
          </button>
        </div>
      ) : confirmState === "cancelled" ? (
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
          <span>Cancelled by user</span>
          <button
            type="button"
            onClick={() => setConfirmState("pending")}
            className="text-cyan-400 hover:underline cursor-pointer"
          >
            Review Again
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {action.type === "download_file" && (
            <button
              type="button"
              onClick={triggerDownload}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer"
            >
              <Download className="size-3.5" />
              <span>Download {dl?.filename}</span>
            </button>
          )}
          {action.type === "install_app" && (
            <button
              type="button"
              onClick={() => onConfirmInstall?.(action)}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer"
            >
              <Smartphone className="size-3.5" />
              <span>Run Installer Again</span>
            </button>
          )}
          {snippet?.code && (
            <>
              <button
                type="button"
                onClick={() =>
                  onOpenCode?.({
                    title: snippet.filename || "MyGen Task Code",
                    content: snippet.code,
                    language: snippet.language || "python",
                    mode: "code",
                  })
                }
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer"
              >
                <Play className="size-3" />
                <span>Open &amp; Run Code</span>
              </button>
              <button
                type="button"
                onClick={triggerDownload}
                className="rounded-xl border border-blue-500/30 bg-[#070e20] px-2.5 py-1.5 text-[11px] text-blue-200 hover:text-white cursor-pointer"
                title="Download file"
              >
                <Download className="size-3.5" />
              </button>
            </>
          )}
          {targetUrl && !snippet?.code && action.type !== "download_file" && action.type !== "install_app" && (
            <button
              type="button"
              onClick={() => onConfirmWalkAndLaunch?.(action)}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer"
            >
              <ExternalLink className="size-3.5" />
              <span>Walk &amp; Open {action.app || "App"}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
