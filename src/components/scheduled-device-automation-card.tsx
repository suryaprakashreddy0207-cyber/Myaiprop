import { useEffect, useRef, useState } from "react";
import {
  Power,
  PowerOff,
  Lock,
  Unlock,
  Clock,
  KeyRound,
  Smartphone,
  Laptop,
  Monitor,
  Play,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
  Terminal,
  Copy,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { CoworkAction } from "@/lib/cowork.functions";

export type DeviceAutomationDetails = NonNullable<CoworkAction["automationDetails"]>;

type Phase =
  | "scheduled"
  | "switched_off_locked"
  | "waking_up"
  | "entering_password"
  | "executing_task"
  | "completed";

export function ScheduledDeviceAutomationCard({
  title,
  description,
  details,
  onExecuteTask,
}: {
  title: string;
  description?: string;
  details: DeviceAutomationDetails;
  onExecuteTask?: (taskPrompt: string) => void;
}) {
  const [phase, setPhase] = useState<Phase>("scheduled");
  const [password, setPassword] = useState(details.lockPassword || "");
  const [showPassword, setShowPassword] = useState(false);
  const [taskInput, setTaskInput] = useState(
    details.taskToExecute || "Execute scheduled workspace task",
  );
  const [offCountdown, setOffCountdown] = useState<number>(
    Math.max(3, Math.min(details.switchOffDelaySeconds || 10, 3600)),
  );
  const [wakeCountdown, setWakeCountdown] = useState<number>(
    Math.max(4, Math.min(details.wakeDelaySeconds || 6, 3600)),
  );
  const [typedChars, setTypedChars] = useState(0);
  const [showOsBridge, setShowOsBridge] = useState(false);
  const [osTab, setOsTab] = useState<"androidAdb" | "windows" | "macos" | "linux">(
    details.targetDevice === "mobile" ? "androidAdb" : "windows",
  );
  const taskTriggeredRef = useRef(false);

  const DeviceIcon =
    details.targetDevice === "mobile"
      ? Smartphone
      : details.targetDevice === "laptop"
        ? Laptop
        : Monitor;

  // Phase timer loop
  useEffect(() => {
    if (phase === "scheduled") {
      if (offCountdown <= 0) {
        setPhase("switched_off_locked");
        return;
      }
      const t = setTimeout(() => setOffCountdown((s) => Math.max(0, s - 1)), 1000);
      return () => clearTimeout(t);
    }

    if (phase === "switched_off_locked") {
      if (wakeCountdown <= 0) {
        setPhase("waking_up");
        return;
      }
      const t = setTimeout(() => setWakeCountdown((s) => Math.max(0, s - 1)), 1000);
      return () => clearTimeout(t);
    }

    if (phase === "waking_up") {
      const t = setTimeout(() => {
        setTypedChars(0);
        setPhase("entering_password");
      }, 1000);
      return () => clearTimeout(t);
    }

    if (phase === "entering_password") {
      const targetLen = (password || "••••").length;
      if (typedChars < targetLen) {
        const t = setTimeout(() => setTypedChars((c) => c + 1), 160);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => {
        setPhase("executing_task");
      }, 650);
      return () => clearTimeout(t);
    }

    if (phase === "executing_task") {
      if (!taskTriggeredRef.current) {
        taskTriggeredRef.current = true;
        toast.success(`Device unlocked with password — executing task: ${taskInput}`);
        onExecuteTask?.(taskInput);
      }
      const t = setTimeout(() => setPhase("completed"), 1500);
      return () => clearTimeout(t);
    }
  }, [phase, offCountdown, wakeCountdown, typedChars, password, taskInput, onExecuteTask]);

  function runFastSequenceNow() {
    taskTriggeredRef.current = false;
    setOffCountdown(2);
    setWakeCountdown(4);
    setTypedChars(0);
    setPhase("scheduled");
  }

  function resetSequence() {
    taskTriggeredRef.current = false;
    setOffCountdown(Math.max(3, Math.min(details.switchOffDelaySeconds || 10, 3600)));
    setWakeCountdown(Math.max(4, Math.min(details.wakeDelaySeconds || 6, 3600)));
    setTypedChars(0);
    setPhase("scheduled");
  }

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const typedSlice = (password || "****").slice(0, typedChars);
  const maskedTyped = showPassword ? typedSlice : "•".repeat(typedSlice.length);

  return (
    <div className="col-span-1 sm:col-span-2 rounded-2xl border border-cyan-500/35 bg-[#0a1632] p-4 shadow-xl space-y-3.5 text-blue-100">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-500/20 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300">
            <DeviceIcon className="size-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-white truncate">{title}</h4>
              <span className="rounded-md bg-blue-500/25 border border-blue-400/30 px-2 py-0.5 text-[10px] font-semibold uppercase text-cyan-200">
                {details.targetDevice}
              </span>
            </div>
            {description && (
              <p className="text-[11px] text-blue-200/75 mt-0.5 line-clamp-2">{description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {phase !== "completed" && (
            <button
              type="button"
              onClick={runFastSequenceNow}
              className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm cursor-pointer transition whitespace-nowrap"
              title="Run complete Switch Off → Auto Power On → Enter Password → Execute Task cycle in ~8 seconds"
            >
              <Play className="size-3 fill-current" />
              <span>Run Now</span>
            </button>
          )}
          <button
            type="button"
            onClick={resetSequence}
            className="flex items-center gap-1 rounded-lg border border-blue-500/30 bg-[#070e20] px-2.5 py-1.5 text-[11px] font-medium text-blue-200 hover:text-white cursor-pointer transition"
            title="Restart automation timer"
          >
            <RotateCcw className="size-3" />
          </button>
        </div>
      </div>

      {/* Live Device Screen State Simulator / Autonomous Scheduler */}
      <div
        className={cn(
          "rounded-xl border p-3.5 transition-all duration-300",
          phase === "switched_off_locked"
            ? "border-slate-700 bg-[#03050a] text-slate-300"
            : phase === "completed"
              ? "border-emerald-500/40 bg-emerald-950/25"
              : "border-blue-500/25 bg-[#070e20]",
        )}
      >
        {phase === "scheduled" && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Clock className="size-4 text-amber-400 animate-pulse" />
              <div>
                <p className="text-xs font-semibold text-white">
                  Scheduled Switch-Off &amp; Lock in{" "}
                  <span className="font-mono text-amber-300 tabular-nums">
                    {formatTimer(offCountdown)}
                  </span>
                </p>
                <p className="text-[11px] text-blue-300/75">
                  Target time: {details.scheduledTimeText} · Auto-On: {details.wakeTimeText}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPhase("switched_off_locked")}
              className="flex items-center gap-1 rounded-lg bg-amber-500/20 border border-amber-400/40 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/30 cursor-pointer transition"
            >
              <PowerOff className="size-3" />
              <span>Switch Off &amp; Lock Now</span>
            </button>
          </div>
        )}

        {phase === "switched_off_locked" && (
          <div className="flex flex-wrap items-center justify-between gap-3 py-1">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
                <Lock className="size-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-100">
                  {details.targetDevice.toUpperCase()} Switched Off &amp; Locked
                </p>
                <p className="text-[11px] text-slate-400">
                  Auto-Powering On &amp; entering password in{" "}
                  <span className="font-mono text-cyan-300 tabular-nums">
                    {formatTimer(wakeCountdown)}
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPhase("waking_up")}
              className="flex items-center gap-1 rounded-lg bg-cyan-600/25 border border-cyan-400/40 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-600/40 cursor-pointer transition"
            >
              <Power className="size-3" />
              <span>Wake Now</span>
            </button>
          </div>
        )}

        {phase === "waking_up" && (
          <div className="flex items-center gap-2.5 py-1">
            <Power className="size-4 text-cyan-400 animate-ping" />
            <p className="text-xs font-semibold text-white">
              Powering ON {details.targetDevice} automatically… Preparing lock screen unlock
            </p>
          </div>
        )}

        {phase === "entering_password" && (
          <div className="space-y-2 py-0.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                <KeyRound className="size-3.5" />
                Auto-entering user lock password…
              </span>
              <span className="text-[10px] font-mono text-blue-300/70">
                {typedChars}/{(password || "••••").length}
              </span>
            </div>
            <div className="rounded-lg border border-cyan-500/40 bg-[#050b18] px-3 py-2 font-mono text-sm tracking-widest text-white">
              {maskedTyped || " "}
              <span className="inline-block w-1.5 h-3.5 bg-cyan-400 ml-0.5 animate-pulse align-middle" />
            </div>
          </div>
        )}

        {phase === "executing_task" && (
          <div className="flex items-center gap-2.5 py-1">
            <Loader2 className="size-4 text-emerald-400 animate-spin" />
            <div>
              <p className="text-xs font-bold text-emerald-300">
                Device Unlocked! Completing scheduled task…
              </p>
              <p className="text-[11px] text-blue-200/80 truncate">{taskInput}</p>
            </div>
          </div>
        )}

        {phase === "completed" && (
          <div className="flex items-center justify-between gap-2 py-0.5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-bold text-emerald-300">
                  Sequence Complete: Device Turned On, Unlocked &amp; Task Executed
                </p>
                <p className="text-[11px] text-blue-200/80">{taskInput}</p>
              </div>
            </div>
            <Unlock className="size-4 text-emerald-400 shrink-0" />
          </div>
        )}
      </div>

      {/* Password & Scheduled Task Configuration */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-xl border border-blue-500/25 bg-[#070e20] p-2.5 space-y-1">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-blue-300/75 flex items-center gap-1">
            <KeyRound className="size-3 text-cyan-400" />
            Device Lock Password / PIN
          </label>
          <div className="relative flex items-center">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter device password/PIN..."
              className="w-full rounded-lg border border-blue-500/25 bg-[#0c1938] px-2.5 py-1.5 pr-8 text-xs font-mono text-white placeholder:text-blue-300/40 outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 text-blue-300/70 hover:text-white cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-blue-500/25 bg-[#070e20] p-2.5 space-y-1">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-blue-300/75 flex items-center gap-1">
            <Power className="size-3 text-emerald-400" />
            Task to Complete After Unlock
          </label>
          <input
            type="text"
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            placeholder="Describe task to run after power on..."
            className="w-full rounded-lg border border-blue-500/25 bg-[#0c1938] px-2.5 py-1.5 text-xs text-white placeholder:text-blue-300/40 outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Expandable Real OS Companion Bridge */}
      <div className="pt-0.5">
        <button
          type="button"
          onClick={() => setShowOsBridge((v) => !v)}
          className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300 hover:text-white cursor-pointer transition"
        >
          <Terminal className="size-3.5" />
          <span>{showOsBridge ? "Hide" : "Show"} Native Hardware OS Automation Script (ADB / Windows / macOS / Linux)</span>
        </button>

        {showOsBridge && (
          <div className="mt-2 rounded-xl border border-blue-500/25 bg-[#050b18] p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: "androidAdb", label: "Android ADB" },
                    { id: "windows", label: "Windows" },
                    { id: "macos", label: "macOS" },
                    { id: "linux", label: "Linux" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setOsTab(tab.id)}
                    className={cn(
                      "rounded-md px-2 py-1 text-[10px] font-semibold cursor-pointer transition",
                      osTab === tab.id
                        ? "bg-blue-600 text-white"
                        : "bg-[#0c1938] text-blue-300/75 hover:text-white",
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const cmd = details.osCommands[osTab];
                  navigator.clipboard.writeText(cmd);
                  toast.success("OS automation command copied");
                }}
                className="flex items-center gap-1 rounded-md border border-blue-500/30 bg-[#0c1938] px-2 py-1 text-[10px] font-semibold text-blue-200 hover:text-white cursor-pointer"
              >
                <Copy className="size-3" />
                <span>Copy</span>
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-black/70 p-2.5 font-mono text-[11px] text-cyan-200 leading-relaxed">
              {details.osCommands[osTab]}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
