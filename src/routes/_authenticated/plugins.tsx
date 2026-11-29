import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/plugins")({
  component: PluginsRedirectPage,
});

function PluginsRedirectPage() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate({ to: "/projects", replace: true });
  }, [navigate]);

  return null;
}
