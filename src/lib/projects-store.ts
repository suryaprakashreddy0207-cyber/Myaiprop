import { db, auth } from "@/lib/firebase";
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";
import { getActiveUserSession, getActiveUserStorageKey } from "@/lib/user-session";
import { withBasePath } from "@/lib/base-path";

enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
  };
}

function logFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
  };
  console.warn("Firestore Sync Warning:", JSON.stringify(errInfo));
}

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
  const result = new Set<string>();
  const readKey = (k: string) => {
    try {
      const raw = localStorage.getItem(k);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item) result.add(String(item));
        }
      }
    } catch {
      // ignore
    }
  };
  readKey(getActiveUserStorageKey(DELETED_PROJECT_IDS_KEY));
  readKey(DELETED_PROJECT_IDS_KEY);
  return result;
}

export function markProjectDeleted(projectId: string): void {
  if (typeof window === "undefined") return;
  try {
    const scopedKey = getActiveUserStorageKey(DELETED_PROJECT_IDS_KEY);
    const current = getDeletedProjectIdsSet();
    current.add(projectId);
    const serialized = JSON.stringify(Array.from(current));
    localStorage.setItem(scopedKey, serialized);
    localStorage.setItem(DELETED_PROJECT_IDS_KEY, serialized);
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
    const sorted = deduplicateProjectMessages(msgs);
    localStorage.setItem(getProjectMsgsStorageKey(projectId), JSON.stringify(sorted));
  } catch {
    // ignore
  }
}

export function deduplicateProjectMessages(list: ProjectChatMessage[]): ProjectChatMessage[] {
  const map = new Map<string, ProjectChatMessage>();
  for (const m of list) {
    if (!m?.id || typeof m.content !== "string") continue;
    map.set(m.id, m);
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );
}

export async function syncProjectMessages(projectId: string): Promise<ProjectChatMessage[]> {
  const local = getLocalProjectMessages(projectId);
  const merged: ProjectChatMessage[] = [...local];

  const fetchServerMsgs = async (): Promise<ProjectChatMessage[]> => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      try {
        const res = await fetch(withBasePath("/api/projects/share"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "list_messages", projectId }),
          signal: controller.signal,
        });
        if (!res.ok) return [];
        const data = await res.json();
        return Array.isArray(data.messages) ? data.messages : [];
      } finally {
        clearTimeout(timer);
      }
    } catch {
      return [];
    }
  };

  const fetchFirestoreMsgs = async (): Promise<ProjectChatMessage[]> => {
    try {
      const q = query(
        collection(db, "projects", projectId, "messages"),
        orderBy("created_at", "asc"),
      );
      const snap = await Promise.race([
        getDocs(q),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000)),
      ]);
      if (!snap) return [];
      const out: ProjectChatMessage[] = [];
      snap.forEach((d) => {
        const data = d.data() as ProjectChatMessage;
        if (data?.id && typeof data.content === "string") out.push(data);
      });
      return out;
    } catch {
      return [];
    }
  };

  const [serverMsgs, fsMsgs] = await Promise.all([fetchServerMsgs(), fetchFirestoreMsgs()]);
  merged.push(...serverMsgs, ...fsMsgs);
  const next = deduplicateProjectMessages(merged);
  saveLocalProjectMessages(projectId, next);
  return next;
}

export function subscribeToProjectMessages(
  projectId: string,
  onMessages: (msgs: ProjectChatMessage[]) => void,
): () => void {
  let active = true;

  const mergeAndEmit = (incoming: ProjectChatMessage[]) => {
    if (!active) return;
    const merged = deduplicateProjectMessages([...getLocalProjectMessages(projectId), ...incoming]);
    saveLocalProjectMessages(projectId, merged);
    onMessages(merged);
  };

  // Initial fast server + Firestore sync
  void syncProjectMessages(projectId).then((msgs) => {
    if (active) onMessages(msgs);
  });

  // Live Firestore subcollection subscription
  let unsubFirestore: (() => void) | undefined;
  try {
    const q = query(
      collection(db, "projects", projectId, "messages"),
      orderBy("created_at", "asc"),
    );
    unsubFirestore = onSnapshot(
      q,
      (snap) => {
        const fsMsgs: ProjectChatMessage[] = [];
        snap.forEach((d) => {
          const data = d.data() as ProjectChatMessage;
          if (data?.id && typeof data.content === "string") fsMsgs.push(data);
        });
        if (fsMsgs.length > 0) mergeAndEmit(fsMsgs);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, `projects/${projectId}/messages`);
      },
    );
  } catch {
    // ignore if offline
  }

  // Fallback polling for cross-user live chat when collaborator uses email OTP session without Firebase auth
  const timer = setInterval(() => {
    void syncProjectMessages(projectId).then((msgs) => {
      if (active) onMessages(msgs);
    });
  }, 2500);

  return () => {
    active = false;
    clearInterval(timer);
    if (unsubFirestore) unsubFirestore();
  };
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
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      try {
        const res = await fetch(withBasePath("/api/projects/share"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "list_for_user", userEmail: email }),
          signal: controller.signal,
        });
        if (!res.ok) return [];
        const data = await res.json();
        if (Array.isArray(data.projects)) {
          return data.projects.map((p: any) => normalizeProjectDoc(p.id, p));
        }
      } finally {
        clearTimeout(timer);
      }
    } catch {
      // ignore offline
    }
    return [];
  };

  const firestoreDocsWithTimeout = async () => {
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 1800));
    try {
      return await Promise.race([getDocs(collection(db, "projects")), timeout]);
    } catch {
      return null;
    }
  };

  const [firestoreSnap, sharedProjects] = await Promise.all([
    firestoreDocsWithTimeout(),
    serverShareFetch(),
  ]);

  const map = new Map<string, ProjectItem>();
  for (const p of local) {
    if (!deleted.has(p.id)) map.set(p.id, p);
  }

  if (firestoreSnap && !firestoreSnap.empty) {
    firestoreSnap.forEach((d) => {
      if (deleted.has(d.id)) return;
      const proj = normalizeProjectDoc(d.id, d.data());
      if (isProjectVisibleToUser(proj, uid, email)) {
        map.set(proj.id, proj);
      }
    });
  }

  for (const sp of sharedProjects) {
    if (!deleted.has(sp.id)) {
      map.set(sp.id, sp);
    }
  }

  const latestDeleted = getDeletedProjectIdsSet();
  const merged = Array.from(map.values())
    .filter((p) => !latestDeleted.has(p.id))
    .sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  saveLocalProjects(merged);
  return merged;
}

// Get single project (checks local, Firestore with timeout, and /api/projects/share by projectId/email)
export async function getProjectById(projectId: string): Promise<ProjectItem | null> {
  const deleted = getDeletedProjectIdsSet();
  if (deleted.has(projectId)) return null;

  const local = getLocalProjects();
  const found = local.find((p) => p.id === projectId);

  try {
    const docRef = doc(db, "projects", projectId);
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000));
    const snap = await Promise.race([getDoc(docRef), timeout]);
    if (snap && snap.exists()) {
      const p = normalizeProjectDoc(snap.id, snap.data());
      const next = local.filter((x) => x.id !== projectId).concat(p);
      saveLocalProjects(next);
      return p;
    }
  } catch {
    // ignore
  }

  if (found) return found;

  // Fallback to server share records (supports email shares AND direct shared link access)
  try {
    const email = getCurrentUserEmail();
    const res = await fetch(withBasePath("/api/projects/share"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "get_project", projectId, userEmail: email }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.project?.id) {
        const p = normalizeProjectDoc(data.project.id, data.project);
        saveLocalProjects([...local.filter((x) => x.id !== projectId), p]);
        return p;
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

  // Sync updates to shared server records & Firestore without blocking UI
  fetch(withBasePath("/api/projects/share"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "update_project",
      projectId,
      project: targetProject,
      updates: { ...updates, updatedAt: nextUpdatedAt },
    }),
  }).catch(() => {});

  try {
    await Promise.race([
      setDoc(
        doc(db, "projects", projectId),
        {
          ...(targetProject || updates),
          ...updates,
          updatedAt: nextUpdatedAt,
        },
        { merge: true },
      ),
      new Promise<void>((resolve) => setTimeout(resolve, 1500)),
    ]);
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
      localStorage.removeItem(`${LOCAL_STORAGE_PROJECT_MSGS_PREFIX}${projectId}`);
      localStorage.removeItem(`myaipro_proj_ai_enabled_${projectId}`);

      // Strip from ALL matching localStorage project lists (including legacy & guest keys)
      for (const k of Object.keys(localStorage)) {
        if (k === LOCAL_STORAGE_PROJECTS_KEY || k.startsWith(`${LOCAL_STORAGE_PROJECTS_KEY}_`)) {
          try {
            const raw = localStorage.getItem(k);
            if (!raw) continue;
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              localStorage.setItem(
                k,
                JSON.stringify(parsed.filter((p: any) => p && p.id !== projectId)),
              );
            }
          } catch {
            // ignore
          }
        }
      }
    }
  } catch {
    // ignore
  }

  // Never block UI indefinitely if Firestore WebChannel/auth is offline
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, 1500));
  await Promise.race([
    Promise.allSettled([
      deleteDoc(doc(db, "projects", projectId)),
      fetch(withBasePath("/api/projects/share"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_project", projectId }),
      }),
    ]),
    timeout,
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
    const res = await fetch(withBasePath("/api/projects/share"), {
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

// Enable shareable project link and persist snapshot so any recipient with the link can open it
export async function enableProjectShareLink(projectId: string): Promise<string> {
  const local = getLocalProjects();
  const target = local.find((p) => p.id === projectId) || (await getProjectById(projectId));
  if (!target) throw new Error("Project not found");

  const senderUid = getCurrentUserId();
  const senderEmail = getCurrentUserEmail();
  const senderName = getCurrentUserDisplayName();
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const fallbackUrl = `${origin}${withBasePath(`/projects/${encodeURIComponent(projectId)}?shared=1`)}`;

  const snapshot: ProjectItem = {
    ...target,
    isShared: true,
    ownerName: target.ownerName || senderName,
    ownerEmail: target.ownerEmail || senderEmail,
    sharedByUid: senderUid,
    sharedByName: senderName,
    sharedByEmail: senderEmail,
  };

  await updateProject(projectId, {
    isShared: true,
    ownerName: snapshot.ownerName,
    ownerEmail: snapshot.ownerEmail,
    sharedByUid: senderUid,
    sharedByName: senderName,
    sharedByEmail: senderEmail,
  });

  try {
    const res = await fetch(withBasePath("/api/projects/share"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "enable_link",
        sender: { uid: senderUid, name: senderName, email: senderEmail },
        project: snapshot,
        origin,
      }),
    });
    const data = await res.json().catch(() => ({}));
    return data?.projectUrl || fallbackUrl;
  } catch {
    return fallbackUrl;
  }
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

// Add message to project chat (persisted locally, in Firestore, AND synced server-side for shared collaborators)
export async function addProjectChatMessage(
  projectId: string,
  role: "user" | "assistant" | "system",
  content: string,
  metadata?: {
    id?: string;
    senderName?: string;
    senderEmail?: string;
    senderId?: string;
    senderAvatar?: string;
  },
): Promise<ProjectChatMessage> {
  const newMsg: ProjectChatMessage = {
    id: metadata?.id || `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    role,
    content,
    created_at: new Date().toISOString(),
    senderName: metadata?.senderName,
    senderEmail: metadata?.senderEmail,
    senderId: metadata?.senderId,
    senderAvatar: metadata?.senderAvatar,
  };

  const existing = getLocalProjectMessages(projectId);
  const updated = deduplicateProjectMessages([...existing, newMsg]);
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

  // Persist to server share message store so User A <-> User B chat syncs even without client WebChannel
  fetch(withBasePath("/api/projects/share"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "add_message",
      projectId,
      message: newMsg,
    }),
  }).catch(() => {});

  try {
    const msgDoc = doc(db, "projects", projectId, "messages", newMsg.id);
    setDoc(msgDoc, newMsg).catch((err) => {
      logFirestoreError(err, OperationType.WRITE, `projects/${projectId}/messages/${newMsg.id}`);
    });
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
