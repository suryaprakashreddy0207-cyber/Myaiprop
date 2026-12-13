import { createFileRoute } from "@tanstack/react-router";

const BLOCKED_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^169\.254\./,
  /^0\.0\.0\.0$/,
  /^::1$/,
  /^\[?fe80:/i,
  /^\[?fc00:/i,
  /^\[?fd00:/i,
  /\.local$/i,
  /\.internal$/i,
];

function isAllowedRemoteImageUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    const hostname = parsed.hostname.toLowerCase();
    if (!hostname || BLOCKED_HOST_PATTERNS.some((re) => re.test(hostname))) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export const Route = createFileRoute("/api/image-proxy")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const reqUrl = new URL(request.url);
        const target = reqUrl.searchParams.get("url") || "";
        const parsed = isAllowedRemoteImageUrl(target);
        if (!parsed) {
          return new Response("Invalid image URL", { status: 400 });
        }

        try {
          let currentUrl = parsed;
          let upstream: Response | null = null;

          for (let hops = 0; hops < 3; hops++) {
            const res = await fetch(currentUrl.toString(), {
              redirect: "manual",
              signal: AbortSignal.timeout(7000),
              headers: {
                "User-Agent":
                  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
                Accept: "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
                Referer: `${currentUrl.origin}/`,
              },
            });

            if (res.status >= 300 && res.status < 400) {
              const location = res.headers.get("location");
              if (!location) {
                return new Response("Invalid redirect response", { status: 502 });
              }
              const nextParsed = isAllowedRemoteImageUrl(
                new URL(location, currentUrl).toString(),
              );
              if (!nextParsed) {
                return new Response("Redirect target is not allowed", { status: 400 });
              }
              currentUrl = nextParsed;
              continue;
            }

            upstream = res;
            break;
          }

          if (!upstream || !upstream.ok) {
            return new Response("Failed to fetch remote image", { status: 502 });
          }

          const contentType = upstream.headers.get("content-type") || "image/jpeg";
          if (!contentType.toLowerCase().startsWith("image/")) {
            return new Response("Upstream resource is not an image", { status: 415 });
          }

          const bytes = await upstream.arrayBuffer();
          if (bytes.byteLength === 0 || bytes.byteLength > 15 * 1024 * 1024) {
            return new Response("Image size out of range", { status: 413 });
          }

          return new Response(bytes, {
            status: 200,
            headers: {
              "Content-Type": contentType,
              "Cache-Control": "public, max-age=3600",
              "Access-Control-Allow-Origin": "*",
            },
          });
        } catch {
          return new Response("Image proxy timeout", { status: 504 });
        }
      },
    },
  },
});
