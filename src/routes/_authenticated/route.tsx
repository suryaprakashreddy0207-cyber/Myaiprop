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

    await ensureAuthReady();

    const isExplicitlyLoggedOut = localStorage.getItem("myaipro_user_logged_out") === "true";
    const hasFirebaseUser = Boolean(auth.currentUser);
    const hasLocalSession = Boolean(getActiveUserSession());

    if (isExplicitlyLoggedOut || (!hasFirebaseUser && !hasLocalSession)) {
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

  useEffect(() => {
    if (!mounted || loading) return;

    const isExplicitlyLoggedOut =
      typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
    const hasActiveAuth = !isExplicitlyLoggedOut && Boolean(user || auth.currentUser || session || getActiveUserSession() || isAuthenticated);

    if (!hasActiveAuth) {
      const cleanPath = stripBasePath(pathname || "/");
      navigate({
        to: "/auth",
        search: { redirect: cleanPath && cleanPath !== "/" ? cleanPath : undefined },
        replace: true,
      });
    }
  }, [mounted, loading, isAuthenticated, user, session, navigate, pathname]);

  if (!mounted || loading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#060c1d] font-sans text-blue-100 select-none">
        <div className="relative flex flex-col items-center space-y-4">
          <div className="relative flex size-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-[0_0_35px_rgba(59,130,246,0.5)] animate-pulse">
            <Sparkles className="size-7 fill-white text-white" />
          </div>
          <div className="flex items-center space-x-2 text-blue-300">
            <Loader2 className="size-4 animate-spin text-blue-400" />
            <span className="text-sm font-medium tracking-wide">
              Verifying Firebase session…
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-canvas text-ink">
      <div className="flex-1 flex flex-col min-h-0">
        <Outlet />
      </div>
    </div>
  );
}

function ProtectedRouteLayout() {
  return <ProtectedContent />;
}
