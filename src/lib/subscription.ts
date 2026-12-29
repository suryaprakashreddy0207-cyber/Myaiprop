const USER_ADDRESS_STORAGE_KEY = "myaipro_user_saved_address";
const VOICE_MINUTES_USED_KEY = "myaipro_voice_minutes_used";
const PRESENTATIONS_COUNT_KEY = "myaipro_presentations_count";
const DEEP_RESEARCH_KEY_PREFIX = "myaipro_research_count_";
const PLAN_CREDITS_KEY = "myaipro_plan_credits_v2";
const PLAN_CREDITS_TICK_KEY = "myaipro_credit_last_tick_v2";
const PLAN_CREDITS_ACCUM_KEY = "myaipro_credit_accum_ms_v2";

const PLAN_TIER_KEY = "myaipro_plan_tier_v1";
const PLAN_BILLING_CYCLE_KEY = "myaipro_plan_billing_v1";
const PLAN_UPGRADED_AT_KEY = "myaipro_plan_upgraded_at_v1";

export type PlanTier = "starter" | "pro";
export type BillingCycle = "monthly" | "yearly";

export type ProPlanStatus = {
  tier: PlanTier;
  billingCycle: BillingCycle;
  activatedAt: string | null;
};

export const MAX_PLAN_CREDITS = 100;
export const CREDIT_INTERVAL_MS = 60_000; // 1 credit per minute of active usage

export function getProPlanStatus(): ProPlanStatus {
  if (typeof window === "undefined") {
    return { tier: "starter", billingCycle: "monthly", activatedAt: null };
  }
  try {
    const rawTier = localStorage.getItem(PLAN_TIER_KEY);
    const rawCycle = localStorage.getItem(PLAN_BILLING_CYCLE_KEY);
    const activatedAt = localStorage.getItem(PLAN_UPGRADED_AT_KEY);
    return {
      tier: rawTier === "pro" ? "pro" : "starter",
      billingCycle: rawCycle === "yearly" ? "yearly" : "monthly",
      activatedAt: activatedAt || null,
    };
  } catch {
    return { tier: "starter", billingCycle: "monthly", activatedAt: null };
  }
}

export function activateProPlan(billingCycle: BillingCycle = "monthly"): ProPlanStatus {
  const nowIso = new Date().toISOString();
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(PLAN_TIER_KEY, "pro");
      localStorage.setItem(PLAN_BILLING_CYCLE_KEY, billingCycle);
      localStorage.setItem(PLAN_UPGRADED_AT_KEY, nowIso);
      setUserCredits(MAX_PLAN_CREDITS);
      window.dispatchEvent(
        new CustomEvent("myaipro_subscription_updated", {
          detail: { tier: "pro", billingCycle, activatedAt: nowIso },
        }),
      );
    } catch {
      /* ignore */
    }
  }
  return { tier: "pro", billingCycle, activatedAt: nowIso };
}

export function openProUpgradeModal(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("myaipro_open_pro_upgrade"));
}

export function getActiveSubscription(): ProPlanStatus | null {
  const status = getProPlanStatus();
  return status.tier === "pro" ? status : null;
}

export function hasProSubscription(): boolean {
  return true;
}

export function isFreeUser(): boolean {
  return false;
}

export function getCurrentQuotas() {
  return {
    voiceMinutes: MAX_PLAN_CREDITS,
    presentations: MAX_PLAN_CREDITS,
    deepResearchDaily: MAX_PLAN_CREDITS,
    noCodeCredits: MAX_PLAN_CREDITS,
    multiplier: 1,
    multiplierLabel: "100 Max · 1 credit/min",
  };
}

function clampCredits(value: number): number {
  if (!Number.isFinite(value)) return MAX_PLAN_CREDITS;
  return Math.max(0, Math.min(MAX_PLAN_CREDITS, Math.floor(value)));
}

export function getUserCredits(): number {
  if (typeof window === "undefined") return MAX_PLAN_CREDITS;
  try {
    const raw = localStorage.getItem(PLAN_CREDITS_KEY);
    if (raw === null || raw === "") {
      localStorage.setItem(PLAN_CREDITS_KEY, String(MAX_PLAN_CREDITS));
      return MAX_PLAN_CREDITS;
    }
    const parsed = clampCredits(Number(raw));
    if (String(parsed) !== raw) {
      localStorage.setItem(PLAN_CREDITS_KEY, String(parsed));
    }
    return parsed;
  } catch {
    return MAX_PLAN_CREDITS;
  }
}

export function setUserCredits(nextValue: number): number {
  const clamped = clampCredits(nextValue);
  if (typeof window === "undefined") return clamped;
  try {
    localStorage.setItem(PLAN_CREDITS_KEY, String(clamped));
    window.dispatchEvent(new CustomEvent("myaipro_credits_updated", { detail: { credits: clamped, max: MAX_PLAN_CREDITS } }));
  } catch {
    /* ignore */
  }
  return clamped;
}

export function resetUsageTickTimestamp(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PLAN_CREDITS_TICK_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
}

/**
 * Tracks active foreground app usage and deducts 1 credit per full minute used.
 * Safe across multiple tabs and page refreshes: ignores idle gaps > 2 minutes.
 */
export function deductUsageMinuteCredit(nowMs = Date.now()): number {
  if (typeof window === "undefined") return MAX_PLAN_CREDITS;
  try {
    const currentCredits = getUserCredits();
    const lastTickRaw = Number(localStorage.getItem(PLAN_CREDITS_TICK_KEY) || "0");
    if (!lastTickRaw || !Number.isFinite(lastTickRaw)) {
      localStorage.setItem(PLAN_CREDITS_TICK_KEY, String(nowMs));
      return currentCredits;
    }
    const delta = nowMs - lastTickRaw;
    // Ignore negative clock skew or long background/sleep gaps so we only charge active minutes
    if (delta <= 0 || delta > 120_000) {
      localStorage.setItem(PLAN_CREDITS_TICK_KEY, String(nowMs));
      return currentCredits;
    }
    const accumPrev = Number(localStorage.getItem(PLAN_CREDITS_ACCUM_KEY) || "0");
    const totalAccum = (Number.isFinite(accumPrev) ? accumPrev : 0) + delta;
    localStorage.setItem(PLAN_CREDITS_TICK_KEY, String(nowMs));

    if (totalAccum >= CREDIT_INTERVAL_MS) {
      const minutesToCharge = Math.floor(totalAccum / CREDIT_INTERVAL_MS);
      const remainder = totalAccum % CREDIT_INTERVAL_MS;
      localStorage.setItem(PLAN_CREDITS_ACCUM_KEY, String(remainder));
      return setUserCredits(currentCredits - minutesToCharge);
    }
    localStorage.setItem(PLAN_CREDITS_ACCUM_KEY, String(totalAccum));
    return currentCredits;
  } catch {
    return getUserCredits();
  }
}

export function deductUserCredit(): boolean {
  // Usage is billed automatically at 1 credit per active minute (never double-charged per click).
  return getUserCredits() > 0;
}

export function addUserCredits(count: number) {
  const current = getUserCredits();
  setUserCredits(current + Math.max(0, Math.floor(count || 0)));
}

export function getVoiceMinutesRemaining(): { used: number; total: number; remaining: number } {
  const quotas = getCurrentQuotas();
  if (typeof window === "undefined") {
    return { used: 0, total: quotas.voiceMinutes, remaining: quotas.voiceMinutes };
  }
  try {
    const used = Number(localStorage.getItem(VOICE_MINUTES_USED_KEY) || "0");
    return { used, total: quotas.voiceMinutes, remaining: quotas.voiceMinutes };
  } catch {
    return { used: 0, total: quotas.voiceMinutes, remaining: quotas.voiceMinutes };
  }
}

export function addVoiceMinutesUsed(minutes: number) {
  if (typeof window === "undefined") return;
  try {
    const { used, total } = getVoiceMinutesRemaining();
    const next = Math.round((used + minutes) * 10) / 10;
    localStorage.setItem(VOICE_MINUTES_USED_KEY, String(next));
    window.dispatchEvent(new CustomEvent("myaipro_voice_usage_updated", { detail: { used: next, total } }));
  } catch {
    /* ignore */
  }
}

export function canUseVoiceAssistant(): boolean {
  return true;
}

export function getPresentationsRemaining(): { used: number; total: number; remaining: number } {
  const quotas = getCurrentQuotas();
  if (typeof window === "undefined") {
    return { used: 0, total: quotas.presentations, remaining: quotas.presentations };
  }
  try {
    const used = Number(localStorage.getItem(PRESENTATIONS_COUNT_KEY) || "0");
    return { used, total: quotas.presentations, remaining: quotas.presentations };
  } catch {
    return { used: 0, total: quotas.presentations, remaining: quotas.presentations };
  }
}

export function consumePresentationCredit(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const { used, total } = getPresentationsRemaining();
    const next = used + 1;
    localStorage.setItem(PRESENTATIONS_COUNT_KEY, String(next));
    window.dispatchEvent(new CustomEvent("myaipro_presentations_updated", { detail: { used: next, total } }));
  } catch {
    /* ignore */
  }
  return true;
}

function getTodayKey(): string {
  const today = new Date().toISOString().slice(0, 10);
  return `${DEEP_RESEARCH_KEY_PREFIX}${today}`;
}

export function getDeepResearchRemainingToday(): { used: number; total: number; remaining: number } {
  const quotas = getCurrentQuotas();
  if (typeof window === "undefined") {
    return { used: 0, total: quotas.deepResearchDaily, remaining: quotas.deepResearchDaily };
  }
  try {
    const used = Number(localStorage.getItem(getTodayKey()) || "0");
    return { used, total: quotas.deepResearchDaily, remaining: quotas.deepResearchDaily };
  } catch {
    return { used: 0, total: quotas.deepResearchDaily, remaining: quotas.deepResearchDaily };
  }
}

export function consumeDeepResearchCredit(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const { used, total } = getDeepResearchRemainingToday();
    const next = used + 1;
    localStorage.setItem(getTodayKey(), String(next));
    window.dispatchEvent(new CustomEvent("myaipro_research_quota_updated", { detail: { used: next, total } }));
  } catch {
    /* ignore */
  }
  return true;
}

export function getUserAddress(): string {
  if (typeof window === "undefined") return "Indiranagar, Bengaluru, Karnataka 560038, India";
  try {
    return localStorage.getItem(USER_ADDRESS_STORAGE_KEY) || "Indiranagar, Bengaluru, Karnataka 560038, India";
  } catch {
    return "Indiranagar, Bengaluru, Karnataka 560038, India";
  }
}

export function setUserAddress(address: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(USER_ADDRESS_STORAGE_KEY, address.trim());
    window.dispatchEvent(new CustomEvent("myaipro_address_updated", { detail: address.trim() }));
  } catch {
    /* ignore */
  }
}
