import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  limit,
  query,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "@/lib/firebase";
import type { LocalMessage, LocalThread } from "@/lib/chat-store";

const VALID_FIRESTORE_ID = /^[a-zA-Z0-9_-]{1,128}$/;

// Serialize concurrent writes per threadId so parent creation finishes before message batches run.
const pendingSyncByThread = new Map<string, Promise<unknown>>();

export function isValidFirestoreDocId(id: string | undefined | null): id is string {
  return typeof id === "string" && id !== "default" && VALID_FIRESTORE_ID.test(id);
}

function toSafeFirestoreId(rawId: string, prefix = "id"): string {
  if (isValidFirestoreDocId(rawId)) return rawId;
  const cleaned = String(rawId || "")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .slice(0, 100);
  if (cleaned && cleaned !== "default" && VALID_FIRESTORE_ID.test(cleaned)) {
    return cleaned;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)).filter((item) => item !== undefined) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function sanitizeImageForFirestore(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("data:") && url.length > 400_000) {
    return null;
  }
  return url;
}

function sanitizeMessageForFirestore(
  threadId: string,
  userId: string,
  msg: LocalMessage,
): Record<string, unknown> {
  const safeImages = Array.isArray(msg.images)
    ? msg.images
        .map((img) => sanitizeImageForFirestore(img))
        .filter((img): img is string => Boolean(img))
        .slice(0, 4)
    : undefined;

  const safeContent =
    typeof msg.content === "string" && msg.content.length > 650_000
      ? msg.content.slice(0, 650_000)
      : msg.content || "";

  const docData: Record<string, unknown> = {
    id: toSafeFirestoreId(msg.id, "msg"),
    threadId,
    thread_id: threadId,
    userId,
    role: msg.role === "assistant" ? "assistant" : "user",
    content: safeContent,
    image_url: sanitizeImageForFirestore(msg.image_url),
    created_at: msg.created_at || new Date().toISOString(),
  };

  if (safeImages && safeImages.length > 0) docData.images = safeImages;
  if (msg.publishedUrl) docData.publishedUrl = msg.publishedUrl;
  if (msg.publishedSiteName) docData.publishedSiteName = msg.publishedSiteName;
  if (msg.clarification) docData.clarification = stripUndefined(msg.clarification);
  return docData;
}

function getSignedInUid(): string | null {
  const uid = auth.currentUser?.uid;
  if (!uid || !VALID_FIRESTORE_ID.test(uid)) return null;
  return uid;
}

function getFirestoreErrorCode(err: unknown): string {
  return typeof err === "object" && err !== null && "code" in err
    ? String((err as { code?: unknown }).code || "")
    : "";
}

function isExpectedAccessOrOfflineError(err: unknown): boolean {
  const code = getFirestoreErrorCode(err);
  return (
    code === "permission-denied" ||
    code === "not-found" ||
    code === "unavailable" ||
    code === "failed-precondition"
  );
}

/**
 * Confirm the parent thread document exists on the Firestore server (not just
 * in an optimistic local cache write) and is owned by the signed-in user before
 * issuing any subcollection query that relies on `isThreadOwner(threadId)`.
 */
async function isOwnedServerThread(threadId: string, uid: string): Promise<boolean> {
  try {
    const parentSnap = await getDocFromServer(doc(db, "threads", threadId));
    if (!parentSnap.exists()) return false;
    if (parentSnap.metadata.hasPendingWrites || parentSnap.metadata.fromCache) return false;
    const parentData = parentSnap.data() as Record<string, unknown> | undefined;
    return parentData?.userId === uid;
  } catch (err) {
    if (isExpectedAccessOrOfflineError(err)) return false;
    return false;
  }
}

function enqueueThreadOp<T>(threadId: string, op: () => Promise<T>): Promise<T> {
  const prev = pendingSyncByThread.get(threadId) ?? Promise.resolve();
  const next = prev.then(op, op);
  const settled = next.then(
    () => undefined,
    () => undefined,
  );
  pendingSyncByThread.set(threadId, settled);
  return next.finally(() => {
    if (pendingSyncByThread.get(threadId) === settled) {
      pendingSyncByThread.delete(threadId);
    }
  });
}

async function writeThreadDoc(thread: LocalThread, uid: string): Promise<boolean> {
  const threadPath = `threads/${thread.id}`;
  try {
    const ref = doc(db, "threads", thread.id);
    const payload = stripUndefined({
      id: thread.id,
      userId: uid,
      title: (thread.title || "New conversation").slice(0, 120),
      first_prompt: (thread.first_prompt || "").slice(0, 500),
      last_message: (thread.last_message || "").slice(0, 500),
      message_count: Number(thread.message_count || 0),
      updated_at: thread.updated_at || new Date().toISOString(),
      created_at: thread.created_at || new Date().toISOString(),
    });

    // Directly merge-write without a pre-read getDoc so brand-new documents hit create rules cleanly.
    await setDoc(ref, payload, { merge: true });
    return true;
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, threadPath);
    } catch {
      // Non-fatal sync fallback; localStorage keeps state intact
    }
    return false;
  }
}

/**
 * Create or update a thread document in Firestore under /threads/{threadId}.
 */
export async function syncThreadToFirestore(thread: LocalThread): Promise<boolean> {
  const uid = getSignedInUid();
  if (!uid || !isValidFirestoreDocId(thread.id)) return false;
  return enqueueThreadOp(thread.id, () => writeThreadDoc(thread, uid));
}

/**
 * Sync thread metadata and all valid messages for a thread to Firestore.
 */
export async function syncMessagesToFirestore(
  threadId: string,
  messages: LocalMessage[],
  threadMeta?: Partial<LocalThread>,
): Promise<void> {
  const uid = getSignedInUid();
  if (!uid || !isValidFirestoreDocId(threadId)) return;

  await enqueueThreadOp(threadId, async () => {
    const cleanMessages = messages.filter((m) => !m.isError);
    const firstUser = cleanMessages.find((m) => m.role === "user")?.content || "";
    const lastMsg = cleanMessages[cleanMessages.length - 1]?.content || "";
    const now = new Date().toISOString();

    const parentSynced = await writeThreadDoc(
      {
        id: threadId,
        title:
          threadMeta?.title ||
          (firstUser ? firstUser.replace(/^[#\s*]+/, "").slice(0, 48).trim() : "New conversation") ||
          "New conversation",
        first_prompt: threadMeta?.first_prompt || firstUser.slice(0, 400),
        last_message: lastMsg.slice(0, 400),
        message_count: cleanMessages.length,
        updated_at: threadMeta?.updated_at || now,
        created_at: threadMeta?.created_at || now,
      },
      uid,
    );

    if (!parentSynced || cleanMessages.length === 0) return;

    try {
      const recentSlice = cleanMessages.slice(-60);
      const batch = writeBatch(db);
      for (const msg of recentSlice) {
        const msgId = toSafeFirestoreId(msg.id, "msg");
        const msgRef = doc(db, "threads", threadId, "messages", msgId);
        batch.set(msgRef, sanitizeMessageForFirestore(threadId, uid, { ...msg, id: msgId }), {
          merge: true,
        });
      }
      await batch.commit();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `threads/${threadId}/messages`);
      } catch {
        // ignore if offline or guest
      }
    }
  });
}

/**
 * Load all threads belonging to the currently signed-in Firebase user.
 */
export async function loadFirestoreThreads(): Promise<LocalThread[]> {
  const uid = getSignedInUid();
  if (!uid) return [];

  try {
    const q = query(
      collection(db, "threads"),
      where("userId", "==", uid),
      limit(100),
    );
    const snap = await getDocs(q);
    const list: LocalThread[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, any>;
      if (!docSnap.id || docSnap.id === "default") return;
      list.push({
        id: docSnap.id,
        title: String(d.title || "New conversation"),
        first_prompt: typeof d.first_prompt === "string" ? d.first_prompt : "",
        last_message: typeof d.last_message === "string" ? d.last_message : "",
        updated_at: String(d.updated_at || d.created_at || new Date().toISOString()),
        created_at: String(d.created_at || d.updated_at || new Date().toISOString()),
        message_count: typeof d.message_count === "number" ? d.message_count : 0,
        user_key: uid,
      });
    });
    return list.sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    );
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.LIST, "threads");
    } catch {
      return [];
    }
    return [];
  }
}

/**
 * Load all persisted messages for a specific thread owned by the signed-in user.
 */
export async function loadFirestoreMessages(threadId: string): Promise<LocalMessage[]> {
  const uid = getSignedInUid();
  if (!uid || !isValidFirestoreDocId(threadId)) return [];

  return enqueueThreadOp(threadId, async () => {
    try {
      const owned = await isOwnedServerThread(threadId, uid);
      if (!owned) return [];

      // Filter by userId without a composite orderBy index; sort client-side instead.
      const q = query(
        collection(db, "threads", threadId, "messages"),
        where("userId", "==", uid),
        limit(200),
      );
      const snap = await getDocs(q);
      const msgs: LocalMessage[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, any>;
        msgs.push({
          id: docSnap.id,
          thread_id: threadId,
          role: d.role === "assistant" ? "assistant" : "user",
          content: String(d.content || ""),
          image_url: typeof d.image_url === "string" ? d.image_url : null,
          images: Array.isArray(d.images) ? d.images : undefined,
          clarification: d.clarification,
          publishedUrl: typeof d.publishedUrl === "string" ? d.publishedUrl : undefined,
          publishedSiteName:
            typeof d.publishedSiteName === "string" ? d.publishedSiteName : undefined,
          created_at: String(d.created_at || new Date().toISOString()),
        });
      });
      return msgs.sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
    } catch (err) {
      if (isExpectedAccessOrOfflineError(err)) {
        return [];
      }
      try {
        handleFirestoreError(err, OperationType.LIST, `threads/${threadId}/messages`);
      } catch {
        return [];
      }
      return [];
    }
  });
}

/**
 * Delete a thread and its message subcollection in Firestore.
 */
export async function deleteFirestoreThread(threadId: string): Promise<void> {
  const uid = getSignedInUid();
  if (!uid || !isValidFirestoreDocId(threadId)) return;

  await enqueueThreadOp(threadId, async () => {
    try {
      const owned = await isOwnedServerThread(threadId, uid);
      if (!owned) return;

      const msgsSnap = await getDocs(
        query(collection(db, "threads", threadId, "messages"), where("userId", "==", uid)),
      );
      if (!msgsSnap.empty) {
        const batch = writeBatch(db);
        msgsSnap.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
      await deleteDoc(doc(db, "threads", threadId));
    } catch (err) {
      if (isExpectedAccessOrOfflineError(err)) return;
      try {
        handleFirestoreError(err, OperationType.DELETE, `threads/${threadId}`);
      } catch {
        // ignore
      }
    }
  });
}

/**
 * Delete all messages in a Firestore thread while keeping the thread document.
 */
export async function clearFirestoreThreadMessages(threadId: string): Promise<void> {
  const uid = getSignedInUid();
  if (!uid || !isValidFirestoreDocId(threadId)) return;

  await enqueueThreadOp(threadId, async () => {
    try {
      const owned = await isOwnedServerThread(threadId, uid);
      if (!owned) return;

      const msgsSnap = await getDocs(
        query(collection(db, "threads", threadId, "messages"), where("userId", "==", uid)),
      );
      if (!msgsSnap.empty) {
        const batch = writeBatch(db);
        msgsSnap.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
      await setDoc(
        doc(db, "threads", threadId),
        {
          last_message: "",
          message_count: 0,
          updated_at: new Date().toISOString(),
        },
        { merge: true },
      );
    } catch (err) {
      if (isExpectedAccessOrOfflineError(err)) return;
      try {
        handleFirestoreError(err, OperationType.DELETE, `threads/${threadId}/messages`);
      } catch {
        // ignore
      }
    }
  });
}
