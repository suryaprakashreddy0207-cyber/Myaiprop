import fs from "node:fs";
import path from "node:path";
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
  published_at: string;
};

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
  return { ...fromTmp, ...fromWorkspace };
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
    /* ignore */
  }
}

export async function syncPublishedAppToFirestore(record: PublishedAppEntry): Promise<void> {
  try {
    const adminDb = getAdminFirestore();
    if (!adminDb) return;
    const docData = {
      id: record.id,
      slug: record.slug,
      name: record.name,
      description: record.description,
      preview_html: record.preview_html,
      files: (record.files || []).slice(0, 40),
      customDomain: record.customDomain || null,
      published_at: record.published_at,
    };
    await adminDb
      .collection("published_apps")
      .doc(record.slug)
      .set(docData, { merge: true });
  } catch {
    /* ignore Firestore sync failures cleanly */
  }
}

export function findPublishedAppFromDisk(appId: string): PublishedAppEntry | null {
  const rawId = decodeURIComponent(appId || "").trim();
  if (!rawId) return null;
  const lower = rawId.toLowerCase();
  const slug = normalizeSlug(lower);
  const all = loadPublishedAppsFromDisk();
  const direct = all[rawId] || all[lower] || all[slug];
  if (direct) return direct;
  for (const key of Object.keys(all)) {
    const item = all[key];
    if (
      item.id === rawId ||
      item.slug === slug ||
      item.name.toLowerCase() === lower ||
      normalizeSlug(item.name) === slug ||
      (item.customDomain && item.customDomain.toLowerCase() === lower)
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
  const slug = normalizeSlug(lower);

  try {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      const candidateIds = Array.from(new Set([slug, rawId, lower].filter(Boolean)));
      for (const docId of candidateIds) {
        const snap = await adminDb.collection("published_apps").doc(docId).get().catch(() => null);
        if (snap && snap.exists) {
          const data = snap.data() as PublishedAppEntry;
          if (data?.name) {
            return data;
          }
        }
      }

      const byCustomDomain = await adminDb
        .collection("published_apps")
        .where("customDomain", "==", lower)
        .limit(1)
        .get()
        .catch(() => null);
      if (byCustomDomain && !byCustomDomain.empty) {
        return byCustomDomain.docs[0].data() as PublishedAppEntry;
      }

      const byId = await adminDb
        .collection("published_apps")
        .where("id", "==", rawId)
        .limit(1)
        .get()
        .catch(() => null);
      if (byId && !byId.empty) {
        return byId.docs[0].data() as PublishedAppEntry;
      }
    }
  } catch {
    /* ignore */
  }

  return null;
}

export async function deletePublishedAppFromRegistry(appId: string, name?: string): Promise<void> {
  const all = loadPublishedAppsFromDisk();
  const slug = name ? normalizeSlug(name) : normalizeSlug(appId);
  delete all[appId];
  if (name) {
    delete all[name];
    delete all[name.toLowerCase()];
  }
  if (slug) delete all[slug];
  savePublishedAppsToDisk(all);

  try {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      const ids = Array.from(new Set([appId, slug].filter(Boolean)));
      await Promise.all(ids.map((id) => adminDb.collection("published_apps").doc(id).delete().catch(() => {})));
    }
  } catch {
    /* ignore */
  }
}

export function publishHtmlToRegistry(input: {
  id?: string;
  slug?: string;
  name: string;
  description?: string;
  preview_html: string;
  files?: RegistryBuiltFile[];
  customDomain?: string;
}): PublishedAppEntry {
  const cleanSlug = normalizeSlug(input.slug || input.name);
  const normalizedDomain = normalizeDomain(input.customDomain);
  const record: PublishedAppEntry = {
    id: input.id || cleanSlug,
    slug: cleanSlug,
    name: input.name,
    description: input.description || `${input.name} — Published on My AI Pro`,
    preview_html: input.preview_html,
    files: input.files || [
      { path: "index.html", language: "html", content: input.preview_html },
    ],
    customDomain: normalizedDomain,
    published_at: new Date().toISOString(),
  };

  const all = loadPublishedAppsFromDisk();
  all[cleanSlug] = record;
  all[input.name] = record;
  all[input.name.toLowerCase()] = record;
  if (input.id) all[input.id] = record;
  if (normalizedDomain) {
    all[normalizedDomain] = record;
    all[normalizedDomain.replace(/^www\./, "")] = record;
  }
  savePublishedAppsToDisk(all);
  void syncPublishedAppToFirestore(record);
  return record;
}
