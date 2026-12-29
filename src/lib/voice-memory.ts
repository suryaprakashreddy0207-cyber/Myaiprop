import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { getActiveUserStorageKey } from "@/lib/user-session";

export type VoiceExchange = {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: string;
};

export type VoiceMemorySnapshot = {
  summary: string;
  facts: string[];
  turns: VoiceExchange[];
  updatedAt: string;
};

const VALID_DOC_ID = /^[a-zA-Z0-9_-]{1,128}$/;
const LOCAL_STORAGE_PREFIX = "mygen_voice_memory_v1";
const MAX_LOCAL_TURNS = 40;
const MAX_FACTS = 20;

function getLocalMemoryKey(): string {
  return getActiveUserStorageKey(LOCAL_STORAGE_PREFIX);
}

function getSignedInUid(): string | null {
  const uid = auth.currentUser?.uid;
  if (!uid || !VALID_DOC_ID.test(uid)) return null;
  return uid;
}

function makeTurnId(role: "user" | "assistant"): string {
  return `vm-${Date.now()}-${role}-${Math.random().toString(36).slice(2, 7)}`;
}

export function loadLocalVoiceMemory(): VoiceMemorySnapshot {
  if (typeof window === "undefined") {
    return { summary: "", facts: [], turns: [], updatedAt: "" };
  }
  try {
    const raw = localStorage.getItem(getLocalMemoryKey());
    if (!raw) {
      return { summary: "", facts: [], turns: [], updatedAt: "" };
    }
    const parsed = JSON.parse(raw) as Partial<VoiceMemorySnapshot>;
    const turns = Array.isArray(parsed.turns)
      ? parsed.turns
          .filter(
            (t): t is VoiceExchange =>
              Boolean(t) &&
              (t.role === "user" || t.role === "assistant") &&
              typeof t.text === "string" &&
              t.text.trim().length > 0,
          )
          .slice(-MAX_LOCAL_TURNS)
      : [];
    const facts = Array.isArray(parsed.facts)
      ? parsed.facts
          .filter((f): f is string => typeof f === "string" && f.trim().length > 0)
          .slice(-MAX_FACTS)
      : [];
    return {
      summary: typeof parsed.summary === "string" ? parsed.summary.slice(0, 4000) : "",
      facts,
      turns,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
    };
  } catch {
    return { summary: "", facts: [], turns: [], updatedAt: "" };
  }
}

export function saveLocalVoiceMemory(snapshot: VoiceMemorySnapshot): void {
  if (typeof window === "undefined") return;
  try {
    const normalized: VoiceMemorySnapshot = {
      summary: (snapshot.summary || "").slice(0, 4000),
      facts: (snapshot.facts || [])
        .map((f) => f.trim().slice(0, 240))
        .filter(Boolean)
        .slice(-MAX_FACTS),
      turns: (snapshot.turns || []).slice(-MAX_LOCAL_TURNS),
      updatedAt: snapshot.updatedAt || new Date().toISOString(),
    };
    localStorage.setItem(getLocalMemoryKey(), JSON.stringify(normalized));
  } catch {
    // ignore storage quota errors
  }
}

function mergeTurns(localTurns: VoiceExchange[], remoteTurns: VoiceExchange[]): VoiceExchange[] {
  const byId = new Map<string, VoiceExchange>();
  for (const t of [...localTurns, ...remoteTurns]) {
    if (!t?.text?.trim()) continue;
    const key = t.id || `${t.role}:${t.createdAt}:${t.text.slice(0, 40)}`;
    byId.set(key, {
      id: t.id || key,
      role: t.role === "assistant" ? "assistant" : "user",
      text: t.text.trim().slice(0, 4000),
      createdAt: t.createdAt || new Date().toISOString(),
    });
  }
  return Array.from(byId.values())
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .slice(-MAX_LOCAL_TURNS);
}

/**
 * Load Voice Assistant chat history and remembered facts from local cache + Firestore.
 */
export async function loadVoiceMemory(): Promise<VoiceMemorySnapshot> {
  const local = loadLocalVoiceMemory();
  const uid = getSignedInUid();
  if (!uid) {
    return local;
  }

  let remoteSummary = local.summary;
  let remoteFacts = [...local.facts];
  let remoteTurns: VoiceExchange[] = [];

  try {
    const profilePath = `voice_memories/${uid}`;
    const profileSnap = await getDoc(doc(db, "voice_memories", uid));
    if (profileSnap.exists()) {
      const d = profileSnap.data() as Record<string, any>;
      if (typeof d.summary === "string" && d.summary.trim()) {
        remoteSummary = d.summary.slice(0, 4000);
      }
      if (Array.isArray(d.facts)) {
        const mergedFacts = new Set<string>(remoteFacts);
        for (const f of d.facts) {
          if (typeof f === "string" && f.trim()) {
            mergedFacts.add(f.trim().slice(0, 240));
          }
        }
        remoteFacts = Array.from(mergedFacts).slice(-MAX_FACTS);
      }
    } else if (local.turns.length > 0 || local.facts.length > 0 || local.summary) {
      // Seed Firestore profile on first sign-in from local memory
      await setDoc(doc(db, "voice_memories", uid), {
        userId: uid,
        summary: local.summary.slice(0, 4000),
        facts: local.facts.slice(-MAX_FACTS).map((f) => f.slice(0, 240)),
        updatedAt: new Date().toISOString(),
      });
    }
    void profilePath;
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.GET, `voice_memories/${uid}`);
    } catch {
      return local;
    }
  }

  try {
    const q = query(
      collection(db, "voice_memories", uid, "messages"),
      where("userId", "==", uid),
      limit(40),
    );
    const snap = await getDocs(q);
    remoteTurns = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, any>;
      if (typeof d.text === "string" && d.text.trim()) {
        remoteTurns.push({
          id: docSnap.id,
          role: d.role === "assistant" ? "assistant" : "user",
          text: d.text.trim(),
          createdAt: typeof d.createdAt === "string" ? d.createdAt : new Date().toISOString(),
        });
      }
    });
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.LIST, `voice_memories/${uid}/messages`);
    } catch {
      // keep local turns on transient error
    }
  }

  const merged: VoiceMemorySnapshot = {
    summary: remoteSummary,
    facts: remoteFacts,
    turns: mergeTurns(local.turns, remoteTurns),
    updatedAt: new Date().toISOString(),
  };
  saveLocalVoiceMemory(merged);
  return merged;
}

/**
 * Append a completed user/assistant voice exchange and optional memory note.
 */
export async function appendVoiceMemoryExchange(params: {
  userText: string;
  assistantText?: string;
  memoryNote?: string;
  currentSnapshot?: VoiceMemorySnapshot;
}): Promise<VoiceMemorySnapshot> {
  const base = params.currentSnapshot || loadLocalVoiceMemory();
  const nowMs = Date.now();
  const newTurns: VoiceExchange[] = [];

  const cleanUser = params.userText.trim().slice(0, 4000);
  if (cleanUser) {
    newTurns.push({
      id: makeTurnId("user"),
      role: "user",
      text: cleanUser,
      createdAt: new Date(nowMs).toISOString(),
    });
  }

  const cleanAssistant = (params.assistantText || "").trim().slice(0, 4000);
  if (cleanAssistant) {
    newTurns.push({
      id: makeTurnId("assistant"),
      role: "assistant",
      text: cleanAssistant,
      createdAt: new Date(nowMs + 1).toISOString(),
    });
  }

  const nextFacts = [...base.facts];
  const note = (params.memoryNote || "").trim().slice(0, 240);
  if (note && !nextFacts.some((f) => f.toLowerCase() === note.toLowerCase())) {
    nextFacts.push(note);
  }

  const updatedSummary = note
    ? [base.summary, note].filter(Boolean).join(" • ").slice(-3800)
    : base.summary ||
      (cleanUser ? `Recently talked about: ${cleanUser.slice(0, 140)}` : "");

  const updated: VoiceMemorySnapshot = {
    summary: updatedSummary,
    facts: nextFacts.slice(-MAX_FACTS),
    turns: [...base.turns, ...newTurns].slice(-MAX_LOCAL_TURNS),
    updatedAt: new Date(nowMs + 2).toISOString(),
  };

  saveLocalVoiceMemory(updated);

  const uid = getSignedInUid();
  if (!uid) return updated;

  try {
    const profileRef = doc(db, "voice_memories", uid);
    await setDoc(
      profileRef,
      {
        userId: uid,
        summary: updated.summary.slice(0, 4000),
        facts: updated.facts.slice(-MAX_FACTS),
        updatedAt: updated.updatedAt,
      },
      { merge: true },
    );
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, `voice_memories/${uid}`);
    } catch {
      // non-fatal; localStorage keeps memory intact
    }
  }

  if (newTurns.length > 0) {
    try {
      const batch = writeBatch(db);
      for (const turn of newTurns) {
        const ref = doc(db, "voice_memories", uid, "messages", turn.id);
        batch.set(ref, {
          id: turn.id,
          userId: uid,
          role: turn.role,
          text: turn.text,
          createdAt: turn.createdAt,
        });
      }
      await batch.commit();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `voice_memories/${uid}/messages`);
      } catch {
        // non-fatal fallback
      }
    }
  }

  return updated;
}

export async function clearVoiceMemory(): Promise<VoiceMemorySnapshot> {
  const empty: VoiceMemorySnapshot = {
    summary: "",
    facts: [],
    turns: [],
    updatedAt: new Date().toISOString(),
  };
  saveLocalVoiceMemory(empty);

  const uid = getSignedInUid();
  if (!uid) return empty;

  try {
    const q = query(
      collection(db, "voice_memories", uid, "messages"),
      where("userId", "==", uid),
      limit(50),
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const batch = writeBatch(db);
      snap.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
    await deleteDoc(doc(db, "voice_memories", uid));
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.DELETE, `voice_memories/${uid}`);
    } catch {
      // ignore if doc didn't exist yet
    }
  }

  return empty;
}
