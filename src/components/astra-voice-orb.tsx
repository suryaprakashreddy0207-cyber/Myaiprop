import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type AstraVoiceOrbProps = {
  /** Ref holding live normalized audio amplitude (0..1) */
  audioLevelRef: React.MutableRefObject<number>;
  /** True when mic is muted / orb is paused */
  paused?: boolean;
  /** True when assistant is actively speaking or thinking (adds gentle organic pulse even without mic) */
  activePulse?: boolean;
  /** Canvas container size classes (defaults to compact orb) */
  className?: string;
  /** Click / tap handler (e.g. pause/resume or interrupt speech) */
  onTap?: () => void;
  /** Aria label for accessibility */
  ariaLabel?: string;
  /** Override dot radius multiplier for tiny icons */
  dotScale?: number;
};

// Exact gradient stops from the user-provided Astra voice orb (voice-orbs.html)
const ASTRA_STOPS: ReadonlyArray<readonly [number, number, number]> = [
  [142, 79, 160],  // Purple
  [244, 182, 210], // Light pink
  [169, 155, 214], // Lavender
  [127, 155, 200], // Soft blue
  [142, 79, 160],  // Purple loop
];

const ASTRA_SHADES: string[] = Array.from({ length: 64 }, (_, i) => {
  const u = (i / 64) * 4;
  const k = Math.min(3, Math.floor(u));
  const f = u - k;
  const rgb = ASTRA_STOPS[k].map((v, j) => Math.round(v + (ASTRA_STOPS[k + 1][j] - v) * f));
  return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
});

type OrbDot = {
  r: number;
  a: number;
  x?: number;
  y?: number;
};

/**
 * Interactive 1100-dot golden-angle Astra voice orb.
 * Reacts smoothly to live microphone amplitude, speaking pulse, and pointer/touch repulsion.
 */
export function AstraVoiceOrb({
  audioLevelRef,
  paused = false,
  activePulse = false,
  className,
  onTap,
  ariaLabel = "Voice orb. Tap to pause or resume listening.",
  dotScale = 1,
}: AstraVoiceOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  const activePulseRef = useRef(activePulse);
  const onTapRef = useRef(onTap);
  const dotScaleRef = useRef(dotScale);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    activePulseRef.current = activePulse;
  }, [activePulse]);

  useEffect(() => {
    onTapRef.current = onTap;
  }, [onTap]);

  useEffect(() => {
    dotScaleRef.current = dotScale;
  }, [dotScale]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const N = 1100;
    const dots: OrbDot[] = Array.from({ length: N }, (_, i) => ({
      r: Math.sqrt((i + 0.5) / N),
      a: i * 2.39996,
    }));

    let W = 0;
    let H = 0;
    let level = 0;
    let touch: { x: number; y: number } | null = null;
    let start: { x: number; y: number } | null = null;
    let moved = 0;
    let rafId = 0;

    const getPos = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      return { x: e.clientX - b.left, y: e.clientY - b.top };
    };

    const handlePointerDown = (e: PointerEvent) => {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
      start = touch = getPos(e);
      moved = 0;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!touch || !start) return;
      touch = getPos(e);
      moved = Math.max(moved, Math.hypot(touch.x - start.x, touch.y - start.y));
    };

    const handlePointerUp = () => {
      if (touch && moved < 10 && onTapRef.current) {
        onTapRef.current();
      }
      touch = null;
      start = null;
    };

    const handlePointerCancel = () => {
      touch = null;
      start = null;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "Enter" || e.key === " ") && onTapRef.current) {
        e.preventDefault();
        onTapRef.current();
      }
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerCancel);
    canvas.addEventListener("keydown", handleKeyDown);

    const drawFrame = (now: number) => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw > 0 && ch > 0 && (cw !== W || ch !== H)) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = cw;
        H = ch;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      if (W <= 0 || H <= 0) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const isPaused = pausedRef.current;
      const rawMic = Math.min(1, Math.max(0, audioLevelRef.current));
      const idleWave = 0.2 + 0.8 * Math.abs(Math.sin(now * 0.0063) * Math.sin(now * 0.0027 + 1));
      const targetLevel = isPaused
        ? 0
        : rawMic > 0.04
          ? Math.max(rawMic, activePulseRef.current ? idleWave * 0.55 : 0)
          : activePulseRef.current
            ? idleWave * 0.85
            : idleWave * 0.35;

      level += (targetLevel - level) * 0.25;

      const minDim = Math.min(W, H);
      // Fill nicely in both hero mode and compact pill-bar mode
      const R = minDim * (minDim < 72 ? 0.48 : 0.43);
      const move = isPaused || prefersReducedMotion ? 0 : 1;
      const ds = dotScaleRef.current;

      ctx.clearRect(0, 0, W, H);

      const cx = W / 2;
      const cy = H / 2;

      for (let i = 0; i < N; i++) {
        const d = dots[i];
        const a = d.a + now * 0.0004 * move;
        const k =
          d.r *
          (0.8 +
            level * 0.22 +
            move *
              0.08 *
              (0.3 + level) *
              d.r *
              (Math.sin(a * 4 + now * 0.007) + Math.sin(a * 7 - now * 0.009))) *
          R;

        const tx = cx + Math.cos(a) * k;
        const ty =
          cy +
          Math.sin(a) * k +
          Math.sin(Math.cos(a) * d.r * 7 + now * 0.011) * R * 0.12 * level * (1 - d.r * d.r);

        if (d.x === undefined || d.y === undefined) {
          d.x = tx;
          d.y = ty;
        }
        d.x += (tx - d.x) * 0.22;
        d.y += (ty - d.y) * 0.22;

        if (touch && minDim >= 72) {
          const dx = d.x - touch.x;
          const dy = d.y - touch.y;
          const q = Math.hypot(dx, dy) || 1;
          const repulseRadius = Math.min(90, minDim * 0.35);
          if (q < repulseRadius) {
            const f = ((repulseRadius - q) / repulseRadius) * 16;
            d.x += (dx / q) * f;
            d.y += (dy / q) * f;
          }
        }

        const wash =
          ((d.x - cx) / R) * 0.22 +
          ((d.y - cy) / R) * 0.16 +
          Math.sin(d.r * 4 - now * 0.001) * 0.12 +
          now * 0.00006;

        ctx.fillStyle = ASTRA_SHADES[Math.floor((((wash % 1) + 1) % 1) * 64)];
        ctx.beginPath();
        const dotR = Math.max(0.45, R * (0.0062 + (i % 4) * 0.0014 + level * 0.0022) * ds);
        ctx.arc(d.x, d.y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", handlePointerCancel);
      canvas.removeEventListener("keydown", handleKeyDown);
    };
  }, [audioLevelRef]);

  return (
    <canvas
      ref={canvasRef}
      tabIndex={onTap ? 0 : -1}
      role={onTap ? "button" : "img"}
      aria-label={ariaLabel}
      className={cn(
        "block select-none touch-none outline-none focus-visible:ring-2 focus-visible:ring-[#a99bd6]/60 focus-visible:rounded-full",
        onTap && "cursor-pointer",
        className,
      )}
    />
  );
}
