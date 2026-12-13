import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/utils";

const INLINE_RUNNER_BEST_KEY = "myaipro_inline_runner_best_v1";

type RunnerGameState = "IDLE_READY" | "PLAYING" | "GAME_OVER";

interface Obstacle {
  x: number;
  w: number;
  h: number;
  kind: "pillar" | "double" | "tall";
}

interface Cloud {
  x: number;
  y: number;
  w: number;
  speed: number;
}

/**
 * Circular gamepad controller icon button matching Screenshot_20261210-190636.
 */
export function ControllerGameButton({
  active = false,
  onClick,
  className,
  title = "Play mini-game while AI is working",
}: {
  active?: boolean;
  onClick: () => void;
  className?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={title}
      aria-pressed={active}
      title={title}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-full border transition active:scale-95 cursor-pointer shrink-0",
        active
          ? "border-white/35 bg-white/15 text-white shadow-sm"
          : "border-white/15 bg-white/[0.07] text-neutral-300 hover:bg-white/[0.14] hover:text-white",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="size-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6.5 9.5H17.5C19.7 9.5 21 11.1 21 13.4C21 15.8 19.5 17.5 17.7 17.5C16.5 17.5 15.8 16.8 15 16C14.5 15.5 14 15.3 13.3 15.3H10.7C10 15.3 9.5 15.5 9 16C8.2 16.8 7.5 17.5 6.3 17.5C4.5 17.5 3 15.8 3 13.4C3 11.1 4.3 9.5 6.5 9.5Z" />
        <path d="M7.5 12.2V14.6M6.3 13.4H8.7" />
        <circle cx="15.8" cy="12.6" r="0.8" fill="currentColor" stroke="none" />
        <circle cx="17.8" cy="14" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    </button>
  );
}

/**
 * Compact inline Dino-style runner mini-game card triggered when clicking
 * the controller button while AI is working / building.
 */
export function InlineWaitRunnerGame({
  open,
  onClose,
  isWorking,
  statusText = "Building your app…",
  actionButtonLabel,
  onActionButtonClick,
  className,
}: {
  open: boolean;
  onClose: () => void;
  isWorking: boolean;
  statusText?: string;
  actionButtonLabel?: string;
  onActionButtonClick?: () => void;
  className?: string;
}) {
  const [gameState, setGameState] = useState<RunnerGameState>("IDLE_READY");
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(INLINE_RUNNER_BEST_KEY) || "0");
      return Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [muted, setMuted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);
  const stateRef = useRef<RunnerGameState>("IDLE_READY");

  const LOGICAL_W = 540;
  const LOGICAL_H = 148;
  const GROUND_Y = 124;

  const simRef = useRef({
    dinoX: 52,
    dinoY: GROUND_Y,
    dinoVy: 0,
    dinoH: 28,
    dinoW: 26,
    onGround: true,
    legPhase: 0,
    speed: 225,
    distance: 0,
    lastMilestone: 0,
    spawnTimer: 0.75,
    groundOffset: 0,
    obstacles: [] as Obstacle[],
    clouds: [
      { x: 130, y: 36, w: 38, speed: 24 },
      { x: 310, y: 24, w: 46, speed: 18 },
      { x: 465, y: 42, w: 34, speed: 28 },
    ] as Cloud[],
  });

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);

  const closeAudio = useCallback(() => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  }, []);

  const playTone = useCallback(
    (freq: number, duration = 0.08, type: OscillatorType = "triangle", vol = 0.07) => {
      if (mutedRef.current || typeof window === "undefined") return;
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
          audioCtxRef.current = new Ctx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          void ctx.resume();
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        // ignore audio errors
      }
    },
    [],
  );

  const resetRun = useCallback(() => {
    const sim = simRef.current;
    sim.dinoY = GROUND_Y;
    sim.dinoVy = 0;
    sim.onGround = true;
    sim.speed = 228;
    sim.distance = 0;
    sim.lastMilestone = 0;
    sim.spawnTimer = 0.7;
    sim.obstacles = [];
    setScore(0);
  }, []);

  const triggerJumpOrStart = useCallback(() => {
    const sim = simRef.current;
    if (stateRef.current === "IDLE_READY") {
      resetRun();
      stateRef.current = "PLAYING";
      setGameState("PLAYING");
      sim.dinoVy = -450;
      sim.onGround = false;
      playTone(540, 0.08, "triangle", 0.08);
      return;
    }

    if (stateRef.current === "GAME_OVER") {
      resetRun();
      stateRef.current = "PLAYING";
      setGameState("PLAYING");
      sim.dinoVy = -450;
      sim.onGround = false;
      playTone(540, 0.08, "triangle", 0.08);
      return;
    }

    if (stateRef.current === "PLAYING" && sim.onGround) {
      sim.dinoVy = -455;
      sim.onGround = false;
      playTone(580, 0.08, "triangle", 0.07);
    }
  }, [playTone, resetRun]);

  useEffect(() => {
    if (!open) {
      closeAudio();
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "TEXTAREA" ||
          target.tagName === "INPUT" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        onClose();
        return;
      }

      if (isTyping) return;

      if (e.key === " " || e.key === "ArrowUp") {
        e.preventDefault();
        triggerJumpOrStart();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, closeAudio, triggerJumpOrStart]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;

    let rafId = 0;
    let lastTime = performance.now();

    const drawDragonSprite = (
      x: number,
      bottomY: number,
      onGround: boolean,
      legPhase: number,
      crashed: boolean,
    ) => {
      ctx.save();
      ctx.translate(x, bottomY);

      // Tail
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(-4, -10);
      ctx.lineTo(-12, -16);
      ctx.lineTo(-2, -16);
      ctx.closePath();
      ctx.fill();

      // Rainbow dorsal spikes
      const spikes = ["#f43f5e", "#f59e0b", "#10b981", "#38bdf8"];
      spikes.forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.roundRect(1 + idx * 3.5, -26 + idx * 1.2, 3, 4, 1);
        ctx.fill();
      });

      // Body (bright cyan-blue gradient feel)
      const bodyGrad = ctx.createLinearGradient(0, -26, 20, -4);
      bodyGrad.addColorStop(0, "#38bdf8");
      bodyGrad.addColorStop(0.55, "#2563eb");
      bodyGrad.addColorStop(1, "#a855f7");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(0, -23, 18, 17, 6);
      ctx.fill();

      // Belly accent
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.roundRect(6, -17, 10, 9, 4);
      ctx.fill();

      // Head
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.roundRect(10, -29, 15, 13, 5);
      ctx.fill();

      // Snout highlight
      ctx.fillStyle = "#34d399";
      ctx.beginPath();
      ctx.roundRect(19, -24, 6, 6, 2.5);
      ctx.fill();

      // Eye
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(19, -24.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crashed ? "#ef4444" : "#0f172a";
      ctx.beginPath();
      ctx.arc(19.6, -24.5, 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Small wing
      const wingLift = onGround ? 0 : -2.5;
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.ellipse(6, -16 + wingLift, 4.5, 2.8, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Running legs
      ctx.fillStyle = "#60a5fa";
      const stride = onGround ? Math.sin(legPhase) * 3.2 : 1.8;
      ctx.fillRect(4 + stride, -6, 3.5, 6);
      ctx.fillRect(12 - stride, -6, 3.5, 6);

      ctx.restore();
    };

    const drawCloud = (c: Cloud) => {
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, c.w, 8, 4);
      ctx.roundRect(c.x + c.w * 0.22, c.y - 5, c.w * 0.56, 7, 3.5);
      ctx.fill();
      ctx.restore();
    };

    const step = (dt: number) => {
      const sim = simRef.current;

      // Ambient clouds drift softly even when idle
      for (const c of sim.clouds) {
        c.x -= (stateRef.current === "PLAYING" ? c.speed + sim.speed * 0.08 : c.speed * 0.45) * dt;
        if (c.x + c.w < -10) {
          c.x = LOGICAL_W + 20 + Math.random() * 60;
          c.y = 20 + Math.random() * 36;
        }
      }

      if (stateRef.current !== "PLAYING") return;

      sim.speed = Math.min(430, sim.speed + 8.5 * dt);
      sim.distance += sim.speed * dt;
      sim.groundOffset = (sim.groundOffset + sim.speed * dt) % 24;
      sim.legPhase += dt * 18;

      const nextScore = Math.floor(sim.distance / 14);
      setScore(nextScore);

      const milestone = Math.floor(nextScore / 100);
      if (milestone > sim.lastMilestone && nextScore > 0) {
        sim.lastMilestone = milestone;
        playTone(784, 0.1, "sine", 0.07);
      }

      if (nextScore > 0) {
        setBestScore((prev) => {
          if (nextScore > prev) {
            try {
              localStorage.setItem(INLINE_RUNNER_BEST_KEY, String(nextScore));
            } catch {
              // ignore
            }
            return nextScore;
          }
          return prev;
        });
      }

      // Physics
      sim.dinoVy += 1380 * dt;
      sim.dinoY += sim.dinoVy * dt;
      if (sim.dinoY >= GROUND_Y) {
        sim.dinoY = GROUND_Y;
        sim.dinoVy = 0;
        sim.onGround = true;
      }

      // Obstacles spawn
      sim.spawnTimer -= dt;
      if (sim.spawnTimer <= 0) {
        const roll = Math.random();
        const kind: Obstacle["kind"] = roll < 0.55 ? "pillar" : roll < 0.85 ? "tall" : "double";
        const w = kind === "double" ? 22 : 12;
        const h = kind === "tall" ? 31 : 22;
        sim.obstacles.push({
          x: LOGICAL_W + 20,
          w,
          h,
          kind,
        });
        const minGap = Math.max(0.68, 1.32 - (sim.speed - 225) * 0.0022);
        sim.spawnTimer = minGap + Math.random() * 0.65;
      }

      // Move & collide obstacles
      const dinoBox = {
        x: sim.dinoX + 4,
        y: sim.dinoY - sim.dinoH + 4,
        w: sim.dinoW - 8,
        h: sim.dinoH - 5,
      };

      for (let i = sim.obstacles.length - 1; i >= 0; i--) {
        const ob = sim.obstacles[i];
        ob.x -= sim.speed * dt;
        if (ob.x + ob.w < -20) {
          sim.obstacles.splice(i, 1);
          continue;
        }
        const obBox = {
          x: ob.x + 1,
          y: GROUND_Y - ob.h + 2,
          w: ob.w - 2,
          h: ob.h - 2,
        };
        const hit =
          dinoBox.x < obBox.x + obBox.w &&
          dinoBox.x + dinoBox.w > obBox.x &&
          dinoBox.y < obBox.y + obBox.h &&
          dinoBox.y + dinoBox.h > obBox.y;
        if (hit) {
          stateRef.current = "GAME_OVER";
          setGameState("GAME_OVER");
          playTone(175, 0.18, "sawtooth", 0.08);
          break;
        }
      }
    };

    const render = () => {
      const sim = simRef.current;
      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = "#18181b";
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Clouds
      for (const c of sim.clouds) {
        drawCloud(c);
      }

      // Horizon ground line & pebbles
      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(12, GROUND_Y);
      ctx.lineTo(LOGICAL_W - 12, GROUND_Y);
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      for (let gx = 16 - sim.groundOffset; gx < LOGICAL_W - 14; gx += 24) {
        if (gx >= 12) {
          ctx.fillRect(gx, GROUND_Y + 5, 5, 1.5);
          ctx.fillRect(gx + 11, GROUND_Y + 9, 3, 1.5);
        }
      }

      // Obstacles
      for (const ob of sim.obstacles) {
        ctx.fillStyle = "#e4e4e7";
        if (ob.kind === "double") {
          ctx.beginPath();
          ctx.roundRect(ob.x, GROUND_Y - ob.h, 9, ob.h, 2.5);
          ctx.roundRect(ob.x + 12, GROUND_Y - (ob.h - 4), 9, ob.h - 4, 2.5);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.roundRect(ob.x, GROUND_Y - ob.h, ob.w, ob.h, 3);
          ctx.fill();
          ctx.fillStyle = "#a1a1aa";
          ctx.fillRect(ob.x + 2, GROUND_Y - ob.h + 4, 2, ob.h - 8);
        }
      }

      // Cute dragon runner
      drawDragonSprite(
        sim.dinoX,
        sim.dinoY,
        sim.onGround,
        sim.legPhase,
        stateRef.current === "GAME_OVER",
      );

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      step(dt);
      render();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, playTone]);

  if (!open) return null;

  const formattedScore = String(score).padStart(5, "0");
  const formattedBest = String(bestScore).padStart(5, "0");

  return (
    <div
      className={cn(
        "w-full max-w-2xl rounded-2xl border border-white/[0.12] bg-[#1b1b1b] text-neutral-100 shadow-lg overflow-hidden",
        className,
      )}
    >
      {/* Top Status + Tabular Score + Close Row */}
      <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-1.5">
        <span className="truncate text-xs font-medium text-neutral-300">
          {isWorking ? statusText : "Completed — ready"}
        </span>

        <div className="flex items-center gap-2.5 shrink-0">
          {!isWorking && actionButtonLabel && onActionButtonClick && (
            <button
              type="button"
              onClick={onActionButtonClick}
              className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-neutral-950 hover:bg-neutral-200 transition cursor-pointer"
            >
              {actionButtonLabel}
            </button>
          )}
          {bestScore > 0 && (
            <span className="text-[11px] font-mono tabular-nums text-neutral-500">
              HI {formattedBest}
            </span>
          )}
          <span className="text-xs font-mono tabular-nums tracking-wider text-neutral-200">
            {formattedScore}
          </span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute sound" : "Mute sound"}
            className="flex size-7 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
          >
            {muted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mini-game"
            className="flex size-7 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Inline Runner Canvas Playfield */}
      <div
        onPointerDown={(e) => {
          e.preventDefault();
          triggerJumpOrStart();
        }}
        role="button"
        tabIndex={0}
        aria-label="Runner mini-game canvas — tap or press Space to jump"
        className="relative w-full h-[132px] sm:h-[146px] select-none touch-manipulation cursor-pointer bg-[#18181b]"
      >
        <canvas ref={canvasRef} className="size-full block" />

        {gameState === "IDLE_READY" && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="rounded-full border border-white/15 bg-[#141414]/90 px-4 py-1.5 text-xs font-medium text-neutral-200 shadow-sm backdrop-blur-xs">
              Press Space or tap to jump
            </span>
          </div>
        )}

        {gameState === "GAME_OVER" && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/25">
            <span className="text-xs font-semibold text-white">
              Game Over · {formattedScore}
            </span>
            <span className="rounded-full border border-white/20 bg-[#141414]/95 px-4 py-1 text-[11px] font-medium text-neutral-200 shadow-sm">
              Tap or press Space to play again
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
