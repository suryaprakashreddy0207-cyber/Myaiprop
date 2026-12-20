export type DiagnosticStepStatus = "pass" | "warn" | "fail" | "blocked";

export interface DiagnosticCheckStep {
  id: string;
  label: string;
  status: DiagnosticStepStatus;
  detail: string;
  latencyMs?: number;
}

export interface DeviceDiagnosticReport {
  ranAt: string;
  online: boolean;
  connectionType: string;
  effectiveType: string;
  downlinkMbps: number | null;
  rttMs: number | null;
  tvIpTested?: string;
  reachableGateway?: string | null;
  steps: DiagnosticCheckStep[];
  summaryForAi: string;
}

export function wantsDeviceDiagnostics(prompt: string): {
  match: boolean;
  targetHint: "wifi" | "tv" | "device" | "mixed";
  suggestedIp?: string;
} {
  const raw = (prompt || "").trim();
  if (!raw || raw.length > 800) {
    return { match: false, targetHint: "device" };
  }
  const lower = raw.toLowerCase();

  // Do NOT hijack software-building or general encyclopedia questions
  if (
    /\b(build|create|make|write\s+(?:a\s+)?(?:app|code|website|program|script|react|html)|explain\s+how\s+wi-?fi\s+works|what\s+is\s+wi-?fi)\b/i.test(
      lower,
    )
  ) {
    return { match: false, targetHint: "device" };
  }

  const hasDeviceTarget =
    /\b(wi-?fi|wifi|router|modem|network|internet\s+connection|dns|lan|hotspot|my\s+tv|smart\s*tv|android\s*tv|fire\s*tv|samsung\s*tv|lg\s*tv|chromecast|roku|casting|screen\s*mirror|my\s+device|my\s+phone|my\s+laptop|bluetooth)\b/i.test(
      lower,
    );
  const hasDiagnosticVerb =
    /\b(check|test|scan|inspect|diagnose|troubleshoot|fix|error|issue|problem|not\s+working|no\s+internet|disconnected|dropping|slow|can'?t\s+connect|unable\s+to\s+connect|what'?s\s+wrong|what\s+is\s+wrong|what\s+is\s+the\s+error|connected\s+to)\b/i.test(
      lower,
    );

  if (!hasDeviceTarget || !hasDiagnosticVerb) {
    return { match: false, targetHint: "device" };
  }

  const ipMatch = raw.match(/\b((?:192\.168|10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1]))\.\d{1,3}\.\d{1,3})\b/);
  const hasWifi = /\b(wi-?fi|wifi|router|modem|dns|internet|network|hotspot)\b/i.test(lower);
  const hasTv = /\b(tv|chromecast|roku|casting|mirror)\b/i.test(lower);

  const targetHint =
    hasWifi && hasTv ? "mixed" : hasTv ? "tv" : hasWifi ? "wifi" : "device";

  return {
    match: true,
    targetHint,
    suggestedIp: ipMatch?.[1],
  };
}

async function timedProbe(
  url: string,
  options: { timeoutMs?: number; mode?: RequestMode; headers?: Record<string, string> } = {},
): Promise<{ ok: boolean; status?: number; latencyMs: number; timedOut: boolean; error?: string }> {
  const timeoutMs = options.timeoutMs ?? 2200;
  const start = performance.now();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      mode: options.mode ?? "no-cors",
      cache: "no-store",
      headers: options.headers,
      signal: ctrl.signal,
    });
    const latencyMs = Math.round(performance.now() - start);
    return { ok: true, status: res.status, latencyMs, timedOut: false };
  } catch (err: any) {
    const latencyMs = Math.round(performance.now() - start);
    const timedOut = err?.name === "AbortError";
    return {
      ok: false,
      latencyMs,
      timedOut,
      error: err?.message || "Blocked or unreachable",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function runDeviceNetworkDiagnostics(options?: {
  tvIp?: string;
}): Promise<DeviceDiagnosticReport> {
  const steps: DiagnosticCheckStep[] = [];
  const nav = typeof navigator !== "undefined" ? (navigator as any) : {};
  const conn = nav.connection || nav.mozConnection || nav.webkitConnection || null;

  const online = typeof nav.onLine === "boolean" ? nav.onLine : true;
  const connectionType = String(conn?.type || "unknown");
  const effectiveType = String(conn?.effectiveType || "unknown");
  const downlinkMbps = typeof conn?.downlink === "number" ? conn.downlink : null;
  const rttMs = typeof conn?.rtt === "number" ? conn.rtt : null;

  // 1. Browser & Radio Telemetry
  steps.push({
    id: "radio",
    label: "Device Interface & Wi-Fi Link",
    status: !online ? "fail" : rttMs !== null && rttMs > 250 ? "warn" : "pass",
    detail: !online
      ? "Browser reports device is offline (no active Wi-Fi/cellular link)."
      : `Online · Link=${effectiveType}${connectionType !== "unknown" ? ` (${connectionType})` : ""}${downlinkMbps !== null ? `, ~${downlinkMbps} Mbps` : ""}${rttMs !== null ? `, RTT ${rttMs} ms` : ""}`,
    latencyMs: rttMs ?? undefined,
  });

  // 2. App Server Health Check
  const appProbe = await timedProbe("/api/health", { timeoutMs: 3500, mode: "same-origin" });
  steps.push({
    id: "app_host",
    label: "Active Connection to App Host",
    status: appProbe.ok && (appProbe.status || 200) < 500 ? "pass" : "fail",
    detail: appProbe.ok
      ? `Reachable (HTTP ${appProbe.status || 200}) in ${appProbe.latencyMs} ms`
      : `Failed to reach host (${appProbe.error || "timeout"})`,
    latencyMs: appProbe.latencyMs,
  });

  // 3. DNS + External Internet Check (Cloudflare DoH + 1.1.1.1)
  const [dohProbe, rawIpProbe] = await Promise.all([
    timedProbe("https://cloudflare-dns.com/dns-query?name=example.com&type=A", {
      timeoutMs: 3500,
      mode: "cors",
      headers: { Accept: "application/dns-json" },
    }),
    timedProbe("https://1.1.1.1/cdn-cgi/trace", {
      timeoutMs: 3500,
      mode: "no-cors",
    }),
  ]);

  let dnsStatus: DiagnosticStepStatus = "pass";
  let dnsDetail = "";
  if (dohProbe.ok && dohProbe.status === 200) {
    dnsDetail = `Public internet & DNS resolution working (${dohProbe.latencyMs} ms).`;
  } else if (rawIpProbe.ok && !dohProbe.ok) {
    dnsStatus = "fail";
    dnsDetail = `Raw IP reachable (${rawIpProbe.latencyMs} ms), but DNS lookup failed — router/ISP DNS server is likely misconfigured.`;
  } else if (!rawIpProbe.ok && !dohProbe.ok) {
    dnsStatus = online ? "warn" : "fail";
    dnsDetail = `External internet probe failed (${dohProbe.error || "no route / captive portal"}). Check router WAN or login portal.`;
  } else {
    dnsStatus = "warn";
    dnsDetail = `Internet partially reachable (${rawIpProbe.latencyMs} ms), DNS endpoint returned HTTP ${dohProbe.status ?? "blocked"}.`;
  }
  steps.push({
    id: "dns_inet",
    label: "External Internet & DNS Resolution",
    status: dnsStatus,
    detail: dnsDetail,
    latencyMs: dohProbe.latencyMs,
  });

  // 4. Local Wi-Fi Gateway / Router Subnet Probe
  const isHttpsPage = typeof window !== "undefined" && window.location.protocol === "https:";
  const gatewayCandidates = ["192.168.1.1", "192.168.0.1", "192.168.1.254", "10.0.0.1"];
  const gwResults = await Promise.all(
    gatewayCandidates.map(async (ip) => {
      const res = await timedProbe(`http://${ip}/`, { timeoutMs: 1300, mode: "no-cors" });
      return { ip, ...res };
    }),
  );
  const fastGw = gwResults.find((g) => g.ok || (!g.timedOut && g.latencyMs < 600));
  const reachableGateway = fastGw?.ip || null;

  steps.push({
    id: "gateway",
    label: "Local Wi-Fi Router / Gateway Check",
    status: fastGw?.ok ? "pass" : isHttpsPage ? "blocked" : "warn",
    detail: fastGw?.ok
      ? `Local gateway ${fastGw.ip} responded in ${fastGw.latencyMs} ms.`
      : isHttpsPage
        ? `Direct HTTP probe to local LAN gateways (${gatewayCandidates.slice(0, 2).join(", ")}) was restricted by browser HTTPS mixed-content security; check AP isolation & router DHCP on local network.`
        : `No gateway answered on default LAN subnets (${gatewayCandidates.join(", ")}). Router may use a custom subnet or AP client isolation.`,
    latencyMs: fastGw?.latencyMs,
  });

  // 5. Smart TV & Cast Endpoint Reachability
  const cleanTvIp = (options?.tvIp || "").trim();
  const hasPresentationApi =
    typeof window !== "undefined" && ("PresentationRequest" in window || "chrome" in window);

  if (cleanTvIp && /^\d{1,3}(\.\d{1,3}){3}$/.test(cleanTvIp)) {
    const tvPorts = [
      { port: 8008, name: "Google Cast / Android TV" },
      { port: 8001, name: "Samsung Smart TV" },
      { port: 3000, name: "LG webOS" },
      { port: 8060, name: "Roku ECP" },
    ];
    const portResults = await Promise.all(
      tvPorts.map(async (tp) => {
        const res = await timedProbe(`http://${cleanTvIp}:${tp.port}/`, {
          timeoutMs: 1500,
          mode: "no-cors",
        });
        return { ...tp, ...res };
      }),
    );
    const activePort = portResults.find((p) => p.ok);
    steps.push({
      id: "smart_tv",
      label: `Smart TV Over Wi-Fi (${cleanTvIp})`,
      status: activePort ? "pass" : isHttpsPage ? "blocked" : "fail",
      detail: activePort
        ? `TV answered on port ${activePort.port} (${activePort.name}) in ${activePort.latencyMs} ms.`
        : isHttpsPage
          ? `Browser HTTPS policy blocks plain HTTP LAN sockets to ${cleanTvIp}; verify TV & phone are on the exact same Wi-Fi SSID (not Guest/5GHz split) and test Cast discovery.`
          : `Smart TV at ${cleanTvIp} did not respond on Cast/Samsung/LG/Roku ports (8008/8001/3000/8060). Check TV Wi-Fi IP, standby mode, or Router AP Isolation.`,
      latencyMs: activePort?.latencyMs,
    });
  } else {
    steps.push({
      id: "smart_tv",
      label: "Smart TV / Cast Discovery Capability",
      status: hasPresentationApi ? "pass" : "warn",
      detail: hasPresentationApi
        ? "Browser Cast / Presentation API available. Enter your TV's IP (Settings -> Network -> IP) if you want direct endpoint probing, or check same-SSID Wi-Fi alignment."
        : "Browser does not expose native mDNS/SSDP LAN scanning without a TV IP or Cast bridge; check same Wi-Fi band & router AP Isolation settings.",
    });
  }

  const lines = [
    "[DEVICE_DIAGNOSTIC_RESULTS]",
    `timestamp: ${new Date().toISOString()}`,
    `online: ${online}`,
    `connectionType: ${connectionType}, effectiveType: ${effectiveType}, downlinkMbps: ${downlinkMbps ?? "unknown"}, rttMs: ${rttMs ?? "unknown"}`,
    ...(cleanTvIp ? [`tvIpEntered: ${cleanTvIp}`] : []),
    ...(reachableGateway ? [`reachableGateway: ${reachableGateway}`] : []),
    "checks:",
    ...steps.map(
      (s) =>
        `- [${s.status.toUpperCase()}] ${s.label}: ${s.detail}${s.latencyMs !== undefined ? ` (${s.latencyMs}ms)` : ""}`,
    ),
  ];

  return {
    ranAt: new Date().toISOString(),
    online,
    connectionType,
    effectiveType,
    downlinkMbps,
    rttMs,
    tvIpTested: cleanTvIp || undefined,
    reachableGateway,
    steps,
    summaryForAi: lines.join("\n"),
  };
}
