import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  establishUserSession,
  getActiveUserSession,
  normalizeEmailKey,
} from "@/lib/user-session";
import { auth, ensureAuthReady } from "@/lib/firebase";
import { withBasePath } from "@/lib/base-path";
import { onAuthStateChanged } from "firebase/auth";

function isUserAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  const isLoggedOut = localStorage.getItem("myaipro_user_logged_out") === "true";
  if (isLoggedOut) return false;
  return Boolean(auth.currentUser || getActiveUserSession());
}

function resolveQueuedDestination(preferBuild = false): "/build" | "/chat/default" {
  if (typeof window === "undefined") return "/chat/default";
  const queuedPrompt =
    sessionStorage.getItem("myaipro_builder_prompt_transfer") ||
    localStorage.getItem("myaipro_builder_prompt_transfer");
  return preferBuild || Boolean(queuedPrompt) ? "/build" : "/chat/default";
}

function ensureLocalSessionSynced() {
  if (typeof window === "undefined") return;
  const fbUser = auth.currentUser;
  if (!fbUser || getActiveUserSession()) return;
  const cleanEmail = normalizeEmailKey(
    fbUser.email || `${fbUser.uid}@users.myaipro.app`,
  );
  establishUserSession({
    email: cleanEmail,
    displayName: fbUser.displayName || cleanEmail.split("@")[0] || "User",
    photoURL: fbUser.photoURL,
    firebaseUid: fbUser.uid,
    mode: "signin",
  });
}

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    await ensureAuthReady();
    if (isUserAuthenticated()) {
      ensureLocalSessionSynced();
      const dest = resolveQueuedDestination();
      if (dest === "/build") {
        throw redirect({ to: "/build" });
      }
      throw redirect({ to: "/chat/$threadId", params: { threadId: "default" } });
    }
  },
  component: IndexPage,
});

function IndexPage() {
  const navigate = useNavigate();
  const [entryValue, setEntryValue] = useState("");
  const draftHydratedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!draftHydratedRef.current) {
      draftHydratedRef.current = true;
      try {
        const saved = localStorage.getItem("myaipro_draft_landing");
        if (saved) setEntryValue(saved);
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !draftHydratedRef.current) return;
    try {
      if (entryValue) {
        localStorage.setItem("myaipro_draft_landing", entryValue);
      } else {
        localStorage.removeItem("myaipro_draft_landing");
      }
    } catch {
      // ignore storage errors
    }
  }, [entryValue]);

  const enterAppIfAuthenticated = useCallback(
    (preferBuild = false) => {
      if (!isUserAuthenticated()) return false;
      ensureLocalSessionSynced();
      const dest = resolveQueuedDestination(preferBuild);
      if (dest === "/build") {
        navigate({ to: "/build", replace: true });
      } else {
        navigate({
          to: "/chat/$threadId",
          params: { threadId: "default" },
          replace: true,
        });
      }
      return true;
    },
    [navigate],
  );

  useEffect(() => {
    let active = true;

    void ensureAuthReady()
      .catch(() => null)
      .finally(() => {
        if (active) {
          enterAppIfAuthenticated();
        }
      });

    const unsubFirebase = onAuthStateChanged(auth, (fbUser) => {
      if (!active || !fbUser) return;
      enterAppIfAuthenticated();
    });

    const handleAuthChanged = () => {
      if (!active) return;
      enterAppIfAuthenticated();
    };
    window.addEventListener("myaipro_auth_changed", handleAuthChanged);

    return () => {
      active = false;
      unsubFirebase();
      window.removeEventListener("myaipro_auth_changed", handleAuthChanged);
    };
  }, [enterAppIfAuthenticated]);

  const persistPendingEntry = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    try {
      if (looksLikeEmail) {
        sessionStorage.setItem("myaipro_prefill_email", trimmed);
      } else {
        sessionStorage.setItem("myaipro_builder_prompt_transfer", trimmed);
        localStorage.setItem("myaipro_builder_prompt_transfer", trimmed);
      }
      localStorage.removeItem("myaipro_draft_landing");
    } catch {
      // ignore storage errors
    }
  };

  const handleGetStarted = (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = entryValue.trim();
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);

    if (trimmed) {
      persistPendingEntry(trimmed);
    }
    if (enterAppIfAuthenticated(Boolean(trimmed && !looksLikeEmail))) {
      return;
    }
    navigate({
      to: "/auth",
      search: trimmed && !looksLikeEmail ? { redirect: "/build" } : {},
    });
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#05060b] text-white font-sans antialiased">
      {/* Full-Bleed Alpine Twilight Sunrise Mountain & Mirror Lake Artwork */}
      <div className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden" aria-hidden="true">
        <img
          src={withBasePath("/assets/alpine-twilight-lake.jpg")}
          alt="Alpine twilight mountain range reflecting over a calm lake at sunrise"
          className="h-full w-full object-cover object-center"
          referrerPolicy="no-referrer"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 56%, rgba(0,0,0,0.06) 0%, rgba(5,6,11,0.34) 72%, rgba(3,4,8,0.62) 100%)",
          }}
        />
      </div>

      {/* Top Floating Dark-Glass Capsule Navbar with Subtle Orange Bottom Edge Glow */}
      <header className="relative z-10 mx-auto w-full max-w-6xl px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="relative mx-auto">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[7px] left-[6%] right-[6%] h-6 rounded-b-2xl border-b border-x border-orange-400/50"
          />
          <div className="relative flex h-14 items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#05060c]/75 px-5 sm:px-7 shadow-[0_18px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            <a
              href="/"
              className="text-[19px] font-bold tracking-tight text-white lowercase whitespace-nowrap shrink-0"
            >
              mygen
            </a>

            <button
              type="button"
              onClick={() => handleGetStarted()}
              className="rounded-xl border border-white/20 bg-white/[0.08] px-4 py-2 text-xs sm:text-[13px] font-semibold text-white hover:bg-white hover:text-neutral-950 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              Get early access
            </button>
          </div>
        </div>
      </header>

      {/* Center Focal Headline + Inline Email / Idea Form Over Horizon */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 text-center pb-8">
        <h1
          className="text-[clamp(2.55rem,7.2vw,5.15rem)] font-bold tracking-[-0.035em] leading-[1.03] bg-gradient-to-b from-white via-neutral-100 to-neutral-400 bg-clip-text text-transparent drop-shadow-[0_10px_32px_rgba(0,0,0,0.45)]"
          style={{ textWrap: "balance" }}
        >
          Think it. Build it.
        </h1>

        <form
          onSubmit={handleGetStarted}
          className="mt-7 flex w-full max-w-[440px] flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5"
        >
          <input
            type="text"
            value={entryValue}
            onChange={(e) => setEntryValue(e.target.value)}
            placeholder="you@company.com"
            aria-label="Email address"
            className="h-11 flex-1 rounded-xl border border-white/20 bg-[#12131a]/75 px-4 text-sm text-white placeholder:text-neutral-400 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl outline-none focus:border-orange-300/60 transition"
          />
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-white/20 bg-[#25262e]/85 px-5 text-[13px] font-semibold text-white shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl hover:bg-white hover:text-neutral-950 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            Get early access
          </button>
        </form>
      </main>

      {/* Bottom Right Distance Pill Matching Reference Composition */}
      <footer className="relative z-10 flex items-center justify-end px-4 pb-4 sm:px-6 sm:pb-5">
        <span className="rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-medium text-neutral-300 backdrop-blur-md">
          70 km
        </span>
      </footer>
    </div>
  );
}
