import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Tv,
  Wifi,
  XCircle,
} from "lucide-react";
import {
  runDeviceNetworkDiagnostics,
  type DeviceDiagnosticReport,
  type DiagnosticStepStatus,
} from "@/lib/device-diagnostics";
import { cn } from "@/lib/utils";

export type DeviceDiagnosticState = {
  status: "awaiting_permission" | "running" | "completed" | "declined";
  targetHint: "wifi" | "tv" | "device" | "mixed";
  originalPrompt: string;
  tvIp?: string;
  report?: DeviceDiagnosticReport;
};

interface DeviceDiagnosticCardProps {
  messageId: string;
  state: DeviceDiagnosticState;
  sending?: boolean;
  onDiagnosticsComplete: (msgId: string, report: DeviceDiagnosticReport, tvIpUsed?: string) => void;
  onDiagnosticsDecline: (msgId: string) => void;
}

function StatusIcon({ status }: { status: DiagnosticStepStatus }) {
  if (status === "pass") return <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0" />;
  if (status === "fail") return <XCircle className="size-3.5 text-red-400 shrink-0" />;
  return <AlertTriangle className="size-3.5 text-amber-400 shrink-0" />;
}

export function DeviceDiagnosticCard({
  messageId,
  state,
  sending,
  onDiagnosticsComplete,
  onDiagnosticsDecline,
}: DeviceDiagnosticCardProps) {
  const [tvIpInput, setTvIpInput] = useState(state.tvIp || "");
  const [isProbing, setIsProbing] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const isRunning = state.status === "running" || isProbing;
  const showsTv = state.targetHint === "tv" || state.targetHint === "mixed";

  const executeChecks = async () => {
    if (isRunning || sending) return;
    setIsProbing(true);
    try {
      const cleanIp = tvIpInput.trim() || undefined;
      const report = await runDeviceNetworkDiagnostics({ tvIp: cleanIp });
      onDiagnosticsComplete(messageId, report, cleanIp);
    } finally {
      setIsProbing(false);
    }
  };

  if (state.status === "declined") {
    return (
      <div className="mt-1.5 w-full max-w-xl rounded-2xl border border-white/[0.1] bg-[#1a1a1a] px-3.5 py-2.5 text-xs text-neutral-400 flex items-center gap-2">
        <ShieldCheck className="size-4 text-neutral-500 shrink-0" />
        <span>Device &amp; Wi-Fi diagnostic permission declined — no local checks were run.</span>
      </div>
    );
  }

  return (
    <div className="mt-1.5 w-full max-w-xl rounded-2xl border border-white/[0.12] bg-[#1a1a1a] p-4 shadow-xl space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-cyan-500/35 bg-cyan-500/15 text-cyan-300">
            {showsTv ? <Tv className="size-4" /> : <Wifi className="size-4" />}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white">
              {showsTv ? "Wi-Fi & Smart TV Connection Check" : "Device Wi-Fi & Network Check"}
            </div>
            <div className="text-[11px] text-neutral-400">
              {state.status === "completed"
                ? `Completed ${state.report?.steps.length || 0} live diagnostic probes`
                : isRunning
                  ? "Running approved network, DNS & local reachability probes…"
                  : "Permission required to inspect your active connection, DNS, and local network"}
            </div>
          </div>
        </div>

        {state.status === "completed" && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-1 text-[11px] text-neutral-300 hover:text-white transition cursor-pointer shrink-0"
          >
            <span>{expanded ? "Hide" : "Details"}</span>
            {expanded ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
          </button>
        )}
      </div>

      {state.status === "awaiting_permission" && !isRunning && (
        <>
          <div className="rounded-xl border border-white/[0.08] bg-[#141414] px-3 py-2.5 text-[11px] text-neutral-300 space-y-1">
            <div className="font-medium text-neutral-200 flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-cyan-400" />
              <span>Checks that will run after you allow:</span>
            </div>
            <ul className="list-disc pl-4 space-y-0.5 text-neutral-400">
              <li>Active Wi-Fi / link speed, latency (RTT), and offline status</li>
              <li>DNS lookup &amp; external internet reachability test</li>
              <li>Local router / gateway &amp; {showsTv ? "Smart TV Wi-Fi endpoint reachability" : "host latency"}</li>
            </ul>
          </div>

          {showsTv && (
            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-neutral-300">
                Smart TV Local IP (optional — e.g. 192.168.1.45)
              </label>
              <input
                type="text"
                value={tvIpInput}
                onChange={(e) => setTvIpInput(e.target.value)}
                placeholder="192.168.1.x (leave blank for general Wi-Fi & Cast check)"
                className="w-full rounded-xl border border-white/[0.12] bg-[#141414] px-3 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-cyan-500/50"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              disabled={sending}
              onClick={() => void executeChecks()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-[#141414] hover:bg-neutral-200 transition cursor-pointer disabled:opacity-50"
            >
              <ShieldCheck className="size-3.5" />
              <span>Allow &amp; Run Check</span>
            </button>
            <button
              type="button"
              disabled={sending}
              onClick={() => onDiagnosticsDecline(messageId)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#141414] px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white transition cursor-pointer disabled:opacity-50"
            >
              <span>Decline</span>
            </button>
          </div>
        </>
      )}

      {isRunning && (
        <div className="flex items-center gap-2 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3 py-2.5 text-xs text-cyan-200">
          <Loader2 className="size-4 animate-spin shrink-0" />
          <span>Inspecting Wi-Fi link, DNS, router gateway, and TV reachability…</span>
        </div>
      )}

      {state.status === "completed" && state.report && expanded && (
        <div className="space-y-2">
          <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.08] bg-[#141414]">
            {state.report.steps.map((step) => (
              <div key={step.id} className="px-3 py-2 flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="mt-0.5">
                    <StatusIcon status={step.status} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-white">{step.label}</div>
                    <div className="text-[11px] text-neutral-400 leading-snug">{step.detail}</div>
                  </div>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                    step.status === "pass"
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : step.status === "fail"
                        ? "bg-red-500/15 text-red-300 border border-red-500/30"
                        : "bg-amber-500/15 text-amber-300 border border-amber-500/30",
                  )}
                >
                  {step.latencyMs !== undefined ? `${step.latencyMs}ms` : step.status}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              disabled={sending}
              onClick={() => void executeChecks()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#141414] px-2.5 py-1 text-[11px] font-medium text-neutral-300 hover:text-white transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className="size-3" />
              <span>Re-run Check</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
