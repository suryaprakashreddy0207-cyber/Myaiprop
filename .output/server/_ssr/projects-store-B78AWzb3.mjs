import { i as db, n as auth } from "./client-DNOrPZ9E.mjs";
import { a as getDocs, c as orderBy, l as query, m as doc, n as deleteDoc, p as collection, r as getDoc, s as onSnapshot, u as setDoc } from "../_libs/@firebase/firestore+[...].mjs";
import { i as getActiveUserStorageKey, r as getActiveUserSession } from "./user-session-CT-EgRug.mjs";
import { r as withBasePath } from "./ssr.mjs";
import "../_libs/firebase.mjs";
// node_modules/.nitro/vite/services/ssr/assets/projects-store-B78AWzb3.js
function logFirestoreError(error, operationType, path) {
	const errInfo = {
		error: error instanceof Error ? error.message : String(error),
		operationType,
		path,
		authInfo: {
			userId: auth.currentUser?.uid,
			email: auth.currentUser?.email,
			emailVerified: auth.currentUser?.emailVerified,
			isAnonymous: auth.currentUser?.isAnonymous
		}
	};
	console.warn("Firestore Sync Warning:", JSON.stringify(errInfo));
}
var LOCAL_STORAGE_PROJECTS_KEY = "myaipro_projects_v1";
var LOCAL_STORAGE_PROJECT_MSGS_PREFIX = "myaipro_project_msgs_";
var DELETED_PROJECT_IDS_KEY = "myaipro_deleted_project_ids_v1";
function getProjectsStorageKey() {
	return getActiveUserStorageKey(LOCAL_STORAGE_PROJECTS_KEY);
}
function getProjectMsgsStorageKey(projectId) {
	return getActiveUserStorageKey(`${LOCAL_STORAGE_PROJECT_MSGS_PREFIX}${projectId}`);
}
function getDeletedProjectIdsSet() {
	if (typeof window === "undefined") return /* @__PURE__ */ new Set();
	const result = /* @__PURE__ */ new Set();
	const readKey = (k) => {
		try {
			const raw = localStorage.getItem(k);
			if (!raw) return;
			const parsed = JSON.parse(raw);
			if (Array.isArray(parsed)) {
				for (const item of parsed) if (item) result.add(String(item));
			}
		} catch {}
	};
	readKey(getActiveUserStorageKey(DELETED_PROJECT_IDS_KEY));
	readKey(DELETED_PROJECT_IDS_KEY);
	return result;
}
function markProjectDeleted(projectId) {
	if (typeof window === "undefined") return;
	try {
		const scopedKey = getActiveUserStorageKey(DELETED_PROJECT_IDS_KEY);
		const current = getDeletedProjectIdsSet();
		current.add(projectId);
		const serialized = JSON.stringify(Array.from(current));
		localStorage.setItem(scopedKey, serialized);
		localStorage.setItem(DELETED_PROJECT_IDS_KEY, serialized);
	} catch {}
}
function getCurrentUserId() {
	const session = getActiveUserSession();
	if (session?.uid) return session.uid;
	if (typeof window !== "undefined" && auth.currentUser) return auth.currentUser.uid;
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
function getCurrentUserEmail() {
	const session = getActiveUserSession();
	if (session?.email) return session.email.toLowerCase();
	if (typeof window !== "undefined" && auth.currentUser?.email) return auth.currentUser.email.toLowerCase();
	return "guest@myaipro.app";
}
function getCurrentUserDisplayName() {
	const session = getActiveUserSession();
	if (session?.displayName?.trim()) return session.displayName.trim();
	if (typeof window !== "undefined" && auth.currentUser?.displayName?.trim()) return auth.currentUser.displayName.trim();
	const prefix = getCurrentUserEmail().split("@")[0] || "User";
	return prefix.charAt(0).toUpperCase() + prefix.slice(1);
}
function getLocalProjects() {
	if (typeof window === "undefined") return [];
	try {
		const deleted = getDeletedProjectIdsSet();
		const key = getProjectsStorageKey();
		const raw = localStorage.getItem(key);
		if (raw !== null) {
			const parsed = JSON.parse(raw);
			return Array.isArray(parsed) ? parsed.filter((p) => p?.id && !deleted.has(p.id)) : [];
		}
		const session = getActiveUserSession();
		if (session && !session.isNewUser) {
			const legacy = localStorage.getItem(LOCAL_STORAGE_PROJECTS_KEY);
			if (legacy) {
				const parsed = JSON.parse(legacy);
				if (Array.isArray(parsed) && parsed.length > 0) {
					const cleaned = parsed.filter((p) => p?.id && !deleted.has(p.id));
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
function saveLocalProjects(projects) {
	if (typeof window === "undefined") return;
	try {
		const deleted = getDeletedProjectIdsSet();
		const cleaned = projects.filter((p) => p?.id && !deleted.has(p.id));
		const key = getProjectsStorageKey();
		localStorage.setItem(key, JSON.stringify(cleaned));
		window.dispatchEvent(new CustomEvent("myaipro_projects_updated", { detail: cleaned }));
	} catch {}
}
function getLocalProjectMessages(projectId) {
	if (typeof window === "undefined") return [];
	try {
		const key = getProjectMsgsStorageKey(projectId);
		const raw = localStorage.getItem(key);
		if (raw !== null) return JSON.parse(raw);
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
function saveLocalProjectMessages(projectId, msgs) {
	if (typeof window === "undefined") return;
	try {
		const sorted = deduplicateProjectMessages(msgs);
		localStorage.setItem(getProjectMsgsStorageKey(projectId), JSON.stringify(sorted));
	} catch {}
}
function deduplicateProjectMessages(list) {
	const map = /* @__PURE__ */ new Map();
	for (const m of list) {
		if (!m?.id || typeof m.content !== "string") continue;
		map.set(m.id, m);
	}
	return Array.from(map.values()).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}
async function syncProjectMessages(projectId) {
	const merged = [...getLocalProjectMessages(projectId)];
	const fetchServerMsgs = async () => {
		try {
			const controller = new AbortController();
			const timer = setTimeout(() => controller.abort(), 3e3);
			try {
				const res = await fetch(withBasePath("/api/projects/share"), {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						action: "list_messages",
						projectId
					}),
					signal: controller.signal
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
	const fetchFirestoreMsgs = async () => {
		try {
			const q = query(collection(db, "projects", projectId, "messages"), orderBy("created_at", "asc"));
			const snap = await Promise.race([getDocs(q), new Promise((resolve) => setTimeout(() => resolve(null), 2e3))]);
			if (!snap) return [];
			const out = [];
			snap.forEach((d) => {
				const data = d.data();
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
function subscribeToProjectMessages(projectId, onMessages) {
	let active = true;
	const mergeAndEmit = (incoming) => {
		if (!active) return;
		const merged = deduplicateProjectMessages([...getLocalProjectMessages(projectId), ...incoming]);
		saveLocalProjectMessages(projectId, merged);
		onMessages(merged);
	};
	syncProjectMessages(projectId).then((msgs) => {
		if (active) onMessages(msgs);
	});
	let unsubFirestore;
	try {
		const q = query(collection(db, "projects", projectId, "messages"), orderBy("created_at", "asc"));
		unsubFirestore = onSnapshot(q, (snap) => {
			const fsMsgs = [];
			snap.forEach((d) => {
				const data = d.data();
				if (data?.id && typeof data.content === "string") fsMsgs.push(data);
			});
			if (fsMsgs.length > 0) mergeAndEmit(fsMsgs);
		}, (err) => {
			logFirestoreError(err, "list", `projects/${projectId}/messages`);
		});
	} catch {}
	const timer = setInterval(() => {
		syncProjectMessages(projectId).then((msgs) => {
			if (active) onMessages(msgs);
		});
	}, 2500);
	return () => {
		active = false;
		clearInterval(timer);
		if (unsubFirestore) unsubFirestore();
	};
}
function normalizeProjectDoc(id, data) {
	return {
		id,
		userId: data.userId || "",
		title: data.title || "Untitled Project",
		description: data.description || "",
		instructions: data.instructions || "",
		address: data.address || "",
		category: data.category || "General",
		sharedWith: Array.isArray(data.sharedWith) ? data.sharedWith.map((e) => String(e).toLowerCase()) : [],
		isShared: !!data.isShared,
		sources: Array.isArray(data.sources) ? data.sources : [],
		createdAt: data.createdAt || (/* @__PURE__ */ new Date()).toISOString(),
		updatedAt: data.updatedAt || (/* @__PURE__ */ new Date()).toISOString(),
		ownerName: data.ownerName,
		ownerEmail: data.ownerEmail,
		sharedByUid: data.sharedByUid,
		sharedByName: data.sharedByName,
		sharedByEmail: data.sharedByEmail,
		shareEntries: Array.isArray(data.shareEntries) ? data.shareEntries : void 0
	};
}
function isProjectVisibleToUser(p, uid, email) {
	const cleanEmail = email.toLowerCase();
	if (p.userId === uid) return true;
	if (p.ownerEmail && p.ownerEmail.toLowerCase() === cleanEmail) return true;
	if (p.sharedByEmail && p.sharedByEmail.toLowerCase() === cleanEmail) return true;
	if ((p.sharedWith || []).some((e) => e.toLowerCase() === cleanEmail)) return true;
	return false;
}
async function fetchProjects() {
	const uid = getCurrentUserId();
	const email = getCurrentUserEmail();
	const deleted = getDeletedProjectIdsSet();
	const local = getLocalProjects();
	const serverShareFetch = async () => {
		if (!email || email === "guest@myaipro.app") return [];
		try {
			const controller = new AbortController();
			const timer = setTimeout(() => controller.abort(), 2500);
			try {
				const res = await fetch(withBasePath("/api/projects/share"), {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						action: "list_for_user",
						userEmail: email
					}),
					signal: controller.signal
				});
				if (!res.ok) return [];
				const data = await res.json();
				if (Array.isArray(data.projects)) return data.projects.map((p) => normalizeProjectDoc(p.id, p));
			} finally {
				clearTimeout(timer);
			}
		} catch {}
		return [];
	};
	const firestoreDocsWithTimeout = async () => {
		const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 1800));
		try {
			return await Promise.race([getDocs(collection(db, "projects")), timeout]);
		} catch {
			return null;
		}
	};
	const [firestoreSnap, sharedProjects] = await Promise.all([firestoreDocsWithTimeout(), serverShareFetch()]);
	const map = /* @__PURE__ */ new Map();
	for (const p of local) if (!deleted.has(p.id)) map.set(p.id, p);
	if (firestoreSnap && !firestoreSnap.empty) firestoreSnap.forEach((d) => {
		if (deleted.has(d.id)) return;
		const proj = normalizeProjectDoc(d.id, d.data());
		if (isProjectVisibleToUser(proj, uid, email)) map.set(proj.id, proj);
	});
	for (const sp of sharedProjects) if (!deleted.has(sp.id)) map.set(sp.id, sp);
	const latestDeleted = getDeletedProjectIdsSet();
	const merged = Array.from(map.values()).filter((p) => !latestDeleted.has(p.id)).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
	saveLocalProjects(merged);
	return merged;
}
async function getProjectById(projectId) {
	if (getDeletedProjectIdsSet().has(projectId)) return null;
	const local = getLocalProjects();
	const found = local.find((p) => p.id === projectId);
	try {
		const docRef = doc(db, "projects", projectId);
		const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 2e3));
		const snap = await Promise.race([getDoc(docRef), timeout]);
		if (snap && snap.exists()) {
			const p = normalizeProjectDoc(snap.id, snap.data());
			saveLocalProjects(local.filter((x) => x.id !== projectId).concat(p));
			return p;
		}
	} catch {}
	if (found) return found;
	try {
		const email = getCurrentUserEmail();
		const res = await fetch(withBasePath("/api/projects/share"), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				action: "get_project",
				projectId,
				userEmail: email
			})
		});
		if (res.ok) {
			const data = await res.json();
			if (data?.project?.id) {
				const p = normalizeProjectDoc(data.project.id, data.project);
				saveLocalProjects([...local.filter((x) => x.id !== projectId), p]);
				return p;
			}
		}
	} catch {}
	return null;
}
async function createProject(params) {
	const uid = getCurrentUserId();
	const ownerEmail = getCurrentUserEmail();
	const ownerName = getCurrentUserDisplayName();
	const id = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const newProj = {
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
		ownerEmail
	};
	saveLocalProjects([newProj, ...getLocalProjects().filter((p) => p.id !== id)]);
	setDoc(doc(db, "projects", id), newProj).catch((e) => {
		console.warn("Firestore create project offline sync queued:", e);
	});
	return newProj;
}
async function updateProject(projectId, updates) {
	const nextUpdatedAt = (/* @__PURE__ */ new Date()).toISOString();
	const local = getLocalProjects();
	let targetProject;
	saveLocalProjects(local.map((p) => {
		if (p.id === projectId) {
			targetProject = {
				...p,
				...updates,
				updatedAt: nextUpdatedAt
			};
			return targetProject;
		}
		return p;
	}));
	fetch(withBasePath("/api/projects/share"), {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			action: "update_project",
			projectId,
			project: targetProject,
			updates: {
				...updates,
				updatedAt: nextUpdatedAt
			}
		})
	}).catch(() => {});
	try {
		await Promise.race([setDoc(doc(db, "projects", projectId), {
			...targetProject || updates,
			...updates,
			updatedAt: nextUpdatedAt
		}, { merge: true }), new Promise((resolve) => setTimeout(resolve, 1500))]);
	} catch {}
}
async function deleteProject(projectId) {
	markProjectDeleted(projectId);
	saveLocalProjects(getLocalProjects().filter((p) => p.id !== projectId));
	try {
		if (typeof window !== "undefined") {
			localStorage.removeItem(getProjectMsgsStorageKey(projectId));
			localStorage.removeItem(`${LOCAL_STORAGE_PROJECT_MSGS_PREFIX}${projectId}`);
			localStorage.removeItem(`myaipro_proj_ai_enabled_${projectId}`);
			for (const k of Object.keys(localStorage)) if (k === LOCAL_STORAGE_PROJECTS_KEY || k.startsWith(`${LOCAL_STORAGE_PROJECTS_KEY}_`)) try {
				const raw = localStorage.getItem(k);
				if (!raw) continue;
				const parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) localStorage.setItem(k, JSON.stringify(parsed.filter((p) => p && p.id !== projectId)));
			} catch {}
		}
	} catch {}
	const timeout = new Promise((resolve) => setTimeout(resolve, 1500));
	await Promise.race([Promise.allSettled([deleteDoc(doc(db, "projects", projectId)), fetch(withBasePath("/api/projects/share"), {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			action: "delete_project",
			projectId
		})
	})]), timeout]);
}
async function shareProjectWithEmail(projectId, email) {
	const cleanEmail = email.trim().toLowerCase();
	if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error("Please enter a valid recipient email address.");
	const target = getLocalProjects().find((p) => p.id === projectId) || await getProjectById(projectId);
	if (!target) throw new Error("Project not found");
	const senderUid = getCurrentUserId();
	const senderEmail = getCurrentUserEmail();
	const senderName = getCurrentUserDisplayName();
	const sharedAt = (/* @__PURE__ */ new Date()).toISOString();
	const existingShared = new Set((target.sharedWith || []).map((e) => e.toLowerCase()));
	existingShared.add(cleanEmail);
	const updatedSharedWith = Array.from(existingShared);
	const updatedEntries = [...(target.shareEntries || []).filter((entry) => entry.recipientEmail.toLowerCase() !== cleanEmail), {
		recipientEmail: cleanEmail,
		senderUid,
		senderName,
		senderEmail,
		sharedAt
	}];
	const updates = {
		isShared: true,
		sharedWith: updatedSharedWith,
		ownerName: target.ownerName || senderName,
		ownerEmail: target.ownerEmail || senderEmail,
		sharedByUid: senderUid,
		sharedByName: senderName,
		sharedByEmail: senderEmail,
		shareEntries: updatedEntries
	};
	await updateProject(projectId, updates);
	const snapshot = {
		...target,
		...updates,
		updatedAt: sharedAt
	};
	let emailSent = false;
	let emailError;
	try {
		const origin = typeof window !== "undefined" ? window.location.origin : "";
		const data = await (await fetch(withBasePath("/api/projects/share"), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				action: "share",
				recipientEmail: cleanEmail,
				sender: {
					uid: senderUid,
					name: senderName,
					email: senderEmail
				},
				project: snapshot,
				origin
			})
		})).json().catch(() => ({}));
		emailSent = Boolean(data?.emailSent);
		emailError = data?.emailError;
	} catch {
		emailError = "Could not reach email notification service.";
	}
	return {
		success: true,
		emailSent,
		emailError
	};
}
async function enableProjectShareLink(projectId) {
	const target = getLocalProjects().find((p) => p.id === projectId) || await getProjectById(projectId);
	if (!target) throw new Error("Project not found");
	const senderUid = getCurrentUserId();
	const senderEmail = getCurrentUserEmail();
	const senderName = getCurrentUserDisplayName();
	const origin = typeof window !== "undefined" ? window.location.origin : "";
	const fallbackUrl = `${origin}${withBasePath(`/shared/${encodeURIComponent(projectId)}`)}`;
	const snapshot = {
		...target,
		isShared: true,
		ownerName: target.ownerName || senderName,
		ownerEmail: target.ownerEmail || senderEmail,
		sharedByUid: senderUid,
		sharedByName: senderName,
		sharedByEmail: senderEmail
	};
	await updateProject(projectId, {
		isShared: true,
		ownerName: snapshot.ownerName,
		ownerEmail: snapshot.ownerEmail,
		sharedByUid: senderUid,
		sharedByName: senderName,
		sharedByEmail: senderEmail
	});
	try {
		return (await (await fetch(withBasePath("/api/projects/share"), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				action: "enable_link",
				sender: {
					uid: senderUid,
					name: senderName,
					email: senderEmail
				},
				project: snapshot,
				origin
			})
		})).json().catch(() => ({})))?.projectUrl || fallbackUrl;
	} catch {
		return fallbackUrl;
	}
}
async function addSourceToProject(projectId, source) {
	const newSource = {
		...source,
		id: `src-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
		addedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	const proj = getLocalProjects().find((p) => p.id === projectId);
	if (proj) await updateProject(projectId, { sources: [newSource, ...proj.sources || []] });
	return newSource;
}
async function removeSourceFromProject(projectId, sourceId) {
	const proj = getLocalProjects().find((p) => p.id === projectId);
	if (proj) await updateProject(projectId, { sources: (proj.sources || []).filter((s) => s.id !== sourceId) });
}
async function addProjectChatMessage(projectId, role, content, metadata) {
	const newMsg = {
		id: metadata?.id || `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
		role,
		content,
		created_at: (/* @__PURE__ */ new Date()).toISOString(),
		senderName: metadata?.senderName,
		senderEmail: metadata?.senderEmail,
		senderId: metadata?.senderId,
		senderAvatar: metadata?.senderAvatar
	};
	const updated = deduplicateProjectMessages([...getLocalProjectMessages(projectId), newMsg]);
	saveLocalProjectMessages(projectId, updated);
	if (typeof window !== "undefined") try {
		window.dispatchEvent(new CustomEvent("myaipro_project_msgs_updated", { detail: {
			projectId,
			message: newMsg,
			messages: updated
		} }));
	} catch {}
	fetch(withBasePath("/api/projects/share"), {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			action: "add_message",
			projectId,
			message: newMsg
		})
	}).catch(() => {});
	try {
		const msgDoc = doc(db, "projects", projectId, "messages", newMsg.id);
		setDoc(msgDoc, newMsg).catch((err) => {
			logFirestoreError(err, "write", `projects/${projectId}/messages/${newMsg.id}`);
		});
	} catch {}
	return newMsg;
}
function getProjectAiEnabled(projectId) {
	if (typeof window === "undefined") return true;
	try {
		const val = localStorage.getItem(`myaipro_proj_ai_enabled_${projectId}`);
		if (val === null) return true;
		return val === "true";
	} catch {
		return true;
	}
}
function setProjectAiEnabled(projectId, enabled) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(`myaipro_proj_ai_enabled_${projectId}`, String(enabled));
		window.dispatchEvent(new CustomEvent("myaipro_project_ai_toggled", { detail: {
			projectId,
			enabled
		} }));
	} catch {}
}
export { saveLocalProjects as _, deleteProject as a, subscribeToProjectMessages as b, getCurrentUserDisplayName as c, getDeletedProjectIdsSet as d, getLocalProjectMessages as f, removeSourceFromProject as g, getProjectById as h, deduplicateProjectMessages as i, getCurrentUserEmail as l, getProjectAiEnabled as m, addSourceToProject as n, enableProjectShareLink as o, getLocalProjects as p, createProject as r, fetchProjects as s, addProjectChatMessage as t, getCurrentUserId as u, setProjectAiEnabled as v, updateProject as x, shareProjectWithEmail as y };
