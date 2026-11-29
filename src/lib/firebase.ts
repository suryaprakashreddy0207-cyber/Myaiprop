import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  createUserWithEmailAndPassword,
  getAuth,
  getRedirectResult,
  GithubAuthProvider,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  initializeAuth,
  inMemoryPersistence,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type Auth,
  type User,
  type UserCredential,
} from "firebase/auth";
import { doc, getDocFromServer, getFirestore, setLogLevel } from "firebase/firestore";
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
export const db =
  firestoreDbId && firestoreDbId !== "(default)"
    ? getFirestore(app, firestoreDbId)
    : getFirestore(app);

let connectionChecked = false;

export async function testConnection() {
  if (connectionChecked) return;
  connectionChecked = true;
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

if (typeof window !== "undefined") {
  setTimeout(() => {
    void testConnection();
  }, 0);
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

export async function getGoogleRedirectResult() {
  const result = await getRedirectResult(auth);
  if (!result) return null;
  const credential = GoogleAuthProvider.credentialFromResult(result);
  return {
    user: result.user,
    token: credential?.accessToken,
    credential,
  };
}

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
