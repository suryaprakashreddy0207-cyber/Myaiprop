import { createFileRoute } from "@tanstack/react-router";
import { withBasePath } from "@/lib/base-path";

const DEFAULT_GITHUB_CLIENT_ID = "Ov23liXolqNCQRgbswLm";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function popupResultHtml(payload: Record<string, unknown>, statusText: string): Response {
  const safeJson = JSON.stringify(payload).replace(/</g, "\\u003c");
  const safeStatusText = escapeHtml(statusText);
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>GitHub Sign In — My AI Pro</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #060c1d; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
    .card { max-width: 360px; padding: 24px; border-radius: 16px; border: 1px solid rgba(59,130,246,0.25); background: #0a1530; text-align: center; }
    h1 { font-size: 16px; margin: 0 0 8px; }
    p { font-size: 13px; color: #94a3b8; margin: 0; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="card">
    <h1>GitHub Authentication</h1>
    <p>${safeStatusText}</p>
  </div>
  <script>
    (function () {
      var data = ${safeJson};
      try {
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage(data, "*");
          setTimeout(function () { window.close(); }, 350);
          return;
        }
      } catch (e) {}
      if (data.type === "GITHUB_OAUTH_SUCCESS") {
        window.location.href = ${JSON.stringify(withBasePath("/auth"))};
      }
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

export const Route = createFileRoute("/api/auth/github/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get("code");
        const error = url.searchParams.get("error");
        const errorDesc = url.searchParams.get("error_description");

        if (error) {
          return popupResultHtml(
            {
              type: "GITHUB_OAUTH_ERROR",
              error,
              errorDescription: errorDesc || error,
            },
            `GitHub sign-in was cancelled or denied (${error}). You can close this window.`,
          );
        }

        if (!code) {
          return popupResultHtml(
            {
              type: "GITHUB_OAUTH_ERROR",
              error: "missing_code",
              errorDescription: "No authorization code returned from GitHub.",
            },
            "Missing GitHub authorization code. Please close this window and retry.",
          );
        }

        const clientId = process.env.GITHUB_CLIENT_ID || DEFAULT_GITHUB_CLIENT_ID;
        const clientSecret = process.env.GITHUB_CLIENT_SECRET;

        if (!clientSecret) {
          return popupResultHtml(
            {
              type: "GITHUB_OAUTH_NEEDS_SECRET",
              clientId,
              code,
            },
            "GitHub authorized your app, but GITHUB_CLIENT_SECRET is not configured on the server yet.",
          );
        }

        try {
          const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              client_id: clientId,
              client_secret: clientSecret,
              code,
            }),
          });

          const tokenData: any = await tokenRes.json();
          if (!tokenData?.access_token) {
            return popupResultHtml(
              {
                type: "GITHUB_OAUTH_ERROR",
                error: tokenData?.error || "token_exchange_failed",
                errorDescription: tokenData?.error_description || "Failed to exchange GitHub code for token.",
              },
              tokenData?.error_description || "Could not complete GitHub token exchange.",
            );
          }

          const accessToken = tokenData.access_token as string;
          const userRes = await fetch("https://api.github.com/user", {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              Accept: "application/vnd.github+json",
              "User-Agent": "myaipro-oauth",
            },
          });

          const ghUser: any = await userRes.json();
          let email = ghUser?.email || "";

          if (!email) {
            try {
              const emailsRes = await fetch("https://api.github.com/user/emails", {
                headers: {
                  Authorization: `Bearer ${accessToken}`,
                  Accept: "application/vnd.github+json",
                  "User-Agent": "myaipro-oauth",
                },
              });
              if (emailsRes.ok) {
                const emails: any[] = await emailsRes.json();
                const primary = emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified) || emails[0];
                if (primary?.email) {
                  email = primary.email;
                }
              }
            } catch {
              // ignore
            }
          }

          if (!email) {
            email = `${ghUser?.login || ghUser?.id || "github"}@users.noreply.github.com`;
          }

          return popupResultHtml(
            {
              type: "GITHUB_OAUTH_SUCCESS",
              token: accessToken,
              user: {
                id: ghUser?.id,
                login: ghUser?.login,
                name: ghUser?.name || ghUser?.login || "GitHub User",
                email,
                avatar_url: ghUser?.avatar_url || null,
              },
            },
            "Authentication successful! Returning to My AI Pro…",
          );
        } catch (err: any) {
          return popupResultHtml(
            {
              type: "GITHUB_OAUTH_ERROR",
              error: "oauth_callback_exception",
              errorDescription: err?.message || "Unexpected OAuth callback error.",
            },
            "Unexpected error completing GitHub sign-in.",
          );
        }
      },
    },
  },
});
