import nodemailer from "nodemailer";
import { getAdminFirestore } from "@/lib/firebase-admin.server";

export type EmailDispatchResult = {
  sent: boolean;
  provider: "smtp" | "gmail" | "resend" | "firebase_trigger_email" | "none";
  error?: string;
  configured: boolean;
};

function buildOtpEmailContent(toEmail: string, code: string) {
  const subject = `Your My AI Pro verification code: ${code}`;
  const text = [
    "My AI Pro Security Verification",
    "",
    `Your 6-digit verification code is: ${code}`,
    "",
    "This code expires in 10 minutes. Enter it on the sign-in screen to complete verification.",
    `Requested for: ${toEmail}`,
    "",
    "If you did not request this code, you can safely ignore this email.",
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; background: #060c1d; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid #1e293b;">
      <div style="margin-bottom: 20px;">
        <span style="display: inline-block; font-size: 18px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">My AI Pro</span>
      </div>
      <h1 style="margin: 0 0 10px; font-size: 20px; font-weight: 700; color: #ffffff;">Verify your email address</h1>
      <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #cbd5e1;">
        Use the 6-digit verification code below to finish signing in to your My AI Pro workspace.
      </p>
      <div style="background: #0a1530; border: 1px solid #2563eb; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
        <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #60a5fa;">
          ${code}
        </div>
      </div>
      <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #94a3b8;">
        This code expires in <strong>10 minutes</strong> and can only be used once. If you didn&apos;t request this login, please ignore this email.
      </p>
    </div>
  `.trim();

  return { subject, text, html };
}

/**
 * Dispatches a 6-digit OTP email directly to the user's inbox via:
 * 1. Gmail SMTP (GMAIL_USER + GMAIL_APP_PASSWORD)
 * 2. Custom SMTP (SMTP_HOST + SMTP_USER + SMTP_PASS)
 * 3. Resend API (RESEND_API_KEY)
 * 4. Firebase Trigger Email Extension (when FIREBASE_TRIGGER_EMAIL_ENABLED=true and Admin Firestore is configured)
 */
export async function sendOtpEmailToInbox(params: {
  toEmail: string;
  code: string;
}): Promise<EmailDispatchResult> {
  const { toEmail, code } = params;
  const { subject, text, html } = buildOtpEmailContent(toEmail, code);

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const triggerEmailEnabled = process.env.FIREBASE_TRIGGER_EMAIL_ENABLED?.trim() === "true";

  // 1. Gmail SMTP via Nodemailer
  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM?.trim() || `My AI Pro <${gmailUser}>`,
        to: toEmail,
        subject,
        text,
        html,
      });
      return { sent: true, provider: "gmail", configured: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gmail SMTP delivery failed";
      return { sent: false, provider: "gmail", configured: true, error: msg };
    }
  }

  // 2. Generic SMTP via Nodemailer
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const port = Number(process.env.SMTP_PORT || 587);
      const secure = process.env.SMTP_SECURE === "true" || port === 465;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM?.trim() || `My AI Pro <${smtpUser}>`,
        to: toEmail,
        subject,
        text,
        html,
      });
      return { sent: true, provider: "smtp", configured: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "SMTP delivery failed";
      return { sent: false, provider: "smtp", configured: true, error: msg };
    }
  }

  // 3. Resend API
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL?.trim() || "My AI Pro <onboarding@resend.dev>",
          to: [toEmail],
          subject,
          text,
          html,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (res.ok) {
        return { sent: true, provider: "resend", configured: true };
      }
      return {
        sent: false,
        provider: "resend",
        configured: true,
        error: data?.message || `Resend email API failed (${res.status})`,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Resend request failed";
      return { sent: false, provider: "resend", configured: true, error: msg };
    }
  }

  // 4. Firebase Trigger Email Extension (Firestore `mail` collection via Firebase Admin SDK)
  if (triggerEmailEnabled) {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      try {
        await adminDb.collection("mail").add({
          to: [toEmail],
          message: { subject, text, html },
          createdAt: new Date().toISOString(),
        });
        return { sent: true, provider: "firebase_trigger_email", configured: true };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Firestore mail queue write failed";
        return { sent: false, provider: "firebase_trigger_email", configured: true, error: msg };
      }
    }
  }

  return {
    sent: false,
    provider: "none",
    configured: false,
    error:
      "Email OTP transport is not configured on the server. Set GMAIL_USER + GMAIL_APP_PASSWORD (or SMTP_HOST / SMTP_USER / SMTP_PASS or RESEND_API_KEY) to send 6-digit OTP emails.",
  };
}
