import { createFileRoute } from "@tanstack/react-router";
import crypto from "node:crypto";
import { withBasePath } from "@/lib/base-path";

const DEFAULT_GITHUB_CLIENT_ID = "Ov23liXolqNCQRgbswLm";
const DEV_APP_URL = "https://ais-dev-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app";
const SHARED_APP_URL = "https://ais-pre-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app";

function resolveAllowedOrigin(request: Request, explicitOrigin?: string | null): string {
  let configuredAppOrigin: string | null = null;
  if (process.env.APP_URL) {
    try {
      const appUrlParsed = new URL(process.env.APP_URL);
      if (appUrlParsed.protocol === "https:" || appUrlParsed.protocol === "http:") {
        configuredAppOrigin = appUrlParsed.origin;
      }
    } catch {
      // ignore invalid APP_URL
    }
  }

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  const forwardedOrigin = forwardedHost ? `${forwardedProto}://${forwardedHost}` : null;
  const reqOrigin = new URL(request.url).origin;

  const candidates = [explicitOrigin, configuredAppOrigin, forwardedOrigin, reqOrigin].filter(
    Boolean,
  ) as string[];

  for (const raw of candidates) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.origin;
      }
    } catch {
      // ignore invalid URL
    }
  }
  return configuredAppOrigin || reqOrigin || DEV_APP_URL;
}

export const Route = createFileRoute("/api/auth/github/url")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const reqUrl = new URL(request.url);
        const originParam = reqUrl.searchParams.get("origin");
        const baseOrigin = resolveAllowedOrigin(request, originParam);

        const clientId = process.env.GITHUB_CLIENT_ID || DEFAULT_GITHUB_CLIENT_ID;
        const hasClientSecret = Boolean(process.env.GITHUB_CLIENT_SECRET);
        const callbackPath = withBasePath("/api/auth/github/callback");
        const redirectUri = `${baseOrigin}${callbackPath}`;
        const state = crypto.randomBytes(12).toString("hex");

        const params = new URLSearchParams({
          client_id: clientId,
          redirect_uri: redirectUri,
          scope: "read:user user:email repo",
          state,
        });

        const url = `https://github.com/login/oauth/authorize?${params.toString()}`;

        return new Response(
          JSON.stringify({
            url,
            clientId,
            hasClientSecret,
            redirectUri,
            devCallbackUrl: `${DEV_APP_URL}${callbackPath}`,
            sharedCallbackUrl: `${SHARED_APP_URL}${callbackPath}`,
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        );
      },

      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const token = typeof body?.token === "string" ? body.token.trim() : "";

          if (!token) {
            return new Response(
              JSON.stringify({ success: false, error: "Please enter a valid GitHub access token." }),
              { status: 400, headers: { "Content-Type": "application/json" } },
            );
          }

          const userRes = await fetch("https://api.github.com/user", {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/vnd.github+json",
              "User-Agent": "myaipro-oauth",
            },
          });

          if (!userRes.ok) {
            return new Response(
              JSON.stringify({
                success: false,
                error: "GitHub rejected that token. Verify permissions and try again.",
              }),
              { status: 401, headers: { "Content-Type": "application/json" } },
            );
          }

          const ghUser: any = await userRes.json();
          let email = ghUser.email || "";

          if (!email) {
            try {
              const emailRes = await fetch("https://api.github.com/user/emails", {
                headers: {
                  Authorization: `Bearer ${token}`,
                  Accept: "application/vnd.github+json",
                  "User-Agent": "myaipro-oauth",
                },
              });
              if (emailRes.ok) {
                const emails: any[] = await emailRes.json();
                const primary = emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified) || emails[0];
                if (primary?.email) {
                  email = primary.email;
                }
              }
            } catch {
              // fallback below
            }
          }

          if (!email) {
            email = `${ghUser.login || ghUser.id}@users.noreply.github.com`;
          }

          return new Response(
            JSON.stringify({
              success: true,
              token,
              user: {
                id: ghUser.id,
                login: ghUser.login,
                name: ghUser.name || ghUser.login,
                email,
                avatar_url: ghUser.avatar_url || null,
              },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        } catch (err: any) {
          return new Response(
            JSON.stringify({ success: false, error: err?.message || "GitHub verification failed." }),
            { status: 500, headers: { "Content-Type": "application/json" } },
          );
        }
      },
    },
  },
});
