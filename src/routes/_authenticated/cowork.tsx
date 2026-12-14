import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

function CoworkRedirectToChat() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate({ to: "/chat", replace: true });
  }, [navigate]);
  return null;
}

export const Route = createFileRoute("/_authenticated/cowork")({
  head: () => ({
    meta: [
      { title: "MyGen Task — Integrated Universal Assistant" },
      { name: "description", content: "MyGen Task is integrated inside AI Chat for confirmation-gated app installs, walk-to-app control, downloads, Python/JS code, and painting." },
    ],
  }),
  component: CoworkRedirectToChat,
});
