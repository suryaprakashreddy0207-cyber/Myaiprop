import { useEffect, useRef, useState } from "react";
import {
  auth,
  reloadCurrentFirebaseUser,
  resolvedFirebaseConfig,
  sendFirebaseEmailLink,
  sendPasswordResetFirebase,
  sendVerificationEmailToCurrentUser,
  signInWithAppleFirebase,
  signInWithEmailFirebase,
  signInWithGoogleFirebase,
  signUpWithEmailFirebase,
} from "@/lib/firebase";
import { signInWithCustomToken } from "firebase/auth";
import {
  getLastRememberedAccount,
  getRegisteredAccounts,
  normalizeEmailKey,
  type RememberedAccount,
} from "@/lib/user-session";
import { withBasePath } from "@/lib/base-path";
import { OtpVerification } from "@/components/otp-verification";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";

export interface AuthenticatedUserPayload {
  email: string;
  displayName: string;
  photoURL?: string | null;
  firebaseUid?: string;
  password?: string;
  modeHint?: "signin" | "signup" | "google" | "apple";
  otpVerified: boolean;
}

export interface FirebaseOtpSignInProps {
  onAuthenticated: (payload: AuthenticatedUserPayload) => Promise<void> | void;
  onPendingOtpChange?: (pending: boolean) => void;
  onSubmittingAuthChange?: (submitting: boolean) => void;
  onViewModeChange?: (mode: "quick" | "credentials" | "otp") => void;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  promise.catch(() => {});
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Auth request timeout")), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export function formatFirebaseAuthError(err: any, fallback: string): string {
  const code = err?.code || "";
  if (code === "auth/unauthorized-domain") {
    return "This domain is not yet authorized in Firebase Console → Authentication → Settings → Authorized domains.";
  }
  if (code === "auth/operation-not-allowed") {
    return "Enable this sign-in provider in Firebase Console → Authentication → Sign-in method (Apple Sign-In also requires an Apple Developer Services ID).";
  }
  if (code === "auth/popup-blocked") {
    return "Popup was blocked by the browser. Allow popups for this site or try again.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many attempts right now. Please wait a minute and try again.";
  }
  if (code === "auth/network-request-failed") {
    return "Network error contacting Firebase Auth. Please check your connection and retry.";
  }
  if (code === "auth/email-already-in-use") {
    return "An account already exists with this email. Switch to Sign In to log in.";
  }
  if (code === "auth/invalid-credential" || code === "auth/wrong-password") {
    return "Incorrect email or password. Please check your credentials or reset your password.";
  }
  if (code === "auth/weak-password") {
    return "Password is too weak. Please use at least 6 characters.";
  }
  if (code === "auth/invalid-email") {
    return "Please enter a valid email address.";
  }
  return err?.message || fallback;
}

function GoogleIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function AppleIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

function getAvatarInitials(account: RememberedAccount): string {
  const source = (account.displayName || account.email.split("@")[0] || "U").trim();
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0] || ""}${words[1][0] || ""}`.toUpperCase();
  }
  const alnum = source.replace(/[^a-zA-Z0-9]/g, "");
  return (alnum.slice(0, 2) || "MY").toUpperCase();
}

export function FirebaseOtpSignIn({
  onAuthenticated,
  onPendingOtpChange,
  onSubmittingAuthChange,
  onViewModeChange,
}: FirebaseOtpSignInProps) {
  // High-level screen: "quick" (3-pill quick login) | "credentials" (email/password)
  const [viewMode, setViewMode] = useState<"quick" | "credentials">("quick");
  const [rememberedAccount, setRememberedAccount] = useState<RememberedAccount | null>(null);
  const [quickAccountLoading, setQuickAccountLoading] = useState(false);

  // Mode: "signin" | "signup"
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");

  // Step: "credentials" | "otp" | "firebase_verify"
  const [step, setStep] = useState<"credentials" | "otp" | "firebase_verify">("credentials");

  // Form inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // OTP inputs & delivery state
  const [otpSentNotice, setOtpSentNotice] = useState<string | null>(null);
  const [otpCountdown, setOtpCountdown] = useState<number>(45);
  const [resendLoading, setResendLoading] = useState(false);
  const [otpToken, setOtpToken] = useState<string | null>(null);
  const [otpServerError, setOtpServerError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [needsEmailSetup, setNeedsEmailSetup] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const [transportStatus, setTransportStatus] = useState<{
    emailTransportConfigured: boolean;
    firebaseAdminConfigured: boolean;
  } | null>(null);

  // Google & Apple OAuth state
  const [googleLoading, setGoogleLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);

  // Loading & Forgot Password (6-digit OTP) modal state
  const [loading, setLoading] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<"email" | "otp" | "new_password">("email");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtpToken, setForgotOtpToken] = useState<string | null>(null);
  const [forgotResetSessionToken, setForgotResetSessionToken] = useState<string | null>(null);
  const [forgotOtpNotice, setForgotOtpNotice] = useState<string | null>(null);
  const [forgotOtpError, setForgotOtpError] = useState<string | null>(null);
  const [forgotOtpCountdown, setForgotOtpCountdown] = useState(45);
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [firebaseResetSentNotice, setFirebaseResetSentNotice] = useState<string | null>(null);

  const pendingCredentialsRef = useRef<{
    email: string;
    password: string;
    fullName?: string;
    mode: "signin" | "signup";
  }>({ email: "", password: "", mode: "signin" });

  // Countdown timer for resending OTP
  useEffect(() => {
    if (step !== "otp" || otpCountdown <= 0) return;
    const timer = setInterval(() => {
      setOtpCountdown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, otpCountdown]);

  useEffect(() => {
    if (!forgotModalOpen || forgotStep !== "otp" || forgotOtpCountdown <= 0) return;
    const timer = setInterval(() => {
      setForgotOtpCountdown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [forgotModalOpen, forgotStep, forgotOtpCountdown]);

  // Load remembered account for quick 1-tap login + landing page email prefill
  useEffect(() => {
    setRememberedAccount(getLastRememberedAccount());
    try {
      const prefill = sessionStorage.getItem("myaipro_prefill_email");
      if (prefill && prefill.includes("@")) {
        setEmail(prefill);
        setViewMode("credentials");
        sessionStorage.removeItem("myaipro_prefill_email");
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Notify parent layout about active view state
  useEffect(() => {
    if (step === "otp" || step === "firebase_verify") {
      onViewModeChange?.("otp");
    } else {
      onViewModeChange?.(viewMode);
    }
  }, [viewMode, step, onViewModeChange]);

  // Load server email OTP readiness
  useEffect(() => {
    if (viewMode !== "credentials" || step !== "credentials") return;
    fetch(withBasePath("/api/otp"))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setTransportStatus(data);
      })
      .catch(() => {});
  }, [viewMode, step]);

  async function handleContinueWithRememberedAccount() {
    if (!rememberedAccount) return;
    setQuickAccountLoading(true);
    setFormError(null);
    onSubmittingAuthChange?.(true);
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("myaipro_user_logged_out");
      }

      const activeFb = auth.currentUser;
      const matchesActive =
        activeFb &&
        (activeFb.uid === rememberedAccount.uid ||
          (activeFb.email &&
            normalizeEmailKey(activeFb.email) === normalizeEmailKey(rememberedAccount.email)));

      if (matchesActive && activeFb) {
        await onAuthenticated({
          email: activeFb.email || rememberedAccount.email,
          displayName: activeFb.displayName || rememberedAccount.displayName,
          photoURL: activeFb.photoURL ?? rememberedAccount.photoURL,
          firebaseUid: activeFb.uid,
          modeHint:
            rememberedAccount.provider === "google"
              ? "google"
              : rememberedAccount.provider === "apple"
                ? "apple"
                : "signin",
          otpVerified: true,
        });
        return;
      }

      const savedRecord = getRegisteredAccounts()[normalizeEmailKey(rememberedAccount.email)];
      if (rememberedAccount.provider === "email" && savedRecord?.password) {
        try {
          const cred = await withTimeout(
            signInWithEmailFirebase(rememberedAccount.email, savedRecord.password),
            3500,
          );
          await onAuthenticated({
            email: cred.user.email || rememberedAccount.email,
            displayName: cred.user.displayName || rememberedAccount.displayName,
            photoURL: cred.user.photoURL ?? rememberedAccount.photoURL,
            firebaseUid: cred.user.uid,
            password: savedRecord.password,
            modeHint: "signin",
            otpVerified: true,
          });
          return;
        } catch {
          // Fall through cleanly to session resume
        }
      }

      await onAuthenticated({
        email: rememberedAccount.email,
        displayName: rememberedAccount.displayName,
        photoURL: rememberedAccount.photoURL,
        firebaseUid: rememberedAccount.uid,
        password: savedRecord?.password,
        modeHint:
          rememberedAccount.provider === "google"
            ? "google"
            : rememberedAccount.provider === "apple"
              ? "apple"
              : "signin",
        otpVerified: true,
      });
    } catch (err: any) {
      const msg = formatFirebaseAuthError(err, "Could not continue with remembered account.");
      setFormError(msg);
      toast.error(msg);
    } finally {
      setQuickAccountLoading(false);
      onSubmittingAuthChange?.(false);
    }
  }

  async function handleContinueWithGoogle() {
    setGoogleLoading(true);
    setFormError(null);
    onSubmittingAuthChange?.(true);
    try {
      const { user, redirected } = await signInWithGoogleFirebase({ allowRedirect: true });
      if (redirected || !user) return;
      const userEmail = user.email || `${user.uid}@gmail.com`;
      await onAuthenticated({
        email: userEmail,
        displayName: user.displayName || userEmail.split("@")[0],
        photoURL: user.photoURL,
        firebaseUid: user.uid,
        modeHint: "google",
        otpVerified: Boolean(user.emailVerified),
      });
      return;
    } catch (fbErr: any) {
      const code = fbErr?.code || "";
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        setGoogleLoading(false);
        onSubmittingAuthChange?.(false);
        toast.info("Google sign-in was cancelled.");
        return;
      }

      const clientId =
        (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID ||
        resolvedFirebaseConfig.oAuthClientId;

      if (clientId && typeof window !== "undefined") {
        try {
          await new Promise<void>((resolve, reject) => {
            if ((window as any).google?.accounts?.oauth2) {
              resolve();
              return;
            }
            const script = document.createElement("script");
            script.src = "https://accounts.google.com/gsi/client";
            script.async = true;
            script.defer = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Could not load Google Sign-In"));
            document.head.appendChild(script);
          });

          const tokenResp = await new Promise<any>((resolve, reject) => {
            const client = (window as any).google.accounts.oauth2.initTokenClient({
              client_id: clientId,
              scope: "openid email profile",
              callback: (resp: any) => {
                if (resp?.access_token) resolve(resp);
                else
                  reject(
                    new Error(resp?.error_description || resp?.error || "Google auth failed"),
                  );
              },
              error_callback: (err: any) => {
                reject(new Error(err?.message || "Google popup closed or blocked"));
              },
            });
            client.requestAccessToken({ prompt: "select_account" });
          });

          const uRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${tokenResp.access_token}` },
          });
          if (uRes.ok) {
            const uData = await uRes.json();
            await onAuthenticated({
              email: uData.email || `google_${uData.sub}@gmail.com`,
              displayName: uData.name || uData.email?.split("@")[0] || "Google User",
              photoURL: uData.picture || null,
              firebaseUid: uData.sub ? `google_${uData.sub}` : undefined,
              modeHint: "google",
              otpVerified: true,
            });
            return;
          }
        } catch (gisErr: any) {
          toast.error(
            gisErr?.message ||
              fbErr?.message ||
              "Could not sign in with Google. Ensure popups are allowed.",
          );
          setGoogleLoading(false);
          onSubmittingAuthChange?.(false);
          return;
        }
      }

      const errText = formatFirebaseAuthError(
        fbErr,
        "Google sign-in requires Google provider enabled in Firebase Authentication.",
      );
      setFormError(errText);
      toast.error(errText);
    } finally {
      setGoogleLoading(false);
      onSubmittingAuthChange?.(false);
    }
  }

  async function handleContinueWithApple() {
    setAppleLoading(true);
    setFormError(null);
    onSubmittingAuthChange?.(true);
    try {
      const { user, redirected } = await signInWithAppleFirebase({ allowRedirect: true });
      if (redirected || !user) return;
      const userEmail = user.email || `${user.uid}@privaterelay.appleid.com`;
      await onAuthenticated({
        email: userEmail,
        displayName: user.displayName || userEmail.split("@")[0],
        photoURL: user.photoURL,
        firebaseUid: user.uid,
        modeHint: "apple",
        otpVerified: Boolean(user.emailVerified ?? true),
      });
      return;
    } catch (fbErr: any) {
      const code = fbErr?.code || "";
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        toast.info("Apple sign-in was cancelled.");
        return;
      }
      const errText = formatFirebaseAuthError(
        fbErr,
        "Apple sign-in requires Apple provider enabled in Firebase Console → Authentication → Sign-in method.",
      );
      setFormError(errText);
      toast.error(errText);
    } finally {
      setAppleLoading(false);
      onSubmittingAuthChange?.(false);
    }
  }

  async function triggerFirebaseInboxVerification(
    cleanEmail: string,
    targetPassword: string,
  ): Promise<"verified_signin" | "email_sent" | "error"> {
    const targetName =
      pendingCredentialsRef.current.fullName || fullName.trim() || cleanEmail.split("@")[0];
    const modeHint = pendingCredentialsRef.current.mode;

    try {
      let cred;
      if (modeHint === "signup") {
        try {
          cred = await withTimeout(
            signUpWithEmailFirebase({
              email: cleanEmail,
              password: targetPassword,
              displayName: targetName,
              sendVerificationEmail: true,
            }),
            8000,
          );
        } catch (signupErr: any) {
          if (signupErr?.code === "auth/email-already-in-use") {
            cred = await withTimeout(signInWithEmailFirebase(cleanEmail, targetPassword), 8000);
          } else {
            throw signupErr;
          }
        }
      } else {
        try {
          cred = await withTimeout(signInWithEmailFirebase(cleanEmail, targetPassword), 8000);
        } catch (signInErr: any) {
          if (signInErr?.code === "auth/user-not-found") {
            cred = await withTimeout(
              signUpWithEmailFirebase({
                email: cleanEmail,
                password: targetPassword,
                displayName: targetName,
                sendVerificationEmail: true,
              }),
              8000,
            );
          } else {
            throw signInErr;
          }
        }
      }

      if (cred.user.emailVerified) {
        await onAuthenticated({
          email: cred.user.email || cleanEmail,
          displayName: cred.user.displayName || targetName,
          photoURL: cred.user.photoURL,
          firebaseUid: cred.user.uid,
          password: rememberMe ? targetPassword : undefined,
          modeHint,
          otpVerified: true,
        });
        return "verified_signin";
      }

      if (modeHint === "signin") {
        await sendVerificationEmailToCurrentUser().catch(() => false);
      }

      setOtpSentNotice(
        `A verification email has been sent to ${cleanEmail}. Open your inbox and verify your email, then click "I Verified My Email — Continue".`,
      );
      setOtpCountdown(45);
      toast.success(`Verification email sent to ${cleanEmail}. Check your inbox.`);
      return "email_sent";
    } catch (fbErr: any) {
      const code = fbErr?.code || "";
      if (code === "auth/operation-not-allowed") {
        try {
          await withTimeout(sendFirebaseEmailLink(cleanEmail), 8000);
          setOtpSentNotice(
            `A sign-in verification link has been sent to ${cleanEmail}. Open your inbox to complete verification.`,
          );
          toast.success(`Verification email sent to ${cleanEmail}. Check your inbox.`);
          return "email_sent";
        } catch {
          // fall through
        }
      }
      const friendly = formatFirebaseAuthError(
        fbErr,
        "Could not send Firebase verification email. Check your credentials and try again.",
      );
      setFormError(friendly);
      setOtpServerError(friendly);
      toast.error(friendly);
      return "error";
    }
  }

  /**
   * Send or resend 6-digit email OTP strictly via server handler (falls back to Firebase email verification if SMTP not configured)
   */
  async function triggerSendOtp(
    targetEmail: string,
    targetPassword: string,
    action: "send" | "resend" = "send",
  ): Promise<"otp_sent" | "firebase_sent" | "verified_signin" | false> {
    const cleanEmail = normalizeEmailKey(targetEmail);
    onPendingOtpChange?.(true);
    setOtpServerError(null);
    setNeedsEmailSetup(false);
    try {
      const res = await fetch(withBasePath("/api/otp"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          email: cleanEmail,
          password: targetPassword,
          displayName: pendingCredentialsRef.current.fullName,
          mode: pendingCredentialsRef.current.mode,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOtpCountdown(45);
        setOtpToken(data.otpToken || null);
        const noticeText =
          data.message ||
          `A 6-digit verification PIN has been sent to ${cleanEmail}. Check your inbox.`;
        setOtpSentNotice(noticeText);
        toast.success(`6-digit verification PIN sent to ${cleanEmail}. Check your email inbox.`);
        return "otp_sent";
      }

      if (data.needsEmailSetup && data.canUseFirebaseVerification) {
        const fbOutcome = await triggerFirebaseInboxVerification(cleanEmail, targetPassword);
        if (fbOutcome === "verified_signin") return "verified_signin";
        if (fbOutcome === "email_sent") return "firebase_sent";
        onPendingOtpChange?.(false);
        return false;
      }

      const errMsg = data.error || "Failed to send verification OTP to your email.";
      setNeedsEmailSetup(Boolean(data.needsEmailSetup));
      if (action === "resend") {
        setOtpServerError(errMsg);
      } else {
        setFormError(errMsg);
        onPendingOtpChange?.(false);
      }
      toast.error(errMsg);
      return false;
    } catch {
      const msg = "Could not connect to OTP service. Please try again.";
      setFormError(msg);
      onPendingOtpChange?.(false);
      toast.error(msg);
      return false;
    }
  }

  /**
   * Step 1 Submit: Validate Email & Password -> issue 6-digit OTP -> move to Step 2
   */
  async function handleCredentialsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setNeedsEmailSetup(false);

    const cleanEmail = normalizeEmailKey(email);
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const msg = "Please enter a valid email address (e.g. name@gmail.com).";
      setFormError(msg);
      toast.error(msg);
      return;
    }
    if (!password || password.length < 6) {
      const msg = "Please enter a password of at least 6 characters.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    pendingCredentialsRef.current = {
      email: cleanEmail,
      password,
      fullName: fullName.trim() || cleanEmail.split("@")[0],
      mode: authMode,
    };

    setLoading(true);
    const outcome = await triggerSendOtp(cleanEmail, password, "send");
    setLoading(false);

    if (outcome === "otp_sent") {
      setOtpServerError(null);
      setStep("otp");
    } else if (outcome === "firebase_sent") {
      setOtpServerError(null);
      setStep("firebase_verify");
    }
  }

  async function handleCheckFirebaseEmailVerified() {
    setCheckingVerification(true);
    setOtpServerError(null);
    try {
      const reloaded = await reloadCurrentFirebaseUser();
      const cleanEmail = normalizeEmailKey(pendingCredentialsRef.current.email || email);
      const targetPassword = pendingCredentialsRef.current.password || password;
      const targetName =
        pendingCredentialsRef.current.fullName || fullName.trim() || cleanEmail.split("@")[0];

      if (reloaded?.emailVerified) {
        toast.success("Email verified! Signing in…");
        await onAuthenticated({
          email: reloaded.email || cleanEmail,
          displayName: reloaded.displayName || targetName,
          photoURL: reloaded.photoURL,
          firebaseUid: reloaded.uid,
          password: rememberMe ? targetPassword : undefined,
          modeHint: pendingCredentialsRef.current.mode,
          otpVerified: true,
        });
        return;
      }

      const msg = "Your email is not verified yet. Open the Firebase verification email in your inbox and click the verification link first.";
      setOtpServerError(msg);
      toast.info(msg);
    } catch (err: any) {
      const msg = formatFirebaseAuthError(err, "Could not verify email status yet.");
      setOtpServerError(msg);
      toast.error(msg);
    } finally {
      setCheckingVerification(false);
    }
  }

  /**
   * Step 2 Verify: Validate 6-digit PIN on server -> sign in to Firebase Auth -> notify parent
   */
  async function verifyOtpCode(fullCode: string) {
    if (!fullCode || fullCode.length !== 6 || !/^[0-9]{6}$/.test(fullCode)) {
      setOtpServerError("Please enter all 6 digits of your OTP.");
      toast.error("Please enter all 6 digits of your OTP.");
      return;
    }

    setVerifyingOtp(true);
    setOtpServerError(null);
    onSubmittingAuthChange?.(true);

    const cleanEmail = normalizeEmailKey(pendingCredentialsRef.current.email || email);
    const targetPassword = pendingCredentialsRef.current.password || password;
    const targetName =
      pendingCredentialsRef.current.fullName || fullName.trim() || cleanEmail.split("@")[0];
    const modeHint = pendingCredentialsRef.current.mode;

    try {
      const res = await fetch(withBasePath("/api/otp"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          email: cleanEmail,
          password: targetPassword,
          displayName: targetName,
          code: fullCode,
          otpToken,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        const errMsg = data.error || "Invalid OTP code. Please check your email and try again.";
        setOtpServerError(errMsg);
        toast.error(errMsg);
        setVerifyingOtp(false);
        onSubmittingAuthChange?.(false);
        return;
      }

      let firebaseUid: string | undefined = data.uid || undefined;
      let fbDisplayName = targetName;
      let fbPhotoUrl: string | null = null;

      // Authenticate into Firebase Auth:
      // 1) Prefer server-minted Custom Token (`{ otpVerified: true }`) when Admin SDK is configured
      if (data.customToken) {
        try {
          if (typeof window !== "undefined") {
            localStorage.removeItem("myaipro_user_logged_out");
          }
          const cred = await withTimeout(signInWithCustomToken(auth, data.customToken), 6000);
          firebaseUid = cred.user.uid;
          fbDisplayName = cred.user.displayName || fbDisplayName;
          fbPhotoUrl = cred.user.photoURL || null;
        } catch (err) {
          console.warn("Firebase custom token sign-in notice:", err);
        }
      } else if (targetPassword) {
        // 2) Client Firebase Auth Email/Password authentication using configured env/config
        try {
          if (modeHint === "signup") {
            try {
              const cred = await withTimeout(
                signUpWithEmailFirebase({
                  email: cleanEmail,
                  password: targetPassword,
                  displayName: targetName,
                }),
                6000,
              );
              firebaseUid = cred.user.uid;
              fbDisplayName = cred.user.displayName || targetName;
              fbPhotoUrl = cred.user.photoURL || null;
            } catch (signupErr: any) {
              if (signupErr?.code === "auth/email-already-in-use") {
                const cred = await withTimeout(
                  signInWithEmailFirebase(cleanEmail, targetPassword),
                  6000,
                );
                firebaseUid = cred.user.uid;
                fbDisplayName = cred.user.displayName || fbDisplayName;
                fbPhotoUrl = cred.user.photoURL || null;
              } else {
                throw signupErr;
              }
            }
          } else {
            try {
              const cred = await withTimeout(
                signInWithEmailFirebase(cleanEmail, targetPassword),
                6000,
              );
              firebaseUid = cred.user.uid;
              fbDisplayName = cred.user.displayName || fbDisplayName;
              fbPhotoUrl = cred.user.photoURL || null;
            } catch (signInErr: any) {
              if (signInErr?.code === "auth/user-not-found") {
                const cred = await withTimeout(
                  signUpWithEmailFirebase({
                    email: cleanEmail,
                    password: targetPassword,
                    displayName: targetName,
                  }),
                  6000,
                );
                firebaseUid = cred.user.uid;
                fbDisplayName = cred.user.displayName || targetName;
                fbPhotoUrl = cred.user.photoURL || null;
              } else {
                throw signInErr;
              }
            }
          }
        } catch (fbClientErr: any) {
          const code = fbClientErr?.code || "";
          if (
            code === "auth/invalid-credential" ||
            code === "auth/wrong-password" ||
            code === "auth/weak-password"
          ) {
            const friendly = formatFirebaseAuthError(
              fbClientErr,
              "Authentication failed. Please verify your email and password.",
            );
            setOtpServerError(friendly);
            toast.error(friendly);
            setVerifyingOtp(false);
            onSubmittingAuthChange?.(false);
            return;
          }
          // Non-fatal if Email/Password sign-in provider isn't toggled on in Firebase Console
          console.warn(
            "Firebase Auth client email/password notice:",
            code || fbClientErr?.message,
          );
        }
      }

      toast.success("6-digit PIN verified! Signing in…");
      await onAuthenticated({
        email: cleanEmail,
        displayName: fbDisplayName,
        photoURL: fbPhotoUrl,
        firebaseUid,
        password: rememberMe ? targetPassword : undefined,
        modeHint,
        otpVerified: true,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to verify OTP.";
      setOtpServerError(msg);
      toast.error(msg);
      setVerifyingOtp(false);
      onSubmittingAuthChange?.(false);
    }
  }

  function openForgotPasswordModal() {
    setForgotEmail(email);
    setForgotStep("email");
    setForgotOtpToken(null);
    setForgotResetSessionToken(null);
    setForgotOtpNotice(null);
    setForgotOtpError(null);
    setForgotError(null);
    setFirebaseResetSentNotice(null);
    setForgotNewPassword("");
    setForgotConfirmPassword("");
    setForgotModalOpen(true);
  }

  async function handleFirebasePasswordResetFallback() {
    const clean = normalizeEmailKey(forgotEmail || email);
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      const msg = "Please enter a valid email address first.";
      setForgotError(msg);
      toast.error(msg);
      return;
    }
    setForgotLoading(true);
    setForgotError(null);
    setFirebaseResetSentNotice(null);
    try {
      await withTimeout(sendPasswordResetFirebase(clean), 8000);
      setFirebaseResetSentNotice(
        `Password reset email sent to ${clean} via Firebase Auth. Open it to set a new password.`,
      );
      toast.success(`Password reset email sent to ${clean}!`);
    } catch (err: any) {
      const msg = formatFirebaseAuthError(err, "Could not send Firebase password reset email.");
      setForgotError(msg);
      toast.error(msg);
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleForgotSendOtp(targetEmailOverride?: string) {
    const clean = normalizeEmailKey(targetEmailOverride ?? (forgotEmail || email));
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      const msg = "Please enter a valid email address.";
      setForgotError(msg);
      toast.error(msg);
      return;
    }

    setForgotLoading(true);
    setForgotError(null);
    setForgotOtpError(null);
    setFirebaseResetSentNotice(null);
    try {
      const serverRes = await fetch(withBasePath("/api/auth/password-reset"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request",
          email: clean,
        }),
      });
      const serverData = await serverRes.json().catch(() => ({}));

      if (serverData.needsEmailSetup && serverData.canUseFirebaseResetEmail) {
        try {
          await withTimeout(sendPasswordResetFirebase(clean), 8000);
          setForgotEmail(clean);
          setFirebaseResetSentNotice(
            `A password reset email has been sent to ${clean} via Firebase Auth. Open your inbox to reset your password.`,
          );
          toast.success(`Password reset email sent to ${clean}!`);
        } catch (fbErr: any) {
          const msg = formatFirebaseAuthError(fbErr, "Could not send Firebase password reset email.");
          setForgotError(msg);
          toast.error(msg);
        }
        return;
      }

      if (!serverRes.ok || !serverData.success) {
        const msg =
          serverData.error ||
          "Could not send 6-digit password reset OTP email. Check server email settings.";
        setForgotError(msg);
        if (serverData.needsEmailSetup) {
          setNeedsEmailSetup(true);
        }
        toast.error(msg);
        return;
      }

      setForgotEmail(clean);
      setForgotOtpToken(serverData.otpToken || null);
      setForgotOtpCountdown(45);
      setForgotOtpNotice(
        serverData.message ||
          `A 6-digit password reset OTP was sent to ${clean}. Enter it below to set your new password.`,
      );
      setForgotStep("otp");
      toast.success(`6-digit reset OTP sent to ${clean}. Check your email inbox.`);
    } catch (err: any) {
      const msg = err?.message || "Could not send password reset OTP.";
      setForgotError(msg);
      toast.error(msg);
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleForgotVerifyOtp(code: string) {
    const clean = normalizeEmailKey(forgotEmail || email);
    setForgotLoading(true);
    setForgotOtpError(null);
    try {
      const res = await fetch(withBasePath("/api/auth/password-reset"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          email: clean,
          code,
          otpToken: forgotOtpToken,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.valid) {
        const msg = data.error || "Incorrect 6-digit OTP. Please try again.";
        setForgotOtpError(msg);
        toast.error(msg);
        return;
      }

      setForgotResetSessionToken(data.resetSessionToken || null);
      setForgotStep("new_password");
      toast.success("OTP verified! Enter your new password.");
    } catch (err: any) {
      const msg = err?.message || "Failed to verify OTP.";
      setForgotOtpError(msg);
      toast.error(msg);
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleForgotConfirmPassword(e: React.FormEvent) {
    e.preventDefault();
    setForgotError(null);

    if (forgotNewPassword.length < 6) {
      const msg = "Password must be at least 6 characters long.";
      setForgotError(msg);
      toast.error(msg);
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      const msg = "Passwords do not match. Please re-enter both fields.";
      setForgotError(msg);
      toast.error(msg);
      return;
    }

    const clean = normalizeEmailKey(forgotEmail || email);
    setForgotLoading(true);
    try {
      const res = await fetch(withBasePath("/api/auth/password-reset"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "confirm",
          email: clean,
          resetSessionToken: forgotResetSessionToken,
          newPassword: forgotNewPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Could not update password.");
      }

      setEmail(clean);
      setPassword(forgotNewPassword);
      setForgotModalOpen(false);
      toast.success("Password updated! Click 'Login & Send 6-Digit PIN' to sign in.");
    } catch (err: any) {
      const msg = err?.message || "Failed to update password.";
      setForgotError(msg);
      toast.error(msg);
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <>
      {step === "credentials" && viewMode === "quick" && (
        <div className="w-full space-y-3">
          {formError && (
            <div
              role="alert"
              className="mb-2 flex items-start gap-2 rounded-2xl border border-red-500/35 bg-red-500/15 px-4 py-3 text-xs text-red-200"
            >
              <AlertCircle className="size-4 shrink-0 mt-0.5 text-red-400" />
              <span>{formError}</span>
            </div>
          )}

          {rememberedAccount ? (
            <>
              {/* Pill 1: Solid white "Continue with this account" */}
              <button
                type="button"
                onClick={handleContinueWithRememberedAccount}
                disabled={quickAccountLoading || googleLoading || loading}
                className="flex w-full min-h-[58px] items-center gap-3.5 rounded-full bg-white hover:bg-neutral-200 active:scale-[0.99] px-5 py-2.5 text-left text-neutral-950 shadow-lg transition disabled:opacity-60 cursor-pointer"
              >
                <div className="relative size-9 shrink-0">
                  {rememberedAccount.photoURL ? (
                    <img
                      src={rememberedAccount.photoURL}
                      alt={rememberedAccount.displayName}
                      className="size-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex size-9 items-center justify-center rounded-full bg-[#9b59b6] text-xs font-semibold tracking-wide text-white">
                      {getAvatarInitials(rememberedAccount)}
                    </div>
                  )}
                  {rememberedAccount.provider === "google" && (
                    <span className="absolute -bottom-0.5 -right-0.5 flex size-[17px] items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/10">
                      <GoogleIcon className="size-2.5" />
                    </span>
                  )}
                  {rememberedAccount.provider === "apple" && (
                    <span className="absolute -bottom-0.5 -right-0.5 flex size-[17px] items-center justify-center rounded-full bg-neutral-900 text-white shadow-sm ring-1 ring-white/25">
                      <AppleIcon className="size-2.5" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-semibold leading-tight text-neutral-950 truncate">
                    Continue with this account
                  </div>
                  <div className="mt-0.5 text-[13px] font-normal leading-tight text-neutral-600 truncate">
                    {rememberedAccount.email}
                  </div>
                </div>

                {quickAccountLoading && (
                  <Loader2 className="size-4 shrink-0 animate-spin text-neutral-700" />
                )}
              </button>

              {/* Pill 2: Outlined dark "Continue with Google" */}
              <button
                type="button"
                onClick={handleContinueWithGoogle}
                disabled={quickAccountLoading || googleLoading || appleLoading || loading}
                className="flex w-full min-h-[54px] items-center justify-center gap-3 rounded-full border border-white/25 bg-black hover:bg-white/[0.08] active:scale-[0.99] px-5 text-[15px] font-semibold text-white transition disabled:opacity-50 cursor-pointer"
              >
                {googleLoading ? (
                  <Loader2 className="size-5 animate-spin text-white/80" />
                ) : (
                  <GoogleIcon className="size-5" />
                )}
                <span>Continue with Google</span>
              </button>

              {/* Pill 3: Outlined dark "Continue with Apple" */}
              <button
                type="button"
                onClick={handleContinueWithApple}
                disabled={quickAccountLoading || googleLoading || appleLoading || loading}
                className="flex w-full min-h-[54px] items-center justify-center gap-3 rounded-full border border-white/25 bg-black hover:bg-white/[0.08] active:scale-[0.99] px-5 text-[15px] font-semibold text-white transition disabled:opacity-50 cursor-pointer"
              >
                {appleLoading ? (
                  <Loader2 className="size-5 animate-spin text-white/80" />
                ) : (
                  <AppleIcon className="size-5 text-white" />
                )}
                <span>Continue with Apple</span>
              </button>

              {/* Pill 4: Outlined dark "Log in another way" */}
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  setViewMode("credentials");
                }}
                disabled={quickAccountLoading || googleLoading || appleLoading || loading}
                className="flex w-full min-h-[54px] items-center justify-center rounded-full border border-white/25 bg-black hover:bg-white/[0.08] active:scale-[0.99] px-5 text-[15px] font-semibold text-white transition disabled:opacity-50 cursor-pointer"
              >
                <span>Log in another way</span>
              </button>
            </>
          ) : (
            <>
              {/* First-time visitor: White primary Google pill + Apple pill + "Log in another way" */}
              <button
                type="button"
                onClick={handleContinueWithGoogle}
                disabled={googleLoading || appleLoading || loading}
                className="flex w-full min-h-[54px] items-center justify-center gap-3 rounded-full bg-white hover:bg-neutral-200 active:scale-[0.99] px-5 text-[15px] font-semibold text-neutral-950 shadow-lg transition disabled:opacity-50 cursor-pointer"
              >
                {googleLoading ? (
                  <Loader2 className="size-5 animate-spin text-neutral-700" />
                ) : (
                  <GoogleIcon className="size-5" />
                )}
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                onClick={handleContinueWithApple}
                disabled={googleLoading || appleLoading || loading}
                className="flex w-full min-h-[54px] items-center justify-center gap-3 rounded-full border border-white/25 bg-black hover:bg-white/[0.08] active:scale-[0.99] px-5 text-[15px] font-semibold text-white transition disabled:opacity-50 cursor-pointer"
              >
                {appleLoading ? (
                  <Loader2 className="size-5 animate-spin text-white/80" />
                ) : (
                  <AppleIcon className="size-5 text-white" />
                )}
                <span>Continue with Apple</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  setViewMode("credentials");
                }}
                disabled={googleLoading || appleLoading || loading}
                className="flex w-full min-h-[54px] items-center justify-center rounded-full border border-white/25 bg-black hover:bg-white/[0.08] active:scale-[0.99] px-5 text-[15px] font-semibold text-white transition disabled:opacity-50 cursor-pointer"
              >
                <span>Log in another way</span>
              </button>
            </>
          )}
        </div>
      )}

      {step === "credentials" && viewMode === "credentials" && (
        <div className="w-full rounded-[24px] border border-white/[0.14] bg-[#0a0a0e] p-6 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
          <div className="mb-5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setViewMode("quick");
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/80 hover:bg-white/15 hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back</span>
            </button>

            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-300">
              <ShieldCheck className="size-3.5 text-indigo-400" />
              <span>6-Digit PIN Verification</span>
            </div>
          </div>

          <div className="mb-5">
            <h2 className="text-2xl font-semibold tracking-tight text-white">
              {authMode === "signin" ? "Sign in" : "Create account"}
            </h2>
            <p className="mt-1 text-sm text-white/60">
              {authMode === "signin"
                ? "Enter your email & password to verify with a 6-digit PIN"
                : "Register your new MyGen workspace"}
            </p>
          </div>

          <form onSubmit={handleCredentialsSubmit} noValidate className="space-y-3.5">
            {authMode === "signup" && (
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1.5">
                  Full Name <span className="text-white/40 font-normal">(optional)</span>
                </label>
                <div className="relative rounded-xl border border-white/[0.14] bg-black focus-within:border-white/50 transition">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" />
                  <input
                    type="text"
                    placeholder="Your name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setFormError(null);
                    }}
                    className="w-full bg-transparent pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-white/40 outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-white/75 mb-1.5">
                Email Address
              </label>
              <div className="relative rounded-xl border border-white/[0.14] bg-black focus-within:border-white/50 transition">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFormError(null);
                  }}
                  className="w-full bg-transparent pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-white/40 outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-white/75">Password</label>
                <button
                  type="button"
                  onClick={openForgotPasswordModal}
                  className="text-xs text-white/70 hover:text-white font-medium transition cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative rounded-xl border border-white/[0.14] bg-black focus-within:border-white/50 transition">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder={
                    authMode === "signup"
                      ? "Create a password (min. 6 characters)"
                      : "Enter your password"
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFormError(null);
                  }}
                  className="w-full bg-transparent pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-white/40 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white transition cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-white/60 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="size-3.5 rounded border-white/25 bg-black accent-white cursor-pointer"
                />
                <span>Keep me signed in</span>
              </label>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200"
              >
                <AlertCircle className="size-3.5 shrink-0 mt-0.5 text-red-400" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-white hover:bg-neutral-200 active:scale-[0.99] text-neutral-950 font-semibold py-3 px-4 text-sm transition disabled:opacity-50 cursor-pointer shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Sending 6-Digit PIN to Email…</span>
                </>
              ) : (
                <>
                  <span>
                    {authMode === "signup"
                      ? "Create Account & Send 6-Digit PIN"
                      : "Continue & Send 6-Digit PIN"}
                  </span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/[0.1] text-center text-xs text-white/55">
            {authMode === "signin" ? "New to MyGen?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === "signin" ? "signup" : "signin");
                setFormError(null);
                setNeedsEmailSetup(false);
              }}
              className="text-white hover:underline font-semibold transition cursor-pointer ml-1"
            >
              {authMode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </div>
        </div>
      )}

      {step === "otp" && (
        <div className="w-full rounded-[24px] border border-white/[0.14] bg-[#0a0a0e] p-6 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
          <OtpVerification
            target={pendingCredentialsRef.current.email || email}
            verifying={verifyingOtp}
            resendLoading={resendLoading}
            countdown={otpCountdown}
            notice={otpSentNotice}
            serverError={otpServerError}
            onClearServerError={() => setOtpServerError(null)}
            onVerify={(code) => verifyOtpCode(code)}
            onResend={async () => {
              setResendLoading(true);
              await triggerSendOtp(
                pendingCredentialsRef.current.email || email,
                pendingCredentialsRef.current.password || password,
                "resend",
              );
              setResendLoading(false);
            }}
            onBack={() => {
              onPendingOtpChange?.(false);
              setOtpServerError(null);
              setStep("credentials");
              setViewMode("credentials");
            }}
          />
        </div>
      )}

      {step === "firebase_verify" && (
        <div className="w-full rounded-[24px] border border-white/[0.14] bg-[#0a0a0e] p-6 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.85)] space-y-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onPendingOtpChange?.(false);
                setOtpServerError(null);
                setStep("credentials");
                setViewMode("credentials");
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/80 hover:bg-white/15 hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back</span>
            </button>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
              <Mail className="size-3.5" />
              <span>Inbox Verification</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold tracking-tight text-white">Check your email</h2>
            <p className="text-xs text-white/65 leading-relaxed">
              {otpSentNotice ||
                `We sent a verification email to ${pendingCredentialsRef.current.email || email}. Click the link in your inbox, then continue below.`}
            </p>
          </div>

          {otpServerError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200"
            >
              <AlertCircle className="size-3.5 shrink-0 mt-0.5 text-red-400" />
              <span>{otpServerError}</span>
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleCheckFirebaseEmailVerified}
              disabled={checkingVerification}
              className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-full bg-white hover:bg-neutral-200 text-neutral-950 font-semibold py-2.5 px-4 text-sm transition disabled:opacity-50 cursor-pointer"
            >
              {checkingVerification ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Checking verification…</span>
                </>
              ) : (
                <>
                  <span>I Verified My Email — Continue</span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>

            <button
              type="button"
              disabled={resendLoading}
              onClick={async () => {
                setResendLoading(true);
                await sendVerificationEmailToCurrentUser().catch(() => false);
                setResendLoading(false);
                toast.success(`Verification email resent to ${pendingCredentialsRef.current.email || email}`);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-black hover:bg-white/[0.08] py-2.5 px-4 text-xs font-semibold text-white/85 transition disabled:opacity-50 cursor-pointer"
            >
              {resendLoading ? "Sending…" : "Resend Verification Email"}
            </button>
          </div>
        </div>
      )}

      {/* Forgot Password Modal (6-Digit Email OTP) */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-[24px] border border-white/[0.15] bg-[#0d0d17]/95 p-6 text-white backdrop-blur-2xl shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.1] pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="size-4 text-indigo-300" />
                <h3 className="text-sm font-semibold text-white">Reset Password via Email OTP</h3>
              </div>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="rounded-lg p-1 text-white/55 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {forgotStep === "email" && (
              <>
                <p className="text-xs text-white/70 leading-relaxed">
                  Enter your email address and we will issue a 6-digit verification PIN so you can
                  reset your password.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleForgotSendOtp();
                  }}
                  className="space-y-3"
                >
                  <div className="relative rounded-xl border border-white/[0.12] bg-black/45 focus-within:border-indigo-400/70">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" />
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => {
                        setForgotEmail(e.target.value);
                        setForgotError(null);
                      }}
                      placeholder="name@example.com"
                      className="w-full bg-transparent pl-10 pr-3.5 py-2.5 text-xs text-white placeholder:text-white/40 outline-none"
                    />
                  </div>
                  {forgotError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200"
                    >
                      <AlertCircle className="size-3.5 shrink-0 mt-0.5 text-red-400" />
                      <span>{forgotError}</span>
                    </div>
                  )}
                  {firebaseResetSentNotice && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                      {firebaseResetSentNotice}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-white hover:bg-neutral-200 py-2.5 text-xs font-semibold text-neutral-950 transition disabled:opacity-50 cursor-pointer"
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        <span>Sending 6-Digit OTP…</span>
                      </>
                    ) : (
                      <span>Send 6-Digit OTP</span>
                    )}
                  </button>
                  {((transportStatus && !transportStatus.emailTransportConfigured) ||
                    needsEmailSetup ||
                    forgotError) && (
                    <button
                      type="button"
                      onClick={handleFirebasePasswordResetFallback}
                      disabled={forgotLoading}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] py-2.5 text-xs font-semibold text-white/85 transition disabled:opacity-50 cursor-pointer"
                    >
                      <Mail className="size-3.5 text-indigo-300" />
                      <span>Send Reset Email via Email Link</span>
                    </button>
                  )}
                </form>
              </>
            )}

            {forgotStep === "otp" && (
              <OtpVerification
                target={forgotEmail || email}
                verifying={forgotLoading}
                resendLoading={forgotLoading}
                countdown={forgotOtpCountdown}
                notice={forgotOtpNotice}
                serverError={forgotOtpError}
                onClearServerError={() => setForgotOtpError(null)}
                onVerify={(code) => handleForgotVerifyOtp(code)}
                onResend={() => handleForgotSendOtp(forgotEmail || email)}
                onBack={() => setForgotStep("email")}
              />
            )}

            {forgotStep === "new_password" && (
              <form onSubmit={handleForgotConfirmPassword} className="space-y-3.5">
                <p className="text-xs text-white/70">
                  OTP verified for <strong className="text-white">{forgotEmail}</strong>. Enter your
                  new password below.
                </p>

                <div className="relative rounded-xl border border-white/[0.12] bg-black/45 focus-within:border-indigo-400/70">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" />
                  <input
                    type={showForgotPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={forgotNewPassword}
                    onChange={(e) => {
                      setForgotNewPassword(e.target.value);
                      setForgotError(null);
                    }}
                    placeholder="New password (min. 6 characters)"
                    className="w-full bg-transparent pl-10 pr-10 py-2.5 text-xs text-white placeholder:text-white/40 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white cursor-pointer"
                  >
                    {showForgotPassword ? (
                      <EyeOff className="size-3.5" />
                    ) : (
                      <Eye className="size-3.5" />
                    )}
                  </button>
                </div>

                <div className="relative rounded-xl border border-white/[0.12] bg-black/45 focus-within:border-indigo-400/70">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" />
                  <input
                    type={showForgotPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={forgotConfirmPassword}
                    onChange={(e) => {
                      setForgotConfirmPassword(e.target.value);
                      setForgotError(null);
                    }}
                    placeholder="Confirm new password"
                    className="w-full bg-transparent pl-10 pr-3.5 py-2.5 text-xs text-white placeholder:text-white/40 outline-none"
                  />
                </div>

                {forgotError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200"
                  >
                    <AlertCircle className="size-3.5 shrink-0 mt-0.5 text-red-400" />
                    <span>{forgotError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white hover:bg-neutral-200 py-2.5 text-xs font-semibold text-neutral-950 transition disabled:opacity-50 cursor-pointer"
                >
                  {forgotLoading ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      <span>Updating Password…</span>
                    </>
                  ) : (
                    <span>Save New Password</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
