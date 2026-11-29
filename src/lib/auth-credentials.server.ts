import crypto from "node:crypto";
import fs from "node:fs";
import { getAdminAuth, getAdminFirestore } from "@/lib/firebase-admin.server";

type StoredUserCredential = {
  email: string;
  passwordHash: string;
  salt: string;
  displayName?: string;
  updatedAt: number;
};

type StoredResetToken = {
  email: string;
  tokenHash: string;
  expiresAt: number;
  used: boolean;
  createdAt: number;
};

const CREDENTIALS_FILE = "/tmp/myaipro_user_credentials.json";
const RESET_TOKENS_FILE = "/tmp/myaipro_reset_tokens.json";

const RUNTIME_SECRET_FILE = "/tmp/.myaipro_runtime_secret";

export function getServerSigningSecret(): string {
  const fromEnv =
    process.env.OTP_SIGNING_SECRET?.trim() ||
    process.env.FIREBASE_PRIVATE_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.__MYAIPRO_RUNTIME_KEY?.trim();
  if (fromEnv) return fromEnv;

  try {
    if (fs.existsSync(RUNTIME_SECRET_FILE)) {
      const existing = fs.readFileSync(RUNTIME_SECRET_FILE, "utf8").trim();
      if (existing.length >= 32) {
        process.env.__MYAIPRO_RUNTIME_KEY = existing;
        return existing;
      }
    }
    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(RUNTIME_SECRET_FILE, generated, { mode: 0o600, encoding: "utf8" });
    process.env.__MYAIPRO_RUNTIME_KEY = generated;
    return generated;
  } catch {
    const ephemeral = crypto.randomBytes(32).toString("hex");
    process.env.__MYAIPRO_RUNTIME_KEY = ephemeral;
    return ephemeral;
  }
}

export function normalizeCredentialKey(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
}

function readJsonMap<T>(filePath: string): Record<string, T> {
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      if (parsed && typeof parsed === "object") return parsed as Record<string, T>;
    }
  } catch {
    // ignore corrupted cache
  }
  return {};
}

function writeJsonMap<T>(filePath: string, data: Record<string, T>): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data), "utf8");
  } catch {
    // ignore disk errors
  }
}

export function hashPasswordWithSalt(password: string, existingSalt?: string): {
  salt: string;
  hash: string;
} {
  const salt = existingSalt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

export function verifyPasswordAgainstHash(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPasswordWithSalt(password, salt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function getUserCredential(email: string): Promise<StoredUserCredential | null> {
  const key = normalizeCredentialKey(email);
  const disk = readJsonMap<StoredUserCredential>(CREDENTIALS_FILE);
  if (disk[key]) return disk[key];

  const adminDb = getAdminFirestore();
  if (adminDb) {
    try {
      const snap = await adminDb.collection("user_credentials").doc(key).get();
      if (snap.exists) {
        const data = snap.data() as StoredUserCredential;
        if (data?.passwordHash && data?.salt) {
          disk[key] = data;
          writeJsonMap(CREDENTIALS_FILE, disk);
          return data;
        }
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export async function saveUserCredential(params: {
  email: string;
  password: string;
  displayName?: string;
}): Promise<void> {
  const cleanEmail = params.email.trim().toLowerCase();
  const key = normalizeCredentialKey(cleanEmail);
  const { salt, hash } = hashPasswordWithSalt(params.password);
  const record: StoredUserCredential = {
    email: cleanEmail,
    passwordHash: hash,
    salt,
    displayName: params.displayName?.trim() || undefined,
    updatedAt: Date.now(),
  };

  const disk = readJsonMap<StoredUserCredential>(CREDENTIALS_FILE);
  disk[key] = record;
  writeJsonMap(CREDENTIALS_FILE, disk);

  const adminDb = getAdminFirestore();
  if (adminDb) {
    await adminDb
      .collection("user_credentials")
      .doc(key)
      .set(record, { merge: true })
      .catch(() => {});
  }
}

export async function verifyStoredUserCredential(params: {
  email: string;
  password: string;
}): Promise<{ hasRecord: boolean; valid: boolean }> {
  const record = await getUserCredential(params.email);
  if (!record) return { hasRecord: false, valid: true };
  return {
    hasRecord: true,
    valid: verifyPasswordAgainstHash(params.password, record.salt, record.passwordHash),
  };
}

function hashResetToken(emailKey: string, rawToken: string): string {
  return crypto
    .createHmac("sha256", getServerSigningSecret())
    .update(`${emailKey}:${rawToken}`)
    .digest("hex");
}

export async function createPasswordResetToken(email: string): Promise<{
  token: string;
  expiresAt: number;
}> {
  const cleanEmail = email.trim().toLowerCase();
  const emailKey = normalizeCredentialKey(cleanEmail);
  const nonce = crypto.randomBytes(24).toString("base64url");
  const expiresAt = Date.now() + 30 * 60 * 1000;
  const sig = crypto
    .createHmac("sha256", getServerSigningSecret())
    .update(`${emailKey}:${nonce}:${expiresAt}`)
    .digest("base64url");
  const token = `${nonce}.${expiresAt}.${sig}`;
  const tokenHash = hashResetToken(emailKey, token);

  const rec: StoredResetToken = {
    email: cleanEmail,
    tokenHash,
    expiresAt,
    used: false,
    createdAt: Date.now(),
  };

  const disk = readJsonMap<StoredResetToken>(RESET_TOKENS_FILE);
  disk[emailKey] = rec;
  writeJsonMap(RESET_TOKENS_FILE, disk);

  const adminDb = getAdminFirestore();
  if (adminDb) {
    await adminDb
      .collection("password_reset_tokens")
      .doc(emailKey)
      .set(rec)
      .catch(() => {});
  }

  return { token, expiresAt };
}

export async function validatePasswordResetToken(params: {
  email: string;
  token: string;
}): Promise<{ valid: boolean; error?: string }> {
  const cleanEmail = params.email.trim().toLowerCase();
  const emailKey = normalizeCredentialKey(cleanEmail);
  const parts = params.token.split(".");
  if (parts.length !== 3) {
    return { valid: false, error: "Invalid password reset link." };
  }

  const [nonce, expStr, sig] = parts;
  const expiresAt = Number(expStr);
  if (!nonce || !expiresAt || Number.isNaN(expiresAt)) {
    return { valid: false, error: "Invalid password reset token." };
  }
  if (Date.now() > expiresAt) {
    return { valid: false, error: "This password reset link has expired. Please request a new one." };
  }

  const expectedSig = crypto
    .createHmac("sha256", getServerSigningSecret())
    .update(`${emailKey}:${nonce}:${expiresAt}`)
    .digest("base64url");
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, error: "Invalid or tampered password reset link." };
  }

  const disk = readJsonMap<StoredResetToken>(RESET_TOKENS_FILE);
  let stored: StoredResetToken | undefined = disk[emailKey];
  if (!stored) {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      try {
        const snap = await adminDb.collection("password_reset_tokens").doc(emailKey).get();
        if (snap.exists) stored = snap.data() as StoredResetToken;
      } catch {
        // fallback to stateless HMAC check
      }
    }
  }

  if (stored) {
    if (stored.used) {
      return { valid: false, error: "This password reset link has already been used." };
    }
    const candidateHash = hashResetToken(emailKey, params.token);
    if (stored.tokenHash !== candidateHash) {
      return { valid: false, error: "A newer password reset link was requested. Please use the latest email." };
    }
  }

  return { valid: true };
}

export async function consumePasswordResetToken(email: string): Promise<void> {
  const emailKey = normalizeCredentialKey(email);
  const disk = readJsonMap<StoredResetToken>(RESET_TOKENS_FILE);
  if (disk[emailKey]) {
    disk[emailKey].used = true;
    writeJsonMap(RESET_TOKENS_FILE, disk);
  }
  const adminDb = getAdminFirestore();
  if (adminDb) {
    await adminDb
      .collection("password_reset_tokens")
      .doc(emailKey)
      .set({ used: true, usedAt: Date.now() }, { merge: true })
      .catch(() => {});
  }
}

export async function updateFirebaseAuthPasswordIfConfigured(params: {
  email: string;
  newPassword: string;
}): Promise<boolean> {
  const adminAuth = getAdminAuth();
  if (!adminAuth) return false;

  const cleanEmail = params.email.trim().toLowerCase();
  try {
    try {
      const userRecord = await adminAuth.getUserByEmail(cleanEmail);
      await adminAuth.updateUser(userRecord.uid, {
        password: params.newPassword,
        emailVerified: true,
      });
      return true;
    } catch (lookupErr: unknown) {
      const code =
        typeof lookupErr === "object" && lookupErr !== null && "code" in lookupErr
          ? String((lookupErr as { code?: string }).code)
          : "";
      if (code === "auth/user-not-found") {
        await adminAuth.createUser({
          email: cleanEmail,
          password: params.newPassword,
          emailVerified: true,
        });
        return true;
      }
      return false;
    }
  } catch {
    return false;
  }
}
