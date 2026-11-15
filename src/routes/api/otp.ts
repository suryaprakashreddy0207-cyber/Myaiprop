import { createFileRoute } from "@tanstack/react-router";
import crypto from "node:crypto";
import firebaseConfig from "../../../firebase-applet-config.json";
import {
  ensureFirebaseUserAndMintToken,
  getAdminFirestore,
  isFirebaseAdminConfigured,
} from "@/lib/firebase-admin.server";
import { sendOtpEmailToInbox } from "@/lib/email-otp.server";

type OtpRecord = {
  codeHash: string;
  email: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  maxAttempts: number;
  verified: boolean;
};

// In-memory store for fast primary lookup in single-instance dev/runtime
const memoryOtpStore = new Map<string, OtpRecord>();

const OTP_SIGNING_SECRET =
  process.env.OTP_SIGNING_SECRET ||
  process.env.FIREBASE_PRIVATE_KEY ||
  process.env.GEMINI_API_KEY ||
  "myaipro_server_otp_hmac_secret_v2";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_VERIFY_ATTEMPTS = 5;

function normalizeKey(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
}

function generateNumericOtp(): string {
  return crypto.randomInt(100000, 999999).toString();
}

function hashOtpCode(targetKey: string, code: string, salt: string): string {
  return crypto
    .createHmac("sha256", OTP_SIGNING_SECRET)
    .update(`${targetKey}:${code}:${salt}`)
    .digest("hex");
}

function signOtpToken(targetKey: string, codeHash: string, expiresAt: number, salt: string): string {
  const sig = crypto
    .createHmac("sha256", OTP_SIGNING_SECRET)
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
      .createHmac("sha256", OTP_SIGNING_SECRET)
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

/**
 * Optionally verifies password credentials against Firebase Identity Toolkit when
 * Email/Password provider is enabled in Firebase Console during sign-in.
 */
async function precheckFirebaseSignInPassword(
  email: string,
  password: string,
): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.FIREBASE_API_KEY || firebaseConfig.apiKey;
  if (!apiKey) return { ok: true };

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          returnSecureToken: false,
        }),
      },
    );
    if (res.ok) return { ok: true };

    const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    const code = data?.error?.message || "";

    if (code === "INVALID_PASSWORD" || code === "INVALID_LOGIN_CREDENTIALS") {
      return { ok: false, error: "Incorrect email or password." };
    }
    if (code === "USER_DISABLED") {
      return { ok: false, error: "This account has been disabled." };
    }
    if (code === "TOO_MANY_ATTEMPTS_TRY_LATER") {
      return { ok: false, error: "Too many failed sign-in attempts. Please try again later." };
    }

    // For OPERATION_NOT_ALLOWED (Email/Password disabled in Console) or EMAIL_NOT_FOUND,
    // allow custom OTP flow + Firebase Admin SDK to handle account verification/creation.
    return { ok: true };
  } catch {
    return { ok: true };
  }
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

          // ACTION: SEND / RESEND EMAIL OTP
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

            if (action === "send" && mode === "signin" && password) {
              const check = await precheckFirebaseSignInPassword(rawEmail, password);
              if (!check.ok) {
                return new Response(
                  JSON.stringify({
                    success: false,
                    error: check.error || "Invalid email or password.",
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
              email: rawEmail,
              createdAt: now,
              expiresAt,
              attempts: 0,
              maxAttempts: MAX_VERIFY_ATTEMPTS,
              verified: false,
            };

            // Dispatch the 6-digit OTP strictly to the user's email inbox
            const emailResult = await sendOtpEmailToInbox({ toEmail: rawEmail, code });

            if (!emailResult.sent) {
              return new Response(
                JSON.stringify({
                  success: false,
                  needsEmailSetup: !emailResult.configured,
                  adminConfigured: isFirebaseAdminConfigured(),
                  provider: emailResult.provider,
                  error:
                    emailResult.error ||
                    "Failed to send OTP email. Verify your server email settings.",
                }),
                {
                  status: emailResult.configured ? 502 : 503,
                  headers: { "Content-Type": "application/json" },
                },
              );
            }

            // Persist hashed OTP in memory & Firebase Admin Firestore (never plaintext OTP)
            memoryOtpStore.set(targetKey, record);
            const adminDb = getAdminFirestore();
            if (adminDb) {
              await adminDb
                .collection("otp_verifications")
                .doc(targetKey)
                .set({
                  ...record,
                  salt,
                })
                .catch(() => {});
            }

            const otpToken = signOtpToken(targetKey, codeHash, expiresAt, salt);

            return new Response(
              JSON.stringify({
                success: true,
                provider: emailResult.provider,
                adminConfigured: isFirebaseAdminConfigured(),
                expiresAt,
                otpToken,
                message: `A 6-digit verification code has been sent to ${rawEmail}.`,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          // ACTION: VERIFY EMAIL OTP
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
            let storedDoc: (OtpRecord & { salt?: string }) | undefined = memoryOtpStore.get(targetKey);

            if (!storedDoc && adminDb) {
              try {
                const snap = await adminDb.collection("otp_verifications").doc(targetKey).get();
                if (snap.exists) {
                  storedDoc = snap.data() as OtpRecord & { salt?: string };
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
              if (Date.now() > storedDoc.expiresAt) {
                memoryOtpStore.delete(targetKey);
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
            memoryOtpStore.delete(targetKey);
            if (adminDb) {
              await adminDb
                .collection("otp_verifications")
                .doc(targetKey)
                .set({ verified: true, verifiedAt: Date.now() }, { merge: true })
                .catch(() => {});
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
                uid: adminTokenResult?.uid || null,
                customToken: adminTokenResult?.customToken || null,
                message: "Email verified successfully!",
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
