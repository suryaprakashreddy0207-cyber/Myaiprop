import { createFileRoute } from "@tanstack/react-router";
import crypto from "node:crypto";
import fs from "node:fs";
import { sendPasswordResetOtpEmailToInbox } from "@/lib/email-otp.server";
import {
  getServerSigningSecret,
  normalizeCredentialKey,
  saveUserCredential,
  updateFirebaseAuthPasswordIfConfigured,
} from "@/lib/auth-credentials.server";
import { getAdminFirestore } from "@/lib/firebase-admin.server";

type ResetOtpRecord = {
  codeHash: string;
  salt: string;
  email: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  verified: boolean;
};

const RESET_OTP_FILE = "/tmp/myaipro_reset_otp_store.json";
const memoryResetOtpStore = new Map<string, ResetOtpRecord>();

const RESET_OTP_TTL_MS = 10 * 60 * 1000;
const RESET_SESSION_TTL_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function readDiskMap(): Record<string, ResetOtpRecord> {
  try {
    if (fs.existsSync(RESET_OTP_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(RESET_OTP_FILE, "utf8"));
      if (parsed && typeof parsed === "object") return parsed as Record<string, ResetOtpRecord>;
    }
  } catch {
    // ignore
  }
  return {};
}

function writeDiskRecord(key: string, record: ResetOtpRecord | null) {
  try {
    const map = readDiskMap();
    if (record) {
      map[key] = record;
    } else {
      delete map[key];
    }
    fs.writeFileSync(RESET_OTP_FILE, JSON.stringify(map), "utf8");
  } catch {
    // ignore
  }
}

function hashResetOtp(emailKey: string, code: string, salt: string): string {
  return crypto
    .createHmac("sha256", getServerSigningSecret())
    .update(`reset:${emailKey}:${code}:${salt}`)
    .digest("hex");
}

function signOtpToken(emailKey: string, codeHash: string, expiresAt: number, salt: string): string {
  const sig = crypto
    .createHmac("sha256", getServerSigningSecret())
    .update(`reset_tok:${emailKey}:${codeHash}:${expiresAt}:${salt}`)
    .digest("hex");
  return Buffer.from(JSON.stringify({ expiresAt, salt, sig })).toString("base64url");
}

function verifyOtpToken(
  emailKey: string,
  code: string,
  otpToken?: string,
): { valid: boolean; expired?: boolean } {
  if (!otpToken) return { valid: false };
  try {
    const parsed = JSON.parse(Buffer.from(otpToken, "base64url").toString("utf8")) as {
      expiresAt?: number;
      salt?: string;
      sig?: string;
    };
    if (!parsed.expiresAt || !parsed.salt || !parsed.sig) return { valid: false };
    if (Date.now() > parsed.expiresAt) return { valid: false, expired: true };

    const codeHash = hashResetOtp(emailKey, code, parsed.salt);
    const expectedSig = crypto
      .createHmac("sha256", getServerSigningSecret())
      .update(`reset_tok:${emailKey}:${codeHash}:${parsed.expiresAt}:${parsed.salt}`)
      .digest("hex");

    const sigBuf = Buffer.from(parsed.sig, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expBuf.length) return { valid: false };
    return { valid: crypto.timingSafeEqual(sigBuf, expBuf) };
  } catch {
    return { valid: false };
  }
}

function signResetSessionToken(emailKey: string): string {
  const nonce = crypto.randomBytes(16).toString("hex");
  const expiresAt = Date.now() + RESET_SESSION_TTL_MS;
  const sig = crypto
    .createHmac("sha256", getServerSigningSecret())
    .update(`reset_session:${emailKey}:${nonce}:${expiresAt}`)
    .digest("hex");
  return Buffer.from(JSON.stringify({ nonce, expiresAt, sig })).toString("base64url");
}

function verifyResetSessionToken(
  emailKey: string,
  token?: string,
): { valid: boolean; expired?: boolean } {
  if (!token) return { valid: false };
  try {
    const parsed = JSON.parse(Buffer.from(token, "base64url").toString("utf8")) as {
      nonce?: string;
      expiresAt?: number;
      sig?: string;
    };
    if (!parsed.nonce || !parsed.expiresAt || !parsed.sig) return { valid: false };
    if (Date.now() > parsed.expiresAt) return { valid: false, expired: true };

    const expectedSig = crypto
      .createHmac("sha256", getServerSigningSecret())
      .update(`reset_session:${emailKey}:${parsed.nonce}:${parsed.expiresAt}`)
      .digest("hex");

    const sigBuf = Buffer.from(parsed.sig, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expBuf.length) return { valid: false };
    return { valid: crypto.timingSafeEqual(sigBuf, expBuf) };
  } catch {
    return { valid: false };
  }
}

async function verifyCodeAndConsume(emailKey: string, code: string, otpToken?: string) {
  const cleanCode = code.trim();
  if (!/^[0-9]{6}$/.test(cleanCode)) {
    return { ok: false as const, status: 400, error: "Please enter all 6 numeric digits of your OTP." };
  }

  const adminDb = getAdminFirestore();
  let storedDoc: ResetOtpRecord | undefined =
    memoryResetOtpStore.get(emailKey) || readDiskMap()[emailKey];

  if (!storedDoc && adminDb) {
    try {
      const snap = await adminDb.collection("password_reset_otps").doc(emailKey).get();
      if (snap.exists) {
        storedDoc = snap.data() as ResetOtpRecord;
      }
    } catch {
      // fall back to token check
    }
  }

  if (storedDoc) {
    if (storedDoc.verified) {
      return {
        ok: false as const,
        status: 400,
        error: "This reset OTP has already been used. Please request a new OTP.",
      };
    }
    if (Date.now() > storedDoc.expiresAt) {
      memoryResetOtpStore.delete(emailKey);
      writeDiskRecord(emailKey, null);
      return {
        ok: false as const,
        status: 400,
        error: "This password reset OTP has expired. Please request a new code.",
      };
    }
    if (storedDoc.attempts >= MAX_ATTEMPTS) {
      return {
        ok: false as const,
        status: 429,
        error: "Too many incorrect attempts. Please request a new reset OTP.",
      };
    }
  }

  const tokenCheck = verifyOtpToken(emailKey, cleanCode, otpToken);
  if (tokenCheck.expired) {
    return {
      ok: false as const,
      status: 400,
      error: "This password reset OTP has expired. Please request a new code.",
    };
  }

  let matched = tokenCheck.valid;
  if (!matched && storedDoc?.salt) {
    const candidateHash = hashResetOtp(emailKey, cleanCode, storedDoc.salt);
    const a = Buffer.from(candidateHash, "utf8");
    const b = Buffer.from(storedDoc.codeHash, "utf8");
    if (a.length === b.length) {
      matched = crypto.timingSafeEqual(a, b);
    }
  }

  if (!matched) {
    if (storedDoc) {
      storedDoc.attempts = (storedDoc.attempts || 0) + 1;
      memoryResetOtpStore.set(emailKey, storedDoc);
      writeDiskRecord(emailKey, storedDoc);
      if (adminDb) {
        await adminDb
          .collection("password_reset_otps")
          .doc(emailKey)
          .update({ attempts: storedDoc.attempts })
          .catch(() => {});
      }
    }
    return {
      ok: false as const,
      status: 400,
      error: "Incorrect 6-digit OTP. Please check your email and try again.",
    };
  }

  // Mark OTP consumed (single-use)
  memoryResetOtpStore.delete(emailKey);
  writeDiskRecord(emailKey, {
    ...(storedDoc || {
      codeHash: "",
      salt: "",
      email: "",
      createdAt: Date.now(),
      expiresAt: Date.now(),
      attempts: 0,
    }),
    verified: true,
  });
  if (adminDb) {
    await adminDb
      .collection("password_reset_otps")
      .doc(emailKey)
      .set({ verified: true, verifiedAt: Date.now() }, { merge: true })
      .catch(() => {});
  }

  return { ok: true as const };
}

export const Route = createFileRoute("/api/auth/password-reset")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as {
            action?: "request" | "verify" | "confirm";
            email?: string;
            code?: string;
            otpToken?: string;
            resetSessionToken?: string;
            newPassword?: string;
          };

          const action = body.action || "request";
          const cleanEmail = (body.email || "").trim().toLowerCase();

          if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return new Response(
              JSON.stringify({ success: false, error: "Please provide a valid email address." }),
              { status: 400, headers: { "Content-Type": "application/json" } },
            );
          }

          const emailKey = normalizeCredentialKey(cleanEmail);

          // 1. SEND 6-DIGIT PASSWORD RESET OTP TO USER EMAIL (NO LINKS)
          if (action === "request") {
            const code = crypto.randomInt(100000, 999999).toString();
            const salt = crypto.randomBytes(12).toString("hex");
            const codeHash = hashResetOtp(emailKey, code, salt);
            const now = Date.now();
            const expiresAt = now + RESET_OTP_TTL_MS;

            const record: ResetOtpRecord = {
              codeHash,
              salt,
              email: cleanEmail,
              createdAt: now,
              expiresAt,
              attempts: 0,
              verified: false,
            };

            const emailRes = await sendPasswordResetOtpEmailToInbox({
              toEmail: cleanEmail,
              code,
            });

            if (!emailRes.sent && emailRes.configured) {
              return new Response(
                JSON.stringify({
                  success: false,
                  sentViaServer: false,
                  needsEmailSetup: false,
                  provider: emailRes.provider,
                  configured: emailRes.configured,
                  error:
                    emailRes.error ||
                    "Failed to send password reset OTP email. Check server email settings.",
                }),
                {
                  status: 502,
                  headers: { "Content-Type": "application/json" },
                },
              );
            }

            if (!emailRes.sent) {
              return new Response(
                JSON.stringify({
                  success: false,
                  sentViaServer: false,
                  needsEmailSetup: true,
                  canUseFirebaseResetEmail: true,
                  provider: "firebase_auth",
                  configured: false,
                  message:
                    "Server SMTP is not configured. Sending Firebase password reset email to your inbox instead.",
                }),
                { status: 200, headers: { "Content-Type": "application/json" } },
              );
            }

            memoryResetOtpStore.set(emailKey, record);
            writeDiskRecord(emailKey, record);
            const adminDb = getAdminFirestore();
            if (adminDb) {
              await adminDb
                .collection("password_reset_otps")
                .doc(emailKey)
                .set(record)
                .catch(() => {});
            }

            const otpToken = signOtpToken(emailKey, codeHash, expiresAt, salt);

            return new Response(
              JSON.stringify({
                success: true,
                sentViaServer: true,
                deliveryMode: "email",
                provider: emailRes.provider,
                configured: emailRes.configured,
                otpToken,
                expiresAt,
                message: `A 6-digit password reset OTP has been sent to ${cleanEmail}.`,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          // 2. VERIFY 6-DIGIT RESET OTP & ISSUE SHORT-LIVED RESET SESSION TOKEN
          if (action === "verify") {
            const check = await verifyCodeAndConsume(emailKey, body.code || "", body.otpToken);
            if (!check.ok) {
              return new Response(
                JSON.stringify({ success: false, error: check.error }),
                { status: check.status, headers: { "Content-Type": "application/json" } },
              );
            }

            const resetSessionToken = signResetSessionToken(emailKey);
            return new Response(
              JSON.stringify({
                success: true,
                valid: true,
                email: cleanEmail,
                resetSessionToken,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          // 3. CONFIRM PASSWORD UPDATE AFTER 6-DIGIT OTP VERIFICATION
          if (action === "confirm") {
            const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
            if (!newPassword || newPassword.length < 6) {
              return new Response(
                JSON.stringify({
                  success: false,
                  error: "Password must be at least 6 characters long.",
                }),
                { status: 400, headers: { "Content-Type": "application/json" } },
              );
            }

            if (body.resetSessionToken) {
              const sessionCheck = verifyResetSessionToken(emailKey, body.resetSessionToken);
              if (!sessionCheck.valid) {
                return new Response(
                  JSON.stringify({
                    success: false,
                    error: sessionCheck.expired
                      ? "Your password reset session expired. Please request a new OTP."
                      : "Invalid password reset session. Please verify your 6-digit OTP again.",
                  }),
                  { status: 400, headers: { "Content-Type": "application/json" } },
                );
              }
            } else {
              const check = await verifyCodeAndConsume(emailKey, body.code || "", body.otpToken);
              if (!check.ok) {
                return new Response(
                  JSON.stringify({ success: false, error: check.error }),
                  { status: check.status, headers: { "Content-Type": "application/json" } },
                );
              }
            }

            await saveUserCredential({ email: cleanEmail, password: newPassword });
            const firebaseUpdated = await updateFirebaseAuthPasswordIfConfigured({
              email: cleanEmail,
              newPassword,
            });

            return new Response(
              JSON.stringify({
                success: true,
                firebaseUpdated,
                message: "Your password has been updated. You can now sign in with your new password.",
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          return new Response(
            JSON.stringify({ success: false, error: "Unsupported action." }),
            { status: 400, headers: { "Content-Type": "application/json" } },
          );
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : "Password reset request failed.";
          return new Response(JSON.stringify({ success: false, error: message }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
