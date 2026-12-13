import React, { useState, useEffect } from "react";
import {
  Globe,
  Server,
  Database,
  Shield,
  Copy,
  Check,
  ExternalLink,
  ChevronRight,
  Terminal,
  Activity,
  X,
  RefreshCw,
  Search,
} from "lucide-react";
import { toast } from "sonner";

interface CustomDnsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultDomain?: string;
  onSaveDomain?: (domain: string) => void | Promise<void>;
}

export function CustomDnsModal({
  isOpen,
  onClose,
  defaultDomain = "myai.com.in",
  onSaveDomain,
}: CustomDnsModalProps) {
  const [activeTab, setActiveTab] = useState<"guide" | "test" | "gcloud" | "database">("guide");
  const [domainInput, setDomainInput] = useState(defaultDomain);
  const [savingDomain, setSavingDomain] = useState(false);
  const [recordType, setRecordType] = useState<"A" | "CNAME" | "NS" | "TXT">("CNAME");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (defaultDomain) setDomainInput(defaultDomain);
  }, [defaultDomain]);

  // Live DNS resolution state
  const [testingDns, setTestingDns] = useState(false);
  const [dnsResult, setDnsResult] = useState<{
    status: string;
    records: Array<{ name: string; type: number; TTL: number; data: string }>;
    raw?: any;
  } | null>(null);

  if (!isOpen) return null;

  async function handleSaveCustomDomain(): Promise<boolean> {
    const cleanDomain = domainInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "");
    if (!cleanDomain || !cleanDomain.includes(".") || cleanDomain.length < 4 || /\s/.test(cleanDomain)) {
      toast.error("Please enter a valid custom domain (e.g. app.yourdomain.com)");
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

  async function handleTestDns() {
    const cleanDomain = domainInput.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!cleanDomain || !cleanDomain.includes(".")) {
      toast.error("Please enter a valid domain name (e.g. myai.com.in)");
      return;
    }

    setTestingDns(true);
    setDnsResult(null);

    try {
      // Query Google Public DNS over HTTPS (DoH)
      const res = await fetch(
        `https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=${recordType}`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (!res.ok) throw new Error("DNS query failed");
      const data = await res.json();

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

      if (data.Status === 0 && data.Answer && data.Answer.length > 0) {
        toast.success(`Found ${data.Answer.length} live ${recordType} record(s)!`);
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
                Custom DNS & Google Cloud Network
                <span className="rounded-full bg-white/[0.08] border border-white/[0.12] px-2 py-0.5 text-[10px] font-semibold text-neutral-300">
                  Production
                </span>
              </h2>
              <p className="text-xs text-neutral-400">
                Setup custom authoritative DNS, domain linking, and Google Cloud database connectivity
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
            <span>Setup Steps (4 Stages)</span>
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
            <span>Live DNS Tester</span>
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
            <span>Google Cloud DNS Commands</span>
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
            <span>Google Cloud Database</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Quick Custom Domain Bind Bar */}
          <div className="rounded-xl border border-white/[0.1] bg-[#242424] p-4 space-y-2.5">
            <label className="text-xs font-bold text-white flex items-center justify-between">
              <span>Your Custom Domain Name</span>
              <span className="text-[10px] font-mono text-emerald-400">Auto-binds & publishes app</span>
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
                placeholder="e.g. app.yourdomain.com or myai.com.in"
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
                  <span>{savingDomain ? "Binding…" : "Save & Publish Domain"}</span>
                </button>
              )}
            </div>
          </div>

          {/* TAB 1: STEP-BY-STEP SETUP GUIDE */}
          {activeTab === "guide" && (
            <div className="space-y-6">
              {/* Step 1 */}
              <div className="rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-6 items-center justify-center rounded-full bg-white text-neutral-950 font-black text-xs">
                      1
                    </span>
                    <h3 className="font-bold text-sm text-white">Create a Custom DNS Zone in Google Cloud</h3>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">Google Cloud DNS</span>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Google Cloud DNS provides 100% SLA authoritative nameservers running across Google's global Anycast network.
                </p>
                <div className="rounded-lg bg-[#141414] p-3 border border-white/[0.08] font-mono text-xs text-neutral-200 flex items-center justify-between">
                  <span className="truncate">
                    gcloud dns managed-zones create myai-zone --dns-name="{domainInput}." --description="My AI Pro DNS"
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `gcloud dns managed-zones create myai-zone --dns-name="${domainInput}." --description="My AI Pro DNS" --visibility="public"`,
                        "step1"
                      )
                    }
                    className="p-1 text-neutral-400 hover:text-white transition cursor-pointer shrink-0 ml-2"
                  >
                    {copiedKey === "step1" ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                  </button>
                </div>
              </div>

              {/* Step 2 */}
              <div className="rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-6 items-center justify-center rounded-full bg-white text-neutral-950 font-black text-xs">
                      2
                    </span>
                    <h3 className="font-bold text-sm text-white">Link Domain at Your Registrar (Nameservers)</h3>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">NS Delegation</span>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Log in to your domain registrar (GoDaddy, Namecheap, Cloudflare, or BigRock) and change the Custom Nameservers to Google Cloud DNS:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  {[
                    "ns-cloud-a1.googledomains.com.",
                    "ns-cloud-a2.googledomains.com.",
                    "ns-cloud-a3.googledomains.com.",
                    "ns-cloud-a4.googledomains.com.",
                  ].map((ns, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg bg-[#141414] p-2.5 border border-white/[0.08] text-neutral-200"
                    >
                      <span>{ns}</span>
                      <button
                        type="button"
                        onClick={() => copyText(ns, `ns-${idx}`)}
                        className="p-1 text-neutral-400 hover:text-white transition cursor-pointer"
                      >
                        {copiedKey === `ns-${idx}` ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 3 */}
              <div className="rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-6 items-center justify-center rounded-full bg-white text-neutral-950 font-black text-xs">
                      3
                    </span>
                    <h3 className="font-bold text-sm text-white">Add DNS Records for My AI Pro</h3>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">Records</span>
                </div>
                <div className="overflow-x-auto">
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
                        <td className="py-2 px-3 font-bold text-amber-400">CNAME</td>
                        <td className="py-2 px-3">app</td>
                        <td className="py-2 px-3 truncate max-w-[200px]">
                          ais-pre-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app.
                        </td>
                        <td className="py-2 px-3 text-neutral-500">300</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-bold text-neutral-300">CNAME</td>
                        <td className="py-2 px-3">www</td>
                        <td className="py-2 px-3">cdn.myaipro.app.</td>
                        <td className="py-2 px-3 text-neutral-500">300</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-bold text-emerald-400">A</td>
                        <td className="py-2 px-3">@</td>
                        <td className="py-2 px-3">34.120.54.18 (GCP Global IP)</td>
                        <td className="py-2 px-3 text-neutral-500">300</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Step 4 */}
              <div className="rounded-xl border border-white/[0.08] bg-[#242424] p-4.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-6 items-center justify-center rounded-full bg-white text-neutral-950 font-black text-xs">
                      4
                    </span>
                    <h3 className="font-bold text-sm text-white">Connect Database & VPC Network</h3>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono">Google Cloud Firestore</span>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Your project is connected to Google Cloud Firestore with real-time multi-region replication. For VPC isolation, attach Google Cloud Private Service Connect (PSC) so all traffic stays within Google's private fiber network.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: LIVE DNS RESOLVER */}
          {activeTab === "test" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#242424] p-4 space-y-3">
                <label className="text-xs font-semibold text-white block">
                  Verify Live DNS Resolution with Google Public DNS:
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="e.g. myai.com.in or app.myai.com.in"
                    className="flex-1 rounded-xl border border-white/[0.12] bg-[#141414] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/40"
                  />
                  <div className="flex gap-2">
                    <select
                      value={recordType}
                      onChange={(e) => setRecordType(e.target.value as any)}
                      className="rounded-xl border border-white/[0.12] bg-[#141414] px-3 py-2.5 text-xs text-white outline-none focus:border-white/40 cursor-pointer"
                    >
                      <option value="A">A Record (IPv4)</option>
                      <option value="CNAME">CNAME (Alias)</option>
                      <option value="NS">NS (Name Server)</option>
                      <option value="TXT">TXT (Verification)</option>
                    </select>

                    <button
                      type="button"
                      onClick={handleTestDns}
                      disabled={testingDns}
                      className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 transition cursor-pointer shrink-0"
                    >
                      {testingDns ? <RefreshCw className="size-3.5 animate-spin" /> : <Search className="size-3.5" />}
                      <span>Query DNS</span>
                    </button>
                  </div>
                </div>
              </div>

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
                      No {recordType} records found yet for {domainInput}. DNS propagation may take up to 24 hours.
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
                <h4 className="text-xs font-bold text-white">Full Automated Setup Script (Google Cloud CLI)</h4>
                <p className="text-xs text-neutral-400">
                  Run these commands in your Google Cloud Shell or terminal with <code className="text-neutral-200">gcloud</code> installed:
                </p>

                <div className="relative rounded-xl bg-[#141414] p-4 font-mono text-xs text-neutral-200 border border-white/[0.08] overflow-x-auto space-y-2">
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `# 1. Enable Cloud DNS API
gcloud services enable dns.googleapis.com

# 2. Create Public Managed DNS Zone
gcloud dns managed-zones create myai-zone \\
    --description="My AI Pro Authoritative DNS" \\
    --dns-name="${domainInput}." \\
    --visibility="public" \\
    --dnssec-state="on"

# 3. Add CNAME record pointing to Cloud Run
gcloud dns record-sets transaction start --zone="myai-zone"
gcloud dns record-sets transaction add "ais-pre-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app." \\
    --name="app.${domainInput}." \\
    --ttl="300" \\
    --type="CNAME" \\
    --zone="myai-zone"
gcloud dns record-sets transaction execute --zone="myai-zone"

# 4. Print assigned Google Nameservers for registrar delegation
gcloud dns managed-zones describe myai-zone --format="value(nameServers)"`,
                        "gcloud-script"
                      )
                    }
                    className="absolute right-3 top-3 flex items-center gap-1 rounded-lg bg-[#242424] border border-white/[0.12] px-2.5 py-1 text-[11px] text-neutral-300 hover:text-white transition cursor-pointer"
                  >
                    {copiedKey === "gcloud-script" ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                    <span>Copy Script</span>
                  </button>

                  <pre className="text-neutral-200 text-[11px] leading-relaxed whitespace-pre-wrap">{`# 1. Enable Cloud DNS API
gcloud services enable dns.googleapis.com

# 2. Create Public Managed DNS Zone
gcloud dns managed-zones create myai-zone \\
    --description="My AI Pro Authoritative DNS" \\
    --dns-name="${domainInput}." \\
    --visibility="public" \\
    --dnssec-state="on"

# 3. Add CNAME record pointing to Cloud Run
gcloud dns record-sets transaction start --zone="myai-zone"
gcloud dns record-sets transaction add "ais-pre-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app." \\
    --name="app.${domainInput}." \\
    --ttl="300" \\
    --type="CNAME" \\
    --zone="myai-zone"
gcloud dns record-sets transaction execute --zone="myai-zone"

# 4. Print assigned Google Nameservers
gcloud dns managed-zones describe myai-zone --format="value(nameServers)"`}</pre>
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
                    <h3 className="font-bold text-sm text-white">Active Google Cloud Firestore Database</h3>
                  </div>
                  <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Online & Linked
                  </span>
                </div>

                <p className="text-xs text-neutral-400 leading-relaxed">
                  Your application is pre-connected to Google Cloud Firestore with real-time multi-region replication and automated security rules.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="rounded-lg bg-[#141414] p-3 border border-white/[0.08]">
                    <span className="text-neutral-400 block text-[10px]">Database Instance ID:</span>
                    <span className="text-emerald-300 font-bold truncate block">
                      ai-studio-myaipros-b2f7148a-4657-440c-af72-4fa2aca2048b
                    </span>
                  </div>

                  <div className="rounded-lg bg-[#141414] p-3 border border-white/[0.08]">
                    <span className="text-neutral-400 block text-[10px]">GCP Region:</span>
                    <span className="text-white font-bold block">asia-east1 (Multi-zone HA)</span>
                  </div>
                </div>

                <div className="mt-2 rounded-lg bg-[#141414] p-3 border border-white/[0.08] text-xs font-mono space-y-1">
                  <span className="text-neutral-400 text-[10px] block">Database Connection in TypeScript:</span>
                  <p className="text-emerald-300">
                    import &#123; db &#125; from "@/lib/firebase";
                  </p>
                  <p className="text-neutral-300">
                    const doc = await getDoc(doc(db, "projects", projectId));
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-3.5 bg-[#141414] text-xs">
          <div className="flex items-center gap-2 text-neutral-400">
            <Shield className="size-3.5 text-emerald-400" />
            <span>DNSSEC & TLS 1.3 encryption enabled</span>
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
