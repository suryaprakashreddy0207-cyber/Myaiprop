import { o as __toESM } from "../_runtime.mjs";
import { L as cn } from "./router-B7OpMlde.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { a as VolumeX, n as X, o as Volume2 } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/inline-wait-runner-game-Rz12mqbJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var INLINE_RUNNER_BEST_KEY = "myaipro_inline_runner_best_v1";
/**
* Circular gamepad controller icon button matching Screenshot_20261210-190636.
*/
function ControllerGameButton({ active = false, onClick, className, title = "Play mini-game while AI is working" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		"aria-label": title,
		"aria-pressed": active,
		title,
		className: cn("inline-flex size-8 items-center justify-center rounded-full border transition active:scale-95 cursor-pointer shrink-0", active ? "border-white/35 bg-white/15 text-white shadow-sm" : "border-white/15 bg-white/[0.07] text-neutral-300 hover:bg-white/[0.14] hover:text-white", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className: "size-4",
			stroke: "currentColor",
			strokeWidth: "1.8",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6.5 9.5H17.5C19.7 9.5 21 11.1 21 13.4C21 15.8 19.5 17.5 17.7 17.5C16.5 17.5 15.8 16.8 15 16C14.5 15.5 14 15.3 13.3 15.3H10.7C10 15.3 9.5 15.5 9 16C8.2 16.8 7.5 17.5 6.3 17.5C4.5 17.5 3 15.8 3 13.4C3 11.1 4.3 9.5 6.5 9.5Z" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7.5 12.2V14.6M6.3 13.4H8.7" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "15.8",
					cy: "12.6",
					r: "0.8",
					fill: "currentColor",
					stroke: "none"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "17.8",
					cy: "14",
					r: "0.8",
					fill: "currentColor",
					stroke: "none"
				})
			]
		})
	});
}
/**
* Compact inline Dino-style runner mini-game card triggered when clicking
* the controller button while AI is working / building.
*/
function InlineWaitRunnerGame({ open, onClose, isWorking, statusText = "Building your app…", actionButtonLabel, onActionButtonClick, className }) {
	const [gameState, setGameState] = (0, import_react.useState)("IDLE_READY");
	const [score, setScore] = (0, import_react.useState)(0);
	const [bestScore, setBestScore] = (0, import_react.useState)(() => {
		try {
			const saved = Number(localStorage.getItem(INLINE_RUNNER_BEST_KEY) || "0");
			return Number.isFinite(saved) && saved > 0 ? saved : 0;
		} catch {
			return 0;
		}
	});
	const [muted, setMuted] = (0, import_react.useState)(false);
	const canvasRef = (0, import_react.useRef)(null);
	const audioCtxRef = (0, import_react.useRef)(null);
	const mutedRef = (0, import_react.useRef)(false);
	const stateRef = (0, import_react.useRef)("IDLE_READY");
	const LOGICAL_W = 540;
	const LOGICAL_H = 148;
	const GROUND_Y = 124;
	const simRef = (0, import_react.useRef)({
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
		spawnTimer: .75,
		groundOffset: 0,
		obstacles: [],
		clouds: [
			{
				x: 130,
				y: 36,
				w: 38,
				speed: 24
			},
			{
				x: 310,
				y: 24,
				w: 46,
				speed: 18
			},
			{
				x: 465,
				y: 42,
				w: 34,
				speed: 28
			}
		]
	});
	(0, import_react.useEffect)(() => {
		mutedRef.current = muted;
	}, [muted]);
	(0, import_react.useEffect)(() => {
		stateRef.current = gameState;
	}, [gameState]);
	const closeAudio = (0, import_react.useCallback)(() => {
		if (audioCtxRef.current) {
			audioCtxRef.current.close().catch(() => void 0);
			audioCtxRef.current = null;
		}
	}, []);
	const playTone = (0, import_react.useCallback)((freq, duration = .08, type = "triangle", vol = .07) => {
		if (mutedRef.current || typeof window === "undefined") return;
		try {
			const Ctx = window.AudioContext || window.webkitAudioContext;
			if (!Ctx) return;
			if (!audioCtxRef.current || audioCtxRef.current.state === "closed") audioCtxRef.current = new Ctx();
			const ctx = audioCtxRef.current;
			if (ctx.state === "suspended") ctx.resume();
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = type;
			osc.frequency.setValueAtTime(freq, ctx.currentTime);
			gain.gain.setValueAtTime(vol, ctx.currentTime);
			gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + duration);
			osc.connect(gain);
			gain.connect(ctx.destination);
			osc.start();
			osc.stop(ctx.currentTime + duration);
		} catch {}
	}, []);
	const resetRun = (0, import_react.useCallback)(() => {
		const sim = simRef.current;
		sim.dinoY = GROUND_Y;
		sim.dinoVy = 0;
		sim.onGround = true;
		sim.speed = 228;
		sim.distance = 0;
		sim.lastMilestone = 0;
		sim.spawnTimer = .7;
		sim.obstacles = [];
		setScore(0);
	}, []);
	const triggerJumpOrStart = (0, import_react.useCallback)(() => {
		const sim = simRef.current;
		if (stateRef.current === "IDLE_READY") {
			resetRun();
			stateRef.current = "PLAYING";
			setGameState("PLAYING");
			sim.dinoVy = -450;
			sim.onGround = false;
			playTone(540, .08, "triangle", .08);
			return;
		}
		if (stateRef.current === "GAME_OVER") {
			resetRun();
			stateRef.current = "PLAYING";
			setGameState("PLAYING");
			sim.dinoVy = -450;
			sim.onGround = false;
			playTone(540, .08, "triangle", .08);
			return;
		}
		if (stateRef.current === "PLAYING" && sim.onGround) {
			sim.dinoVy = -455;
			sim.onGround = false;
			playTone(580, .08, "triangle", .07);
		}
	}, [playTone, resetRun]);
	(0, import_react.useEffect)(() => {
		if (!open) {
			closeAudio();
			return;
		}
		const onKeyDown = (e) => {
			const target = e.target;
			const isTyping = target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT" || target.isContentEditable);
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
	}, [
		open,
		onClose,
		closeAudio,
		triggerJumpOrStart
	]);
	(0, import_react.useEffect)(() => {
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
		const drawDragonSprite = (x, bottomY, onGround, legPhase, crashed) => {
			ctx.save();
			ctx.translate(x, bottomY);
			ctx.fillStyle = "#38bdf8";
			ctx.beginPath();
			ctx.moveTo(-4, -10);
			ctx.lineTo(-12, -16);
			ctx.lineTo(-2, -16);
			ctx.closePath();
			ctx.fill();
			[
				"#f43f5e",
				"#f59e0b",
				"#10b981",
				"#38bdf8"
			].forEach((c, idx) => {
				ctx.fillStyle = c;
				ctx.beginPath();
				ctx.roundRect(1 + idx * 3.5, -26 + idx * 1.2, 3, 4, 1);
				ctx.fill();
			});
			const bodyGrad = ctx.createLinearGradient(0, -26, 20, -4);
			bodyGrad.addColorStop(0, "#38bdf8");
			bodyGrad.addColorStop(.55, "#2563eb");
			bodyGrad.addColorStop(1, "#a855f7");
			ctx.fillStyle = bodyGrad;
			ctx.beginPath();
			ctx.roundRect(0, -23, 18, 17, 6);
			ctx.fill();
			ctx.fillStyle = "#fde047";
			ctx.beginPath();
			ctx.roundRect(6, -17, 10, 9, 4);
			ctx.fill();
			ctx.fillStyle = "#38bdf8";
			ctx.beginPath();
			ctx.roundRect(10, -29, 15, 13, 5);
			ctx.fill();
			ctx.fillStyle = "#34d399";
			ctx.beginPath();
			ctx.roundRect(19, -24, 6, 6, 2.5);
			ctx.fill();
			ctx.fillStyle = "#ffffff";
			ctx.beginPath();
			ctx.arc(19, -24.5, 2.3, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = crashed ? "#ef4444" : "#0f172a";
			ctx.beginPath();
			ctx.arc(19.6, -24.5, 1.15, 0, Math.PI * 2);
			ctx.fill();
			const wingLift = onGround ? 0 : -2.5;
			ctx.fillStyle = "#fb923c";
			ctx.beginPath();
			ctx.ellipse(6, -16 + wingLift, 4.5, 2.8, -.35, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#60a5fa";
			const stride = onGround ? Math.sin(legPhase) * 3.2 : 1.8;
			ctx.fillRect(4 + stride, -6, 3.5, 6);
			ctx.fillRect(12 - stride, -6, 3.5, 6);
			ctx.restore();
		};
		const drawCloud = (c) => {
			ctx.save();
			ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
			ctx.beginPath();
			ctx.roundRect(c.x, c.y, c.w, 8, 4);
			ctx.roundRect(c.x + c.w * .22, c.y - 5, c.w * .56, 7, 3.5);
			ctx.fill();
			ctx.restore();
		};
		const step = (dt) => {
			const sim = simRef.current;
			for (const c of sim.clouds) {
				c.x -= (stateRef.current === "PLAYING" ? c.speed + sim.speed * .08 : c.speed * .45) * dt;
				if (c.x + c.w < -10) {
					c.x = 560 + Math.random() * 60;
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
				playTone(784, .1, "sine", .07);
			}
			if (nextScore > 0) setBestScore((prev) => {
				if (nextScore > prev) {
					try {
						localStorage.setItem(INLINE_RUNNER_BEST_KEY, String(nextScore));
					} catch {}
					return nextScore;
				}
				return prev;
			});
			sim.dinoVy += 1380 * dt;
			sim.dinoY += sim.dinoVy * dt;
			if (sim.dinoY >= GROUND_Y) {
				sim.dinoY = GROUND_Y;
				sim.dinoVy = 0;
				sim.onGround = true;
			}
			sim.spawnTimer -= dt;
			if (sim.spawnTimer <= 0) {
				const roll = Math.random();
				const kind = roll < .55 ? "pillar" : roll < .85 ? "tall" : "double";
				const w = kind === "double" ? 22 : 12;
				const h = kind === "tall" ? 31 : 22;
				sim.obstacles.push({
					x: 560,
					w,
					h,
					kind
				});
				sim.spawnTimer = Math.max(.68, 1.32 - (sim.speed - 225) * .0022) + Math.random() * .65;
			}
			const dinoBox = {
				x: sim.dinoX + 4,
				y: sim.dinoY - sim.dinoH + 4,
				w: sim.dinoW - 8,
				h: sim.dinoH - 5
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
					h: ob.h - 2
				};
				if (dinoBox.x < obBox.x + obBox.w && dinoBox.x + dinoBox.w > obBox.x && dinoBox.y < obBox.y + obBox.h && dinoBox.y + dinoBox.h > obBox.y) {
					stateRef.current = "GAME_OVER";
					setGameState("GAME_OVER");
					playTone(175, .18, "sawtooth", .08);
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
			for (const c of sim.clouds) drawCloud(c);
			ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
			ctx.lineWidth = 1.5;
			ctx.beginPath();
			ctx.moveTo(12, GROUND_Y);
			ctx.lineTo(528, GROUND_Y);
			ctx.stroke();
			ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
			for (let gx = 16 - sim.groundOffset; gx < 526; gx += 24) if (gx >= 12) {
				ctx.fillRect(gx, 129, 5, 1.5);
				ctx.fillRect(gx + 11, 133, 3, 1.5);
			}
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
			drawDragonSprite(sim.dinoX, sim.dinoY, sim.onGround, sim.legPhase, stateRef.current === "GAME_OVER");
			ctx.restore();
		};
		const tick = (now) => {
			const dt = Math.min(.04, Math.max(.001, (now - lastTime) / 1e3));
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("w-full max-w-2xl rounded-2xl border border-white/[0.12] bg-[#1b1b1b] text-neutral-100 shadow-lg overflow-hidden", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3 px-4 pt-3 pb-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "truncate text-xs font-medium text-neutral-300",
				children: isWorking ? statusText : "Completed — ready"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5 shrink-0",
				children: [
					!isWorking && actionButtonLabel && onActionButtonClick && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onActionButtonClick,
						className: "rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-neutral-950 hover:bg-neutral-200 transition cursor-pointer",
						children: actionButtonLabel
					}),
					bestScore > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[11px] font-mono tabular-nums text-neutral-500",
						children: ["HI ", formattedBest]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-mono tabular-nums tracking-wider text-neutral-200",
						children: formattedScore
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setMuted((m) => !m),
						"aria-label": muted ? "Unmute sound" : "Mute sound",
						className: "flex size-7 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
						children: muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "size-3.5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close mini-game",
						className: "flex size-7 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onPointerDown: (e) => {
				e.preventDefault();
				triggerJumpOrStart();
			},
			role: "button",
			tabIndex: 0,
			"aria-label": "Runner mini-game canvas — tap or press Space to jump",
			className: "relative w-full h-[132px] sm:h-[146px] select-none touch-manipulation cursor-pointer bg-[#18181b]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					className: "size-full block"
				}),
				gameState === "IDLE_READY" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pointer-events-none absolute inset-0 flex items-center justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full border border-white/15 bg-[#141414]/90 px-4 py-1.5 text-xs font-medium text-neutral-200 shadow-sm backdrop-blur-xs",
						children: "Press Space or tap to jump"
					})
				}),
				gameState === "GAME_OVER" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/25",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs font-semibold text-white",
						children: ["Game Over · ", formattedScore]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full border border-white/20 bg-[#141414]/95 px-4 py-1 text-[11px] font-medium text-neutral-200 shadow-sm",
						children: "Tap or press Space to play again"
					})]
				})
			]
		})]
	});
}
export { InlineWaitRunnerGame as n, ControllerGameButton as t };
