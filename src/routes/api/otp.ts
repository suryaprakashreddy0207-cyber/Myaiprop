import { createFileRoute } from "@tanstack/react-router";
import crypto from "node:crypto";
import fs from "node:fs";
import {
  ensureFirebaseUserAndMintToken,
  getAdminFirestore,
  isFirebaseAdminConfigured,
} from "@/lib/firebase-admin.server";
import { sendOtpEmailToInbox } from "@/lib/email-otp.server";
import {
  getServerSigningSecret,
  saveUserCredential,
  verifyStoredUserCredential,
} from "@/lib/auth-credentials.server";

type OtpRecord = {
  codeHash: string;
  salt: string;
  email: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  maxAttempts: number;
  verified: boolean;
  consumedTokenDigest?: string;
};

const OTP_STORE_FILE = "/tmp/myaipro_otp_store.json";
const memoryOtpStore = new Map<string, OtpRecord>();

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_VERIFY_ATTEMPTS = 5;

function normalizeKey(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
}

function readDiskOtpMap(): Record<string, OtpRecord> {
  try {
    if (fs.existsSync(OTP_STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(OTP_STORE_FILE, "utf8"));
      if (parsed && typeof parsed === "object") return parsed as Record<string, OtpRecord>;
    }
  } catch {
    // ignore
  }
  return {};
}

function writeDiskOtpRecord(targetKey: string, record: OtpRecord | null): void {
  try {
    const map = readDiskOtpMap();
    if (record) {
      map[targetKey] = record;
    } else {
      delete map[targetKey];
    }
    fs.writeFileSync(OTP_STORE_FILE, JSON.stringify(map), "utf8");
  } catch {
    // ignore
  }
}

function generateNumericOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

function digestOtpToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function hashOtpCode(targetKey: string, code: string, salt: string): string {
  return crypto
    .createHmac("sha256", getServerSigningSecret())
    .update(`${targetKey}:${code}:${salt}`)
    .digest("hex");
}

function signOtpToken(targetKey: string, codeHash: string, expiresAt: number, salt: string): string {
  const sig = crypto
    .createHmac("sha256", getServerSigningSecret())
    .update(`${targetKey}:${codeHash}:${expiresAt}:${salt}`)
    .digest("hex");
  return Buffer.from(JSON.stringify({ expiresAt, salt, sig })).toString("base64url");
}

function verifyOtpAgainstToken(
  targetKey: string,
  enteredCode: string,
  token?: string,
): { valid: boolean; expired?: boolean; salt?: string } {
  if (!token) return { valid: false };
  try {
    const parsed = JSON.parse(Buffer.from(token, "base64url").toString("utf8")) as {
      expiresAt?: number;
      salt?: string;
      sig?: string;
    };
    const { expiresAt, salt, sig } = parsed;
    if (!expiresAt || !salt || !sig) return { valid: false };
    if (Date.now() > expiresAt) return { valid: false, expired: true };

    const codeHash = hashOtpCode(targetKey, enteredCode, salt);
    const expectedSig = crypto
      .createHmac("sha256", getServerSigningSecret())
      .update(`${targetKey}:${codeHash}:${expiresAt}:${salt}`)
      .digest("hex");

    const sigBuf = Buffer.from(sig, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expBuf.length) return { valid: false };
    return { valid: crypto.timingSafeEqual(sigBuf, expBuf), salt };
  } catch {
    return { valid: false };
  }
}

function getEmailTransportStatus() {
  const hasGmail = Boolean(process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim());
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() && process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim(),
  );
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasTriggerEmail =
    process.env.FIREBASE_TRIGGER_EMAIL_ENABLED?.trim() === "true" && isFirebaseAdminConfigured();

  return {
    emailTransportConfigured: hasGmail || hasSmtp || hasResend || hasTriggerEmail,
    firebaseAdminConfigured: isFirebaseAdminConfigured(),
    providers: {
      gmailSmtp: hasGmail,
      customSmtp: hasSmtp,
      resend: hasResend,
      firebaseTriggerEmail: hasTriggerEmail,
    },
  };
}

export const Route = createFileRoute("/api/otp")({
  server: {
    handlers: {
      GET: async () => {
        return new Response(JSON.stringify(getEmailTransportStatus()), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      },

      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as {
            action?: string;
            email?: string;
            password?: string;
            displayName?: string;
            mode?: "signin" | "signup";
            code?: string;
            otpToken?: string;
          };

          const action = body.action || "send";
          const rawEmail = (body.email || "").trim().toLowerCase();
          const password = typeof body.password === "string" ? body.password : "";
          const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
          const mode = body.mode === "signup" ? "signup" : "signin";

          if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
            return new Response(
              JSON.stringify({
                success: false,
                error: "Please enter a valid email address.",
              }),
              { status: 400, headers: { "Content-Type": "application/json" } },
            );
          }

          const targetKey = normalizeKey(rawEmail);

          // ACTION: SEND / RESEND 6-DIGIT EMAIL OTP
          if (action === "send" || action === "resend") {
            if (action === "send" && (!password || password.length < 6)) {
              return new Response(
                JSON.stringify({
                  success: false,
                  error: "Please enter a password (at least 6 characters).",
                }),
                { status: 400, headers: { "Content-Type": "application/json" } },
              );
            }

            // Only reject on signin if our own verified backend credential store has a conflicting password
            if (action === "send" && mode === "signin" && password) {
              const credCheck = await verifyStoredUserCredential({
                email: rawEmail,
                password,
              });
              if (credCheck.hasRecord && !credCheck.valid) {
                return new Response(
                  JSON.stringify({
                    success: false,
                    error: "Incorrect password for this account. Click 'Forgot password?' to reset it.",
                  }),
                  { status: 401, headers: { "Content-Type": "application/json" } },
                );
              }
            }

            const code = generateNumericOtp();
            const salt = crypto.randomBytes(12).toString("hex");
            const codeHash = hashOtpCode(targetKey, code, salt);
            const now = Date.now();
            const expiresAt = now + OTP_TTL_MS;

            const record: OtpRecord = {
              codeHash,
              salt,
              email: rawEmail,
              createdAt: now,
              expiresAt,
              attempts: 0,
              maxAttempts: MAX_VERIFY_ATTEMPTS,
              verified: false,
            };

            // Dispatch strictly a 6-digit OTP to the user's email inbox (or app dispatch if SMTP isn't configured)
            const emailResult = await sendOtpEmailToInbox({ toEmail: rawEmail, code });

            if (!emailResult.sent && emailResult.configured) {
              return new Response(
                JSON.stringify({
                  success: false,
                  needsEmailSetup: false,
                  adminConfigured: isFirebaseAdminConfigured(),
                  provider: emailResult.provider,
                  error:
                    emailResult.error ||
                    "Failed to send OTP email. Verify your server email settings.",
                }),
                {
                  status: 502,
                  headers: { "Content-Type": "application/json" },
                },
              );
            }

            // Persist hashed OTP across memory, disk, and Admin Firestore (never plaintext OTP)
            if (!emailResult.sent) {
              return new Response(
                JSON.stringify({
                  success: false,
                  needsEmailSetup: true,
                  canUseFirebaseVerification: true,
                  adminConfigured: isFirebaseAdminConfigured(),
                  provider: "firebase_auth",
                  message:
                    "Direct SMTP is not configured on this server. Sending Firebase verification email to your inbox instead.",
                }),
                { status: 200, headers: { "Content-Type": "application/json" } },
              );
            }

            memoryOtpStore.set(targetKey, record);
            writeDiskOtpRecord(targetKey, record);
            const adminDb = getAdminFirestore();
            if (adminDb) {
              await adminDb
                .collection("otp_verifications")
                .doc(targetKey)
                .set(record)
                .catch(() => {});
            }

            const otpToken = signOtpToken(targetKey, codeHash, expiresAt, salt);

            return new Response(
              JSON.stringify({
                success: true,
                deliveryMode: "email",
                provider: emailResult.provider,
                adminConfigured: isFirebaseAdminConfigured(),
                expiresAt,
                otpToken,
                message: `A 6-digit verification PIN has been sent to ${rawEmail}. Check your email inbox.`,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          // ACTION: VERIFY 6-DIGIT EMAIL OTP
          if (action === "verify") {
            const enteredCode = String(body.code || "").trim();
            const otpToken = typeof body.otpToken === "string" ? body.otpToken : undefined;

            if (!/^[0-9]{6}$/.test(enteredCode)) {
              return new Response(
                JSON.stringify({
                  success: false,
                  error: "Please enter all 6 numeric digits of your verification code.",
                }),
                { status: 400, headers: { "Content-Type": "application/json" } },
              );
            }

            const adminDb = getAdminFirestore();
            let storedDoc: OtpRecord | undefined =
              memoryOtpStore.get(targetKey) || readDiskOtpMap()[targetKey];

            if (!storedDoc && adminDb) {
              try {
                const snap = await adminDb.collection("otp_verifications").doc(targetKey).get();
                if (snap.exists) {
                  storedDoc = snap.data() as OtpRecord;
                }
              } catch {
                // fall back to token check
              }
            }

            if (storedDoc) {
              if (storedDoc.verified) {
                return new Response(
                  JSON.stringify({
                    success: false,
                    error: "This verification code has already been used. Request a new code.",
                  }),
                  { status: 400, headers: { "Content-Type": "application/json" } },
                );
              }
              if (
                otpToken &&
                storedDoc.consumedTokenDigest &&
                storedDoc.consumedTokenDigest === digestOtpToken(otpToken)
              ) {
                return new Response(
                  JSON.stringify({
                    success: false,
                    error: "This verification code has already been redeemed. Request a new code.",
                  }),
                  { status: 400, headers: { "Content-Type": "application/json" } },
                );
              }
              if (Date.now() > storedDoc.expiresAt) {
                memoryOtpStore.delete(targetKey);
                writeDiskOtpRecord(targetKey, null);
                if (adminDb) {
                  await adminDb.collection("otp_verifications").doc(targetKey).delete().catch(() => {});
                }
                return new Response(
                  JSON.stringify({
                    success: false,
                    error: "Verification code has expired. Please request a new code.",
                  }),
                  { status: 400, headers: { "Content-Type": "application/json" } },
                );
              }
              if (storedDoc.attempts >= (storedDoc.maxAttempts || MAX_VERIFY_ATTEMPTS)) {
                return new Response(
                  JSON.stringify({
                    success: false,
                    error: "Too many incorrect attempts. Please request a new OTP code.",
                  }),
                  { status: 429, headers: { "Content-Type": "application/json" } },
                );
              }
            }

            const tokenCheck = verifyOtpAgainstToken(targetKey, enteredCode, otpToken);
            if (tokenCheck.expired) {
              return new Response(
                JSON.stringify({
                  success: false,
                  error: "Verification code has expired. Please request a new code.",
                }),
                { status: 400, headers: { "Content-Type": "application/json" } },
              );
            }

            let hashMatched = tokenCheck.valid;
            if (!hashMatched && storedDoc?.salt) {
              const candidateHash = hashOtpCode(targetKey, enteredCode, storedDoc.salt);
              const candidateBuf = Buffer.from(candidateHash, "utf8");
              const storedBuf = Buffer.from(storedDoc.codeHash, "utf8");
              if (candidateBuf.length === storedBuf.length) {
                hashMatched = crypto.timingSafeEqual(candidateBuf, storedBuf);
              }
            }

            if (!hashMatched) {
              if (storedDoc) {
                storedDoc.attempts = (storedDoc.attempts || 0) + 1;
                memoryOtpStore.set(targetKey, storedDoc);
                writeDiskOtpRecord(targetKey, storedDoc);
                if (adminDb) {
                  await adminDb
                    .collection("otp_verifications")
                    .doc(targetKey)
                    .update({ attempts: storedDoc.attempts })
                    .catch(() => {});
                }
              }
              return new Response(
                JSON.stringify({
                  success: false,
                  error: "Incorrect verification code. Please check your email and try again.",
                }),
                { status: 400, headers: { "Content-Type": "application/json" } },
              );
            }

            // Single-use invalidation
            const verifiedAt = Date.now();
            memoryOtpStore.delete(targetKey);
            writeDiskOtpRecord(targetKey, {
              ...(storedDoc || {
                codeHash: "",
                salt: "",
                email: rawEmail,
                createdAt: verifiedAt,
                expiresAt: verifiedAt,
                attempts: 0,
                maxAttempts: MAX_VERIFY_ATTEMPTS,
              }),
              verified: true,
              consumedTokenDigest: otpToken ? digestOtpToken(otpToken) : undefined,
            });
            if (adminDb) {
              await adminDb
                .collection("otp_verifications")
                .doc(targetKey)
                .set({ verified: true, verifiedAt }, { merge: true })
                .catch(() => {});
            }

            // Save verified password credential on the backend so future logins & resets stay synced
            if (password && password.length >= 6) {
              await saveUserCredential({
                email: rawEmail,
                password,
                displayName,
              });
            }

            // Mint Firebase Admin Custom Token when Firebase Admin SDK credentials are configured
            const adminTokenResult = await ensureFirebaseUserAndMintToken({
              email: rawEmail,
              password,
              displayName,
            });

            return new Response(
              JSON.stringify({
                success: true,
                verified: true,
                verifiedAt,
                uid: adminTokenResult?.uid || null,
                customToken: adminTokenResult?.customToken || null,
                firebaseEmailVerified: Boolean(adminTokenResult),
                message: "Email OTP verified successfully!",
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          return new Response(
            JSON.stringify({ success: false, error: "Unsupported action." }),
            { status: 400, headers: { "Content-Type": "application/json" } },
          );
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : "Failed to process OTP request";
          return new Response(
            JSON.stringify({
              success: false,
              error: message,
            }),
            { status: 500, headers: { "Content-Type": "application/json" } },
          );
        }
      },
    },
  },
});
