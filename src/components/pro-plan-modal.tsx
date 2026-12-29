import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Check, Crown, Sparkles, X, Zap } from "lucide-react";
import { toast } from "sonner";
import {
  activateProPlan,
  getProPlanStatus,
  MAX_PLAN_CREDITS,
  type BillingCycle,
  type ProPlanStatus,
} from "@/lib/subscription";

const PRO_FEATURES = [
  "Priority MyGen 2.0 Terra generation & unlimited design edits",
  "Instant publishing, custom preview sizes & shareable live links",
  "Built-in App Database, User Auth controls, Storage & Backups",
  "Priority Voice Assistant, Deep Research & Presentation decks",
  "Full daily credits allowance with instant Pro refills",
];

const STARTER_FEATURES = [
  "Standard AI chat & app builder access",
  "Local workspace previews & exports",
  "Standard daily credit allowance",
];

export function ProPlanModal() {
  const [open, setOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("yearly");
  const [planStatus, setPlanStatus] = useState<ProPlanStatus>(() => getProPlanStatus());
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });

  useEffect(() => {
    setPlanStatus(getProPlanStatus());

    const checkUpgradeQuery = () => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams(window.location.search);
      if (params.get("upgrade") === "pro") {
        setOpen(true);
        params.delete("upgrade");
        const nextSearch = params.toString();
        const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
        window.history.replaceState(window.history.state, "", nextUrl);
      }
    };

    checkUpgradeQuery();

    const handleOpenModal = () => {
      setPlanStatus(getProPlanStatus());
      setOpen(true);
    };

    const handleSubUpdated = () => {
      setPlanStatus(getProPlanStatus());
    };

    window.addEventListener("myaipro_open_pro_upgrade", handleOpenModal);
    window.addEventListener("myaipro_subscription_updated", handleSubUpdated);
    window.addEventListener("popstate", checkUpgradeQuery);

    return () => {
      window.removeEventListener("myaipro_open_pro_upgrade", handleOpenModal);
      window.removeEventListener("myaipro_subscription_updated", handleSubUpdated);
      window.removeEventListener("popstate", checkUpgradeQuery);
    };
  }, [searchStr]);

  if (!open) return null;

  const isPro = planStatus.tier === "pro";
  const monthlyPrice = billingCycle === "yearly" ? "$16" : "$20";

  const handleUpgrade = () => {
    const updated = activateProPlan(billingCycle);
    setPlanStatus(updated);
    toast.success(`MyGen Pro Plan activated (${billingCycle}) — credits refilled to ${MAX_PLAN_CREDITS}!`);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label="Upgrade to MyGen Pro Plan"
    >
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/[0.1] bg-[#141416] text-neutral-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/35 bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-blue-300">
              <Crown className="size-3.5" />
              <span>MyGen Pro Plan</span>
            </div>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-white">
              {isPro ? "Your MyGen Pro Plan is Active" : "Upgrade to MyGen Pro Plan"}
            </h2>
            <p className="mt-1 text-xs text-neutral-400">
              Build, publish, and scale full-stack AI apps faster with priority MyGen infrastructure.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#242426] border border-white/[0.08] text-neutral-300 hover:bg-[#2d2d30] hover:text-white transition cursor-pointer"
            aria-label="Close Pro Plan dialog"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-2 border-b border-white/[0.06] bg-[#18181b] px-6 py-3">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              billingCycle === "monthly"
                ? "bg-white text-neutral-950 shadow-sm"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("yearly")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              billingCycle === "yearly"
                ? "bg-white text-neutral-950 shadow-sm"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <span>Yearly</span>
            <span className="rounded-md bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
              Save 20%
            </span>
          </button>
        </div>

        {/* Plan Comparison */}
        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
          {/* Starter Tier */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#1c1c1f] p-5">
            <div>
              <div className="text-sm font-semibold text-neutral-200">Starter</div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-white">$0</span>
                <span className="text-xs text-neutral-400">/ month</span>
              </div>
              <p className="mt-1.5 text-xs text-neutral-400">
                Everything to explore AI chat and rapid prototypes.
              </p>
              <ul className="mt-4 space-y-2.5">
                {STARTER_FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-neutral-300">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-neutral-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#242428] px-3 py-2 text-center text-xs font-medium text-neutral-400">
              {isPro ? "Included in your account" : "Current Workspace Tier"}
            </div>
          </div>

          {/* Pro Tier */}
          <div className="flex flex-col justify-between rounded-2xl border border-blue-500/60 bg-gradient-to-b from-[#17213a] to-[#141824] p-5 shadow-lg shadow-blue-950/30">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                  <Sparkles className="size-4 text-blue-400" />
                  <span>MyGen Pro</span>
                </span>
                <span className="rounded-md bg-blue-600/30 border border-blue-400/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-200">
                  Recommended
                </span>
              </div>

              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-white">{monthlyPrice}</span>
                <span className="text-xs text-blue-200/80">
                  / month {billingCycle === "yearly" ? "(billed annually)" : ""}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-blue-100/75">
                Full production power for builders, startups, and teams.
              </p>

              <ul className="mt-4 space-y-2.5">
                {PRO_FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-neutral-100">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-blue-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={handleUpgrade}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-600/25 transition cursor-pointer"
            >
              <Zap className="size-4" />
              <span>{isPro ? "Refill Credits & Renew Pro" : "Upgrade to Pro Plan"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
