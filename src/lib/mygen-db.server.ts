import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export interface MyGenAppSettings {
  authMode: "mygen-google" | "custom" | "none";
  customAuthProvider?: string;
  customGoogleClientId?: string;
  allowSignups: boolean;
  maintenanceMode: boolean;
  analyticsEnabled: boolean;
  allowedOrigin?: string;
  updatedAt: string;
}

export interface MyGenDatabaseMeta {
  dbId: string;
  projectId: string;
  projectName: string;
  ownerId?: string;
  apiKeyHash: string;
  apiKeyPrefix: string;
  endpoint: string;
  collections: string[];
  settings?: MyGenAppSettings;
  createdAt: string;
  updatedAt: string;
}

export interface PublicMyGenDatabaseInfo {
  dbId: string;
  projectId: string;
  projectName: string;
  apiKeyPrefix: string;
  endpoint: string;
  collections: string[];
  docCounts: Record<string, number>;
  settings: MyGenAppSettings;
  createdAt: string;
  updatedAt: string;
}

export interface MyGenAppAnalytics {
  dbId: string;
  projectId: string;
  projectName: string;
  createdAt: string;
  daysLive: number;
  businessDays: number;
  totalRevenue: number;
  mrr: number;
  annualRevenue: number;
  currency: string;
  ordersCount: number;
  activeUsers: number;
  totalVisits: number;
  totalLogins: number;
  totalMessages: number;
  chartSeries: Array<{
    date: string;
    label: string;
    visits: number;
    users: number;
    revenue: number;
    messages: number;
  }>;
  countries: Array<{ country: string; count: number; pct: number }>;
  devices: Array<{ device: string; count: number; pct: number }>;
}

export interface ProvisionResult extends PublicMyGenDatabaseInfo {
  apiKey: string;
  alreadyExisted: boolean;
}

const VALID_NAME_RE = /^[a-zA-Z0-9_-]{1,64}$/;
const MAX_COLLECTIONS_PER_DB = 32;
const MAX_DOCS_PER_COLLECTION = 2000;

function getDataRoot(): string {
  const cwdRoot = path.join(process.cwd(), ".data", "mygen_databases");
  try {
    fs.mkdirSync(cwdRoot, { recursive: true });
    return cwdRoot;
  } catch {
    const tmpRoot = path.join("/tmp", "mygen_databases");
    fs.mkdirSync(tmpRoot, { recursive: true });
    return tmpRoot;
  }
}

function getRegistryPath(): string {
  return path.join(getDataRoot(), "registry.json");
}

function getDbFilePath(dbId: string): string {
  if (!VALID_NAME_RE.test(dbId)) {
    throw new Error("Invalid database ID");
  }
  return path.join(getDataRoot(), `${dbId}.json`);
}

function hashApiKey(apiKey: string): string {
  return crypto.createHash("sha256").update(apiKey).digest("hex");
}

function safeCompareHash(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function atomicWriteJson(filePath: string, data: unknown): void {
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, filePath);
}

function readRegistry(): Record<string, MyGenDatabaseMeta> {
  try {
    const regPath = getRegistryPath();
    if (!fs.existsSync(regPath)) return {};
    const parsed = JSON.parse(fs.readFileSync(regPath, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeRegistry(registry: Record<string, MyGenDatabaseMeta>): void {
  atomicWriteJson(getRegistryPath(), registry);
}

type DbStorageShape = {
  collections: Record<string, Array<Record<string, any>>>;
};

function readDbStorage(dbId: string): DbStorageShape {
  try {
    const filePath = getDbFilePath(dbId);
    if (!fs.existsSync(filePath)) return { collections: {} };
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    if (parsed && typeof parsed === "object" && parsed.collections && typeof parsed.collections === "object") {
      return parsed as DbStorageShape;
    }
    return { collections: {} };
  } catch {
    return { collections: {} };
  }
}

function writeDbStorage(dbId: string, storage: DbStorageShape): void {
  atomicWriteJson(getDbFilePath(dbId), storage);
}

function sanitizeCollectionName(name: string): string {
  const cleaned = String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 64);
  if (!cleaned || !VALID_NAME_RE.test(cleaned)) {
    throw new Error("Invalid collection name. Use letters, numbers, underscores, or hyphens.");
  }
  return cleaned;
}

export const DEFAULT_APP_COLLECTIONS = ["users", "messages", "orders", "visits", "items", "settings"];

function defaultSettings(nowIso = new Date().toISOString()): MyGenAppSettings {
  return {
    authMode: "mygen-google",
    customAuthProvider: "",
    customGoogleClientId: "",
    allowSignups: true,
    maintenanceMode: false,
    analyticsEnabled: true,
    allowedOrigin: "",
    updatedAt: nowIso,
  };
}

function stripUnsafeKeys(obj: Record<string, any>): Record<string, any> {
  const clean: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
    if (typeof v === "string") {
      clean[k] = v.slice(0, 8000);
    } else if (typeof v === "number" || typeof v === "boolean" || v === null) {
      clean[k] = v;
    } else if (Array.isArray(v)) {
      clean[k] = v.slice(0, 100);
    } else if (v && typeof v === "object") {
      clean[k] = stripUnsafeKeys(v);
    }
  }
  return clean;
}

function toPublicInfo(meta: MyGenDatabaseMeta): PublicMyGenDatabaseInfo {
  const storage = readDbStorage(meta.dbId);
  const docCounts: Record<string, number> = {};
  const allCols = new Set([
    ...DEFAULT_APP_COLLECTIONS,
    ...(meta.collections || []),
    ...Object.keys(storage.collections || {}),
  ]);
  for (const col of allCols) {
    docCounts[col] = Array.isArray(storage.collections[col]) ? storage.collections[col].length : 0;
  }
  return {
    dbId: meta.dbId,
    projectId: meta.projectId,
    projectName: meta.projectName,
    apiKeyPrefix: meta.apiKeyPrefix,
    endpoint: meta.endpoint,
    collections: Array.from(allCols),
    docCounts,
    settings: { ...defaultSettings(meta.updatedAt), ...(meta.settings || {}) },
    createdAt: meta.createdAt,
    updatedAt: meta.updatedAt,
  };
}

export function provisionMyGenDatabase(input: {
  projectId: string;
  projectName: string;
  ownerId?: string;
  tables?: string[];
  rotateKey?: boolean;
}): ProvisionResult {
  const projectId = String(input.projectId || "").trim().slice(0, 120);
  if (!projectId) {
    throw new Error("projectId is required to provision a MyGen Database");
  }
  const projectName = String(input.projectName || "Untitled Project").trim().slice(0, 120);
  const requestedTables =
    input.tables && input.tables.length > 0 ? input.tables : DEFAULT_APP_COLLECTIONS;
  const defaultTables = Array.from(new Set([...DEFAULT_APP_COLLECTIONS, ...requestedTables]))
    .map((t) => {
      try {
        return sanitizeCollectionName(t);
      } catch {
        return null;
      }
    })
    .filter((t): t is string => Boolean(t))
    .slice(0, MAX_COLLECTIONS_PER_DB);

  const registry = readRegistry();
  const existing = Object.values(registry).find((m) => m.projectId === projectId);
  const now = new Date().toISOString();

  if (existing && !input.rotateKey) {
    const info = toPublicInfo(existing);
    return {
      ...info,
      apiKey: "",
      alreadyExisted: true,
    };
  }

  const dbId = existing?.dbId || `mgdb_${crypto.randomBytes(6).toString("hex")}`;
  const rawApiKey = `mgk_${crypto.randomBytes(20).toString("hex")}`;
  const apiKeyPrefix = `${rawApiKey.slice(0, 10)}••••${rawApiKey.slice(-4)}`;
  const endpoint = `/api/mygen-db/${dbId}`;

  const storage = existing ? readDbStorage(dbId) : { collections: {} };
  for (const tbl of defaultTables) {
    if (!Array.isArray(storage.collections[tbl])) {
      storage.collections[tbl] = [];
    }
  }
  writeDbStorage(dbId, storage);

  const meta: MyGenDatabaseMeta = {
    dbId,
    projectId,
    projectName,
    ownerId: input.ownerId || existing?.ownerId,
    apiKeyHash: hashApiKey(rawApiKey),
    apiKeyPrefix,
    endpoint,
    collections: Object.keys(storage.collections),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  registry[dbId] = meta;
  writeRegistry(registry);

  return {
    ...toPublicInfo(meta),
    apiKey: rawApiKey,
    alreadyExisted: Boolean(existing),
  };
}

export function getMyGenDatabaseInfo(query: {
  dbId?: string;
  projectId?: string;
}): PublicMyGenDatabaseInfo | null {
  const registry = readRegistry();
  if (query.dbId && registry[query.dbId]) {
    return toPublicInfo(registry[query.dbId]);
  }
  if (query.projectId) {
    const found = Object.values(registry).find((m) => m.projectId === query.projectId);
    if (found) return toPublicInfo(found);
  }
  return null;
}

export function verifyMyGenDatabaseKey(dbId: string, providedKey: string | null): boolean {
  if (!dbId || !VALID_NAME_RE.test(dbId) || !providedKey || !providedKey.startsWith("mgk_")) {
    return false;
  }
  const registry = readRegistry();
  const meta = registry[dbId];
  if (!meta) return false;
  return safeCompareHash(hashApiKey(providedKey.trim()), meta.apiKeyHash);
}

export function listMyGenDocs(dbId: string, collectionName: string): Array<Record<string, any>> {
  const col = sanitizeCollectionName(collectionName);
  const storage = readDbStorage(dbId);
  return Array.isArray(storage.collections[col]) ? storage.collections[col] : [];
}

export function createMyGenDoc(
  dbId: string,
  collectionName: string,
  payload: Record<string, any>,
): Record<string, any> {
  const col = sanitizeCollectionName(collectionName);
  const registry = readRegistry();
  const meta = registry[dbId];
  if (!meta) throw new Error("Database not found");

  const storage = readDbStorage(dbId);
  if (!storage.collections[col]) {
    if (Object.keys(storage.collections).length >= MAX_COLLECTIONS_PER_DB) {
      throw new Error(`Maximum of ${MAX_COLLECTIONS_PER_DB} collections reached for this database`);
    }
    storage.collections[col] = [];
  }
  if (storage.collections[col].length >= MAX_DOCS_PER_COLLECTION) {
    throw new Error(`Collection "${col}" has reached its ${MAX_DOCS_PER_COLLECTION}-document limit`);
  }

  const now = new Date().toISOString();
  const requestedId =
    typeof payload?.id === "string" && VALID_NAME_RE.test(payload.id)
      ? payload.id
      : `doc_${crypto.randomBytes(6).toString("hex")}`;

  const cleanPayload = stripUnsafeKeys(payload);
  const doc = {
    ...cleanPayload,
    id: requestedId,
    createdAt: typeof cleanPayload?.createdAt === "string" ? cleanPayload.createdAt : now,
    updatedAt: now,
  };

  storage.collections[col].unshift(doc);
  writeDbStorage(dbId, storage);

  if (!meta.collections.includes(col)) {
    meta.collections.push(col);
  }
  meta.updatedAt = now;
  registry[dbId] = meta;
  writeRegistry(registry);

  return doc;
}

export function updateMyGenDoc(
  dbId: string,
  collectionName: string,
  docId: string,
  patch: Record<string, any>,
): Record<string, any> | null {
  const col = sanitizeCollectionName(collectionName);
  if (!VALID_NAME_RE.test(docId)) throw new Error("Invalid document ID");

  const storage = readDbStorage(dbId);
  const list = storage.collections[col];
  if (!Array.isArray(list)) return null;
  const idx = list.findIndex((d) => d?.id === docId);
  if (idx === -1) return null;

  const now = new Date().toISOString();
  const updated = {
    ...list[idx],
    ...stripUnsafeKeys(patch),
    id: docId,
    createdAt: list[idx].createdAt,
    updatedAt: now,
  };
  list[idx] = updated;
  writeDbStorage(dbId, storage);

  const registry = readRegistry();
  if (registry[dbId]) {
    registry[dbId].updatedAt = now;
    writeRegistry(registry);
  }
  return updated;
}

export function deleteMyGenDoc(
  dbId: string,
  collectionName: string,
  docId: string,
): boolean {
  const col = sanitizeCollectionName(collectionName);
  if (!VALID_NAME_RE.test(docId)) throw new Error("Invalid document ID");

  const storage = readDbStorage(dbId);
  const list = storage.collections[col];
  if (!Array.isArray(list)) return false;
  const before = list.length;
  storage.collections[col] = list.filter((d) => d?.id !== docId);
  if (storage.collections[col].length === before) return false;

  writeDbStorage(dbId, storage);
  const registry = readRegistry();
  if (registry[dbId]) {
    registry[dbId].updatedAt = new Date().toISOString();
    writeRegistry(registry);
  }
  return true;
}

export function clearMyGenCollection(dbId: string, collectionName: string): number {
  const col = sanitizeCollectionName(collectionName);
  const storage = readDbStorage(dbId);
  const removed = Array.isArray(storage.collections[col]) ? storage.collections[col].length : 0;
  storage.collections[col] = [];
  writeDbStorage(dbId, storage);
  const registry = readRegistry();
  if (registry[dbId]) {
    registry[dbId].updatedAt = new Date().toISOString();
    writeRegistry(registry);
  }
  return removed;
}

export function createMyGenCollection(dbId: string, collectionName: string): string[] {
  const col = sanitizeCollectionName(collectionName);
  const registry = readRegistry();
  const meta = registry[dbId];
  if (!meta) throw new Error("Database not found");
  const storage = readDbStorage(dbId);
  if (!storage.collections[col]) {
    if (Object.keys(storage.collections).length >= MAX_COLLECTIONS_PER_DB) {
      throw new Error(`Maximum of ${MAX_COLLECTIONS_PER_DB} collections reached`);
    }
    storage.collections[col] = [];
    writeDbStorage(dbId, storage);
  }
  if (!meta.collections.includes(col)) {
    meta.collections.push(col);
  }
  meta.updatedAt = new Date().toISOString();
  registry[dbId] = meta;
  writeRegistry(registry);
  return Array.from(new Set([...DEFAULT_APP_COLLECTIONS, ...meta.collections]));
}

export function updateMyGenAppSettings(
  dbId: string,
  patch: Partial<MyGenAppSettings>,
): MyGenAppSettings {
  const registry = readRegistry();
  const meta = registry[dbId];
  if (!meta) throw new Error("Database not found");
  const now = new Date().toISOString();
  const current = { ...defaultSettings(now), ...(meta.settings || {}) };
  const next: MyGenAppSettings = {
    authMode:
      patch.authMode === "mygen-google" || patch.authMode === "custom" || patch.authMode === "none"
        ? patch.authMode
        : current.authMode,
    customAuthProvider:
      typeof patch.customAuthProvider === "string"
        ? patch.customAuthProvider.slice(0, 80)
        : current.customAuthProvider,
    customGoogleClientId:
      typeof patch.customGoogleClientId === "string"
        ? patch.customGoogleClientId.slice(0, 200)
        : current.customGoogleClientId,
    allowSignups:
      typeof patch.allowSignups === "boolean" ? patch.allowSignups : current.allowSignups,
    maintenanceMode:
      typeof patch.maintenanceMode === "boolean"
        ? patch.maintenanceMode
        : current.maintenanceMode,
    analyticsEnabled:
      typeof patch.analyticsEnabled === "boolean"
        ? patch.analyticsEnabled
        : current.analyticsEnabled,
    allowedOrigin:
      typeof patch.allowedOrigin === "string"
        ? patch.allowedOrigin.slice(0, 240)
        : current.allowedOrigin,
    updatedAt: now,
  };
  meta.settings = next;
  meta.updatedAt = now;
  registry[dbId] = meta;
  writeRegistry(registry);
  return next;
}

export function ensureMyGenDatabaseForProject(input: {
  dbId?: string;
  projectId?: string;
  projectName?: string;
  ownerId?: string;
}): PublicMyGenDatabaseInfo {
  const existing = getMyGenDatabaseInfo({ dbId: input.dbId, projectId: input.projectId });
  if (existing) return existing;
  const projectId = (input.projectId || input.dbId || `proj_${crypto.randomBytes(4).toString("hex")}`)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 120);
  const provisioned = provisionMyGenDatabase({
    projectId,
    projectName: input.projectName || "MyGen App",
    ownerId: input.ownerId,
    tables: DEFAULT_APP_COLLECTIONS,
  });
  const { apiKey: _omit, alreadyExisted: _omit2, ...publicInfo } = provisioned;
  return publicInfo;
}

function parseDeviceFromUa(ua: string, fallback?: string): "Mobile" | "Tablet" | "Desktop" {
  const lower = `${fallback || ""} ${ua || ""}`.toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(lower)) return "Tablet";
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/.test(lower)) return "Mobile";
  return "Desktop";
}

function countBusinessDays(startDate: Date, endDate: Date): number {
  let count = 0;
  const cur = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate()));
  const end = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate()));
  let guard = 0;
  while (cur <= end && guard < 4000) {
    const day = cur.getUTCDay();
    if (day !== 0 && day !== 6) count += 1;
    cur.setUTCDate(cur.getUTCDate() + 1);
    guard += 1;
  }
  return Math.max(1, count);
}

export function recordMyGenAppEvent(
  dbId: string,
  input: {
    type: "visit" | "login" | "message" | "order" | "custom";
    userEmail?: string;
    userName?: string;
    userPhoto?: string;
    provider?: string;
    text?: string;
    amount?: number;
    currency?: string;
    item?: string;
    country?: string;
    device?: string;
    userAgent?: string;
    meta?: Record<string, any>;
  },
): Record<string, any> | null {
  const info = getMyGenDatabaseInfo({ dbId });
  if (!info) return null;
  if (input.type === "visit" && !info.settings.analyticsEnabled) {
    return { skipped: true, reason: "analytics_disabled" };
  }
  const now = new Date().toISOString();
  const device = parseDeviceFromUa(input.userAgent || "", input.device);
  const country = String(input.country || "Unknown").trim().slice(0, 60) || "Unknown";

  if (input.type === "login") {
    const email = String(input.userEmail || "").trim().toLowerCase().slice(0, 160);
    const existingUsers = listMyGenDocs(dbId, "users");
    const match = email ? existingUsers.find((u) => String(u?.email || "").toLowerCase() === email) : null;
    if (match?.id) {
      return updateMyGenDoc(dbId, "users", match.id, {
        name: String(input.userName || match.name || email.split("@")[0] || "User").slice(0, 120),
        photoURL: String(input.userPhoto || match.photoURL || "").slice(0, 500),
        provider: String(input.provider || match.provider || "mygen-google").slice(0, 60),
        device,
        country,
        loginCount: Number(match.loginCount || 1) + 1,
        lastLoginAt: now,
        status: match.status || "active",
      });
    }
    if (!info.settings.allowSignups) {
      throw new Error("New sign-ups are currently disabled in app settings.");
    }
    return createMyGenDoc(dbId, "users", {
      email: email || `user-${crypto.randomBytes(3).toString("hex")}@app.local`,
      name: String(input.userName || (email ? email.split("@")[0] : "Guest")).slice(0, 120),
      photoURL: String(input.userPhoto || "").slice(0, 500),
      provider: String(input.provider || "mygen-google").slice(0, 60),
      device,
      country,
      loginCount: 1,
      lastLoginAt: now,
      status: "active",
    });
  }

  if (input.type === "message") {
    return createMyGenDoc(dbId, "messages", {
      sender: String(input.userName || input.userEmail || "Visitor").slice(0, 120),
      email: String(input.userEmail || "").slice(0, 160),
      text: String(input.text || "").slice(0, 4000),
      device,
      country,
      timestamp: now,
    });
  }

  if (input.type === "order") {
    const amount = Number(input.amount);
    const safeAmount = Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) / 100 : 0;
    return createMyGenDoc(dbId, "orders", {
      item: String(input.item || "App Purchase").slice(0, 160),
      customer: String(input.userName || input.userEmail || "Customer").slice(0, 120),
      email: String(input.userEmail || "").slice(0, 160),
      amount: safeAmount,
      currency: String(input.currency || "USD").toUpperCase().slice(0, 6),
      status: "paid",
      device,
      country,
      timestamp: now,
    });
  }

  if (input.type === "visit") {
    return createMyGenDoc(dbId, "visits", {
      userEmail: String(input.userEmail || "").slice(0, 160),
      device,
      country,
      path: String(input.meta?.path || "/").slice(0, 200),
      timestamp: now,
    });
  }

  return createMyGenDoc(dbId, "items", {
    ...(input.meta ? stripUnsafeKeys(input.meta) : {}),
    device,
    country,
    timestamp: now,
  });
}

export function getMyGenAppAnalytics(dbId: string): MyGenAppAnalytics | null {
  const info = getMyGenDatabaseInfo({ dbId });
  if (!info) return null;

  const users = listMyGenDocs(dbId, "users");
  const messages = listMyGenDocs(dbId, "messages");
  const orders = listMyGenDocs(dbId, "orders");
  const visits = listMyGenDocs(dbId, "visits");

  const now = new Date();
  const createdDate = info.createdAt ? new Date(info.createdAt) : now;
  const msLive = Math.max(0, now.getTime() - (Number.isNaN(createdDate.getTime()) ? now.getTime() : createdDate.getTime()));
  const daysLive = Math.max(1, Math.floor(msLive / (24 * 60 * 60 * 1000)) + 1);
  const businessDays = countBusinessDays(Number.isNaN(createdDate.getTime()) ? now : createdDate, now);

  let totalRevenue = 0;
  let last30dRevenue = 0;
  const thirtyDaysAgo = now.getTime() - 30 * 24 * 60 * 60 * 1000;
  const currency = String(orders[0]?.currency || "USD").toUpperCase();

  for (const ord of orders) {
    const amt = Number(ord?.amount || 0);
    if (!Number.isFinite(amt)) continue;
    totalRevenue += amt;
    const ts = new Date(ord?.timestamp || ord?.createdAt || 0).getTime();
    if (ts >= thirtyDaysAgo) last30dRevenue += amt;
  }

  totalRevenue = Math.round(totalRevenue * 100) / 100;
  const mrr = Math.round(last30dRevenue * 100) / 100;
  const annualRevenue = Math.round((mrr > 0 ? mrr * 12 : (totalRevenue / Math.max(1, daysLive)) * 365) * 100) / 100;

  // Unique active users over last 30d
  const activeSet = new Set<string>();
  for (const u of users) {
    const ts = new Date(u?.lastLoginAt || u?.updatedAt || u?.createdAt || 0).getTime();
    if (ts >= thirtyDaysAgo || !ts) {
      activeSet.add(String(u?.email || u?.id || ""));
    }
  }
  for (const v of visits) {
    const ts = new Date(v?.timestamp || v?.createdAt || 0).getTime();
    if (ts >= thirtyDaysAgo) {
      activeSet.add(String(v?.userEmail || v?.id || ""));
    }
  }

  // Country & device counts across visits + users + orders
  const countryMap = new Map<string, number>();
  const deviceMap = new Map<string, number>();
  const tally = (rec: Record<string, any>) => {
    const c = String(rec?.country || "").trim();
    if (c && c !== "Unknown") {
      countryMap.set(c, (countryMap.get(c) || 0) + 1);
    } else if (c === "Unknown") {
      countryMap.set("Direct / Local", (countryMap.get("Direct / Local") || 0) + 1);
    }
    const d = String(rec?.device || "").trim();
    if (d === "Mobile" || d === "Tablet" || d === "Desktop") {
      deviceMap.set(d, (deviceMap.get(d) || 0) + 1);
    }
  };
  for (const v of visits) tally(v);
  for (const u of users) tally(u);
  for (const o of orders) tally(o);

  const totalCountries = Array.from(countryMap.values()).reduce((a, b) => a + b, 0) || 1;
  const countries = Array.from(countryMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([country, count]) => ({
      country,
      count,
      pct: Math.round((count / totalCountries) * 100),
    }));

  const totalDevices = Array.from(deviceMap.values()).reduce((a, b) => a + b, 0) || 1;
  const devices = Array.from(deviceMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([device, count]) => ({
      device,
      count,
      pct: Math.round((count / totalDevices) * 100),
    }));

  // Last 14-day daily chart series
  const buckets = new Map<
    string,
    { date: string; label: string; visits: number; usersSet: Set<string>; revenue: number; messages: number }
  >();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    buckets.set(key, { date: key, label, visits: 0, usersSet: new Set(), revenue: 0, messages: 0 });
  }
  const dayKey = (raw?: string) => (raw && raw.length >= 10 ? raw.slice(0, 10) : "");
  for (const v of visits) {
    const b = buckets.get(dayKey(v?.timestamp || v?.createdAt));
    if (b) {
      b.visits += 1;
      b.usersSet.add(String(v?.userEmail || v?.id || ""));
    }
  }
  for (const u of users) {
    const b = buckets.get(dayKey(u?.lastLoginAt || u?.createdAt));
    if (b) b.usersSet.add(String(u?.email || u?.id || ""));
  }
  for (const o of orders) {
    const b = buckets.get(dayKey(o?.timestamp || o?.createdAt));
    if (b) b.revenue = Math.round((b.revenue + Number(o?.amount || 0)) * 100) / 100;
  }
  for (const m of messages) {
    const b = buckets.get(dayKey(m?.timestamp || m?.createdAt));
    if (b) b.messages += 1;
  }

  const chartSeries = Array.from(buckets.values()).map((b) => ({
    date: b.date,
    label: b.label,
    visits: b.visits,
    users: b.usersSet.size,
    revenue: b.revenue,
    messages: b.messages,
  }));

  return {
    dbId: info.dbId,
    projectId: info.projectId,
    projectName: info.projectName,
    createdAt: info.createdAt,
    daysLive,
    businessDays,
    totalRevenue,
    mrr,
    annualRevenue,
    currency,
    ordersCount: orders.length,
    activeUsers: activeSet.size,
    totalVisits: visits.length,
    totalLogins: users.reduce((sum, u) => sum + Math.max(1, Number(u?.loginCount || 1)), 0),
    totalMessages: messages.length,
    chartSeries,
    countries,
    devices,
  };
}
