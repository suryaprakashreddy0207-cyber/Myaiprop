import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Rocket,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

type GameState = "TITLE_MENU" | "PLAYING" | "PAUSED" | "ROUND_SUMMARY" | "GAME_OVER";

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  color: string;
  glow: string;
  points: number;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  stuck: boolean;
}

interface PowerUp {
  x: number;
  y: number;
  vy: number;
  kind: "multi" | "wide" | "laser";
}

interface LaserShot {
  x: number;
  y: number;
  vy: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  life: number;
  text: string;
  color: string;
}

const LOGICAL_W = 380;
const LOGICAL_H = 440;
const BEST_SCORE_STORAGE_KEY = "myaipro_wait_minigame_best_v1";

const BRICK_PALETTE = [
  { color: "#38bdf8", glow: "rgba(56,189,248,0.65)", points: 40 },
  { color: "#818cf8", glow: "rgba(129,140,248,0.65)", points: 30 },
  { color: "#c084fc", glow: "rgba(192,132,252,0.65)", points: 25 },
  { color: "#f472b6", glow: "rgba(244,114,182,0.65)", points: 20 },
  { color: "#34d399", glow: "rgba(52,211,153,0.65)", points: 15 },
];

export function GameLogoSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="myai_game_grad" x1="2" y1="4" x2="34" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="52%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="32" height="32" rx="10" fill="#0b1530" stroke="url(#myai_game_grad)" strokeWidth="2" />
      <path
        d="M11.5 13.5H24.5C27.2 13.5 29 15.6 29 18.4C29 21.4 27 23.5 24.7 23.5C23.3 23.5 22.3 22.7 21.4 21.7C20.9 21.2 20.2 21 19.5 21H16.5C15.8 21 15.1 21.2 14.6 21.7C13.7 22.7 12.7 23.5 11.3 23.5C9 23.5 7 21.4 7 18.4C7 15.6 8.8 13.5 11.5 13.5Z"
        fill="url(#myai_game_grad)"
        fillOpacity="0.22"
        stroke="#e0f2fe"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12.2 16.2V19.8M10.4 18H14" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="22.8" cy="16.8" r="1.15" fill="#f472b6" />
      <circle cx="25.2" cy="18.9" r="1.15" fill="#34d399" />
    </svg>
  );
}

export function BuildWaitGameLogoButton({
  onClick,
  compact = false,
  className,
}: {
  onClick: () => void;
  compact?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Play mini-game while code builds"
      title="Code is writing — click to play mini-game while you wait"
      className={cn(
        "group inline-flex items-center gap-2 rounded-2xl border border-cyan-400/45 bg-gradient-to-r from-[#0e1e47] via-[#172154] to-[#23154b] text-white shadow-[0_0_20px_rgba(56,189,248,0.22)] hover:border-cyan-300 hover:brightness-110 active:scale-95 transition cursor-pointer shrink-0",
        compact ? "min-h-[36px] px-2.5 py-1 text-xs" : "min-h-[42px] px-3 py-1.5 text-xs",
        className,
      )}
    >
      <GameLogoSvg className={compact ? "size-5" : "size-6 transition-transform group-hover:scale-105"} />
      <span className="font-semibold tracking-tight whitespace-nowrap">
        {compact ? "Play" : "Play Mini-Game"}
      </span>
    </button>
  );
}

export interface BuildWaitMiniGameModalProps {
  open: boolean;
  onClose: () => void;
  isBuilding: boolean;
  projectName?: string;
  phaseLabel?: string | null;
  startedAt?: number | null;
  budgetMs?: number | null;
  estimatedLabel?: string | null;
  fileStats?: { completed: number; total: number } | null;
  canOpenPreview?: boolean;
  onOpenBuiltApp?: () => void;
}

export function BuildWaitMiniGameModal({
  open,
  onClose,
  isBuilding,
  projectName,
  phaseLabel,
  startedAt,
  budgetMs,
  estimatedLabel,
  fileStats,
  canOpenPreview,
  onOpenBuiltApp,
}: BuildWaitMiniGameModalProps) {
  const [gameState, setGameState] = useState<GameState>("TITLE_MENU");
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [lives, setLives] = useState(3);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(BEST_SCORE_STORAGE_KEY) || "0");
      return Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [muted, setMuted] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const gameStateRef = useRef<GameState>("TITLE_MENU");

  // Mutable live simulation state held in refs for 60fps zero-re-render canvas loop
  const simRef = useRef({
    paddleX: LOGICAL_W / 2 - 44,
    paddleW: 88,
    paddleH: 12,
    paddleY: LOGICAL_H - 30,
    laserAmmoTimer: 0,
    laserCooldown: 0,
    wideTimer: 0,
    balls: [] as Ball[],
    bricks: [] as Brick[],
    powerUps: [] as PowerUp[],
    lasers: [] as LaserShot[],
    particles: [] as Particle[],
    texts: [] as FloatingText[],
    stars: Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 73) % LOGICAL_W) + 4,
      y: ((i * 119) % LOGICAL_H) + 4,
      s: (i % 3) * 0.6 + 0.7,
      sp: 8 + (i % 4) * 5,
    })),
    score: 0,
    wave: 1,
    lives: 3,
  });

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  // Isolated 1-second timer only while modal is open & building
  useEffect(() => {
    if (!open || !isBuilding) return;
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [open, isBuilding]);

  const closeAudio = useCallback(() => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  }, []);

  const playTone = useCallback((freq: number, duration = 0.08, type: OscillatorType = "sine", vol = 0.08) => {
    if (mutedRef.current || typeof window === "undefined") return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
      // ignore blocked audio contexts
    }
  }, []);

  const buildBricksForWave = useCallback((targetWave: number): Brick[] => {
    const cols = 7;
    const rows = Math.min(6, 3 + Math.floor((targetWave + 1) / 2));
    const marginX = 16;
    const gap = 6;
    const totalW = LOGICAL_W - marginX * 2;
    const brickW = Math.floor((totalW - gap * (cols - 1)) / cols);
    const brickH = 18;
    const bricks: Brick[] = [];

    for (let r = 0; r < rows; r++) {
      const palette = BRICK_PALETTE[r % BRICK_PALETTE.length];
      for (let c = 0; c < cols; c++) {
        const armored = targetWave >= 2 && (r === 0 || (targetWave >= 3 && (r + c) % 4 === 0));
        bricks.push({
          x: marginX + c * (brickW + gap),
          y: 44 + r * (brickH + gap),
          w: brickW,
          h: brickH,
          hp: armored ? 2 : 1,
          maxHp: armored ? 2 : 1,
          color: palette.color,
          glow: palette.glow,
          points: palette.points * (armored ? 2 : 1),
        });
      }
    }
    return bricks;
  }, []);

  const spawnStuckBall = useCallback(() => {
    const sim = simRef.current;
    sim.balls = [
      {
        x: sim.paddleX + sim.paddleW / 2,
        y: sim.paddleY - 8,
        vx: 145 * (Math.random() > 0.5 ? 1 : -1),
        vy: -255,
        r: 7,
        stuck: true,
      },
    ];
  }, []);

  const launchStuckOrFire = useCallback(() => {
    const sim = simRef.current;
    let launched = false;
    for (const b of sim.balls) {
      if (b.stuck) {
        b.stuck = false;
        b.vy = -(255 + Math.min(80, (sim.wave - 1) * 18));
        b.vx = (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 60);
        launched = true;
      }
    }
    if (launched) {
      playTone(520, 0.09, "triangle", 0.08);
    } else if (sim.laserAmmoTimer > 0 && sim.laserCooldown <= 0) {
      sim.lasers.push(
        { x: sim.paddleX + 12, y: sim.paddleY - 6, vy: -460 },
        { x: sim.paddleX + sim.paddleW - 12, y: sim.paddleY - 6, vy: -460 },
      );
      sim.laserCooldown = 0.22;
      playTone(760, 0.05, "square", 0.05);
    }
  }, [playTone]);

  const startFreshRun = useCallback(() => {
    const sim = simRef.current;
    sim.score = 0;
    sim.wave = 1;
    sim.lives = 3;
    sim.paddleW = 88;
    sim.paddleX = LOGICAL_W / 2 - sim.paddleW / 2;
    sim.wideTimer = 0;
    sim.laserAmmoTimer = 0;
    sim.powerUps = [];
    sim.lasers = [];
    sim.particles = [];
    sim.texts = [];
    sim.bricks = buildBricksForWave(1);
    spawnStuckBall();
    setScore(0);
    setWave(1);
    setLives(3);
    setGameState("PLAYING");
    playTone(587, 0.1, "triangle", 0.08);
  }, [buildBricksForWave, playTone, spawnStuckBall]);

  const startNextWave = useCallback(() => {
    const sim = simRef.current;
    const nextWave = sim.wave + 1;
    sim.wave = nextWave;
    sim.paddleW = 88;
    sim.paddleX = LOGICAL_W / 2 - sim.paddleW / 2;
    sim.wideTimer = 0;
    sim.laserAmmoTimer = 0;
    sim.powerUps = [];
    sim.lasers = [];
    sim.bricks = buildBricksForWave(nextWave);
    spawnStuckBall();
    setWave(nextWave);
    setGameState("PLAYING");
    playTone(660, 0.12, "triangle", 0.09);
  }, [buildBricksForWave, playTone, spawnStuckBall]);

  const updateBestScore = useCallback((candidate: number) => {
    setBestScore((prev) => {
      if (candidate > prev) {
        try {
          localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(candidate));
        } catch {
          // ignore
        }
        return candidate;
      }
      return prev;
    });
  }, []);

  // Keyboard & modal lifecycle cleanup
  useEffect(() => {
    if (!open) {
      keysRef.current.left = false;
      keysRef.current.right = false;
      closeAudio();
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = true;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = true;
      } else if (e.key === " " || e.key === "ArrowUp") {
        e.preventDefault();
        if (gameStateRef.current === "TITLE_MENU" || gameStateRef.current === "GAME_OVER") {
          startFreshRun();
        } else if (gameStateRef.current === "ROUND_SUMMARY") {
          startNextWave();
        } else if (gameStateRef.current === "PLAYING") {
          launchStuckOrFire();
        }
      } else if (e.key === "p" || e.key === "P") {
        setGameState((prev) =>
          prev === "PLAYING" ? "PAUSED" : prev === "PAUSED" ? "PLAYING" : prev,
        );
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = false;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = false;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [open, onClose, closeAudio, startFreshRun, startNextWave, launchStuckOrFire]);

  // Main 60fps Canvas Loop with Delta-Time Clamping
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

    const spawnParticles = (x: number, y: number, color: string, count = 8) => {
      const sim = simRef.current;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const spd = 45 + Math.random() * 120;
        sim.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45,
          maxLife: 0.45,
          color,
          size: 2.2 + Math.random() * 2.2,
        });
      }
      if (sim.particles.length > 90) {
        sim.particles.splice(0, sim.particles.length - 90);
      }
    };

    const damageBrick = (brickIdx: number, sim: typeof simRef.current) => {
      const br = sim.bricks[brickIdx];
      if (!br) return;
      br.hp -= 1;
      if (br.hp <= 0) {
        sim.score += br.points;
        setScore(sim.score);
        updateBestScore(sim.score);
        spawnParticles(br.x + br.w / 2, br.y + br.h / 2, br.color, 10);
        sim.texts.push({
          x: br.x + br.w / 2,
          y: br.y + br.h / 2,
          vy: -36,
          life: 0.65,
          text: `+${br.points}`,
          color: br.color,
        });
        if (Math.random() < 0.22) {
          const kinds: PowerUp["kind"][] = ["multi", "wide", "laser"];
          sim.powerUps.push({
            x: br.x + br.w / 2,
            y: br.y + br.h / 2,
            vy: 115,
            kind: kinds[Math.floor(Math.random() * kinds.length)],
          });
        }
        sim.bricks.splice(brickIdx, 1);
        playTone(460 + Math.min(340, sim.score * 0.4), 0.06, "triangle", 0.06);
      } else {
        spawnParticles(br.x + br.w / 2, br.y + br.h / 2, "#e0f2fe", 4);
        playTone(320, 0.05, "square", 0.04);
      }
    };

    const stepSimulation = (dt: number) => {
      const sim = simRef.current;

      // Always drift ambient stars subtly
      for (const st of sim.stars) {
        st.y += st.sp * dt;
        if (st.y > LOGICAL_H) {
          st.y = 0;
          st.x = (st.x + 41) % LOGICAL_W;
        }
      }

      if (gameStateRef.current !== "PLAYING") return;

      // Keyboard paddle movement
      const paddleSpeed = 350;
      if (keysRef.current.left) sim.paddleX -= paddleSpeed * dt;
      if (keysRef.current.right) sim.paddleX += paddleSpeed * dt;
      sim.paddleX = Math.max(8, Math.min(LOGICAL_W - sim.paddleW - 8, sim.paddleX));

      // Timers
      if (sim.wideTimer > 0) {
        sim.wideTimer -= dt;
        if (sim.wideTimer <= 0) {
          sim.paddleW = 88;
          sim.paddleX = Math.max(8, Math.min(LOGICAL_W - sim.paddleW - 8, sim.paddleX));
        }
      }
      if (sim.laserAmmoTimer > 0) {
        sim.laserAmmoTimer -= dt;
      }
      if (sim.laserCooldown > 0) {
        sim.laserCooldown -= dt;
      }

      // Auto-fire lasers briefly while laser burst active
      if (sim.laserAmmoTimer > 0 && sim.laserCooldown <= 0) {
        sim.lasers.push(
          { x: sim.paddleX + 10, y: sim.paddleY - 6, vy: -450 },
          { x: sim.paddleX + sim.paddleW - 10, y: sim.paddleY - 6, vy: -450 },
        );
        sim.laserCooldown = 0.32;
      }

      // Update lasers
      for (let i = sim.lasers.length - 1; i >= 0; i--) {
        const lz = sim.lasers[i];
        lz.y += lz.vy * dt;
        if (lz.y < -10) {
          sim.lasers.splice(i, 1);
          continue;
        }
        let hit = false;
        for (let bIdx = sim.bricks.length - 1; bIdx >= 0; bIdx--) {
          const br = sim.bricks[bIdx];
          if (lz.x >= br.x && lz.x <= br.x + br.w && lz.y >= br.y && lz.y <= br.y + br.h) {
            damageBrick(bIdx, sim);
            hit = true;
            break;
          }
        }
        if (hit) sim.lasers.splice(i, 1);
      }

      // Update power-ups
      for (let i = sim.powerUps.length - 1; i >= 0; i--) {
        const pu = sim.powerUps[i];
        pu.y += pu.vy * dt;
        if (
          pu.x >= sim.paddleX - 8 &&
          pu.x <= sim.paddleX + sim.paddleW + 8 &&
          pu.y >= sim.paddleY - 10 &&
          pu.y <= sim.paddleY + sim.paddleH + 8
        ) {
          if (pu.kind === "wide") {
            sim.paddleW = 128;
            sim.wideTimer = 9;
            sim.paddleX = Math.max(8, Math.min(LOGICAL_W - sim.paddleW - 8, sim.paddleX));
          } else if (pu.kind === "laser") {
            sim.laserAmmoTimer = 7;
          } else if (pu.kind === "multi") {
            const base = sim.balls[0];
            if (base && sim.balls.length < 4) {
              sim.balls.push(
                { x: base.x, y: base.y, vx: -175, vy: -245, r: 7, stuck: false },
                { x: base.x, y: base.y, vx: 175, vy: -245, r: 7, stuck: false },
              );
            }
          }
          sim.texts.push({
            x: pu.x,
            y: sim.paddleY - 14,
            vy: -30,
            life: 0.8,
            text: pu.kind === "wide" ? "WIDE SHIELD" : pu.kind === "laser" ? "LASERS!" : "MULTI ORB!",
            color: "#34d399",
          });
          playTone(880, 0.11, "sine", 0.08);
          sim.powerUps.splice(i, 1);
          continue;
        }
        if (pu.y > LOGICAL_H + 20) sim.powerUps.splice(i, 1);
      }

      // Update balls
      for (let i = sim.balls.length - 1; i >= 0; i--) {
        const ball = sim.balls[i];
        if (ball.stuck) {
          ball.x = sim.paddleX + sim.paddleW / 2;
          ball.y = sim.paddleY - ball.r - 2;
          continue;
        }

        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        if (ball.x - ball.r < 6) {
          ball.x = 6 + ball.r;
          ball.vx = Math.abs(ball.vx);
          playTone(260, 0.04, "sine", 0.04);
        } else if (ball.x + ball.r > LOGICAL_W - 6) {
          ball.x = LOGICAL_W - 6 - ball.r;
          ball.vx = -Math.abs(ball.vx);
          playTone(260, 0.04, "sine", 0.04);
        }
        if (ball.y - ball.r < 6) {
          ball.y = 6 + ball.r;
          ball.vy = Math.abs(ball.vy);
          playTone(290, 0.04, "sine", 0.04);
        }

        // Paddle bounce
        if (
          ball.vy > 0 &&
          ball.y + ball.r >= sim.paddleY &&
          ball.y - ball.r <= sim.paddleY + sim.paddleH &&
          ball.x + ball.r >= sim.paddleX &&
          ball.x - ball.r <= sim.paddleX + sim.paddleW
        ) {
          const hitOffset = (ball.x - (sim.paddleX + sim.paddleW / 2)) / (sim.paddleW / 2);
          const clampedOffset = Math.max(-0.92, Math.min(0.92, hitOffset));
          const speed = Math.min(410, Math.hypot(ball.vx, ball.vy) + 4);
          const angle = clampedOffset * (Math.PI / 3);
          ball.vx = Math.sin(angle) * speed;
          ball.vy = -Math.cos(angle) * speed;
          ball.y = sim.paddleY - ball.r - 1;
          spawnParticles(ball.x, sim.paddleY, "#38bdf8", 5);
          playTone(390, 0.06, "triangle", 0.06);
        }

        // Brick collisions
        for (let bIdx = sim.bricks.length - 1; bIdx >= 0; bIdx--) {
          const br = sim.bricks[bIdx];
          const closestX = Math.max(br.x, Math.min(ball.x, br.x + br.w));
          const closestY = Math.max(br.y, Math.min(ball.y, br.y + br.h));
          const dx = ball.x - closestX;
          const dy = ball.y - closestY;
          if (dx * dx + dy * dy <= ball.r * ball.r) {
            if (Math.abs(dx) > Math.abs(dy)) {
              ball.vx = -ball.vx;
            } else {
              ball.vy = -ball.vy;
            }
            damageBrick(bIdx, sim);
            break;
          }
        }

        if (ball.y - ball.r > LOGICAL_H + 14) {
          sim.balls.splice(i, 1);
        }
      }

      // Check ball loss
      if (sim.balls.length === 0) {
        sim.lives -= 1;
        setLives(sim.lives);
        playTone(170, 0.22, "sawtooth", 0.08);
        if (sim.lives <= 0) {
          gameStateRef.current = "GAME_OVER";
          setGameState("GAME_OVER");
          updateBestScore(sim.score);
          return;
        }
        spawnStuckBall();
      }

      // Check wave clear
      if (sim.bricks.length === 0) {
        sim.score += 100 * sim.wave;
        setScore(sim.score);
        updateBestScore(sim.score);
        playTone(784, 0.16, "triangle", 0.09);
        gameStateRef.current = "ROUND_SUMMARY";
        setGameState("ROUND_SUMMARY");
      }

      // Update particles & texts
      for (let i = sim.particles.length - 1; i >= 0; i--) {
        const p = sim.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) sim.particles.splice(i, 1);
      }
      for (let i = sim.texts.length - 1; i >= 0; i--) {
        const t = sim.texts[i];
        t.y += t.vy * dt;
        t.life -= dt;
        if (t.life <= 0) sim.texts.splice(i, 1);
      }
    };

    const renderScene = () => {
      const sim = simRef.current;
      ctx.save();
      ctx.scale(dpr, dpr);

      // Deep space background
      const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      bg.addColorStop(0, "#050918");
      bg.addColorStop(1, "#0a1636");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Ambient starfield
      for (const st of sim.stars) {
        ctx.fillStyle = `rgba(186, 230, 253, ${0.22 + st.s * 0.2})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.s, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bricks
      for (const br of sim.bricks) {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = br.glow;
        ctx.fillStyle = br.hp > 1 ? "#e0e7ff" : br.color;
        ctx.beginPath();
        ctx.roundRect(br.x, br.y, br.w, br.h, 5);
        ctx.fill();
        if (br.hp > 1) {
          ctx.strokeStyle = br.color;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Power-ups
      for (const pu of sim.powerUps) {
        ctx.save();
        ctx.fillStyle = pu.kind === "multi" ? "#38bdf8" : pu.kind === "wide" ? "#34d399" : "#f472b6";
        ctx.beginPath();
        ctx.roundRect(pu.x - 13, pu.y - 8, 26, 16, 8);
        ctx.fill();
        ctx.fillStyle = "#040814";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pu.kind === "multi" ? "x3" : pu.kind === "wide" ? "<>" : "LZ", pu.x, pu.y + 0.5);
        ctx.restore();
      }

      // Lasers
      ctx.fillStyle = "#f472b6";
      for (const lz of sim.lasers) {
        ctx.fillRect(lz.x - 1.5, lz.y - 8, 3, 12);
      }

      // Paddle
      ctx.save();
      const padGrad = ctx.createLinearGradient(sim.paddleX, 0, sim.paddleX + sim.paddleW, 0);
      padGrad.addColorStop(0, "#38bdf8");
      padGrad.addColorStop(0.5, "#818cf8");
      padGrad.addColorStop(1, "#ec4899");
      ctx.shadowBlur = 14;
      ctx.shadowColor = "rgba(56, 189, 248, 0.75)";
      ctx.fillStyle = padGrad;
      ctx.beginPath();
      ctx.roundRect(sim.paddleX, sim.paddleY, sim.paddleW, sim.paddleH, 6);
      ctx.fill();
      if (sim.laserAmmoTimer > 0) {
        ctx.fillStyle = "#f472b6";
        ctx.fillRect(sim.paddleX + 6, sim.paddleY - 4, 4, 4);
        ctx.fillRect(sim.paddleX + sim.paddleW - 10, sim.paddleY - 4, 4, 4);
      }
      ctx.restore();

      // Energy orbs
      for (const ball of sim.balls) {
        ctx.save();
        ctx.shadowBlur = 14;
        ctx.shadowColor = "#38bdf8";
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Particles
      for (const p of sim.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating score popups
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      for (const t of sim.texts) {
        ctx.globalAlpha = Math.max(0, t.life);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      stepSimulation(dt);
      renderScene();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, playTone, spawnStuckBall, updateBestScore]);

  const handleCanvasPointer = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((clientX - rect.left) / rect.width) * LOGICAL_W;
    const sim = simRef.current;
    sim.paddleX = Math.max(8, Math.min(LOGICAL_W - sim.paddleW - 8, relX - sim.paddleW / 2));
  };

  if (!open) return null;

  const elapsedSec = startedAt ? Math.max(0, Math.floor((nowMs - startedAt) / 1000)) : 0;
  const elapsedLabel = `${Math.floor(elapsedSec / 60)}:${String(elapsedSec % 60).padStart(2, "0")}`;
  const budgetLabel = estimatedLabel
    ? ` / ~${estimatedLabel}`
    : budgetMs
      ? ` / ~${Math.max(1, Math.round(budgetMs / 60000))} min`
      : "";

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Starforge Neon Wait-Time Mini-Game"
    >
      <div className="relative flex w-full max-w-[440px] max-h-[96dvh] flex-col overflow-hidden rounded-3xl border border-cyan-500/35 bg-[#070e22] text-white shadow-[0_24px_80px_rgba(37,99,235,0.45)]">
        {/* Top Live Build Status Strip (unobtrusive, outside canvas) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-500/20 bg-[#0b1634] px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <GameLogoSvg className="size-6" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-semibold text-white truncate">
                <span>Starforge Neon</span>
                {projectName && (
                  <span className="text-[11px] font-normal text-cyan-300/80 truncate">
                    · {projectName}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-blue-200/80 truncate">
                {isBuilding
                  ? `${phaseLabel || "Writing app code…"} (${elapsedLabel}${budgetLabel}${fileStats ? ` · ${fileStats.completed}/${fileStats.total} files` : ""})`
                  : "Code generation complete!"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isBuilding && canOpenPreview && onOpenBuiltApp && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBuiltApp();
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 shadow-md hover:brightness-110 transition cursor-pointer"
              >
                <Rocket className="size-3.5" />
                <span>Open App</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close mini-game"
              className="flex size-8 items-center justify-center rounded-full bg-white/10 text-blue-100 hover:bg-white/20 hover:text-white transition cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Non-overlapping Game HUD */}
        <div className="flex items-center justify-between gap-2 border-b border-blue-500/15 bg-[#091229] px-3.5 py-2 text-xs">
          <div className="flex items-center gap-3 tabular-nums">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-blue-300/70 block">Score</span>
              <span className="font-mono font-bold text-cyan-300">{score}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-blue-300/70 block">Wave</span>
              <span className="font-mono font-bold text-white">{wave}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-blue-300/70 block">Lives</span>
              <span className="font-mono font-bold text-pink-400">{"●".repeat(Math.max(0, lives))}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-blue-300/70 block">Best</span>
              <span className="font-mono font-bold text-amber-300">{bestScore}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute sound" : "Mute sound"}
              className="flex size-8 items-center justify-center rounded-xl border border-blue-500/25 bg-[#0d1a3d] text-blue-200 hover:text-white transition cursor-pointer"
            >
              {muted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
            </button>
            {(gameState === "PLAYING" || gameState === "PAUSED") && (
              <button
                type="button"
                onClick={() => setGameState((s) => (s === "PLAYING" ? "PAUSED" : "PLAYING"))}
                aria-label={gameState === "PAUSED" ? "Resume" : "Pause"}
                className="flex size-8 items-center justify-center rounded-xl border border-blue-500/25 bg-[#0d1a3d] text-blue-200 hover:text-white transition cursor-pointer"
              >
                {gameState === "PAUSED" ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
              </button>
            )}
          </div>
        </div>

        {/* Canvas Playfield */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#040814] p-2">
          <div className="relative w-full max-w-[380px] aspect-[380/440] max-h-[54dvh] rounded-2xl overflow-hidden border border-blue-500/25 shadow-inner">
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                handleCanvasPointer(e.clientX);
                if (gameState === "PLAYING") launchStuckOrFire();
              }}
              onPointerMove={(e) => {
                if (e.buttons > 0 || e.pointerType === "touch") {
                  handleCanvasPointer(e.clientX);
                }
              }}
              className="size-full block touch-none cursor-crosshair"
            />

            {/* Game State Overlays */}
            {gameState === "TITLE_MENU" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050a18]/85 backdrop-blur-xs p-5 text-center space-y-4">
                <GameLogoSvg className="size-14" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">Starforge Neon</h3>
                  <p className="text-xs text-blue-200/80 max-w-[260px]">
                    Drag the shield or use buttons to bounce the plasma orb and clear code blocks while your app builds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startFreshRun}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg hover:brightness-110 active:scale-95 transition cursor-pointer"
                >
                  <Play className="size-4 fill-white" />
                  <span>Start Game</span>
                </button>
              </div>
            )}

            {gameState === "PAUSED" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050a18]/80 backdrop-blur-xs p-5 text-center space-y-3">
                <h3 className="text-lg font-bold text-white">Paused</h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGameState("PLAYING")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 transition cursor-pointer"
                  >
                    <Play className="size-3.5 fill-white" />
                    <span>Resume</span>
                  </button>
                  <button
                    type="button"
                    onClick={startFreshRun}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/30 bg-[#0d1a3d] px-4 py-2 text-xs font-semibold text-blue-100 hover:bg-blue-600/20 transition cursor-pointer"
                  >
                    <RotateCcw className="size-3.5" />
                    <span>Restart</span>
                  </button>
                </div>
              </div>
            )}

            {gameState === "ROUND_SUMMARY" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050a18]/85 backdrop-blur-xs p-5 text-center space-y-4">
                <Sparkles className="size-10 text-cyan-300" />
                <div>
                  <h3 className="text-lg font-bold text-white">Wave {wave} Cleared!</h3>
                  <p className="text-xs text-cyan-200/85 mt-1">
                    Score: <span className="font-mono font-bold">{score}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startNextWave}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg hover:brightness-110 transition cursor-pointer"
                >
                  <Zap className="size-4" />
                  <span>Next Wave {wave + 1}</span>
                </button>
              </div>
            )}

            {gameState === "GAME_OVER" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050a18]/88 backdrop-blur-xs p-5 text-center space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-pink-300">Game Over</h3>
                  <p className="text-xs text-blue-200/85 mt-1">
                    Score: <span className="font-mono font-bold text-white">{score}</span> · Best:{" "}
                    <span className="font-mono font-bold text-amber-300">{bestScore}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startFreshRun}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg hover:brightness-110 transition cursor-pointer"
                >
                  <RotateCcw className="size-4" />
                  <span>Play Again</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Dedicated >=44px Android / Mobile Touch Controls Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-blue-500/20 bg-[#091229] px-4 py-2.5">
          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.left = true;
            }}
            onPointerUp={() => {
              keysRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysRef.current.left = false;
            }}
            onPointerCancel={() => {
              keysRef.current.left = false;
            }}
            aria-label="Move shield left"
            className="flex h-11 min-w-[68px] flex-1 items-center justify-center rounded-2xl border border-blue-500/30 bg-[#0e1b3d] text-white active:bg-blue-600 transition select-none cursor-pointer"
          >
            <ChevronLeft className="size-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (gameState === "TITLE_MENU" || gameState === "GAME_OVER") {
                startFreshRun();
              } else if (gameState === "ROUND_SUMMARY") {
                startNextWave();
              } else {
                launchStuckOrFire();
              }
            }}
            className="flex h-11 px-5 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 text-xs font-bold text-white active:scale-95 transition select-none cursor-pointer"
          >
            <Zap className="size-4" />
            <span>{gameState === "PLAYING" ? "Launch / Fire" : "Play"}</span>
          </button>

          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.right = true;
            }}
            onPointerUp={() => {
              keysRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysRef.current.right = false;
            }}
            onPointerCancel={() => {
              keysRef.current.right = false;
            }}
            aria-label="Move shield right"
            className="flex h-11 min-w-[68px] flex-1 items-center justify-center rounded-2xl border border-blue-500/30 bg-[#0e1b3d] text-white active:bg-blue-600 transition select-none cursor-pointer"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
