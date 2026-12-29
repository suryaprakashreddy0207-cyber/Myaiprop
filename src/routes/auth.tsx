import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useCallback, useRef, useState } from "react";
import {
  auth,
  db,
  ensureAuthReady,
  getGoogleRedirectResult,
} from "@/lib/firebase";
import { stripBasePath, withBasePath } from "@/lib/base-path";
import {
  onAuthStateChanged,
  isSignInWithEmailLink,
  signInWithEmailLink,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import {
  establishUserSession,
  getActiveUserSession,
  normalizeEmailKey,
} from "@/lib/user-session";
import { X } from "lucide-react";
import { toast } from "sonner";
import {
  FirebaseOtpSignIn,
  formatFirebaseAuthError,
  type AuthenticatedUserPayload,
} from "@/components/firebase-otp-signin";

function sanitizeRedirectTarget(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return undefined;
  }
  const clean = stripBasePath(trimmed);
  if (!clean.startsWith("/") || clean.startsWith("//") || clean.startsWith("/auth")) {
    return undefined;
  }
  return clean;
}

function resolvePostAuthDestination(explicitRedirect?: string): string | null {
  if (explicitRedirect) return explicitRedirect;
  if (typeof window === "undefined") return null;
  const storedRedirect = sanitizeRedirectTarget(
    sessionStorage.getItem("myaipro_post_auth_redirect") ||
      localStorage.getItem("myaipro_post_auth_redirect"),
  );
  if (storedRedirect) return storedRedirect;
  const queuedPrompt =
    sessionStorage.getItem("myaipro_builder_prompt_transfer") ||
    localStorage.getItem("myaipro_builder_prompt_transfer");
  if (queuedPrompt) return "/build";
  return null;
}

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: sanitizeRedirectTarget(search?.redirect),
  }),
  beforeLoad: async ({ search }) => {
    if (typeof window === "undefined") return;
    await ensureAuthReady();
    const isExplicitlyLoggedOut = localStorage.getItem("myaipro_user_logged_out") === "true";
    const hasSession = Boolean(auth.currentUser || getActiveUserSession());
    if (!isExplicitlyLoggedOut && hasSession) {
      const target = resolvePostAuthDestination(search?.redirect);
      if (target) {
        throw redirect({ to: stripBasePath(target) as any });
      }
      throw redirect({ to: "/chat/$threadId", params: { threadId: "default" } });
    }
  },
  component: AuthPage,
});

function syncUserToFirestoreBackground(user: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
  otpVerified?: boolean;
}) {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== user.uid) return;
  void currentUser
    .getIdToken()
    .then(() =>
      setDoc(
        doc(db, "users", user.uid),
        {
          id: user.uid,
          email: user.email || "",
          displayName:
            user.displayName || (user.email ? user.email.split("@")[0] : "User"),
          photoURL: user.photoURL || "",
          otpVerified: Boolean(user.otpVerified),
          lastLoginAt: new Date().toISOString(),
        },
        { merge: true },
      ),
    )
    .catch(() => {
      // Non-fatal background sync; never block auth navigation or spam console errors
    });
}

const LOGIN_WELCOME_COOLDOWN_MS = 5 * 60 * 1000;

function triggerLoginWelcomeEmailBackground(params: {
  email: string;
  displayName: string;
  isNewUser?: boolean;
}) {
  if (typeof window === "undefined") return;
  const cleanEmail = params.email.trim().toLowerCase();
  if (
    !cleanEmail ||
    !cleanEmail.includes("@") ||
    cleanEmail.endsWith("@users.myaipro.app") ||
    cleanEmail.endsWith("@privaterelay.appleid.com")
  ) {
    return;
  }

  const dedupeKey = `myaipro_login_welcome_sent_v1:${cleanEmail}`;
  try {
    const lastSentRaw = Number(localStorage.getItem(dedupeKey) || "0");
    if (lastSentRaw && Date.now() - lastSentRaw < LOGIN_WELCOME_COOLDOWN_MS) {
      return;
    }
    localStorage.setItem(dedupeKey, String(Date.now()));
  } catch {
    // ignore storage errors
  }

  void (async () => {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      const fbUser = auth.currentUser;
      if (fbUser) {
        const token = await fbUser.getIdToken().catch(() => null);
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
      }
      const res = await fetch(withBasePath("/api/auth/login-welcome"), {
        method: "POST",
        headers,
        body: JSON.stringify({
          email: cleanEmail,
          displayName: params.displayName,
          isNewUser: Boolean(params.isNewUser),
          origin: window.location.origin,
        }),
      });
      const json = (await res.json().catch(() => null)) as { emailSent?: boolean } | null;
      if (json?.emailSent) {
        toast.info("We sent you a welcome email with MyGen Pro Plan details.");
      }
    } catch {
      // Non-fatal background email dispatch; never block user login
    }
  })();
}

function MyAIKnotMark({ className = "size-16" }: { className?: string }) {
  return (
    <img
      src={withBasePath("/assets/aistudio/file_00000000d47882119e0efa62d438ecf8_4933b2b1.png")}
      alt="MyGen Logo"
      className={`${className} rounded-2xl object-contain select-none`}
    />
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const { redirect: redirectTarget } = Route.useSearch();
  const [authViewMode, setAuthViewMode] = useState<"quick" | "credentials" | "otp">("quick");

  const pendingOtpFlowRef = useRef(false);
  const isSubmittingAuthRef = useRef(false);

  const handleAuthenticatedUser = useCallback(
    async (payload: AuthenticatedUserPayload) => {
      const cleanEmail = normalizeEmailKey(payload.email);

      const session = establishUserSession({
        email: cleanEmail,
        password: payload.password,
        displayName: payload.displayName || cleanEmail.split("@")[0],
        photoURL: payload.photoURL ?? null,
        firebaseUid: payload.firebaseUid,
        mode: payload.modeHint || "signin",
      });

      if (typeof window !== "undefined") {
        localStorage.removeItem("myaipro_user_logged_out");
      }

      syncUserToFirestoreBackground({
        uid: session.uid,
        email: session.email,
        displayName: session.displayName,
        photoURL: session.photoURL,
        otpVerified: payload.otpVerified,
      });

      triggerLoginWelcomeEmailBackground({
        email: session.email,
        displayName: session.displayName,
        isNewUser: session.isNewUser,
      });

      toast.success(
        session.isNewUser
          ? `Welcome to MyGen, ${session.displayName}`
          : `Welcome back, ${session.displayName}`,
      );

      const finalRedirect = resolvePostAuthDestination(redirectTarget);
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("myaipro_post_auth_redirect");
        localStorage.removeItem("myaipro_post_auth_redirect");
      }

      if (finalRedirect) {
        navigate({ to: finalRedirect as any, replace: true });
      } else {
        navigate({ to: "/chat/$threadId", params: { threadId: "default" }, replace: true });
      }
    },
    [navigate, redirectTarget],
  );

  useEffect(() => {
    if (typeof window !== "undefined" && redirectTarget) {
      try {
        sessionStorage.setItem("myaipro_post_auth_redirect", redirectTarget);
        localStorage.setItem("myaipro_post_auth_redirect", redirectTarget);
      } catch {
        // ignore
      }
    }

    const isExplicitlyLoggedOut =
      typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";

    const existingSession = !isExplicitlyLoggedOut ? getActiveUserSession() : null;
    if (existingSession) {
      const finalRedirect = resolvePostAuthDestination(redirectTarget);
      if (finalRedirect) {
        navigate({ to: finalRedirect as any, replace: true });
      } else {
        navigate({ to: "/chat/$threadId", params: { threadId: "default" }, replace: true });
      }
      return;
    }

    // Complete incoming Firebase Google/Apple OAuth redirect result if returning from redirect
    getGoogleRedirectResult()
      .then(async (res) => {
        if (res?.user) {
          const isApple = res.providerId?.includes("apple");
          const userEmail =
            res.user.email ||
            `${res.user.uid}@${isApple ? "privaterelay.appleid.com" : "gmail.com"}`;
          await handleAuthenticatedUser({
            email: userEmail,
            displayName: res.user.displayName || userEmail.split("@")[0],
            photoURL: res.user.photoURL,
            firebaseUid: res.user.uid,
            modeHint: isApple ? "apple" : "google",
            otpVerified: Boolean(res.user.emailVerified ?? isApple),
          });
        }
      })
      .catch(() => {
        // Ignore stale redirect result
      });

    // Complete incoming Firebase Email Sign-In Link if present in URL
    if (typeof window !== "undefined" && isSignInWithEmailLink(auth, window.location.href)) {
      const savedLinkEmail = localStorage.getItem("myaipro_email_link_pending") || "";
      if (savedLinkEmail) {
        isSubmittingAuthRef.current = true;
        localStorage.removeItem("myaipro_user_logged_out");
        signInWithEmailLink(auth, savedLinkEmail, window.location.href)
          .then(async (cred) => {
            localStorage.removeItem("myaipro_email_link_pending");
            window.history.replaceState({}, document.title, withBasePath("/auth"));
            const clean = cred.user.email || savedLinkEmail;
            await handleAuthenticatedUser({
              email: clean,
              displayName: cred.user.displayName || clean.split("@")[0],
              photoURL: cred.user.photoURL,
              firebaseUid: cred.user.uid,
              modeHint: "signin",
              otpVerified: true,
            });
          })
          .catch((err) => {
            toast.error(formatFirebaseAuthError(err, "Email sign-in link expired or invalid."));
          })
          .finally(() => {
            isSubmittingAuthRef.current = false;
          });
      }
    }

    if (isExplicitlyLoggedOut) {
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      const userLoggedOut =
        typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
      if (
        !userLoggedOut &&
        !pendingOtpFlowRef.current &&
        !isSubmittingAuthRef.current &&
        fbUser
      ) {
        const resolvedEmail = fbUser.email || `${fbUser.uid}@users.myaipro.app`;
        await handleAuthenticatedUser({
          email: resolvedEmail,
          displayName: fbUser.displayName || resolvedEmail.split("@")[0],
          photoURL: fbUser.photoURL,
          firebaseUid: fbUser.uid,
          modeHint: "signin",
          otpVerified: Boolean(fbUser.emailVerified),
        });
      }
    });

    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isCompactQuickMode = authViewMode === "quick";

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-black text-white font-sans selection:bg-white/25 selection:text-white">
      {/* Minimal Top Bar */}
      <header className="flex shrink-0 items-center justify-between px-5 py-4 sm:px-8 sm:py-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-sm font-medium text-white/75 hover:text-white transition"
        >
          <img
            src={withBasePath("/logo.png")}
            alt="MyGen Logo"
            className="size-7 rounded-lg object-cover ring-1 ring-white/15"
          />
          <span className="font-semibold tracking-tight text-white">MyGen</span>
        </Link>

        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-white/85 hover:bg-white/15 hover:text-white transition cursor-pointer"
          title="Back to Home"
        >
          <X className="size-3.5" />
          <span>Home</span>
        </button>
      </header>

      {/* Pure Black Minimal Login Stage matching Reference Screenshot */}
      <main className="flex flex-1 flex-col items-center justify-between px-5 pb-8 pt-4 sm:pb-12">
        {/* Centered Sculptural Logo + Wordmark */}
        <div
          className={
            isCompactQuickMode
              ? "flex flex-1 flex-col items-center justify-center pb-8 text-center"
              : "flex flex-col items-center justify-center py-4 text-center"
          }
        >
          <MyAIKnotMark className={isCompactQuickMode ? "size-16 text-white" : "size-12 text-white"} />
          <h1
            className={
              isCompactQuickMode
                ? "mt-5 text-[30px] sm:text-[32px] font-semibold tracking-[-0.02em] text-white"
                : "mt-3 text-2xl font-semibold tracking-[-0.02em] text-white"
            }
          >
            MyGen
          </h1>
        </div>

        {/* Bottom Action Column */}
        <div
          className={
            isCompactQuickMode
              ? "w-full max-w-[380px] mx-auto pb-2"
              : "w-full max-w-[420px] mx-auto my-auto pb-6"
          }
        >
          <FirebaseOtpSignIn
            onAuthenticated={handleAuthenticatedUser}
            onPendingOtpChange={(pending) => {
              pendingOtpFlowRef.current = pending;
            }}
            onSubmittingAuthChange={(submitting) => {
              isSubmittingAuthRef.current = submitting;
            }}
            onViewModeChange={setAuthViewMode}
          />
        </div>
      </main>
    </div>
  );
}
