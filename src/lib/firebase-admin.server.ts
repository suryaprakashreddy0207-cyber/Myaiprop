import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type App,
  type ServiceAccount,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

let cachedAdminApp: App | null = null;
let cachedCredentialConfigured = false;
let initAttempted = false;

function parseServiceAccount(): ServiceAccount | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJson) {
    try {
      const jsonStr = rawJson.startsWith("{")
        ? rawJson
        : Buffer.from(rawJson, "base64").toString("utf8");
      const parsed = JSON.parse(jsonStr);
      if (parsed.client_email && parsed.private_key) {
        return {
          projectId: parsed.project_id || firebaseConfig.projectId,
          clientEmail: parsed.client_email,
          privateKey: String(parsed.private_key).replace(/\\n/g, "\n"),
        };
      }
    } catch {
      // Invalid service account JSON in env
    }
  }

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();
  if (clientEmail && privateKey) {
    return {
      projectId: process.env.FIREBASE_PROJECT_ID?.trim() || firebaseConfig.projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, "\n"),
    };
  }

  return null;
}

function ensureAdminInitialized(): App | null {
  if (initAttempted) {
    return cachedAdminApp;
  }
  initAttempted = true;

  const existingApps = getApps();
  if (existingApps.length > 0) {
    cachedAdminApp = existingApps[0];
    cachedCredentialConfigured = Boolean(
      parseServiceAccount() || process.env.GOOGLE_APPLICATION_CREDENTIALS,
    );
    return cachedAdminApp;
  }

  const serviceAccount = parseServiceAccount();
  if (serviceAccount) {
    try {
      cachedAdminApp = initializeApp({
        credential: cert(serviceAccount),
        projectId: serviceAccount.projectId || firebaseConfig.projectId,
      });
      cachedCredentialConfigured = true;
      return cachedAdminApp;
    } catch {
      cachedAdminApp = null;
      cachedCredentialConfigured = false;
      return null;
    }
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim()) {
    try {
      cachedAdminApp = initializeApp({
        credential: applicationDefault(),
        projectId: process.env.FIREBASE_PROJECT_ID?.trim() || firebaseConfig.projectId,
      });
      cachedCredentialConfigured = true;
      return cachedAdminApp;
    } catch {
      cachedAdminApp = null;
      cachedCredentialConfigured = false;
      return null;
    }
  }

  return null;
}

export function isFirebaseAdminConfigured(): boolean {
  ensureAdminInitialized();
  return cachedCredentialConfigured;
}

export function getAdminAuth(): Auth | null {
  const app = ensureAdminInitialized();
  if (!app || !cachedCredentialConfigured) return null;
  try {
    return getAuth(app);
  } catch {
    return null;
  }
}

export function getAdminFirestore(): Firestore | null {
  const app = ensureAdminInitialized();
  if (!app || !cachedCredentialConfigured) return null;
  try {
    const dbId = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId;
    return dbId ? getFirestore(app, dbId) : getFirestore(app);
  } catch {
    return null;
  }
}

/**
 * Ensures a Firebase Auth user exists for the verified email and mints a Firebase Custom Token
 * so the client can complete `signInWithCustomToken(auth, customToken)`.
 */
export async function ensureFirebaseUserAndMintToken(params: {
  email: string;
  password?: string;
  displayName?: string;
}): Promise<{ uid: string; customToken: string } | null> {
  const adminAuth = getAdminAuth();
  if (!adminAuth) return null;

  const cleanEmail = params.email.trim().toLowerCase();
  const fallbackName = params.displayName?.trim() || cleanEmail.split("@")[0] || "User";

  try {
    let userRecord;
    try {
      userRecord = await adminAuth.getUserByEmail(cleanEmail);
      const updates: {
        emailVerified?: boolean;
        displayName?: string;
        password?: string;
      } = {};
      if (!userRecord.emailVerified) {
        updates.emailVerified = true;
      }
      if (!userRecord.displayName && fallbackName) {
        updates.displayName = fallbackName;
      }
      if (params.password && params.password.length >= 6) {
        updates.password = params.password;
      }
      if (Object.keys(updates).length > 0) {
        userRecord = await adminAuth.updateUser(userRecord.uid, updates);
      }
    } catch (lookupErr: unknown) {
      const code =
        typeof lookupErr === "object" && lookupErr !== null && "code" in lookupErr
          ? String((lookupErr as { code?: string }).code)
          : "";
      if (code !== "auth/user-not-found") {
        throw lookupErr;
      }
      userRecord = await adminAuth.createUser({
        email: cleanEmail,
        emailVerified: true,
        displayName: fallbackName,
        ...(params.password && params.password.length >= 6 ? { password: params.password } : {}),
      });
    }

    const customToken = await adminAuth.createCustomToken(userRecord.uid, {
      otpVerified: true,
    });
    return { uid: userRecord.uid, customToken };
  } catch {
    return null;
  }
}
