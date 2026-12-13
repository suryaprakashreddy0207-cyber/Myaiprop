import {
  createFileRoute,
  Outlet,
  redirect,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useFirebaseAuth } from "@/lib/auth-context";
import { getActiveUserSession } from "@/lib/user-session";
import { auth, ensureAuthReady } from "@/lib/firebase";
import { stripBasePath } from "@/lib/base-path";
import { Loader2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    if (typeof window === "undefined") {
      return;
    }

    const isExplicitlyLoggedOut = localStorage.getItem("myaipro_user_logged_out") === "true";
    if (isExplicitlyLoggedOut) {
      const cleanPath = stripBasePath(location.pathname || "/");
      throw redirect({
        to: "/auth",
        search: {
          redirect: cleanPath && cleanPath !== "/" ? cleanPath : undefined,
        },
      });
    }

    if (auth.currentUser || getActiveUserSession()) {
      void ensureAuthReady();
      return;
    }

    await ensureAuthReady();

    const hasFirebaseUser = Boolean(auth.currentUser);
    const hasLocalSession = Boolean(getActiveUserSession());

    if (!hasFirebaseUser && !hasLocalSession) {
      const cleanPath = stripBasePath(location.pathname || "/");
      throw redirect({
        to: "/auth",
        search: {
          redirect: cleanPath && cleanPath !== "/" ? cleanPath : undefined,
        },
      });
    }
  },
  component: ProtectedRouteLayout,
});

function ProtectedContent() {
  const { isAuthenticated, loading, user, session } = useFirebaseAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const liveAuthenticated =
    typeof window !== "undefined" &&
    localStorage.getItem("myaipro_user_logged_out") !== "true" &&
    Boolean(isAuthenticated || user || auth.currentUser || session || getActiveUserSession());

  useEffect(() => {
    if (!mounted || loading) return;

    if (!liveAuthenticated) {
      const cleanPath = stripBasePath(pathname || "/");
      navigate({
        to: "/auth",
        search: { redirect: cleanPath && cleanPath !== "/" ? cleanPath : undefined },
        replace: true,
      });
    }
  }, [mounted, loading, liveAuthenticated, navigate, pathname]);

  if (!mounted || (loading && !liveAuthenticated) || !liveAuthenticated) {
    return (
      <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[#141414] font-sans text-neutral-200 select-none">
        <div className="relative flex flex-col items-center space-y-4">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#141414] shadow-lg">
            <Sparkles className="size-6" />
          </div>
          <div className="flex items-center space-x-2 text-neutral-400">
            <Loader2 className="size-4 animate-spin text-neutral-300" />
            <span className="text-sm font-medium tracking-wide">
              Verifying session…
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[100dvh] w-full bg-[#141414] text-neutral-100">
      <div className="flex-1 flex flex-col min-h-0">
        <Outlet />
      </div>
    </div>
  );
}

function ProtectedRouteLayout() {
  return <ProtectedContent />;
}
