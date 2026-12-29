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
        from: process.env.SMTP_FROM?.trim() || `MyGen <${gmailUser}>`,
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
        from: process.env.SMTP_FROM?.trim() || `MyGen <${smtpUser}>`,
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
          from: process.env.RESEND_FROM_EMAIL?.trim() || "MyGen <onboarding@resend.dev>",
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
  const subject = `Your MyGen verification code: ${code}`;
  const text = [
    "MyGen Security Verification",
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
        <span style="display: inline-block; font-size: 18px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">MyGen</span>
      </div>
      <h1 style="margin: 0 0 10px; font-size: 20px; font-weight: 700; color: #ffffff;">Verify your email address</h1>
      <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #cbd5e1;">
        Enter the 6-digit verification code below on the sign-in screen to finish signing in to your MyGen workspace.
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

export async function sendPasswordResetOtpEmailToInbox(params: {
  toEmail: string;
  code: string;
}): Promise<EmailDispatchResult> {
  const { toEmail, code } = params;
  const subject = `Your MyGen password reset OTP: ${code}`;
  const text = [
    "MyGen Password Reset Verification",
    "",
    `Your 6-digit password reset OTP code is: ${code}`,
    "",
    "Enter this 6-digit OTP on the Reset Password screen to choose a new password.",
    `Requested for: ${toEmail}`,
    "",
    "This code expires in 10 minutes and can only be used once. If you did not request this, ignore this email.",
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; background: #060c1d; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid #1e293b;">
      <div style="margin-bottom: 20px;">
        <span style="display: inline-block; font-size: 18px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">MyGen</span>
      </div>
      <h1 style="margin: 0 0 10px; font-size: 20px; font-weight: 700; color: #ffffff;">Password Reset OTP</h1>
      <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #cbd5e1;">
        Enter the 6-digit OTP code below inside MyGen to verify your identity and set a new password for <strong>${escapeHtml(toEmail)}</strong>.
      </p>
      <div style="background: #0a1530; border: 1px solid #2563eb; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
        <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #60a5fa;">
          ${escapeHtml(code)}
        </div>
      </div>
      <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #94a3b8;">
        This code expires in <strong>10 minutes</strong> and can only be used once. Do not share this code with anyone.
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
  const subject = `${senderName} shared a project "${projectTitle}" with you using MyGen`;
  const text = [
    `${senderName} (${senderEmail}) sent you a project using MyGen.`,
    "",
    `Project: ${projectTitle}`,
    projectDescription ? `Description: ${projectDescription}` : "",
    "",
    `Open it in MyGen -> Projects -> Shared with you, or visit:`,
    projectUrl,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 540px; margin: 0 auto; background: #060c1d; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid #1e293b;">
      <div style="margin-bottom: 20px;">
        <span style="display: inline-block; font-size: 18px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">MyGen</span>
      </div>
      <h1 style="margin: 0 0 12px; font-size: 20px; font-weight: 700; color: #ffffff;">A project was shared with you</h1>
      <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #cbd5e1;">
        <strong style="color: #ffffff;">${escapeHtml(senderName)}</strong> (<span style="color: #93c5fd;">${escapeHtml(senderEmail)}</span>) has shared the project below with you using <strong style="color: #ffffff;">MyGen</strong>.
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
        You can also view this project anytime inside MyGen under <strong>Projects &rarr; Shared with you</strong>.
      </p>
    </div>
  `.trim();

  return dispatchTransactionalEmail({ toEmail, subject, text, html });
}

function sanitizeHttpUrl(rawUrl: string, fallbackUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // ignore invalid url
  }
  return fallbackUrl;
}

export async function sendLoginWelcomeAndProUpgradeEmail(params: {
  toEmail: string;
  displayName?: string;
  upgradeUrl: string;
  appUrl: string;
  isNewUser?: boolean;
}): Promise<EmailDispatchResult> {
  const { toEmail, displayName, upgradeUrl, appUrl, isNewUser } = params;
  const safeName = (displayName || toEmail.split("@")[0] || "Creator").trim().slice(0, 80);
  const safeAppUrl = sanitizeHttpUrl(appUrl, "https://mygen.app");
  const safeUpgradeUrl = sanitizeHttpUrl(upgradeUrl, safeAppUrl);

  const subject = isNewUser
    ? "Thank you for joining MyGen — Unlock the MyGen Pro Plan"
    : "Thank you for logging into MyGen — Upgrade to Pro Plan";

  const text = [
    `Hi ${safeName},`,
    "",
    "Thank you for logging into MyGen!",
    "Your workspace is ready with AI No-Code App Builder, Chat, Presentations, Voice Assistant, and Imagination Studio.",
    "",
    "Ready to build faster without limits? Upgrade to the MyGen Pro Plan:",
    "- Priority MyGen 2.0 Terra generation & unlimited app iterations",
    "- Instant one-click app publishing, custom layouts & sharing",
    "- Built-in App Database, User Auth, Storage buckets & Backups",
    "- Full credits allowance & priority model routing",
    "",
    `Upgrade to MyGen Pro Plan: ${safeUpgradeUrl}`,
    `Open your MyGen workspace: ${safeAppUrl}`,
    "",
    `Signed in as: ${toEmail}`,
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; background: #090b10; color: #f8fafc; padding: 32px; border-radius: 18px; border: 1px solid #1e293b;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px;">
        <span style="display: inline-block; font-size: 20px; font-weight: 800; color: #ffffff; letter-spacing: -0.02em;">MyGen</span>
        <span style="display: inline-block; font-size: 11px; font-weight: 600; color: #93c5fd; background: rgba(37,99,235,0.16); border: 1px solid rgba(59,130,246,0.35); padding: 4px 10px; border-radius: 999px;">Workspace Login</span>
      </div>

      <h1 style="margin: 0 0 12px; font-size: 22px; font-weight: 700; color: #ffffff; line-height: 1.3;">
        Thank you for logging into MyGen, ${escapeHtml(safeName)}!
      </h1>
      <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.65; color: #cbd5e1;">
        We&apos;re glad to have you back in <strong style="color: #ffffff;">MyGen</strong>. Your No-Code App Builder, AI Chat, Voice Assistant, and Presentations workspace is signed in and ready for <span style="color: #93c5fd;">${escapeHtml(toEmail)}</span>.
      </p>

      <div style="background: linear-gradient(135deg, #0f172a 0%, #111c38 100%); border: 1px solid #2563eb; border-radius: 14px; padding: 22px; margin-bottom: 24px;">
        <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #60a5fa; margin-bottom: 6px;">
          Upgrade Invitation
        </div>
        <div style="font-size: 18px; font-weight: 700; color: #ffffff; margin-bottom: 8px;">
          Unlock the MyGen Pro Plan
        </div>
        <p style="margin: 0 0 14px; font-size: 13px; line-height: 1.55; color: #cbd5e1;">
          Take your apps to production with higher limits, instant publishing, and priority AI generation:
        </p>
        <ul style="margin: 0 0 18px; padding-left: 18px; font-size: 13px; line-height: 1.7; color: #e2e8f0;">
          <li>Priority <strong>MyGen 2.0 Terra</strong> builds &amp; unlimited design iterations</li>
          <li>Instant publishing, custom preview sizing &amp; team sharing</li>
          <li>Full App Database, Users access controls, Storage &amp; Backups</li>
          <li>Priority Voice Assistant &amp; Presentation exports</li>
        </ul>
        <a href="${escapeHtml(safeUpgradeUrl)}" style="display: inline-block; background: #2563eb; color: #ffffff; font-weight: 600; font-size: 14px; text-decoration: none; padding: 12px 24px; border-radius: 10px;">
          Upgrade to Pro Plan
        </a>
      </div>

      <div style="margin-bottom: 18px;">
        <a href="${escapeHtml(safeAppUrl)}" style="display: inline-block; background: #1e293b; color: #f8fafc; font-weight: 600; font-size: 13px; text-decoration: none; padding: 10px 18px; border-radius: 10px; border: 1px solid #334155;">
          Open MyGen Workspace
        </a>
      </div>

      <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #94a3b8;">
        If you didn&apos;t sign in to MyGen recently, please reset your password from your account settings right away.
      </p>
    </div>
  `.trim();

  return dispatchTransactionalEmail({ toEmail, subject, text, html });
}
