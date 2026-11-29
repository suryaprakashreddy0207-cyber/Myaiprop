const USER_ADDRESS_STORAGE_KEY = "myaipro_user_saved_address";
const VOICE_MINUTES_USED_KEY = "myaipro_voice_minutes_used";
const PRESENTATIONS_COUNT_KEY = "myaipro_presentations_count";
const DEEP_RESEARCH_KEY_PREFIX = "myaipro_research_count_";

export function getActiveSubscription(): null {
  return null;
}

export function hasProSubscription(): boolean {
  return true;
}

export function isFreeUser(): boolean {
  return false;
}

export function getCurrentQuotas() {
  return {
    voiceMinutes: 999999,
    presentations: 999999,
    deepResearchDaily: 999999,
    noCodeCredits: 999999,
    multiplier: 100,
    multiplierLabel: "Unlimited Free",
  };
}

export function getUserCredits(): number {
  return 9999;
}

export function deductUserCredit(): boolean {
  return true;
}

export function addUserCredits(_count: number) {
  // All features are unconditionally free and unlimited.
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
