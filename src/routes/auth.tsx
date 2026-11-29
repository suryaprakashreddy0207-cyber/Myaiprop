import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useCallback, useRef } from "react";
import {
  auth,
  db,
  ensureAuthReady,
  getGoogleRedirectResult,
  handleFirestoreError,
  OperationType,
} from "@/lib/firebase";
import { stripBasePath, withBasePath } from "@/lib/base-path";
import {
  onAuthStateChanged,
  isSignInWithEmailLink,
  signInWithEmailLink,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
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
      if (search?.redirect) {
        throw redirect({ to: stripBasePath(search.redirect) as any });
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
  if (!auth.currentUser || auth.currentUser.uid !== user.uid) return;
  const path = `users/${user.uid}`;
  try {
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
    ).catch((error) => {
      try {
        handleFirestoreError(error, OperationType.WRITE, path);
      } catch {
        // Logged via handleFirestoreError; keep post-login navigation non-blocking
      }
    });
  } catch {
    // ignore background sync failures
  }
}

function AuthPage() {
  const navigate = useNavigate();
  const { redirect: redirectTarget } = Route.useSearch();

  const pendingOtpFlowRef = useRef(false);
  const isSubmittingAuthRef = useRef(false);

  const handleAuthenticatedUser = useCallback(
    async (payload: AuthenticatedUserPayload) => {
      const cleanEmail = normalizeEmailKey(payload.email);

      let isOldUser = payload.modeHint !== "signup";
      if (payload.firebaseUid && auth.currentUser?.uid === payload.firebaseUid) {
        const userPath = `users/${payload.firebaseUid}`;
        try {
          const userSnap = await getDoc(doc(db, "users", payload.firebaseUid));
          if (userSnap.exists()) {
            isOldUser = true;
          }
        } catch (error) {
          try {
            handleFirestoreError(error, OperationType.GET, userPath);
          } catch {
            // Logged via handleFirestoreError
          }
        }
      }

      const session = establishUserSession({
        email: cleanEmail,
        password: payload.password,
        displayName: payload.displayName || cleanEmail.split("@")[0],
        photoURL: payload.photoURL ?? null,
        firebaseUid: payload.firebaseUid,
        mode: payload.modeHint || (isOldUser ? "signin" : "signup"),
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

      toast.success(
        session.isNewUser
          ? `Welcome to My AI Pro, ${session.displayName}`
          : `Welcome back, ${session.displayName}`,
      );

      if (redirectTarget) {
        navigate({ to: redirectTarget as any, replace: true });
      } else {
        navigate({ to: "/chat/$threadId", params: { threadId: "default" }, replace: true });
      }
    },
    [navigate, redirectTarget],
  );

  useEffect(() => {
    const isExplicitlyLoggedOut =
      typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
    if (isExplicitlyLoggedOut) {
      return;
    }

    const existingSession = getActiveUserSession();
    if (existingSession) {
      if (redirectTarget) {
        navigate({ to: redirectTarget as any, replace: true });
      } else {
        navigate({ to: "/chat/$threadId", params: { threadId: "default" }, replace: true });
      }
      return;
    }

    // Complete incoming Firebase Google OAuth redirect result if returning from redirect
    getGoogleRedirectResult()
      .then(async (res) => {
        if (res?.user) {
          const userEmail = res.user.email || `${res.user.uid}@gmail.com`;
          await handleAuthenticatedUser({
            email: userEmail,
            displayName: res.user.displayName || userEmail.split("@")[0],
            photoURL: res.user.photoURL,
            firebaseUid: res.user.uid,
            modeHint: "google",
            otpVerified: Boolean(res.user.emailVerified),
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

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      const userLoggedOut =
        typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
      if (
        !userLoggedOut &&
        !pendingOtpFlowRef.current &&
        !isSubmittingAuthRef.current &&
        fbUser &&
        fbUser.email
      ) {
        await handleAuthenticatedUser({
          email: fbUser.email,
          displayName: fbUser.displayName || fbUser.email.split("@")[0],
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
                src={withBasePath("/logo.png")}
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
                Sign in with Google, or enter your email and password to receive a 6-digit
                verification PIN before entering your workspace.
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
              <span className="text-sm font-semibold text-slate-200">AI Chat &amp; Workspace</span>
              <span className="text-xs text-slate-400">Live search, code preview &amp; projects</span>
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
                  src={withBasePath("/logo.png")}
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

            <FirebaseOtpSignIn
              onAuthenticated={handleAuthenticatedUser}
              onPendingOtpChange={(pending) => {
                pendingOtpFlowRef.current = pending;
              }}
              onSubmittingAuthChange={(submitting) => {
                isSubmittingAuthRef.current = submitting;
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
