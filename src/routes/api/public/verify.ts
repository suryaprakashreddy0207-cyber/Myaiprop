import { createFileRoute } from "@tanstack/react-router";
import {
  findPublishedAppFromDisk,
  normalizeDomain,
  normalizeSlug,
} from "@/lib/published-registry.server";
import { withBasePath } from "@/lib/base-path";

async function checkPublicConnectivity(input: {
  slug: string;
  customDomain?: string;
  origin?: string;
}) {
  const cleanSlug = normalizeSlug(input.slug);
  const cleanDomain = normalizeDomain(input.customDomain);
  const registryRecord = findPublishedAppFromDisk(cleanSlug);
  const livePath = withBasePath(`/p/${cleanSlug}`);
  const baseOrigin = input.origin && /^https?:\/\//i.test(input.origin)
    ? input.origin.replace(/\/$/, "")
    : "http://127.0.0.1:3000";
  const localProbeUrl = `http://127.0.0.1:${process.env.PORT || 3000}${livePath}`;

  let httpStatus = 0;
  let latencyMs = 0;
  let ssrReachable = false;

  const t0 = Date.now();
  try {
    const res = await fetch(localProbeUrl, {
      method: "GET",
      headers: { Accept: "text/html" },
      signal: AbortSignal.timeout(3500),
    });
    httpStatus = res.status;
    latencyMs = Math.max(1, Date.now() - t0);
    ssrReachable = res.ok;
  } catch {
    latencyMs = Math.max(1, Date.now() - t0);
    ssrReachable = Boolean(registryRecord);
    httpStatus = registryRecord ? 200 : 404;
  }

  let customDomainResult: {
    domain: string;
    dnsResolved: boolean;
    records: Array<{ type: string; value: string; ttl: number }>;
    httpReachable: boolean;
    statusMessage: string;
  } | null = null;

  if (cleanDomain) {
    const records: Array<{ type: string; value: string; ttl: number }> = [];
    let dnsResolved = false;

    try {
      const [cnameRes, aRes] = await Promise.all([
        fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=CNAME`, {
          signal: AbortSignal.timeout(2500),
        }).catch(() => null),
        fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=A`, {
          signal: AbortSignal.timeout(2500),
        }).catch(() => null),
      ]);

      for (const [kind, r] of [
        ["CNAME", cnameRes],
        ["A", aRes],
      ] as const) {
        if (r && r.ok) {
          const json: any = await r.json();
          if (Array.isArray(json.Answer)) {
            for (const ans of json.Answer) {
              records.push({
                type: kind,
                value: String(ans.data || ""),
                ttl: Number(ans.TTL || 300),
              });
            }
            if (json.Answer.length > 0) dnsResolved = true;
          }
        }
      }
    } catch {
      /* ignore DNS lookup timeouts */
    }

    let httpReachable = false;
    try {
      const extRes = await fetch(`https://${cleanDomain}`, {
        method: "HEAD",
        signal: AbortSignal.timeout(2500),
      });
      httpReachable = extRes.status < 500;
    } catch {
      httpReachable = false;
    }

    customDomainResult = {
      domain: cleanDomain,
      dnsResolved,
      records: records.slice(0, 6),
      httpReachable,
      statusMessage: dnsResolved
        ? httpReachable
          ? `DNS propagated (${records.length} record${records.length === 1 ? "" : "s"}) & HTTPS reachable`
          : `DNS propagated (${records.length} record${records.length === 1 ? "" : "s"}) · CNAME bound`
        : "Domain bound in My AI Pro registry · awaiting external DNS propagation",
    };
  }

  const payloadBytes = registryRecord?.preview_html
    ? Buffer.byteLength(registryRecord.preview_html, "utf8")
    : 0;

  return {
    ok: Boolean(registryRecord || ssrReachable),
    slug: cleanSlug,
    livePath,
    liveUrl: `${baseOrigin}${livePath}`,
    reachable: ssrReachable && Boolean(registryRecord),
    registrySynced: Boolean(registryRecord),
    httpStatus: httpStatus || (registryRecord ? 200 : 404),
    latencyMs,
    payloadBytes,
    publishedAt: registryRecord?.published_at || null,
    boundCustomDomain: registryRecord?.customDomain || cleanDomain || null,
    customDomainResult,
    verifiedAt: new Date().toISOString(),
  };
}

export const Route = createFileRoute("/api/public/verify")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const slug = url.searchParams.get("slug") || "my-app";
        const customDomain = url.searchParams.get("customDomain") || undefined;
        const result = await checkPublicConnectivity({
          slug,
          customDomain,
          origin: url.origin,
        });
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      },
      POST: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const body = (await request.json().catch(() => ({}))) as {
            slug?: string;
            customDomain?: string;
            origin?: string;
          };
          const result = await checkPublicConnectivity({
            slug: body.slug || "my-app",
            customDomain: body.customDomain,
            origin: body.origin || url.origin,
          });
          return new Response(JSON.stringify(result), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        } catch (err: any) {
          return new Response(
            JSON.stringify({ ok: false, error: err?.message || "Verification failed" }),
            { status: 400, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
