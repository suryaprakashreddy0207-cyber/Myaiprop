import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D8jQpDG7.mjs";
// node_modules/.nitro/vite/services/ssr/assets/user-session-CZdEoAIG.js
var user_session_CZdEoAIG_exports = /* @__PURE__ */ __exportAll({ c: () => user_session_exports });
var user_session_exports = /* @__PURE__ */ __exportAll$1({ setActiveUserSession: () => setActiveUserSession });
var ACTIVE_SESSION_KEY = "myaipro_active_user_session_v1";
var REGISTERED_USERS_KEY = "myaipro_registered_users_v1";
var LAST_ACCOUNT_KEY = "myaipro_last_account_v1";
var LEGACY_MIGRATED_OWNER_KEY = "myaipro_legacy_history_owner_v1";
function normalizeEmailKey(email) {
	return email.trim().toLowerCase().replace(/[^a-z0-9@._-]/g, "");
}
function deriveUidFromEmail(email) {
	return `usr_${normalizeEmailKey(email).replace(/[^a-z0-9]/g, "_")}`;
}
function getRegisteredAccounts() {
	if (typeof window === "undefined") return {};
	try {
		const raw = localStorage.getItem(REGISTERED_USERS_KEY);
		if (!raw) return {};
		const parsed = JSON.parse(raw);
		return parsed && typeof parsed === "object" ? parsed : {};
	} catch {
		return {};
	}
}
function saveRegisteredAccounts(accounts) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(accounts));
	} catch {}
}
function getLastRememberedAccount() {
	if (typeof window === "undefined") return null;
	try {
		const raw = localStorage.getItem(LAST_ACCOUNT_KEY);
		if (raw) {
			const parsed = JSON.parse(raw);
			if (parsed && typeof parsed.email === "string" && parsed.email.trim()) return parsed;
		}
		const accounts = getRegisteredAccounts();
		const latest = Object.values(accounts).sort((a, b) => new Date(b.lastLoginAt || 0).getTime() - new Date(a.lastLoginAt || 0).getTime())[0];
		if (latest?.email) return {
			uid: latest.uid,
			email: latest.email,
			displayName: latest.displayName || latest.email.split("@")[0] || "User",
			photoURL: latest.photoURL ?? null,
			provider: latest.photoURL ? "google" : "email",
			lastLoginAt: latest.lastLoginAt
		};
		return null;
	} catch {
		return null;
	}
}
function getActiveUserSession() {
	if (typeof window === "undefined") return null;
	try {
		if (localStorage.getItem("myaipro_user_logged_out") === "true") return null;
		const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
		if (raw) {
			const parsed = JSON.parse(raw);
			if (parsed && parsed.email && parsed.uid) return parsed;
		}
		return null;
	} catch {
		return null;
	}
}
function getActiveUserStorageKey(prefix) {
	if (typeof window === "undefined") return prefix ? `${prefix}_guest` : "guest";
	const session = getActiveUserSession();
	const suffix = session?.email ? normalizeEmailKey(session.email) : session?.uid || "guest";
	return prefix ? `${prefix}_${suffix}` : suffix;
}
/**
* Migrate pre-existing unscoped localStorage history to the FIRST returning ("old") user
* so existing users keep their history while new users get a completely clean slate.
*/
function handleUserHistoryLifecycle(emailKey, isNewUser) {
	if (typeof window === "undefined") return;
	try {
		const scopedThreadsKey = `myaipro_chat_threads_v2_${emailKey}`;
		const scopedBuildsKey = `myaibro.builds.${emailKey}`;
		const scopedProjectsKey = `myaipro_projects_v1_${emailKey}`;
		if (isNewUser) {
			if (!localStorage.getItem(scopedThreadsKey)) localStorage.setItem(scopedThreadsKey, JSON.stringify([]));
			if (!localStorage.getItem(scopedBuildsKey)) localStorage.setItem(scopedBuildsKey, JSON.stringify([]));
			if (!localStorage.getItem(scopedProjectsKey)) localStorage.setItem(scopedProjectsKey, JSON.stringify([]));
			localStorage.removeItem(`myaipro_chat_messages_v2_${emailKey}_default`);
			return;
		}
		const legacyOwner = localStorage.getItem(LEGACY_MIGRATED_OWNER_KEY);
		if (!legacyOwner || legacyOwner === emailKey) {
			const legacyThreads = localStorage.getItem("myaipro_chat_threads_v2");
			if (legacyThreads && !localStorage.getItem(scopedThreadsKey)) {
				localStorage.setItem(scopedThreadsKey, legacyThreads);
				localStorage.setItem(LEGACY_MIGRATED_OWNER_KEY, emailKey);
			}
			const legacyBuilds = localStorage.getItem("myaibro.builds");
			if (legacyBuilds && !localStorage.getItem(scopedBuildsKey)) {
				localStorage.setItem(scopedBuildsKey, legacyBuilds);
				localStorage.setItem(LEGACY_MIGRATED_OWNER_KEY, emailKey);
			}
			const legacyProjects = localStorage.getItem("myaipro_projects_v1");
			if (legacyProjects && !localStorage.getItem(scopedProjectsKey)) {
				localStorage.setItem(scopedProjectsKey, legacyProjects);
				localStorage.setItem(LEGACY_MIGRATED_OWNER_KEY, emailKey);
			}
		}
	} catch {}
}
/**
* Record a login or signup and return the active user session.
* Automatically distinguishes between an OLD (returning) user and a NEW user.
*/
function establishUserSession(params) {
	const emailKey = normalizeEmailKey(params.email);
	const accounts = getRegisteredAccounts();
	const existing = accounts[emailKey];
	const hasLegacyData = typeof window !== "undefined" && Boolean(localStorage.getItem("myaipro_chat_threads_v2") || localStorage.getItem("myaibro.builds") || localStorage.getItem("myaipro_projects_v1"));
	const legacyOwner = typeof window !== "undefined" ? localStorage.getItem(LEGACY_MIGRATED_OWNER_KEY) : null;
	const hasScopedData = typeof window !== "undefined" && Boolean(localStorage.getItem(`myaipro_chat_threads_v2_${emailKey}`) || localStorage.getItem(`myaibro.builds.${emailKey}`) || localStorage.getItem(`myaipro_projects_v1_${emailKey}`));
	const isNewUser = !(Boolean(existing) || hasScopedData || params.mode !== "signup" && hasLegacyData && (!legacyOwner || legacyOwner === emailKey) && Object.keys(accounts).length === 0);
	const uid = existing?.uid || params.firebaseUid || deriveUidFromEmail(emailKey);
	const displayName = params.displayName || existing?.displayName || emailKey.split("@")[0] || "User";
	const now = (/* @__PURE__ */ new Date()).toISOString();
	accounts[emailKey] = {
		uid,
		email: emailKey,
		password: params.password || existing?.password,
		displayName,
		photoURL: params.photoURL ?? existing?.photoURL ?? null,
		createdAt: existing?.createdAt || now,
		lastLoginAt: now
	};
	saveRegisteredAccounts(accounts);
	handleUserHistoryLifecycle(emailKey, isNewUser);
	const session = {
		uid,
		email: emailKey,
		displayName,
		photoURL: params.photoURL ?? existing?.photoURL ?? null,
		isNewUser,
		loginAt: now
	};
	if (typeof window !== "undefined") {
		localStorage.removeItem("myaipro_user_logged_out");
		localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
		localStorage.setItem("myaipro_guest_id", uid);
		try {
			const remembered = {
				uid,
				email: emailKey,
				displayName,
				photoURL: session.photoURL ?? null,
				provider: params.mode === "google" ? "google" : "email",
				lastLoginAt: now
			};
			localStorage.setItem(LAST_ACCOUNT_KEY, JSON.stringify(remembered));
		} catch {}
		window.dispatchEvent(new CustomEvent("myaipro_auth_changed", { detail: session }));
	}
	return session;
}
function setActiveUserSession(session) {
	const emailKey = normalizeEmailKey(session.email);
	const normalized = {
		...session,
		email: emailKey || session.email,
		displayName: session.displayName || emailKey.split("@")[0] || "User",
		loginAt: session.loginAt || (/* @__PURE__ */ new Date()).toISOString()
	};
	if (typeof window !== "undefined") try {
		const accounts = getRegisteredAccounts();
		if (emailKey) {
			const existing = accounts[emailKey];
			accounts[emailKey] = {
				uid: normalized.uid,
				email: emailKey,
				password: existing?.password,
				displayName: normalized.displayName,
				photoURL: normalized.photoURL ?? existing?.photoURL ?? null,
				createdAt: existing?.createdAt || normalized.loginAt,
				lastLoginAt: normalized.loginAt
			};
			saveRegisteredAccounts(accounts);
		}
		localStorage.removeItem("myaipro_user_logged_out");
		localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(normalized));
		localStorage.setItem("myaipro_guest_id", normalized.uid);
		localStorage.setItem(LAST_ACCOUNT_KEY, JSON.stringify({
			uid: normalized.uid,
			email: normalized.email,
			displayName: normalized.displayName,
			photoURL: normalized.photoURL ?? null,
			provider: normalized.photoURL ? "google" : "email",
			lastLoginAt: normalized.loginAt
		}));
		window.dispatchEvent(new CustomEvent("myaipro_auth_changed", { detail: normalized }));
	} catch {}
	return normalized;
}
function clearActiveUserSession() {
	if (typeof window === "undefined") return;
	try {
		localStorage.removeItem(ACTIVE_SESSION_KEY);
		localStorage.setItem("myaipro_user_logged_out", "true");
		window.dispatchEvent(new CustomEvent("myaipro_auth_changed", { detail: null }));
	} catch {}
}
export { getLastRememberedAccount as a, user_session_CZdEoAIG_exports as c, getActiveUserStorageKey as i, establishUserSession as n, getRegisteredAccounts as o, getActiveUserSession as r, normalizeEmailKey as s, clearActiveUserSession as t };
