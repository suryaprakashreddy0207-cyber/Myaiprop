import { useEffect, useRef, useState } from "react";

export type BackgroundWorkKind = "chat" | "build";

export interface BackgroundWorkItem {
  id: string;
  kind: BackgroundWorkKind;
  label: string;
  startedAt: number;
  updatedAt: number;
}

const STORAGE_KEY = "myaipro_bg_work_v1";
const EVENT_NAME = "myaipro_bg_work_updated";
const STALE_MS = 12 * 60 * 1000;

function pruneStale(
  map: Record<string, BackgroundWorkItem>,
): Record<string, BackgroundWorkItem> {
  const now = Date.now();
  let changed = false;
  const next: Record<string, BackgroundWorkItem> = {};
  for (const [key, item] of Object.entries(map)) {
    if (item && now - item.updatedAt < STALE_MS) {
      next[key] = item;
    } else {
      changed = true;
    }
  }
  if (changed && typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function getAllBackgroundWork(): Record<string, BackgroundWorkItem> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, BackgroundWorkItem>;
    if (!parsed || typeof parsed !== "object") return {};
    return pruneStale(parsed);
  } catch {
    return {};
  }
}

export function markBackgroundWork(params: {
  id: string;
  kind: BackgroundWorkKind;
  label?: string;
}): void {
  if (typeof window === "undefined" || !params.id) return;
  try {
    const now = Date.now();
    const all = getAllBackgroundWork();
    const existing = all[params.id];
    all[params.id] = {
      id: params.id,
      kind: params.kind,
      label: params.label || existing?.label || (params.kind === "build" ? "App Build" : "AI Chat"),
      startedAt: existing?.startedAt || now,
      updatedAt: now,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // ignore storage errors
  }
}

export function clearBackgroundWork(id: string): void {
  if (typeof window === "undefined" || !id) return;
  try {
    const all = getAllBackgroundWork();
    if (!all[id]) return;
    delete all[id];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // ignore storage errors
  }
}

export function clearBackgroundWorkByKind(kind: BackgroundWorkKind): void {
  if (typeof window === "undefined") return;
  try {
    const all = getAllBackgroundWork();
    let changed = false;
    for (const [key, item] of Object.entries(all)) {
      if (item.kind === kind) {
        delete all[key];
        changed = true;
      }
    }
    if (!changed) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // ignore storage errors
  }
}

export function useBackgroundWork(): Record<string, BackgroundWorkItem> {
  const [items, setItems] = useState<Record<string, BackgroundWorkItem>>(() =>
    getAllBackgroundWork(),
  );
  const lastJsonRef = useRef<string>("");

  useEffect(() => {
    const sync = () => {
      const next = getAllBackgroundWork();
      const json = JSON.stringify(next);
      if (json !== lastJsonRef.current) {
        lastJsonRef.current = json;
        setItems(next);
      }
    };
    sync();
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener("storage", sync);
    const interval = window.setInterval(sync, 2500);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener("storage", sync);
      window.clearInterval(interval);
    };
  }, []);

  return items;
}
