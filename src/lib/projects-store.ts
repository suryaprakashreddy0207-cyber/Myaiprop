import { db, auth } from "@/lib/firebase";
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import { getActiveUserSession, getActiveUserStorageKey } from "@/lib/user-session";

export interface ProjectSource {
  id: string;
  type: "drive" | "sheet" | "gmail" | "file";
  title: string;
  snippet?: string;
  mimeType?: string;
  size?: string;
  link?: string;
  addedAt: string;
}

export interface ProjectChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
  senderName?: string;
  senderEmail?: string;
  senderId?: string;
  senderAvatar?: string;
}

export interface ProjectShareEntry {
  recipientEmail: string;
  senderUid: string;
  senderName: string;
  senderEmail: string;
  sharedAt: string;
}

export interface ProjectItem {
  id: string;
  userId: string;
  title: string;
  description?: string;
  instructions?: string;
  address?: string;
  category?: "Homework" | "Investing" | "Writing" | "General";
  sharedWith: string[];
  isShared: boolean;
  aiEnabled?: boolean;
  sources: ProjectSource[];
  createdAt: string;
  updatedAt: string;
  ownerName?: string;
  ownerEmail?: string;
  sharedByUid?: string;
  sharedByName?: string;
  sharedByEmail?: string;
  shareEntries?: ProjectShareEntry[];
}

const LOCAL_STORAGE_PROJECTS_KEY = "myaipro_projects_v1";
const LOCAL_STORAGE_PROJECT_MSGS_PREFIX = "myaipro_project_msgs_";
const DELETED_PROJECT_IDS_KEY = "myaipro_deleted_project_ids_v1";

function getProjectsStorageKey(): string {
  return getActiveUserStorageKey(LOCAL_STORAGE_PROJECTS_KEY);
}

function getProjectMsgsStorageKey(projectId: string): string {
  return getActiveUserStorageKey(`${LOCAL_STORAGE_PROJECT_MSGS_PREFIX}${projectId}`);
}

export function getDeletedProjectIdsSet(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(getActiveUserStorageKey(DELETED_PROJECT_IDS_KEY));
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

export function markProjectDeleted(projectId: string): void {
  if (typeof window === "undefined") return;
  try {
    const key = getActiveUserStorageKey(DELETED_PROJECT_IDS_KEY);
    const current = getDeletedProjectIdsSet();
    current.add(projectId);
    localStorage.setItem(key, JSON.stringify(Array.from(current)));
  } catch {
    // ignore
  }
}

// Get current active user ID (or persistent guest fallback)
export function getCurrentUserId(): string {
  const session = getActiveUserSession();
  if (session?.uid) return session.uid;
  if (typeof window !== "undefined" && auth.currentUser) {
    return auth.currentUser.uid;
  }
  if (typeof window !== "undefined") {
    let guestId = localStorage.getItem("myaipro_guest_id");
    if (!guestId) {
      guestId = `guest-${Math.random().toString(36).slice(2, 9)}`;
      localStorage.setItem("myaipro_guest_id", guestId);
    }
    return guestId;
  }
  return "guest-user";
}

export function getCurrentUserEmail(): string {
  const session = getActiveUserSession();
  if (session?.email) return session.email.toLowerCase();
  if (typeof window !== "undefined" && auth.currentUser?.email) {
    return auth.currentUser.email.toLowerCase();
  }
  return "guest@myaipro.app";
}

export function getCurrentUserDisplayName(): string {
  const session = getActiveUserSession();
  if (session?.displayName?.trim()) return session.displayName.trim();
  if (typeof window !== "undefined" && auth.currentUser?.displayName?.trim()) {
    return auth.currentUser.displayName.trim();
  }
  const email = getCurrentUserEmail();
  const prefix = email.split("@")[0] || "User";
  return prefix.charAt(0).toUpperCase() + prefix.slice(1);
}

// Local storage helpers
export function getLocalProjects(): ProjectItem[] {
  if (typeof window === "undefined") return [];
  try {
    const deleted = getDeletedProjectIdsSet();
    const key = getProjectsStorageKey();
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((p: ProjectItem) => p?.id && !deleted.has(p.id))
        : [];
    }
    // For returning users, migrate legacy global projects if present
    const session = getActiveUserSession();
    if (session && !session.isNewUser) {
      const legacy = localStorage.getItem(LOCAL_STORAGE_PROJECTS_KEY);
      if (legacy) {
        const parsed = JSON.parse(legacy);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const cleaned = parsed.filter((p: ProjectItem) => p?.id && !deleted.has(p.id));
          localStorage.setItem(key, JSON.stringify(cleaned));
          return cleaned;
        }
      }
    }
    return [];
  } catch {
    return [];
  }
}

export function saveLocalProjects(projects: ProjectItem[]) {
  if (typeof window === "undefined") return;
  try {
    const deleted = getDeletedProjectIdsSet();
    const cleaned = projects.filter((p) => p?.id && !deleted.has(p.id));
    const key = getProjectsStorageKey();
    localStorage.setItem(key, JSON.stringify(cleaned));
    window.dispatchEvent(new CustomEvent("myaipro_projects_updated", { detail: cleaned }));
  } catch {
    // ignore
  }
}

export function getLocalProjectMessages(projectId: string): ProjectChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const key = getProjectMsgsStorageKey(projectId);
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      return JSON.parse(raw);
    }
    const session = getActiveUserSession();
    if (session && !session.isNewUser) {
      const legacy = localStorage.getItem(`${LOCAL_STORAGE_PROJECT_MSGS_PREFIX}${projectId}`);
      if (legacy) return JSON.parse(legacy);
    }
    return [];
  } catch {
    return [];
  }
}

export function saveLocalProjectMessages(projectId: string, msgs: ProjectChatMessage[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(getProjectMsgsStorageKey(projectId), JSON.stringify(msgs));
  } catch {
    // ignore
  }
}

function normalizeProjectDoc(id: string, data: any): ProjectItem {
  return {
    id,
    userId: data.userId || "",
    title: data.title || "Untitled Project",
    description: data.description || "",
    instructions: data.instructions || "",
    address: data.address || "",
    category: data.category || "General",
    sharedWith: Array.isArray(data.sharedWith)
      ? data.sharedWith.map((e: any) => String(e).toLowerCase())
      : [],
    isShared: !!data.isShared,
    sources: Array.isArray(data.sources) ? data.sources : [],
    createdAt: data.createdAt || new Date().toISOString(),
    updatedAt: data.updatedAt || new Date().toISOString(),
    ownerName: data.ownerName,
    ownerEmail: data.ownerEmail,
    sharedByUid: data.sharedByUid,
    sharedByName: data.sharedByName,
    sharedByEmail: data.sharedByEmail,
    shareEntries: Array.isArray(data.shareEntries) ? data.shareEntries : undefined,
  };
}

function isProjectVisibleToUser(p: ProjectItem, uid: string, email: string): boolean {
  const cleanEmail = email.toLowerCase();
  if (p.userId === uid) return true;
  if (p.ownerEmail && p.ownerEmail.toLowerCase() === cleanEmail) return true;
  if (p.sharedByEmail && p.sharedByEmail.toLowerCase() === cleanEmail) return true;
  if ((p.sharedWith || []).some((e) => e.toLowerCase() === cleanEmail)) return true;
  return false;
}

// Fetch all projects (Local first, merged with Firestore + shared projects from server)
export async function fetchProjects(): Promise<ProjectItem[]> {
  const uid = getCurrentUserId();
  const email = getCurrentUserEmail();
  const deleted = getDeletedProjectIdsSet();
  const local = getLocalProjects();

  const serverShareFetch = async (): Promise<ProjectItem[]> => {
    if (!email || email === "guest@myaipro.app") return [];
    try {
      const res = await fetch("/api/projects/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "list_for_user", userEmail: email }),
      });
      if (!res.ok) return [];
      const data = await res.json();
      if (Array.isArray(data.projects)) {
        return data.projects.map((p: any) => normalizeProjectDoc(p.id, p));
      }
    } catch {
      // ignore offline
    }
    return [];
  };

  const firestoreSync = async (): Promise<ProjectItem[]> => {
    const map = new Map<string, ProjectItem>();
    for (const p of local) {
      if (!deleted.has(p.id)) map.set(p.id, p);
    }

    const [firestoreResult, sharedResult] = await Promise.allSettled([
      getDocs(collection(db, "projects")),
      serverShareFetch(),
    ]);

    if (firestoreResult.status === "fulfilled" && !firestoreResult.value.empty) {
      firestoreResult.value.forEach((d) => {
        if (deleted.has(d.id)) return;
        const proj = normalizeProjectDoc(d.id, d.data());
        if (isProjectVisibleToUser(proj, uid, email)) {
          map.set(proj.id, proj);
        }
      });
    }

    if (sharedResult.status === "fulfilled") {
      for (const sp of sharedResult.value) {
        if (!deleted.has(sp.id)) {
          map.set(sp.id, sp);
        }
      }
    }

    const merged = Array.from(map.values())
      .filter((p) => !deleted.has(p.id))
      .sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
    saveLocalProjects(merged);
    return merged;
  };

  const timeoutPromise = new Promise<ProjectItem[]>((resolve) => {
    setTimeout(() => resolve(local), 1800);
  });

  return Promise.race([firestoreSync(), timeoutPromise]);
}

// Get single project
export async function getProjectById(projectId: string): Promise<ProjectItem | null> {
  const deleted = getDeletedProjectIdsSet();
  if (deleted.has(projectId)) return null;

  const local = getLocalProjects();
  const found = local.find((p) => p.id === projectId);

  try {
    const docRef = doc(db, "projects", projectId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const p = normalizeProjectDoc(snap.id, snap.data());
      const next = local.filter((x) => x.id !== projectId).concat(p);
      saveLocalProjects(next);
      return p;
    }
  } catch {
    // ignore
  }

  if (found) return found;

  // Fallback to server share records if this project was shared directly to the user
  try {
    const email = getCurrentUserEmail();
    if (email && email !== "guest@myaipro.app") {
      const res = await fetch("/api/projects/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "list_for_user", userEmail: email }),
      });
      if (res.ok) {
        const data = await res.json();
        const hit = (data.projects || []).find((x: any) => x.id === projectId);
        if (hit) {
          const p = normalizeProjectDoc(hit.id, hit);
          saveLocalProjects([...local, p]);
          return p;
        }
      }
    }
  } catch {
    // ignore
  }

  return null;
}

// Create project (Instant 0ms latency!)
export async function createProject(params: {
  title: string;
  category?: "Homework" | "Investing" | "Writing" | "General";
  instructions?: string;
  description?: string;
  address?: string;
}): Promise<ProjectItem> {
  const uid = getCurrentUserId();
  const ownerEmail = getCurrentUserEmail();
  const ownerName = getCurrentUserDisplayName();
  const id = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();

  const newProj: ProjectItem = {
    id,
    userId: uid,
    title: params.title.trim(),
    category: params.category || "General",
    instructions: params.instructions?.trim() || "",
    description: params.description?.trim() || "",
    address: params.address?.trim() || "",
    sharedWith: [],
    isShared: false,
    sources: [],
    createdAt: now,
    updatedAt: now,
    ownerName,
    ownerEmail,
  };

  const local = getLocalProjects();
  saveLocalProjects([newProj, ...local.filter((p) => p.id !== id)]);

  setDoc(doc(db, "projects", id), newProj).catch((e) => {
    console.warn("Firestore create project offline sync queued:", e);
  });

  return newProj;
}

// Update project
export async function updateProject(
  projectId: string,
  updates: Partial<ProjectItem>,
): Promise<void> {
  const nextUpdatedAt = new Date().toISOString();
  const local = getLocalProjects();
  let targetProject: ProjectItem | undefined;
  const updated = local.map((p) => {
    if (p.id === projectId) {
      targetProject = { ...p, ...updates, updatedAt: nextUpdatedAt };
      return targetProject;
    }
    return p;
  });
  saveLocalProjects(updated);

  try {
    await setDoc(
      doc(db, "projects", projectId),
      {
        ...(targetProject || updates),
        ...updates,
        updatedAt: nextUpdatedAt,
      },
      { merge: true },
    );
  } catch {
    // ignore
  }
}

// Delete project everywhere (local, Firestore, and shared-projects server registry)
export async function deleteProject(projectId: string): Promise<void> {
  markProjectDeleted(projectId);
  const local = getLocalProjects();
  saveLocalProjects(local.filter((p) => p.id !== projectId));

  try {
    if (typeof window !== "undefined") {
      localStorage.removeItem(getProjectMsgsStorageKey(projectId));
    }
  } catch {
    // ignore
  }

  await Promise.allSettled([
    deleteDoc(doc(db, "projects", projectId)),
    fetch("/api/projects/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_project", projectId }),
    }),
  ]);
}

// Share project strictly by email — saves sender attribution and emails the recipient
export async function shareProjectWithEmail(
  projectId: string,
  email: string,
): Promise<{ success: boolean; emailSent: boolean; emailError?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid recipient email address.");
  }

  const local = getLocalProjects();
  const target = local.find((p) => p.id === projectId) || (await getProjectById(projectId));
  if (!target) throw new Error("Project not found");

  const senderUid = getCurrentUserId();
  const senderEmail = getCurrentUserEmail();
  const senderName = getCurrentUserDisplayName();
  const sharedAt = new Date().toISOString();

  const existingShared = new Set((target.sharedWith || []).map((e) => e.toLowerCase()));
  existingShared.add(cleanEmail);
  const updatedSharedWith = Array.from(existingShared);

  const prevEntries = (target.shareEntries || []).filter(
    (entry) => entry.recipientEmail.toLowerCase() !== cleanEmail,
  );
  const updatedEntries: ProjectShareEntry[] = [
    ...prevEntries,
    {
      recipientEmail: cleanEmail,
      senderUid,
      senderName,
      senderEmail,
      sharedAt,
    },
  ];

  const updates: Partial<ProjectItem> = {
    isShared: true,
    sharedWith: updatedSharedWith,
    ownerName: target.ownerName || senderName,
    ownerEmail: target.ownerEmail || senderEmail,
    sharedByUid: senderUid,
    sharedByName: senderName,
    sharedByEmail: senderEmail,
    shareEntries: updatedEntries,
  };

  await updateProject(projectId, updates);

  const snapshot: ProjectItem = {
    ...target,
    ...updates,
    updatedAt: sharedAt,
  };

  let emailSent = false;
  let emailError: string | undefined;

  try {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const res = await fetch("/api/projects/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "share",
        recipientEmail: cleanEmail,
        sender: {
          uid: senderUid,
          name: senderName,
          email: senderEmail,
        },
        project: snapshot,
        origin,
      }),
    });
    const data = await res.json().catch(() => ({}));
    emailSent = Boolean(data?.emailSent);
    emailError = data?.emailError;
  } catch {
    emailError = "Could not reach email notification service.";
  }

  return { success: true, emailSent, emailError };
}

// Add source to project
export async function addSourceToProject(
  projectId: string,
  source: Omit<ProjectSource, "id" | "addedAt">,
): Promise<ProjectSource> {
  const newSource: ProjectSource = {
    ...source,
    id: `src-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    addedAt: new Date().toISOString(),
  };

  const local = getLocalProjects();
  const proj = local.find((p) => p.id === projectId);
  if (proj) {
    const updatedSources = [newSource, ...(proj.sources || [])];
    await updateProject(projectId, { sources: updatedSources });
  }

  return newSource;
}

// Remove source from project
export async function removeSourceFromProject(
  projectId: string,
  sourceId: string,
): Promise<void> {
  const local = getLocalProjects();
  const proj = local.find((p) => p.id === projectId);
  if (proj) {
    const updatedSources = (proj.sources || []).filter((s) => s.id !== sourceId);
    await updateProject(projectId, { sources: updatedSources });
  }
}

// Add message to project chat
export async function addProjectChatMessage(
  projectId: string,
  role: "user" | "assistant" | "system",
  content: string,
  metadata?: {
    senderName?: string;
    senderEmail?: string;
    senderId?: string;
    senderAvatar?: string;
  },
): Promise<ProjectChatMessage> {
  const newMsg: ProjectChatMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    role,
    content,
    created_at: new Date().toISOString(),
    senderName: metadata?.senderName,
    senderEmail: metadata?.senderEmail,
    senderId: metadata?.senderId,
    senderAvatar: metadata?.senderAvatar,
  };

  const existing = getLocalProjectMessages(projectId);
  const updated = [...existing, newMsg];
  saveLocalProjectMessages(projectId, updated);

  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(
        new CustomEvent("myaipro_project_msgs_updated", {
          detail: { projectId, message: newMsg, messages: updated },
        }),
      );
    } catch {
      // ignore
    }
  }

  try {
    const msgDoc = doc(db, "projects", projectId, "messages", newMsg.id);
    setDoc(msgDoc, newMsg).catch(() => {});
  } catch {
    // ignore
  }

  return newMsg;
}

export function getProjectAiEnabled(projectId: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    const val = localStorage.getItem(`myaipro_proj_ai_enabled_${projectId}`);
    if (val === null) return true;
    return val === "true";
  } catch {
    return true;
  }
}

export function setProjectAiEnabled(projectId: string, enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`myaipro_proj_ai_enabled_${projectId}`, String(enabled));
    window.dispatchEvent(
      new CustomEvent("myaipro_project_ai_toggled", {
        detail: { projectId, enabled },
      }),
    );
  } catch {
    // ignore
  }
}
