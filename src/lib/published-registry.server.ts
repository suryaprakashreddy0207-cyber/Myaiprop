import fs from "node:fs";
import path from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { getAdminFirestore } from "@/lib/firebase-admin.server";

export const PUBLISHED_APPS_FILE = "/tmp/myaibro_published_apps.json";
export const WORKSPACE_PUBLISHED_APPS_FILE = path.join(
  process.cwd(),
  ".data",
  "published_apps.json",
);

export type RegistryBuiltFile = {
  path: string;
  language: string;
  content: string;
};

export type PublishedAppEntry = {
  id: string;
  slug: string;
  name: string;
  description: string;
  preview_html: string;
  files: RegistryBuiltFile[];
  customDomain?: string;
  logoUrl?: string;
  published_at: string;
};

type FirebaseClientConfig = {
  projectId: string;
  firestoreDatabaseId: string;
  apiKey?: string;
};

let cachedFirebaseConfig: FirebaseClientConfig | null | undefined;

function getFirebaseClientConfig(): FirebaseClientConfig | null {
  if (cachedFirebaseConfig !== undefined) return cachedFirebaseConfig;
  const candidatePaths = [
    path.join(process.cwd(), "firebase-applet-config.json"),
    path.resolve("firebase-applet-config.json"),
  ];
  for (const cfgPath of candidatePaths) {
    try {
      if (fs.existsSync(cfgPath)) {
        const parsed = JSON.parse(fs.readFileSync(cfgPath, "utf-8"));
        if (parsed?.projectId) {
          cachedFirebaseConfig = {
            projectId: String(parsed.projectId),
            firestoreDatabaseId: String(parsed.firestoreDatabaseId || "(default)"),
            apiKey: parsed.apiKey ? String(parsed.apiKey) : undefined,
          };
          return cachedFirebaseConfig;
        }
      }
    } catch {
      // try next path
    }
  }
  const envProjectId = process.env.VITE_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;
  if (envProjectId) {
    cachedFirebaseConfig = {
      projectId: envProjectId,
      firestoreDatabaseId: process.env.VITE_FIREBASE_DATABASE_ID || "(default)",
      apiKey: process.env.VITE_FIREBASE_API_KEY,
    };
    return cachedFirebaseConfig;
  }
  cachedFirebaseConfig = null;
  return null;
}

export function normalizeSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 64) || `app-${Date.now().toString(36)}`
  );
}

export function normalizeDomain(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .toLowerCase()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .split(":")[0]
    .trim();
  return cleaned || undefined;
}

function readJsonFile(filePath: string): Record<string, PublishedAppEntry> {
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      if (parsed && typeof parsed === "object") {
        return parsed as Record<string, PublishedAppEntry>;
      }
    }
  } catch {
    /* ignore */
  }
  return {};
}

export function loadPublishedAppsFromDisk(): Record<string, PublishedAppEntry> {
  const fromTmp = readJsonFile(PUBLISHED_APPS_FILE);
  const fromWorkspace = readJsonFile(WORKSPACE_PUBLISHED_APPS_FILE);
  return { ...fromWorkspace, ...fromTmp };
}

export function savePublishedAppsToDisk(map: Record<string, PublishedAppEntry>): void {
  const serialized = JSON.stringify(map);
  try {
    fs.writeFileSync(PUBLISHED_APPS_FILE, serialized, "utf-8");
  } catch {
    /* ignore */
  }
  try {
    const dir = path.dirname(WORKSPACE_PUBLISHED_APPS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(WORKSPACE_PUBLISHED_APPS_FILE, serialized, "utf-8");
  } catch {
    /* read-only deployment filesystem */
  }
}

function cacheRecordToDisk(record: PublishedAppEntry): void {
  try {
    const all = loadPublishedAppsFromDisk();
    if (record.slug) all[record.slug] = record;
    if (record.id) all[record.id] = record;
    if (record.name) {
      all[record.name] = record;
      all[record.name.toLowerCase()] = record;
    }
    const domain = normalizeDomain(record.customDomain);
    if (domain) {
      all[domain] = record;
      all[domain.replace(/^www\./, "")] = record;
    }
    savePublishedAppsToDisk(all);
  } catch {
    /* ignore */
  }
}

function decodeRegistryEntry(raw: Record<string, any> | null | undefined): PublishedAppEntry | null {
  if (!raw || typeof raw !== "object") return null;
  let previewHtml = typeof raw.preview_html === "string" ? raw.preview_html : "";
  if (!previewHtml && typeof raw.preview_html_gz === "string" && raw.preview_html_gz.trim()) {
    try {
      previewHtml = gunzipSync(Buffer.from(raw.preview_html_gz, "base64")).toString("utf8");
    } catch {
      previewHtml = "";
    }
  }
  if (!raw.name && !raw.slug && !previewHtml) return null;
  const slug = String(raw.slug || normalizeSlug(String(raw.name || "app")));
  return {
    id: String(raw.id || slug || "app"),
    slug,
    name: String(raw.name || slug || "Published App"),
    description: String(raw.description || ""),
    preview_html: previewHtml,
    files: Array.isArray(raw.files) ? raw.files : [],
    customDomain: raw.customDomain ? String(raw.customDomain) : undefined,
    logoUrl: typeof raw.logoUrl === "string" && raw.logoUrl.trim() ? raw.logoUrl.trim() : undefined,
    published_at: String(raw.published_at || new Date().toISOString()),
  };
}

function fitRecordWithinFirestoreLimit(record: PublishedAppEntry) {
  const baseFiles = (record.files || []).slice(0, 40);
  const fullPayload = {
    id: record.id,
    slug: record.slug,
    name: record.name,
    description: (record.description || "").slice(0, 1000),
    preview_html: record.preview_html || "",
    files: baseFiles,
    customDomain: record.customDomain || null,
    ...(record.logoUrl && record.logoUrl.length <= 28_000 ? { logoUrl: record.logoUrl } : {}),
    published_at: record.published_at || new Date().toISOString(),
  };

  if (Buffer.byteLength(JSON.stringify(fullPayload), "utf8") <= 820_000) {
    return fullPayload;
  }

  // Strip bulky files array while preserving full preview_html
  const trimmedFiles = baseFiles.map((f) => ({
    path: f.path,
    language: f.language,
    content: f.path === "index.html" ? f.content.slice(0, 1024) : f.content.slice(0, 4000),
  }));
  const mediumPayload = { ...fullPayload, files: trimmedFiles };
  if (Buffer.byteLength(JSON.stringify(mediumPayload), "utf8") <= 850_000) {
    return mediumPayload;
  }

  // Compress large preview_html using gzip instead of truncating the HTML bundle
  try {
    const compressedGz = gzipSync(Buffer.from(fullPayload.preview_html, "utf8")).toString("base64");
    const compressedWithTrimmedFiles = {
      ...fullPayload,
      preview_html: "",
      preview_html_gz: compressedGz,
      preview_compressed: true,
      files: trimmedFiles,
    };
    if (Buffer.byteLength(JSON.stringify(compressedWithTrimmedFiles), "utf8") <= 850_000) {
      return compressedWithTrimmedFiles;
    }

    const compressedNoFiles = {
      ...fullPayload,
      preview_html: "",
      preview_html_gz: compressedGz,
      preview_compressed: true,
      files: [] as RegistryBuiltFile[],
    };
    if (Buffer.byteLength(JSON.stringify(compressedNoFiles), "utf8") <= 850_000) {
      return compressedNoFiles;
    }
  } catch {
    // Fall through cleanly if compression unexpectedly fails
  }

  return {
    ...fullPayload,
    files: [] as RegistryBuiltFile[],
    preview_html: fullPayload.preview_html.slice(0, 880_000),
  };
}

// ---------- Firestore REST API Helpers (works in serverless & client-config envs without Admin SDK) ----------

function toFirestoreValue(val: unknown): any {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((item) => toFirestoreValue(item)) } };
  }
  if (typeof val === "object") {
    const fields: Record<string, any> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFirestoreValue(v: any): any {
  if (!v || typeof v !== "object") return null;
  if ("nullValue" in v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("booleanValue" in v) return Boolean(v.booleanValue);
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) {
    return Array.isArray(v.arrayValue?.values)
      ? v.arrayValue.values.map((item: any) => fromFirestoreValue(item))
      : [];
  }
  if ("mapValue" in v) {
    const out: Record<string, any> = {};
    const fields = v.mapValue?.fields || {};
    for (const [k, fv] of Object.entries(fields)) {
      out[k] = fromFirestoreValue(fv);
    }
    return out;
  }
  return null;
}

function parseFirestoreDoc(docJson: any): PublishedAppEntry | null {
  const fields = docJson?.fields;
  if (!fields || typeof fields !== "object") return null;
  const out: Record<string, any> = {};
  for (const [k, fv] of Object.entries(fields)) {
    out[k] = fromFirestoreValue(fv);
  }
  return decodeRegistryEntry(out);
}

function getFirestoreRestBase(): { baseUrl: string; apiKeyQuery: string } | null {
  const cfg = getFirebaseClientConfig();
  if (!cfg?.projectId) return null;
  const dbId = encodeURIComponent(cfg.firestoreDatabaseId || "(default)");
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${dbId}/documents`;
  const apiKeyQuery = cfg.apiKey ? `?key=${encodeURIComponent(cfg.apiKey)}` : "";
  return { baseUrl, apiKeyQuery };
}

async function firestoreRestPatchDoc(docId: string, payload: Record<string, unknown>): Promise<{ ok: boolean; error?: string }> {
  const rest = getFirestoreRestBase();
  if (!rest) return { ok: false, error: "Firebase config unavailable" };
  try {
    const fields: Record<string, any> = {};
    for (const [k, v] of Object.entries(payload)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    const url = `${rest.baseUrl}/published_apps/${encodeURIComponent(docId)}${rest.apiKeyQuery}`;
    const res = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields }),
      signal: AbortSignal.timeout(5500),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      return { ok: false, error: `Firestore HTTP ${res.status}: ${txt.slice(0, 180)}` };
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || "Firestore REST patch failed" };
  }
}

async function firestoreRestGetDoc(docId: string): Promise<PublishedAppEntry | null> {
  const rest = getFirestoreRestBase();
  if (!rest) return null;
  try {
    const url = `${rest.baseUrl}/published_apps/${encodeURIComponent(docId)}${rest.apiKeyQuery}`;
    const res = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return parseFirestoreDoc(json);
  } catch {
    return null;
  }
}

async function firestoreRestQueryField(fieldPath: string, value: string): Promise<PublishedAppEntry | null> {
  const rest = getFirestoreRestBase();
  if (!rest) return null;
  try {
    const url = `${rest.baseUrl}:runQuery${rest.apiKeyQuery}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "published_apps" }],
          where: {
            fieldFilter: {
              field: { fieldPath },
              op: "EQUAL",
              value: { stringValue: value },
            },
          },
          limit: 1,
        },
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as any[];
    if (Array.isArray(rows)) {
      for (const row of rows) {
        if (row?.document) {
          const parsed = parseFirestoreDoc(row.document);
          if (parsed) return parsed;
        }
      }
    }
  } catch {
    /* ignore */
  }
  return null;
}

async function firestoreRestDeleteDoc(docId: string): Promise<void> {
  const rest = getFirestoreRestBase();
  if (!rest) return;
  try {
    const url = `${rest.baseUrl}/published_apps/${encodeURIComponent(docId)}${rest.apiKeyQuery}`;
    await fetch(url, {
      method: "DELETE",
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    /* ignore */
  }
}

export async function syncPublishedAppToFirestore(
  record: PublishedAppEntry,
): Promise<{ synced: boolean; backend: "admin" | "rest" | "none"; error?: string }> {
  const docData = fitRecordWithinFirestoreLimit(record);
  const normalizedDomain = normalizeDomain(record.customDomain);
  const candidateDocIds = Array.from(
    new Set(
      [
        record.slug,
        record.id,
        normalizedDomain,
        normalizedDomain ? normalizedDomain.replace(/^www\./, "") : undefined,
      ].filter((v): v is string => Boolean(v && !v.includes("/"))),
    ),
  );

  try {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      await Promise.all(
        candidateDocIds.map((docId) =>
          adminDb.collection("published_apps").doc(docId).set(docData, { merge: true }),
        ),
      );
      return { synced: true, backend: "admin" };
    }
  } catch {
    // Fall through cleanly to Firestore REST API
  }

  let anyOk = false;
  let lastError: string | undefined;
  const results = await Promise.all(
    candidateDocIds.map((docId) => firestoreRestPatchDoc(docId, docData)),
  );
  for (const r of results) {
    if (r.ok) anyOk = true;
    else if (r.error) lastError = r.error;
  }

  return {
    synced: anyOk,
    backend: anyOk ? "rest" : "none",
    error: anyOk ? undefined : lastError,
  };
}

export function findPublishedAppFromDisk(appId: string): PublishedAppEntry | null {
  const rawId = decodeURIComponent(appId || "").trim();
  if (!rawId) return null;
  const lower = rawId.toLowerCase();
  const withoutWww = lower.replace(/^www\./, "");
  const slug = normalizeSlug(lower);
  const all = loadPublishedAppsFromDisk();
  const direct = all[rawId] || all[lower] || all[withoutWww] || all[slug];
  if (direct) return direct;
  for (const key of Object.keys(all)) {
    const item = all[key];
    const itemDomain = item.customDomain?.toLowerCase();
    if (
      item.id === rawId ||
      item.slug === slug ||
      item.name.toLowerCase() === lower ||
      normalizeSlug(item.name) === slug ||
      (itemDomain &&
        (itemDomain === lower ||
          itemDomain === withoutWww ||
          itemDomain.replace(/^www\./, "") === withoutWww))
    ) {
      return item;
    }
  }
  return null;
}

export async function findPublishedAppAnywhere(appId: string): Promise<PublishedAppEntry | null> {
  const diskHit = findPublishedAppFromDisk(appId);
  if (diskHit) return diskHit;

  const rawId = decodeURIComponent(appId || "").trim();
  if (!rawId) return null;
  const lower = rawId.toLowerCase();
  const withoutWww = lower.replace(/^www\./, "");
  const slug = normalizeSlug(lower);
  const candidateIds = Array.from(
    new Set([lower, withoutWww, slug, rawId].filter((v) => Boolean(v && !v.includes("/")))),
  );

  // 1. Try Firebase Admin SDK if configured
  try {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      for (const docId of candidateIds) {
        const snap = await adminDb.collection("published_apps").doc(docId).get().catch(() => null);
        if (snap && snap.exists) {
          const decoded = decodeRegistryEntry(snap.data() as Record<string, any>);
          if (decoded) {
            cacheRecordToDisk(decoded);
            return decoded;
          }
        }
      }

      for (const domainCandidate of Array.from(new Set([lower, withoutWww]))) {
        const byCustomDomain = await adminDb
          .collection("published_apps")
          .where("customDomain", "==", domainCandidate)
          .limit(1)
          .get()
          .catch(() => null);
        if (byCustomDomain && !byCustomDomain.empty) {
          const decoded = decodeRegistryEntry(byCustomDomain.docs[0].data() as Record<string, any>);
          if (decoded) {
            cacheRecordToDisk(decoded);
            return decoded;
          }
        }
      }

      const byId = await adminDb
        .collection("published_apps")
        .where("id", "==", rawId)
        .limit(1)
        .get()
        .catch(() => null);
      if (byId && !byId.empty) {
        const decoded = decodeRegistryEntry(byId.docs[0].data() as Record<string, any>);
        if (decoded) {
          cacheRecordToDisk(decoded);
          return decoded;
        }
      }
    }
  } catch {
    /* ignore & fall through to Firestore REST */
  }

  // 2. Firestore REST API lookup (works identically across Vercel / serverless instances)
  for (const docId of candidateIds) {
    const hit = await firestoreRestGetDoc(docId);
    if (hit) {
      cacheRecordToDisk(hit);
      return hit;
    }
  }

  for (const domainCandidate of Array.from(new Set([lower, withoutWww]))) {
    const byDomain = await firestoreRestQueryField("customDomain", domainCandidate);
    if (byDomain) {
      cacheRecordToDisk(byDomain);
      return byDomain;
    }
  }

  const byIdRest = await firestoreRestQueryField("id", rawId);
  if (byIdRest) {
    cacheRecordToDisk(byIdRest);
    return byIdRest;
  }

  return null;
}

export async function deletePublishedAppFromRegistry(appId: string, name?: string): Promise<void> {
  const all = loadPublishedAppsFromDisk();
  const slug = name ? normalizeSlug(name) : normalizeSlug(appId);
  const existing = all[appId] || (slug ? all[slug] : undefined);
  const domain = existing?.customDomain ? normalizeDomain(existing.customDomain) : undefined;

  delete all[appId];
  if (name) {
    delete all[name];
    delete all[name.toLowerCase()];
  }
  if (slug) delete all[slug];
  if (domain) {
    delete all[domain];
    delete all[domain.replace(/^www\./, "")];
  }
  savePublishedAppsToDisk(all);

  const ids = Array.from(
    new Set([appId, slug, domain, domain ? domain.replace(/^www\./, "") : undefined].filter((v): v is string => Boolean(v))),
  );
  try {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      await Promise.all(ids.map((id) => adminDb.collection("published_apps").doc(id).delete().catch(() => {})));
      return;
    }
  } catch {
    /* fallback to REST delete */
  }

  await Promise.all(ids.map((id) => firestoreRestDeleteDoc(id)));
}

export function publishHtmlToRegistry(input: {
  id?: string;
  slug?: string;
  name: string;
  description?: string;
  preview_html: string;
  files?: RegistryBuiltFile[];
  customDomain?: string;
  logoUrl?: string;
}): PublishedAppEntry {
  const cleanSlug = normalizeSlug(input.slug || input.name);
  const normalizedDomain = normalizeDomain(input.customDomain);
  const record: PublishedAppEntry = {
    id: input.id || cleanSlug,
    slug: cleanSlug,
    name: input.name,
    description: input.description || `${input.name} — Published on MyGen`,
    preview_html: input.preview_html,
    files: input.files || [
      { path: "index.html", language: "html", content: input.preview_html },
    ],
    customDomain: normalizedDomain,
    ...(input.logoUrl && input.logoUrl.trim() ? { logoUrl: input.logoUrl.trim() } : {}),
    published_at: new Date().toISOString(),
  };

  cacheRecordToDisk(record);
  void syncPublishedAppToFirestore(record);
  return record;
}
