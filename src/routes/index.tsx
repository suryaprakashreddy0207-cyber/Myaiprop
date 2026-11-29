import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { getActiveUserSession } from "@/lib/user-session";
import { auth, ensureAuthReady } from "@/lib/firebase";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    await ensureAuthReady();
    const isLoggedOut = localStorage.getItem("myaipro_user_logged_out") === "true";
    const hasSession = Boolean(auth.currentUser || getActiveUserSession());
    if (isLoggedOut || !hasSession) {
      throw redirect({ to: "/auth" });
    }
    throw redirect({ to: "/chat/$threadId", params: { threadId: "default" } });
  },
  component: IndexPage,
});

function IndexPage() {
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    ensureAuthReady()
      .catch(() => null)
      .finally(() => {
        if (!active) return;
        const isLoggedOut =
          typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
        const session = getActiveUserSession();
        if (isLoggedOut || (!session && !auth.currentUser)) {
          navigate({ to: "/auth", replace: true });
          return;
        }
        navigate({
          to: "/chat/$threadId",
          params: { threadId: "default" },
          replace: true,
        });
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#060c1d] text-blue-200">
      <Loader2 className="size-6 animate-spin text-blue-400" />
    </div>
  );
}
