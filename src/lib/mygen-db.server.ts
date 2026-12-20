import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export interface MyGenDatabaseMeta {
  dbId: string;
  projectId: string;
  projectName: string;
  ownerId?: string;
  apiKeyHash: string;
  apiKeyPrefix: string;
  endpoint: string;
  collections: string[];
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
  createdAt: string;
  updatedAt: string;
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

function toPublicInfo(meta: MyGenDatabaseMeta): PublicMyGenDatabaseInfo {
  const storage = readDbStorage(meta.dbId);
  const docCounts: Record<string, number> = {};
  const allCols = new Set([...(meta.collections || []), ...Object.keys(storage.collections || {})]);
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
  const defaultTables = (input.tables && input.tables.length > 0 ? input.tables : ["items", "settings"])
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

  const doc = {
    ...payload,
    id: requestedId,
    createdAt: typeof payload?.createdAt === "string" ? payload.createdAt : now,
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
    ...patch,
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
