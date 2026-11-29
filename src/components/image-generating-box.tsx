import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageGeneratingBoxProps {
  prompt?: string;
  aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3" | "3:4";
  isEdit?: boolean;
  className?: string;
}

interface DotParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: number;
  alpha: number;
  phase: number;
}

export function ImageGeneratingBox({
  prompt,
  aspectRatio = "1:1",
  isEdit = false,
  className,
}: ImageGeneratingBoxProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [percent, setPercent] = useState(4);

  // Smooth, realistic completion percentage progression inside 0–99% while server generates image
  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsedSec = (Date.now() - start) / 1000;
      // Exponential ease toward 98% over ~22s so user always sees smooth upward progress
      const raw = 4 + 94 * (1 - Math.exp(-elapsedSec / 6.5));
      setPercent(Math.min(98, Math.max(4, Math.round(raw))));
    }, 180);

    return () => clearInterval(timer);
  }, []);

  // High-DPI moving dots animation inside the image box
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let animFrame = 0;
    let width = canvas.clientWidth || 360;
    let height = canvas.clientHeight || 360;

    const resize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 360;
      height = canvas.clientHeight || 360;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const DOT_COUNT = 68;
    const hues = [195, 212, 225, 255, 175];
    const dots: DotParticle[] = Array.from({ length: DOT_COUNT }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 1.45,
      vy: (Math.random() - 0.5) * 1.45,
      radius: 1.8 + (i % 4) * 0.85,
      hue: hues[i % hues.length],
      alpha: 0.45 + (i % 5) * 0.11,
      phase: (i * Math.PI * 2) / DOT_COUNT,
    }));

    let tick = 0;

    const drawFrame = () => {
      tick += 0.025;
      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric backdrop inside box
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        12,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.65,
      );
      grad.addColorStop(0, "rgba(37, 99, 235, 0.22)");
      grad.addColorStop(0.55, "rgba(15, 23, 42, 0.65)");
      grad.addColorStop(1, "rgba(7, 14, 32, 0.96)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Move all dots smoothly across the box and bounce softly off box edges
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        if (!prefersReducedMotion) {
          d.x += d.vx + Math.cos(tick + d.phase) * 0.45;
          d.y += d.vy + Math.sin(tick * 1.15 + d.phase) * 0.45;

          if (d.x < d.radius + 6) {
            d.x = d.radius + 6;
            d.vx = Math.abs(d.vx);
          } else if (d.x > width - d.radius - 6) {
            d.x = width - d.radius - 6;
            d.vx = -Math.abs(d.vx);
          }
          if (d.y < d.radius + 6) {
            d.y = d.radius + 6;
            d.vy = Math.abs(d.vy);
          } else if (d.y > height - d.radius - 6) {
            d.y = height - d.radius - 6;
            d.vy = -Math.abs(d.vy);
          }
        }
      }

      // Connect nearby moving dots into a subtle neural constellation mesh
      ctx.lineWidth = 0.85;
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 4600) {
            const lineAlpha = (1 - distSq / 4600) * 0.26;
            ctx.strokeStyle = `rgba(96, 165, 250, ${lineAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Render glowing dots inside the box
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const pulse = 0.78 + 0.22 * Math.sin(tick * 2.1 + d.phase);
        ctx.fillStyle = `hsla(${d.hue}, 92%, 72%, ${(d.alpha * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius * (0.9 + pulse * 0.2), 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animFrame = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener("resize", resize);
      if (animFrame) cancelAnimationFrame(animFrame);
    };
  }, []);

  const aspectClass =
    aspectRatio === "16:9"
      ? "aspect-video"
      : aspectRatio === "9:16"
        ? "aspect-[9/14] max-h-[380px]"
        : aspectRatio === "4:3"
          ? "aspect-[4/3]"
          : aspectRatio === "3:4"
            ? "aspect-[3/4] max-h-[380px]"
            : "aspect-square max-h-[340px]";

  const cleanPrompt = (prompt || "").trim();

  return (
    <div
      className={cn(
        "w-full max-w-md overflow-hidden rounded-2xl border border-blue-500/35 bg-[#0a1530] shadow-xl shadow-blue-950/50",
        className,
      )}
    >
      {/* Top Header: Generating up */}
      <div className="flex items-center justify-between border-b border-blue-500/20 px-4 py-2.5 bg-[#081226]">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-cyan-400 animate-pulse" />
          <span className="text-sm font-semibold tracking-tight text-white">
            {isEdit ? "Generating up edit" : "Generating up"}
          </span>
        </div>
        <span className="text-[11px] font-medium text-blue-300/80">
          My AI Image
        </span>
      </div>

      {/* Center Image Box with Moving Dots Animation */}
      <div className={cn("relative w-full overflow-hidden bg-[#070e20]", aspectClass)}>
        <canvas
          ref={canvasRef}
          className="block size-full"
          aria-label="Generating image particle animation"
        />

        {cleanPrompt && (
          <div className="pointer-events-none absolute inset-x-4 bottom-3 rounded-xl bg-[#070e20]/75 border border-blue-500/25 px-3 py-1.5 backdrop-blur-sm">
            <p className="truncate text-[11px] text-blue-100/90">
              {cleanPrompt}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Footer: Live Completion Percentage */}
      <div className="border-t border-blue-500/20 bg-[#081226] px-4 py-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-blue-200/90">
            Rendering image canvas
          </span>
          <span className="font-mono font-bold text-cyan-300 tabular-nums">
            {percent}% completed
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-blue-950/90 border border-blue-500/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-400 transition-[width] duration-300 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
