import fs from "fs";

export const PUBLISHED_APPS_FILE = "/tmp/myaibro_published_apps.json";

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

export function loadPublishedAppsFromDisk(): Record<string, PublishedAppEntry> {
  try {
    if (fs.existsSync(PUBLISHED_APPS_FILE)) {
      return JSON.parse(fs.readFileSync(PUBLISHED_APPS_FILE, "utf-8"));
    }
  } catch {
    /* ignore */
  }
  return {};
}

export function savePublishedAppsToDisk(map: Record<string, PublishedAppEntry>): void {
  try {
    fs.writeFileSync(PUBLISHED_APPS_FILE, JSON.stringify(map), "utf-8");
  } catch {
    /* ignore */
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
  return record;
}
