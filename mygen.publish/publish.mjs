import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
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

function saveConfig(cfg) {
  fs.writeFileSync(configPath, `${JSON.stringify(cfg, null, 2)}\n`, "utf8");
}

function printDnsInstructions(domain, cfg) {
  const isVercel = cfg.provider === "vercel";
  const parts = domain.split(".").filter(Boolean);
  const isApex = parts.length === 2;
  const cname = isVercel
    ? cfg.dnsRecords.vercel.cnameTarget
    : cfg.dnsRecords.cloudRun.cnameTarget;

  console.log("\n=== MyGen Publish — Custom DNS Records ===");
  console.log(`Domain:   ${domain}`);
  console.log(`Provider: ${cfg.provider}`);
  console.log("");

  if (isVercel) {
    if (isApex) {
      console.log(`  Type: A      | Host: @   | Value: ${cfg.dnsRecords.vercel.rootARecord}`);
    } else {
      console.log(`  Type: CNAME  | Host: ${parts[0]} | Value: ${cname}`);
    }
    console.log(`  Type: CNAME  | Host: www | Value: ${cname}`);
  } else {
    if (isApex) {
      for (const ip of cfg.dnsRecords.cloudRun.rootARecords) {
        console.log(`  Type: A      | Host: @   | Value: ${ip}`);
      }
    } else {
      console.log(`  Type: CNAME  | Host: ${parts[0]} | Value: ${cname}`);
    }
    console.log(`  Type: CNAME  | Host: www | Value: ${cname}`);
  }

  console.log("\nAfter adding these records at your DNS provider, run:");
  console.log(`  node mygen.publish/verify-dns.mjs ${domain}\n`);
}

async function main() {
  const cfg = JSON.parse(fs.readFileSync(configPath, "utf8"));
  const args = process.argv.slice(2);
  const domainArg = args.find((a) => !a.startsWith("--"));
  const skipBuild = args.includes("--skip-build");
  const providerArg = args.find((a) => a.startsWith("--provider="));

  if (providerArg) {
    const val = providerArg.split("=")[1];
    if (val === "vercel" || val === "cloud-run") {
      cfg.provider = val;
    }
  }

  if (domainArg) {
    cfg.customDomain = normalizeDomain(domainArg);
    saveConfig(cfg);
    console.log(`Saved custom domain to mygen.publish/domain.json -> ${cfg.customDomain}`);
  }

  if (!skipBuild) {
    console.log("\nStep 1/2: Building production bundle...");
    const env =
      cfg.provider === "vercel"
        ? { ...process.env, NITRO_PRESET: "vercel" }
        : { ...process.env };
    execSync("npm run build", { cwd: rootDir, stdio: "inherit", env });
  } else {
    console.log("\nStep 1/2: Skipped build (--skip-build).");
  }

  console.log("\nStep 2/2: Publish bundle ready.");
  const activeDomain = normalizeDomain(cfg.customDomain);
  if (activeDomain) {
    printDnsInstructions(activeDomain, cfg);
    console.log(`Once DNS propagates, your app will verify at:`);
    console.log(`  https://${activeDomain}`);
    console.log(`  https://${activeDomain}/api/public/verify?customDomain=${encodeURIComponent(activeDomain)}`);
  } else {
    console.log(
      "\nEnter your custom domain anytime in mygen.publish/domain.json (\"customDomain\": \"yourdomain.com\"),\n" +
        "or pass it directly:\n" +
        "  node mygen.publish/publish.mjs yourdomain.com\n",
    );
  }
}

main().catch((err) => {
  console.error("Publish failed:", err.message || err);
  process.exit(1);
});
