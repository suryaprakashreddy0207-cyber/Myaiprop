import { createFileRoute } from "@tanstack/react-router";
import crypto from "node:crypto";
import fs from "node:fs";
import { getAdminAuth, getAdminFirestore } from "@/lib/firebase-admin.server";
import { sendLoginWelcomeAndProUpgradeEmail } from "@/lib/email-otp.server";
import { withBasePath } from "@/lib/base-path";

type CooldownEntry = {
  lastSentAt: number;
  dailyWindowStart: number;
  dailyCount: number;
};

const COOLDOWN_STORE_FILE = "/tmp/myaipro_login_welcome_sent.json";
const memoryCooldowns = new Map<string, CooldownEntry>();
const ipWindowMap = new Map<string, { start: number; count: number }>();

const LOGIN_EMAIL_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes between welcome emails per account
const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_DAILY_EMAILS_PER_USER = 6;
const IP_BURST_WINDOW_MS = 60 * 1000;
const MAX_IP_REQUESTS_PER_MIN = 20;

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
const SYNTHETIC_DOMAINS = ["@users.myaipro.app", "@privaterelay.appleid.com"];

function jsonResponse(payload: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function hashEmailKey(email: string): string {
  return crypto.createHash("sha256").update(email).digest("hex");
}

function readCooldownDisk(): Record<string, CooldownEntry> {
  try {
    if (fs.existsSync(COOLDOWN_STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(COOLDOWN_STORE_FILE, "utf8"));
      if (parsed && typeof parsed === "object") {
        return parsed as Record<string, CooldownEntry>;
      }
    }
  } catch {
    // ignore disk read errors
  }
  return {};
}

function writeCooldownDisk(key: string, entry: CooldownEntry): void {
  try {
    const map = readCooldownDisk();
    map[key] = entry;
    fs.writeFileSync(COOLDOWN_STORE_FILE, JSON.stringify(map), "utf8");
  } catch {
    // ignore disk write errors
  }
}

function getCooldownEntry(key: string): CooldownEntry | null {
  const mem = memoryCooldowns.get(key);
  if (mem) return mem;
  const disk = readCooldownDisk()[key];
  if (disk) {
    memoryCooldowns.set(key, disk);
    return disk;
  }
  return null;
}

function saveCooldownEntry(key: string, now: number): void {
  const existing = getCooldownEntry(key);
  const sameDay = existing && now - existing.dailyWindowStart < DAILY_WINDOW_MS;
  const next: CooldownEntry = {
    lastSentAt: now,
    dailyWindowStart: sameDay ? existing.dailyWindowStart : now,
    dailyCount: sameDay ? existing.dailyCount + 1 : 1,
  };
  memoryCooldowns.set(key, next);
  writeCooldownDisk(key, next);
}

function isIpRateLimited(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const now = Date.now();
  const current = ipWindowMap.get(ip);
  if (!current || now - current.start > IP_BURST_WINDOW_MS) {
    ipWindowMap.set(ip, { start: now, count: 1 });
    return false;
  }
  current.count += 1;
  ipWindowMap.set(ip, current);
  return current.count > MAX_IP_REQUESTS_PER_MIN;
}

function resolveTrustedOrigin(request: Request, candidateOrigin?: string): string {
  const reqOrigin = new URL(request.url).origin;
  const reqHost = new URL(reqOrigin).host;
  const configuredAppUrl = process.env.APP_URL?.trim();

  if (candidateOrigin) {
    try {
      const parsed = new URL(candidateOrigin);
      if (
        (parsed.protocol === "http:" || parsed.protocol === "https:") &&
        (parsed.host === reqHost ||
          (configuredAppUrl && parsed.origin === new URL(configuredAppUrl).origin))
      ) {
        return parsed.origin;
      }
    } catch {
      // fall through to request origin
    }
  }

  if (configuredAppUrl) {
    try {
      return new URL(configuredAppUrl).origin;
    } catch {
      // fall back to request origin
    }
  }

  return reqOrigin;
}

export const Route = createFileRoute("/api/auth/login-welcome")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          if (isIpRateLimited(request)) {
            return jsonResponse(
              { success: false, error: "Too many login email requests. Please wait a minute." },
              429,
            );
          }

          // Reject mismatched cross-origin requests when browser sends Origin header
          const originHeader = request.headers.get("origin");
          if (originHeader) {
            try {
              const reqHost = new URL(request.url).host;
              const originHost = new URL(originHeader).host;
              const appHost = process.env.APP_URL ? new URL(process.env.APP_URL).host : null;
              if (originHost !== reqHost && originHost !== appHost) {
                return jsonResponse({ success: false, error: "Cross-origin request rejected." }, 403);
              }
            } catch {
              return jsonResponse({ success: false, error: "Invalid origin header." }, 403);
            }
          }

          const rawBody = (await request.json().catch(() => null)) as {
            email?: unknown;
            displayName?: unknown;
            isNewUser?: unknown;
            origin?: unknown;
          } | null;

          if (!rawBody || typeof rawBody !== "object") {
            return jsonResponse({ success: false, error: "Invalid JSON request body." }, 400);
          }

          const rawEmail = typeof rawBody.email === "string" ? rawBody.email.trim() : "";
          if (!rawEmail || rawEmail.length > 254 || /[\r\n]/.test(rawEmail)) {
            return jsonResponse({ success: false, error: "A valid email address is required." }, 400);
          }

          const cleanEmail = rawEmail.toLowerCase();
          if (!EMAIL_REGEX.test(cleanEmail)) {
            return jsonResponse({ success: false, error: "Please provide a valid email address." }, 400);
          }

          if (SYNTHETIC_DOMAINS.some((domain) => cleanEmail.endsWith(domain))) {
            return jsonResponse({
              success: true,
              emailSent: false,
              skipped: true,
              reason: "synthetic_email",
            });
          }

          // Verify Firebase Bearer token if provided and Firebase Admin is configured
          let verifiedUid: string | null = null;
          const authHeader = request.headers.get("authorization") || "";
          if (authHeader.startsWith("Bearer ")) {
            const idToken = authHeader.slice(7).trim();
            const adminAuth = getAdminAuth();
            if (adminAuth && idToken) {
              try {
                const decoded = await adminAuth.verifyIdToken(idToken);
                verifiedUid = decoded.uid;
                if (decoded.email && decoded.email.toLowerCase() !== cleanEmail) {
                  return jsonResponse(
                    { success: false, error: "Email does not match authenticated user." },
                    403,
                  );
                }
              } catch {
                return jsonResponse(
                  { success: false, error: "Invalid authentication token." },
                  401,
                );
              }
            }
          }

          const emailKey = hashEmailKey(cleanEmail);
          const now = Date.now();
          const prevCooldown = getCooldownEntry(emailKey);
          if (prevCooldown) {
            if (now - prevCooldown.lastSentAt < LOGIN_EMAIL_COOLDOWN_MS) {
              return jsonResponse({
                success: true,
                emailSent: false,
                skippedCooldown: true,
                reason: "cooldown_active",
              });
            }
            if (
              now - prevCooldown.dailyWindowStart < DAILY_WINDOW_MS &&
              prevCooldown.dailyCount >= MAX_DAILY_EMAILS_PER_USER
            ) {
              return jsonResponse({
                success: true,
                emailSent: false,
                skippedCooldown: true,
                reason: "daily_limit_reached",
              });
            }
          }

          const rawDisplayName =
            typeof rawBody.displayName === "string"
              ? rawBody.displayName.replace(/[\r\n]+/g, " ").trim().slice(0, 80)
              : "";

          const trustedOrigin = resolveTrustedOrigin(
            request,
            typeof rawBody.origin === "string" ? rawBody.origin : undefined,
          );
          const appUrl = `${trustedOrigin}${withBasePath("/build")}`;
          const upgradeUrl = `${trustedOrigin}${withBasePath("/build?upgrade=pro")}`;

          const emailResult = await sendLoginWelcomeAndProUpgradeEmail({
            toEmail: cleanEmail,
            displayName: rawDisplayName || cleanEmail.split("@")[0],
            upgradeUrl,
            appUrl,
            isNewUser: Boolean(rawBody.isNewUser),
          });

          if (emailResult.sent) {
            saveCooldownEntry(emailKey, now);

            const adminDb = getAdminFirestore();
            if (adminDb && verifiedUid) {
              await adminDb
                .collection("users")
                .doc(verifiedUid)
                .set(
                  {
                    lastWelcomeEmailAt: new Date(now).toISOString(),
                    lastWelcomeEmailProvider: emailResult.provider,
                  },
                  { merge: true },
                )
                .catch(() => {});
            }
          }

          return jsonResponse({
            success: true,
            emailSent: emailResult.sent,
            provider: emailResult.provider,
            configured: emailResult.configured,
            ...(emailResult.error ? { reason: emailResult.error } : {}),
          });
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : "Failed to process welcome email.";
          return jsonResponse({ success: false, error: message }, 500);
        }
      },
    },
  },
});
