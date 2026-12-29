import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/_authenticated/video")({
  component: VideoRedirect,
});

function VideoRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate({ to: "/imagination", replace: true });
  }, [navigate]);

  return (
    <div className="flex h-screen items-center justify-center bg-[#08090e] text-xs text-neutral-400">
      Redirecting to Imagination…
    </div>
  );
}
