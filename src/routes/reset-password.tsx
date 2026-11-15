import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { normalizeEmailKey } from "@/lib/user-session";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  component: ResetPasswordPage,
});

type ResetStatus =
  | "checking"
  | "ready"
  | "invalid"
  | "request"
  | "success";

function ResetPasswordPage() {
  const navigate = useNavigate();

  const [status, setStatus] = useState<ResetStatus>("checking");
  const [targetEmail, setTargetEmail] = useState("");
  const [token, setToken] = useState("");
  const [oobCode, setOobCode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [resendEmail, setResendEmail] = useState("");
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const paramToken = params.get("token") || "";
    const paramEmail = normalizeEmailKey(params.get("email") || "");
    const paramOobCode = params.get("oobCode") || "";
    const paramMode = params.get("mode") || "";

    if (paramEmail) {
      setTargetEmail(paramEmail);
      setResendEmail(paramEmail);
    }

    if (paramToken && paramEmail) {
      setToken(paramToken);
      fetch("/api/auth/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          email: paramEmail,
          token: paramToken,
        }),
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.valid) {
            setTargetEmail(data.email || paramEmail);
            setStatus("ready");
          } else {
            setErrorMessage(
              data.error || "This password reset link is invalid or has expired.",
            );
            setStatus("invalid");
          }
        })
        .catch(() => {
          setErrorMessage("Could not verify password reset link. Please request a new one.");
          setStatus("invalid");
        });
      return;
    }

    if (paramOobCode && (!paramMode || paramMode === "resetPassword")) {
      setOobCode(paramOobCode);
      verifyPasswordResetCode(auth, paramOobCode)
        .then((resolvedEmail) => {
          const clean = normalizeEmailKey(resolvedEmail || paramEmail);
          setTargetEmail(clean);
          setResendEmail(clean);
          setStatus("ready");
        })
        .catch(() => {
          setErrorMessage(
            "This password reset link has expired or has already been used. Request a fresh link below.",
          );
          setStatus("invalid");
        });
      return;
    }

    // No token or oobCode in URL — allow user to request a reset link
    setStatus("request");
  }, []);

  async function handleResetSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (newPassword.length < 6) {
      const msg = "Password must be at least 6 characters long.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (newPassword !== confirmPassword) {
      const msg = "Passwords do not match. Please re-enter both fields.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      if (oobCode) {
        await confirmPasswordReset(auth, oobCode, newPassword);
        // Sync updated password with backend user_credentials store
        if (targetEmail) {
          await fetch("/api/auth/password-reset", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "confirm",
              email: targetEmail,
              newPassword,
              oobVerified: true,
            }),
          }).catch(() => {});
        }
      } else if (token && targetEmail) {
        const res = await fetch("/api/auth/password-reset", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "confirm",
            email: targetEmail,
            token,
            newPassword,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Could not update password.");
        }
      } else {
        throw new Error("Missing reset verification token. Please request a new reset link.");
      }

      setStatus("success");
      toast.success("Your password has been reset. You can now sign in.");
    } catch (err: any) {
      const msg = err?.message || "Failed to reset password. Please request a fresh link.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRequestNewLink(e: React.FormEvent) {
    e.preventDefault();
    const clean = normalizeEmailKey(resendEmail || targetEmail);
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setResending(true);
    setErrorMessage(null);
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const res = await fetch("/api/auth/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request",
          email: clean,
          origin,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.sentViaServer) {
        toast.success(`Password reset link sent to ${clean}. Check your inbox.`);
      } else {
        const { sendPasswordResetEmail } = await import("firebase/auth");
        await sendPasswordResetEmail(auth, clean, {
          url: `${origin}/reset-password?email=${encodeURIComponent(clean)}`,
          handleCodeInApp: true,
        });
        toast.success(`Password reset link sent to ${clean}. Check your inbox.`);
      }
    } catch (err: any) {
      const msg = err?.message || "Could not send password reset link.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#060c1d] px-4 py-8 sm:px-8 font-sans text-slate-100">
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(60% 50% at 25% 20%, rgba(37, 99, 235, 0.14) 0%, rgba(15, 23, 42, 0) 70%), radial-gradient(50% 45% at 80% 75%, rgba(56, 189, 248, 0.08) 0%, rgba(6, 12, 29, 0) 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[440px] rounded-2xl border border-slate-800 bg-[#0a1530] p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="My AI Pro"
              className="size-9 rounded-xl object-cover border border-white/10"
            />
            <div>
              <span className="text-base font-bold tracking-tight text-white">My AI Pro</span>
              <p className="text-[11px] text-slate-400">Account Recovery</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate({ to: "/auth" })}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Sign In</span>
          </button>
        </div>

        {status === "checking" && (
          <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
            <Loader2 className="size-7 animate-spin text-blue-400" />
            <p className="text-sm font-medium text-slate-200">Verifying your reset link…</p>
            <p className="text-xs text-slate-400">Please wait a moment.</p>
          </div>
        )}

        {status === "ready" && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Set a new password</h1>
              <p className="mt-1 text-sm text-slate-400">
                {targetEmail
                  ? `Creating a new password for ${targetEmail}`
                  : "Enter and confirm your new password below."}
              </p>
            </div>

            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  New Password
                </label>
                <div className="relative rounded-xl border border-slate-800 bg-[#060c1d] focus-within:border-blue-500 transition">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setErrorMessage(null);
                    }}
                    placeholder="At least 6 characters"
                    className="w-full bg-transparent pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition cursor-pointer"
                    title={showNewPassword ? "Hide password" : "Show password"}
                  >
                    {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative rounded-xl border border-slate-800 bg-[#060c1d] focus-within:border-blue-500 transition">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setErrorMessage(null);
                    }}
                    placeholder="Re-enter your new password"
                    className="w-full bg-transparent pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition cursor-pointer"
                    title={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200"
                >
                  <AlertCircle className="size-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 py-3 px-4 text-sm font-semibold text-white transition disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Updating Password…</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="size-4" />
                    <span>Reset Password</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {(status === "invalid" || status === "request") && (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                {status === "invalid" ? "Reset link expired or invalid" : "Reset your password"}
              </h1>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                {status === "invalid"
                  ? errorMessage || "This link cannot be used. Request a fresh password reset link below."
                  : "Enter your account email and we will send a password reset link that opens directly here."}
              </p>
            </div>

            {status === "invalid" && errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-200"
              >
                <AlertCircle className="size-4 shrink-0 mt-0.5 text-amber-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleRequestNewLink} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative rounded-xl border border-slate-800 bg-[#060c1d] focus-within:border-blue-500 transition">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-transparent pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={resending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 py-2.5 px-4 text-sm font-semibold text-white transition disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {resending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Sending Reset Link…</span>
                  </>
                ) : (
                  <span>Send New Reset Link</span>
                )}
              </button>
            </form>
          </div>
        )}

        {status === "success" && (
          <div className="py-4 space-y-5 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <CheckCircle2 className="size-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-white">Password updated</h1>
              <p className="text-xs text-slate-400 leading-relaxed">
                Your new password is saved{targetEmail ? ` for ${targetEmail}` : ""}. Return to sign in and enter your email and new password to receive your 6-digit OTP.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ to: "/auth" })}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 py-3 px-4 text-sm font-semibold text-white transition cursor-pointer whitespace-nowrap"
            >
              <span>Continue to Sign In</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
