import { r as createServerFn } from "./server-BX_8C4e6.mjs";
import { a as getDocs, c as orderBy, d as where, f as writeBatch, l as query, m as doc, n as deleteDoc, o as limit, p as collection, r as getDoc, u as setDoc } from "../_libs/@firebase/firestore+[...].mjs";
import { R as createSsrRpc } from "./router-B7OpMlde.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-BqFzgg6e.mjs";
import { i as db, n as auth, s as handleFirestoreError, t as OperationType } from "./client-B7V_UhXt.mjs";
import { i as getActiveUserStorageKey, r as getActiveUserSession } from "./user-session-CZdEoAIG.mjs";
import { a as literalType, i as enumType, l as stringType, n as arrayType, s as objectType } from "../_libs/zod.mjs";
import "../_libs/firebase.mjs";
// node_modules/.nitro/vite/services/ssr/assets/autonomous-task-store-Kx0-9lnS.js
var listThreads = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("81f8d6ada944895e886fc9c1b3ea8c0e3fdfbdbcd7073b5a3e588f55517524dd"));
var createThread = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	title: stringType().optional(),
	id: stringType().optional()
}).optional().parse(d)).handler(createSsrRpc("0e7b69b1d91bc88e34354aa34e93348913ee48b5657a1700135375a79d4eb416"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	title: stringType().min(1).max(200)
}).parse(d)).handler(createSsrRpc("29bea19c62299a9f00952a08b25a7d81dfc53f32227b5bdbf942547380e97e34"));
var saveChatMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType().optional(),
	threadId: stringType(),
	role: enumType(["user", "assistant"]),
	content: stringType(),
	imageUrl: stringType().nullable().optional(),
	images: arrayType(stringType()).optional(),
	threadTitle: stringType().optional()
}).parse(d)).handler(createSsrRpc("0f26b3e9045a97b3be674eacef13e08510c05c6671a60e6f387ef3b799688f07"));
var deleteThread = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(createSsrRpc("e1c7e871a6ff3195deaf3eaa0b7cef206138273224933ee87c94a4e4f020e775"));
var clearThread = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(createSsrRpc("1175bdb91c9490db6b11d6b67188aaa881bde9eaa8eef028c37e2fa4c87d7b26"));
var getMessages = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ threadId: stringType() }).parse(d)).handler(createSsrRpc("52b378f96874c8d796ad91669520024fa06ab82906f180378ef0d32f476529d8"));
var deleteMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(createSsrRpc("b35491c36e27f5115c29bf560f87e82f8525880d6c818a41176c654893ddb644"));
createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("588941b94a68a72959fe2401554b35884f92db24411e494df4fa88c981260cb3"));
var businessInput = objectType({
	channel: enumType([
		"whatsapp",
		"instagram",
		"x"
	]),
	business_name: stringType().trim().min(1).max(120),
	description: stringType().trim().max(4e3).default(""),
	website: stringType().trim().url().max(500).optional().or(literalType(""))
});
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => businessInput.parse(d)).handler(createSsrRpc("8513192a89ddf51b1783bfe41dd3753e33e1304857c8c1736362fcaaea957b8c"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(createSsrRpc("83c03e53837a74b0bc0f90b0392cd4910058029c771b6a999129bcb074881673"));
var LEGACY_THREADS_KEY = "myaipro_chat_threads_v2";
var LEGACY_MESSAGES_PREFIX = "myaipro_chat_messages_v2_";
function getThreadsKey() {
	const userKey = getActiveUserStorageKey();
	return userKey === "guest" ? LEGACY_THREADS_KEY : `myaipro_chat_threads_v2_${userKey}`;
}
function getMessagesKey(threadId) {
	const userKey = getActiveUserStorageKey();
	return userKey === "guest" ? `${LEGACY_MESSAGES_PREFIX}${threadId}` : `myaipro_chat_messages_v2_${userKey}_${threadId}`;
}
/** Get all threads stored in localStorage for the active user */
function getLocalThreads() {
	if (typeof window === "undefined") return [];
	try {
		const key = getThreadsKey();
		const raw = localStorage.getItem(key);
		if (raw) {
			const parsed = JSON.parse(raw);
			return Array.isArray(parsed) ? parsed : [];
		}
		const session = getActiveUserSession();
		if (session && !session.isNewUser) {
			const legacyRaw = localStorage.getItem(LEGACY_THREADS_KEY);
			if (legacyRaw) {
				const parsed = JSON.parse(legacyRaw);
				if (Array.isArray(parsed)) {
					localStorage.setItem(key, legacyRaw);
					return parsed;
				}
			}
		}
		return [];
	} catch {
		return [];
	}
}
var pendingThreadsNotify = false;
function notifyThreadsUpdated() {
	if (typeof window === "undefined" || pendingThreadsNotify) return;
	pendingThreadsNotify = true;
	const dispatch = () => {
		pendingThreadsNotify = false;
		try {
			window.dispatchEvent(new CustomEvent("myaipro_threads_updated"));
		} catch {}
	};
	if (typeof queueMicrotask === "function") queueMicrotask(dispatch);
	else setTimeout(dispatch, 0);
}
/** Save list of threads for the active user */
function saveLocalThreads(threads) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(getThreadsKey(), JSON.stringify(threads));
		notifyThreadsUpdated();
	} catch {}
}
/** Get messages for a thread from localStorage for the active user */
function getLocalMessages(threadId) {
	if (typeof window === "undefined") return [];
	try {
		const key = getMessagesKey(threadId);
		const raw = localStorage.getItem(key);
		if (raw) {
			const parsed = JSON.parse(raw);
			return Array.isArray(parsed) ? parsed : [];
		}
		const session = getActiveUserSession();
		if (session && !session.isNewUser) {
			const legacyRaw = localStorage.getItem(`${LEGACY_MESSAGES_PREFIX}${threadId}`);
			if (legacyRaw) {
				const parsed = JSON.parse(legacyRaw);
				if (Array.isArray(parsed)) {
					localStorage.setItem(key, legacyRaw);
					return parsed;
				}
			}
		}
		return [];
	} catch {
		return [];
	}
}
/** Save messages for a thread to localStorage for the active user */
function saveLocalMessages(threadId, messages) {
	if (typeof window === "undefined") return;
	try {
		const targetKey = getMessagesKey(threadId);
		try {
			localStorage.setItem(targetKey, JSON.stringify(messages));
		} catch {
			try {
				for (const k of Object.keys(localStorage)) if (k.startsWith(LEGACY_MESSAGES_PREFIX) && k !== targetKey) {
					const raw = localStorage.getItem(k);
					if (raw && raw.includes("data:image/")) try {
						const parsed = JSON.parse(raw);
						if (Array.isArray(parsed)) {
							const stripped = parsed.map((m) => ({
								...m,
								image_url: m.image_url?.startsWith("data:") ? null : m.image_url,
								images: m.images?.filter((img) => !img.startsWith("data:"))
							}));
							localStorage.setItem(k, JSON.stringify(stripped));
						}
					} catch {}
				}
				localStorage.setItem(targetKey, JSON.stringify(messages));
			} catch {
				try {
					const sanitized = messages.map((m, idx) => {
						const keepLastTwo = idx >= messages.length - 2;
						const safeImg = m.image_url && m.image_url.startsWith("data:") ? keepLastTwo && m.image_url.length < 15e5 ? m.image_url : null : m.image_url;
						const safeList = m.images?.map((img) => img.startsWith("data:") ? keepLastTwo && img.length < 15e5 ? img : "" : img).filter(Boolean);
						return {
							...m,
							image_url: safeImg,
							images: safeList && safeList.length > 0 ? safeList : void 0
						};
					});
					localStorage.setItem(targetKey, JSON.stringify(sanitized));
				} catch {}
			}
		}
		const threads = getLocalThreads();
		const idx = threads.findIndex((t) => t.id === threadId);
		const now = (/* @__PURE__ */ new Date()).toISOString();
		const lastMsg = messages[messages.length - 1]?.content || "";
		const firstUserMsg = messages.find((m) => m.role === "user")?.content || "";
		const cleanTitle = firstUserMsg ? firstUserMsg.replace(/^[#\s*]+/, "").slice(0, 48).trim() : "New conversation";
		if (idx !== -1) threads[idx] = {
			...threads[idx],
			title: !threads[idx].title || threads[idx].title === "New conversation" || threads[idx].title === "Untitled" ? cleanTitle || "New conversation" : threads[idx].title,
			first_prompt: threads[idx].first_prompt || firstUserMsg,
			last_message: lastMsg,
			updated_at: now,
			message_count: messages.length
		};
		else if (threadId && (threadId !== "default" || messages.length > 0)) threads.unshift({
			id: threadId,
			title: cleanTitle || "New conversation",
			first_prompt: firstUserMsg,
			last_message: lastMsg,
			updated_at: now,
			created_at: now,
			message_count: messages.length,
			user_key: getActiveUserStorageKey()
		});
		saveLocalThreads(threads);
	} catch {}
}
/** Delete thread and its messages from localStorage */
function deleteLocalThread(threadId) {
	if (typeof window === "undefined") return;
	try {
		localStorage.removeItem(getMessagesKey(threadId));
		saveLocalThreads(getLocalThreads().filter((t) => t.id !== threadId));
		notifyThreadsUpdated();
	} catch {}
}
/** Generate a clean conversation title from first user prompt */
function generateThreadTitle(userText) {
	const clean = userText.replace(/^(can you|please|help me|tell me|what is|how to|write|create|generate)\s+/i, "").trim();
	const firstSentence = clean.split(/[.?!;\n]/)[0]?.trim() || clean;
	return (firstSentence.charAt(0).toUpperCase() + firstSentence.slice(1)).slice(0, 48).trim() || "New conversation";
}
/** Format timestamp for history grouping */
function formatHistoryDate(dateStr) {
	try {
		const d = new Date(dateStr);
		const now = /* @__PURE__ */ new Date();
		if (d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) return d.toLocaleTimeString([], {
			hour: "numeric",
			minute: "2-digit"
		});
		const yesterday = new Date(now);
		yesterday.setDate(yesterday.getDate() - 1);
		if (d.getDate() === yesterday.getDate() && d.getMonth() === yesterday.getMonth() && d.getFullYear() === yesterday.getFullYear()) return "Yesterday";
		return d.toLocaleDateString([], {
			month: "short",
			day: "numeric"
		});
	} catch {
		return "Recent";
	}
}
/** Lock a thread with a 4-digit PIN */
function lockLocalThread(threadId, pin) {
	saveLocalThreads(getLocalThreads().map((t) => t.id === threadId ? {
		...t,
		isLocked: true,
		pin
	} : t));
}
/** Unlock a thread by clearing the lock PIN */
function unlockLocalThread(threadId) {
	saveLocalThreads(getLocalThreads().map((t) => t.id === threadId ? {
		...t,
		isLocked: false,
		pin: void 0
	} : t));
}
/** Session unlock state (so user doesn't need to re-enter pin on every navigation in the same session) */
function isThreadUnlockedInSession(threadId) {
	if (typeof window === "undefined") return false;
	return sessionStorage.getItem(`myaipro_unlocked_${threadId}`) === "true";
}
function setThreadUnlockedInSession(threadId) {
	if (typeof window === "undefined") return;
	sessionStorage.setItem(`myaipro_unlocked_${threadId}`, "true");
}
var VALID_FIRESTORE_ID = /^[a-zA-Z0-9_-]{1,128}$/;
var pendingSyncByThread = /* @__PURE__ */ new Map();
function isValidFirestoreDocId(id) {
	return typeof id === "string" && id !== "default" && VALID_FIRESTORE_ID.test(id);
}
function toSafeFirestoreId(rawId, prefix = "id") {
	if (isValidFirestoreDocId(rawId)) return rawId;
	const cleaned = String(rawId || "").replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 100);
	if (cleaned && cleaned !== "default" && VALID_FIRESTORE_ID.test(cleaned)) return cleaned;
	return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
function stripUndefined(value) {
	if (Array.isArray(value)) return value.map((item) => stripUndefined(item)).filter((item) => item !== void 0);
	if (value && typeof value === "object") {
		const out = {};
		for (const [k, v] of Object.entries(value)) if (v !== void 0) out[k] = stripUndefined(v);
		return out;
	}
	return value;
}
function sanitizeImageForFirestore(url) {
	if (!url) return null;
	if (url.startsWith("data:") && url.length > 4e5) return null;
	return url;
}
function sanitizeMessageForFirestore(threadId, userId, msg) {
	const safeImages = Array.isArray(msg.images) ? msg.images.map((img) => sanitizeImageForFirestore(img)).filter((img) => Boolean(img)).slice(0, 4) : void 0;
	const safeContent = typeof msg.content === "string" && msg.content.length > 65e4 ? msg.content.slice(0, 65e4) : msg.content || "";
	const docData = {
		id: toSafeFirestoreId(msg.id, "msg"),
		threadId,
		thread_id: threadId,
		userId,
		role: msg.role === "assistant" ? "assistant" : "user",
		content: safeContent,
		image_url: sanitizeImageForFirestore(msg.image_url),
		created_at: msg.created_at || (/* @__PURE__ */ new Date()).toISOString()
	};
	if (safeImages && safeImages.length > 0) docData.images = safeImages;
	if (msg.publishedUrl) docData.publishedUrl = msg.publishedUrl;
	if (msg.publishedSiteName) docData.publishedSiteName = msg.publishedSiteName;
	if (msg.clarification) docData.clarification = stripUndefined(msg.clarification);
	return docData;
}
function getSignedInUid() {
	const uid = auth.currentUser?.uid;
	if (!uid || !VALID_FIRESTORE_ID.test(uid)) return null;
	return uid;
}
function enqueueThreadOp(threadId, op) {
	const next = (pendingSyncByThread.get(threadId) ?? Promise.resolve()).then(op, op);
	const settled = next.then(() => void 0, () => void 0);
	pendingSyncByThread.set(threadId, settled);
	return next.finally(() => {
		if (pendingSyncByThread.get(threadId) === settled) pendingSyncByThread.delete(threadId);
	});
}
async function writeThreadDoc(thread, uid) {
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
			updated_at: thread.updated_at || (/* @__PURE__ */ new Date()).toISOString(),
			created_at: thread.created_at || (/* @__PURE__ */ new Date()).toISOString()
		});
		await setDoc(ref, payload, { merge: true });
		return true;
	} catch (err) {
		try {
			handleFirestoreError(err, OperationType.WRITE, threadPath);
		} catch {}
		return false;
	}
}
/**
* Create or update a thread document in Firestore under /threads/{threadId}.
*/
async function syncThreadToFirestore(thread) {
	const uid = getSignedInUid();
	if (!uid || !isValidFirestoreDocId(thread.id)) return false;
	return enqueueThreadOp(thread.id, () => writeThreadDoc(thread, uid));
}
/**
* Sync thread metadata and all valid messages for a thread to Firestore.
*/
async function syncMessagesToFirestore(threadId, messages, threadMeta) {
	const uid = getSignedInUid();
	if (!uid || !isValidFirestoreDocId(threadId)) return;
	await enqueueThreadOp(threadId, async () => {
		const cleanMessages = messages.filter((m) => !m.isError);
		const firstUser = cleanMessages.find((m) => m.role === "user")?.content || "";
		const lastMsg = cleanMessages[cleanMessages.length - 1]?.content || "";
		const now = (/* @__PURE__ */ new Date()).toISOString();
		if (!await writeThreadDoc({
			id: threadId,
			title: threadMeta?.title || (firstUser ? firstUser.replace(/^[#\s*]+/, "").slice(0, 48).trim() : "New conversation") || "New conversation",
			first_prompt: threadMeta?.first_prompt || firstUser.slice(0, 400),
			last_message: lastMsg.slice(0, 400),
			message_count: cleanMessages.length,
			updated_at: threadMeta?.updated_at || now,
			created_at: threadMeta?.created_at || now
		}, uid) || cleanMessages.length === 0) return;
		try {
			const recentSlice = cleanMessages.slice(-60);
			const batch = writeBatch(db);
			for (const msg of recentSlice) {
				const msgId = toSafeFirestoreId(msg.id, "msg");
				const msgRef = doc(db, "threads", threadId, "messages", msgId);
				batch.set(msgRef, sanitizeMessageForFirestore(threadId, uid, {
					...msg,
					id: msgId
				}), { merge: true });
			}
			await batch.commit();
		} catch (err) {
			try {
				handleFirestoreError(err, OperationType.WRITE, `threads/${threadId}/messages`);
			} catch {}
		}
	});
}
/**
* Load all threads belonging to the currently signed-in Firebase user.
*/
async function loadFirestoreThreads() {
	const uid = getSignedInUid();
	if (!uid) return [];
	try {
		const q = query(collection(db, "threads"), where("userId", "==", uid), limit(100));
		const snap = await getDocs(q);
		const list = [];
		snap.forEach((docSnap) => {
			const d = docSnap.data();
			if (!docSnap.id || docSnap.id === "default") return;
			list.push({
				id: docSnap.id,
				title: String(d.title || "New conversation"),
				first_prompt: typeof d.first_prompt === "string" ? d.first_prompt : "",
				last_message: typeof d.last_message === "string" ? d.last_message : "",
				updated_at: String(d.updated_at || d.created_at || (/* @__PURE__ */ new Date()).toISOString()),
				created_at: String(d.created_at || d.updated_at || (/* @__PURE__ */ new Date()).toISOString()),
				message_count: typeof d.message_count === "number" ? d.message_count : 0,
				user_key: uid
			});
		});
		return list.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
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
async function loadFirestoreMessages(threadId) {
	const uid = getSignedInUid();
	if (!uid || !isValidFirestoreDocId(threadId)) return [];
	try {
		const parentRef = doc(db, "threads", threadId);
		const parentSnap = await getDoc(parentRef);
		if (!parentSnap.exists()) return [];
		if (parentSnap.data()?.userId !== uid) return [];
		const q = query(collection(db, "threads", threadId, "messages"), orderBy("created_at", "asc"), limit(200));
		const snap = await getDocs(q);
		const msgs = [];
		snap.forEach((docSnap) => {
			const d = docSnap.data();
			msgs.push({
				id: docSnap.id,
				thread_id: threadId,
				role: d.role === "assistant" ? "assistant" : "user",
				content: String(d.content || ""),
				image_url: typeof d.image_url === "string" ? d.image_url : null,
				images: Array.isArray(d.images) ? d.images : void 0,
				clarification: d.clarification,
				publishedUrl: typeof d.publishedUrl === "string" ? d.publishedUrl : void 0,
				publishedSiteName: typeof d.publishedSiteName === "string" ? d.publishedSiteName : void 0,
				created_at: String(d.created_at || (/* @__PURE__ */ new Date()).toISOString())
			});
		});
		return msgs;
	} catch (err) {
		try {
			handleFirestoreError(err, OperationType.LIST, `threads/${threadId}/messages`);
		} catch {
			return [];
		}
		return [];
	}
}
/**
* Delete a thread and its message subcollection in Firestore.
*/
async function deleteFirestoreThread(threadId) {
	const uid = getSignedInUid();
	if (!uid || !isValidFirestoreDocId(threadId)) return;
	await enqueueThreadOp(threadId, async () => {
		try {
			const parentSnap = await getDoc(doc(db, "threads", threadId));
			if (!parentSnap.exists() || parentSnap.data()?.userId !== uid) return;
			const msgsSnap = await getDocs(collection(db, "threads", threadId, "messages"));
			if (!msgsSnap.empty) {
				const batch = writeBatch(db);
				msgsSnap.forEach((d) => batch.delete(d.ref));
				await batch.commit();
			}
			await deleteDoc(doc(db, "threads", threadId));
		} catch (err) {
			try {
				handleFirestoreError(err, OperationType.DELETE, `threads/${threadId}`);
			} catch {}
		}
	});
}
/**
* Delete all messages in a Firestore thread while keeping the thread document.
*/
async function clearFirestoreThreadMessages(threadId) {
	const uid = getSignedInUid();
	if (!uid || !isValidFirestoreDocId(threadId)) return;
	await enqueueThreadOp(threadId, async () => {
		try {
			const parentSnap = await getDoc(doc(db, "threads", threadId));
			if (!parentSnap.exists() || parentSnap.data()?.userId !== uid) return;
			const msgsSnap = await getDocs(collection(db, "threads", threadId, "messages"));
			if (!msgsSnap.empty) {
				const batch = writeBatch(db);
				msgsSnap.forEach((d) => batch.delete(d.ref));
				await batch.commit();
			}
			await setDoc(doc(db, "threads", threadId), {
				last_message: "",
				message_count: 0,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}, { merge: true });
		} catch (err) {
			try {
				handleFirestoreError(err, OperationType.DELETE, `threads/${threadId}/messages`);
			} catch {}
		}
	});
}
var STORAGE_KEY = "myaipro_autonomous_tasks_v2";
function getAllAutonomousTasks() {
	if (typeof window === "undefined") return {};
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? JSON.parse(raw) : {};
	} catch {
		return {};
	}
}
function getAutonomousTask(threadId) {
	return getAllAutonomousTasks()[threadId] || null;
}
function saveAutonomousTask(task) {
	if (typeof window === "undefined") return;
	try {
		const all = getAllAutonomousTasks();
		all[task.threadId] = {
			...task,
			updatedAt: Date.now()
		};
		localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
		window.dispatchEvent(new CustomEvent("myaipro_autonomous_task_updated", { detail: task }));
	} catch (e) {
		console.warn("Failed to save autonomous task:", e);
	}
}
function stopAutonomousTask(threadId) {
	const task = getAutonomousTask(threadId);
	if (!task) return null;
	task.status = "stopped";
	task.updatedAt = Date.now();
	task.logs.unshift({
		at: Date.now(),
		text: "Task stopped by user command. Progress and generated code saved.",
		type: "review"
	});
	saveAutonomousTask(task);
	return task;
}
function createAutonomousTask(threadId, projectIdea, projectName) {
	const cleanName = projectName || projectIdea.split(/[.,!?\n]/)[0].replace(/^(build|make|create|work on|develop)\s+/i, "").trim().slice(0, 40) || "Dream Project";
	const task = {
		threadId,
		projectName: cleanName,
		projectIdea,
		status: "working",
		currentPhase: "planning",
		startedAt: Date.now(),
		updatedAt: Date.now(),
		iterationCount: 1,
		planSteps: [
			{
				id: "step-1",
				title: "Architecture Planning & Tech Stack Selection",
				phase: "planning",
				status: "completed",
				details: "Analyzed project requirements and formulated execution roadmap.",
				completedAt: Date.now()
			},
			{
				id: "step-2",
				title: "Deep Technical Research & API Specification",
				phase: "researching",
				status: "in_progress",
				details: "Investigating optimal protocols, database schemas, and external integrations."
			},
			{
				id: "step-3",
				title: "Core System Implementation & Codebase Writing",
				phase: "coding",
				status: "pending",
				details: "Writing production-grade source code, modules, and API handlers."
			},
			{
				id: "step-4",
				title: "Automated Optimization, Error Auditing & Hardening",
				phase: "optimizing",
				status: "pending",
				details: "Running self-healing checks, performance profiling, and test suites."
			},
			{
				id: "step-5",
				title: "Continuous Autonomous Evolution & Feature Expansion",
				phase: "monitoring",
				status: "pending",
				details: "Continuous background development and iterative capability additions."
			}
		],
		logs: [{
			at: Date.now(),
			text: `Autonomous agent initiated for "${cleanName}". Formulating multi-phase implementation plan.`,
			type: "plan"
		}, {
			at: Date.now() + 100,
			text: `Research phase started: Analyzing core system architecture, data models, and integrations.`,
			type: "research"
		}],
		generatedFiles: [{
			path: "README.md",
			language: "markdown",
			content: `# ${cleanName}\n\nAutonomous Project Blueprint\nIdea: ${projectIdea}\n\n## Status\nAutonomous Agent actively working on system implementation.`
		}]
	};
	saveAutonomousTask(task);
	return task;
}
export { saveLocalMessages as C, syncMessagesToFirestore as D, stopAutonomousTask as E, syncThreadToFirestore as O, saveChatMessage as S, setThreadUnlockedInSession as T, listThreads as _, deleteFirestoreThread as a, lockLocalThread as b, deleteThread as c, getAllAutonomousTasks as d, getAutonomousTask as f, isThreadUnlockedInSession as g, getMessages as h, createThread as i, unlockLocalThread as k, formatHistoryDate as l, getLocalThreads as m, clearThread as n, deleteLocalThread as o, getLocalMessages as p, createAutonomousTask as r, deleteMessage as s, clearFirestoreThreadMessages as t, generateThreadTitle as u, loadFirestoreMessages as v, saveLocalThreads as w, saveAutonomousTask as x, loadFirestoreThreads as y };
