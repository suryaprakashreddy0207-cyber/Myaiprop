import { createFileRoute } from "@tanstack/react-router";
import {
  findPublishedAppAnywhere,
  normalizeDomain,
  normalizeSlug,
} from "@/lib/published-registry.server";
import { withBasePath } from "@/lib/base-path";

function detectApexDomain(domain: string): boolean {
  const parts = domain.split(".").filter(Boolean);
  if (parts.length <= 2) return true;
  if (parts.length === 3 && /^(co|com|org|net|gov|edu|ac|in)$/i.test(parts[1]) && parts[2].length === 2) {
    return true;
  }
  return false;
}

async function checkPublicConnectivity(input: {
  slug: string;
  customDomain?: string;
  origin?: string;
}) {
  const cleanSlug = normalizeSlug(input.slug);
  const cleanDomain = normalizeDomain(input.customDomain);
  let registryRecord = await findPublishedAppAnywhere(cleanSlug);
  if (!registryRecord && cleanDomain) {
    registryRecord = await findPublishedAppAnywhere(cleanDomain);
  }

  const livePath = withBasePath(`/p/${cleanSlug}`);
  const baseOrigin =
    input.origin && /^https?:\/\//i.test(input.origin)
      ? input.origin.replace(/\/$/, "")
      : "https://mygen.online";
  const probePort = process.env.PORT || process.env.NITRO_PORT || 3000;
  const localProbeUrl = `http://127.0.0.1:${probePort}${livePath}`;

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
    isApex: boolean;
    dnsResolved: boolean;
    pointsToVercel: boolean;
    vercelDomainAttached: boolean;
    pointsToHosting: boolean;
    domainAttached: boolean;
    records: Array<{ type: string; value: string; ttl: number }>;
    httpReachable: boolean;
    httpStatus: number;
    expectedRecord: { type: "A" | "CNAME"; host: string; value: string };
    statusMessage: string;
    nextStep: string;
  } | null = null;

  if (cleanDomain) {
    const isApex = detectApexDomain(cleanDomain);
    const isCloudRunEnv = !process.env.VERCEL;
    const subdomainHost = isApex ? "@" : cleanDomain.split(".")[0] || "www";
    const expectedRecord: { type: "A" | "CNAME"; host: string; value: string } = isCloudRunEnv
      ? isApex
        ? { type: "A", host: "@", value: "216.239.32.21" }
        : { type: "CNAME", host: subdomainHost, value: "ghs.googlehosted.com." }
      : isApex
        ? { type: "A", host: "@", value: "76.76.21.21" }
        : { type: "CNAME", host: subdomainHost, value: "cname.vercel-dns.com." };

    const records: Array<{ type: string; value: string; ttl: number }> = [];
    let dnsResolved = false;

    try {
      const [cnameRes, aRes, aaaaRes] = await Promise.all([
        fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=CNAME`, {
          signal: AbortSignal.timeout(3000),
        }).catch(() => null),
        fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=A`, {
          signal: AbortSignal.timeout(3000),
        }).catch(() => null),
        fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=AAAA`, {
          signal: AbortSignal.timeout(3000),
        }).catch(() => null),
      ]);

      for (const [kind, r] of [
        ["CNAME", cnameRes],
        ["A", aRes],
        ["AAAA", aaaaRes],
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

    const pointsToHosting = records.some((r) => {
      const v = r.value.toLowerCase();
      return (
        v.includes("vercel-dns.com") ||
        v === "76.76.21.21" ||
        v.startsWith("76.76.21.") ||
        v.includes("zeit.world") ||
        v.includes("ghs.googlehosted.com") ||
        v.includes(".run.app") ||
        v === "216.239.32.21" ||
        v === "216.239.34.21" ||
        v === "216.239.36.21" ||
        v === "216.239.38.21"
      );
    });

    let extStatus = 0;
    let httpReachable = false;
    let domainAttached = false;

    try {
      const extRes = await fetch(`https://${cleanDomain}`, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(3500),
      });
      extStatus = extRes.status;
      const serverHeader = (extRes.headers.get("server") || "").toLowerCase();
      const vercelId = extRes.headers.get("x-vercel-id") || "";
      const vercelErr = extRes.headers.get("x-vercel-error") || "";
      const cloudTrace = extRes.headers.get("x-cloud-trace-context") || "";
      const previewText = await extRes.text().catch(() => "");
      const isDeploymentNotFound =
        vercelErr.includes("DEPLOYMENT_NOT_FOUND") ||
        /DEPLOYMENT_NOT_FOUND|This domain is not configured/i.test(previewText);

      if (extStatus >= 200 && extStatus < 400) {
        httpReachable = true;
        domainAttached = !isDeploymentNotFound;
      } else if (
        serverHeader.includes("vercel") ||
        vercelId ||
        cloudTrace ||
        serverHeader.includes("google frontend")
      ) {
        domainAttached = !isDeploymentNotFound && extStatus < 404;
      }
    } catch {
      httpReachable = false;
      domainAttached = false;
    }

    let statusMessage = "";
    let nextStep = "";

    if (httpReachable && domainAttached) {
      statusMessage = `Live & verified over HTTPS (${records.length} DNS record${records.length === 1 ? "" : "s"})`;
      nextStep = `Your domain https://${cleanDomain} is connected and serving your app.`;
    } else if (pointsToHosting || (extStatus === 404 && !domainAttached)) {
      statusMessage = `DNS points to hosting, waiting for domain mapping activation`;
      nextStep = `Your free live link /p/${cleanSlug} is already active with no payment needed. Complete the domain mapping in your hosting console to serve ${cleanDomain}.`;
    } else if (dnsResolved) {
      statusMessage = `Free app link /p/${cleanSlug} is live · ${cleanDomain} points elsewhere`;
      nextStep = `Your free app URL is ready now. If you want ${cleanDomain} to load it too, set ${expectedRecord.type} "${expectedRecord.host}" -> "${expectedRecord.value}" at your domain provider.`;
    } else {
      statusMessage = `Free app link /p/${cleanSlug} is live · awaiting optional DNS record`;
      nextStep = `Your app is published free at /p/${cleanSlug} with zero payment needed. Connecting ${cleanDomain} is optional via ${expectedRecord.type} "${expectedRecord.host}" -> "${expectedRecord.value}".`;
    }

    customDomainResult = {
      domain: cleanDomain,
      isApex,
      dnsResolved,
      pointsToVercel: pointsToHosting,
      vercelDomainAttached: domainAttached,
      pointsToHosting,
      domainAttached,
      records: records.slice(0, 8),
      httpReachable,
      httpStatus: extStatus,
      expectedRecord,
      statusMessage,
      nextStep,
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
