import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  createUserWithEmailAndPassword,
  getAuth,
  getRedirectResult,
  GithubAuthProvider,
  GoogleAuthProvider,
  OAuthProvider,
  indexedDBLocalPersistence,
  initializeAuth,
  inMemoryPersistence,
  sendEmailVerification,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type Auth,
  type User,
  type UserCredential,
} from "firebase/auth";
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  setLogLevel,
  type Firestore,
} from "firebase/firestore";
import defaultFirebaseConfig from "../../firebase-applet-config.json";

function readEnvValue(viteKey: string, serverKey?: string): string | undefined {
  const viteVal = (import.meta as { env?: Record<string, string | undefined> }).env?.[viteKey];
  if (typeof viteVal === "string" && viteVal.trim()) {
    return viteVal.trim();
  }
  if (typeof process !== "undefined" && process.env) {
    const pVite = process.env[viteKey];
    if (typeof pVite === "string" && pVite.trim()) {
      return pVite.trim();
    }
    if (serverKey) {
      const pServer = process.env[serverKey];
      if (typeof pServer === "string" && pServer.trim()) {
        return pServer.trim();
      }
    }
  }
  return undefined;
}

const fallbackConfig = defaultFirebaseConfig as FirebaseOptions & {
  firestoreDatabaseId?: string;
  oAuthClientId?: string;
};

export const resolvedFirebaseConfig: FirebaseOptions & {
  firestoreDatabaseId?: string;
  oAuthClientId?: string;
} = {
  apiKey: readEnvValue("VITE_FIREBASE_API_KEY", "FIREBASE_API_KEY") || fallbackConfig.apiKey,
  authDomain: readEnvValue("VITE_FIREBASE_AUTH_DOMAIN") || fallbackConfig.authDomain,
  projectId: readEnvValue("VITE_FIREBASE_PROJECT_ID", "FIREBASE_PROJECT_ID") || fallbackConfig.projectId,
  storageBucket: readEnvValue("VITE_FIREBASE_STORAGE_BUCKET") || fallbackConfig.storageBucket,
  messagingSenderId:
    readEnvValue("VITE_FIREBASE_MESSAGING_SENDER_ID") || fallbackConfig.messagingSenderId,
  appId: readEnvValue("VITE_FIREBASE_APP_ID") || fallbackConfig.appId,
  measurementId: readEnvValue("VITE_FIREBASE_MEASUREMENT_ID") || fallbackConfig.measurementId,
  firestoreDatabaseId:
    readEnvValue("VITE_FIREBASE_FIRESTORE_DATABASE_ID", "FIREBASE_FIRESTORE_DATABASE_ID") ||
    fallbackConfig.firestoreDatabaseId,
  oAuthClientId: readEnvValue("VITE_GOOGLE_CLIENT_ID") || fallbackConfig.oAuthClientId,
};

if (!resolvedFirebaseConfig.apiKey || !resolvedFirebaseConfig.projectId) {
  console.warn("[Firebase] Missing Firebase apiKey or projectId in configuration.");
}

// Silence noisy Firestore retry logs so offline/browser fallback stays quiet
try {
  setLogLevel("silent");
} catch {
  // Ignore if setLogLevel is unsupported
}

const app = getApps().length > 0 ? getApp() : initializeApp(resolvedFirebaseConfig);

function createFirebaseAuth(): Auth {
  if (typeof window === "undefined") {
    return getAuth(app);
  }
  try {
    return initializeAuth(app, {
      persistence: [
        indexedDBLocalPersistence,
        browserLocalPersistence,
        inMemoryPersistence,
      ],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    // Fallback if Auth was already initialized (e.g. Vite HMR)
    return getAuth(app);
  }
}

export const auth = createFirebaseAuth();

let authReadyPromise: Promise<User | null> | null = null;

/**
 * Awaits Firebase Auth initial hydration cleanly without blocking SSR or
 * hanging if storage APIs are restricted inside an embedded iframe.
 */
export async function ensureAuthReady(timeoutMs = 2500): Promise<User | null> {
  if (typeof window === "undefined") {
    return null;
  }
  if (!authReadyPromise) {
    authReadyPromise = Promise.race([
      auth
        .authStateReady()
        .then(() => auth.currentUser)
        .catch(() => auth.currentUser),
      new Promise<User | null>((resolve) => {
        setTimeout(() => resolve(auth.currentUser), timeoutMs);
      }),
    ]);
  }
  return authReadyPromise;
}

export async function getFirebaseIdToken(timeoutMs = 1500): Promise<string | undefined> {
  try {
    await ensureAuthReady(timeoutMs);
    if (!auth.currentUser) return undefined;
    return await auth.currentUser.getIdToken();
  } catch {
    return undefined;
  }
}

const firestoreDbId = resolvedFirebaseConfig.firestoreDatabaseId;
const normalizedFirestoreDbId =
  firestoreDbId && firestoreDbId !== "(default)" ? firestoreDbId : undefined;

function createFirestoreDb(): Firestore {
  if (typeof window === "undefined") {
    return normalizedFirestoreDbId
      ? getFirestore(app, normalizedFirestoreDbId)
      : getFirestore(app);
  }
  try {
    // Force long polling in browser to prevent WebChannel drops inside proxied iframes
    return initializeFirestore(
      app,
      { experimentalForceLongPolling: true },
      normalizedFirestoreDbId,
    );
  } catch {
    // Fallback if Firestore was already initialized (e.g. Vite HMR)
    return normalizedFirestoreDbId
      ? getFirestore(app, normalizedFirestoreDbId)
      : getFirestore(app);
  }
}

export const db = createFirestoreDb();

let connectionChecked = false;

async function verifyFirestoreRestFallback(): Promise<"ok" | "misconfigured" | "network"> {
  const projectId = resolvedFirebaseConfig.projectId;
  const apiKey = resolvedFirebaseConfig.apiKey;
  if (!projectId || !apiKey) return "misconfigured";
  const dbName = normalizedFirestoreDbId || "(default)";
  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(dbName)}/documents/test/connection?key=${encodeURIComponent(apiKey)}`,
    );
    if (res.status === 200) return "ok";
    if (res.status === 404) {
      const text = await res.text();
      return !text.toLowerCase().includes("database") || text.includes("NOT_FOUND")
        ? "ok"
        : "misconfigured";
    }
    if (res.status === 400 || res.status === 403) {
      return "misconfigured";
    }
    return "network";
  } catch {
    return "network";
  }
}

export async function testConnection() {
  if (connectionChecked) return;
  connectionChecked = true;
  if (!resolvedFirebaseConfig.apiKey || !resolvedFirebaseConfig.projectId) {
    console.error("Please check your Firebase configuration.");
    return;
  }
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return;
  }
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      try {
        await getDocFromServer(doc(db, "test", "connection"));
        return;
      } catch (retryError) {
        const restState = await verifyFirestoreRestFallback();
        if (restState === "misconfigured") {
          console.error("Please check your Firebase configuration.", retryError);
        }
      }
    }
  }
}

if (typeof window !== "undefined") {
  setTimeout(() => {
    void testConnection();
  }, 250);
}

export async function signInWithEmailFirebase(
  email: string,
  password: string,
): Promise<UserCredential> {
  if (typeof window !== "undefined") {
    localStorage.removeItem("myaipro_user_logged_out");
  }
  return signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
}

export async function signUpWithEmailFirebase(params: {
  email: string;
  password: string;
  displayName?: string;
  sendVerificationEmail?: boolean;
}): Promise<UserCredential> {
  if (typeof window !== "undefined") {
    localStorage.removeItem("myaipro_user_logged_out");
  }
  const cleanEmail = params.email.trim().toLowerCase();
  const credential = await createUserWithEmailAndPassword(auth, cleanEmail, params.password);
  const name = params.displayName?.trim();
  if (name && !credential.user.displayName) {
    await updateProfile(credential.user, { displayName: name }).catch(() => {});
  }
  if (params.sendVerificationEmail !== false && !credential.user.emailVerified) {
    sendEmailVerification(credential.user).catch(() => {});
  }
  return credential;
}

export async function sendPasswordResetFirebase(email: string): Promise<void> {
  return sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function sendVerificationEmailToCurrentUser(): Promise<boolean> {
  if (!auth.currentUser) return false;
  await sendEmailVerification(auth.currentUser);
  return true;
}

export async function reloadCurrentFirebaseUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await auth.currentUser.reload();
  return auth.currentUser;
}

export async function sendFirebaseEmailLink(email: string, continueUrl?: string): Promise<void> {
  const clean = email.trim().toLowerCase();
  const redirectUrl =
    continueUrl ||
    (typeof window !== "undefined" ? `${window.location.origin}/auth` : "https://mygen.app/auth");
  await sendSignInLinkToEmail(auth, clean, {
    url: redirectUrl,
    handleCodeInApp: true,
  });
  if (typeof window !== "undefined") {
    localStorage.setItem("myaipro_email_for_signin", clean);
  }
}

export async function signOutFirebase(): Promise<void> {
  if (typeof window !== "undefined") {
    localStorage.setItem("myaipro_user_logged_out", "true");
  }
  await signOut(auth);
}

export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.addScope("email");
googleAuthProvider.addScope("profile");
googleAuthProvider.setCustomParameters({ prompt: "select_account" });

/**
 * Sign in with Google via Firebase Authentication popup using GoogleAuthProvider,
 * with redirect option if popup is blocked.
 */
export async function signInWithGoogleFirebase(options?: { allowRedirect?: boolean }) {
  if (typeof window !== "undefined") {
    localStorage.removeItem("myaipro_user_logged_out");
  }
  try {
    const result = await signInWithPopup(auth, googleAuthProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken;
    const user = result.user;
    return { user, token, credential, redirected: false as const };
  } catch (err: any) {
    if (
      options?.allowRedirect &&
      (err?.code === "auth/popup-blocked" ||
        err?.code === "auth/operation-not-supported-in-this-environment")
    ) {
      await signInWithRedirect(auth, googleAuthProvider);
      return { user: null, token: undefined, credential: null, redirected: true as const };
    }
    throw err;
  }
}

export const appleAuthProvider = new OAuthProvider("apple.com");
appleAuthProvider.addScope("email");
appleAuthProvider.addScope("name");

/**
 * Sign in with Apple via Firebase Authentication popup using OAuthProvider('apple.com'),
 * with redirect option if popup is blocked.
 */
export async function signInWithAppleFirebase(options?: { allowRedirect?: boolean }) {
  if (typeof window !== "undefined") {
    localStorage.removeItem("myaipro_user_logged_out");
  }
  try {
    const result = await signInWithPopup(auth, appleAuthProvider);
    const credential = OAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken;
    const user = result.user;
    return { user, token, credential, redirected: false as const };
  } catch (err: any) {
    if (
      options?.allowRedirect &&
      (err?.code === "auth/popup-blocked" ||
        err?.code === "auth/operation-not-supported-in-this-environment")
    ) {
      await signInWithRedirect(auth, appleAuthProvider);
      return { user: null, token: undefined, credential: null, redirected: true as const };
    }
    throw err;
  }
}

export async function getGoogleRedirectResult() {
  const result = await getRedirectResult(auth);
  if (!result) return null;
  if (typeof window !== "undefined") {
    localStorage.removeItem("myaipro_user_logged_out");
  }
  const providerId = result.providerId || "";
  const credential = providerId.includes("apple")
    ? OAuthProvider.credentialFromResult(result)
    : GoogleAuthProvider.credentialFromResult(result);
  return {
    user: result.user,
    token: credential?.accessToken,
    credential,
    providerId,
  };
}

export const getOAuthRedirectResult = getGoogleRedirectResult;

export const githubAuthProvider = new GithubAuthProvider();
githubAuthProvider.addScope("repo");
githubAuthProvider.addScope("read:user");

/**
 * Sign in with GitHub for repository import access in the Builder workspace.
 */
export async function signInWithGithubFirebase() {
  const result = await signInWithPopup(auth, githubAuthProvider);
  const credential = GithubAuthProvider.credentialFromResult(result);
  const token = credential?.accessToken;
  const user = result.user;
  return { user, token, credential };
}

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
