import { useCallback, useEffect, useState } from "react";
import { getActiveUserStorageKey } from "@/lib/user-session";
import type { CoworkAction } from "@/lib/cowork.functions";

export type MayaTaskCategory =
  | "install"
  | "walk_app"
  | "download"
  | "code"
  | "paint"
  | "automation"
  | "general";

export type MayaTaskStatus = "pending_confirm" | "completed" | "cancelled" | "scheduled";

export interface MayaTaskRecord {
  id: string;
  title: string;
  description?: string;
  category: MayaTaskCategory;
  status: MayaTaskStatus;
  listName: string;
  createdAt: number;
  updatedAt: number;
  action?: CoworkAction;
}

const EVENT_NAME = "maya-tasks-updated";

function storageKey() {
  return getActiveUserStorageKey("maya_tasks_v1");
}

export function loadMayaTasks(): MayaTaskRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(storageKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMayaTasks(tasks: MayaTaskRecord[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(storageKey(), JSON.stringify(tasks.slice(0, 100)));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // ignore storage quota errors
  }
}

export function inferCategoryFromAction(act?: CoworkAction): MayaTaskCategory {
  if (!act) return "general";
  if (act.type === "install_app") return "install";
  if (act.type === "download_file") return "download";
  if (act.type === "app_launcher" || act.type === "browser_nav") return "walk_app";
  if (act.type === "code_execution") return "code";
  if (act.type === "painting") return "paint";
  if (act.type === "device_automation") return "automation";
  return "general";
}

export function addMayaTask(input: {
  title: string;
  description?: string;
  category?: MayaTaskCategory;
  status?: MayaTaskStatus;
  listName?: string;
  action?: CoworkAction;
}): MayaTaskRecord {
  const now = Date.now();
  const next: MayaTaskRecord = {
    id: `mt-${now}-${Math.random().toString(36).slice(2, 6)}`,
    title: input.title,
    description: input.description,
    category: input.category || inferCategoryFromAction(input.action),
    status: input.status || "pending_confirm",
    listName: input.listName || "My Tasks",
    createdAt: now,
    updatedAt: now,
    action: input.action,
  };
  const existing = loadMayaTasks();
  saveMayaTasks([next, ...existing]);
  return next;
}

export function updateMayaTaskStatus(id: string, status: MayaTaskStatus) {
  const existing = loadMayaTasks();
  const updated = existing.map((t) =>
    t.id === id ? { ...t, status, updatedAt: Date.now() } : t,
  );
  saveMayaTasks(updated);
}

export function deleteMayaTask(id: string) {
  const existing = loadMayaTasks();
  saveMayaTasks(existing.filter((t) => t.id !== id));
}

export function useMayaTasks() {
  const [tasks, setTasks] = useState<MayaTaskRecord[]>(() => loadMayaTasks());

  const refresh = useCallback(() => {
    setTasks(loadMayaTasks());
  }, []);

  useEffect(() => {
    refresh();
    const handler = () => refresh();
    window.addEventListener(EVENT_NAME, handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener(EVENT_NAME, handler);
      window.removeEventListener("storage", handler);
    };
  }, [refresh]);

  return {
    tasks,
    addTask: addMayaTask,
    updateStatus: updateMayaTaskStatus,
    removeTask: deleteMayaTask,
    clearCompleted: () => {
      saveMayaTasks(loadMayaTasks().filter((t) => t.status !== "completed" && t.status !== "cancelled"));
    },
    refresh,
  };
}
