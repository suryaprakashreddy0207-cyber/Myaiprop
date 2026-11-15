import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useCallback, useRef } from "react";
import {
  auth,
  db,
  signInWithGithubFirebase,
  signInWithGoogleFirebase,
  completeFirebaseEmailLinkIfPresent,
} from "@/lib/firebase";
import firebaseConfig from "../../firebase-applet-config.json";
import {
  signInWithCustomToken,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {
  establishUserSession,
  getActiveUserSession,
  normalizeEmailKey,
} from "@/lib/user-session";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Settings2,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { OtpVerification } from "@/components/otp-verification";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

type GitHubSetupState = {
  open: boolean;
  url: string;
  clientId: string;
  redirectUri: string;
  devCallbackUrl: string;
  sharedCallbackUrl: string;
  hasClientSecret: boolean;
  errorMessage?: string | null;
};

function syncUserToFirestoreBackground(user: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
}) {
  try {
    setDoc(
      doc(db, "users", user.uid),
      {
        id: user.uid,
        email: user.email || "",
        displayName:
          user.displayName || (user.email ? user.email.split("@")[0] : "User"),
        photoURL: user.photoURL || "",
        lastLoginAt: new Date().toISOString(),
      },
      { merge: true },
    ).catch(() => {});
  } catch {
    // ignore background sync failures
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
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

function GitHubIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function AuthPage() {
  const navigate = useNavigate();

  // Mode: "signin" | "signup"
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");

  // Step: "credentials" | "otp" | "github_setup" | "firebase_setup"
  const [step, setStep] = useState<"credentials" | "otp" | "github_setup" | "firebase_setup">(
    "credentials",
  );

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
  const [transportStatus, setTransportStatus] = useState<{
    emailTransportConfigured: boolean;
    firebaseAdminConfigured: boolean;
    providers?: {
      gmailSmtp?: boolean;
      customSmtp?: boolean;
      resend?: boolean;
      firebaseTriggerEmail?: boolean;
    };
  } | null>(null);

  // Google & GitHub OAuth setup & state
  const [googleLoading, setGoogleLoading] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const firebaseProjectId =
    (firebaseConfig as { projectId?: string })?.projectId || "project-1f3f2261-8ac1-4873-b8e";
  const [githubSetup, setGithubSetup] = useState<GitHubSetupState>({
    open: false,
    url: "",
    clientId: "Ov23liXolqNCQRgbswLm",
    redirectUri: "",
    devCallbackUrl:
      "https://ais-dev-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app/api/auth/github/callback",
    sharedCallbackUrl:
      "https://ais-pre-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app/api/auth/github/callback",
    hasClientSecret: false,
    errorMessage: null,
  });

  // Loading & Forgot Password modal
  const [loading, setLoading] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  // Cached credentials for finalizing sign in after OTP
  const pendingCredentialsRef = useRef<{
    email: string;
    password: string;
    fullName?: string;
    mode: "signin" | "signup";
  }>({ email: "", password: "", mode: "signin" });
  const pendingOtpFlowRef = useRef(false);

  // Countdown timer for resending OTP
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (step === "otp" && otpCountdown > 0) {
      timer = setInterval(() => {
        setOtpCountdown((c) => (c > 0 ? c - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, otpCountdown]);

  // Load server email OTP & Firebase Admin readiness when opening setup guide
  useEffect(() => {
    if (step !== "firebase_setup") return;
    fetch("/api/otp")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setTransportStatus(data);
      })
      .catch(() => {});
  }, [step]);

  // Finalize authentication & enter app
  const handleAuthenticatedUser = useCallback(
    async (
      userEmail: string,
      displayNameInput?: string | null,
      photoURL?: string | null,
      firebaseUid?: string,
    ) => {
      const cleanEmail = normalizeEmailKey(userEmail);

      let isOldUser = false;
      try {
        if (firebaseUid) {
          const userDocRef = doc(db, "users", firebaseUid);
          const userSnap = await getDoc(userDocRef);
          if (userSnap.exists()) {
            isOldUser = true;
          }
        }
      } catch {
        // fallback
      }

      const session = establishUserSession({
        email: cleanEmail,
        displayName: displayNameInput || fullName.trim() || cleanEmail.split("@")[0],
        photoURL,
        firebaseUid,
        mode: isOldUser ? "signin" : "signup",
      });

      if (typeof window !== "undefined") {
        localStorage.removeItem("myaipro_user_logged_out");
      }

      syncUserToFirestoreBackground(session);

      toast.success(
        session.isNewUser
          ? `Welcome to My AI Pro, ${session.displayName}`
          : `Welcome back, ${session.displayName}`,
      );

      navigate({ to: "/chat/$threadId", params: { threadId: "default" } });
    },
    [navigate, fullName],
  );

  // Redirect password reset email links hitting /auth to /reset-password, or complete email sign-in link if present
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");
    const oobCode = params.get("oobCode");
    if (mode === "resetPassword" || oobCode) {
      window.location.replace(`/reset-password${window.location.search}`);
      return;
    }
    completeFirebaseEmailLinkIfPresent(window.location.href)
      .then(async (fbUser) => {
        if (fbUser?.email) {
          await handleAuthenticatedUser(
            fbUser.email,
            fbUser.displayName,
            fbUser.photoURL,
            fbUser.uid,
          );
        }
      })
      .catch(() => {
        // Not an email link or link expired; stay on normal login flow
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const isExplicitlyLoggedOut =
      typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
    if (isExplicitlyLoggedOut) {
      return;
    }

    const existingSession = getActiveUserSession();
    if (existingSession) {
      navigate({ to: "/chat/$threadId", params: { threadId: "default" } });
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      const userLoggedOut =
        typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
      if (
        !userLoggedOut &&
        !pendingOtpFlowRef.current &&
        fbUser &&
        fbUser.email &&
        step === "credentials"
      ) {
        await handleAuthenticatedUser(fbUser.email, fbUser.displayName, fbUser.photoURL, fbUser.uid);
      }
    });

    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // Listen for GitHub OAuth popup completion postMessage
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      const origin = event.origin || "";
      if (
        origin &&
        !origin.endsWith(".run.app") &&
        !origin.includes("localhost") &&
        !origin.includes("127.0.0.1")
      ) {
        return;
      }

      const data = event.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "GITHUB_OAUTH_SUCCESS" && data.user) {
        setGithubLoading(false);
        if (data.token && typeof window !== "undefined") {
          localStorage.setItem("myaipro_github_token", data.token);
        }
        if (data.user.login && typeof window !== "undefined") {
          localStorage.setItem("myaipro_github_user", data.user.login);
        }
        await handleAuthenticatedUser(
          data.user.email || `${data.user.login || data.user.id}@users.noreply.github.com`,
          data.user.name || data.user.login || "GitHub User",
          data.user.avatar_url || null,
          `gh_${data.user.id || data.user.login}`,
        );
      } else if (data.type === "GITHUB_OAUTH_NEEDS_SECRET") {
        setGithubLoading(false);
        setGithubSetup((prev) => ({
          ...prev,
          open: true,
          errorMessage:
            "GitHub approved your authorization code. Configure GITHUB_CLIENT_SECRET on the server to complete token exchange, or sign in via Firebase GitHub below.",
        }));
        setStep("github_setup");
      } else if (data.type === "GITHUB_OAUTH_ERROR") {
        setGithubLoading(false);
        setGithubSetup((prev) => ({
          ...prev,
          open: true,
          errorMessage:
            data.errorDescription ||
            data.error ||
            "GitHub OAuth returned an error. Verify the Authorization Callback URL in GitHub Developer Settings.",
        }));
        setStep("github_setup");
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [handleAuthenticatedUser]);

  function handleCopyText(label: string, text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(label);
      toast.success(`Copied ${label}`);
      setTimeout(() => setCopiedField(null), 1800);
    });
  }

  /**
   * Fetch GitHub OAuth configuration and launch OAuth popup or setup screen
   */
  async function loadGithubOAuthConfig() {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const res = await fetch(`/api/auth/github/url?origin=${encodeURIComponent(origin)}`);
    if (!res.ok) {
      throw new Error("Could not load GitHub OAuth configuration");
    }
    return await res.json();
  }

  async function handleContinueWithGithub() {
    setGithubLoading(true);
    try {
      const cfg = await loadGithubOAuthConfig();
      setGithubSetup({
        open: true,
        url: cfg.url,
        clientId: cfg.clientId || "Ov23liXolqNCQRgbswLm",
        redirectUri: cfg.redirectUri,
        devCallbackUrl: cfg.devCallbackUrl,
        sharedCallbackUrl: cfg.sharedCallbackUrl,
        hasClientSecret: Boolean(cfg.hasClientSecret),
        errorMessage: null,
      });

      if (cfg.hasClientSecret) {
        const popup = window.open(cfg.url, "github_oauth_popup", "width=600,height=720");
        if (!popup) {
          setGithubLoading(false);
          setStep("github_setup");
          toast.error("Popup was blocked. Use the button inside GitHub Setup to launch authorization.");
        }
      } else {
        setGithubLoading(false);
        setStep("github_setup");
      }
    } catch (err: any) {
      setGithubLoading(false);
      setStep("github_setup");
      toast.error(err?.message || "Could not initialize GitHub setup.");
    }
  }

  function handleOpenGithubPopupDirect() {
    if (!githubSetup.url) return;
    setGithubLoading(true);
    const popup = window.open(githubSetup.url, "github_oauth_popup", "width=600,height=720");
    if (!popup) {
      setGithubLoading(false);
      toast.error("Please allow popups for this site to authorize with GitHub.");
    }
  }

  async function handleGithubFirebaseSignIn() {
    setGithubLoading(true);
    try {
      const { user, token } = await signInWithGithubFirebase();
      if (token && typeof window !== "undefined") {
        localStorage.setItem("myaipro_github_token", token);
      }
      const userEmail = user.email || `${user.uid}@users.noreply.github.com`;
      await handleAuthenticatedUser(
        userEmail,
        user.displayName || "GitHub User",
        user.photoURL,
        user.uid,
      );
    } catch (err: any) {
      toast.error(
        err?.message || "Firebase GitHub sign-in requires GitHub enabled in Firebase Authentication.",
      );
    } finally {
      setGithubLoading(false);
    }
  }

  async function handleContinueWithGoogle() {
    setGoogleLoading(true);
    try {
      const { user } = await signInWithGoogleFirebase();
      const userEmail = user.email || `${user.uid}@gmail.com`;
      await handleAuthenticatedUser(
        userEmail,
        user.displayName || userEmail.split("@")[0],
        user.photoURL,
        user.uid,
      );
      return;
    } catch (fbErr: any) {
      const code = fbErr?.code || "";
      // If popup was explicitly closed by the user, don't force a second popup
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        setGoogleLoading(false);
        toast.info("Google sign-in was cancelled.");
        return;
      }

      // Fallback to Google Identity Services OAuth token client using firebaseConfig.oAuthClientId
      const clientId =
        (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID ||
        (firebaseConfig as any)?.oAuthClientId;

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
                else reject(new Error(resp?.error_description || resp?.error || "Google auth failed"));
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
            await handleAuthenticatedUser(
              uData.email || `google_${uData.sub}@gmail.com`,
              uData.name || uData.email?.split("@")[0] || "Google User",
              uData.picture || null,
              uData.sub ? `google_${uData.sub}` : undefined,
            );
            return;
          }
        } catch (gisErr: any) {
          toast.error(
            gisErr?.message ||
              fbErr?.message ||
              "Could not sign in with Google. Ensure popups are allowed.",
          );
          setGoogleLoading(false);
          return;
        }
      }

      toast.error(
        fbErr?.message ||
          "Google sign-in requires Google provider enabled in Firebase Authentication.",
      );
    } finally {
      setGoogleLoading(false);
    }
  }

  /**
   * Send or resend 6-digit email OTP strictly to the user's inbox via server handler
   */
  async function triggerSendOtp(
    targetEmail: string,
    targetPassword: string,
    action: "send" | "resend" = "send",
  ) {
    const cleanEmail = normalizeEmailKey(targetEmail);
    pendingOtpFlowRef.current = true;
    setOtpServerError(null);
    setNeedsEmailSetup(false);
    try {
      const res = await fetch("/api/otp", {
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
        setOtpSentNotice(
          data.message ||
            `A 6-digit verification code has been sent to ${cleanEmail}. Please check your inbox.`,
        );
        toast.success(`Verification OTP sent to ${cleanEmail}. Check your email inbox.`);
        return true;
      }

      const errMsg = data.error || "Failed to send verification OTP to your email.";
      setNeedsEmailSetup(Boolean(data.needsEmailSetup));
      if (action === "resend") {
        setOtpServerError(errMsg);
      } else {
        setFormError(errMsg);
      }
      toast.error(errMsg);
      return false;
    } catch {
      const msg = "Could not connect to OTP service. Please try again.";
      setFormError(msg);
      toast.error(msg);
      return false;
    }
  }

  /**
   * Submit Email & Password -> dispatches 6-digit OTP to user's email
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

    setLoading(true);
    pendingCredentialsRef.current = {
      email: cleanEmail,
      password,
      fullName: fullName.trim() || cleanEmail.split("@")[0],
      mode: authMode,
    };

    const sent = await triggerSendOtp(cleanEmail, password, "send");
    setLoading(false);

    if (sent) {
      setOtpServerError(null);
      setStep("otp");
    }
  }

  async function verifyOtpCode(fullCode: string) {
    if (!fullCode || fullCode.length !== 6 || !/^[0-9]{6}$/.test(fullCode)) {
      setOtpServerError("Please enter all 6 digits of your OTP.");
      toast.error("Please enter all 6 digits of your OTP.");
      return;
    }

    setVerifyingOtp(true);
    setOtpServerError(null);
    const cleanEmail = normalizeEmailKey(pendingCredentialsRef.current.email || email);
    const targetPassword = pendingCredentialsRef.current.password || password;
    const targetName =
      pendingCredentialsRef.current.fullName || fullName.trim() || cleanEmail.split("@")[0];

    try {
      const res = await fetch("/api/otp", {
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
        return;
      }

      let firebaseUid: string | undefined = data.uid || undefined;
      let fbDisplayName = targetName;

      // Prefer Firebase Admin minted custom token when available
      if (data.customToken) {
        try {
          const cred = await withTimeout(signInWithCustomToken(auth, data.customToken), 3000);
          firebaseUid = cred.user.uid;
          fbDisplayName = cred.user.displayName || fbDisplayName;
        } catch {
          // Fallback to email/password client auth below
        }
      }

      if (!firebaseUid && targetPassword) {
        try {
          const cred = await withTimeout(
            signInWithEmailAndPassword(auth, cleanEmail, targetPassword),
            2000,
          );
          firebaseUid = cred.user.uid;
          fbDisplayName = cred.user.displayName || fbDisplayName;
        } catch {
          try {
            const cred = await withTimeout(
              createUserWithEmailAndPassword(auth, cleanEmail, targetPassword),
              2000,
            );
            firebaseUid = cred.user.uid;
            fbDisplayName = cred.user.displayName || fbDisplayName;
          } catch {
            // session fallback handled cleanly below
          }
        }
      }

      toast.success("Email OTP verified. Signing you in…");
      await handleAuthenticatedUser(cleanEmail, fbDisplayName, null, firebaseUid);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to verify OTP.";
      setOtpServerError(msg);
      toast.error(msg);
      setVerifyingOtp(false);
    }
  }

  async function handleForgotPasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = normalizeEmailKey(forgotEmail || email);
    if (!clean || !clean.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setForgotLoading(true);
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const serverRes = await fetch("/api/auth/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request",
          email: clean,
          origin,
        }),
      });
      const serverData = await serverRes.json().catch(() => ({}));

      if (serverRes.ok && serverData.sentViaServer) {
        toast.success(
          `Password reset link sent to ${clean}. Open it to set your new password.`,
        );
        setForgotModalOpen(false);
        return;
      }

      // Fallback to Firebase Auth password reset email redirected back to /reset-password
      await sendPasswordResetEmail(auth, clean, {
        url: `${origin}/reset-password?email=${encodeURIComponent(clean)}`,
        handleCodeInApp: true,
      });
      toast.success(
        `Password reset link sent to ${clean}. Open it to set your new password.`,
      );
      setForgotModalOpen(false);
    } catch (err: any) {
      toast.error(err?.message || "Could not send password reset email.");
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#060c1d] px-4 py-8 sm:px-8 font-sans text-slate-100">
      {/* Subtle architectural gradient atmosphere */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(60% 50% at 25% 20%, rgba(37, 99, 235, 0.14) 0%, rgba(15, 23, 42, 0) 70%), radial-gradient(50% 45% at 80% 75%, rgba(56, 189, 248, 0.08) 0%, rgba(6, 12, 29, 0) 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Brand & Workspace Architecture Column (Desktop) */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between space-y-10 pr-4">
          <div className="space-y-6">
            <div className="flex items-center gap-3.5">
              <img
                src="/logo.png"
                alt="My AI Pro"
                className="size-11 rounded-xl object-cover shadow-md border border-white/10"
              />
              <div>
                <span className="text-xl font-bold tracking-tight text-white">My AI Pro</span>
                <p className="text-xs text-slate-400">Unified AI Workspace</p>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl font-bold tracking-tight text-white leading-[1.15] text-balance">
                Build software, decks, and research in one place.
              </h1>
              <p className="text-[15px] leading-relaxed text-slate-400 max-w-md">
                Sign in with Google or GitHub, or enter your email and password to receive a 6-digit verification code in your inbox.
              </p>
            </div>
          </div>

          <div className="border-t border-slate-800/80 pt-6 space-y-4 max-w-md">
            <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/60 pb-3">
              <span className="text-sm font-semibold text-slate-200">No-Code App Builder</span>
              <span className="text-xs text-slate-400">GitHub &amp; Hugging Face sync</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/60 pb-3">
              <span className="text-sm font-semibold text-slate-200">Presentation Studio</span>
              <span className="text-xs text-slate-400">Slide generation &amp; PPTX export</span>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-semibold text-slate-200">AI Chat &amp; Plugins</span>
              <span className="text-xs text-slate-400">Gmail, Notion, Drive &amp; WhatsApp</span>
            </div>
          </div>
        </div>

        {/* Right Authentication Surface */}
        <div className="lg:col-span-6 w-full max-w-[440px] mx-auto">
          <div className="relative rounded-2xl border border-slate-800 bg-[#0a1530] p-6 sm:p-8 shadow-2xl">
            {/* Mobile Brand Lockup */}
            <div className="flex items-center justify-between mb-6 lg:mb-4">
              <div className="flex items-center gap-2.5 lg:hidden">
                <img
                  src="/logo.png"
                  alt="My AI Pro"
                  className="size-9 rounded-xl object-cover border border-white/10"
                />
                <span className="text-base font-bold tracking-tight text-white">My AI Pro</span>
              </div>
              <div className="hidden lg:block" />
              <button
                type="button"
                onClick={() => navigate({ to: "/" })}
                className="flex size-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white hover:border-slate-700 transition cursor-pointer"
                title="Close"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* ================= STEP 1: CREDENTIALS ================= */}
            {step === "credentials" && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold tracking-tight text-white">
                    {authMode === "signin" ? "Sign in" : "Create account"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {authMode === "signin"
                      ? "Access your My AI Pro workspace"
                      : "Register your new My AI Pro workspace"}
                  </p>
                </div>

                {/* Social Auth Providers: Continue with Google + Continue with GitHub */}
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleContinueWithGoogle}
                    disabled={loading || googleLoading || githubLoading}
                    className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 py-3 px-4 text-sm font-semibold transition disabled:opacity-50 cursor-pointer shadow-sm"
                  >
                    {googleLoading ? (
                      <Loader2 className="size-4 animate-spin text-slate-700" />
                    ) : (
                      <GoogleIcon className="size-4" />
                    )}
                    <span>Continue with Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleContinueWithGithub}
                    disabled={loading || googleLoading || githubLoading}
                    className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 py-3 px-4 text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
                  >
                    {githubLoading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <GitHubIcon className="size-4" />
                    )}
                    <span>Continue with GitHub</span>
                  </button>

                  <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
                    <button
                      type="button"
                      onClick={() => setStep("firebase_setup")}
                      className="inline-flex items-center gap-1 text-slate-400 hover:text-blue-300 font-medium transition cursor-pointer"
                    >
                      <Settings2 className="size-3" />
                      <span>Email &amp; Firebase Setup</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleContinueWithGithub}
                      className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium transition cursor-pointer"
                    >
                      <Settings2 className="size-3" />
                      <span>GitHub Setup</span>
                    </button>
                  </div>
                </div>

                {/* Hairline Divider */}
                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-800" />
                  <span className="text-xs text-slate-500 font-medium">or sign in with email</span>
                  <div className="h-px flex-1 bg-slate-800" />
                </div>

                <form onSubmit={handleCredentialsSubmit} noValidate className="space-y-3.5">
                  {authMode === "signup" && (
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Full Name <span className="text-slate-500 font-normal">(optional)</span>
                      </label>
                      <div className="relative rounded-xl border border-slate-800 bg-[#060c1d] focus-within:border-blue-500 transition">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                        <input
                          type="text"
                          placeholder="Your name"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            setFormError(null);
                          }}
                          className="w-full bg-transparent pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Email Address
                    </label>
                    <div className="relative rounded-xl border border-slate-800 bg-[#060c1d] focus-within:border-blue-500 transition">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                      <input
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setFormError(null);
                        }}
                        className="w-full bg-transparent pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-medium text-slate-300">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(email);
                          setForgotModalOpen(true);
                        }}
                        className="text-xs text-blue-400 hover:text-blue-300 font-medium transition cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative rounded-xl border border-slate-800 bg-[#060c1d] focus-within:border-blue-500 transition">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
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
                        className="w-full bg-transparent pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition cursor-pointer"
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-0.5">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400 select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="size-3.5 rounded border-slate-700 bg-[#060c1d] accent-blue-600 cursor-pointer"
                      />
                      <span>Keep me signed in</span>
                    </label>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="space-y-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle className="size-3.5 shrink-0 mt-0.5 text-red-400" />
                        <span>{formError}</span>
                      </div>
                      {needsEmailSetup && (
                        <button
                          type="button"
                          onClick={() => setStep("firebase_setup")}
                          className="inline-flex items-center gap-1 text-blue-300 hover:text-blue-200 font-semibold cursor-pointer"
                        >
                          <Settings2 className="size-3" />
                          <span>Open Email &amp; Firebase Setup Guide</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Primary Action Button: Send OTP */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-semibold py-3 px-4 text-sm transition disabled:opacity-50 cursor-pointer shadow-sm"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>Sending OTP to Email…</span>
                      </>
                    ) : (
                      <>
                        <span>Send OTP</span>
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Quiet Sign In / Sign Up Switch */}
                <div className="mt-5 pt-4 border-t border-slate-800/80 text-center text-xs text-slate-400">
                  {authMode === "signin" ? "New to My AI Pro?" : "Already have an account?"}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode(authMode === "signin" ? "signup" : "signin");
                      setFormError(null);
                      setNeedsEmailSetup(false);
                    }}
                    className="text-blue-400 hover:text-blue-300 font-semibold transition cursor-pointer ml-1"
                  >
                    {authMode === "signin" ? "Create an account" : "Sign in"}
                  </button>
                </div>
              </div>
            )}

            {/* ================= STEP 2: GITHUB OAUTH SETUP ================= */}
            {step === "github_setup" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-slate-900 border border-slate-700 text-white">
                      <GitHubIcon className="size-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white">GitHub OAuth Setup</h2>
                      <p className="text-xs text-slate-400">Connect your GitHub account cleanly</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep("credentials")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    <ArrowLeft className="size-3.5" />
                    <span>Back</span>
                  </button>
                </div>

                {githubSetup.errorMessage && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 leading-relaxed">
                    {githubSetup.errorMessage}
                  </div>
                )}

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-slate-400">OAuth App Client ID</span>
                    <div className="flex items-center gap-2">
                      <code className="font-mono text-sky-300 font-semibold">{githubSetup.clientId}</code>
                      <button
                        type="button"
                        onClick={() => handleCopyText("Client ID", githubSetup.clientId)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                        title="Copy Client ID"
                      >
                        {copiedField === "Client ID" ? (
                          <Check className="size-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-slate-400">Server Client Secret</span>
                    <span
                      className={cn(
                        "font-semibold",
                        githubSetup.hasClientSecret ? "text-emerald-400" : "text-amber-300",
                      )}
                    >
                      {githubSetup.hasClientSecret ? "Configured" : "Not configured in environment"}
                    </span>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-200">
                        Authorization Callback URLs (for GitHub Settings)
                      </span>
                      <a
                        href="https://github.com/settings/developers"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium"
                      >
                        <span>Open GitHub</span>
                        <ExternalLink className="size-3" />
                      </a>
                    </div>

                    {[
                      { label: "Development Callback", value: githubSetup.devCallbackUrl },
                      { label: "Shared App Callback", value: githubSetup.sharedCallbackUrl },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#060c1d] px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] font-medium text-slate-400">{item.label}</div>
                          <div className="font-mono text-[11px] text-slate-200 truncate">{item.value}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyText(item.label, item.value)}
                          className="shrink-0 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 transition cursor-pointer"
                        >
                          {copiedField === item.label ? "Copied" : "Copy"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleOpenGithubPopupDirect}
                    disabled={githubLoading || !githubSetup.url}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-4 text-sm transition disabled:opacity-50 cursor-pointer"
                  >
                    {githubLoading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <GitHubIcon className="size-4" />
                    )}
                    <span>Authorize GitHub OAuth ({githubSetup.clientId})</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleGithubFirebaseSignIn}
                    disabled={githubLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold py-2.5 px-4 text-xs transition disabled:opacity-50 cursor-pointer"
                  >
                    <span>Sign in via Firebase GitHub Popup</span>
                  </button>
                </div>
              </div>
            )}

            {/* ================= STEP 3: OTP VERIFICATION ================= */}
            {step === "otp" && (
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
                  pendingOtpFlowRef.current = false;
                  setOtpServerError(null);
                  setStep("credentials");
                }}
              />
            )}

            {/* ================= STEP 4: EMAIL OTP & FIREBASE ADMIN SETUP ================= */}
            {step === "firebase_setup" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-300">
                      <Mail className="size-4" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white">Email OTP &amp; Firebase Setup</h2>
                      <p className="text-xs text-slate-400">Server-side email delivery &amp; Admin SDK</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep("credentials")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    <ArrowLeft className="size-3.5" />
                    <span>Back</span>
                  </button>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#060c1d] p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Firebase Project ID</span>
                    <code className="font-mono text-sky-300 font-semibold">{firebaseProjectId}</code>
                  </div>

                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Server Email Transport</span>
                    <span
                      className={cn(
                        "font-semibold",
                        transportStatus?.emailTransportConfigured
                          ? "text-emerald-400"
                          : "text-amber-300",
                      )}
                    >
                      {transportStatus?.emailTransportConfigured ? "Configured" : "Not configured"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Firebase Admin SDK</span>
                    <span
                      className={cn(
                        "font-semibold",
                        transportStatus?.firebaseAdminConfigured
                          ? "text-emerald-400"
                          : "text-slate-400",
                      )}
                    >
                      {transportStatus?.firebaseAdminConfigured
                        ? "Active (Custom Tokens)"
                        : "Set FIREBASE_SERVICE_ACCOUNT_JSON"}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-slate-300 leading-relaxed pt-1">
                    <p className="font-semibold text-white">1. Configure Real Email OTP Delivery</p>
                    <p className="text-slate-400">
                      Set <code className="font-mono text-blue-300">GMAIL_USER</code> +{" "}
                      <code className="font-mono text-blue-300">GMAIL_APP_PASSWORD</code> (or{" "}
                      <code className="font-mono text-blue-300">SMTP_HOST</code> /{" "}
                      <code className="font-mono text-blue-300">SMTP_USER</code> /{" "}
                      <code className="font-mono text-blue-300">SMTP_PASS</code> or{" "}
                      <code className="font-mono text-blue-300">RESEND_API_KEY</code>) in server
                      environment variables to deliver 6-digit OTP codes directly to user inboxes.
                    </p>
                  </div>

                  <div className="space-y-1.5 text-slate-300 leading-relaxed pt-1 border-t border-slate-800">
                    <p className="font-semibold text-white">2. Firebase Admin SDK &amp; Auth</p>
                    <p className="text-slate-400">
                      Set <code className="font-mono text-blue-300">FIREBASE_SERVICE_ACCOUNT_JSON</code>{" "}
                      for Admin Firestore OTP storage and Custom Token minting, and enable{" "}
                      <span className="text-slate-200 font-medium">Email/Password</span> +{" "}
                      <span className="text-slate-200 font-medium">Google</span> in Firebase Console.
                    </p>
                  </div>
                </div>

                <a
                  href={`https://console.firebase.google.com/project/${firebaseProjectId}/authentication/providers`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-4 text-xs transition"
                >
                  <span>Open Firebase Authentication Console</span>
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-[#0a1530] p-6 text-slate-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="size-4 text-blue-400" />
                <h3 className="text-sm font-bold text-white">Reset Password</h3>
              </div>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300">
              Enter your email address and we will send a password reset link to your inbox.
            </p>
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-3">
              <div className="relative rounded-xl border border-slate-800 bg-[#060c1d] focus-within:border-blue-500">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-transparent pl-10 pr-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={forgotLoading}
                className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
              >
                {forgotLoading ? "Sending Link…" : "Send Reset Link"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
