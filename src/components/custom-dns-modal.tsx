import React, { useState, useEffect } from "react";
import {
  Globe,
  Server,
  Database,
  Shield,
  Copy,
  Check,
  Terminal,
  Activity,
  X,
  RefreshCw,
  Search,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { withBasePath } from "@/lib/base-path";

interface CustomDnsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultDomain?: string;
  appSlug?: string;
  onSaveDomain?: (domain: string) => void | Promise<void>;
}

function cleanDomainName(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .split(":")[0]
    .trim();
}

function isRootApexDomain(domain: string): boolean {
  const parts = domain.split(".").filter(Boolean);
  if (parts.length <= 2) return true;
  if (
    parts.length === 3 &&
    /^(co|com|org|net|gov|edu|ac|in)$/i.test(parts[1]) &&
    parts[2].length === 2
  ) {
    return true;
  }
  return false;
}

export function CustomDnsModal({
  isOpen,
  onClose,
  defaultDomain = "",
  appSlug = "my-app",
  onSaveDomain,
}: CustomDnsModalProps) {
  const [activeTab, setActiveTab] = useState<"guide" | "test" | "gcloud" | "database">("guide");
  const [domainInput, setDomainInput] = useState(defaultDomain);
  const [savingDomain, setSavingDomain] = useState(false);
  const [recordType, setRecordType] = useState<"A" | "CNAME" | "NS" | "TXT">("A");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (defaultDomain) setDomainInput(defaultDomain);
  }, [defaultDomain]);

  // Live DNS + End-to-End Verification state
  const [testingDns, setTestingDns] = useState(false);
  const [dnsResult, setDnsResult] = useState<{
    status: string;
    records: Array<{ name: string; type: number; TTL: number; data: string }>;
    raw?: any;
  } | null>(null);
  const [verifyInfo, setVerifyInfo] = useState<{
    statusMessage: string;
    nextStep: string;
    httpReachable: boolean;
    vercelDomainAttached: boolean;
    pointsToVercel: boolean;
  } | null>(null);

  if (!isOpen) return null;

  const cleanPreviewDomain = cleanDomainName(domainInput) || "yourdomain.com";
  const isApex = isRootApexDomain(cleanPreviewDomain);
  const recommendedType = isApex ? "A" : "CNAME";
  const recommendedHost = isApex ? "@" : cleanPreviewDomain.split(".")[0] || "www";
  const recommendedValue = isApex ? "76.76.21.21" : "cname.vercel-dns.com.";

  async function handleSaveCustomDomain(): Promise<boolean> {
    const cleanDomain = cleanDomainName(domainInput);
    if (!cleanDomain || !cleanDomain.includes(".") || cleanDomain.length < 4 || /\s/.test(cleanDomain)) {
      toast.error("Please enter a valid custom domain (e.g. yourdomain.com or app.yourdomain.com)");
      return false;
    }
    setDomainInput(cleanDomain);
    if (!onSaveDomain) {
      return true;
    }
    setSavingDomain(true);
    try {
      await onSaveDomain(cleanDomain);
      return true;
    } catch (err: any) {
      toast.error(err?.message || "Failed to bind custom domain");
      return false;
    } finally {
      setSavingDomain(false);
    }
  }

  function copyText(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function handleTestDns(overrideType?: "A" | "CNAME" | "NS" | "TXT") {
    const cleanDomain = cleanDomainName(domainInput);
    if (!cleanDomain || !cleanDomain.includes(".")) {
      toast.error("Please enter your domain name first (e.g. yourdomain.com)");
      return;
    }

    const activeRecordType = overrideType || recordType;
    setTestingDns(true);
    setDnsResult(null);
    setVerifyInfo(null);

    try {
      const [dohRes, verifyRes] = await Promise.all([
        fetch(
          `https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=${activeRecordType}`,
          { signal: AbortSignal.timeout(5000) },
        ),
        fetch(withBasePath("/api/public/verify"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: appSlug,
            customDomain: cleanDomain,
            origin: typeof window !== "undefined" ? window.location.origin : undefined,
          }),
          signal: AbortSignal.timeout(6500),
        }).catch(() => null),
      ]);

      if (!dohRes.ok) throw new Error("DNS query failed");
      const data = await dohRes.json();

      const statusCodeMap: Record<number, string> = {
        0: "NOERROR (Resolved successfully)",
        1: "FORMERR (Format error)",
        2: "SERVFAIL (Server failure)",
        3: "NXDOMAIN (Non-existent domain)",
        4: "NOTIMP (Not implemented)",
        5: "REFUSED (Query refused)",
      };

      setDnsResult({
        status: statusCodeMap[data.Status] || `Code ${data.Status}`,
        records: Array.isArray(data.Answer) ? data.Answer : [],
        raw: data,
      });

      if (verifyRes && verifyRes.ok) {
        const vJson = await verifyRes.json();
        if (vJson?.customDomainResult) {
          setVerifyInfo({
            statusMessage: vJson.customDomainResult.statusMessage,
            nextStep: vJson.customDomainResult.nextStep,
            httpReachable: Boolean(vJson.customDomainResult.httpReachable),
            vercelDomainAttached: Boolean(vJson.customDomainResult.vercelDomainAttached),
            pointsToVercel: Boolean(vJson.customDomainResult.pointsToVercel),
          });
        }
      }

      if (data.Status === 0 && data.Answer && data.Answer.length > 0) {
        toast.success(`Found ${data.Answer.length} live ${activeRecordType} record(s) for ${cleanDomain}.`);
      } else {
        toast.info(`Query returned: ${statusCodeMap[data.Status] || "No records"}`);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to reach DNS resolver");
    } finally {
      setTestingDns(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative flex flex-col w-full max-w-3xl max-h-[90vh] rounded-2xl bg-[#1b1b1b] text-neutral-100 border border-white/[0.12] shadow-2xl overflow-hidden font-sans">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4 bg-[#1b1b1b]">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-white">
              <Globe className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Custom Domain & DNS Setup
                <span className="rounded-full bg-white/[0.08] border border-white/[0.12] px-2 py-0.5 text-[10px] font-semibold text-neutral-300">
                  Live Routing
                </span>
              </h2>
              <p className="text-xs text-neutral-400">
                Connect your own domain name cleanly with automatic HTTPS & cloud sync
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg bg-[#242424] text-neutral-400 hover:text-white hover:bg-white/[0.1] transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 border-b border-white/[0.08] px-6 bg-[#141414] text-xs font-medium overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("guide")}
            className={`flex items-center gap-2 px-3.5 py-3 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === "guide"
                ? "border-white text-white font-semibold"
                : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            <Server className="size-3.5" />
            <span>Simple Setup Steps</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("test")}
            className={`flex items-center gap-2 px-3.5 py-3 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === "test"
                ? "border-white text-white font-semibold"
                : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            <Activity className="size-3.5" />
            <span>Check DNS &amp; Connection</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("gcloud")}
            className={`flex items-center gap-2 px-3.5 py-3 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === "gcloud"
                ? "border-white text-white font-semibold"
                : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            <Terminal className="size-3.5" />
            <span>Cloud DNS CLI</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("database")}
            className={`flex items-center gap-2 px-3.5 py-3 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === "database"
                ? "border-white text-white font-semibold"
                : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            <Database className="size-3.5" />
            <span>Cloud Storage</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Quick Custom Domain Bind Bar */}
          <div className="rounded-xl border border-white/[0.1] bg-[#242424] p-4 space-y-2.5">
            <label className="text-xs font-bold text-white flex items-center justify-between">
              <span>Your Custom Domain Name</span>
              <span className="text-[10px] font-mono text-emerald-400">Saves to cloud registry</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleSaveCustomDomain();
                  }
                }}
                placeholder="e.g. mydomain.com or app.mydomain.com"
                className="flex-1 rounded-xl border border-white/[0.12] bg-[#141414] px-3.5 py-2 text-xs font-mono text-white placeholder:text-neutral-500 outline-none focus:border-white/40"
              />
              {onSaveDomain && (
                <button
                  type="button"
                  disabled={savingDomain || !domainInput.trim()}
                  onClick={() => void handleSaveCustomDomain()}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-neutral-950 hover:bg-neutral-200 disabled:opacity-45 transition cursor-pointer shrink-0"
                >
                  {savingDomain ? <RefreshCw className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                  <span>{savingDomain ? "Binding…" : "Bind & Publish Domain"}</span>
                </button>
              )}
            </div>
          </div>

          {/* TAB 1: SIMPLE 3-STEP SETUP GUIDE */}
          {activeTab === "guide" && (
            <div className="space-y-4">
              {/* Step 1 */}
              <div className="rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-6 items-center justify-center rounded-full bg-white text-neutral-950 font-black text-xs">
                      1
                    </span>
                    <h3 className="font-bold text-sm text-white">
                      Add This Exact DNS Record at Your Domain Provider (GoDaddy / Cloudflare)
                    </h3>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono">
                    {isApex ? "Root Domain" : "Subdomain"}
                  </span>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Open your domain DNS settings for <strong className="text-white">{cleanPreviewDomain}</strong> and add or update this record (remove any conflicting &ldquo;WebsiteBuilder&rdquo; or old A record on <code className="text-neutral-200">{recommendedHost}</code>):
                </p>

                <div className="rounded-xl border border-white/[0.1] bg-[#141414] p-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-neutral-500 block">Record Type</span>
                    <span className="text-emerald-400 font-bold">{recommendedType}</span>
                  </div>
                  <div className="flex items-center justify-between sm:block">
                    <div>
                      <span className="text-[10px] text-neutral-500 block">Host / Name</span>
                      <span className="text-white font-bold">{recommendedHost}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] text-neutral-500 block">Value / Points To</span>
                      <span className="text-amber-300 font-bold truncate block">{recommendedValue}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(recommendedValue, "rec-val")}
                      className="p-1.5 rounded-lg bg-[#242424] text-neutral-300 hover:text-white transition cursor-pointer shrink-0"
                    >
                      {copiedKey === "rec-val" ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto pt-1">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-neutral-400">
                        <th className="py-2 px-3">Type</th>
                        <th className="py-2 px-3">Host / Name</th>
                        <th className="py-2 px-3">Value / Target</th>
                        <th className="py-2 px-3">TTL</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono text-neutral-200">
                      <tr>
                        <td className="py-2 px-3 font-bold text-emerald-400">A</td>
                        <td className="py-2 px-3">@</td>
                        <td className="py-2 px-3">76.76.21.21</td>
                        <td className="py-2 px-3 text-neutral-500">600</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-bold text-amber-400">CNAME</td>
                        <td className="py-2 px-3">www</td>
                        <td className="py-2 px-3">cname.vercel-dns.com.</td>
                        <td className="py-2 px-3 text-neutral-500">600</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-bold text-amber-400">CNAME</td>
                        <td className="py-2 px-3">app</td>
                        <td className="py-2 px-3">cname.vercel-dns.com.</td>
                        <td className="py-2 px-3 text-neutral-500">600</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Step 2 */}
              <div className="rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-6 items-center justify-center rounded-full bg-white text-neutral-950 font-black text-xs">
                      2
                    </span>
                    <h3 className="font-bold text-sm text-white">Attach Domain in Vercel Settings</h3>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">SSL Certificate</span>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Open your Vercel dashboard &rarr; select this project &rarr; tap <strong className="text-white">Settings</strong> &rarr; tap <strong className="text-white">Domains</strong> &rarr; enter <code className="text-white">{cleanPreviewDomain}</code> and tap <strong className="text-white">Add</strong>. Vercel automatically creates the HTTPS certificate once Step 1 is saved.
                </p>
              </div>

              {/* Step 3 */}
              <div className="rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-6 items-center justify-center rounded-full bg-white text-neutral-950 font-black text-xs">
                      3
                    </span>
                    <h3 className="font-bold text-sm text-white">Test Live DNS &amp; HTTPS Status</h3>
                  </div>
                  <p className="text-xs text-neutral-400 pl-8">
                    Check right now whether your domain points to Vercel and is live over HTTPS.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRecordType(recommendedType);
                    setActiveTab("test");
                    void handleTestDns(recommendedType);
                  }}
                  className="rounded-xl bg-white hover:bg-neutral-200 px-4 py-2 text-xs font-bold text-neutral-950 transition cursor-pointer shrink-0"
                >
                  Check DNS Now
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: LIVE DNS RESOLVER */}
          {activeTab === "test" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#242424] p-4 space-y-3">
                <label className="text-xs font-semibold text-white block">
                  Verify Live DNS Records &amp; HTTPS Reachability:
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="e.g. mydomain.com or app.mydomain.com"
                    className="flex-1 rounded-xl border border-white/[0.12] bg-[#141414] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/40"
                  />
                  <div className="flex gap-2">
                    <select
                      value={recordType}
                      onChange={(e) => setRecordType(e.target.value as any)}
                      className="rounded-xl border border-white/[0.12] bg-[#141414] px-3 py-2.5 text-xs text-white outline-none focus:border-white/40 cursor-pointer"
                    >
                      <option value="A">A Record (Root)</option>
                      <option value="CNAME">CNAME (Subdomain)</option>
                      <option value="NS">NS (Nameserver)</option>
                      <option value="TXT">TXT (Verify)</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => void handleTestDns()}
                      disabled={testingDns}
                      className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 transition cursor-pointer shrink-0"
                    >
                      {testingDns ? <RefreshCw className="size-3.5 animate-spin" /> : <Search className="size-3.5" />}
                      <span>Verify DNS</span>
                    </button>
                  </div>
                </div>
              </div>

              {verifyInfo && (
                <div
                  className={`rounded-xl border p-4 space-y-2 text-xs ${
                    verifyInfo.httpReachable && verifyInfo.vercelDomainAttached
                      ? "border-emerald-500/40 bg-emerald-950/20 text-emerald-100"
                      : "border-amber-500/35 bg-amber-950/20 text-amber-100"
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    {verifyInfo.httpReachable && verifyInfo.vercelDomainAttached ? (
                      <Check className="size-4 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle className="size-4 text-amber-400 shrink-0" />
                    )}
                    <span>{verifyInfo.statusMessage}</span>
                  </div>
                  <p className="text-neutral-300 leading-relaxed">{verifyInfo.nextStep}</p>
                </div>
              )}

              {dnsResult && (
                <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-4 space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                    <span className="text-neutral-400">Resolver Status:</span>
                    <span
                      className={`font-bold ${
                        dnsResult.status.includes("NOERROR") ? "text-emerald-400" : "text-amber-400"
                      }`}
                    >
                      {dnsResult.status}
                    </span>
                  </div>

                  {dnsResult.records.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-neutral-400 text-[11px]">Authoritative Answers ({dnsResult.records.length}):</p>
                      {dnsResult.records.map((r, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between rounded-lg bg-[#242424] p-2.5 text-neutral-200 border border-white/[0.08]"
                        >
                          <span className="text-white font-semibold">{r.name}</span>
                          <span className="text-amber-300">TTL: {r.TTL}s</span>
                          <span className="text-emerald-300 truncate max-w-[280px]">{r.data}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-4 text-center text-neutral-400">
                      No {recordType} records found yet for {cleanPreviewDomain}. Try adding the {recommendedType} record shown in Simple Setup Steps.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: GCLOUD CLI AUTOMATION */}
          {activeTab === "gcloud" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#242424] p-4 space-y-3">
                <h4 className="text-xs font-bold text-white">Optional Google Cloud DNS CLI Commands</h4>
                <p className="text-xs text-neutral-400">
                  For managing DNS via Google Cloud Shell (<code className="text-neutral-200">gcloud</code>):
                </p>

                <div className="relative rounded-xl bg-[#141414] p-4 font-mono text-xs text-neutral-200 border border-white/[0.08] overflow-x-auto space-y-2">
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `gcloud dns managed-zones create mygen-zone --description="MyGen DNS" --dns-name="${cleanPreviewDomain}." --visibility="public"\ngcloud dns record-sets transaction start --zone="mygen-zone"\ngcloud dns record-sets transaction add "76.76.21.21" --name="${cleanPreviewDomain}." --ttl="300" --type="A" --zone="mygen-zone"\ngcloud dns record-sets transaction execute --zone="mygen-zone"`,
                        "gcloud-script",
                      )
                    }
                    className="absolute right-3 top-3 flex items-center gap-1 rounded-lg bg-[#242424] border border-white/[0.12] px-2.5 py-1 text-[11px] text-neutral-300 hover:text-white transition cursor-pointer"
                  >
                    {copiedKey === "gcloud-script" ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                    <span>Copy Script</span>
                  </button>

                  <pre className="text-neutral-200 text-[11px] leading-relaxed whitespace-pre-wrap">{`# 1. Create Public Managed DNS Zone
gcloud dns managed-zones create mygen-zone \\
    --description="MyGen DNS" \\
    --dns-name="${cleanPreviewDomain}." \\
    --visibility="public"

# 2. Point root domain to Vercel Edge IP
gcloud dns record-sets transaction start --zone="mygen-zone"
gcloud dns record-sets transaction add "76.76.21.21" \\
    --name="${cleanPreviewDomain}." \\
    --ttl="300" \\
    --type="A" \\
    --zone="mygen-zone"
gcloud dns record-sets transaction execute --zone="mygen-zone"`}</pre>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: GOOGLE CLOUD DATABASE */}
          {activeTab === "database" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="size-4 text-emerald-400" />
                    <h3 className="font-bold text-sm text-white">Cloud Firestore Custom Domain Registry</h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <Check className="size-3 text-emerald-400" />
                    Cloud Synced
                  </span>
                </div>

                <p className="text-xs text-neutral-400 leading-relaxed">
                  Published apps work immediately for free at your MyGen link with no payment details required. Custom domains are optional and stored in Cloud Firestore for cross-deployment routing.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="rounded-lg bg-[#141414] p-3 border border-white/[0.08]">
                    <span className="text-neutral-400 block text-[10px]">Registry Collection:</span>
                    <span className="text-emerald-300 font-bold block">published_apps</span>
                  </div>

                  <div className="rounded-lg bg-[#141414] p-3 border border-white/[0.08]">
                    <span className="text-neutral-400 block text-[10px]">Edge Host Routing:</span>
                    <span className="text-white font-bold block">Auto HTTPS / Host Lookup</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-3.5 bg-[#141414] text-xs">
          <div className="flex items-center gap-2 text-neutral-400">
            <Shield className="size-3.5 text-emerald-400" />
            <span>Free instant hosting included · Optional custom domain HTTPS routing</span>
          </div>
          <div className="flex items-center gap-2">
            {onSaveDomain && (
              <button
                type="button"
                disabled={savingDomain}
                onClick={async () => {
                  const ok = await handleSaveCustomDomain();
                  if (ok) onClose();
                }}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 font-bold text-white transition cursor-pointer disabled:opacity-50"
              >
                {savingDomain ? "Saving…" : "Save & Done"}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-white hover:bg-neutral-200 px-4 py-2 font-bold text-neutral-950 transition cursor-pointer"
            >
              {onSaveDomain ? "Close" : "Done"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
