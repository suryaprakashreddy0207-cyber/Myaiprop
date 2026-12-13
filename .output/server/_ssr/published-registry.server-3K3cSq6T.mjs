import { t as firebase_applet_config_default } from "./firebase-applet-config-BGOKpX9U.mjs";
import fs from "node:fs";
import path from "node:path";
import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
// node_modules/.nitro/vite/services/ssr/assets/published-registry.server-3K3cSq6T.js
var cachedAdminApp = null;
var cachedCredentialConfigured = false;
var initAttempted = false;
function resolveAdminProjectId() {
	return process.env.FIREBASE_PROJECT_ID?.trim() || process.env.VITE_FIREBASE_PROJECT_ID?.trim() || firebase_applet_config_default.projectId;
}
function resolveAdminDatabaseId() {
	const raw = process.env.FIREBASE_FIRESTORE_DATABASE_ID?.trim() || process.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID?.trim() || firebase_applet_config_default.firestoreDatabaseId;
	return raw && raw !== "(default)" ? raw : void 0;
}
function parseServiceAccount() {
	const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
	if (rawJson) try {
		const jsonStr = rawJson.startsWith("{") ? rawJson : Buffer.from(rawJson, "base64").toString("utf8");
		const parsed = JSON.parse(jsonStr);
		if (parsed.client_email && parsed.private_key) return {
			projectId: parsed.project_id || resolveAdminProjectId(),
			clientEmail: parsed.client_email,
			privateKey: String(parsed.private_key).replace(/\\n/g, "\n")
		};
	} catch {}
	const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
	const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();
	if (clientEmail && privateKey) return {
		projectId: resolveAdminProjectId(),
		clientEmail,
		privateKey: privateKey.replace(/\\n/g, "\n")
	};
	return null;
}
function ensureAdminInitialized() {
	if (initAttempted) return cachedAdminApp;
	initAttempted = true;
	const existingApps = getApps();
	if (existingApps.length > 0) {
		cachedAdminApp = existingApps[0];
		cachedCredentialConfigured = Boolean(parseServiceAccount() || process.env.GOOGLE_APPLICATION_CREDENTIALS);
		return cachedAdminApp;
	}
	const serviceAccount = parseServiceAccount();
	if (serviceAccount) try {
		cachedAdminApp = initializeApp({
			credential: cert(serviceAccount),
			projectId: serviceAccount.projectId || resolveAdminProjectId()
		});
		cachedCredentialConfigured = true;
		return cachedAdminApp;
	} catch {
		cachedAdminApp = null;
		cachedCredentialConfigured = false;
		return null;
	}
	if (process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim()) try {
		cachedAdminApp = initializeApp({
			credential: applicationDefault(),
			projectId: resolveAdminProjectId()
		});
		cachedCredentialConfigured = true;
		return cachedAdminApp;
	} catch {
		cachedAdminApp = null;
		cachedCredentialConfigured = false;
		return null;
	}
	return null;
}
function isFirebaseAdminConfigured() {
	ensureAdminInitialized();
	return cachedCredentialConfigured;
}
function getAdminAuth() {
	const app = ensureAdminInitialized();
	if (!app || !cachedCredentialConfigured) return null;
	try {
		return getAuth(app);
	} catch {
		return null;
	}
}
function getAdminFirestore() {
	const app = ensureAdminInitialized();
	if (!app || !cachedCredentialConfigured) return null;
	try {
		const dbId = resolveAdminDatabaseId();
		return dbId ? getFirestore(app, dbId) : getFirestore(app);
	} catch {
		return null;
	}
}
/**
* Ensures a Firebase Auth user exists for the verified email and mints a Firebase Custom Token
* so the client can complete `signInWithCustomToken(auth, customToken)`.
*/
async function ensureFirebaseUserAndMintToken(params) {
	const adminAuth = getAdminAuth();
	if (!adminAuth) return null;
	const cleanEmail = params.email.trim().toLowerCase();
	const fallbackName = params.displayName?.trim() || cleanEmail.split("@")[0] || "User";
	try {
		let userRecord;
		try {
			userRecord = await adminAuth.getUserByEmail(cleanEmail);
			const updates = {};
			if (!userRecord.emailVerified) updates.emailVerified = true;
			if (!userRecord.displayName && fallbackName) updates.displayName = fallbackName;
			if (params.password && params.password.length >= 6) updates.password = params.password;
			if (Object.keys(updates).length > 0) userRecord = await adminAuth.updateUser(userRecord.uid, updates);
		} catch (lookupErr) {
			if ((typeof lookupErr === "object" && lookupErr !== null && "code" in lookupErr ? String(lookupErr.code) : "") !== "auth/user-not-found") throw lookupErr;
			userRecord = await adminAuth.createUser({
				email: cleanEmail,
				emailVerified: true,
				displayName: fallbackName,
				...params.password && params.password.length >= 6 ? { password: params.password } : {}
			});
		}
		const customToken = await adminAuth.createCustomToken(userRecord.uid, { otpVerified: true });
		return {
			uid: userRecord.uid,
			customToken
		};
	} catch {
		return null;
	}
}
var PUBLISHED_APPS_FILE = "/tmp/myaibro_published_apps.json";
var WORKSPACE_PUBLISHED_APPS_FILE = path.join(process.cwd(), ".data", "published_apps.json");
function normalizeSlug(raw) {
	return raw.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 64) || `app-${Date.now().toString(36)}`;
}
function normalizeDomain(raw) {
	if (!raw) return void 0;
	return raw.toLowerCase().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").trim() || void 0;
}
function readJsonFile(filePath) {
	try {
		if (fs.existsSync(filePath)) {
			const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"));
			if (parsed && typeof parsed === "object") return parsed;
		}
	} catch {}
	return {};
}
function loadPublishedAppsFromDisk() {
	const fromTmp = readJsonFile(PUBLISHED_APPS_FILE);
	const fromWorkspace = readJsonFile(WORKSPACE_PUBLISHED_APPS_FILE);
	return {
		...fromTmp,
		...fromWorkspace
	};
}
function savePublishedAppsToDisk(map) {
	const serialized = JSON.stringify(map);
	try {
		fs.writeFileSync(PUBLISHED_APPS_FILE, serialized, "utf-8");
	} catch {}
	try {
		const dir = path.dirname(WORKSPACE_PUBLISHED_APPS_FILE);
		if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
		fs.writeFileSync(WORKSPACE_PUBLISHED_APPS_FILE, serialized, "utf-8");
	} catch {}
}
async function syncPublishedAppToFirestore(record) {
	try {
		const adminDb = getAdminFirestore();
		if (!adminDb) return;
		const docData = {
			id: record.id,
			slug: record.slug,
			name: record.name,
			description: record.description,
			preview_html: record.preview_html,
			files: (record.files || []).slice(0, 40),
			customDomain: record.customDomain || null,
			published_at: record.published_at
		};
		await adminDb.collection("published_apps").doc(record.slug).set(docData, { merge: true });
	} catch {}
}
function findPublishedAppFromDisk(appId) {
	const rawId = decodeURIComponent(appId || "").trim();
	if (!rawId) return null;
	const lower = rawId.toLowerCase();
	const slug = normalizeSlug(lower);
	const all = loadPublishedAppsFromDisk();
	const direct = all[rawId] || all[lower] || all[slug];
	if (direct) return direct;
	for (const key of Object.keys(all)) {
		const item = all[key];
		if (item.id === rawId || item.slug === slug || item.name.toLowerCase() === lower || normalizeSlug(item.name) === slug || item.customDomain && item.customDomain.toLowerCase() === lower) return item;
	}
	return null;
}
async function findPublishedAppAnywhere(appId) {
	const diskHit = findPublishedAppFromDisk(appId);
	if (diskHit) return diskHit;
	const rawId = decodeURIComponent(appId || "").trim();
	if (!rawId) return null;
	const lower = rawId.toLowerCase();
	const slug = normalizeSlug(lower);
	try {
		const adminDb = getAdminFirestore();
		if (adminDb) {
			const candidateIds = Array.from(new Set([
				slug,
				rawId,
				lower
			].filter(Boolean)));
			for (const docId of candidateIds) {
				const snap = await adminDb.collection("published_apps").doc(docId).get().catch(() => null);
				if (snap && snap.exists) {
					const data = snap.data();
					if (data?.name) return data;
				}
			}
			const byCustomDomain = await adminDb.collection("published_apps").where("customDomain", "==", lower).limit(1).get().catch(() => null);
			if (byCustomDomain && !byCustomDomain.empty) return byCustomDomain.docs[0].data();
			const byId = await adminDb.collection("published_apps").where("id", "==", rawId).limit(1).get().catch(() => null);
			if (byId && !byId.empty) return byId.docs[0].data();
		}
	} catch {}
	return null;
}
async function deletePublishedAppFromRegistry(appId, name) {
	const all = loadPublishedAppsFromDisk();
	const slug = name ? normalizeSlug(name) : normalizeSlug(appId);
	delete all[appId];
	if (name) {
		delete all[name];
		delete all[name.toLowerCase()];
	}
	if (slug) delete all[slug];
	savePublishedAppsToDisk(all);
	try {
		const adminDb = getAdminFirestore();
		if (adminDb) {
			const ids = Array.from(new Set([appId, slug].filter(Boolean)));
			await Promise.all(ids.map((id) => adminDb.collection("published_apps").doc(id).delete().catch(() => {})));
		}
	} catch {}
}
function publishHtmlToRegistry(input) {
	const cleanSlug = normalizeSlug(input.slug || input.name);
	const normalizedDomain = normalizeDomain(input.customDomain);
	const record = {
		id: input.id || cleanSlug,
		slug: cleanSlug,
		name: input.name,
		description: input.description || `${input.name} — Published on My AI Pro`,
		preview_html: input.preview_html,
		files: input.files || [{
			path: "index.html",
			language: "html",
			content: input.preview_html
		}],
		customDomain: normalizedDomain,
		published_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	const all = loadPublishedAppsFromDisk();
	all[cleanSlug] = record;
	all[input.name] = record;
	all[input.name.toLowerCase()] = record;
	if (input.id) all[input.id] = record;
	if (normalizedDomain) {
		all[normalizedDomain] = record;
		all[normalizedDomain.replace(/^www\./, "")] = record;
	}
	savePublishedAppsToDisk(all);
	syncPublishedAppToFirestore(record);
	return record;
}
export { getAdminAuth as a, loadPublishedAppsFromDisk as c, publishHtmlToRegistry as d, savePublishedAppsToDisk as f, findPublishedAppFromDisk as i, normalizeDomain as l, ensureFirebaseUserAndMintToken as n, getAdminFirestore as o, syncPublishedAppToFirestore as p, findPublishedAppAnywhere as r, isFirebaseAdminConfigured as s, deletePublishedAppFromRegistry as t, normalizeSlug as u };
