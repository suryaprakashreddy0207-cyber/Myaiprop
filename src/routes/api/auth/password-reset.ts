import { createFileRoute } from "@tanstack/react-router";
import { sendPasswordResetEmailToInbox } from "@/lib/email-otp.server";
import {
  consumePasswordResetToken,
  createPasswordResetToken,
  saveUserCredential,
  updateFirebaseAuthPasswordIfConfigured,
  validatePasswordResetToken,
} from "@/lib/auth-credentials.server";

export const Route = createFileRoute("/api/auth/password-reset")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as {
            action?: "request" | "verify" | "confirm";
            email?: string;
            origin?: string;
            token?: string;
            newPassword?: string;
            oobVerified?: boolean;
          };

          const action = body.action || "request";
          const cleanEmail = (body.email || "").trim().toLowerCase();

          if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return new Response(
              JSON.stringify({ success: false, error: "Please provide a valid email address." }),
              { status: 400, headers: { "Content-Type": "application/json" } },
            );
          }

          if (action === "request") {
            const origin =
              (body.origin || "").replace(/\/+$/, "") ||
              new URL(request.url).origin;
            const { token } = await createPasswordResetToken(cleanEmail);
            const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(cleanEmail)}`;

            const emailRes = await sendPasswordResetEmailToInbox({
              toEmail: cleanEmail,
              resetUrl,
            });

            return new Response(
              JSON.stringify({
                success: true,
                sentViaServer: emailRes.sent,
                provider: emailRes.provider,
                configured: emailRes.configured,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          if (action === "verify") {
            const token = (body.token || "").trim();
            if (!token) {
              return new Response(
                JSON.stringify({ success: false, error: "Reset token is missing." }),
                { status: 400, headers: { "Content-Type": "application/json" } },
              );
            }
            const check = await validatePasswordResetToken({ email: cleanEmail, token });
            if (!check.valid) {
              return new Response(
                JSON.stringify({ success: false, error: check.error || "Invalid reset link." }),
                { status: 400, headers: { "Content-Type": "application/json" } },
              );
            }
            return new Response(
              JSON.stringify({ success: true, valid: true, email: cleanEmail }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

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

            if (!body.oobVerified) {
              const token = (body.token || "").trim();
              if (!token) {
                return new Response(
                  JSON.stringify({ success: false, error: "Reset token is missing." }),
                  { status: 400, headers: { "Content-Type": "application/json" } },
                );
              }
              const check = await validatePasswordResetToken({ email: cleanEmail, token });
              if (!check.valid) {
                return new Response(
                  JSON.stringify({ success: false, error: check.error || "Invalid reset link." }),
                  { status: 400, headers: { "Content-Type": "application/json" } },
                );
              }
              await consumePasswordResetToken(cleanEmail);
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
