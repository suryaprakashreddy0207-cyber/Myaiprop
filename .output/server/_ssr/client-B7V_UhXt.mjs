import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D8jQpDG7.mjs";
import { t as firebase_applet_config_default } from "./firebase-applet-config-BGOKpX9U.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { a as getApp, o as getApps, s as initializeApp } from "../_libs/@firebase/app+[...].mjs";
import "../_libs/firebase.mjs";
import { a as createUserWithEmailAndPassword, b as signOut, c as inMemoryPersistence, g as signInWithEmailAndPassword, i as browserPopupRedirectResolver, l as indexedDBLocalPersistence, m as sendPasswordResetEmail, n as GoogleAuthProvider, o as getAuth, p as sendEmailVerification, r as browserLocalPersistence, s as getRedirectResult, t as GithubAuthProvider, u as initializeAuth, v as signInWithPopup, x as updateProfile, y as signInWithRedirect } from "../_libs/firebase__auth.mjs";
import { _ as setLogLevel, g as initializeFirestore, h as getFirestore, i as getDocFromServer, m as doc } from "../_libs/@firebase/firestore+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/client-B7V_UhXt.js
var client_B7V_UhXt_exports = /* @__PURE__ */ __exportAll({ s: () => firebase_exports });
var firebase_exports = /* @__PURE__ */ __exportAll$1({ db: () => db });
function readEnvValue(viteKey, serverKey) {
	const viteVal = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/"
	}[viteKey];
	if (typeof viteVal === "string" && viteVal.trim()) return viteVal.trim();
	if (typeof process !== "undefined" && process.env) {
		const pVite = process.env[viteKey];
		if (typeof pVite === "string" && pVite.trim()) return pVite.trim();
		if (serverKey) {
			const pServer = process.env[serverKey];
			if (typeof pServer === "string" && pServer.trim()) return pServer.trim();
		}
	}
}
var fallbackConfig = firebase_applet_config_default;
var resolvedFirebaseConfig = {
	apiKey: readEnvValue("VITE_FIREBASE_API_KEY", "FIREBASE_API_KEY") || fallbackConfig.apiKey,
	authDomain: readEnvValue("VITE_FIREBASE_AUTH_DOMAIN") || fallbackConfig.authDomain,
	projectId: readEnvValue("VITE_FIREBASE_PROJECT_ID", "FIREBASE_PROJECT_ID") || fallbackConfig.projectId,
	storageBucket: readEnvValue("VITE_FIREBASE_STORAGE_BUCKET") || fallbackConfig.storageBucket,
	messagingSenderId: readEnvValue("VITE_FIREBASE_MESSAGING_SENDER_ID") || fallbackConfig.messagingSenderId,
	appId: readEnvValue("VITE_FIREBASE_APP_ID") || fallbackConfig.appId,
	measurementId: readEnvValue("VITE_FIREBASE_MEASUREMENT_ID") || fallbackConfig.measurementId,
	firestoreDatabaseId: readEnvValue("VITE_FIREBASE_FIRESTORE_DATABASE_ID", "FIREBASE_FIRESTORE_DATABASE_ID") || fallbackConfig.firestoreDatabaseId,
	oAuthClientId: readEnvValue("VITE_GOOGLE_CLIENT_ID") || fallbackConfig.oAuthClientId
};
if (!resolvedFirebaseConfig.apiKey || !resolvedFirebaseConfig.projectId) console.warn("[Firebase] Missing Firebase apiKey or projectId in configuration.");
try {
	setLogLevel("silent");
} catch {}
var app = getApps().length > 0 ? getApp() : initializeApp(resolvedFirebaseConfig);
function createFirebaseAuth() {
	if (typeof window === "undefined") return getAuth(app);
	try {
		return initializeAuth(app, {
			persistence: [
				indexedDBLocalPersistence,
				browserLocalPersistence,
				inMemoryPersistence
			],
			popupRedirectResolver: browserPopupRedirectResolver
		});
	} catch {
		return getAuth(app);
	}
}
var auth = createFirebaseAuth();
var authReadyPromise = null;
/**
* Awaits Firebase Auth initial hydration cleanly without blocking SSR or
* hanging if storage APIs are restricted inside an embedded iframe.
*/
async function ensureAuthReady(timeoutMs = 2500) {
	if (typeof window === "undefined") return null;
	if (!authReadyPromise) authReadyPromise = Promise.race([auth.authStateReady().then(() => auth.currentUser).catch(() => auth.currentUser), new Promise((resolve) => {
		setTimeout(() => resolve(auth.currentUser), timeoutMs);
	})]);
	return authReadyPromise;
}
var firestoreDbId = resolvedFirebaseConfig.firestoreDatabaseId;
var normalizedFirestoreDbId = firestoreDbId && firestoreDbId !== "(default)" ? firestoreDbId : void 0;
function createFirestoreDb() {
	if (typeof window === "undefined") return normalizedFirestoreDbId ? getFirestore(app, normalizedFirestoreDbId) : getFirestore(app);
	try {
		return initializeFirestore(app, { experimentalForceLongPolling: true }, normalizedFirestoreDbId);
	} catch {
		return normalizedFirestoreDbId ? getFirestore(app, normalizedFirestoreDbId) : getFirestore(app);
	}
}
var db = createFirestoreDb();
var connectionChecked = false;
async function verifyFirestoreRestFallback() {
	const projectId = resolvedFirebaseConfig.projectId;
	const apiKey = resolvedFirebaseConfig.apiKey;
	if (!projectId || !apiKey) return "misconfigured";
	const dbName = normalizedFirestoreDbId || "(default)";
	try {
		const res = await fetch(`https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(dbName)}/documents/test/connection?key=${encodeURIComponent(apiKey)}`);
		if (res.status === 200) return "ok";
		if (res.status === 404) {
			const text = await res.text();
			return !text.toLowerCase().includes("database") || text.includes("NOT_FOUND") ? "ok" : "misconfigured";
		}
		if (res.status === 400 || res.status === 403) return "misconfigured";
		return "network";
	} catch {
		return "network";
	}
}
async function testConnection() {
	if (connectionChecked) return;
	connectionChecked = true;
	if (!resolvedFirebaseConfig.apiKey || !resolvedFirebaseConfig.projectId) {
		console.error("Please check your Firebase configuration.");
		return;
	}
	if (typeof navigator !== "undefined" && navigator.onLine === false) return;
	try {
		await getDocFromServer(doc(db, "test", "connection"));
	} catch (error) {
		if (error instanceof Error && error.message.includes("the client is offline")) {
			await new Promise((resolve) => setTimeout(resolve, 1e3));
			try {
				await getDocFromServer(doc(db, "test", "connection"));
				return;
			} catch (retryError) {
				if (await verifyFirestoreRestFallback() === "misconfigured") console.error("Please check your Firebase configuration.", retryError);
			}
		}
	}
}
if (typeof window !== "undefined") setTimeout(() => {
	testConnection();
}, 250);
async function signInWithEmailFirebase(email, password) {
	if (typeof window !== "undefined") localStorage.removeItem("myaipro_user_logged_out");
	return signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
}
async function signUpWithEmailFirebase(params) {
	if (typeof window !== "undefined") localStorage.removeItem("myaipro_user_logged_out");
	const cleanEmail = params.email.trim().toLowerCase();
	const credential = await createUserWithEmailAndPassword(auth, cleanEmail, params.password);
	const name = params.displayName?.trim();
	if (name && !credential.user.displayName) await updateProfile(credential.user, { displayName: name }).catch(() => {});
	if (params.sendVerificationEmail !== false && !credential.user.emailVerified) sendEmailVerification(credential.user).catch(() => {});
	return credential;
}
async function sendPasswordResetFirebase(email) {
	return sendPasswordResetEmail(auth, email.trim().toLowerCase());
}
async function signOutFirebase() {
	if (typeof window !== "undefined") localStorage.setItem("myaipro_user_logged_out", "true");
	await signOut(auth);
}
var googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.addScope("email");
googleAuthProvider.addScope("profile");
googleAuthProvider.setCustomParameters({ prompt: "select_account" });
/**
* Sign in with Google via Firebase Authentication popup using GoogleAuthProvider,
* with redirect option if popup is blocked.
*/
async function signInWithGoogleFirebase(options) {
	if (typeof window !== "undefined") localStorage.removeItem("myaipro_user_logged_out");
	try {
		const result = await signInWithPopup(auth, googleAuthProvider);
		const credential = GoogleAuthProvider.credentialFromResult(result);
		const token = credential?.accessToken;
		return {
			user: result.user,
			token,
			credential,
			redirected: false
		};
	} catch (err) {
		if (options?.allowRedirect && (err?.code === "auth/popup-blocked" || err?.code === "auth/operation-not-supported-in-this-environment")) {
			await signInWithRedirect(auth, googleAuthProvider);
			return {
				user: null,
				token: void 0,
				credential: null,
				redirected: true
			};
		}
		throw err;
	}
}
async function getGoogleRedirectResult() {
	const result = await getRedirectResult(auth);
	if (!result) return null;
	if (typeof window !== "undefined") localStorage.removeItem("myaipro_user_logged_out");
	const credential = GoogleAuthProvider.credentialFromResult(result);
	return {
		user: result.user,
		token: credential?.accessToken,
		credential
	};
}
var githubAuthProvider = new GithubAuthProvider();
githubAuthProvider.addScope("repo");
githubAuthProvider.addScope("read:user");
/**
* Sign in with GitHub for repository import access in the Builder workspace.
*/
async function signInWithGithubFirebase() {
	const result = await signInWithPopup(auth, githubAuthProvider);
	const credential = GithubAuthProvider.credentialFromResult(result);
	const token = credential?.accessToken;
	return {
		user: result.user,
		token,
		credential
	};
}
var OperationType = /* @__PURE__ */ function(OperationType) {
	OperationType["CREATE"] = "create";
	OperationType["UPDATE"] = "update";
	OperationType["DELETE"] = "delete";
	OperationType["LIST"] = "list";
	OperationType["GET"] = "get";
	OperationType["WRITE"] = "write";
	return OperationType;
}({});
function handleFirestoreError(error, operationType, path) {
	const errInfo = {
		error: error instanceof Error ? error.message : String(error),
		authInfo: {
			userId: auth.currentUser?.uid,
			email: auth.currentUser?.email,
			emailVerified: auth.currentUser?.emailVerified,
			isAnonymous: auth.currentUser?.isAnonymous,
			tenantId: auth.currentUser?.tenantId,
			providerInfo: auth.currentUser?.providerData?.map((provider) => ({
				providerId: provider.providerId,
				email: provider.email
			})) || []
		},
		operationType,
		path
	};
	console.error("Firestore Error: ", JSON.stringify(errInfo));
	throw new Error(JSON.stringify(errInfo));
}
function isNewSupabaseApiKey(value) {
	return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}
function createSupabaseFetch(supabaseKey) {
	return (input, init) => {
		const headers = new Headers(typeof Request !== "undefined" && input instanceof Request ? input.headers : void 0);
		if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));
		if (isNewSupabaseApiKey(supabaseKey) && headers.get("Authorization") === `Bearer ${supabaseKey}`) headers.delete("Authorization");
		headers.set("apikey", supabaseKey);
		return fetch(input, {
			...init,
			headers
		});
	};
}
var FALLBACK_SUPABASE_URL = "https://placeholder-myaipro.supabase.co";
function resolveValidSupabaseUrl(...candidates) {
	for (const raw of candidates) {
		if (typeof raw !== "string") continue;
		const trimmed = raw.trim().replace(/^['"]|['"]$/g, "");
		if (!trimmed || trimmed === "undefined" || trimmed === "null") continue;
		try {
			const parsed = new URL(trimmed);
			if ((parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.hostname && parsed.hostname !== "placeholder-myaipro.supabase.co" && !trimmed.includes("<") && !trimmed.includes(">")) return {
				url: parsed.origin,
				isConfigured: true
			};
		} catch {}
	}
	return {
		url: FALLBACK_SUPABASE_URL,
		isConfigured: false
	};
}
function getClientSupabaseConfig() {
	const viteEnv = typeof import.meta !== "undefined" && {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/"
	} ? {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/"
	} : {};
	const nodeEnv = typeof process !== "undefined" && process.env ? process.env : {};
	const { url, isConfigured } = resolveValidSupabaseUrl(viteEnv.VITE_SUPABASE_URL, nodeEnv.SUPABASE_URL);
	return {
		url,
		key: typeof viteEnv.VITE_SUPABASE_PUBLISHABLE_KEY === "string" && viteEnv.VITE_SUPABASE_PUBLISHABLE_KEY.trim() || typeof nodeEnv.SUPABASE_PUBLISHABLE_KEY === "string" && nodeEnv.SUPABASE_PUBLISHABLE_KEY.trim() || "sb_publishable_placeholder",
		isConfigured
	};
}
var isSupabaseConfigured = getClientSupabaseConfig().isConfigured;
function createSupabaseClient() {
	const { url: SUPABASE_URL, key: SUPABASE_PUBLISHABLE_KEY, isConfigured } = getClientSupabaseConfig();
	return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
		global: { fetch: createSupabaseFetch(SUPABASE_PUBLISHABLE_KEY) },
		auth: {
			storage: typeof window !== "undefined" ? localStorage : void 0,
			persistSession: isConfigured,
			autoRefreshToken: isConfigured
		}
	});
}
var _supabase;
var supabase = new Proxy({}, { get(_, prop, receiver) {
	if (!_supabase) _supabase = createSupabaseClient();
	return Reflect.get(_supabase, prop, receiver);
} });
export { ensureAuthReady as a, isSupabaseConfigured as c, signInWithEmailFirebase as d, signInWithGithubFirebase as f, supabase as g, signUpWithEmailFirebase as h, db as i, resolvedFirebaseConfig as l, signOutFirebase as m, auth as n, getGoogleRedirectResult as o, signInWithGoogleFirebase as p, client_B7V_UhXt_exports as r, handleFirestoreError as s, OperationType as t, sendPasswordResetFirebase as u };
