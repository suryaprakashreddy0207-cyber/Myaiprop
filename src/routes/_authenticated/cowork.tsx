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
      { title: "My AI Agent — Integrated Chatbot Assistant" },
      { name: "description", content: "My AI Agent is integrated directly inside AI Chat for live tasks, browsers, apps, and voice assistance." },
    ],
  }),
  component: CoworkRedirectToChat,
});
