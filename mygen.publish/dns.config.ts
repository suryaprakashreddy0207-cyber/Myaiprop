import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type PublishProvider = "cloud-run" | "vercel";

export interface MyGenDnsConfig {
  appName: string;
  appSlug: string;
  provider: PublishProvider;
  customDomain: string;
  subdomain?: string;
  verifyEndpoint?: string;
  dnsRecords: {
    cloudRun: {
      rootARecords: string[];
      cnameTarget: string;
    };
    vercel: {
      rootARecord: string;
      cnameTarget: string;
    };
  };
}

export interface DnsRecordEntry {
  type: "A" | "CNAME" | "TXT";
  host: string;
  value: string;
  ttl: string;
  purpose: string;
}

export function normalizeDomain(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
}

export function isApexDomain(domain: string): boolean {
  const clean = normalizeDomain(domain);
  const parts = clean.split(".").filter(Boolean);
  return parts.length === 2;
}

export function loadMyGenDnsConfig(configPath?: string): MyGenDnsConfig {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const target = configPath || path.join(here, "domain.json");
  const raw = fs.readFileSync(target, "utf8");
  return JSON.parse(raw) as MyGenDnsConfig;
}

export function buildRequiredDnsRecords(
  config: MyGenDnsConfig,
  verificationToken?: string,
): DnsRecordEntry[] {
  const domain = normalizeDomain(config.customDomain);
  const isApex = domain ? isApexDomain(domain) : true;
  const host = isApex ? "@" : domain.split(".")[0] || config.subdomain || "www";
  const records: DnsRecordEntry[] = [];

  if (config.provider === "vercel") {
    if (isApex) {
      records.push({
        type: "A",
        host: "@",
        value: config.dnsRecords.vercel.rootARecord,
        ttl: "Auto / 3600",
        purpose: "Points your root domain to Vercel hosting",
      });
    } else {
      records.push({
        type: "CNAME",
        host,
        value: config.dnsRecords.vercel.cnameTarget,
        ttl: "Auto / 3600",
        purpose: `Points ${domain} to Vercel hosting`,
      });
    }
    records.push({
      type: "CNAME",
      host: "www",
      value: config.dnsRecords.vercel.cnameTarget,
      ttl: "Auto / 3600",
      purpose: "Redirects www subdomain to your live app",
    });
  } else {
    if (isApex) {
      for (const ip of config.dnsRecords.cloudRun.rootARecords) {
        records.push({
          type: "A",
          host: "@",
          value: ip,
          ttl: "Auto / 3600",
          purpose: "Points your root domain to Cloud Run global load balancer",
        });
      }
    } else {
      records.push({
        type: "CNAME",
        host,
        value: config.dnsRecords.cloudRun.cnameTarget,
        ttl: "Auto / 3600",
        purpose: `Points ${domain} to Cloud Run managed SSL hosting`,
      });
    }
    records.push({
      type: "CNAME",
      host: "www",
      value: config.dnsRecords.cloudRun.cnameTarget,
      ttl: "Auto / 3600",
      purpose: "Points www subdomain to Cloud Run managed SSL hosting",
    });
  }

  if (verificationToken) {
    records.push({
      type: "TXT",
      host: "@",
      value: verificationToken,
      ttl: "Auto / 3600",
      purpose: "Verifies domain ownership",
    });
  }

  return records;
}
