import { createStart, createMiddleware } from "@tanstack/react-start";
import { isRedirect, isNotFound } from "@tanstack/react-router";

import { isAbortError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { stripBasePath } from "./lib/base-path";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

const errorMiddleware = createMiddleware().server(async ({ next, request }) => {
  try {
    return await next();
  } catch (error: any) {
    // Client disconnected / aborted in-flight request — return 499 without throwing into h3
    if (request?.signal?.aborted || isAbortError(error)) {
      return new Response(null, { status: 499, statusText: "Client Closed Request" });
    }

    // Never intercept redirects, not-founds, or intentional HTTP responses
    if (
      isRedirect(error) ||
      isNotFound(error) ||
      error instanceof Response ||
      (error != null &&
        typeof error === "object" &&
        ("statusCode" in error || "status" in error || "options" in error))
    ) {
      throw error;
    }

    console.error("Server request error:", error);

    const url = request?.url ? new URL(request.url, "http://localhost") : null;
    const normalizedPath = url ? stripBasePath(url.pathname) : "";
    const isJsonEndpoint =
      normalizedPath.startsWith("/_serverFn") ||
      normalizedPath.startsWith("/api/") ||
      (request?.headers?.get("accept") || "").includes("application/json");

    if (isJsonEndpoint) {
      return new Response(
        JSON.stringify({
          error: error instanceof Error ? error.message : "Server request failed",
        }),
        {
          status: 500,
          headers: { "content-type": "application/json; charset=utf-8" },
        },
      );
    }

    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [errorMiddleware],
}));
