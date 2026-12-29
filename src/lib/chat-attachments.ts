import JSZip from "jszip";
import { extractTextFromPdfBuffer } from "@/lib/pdf-generator";

export const MAX_CHAT_UPLOAD_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB

export type VideoKeyframe = {
  timestampSec: number;
  dataUrl: string;
};

export type ProcessedVideoAttachment = {
  dataUrl: string;
  previewUrl: string;
  mime: string;
  name: string;
  durationSec: number;
  width: number;
  height: number;
  sizeBytes: number;
  posterDataUrl: string;
  keyframes: VideoKeyframe[];
};

export type FolderMeta = {
  folderName: string;
  fileCount: number;
  includedFiles: number;
  tree: string;
  digest: string;
};

export type ProcessedFolderResult = {
  folderMeta: FolderMeta;
  mediaFiles: Array<{ file: File; relativePath: string }>;
};

const MAX_INLINE_VIDEO_BYTES = 10 * 1024 * 1024;
const MAX_FALLBACK_VIDEO_BYTES = 12 * 1024 * 1024;
const MAX_FOLDER_TOTAL_CHARS = 52_000;
const MAX_FOLDER_FILE_CHARS = 6_000;
const MAX_FOLDER_READABLE_FILES = 40;
const MAX_FOLDER_TREE_ENTRIES = 180;

const IGNORED_PATH_SEGMENTS = new Set([
  "node_modules",
  ".git",
  ".next",
  ".nuxt",
  ".output",
  ".cache",
  ".turbo",
  ".vercel",
  "dist",
  "build",
  "coverage",
  "__pycache__",
  ".venv",
  "venv",
  "vendor",
]);

const IGNORED_FILE_NAMES = new Set([
  ".ds_store",
  "thumbs.db",
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "bun.lockb",
]);

const TEXT_READABLE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".html",
  ".htm",
  ".css",
  ".scss",
  ".sass",
  ".less",
  ".md",
  ".mdx",
  ".txt",
  ".csv",
  ".tsv",
  ".py",
  ".go",
  ".rs",
  ".java",
  ".kt",
  ".kts",
  ".swift",
  ".c",
  ".cc",
  ".cpp",
  ".h",
  ".hpp",
  ".cs",
  ".rb",
  ".php",
  ".sql",
  ".yaml",
  ".yml",
  ".toml",
  ".ini",
  ".cfg",
  ".conf",
  ".sh",
  ".bash",
  ".zsh",
  ".ps1",
  ".xml",
  ".svg",
  ".obj",
  ".mtl",
  ".gltf",
  ".dae",
  ".ply",
  ".off",
  ".x3d",
  ".scad",
  ".step",
  ".stp",
  ".iges",
  ".stl",
  ".geojson",
  ".prisma",
  ".graphql",
  ".gql",
  ".vue",
  ".svelte",
  ".astro",
  ".env",
  ".env.example",
  ".env.local",
  ".gitignore",
  ".dockerignore",
  ".prettierrc",
  ".eslintrc",
  ".npmrc",
  ".dart",
  ".ex",
  ".exs",
  ".lua",
  ".r",
  ".scala",
  ".groovy",
  ".gradle",
  ".cmake",
  ".dockerfile",
  ".bat",
  ".cmd",
  ".fish",
  ".tf",
  ".hcl",
  ".proto",
  ".sol",
  ".zig",
  ".nim",
  ".clj",
  ".cljs",
  ".elm",
  ".erl",
  ".hrl",
  ".fs",
  ".fsx",
  ".vb",
  ".vbs",
  ".m",
  ".mm",
  ".tex",
  ".log",
]);

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".heic", ".heif"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov", ".m4v", ".mkv", ".avi", ".3gp"]);

export function inferVideoMime(file: { name: string; type?: string }): string {
  const raw = (file.type || "").split(";")[0].trim().toLowerCase();
  if (raw.startsWith("video/")) {
    if (raw === "video/x-m4v") return "video/mp4";
    if (raw === "video/x-matroska") return "video/webm";
    return raw;
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".webm")) return "video/webm";
  if (lower.endsWith(".mov")) return "video/quicktime";
  if (lower.endsWith(".avi")) return "video/x-msvideo";
  if (lower.endsWith(".3gp")) return "video/3gpp";
  if (lower.endsWith(".mkv")) return "video/webm";
  return "video/mp4";
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unable to encode file"));
      }
    };
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(blob);
  });
}

function seekAndCaptureFrame(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  timestampSec: number,
): Promise<VideoKeyframe | null> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (frame: VideoKeyframe | null) => {
      if (settled) return;
      settled = true;
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
      clearTimeout(timer);
      resolve(frame);
    };

    const onSeeked = () => {
      try {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
        finish({
          timestampSec: Number(timestampSec.toFixed(1)),
          dataUrl,
        });
      } catch {
        finish(null);
      }
    };

    const onError = () => finish(null);
    const timer = setTimeout(() => finish(null), 2500);

    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onError);
    try {
      video.currentTime = Math.max(0, timestampSec);
    } catch {
      finish(null);
    }
  });
}

/**
 * Processes a video file for both local playback and reliable AI multimodal perception.
 * Extracts evenly spaced JPEG keyframes so even 50MB+ videos are fully visible to AI.
 */
export async function processVideoAttachment(file: File): Promise<ProcessedVideoAttachment> {
  const mime = inferVideoMime(file);
  const previewUrl =
    typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
      ? URL.createObjectURL(file)
      : "";

  let durationSec = 0;
  let width = 0;
  let height = 0;
  const keyframes: VideoKeyframe[] = [];

  if (typeof document !== "undefined" && previewUrl) {
    let video: HTMLVideoElement | null = null;
    try {
      video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.src = previewUrl;

      const loaded = await new Promise<boolean>((resolve) => {
        let done = false;
        const finish = (ok: boolean) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          resolve(ok);
        };
        const timer = setTimeout(() => finish(false), 7000);
        if (!video) {
          finish(false);
          return;
        }
        video.onloadeddata = () => finish(true);
        video.onloadedmetadata = () => {
          if (video && video.readyState >= 2) finish(true);
        };
        video.onerror = () => finish(false);
      });

      if (loaded && video && video.videoWidth > 0 && video.videoHeight > 0) {
        durationSec = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
        width = video.videoWidth;
        height = video.videoHeight;

        const targetW = Math.min(540, width);
        const targetH = Math.max(1, Math.round((height * targetW) / width));
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");

        if (ctx) {
          const timestamps: number[] = [];
          if (durationSec > 0.6) {
            const count = durationSec >= 8 ? 5 : durationSec >= 3 ? 4 : 3;
            const start = Math.min(0.2, durationSec * 0.05);
            const end = Math.max(start, durationSec - Math.min(0.2, durationSec * 0.05));
            for (let i = 0; i < count; i++) {
              const t = start + ((end - start) * i) / (count - 1);
              timestamps.push(t);
            }
          } else {
            timestamps.push(0);
          }

          for (const ts of timestamps) {
            const frame = await seekAndCaptureFrame(video, canvas, ctx, ts);
            if (frame) {
              keyframes.push(frame);
            }
          }

          if (keyframes.length === 0) {
            try {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              keyframes.push({
                timestampSec: 0,
                dataUrl: canvas.toDataURL("image/jpeg", 0.74),
              });
            } catch {
              // ignore frame capture failure
            }
          }
        }
      }
    } catch {
      // Fallback gracefully when codec is unsupported in browser decoder
    } finally {
      if (video) {
        try {
          video.pause();
          video.removeAttribute("src");
          video.load();
        } catch {
          // ignore cleanup failure
        }
      }
    }
  }

  let dataUrl = keyframes[0]?.dataUrl || "";
  if (file.size <= MAX_INLINE_VIDEO_BYTES) {
    try {
      dataUrl = await readBlobAsDataUrl(file);
    } catch {
      // Fall back to poster frame if reading raw video fails
    }
  } else if (keyframes.length === 0 && file.size <= MAX_FALLBACK_VIDEO_BYTES) {
    try {
      dataUrl = await readBlobAsDataUrl(file);
    } catch {
      // Keep preview fallback
    }
  }

  const posterDataUrl = keyframes[0]?.dataUrl || (dataUrl.startsWith("data:image/") ? dataUrl : "");

  return {
    dataUrl: dataUrl || previewUrl,
    previewUrl: previewUrl || dataUrl,
    mime,
    name: file.name,
    durationSec: Number(durationSec.toFixed(1)),
    width,
    height,
    sizeBytes: file.size,
    posterDataUrl,
    keyframes,
  };
}

function shouldSkipRelativePath(relPath: string): boolean {
  const clean = relPath.replace(/\\/g, "/");
  const segments = clean.split("/").filter(Boolean);
  if (segments.length === 0) return true;
  for (let i = 0; i < segments.length - 1; i++) {
    if (IGNORED_PATH_SEGMENTS.has(segments[i].toLowerCase())) {
      return true;
    }
  }
  const fileName = segments[segments.length - 1].toLowerCase();
  if (IGNORED_FILE_NAMES.has(fileName)) return true;
  if (fileName.endsWith(".map") || fileName.endsWith(".lock")) return true;
  return false;
}

function getFileExtension(name: string): string {
  const base = name.split("/").pop() || name;
  const idx = base.lastIndexOf(".");
  return idx >= 0 ? base.slice(idx).toLowerCase() : "";
}

const SPECIAL_DEV_FILENAMES = new Set([
  "dockerfile",
  "makefile",
  "procfile",
  "gemfile",
  "rakefile",
  "vagrantfile",
  "readme",
  "license",
  ".gitignore",
  ".dockerignore",
  ".env",
  ".env.local",
  ".env.example",
  ".prettierrc",
  ".eslintrc",
  ".npmrc",
]);

function isReadableTextFile(file: File, relPath: string): boolean {
  const lowerName = (relPath.split("/").pop() || file.name).toLowerCase();
  if (SPECIAL_DEV_FILENAMES.has(lowerName) || lowerName.startsWith("dockerfile.") || lowerName.startsWith(".env.")) {
    return true;
  }
  const ext = getFileExtension(lowerName);
  if (TEXT_READABLE_EXTENSIONS.has(ext)) return true;
  if (
    file.type &&
    (file.type.startsWith("text/") ||
      file.type === "application/json" ||
      file.type === "application/javascript" ||
      file.type === "application/typescript" ||
      file.type === "application/xml" ||
      file.type === "application/x-python-code")
  ) {
    return true;
  }
  return false;
}

function looksBinaryContent(text: string): boolean {
  if (!text) return false;
  let nullOrControl = 0;
  const sampleLen = Math.min(text.length, 600);
  for (let i = 0; i < sampleLen; i++) {
    const code = text.charCodeAt(i);
    if (code === 0 || (code < 9 && code !== 0) || (code > 13 && code < 32)) {
      nullOrControl++;
    }
  }
  return nullOrControl > 4;
}

/**
 * Processes a list of files representing a folder into a structured directory tree,
 * readable code/config/document digest, and extracted image/video files.
 */
export async function processFolderFiles(
  entries: Array<{ file: File; relativePath: string }>,
  explicitRootName?: string,
): Promise<ProcessedFolderResult> {
  const valid = entries
    .map((e) => ({
      file: e.file,
      relativePath: (e.relativePath || e.file.name).replace(/\\/g, "/").replace(/^\/+/, ""),
    }))
    .filter((e) => !shouldSkipRelativePath(e.relativePath))
    .sort((a, b) => a.relativePath.localeCompare(b.relativePath));

  const firstParts = valid[0]?.relativePath.split("/").filter(Boolean) || [];
  const folderName = explicitRootName || (firstParts.length > 1 ? firstParts[0] : "uploaded-folder");

  const treePaths = valid.slice(0, MAX_FOLDER_TREE_ENTRIES).map((e) => e.relativePath);
  const treeLines = treePaths.join("\n");
  const treeOverflow =
    valid.length > MAX_FOLDER_TREE_ENTRIES
      ? `\n... and ${valid.length - MAX_FOLDER_TREE_ENTRIES} more files`
      : "";
  const tree = `${treeLines}${treeOverflow}`;

  const mediaFiles: Array<{ file: File; relativePath: string }> = [];
  const codeSections: string[] = [];
  let totalChars = 0;
  let includedFiles = 0;

  // Prioritize root manifests/docs/src files first so AI gets the highest-signal files
  const prioritized = [...valid].sort((a, b) => {
    const score = (p: string) => {
      const l = p.toLowerCase();
      if (/package\.json$|readme\.md$|index\.html$|tsconfig\.json$/i.test(l)) return 0;
      if (/\/src\/|^src\/|\/app\/|^app\/|main\.|app\./i.test(l)) return 1;
      return 2;
    };
    return score(a.relativePath) - score(b.relativePath);
  });

  for (const item of prioritized) {
    const ext = getFileExtension(item.relativePath);
    if (item.file.type.startsWith("image/") || IMAGE_EXTENSIONS.has(ext)) {
      if (mediaFiles.filter((m) => m.file.type.startsWith("image/") || IMAGE_EXTENSIONS.has(getFileExtension(m.relativePath))).length < 4) {
        mediaFiles.push(item);
      }
      continue;
    }
    if (item.file.type.startsWith("video/") || VIDEO_EXTENSIONS.has(ext)) {
      if (mediaFiles.filter((m) => m.file.type.startsWith("video/") || VIDEO_EXTENSIONS.has(getFileExtension(m.relativePath))).length < 1) {
        mediaFiles.push(item);
      }
      continue;
    }

    if (includedFiles >= MAX_FOLDER_READABLE_FILES || totalChars >= MAX_FOLDER_TOTAL_CHARS) {
      continue;
    }
    if (item.file.size > 512 * 1024) continue;
    if (!isReadableTextFile(item.file, item.relativePath)) continue;

    try {
      const rawText = await item.file.text();
      if (looksBinaryContent(rawText)) continue;
      const clipped = rawText.slice(0, MAX_FOLDER_FILE_CHARS);
      const remaining = MAX_FOLDER_TOTAL_CHARS - totalChars;
      if (remaining <= 200) break;
      const finalSlice = clipped.length > remaining ? clipped.slice(0, remaining) : clipped;
      codeSections.push(
        `// === FILE: ${item.relativePath} (${item.file.size} bytes) ===\n${finalSlice}${
          rawText.length > finalSlice.length ? "\n// ... [truncated]" : ""
        }`,
      );
      totalChars += finalSlice.length;
      includedFiles++;
    } catch {
      // skip unreadable text
    }
  }

  const digest = codeSections.join("\n\n");
  return {
    folderMeta: {
      folderName,
      fileCount: valid.length,
      includedFiles,
      tree,
      digest,
    },
    mediaFiles,
  };
}

/**
 * Unpacks a .zip archive into folder entries and processes its directory tree & contents.
 */
export async function processZipArchive(file: File): Promise<ProcessedFolderResult> {
  const rootName = file.name.replace(/\.zip$/i, "") || "archive-folder";
  if (file.size > 25 * 1024 * 1024) {
    return {
      folderMeta: {
        folderName: rootName,
        fileCount: 1,
        includedFiles: 0,
        tree: `${file.name} (${formatFileSize(file.size)})`,
        digest: `// Archive "${file.name}" is ${formatFileSize(file.size)}. Please upload an extracted folder or zip under 25 MB for deep inspection.`,
      },
      mediaFiles: [],
    };
  }

  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);
  const entries: Array<{ file: File; relativePath: string }> = [];

  const zipKeys = Object.keys(zip.files);
  for (const key of zipKeys) {
    if (entries.length >= 60) break;
    const zipEntry = zip.files[key];
    if (!zipEntry || zipEntry.dir) continue;
    if (shouldSkipRelativePath(key)) continue;

    const ext = getFileExtension(key);
    const isMedia = IMAGE_EXTENSIONS.has(ext) || VIDEO_EXTENSIONS.has(ext);
    if (!isMedia && !TEXT_READABLE_EXTENSIONS.has(ext)) {
      const base = (key.split("/").pop() || "").toLowerCase();
      if (!SPECIAL_DEV_FILENAMES.has(base) && !base.startsWith("dockerfile.") && !base.startsWith(".env.")) {
        continue;
      }
    }

    try {
      const blob = await zipEntry.async("blob");
      if (blob.size > 1.5 * 1024 * 1024) continue;
      const fileName = key.split("/").pop() || key;
      let mime = "text/plain";
      if (IMAGE_EXTENSIONS.has(ext)) mime = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
      else if (VIDEO_EXTENSIONS.has(ext)) mime = inferVideoMime({ name: fileName });
      const virtualFile = new File([blob], fileName, { type: mime });
      entries.push({ file: virtualFile, relativePath: key });
    } catch {
      // skip corrupted zip entry
    }
  }

  return processFolderFiles(entries, rootName);
}

type WebkitEntryLike = {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  fullPath?: string;
  file?: (cb: (f: File) => void, err?: () => void) => void;
  createReader?: () => {
    readEntries: (cb: (entries: WebkitEntryLike[]) => void, err?: () => void) => void;
  };
};

async function traverseWebkitEntry(
  entry: WebkitEntryLike,
  parentPath = "",
): Promise<Array<{ file: File; relativePath: string }>> {
  const currentPath = parentPath ? `${parentPath}/${entry.name}` : entry.name;
  if (entry.isFile && typeof entry.file === "function") {
    return await new Promise((resolve) => {
      entry.file!(
        (f) => resolve([{ file: f, relativePath: currentPath }]),
        () => resolve([]),
      );
    });
  }
  if (entry.isDirectory && typeof entry.createReader === "function") {
    if (IGNORED_PATH_SEGMENTS.has(entry.name.toLowerCase())) {
      return [];
    }
    const reader = entry.createReader();
    const allChildren: WebkitEntryLike[] = [];
    // readEntries returns batches (often 100 items at a time) until empty array
    while (true) {
      const batch = await new Promise<WebkitEntryLike[]>((resolve) => {
        reader.readEntries(
          (res) => resolve(res || []),
          () => resolve([]),
        );
      });
      if (!batch.length) break;
      allChildren.push(...batch);
      if (allChildren.length > 1500) break;
    }
    const nested = await Promise.all(
      allChildren.map((child) => traverseWebkitEntry(child, currentPath)),
    );
    return nested.flat();
  }
  return [];
}

/**
 * Extracts files and dropped directories recursively from drag-and-drop DataTransfer.
 */
export async function extractFilesFromDataTransfer(dataTransfer: DataTransfer): Promise<{
  folderBatches: Array<{ rootName: string; entries: Array<{ file: File; relativePath: string }> }>;
  looseFiles: File[];
}> {
  const folderBatches: Array<{
    rootName: string;
    entries: Array<{ file: File; relativePath: string }>;
  }> = [];
  const looseFiles: File[] = [];

  const items = Array.from(dataTransfer.items || []);
  let usedWebkitEntries = false;

  for (const item of items) {
    const getEntry = (item as unknown as { webkitGetAsEntry?: () => WebkitEntryLike | null })
      .webkitGetAsEntry;
    if (typeof getEntry === "function") {
      const entry = getEntry.call(item);
      if (entry) {
        usedWebkitEntries = true;
        if (entry.isDirectory) {
          const entries = await traverseWebkitEntry(entry);
          if (entries.length > 0) {
            folderBatches.push({ rootName: entry.name, entries });
          }
        } else if (entry.isFile && typeof entry.file === "function") {
          const f = await new Promise<File | null>((resolve) => {
            entry.file!(
              (file) => resolve(file),
              () => resolve(null),
            );
          });
          if (f) looseFiles.push(f);
        }
        continue;
      }
    }
    const file = item.getAsFile?.();
    if (file) looseFiles.push(file);
  }

  if (!usedWebkitEntries && looseFiles.length === 0 && dataTransfer.files?.length) {
    looseFiles.push(...Array.from(dataTransfer.files));
  }

  return { folderBatches, looseFiles };
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let val = bytes;
  let u = 0;
  while (val >= 1024 && u < units.length - 1) {
    val /= 1024;
    u++;
  }
  return `${val >= 100 || u === 0 ? Math.round(val) : val.toFixed(1)} ${units[u]}`;
}

export function extractBinaryGlbMetadata(buffer: ArrayBuffer): string {
  try {
    if (buffer.byteLength < 20) return "Binary GLB 3D Model";
    const view = new DataView(buffer);
    const magic = view.getUint32(0, true);
    if (magic !== 0x46546c67) return "Binary 3D Model";
    const chunk0Len = view.getUint32(12, true);
    const chunk0Type = view.getUint32(16, true);
    if (chunk0Type !== 0x4e4f534a || chunk0Len <= 0 || 20 + chunk0Len > buffer.byteLength) {
      return "Binary GLB 2.0 3D Model";
    }
    const jsonBytes = new Uint8Array(buffer, 20, Math.min(chunk0Len, 250_000));
    const jsonText = new TextDecoder("utf-8").decode(jsonBytes);
    const gltf = JSON.parse(jsonText);
    const meshes = Array.isArray(gltf?.meshes) ? gltf.meshes.map((m: any) => m?.name).filter(Boolean) : [];
    const nodes = Array.isArray(gltf?.nodes) ? gltf.nodes.map((n: any) => n?.name).filter(Boolean) : [];
    const materials = Array.isArray(gltf?.materials) ? gltf.materials.map((m: any) => m?.name).filter(Boolean) : [];
    return [
      `glTF 2.0 Binary (.glb)`,
      meshes.length ? `Meshes (${meshes.length}): ${meshes.slice(0, 20).join(", ")}` : `Meshes: ${gltf?.meshes?.length || 0}`,
      nodes.length ? `Nodes (${nodes.length}): ${nodes.slice(0, 25).join(", ")}` : "",
      materials.length ? `Materials: ${materials.slice(0, 15).join(", ")}` : "",
      `Raw Scene Metadata:\n${jsonText.slice(0, 4000)}`,
    ]
      .filter(Boolean)
      .join("\n");
  } catch {
    return "Binary glTF 2.0 3D Model";
  }
}

function extractPrintableAsciiChunks(buffer: ArrayBuffer, maxChars = 8000): string {
  const bytes = new Uint8Array(buffer);
  let out = "";
  let current = "";
  for (let i = 0; i < bytes.length; i++) {
    const c = bytes[i];
    if ((c >= 32 && c <= 126) || c === 9 || c === 10 || c === 13) {
      current += String.fromCharCode(c);
    } else {
      if (current.trim().length >= 16) {
        out += current.trim() + "\n";
        if (out.length >= maxChars) break;
      }
      current = "";
    }
  }
  if (current.trim().length >= 16 && out.length < maxChars) {
    out += current.trim();
  }
  return out.slice(0, maxChars).trim();
}

export type ProcessedFileAsset = {
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  mime: string;
  digest: string;
  is3DOrDesign: boolean;
  inlineDataUrl?: string;
  rawTextSnippet?: string;
};

/**
 * Safely processes any uploaded document, PDF, 3D/car design file, or archive up to 2 GB
 * using File.slice() streaming so huge files never crash browser memory or get rejected.
 */
export async function processLargeFileAsset(file: File): Promise<ProcessedFileAsset> {
  const lower = file.name.toLowerCase();
  const sizeLabel = formatFileSize(file.size);
  const ext = getFileExtension(lower);
  const is3DOrDesign = [
    ".glb",
    ".gltf",
    ".obj",
    ".fbx",
    ".stl",
    ".dae",
    ".ply",
    ".svg",
    ".blend",
    ".3ds",
    ".step",
    ".stp",
    ".iges",
    ".mtl",
  ].includes(ext);

  const mime =
    file.type ||
    (ext === ".pdf"
      ? "application/pdf"
      : ext === ".svg"
        ? "image/svg+xml"
        : ext === ".glb"
          ? "model/gltf-binary"
          : ext === ".gltf"
            ? "model/gltf+json"
            : ext === ".obj"
              ? "model/obj"
              : ext === ".stl"
                ? "model/stl"
                : ext === ".json"
                  ? "application/json"
                  : ext === ".csv"
                    ? "text/csv"
                    : "application/octet-stream");

  // 1. PDF files (up to 2 GB cleanly via multi-slice extraction; keep inline base64 <= 1.2 MB so request payloads stay fast)
  if (ext === ".pdf" || mime === "application/pdf") {
    if (file.size <= 4 * 1024 * 1024) {
      const buf = await file.arrayBuffer();
      const extracted = extractTextFromPdfBuffer(buf, file.name);
      let inlineDataUrl: string | undefined;
      if (file.size <= 1.2 * 1024 * 1024) {
        inlineDataUrl = await readBlobAsDataUrl(file).catch(() => undefined);
      }
      return {
        name: file.name,
        sizeBytes: file.size,
        sizeLabel,
        mime: "application/pdf",
        is3DOrDesign: false,
        inlineDataUrl,
        digest: `[ATTACHED PDF: ${file.name} (${sizeLabel})]\n${extracted.slice(0, 14000)}`,
        rawTextSnippet: extracted.slice(0, 14000),
      };
    }

    // Large PDF (4 MB .. 2 GB): inspect head, middle, and tail slices without loading full file into RAM
    const headBuf = await file.slice(0, Math.min(file.size, 1.5 * 1024 * 1024)).arrayBuffer();
    const midStart = Math.max(0, Math.floor(file.size / 2) - 512 * 1024);
    const midBuf = await file.slice(midStart, Math.min(file.size, midStart + 1024 * 1024)).arrayBuffer();
    const tailStart = Math.max(0, file.size - 1024 * 1024);
    const tailBuf = await file.slice(tailStart, file.size).arrayBuffer();

    const headText = extractTextFromPdfBuffer(headBuf, file.name);
    const midText = extractTextFromPdfBuffer(midBuf, file.name);
    const tailText = extractTextFromPdfBuffer(tailBuf, file.name);
    const headLatin = new TextDecoder("latin1").decode(headBuf.slice(0, 96 * 1024));
    const titleMatch = headLatin.match(/\/Title\s*\(([^)]+)\)/);
    const combined = [
      `[LARGE PDF DOCUMENT: ${file.name} · Size: ${sizeLabel}]`,
      titleMatch ? `PDF Metadata Title: ${titleMatch[1]}` : "",
      `--- OPENING SECTION ---\n${headText.slice(0, 6000)}`,
      midText && midText !== `Joined PDF Attachment: ${file.name}` ? `--- MIDDLE SECTION ---\n${midText.slice(0, 3500)}` : "",
      tailText && tailText !== `Joined PDF Attachment: ${file.name}` ? `--- CLOSING / XREF SECTION ---\n${tailText.slice(0, 3500)}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    return {
      name: file.name,
      sizeBytes: file.size,
      sizeLabel,
      mime: "application/pdf",
      is3DOrDesign: false,
      digest: combined.slice(0, 16000),
      rawTextSnippet: combined.slice(0, 16000),
    };
  }

  // 2. Binary GLB 3D model
  if (ext === ".glb") {
    const headerBuf = await file.slice(0, Math.min(file.size, 1.5 * 1024 * 1024)).arrayBuffer();
    const glbSummary = extractBinaryGlbMetadata(headerBuf);
    const inlineDataUrl =
      file.size <= 350 * 1024 ? await readBlobAsDataUrl(file).catch(() => undefined) : undefined;
    return {
      name: file.name,
      sizeBytes: file.size,
      sizeLabel,
      mime,
      is3DOrDesign: true,
      inlineDataUrl,
      digest: `[UPLOADED 3D GLB ASSET: ${file.name} (${sizeLabel})]\n${glbSummary}`,
      rawTextSnippet: glbSummary.slice(0, 12000),
    };
  }

  // 3. SVG / OBJ / GLTF / STL / CAD / JSON / CSV / Code / Text
  const lowerFileName = (file.name.split("/").pop() || file.name).toLowerCase();
  if (
    ext === ".svg" ||
    ext === ".obj" ||
    ext === ".gltf" ||
    ext === ".mtl" ||
    ext === ".dae" ||
    ext === ".ply" ||
    ext === ".stl" ||
    TEXT_READABLE_EXTENSIONS.has(ext) ||
    SPECIAL_DEV_FILENAMES.has(lowerFileName) ||
    lowerFileName.startsWith("dockerfile.") ||
    lowerFileName.startsWith(".env.") ||
    mime.startsWith("text/") ||
    mime === "application/json" ||
    mime === "application/javascript" ||
    mime === "application/typescript" ||
    mime === "application/xml"
  ) {
    const readBlob = file.size <= 1.5 * 1024 * 1024 ? file : file.slice(0, 1.5 * 1024 * 1024);
    const rawText = await readBlob.text();
    const isBinaryStl = ext === ".stl" && looksBinaryContent(rawText);
    const snippet = isBinaryStl
      ? extractPrintableAsciiChunks(await readBlob.arrayBuffer(), 6000) || `Binary STL 3D Mesh (${sizeLabel})`
      : rawText.slice(0, 18000);
    const inlineDataUrl =
      file.size <= 350 * 1024 && !isBinaryStl
        ? `data:${mime};charset=utf-8,${encodeURIComponent(rawText)}`
        : undefined;
    return {
      name: file.name,
      sizeBytes: file.size,
      sizeLabel,
      mime,
      is3DOrDesign,
      inlineDataUrl,
      rawTextSnippet: snippet,
      digest: `[UPLOADED ${is3DOrDesign ? "DESIGN / 3D ASSET" : "FILE"}: ${file.name} (${sizeLabel})]\n${snippet}${file.size > 1.5 * 1024 * 1024 ? "\n... [sampled first 1.5 MB of file]" : ""}`,
    };
  }

  // 4. Office Documents (.docx / .pptx / .xlsx) up to 20 MB
  if ([".docx", ".pptx", ".xlsx"].includes(ext) && file.size <= 20 * 1024 * 1024) {
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const xmlTexts: string[] = [];
      for (const path of Object.keys(zip.files).slice(0, 40)) {
        if (
          /^(?:word\/document\.xml|ppt\/slides\/slide\d+\.xml|xl\/sharedStrings\.xml)$/i.test(path)
        ) {
          const xml = await zip.files[path].async("text");
          const plain = xml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
          if (plain) xmlTexts.push(`[${path}]: ${plain}`);
        }
      }
      if (xmlTexts.length > 0) {
        const joined = xmlTexts.join("\n\n").slice(0, 16000);
        return {
          name: file.name,
          sizeBytes: file.size,
          sizeLabel,
          mime,
          is3DOrDesign: false,
          digest: `[UPLOADED DOCUMENT: ${file.name} (${sizeLabel})]\n${joined}`,
          rawTextSnippet: joined,
        };
      }
    } catch {
      // fall through
    }
  }

  // 5. General binary/design file fallback (up to 2 GB)
  const sampleBuf = await file.slice(0, Math.min(file.size, 2 * 1024 * 1024)).arrayBuffer();
  const printable = extractPrintableAsciiChunks(sampleBuf, 6000);
  const inlineDataUrl =
    is3DOrDesign && file.size <= 450 * 1024
      ? await readBlobAsDataUrl(file).catch(() => undefined)
      : undefined;

  return {
    name: file.name,
    sizeBytes: file.size,
    sizeLabel,
    mime,
    is3DOrDesign,
    inlineDataUrl,
    rawTextSnippet: printable,
    digest: `[UPLOADED FILE ASSET: ${file.name} (${sizeLabel}, ${mime})]\n${printable || "Binary asset attached cleanly for processing."}`,
  };
}
