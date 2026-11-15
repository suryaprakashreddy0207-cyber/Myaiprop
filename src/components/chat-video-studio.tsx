import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Play,
  Pause,
  Download,
  Sparkles,
  Type,
  Sliders,
  Check,
  RotateCcw,
  Film,
  Layers,
  Palette,
  Loader2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ChatVideoStudioProps {
  open: boolean;
  videoSrc: string;
  videoName?: string;
  initialText?: string;
  onClose: () => void;
  onExportProcessed?: (newVideoDataUrl: string, name: string) => void;
}

export function ChatVideoStudio({
  open,
  videoSrc,
  videoName = "video.mp4",
  initialText = "My AI Pro Video",
  onClose,
  onExportProcessed,
}: ChatVideoStudioProps) {
  const [overlayText, setOverlayText] = useState(initialText);
  const [position, setPosition] = useState<"top" | "center" | "bottom">("bottom");
  const [textStyle, setTextStyle] = useState<"subtitle" | "meme" | "modern" | "neon" | "news">("subtitle");
  const [textColor, setTextColor] = useState("#ffffff");
  const [bgColor, setBgColor] = useState("rgba(0, 0, 0, 0.65)");
  const [fontSize, setFontSize] = useState<number>(28);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialText) {
      setOverlayText(initialText);
    }
  }, [initialText]);

  // Synchronize canvas draw loop with video playback
  const drawFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (canvas.width !== video.videoWidth && video.videoWidth > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    if (video.videoWidth > 0 && video.videoHeight > 0) {
      // Draw base video frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Draw custom text overlay if provided
      if (overlayText.trim()) {
        ctx.save();

        const w = canvas.width;
        const h = canvas.height;
        const baseSize = (fontSize / 480) * Math.min(w, h);
        const actualFontSize = Math.max(16, Math.min(120, baseSize));

        let yPos = h * 0.86;
        if (position === "top") yPos = h * 0.16;
        if (position === "center") yPos = h * 0.5;

        // Apply styles
        if (textStyle === "meme") {
          ctx.font = `900 ${actualFontSize * 1.2}px Impact, sans-serif`;
          ctx.textAlign = "center";
          ctx.fillStyle = textColor;
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = actualFontSize * 0.15;
          ctx.strokeText(overlayText.toUpperCase(), w / 2, yPos);
          ctx.fillText(overlayText.toUpperCase(), w / 2, yPos);
        } else if (textStyle === "neon") {
          ctx.font = `bold ${actualFontSize}px "Courier New", monospace`;
          ctx.textAlign = "center";
          ctx.shadowColor = "#38bdf8";
          ctx.shadowBlur = 18;
          ctx.fillStyle = "#38bdf8";
          ctx.fillText(overlayText, w / 2, yPos);
          ctx.shadowBlur = 0;
        } else if (textStyle === "news") {
          // Breaking news bar style
          ctx.fillStyle = "#dc2626";
          ctx.fillRect(0, yPos - actualFontSize * 1.1, w * 0.32, actualFontSize * 1.5);
          ctx.fillStyle = "#ffffff";
          ctx.font = `bold ${actualFontSize * 0.8}px sans-serif`;
          ctx.textAlign = "left";
          ctx.fillText("UPDATE", w * 0.04, yPos - actualFontSize * 0.1);

          ctx.fillStyle = bgColor;
          ctx.fillRect(w * 0.32, yPos - actualFontSize * 1.1, w * 0.68, actualFontSize * 1.5);
          ctx.fillStyle = textColor;
          ctx.font = `500 ${actualFontSize * 0.8}px sans-serif`;
          ctx.fillText(overlayText, w * 0.35, yPos - actualFontSize * 0.1);
        } else {
          // Standard / Cinematic Subtitle
          ctx.font = `bold ${actualFontSize}px Inter, system-ui, sans-serif`;
          ctx.textAlign = "center";
          const metrics = ctx.measureText(overlayText);
          const boxPaddingX = actualFontSize * 0.6;
          const boxPaddingY = actualFontSize * 0.35;

          // Background pill
          ctx.fillStyle = bgColor;
          const boxW = metrics.width + boxPaddingX * 2;
          const boxH = actualFontSize + boxPaddingY * 2;
          const boxX = w / 2 - boxW / 2;
          const boxY = yPos - actualFontSize;

          ctx.beginPath();
          ctx.roundRect(boxX, boxY, boxW, boxH, 12);
          ctx.fill();

          // Subtitle text with subtle shadow
          ctx.shadowColor = "rgba(0,0,0,0.8)";
          ctx.shadowBlur = 6;
          ctx.fillStyle = textColor;
          ctx.fillText(overlayText, w / 2, yPos - actualFontSize * 0.1);
        }

        ctx.restore();
      }
    }

    if (!video.paused && !video.ended) {
      animationFrameRef.current = requestAnimationFrame(drawFrame);
    }
  };

  useEffect(() => {
    drawFrame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overlayText, position, textStyle, textColor, bgColor, fontSize]);

  const handlePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => {
        setIsPlaying(true);
        animationFrameRef.current = requestAnimationFrame(drawFrame);
      });
    } else {
      video.pause();
      setIsPlaying(false);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }
  };

  const handleExport = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    try {
      setIsExporting(true);
      setExportProgress(10);
      toast.info("Burning text into video. Please wait...");

      // Capture stream from canvas
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";

      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 3000000 });
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `edited-${videoName.replace(/\.[^/.]+$/, "")}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        if (onExportProcessed) {
          const reader = new FileReader();
          reader.onloadend = () => {
            if (typeof reader.result === "string") {
              onExportProcessed(reader.result, a.download);
            }
          };
          reader.readAsDataURL(blob);
        }

        setIsExporting(false);
        toast.success("Video exported with text successfully!");
      };

      video.currentTime = 0;
      recorder.start();
      await video.play();
      setIsPlaying(true);

      const checkEnd = () => {
        if (video.ended || video.currentTime >= video.duration - 0.2) {
          recorder.stop();
          video.pause();
          video.removeEventListener("timeupdate", checkEnd);
        } else {
          setExportProgress(Math.floor((video.currentTime / video.duration) * 100));
        }
      };

      video.addEventListener("timeupdate", checkEnd);
    } catch (err: any) {
      console.error(err);
      setIsExporting(false);
      toast.error("Failed to export video: " + (err.message || "Unknown error"));
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-3xl border border-blue-500/30 bg-[#070e22] text-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-blue-900/40 px-6 py-4 bg-[#0a1432]/90">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-md shadow-blue-500/30">
              <Film className="size-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Video Text Studio
                <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-300 border border-cyan-400/30">
                  AI Video Editor
                </span>
              </h2>
              <p className="text-xs text-blue-300/70">
                Overlay custom titles, subtitles, and watermarks directly onto your video
              </p>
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

        {/* Studio Workspace */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden min-h-0">
          {/* Canvas & Player Area */}
          <div className="md:col-span-7 flex flex-col items-center justify-center bg-black/60 p-4 border-r border-blue-900/30">
            <div className="relative max-h-[380px] w-full flex items-center justify-center overflow-hidden rounded-2xl bg-black border border-blue-500/20">
              <video
                ref={videoRef}
                src={videoSrc}
                playsInline
                muted={isMuted}
                onLoadedMetadata={() => {
                  if (videoRef.current) {
                    setDuration(videoRef.current.duration);
                    drawFrame();
                  }
                }}
                onTimeUpdate={() => {
                  if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
                }}
                onEnded={() => setIsPlaying(false)}
                className="hidden"
              />
              <canvas
                ref={canvasRef}
                onClick={handlePlayPause}
                className="max-h-[360px] max-w-full rounded-xl object-contain cursor-pointer shadow-lg"
              />
            </div>

            {/* Video Controls Bar */}
            <div className="mt-3 flex w-full items-center justify-between gap-3 px-2">
              <button
                type="button"
                onClick={handlePlayPause}
                className="flex size-9 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-500 transition cursor-pointer shadow-md"
              >
                {isPlaying ? <Pause className="size-4" /> : <Play className="size-4 fill-current ml-0.5" />}
              </button>

              <div className="flex-1 flex items-center gap-2 text-xs text-blue-300/80">
                <span>{Math.floor(currentTime)}s</span>
                <input
                  type="range"
                  min={0}
                  max={duration || 10}
                  step={0.1}
                  value={currentTime}
                  onChange={(e) => {
                    const t = parseFloat(e.target.value);
                    if (videoRef.current) {
                      videoRef.current.currentTime = t;
                      drawFrame();
                    }
                  }}
                  className="flex-1 accent-blue-500 h-1.5 rounded-lg bg-blue-950/60"
                />
                <span>{Math.floor(duration)}s</span>
              </div>

              <button
                type="button"
                onClick={() => setIsMuted((v) => !v)}
                className="rounded-lg p-2 text-blue-300/70 hover:text-white transition cursor-pointer"
              >
                {isMuted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
              </button>
            </div>
          </div>

          {/* Controls & Customization Sidebar */}
          <div className="md:col-span-5 flex flex-col justify-between p-5 overflow-y-auto space-y-4 bg-[#08122a]">
            <div className="space-y-4">
              {/* Text Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Type className="size-3.5 text-cyan-400" />
                  Text to Add in Video
                </label>
                <textarea
                  value={overlayText}
                  onChange={(e) => setOverlayText(e.target.value)}
                  placeholder="Enter text to overlay on the video..."
                  rows={2}
                  className="w-full rounded-xl border border-blue-500/30 bg-[#060c1d] p-2.5 text-xs text-white placeholder:text-blue-400/40 outline-none focus:border-cyan-400"
                />
              </div>

              {/* Style Presets */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-blue-400" />
                  Text Preset Style
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "subtitle", label: "Subtitle" },
                      { id: "meme", label: "Bold Meme" },
                      { id: "neon", label: "Neon Glow" },
                      { id: "news", label: "News Bar" },
                      { id: "modern", label: "Minimal" },
                    ] as const
                  ).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setTextStyle(s.id)}
                      className={cn(
                        "rounded-xl border py-1.5 px-2 text-[11px] font-semibold transition cursor-pointer text-center",
                        textStyle === s.id
                          ? "bg-blue-600 border-blue-400 text-white shadow-md shadow-blue-500/20"
                          : "bg-blue-950/30 border-blue-900/30 text-blue-300/70 hover:bg-blue-900/40",
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Position */}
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

              {/* Font Size & Colors */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-blue-300/80 font-medium">Font Scale</span>
                  <span className="text-white font-bold">{fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={64}
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 rounded-lg bg-blue-950/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[11px] text-blue-300/70 block mb-1">Text Color</label>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="h-8 w-full rounded-lg bg-transparent border border-blue-500/30 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-blue-300/70 block mb-1">Backdrop Box</label>
                  <select
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-8 w-full rounded-lg bg-[#060c1d] border border-blue-500/30 text-xs text-white px-2 outline-none"
                  >
                    <option value="rgba(0, 0, 0, 0.7)">Dark Pill</option>
                    <option value="rgba(37, 99, 235, 0.7)">Blue Banner</option>
                    <option value="rgba(0, 0, 0, 0)">Transparent</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Export Action */}
            <div className="pt-3 border-t border-blue-900/40">
              <button
                type="button"
                onClick={handleExport}
                disabled={isExporting}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/30 hover:from-cyan-400 hover:to-blue-500 active:scale-95 transition cursor-pointer disabled:opacity-50"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Rendering Video ({exportProgress}%)…</span>
                  </>
                ) : (
                  <>
                    <Download className="size-4" />
                    <span>Burn Text & Export Video</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
