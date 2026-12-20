import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { normalizeEmailKey } from "@/lib/user-session";
import { withBasePath } from "@/lib/base-path";
import { sendPasswordResetFirebase } from "@/lib/firebase";
import { formatFirebaseAuthError } from "@/components/firebase-otp-signin";
import { OtpVerification } from "@/components/otp-verification";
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

type ResetStatus = "request" | "otp" | "firebase_sent" | "ready" | "success";

function ResetPasswordPage() {
  const navigate = useNavigate();

  const [status, setStatus] = useState<ResetStatus>("request");
  const [targetEmail, setTargetEmail] = useState("");
  const [otpToken, setOtpToken] = useState<string | null>(null);
  const [resetSessionToken, setResetSessionToken] = useState<string | null>(null);
  const [otpCountdown, setOtpCountdown] = useState(45);
  const [otpNotice, setOtpNotice] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const paramEmail = normalizeEmailKey(params.get("email") || "");
    if (paramEmail) setTargetEmail(paramEmail);
  }, []);

  useEffect(() => {
    if (status !== "otp" || otpCountdown <= 0) return;
    const timer = setInterval(() => {
      setOtpCountdown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [status, otpCountdown]);

  async function requestResetOtp(emailInput: string) {
    const clean = normalizeEmailKey(emailInput);
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setSendingOtp(true);
    setErrorMessage(null);
    setOtpError(null);
    try {
      const res = await fetch(withBasePath("/api/auth/password-reset"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", email: clean }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.needsEmailSetup && data.canUseFirebaseResetEmail) {
        try {
          await sendPasswordResetFirebase(clean);
          setTargetEmail(clean);
          setOtpNotice(
            `A password reset email was sent to ${clean} via Firebase Auth. Open your email inbox and click the reset link.`,
          );
          setStatus("firebase_sent");
          toast.success(`Password reset email sent to ${clean}`);
        } catch (fbErr: any) {
          const msg = formatFirebaseAuthError(
            fbErr,
            "Could not send password reset email via Firebase Auth.",
          );
          setErrorMessage(msg);
          toast.error(msg);
        }
        return;
      }

      if (!res.ok || !data.success) {
        const msg =
          data.error ||
          "Could not send password reset OTP email. Check server email settings.";
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      setTargetEmail(clean);
      setOtpToken(data.otpToken || null);
      setOtpCountdown(45);
      setOtpNotice(
        `A 6-digit password reset OTP was sent to ${clean}. Enter it below to continue.`,
      );
      setStatus("otp");
      toast.success(`6-digit reset OTP sent to ${clean}`);
    } catch (err: any) {
      const msg = err?.message || "Could not send password reset OTP.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleVerifyResetOtp(code: string) {
    setVerifyingOtp(true);
    setOtpError(null);
    try {
      const res = await fetch(withBasePath("/api/auth/password-reset"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          email: targetEmail,
          code,
          otpToken,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.valid) {
        const msg = data.error || "Invalid or expired 6-digit OTP.";
        setOtpError(msg);
        toast.error(msg);
        return;
      }
      setResetSessionToken(data.resetSessionToken || null);
      setStatus("ready");
      toast.success("OTP verified. Enter your new password.");
    } catch (err: any) {
      const msg = err?.message || "Failed to verify OTP.";
      setOtpError(msg);
      toast.error(msg);
    } finally {
      setVerifyingOtp(false);
    }
  }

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
      const res = await fetch(withBasePath("/api/auth/password-reset"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "confirm",
          email: targetEmail,
          resetSessionToken,
          newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Could not update password.");
      }

      setStatus("success");
      toast.success("Your password has been reset. You can now sign in.");
    } catch (err: any) {
      const msg = err?.message || "Failed to reset password.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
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
              src={withBasePath("/logo.png")}
              alt="MyGen"
              className="size-9 rounded-xl object-cover border border-white/10"
            />
            <div>
              <span className="text-base font-bold tracking-tight text-white">MyGen</span>
              <p className="text-[11px] text-slate-400">OTP Password Recovery</p>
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

        {status === "request" && (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">Reset your password</h1>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                Enter your account email to receive a 6-digit OTP verification code directly in your inbox.
              </p>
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

            <form
              onSubmit={(e) => {
                e.preventDefault();
                requestResetOtp(targetEmail);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative rounded-xl border border-slate-800 bg-[#060c1d] focus-within:border-blue-500 transition">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={targetEmail}
                    onChange={(e) => setTargetEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-transparent pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={sendingOtp}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 py-2.5 px-4 text-sm font-semibold text-white transition disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {sendingOtp ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Sending 6-Digit OTP…</span>
                  </>
                ) : (
                  <span>Send 6-Digit OTP</span>
                )}
              </button>
            </form>
          </div>
        )}

        {status === "otp" && (
          <OtpVerification
            target={targetEmail}
            verifying={verifyingOtp}
            resendLoading={sendingOtp}
            countdown={otpCountdown}
            notice={otpNotice}
            serverError={otpError}
            onClearServerError={() => setOtpError(null)}
            onVerify={(code) => handleVerifyResetOtp(code)}
            onResend={() => requestResetOtp(targetEmail)}
            onBack={() => setStatus("request")}
          />
        )}

        {status === "firebase_sent" && (
          <div className="py-2 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-3 text-xs text-emerald-200 leading-relaxed">
              <CheckCircle2 className="size-4 text-emerald-400 shrink-0 mt-0.5" />
              <p>
                {otpNotice ||
                  `We sent a password reset link to ${targetEmail}. Open your email inbox and click the link to set a new password.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ to: "/auth" })}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 py-2.5 px-4 text-sm font-semibold text-white transition cursor-pointer"
            >
              <span>Back to Sign In</span>
            </button>
          </div>
        )}

        {status === "ready" && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Set a new password</h1>
              <p className="mt-1 text-sm text-slate-400">
                Creating a new password for {targetEmail}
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

        {status === "success" && (
          <div className="py-4 space-y-5 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <CheckCircle2 className="size-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-white">Password updated</h1>
              <p className="text-xs text-slate-400 leading-relaxed">
                Your new password is saved for {targetEmail}. Return to sign in and enter your email and new password to receive your 6-digit OTP.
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
