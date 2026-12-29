// Virtual WinOS 11 File System ported directly from OsFileSystem.kt
// Backed by localStorage with strict canonical path isolation.

import type { OsFileEntry } from "@/components/winos/winos-theme";

const FS_STORAGE_KEY = "winos11_vfs_v1";

interface VfsNode {
  isDirectory: boolean;
  content?: string;
  lastModifiedMs: number;
}

type VfsMap = Record<string, VfsNode>;

export const WINOS_PATHS = {
  root: "/WinOS",
  desktop: "/WinOS/Desktop",
  documents: "/WinOS/Documents",
  downloads: "/WinOS/Downloads",
  pictures: "/WinOS/Pictures",
  music: "/WinOS/Music",
  videos: "/WinOS/Videos",
  recycleBin: "/WinOS/RecycleBin",
} as const;

export function normalizePath(rawPath: string): string {
  const parts = rawPath.replace(/\\/g, "/").split("/");
  const stack: string[] = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return "/" + stack.join("/");
}

export function isInsideRoot(rawPath: string): boolean {
  const norm = normalizePath(rawPath);
  return norm === WINOS_PATHS.root || norm.startsWith(`${WINOS_PATHS.root}/`);
}

export function joinPath(parent: string, name: string): string {
  return normalizePath(`${parent}/${name}`);
}

export function parentPath(p: string): string {
  const norm = normalizePath(p);
  if (norm === WINOS_PATHS.root) return WINOS_PATHS.root;
  const idx = norm.lastIndexOf("/");
  if (idx <= 0) return WINOS_PATHS.root;
  const parent = norm.slice(0, idx);
  return isInsideRoot(parent) ? parent : WINOS_PATHS.root;
}

export function baseName(p: string): string {
  const norm = normalizePath(p);
  const idx = norm.lastIndexOf("/");
  return idx >= 0 ? norm.slice(idx + 1) : norm;
}

export function getExtension(name: string): string {
  const idx = name.lastIndexOf(".");
  if (idx <= 0 || idx === name.length - 1) return "";
  return name.slice(idx + 1).toLowerCase();
}

function cleanName(raw: string): string {
  return raw
    .trim()
    .replace(/[\\/:*?"<>|]/g, "")
    .slice(0, 80);
}

function seedVfs(): VfsMap {
  const now = Date.now();
  return {
    [WINOS_PATHS.root]: { isDirectory: true, lastModifiedMs: now },
    [WINOS_PATHS.desktop]: { isDirectory: true, lastModifiedMs: now },
    [WINOS_PATHS.documents]: { isDirectory: true, lastModifiedMs: now },
    [WINOS_PATHS.downloads]: { isDirectory: true, lastModifiedMs: now },
    [WINOS_PATHS.pictures]: { isDirectory: true, lastModifiedMs: now },
    [WINOS_PATHS.music]: { isDirectory: true, lastModifiedMs: now },
    [WINOS_PATHS.videos]: { isDirectory: true, lastModifiedMs: now },
    [WINOS_PATHS.recycleBin]: { isDirectory: true, lastModifiedMs: now },
    [`${WINOS_PATHS.documents}/Welcome to WinOS 11.txt`]: {
      isDirectory: false,
      lastModifiedMs: now,
      content: [
        "Welcome to WinOS 11",
        "====================",
        "",
        "You are running the WinOS 11 desktop operating system environment imported from:",
        "https://github.com/suryaprakashreddy0207-cyber/Os.git",
        "",
        "Built-in Apps:",
        "- File Explorer: Browse folders, create files, delete/restore items in Recycle Bin.",
        "- Chrome Browser: Multi-tab web browser with bookmarks & real downloads.",
        "- Play Store: Install web apps directly onto the WinOS 11 desktop.",
        "- Notepad: Open and edit real text and code files saved here.",
        "- Calculator: Standard desktop calculator with full precision.",
        "- Terminal: WinOS PowerShell (try: help, dir, sysinfo, apps, open chrome).",
        "- Task Manager: Live RAM, storage, and open window management.",
        "- Settings: Customize wallpaper, Dark/Light mode, accent color, and taskbar alignment.",
      ].join("\n"),
    },
    [`${WINOS_PATHS.documents}/Project Notes.md`]: {
      isDirectory: false,
      lastModifiedMs: now,
      content:
        "# Desktop Workspace Notes\n\n- Organize files inside Documents, Downloads, and Pictures.\n- Create new folders right from the File Explorer toolbar.\n- Deleted items move to Recycle Bin until emptied.\n",
    },
    [`${WINOS_PATHS.documents}/hello.kt`]: {
      isDirectory: false,
      lastModifiedMs: now,
      content: 'fun main() {\n    println("Hello from WinOS 11 Terminal & Notepad!")\n}\n',
    },
    [`${WINOS_PATHS.documents}/Imported Repo.txt`]: {
      isDirectory: false,
      lastModifiedMs: now,
      content: [
        "Repository: https://github.com/suryaprakashreddy0207-cyber/Os.git",
        "Stored in workspace: /MyZen OS/ (exact unmodified source)",
        "",
        "Core Android/Compose Source Files:",
        "- app/src/main/java/com/example/MainActivity.kt",
        "- app/src/main/java/com/example/os/OsFileSystem.kt",
        "- app/src/main/java/com/example/os/OsModels.kt",
        "- app/src/main/java/com/example/os/OsSystemHelper.kt",
        "- app/src/main/java/com/example/os/OsViewModel.kt",
        "- app/src/main/java/com/example/ui/apps/BrowserApp.kt",
        "- app/src/main/java/com/example/ui/apps/CalculatorApp.kt",
        "- app/src/main/java/com/example/ui/apps/FileExplorerApp.kt",
        "- app/src/main/java/com/example/ui/apps/NotepadApp.kt",
        "- app/src/main/java/com/example/ui/apps/SettingsApp.kt",
        "- app/src/main/java/com/example/ui/apps/TaskManagerApp.kt",
        "- app/src/main/java/com/example/ui/apps/TerminalApp.kt",
        "- app/src/main/java/com/example/ui/components/FluentChrome.kt",
        "- app/src/main/java/com/example/ui/components/LockScreen.kt",
        "- app/src/main/java/com/example/ui/components/TaskbarAndPopups.kt",
        "- app/src/main/java/com/example/ui/theme/{Color,Theme,Type}.kt",
      ].join("\n"),
    },
  };
}

export class WinOsFileSystem {
  private map: VfsMap;

  constructor() {
    this.map = this.load();
  }

  private load(): VfsMap {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem(FS_STORAGE_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw) as VfsMap;
        if (parsed && typeof parsed === "object" && parsed[WINOS_PATHS.root]) {
          return parsed;
        }
      }
    } catch {
      /* ignore corrupt storage */
    }
    const seeded = seedVfs();
    this.save(seeded);
    return seeded;
  }

  private save(next: VfsMap = this.map): void {
    this.map = next;
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(FS_STORAGE_KEY, JSON.stringify(next));
      }
    } catch {
      /* quota ignore */
    }
  }

  sanitizeDir(dir: string): string {
    const norm = normalizePath(dir);
    if (isInsideRoot(norm) && this.map[norm]?.isDirectory) return norm;
    return WINOS_PATHS.documents;
  }

  exists(rawPath: string): boolean {
    const norm = normalizePath(rawPath);
    return isInsideRoot(norm) && Boolean(this.map[norm]);
  }

  isDirectory(rawPath: string): boolean {
    const norm = normalizePath(rawPath);
    return isInsideRoot(norm) && Boolean(this.map[norm]?.isDirectory);
  }

  listDirectory(dir: string): OsFileEntry[] {
    const safeDir = this.sanitizeDir(dir);
    const prefix = `${safeDir}/`;
    const entries: OsFileEntry[] = [];
    for (const [fullPath, node] of Object.entries(this.map)) {
      if (!fullPath.startsWith(prefix)) continue;
      const rest = fullPath.slice(prefix.length);
      if (rest.includes("/") || !rest) continue;
      entries.push({
        name: rest,
        path: fullPath,
        isDirectory: node.isDirectory,
        sizeBytes: node.isDirectory ? 0 : (node.content ?? "").length,
        lastModifiedMs: node.lastModifiedMs,
        extension: node.isDirectory ? "" : getExtension(rest),
      });
    }
    return entries.sort((a, b) => {
      if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
      return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
    });
  }

  createFolder(parent: string, rawName: string): { ok: true; path: string; name: string } | { ok: false; error: string } {
    const safeParent = this.sanitizeDir(parent);
    const name = cleanName(rawName) || "New Folder";
    let candidate = name;
    let counter = 2;
    while (this.map[joinPath(safeParent, candidate)]) {
      candidate = `${name} (${counter})`;
      counter++;
    }
    const target = joinPath(safeParent, candidate);
    this.save({
      ...this.map,
      [target]: { isDirectory: true, lastModifiedMs: Date.now() },
    });
    return { ok: true, path: target, name: candidate };
  }

  createFile(
    parent: string,
    rawName: string,
    content = "",
  ): { ok: true; path: string; name: string } | { ok: false; error: string } {
    const safeParent = this.sanitizeDir(parent);
    const name = cleanName(rawName) || "Untitled.txt";
    let candidate = name;
    if (!content && this.map[joinPath(safeParent, candidate)]) {
      const ext = getExtension(name);
      const base = ext ? name.slice(0, -(ext.length + 1)) : name;
      let counter = 2;
      while (this.map[joinPath(safeParent, candidate)]) {
        candidate = ext ? `${base} (${counter}).${ext}` : `${base} (${counter})`;
        counter++;
      }
    }
    const target = joinPath(safeParent, candidate);
    this.save({
      ...this.map,
      [target]: { isDirectory: false, content, lastModifiedMs: Date.now() },
    });
    return { ok: true, path: target, name: candidate };
  }

  readText(filePath: string): string {
    const norm = normalizePath(filePath);
    if (!isInsideRoot(norm)) return "";
    const node = this.map[norm];
    if (!node || node.isDirectory) return "";
    return node.content ?? "";
  }

  saveText(filePath: string, content: string): { ok: true; path: string; name: string } | { ok: false; error: string } {
    const norm = normalizePath(filePath);
    if (!isInsideRoot(norm)) {
      return { ok: false, error: "Access outside WinOS workspace blocked" };
    }
    this.save({
      ...this.map,
      [norm]: { isDirectory: false, content, lastModifiedMs: Date.now() },
    });
    return { ok: true, path: norm, name: baseName(norm) };
  }

  rename(filePath: string, rawNewName: string): { ok: true; path: string; name: string } | { ok: false; error: string } {
    const src = normalizePath(filePath);
    if (!isInsideRoot(src) || !this.map[src]) {
      return { ok: false, error: "Item not found" };
    }
    const newName = cleanName(rawNewName);
    if (!newName) return { ok: false, error: "Name cannot be empty" };
    const dst = joinPath(parentPath(src), newName);
    if (this.map[dst]) return { ok: false, error: "An item with that name already exists" };

    const next: VfsMap = { ...this.map };
    const srcPrefix = `${src}/`;
    for (const key of Object.keys(next)) {
      if (key === src) {
        next[dst] = { ...next[key], lastModifiedMs: Date.now() };
        delete next[key];
      } else if (key.startsWith(srcPrefix)) {
        const subDst = `${dst}/${key.slice(srcPrefix.length)}`;
        next[subDst] = next[key];
        delete next[key];
      }
    }
    this.save(next);
    return { ok: true, path: dst, name: newName };
  }

  moveToRecycleBin(filePath: string): void {
    const src = normalizePath(filePath);
    if (!isInsideRoot(src) || !this.map[src]) return;
    if (src === WINOS_PATHS.root || src === WINOS_PATHS.recycleBin) return;

    const next: VfsMap = { ...this.map };
    const srcPrefix = `${src}/`;
    if (src.startsWith(`${WINOS_PATHS.recycleBin}/`)) {
      for (const key of Object.keys(next)) {
        if (key === src || key.startsWith(srcPrefix)) {
          delete next[key];
        }
      }
      this.save(next);
      return;
    }

    const originalName = baseName(src);
    const ext = getExtension(originalName);
    const base = ext ? originalName.slice(0, -(ext.length + 1)) : originalName;
    let dstName = originalName;
    let counter = 2;
    while (next[joinPath(WINOS_PATHS.recycleBin, dstName)]) {
      dstName = ext ? `${base} (${counter}).${ext}` : `${base} (${counter})`;
      counter++;
    }
    const dst = joinPath(WINOS_PATHS.recycleBin, dstName);
    for (const key of Object.keys(next)) {
      if (key === src) {
        next[dst] = { ...next[key], lastModifiedMs: Date.now() };
        delete next[key];
      } else if (key.startsWith(srcPrefix)) {
        next[`${dst}/${key.slice(srcPrefix.length)}`] = next[key];
        delete next[key];
      }
    }
    this.save(next);
  }

  restoreFromRecycleBin(filePath: string): { ok: true; path: string; name: string } | { ok: false } {
    const src = normalizePath(filePath);
    if (!src.startsWith(`${WINOS_PATHS.recycleBin}/`) || !this.map[src]) return { ok: false };

    const originalName = baseName(src);
    const ext = getExtension(originalName);
    const base = ext ? originalName.slice(0, -(ext.length + 1)) : originalName;
    let dstName = originalName;
    let counter = 2;
    while (this.map[joinPath(WINOS_PATHS.documents, dstName)]) {
      dstName = ext ? `${base} (${counter}).${ext}` : `${base} (${counter})`;
      counter++;
    }
    const dst = joinPath(WINOS_PATHS.documents, dstName);
    const next: VfsMap = { ...this.map };
    const srcPrefix = `${src}/`;
    for (const key of Object.keys(next)) {
      if (key === src) {
        next[dst] = { ...next[key], lastModifiedMs: Date.now() };
        delete next[key];
      } else if (key.startsWith(srcPrefix)) {
        next[`${dst}/${key.slice(srcPrefix.length)}`] = next[key];
        delete next[key];
      }
    }
    this.save(next);
    return { ok: true, path: dst, name: dstName };
  }

  emptyRecycleBin(): void {
    const next: VfsMap = { ...this.map };
    const prefix = `${WINOS_PATHS.recycleBin}/`;
    for (const key of Object.keys(next)) {
      if (key.startsWith(prefix)) delete next[key];
    }
    this.save(next);
  }

  searchRecursive(query: string): OsFileEntry[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: OsFileEntry[] = [];
    for (const [fullPath, node] of Object.entries(this.map)) {
      if (fullPath === WINOS_PATHS.root) continue;
      if (fullPath.startsWith(`${WINOS_PATHS.recycleBin}/`) || fullPath === WINOS_PATHS.recycleBin) continue;
      const name = baseName(fullPath);
      if (name.toLowerCase().includes(q)) {
        out.push({
          name,
          path: fullPath,
          isDirectory: node.isDirectory,
          sizeBytes: node.isDirectory ? 0 : (node.content ?? "").length,
          lastModifiedMs: node.lastModifiedMs,
          extension: node.isDirectory ? "" : getExtension(name),
        });
        if (out.length >= 50) break;
      }
    }
    return out;
  }

  displayPath(dir: string): string {
    const norm = normalizePath(dir);
    const rel = norm.startsWith(WINOS_PATHS.root)
      ? norm.slice(WINOS_PATHS.root.length).replace(/^\/+/, "")
      : "";
    if (!rel) return "This PC > Local Disk (C:)";
    return `This PC > ${rel.split("/").join(" > ")}`;
  }

  resetWorkspace(): void {
    this.save(seedVfs());
  }

  static formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }

  static formatDate(ms: number): string {
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date(ms));
    } catch {
      return "";
    }
  }
}
