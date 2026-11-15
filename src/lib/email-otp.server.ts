import nodemailer from "nodemailer";
import { getAdminFirestore } from "@/lib/firebase-admin.server";

export type EmailDispatchResult = {
  sent: boolean;
  provider: "smtp" | "gmail" | "resend" | "firebase_trigger_email" | "none";
  error?: string;
  configured: boolean;
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function dispatchTransactionalEmail(params: {
  toEmail: string;
  subject: string;
  text: string;
  html: string;
}): Promise<EmailDispatchResult> {
  const { toEmail, subject, text, html } = params;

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
      "Email transport is not configured on the server. Set GMAIL_USER + GMAIL_APP_PASSWORD (or SMTP_HOST / SMTP_USER / SMTP_PASS or RESEND_API_KEY) to send emails directly.",
  };
}

function buildOtpEmailContent(toEmail: string, code: string) {
  const subject = `Your My AI Pro verification code: ${code}`;
  const text = [
    "My AI Pro Security Verification",
    "",
    `Your 6-digit verification code is: ${code}`,
    "",
    "This code expires in 10 minutes. Enter this code on the sign-in screen to complete verification.",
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
        Enter the 6-digit verification code below on the sign-in screen to finish signing in to your My AI Pro workspace.
      </p>
      <div style="background: #0a1530; border: 1px solid #2563eb; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
        <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #60a5fa;">
          ${escapeHtml(code)}
        </div>
      </div>
      <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #94a3b8;">
        This code expires in <strong>10 minutes</strong> and can only be used once. If you didn&apos;t request this login, please ignore this email.
      </p>
    </div>
  `.trim();

  return { subject, text, html };
}

export async function sendOtpEmailToInbox(params: {
  toEmail: string;
  code: string;
}): Promise<EmailDispatchResult> {
  const { subject, text, html } = buildOtpEmailContent(params.toEmail, params.code);
  return dispatchTransactionalEmail({ toEmail: params.toEmail, subject, text, html });
}

export async function sendPasswordResetEmailToInbox(params: {
  toEmail: string;
  resetUrl: string;
}): Promise<EmailDispatchResult> {
  const { toEmail, resetUrl } = params;
  const subject = "Reset your My AI Pro password";
  const text = [
    "My AI Pro Password Reset",
    "",
    `We received a request to reset the password for ${toEmail}.`,
    "",
    "Open the link below inside My AI Pro to choose a new password (valid for 30 minutes):",
    resetUrl,
    "",
    "If you did not request a password reset, you can safely ignore this email.",
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; background: #060c1d; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid #1e293b;">
      <div style="margin-bottom: 20px;">
        <span style="display: inline-block; font-size: 18px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">My AI Pro</span>
      </div>
      <h1 style="margin: 0 0 10px; font-size: 20px; font-weight: 700; color: #ffffff;">Reset your password</h1>
      <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #cbd5e1;">
        Click the button below to open the My AI Pro password reset screen and set a new password for <strong>${escapeHtml(toEmail)}</strong>.
      </p>
      <div style="margin-bottom: 24px;">
        <a href="${escapeHtml(resetUrl)}" style="display: inline-block; background: #2563eb; color: #ffffff; font-weight: 600; font-size: 14px; text-decoration: none; padding: 12px 24px; border-radius: 10px;">
          Reset Password
        </a>
      </div>
      <p style="margin: 0 0 12px; font-size: 12px; color: #94a3b8; word-break: break-all;">
        Or copy and open this link: <a href="${escapeHtml(resetUrl)}" style="color: #60a5fa;">${escapeHtml(resetUrl)}</a>
      </p>
      <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #94a3b8;">
        This link expires in <strong>30 minutes</strong> and can only be used once.
      </p>
    </div>
  `.trim();

  return dispatchTransactionalEmail({ toEmail, subject, text, html });
}

export async function sendProjectSharedEmailToInbox(params: {
  toEmail: string;
  projectTitle: string;
  projectDescription?: string;
  senderName: string;
  senderEmail: string;
  projectUrl: string;
}): Promise<EmailDispatchResult> {
  const { toEmail, projectTitle, projectDescription, senderName, senderEmail, projectUrl } = params;
  const subject = `${senderName} shared a project "${projectTitle}" with you using My AI Pro`;
  const text = [
    `${senderName} (${senderEmail}) sent you a project using My AI Pro.`,
    "",
    `Project: ${projectTitle}`,
    projectDescription ? `Description: ${projectDescription}` : "",
    "",
    `Open it in My AI Pro -> Projects -> Shared with you, or visit:`,
    projectUrl,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 540px; margin: 0 auto; background: #060c1d; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid #1e293b;">
      <div style="margin-bottom: 20px;">
        <span style="display: inline-block; font-size: 18px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">My AI Pro</span>
      </div>
      <h1 style="margin: 0 0 12px; font-size: 20px; font-weight: 700; color: #ffffff;">A project was shared with you</h1>
      <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #cbd5e1;">
        <strong style="color: #ffffff;">${escapeHtml(senderName)}</strong> (<span style="color: #93c5fd;">${escapeHtml(senderEmail)}</span>) has shared the project below with you using <strong style="color: #ffffff;">My AI Pro</strong>.
      </p>
      <div style="background: #0a1530; border: 1px solid #2563eb; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
        <div style="font-size: 16px; font-weight: 700; color: #ffffff; margin-bottom: 6px;">
          ${escapeHtml(projectTitle)}
        </div>
        ${
          projectDescription
            ? `<div style="font-size: 13px; color: #cbd5e1; line-height: 1.5;">${escapeHtml(projectDescription)}</div>`
            : ""
        }
        <div style="margin-top: 10px; font-size: 12px; color: #94a3b8;">
          Shared by: <strong style="color: #e2e8f0;">${escapeHtml(senderName)}</strong>
        </div>
      </div>
      <div style="margin-bottom: 18px;">
        <a href="${escapeHtml(projectUrl)}" style="display: inline-block; background: #2563eb; color: #ffffff; font-weight: 600; font-size: 14px; text-decoration: none; padding: 12px 24px; border-radius: 10px;">
          Open Shared Project
        </a>
      </div>
      <p style="margin: 0; font-size: 12px; color: #94a3b8;">
        You can also view this project anytime inside My AI Pro under <strong>Projects &rarr; Shared with you</strong>.
      </p>
    </div>
  `.trim();

  return dispatchTransactionalEmail({ toEmail, subject, text, html });
}
