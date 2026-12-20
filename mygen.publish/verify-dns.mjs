import dns from "node:dns/promises";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.join(__dirname, "domain.json");

function normalizeDomain(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
}

function loadConfig() {
  return JSON.parse(fs.readFileSync(configPath, "utf8"));
}

async function checkDnsForDomain(domain, config) {
  const provider = config.provider === "vercel" ? "vercel" : "cloud-run";
  const expectedA =
    provider === "vercel"
      ? [config.dnsRecords.vercel.rootARecord]
      : config.dnsRecords.cloudRun.rootARecords;
  const expectedCname =
    provider === "vercel"
      ? config.dnsRecords.vercel.cnameTarget.replace(/\.$/, "")
      : config.dnsRecords.cloudRun.cnameTarget.replace(/\.$/, "");

  const parts = domain.split(".").filter(Boolean);
  const isApex = parts.length === 2;

  console.log(`\nChecking DNS for: ${domain} (provider: ${provider})`);
  console.log("─".repeat(56));

  let aMatches = false;
  let cnameMatches = false;

  try {
    const addresses = await dns.resolve4(domain);
    console.log("A records found:", addresses.join(", "));
    aMatches = addresses.some((ip) => expectedA.includes(ip));
  } catch (err) {
    console.log(`A records found: none (${err.code || err.message})`);
  }

  try {
    const cnames = await dns.resolveCname(domain);
    console.log("CNAME records found:", cnames.join(", "));
    cnameMatches = cnames.some((c) => c.toLowerCase().replace(/\.$/, "") === expectedCname.toLowerCase());
  } catch (err) {
    console.log(`CNAME records found: none (${err.code || err.message})`);
  }

  const dnsReady = isApex ? aMatches || cnameMatches : cnameMatches || aMatches;

  console.log("─".repeat(56));
  if (dnsReady) {
    console.log(`PASS: DNS records for ${domain} match ${provider}!`);
  } else {
    console.log(`PENDING: Add these DNS records at your domain registrar:\n`);
    if (isApex) {
      for (const ip of expectedA) {
        console.log(`  Type: A      | Host: @   | Value: ${ip}`);
      }
      console.log(`  Type: CNAME  | Host: www | Value: ${expectedCname}.`);
    } else {
      console.log(`  Type: CNAME  | Host: ${parts[0]} | Value: ${expectedCname}.`);
    }
    console.log("");
  }

  try {
    const res = await fetch(`https://${domain}/api/health`, {
      method: "GET",
      signal: AbortSignal.timeout(7000),
    });
    console.log(`HTTPS health check (https://${domain}/api/health): HTTP ${res.status}`);
  } catch (err) {
    console.log(`HTTPS health check: NOT LIVE YET (${err.message})`);
    if (dnsReady && provider === "cloud-run") {
      console.log(
        "\nWhy it is not opening yet:\n" +
          "  Your DNS records are 100% CORRECT and pointing to Google Cloud Run.\n" +
          "  Next step (required outside the code): Publish the app, then map\n" +
          `  ${domain} (and www.${domain.replace(/^www\./, "")}) inside Google Cloud Run ->\n` +
          "  Manage Custom Domains so Google issues the HTTPS SSL certificate.\n",
      );
    }
  }

  return dnsReady;
}

async function main() {
  const config = loadConfig();
  const cliDomain = process.argv[2];
  const domain = normalizeDomain(cliDomain || config.customDomain);

  if (!domain) {
    console.error(
      "No customDomain set yet.\n" +
        "Open mygen.publish/domain.json and set \"customDomain\": \"yourdomain.com\",\n" +
        "or run: node mygen.publish/verify-dns.mjs yourdomain.com",
    );
    process.exit(1);
  }

  const ok = await checkDnsForDomain(domain, config);
  process.exit(ok ? 0 : 2);
}

main();
