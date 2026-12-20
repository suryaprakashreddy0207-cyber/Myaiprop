import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  establishUserSession,
  getActiveUserSession,
  normalizeEmailKey,
} from "@/lib/user-session";
import { auth, ensureAuthReady } from "@/lib/firebase";
import { withBasePath } from "@/lib/base-path";
import { onAuthStateChanged } from "firebase/auth";
import { Lock } from "lucide-react";
import {
  MyAIDesignHero,
  type DesignModelId,
  type DesignPlatformMode,
} from "@/components/myai-design-hero";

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
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<DesignPlatformMode>("app");
  const [selectedModel, setSelectedModel] = useState<DesignModelId>("terra");
  const [loginRequiredNotice, setLoginRequiredNotice] = useState<string | null>(null);
  const draftHydratedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!draftHydratedRef.current) {
      draftHydratedRef.current = true;
      try {
        const saved = localStorage.getItem("myaipro_draft_landing");
        if (saved) setPrompt(saved);
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !draftHydratedRef.current) return;
    try {
      if (prompt) {
        localStorage.setItem("myaipro_draft_landing", prompt);
      } else {
        localStorage.removeItem("myaipro_draft_landing");
      }
    } catch {
      // ignore storage errors
    }
  }, [prompt]);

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

  const persistPendingPrompt = (text: string) => {
    const trimmed = text.trim();
    try {
      if (trimmed) {
        sessionStorage.setItem("myaipro_builder_prompt_transfer", trimmed);
        localStorage.setItem("myaipro_builder_prompt_transfer", trimmed);
        localStorage.removeItem("myaipro_draft_landing");
      }
      sessionStorage.setItem("myaipro_landing_mode", mode);
      sessionStorage.setItem("myaipro_landing_model", selectedModel);
      localStorage.setItem("myaipro_landing_mode", mode);
      localStorage.setItem("myaipro_landing_model", selectedModel);
    } catch {
      // ignore storage quota errors
    }
  };

  const openLoginInterface = (withBuildRedirect: boolean) => {
    if (prompt.trim()) {
      persistPendingPrompt(prompt);
    }
    if (enterAppIfAuthenticated(withBuildRedirect)) {
      return;
    }
    navigate({
      to: "/auth",
      search: withBuildRedirect ? { redirect: "/build" } : {},
    });
  };

  const handlePromptAction = (reason?: string) => {
    const trimmed = prompt.trim();
    if (trimmed) {
      persistPendingPrompt(trimmed);
    }
    if (enterAppIfAuthenticated(Boolean(trimmed))) {
      return;
    }
    setLoginRequiredNotice(
      reason ||
        (trimmed
          ? "Please log in to continue generating your design from this prompt."
          : "Please log in to enter a prompt and start designing."),
    );
  };

  return (
    <MyAIDesignHero
      header={
        <header className="flex items-center justify-between px-6 py-5 sm:px-10 sm:py-7">
          <div className="flex items-center gap-3 shrink-0">
            <img
              src={withBasePath("/logo.png")}
              alt="MyGen Logo"
              className="size-8 rounded-xl object-cover ring-1 ring-white/15"
            />
            <span className="text-[22px] font-semibold tracking-tight text-white whitespace-nowrap">
              MyGen
            </span>
            <span className="rounded-full border border-white/25 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium tracking-[0.1em] text-white/80 uppercase whitespace-nowrap">
              BETA
            </span>
          </div>

          <button
            type="button"
            onClick={() => openLoginInterface(false)}
            className="rounded-full bg-white px-6 py-2 text-sm font-medium text-neutral-950 shadow-sm hover:bg-neutral-200 active:scale-[0.98] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            Try now
          </button>
        </header>
      }
      prompt={prompt}
      onPromptChange={(val) => {
        setPrompt(val);
        if (loginRequiredNotice) setLoginRequiredNotice(null);
      }}
      onSubmitPrompt={() => handlePromptAction()}
      mode={mode}
      onModeChange={setMode}
      selectedModel={selectedModel}
      onModelChange={setSelectedModel}
      onPlusClick={() => handlePromptAction("Please log in to attach files or images.")}
      onVoiceClick={() => handlePromptAction("Please log in to use voice input.")}
      inlineBanner={
        loginRequiredNotice ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-400/35 bg-indigo-500/15 px-3.5 py-2.5 text-left animate-in fade-in slide-in-from-bottom-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/25 text-indigo-200">
                <Lock className="size-3.5" />
              </div>
              <p className="text-xs sm:text-[13px] text-indigo-100 leading-snug">
                {loginRequiredNotice}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLoginRequiredNotice(null)}
                className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white transition cursor-pointer"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={() => openLoginInterface(Boolean(prompt.trim()))}
                className="rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-950 shadow hover:bg-neutral-200 transition cursor-pointer whitespace-nowrap"
              >
                Log in
              </button>
            </div>
          </div>
        ) : undefined
      }
    />
  );
}
