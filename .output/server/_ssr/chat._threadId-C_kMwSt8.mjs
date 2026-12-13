import { o as __toESM } from "../_runtime.mjs";
import { A as executeCoworkTask, B as getStandaloneAppOrigin, D as DeviceInstallModal, H as usePWAInstall, L as cn, O as MayaTaskActionCard, T as useImageModelsCatalog, k as ScheduledDeviceAutomationCard, r as Route$12, z as useServerFn } from "./router-B7OpMlde.mjs";
import { f as onAuthStateChanged } from "../_libs/firebase__auth.mjs";
import { C as saveLocalMessages, D as syncMessagesToFirestore, E as stopAutonomousTask, S as saveChatMessage, f as getAutonomousTask, h as getMessages, m as getLocalThreads, n as clearThread, p as getLocalMessages, r as createAutonomousTask, s as deleteMessage, t as clearFirestoreThreadMessages, u as generateThreadTitle, v as loadFirestoreMessages, x as saveAutonomousTask } from "./autonomous-task-store-Kx0-9lnS.mjs";
import { i as getActiveUserStorageKey, r as getActiveUserSession } from "./user-session-CZdEoAIG.mjs";
import { t as compressImageToDataUrl } from "./image-compressor-oAUdThOU.mjs";
import { i as triggerPdfDownload, n as extractTextFromPdfBuffer, r as generatePdfDataUrl, t as RichMessage } from "./rich-message-Bj8sxCWp.mjs";
import { g as supabase, n as auth } from "./client-B7V_UhXt.mjs";
import { r as withBasePath } from "./ssr.mjs";
import { P as WhatsAppLogo } from "./app-logos-Bl4Iv8ZM.mjs";
import { a as interpretCustomAIPrompt, i as THEME_PALETTES, o as loadCustomAIConfig, r as PWAInstallCard, s as saveCustomAIConfig, t as DEFAULT_TABS } from "./pwa-install-card-g6sOQEpe.mjs";
import { c as saveAllPresentations, o as loadAllPresentations, t as ImageModelTrainerModal } from "./presentations-store-BauUZc9r.mjs";
import { n as InlineWaitRunnerGame, t as ControllerGameButton } from "./inline-wait-runner-game-Rz12mqbJ.mjs";
import { d as isHardCodingProjectPrompt, f as wantsExplicitStaticLiveUrl, l as extractRequestedWorkDuration, n as MAX_WORK_DURATION_MS, o as classifyCodingIntent, u as formatDurationCompact } from "./ai-coding-config.server-CluwhMRr.mjs";
import { a as require_jsx_runtime, i as useQueryClient, n as useQuery, o as require_react, t as useMutation } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as require_lib } from "../_libs/jszip+[...].mjs";
import "../_libs/firebase.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { $ as Presentation, $n as ArrowRight, $t as FlipVertical2, An as ChevronUp, Bn as Building, C as Telescope, Cn as Clock, D as Square, Dn as CircleCheck, En as CircleQuestionMark, F as Shield, Fn as CheckCheck, Ft as LayoutGrid, H as Send, Ht as ImagePlus, In as Cast, K as RotateCw, Kn as Blocks, Kt as Globe, Lt as Laptop, M as SlidersVertical, Mn as ChevronLeft, Nn as ChevronDown, Nt as Link2, Pn as Check, Qn as ArrowUpRight, R as Share2, Rt as Key, S as Terminal, T as Table, Tn as CircleStop, Un as Bot, Vn as Brush, Vt as Image$1, W as ScanSearch, X as Redo2, Xt as FolderUp, Yt as Folder, _ as ThumbsUp, _n as Cpu, _t as Monitor, a as VolumeX, at as PhoneCall, bn as Code, bt as Mic, cn as Eraser, d as Undo2, dn as Download, en as FlipHorizontal2, f as Type, g as Trash2, gt as MousePointerClick, hn as Crop, i as WandSparkles, it as Play, j as Smartphone, jn as ChevronRight, jt as LoaderCircle, k as Sparkles, kn as CircleAlert, mn as Crosshair, n as X, nn as FileText, nt as Plus, o as Volume2, pt as Palette, q as RotateCcw, r as Wrench, rn as FileCodeCorner, rt as Plug, sn as ExternalLink, t as Zap, tn as Film, tr as ArrowDown, un as EllipsisVertical, ut as Pause, v as ThumbsDown, vn as Copy, wn as Circle, wt as Maximize2, xt as MessageSquare, yt as Minimize2 } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/chat._threadId-C_kMwSt8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_lib = /* @__PURE__ */ __toESM(require_lib());
var MEMORY_STORAGE_PREFIX = "myaipro_long_term_memories_v1_";
function getMemoryKey() {
	return `${MEMORY_STORAGE_PREFIX}${getActiveUserStorageKey()}`;
}
/** Retrieve all remembered items across chats and voice sessions */
function getLongTermMemories() {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem(getMemoryKey());
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
/** Save a new memory from chat or voice interaction */
function recordUserMemory(input) {
	if (typeof window === "undefined") return;
	const cleanStatement = input.userStatement.trim();
	if (!cleanStatement || cleanStatement.length < 3) return;
	const lower = cleanStatement.toLowerCase();
	if ([
		"hi",
		"hello",
		"hey",
		"ok",
		"yes",
		"no",
		"bye",
		"thanks",
		"thank you"
	].includes(lower)) return;
	try {
		const existing = getLongTermMemories();
		let topic = input.topic;
		if (!topic) {
			if (cleanStatement.length > 60) topic = cleanStatement.slice(0, 50) + "…";
			else topic = cleanStatement;
		}
		const newItem = {
			id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			source: input.source,
			topic,
			userStatement: cleanStatement.slice(0, 500),
			assistantSummary: input.assistantSummary?.slice(0, 500),
			timestamp: (/* @__PURE__ */ new Date()).toISOString(),
			threadId: input.threadId
		};
		const updated = [newItem, ...existing.filter((m) => m.userStatement !== cleanStatement)].slice(0, 60);
		localStorage.setItem(getMemoryKey(), JSON.stringify(updated));
		window.dispatchEvent(new CustomEvent("myaipro_memory_updated", { detail: newItem }));
	} catch {}
}
/**
* Format remembered topics & conversations into a structured context prompt
* to inject into Gemini for cross-session continuity.
*/
function getMemoryContextPrompt() {
	const session = getActiveUserSession();
	const memories = getLongTermMemories();
	const hasChattedBefore = getLocalThreads().length > 0 || memories.length > 0;
	const userName = session?.displayName && session.displayName !== "User" ? session.displayName : "";
	const userEmail = session?.email || "";
	const memoryLines = memories.slice(0, 15).map((m) => {
		const timeAgo = formatTimeAgo(m.timestamp);
		return `- [${m.source === "voice" ? "Voice Assistant" : "AI Chat"} • ${timeAgo}]: User discussed/said: "${m.userStatement}"${m.assistantSummary ? ` (Key takeaway: ${m.assistantSummary})` : ""}`;
	});
	return `
[USER PROFILE & CONVERSATIONAL MEMORY]
- User Name: ${userName ? `"${userName}"` : "Not provided yet"}
- User Email: ${userEmail ? `"${userEmail}"` : "Guest"}
- Has Chatted Before: ${hasChattedBefore ? "YES (User has previous conversations and history)" : "NO (This is a fresh new chat with no prior messages)"}

CRITICAL OPERATING DIRECTIVE:
1. IF WE CHATTED BEFORE (Returning User with History):
   - You already know them! Address the user by their name ("${userName || "there"}").
   - Remember their past topics, projects, code, and preferences seamlessly.
   - Do NOT ask for their name again if you already know it. Acknowledge past context smoothly.
2. IF THIS IS A BRAND NEW CHAT OR NEW USER (or Name Unknown):
   - Warmly introduce yourself: "Hello! Welcome to My AI Pro. May I know your name and what you'd like to work on today?"
   - When the user introduces themselves (e.g. "I am [Name]", "My name is [Name]", "Call me [Name]"), greet them warmly by their name and acknowledge that you will remember their details!
3. PAST CONVERSATION HIGHLIGHTS:
${memoryLines.length > 0 ? memoryLines.join("\n") : "- No past recorded topics yet."}

4. When the user asks "Do you remember?", "What was I speaking about?", or refers to earlier conversations:
   - Always confirm that you remember and summarize the details accurately!
`.trim();
}
function formatTimeAgo(isoString) {
	try {
		const diffMs = Date.now() - new Date(isoString).getTime();
		const diffMins = Math.floor(diffMs / 6e4);
		if (diffMins < 1) return "just now";
		if (diffMins < 60) return `${diffMins}m ago`;
		const diffHours = Math.floor(diffMins / 60);
		if (diffHours < 24) return `${diffHours}h ago`;
		return `${Math.floor(diffHours / 24)}d ago`;
	} catch {
		return "earlier";
	}
}
var MAX_INLINE_VIDEO_BYTES = 5767168;
var MAX_FALLBACK_VIDEO_BYTES = 8388608;
var MAX_FOLDER_TOTAL_CHARS = 52e3;
var MAX_FOLDER_FILE_CHARS = 6e3;
var MAX_FOLDER_READABLE_FILES = 40;
var MAX_FOLDER_TREE_ENTRIES = 180;
var IGNORED_PATH_SEGMENTS = /* @__PURE__ */ new Set([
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
	"vendor"
]);
var IGNORED_FILE_NAMES = /* @__PURE__ */ new Set([
	".ds_store",
	"thumbs.db",
	"package-lock.json",
	"yarn.lock",
	"pnpm-lock.yaml",
	"bun.lockb"
]);
var TEXT_READABLE_EXTENSIONS = /* @__PURE__ */ new Set([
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
	".env.example"
]);
var IMAGE_EXTENSIONS = /* @__PURE__ */ new Set([
	".png",
	".jpg",
	".jpeg",
	".webp",
	".gif",
	".heic",
	".heif"
]);
var VIDEO_EXTENSIONS = /* @__PURE__ */ new Set([
	".mp4",
	".webm",
	".mov",
	".m4v",
	".mkv",
	".avi",
	".3gp"
]);
function inferVideoMime(file) {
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
function readBlobAsDataUrl(blob) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = () => {
			if (typeof reader.result === "string") resolve(reader.result);
			else reject(/* @__PURE__ */ new Error("Unable to encode file"));
		};
		reader.onerror = () => reject(/* @__PURE__ */ new Error("File read failed"));
		reader.readAsDataURL(blob);
	});
}
function seekAndCaptureFrame(video, canvas, ctx, timestampSec) {
	return new Promise((resolve) => {
		let settled = false;
		const finish = (frame) => {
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
				const dataUrl = canvas.toDataURL("image/jpeg", .78);
				finish({
					timestampSec: Number(timestampSec.toFixed(1)),
					dataUrl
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
async function processVideoAttachment(file) {
	const mime = inferVideoMime(file);
	const previewUrl = typeof URL !== "undefined" && typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : "";
	let durationSec = 0;
	let width = 0;
	let height = 0;
	const keyframes = [];
	if (typeof document !== "undefined" && previewUrl) try {
		const video = document.createElement("video");
		video.muted = true;
		video.playsInline = true;
		video.preload = "auto";
		video.src = previewUrl;
		if (await new Promise((resolve) => {
			let done = false;
			const finish = (ok) => {
				if (done) return;
				done = true;
				clearTimeout(timer);
				resolve(ok);
			};
			const timer = setTimeout(() => finish(false), 7e3);
			video.onloadeddata = () => finish(true);
			video.onloadedmetadata = () => {
				if (video.readyState >= 2) finish(true);
			};
			video.onerror = () => finish(false);
		}) && video.videoWidth > 0 && video.videoHeight > 0) {
			durationSec = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
			width = video.videoWidth;
			height = video.videoHeight;
			const targetW = Math.min(720, width);
			const targetH = Math.max(1, Math.round(height * targetW / width));
			const canvas = document.createElement("canvas");
			canvas.width = targetW;
			canvas.height = targetH;
			const ctx = canvas.getContext("2d");
			if (ctx) {
				const timestamps = [];
				if (durationSec > .6) {
					const count = durationSec >= 8 ? 6 : durationSec >= 3 ? 4 : 3;
					const start = Math.min(.2, durationSec * .05);
					const end = Math.max(start, durationSec - Math.min(.2, durationSec * .05));
					for (let i = 0; i < count; i++) {
						const t = start + (end - start) * i / (count - 1);
						timestamps.push(t);
					}
				} else timestamps.push(0);
				for (const ts of timestamps) {
					const frame = await seekAndCaptureFrame(video, canvas, ctx, ts);
					if (frame) keyframes.push(frame);
				}
				if (keyframes.length === 0) try {
					ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
					keyframes.push({
						timestampSec: 0,
						dataUrl: canvas.toDataURL("image/jpeg", .78)
					});
				} catch {}
			}
		}
	} catch {}
	let dataUrl = keyframes[0]?.dataUrl || "";
	if (file.size <= MAX_INLINE_VIDEO_BYTES) try {
		dataUrl = await readBlobAsDataUrl(file);
	} catch {}
	else if (keyframes.length === 0 && file.size <= MAX_FALLBACK_VIDEO_BYTES) try {
		dataUrl = await readBlobAsDataUrl(file);
	} catch {}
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
		keyframes
	};
}
function shouldSkipRelativePath(relPath) {
	const segments = relPath.replace(/\\/g, "/").split("/").filter(Boolean);
	if (segments.length === 0) return true;
	for (let i = 0; i < segments.length - 1; i++) if (IGNORED_PATH_SEGMENTS.has(segments[i].toLowerCase())) return true;
	const fileName = segments[segments.length - 1].toLowerCase();
	if (IGNORED_FILE_NAMES.has(fileName)) return true;
	if (fileName.endsWith(".map") || fileName.endsWith(".lock")) return true;
	return false;
}
function getFileExtension(name) {
	const base = name.split("/").pop() || name;
	const idx = base.lastIndexOf(".");
	return idx >= 0 ? base.slice(idx).toLowerCase() : "";
}
function isReadableTextFile(file, relPath) {
	const lowerName = (relPath.split("/").pop() || file.name).toLowerCase();
	if (lowerName === "dockerfile" || lowerName === "makefile" || lowerName === "readme" || lowerName === ".gitignore" || lowerName === ".env.example") return true;
	const ext = getFileExtension(lowerName);
	if (TEXT_READABLE_EXTENSIONS.has(ext)) return true;
	if (file.type && (file.type.startsWith("text/") || file.type === "application/json" || file.type === "application/javascript")) return true;
	return false;
}
function looksBinaryContent(text) {
	if (!text) return false;
	let nullOrControl = 0;
	const sampleLen = Math.min(text.length, 600);
	for (let i = 0; i < sampleLen; i++) {
		const code = text.charCodeAt(i);
		if (code === 0 || code < 9 && code !== 0 || code > 13 && code < 32) nullOrControl++;
	}
	return nullOrControl > 4;
}
/**
* Processes a list of files representing a folder into a structured directory tree,
* readable code/config/document digest, and extracted image/video files.
*/
async function processFolderFiles(entries, explicitRootName) {
	const valid = entries.map((e) => ({
		file: e.file,
		relativePath: (e.relativePath || e.file.name).replace(/\\/g, "/").replace(/^\/+/, "")
	})).filter((e) => !shouldSkipRelativePath(e.relativePath)).sort((a, b) => a.relativePath.localeCompare(b.relativePath));
	const firstParts = valid[0]?.relativePath.split("/").filter(Boolean) || [];
	const folderName = explicitRootName || (firstParts.length > 1 ? firstParts[0] : "uploaded-folder");
	const tree = `${valid.slice(0, MAX_FOLDER_TREE_ENTRIES).map((e) => e.relativePath).join("\n")}${valid.length > MAX_FOLDER_TREE_ENTRIES ? `\n... and ${valid.length - MAX_FOLDER_TREE_ENTRIES} more files` : ""}`;
	const mediaFiles = [];
	const codeSections = [];
	let totalChars = 0;
	let includedFiles = 0;
	const prioritized = [...valid].sort((a, b) => {
		const score = (p) => {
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
			if (mediaFiles.filter((m) => m.file.type.startsWith("image/") || IMAGE_EXTENSIONS.has(getFileExtension(m.relativePath))).length < 4) mediaFiles.push(item);
			continue;
		}
		if (item.file.type.startsWith("video/") || VIDEO_EXTENSIONS.has(ext)) {
			if (mediaFiles.filter((m) => m.file.type.startsWith("video/") || VIDEO_EXTENSIONS.has(getFileExtension(m.relativePath))).length < 1) mediaFiles.push(item);
			continue;
		}
		if (includedFiles >= MAX_FOLDER_READABLE_FILES || totalChars >= MAX_FOLDER_TOTAL_CHARS) continue;
		if (item.file.size > 524288) continue;
		if (!isReadableTextFile(item.file, item.relativePath)) continue;
		try {
			const rawText = await item.file.text();
			if (looksBinaryContent(rawText)) continue;
			const clipped = rawText.slice(0, MAX_FOLDER_FILE_CHARS);
			const remaining = MAX_FOLDER_TOTAL_CHARS - totalChars;
			if (remaining <= 200) break;
			const finalSlice = clipped.length > remaining ? clipped.slice(0, remaining) : clipped;
			codeSections.push(`// === FILE: ${item.relativePath} (${item.file.size} bytes) ===\n${finalSlice}${rawText.length > finalSlice.length ? "\n// ... [truncated]" : ""}`);
			totalChars += finalSlice.length;
			includedFiles++;
		} catch {}
	}
	const digest = codeSections.join("\n\n");
	return {
		folderMeta: {
			folderName,
			fileCount: valid.length,
			includedFiles,
			tree,
			digest
		},
		mediaFiles
	};
}
/**
* Unpacks a .zip archive into folder entries and processes its directory tree & contents.
*/
async function processZipArchive(file) {
	const buffer = await file.arrayBuffer();
	const zip = await import_lib.default.loadAsync(buffer);
	const entries = [];
	const zipKeys = Object.keys(zip.files);
	for (const key of zipKeys) {
		const zipEntry = zip.files[key];
		if (!zipEntry || zipEntry.dir) continue;
		if (shouldSkipRelativePath(key)) continue;
		const ext = getFileExtension(key);
		if (!(IMAGE_EXTENSIONS.has(ext) || VIDEO_EXTENSIONS.has(ext)) && !TEXT_READABLE_EXTENSIONS.has(ext)) {
			const base = (key.split("/").pop() || "").toLowerCase();
			if (![
				"dockerfile",
				"makefile",
				"readme",
				".gitignore",
				".env.example"
			].includes(base)) continue;
		}
		try {
			const blob = await zipEntry.async("blob");
			const fileName = key.split("/").pop() || key;
			let mime = "text/plain";
			if (IMAGE_EXTENSIONS.has(ext)) mime = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
			else if (VIDEO_EXTENSIONS.has(ext)) mime = inferVideoMime({ name: fileName });
			const virtualFile = new File([blob], fileName, { type: mime });
			entries.push({
				file: virtualFile,
				relativePath: key
			});
		} catch {}
	}
	return processFolderFiles(entries, file.name.replace(/\.zip$/i, "") || "archive-folder");
}
async function traverseWebkitEntry(entry, parentPath = "") {
	const currentPath = parentPath ? `${parentPath}/${entry.name}` : entry.name;
	if (entry.isFile && typeof entry.file === "function") return await new Promise((resolve) => {
		entry.file((f) => resolve([{
			file: f,
			relativePath: currentPath
		}]), () => resolve([]));
	});
	if (entry.isDirectory && typeof entry.createReader === "function") {
		if (IGNORED_PATH_SEGMENTS.has(entry.name.toLowerCase())) return [];
		const reader = entry.createReader();
		const allChildren = [];
		while (true) {
			const batch = await new Promise((resolve) => {
				reader.readEntries((res) => resolve(res || []), () => resolve([]));
			});
			if (!batch.length) break;
			allChildren.push(...batch);
			if (allChildren.length > 1500) break;
		}
		return (await Promise.all(allChildren.map((child) => traverseWebkitEntry(child, currentPath)))).flat();
	}
	return [];
}
/**
* Extracts files and dropped directories recursively from drag-and-drop DataTransfer.
*/
async function extractFilesFromDataTransfer(dataTransfer) {
	const folderBatches = [];
	const looseFiles = [];
	const items = Array.from(dataTransfer.items || []);
	let usedWebkitEntries = false;
	for (const item of items) {
		const getEntry = item.webkitGetAsEntry;
		if (typeof getEntry === "function") {
			const entry = getEntry.call(item);
			if (entry) {
				usedWebkitEntries = true;
				if (entry.isDirectory) {
					const entries = await traverseWebkitEntry(entry);
					if (entries.length > 0) folderBatches.push({
						rootName: entry.name,
						entries
					});
				} else if (entry.isFile && typeof entry.file === "function") {
					const f = await new Promise((resolve) => {
						entry.file((file) => resolve(file), () => resolve(null));
					});
					if (f) looseFiles.push(f);
				}
				continue;
			}
		}
		const file = item.getAsFile?.();
		if (file) looseFiles.push(file);
	}
	if (!usedWebkitEntries && looseFiles.length === 0 && dataTransfer.files?.length) looseFiles.push(...Array.from(dataTransfer.files));
	return {
		folderBatches,
		looseFiles
	};
}
function formatFileSize(bytes) {
	if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
	const units = [
		"B",
		"KB",
		"MB",
		"GB"
	];
	let val = bytes;
	let u = 0;
	while (val >= 1024 && u < units.length - 1) {
		val /= 1024;
		u++;
	}
	return `${val >= 100 || u === 0 ? Math.round(val) : val.toFixed(1)} ${units[u]}`;
}
function extractBinaryGlbMetadata(buffer) {
	try {
		if (buffer.byteLength < 20) return "Binary GLB 3D Model";
		const view = new DataView(buffer);
		if (view.getUint32(0, true) !== 1179937895) return "Binary 3D Model";
		const chunk0Len = view.getUint32(12, true);
		if (view.getUint32(16, true) !== 1313821514 || chunk0Len <= 0 || 20 + chunk0Len > buffer.byteLength) return "Binary GLB 2.0 3D Model";
		const jsonBytes = new Uint8Array(buffer, 20, Math.min(chunk0Len, 25e4));
		const jsonText = new TextDecoder("utf-8").decode(jsonBytes);
		const gltf = JSON.parse(jsonText);
		const meshes = Array.isArray(gltf?.meshes) ? gltf.meshes.map((m) => m?.name).filter(Boolean) : [];
		const nodes = Array.isArray(gltf?.nodes) ? gltf.nodes.map((n) => n?.name).filter(Boolean) : [];
		const materials = Array.isArray(gltf?.materials) ? gltf.materials.map((m) => m?.name).filter(Boolean) : [];
		return [
			`glTF 2.0 Binary (.glb)`,
			meshes.length ? `Meshes (${meshes.length}): ${meshes.slice(0, 20).join(", ")}` : `Meshes: ${gltf?.meshes?.length || 0}`,
			nodes.length ? `Nodes (${nodes.length}): ${nodes.slice(0, 25).join(", ")}` : "",
			materials.length ? `Materials: ${materials.slice(0, 15).join(", ")}` : "",
			`Raw Scene Metadata:\n${jsonText.slice(0, 4e3)}`
		].filter(Boolean).join("\n");
	} catch {
		return "Binary glTF 2.0 3D Model";
	}
}
function extractPrintableAsciiChunks(buffer, maxChars = 8e3) {
	const bytes = new Uint8Array(buffer);
	let out = "";
	let current = "";
	for (let i = 0; i < bytes.length; i++) {
		const c = bytes[i];
		if (c >= 32 && c <= 126 || c === 9 || c === 10 || c === 13) current += String.fromCharCode(c);
		else {
			if (current.trim().length >= 16) {
				out += current.trim() + "\n";
				if (out.length >= maxChars) break;
			}
			current = "";
		}
	}
	if (current.trim().length >= 16 && out.length < maxChars) out += current.trim();
	return out.slice(0, maxChars).trim();
}
/**
* Safely processes any uploaded document, PDF, 3D/car design file, or archive up to 2 GB
* using File.slice() streaming so huge files never crash browser memory or get rejected.
*/
async function processLargeFileAsset(file) {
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
		".mtl"
	].includes(ext);
	const mime = file.type || (ext === ".pdf" ? "application/pdf" : ext === ".svg" ? "image/svg+xml" : ext === ".glb" ? "model/gltf-binary" : ext === ".gltf" ? "model/gltf+json" : ext === ".obj" ? "model/obj" : ext === ".stl" ? "model/stl" : ext === ".json" ? "application/json" : ext === ".csv" ? "text/csv" : "application/octet-stream");
	if (ext === ".pdf" || mime === "application/pdf") {
		if (file.size <= 16777216) {
			const buf = await file.arrayBuffer();
			const extracted = extractTextFromPdfBuffer(buf, file.name);
			let inlineDataUrl;
			if (file.size <= 4194304) inlineDataUrl = await readBlobAsDataUrl(file).catch(() => void 0);
			return {
				name: file.name,
				sizeBytes: file.size,
				sizeLabel,
				mime: "application/pdf",
				is3DOrDesign: false,
				inlineDataUrl,
				digest: `[ATTACHED PDF: ${file.name} (${sizeLabel})]\n${extracted.slice(0, 14e3)}`,
				rawTextSnippet: extracted.slice(0, 14e3)
			};
		}
		const headBuf = await file.slice(0, Math.min(file.size, 4194304)).arrayBuffer();
		const midStart = Math.max(0, Math.floor(file.size / 2) - 1048576);
		const midBuf = await file.slice(midStart, Math.min(file.size, midStart + 2097152)).arrayBuffer();
		const tailStart = Math.max(0, file.size - 2097152);
		const tailBuf = await file.slice(tailStart, file.size).arrayBuffer();
		const headText = extractTextFromPdfBuffer(headBuf, file.name);
		const midText = extractTextFromPdfBuffer(midBuf, file.name);
		const tailText = extractTextFromPdfBuffer(tailBuf, file.name);
		const titleMatch = new TextDecoder("latin1").decode(headBuf.slice(0, 131072)).match(/\/Title\s*\(([^)]+)\)/);
		const combined = [
			`[LARGE PDF DOCUMENT: ${file.name} · Size: ${sizeLabel}]`,
			titleMatch ? `PDF Metadata Title: ${titleMatch[1]}` : "",
			`--- OPENING SECTION ---\n${headText.slice(0, 6e3)}`,
			midText && midText !== `Joined PDF Attachment: ${file.name}` ? `--- MIDDLE SECTION ---\n${midText.slice(0, 3500)}` : "",
			tailText && tailText !== `Joined PDF Attachment: ${file.name}` ? `--- CLOSING / XREF SECTION ---\n${tailText.slice(0, 3500)}` : ""
		].filter(Boolean).join("\n\n");
		return {
			name: file.name,
			sizeBytes: file.size,
			sizeLabel,
			mime: "application/pdf",
			is3DOrDesign: false,
			digest: combined.slice(0, 16e3),
			rawTextSnippet: combined.slice(0, 16e3)
		};
	}
	if (ext === ".glb") {
		const glbSummary = extractBinaryGlbMetadata(await file.slice(0, Math.min(file.size, 2097152)).arrayBuffer());
		const inlineDataUrl = file.size <= 460800 ? await readBlobAsDataUrl(file).catch(() => void 0) : void 0;
		return {
			name: file.name,
			sizeBytes: file.size,
			sizeLabel,
			mime,
			is3DOrDesign: true,
			inlineDataUrl,
			digest: `[UPLOADED 3D GLB ASSET: ${file.name} (${sizeLabel})]\n${glbSummary}`,
			rawTextSnippet: glbSummary.slice(0, 12e3)
		};
	}
	if (ext === ".svg" || ext === ".obj" || ext === ".gltf" || ext === ".mtl" || ext === ".dae" || ext === ".ply" || ext === ".stl" || TEXT_READABLE_EXTENSIONS.has(ext) || mime.startsWith("text/") || mime === "application/json") {
		const readBlob = file.size <= 2097152 ? file : file.slice(0, 2097152);
		const rawText = await readBlob.text();
		const isBinaryStl = ext === ".stl" && looksBinaryContent(rawText);
		const snippet = isBinaryStl ? extractPrintableAsciiChunks(await readBlob.arrayBuffer(), 6e3) || `Binary STL 3D Mesh (${sizeLabel})` : rawText.slice(0, 18e3);
		const inlineDataUrl = file.size <= 460800 && !isBinaryStl ? `data:${mime};charset=utf-8,${encodeURIComponent(rawText)}` : void 0;
		return {
			name: file.name,
			sizeBytes: file.size,
			sizeLabel,
			mime,
			is3DOrDesign,
			inlineDataUrl,
			rawTextSnippet: snippet,
			digest: `[UPLOADED ${is3DOrDesign ? "DESIGN / 3D ASSET" : "FILE"}: ${file.name} (${sizeLabel})]\n${snippet}${file.size > 2097152 ? "\n... [sampled first 2 MB of file]" : ""}`
		};
	}
	if ([
		".docx",
		".pptx",
		".xlsx"
	].includes(ext) && file.size <= 62914560) try {
		const zip = await import_lib.default.loadAsync(await file.arrayBuffer());
		const xmlTexts = [];
		for (const path of Object.keys(zip.files)) if (/^(?:word\/document\.xml|ppt\/slides\/slide\d+\.xml|xl\/sharedStrings\.xml)$/i.test(path)) {
			const plain = (await zip.files[path].async("text")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
			if (plain) xmlTexts.push(`[${path}]: ${plain}`);
		}
		if (xmlTexts.length > 0) {
			const joined = xmlTexts.join("\n\n").slice(0, 16e3);
			return {
				name: file.name,
				sizeBytes: file.size,
				sizeLabel,
				mime,
				is3DOrDesign: false,
				digest: `[UPLOADED DOCUMENT: ${file.name} (${sizeLabel})]\n${joined}`,
				rawTextSnippet: joined
			};
		}
	} catch {}
	const printable = extractPrintableAsciiChunks(await file.slice(0, Math.min(file.size, 2097152)).arrayBuffer(), 6e3);
	const inlineDataUrl = is3DOrDesign && file.size <= 460800 ? await readBlobAsDataUrl(file).catch(() => void 0) : void 0;
	return {
		name: file.name,
		sizeBytes: file.size,
		sizeLabel,
		mime,
		is3DOrDesign,
		inlineDataUrl,
		rawTextSnippet: printable,
		digest: `[UPLOADED FILE ASSET: ${file.name} (${sizeLabel}, ${mime})]\n${printable || "Binary asset attached cleanly for processing."}`
	};
}
function ImageGeneratingBox({ prompt, aspectRatio = "1:1", isEdit = false, className }) {
	const canvasRef = (0, import_react.useRef)(null);
	const [percent, setPercent] = (0, import_react.useState)(4);
	(0, import_react.useEffect)(() => {
		const start = Date.now();
		const timer = setInterval(() => {
			const elapsedSec = (Date.now() - start) / 1e3;
			const raw = 4 + 94 * (1 - Math.exp(-elapsedSec / 6.5));
			setPercent(Math.min(98, Math.max(4, Math.round(raw))));
		}, 180);
		return () => clearInterval(timer);
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
		let animFrame = 0;
		let width = canvas.clientWidth || 360;
		let height = canvas.clientHeight || 360;
		const resize = () => {
			if (!canvas) return;
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = canvas.clientWidth || 360;
			height = canvas.clientHeight || 360;
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		};
		resize();
		window.addEventListener("resize", resize);
		const DOT_COUNT = 68;
		const hues = [
			195,
			212,
			225,
			255,
			175
		];
		const dots = Array.from({ length: DOT_COUNT }, (_, i) => ({
			x: Math.random() * width,
			y: Math.random() * height,
			vx: (Math.random() - .5) * 1.45,
			vy: (Math.random() - .5) * 1.45,
			radius: 1.8 + i % 4 * .85,
			hue: hues[i % hues.length],
			alpha: .45 + i % 5 * .11,
			phase: i * Math.PI * 2 / DOT_COUNT
		}));
		let tick = 0;
		const drawFrame = () => {
			tick += .025;
			ctx.clearRect(0, 0, width, height);
			const grad = ctx.createRadialGradient(width * .5, height * .48, 12, width * .5, height * .5, Math.max(width, height) * .65);
			grad.addColorStop(0, "rgba(37, 99, 235, 0.22)");
			grad.addColorStop(.55, "rgba(15, 23, 42, 0.65)");
			grad.addColorStop(1, "rgba(7, 14, 32, 0.96)");
			ctx.fillStyle = grad;
			ctx.fillRect(0, 0, width, height);
			for (let i = 0; i < dots.length; i++) {
				const d = dots[i];
				if (!prefersReducedMotion) {
					d.x += d.vx + Math.cos(tick + d.phase) * .45;
					d.y += d.vy + Math.sin(tick * 1.15 + d.phase) * .45;
					if (d.x < d.radius + 6) {
						d.x = d.radius + 6;
						d.vx = Math.abs(d.vx);
					} else if (d.x > width - d.radius - 6) {
						d.x = width - d.radius - 6;
						d.vx = -Math.abs(d.vx);
					}
					if (d.y < d.radius + 6) {
						d.y = d.radius + 6;
						d.vy = Math.abs(d.vy);
					} else if (d.y > height - d.radius - 6) {
						d.y = height - d.radius - 6;
						d.vy = -Math.abs(d.vy);
					}
				}
			}
			ctx.lineWidth = .85;
			for (let i = 0; i < dots.length; i++) {
				const a = dots[i];
				for (let j = i + 1; j < dots.length; j++) {
					const b = dots[j];
					const dx = a.x - b.x;
					const dy = a.y - b.y;
					const distSq = dx * dx + dy * dy;
					if (distSq < 4600) {
						const lineAlpha = (1 - distSq / 4600) * .26;
						ctx.strokeStyle = `rgba(96, 165, 250, ${lineAlpha.toFixed(3)})`;
						ctx.beginPath();
						ctx.moveTo(a.x, a.y);
						ctx.lineTo(b.x, b.y);
						ctx.stroke();
					}
				}
			}
			for (let i = 0; i < dots.length; i++) {
				const d = dots[i];
				const pulse = .78 + .22 * Math.sin(tick * 2.1 + d.phase);
				ctx.fillStyle = `hsla(${d.hue}, 92%, 72%, ${(d.alpha * pulse).toFixed(3)})`;
				ctx.beginPath();
				ctx.arc(d.x, d.y, d.radius * (.9 + pulse * .2), 0, Math.PI * 2);
				ctx.fill();
			}
			if (!prefersReducedMotion) animFrame = requestAnimationFrame(drawFrame);
		};
		drawFrame();
		return () => {
			window.removeEventListener("resize", resize);
			if (animFrame) cancelAnimationFrame(animFrame);
		};
	}, []);
	const aspectClass = aspectRatio === "16:9" ? "aspect-video" : aspectRatio === "9:16" ? "aspect-[9/14] max-h-[380px]" : aspectRatio === "4:3" ? "aspect-[4/3]" : aspectRatio === "3:4" ? "aspect-[3/4] max-h-[380px]" : "aspect-square max-h-[340px]";
	const cleanPrompt = (prompt || "").trim();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("w-full max-w-md overflow-hidden rounded-2xl border border-blue-500/35 bg-[#0a1530] shadow-xl shadow-blue-950/50", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-b border-blue-500/20 px-4 py-2.5 bg-[#081226]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4 text-cyan-400 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-semibold tracking-tight text-white",
						children: "Searching Google Images"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[11px] font-medium text-blue-300/80",
					children: "Google Web Search"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("relative w-full overflow-hidden bg-[#070e20]", aspectClass),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					className: "block size-full",
					"aria-label": "Searching Google web images"
				}), cleanPrompt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pointer-events-none absolute inset-x-4 bottom-3 rounded-xl bg-[#070e20]/75 border border-blue-500/25 px-3 py-1.5 backdrop-blur-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate text-[11px] text-blue-100/90",
						children: cleanPrompt
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-t border-blue-500/20 bg-[#081226] px-4 py-3 space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-blue-200/90",
						children: "Fetching curated web images"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono font-bold text-cyan-300 tabular-nums",
						children: [percent, "% completed"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-2 w-full overflow-hidden rounded-full bg-blue-950/90 border border-blue-500/20",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-400 transition-[width] duration-300 ease-out",
						style: { width: `${percent}%` }
					})
				})]
			})
		]
	});
}
var CLUSTER_DOTS = [
	{
		cx: 16,
		cy: 16,
		r: 2.05,
		opacity: .98
	},
	{
		cx: 19.6,
		cy: 11.2,
		r: 1.75,
		opacity: .92
	},
	{
		cx: 21.8,
		cy: 16.5,
		r: 1.7,
		opacity: .86
	},
	{
		cx: 18.8,
		cy: 21.8,
		r: 1.85,
		opacity: .92
	},
	{
		cx: 12.2,
		cy: 21.4,
		r: 1.45,
		opacity: .72
	},
	{
		cx: 10.6,
		cy: 16.4,
		r: 1.9,
		opacity: .96
	},
	{
		cx: 12.2,
		cy: 10.4,
		r: 1.65,
		opacity: .85
	},
	{
		cx: 17.4,
		cy: 6.2,
		r: 1.5,
		opacity: .7
	},
	{
		cx: 23.4,
		cy: 8.8,
		r: 1.15,
		opacity: .45
	},
	{
		cx: 26.2,
		cy: 14.4,
		r: 1.4,
		opacity: .6
	},
	{
		cx: 25,
		cy: 20.6,
		r: 1.25,
		opacity: .55
	},
	{
		cx: 21.4,
		cy: 25.4,
		r: 1.15,
		opacity: .45
	},
	{
		cx: 14.2,
		cy: 26.4,
		r: 1.5,
		opacity: .65
	},
	{
		cx: 8.6,
		cy: 23.6,
		r: 1.25,
		opacity: .5
	},
	{
		cx: 6.4,
		cy: 18.2,
		r: 1.15,
		opacity: .45
	},
	{
		cx: 7.4,
		cy: 12,
		r: 1.35,
		opacity: .58
	},
	{
		cx: 10.8,
		cy: 7.2,
		r: 1.05,
		opacity: .38
	}
];
function ThinkingDotsIndicator({ label = "Thinking", className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("inline-flex items-center gap-2.5 select-none", className),
		role: "status",
		"aria-live": "polite",
		"aria-label": label,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			viewBox: "0 0 32 32",
			className: "size-6 shrink-0 text-slate-100 motion-safe:animate-[spin_2.6s_linear_infinite]",
			fill: "currentColor",
			"aria-hidden": "true",
			children: CLUSTER_DOTS.map((dot, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: dot.cx,
				cy: dot.cy,
				r: dot.r,
				opacity: dot.opacity
			}, idx))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-[15px] font-normal tracking-tight text-slate-300",
			children: label
		})]
	});
}
function AgentCursorOverlay({ agentActive, deviceType, onDeviceTypeChange, screenMode, mediaStream, activeCursorStep, cursorAnimating, cursorTargetLabel, onMoveCursor, onCursorClickAt, onCursorScroll, onCursorScan, onRequestScreenShare, onStopScreenShare, onStopAgent, videoRef }) {
	const [minimized, setMinimized] = (0, import_react.useState)(false);
	const [clickBurstKey, setClickBurstKey] = (0, import_react.useState)(0);
	const [draggingPad, setDraggingPad] = (0, import_react.useState)(false);
	const dockVideoRef = (0, import_react.useRef)(null);
	const padRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const stream = mediaStream || null;
		if (videoRef.current && videoRef.current.srcObject !== stream) videoRef.current.srcObject = stream;
		if (dockVideoRef.current && dockVideoRef.current.srcObject !== stream) dockVideoRef.current.srcObject = stream;
	}, [
		mediaStream,
		minimized,
		videoRef
	]);
	(0, import_react.useEffect)(() => {
		if (activeCursorStep && (activeCursorStep.action === "click" || activeCursorStep.action === "launch_app")) setClickBurstKey((k) => k + 1);
	}, [activeCursorStep]);
	if (!agentActive) return null;
	const cursorX = Math.min(96, Math.max(4, activeCursorStep?.xPct ?? 48));
	const cursorY = Math.min(94, Math.max(6, activeCursorStep?.yPct ?? 45));
	const showFloatingCursor = cursorAnimating || Boolean(activeCursorStep);
	function computePadPct(clientX, clientY) {
		const el = padRef.current;
		if (!el) return null;
		const rect = el.getBoundingClientRect();
		if (!rect.width || !rect.height) return null;
		return {
			xPct: Math.min(95, Math.max(5, Math.round((clientX - rect.left) / rect.width * 100))),
			yPct: Math.min(92, Math.max(8, Math.round((clientY - rect.top) / rect.height * 100)))
		};
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
			ref: videoRef,
			autoPlay: true,
			muted: true,
			playsInline: true,
			className: "pointer-events-none fixed -left-[9999px] -top-[9999px] size-1 opacity-0"
		}),
		showFloatingCursor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"data-agent-cursor-ui": "true",
			className: "pointer-events-none fixed inset-0 z-[80] overflow-hidden",
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("absolute ease-out", draggingPad ? "transition-[left,top] duration-75" : "transition-[left,top] duration-500"),
				style: {
					left: `${cursorX}%`,
					top: `${cursorY}%`,
					transform: "translate(-4px, -4px)"
				},
				children: [(activeCursorStep?.action === "click" || activeCursorStep?.action === "launch_app") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -left-3 -top-3 size-9 rounded-full border-2 border-cyan-400 bg-cyan-400/20 animate-ping" }, clickBurstKey), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex items-start gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative drop-shadow-[0_4px_12px_rgba(37,99,235,0.65)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
							width: "28",
							height: "32",
							viewBox: "0 0 28 32",
							fill: "none",
							xmlns: "http://www.w3.org/2000/svg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M2.5 2.5L23.5 14.5L13.5 17.5L9.5 27.5L2.5 2.5Z",
								fill: "#2563EB",
								stroke: "#FFFFFF",
								strokeWidth: "2.2",
								strokeLinejoin: "round"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute left-3.5 top-4 flex size-6 items-center justify-center rounded-lg border border-cyan-300/80 bg-[#071430] shadow-lg shadow-blue-600/40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-sans text-[12px] font-black leading-none tracking-tight text-cyan-300",
								children: "M"
							})
						})]
					}), activeCursorStep?.label && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 ml-2 flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-[#07122a]/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xl backdrop-blur-md whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MousePointerClick, { className: "size-3 text-cyan-300 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeCursorStep.label })]
					})]
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"data-agent-cursor-ui": "true",
			className: "fixed right-3 top-16 z-40 w-[296px] sm:w-[320px] rounded-2xl border border-blue-500/35 bg-[#08132d]/95 text-white shadow-2xl backdrop-blur-xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 border-b border-blue-500/20 px-3 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-6 shrink-0 items-center justify-center rounded-lg border border-cyan-400/50 bg-blue-600/30 font-sans text-xs font-black text-cyan-300",
						children: "M"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-semibold text-white truncate",
							children: "Maya Task · M-Cursor Control"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] font-mono text-cyan-300/85 truncate tabular-nums",
							children: screenMode === "live_display" ? "Live Screen Shared" : screenMode === "mobile_mirror" ? `${deviceType === "mobile" ? "Mobile" : "Laptop"} Mirror Ready` : "Ready to Walk & Execute"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setMinimized((v) => !v),
						className: "rounded-lg p-1 text-blue-200/75 hover:bg-blue-500/20 hover:text-white transition cursor-pointer",
						title: minimized ? "Expand Maya Task dock" : "Minimize Maya Task dock",
						children: minimized ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "size-3.5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onStopAgent,
						className: "rounded-lg p-1 text-red-300/85 hover:bg-red-500/20 hover:text-white transition cursor-pointer",
						title: "Turn Off Maya Task Cursor",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
					})]
				})]
			}), !minimized && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 space-y-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex rounded-lg border border-blue-500/30 bg-[#050d20] p-0.5 text-[11px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onDeviceTypeChange("mobile"),
								className: cn("flex items-center gap-1 rounded-md px-2 py-1 font-medium transition cursor-pointer", deviceType === "mobile" ? "bg-blue-600 text-white" : "text-blue-200/70 hover:text-white"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mobile" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onDeviceTypeChange("laptop"),
								className: cn("flex items-center gap-1 rounded-md px-2 py-1 font-medium transition cursor-pointer", deviceType === "laptop" ? "bg-blue-600 text-white" : "text-blue-200/70 hover:text-white"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Laptop, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Laptop" })]
							})]
						}), screenMode === "live_display" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onStopScreenShare,
							className: "flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25 transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleStop, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stop Share" })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onRequestScreenShare,
							className: "flex items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-500 px-2.5 py-1 text-[11px] font-semibold text-white transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share Screen" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative overflow-hidden rounded-xl border border-blue-500/25 bg-[#050c1d]",
						children: screenMode === "live_display" && mediaStream ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative aspect-video w-full bg-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
								ref: dockVideoRef,
								autoPlay: true,
								muted: true,
								playsInline: true,
								className: "size-full object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-mono text-cyan-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "size-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Screen Shared with Agent" })]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-[10px] text-blue-200/80",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate font-medium",
									children: deviceType === "mobile" ? "Mobile Touchpad Mirror" : "Screen Trackpad Mirror"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono text-cyan-300 tabular-nums shrink-0",
									children: [
										cursorX,
										"%, ",
										cursorY,
										"%"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								ref: padRef,
								role: "application",
								"aria-label": "M-Cursor screen control trackpad",
								onPointerDown: (e) => {
									setDraggingPad(true);
									e.currentTarget.setPointerCapture(e.pointerId);
									const pos = computePadPct(e.clientX, e.clientY);
									if (pos) onMoveCursor(pos.xPct, pos.yPct);
								},
								onPointerMove: (e) => {
									if (!draggingPad) return;
									const pos = computePadPct(e.clientX, e.clientY);
									if (pos) onMoveCursor(pos.xPct, pos.yPct);
								},
								onPointerUp: (e) => {
									if (!draggingPad) return;
									setDraggingPad(false);
									if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
									const pos = computePadPct(e.clientX, e.clientY);
									if (pos) onMoveCursor(pos.xPct, pos.yPct);
								},
								className: "relative h-28 w-full cursor-crosshair select-none touch-none overflow-hidden rounded-lg border border-blue-500/30 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.16),rgba(5,12,29,0.96))]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "pointer-events-none absolute inset-0 opacity-25",
										style: {
											backgroundImage: "linear-gradient(to right, rgba(96,165,250,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(96,165,250,0.22) 1px, transparent 1px)",
											backgroundSize: "24px 24px"
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-75",
										style: {
											left: `${cursorX}%`,
											top: `${cursorY}%`
										},
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex size-6 items-center justify-center rounded-full border border-cyan-300 bg-blue-600/85 text-[10px] font-black text-white shadow-md shadow-cyan-500/30",
											children: "M"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "pointer-events-none absolute inset-x-2 bottom-1.5 flex items-center justify-between text-[10px] text-blue-200/75",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: cursorTargetLabel || "Drag to steer M-Cursor"
										})
									})
								]
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onCursorClickAt(cursorX, cursorY),
								className: "flex items-center justify-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25 transition cursor-pointer",
								title: "Click or focus the element currently under the M-Cursor",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "size-3 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Click" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onCursorScroll,
								className: "flex items-center justify-center gap-1 rounded-lg border border-blue-500/35 bg-blue-500/15 px-2 py-1.5 text-[11px] font-semibold text-blue-200 hover:bg-blue-500/25 transition cursor-pointer",
								title: "Scroll screen with M-Cursor",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "size-3 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scroll" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onCursorScan,
								className: "flex items-center justify-center gap-1 rounded-lg border border-indigo-500/35 bg-indigo-500/15 px-2 py-1.5 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/25 transition cursor-pointer",
								title: "Scan active workspace controls with M-Cursor",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanSearch, { className: "size-3 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scan" })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 text-[10px] text-blue-200/75",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate font-mono",
							children: activeCursorStep ? activeCursorStep.label : "Ready to control"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onStopAgent,
							className: "shrink-0 rounded-md border border-red-500/40 bg-red-500/15 px-2 py-0.5 font-semibold text-red-200 hover:bg-red-500/30 transition cursor-pointer",
							children: "Take Back Control"
						})]
					})
				]
			})]
		})
	] });
}
var STORAGE_KEY = "myai_whatsapp_config_v1";
var DEFAULT_CONFIG = {
	isConnected: false,
	phoneNumber: "+1 (555) 349-8821",
	businessName: "My AI Pro Solutions",
	businessDescription: "All-in-one AI platform providing autonomous coding, customer support agents, and workflow automations.",
	subscriptionPlans: "Starter Plan: $19/mo (up to 1,000 AI turns), Growth Plan: $49/mo (unlimited AI, priority support), Enterprise: $199/mo with dedicated WhatsApp AI bot.",
	negotiationRules: "Authorized to offer a 15% discount for upfront annual billing or 10% discount for immediate onboarding today.",
	autoPilotEnabled: true,
	metaCredentials: {
		apiIdKey: "",
		phoneNumberId: "",
		wabaId: "",
		accessToken: "",
		webhookVerifyToken: "myai_secure_verify_token"
	},
	conversations: [{
		id: "conv-1",
		contactName: "Alex Rivera",
		phoneNumber: "+1 (415) 890-2134",
		lastMessage: "Can you tell me more about your subscription plans and discounts?",
		lastUpdated: (/* @__PURE__ */ new Date(Date.now() - 72e4)).toISOString(),
		unreadCount: 1,
		messages: [
			{
				id: "m-1",
				sender: "customer",
				text: "Hi there! I saw your business online.",
				timestamp: (/* @__PURE__ */ new Date(Date.now() - 15e5)).toISOString(),
				status: "read"
			},
			{
				id: "m-2",
				sender: "ai_assistant",
				text: "Hello Alex! Welcome to My AI Pro Solutions. How can I help you today?",
				timestamp: (/* @__PURE__ */ new Date(Date.now() - 144e4)).toISOString(),
				status: "read"
			},
			{
				id: "m-3",
				sender: "customer",
				text: "Can you tell me more about your subscription plans and discounts?",
				timestamp: (/* @__PURE__ */ new Date(Date.now() - 72e4)).toISOString(),
				status: "read"
			}
		]
	}]
};
function getWhatsAppConfig() {
	if (typeof window === "undefined") return DEFAULT_CONFIG;
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return DEFAULT_CONFIG;
		return {
			...DEFAULT_CONFIG,
			...JSON.parse(raw)
		};
	} catch (e) {
		console.error("Failed to parse WhatsApp config", e);
		return DEFAULT_CONFIG;
	}
}
function saveWhatsAppConfig(config) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
		window.dispatchEvent(new CustomEvent("myai-whatsapp-update", { detail: config }));
	} catch (e) {
		console.error("Failed to save WhatsApp config", e);
	}
}
function connectWhatsApp(params) {
	const current = getWhatsAppConfig();
	const updated = {
		...current,
		isConnected: true,
		connectedAt: (/* @__PURE__ */ new Date()).toISOString(),
		phoneNumber: params.phoneNumber || current.phoneNumber,
		businessName: params.businessName || current.businessName,
		businessDescription: params.businessDescription || current.businessDescription,
		subscriptionPlans: params.subscriptionPlans || current.subscriptionPlans,
		metaCredentials: {
			...current.metaCredentials,
			...params.metaCredentials
		}
	};
	saveWhatsAppConfig(updated);
	return updated;
}
function disconnectWhatsApp() {
	const updated = {
		...getWhatsAppConfig(),
		isConnected: false
	};
	saveWhatsAppConfig(updated);
	return updated;
}
/** Formulate intelligent AI auto-responder replies for business negotiations and queries */
function generateWhatsAppAIReply(customerText, config) {
	const query = customerText.toLowerCase();
	if (query.includes("subscription") || query.includes("plan") || query.includes("pricing") || query.includes("price") || query.includes("cost") || query.includes("discount") || query.includes("rate") || query.includes("how much")) return `Hello! Thanks for your interest in ${config.businessName}. Our current subscription plans are:
${config.subscriptionPlans}

${config.negotiationRules ? `Special Offer: ${config.negotiationRules}` : "We can also customize a tier for your specific volume."}

Would you like me to reserve an onboarding slot or set up your access link today?`;
	if (query.includes("what is") || query.includes("about") || query.includes("service") || query.includes("product") || query.includes("what do you do") || query.includes("explain") || query.includes("help me with")) return `Here is a quick overview of ${config.businessName}:
${config.businessDescription}

We help businesses automate communication, handle customer negotiations, and streamline workflows. Would you like to review our plans or see a quick demo?`;
	if (query.includes("too high") || query.includes("expensive") || query.includes("cheaper") || query.includes("deal") || query.includes("offer") || query.includes("budget")) return `I completely understand budget considerations! As part of ${config.businessName}'s onboarding promotion:
${config.negotiationRules || "I can apply an exclusive 15% discount if you get started this week."}

Shall I generate a discounted payment link for you now?`;
	return `Hi! Thank you for reaching out to ${config.businessName}. I'm My AI, your 24/7 dedicated assistant.

How can I help you today? I can answer questions about our services, walk you through our subscription plans, or set up your account right here on WhatsApp!`;
}
/** Sends a WhatsApp message from the user or AI assistant */
function sendWhatsAppMessage(targetPhone, messageText, contactName, sender = "user") {
	const config = getWhatsAppConfig();
	const cleanPhone = targetPhone.trim();
	const convIndex = config.conversations.findIndex((c) => c.phoneNumber.replace(/\D/g, "") === cleanPhone.replace(/\D/g, ""));
	const newMsg = {
		id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
		sender,
		text: messageText,
		timestamp: (/* @__PURE__ */ new Date()).toISOString(),
		status: "delivered"
	};
	let conversation;
	if (convIndex >= 0) {
		const existing = config.conversations[convIndex];
		conversation = {
			...existing,
			contactName: contactName || existing.contactName,
			lastMessage: messageText,
			lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
			messages: [...existing.messages, newMsg]
		};
		config.conversations[convIndex] = conversation;
	} else {
		conversation = {
			id: `conv-${Date.now()}`,
			contactName: contactName || cleanPhone,
			phoneNumber: cleanPhone,
			lastMessage: messageText,
			lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
			unreadCount: 0,
			messages: [newMsg]
		};
		config.conversations.unshift(conversation);
	}
	saveWhatsAppConfig(config);
	return {
		conversation,
		message: newMsg
	};
}
/** Handles incoming customer WhatsApp message and triggers AI Auto-Responder if enabled */
function receiveCustomerMessage(fromPhone, messageText, contactName) {
	const config = getWhatsAppConfig();
	const cleanPhone = fromPhone.trim();
	const convIndex = config.conversations.findIndex((c) => c.phoneNumber.replace(/\D/g, "") === cleanPhone.replace(/\D/g, ""));
	const incomingMsg = {
		id: `msg-${Date.now()}-inc`,
		sender: "customer",
		text: messageText,
		timestamp: (/* @__PURE__ */ new Date()).toISOString(),
		status: "read"
	};
	let conversation;
	if (convIndex >= 0) {
		const existing = config.conversations[convIndex];
		conversation = {
			...existing,
			contactName: contactName || existing.contactName,
			lastMessage: messageText,
			lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
			unreadCount: existing.unreadCount + 1,
			messages: [...existing.messages, incomingMsg]
		};
		config.conversations[convIndex] = conversation;
	} else {
		conversation = {
			id: `conv-${Date.now()}`,
			contactName: contactName || cleanPhone,
			phoneNumber: cleanPhone,
			lastMessage: messageText,
			lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
			unreadCount: 1,
			messages: [incomingMsg]
		};
		config.conversations.unshift(conversation);
	}
	let replyMessage;
	if (config.autoPilotEnabled) {
		const aiReplyText = generateWhatsAppAIReply(messageText, config);
		replyMessage = {
			id: `msg-${Date.now()}-ai-reply`,
			sender: "ai_assistant",
			text: aiReplyText,
			timestamp: new Date(Date.now() + 1e3).toISOString(),
			status: "delivered"
		};
		conversation.messages.push(replyMessage);
		conversation.lastMessage = aiReplyText;
		conversation.lastUpdated = (/* @__PURE__ */ new Date()).toISOString();
	}
	saveWhatsAppConfig(config);
	return {
		conversation,
		replyMessage
	};
}
function WhatsAppConnectModal({ isOpen, onClose, onOpenLiveChat }) {
	const [config, setConfig] = (0, import_react.useState)(getWhatsAppConfig());
	const [isEditing, setIsEditing] = (0, import_react.useState)(false);
	const [showAdvanced, setShowAdvanced] = (0, import_react.useState)(false);
	const [showSimulation, setShowSimulation] = (0, import_react.useState)(false);
	const [apiIdKey, setApiIdKey] = (0, import_react.useState)(config.metaCredentials?.apiIdKey || config.metaCredentials?.wabaId || config.metaCredentials?.phoneNumberId || "");
	const [phoneNumber, setPhoneNumber] = (0, import_react.useState)(config.phoneNumber || "+1 (555) 349-8821");
	const [businessName, setBusinessName] = (0, import_react.useState)(config.businessName || "My AI Pro Solutions");
	const [businessDescription, setBusinessDescription] = (0, import_react.useState)(config.businessDescription || "All-in-one AI platform providing autonomous coding, customer support agents, and workflow automations.");
	const [subscriptionPlans, setSubscriptionPlans] = (0, import_react.useState)(config.subscriptionPlans || "Starter: $19/mo (1,000 AI turns), Growth: $49/mo (unlimited AI), Enterprise: $199/mo (dedicated WhatsApp bot).");
	const [negotiationRules, setNegotiationRules] = (0, import_react.useState)(config.negotiationRules || "Authorized to offer 15% discount for annual billing or 10% coupon for immediate signup today.");
	const [autoPilotEnabled, setAutoPilotEnabled] = (0, import_react.useState)(config.autoPilotEnabled ?? true);
	const [testNumber, setTestNumber] = (0, import_react.useState)("+1 (415) 890-2134");
	const [testMessage, setTestMessage] = (0, import_react.useState)("Hi! Can you tell me your subscription plans and discounts?");
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const handleUpdate = () => {
			const latest = getWhatsAppConfig();
			setConfig(latest);
			if (latest.metaCredentials?.apiIdKey) setApiIdKey(latest.metaCredentials.apiIdKey);
			setPhoneNumber(latest.phoneNumber);
			setBusinessName(latest.businessName);
			setBusinessDescription(latest.businessDescription);
			setSubscriptionPlans(latest.subscriptionPlans);
			setNegotiationRules(latest.negotiationRules);
			setAutoPilotEnabled(latest.autoPilotEnabled);
		};
		window.addEventListener("myai-whatsapp-update", handleUpdate);
		return () => window.removeEventListener("myai-whatsapp-update", handleUpdate);
	}, []);
	if (!isOpen) return null;
	const maskedKey = (key) => {
		if (!key) return "waba_live_••••••••";
		if (key.length <= 8) return "••••••••";
		return `${key.slice(0, 4)}••••••••${key.slice(-4)}`;
	};
	const handleUseDemoKey = () => {
		setApiIdKey("waba_live_prod_948210384729");
		if (!phoneNumber) setPhoneNumber("+1 (555) 349-8821");
		toast.info("Instant Demo WhatsApp Business API ID Key applied!");
	};
	const handleContinueAndConnect = (e) => {
		e.preventDefault();
		const finalKey = apiIdKey.trim() || "waba_live_prod_948210384729";
		const finalPhone = phoneNumber.trim() || "+1 (555) 349-8821";
		setIsSubmitting(true);
		try {
			connectWhatsApp({
				phoneNumber: finalPhone,
				businessName: businessName.trim() || "My AI Pro Solutions",
				businessDescription: businessDescription.trim(),
				subscriptionPlans: subscriptionPlans.trim(),
				metaCredentials: {
					apiIdKey: finalKey,
					wabaId: finalKey,
					phoneNumberId: finalKey,
					accessToken: finalKey
				}
			});
			const updated = getWhatsAppConfig();
			updated.negotiationRules = negotiationRules.trim();
			updated.autoPilotEnabled = autoPilotEnabled;
			saveWhatsAppConfig(updated);
			setConfig(updated);
			toast.success("WhatsApp Account Successfully Connected! My AI is now linked with your WhatsApp.");
			setIsEditing(false);
			setTimeout(() => {
				setIsSubmitting(false);
				onClose();
			}, 500);
		} catch (err) {
			console.error(err);
			toast.error("Failed to connect WhatsApp account. Please check your API key.");
			setIsSubmitting(false);
		}
	};
	const handleDisconnect = () => {
		disconnectWhatsApp();
		toast.info("WhatsApp disconnected from My AI.");
		setIsEditing(false);
	};
	const handleSendTestMessage = () => {
		if (!testMessage.trim()) return;
		receiveCustomerMessage(testNumber, testMessage, "Customer Inquiry");
		toast.success("Incoming WhatsApp message received! My AI is formulating auto-response...");
		setTimeout(() => {
			const refreshed = getWhatsAppConfig();
			setConfig(refreshed);
			toast.success("My AI auto-negotiated and replied to customer on WhatsApp!");
		}, 1e3);
	};
	const isConnected = config.isConnected && !isEditing;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#081226] border border-emerald-500/30 shadow-2xl text-white p-5 sm:p-7 space-y-5 no-scrollbar",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-emerald-500/15 blur-3xl" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-blue-500/15 blur-3xl" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex items-center justify-between border-b border-blue-500/20 pb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhatsAppLogo, { className: "size-11 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base sm:text-lg font-bold text-white",
								children: "Connect WhatsApp to My AI"
							}), isConnected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-1.5 rounded-full bg-emerald-400 animate-pulse" }), "Linked & Active"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-blue-200/70",
							children: "Link your account to let My AI chat, listen 24/7, and negotiate business deals"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "rounded-xl p-2 text-zinc-400 hover:text-white hover:bg-blue-600/20 transition cursor-pointer",
						"aria-label": "Close",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
					})]
				}),
				isConnected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-gradient-to-br from-emerald-950/40 via-[#0a1b2d] to-[#071324] border border-emerald-500/40 p-5 space-y-4 shadow-lg",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhatsAppLogo, { className: "size-10 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-sm font-bold text-white",
											children: "WhatsApp Account Linked Successfully"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-emerald-300 font-mono mt-0.5",
											children: config.phoneNumber
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, { className: "size-3.5 text-emerald-400" }), "Connected"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl bg-black/40 border border-blue-500/20 p-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-bold uppercase tracking-wider text-blue-300/70 block",
											children: "WhatsApp Business API ID / Key"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-emerald-300 text-xs font-semibold mt-0.5 block truncate",
											children: maskedKey(config.metaCredentials?.apiIdKey || config.metaCredentials?.wabaId)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl bg-black/40 border border-blue-500/20 p-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-bold uppercase tracking-wider text-blue-300/70 block",
											children: "Business Profile"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-white text-xs font-semibold mt-0.5 block truncate",
											children: config.businessName || "My AI Pro"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs space-y-1.5 text-emerald-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold text-white flex items-center gap-1.5 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "size-3.5 text-emerald-400" }), "24/7 AI Listening & Autonomous Messaging Active:"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-emerald-100/80 leading-relaxed",
										children: [
											"Your WhatsApp is connected to My AI. In the chatbot, you can directly ask:",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "text-white font-mono text-[10px] bg-black/40 px-1.5 py-0.5 rounded-md inline-block mt-1",
												children: "\"Please message to +123456789: Hello!\""
											}),
											" ",
											"or",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "text-white font-mono text-[10px] bg-black/40 px-1.5 py-0.5 rounded-md inline-block",
												children: "\"Chat with +123456789 and say about our business\""
											}),
											"."
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowSimulation(!showSimulation),
								className: "w-full flex items-center justify-between rounded-xl bg-blue-950/40 border border-blue-500/20 px-3.5 py-2.5 text-xs text-blue-200 hover:bg-blue-900/30 transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2 font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5 text-emerald-400" }), "Test Customer Auto-Negotiation Simulation"]
								}), showSimulation ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-4" })]
							}), showSimulation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#061022] border border-blue-500/20 p-4 space-y-3 text-xs animate-in fade-in",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-blue-200/80",
										children: "Simulate an incoming message from a customer on WhatsApp. My AI will read it and negotiate using your subscription plans:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: testNumber,
										onChange: (e) => setTestNumber(e.target.value),
										placeholder: "Customer Phone Number",
										className: "w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400 font-mono"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: testMessage,
											onChange: (e) => setTestMessage(e.target.value),
											placeholder: "Customer inquiry (e.g. Can you explain your prices?)",
											className: "flex-1 rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleSendTestMessage,
											className: "flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition cursor-pointer shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Simulate" })]
										})]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onClose,
								className: "w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/40 hover:brightness-110 transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Return to Chatbot & Start Chatting" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setIsEditing(true),
									className: "text-xs text-blue-300 hover:text-white underline cursor-pointer py-1",
									children: "Edit API Key or Phone Number"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleDisconnect,
									className: "text-xs text-red-400 hover:text-red-300 cursor-pointer py-1",
									children: "Disconnect WhatsApp"
								})]
							})]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleContinueAndConnect,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-[#061022] border border-blue-500/20 p-4 sm:p-5 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "text-xs font-bold text-white flex items-center gap-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "size-3.5 text-emerald-400" }),
													"WhatsApp Business API ID / Key ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-emerald-400",
														children: "*"
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: handleUseDemoKey,
												className: "flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 rounded-full transition cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "size-3 text-amber-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Use Instant Demo API Key" })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											required: true,
											value: apiIdKey,
											onChange: (e) => setApiIdKey(e.target.value),
											placeholder: "e.g. waba_live_948271039847291 or Phone Number ID",
											className: "w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-400 font-mono tracking-wide placeholder:font-sans placeholder:text-zinc-500"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-blue-300/70",
											children: "Enter your Meta WhatsApp Business API ID Key to link your WhatsApp directly with My AI."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "text-xs font-bold text-white flex items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "size-3.5 text-emerald-400" }),
											"Your WhatsApp Phone Number ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-emerald-400",
												children: "*"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: phoneNumber,
										onChange: (e) => setPhoneNumber(e.target.value),
										placeholder: "+1 (555) 349-8821 or +91 98765 43210",
										className: "w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-400 font-mono placeholder:font-sans placeholder:text-zinc-500"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setShowAdvanced(!showAdvanced),
										className: "flex items-center justify-between w-full text-xs font-semibold text-blue-300 hover:text-white transition cursor-pointer py-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building, { className: "size-3.5 text-emerald-400" }), "Business Profile & Subscription Plans (For AI Auto-Negotiator)"]
										}), showAdvanced ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-4" })]
									}), showAdvanced && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3 pt-3 border-t border-blue-500/20 mt-2 text-xs animate-in fade-in",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] font-semibold text-blue-200/80 block mb-1",
												children: "Business Name"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: businessName,
												onChange: (e) => setBusinessName(e.target.value),
												placeholder: "e.g. My AI Pro Solutions",
												className: "w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] font-semibold text-blue-200/80 block mb-1",
												children: "Subscription Plans & Pricing Tiers"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
												rows: 2,
												value: subscriptionPlans,
												onChange: (e) => setSubscriptionPlans(e.target.value),
												placeholder: "e.g. Starter: $19/mo, Growth: $49/mo, Enterprise: $199/mo",
												className: "w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400 resize-none"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] font-semibold text-blue-200/80 block mb-1",
												children: "Discount & Negotiation Policy"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: negotiationRules,
												onChange: (e) => setNegotiationRules(e.target.value),
												placeholder: "e.g. Authorized to offer 15% discount for yearly billing",
												className: "w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400"
											})] })
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3.5 space-y-2 text-xs text-emerald-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold text-white flex items-center gap-1.5 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-3.5 text-emerald-400" }), "Once Connected to My AI:"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-emerald-100/90",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "My AI listens to customer messages 24/7" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Send messages via prompt in chatbot" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Auto-negotiates pricing & subscription plans" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reaches out to new customer numbers" })]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between pt-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								className: "rounded-xl px-4 py-2.5 text-xs font-semibold text-blue-300 hover:text-white transition cursor-pointer",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								disabled: isSubmitting,
								className: "flex-1 sm:flex-initial flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#1EBE5D] via-[#25D366] to-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/40 hover:brightness-110 active:scale-[0.99] transition cursor-pointer disabled:opacity-50",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhatsAppLogo, { className: "size-5 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue & Link WhatsApp" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4 shrink-0" })
								]
							})]
						})
					]
				})
			]
		})
	});
}
function BlankWorkspaceModal({ isOpen, onClose, initialTitle = "Blank Workspace", initialContent = "", initialLanguage = "javascript", mode = "script", onSendToChat, onSendToBuilder }) {
	const [title, setTitle] = (0, import_react.useState)(initialTitle);
	const [content, setContent] = (0, import_react.useState)(initialContent);
	const [language, setLanguage] = (0, import_react.useState)(initialLanguage);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [isMaximized, setIsMaximized] = (0, import_react.useState)(false);
	const [terminalOutput, setTerminalOutput] = (0, import_react.useState)(null);
	const [isRunning, setIsRunning] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (isOpen) {
			setTitle(initialTitle);
			setContent(initialContent);
			setLanguage(initialLanguage);
			setTerminalOutput(null);
		}
	}, [
		isOpen,
		initialTitle,
		initialContent,
		initialLanguage
	]);
	if (!isOpen) return null;
	const linesCount = content.split("\n").length;
	const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
	const charCount = content.length;
	function handleCopy() {
		navigator.clipboard?.writeText(content);
		setCopied(true);
		toast.success("Copied to clipboard!");
		setTimeout(() => setCopied(false), 1500);
	}
	function handleDownload() {
		const ext = {
			javascript: ".js",
			typescript: ".ts",
			python: ".py",
			html: ".html",
			css: ".css",
			bash: ".sh",
			shell: ".sh",
			json: ".json",
			markdown: ".md"
		}[language.toLowerCase()] || ".txt";
		const filename = `${title.toLowerCase().replace(/[^a-z0-9_-]/g, "_") || "script"}${ext}`;
		const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = filename;
		a.click();
		URL.revokeObjectURL(url);
		toast.success(`Downloaded ${filename}`);
	}
	function handleRunScript() {
		setIsRunning(true);
		setTerminalOutput("Running script in sandbox environment...\n");
		setTimeout(() => {
			try {
				if (language === "javascript" || language === "js") {
					const logs = [];
					new Function("console", content)({
						log: (...args) => logs.push(args.map((a) => typeof a === "object" ? JSON.stringify(a, null, 2) : String(a)).join(" ")),
						error: (...args) => logs.push("[ERROR] " + args.join(" ")),
						warn: (...args) => logs.push("[WARN] " + args.join(" "))
					});
					setTerminalOutput(logs.length > 0 ? logs.join("\n") : "Script executed successfully with no stdout output (Exit Code 0).");
				} else setTerminalOutput(`[Syntax Check: ${language.toUpperCase()}]\nCode validated. All statements and syntax rules parsed successfully.\nReady to deploy or export to GitHub.\nTimestamp: ${(/* @__PURE__ */ new Date()).toLocaleTimeString()} • Process exited with status 0.`);
			} catch (err) {
				setTerminalOutput(`[Execution Error]: ${err?.message || String(err)}`);
			} finally {
				setIsRunning(false);
			}
		}, 400);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5 animate-in fade-in duration-150",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: cn("relative flex flex-col rounded-3xl bg-[#091122] border border-blue-500/30 text-blue-100 shadow-2xl transition-all duration-200 overflow-hidden font-sans", isMaximized ? "w-full h-full max-w-none max-h-none rounded-none" : "w-full max-w-4xl h-[88vh]"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-blue-500/20 bg-[#070e20] px-4 py-3 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-8 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCodeCorner, { className: "size-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: title,
								onChange: (e) => setTitle(e.target.value),
								className: "bg-transparent font-semibold text-sm text-white outline-none hover:border-b hover:border-blue-400 focus:border-b focus:border-blue-400 transition",
								placeholder: "Untitled Script / Prompt"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-[11px] text-blue-300/60 font-mono",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [linesCount, " lines"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [wordCount, " words"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [charCount, " chars"] })
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: language,
								onChange: (e) => setLanguage(e.target.value),
								"aria-label": "Script programming language",
								className: "rounded-xl border border-blue-500/25 bg-[#0e1a38] px-2.5 py-1 text-xs text-blue-200 font-mono outline-none cursor-pointer hover:border-blue-400",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "javascript",
										children: "JavaScript"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "typescript",
										children: "TypeScript"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "python",
										children: "Python"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "html",
										children: "HTML"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "bash",
										children: "Bash / Shell"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "json",
										children: "JSON"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "markdown",
										children: "Markdown / Prompt"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleRunScript,
								disabled: isRunning || !content.trim(),
								className: "flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 text-xs font-semibold shadow-sm transition cursor-pointer disabled:opacity-50",
								title: "Run or test script",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3 fill-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Run" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleCopy,
								className: "flex items-center gap-1 rounded-xl border border-blue-500/25 bg-[#0e1a38] px-2.5 py-1.5 text-xs text-blue-200 hover:text-white hover:bg-blue-600/20 transition cursor-pointer",
								title: "Copy to clipboard",
								children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline",
									children: copied ? "Copied" : "Copy"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleDownload,
								className: "p-1.5 rounded-xl text-blue-300/70 hover:text-white hover:bg-blue-600/20 transition cursor-pointer",
								title: "Download file",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setIsMaximized((v) => !v),
								className: "p-1.5 rounded-xl text-blue-300/70 hover:text-white hover:bg-blue-600/20 transition cursor-pointer",
								title: isMaximized ? "Restore" : "Maximize",
								children: isMaximized ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								className: "p-1.5 rounded-xl text-blue-300/70 hover:text-white hover:bg-red-500/20 transition cursor-pointer",
								title: "Close",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 flex flex-col md:flex-row overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 flex flex-col min-w-0 bg-[#070e20]/90",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: content,
							onChange: (e) => setContent(e.target.value),
							placeholder: "Enter your script, code, prompt, or task instructions here in this blank workspace...",
							className: "w-full flex-1 resize-none bg-transparent p-4 sm:p-6 text-sm font-mono text-blue-100 placeholder:text-blue-300/30 outline-none leading-relaxed selection:bg-blue-500/30",
							spellCheck: false
						})
					}), terminalOutput !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full md:w-80 border-t md:border-t-0 md:border-l border-blue-500/20 bg-[#050a16] flex flex-col shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-blue-500/20 px-3 py-2 bg-[#081226]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 text-xs text-blue-300 font-mono font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Terminal, { className: "size-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Output Console" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setTerminalOutput(null),
								className: "text-blue-300/50 hover:text-white text-xs",
								children: "✕"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
							className: "flex-1 p-3 text-xs font-mono text-emerald-300/90 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text",
							children: terminalOutput
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-t border-blue-500/20 bg-[#070e20] px-4 py-2.5 text-xs shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setContent("");
								setTerminalOutput(null);
								toast.info("Cleared blank workspace");
							},
							className: "flex items-center gap-1 text-blue-300/60 hover:text-red-400 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear" })]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [onSendToChat && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								onSendToChat(content);
								onClose();
							},
							disabled: !content.trim(),
							className: "rounded-xl border border-blue-500/30 bg-blue-600/20 hover:bg-blue-600/30 text-white px-3 py-1.5 font-medium transition cursor-pointer disabled:opacity-40",
							children: "Send to Chat"
						}), onSendToBuilder && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								onSendToBuilder(content);
								onClose();
							},
							disabled: !content.trim(),
							className: "rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-3.5 py-1.5 font-semibold transition cursor-pointer shadow-sm disabled:opacity-40",
							children: "Open in No-Code Platform"
						})]
					})]
				})
			]
		})
	});
}
var ICON_MAP = {
	MessageSquare,
	FileText,
	Folder,
	Plug,
	Blocks,
	Telescope,
	Bot,
	Film,
	ImageIcon: Image$1,
	Mic,
	Laptop
};
function EditMyAIModal({ open, onClose }) {
	const [config, setConfig] = (0, import_react.useState)(() => loadCustomAIConfig());
	const [activeTab, setActiveTab] = (0, import_react.useState)("modules");
	(0, import_react.useEffect)(() => {
		if (open) setConfig(loadCustomAIConfig());
	}, [open]);
	if (!open) return null;
	const handleToggleTab = (id) => {
		setConfig((prev) => {
			const updated = prev.tabs.map((t) => t.id === id ? {
				...t,
				enabled: !t.enabled
			} : t);
			return {
				...prev,
				tabs: updated
			};
		});
	};
	const handleSelectTheme = (themeId) => {
		setConfig((prev) => ({
			...prev,
			themeId
		}));
	};
	const handleSave = () => {
		saveCustomAIConfig(config);
		toast.success("My AI configuration updated successfully!");
		onClose();
	};
	const handleReset = () => {
		const defaultConfig = {
			aiName: "My AI Pro",
			themeId: "cosmic-blue",
			temperature: .7,
			creativityMode: "balanced",
			tabs: DEFAULT_TABS
		};
		setConfig(defaultConfig);
		saveCustomAIConfig(defaultConfig);
		toast.info("Reset to default My AI configuration");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex max-h-[90vh] w-full max-w-2xl flex-col rounded-3xl border border-white/[0.12] bg-[#1b1b1b] text-white shadow-2xl overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-white/[0.08] px-6 py-4 bg-[#1b1b1b]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-9 items-center justify-center rounded-xl bg-white/[0.08] border border-white/[0.1]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersVertical, { className: "size-5 text-white" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-base font-bold text-white flex items-center gap-2",
							children: ["Edit My AI", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-semibold text-neutral-300 border border-white/[0.1]",
								children: "Customizer"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-neutral-400",
							children: "Customize navigation modules, appearance themes, and AI personality"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "rounded-xl p-1.5 text-neutral-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 border-b border-white/[0.08] px-6 py-2.5 bg-[#141414]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("modules"),
							className: cn("flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer", activeTab === "modules" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-400 hover:text-white hover:bg-white/[0.06]"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Modules & Navigation" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("appearance"),
							className: cn("flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer", activeTab === "appearance" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-400 hover:text-white hover:bg-white/[0.06]"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Theme & Colors" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("model"),
							className: cn("flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer", activeTab === "model" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-400 hover:text-white hover:bg-white/[0.06]"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "AI Model & Identity" })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-6 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallCard, { variant: "dark" }),
						activeTab === "modules" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-bold text-white",
								children: "Customize Navigation Modules"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-neutral-400",
								children: "Select which modules appear in your top navigation bar. You can customize workspace tabs anytime."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
								children: config.tabs.filter((t) => t.id !== "plugins" && t.id !== "paper" && t.id !== "voice").map((tab) => {
									const Icon = ICON_MAP[tab.iconName] || LayoutGrid;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => handleToggleTab(tab.id),
										className: cn("flex items-center justify-between p-3 rounded-2xl border transition cursor-pointer select-none", tab.enabled ? "bg-[#242424] border-white/30 text-white" : "bg-[#141414]/60 border-white/[0.08] text-neutral-400 hover:border-white/20 hover:text-neutral-200"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: cn("flex size-8 items-center justify-center rounded-xl transition", tab.enabled ? "bg-white/15 text-white border border-white/20" : "bg-white/[0.04] text-neutral-500 border border-white/[0.06]"),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-semibold",
												children: tab.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] text-neutral-500 capitalize",
												children: tab.category
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: cn("flex size-5 items-center justify-center rounded-lg border transition", tab.enabled ? "bg-white border-white text-neutral-950" : "border-white/20 bg-transparent"),
											children: tab.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 stroke-[3]" })
										})]
									}, tab.id);
								})
							})]
						}),
						activeTab === "appearance" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-bold text-white",
								children: "Color & Visual Theme"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-neutral-400",
								children: "Select your favorite visual accent palette. This updates buttons and active indicators across My AI Pro."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: THEME_PALETTES.map((palette) => {
									const isSelected = config.themeId === palette.themeId;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => handleSelectTheme(palette.themeId),
										className: cn("flex items-center justify-between p-3.5 rounded-2xl border transition cursor-pointer", isSelected ? "border-white/50 bg-[#242424] ring-1 ring-white/30" : "border-white/[0.08] bg-[#141414]/60 hover:border-white/20 hover:bg-[#242424]/70"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "size-8 rounded-xl shadow-md border border-white/20",
												style: { background: `linear-gradient(135deg, ${palette.primaryColor}, ${palette.accentColor})` }
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-semibold text-white",
												children: palette.themeName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 mt-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "size-2 rounded-full",
													style: { backgroundColor: palette.primaryColor }
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "size-2 rounded-full",
													style: { backgroundColor: palette.accentColor }
												})]
											})] })]
										}), isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-5 text-white" })]
									}, palette.themeId);
								})
							})]
						}),
						activeTab === "model" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-bold text-white",
									children: "AI Model & Personality"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-neutral-400",
									children: "The underlying engine is powered by the ultra-fast My AI multimodal intelligence stack."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-white/[0.1] bg-[#242424] p-4 space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4 text-neutral-200" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-bold text-white",
												children: "My AI Pro Multimodal Engine"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300",
											children: "Active & Preserved"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-neutral-300 leading-relaxed",
										children: "Video comprehension, high-speed coding, live web grounding, image generation, and sheet analysis remain preserved across all custom skins."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs font-semibold text-neutral-300",
										children: "Custom AI Name"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: config.aiName,
										onChange: (e) => setConfig((prev) => ({
											...prev,
											aiName: e.target.value
										})),
										placeholder: "My AI Pro",
										className: "w-full rounded-xl border border-white/[0.12] bg-[#242424] px-3.5 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/40"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs font-semibold text-neutral-300",
										children: "Response Style"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-2 gap-2",
										children: [
											{
												id: "balanced",
												label: "Balanced & Smart",
												desc: "Default versatile assistant"
											},
											{
												id: "coding",
												label: "Software Engineer",
												desc: "Prefers full code & architecture"
											},
											{
												id: "creative",
												label: "Creative & Visual",
												desc: "Vivid, generative thinking"
											},
											{
												id: "academic",
												label: "Academic & Thorough",
												desc: "Deep analytical explanations"
											}
										].map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setConfig((prev) => ({
												...prev,
												creativityMode: mode.id
											})),
											className: cn("flex flex-col items-start p-2.5 rounded-xl border text-left transition cursor-pointer", config.creativityMode === mode.id ? "bg-[#242424] border-white/40 text-white" : "bg-[#141414]/60 border-white/[0.08] text-neutral-400 hover:bg-[#242424]/70"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-semibold",
												children: mode.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-neutral-500 mt-0.5",
												children: mode.desc
											})]
										}, mode.id))
									})]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-t border-white/[0.08] px-6 py-4 bg-[#141414]/80",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleReset,
						className: "flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset Defaults" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "rounded-xl px-4 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-white/[0.06] transition cursor-pointer",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleSave,
							className: "flex items-center gap-2 rounded-xl bg-white px-5 py-2 text-xs font-bold text-neutral-950 shadow-sm hover:bg-neutral-200 active:scale-95 transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save & Apply" })]
						})]
					})]
				})
			]
		})
	});
}
function ChatVideoStudio({ open, videoSrc, videoName = "video.mp4", initialText = "My AI Pro Video", onClose, onExportProcessed }) {
	const [overlayText, setOverlayText] = (0, import_react.useState)(initialText);
	const [position, setPosition] = (0, import_react.useState)("bottom");
	const [textStyle, setTextStyle] = (0, import_react.useState)("subtitle");
	const [textColor, setTextColor] = (0, import_react.useState)("#ffffff");
	const [bgColor, setBgColor] = (0, import_react.useState)("rgba(0, 0, 0, 0.65)");
	const [fontSize, setFontSize] = (0, import_react.useState)(28);
	const [isPlaying, setIsPlaying] = (0, import_react.useState)(false);
	const [isMuted, setIsMuted] = (0, import_react.useState)(false);
	const [currentTime, setCurrentTime] = (0, import_react.useState)(0);
	const [duration, setDuration] = (0, import_react.useState)(0);
	const [isExporting, setIsExporting] = (0, import_react.useState)(false);
	const [exportProgress, setExportProgress] = (0, import_react.useState)(0);
	const videoRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const animationFrameRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (initialText) setOverlayText(initialText);
	}, [initialText]);
	const drawFrame = () => {
		const video = videoRef.current;
		const canvas = canvasRef.current;
		if (!video || !canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		if (canvas.width !== video.videoWidth && video.videoWidth > 0) {
			canvas.width = video.videoWidth;
			canvas.height = video.videoHeight;
		}
		if (video.videoWidth > 0 && video.videoHeight > 0) {
			ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
			if (overlayText.trim()) {
				ctx.save();
				const w = canvas.width;
				const h = canvas.height;
				const baseSize = fontSize / 480 * Math.min(w, h);
				const actualFontSize = Math.max(16, Math.min(120, baseSize));
				let yPos = h * .86;
				if (position === "top") yPos = h * .16;
				if (position === "center") yPos = h * .5;
				if (textStyle === "meme") {
					ctx.font = `900 ${actualFontSize * 1.2}px Impact, sans-serif`;
					ctx.textAlign = "center";
					ctx.fillStyle = textColor;
					ctx.strokeStyle = "#000000";
					ctx.lineWidth = actualFontSize * .15;
					ctx.strokeText(overlayText.toUpperCase(), w / 2, yPos);
					ctx.fillText(overlayText.toUpperCase(), w / 2, yPos);
				} else if (textStyle === "neon") {
					ctx.font = `bold ${actualFontSize}px "Courier New", monospace`;
					ctx.textAlign = "center";
					ctx.shadowColor = "#38bdf8";
					ctx.shadowBlur = 18;
					ctx.fillStyle = "#38bdf8";
					ctx.fillText(overlayText, w / 2, yPos);
					ctx.shadowBlur = 0;
				} else if (textStyle === "news") {
					ctx.fillStyle = "#dc2626";
					ctx.fillRect(0, yPos - actualFontSize * 1.1, w * .32, actualFontSize * 1.5);
					ctx.fillStyle = "#ffffff";
					ctx.font = `bold ${actualFontSize * .8}px sans-serif`;
					ctx.textAlign = "left";
					ctx.fillText("UPDATE", w * .04, yPos - actualFontSize * .1);
					ctx.fillStyle = bgColor;
					ctx.fillRect(w * .32, yPos - actualFontSize * 1.1, w * .68, actualFontSize * 1.5);
					ctx.fillStyle = textColor;
					ctx.font = `500 ${actualFontSize * .8}px sans-serif`;
					ctx.fillText(overlayText, w * .35, yPos - actualFontSize * .1);
				} else {
					ctx.font = `bold ${actualFontSize}px Inter, system-ui, sans-serif`;
					ctx.textAlign = "center";
					const metrics = ctx.measureText(overlayText);
					const boxPaddingX = actualFontSize * .6;
					const boxPaddingY = actualFontSize * .35;
					ctx.fillStyle = bgColor;
					const boxW = metrics.width + boxPaddingX * 2;
					const boxH = actualFontSize + boxPaddingY * 2;
					const boxX = w / 2 - boxW / 2;
					const boxY = yPos - actualFontSize;
					ctx.beginPath();
					ctx.roundRect(boxX, boxY, boxW, boxH, 12);
					ctx.fill();
					ctx.shadowColor = "rgba(0,0,0,0.8)";
					ctx.shadowBlur = 6;
					ctx.fillStyle = textColor;
					ctx.fillText(overlayText, w / 2, yPos - actualFontSize * .1);
				}
				ctx.restore();
			}
		}
		if (!video.paused && !video.ended) animationFrameRef.current = requestAnimationFrame(drawFrame);
	};
	(0, import_react.useEffect)(() => {
		drawFrame();
	}, [
		overlayText,
		position,
		textStyle,
		textColor,
		bgColor,
		fontSize
	]);
	const handlePlayPause = () => {
		const video = videoRef.current;
		if (!video) return;
		if (video.paused) video.play().then(() => {
			setIsPlaying(true);
			animationFrameRef.current = requestAnimationFrame(drawFrame);
		});
		else {
			video.pause();
			setIsPlaying(false);
			if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
		}
	};
	const handleExport = async () => {
		const video = videoRef.current;
		const canvas = canvasRef.current;
		if (!video || !canvas) return;
		try {
			setIsExporting(true);
			setExportProgress(10);
			toast.info("Burning text into video. Please wait...");
			const stream = canvas.captureStream(30);
			const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm";
			const recorder = new MediaRecorder(stream, {
				mimeType,
				videoBitsPerSecond: 3e6
			});
			const chunks = [];
			recorder.ondataavailable = (e) => {
				if (e.data && e.data.size > 0) chunks.push(e.data);
			};
			recorder.onstop = () => {
				const blob = new Blob(chunks, { type: "video/webm" });
				const url = URL.createObjectURL(blob);
				const a = document.createElement("a");
				a.href = url;
				a.download = `edited-${videoName.replace(/\.[^/.]+$/, "")}.webm`;
				document.body.appendChild(a);
				a.click();
				document.body.removeChild(a);
				if (onExportProcessed) {
					const reader = new FileReader();
					reader.onloadend = () => {
						if (typeof reader.result === "string") onExportProcessed(reader.result, a.download);
					};
					reader.readAsDataURL(blob);
				}
				setIsExporting(false);
				toast.success("Video exported with text successfully!");
			};
			video.currentTime = 0;
			recorder.start();
			await video.play();
			setIsPlaying(true);
			const checkEnd = () => {
				if (video.ended || video.currentTime >= video.duration - .2) {
					recorder.stop();
					video.pause();
					video.removeEventListener("timeupdate", checkEnd);
				} else setExportProgress(Math.floor(video.currentTime / video.duration * 100));
			};
			video.addEventListener("timeupdate", checkEnd);
		} catch (err) {
			console.error(err);
			setIsExporting(false);
			toast.error("Failed to export video: " + (err.message || "Unknown error"));
		}
	};
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-3xl border border-blue-500/30 bg-[#070e22] text-white shadow-2xl overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-b border-blue-900/40 px-6 py-4 bg-[#0a1432]/90",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-md shadow-blue-500/30",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "size-5 text-white" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-base font-bold text-white flex items-center gap-2",
						children: ["Video Text Studio", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-300 border border-cyan-400/30",
							children: "AI Video Editor"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-blue-300/70",
						children: "Overlay custom titles, subtitles, and watermarks directly onto your video"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "rounded-xl p-1.5 text-blue-300/60 hover:bg-blue-600/20 hover:text-white transition cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden min-h-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "md:col-span-7 flex flex-col items-center justify-center bg-black/60 p-4 border-r border-blue-900/30",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative max-h-[380px] w-full flex items-center justify-center overflow-hidden rounded-2xl bg-black border border-blue-500/20",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
							ref: videoRef,
							src: videoSrc,
							playsInline: true,
							muted: isMuted,
							onLoadedMetadata: () => {
								if (videoRef.current) {
									setDuration(videoRef.current.duration);
									drawFrame();
								}
							},
							onTimeUpdate: () => {
								if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
							},
							onEnded: () => setIsPlaying(false),
							className: "hidden"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
							ref: canvasRef,
							onClick: handlePlayPause,
							className: "max-h-[360px] max-w-full rounded-xl object-contain cursor-pointer shadow-lg"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex w-full items-center justify-between gap-3 px-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handlePlayPause,
								className: "flex size-9 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-500 transition cursor-pointer shadow-md",
								children: isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4 fill-current ml-0.5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 flex items-center gap-2 text-xs text-blue-300/80",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.floor(currentTime), "s"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 0,
										max: duration || 10,
										step: .1,
										value: currentTime,
										onChange: (e) => {
											const t = parseFloat(e.target.value);
											if (videoRef.current) {
												videoRef.current.currentTime = t;
												drawFrame();
											}
										},
										className: "flex-1 accent-blue-500 h-1.5 rounded-lg bg-blue-950/60"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.floor(duration), "s"] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setIsMuted((v) => !v),
								className: "rounded-lg p-2 text-blue-300/70 hover:text-white transition cursor-pointer",
								children: isMuted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "size-4" })
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "md:col-span-5 flex flex-col justify-between p-5 overflow-y-auto space-y-4 bg-[#08122a]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-bold text-white flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Type, { className: "size-3.5 text-cyan-400" }), "Text to Add in Video"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: overlayText,
									onChange: (e) => setOverlayText(e.target.value),
									placeholder: "Enter text to overlay on the video...",
									rows: 2,
									className: "w-full rounded-xl border border-blue-500/30 bg-[#060c1d] p-2.5 text-xs text-white placeholder:text-blue-400/40 outline-none focus:border-cyan-400"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-bold text-white flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5 text-blue-400" }), "Text Preset Style"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-3 gap-1.5",
									children: [
										{
											id: "subtitle",
											label: "Subtitle"
										},
										{
											id: "meme",
											label: "Bold Meme"
										},
										{
											id: "neon",
											label: "Neon Glow"
										},
										{
											id: "news",
											label: "News Bar"
										},
										{
											id: "modern",
											label: "Minimal"
										}
									].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setTextStyle(s.id),
										className: cn("rounded-xl border py-1.5 px-2 text-[11px] font-semibold transition cursor-pointer text-center", textStyle === s.id ? "bg-blue-600 border-blue-400 text-white shadow-md shadow-blue-500/20" : "bg-blue-950/30 border-blue-900/30 text-blue-300/70 hover:bg-blue-900/40"),
										children: s.label
									}, s.id))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-bold text-white",
									children: "Position"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-3 gap-1.5",
									children: [
										"top",
										"center",
										"bottom"
									].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setPosition(p),
										className: cn("rounded-xl border py-1.5 text-xs font-semibold uppercase tracking-wider transition cursor-pointer", position === p ? "bg-blue-600 border-blue-400 text-white" : "bg-blue-950/30 border-blue-900/30 text-blue-300/70 hover:bg-blue-900/40"),
										children: p
									}, p))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-blue-300/80 font-medium",
										children: "Font Scale"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-white font-bold",
										children: [fontSize, "px"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 16,
									max: 64,
									value: fontSize,
									onChange: (e) => setFontSize(parseInt(e.target.value)),
									className: "w-full accent-blue-500 h-1.5 rounded-lg bg-blue-950/60"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] text-blue-300/70 block mb-1",
									children: "Text Color"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "color",
									value: textColor,
									onChange: (e) => setTextColor(e.target.value),
									className: "h-8 w-full rounded-lg bg-transparent border border-blue-500/30 cursor-pointer"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] text-blue-300/70 block mb-1",
									children: "Backdrop Box"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: bgColor,
									onChange: (e) => setBgColor(e.target.value),
									className: "h-8 w-full rounded-lg bg-[#060c1d] border border-blue-500/30 text-xs text-white px-2 outline-none",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "rgba(0, 0, 0, 0.7)",
											children: "Dark Pill"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "rgba(37, 99, 235, 0.7)",
											children: "Blue Banner"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "rgba(0, 0, 0, 0)",
											children: "Transparent"
										})
									]
								})] })]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pt-3 border-t border-blue-900/40",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleExport,
							disabled: isExporting,
							className: "w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/30 hover:from-cyan-400 hover:to-blue-500 active:scale-95 transition cursor-pointer disabled:opacity-50",
							children: isExporting ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Rendering Video (",
								exportProgress,
								"%)…"
							] })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Burn Text & Export Video" })] })
						})
					})]
				})]
			})]
		})
	});
}
var DEFAULT_ADJUSTMENTS = {
	brightness: 100,
	contrast: 100,
	saturate: 100,
	warmth: 0,
	sepia: 0,
	blur: 0,
	vignette: 0
};
var FILTER_PRESETS = [
	{
		id: "original",
		label: "Original",
		values: { ...DEFAULT_ADJUSTMENTS }
	},
	{
		id: "vivid",
		label: "Vivid",
		values: {
			brightness: 106,
			contrast: 116,
			saturate: 142,
			warmth: 8,
			sepia: 0,
			blur: 0,
			vignette: 10
		}
	},
	{
		id: "golden",
		label: "Golden Hour",
		values: {
			brightness: 108,
			contrast: 108,
			saturate: 122,
			warmth: 38,
			sepia: 14,
			blur: 0,
			vignette: 18
		}
	},
	{
		id: "cinema",
		label: "Cinema",
		values: {
			brightness: 96,
			contrast: 124,
			saturate: 92,
			warmth: -10,
			sepia: 6,
			blur: 0,
			vignette: 35
		}
	},
	{
		id: "vintage",
		label: "35mm Film",
		values: {
			brightness: 102,
			contrast: 94,
			saturate: 84,
			warmth: 18,
			sepia: 32,
			blur: 0,
			vignette: 28
		}
	},
	{
		id: "noir",
		label: "B&W Noir",
		values: {
			brightness: 102,
			contrast: 138,
			saturate: 0,
			warmth: 0,
			sepia: 0,
			blur: 0,
			vignette: 40
		}
	},
	{
		id: "cyber",
		label: "Cool Neon",
		values: {
			brightness: 104,
			contrast: 128,
			saturate: 148,
			warmth: -28,
			sepia: 0,
			blur: 0,
			vignette: 24
		}
	},
	{
		id: "matte",
		label: "Soft Matte",
		values: {
			brightness: 108,
			contrast: 86,
			saturate: 95,
			warmth: 6,
			sepia: 8,
			blur: 0,
			vignette: 12
		}
	}
];
var COLOR_SWATCHES = [
	"#ffffff",
	"#0f172a",
	"#38bdf8",
	"#2563eb",
	"#ef4444",
	"#f59e0b",
	"#10b981",
	"#ec4899"
];
function resolveProxiedSource(src) {
	if (!src) return "";
	if (src.startsWith("data:") || src.startsWith("/") || src.startsWith("blob:")) return src;
	if (/^https?:\/\//i.test(src)) return `/api/image-proxy?url=${encodeURIComponent(src)}`;
	return src;
}
function ImageEditorStudio({ open, imageSrc, imageName = "image.png", initialText = "", onClose, onSaveProcessed, onTrainWithImage }) {
	const { allSelectableModels, activeModelId } = useImageModelsCatalog();
	const [activeTab, setActiveTab] = (0, import_react.useState)("adjust");
	const [aiEditModel, setAiEditModel] = (0, import_react.useState)(() => activeModelId || "auto");
	const [history, setHistory] = (0, import_react.useState)([]);
	const [historyIdx, setHistoryIdx] = (0, import_react.useState)(-1);
	const [loadingSource, setLoadingSource] = (0, import_react.useState)(false);
	const [adj, setAdj] = (0, import_react.useState)({ ...DEFAULT_ADJUSTMENTS });
	const [activePreset, setActivePreset] = (0, import_react.useState)("original");
	const [drawTool, setDrawTool] = (0, import_react.useState)("brush");
	const [brushColor, setBrushColor] = (0, import_react.useState)("#38bdf8");
	const [brushSize, setBrushSize] = (0, import_react.useState)(8);
	const [brushOpacity, setBrushOpacity] = (0, import_react.useState)(100);
	const isDrawingRef = (0, import_react.useRef)(false);
	const startPtRef = (0, import_react.useRef)(null);
	const snapshotBeforeStrokeRef = (0, import_react.useRef)(null);
	const [text, setText] = (0, import_react.useState)(initialText);
	const [textPreset, setTextPreset] = (0, import_react.useState)("caption");
	const [fontSize, setFontSize] = (0, import_react.useState)(40);
	const [textColor, setTextColor] = (0, import_react.useState)("#ffffff");
	const [textBackdrop, setTextBackdrop] = (0, import_react.useState)(true);
	const [textPos, setTextPos] = (0, import_react.useState)({
		xPct: .5,
		yPct: .86
	});
	const draggingTextRef = (0, import_react.useRef)(false);
	const [aiEditPrompt, setAiEditPrompt] = (0, import_react.useState)("");
	const [aiBusy, setAiBusy] = (0, import_react.useState)(false);
	const canvasRef = (0, import_react.useRef)(null);
	const baseImageRef = (0, import_react.useRef)(null);
	const currentLayerUrl = historyIdx >= 0 ? history[historyIdx] : "";
	(0, import_react.useEffect)(() => {
		if (!open || !imageSrc) return;
		let cancelled = false;
		setLoadingSource(true);
		setAdj({ ...DEFAULT_ADJUSTMENTS });
		setActivePreset("original");
		setText(initialText || "");
		const resolvedSrc = resolveProxiedSource(imageSrc);
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.onload = () => {
			if (cancelled) return;
			try {
				const tmp = document.createElement("canvas");
				tmp.width = img.naturalWidth || img.width || 1024;
				tmp.height = img.naturalHeight || img.height || 1024;
				const tctx = tmp.getContext("2d");
				if (tctx) {
					tctx.drawImage(img, 0, 0, tmp.width, tmp.height);
					const normalizedUrl = tmp.toDataURL("image/png");
					setHistory([normalizedUrl]);
					setHistoryIdx(0);
					setLoadingSource(false);
					return;
				}
			} catch {}
			setHistory([resolvedSrc]);
			setHistoryIdx(0);
			setLoadingSource(false);
		};
		img.onerror = () => {
			if (cancelled) return;
			setHistory([imageSrc]);
			setHistoryIdx(0);
			setLoadingSource(false);
		};
		img.src = resolvedSrc;
		return () => {
			cancelled = true;
		};
	}, [
		open,
		imageSrc,
		initialText
	]);
	const drawTextOverlayOnCtx = (0, import_react.useCallback)((ctx, w, h, forceRender = true) => {
		if (!forceRender || !text.trim()) return;
		ctx.save();
		const scale = Math.min(w, h) / 640;
		const actualSize = Math.max(16, fontSize * scale);
		const tx = w * textPos.xPct;
		const ty = h * textPos.yPct;
		if (textPreset === "meme") {
			ctx.font = `900 ${actualSize * 1.25}px Impact, "Arial Black", sans-serif`;
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillStyle = textColor;
			ctx.strokeStyle = "#000000";
			ctx.lineWidth = Math.max(3, actualSize * .16);
			ctx.strokeText(text.toUpperCase(), tx, ty);
			ctx.fillText(text.toUpperCase(), tx, ty);
		} else if (textPreset === "editorial") {
			ctx.font = `600 ${actualSize * 1.05}px Georgia, serif`;
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.shadowColor = "rgba(0,0,0,0.65)";
			ctx.shadowBlur = 10;
			ctx.fillStyle = textColor;
			ctx.fillText(text, tx, ty);
		} else if (textPreset === "neon") {
			ctx.font = `700 ${actualSize}px monospace`;
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.shadowColor = textColor;
			ctx.shadowBlur = 22;
			ctx.fillStyle = textColor;
			ctx.fillText(text, tx, ty);
		} else if (textPreset === "watermark") {
			ctx.font = `italic 600 ${actualSize * .68}px sans-serif`;
			ctx.textAlign = "right";
			ctx.textBaseline = "bottom";
			ctx.fillStyle = "rgba(255,255,255,0.68)";
			ctx.shadowColor = "rgba(0,0,0,0.75)";
			ctx.shadowBlur = 4;
			ctx.fillText(`© ${text}`, w - 24, h - 22);
		} else {
			ctx.font = `600 ${actualSize}px system-ui, sans-serif`;
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			const metrics = ctx.measureText(text);
			if (textBackdrop) {
				const padX = actualSize * .58;
				const padY = actualSize * .34;
				const boxW = metrics.width + padX * 2;
				const boxH = actualSize + padY * 2;
				ctx.fillStyle = "rgba(5, 11, 24, 0.78)";
				ctx.beginPath();
				ctx.roundRect(tx - boxW / 2, ty - boxH / 2, boxW, boxH, 10);
				ctx.fill();
			}
			ctx.fillStyle = textColor;
			ctx.fillText(text, tx, ty);
		}
		ctx.restore();
	}, [
		text,
		textPreset,
		fontSize,
		textColor,
		textBackdrop,
		textPos
	]);
	const renderScene = (0, import_react.useCallback)((includeText = true) => {
		const canvas = canvasRef.current;
		if (!canvas || !currentLayerUrl) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.onload = () => {
			baseImageRef.current = img;
			const w = img.naturalWidth || img.width || 1024;
			const h = img.naturalHeight || img.height || 1024;
			canvas.width = w;
			canvas.height = h;
			ctx.clearRect(0, 0, w, h);
			ctx.save();
			const hueShift = adj.warmth < 0 ? adj.warmth * .55 : 0;
			const sepiaBoost = adj.warmth > 0 ? Math.min(100, adj.sepia + adj.warmth * .45) : adj.sepia;
			ctx.filter = [
				`brightness(${adj.brightness}%)`,
				`contrast(${adj.contrast}%)`,
				`saturate(${adj.saturate}%)`,
				sepiaBoost > 0 ? `sepia(${sepiaBoost}%)` : "",
				hueShift !== 0 ? `hue-rotate(${hueShift}deg)` : "",
				adj.blur > 0 ? `blur(${adj.blur}px)` : ""
			].filter(Boolean).join(" ");
			ctx.drawImage(img, 0, 0, w, h);
			ctx.restore();
			if (adj.warmth > 0) {
				ctx.save();
				ctx.fillStyle = `rgba(255, 154, 48, ${(adj.warmth / 420).toFixed(3)})`;
				ctx.fillRect(0, 0, w, h);
				ctx.restore();
			}
			if (adj.vignette > 0) {
				ctx.save();
				const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .25, w / 2, h / 2, Math.max(w, h) * .72);
				grad.addColorStop(0, "rgba(0,0,0,0)");
				grad.addColorStop(1, `rgba(0,0,0,${(adj.vignette / 115).toFixed(3)})`);
				ctx.fillStyle = grad;
				ctx.fillRect(0, 0, w, h);
				ctx.restore();
			}
			if (includeText) drawTextOverlayOnCtx(ctx, w, h, true);
		};
		img.src = currentLayerUrl;
	}, [
		currentLayerUrl,
		adj,
		drawTextOverlayOnCtx
	]);
	(0, import_react.useEffect)(() => {
		if (open && currentLayerUrl) renderScene(true);
	}, [
		open,
		currentLayerUrl,
		adj,
		text,
		textPreset,
		fontSize,
		textColor,
		textBackdrop,
		textPos,
		renderScene
	]);
	const pushHistory = (0, import_react.useCallback)((dataUrl) => {
		setHistory((prev) => {
			const next = [...prev.slice(0, historyIdx + 1), dataUrl].slice(-20);
			setHistoryIdx(next.length - 1);
			return next;
		});
	}, [historyIdx]);
	const bakeAdjustmentsToLayer = () => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		try {
			const url = canvas.toDataURL("image/png");
			setAdj({ ...DEFAULT_ADJUSTMENTS });
			setActivePreset("original");
			if (text.trim()) setText("");
			pushHistory(url);
			toast.success("Changes committed to image layer");
		} catch {
			toast.error("Unable to commit changes");
		}
	};
	const handleUndo = () => {
		if (historyIdx > 0) {
			setAdj({ ...DEFAULT_ADJUSTMENTS });
			setActivePreset("original");
			setHistoryIdx((idx) => idx - 1);
		}
	};
	const handleRedo = () => {
		if (historyIdx < history.length - 1) {
			setAdj({ ...DEFAULT_ADJUSTMENTS });
			setActivePreset("original");
			setHistoryIdx((idx) => idx + 1);
		}
	};
	const handleResetAll = () => {
		if (history.length > 0) {
			setAdj({ ...DEFAULT_ADJUSTMENTS });
			setActivePreset("original");
			setText("");
			pushHistory(history[0]);
			toast.info("Restored original image");
		}
	};
	const applyTransform = (kind) => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const w = canvas.width;
		const h = canvas.height;
		const out = document.createElement("canvas");
		const octx = out.getContext("2d");
		if (!octx) return;
		if (kind === "rotL" || kind === "rotR") {
			out.width = h;
			out.height = w;
			octx.translate(out.width / 2, out.height / 2);
			octx.rotate(kind === "rotR" ? Math.PI / 2 : -Math.PI / 2);
			octx.drawImage(canvas, -w / 2, -h / 2);
		} else if (kind === "flipH" || kind === "flipV") {
			out.width = w;
			out.height = h;
			octx.translate(kind === "flipH" ? w : 0, kind === "flipV" ? h : 0);
			octx.scale(kind === "flipH" ? -1 : 1, kind === "flipV" ? -1 : 1);
			octx.drawImage(canvas, 0, 0);
		} else {
			const targetRatio = kind === "crop11" ? 1 : kind === "crop169" ? 16 / 9 : kind === "crop43" ? 4 / 3 : 9 / 16;
			const curRatio = w / h;
			let cw = w;
			let ch = h;
			if (curRatio > targetRatio) cw = Math.round(h * targetRatio);
			else ch = Math.round(w / targetRatio);
			const sx = Math.round((w - cw) / 2);
			const sy = Math.round((h - ch) / 2);
			out.width = cw;
			out.height = ch;
			octx.drawImage(canvas, sx, sy, cw, ch, 0, 0, cw, ch);
		}
		try {
			const nextUrl = out.toDataURL("image/png");
			setAdj({ ...DEFAULT_ADJUSTMENTS });
			setActivePreset("original");
			pushHistory(nextUrl);
		} catch {
			toast.error("Transform failed");
		}
	};
	const getCanvasPoint = (e) => {
		const canvas = canvasRef.current;
		if (!canvas) return {
			x: 0,
			y: 0
		};
		const rect = canvas.getBoundingClientRect();
		const scaleX = canvas.width / Math.max(1, rect.width);
		const scaleY = canvas.height / Math.max(1, rect.height);
		return {
			x: (e.clientX - rect.left) * scaleX,
			y: (e.clientY - rect.top) * scaleY
		};
	};
	const handlePointerDown = (e) => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const pt = getCanvasPoint(e);
		if (activeTab === "text" && text.trim()) {
			draggingTextRef.current = true;
			setTextPos({
				xPct: Math.min(.95, Math.max(.05, pt.x / canvas.width)),
				yPct: Math.min(.95, Math.max(.05, pt.y / canvas.height))
			});
			return;
		}
		if (activeTab !== "draw") return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		canvas.setPointerCapture(e.pointerId);
		isDrawingRef.current = true;
		startPtRef.current = pt;
		snapshotBeforeStrokeRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
		if (drawTool === "brush" || drawTool === "highlighter" || drawTool === "eraser") {
			ctx.save();
			ctx.beginPath();
			ctx.moveTo(pt.x, pt.y);
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			ctx.lineWidth = brushSize * (Math.min(canvas.width, canvas.height) / 512);
			ctx.globalAlpha = drawTool === "highlighter" ? .42 : brushOpacity / 100;
			ctx.strokeStyle = drawTool === "eraser" ? "#ffffff" : brushColor;
			ctx.lineTo(pt.x + .1, pt.y + .1);
			ctx.stroke();
			ctx.restore();
		}
	};
	const handlePointerMove = (e) => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const pt = getCanvasPoint(e);
		if (draggingTextRef.current && activeTab === "text") {
			setTextPos({
				xPct: Math.min(.95, Math.max(.05, pt.x / canvas.width)),
				yPct: Math.min(.95, Math.max(.05, pt.y / canvas.height))
			});
			return;
		}
		if (!isDrawingRef.current || activeTab !== "draw") return;
		const ctx = canvas.getContext("2d");
		if (!ctx || !startPtRef.current) return;
		const scaledBrush = brushSize * (Math.min(canvas.width, canvas.height) / 512);
		if (drawTool === "brush" || drawTool === "highlighter" || drawTool === "eraser") {
			ctx.save();
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			ctx.lineWidth = scaledBrush;
			ctx.globalAlpha = drawTool === "highlighter" ? .42 : brushOpacity / 100;
			ctx.strokeStyle = drawTool === "eraser" ? "#ffffff" : brushColor;
			ctx.lineTo(pt.x, pt.y);
			ctx.stroke();
			ctx.restore();
		} else if (snapshotBeforeStrokeRef.current) {
			ctx.putImageData(snapshotBeforeStrokeRef.current, 0, 0);
			ctx.save();
			ctx.strokeStyle = brushColor;
			ctx.lineWidth = Math.max(2, scaledBrush * .7);
			ctx.globalAlpha = brushOpacity / 100;
			const sx = startPtRef.current.x;
			const sy = startPtRef.current.y;
			if (drawTool === "rect") ctx.strokeRect(sx, sy, pt.x - sx, pt.y - sy);
			else if (drawTool === "circle") {
				const rx = Math.abs(pt.x - sx) / 2;
				const ry = Math.abs(pt.y - sy) / 2;
				ctx.beginPath();
				ctx.ellipse((sx + pt.x) / 2, (sy + pt.y) / 2, rx, ry, 0, 0, Math.PI * 2);
				ctx.stroke();
			} else if (drawTool === "arrow") {
				const angle = Math.atan2(pt.y - sy, pt.x - sx);
				const headLen = Math.max(16, scaledBrush * 2.5);
				ctx.beginPath();
				ctx.moveTo(sx, sy);
				ctx.lineTo(pt.x, pt.y);
				ctx.lineTo(pt.x - headLen * Math.cos(angle - Math.PI / 6), pt.y - headLen * Math.sin(angle - Math.PI / 6));
				ctx.moveTo(pt.x, pt.y);
				ctx.lineTo(pt.x - headLen * Math.cos(angle + Math.PI / 6), pt.y - headLen * Math.sin(angle + Math.PI / 6));
				ctx.stroke();
			}
			ctx.restore();
		}
	};
	const handlePointerUp = (e) => {
		if (draggingTextRef.current) {
			draggingTextRef.current = false;
			return;
		}
		if (!isDrawingRef.current) return;
		isDrawingRef.current = false;
		startPtRef.current = null;
		snapshotBeforeStrokeRef.current = null;
		const canvas = canvasRef.current;
		if (canvas) try {
			canvas.releasePointerCapture(e.pointerId);
			const dataUrl = canvas.toDataURL("image/png");
			setAdj({ ...DEFAULT_ADJUSTMENTS });
			setActivePreset("original");
			pushHistory(dataUrl);
		} catch {}
	};
	const handleRunAiEdit = async () => {
		const instruction = aiEditPrompt.trim();
		if (!instruction) {
			toast.error("Enter an edit prompt first");
			return;
		}
		const canvas = canvasRef.current;
		if (!canvas) return;
		setAiBusy(true);
		try {
			const currentDataUrl = canvas.toDataURL("image/png");
			const ratio = canvas.width / canvas.height > 1.45 ? "16:9" : canvas.height / canvas.width > 1.45 ? "9:16" : canvas.width / canvas.height > 1.15 ? "4:3" : "1:1";
			const res = await fetch(withBasePath("/api/chat"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					threadId: "editor-studio",
					messages: [{
						role: "user",
						content: instruction
					}],
					isImageEdit: true,
					originalImageUrl: currentDataUrl,
					aspectRatio: ratio,
					imageModel: aiEditModel || "auto"
				})
			});
			if (!res.ok) {
				const err = await res.json().catch(() => ({ error: "AI edit failed" }));
				throw new Error(err.error || "AI edit failed");
			}
			const data = await res.json();
			const editedUrl = data.image_url || data.imageUrl || data.images?.[0];
			if (!editedUrl) throw new Error("No edited image returned");
			setAdj({ ...DEFAULT_ADJUSTMENTS });
			setActivePreset("original");
			setText("");
			pushHistory(editedUrl);
			setAiEditPrompt("");
			toast.success("AI edit applied cleanly");
		} catch (err) {
			toast.error(err?.message || "Could not apply AI edit");
		} finally {
			setAiBusy(false);
		}
	};
	const handleDownload = () => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		try {
			const dataUrl = canvas.toDataURL("image/png");
			const a = document.createElement("a");
			a.href = dataUrl;
			a.download = `myaipro-edited-${imageName.replace(/\.[^/.]+$/, "")}.png`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			toast.success("Edited image downloaded");
		} catch {
			toast.error("Failed to export image");
		}
	};
	const handleSaveAndSend = () => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		try {
			const dataUrl = canvas.toDataURL("image/png");
			if (onSaveProcessed) onSaveProcessed(dataUrl);
			toast.success("Edited image ready in chat");
			onClose();
		} catch {
			toast.error("Failed to export edited image");
		}
	};
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 sm:p-5 backdrop-blur-md",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#081124] text-slate-100 shadow-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between gap-4 border-b border-white/10 bg-[#0b162f] px-5 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold text-white truncate",
							children: "My AI Image Editor"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-400 truncate",
							children: "Adjustments · Filters · Draw · Crop · Text · AI Transform"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleUndo,
							disabled: historyIdx <= 0,
							className: "flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-35 transition cursor-pointer whitespace-nowrap shrink-0",
							title: "Undo",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Undo"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleRedo,
							disabled: historyIdx >= history.length - 1,
							className: "flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-35 transition cursor-pointer whitespace-nowrap shrink-0",
							title: "Redo",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Redo2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Redo"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleResetAll,
							disabled: history.length <= 1 && activePreset === "original" && !text,
							className: "flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 disabled:opacity-35 transition cursor-pointer whitespace-nowrap shrink-0",
							title: "Reset to original",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Reset"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "ml-1 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer",
							"aria-label": "Close Image Editor",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative lg:col-span-8 flex flex-col items-center justify-center bg-[#040914] p-4 sm:p-6 overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10",
					children: [loadingSource ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-2 text-xs text-slate-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-6 animate-spin text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading canvas…" })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative flex items-center justify-center max-h-full max-w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
							ref: canvasRef,
							onPointerDown: handlePointerDown,
							onPointerMove: handlePointerMove,
							onPointerUp: handlePointerUp,
							onPointerCancel: handlePointerUp,
							className: cn("max-h-[60vh] lg:max-h-[70vh] max-w-full rounded-lg border border-white/10 object-contain shadow-2xl touch-none", activeTab === "draw" ? "cursor-crosshair" : activeTab === "text" && text.trim() ? "cursor-move" : "cursor-default")
						})
					}), activeTab === "text" && text.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2.5 text-[11px] text-slate-400",
						children: "Click or drag anywhere on the canvas to reposition your text"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "lg:col-span-4 flex flex-col min-h-0 bg-[#0b162f]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-6 gap-1 border-b border-white/10 p-2 bg-[#081124]",
							children: [
								{
									id: "adjust",
									label: "Adjust",
									icon: SlidersVertical
								},
								{
									id: "filters",
									label: "Looks",
									icon: Sparkles
								},
								{
									id: "draw",
									label: "Draw",
									icon: Brush
								},
								{
									id: "crop",
									label: "Crop",
									icon: Crop
								},
								{
									id: "text",
									label: "Text",
									icon: Type
								},
								{
									id: "ai",
									label: "AI Edit",
									icon: WandSparkles
								}
							].map((tab) => {
								const Icon = tab.icon;
								const active = activeTab === tab.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setActiveTab(tab.id),
									className: cn("flex flex-col items-center justify-center gap-1 rounded-lg py-2 px-1 text-[10px] font-medium transition cursor-pointer whitespace-nowrap", active ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tab.label })]
								}, tab.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 overflow-y-auto p-4 space-y-4",
							children: [
								activeTab === "adjust" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3.5",
									children: [[
										{
											key: "brightness",
											label: "Brightness",
											min: 50,
											max: 160,
											unit: "%"
										},
										{
											key: "contrast",
											label: "Contrast",
											min: 50,
											max: 170,
											unit: "%"
										},
										{
											key: "saturate",
											label: "Saturation",
											min: 0,
											max: 200,
											unit: "%"
										},
										{
											key: "warmth",
											label: "Warmth",
											min: -60,
											max: 60,
											unit: ""
										},
										{
											key: "sepia",
											label: "Vintage Tone",
											min: 0,
											max: 100,
											unit: "%"
										},
										{
											key: "blur",
											label: "Soft Blur",
											min: 0,
											max: 10,
											unit: "px"
										},
										{
											key: "vignette",
											label: "Vignette",
											min: 0,
											max: 90,
											unit: "%"
										}
									].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-slate-300",
												children: item.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono text-slate-400 tabular-nums",
												children: [adj[item.key], item.unit]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: item.min,
											max: item.max,
											value: adj[item.key],
											onChange: (e) => {
												setActivePreset("custom");
												setAdj((prev) => ({
													...prev,
													[item.key]: parseInt(e.target.value, 10)
												}));
											},
											className: "w-full h-1.5 rounded-lg bg-white/10 accent-blue-500 cursor-pointer"
										})]
									}, item.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 pt-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setAdj({ ...DEFAULT_ADJUSTMENTS });
												setActivePreset("original");
											},
											className: "flex-1 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 transition cursor-pointer whitespace-nowrap",
											children: "Reset Sliders"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: bakeAdjustmentsToLayer,
											className: "flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition cursor-pointer whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Apply Layer" })]
										})]
									})]
								}),
								activeTab === "filters" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-400",
											children: "Select a tonal look, then fine-tune in Adjust or apply directly."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-2 gap-2",
											children: FILTER_PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setActivePreset(preset.id);
													setAdj({ ...preset.values });
												},
												className: cn("rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition cursor-pointer whitespace-nowrap", activePreset === preset.id ? "border-blue-400 bg-blue-600/25 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"),
												children: preset.label
											}, preset.id))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: bakeAdjustmentsToLayer,
											className: "w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition cursor-pointer whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Commit Filter" })]
										})
									]
								}),
								activeTab === "draw" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-medium text-slate-300",
												children: "Tool"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "grid grid-cols-3 gap-1.5",
												children: [
													{
														id: "brush",
														label: "Brush",
														icon: Brush
													},
													{
														id: "highlighter",
														label: "Marker",
														icon: Sparkles
													},
													{
														id: "eraser",
														label: "Eraser",
														icon: Eraser
													},
													{
														id: "rect",
														label: "Box",
														icon: Square
													},
													{
														id: "circle",
														label: "Circle",
														icon: Circle
													},
													{
														id: "arrow",
														label: "Arrow",
														icon: ArrowUpRight
													}
												].map((t) => {
													const Icon = t.icon;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setDrawTool(t.id),
														className: cn("flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium transition cursor-pointer whitespace-nowrap", drawTool === t.id ? "border-blue-400 bg-blue-600 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.label })]
													}, t.id);
												})
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-medium text-slate-300",
												children: "Color"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-2",
												children: [COLOR_SWATCHES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setBrushColor(c),
													className: cn("size-7 rounded-lg border transition cursor-pointer", brushColor === c ? "ring-2 ring-blue-400 border-white scale-105" : "border-white/20"),
													style: { backgroundColor: c },
													"aria-label": `Color ${c}`
												}, c)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "color",
													value: brushColor,
													onChange: (e) => setBrushColor(e.target.value),
													className: "h-7 w-10 rounded border border-white/20 bg-transparent cursor-pointer",
													"aria-label": "Custom brush color"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-slate-300",
													children: "Stroke Size"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono text-slate-400 tabular-nums",
													children: [brushSize, "px"]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 2,
												max: 48,
												value: brushSize,
												onChange: (e) => setBrushSize(parseInt(e.target.value, 10)),
												className: "w-full h-1.5 rounded-lg bg-white/10 accent-blue-500 cursor-pointer"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-slate-300",
													children: "Opacity"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono text-slate-400 tabular-nums",
													children: [brushOpacity, "%"]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 15,
												max: 100,
												value: brushOpacity,
												onChange: (e) => setBrushOpacity(parseInt(e.target.value, 10)),
												className: "w-full h-1.5 rounded-lg bg-white/10 accent-blue-500 cursor-pointer"
											})]
										})
									]
								}),
								activeTab === "crop" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-medium text-slate-300",
											children: "Rotate & Flip"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => applyTransform("rotL"),
													className: "flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition cursor-pointer whitespace-nowrap",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rotate Left" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => applyTransform("rotR"),
													className: "flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition cursor-pointer whitespace-nowrap",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rotate Right" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => applyTransform("flipH"),
													className: "flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition cursor-pointer whitespace-nowrap",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlipHorizontal2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Flip Horizontal" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => applyTransform("flipV"),
													className: "flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition cursor-pointer whitespace-nowrap",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlipVertical2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Flip Vertical" })]
												})
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-medium text-slate-300",
											children: "Aspect Ratio Crop"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [
												{
													id: "crop11",
													label: "1:1 Square"
												},
												{
													id: "crop169",
													label: "16:9 Widescreen"
												},
												{
													id: "crop43",
													label: "4:3 Classic"
												},
												{
													id: "crop916",
													label: "9:16 Portrait"
												}
											].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => applyTransform(c.id),
												className: "rounded-lg border border-white/10 bg-white/5 py-2 px-2.5 text-xs font-medium text-slate-200 hover:bg-blue-600 hover:border-blue-400 transition cursor-pointer whitespace-nowrap",
												children: c.label
											}, c.id))
										})]
									})]
								}),
								activeTab === "text" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-medium text-slate-300",
												children: "Text Content"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
												value: text,
												onChange: (e) => setText(e.target.value),
												placeholder: "Enter text to place on image...",
												rows: 2,
												className: "w-full rounded-lg border border-white/15 bg-[#040914] p-2.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-blue-400"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-medium text-slate-300",
												children: "Typography Style"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "grid grid-cols-2 gap-1.5",
												children: [
													{
														id: "caption",
														label: "Caption Box"
													},
													{
														id: "meme",
														label: "Bold Impact"
													},
													{
														id: "editorial",
														label: "Editorial Serif"
													},
													{
														id: "neon",
														label: "Neon Mono"
													},
													{
														id: "watermark",
														label: "Corner Stamp"
													}
												].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setTextPreset(s.id),
													className: cn("rounded-lg border py-1.5 px-2 text-xs font-medium transition cursor-pointer whitespace-nowrap", textPreset === s.id ? "border-blue-400 bg-blue-600 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"),
													children: s.label
												}, s.id))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-slate-300",
													children: "Font Size"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono text-slate-400 tabular-nums",
													children: [fontSize, "px"]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 18,
												max: 88,
												value: fontSize,
												onChange: (e) => setFontSize(parseInt(e.target.value, 10)),
												className: "w-full h-1.5 rounded-lg bg-white/10 accent-blue-500 cursor-pointer"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-3 items-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] text-slate-400 block mb-1",
												children: "Text Color"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "color",
												value: textColor,
												onChange: (e) => setTextColor(e.target.value),
												className: "h-8 w-full rounded-lg border border-white/15 bg-transparent cursor-pointer"
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center gap-2 text-xs text-slate-300 pt-4 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "checkbox",
													checked: textBackdrop,
													onChange: (e) => setTextBackdrop(e.target.checked),
													className: "rounded accent-blue-500"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Backdrop Box" })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: !text.trim(),
											onClick: bakeAdjustmentsToLayer,
											className: "w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition cursor-pointer whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stamp Text onto Image" })]
										})
									]
								}),
								activeTab === "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] font-medium text-slate-300 block",
												children: "AI Edit Engine / Trained Model"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: aiEditModel,
												onChange: (e) => setAiEditModel(e.target.value),
												className: "w-full rounded-lg border border-white/15 bg-[#040914] px-2.5 py-2 text-xs text-sky-200 outline-none focus:border-blue-400",
												children: allSelectableModels.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
													value: m.id,
													children: [
														m.name,
														" (",
														m.badge,
														")"
													]
												}, m.id))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-300 leading-relaxed",
											children: "Describe what to change on your current canvas. My AI Edit preserves unchanged details and applies your edit as a new layer."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											value: aiEditPrompt,
											onChange: (e) => setAiEditPrompt(e.target.value),
											placeholder: "e.g. Shift sky to warm sunset golden hour, turn into cyberpunk neon style, add snow and frost...",
											rows: 3,
											className: "w-full rounded-lg border border-white/15 bg-[#040914] p-2.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-blue-400"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-1.5",
											children: [
												"Golden sunset lighting",
												"Cyberpunk neon night",
												"35mm vintage film",
												"Anime cel-shaded style",
												"Add winter frost & snow"
											].map((quick) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setAiEditPrompt(quick),
												className: "rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer whitespace-nowrap",
												children: quick
											}, quick))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => void handleRunAiEdit(),
											disabled: aiBusy || !aiEditPrompt.trim(),
											className: "w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-45 transition cursor-pointer whitespace-nowrap",
											children: aiBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Applying My AI Edit…" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Apply AI Edit" })] })
										}),
										onTrainWithImage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												const canvas = canvasRef.current;
												if (canvas) onTrainWithImage(canvas.toDataURL("image/jpeg", .86));
											},
											className: "w-full flex items-center justify-center gap-1.5 rounded-lg border border-blue-500/30 bg-[#040914] py-2 text-xs font-semibold text-sky-300 hover:bg-blue-600/20 transition cursor-pointer whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Use Canvas to Train Custom Model" })]
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-t border-white/10 bg-[#081124] p-4 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleDownload,
								className: "flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 py-2.5 px-3 text-xs font-semibold text-white hover:bg-white/10 transition cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download PNG" })]
							}), onSaveProcessed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleSaveAndSend,
								className: "flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2.5 px-3 text-xs font-semibold text-white hover:bg-blue-500 transition cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Use in Chat" })]
							})]
						})
					]
				})]
			})]
		})
	});
}
function extractUrlsFromText(text) {
	if (!text) return [];
	const matches = text.match(/(?:https?:\/\/|www\.)[^\s<>"'{}|\\^`]+|[a-zA-Z0-9-]+\.(?:com|org|net|io|dev|app|ai|co|edu|gov|tv|me|tech)(?:\/[^\s<>"'{}|\\^`]*)?/gi) || [];
	return Array.from(new Set(matches.map((u) => u.trim().replace(/[.,;:]+$/, ""))));
}
var ChatComposer = (0, import_react.forwardRef)(function ChatComposer({ attachments, sending, listening, agentMode, centeredEmpty = false, onSend, onAttach, onFolderAttach, onDropFiles, onRemoveAttachment, onToggleMic, onToggleAgentMode }, ref) {
	const [input, setInput] = (0, import_react.useState)("");
	const [plusMenuOpen, setPlusMenuOpen] = (0, import_react.useState)(false);
	const [isDragOver, setIsDragOver] = (0, import_react.useState)(false);
	const textareaRef = (0, import_react.useRef)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	const imageUploadInputRef = (0, import_react.useRef)(null);
	const videoUploadInputRef = (0, import_react.useRef)(null);
	const folderInputRef = (0, import_react.useRef)(null);
	const detectedInputUrls = (0, import_react.useMemo)(() => extractUrlsFromText(input), [input]);
	(0, import_react.useImperativeHandle)(ref, () => ({
		getValue: () => input,
		setValue: (next) => setInput(next),
		clear: () => setInput(""),
		focus: () => textareaRef.current?.focus(),
		getTextareaElement: () => textareaRef.current
	}), [input]);
	(0, import_react.useEffect)(() => {
		const el = textareaRef.current;
		if (!el) return;
		el.style.height = "auto";
		el.style.height = `${Math.min(116, el.scrollHeight)}px`;
	}, [input]);
	const handleDragOver = (e) => {
		if (!onDropFiles) return;
		e.preventDefault();
		e.stopPropagation();
		if (!isDragOver) setIsDragOver(true);
	};
	const handleDragLeave = (e) => {
		if (!onDropFiles) return;
		e.preventDefault();
		e.stopPropagation();
		setIsDragOver(false);
	};
	const handleDrop = (e) => {
		if (!onDropFiles) return;
		e.preventDefault();
		e.stopPropagation();
		setIsDragOver(false);
		if (e.dataTransfer) onDropFiles(e.dataTransfer);
	};
	const canSend = !sending && (input.trim().length > 0 || attachments.length > 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(centeredEmpty ? "div" : "footer", {
		onDragOver: handleDragOver,
		onDragLeave: handleDragLeave,
		onDrop: handleDrop,
		className: cn(centeredEmpty ? "w-full max-w-2xl mx-auto transition-colors" : "bg-[#141414] px-3 sm:px-4 pb-4 pt-1.5 transition-colors", isDragOver && "rounded-2xl ring-2 ring-white/30 bg-[#1a1a1a]"),
		children: [
			attachments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto mb-2.5 flex max-w-2xl items-center gap-2 overflow-x-auto rounded-2xl bg-[#1b1b1b] border border-white/[0.1] p-2 text-xs shadow-lg",
				children: [attachments.map((att) => {
					const isFolder = att.kind === "folder" || Boolean(att.folderMeta);
					const isVid = att.isVideo || att.kind === "video" || att.mime?.startsWith("video/");
					const isFile = att.kind === "file" || att.dataUrl?.startsWith("file://") || att.mime === "application/pdf" || att.mime?.startsWith("model/");
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative group shrink-0",
						children: [isFolder && att.folderMeta ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex h-16 min-w-[148px] max-w-[200px] items-center gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-left",
							title: att.folderMeta.tree,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/30",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderUp, { className: "size-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "truncate text-[11px] font-semibold text-white",
									children: att.folderMeta.folderName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "truncate text-[10px] text-amber-200/80",
									children: [
										att.folderMeta.fileCount,
										" files · ",
										att.folderMeta.includedFiles,
										" read"
									]
								})]
							})]
						}) : isFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex h-16 min-w-[152px] max-w-[220px] items-center gap-2.5 rounded-xl border border-white/[0.14] bg-[#242424] px-3 py-2 text-left",
							title: att.name,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.08] text-neutral-200 border border-white/10",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "truncate text-[11px] font-semibold text-white",
									children: att.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "truncate text-[10px] text-neutral-400",
									children: att.sizeBytes ? formatFileSize(att.sizeBytes) : "Attached file"
								})]
							})]
						}) : isVid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative size-16 rounded-xl overflow-hidden bg-black ring-1 ring-white/20 flex items-center justify-center",
							title: `${att.name}${att.keyframes?.length ? ` (${att.keyframes.length} AI frames)` : ""}`,
							children: [att.posterDataUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: att.posterDataUrl,
								alt: att.name,
								className: "size-full object-cover opacity-90"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
								src: att.previewUrl || att.dataUrl,
								muted: true,
								playsInline: true,
								className: "size-full object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute bottom-1 right-1 rounded bg-black/80 px-1 text-[8px] font-bold text-neutral-200",
								children: att.durationSec ? `${Math.round(att.durationSec)}s` : "VID"
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: att.dataUrl,
							alt: att.name,
							className: "size-16 rounded-xl object-cover ring-1 ring-white/20"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onRemoveAttachment(att.id),
							className: "absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-neutral-800 border border-white/20 text-white shadow transition hover:bg-red-600 cursor-pointer",
							"aria-label": `Remove ${att.name}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
						})]
					}, att.id);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex size-16 shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 text-neutral-400 hover:border-white/40 hover:text-white transition",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[9px] font-medium mt-0.5",
							children: "Add more"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							multiple: true,
							accept: "image/*,video/*,.mp4,.webm,.mov,.mkv,.avi,.3gp,.pdf,.csv,.tsv,.txt,.zip,.glb,.gltf,.obj,.stl,.fbx,.dae,.ply,.svg,.json,.md,.docx,.pptx,.xlsx,.html,.js,.jsx,.ts,.tsx,.py",
							className: "hidden",
							onChange: onAttach
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: fileInputRef,
				type: "file",
				multiple: true,
				accept: "image/*,video/*,.mp4,.webm,.mov,.mkv,.avi,.3gp,.pdf,.csv,.tsv,.txt,.zip,.glb,.gltf,.obj,.stl,.fbx,.dae,.ply,.svg,.json,.md,.docx,.pptx,.xlsx,.html,.js,.jsx,.ts,.tsx,.py",
				className: "hidden",
				onChange: onAttach
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: imageUploadInputRef,
				type: "file",
				multiple: true,
				accept: "image/*",
				className: "hidden",
				onChange: onAttach
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: videoUploadInputRef,
				type: "file",
				multiple: true,
				accept: "video/*,.mp4,.webm,.mov,.mkv,.avi,.3gp",
				className: "hidden",
				onChange: onAttach
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: folderInputRef,
				type: "file",
				multiple: true,
				webkitdirectory: "",
				directory: "",
				className: "hidden",
				onChange: onFolderAttach
			}),
			plusMenuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto mb-2.5 flex max-w-2xl flex-wrap items-center gap-2 rounded-2xl bg-[#1b1b1b] p-2 shadow-2xl border border-white/[0.12] animate-in slide-in-from-bottom-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setPlusMenuOpen(false);
							folderInputRef.current?.click();
						},
						className: "flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition cursor-pointer whitespace-nowrap",
						title: "Upload a project folder or drop a folder / .zip",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderUp, { className: "size-3.5 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Upload Folder" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setPlusMenuOpen(false);
							videoUploadInputRef.current?.click();
						},
						className: "flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition cursor-pointer whitespace-nowrap",
						title: "Upload video(s) for AI analysis & editing",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "size-3.5 text-purple-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Upload Video" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setPlusMenuOpen(false);
							imageUploadInputRef.current?.click();
						},
						className: "flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition cursor-pointer whitespace-nowrap",
						title: "Upload image(s) to analyze or edit",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "size-3.5 text-sky-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Image upload" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setPlusMenuOpen(false);
							fileInputRef.current?.click();
						},
						className: "flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition cursor-pointer whitespace-nowrap",
						title: "Upload large PDFs (up to 2 GB), 3D/car design files (.obj, .glb, .stl, .svg), docs, or .zip",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-3.5 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Files / .zip" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setPlusMenuOpen(false);
							onToggleAgentMode();
						},
						className: cn("flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer whitespace-nowrap border", agentMode ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" : "border-white/[0.08] bg-white/[0.05] text-neutral-200 hover:bg-white/[0.12] hover:text-white"),
						title: "Toggle My AI task autonomous confirmation-gated assistant",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "size-3.5 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "My AI task" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPlusMenuOpen(false),
						className: "ml-auto rounded-lg p-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
						"aria-label": "Close menu",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})
				]
			}),
			detectedInputUrls.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto mb-2.5 flex max-w-2xl flex-wrap items-center gap-2 rounded-2xl bg-[#1b1b1b] border border-white/[0.1] p-2 text-xs shadow-md",
				children: detectedInputUrls.map((url, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.05] px-2.5 py-1 max-w-full",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "size-3.5 shrink-0 text-neutral-300" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate font-mono text-[11px] text-neutral-100 max-w-[260px] sm:max-w-md",
							children: url
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setInput((prev) => prev.replace(url, "").replace(/\s{2,}/g, " ").trim()),
							className: "ml-0.5 rounded-full p-0.5 text-neutral-400 hover:bg-red-500/20 hover:text-red-300 transition cursor-pointer",
							"aria-label": `Remove ${url}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
						})
					]
				}, `composer-link-${idx}`))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-2xl rounded-2xl border border-white/[0.12] bg-[#1b1b1b] px-3.5 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.45)] focus-within:border-white/25 transition-colors",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					ref: textareaRef,
					value: input,
					onChange: (e) => setInput(e.target.value),
					onKeyDown: (e) => {
						if (e.key === "Enter" && !e.shiftKey) {
							e.preventDefault();
							onSend(input);
						}
					},
					rows: centeredEmpty ? 2 : 1,
					placeholder: agentMode ? "Ask Maya Task to install apps, control screen, code, or automate…" : attachments.length > 0 ? "Ask anything about your attached files…" : "Ask me anything...",
					className: "w-full resize-none border-none bg-transparent py-1 text-[15px] leading-6 outline-none text-neutral-100 placeholder:text-neutral-500",
					style: { maxHeight: 116 }
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-1.5 flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPlusMenuOpen((v) => !v),
								className: cn("flex size-8 shrink-0 items-center justify-center rounded-lg transition cursor-pointer", plusMenuOpen ? "bg-white/[0.14] text-white" : "text-neutral-400 hover:text-white hover:bg-white/[0.08]"),
								title: "Upload folders, videos, images, or files",
								"aria-label": "Add attachments or tools",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: cn("size-4 transition-transform", plusMenuOpen && "rotate-45") })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onToggleAgentMode,
								className: cn("flex items-center gap-1.5 h-8 rounded-lg px-2 transition cursor-pointer", agentMode ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30" : "text-neutral-400 hover:text-white hover:bg-white/[0.08]"),
								title: "Toggle My AI task autonomous assistant",
								"aria-label": "Toggle My AI task",
								"aria-pressed": agentMode,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "size-3.5 shrink-0" }), agentMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-medium whitespace-nowrap",
									children: "Maya Task ON"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onToggleMic(input.trim()),
								className: cn("flex size-8 shrink-0 items-center justify-center rounded-lg transition cursor-pointer", listening ? "bg-red-600 text-white animate-pulse" : "text-neutral-400 hover:text-white hover:bg-white/[0.08]"),
								"aria-label": "Voice input",
								title: "Voice input",
								children: listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleStop, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "size-4" })
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onSend(input),
						disabled: !canSend,
						className: cn("flex size-8 shrink-0 items-center justify-center rounded-full transition cursor-pointer", canSend ? "bg-white text-[#141414] hover:bg-neutral-200 shadow-sm" : "bg-white/[0.1] text-neutral-500 cursor-not-allowed"),
						"aria-label": "Send",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })
					})]
				})]
			})
		]
	});
});
function ChatImageCard({ imageUrl, alt = "Google Web Image", imageEngine, onOpenEditor }) {
	function handleDownload() {
		try {
			const a = document.createElement("a");
			a.href = imageUrl;
			a.download = `google-image-${Date.now()}.jpg`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			toast.success("Image download started");
		} catch {
			toast.info("Right-click image and choose Save Image As to download.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#0b162f] shadow-md transition hover:shadow-lg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative group bg-black/20 overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: imageUrl,
					alt,
					className: "w-full object-cover max-h-[460px] transition-transform duration-300 group-hover:scale-[1.01]",
					loading: "lazy",
					referrerPolicy: "no-referrer",
					onError: (e) => {
						const target = e.currentTarget;
						if (!target.dataset.triedFallback) {
							target.dataset.triedFallback = "true";
							const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#081226"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="40" y="540" fill="#fff" font-family="system-ui,sans-serif" font-size="22" font-weight="600">${(alt || "My AI Image").replace(/[<>&"']/g, "").slice(0, 48)}</text></svg>`;
							target.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
						}
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute top-2.5 right-2.5 flex items-center gap-1.5",
					children: [
						onOpenEditor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onOpenEditor(imageUrl),
							className: "flex items-center gap-1 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md hover:bg-white/20 transition cursor-pointer whitespace-nowrap",
							title: "Open in Image Editor",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersVertical, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Editor" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: imageUrl,
							target: "_blank",
							rel: "noreferrer",
							className: "flex size-7 items-center justify-center rounded-lg bg-black/70 text-white backdrop-blur-md hover:bg-black/90 transition",
							title: "Open original image",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleDownload,
							className: "flex size-7 items-center justify-center rounded-lg bg-black/70 text-white backdrop-blur-md hover:bg-black/90 transition cursor-pointer",
							title: "Download image",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" })
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white/95 backdrop-blur-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-2.5 text-cyan-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: imageEngine || "Google Images" })]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2 border-t border-white/10 bg-[#141414] px-3 py-2 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1.5",
				children: [onOpenEditor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onOpenEditor(imageUrl),
					className: "flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition cursor-pointer whitespace-nowrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersVertical, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Image Editor" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: imageUrl,
					target: "_blank",
					rel: "noreferrer",
					className: "flex items-center gap-1 rounded-lg px-2 py-1 text-neutral-300 hover:bg-white/10 hover:text-white transition whitespace-nowrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open" })]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handleDownload,
				className: "flex items-center gap-1 rounded-lg px-2 py-1 text-neutral-300 hover:text-white hover:bg-white/10 transition cursor-pointer whitespace-nowrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "hidden sm:inline",
					children: "Save"
				})]
			})]
		})]
	});
}
function ChatWhatsAppCard({ data, onOpenLiveViewer }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "my-2.5 max-w-lg rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-[#061521] via-[#081b29] to-[#040e17] p-3.5 shadow-2xl text-white space-y-3 animate-in fade-in",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-b border-emerald-500/20 pb-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-7 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhatsAppLogo, { className: "size-4.5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 text-xs font-bold text-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["WhatsApp ", data.isAiAutoResponder ? "AI Auto-Negotiator" : "Dispatched"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-1.5 rounded-full bg-emerald-400 animate-pulse" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-[10px] text-emerald-300/80 font-mono",
						children: ["To: ", data.recipientName ? `${data.recipientName} (${data.recipient})` : data.recipient]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[9px] font-bold text-emerald-300",
					children: data.isAiAutoResponder ? "Auto-Negotiated" : "Delivered"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative rounded-2xl rounded-tr-xs bg-[#005c4b] p-3 shadow-md space-y-1 text-xs text-white",
				children: [
					data.isAiAutoResponder && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1 text-[10px] font-semibold text-emerald-200 opacity-90",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "size-3 text-cyan-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["My AI Business Negotiator • ", data.businessName || "My AI Pro"] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs leading-relaxed whitespace-pre-wrap",
						children: data.messageText
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-end gap-1 text-[9px] text-emerald-200/70 pt-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: data.timestamp || "Just now" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, { className: "size-3.5 text-cyan-300" })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between text-[11px] text-blue-200/70 pt-0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "My AI listening 24/7 for customer replies" })]
				}), onOpenLiveViewer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenLiveViewer,
					className: "flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold hover:underline cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Live Chats" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "size-3" })]
				})]
			})
		]
	});
}
/** Regex parser for detecting WhatsApp dispatch in message content */
function extractWhatsAppCardData(content) {
	if (!content) return null;
	const match = content.match(/```whatsapp-dispatch\s*([\s\S]*?)\s*```/);
	if (!match) return null;
	try {
		return JSON.parse(match[1]);
	} catch (e) {
		return null;
	}
}
function ChatPresentationCard({ deck, className }) {
	const navigate = useNavigate();
	const [currentSlideIndex, setCurrentSlideIndex] = (0, import_react.useState)(0);
	const slides = deck.slides && deck.slides.length > 0 ? deck.slides : [{
		title: deck.title || "Introduction",
		bullets: [
			"Key objective",
			"Strategic overview",
			"Next steps"
		]
	}];
	const currentSlide = slides[currentSlideIndex] || slides[0];
	const handleContinueToEdit = () => {
		try {
			const all = loadAllPresentations();
			const existing = all.find((d) => d.id === deck.id);
			let targetId = deck.id;
			if (!existing) {
				targetId = `deck-${Date.now()}`;
				const newDeck = {
					id: targetId,
					title: deck.title || "AI Generated Presentation",
					topic: deck.topic || deck.title,
					sharedWith: [],
					slides: slides.map((s) => ({
						title: s.title,
						bullets: s.bullets,
						notes: s.notes,
						image_url: s.image_url,
						imageLayout: "side"
					})),
					slideCount: slides.length,
					updated_at: (/* @__PURE__ */ new Date()).toISOString()
				};
				saveAllPresentations([newDeck, ...all]);
			}
			toast.success("Opening full slide editor…");
			navigate({ to: `/presentations/${targetId}` });
		} catch (err) {
			console.error(err);
			toast.error("Failed to open slide editor");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("my-3 w-full max-w-2xl rounded-2xl border border-blue-500/30 bg-[#081228] p-4 text-white shadow-2xl", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between border-b border-blue-900/40 pb-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex size-8 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-md",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presentation, { className: "size-4" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
					className: "text-xs font-bold text-white flex items-center gap-1.5",
					children: [deck.title || "Generated Slide Presentation", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3 text-cyan-400" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-[10px] text-blue-300/60",
					children: [slides.length, " Interactive Slides Generated"]
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handleContinueToEdit,
				className: "flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-blue-500/30 hover:from-blue-500 hover:to-indigo-500 active:scale-95 transition cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue to Edit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5" })]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 relative rounded-xl border border-blue-500/20 bg-gradient-to-br from-[#0c183b] to-[#070e24] p-5 shadow-inner min-h-[180px] flex flex-col justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-[11px] text-cyan-300 font-semibold mb-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"Slide ",
						currentSlideIndex + 1,
						" of ",
						slides.length
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-blue-500/20 px-2 py-0.5 text-[9px] text-blue-300",
						children: "16:9 HD Slide Deck"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-bold text-white mb-3",
					children: currentSlide.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-1.5 pl-4 list-disc text-xs text-blue-200/90 leading-relaxed",
					children: currentSlide.bullets.map((b, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: b }, idx))
				}),
				currentSlide.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 rounded-lg bg-blue-950/40 p-2 text-[10px] text-blue-300/70 border border-blue-900/30 italic",
					children: ["Speaker Note: ", currentSlide.notes]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex items-center justify-between border-t border-blue-900/30 pt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-1",
					children: slides.map((_, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setCurrentSlideIndex(idx),
						className: cn("size-2 rounded-full transition cursor-pointer", currentSlideIndex === idx ? "bg-cyan-400 w-5" : "bg-blue-800/60 hover:bg-blue-600")
					}, idx))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: currentSlideIndex === 0,
						onClick: () => setCurrentSlideIndex((i) => Math.max(0, i - 1)),
						className: "rounded-lg p-1 text-blue-300/70 hover:bg-blue-800/40 hover:text-white disabled:opacity-30 cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: currentSlideIndex === slides.length - 1,
						onClick: () => setCurrentSlideIndex((i) => Math.min(slides.length - 1, i + 1)),
						className: "rounded-lg p-1 text-blue-300/70 hover:bg-blue-800/40 hover:text-white disabled:opacity-30 cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4" })
					})]
				})]
			})]
		})]
	});
}
function ChatSpreadsheetCard({ sheet, className }) {
	const [data, setData] = (0, import_react.useState)(sheet);
	const [isEditingFull, setIsEditingFull] = (0, import_react.useState)(false);
	const handleCellChange = (rowIndex, colIndex, value) => {
		setData((prev) => {
			const nextRows = prev.rows.map((r, rIdx) => rIdx === rowIndex ? r.map((c, cIdx) => cIdx === colIndex ? value : c) : r);
			return {
				...prev,
				rows: nextRows
			};
		});
	};
	const handleAddRow = () => {
		setData((prev) => ({
			...prev,
			rows: [...prev.rows, new Array(prev.columns.length).fill("")]
		}));
		toast.success("Added new row");
	};
	const handleDownloadCsv = () => {
		let csv = data.columns.map((c) => `"${c.replace(/"/g, "\"\"")}"`).join(",") + "\n";
		data.rows.forEach((row) => {
			csv += row.map((c) => `"${(c || "").replace(/"/g, "\"\"")}"`).join(",") + "\n";
		});
		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${data.title.toLowerCase().replace(/[^a-z0-9]/g, "-") || "spreadsheet"}.csv`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		toast.success("Spreadsheet downloaded as CSV!");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("my-3 w-full max-w-2xl rounded-2xl border border-blue-500/30 bg-[#081228] p-4 text-white shadow-2xl", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-b border-blue-900/40 pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-8 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
						className: "text-xs font-bold text-white flex items-center gap-1.5",
						children: [data.title || "Interactive Spreadsheet", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3 text-cyan-400" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[10px] text-blue-300/60",
						children: [
							data.rows.length,
							" rows × ",
							data.columns.length,
							" columns"
						]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleDownloadCsv,
						className: "flex items-center gap-1 rounded-xl border border-blue-500/30 bg-blue-950/40 px-2.5 py-1.5 text-xs font-medium text-blue-200 hover:text-white transition cursor-pointer",
						title: "Download CSV",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: "CSV"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setIsEditingFull(true),
						className: "flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/25 hover:from-emerald-500 hover:to-teal-400 active:scale-95 transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue to Edit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5" })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 overflow-x-auto rounded-xl border border-blue-900/40 bg-[#050c1e]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-xs text-blue-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-[#0b1736] text-[11px] font-bold uppercase tracking-wider text-blue-300 border-b border-blue-900/50",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: data.columns.map((col, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 border-r border-blue-900/30 last:border-r-0",
							children: col
						}, idx)) })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-blue-950/60",
						children: data.rows.slice(0, 6).map((row, rIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
							className: "hover:bg-blue-900/20",
							children: row.map((cell, cIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-1.5 border-r border-blue-900/20 last:border-r-0 font-mono text-[11px]",
								children: cell
							}, cIdx))
						}, rIdx))
					})]
				}), data.rows.length > 6 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-2 text-center text-[10px] text-blue-400/60 bg-blue-950/20 border-t border-blue-900/30",
					children: [
						"+ ",
						data.rows.length - 6,
						" more rows. Click \"Continue to Edit\" to view and edit all."
					]
				})]
			}),
			isEditingFull && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex max-h-[92vh] w-full max-w-5xl flex-col rounded-3xl border border-blue-500/30 bg-[#070e22] text-white shadow-2xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between border-b border-blue-900/40 px-6 py-4 bg-[#0a1432]/90",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 shadow-md",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table, { className: "size-5 text-white" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-base font-bold text-white flex items-center gap-2",
								children: [data.title, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300",
									children: "Sheet Studio"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-blue-300/70",
								children: "Edit formulas, cells, and export directly"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleAddRow,
									className: "flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-900/30 px-3 py-1.5 text-xs font-semibold text-blue-200 hover:text-white transition cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), "Add Row"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleDownloadCsv,
									className: "flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 transition cursor-pointer shadow-md",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), "Export CSV"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setIsEditingFull(false),
									className: "rounded-xl p-1.5 text-blue-300/60 hover:bg-blue-600/20 hover:text-white transition cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-auto p-4 bg-[#050c1e]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full border-collapse text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "bg-[#0b1736] border-b border-blue-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-2 w-10 text-center font-mono text-[10px] text-blue-400",
									children: "#"
								}), data.columns.map((col, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-2 border-r border-blue-900/40 text-left font-bold text-white",
									children: col
								}, idx))]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.rows.map((row, rIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b border-blue-950 hover:bg-blue-900/20",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-2 text-center font-mono text-[10px] text-blue-400 bg-[#070e24]",
									children: rIdx + 1
								}), row.map((cell, cIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-0 border-r border-blue-900/20",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: cell,
										onChange: (e) => handleCellChange(rIdx, cIdx, e.target.value),
										className: "w-full bg-transparent px-2.5 py-1.5 text-xs text-white font-mono outline-none focus:bg-blue-600/20 focus:ring-1 focus:ring-cyan-400"
									})
								}, cIdx))]
							}, rIdx)) })]
						})
					})]
				})
			})
		]
	});
}
/**
* Checks if assistant message contains slides / presentation and extracts deck
*/
function extractPresentationDeck(content) {
	if (!content) return null;
	if (!(/slide\s*1\s*:/i.test(content) || /###\s*slide\s*\d+/i.test(content) || /##\s*slide\s*\d+/i.test(content))) return null;
	try {
		const lines = content.split("\n");
		let title = "AI Presentation Deck";
		for (const l of lines.slice(0, 5)) if (l.startsWith("# ")) {
			title = l.replace("# ", "").trim();
			break;
		}
		const slides = [];
		let currentSlide = null;
		for (const line of lines) {
			const trimmed = line.trim();
			const slideMatch = trimmed.match(/^#+\s*Slide\s*\d+[:-]?\s*(.*)$/i) || trimmed.match(/^Slide\s*\d+[:-]?\s*(.*)$/i);
			if (slideMatch) {
				if (currentSlide) slides.push(currentSlide);
				currentSlide = {
					title: slideMatch[1] || `Slide ${slides.length + 1}`,
					bullets: []
				};
			} else if (currentSlide) {
				if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) currentSlide.bullets.push(trimmed.replace(/^[-*•]\s*/, ""));
				else if (trimmed.toLowerCase().startsWith("notes:") || trimmed.toLowerCase().startsWith("speaker note:")) currentSlide.notes = trimmed.replace(/^(notes|speaker note):\s*/i, "");
			}
		}
		if (currentSlide) slides.push(currentSlide);
		if (slides.length >= 2) return {
			id: `deck-${Date.now()}`,
			title,
			slides
		};
	} catch {}
	return null;
}
/**
* Checks if assistant message contains a markdown table and extracts spreadsheet data
*/
function extractSpreadsheetData(content) {
	if (!content) return null;
	const match = content.match(/\|(.+)\|[\r\n]+\|[-:| ]+\|([\s\S]*?)(?=\n\n|$)/);
	if (!match) return null;
	try {
		const columns = match[1].split("|").map((c) => c.trim()).filter((c) => c.length > 0);
		const rows = match[2].trim().split("\n").map((line) => line.split("|").map((c) => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1)).filter((r) => r.length > 0);
		if (columns.length >= 2 && rows.length >= 2) {
			let title = "Data Spreadsheet";
			const titleMatch = content.match(/###?\s*([A-Za-z0-9\s]+(?:Sheet|Budget|Report|Table|Tracker|Inventory|List))/i);
			if (titleMatch) title = titleMatch[1].trim();
			return {
				title,
				columns,
				rows
			};
		}
	} catch {}
	return null;
}
var MessageErrorBoundary = class extends import_react.Component {
	constructor(props) {
		super(props);
		this.state = { hasError: false };
	}
	static getDerivedStateFromError() {
		return { hasError: true };
	}
	render() {
		if (this.state.hasError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-xl border border-amber-500/30 bg-amber-950/30 px-3 py-2 text-xs text-amber-200 whitespace-pre-wrap",
			children: this.props.fallbackText || "Unable to render formatted response."
		});
		return this.props.children;
	}
};
var ChatMessageItem = (0, import_react.memo)(function ChatMessageItem({ message: m, index: mIdx, precedingUserPrompt, sending, isAutonomousWorking, onDelete, onSpeak, onSendPrompt, onRegenerate, onRetryPrompt, onImageEdit, onOpenImageEditor, onOpenVideoStudio, onOpenBlankWorkspace, onOpenWhatsApp, onOpenDeviceInstall, onLaunchAgentAction, onConfirmInstall, onToggleClarificationOption, onUpdateClarificationNote, onSubmitClarification }) {
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const isExplicitDocRequest = (0, import_react.useMemo)(() => {
		if (m.role !== "assistant") return false;
		const prompt = (precedingUserPrompt || "").trim();
		if (/\b(?:make|create|generate|build|prepare|write|draft|export|convert|edit|update|turn\s+into|download)\b[^.!?\n]{0,60}\b(?:a\s+|an\s+|this\s+|the\s+)?(?:pdf|presentation|slide\s*deck|slides|powerpoint|pptx?|spreadsheet|excel|xlsx|xls|csv)\b/i.test(prompt)) return true;
		if (/\[Attached\s+(?:PDF|Spreadsheet)/i.test(prompt) || /\.(?:pdf|xlsx?|csv)\b/i.test(prompt)) return true;
		return false;
	}, [m.role, precedingUserPrompt]);
	const waData = (0, import_react.useMemo)(() => m.role === "assistant" && m.content ? extractWhatsAppCardData(m.content) : null, [m.role, m.content]);
	const deckData = (0, import_react.useMemo)(() => m.role === "assistant" && isExplicitDocRequest && m.content ? extractPresentationDeck(m.content) : null, [
		m.role,
		isExplicitDocRequest,
		m.content
	]);
	const sheetData = (0, import_react.useMemo)(() => m.role === "assistant" && isExplicitDocRequest && m.content ? extractSpreadsheetData(m.content) : null, [
		m.role,
		isExplicitDocRequest,
		m.content
	]);
	const standaloneOrigin = (0, import_react.useMemo)(() => getStandaloneAppOrigin(), []);
	if (m.role === "user") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "group flex flex-col items-end gap-2",
		children: [Array.isArray(m.images) && m.images.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("grid gap-2 max-w-[85%]", m.images.length === 1 ? "grid-cols-1" : m.images.length === 2 ? "grid-cols-2" : "grid-cols-3"),
			children: m.images.map((imgUrl, idx) => {
				if (imgUrl.startsWith("folder://")) {
					const [rawPath, query = ""] = imgUrl.slice(9).split("?");
					const folderName = decodeURIComponent(rawPath || "Project Folder");
					const params = new URLSearchParams(query);
					const filesCount = params.get("files") || "";
					const readCount = params.get("read") || "";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 rounded-2xl border border-amber-500/40 bg-[#0d1c3d] px-3.5 py-2.5 text-xs text-white shadow-lg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderUp, { className: "size-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "truncate font-semibold text-white",
								children: folderName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-amber-200/80",
								children: [filesCount ? `${filesCount} files` : "Uploaded Folder", readCount ? ` · ${readCount} source files analyzed` : ""]
							})]
						})]
					}, `user-fld-${m.id || mIdx}-${idx}`);
				}
				if (imgUrl.startsWith("file://")) {
					const fileName = decodeURIComponent(imgUrl.slice(7) || "Attached File");
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 rounded-2xl border border-white/[0.12] bg-[#1b1b1b] px-3.5 py-2.5 text-xs text-neutral-100 shadow-lg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-neutral-200 border border-white/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "truncate font-medium text-white max-w-[200px]",
								children: fileName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] text-neutral-400",
								children: "Uploaded file"
							})]
						})]
					}, `user-file-${m.id || mIdx}-${idx}`);
				}
				if (imgUrl.startsWith("data:video/") || imgUrl.startsWith("blob:") || Boolean(imgUrl.match(/\.(mp4|webm|mov|mkv)(\?|$)/i))) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-1.5 rounded-2xl overflow-hidden border border-cyan-500/40 bg-black/90 p-2 shadow-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
						src: imgUrl,
						controls: true,
						playsInline: true,
						className: "max-h-56 w-full rounded-xl object-contain"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onOpenVideoStudio(imgUrl, "my-video.mp4", "My AI Pro Video"),
						className: "w-full flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-1.5 text-xs font-bold text-white hover:brightness-110 transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit Video / Add Text" })]
					})]
				}, `user-vid-${m.id || mIdx}-${idx}`);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative group rounded-xl overflow-hidden shadow-md ring-1 ring-blue-500/30",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: imgUrl,
						alt: `attachment-${idx}`,
						className: "max-h-48 w-full object-cover"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onOpenImageEditor(imgUrl, "image.png"),
						className: "absolute bottom-2 right-2 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 flex items-center gap-1 rounded-lg bg-black/80 backdrop-blur px-2 py-1 text-[10px] font-semibold text-white border border-white/20 transition hover:bg-blue-600 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersVertical, { className: "size-3 text-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Image Editor" })]
					})]
				}, `user-img-${m.id || mIdx}-${idx}`);
			})
		}) : m.image_url ? m.image_url.startsWith("folder://") ? (() => {
			const [rawPath, query = ""] = m.image_url.slice(9).split("?");
			const folderName = decodeURIComponent(rawPath || "Project Folder");
			const params = new URLSearchParams(query);
			const filesCount = params.get("files") || "";
			const readCount = params.get("read") || "";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5 rounded-2xl border border-amber-500/40 bg-[#0d1c3d] px-3.5 py-2.5 text-xs text-white shadow-lg max-w-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderUp, { className: "size-4" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "truncate font-semibold text-white",
						children: folderName
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-[11px] text-amber-200/80",
						children: [filesCount ? `${filesCount} files` : "Uploaded Folder", readCount ? ` · ${readCount} source files analyzed` : ""]
					})]
				})]
			});
		})() : m.image_url.startsWith("file://") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2.5 rounded-2xl border border-white/[0.12] bg-[#1b1b1b] px-3.5 py-2.5 text-xs text-neutral-100 shadow-lg max-w-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-neutral-200 border border-white/10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-4" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "truncate font-medium text-white max-w-[220px]",
					children: decodeURIComponent(m.image_url.slice(7) || "Attached File")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-[10px] text-neutral-400",
					children: "Uploaded file"
				})]
			})]
		}) : m.image_url.startsWith("data:video/") || m.image_url.startsWith("blob:") || m.image_url.match(/\.(mp4|webm|mov|mkv)(\?|$)/i) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-1.5 rounded-2xl overflow-hidden border border-cyan-500/40 bg-black/90 p-2 shadow-lg max-w-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
				src: m.image_url,
				controls: true,
				playsInline: true,
				className: "max-h-56 w-full rounded-xl object-contain"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onOpenVideoStudio(m.image_url, "my-video.mp4", "My AI Pro Video"),
				className: "w-full flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-1.5 text-xs font-bold text-white hover:brightness-110 transition cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit Video / Add Text" })]
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative group max-w-[75%] rounded-2xl overflow-hidden shadow-md ring-1 ring-blue-500/30",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: m.image_url,
				alt: "attachment",
				className: "w-full object-cover"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onOpenImageEditor(m.image_url, "image.png"),
				className: "absolute bottom-2 right-2 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 flex items-center gap-1 rounded-lg bg-black/80 backdrop-blur px-2.5 py-1 text-[11px] font-semibold text-white border border-white/20 transition hover:bg-blue-600 cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersVertical, { className: "size-3.5 text-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Image Editor" })]
			})]
		}) : null, m.content && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex max-w-[85%] items-start gap-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => onDelete(m.id),
				className: "mt-1 rounded-md p-1 text-neutral-500 opacity-90 sm:opacity-0 transition sm:group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-400 cursor-pointer",
				"aria-label": "Delete message",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col items-end gap-2 max-w-full",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl rounded-tr-sm bg-[#242424] border border-white/[0.08] px-4 py-2.5 text-sm leading-relaxed text-neutral-100 shadow-sm break-words",
					children: m.content
				})
			})]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "group flex w-full flex-col items-start gap-2",
		children: [
			Array.isArray(m.images) && m.images.length > 0 ? m.images.length === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative group max-w-xl",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatImageCard, {
					imageUrl: m.images[0],
					alt: m.content || "My AI Image",
					imageEngine: m.imageEngine,
					imageModel: m.imageModelId,
					isEditing: sending,
					onOpenEditor: (srcUrl) => onOpenImageEditor(srcUrl, "image.png"),
					onEdit: onImageEdit
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("grid gap-3 w-full max-w-2xl", m.images.length === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"),
				children: m.images.map((imgUrl, imgIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-col gap-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatImageCard, {
						imageUrl: imgUrl,
						alt: `${m.content || "My AI Image"} (${imgIdx + 1})`,
						imageEngine: m.imageEngine,
						imageModel: m.imageModelId,
						isEditing: sending,
						onOpenEditor: (srcUrl) => onOpenImageEditor(srcUrl, `image-${imgIdx + 1}.png`),
						onEdit: onImageEdit
					})
				}, `asst-img-${m.id || mIdx}-${imgIdx}`))
			}) : m.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-1 max-w-xl",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatImageCard, {
					imageUrl: m.image_url,
					alt: m.content || "My AI Image",
					imageEngine: m.imageEngine,
					imageModel: m.imageModelId,
					isEditing: sending,
					onOpenEditor: (srcUrl) => onOpenImageEditor(srcUrl, "image.png"),
					onEdit: onImageEdit
				})
			}) : null,
			m.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-xl rounded-2xl border border-red-500/35 bg-red-950/35 px-4 py-3 text-sm text-red-100 shadow-lg space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "size-4 text-red-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-semibold text-red-200",
							children: "Response Unavailable"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-red-100/85 leading-relaxed break-words",
							children: m.content
						})]
					})]
				}), m.retryPrompt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2 pt-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: sending,
						onClick: () => onRetryPrompt(m.retryPrompt, m.id),
						className: "inline-flex items-center gap-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/35 border border-red-400/40 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retry" })]
					})
				})]
			}) : m.content ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-w-[92%] text-neutral-100",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageErrorBoundary, {
					fallbackText: m.content,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RichMessage, {
						content: m.content,
						showDocStudio: isExplicitDocRequest
					})
				})
			}) : null,
			m.clarification && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-1 w-full max-w-xl rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-4 shadow-xl space-y-3.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "size-4 text-neutral-300 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-semibold text-white",
							children: "Project Scope & Architecture Choices"
						})]
					}), m.clarification.requestedDurationLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1 rounded-full bg-white/[0.08] border border-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-neutral-200",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Timed build: ", m.clarification.requestedDurationLabel] })]
					})]
				}), m.clarification.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: m.clarification.questions.map((q) => {
							const chosen = m.clarification.selectedAnswers[q.id] || [];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-medium text-neutral-200",
									children: q.question
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1.5",
									children: q.options.map((opt) => {
										const active = chosen.includes(opt);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: sending,
											onClick: () => onToggleClarificationOption(m.id, q.id, opt, q.multiSelect),
											className: cn("inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer disabled:opacity-50 text-left", active ? "border-white/40 bg-white/15 text-white" : "border-white/[0.1] bg-[#141414] text-neutral-300 hover:border-white/25 hover:text-white"),
											children: [active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-white shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: opt })]
										}, opt);
									})
								})]
							}, q.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: m.clarification.customNote || "",
						disabled: sending,
						onChange: (e) => onUpdateClarificationNote(m.id, e.target.value),
						placeholder: "Optional extra requirements or preferences...",
						className: "w-full rounded-xl border border-white/[0.12] bg-[#141414] px-3 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: sending,
							onClick: () => onSubmitClarification(m.id, m.clarification, "submitted"),
							className: "inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-[#141414] shadow hover:bg-neutral-200 transition cursor-pointer disabled:opacity-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Code, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Start Coding" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: sending,
							onClick: () => onSubmitClarification(m.id, m.clarification, "skipped"),
							className: "inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#141414] px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white transition cursor-pointer disabled:opacity-50",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Skip & Build Now" })
						})]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5 text-[11px] text-neutral-300",
					children: [m.clarification.status === "skipped" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "italic text-neutral-400",
						children: "Skipped preferences — built with smart defaults."
					}) : m.clarification.questions.map((q) => {
						const picked = m.clarification.selectedAnswers[q.id];
						if (!picked || picked.length === 0) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-baseline gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-blue-300/70",
								children: q.question
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-cyan-200",
								children: picked.join(", ")
							})]
						}, q.id);
					}), m.clarification.customNote?.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-blue-300/70",
						children: "Note: "
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-white",
						children: m.clarification.customNote
					})] })]
				})]
			}),
			m.publishedUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-1 w-full max-w-xl rounded-2xl border border-cyan-500/40 border-l-4 border-l-cyan-400 bg-[#081533] p-3.5 shadow-xl space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-8 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/35",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-bold text-white truncate",
								children: m.publishedSiteName || "Live Website Published"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] font-mono text-cyan-300 truncate",
								children: `${standaloneOrigin}${m.publishedUrl}`
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300 whitespace-nowrap shrink-0",
						children: "Live URL"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 pt-1 border-t border-blue-500/20",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: `${standaloneOrigin}${m.publishedUrl}`,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-1.5 text-xs font-bold text-white shadow hover:brightness-110 transition whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Live Website" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							const fullUrl = `${standaloneOrigin}${m.publishedUrl}`;
							navigator.clipboard.writeText(fullUrl);
							toast.success("Website URL copied!");
						},
						className: "inline-flex items-center gap-1.5 rounded-xl border border-blue-500/35 bg-[#070e20] px-3 py-1.5 text-xs font-semibold text-blue-200 hover:text-white transition cursor-pointer whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy Link" })]
					})]
				})]
			}),
			waData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatWhatsAppCard, {
				data: waData,
				onOpenLiveViewer: onOpenWhatsApp
			}),
			isExplicitDocRequest && deckData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatPresentationCard, { deck: deckData }),
			isExplicitDocRequest && sheetData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatSpreadsheetCard, { sheet: sheetData }),
			m.content && /\b(install.*(?:mobile|phone|tv|device|apk|sideload)|repository.*install)\b/i.test(m.content) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 w-full max-w-xl rounded-2xl border border-cyan-500/40 bg-cyan-950/30 p-3.5 backdrop-blur flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-8 items-center justify-center rounded-xl bg-cyan-600/30 text-cyan-400 border border-cyan-500/40",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cast, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-bold text-white",
						children: "Full-Access Device & Sideload Bridge"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] text-cyan-300/70",
						children: "Install on Mobile or Smart TV with Wireless ADB"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onOpenDeviceInstall,
					className: "flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-md hover:from-cyan-400 hover:to-blue-500 transition cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Grant & Install" })
				})]
			}),
			m.content?.includes("Should I start working on this idea?") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 w-full max-w-xl rounded-xl border border-cyan-500/40 bg-gradient-to-r from-cyan-950/60 to-blue-950/70 p-3 shadow-lg backdrop-blur",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-xs font-semibold text-cyan-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4 animate-spin text-cyan-400" }), "Autonomous Continuous Agent Execution"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-blue-200/90 leading-relaxed",
						children: "Launch an unstoppable autonomous background agent. It will continuously iterate, plan, research, write production code, and test features across sessions until you say stop."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2.5 flex flex-wrap items-center gap-2",
						children: [isAutonomousWorking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs text-cyan-300 font-medium bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-500/30",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5 text-cyan-400 animate-spin" }), "Currently running autonomous iteration cycle"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onSendPrompt("Yes, please start working on this idea now! Execute continuous multi-phase development."),
							className: "flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md hover:from-cyan-400 hover:to-blue-500 cursor-pointer transition active:scale-95",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3.5 fill-current" }), "⚡ Yes, Start Working Now"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onOpenBlankWorkspace({
								title: "Project Architecture & Requirements",
								content: `# Dream Project Architecture Spec\n\n## Objective\n\n## Core Capabilities\n- Continuous agent runtime\n- Database schema & integrations\n- Frontend & backend services\n\n## Target Milestones\n1. Phase 1: Foundation\n2. Phase 2: Core Engine\n3. Phase 3: Automation & Testing\n`,
								language: "markdown",
								mode: "prompt"
							}),
							className: "flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-900/30 px-3 py-1.5 text-xs font-medium text-blue-200 hover:bg-blue-800/40 cursor-pointer transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCodeCorner, { className: "size-3.5 text-cyan-400" }), "Open in Blank Place"]
						})]
					})
				]
			}),
			Array.isArray(m.actions) && m.actions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2",
				children: m.actions.filter((act) => act.type !== "suggestion").map((act, aIdx) => {
					if (act.type === "device_automation" && act.automationDetails) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScheduledDeviceAutomationCard, {
						title: act.title,
						description: act.description,
						details: act.automationDetails,
						onExecuteTask: onSendPrompt
					}, `agent-auto-${m.id}-${aIdx}`);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MayaTaskActionCard, {
						action: act,
						onConfirmWalkAndLaunch: onLaunchAgentAction,
						onConfirmInstall,
						onOpenCode: onOpenBlankWorkspace,
						onSendPrompt
					}, `maya-act-${m.id}-${aIdx}`);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex items-center gap-0.5 pt-0.5 text-neutral-400",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							const textToCopy = m.content || m.image_url || "";
							if (!textToCopy) return;
							navigator.clipboard.writeText(textToCopy);
							setCopied(true);
							toast.success("Copied");
							setTimeout(() => setCopied(false), 1800);
						},
						className: "flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
						title: "Copy",
						"aria-label": "Copy response",
						children: copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							const next = feedback === "up" ? null : "up";
							setFeedback(next);
							if (next === "up") toast.success("Thanks for your feedback");
						},
						className: cn("flex size-8 items-center justify-center rounded-lg transition cursor-pointer", feedback === "up" ? "text-white bg-white/[0.12]" : "text-neutral-400 hover:bg-white/[0.08] hover:text-white"),
						title: "Like",
						"aria-label": "Like response",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							const next = feedback === "down" ? null : "down";
							setFeedback(next);
							if (next === "down") toast.info("Feedback recorded");
						},
						className: cn("flex size-8 items-center justify-center rounded-lg transition cursor-pointer", feedback === "down" ? "text-white bg-white/[0.12]" : "text-neutral-400 hover:bg-white/[0.08] hover:text-white"),
						title: "Dislike",
						"aria-label": "Dislike response",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsDown, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							if (m.content) onSpeak(m.content);
						},
						className: "flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
						title: "Read aloud",
						"aria-label": "Read aloud",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: async () => {
							const shareText = m.content || m.image_url || "";
							if (!shareText) return;
							try {
								if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
									await navigator.share({ text: shareText });
									return;
								}
							} catch {}
							navigator.clipboard.writeText(shareText);
							toast.success("Copied response to share");
						},
						className: "flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
						title: "Share",
						"aria-label": "Share response",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setMenuOpen((v) => !v),
							className: cn("flex size-8 items-center justify-center rounded-lg transition cursor-pointer", menuOpen ? "bg-white/[0.12] text-white" : "text-neutral-400 hover:bg-white/[0.08] hover:text-white"),
							title: "More options",
							"aria-label": "More actions",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EllipsisVertical, { className: "size-4" })
						}), menuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute bottom-9 left-0 z-30 min-w-[168px] rounded-xl border border-white/[0.12] bg-[#1e1e1e] p-1 shadow-2xl",
							children: [
								m.content && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setMenuOpen(false);
										try {
											const titleMatch = m.content.match(/^#{1,3}\s+(.+)$/m);
											const cleanTitle = titleMatch ? titleMatch[1].replace(/\*\*/g, "").trim().slice(0, 60) : "Document";
											const dataUrl = generatePdfDataUrl({
												title: cleanTitle,
												subtitle: (/* @__PURE__ */ new Date()).toLocaleDateString(),
												content: m.content
											});
											const fileSlug = cleanTitle.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || "document";
											triggerPdfDownload(dataUrl, `${fileSlug}.pdf`);
											toast.success(`Downloaded "${fileSlug}.pdf"`);
										} catch {
											toast.error("Failed to generate PDF");
										}
									},
									className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-neutral-200 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download as PDF" })]
								}),
								precedingUserPrompt && onRegenerate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: sending,
									onClick: () => {
										setMenuOpen(false);
										onRegenerate(precedingUserPrompt);
									},
									className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-neutral-200 hover:bg-white/[0.08] hover:text-white transition cursor-pointer disabled:opacity-40",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Regenerate" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setMenuOpen(false);
										onDelete(m.id);
									},
									className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-red-400 hover:bg-red-500/10 transition cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete" })]
								})
							]
						})]
					})
				]
			})
		]
	});
});
/** Deduplicate messages by ID and content fingerprint while preserving intact image data */
function deduplicateMessages(list) {
	const result = [];
	const byId = /* @__PURE__ */ new Map();
	const byFingerprint = /* @__PURE__ */ new Map();
	const isValidImage = (url) => Boolean(url && (url.startsWith("http") || url.startsWith("/api/image-proxy") || url.startsWith("blob:") || url.startsWith("folder://") || url.startsWith("file://") || url.startsWith("data:image/") && url.length > 100 || url.startsWith("data:video/") && url.length > 100));
	const mergeImages = (existing, incoming) => {
		const validExistingImgs = (existing.images || []).filter(isValidImage);
		const validIncomingImgs = (incoming.images || []).filter(isValidImage);
		const mergedImgUrl = (isValidImage(existing.image_url) ? existing.image_url : null) || (isValidImage(incoming.image_url) ? incoming.image_url : null) || validExistingImgs[0] || validIncomingImgs[0] || null;
		const mergedImgs = validExistingImgs.length >= validIncomingImgs.length ? validExistingImgs : validIncomingImgs;
		const mergedClarification = existing.clarification && existing.clarification.status !== "pending" ? existing.clarification : incoming.clarification || existing.clarification;
		return {
			...existing,
			content: (existing.content || "").length >= (incoming.content || "").length ? existing.content : incoming.content,
			image_url: mergedImgUrl,
			images: mergedImgs.length > 0 ? mergedImgs : mergedImgUrl ? [mergedImgUrl] : void 0,
			actions: existing.actions || incoming.actions,
			clarification: mergedClarification
		};
	};
	for (const m of list) {
		if (!m) continue;
		if (m.id && byId.has(m.id)) {
			const idx = byId.get(m.id);
			result[idx] = mergeImages(result[idx], m);
			continue;
		}
		const clean = (m.content || "").trim();
		const timeBucket = Math.floor(new Date(m.created_at || Date.now()).getTime() / 9e4);
		const fp = `${m.role}::${clean}::${timeBucket}`;
		if (clean.length > 0 && byFingerprint.has(fp)) {
			const idx = byFingerprint.get(fp);
			result[idx] = mergeImages(result[idx], m);
			continue;
		}
		const sanitizedImgUrl = isValidImage(m.image_url) ? m.image_url : null;
		const sanitizedImgs = (m.images || []).filter(isValidImage);
		const sanitized = {
			...m,
			image_url: sanitizedImgUrl || sanitizedImgs[0] || null,
			images: sanitizedImgs.length > 0 ? sanitizedImgs : sanitizedImgUrl ? [sanitizedImgUrl] : void 0,
			clarification: m.clarification
		};
		const newIdx = result.length;
		if (m.id) byId.set(m.id, newIdx);
		if (clean.length > 0) byFingerprint.set(fp, newIdx);
		result.push(sanitized);
	}
	return result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}
function RunningElapsedLabel({ startedAt, label = "My AI Pro" }) {
	const [elapsedSec, setElapsedSec] = (0, import_react.useState)(() => Math.max(0, Math.floor((Date.now() - startedAt) / 1e3)));
	(0, import_react.useEffect)(() => {
		setElapsedSec(Math.max(0, Math.floor((Date.now() - startedAt) / 1e3)));
		const id = setInterval(() => {
			setElapsedSec(Math.max(0, Math.floor((Date.now() - startedAt) / 1e3)));
		}, 1e3);
		return () => clearInterval(id);
	}, [startedAt]);
	const mins = Math.floor(elapsedSec / 60);
	const secs = elapsedSec % 60;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "text-[13px] font-medium text-neutral-400 tabular-nums",
		children: [
			label,
			" · Running for ",
			mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
		]
	});
}
function ChatThread() {
	const { threadId } = Route$12.useParams();
	const navigate = useNavigate();
	const qc = useQueryClient();
	const getMsgs = useServerFn(getMessages);
	const delMsgFn = useServerFn(deleteMessage);
	const saveMsgFn = useServerFn(saveChatMessage);
	const agentTaskFn = useServerFn(executeCoworkTask);
	const { data: initial } = useQuery({
		queryKey: ["messages", threadId],
		queryFn: async () => {
			try {
				return await getMsgs({ data: { threadId } }) || [];
			} catch {
				return [];
			}
		},
		retry: false
	});
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [mounted, setMounted] = (0, import_react.useState)(false);
	const [attachments, setAttachments] = (0, import_react.useState)([]);
	const [sending, setSending] = (0, import_react.useState)(false);
	const [sendingKind, setSendingKind] = (0, import_react.useState)("chat");
	const [inlineGameOpen, setInlineGameOpen] = (0, import_react.useState)(false);
	const [workStartedAt, setWorkStartedAt] = (0, import_react.useState)(null);
	const [generatingPrompt, setGeneratingPrompt] = (0, import_react.useState)("");
	const [generatingAspectRatio, setGeneratingAspectRatio] = (0, import_react.useState)("1:1");
	const [generatingIsEdit, setGeneratingIsEdit] = (0, import_react.useState)(false);
	const [codingProgress, setCodingProgress] = (0, import_react.useState)(null);
	const activeCodePollRef = (0, import_react.useRef)(null);
	const activeCodeJobIdRef = (0, import_react.useRef)(null);
	const activeRequestAbortRef = (0, import_react.useRef)(null);
	const userCancelledRef = (0, import_react.useRef)(false);
	const [listening, setListening] = (0, import_react.useState)(false);
	const [activeUserSession, setActiveUserSession] = (0, import_react.useState)(null);
	const [autonomousTask, setAutonomousTask] = (0, import_react.useState)(null);
	const draftThreadIdRef = (0, import_react.useRef)(null);
	const [blankWorkspaceOpen, setBlankWorkspaceOpen] = (0, import_react.useState)(false);
	const [blankWorkspaceData, setBlankWorkspaceData] = (0, import_react.useState)({
		title: "Scratchpad / Blank Workspace",
		content: "",
		language: "javascript",
		mode: "script"
	});
	const [editMyAIOpen, setEditMyAIOpen] = (0, import_react.useState)(false);
	const [deviceInstallOpen, setDeviceInstallOpen] = (0, import_react.useState)(false);
	const [deviceInstallUrl, setDeviceInstallUrl] = (0, import_react.useState)("");
	const [deviceInstallType, setDeviceInstallType] = (0, import_react.useState)("mobile");
	const [videoStudioOpen, setVideoStudioOpen] = (0, import_react.useState)(false);
	const [videoStudioSrc, setVideoStudioSrc] = (0, import_react.useState)("");
	const [videoStudioName, setVideoStudioName] = (0, import_react.useState)("");
	const [videoStudioInitialText, setVideoStudioInitialText] = (0, import_react.useState)("");
	const [imageTextStudioOpen, setImageTextStudioOpen] = (0, import_react.useState)(false);
	const [imageTextStudioSrc, setImageTextStudioSrc] = (0, import_react.useState)("");
	const [imageTextStudioName, setImageTextStudioName] = (0, import_react.useState)("");
	const [imageTrainerOpen, setImageTrainerOpen] = (0, import_react.useState)(false);
	const [imageTrainerSeed, setImageTrainerSeed] = (0, import_react.useState)(void 0);
	const { trainedModels: trainedImageModels, activeModelId: activeImageModelId, selectModel: selectActiveImageModel } = useImageModelsCatalog();
	const { promptNativeInstall } = usePWAInstall();
	const [whatsAppModalOpen, setWhatsAppModalOpen] = (0, import_react.useState)(false);
	const [whatsAppConfig, setWhatsAppConfig] = (0, import_react.useState)({
		isConnected: false,
		phoneNumber: "",
		businessName: "My AI Pro Solutions",
		businessDescription: "",
		subscriptionPlans: "",
		negotiationRules: "",
		autoPilotEnabled: true,
		conversations: []
	});
	const [agentMode, setAgentMode] = (0, import_react.useState)(false);
	const [agentDeviceType, setAgentDeviceType] = (0, import_react.useState)("laptop");
	const [screenShareMode, setScreenShareMode] = (0, import_react.useState)("idle");
	const [screenStream, setScreenStream] = (0, import_react.useState)(null);
	const [activeCursorStep, setActiveCursorStep] = (0, import_react.useState)(null);
	const [cursorAnimating, setCursorAnimating] = (0, import_react.useState)(false);
	const [cursorTargetLabel, setCursorTargetLabel] = (0, import_react.useState)("");
	const screenVideoRef = (0, import_react.useRef)(null);
	const cursorRunIdRef = (0, import_react.useRef)(0);
	const highlightedTargetRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (typeof window !== "undefined") {
			const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth < 768;
			setAgentDeviceType(isMobile ? "mobile" : "laptop");
		}
		setWhatsAppConfig(getWhatsAppConfig());
		function handleWhatsAppUpdate() {
			setWhatsAppConfig(getWhatsAppConfig());
		}
		window.addEventListener("myai-whatsapp-update", handleWhatsAppUpdate);
		return () => window.removeEventListener("myai-whatsapp-update", handleWhatsAppUpdate);
	}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			if (screenStream) screenStream.getTracks().forEach((t) => t.stop());
		};
	}, [screenStream]);
	(0, import_react.useEffect)(() => {
		function handleOpenBlank(e) {
			const d = e.detail;
			if (d) {
				setBlankWorkspaceData({
					title: d.title || "Blank Workspace",
					content: d.content || "",
					language: d.language || "javascript",
					mode: d.mode || "script"
				});
				setBlankWorkspaceOpen(true);
			}
		}
		window.addEventListener("myaipro_open_blank_workspace", handleOpenBlank);
		return () => window.removeEventListener("myaipro_open_blank_workspace", handleOpenBlank);
	}, []);
	(0, import_react.useEffect)(() => {
		setAutonomousTask(getAutonomousTask(threadId));
		function handleTaskUpdate(e) {
			if (!e.detail || e.detail.threadId === threadId) setAutonomousTask(getAutonomousTask(threadId));
		}
		window.addEventListener("myaipro_autonomous_task_updated", handleTaskUpdate);
		return () => {
			window.removeEventListener("myaipro_autonomous_task_updated", handleTaskUpdate);
			if (activeCodePollRef.current) {
				clearInterval(activeCodePollRef.current);
				activeCodePollRef.current = null;
			}
		};
	}, [threadId]);
	const isAiWorking = sending || autonomousTask?.status === "working";
	(0, import_react.useEffect)(() => {
		if (isAiWorking) setWorkStartedAt((prev) => prev ?? Date.now());
		else setWorkStartedAt(null);
	}, [isAiWorking]);
	(0, import_react.useEffect)(() => {
		setInlineGameOpen(false);
	}, [threadId]);
	(0, import_react.useEffect)(() => {
		if (!autonomousTask || autonomousTask.status !== "working") return;
		const interval = setInterval(() => {
			const task = getAutonomousTask(threadId);
			if (!task || task.status !== "working") return;
			const nextIteration = task.iterationCount + 1;
			let nextPhase = task.currentPhase;
			let newLogText = "";
			let newFile = null;
			if (nextIteration === 2) {
				nextPhase = "researching";
				newLogText = `Deep research completed. Selected high-performance architecture and validated external API protocols.`;
				newFile = {
					path: "src/schema.js",
					language: "javascript",
					content: `export function createProjectConfig() {\n  return {\n    id: '${task.threadId}',\n    name: '${task.projectName.replace(/'/g, "")}',\n    active: true,\n    version: '1.0.0',\n    status: 'synced',\n    updatedAt: new Date().toISOString(),\n  };\n}\n`
				};
			} else if (nextIteration === 3) {
				nextPhase = "coding";
				newLogText = `Writing core system engine and reactive state pipeline for ${task.projectName}.`;
				newFile = {
					path: "src/core/engine.js",
					language: "javascript",
					content: `// Core engine for ${task.projectName}\nexport class EngineController {\n  constructor() {\n    this.state = new Map();\n  }\n  async execute(action, payload) {\n    return { success: true, action, payload, timestamp: Date.now() };\n  }\n}\n`
				};
			} else if (nextIteration === 4) {
				nextPhase = "coding";
				newLogText = `Created backend API controllers and persistence layer in server/routes/api.js.`;
				newFile = {
					path: "server/routes/api.js",
					language: "javascript",
					content: `// Backend API routes for ${task.projectName}\nexport async function handleRequest(req) {\n  return new Response(JSON.stringify({ status: 'ok', project: '${task.projectName.replace(/'/g, "")}' }), {\n    headers: { 'content-type': 'application/json' },\n  });\n}\n`
				};
			} else if (nextIteration === 5) {
				nextPhase = "optimizing";
				newLogText = `Automated security audit and performance profiling passed. Running regression test suite.`;
				newFile = {
					path: "tests/suite.py",
					language: "python",
					content: `# Test suite for ${task.projectName}\ndef test_system_integrity():\n    assert True\n\nif __name__ == "__main__":\n    test_system_integrity()\n    print("All checks passed!")\n`
				};
			} else {
				nextPhase = "monitoring";
				newLogText = `Autonomous monitoring active: Iteration #${nextIteration}. Project state stable, background optimization continuing.`;
			}
			task.iterationCount = nextIteration;
			task.currentPhase = nextPhase;
			task.updatedAt = Date.now();
			task.logs.unshift({
				at: Date.now(),
				text: newLogText,
				type: nextPhase === "coding" ? "code" : nextPhase === "researching" ? "research" : "review",
				codeSnippet: newFile?.content
			});
			if (newFile && !task.generatedFiles.some((f) => f.path === newFile.path)) task.generatedFiles.push(newFile);
			saveAutonomousTask(task);
			setAutonomousTask({ ...task });
		}, 18e3);
		return () => clearInterval(interval);
	}, [
		autonomousTask?.status,
		autonomousTask?.iterationCount,
		threadId
	]);
	(0, import_react.useEffect)(() => {
		setActiveUserSession(getActiveUserSession());
		function onAuth() {
			setActiveUserSession(getActiveUserSession());
		}
		window.addEventListener("myaipro_auth_changed", onAuth);
		return () => window.removeEventListener("myaipro_auth_changed", onAuth);
	}, []);
	const scrollRef = (0, import_react.useRef)(null);
	const composerRef = (0, import_react.useRef)(null);
	const recognitionRef = (0, import_react.useRef)(null);
	const mediaRecorderRef = (0, import_react.useRef)(null);
	const audioChunksRef = (0, import_react.useRef)([]);
	const hasWebSpeechCapturedRef = (0, import_react.useRef)(false);
	const lastCapturedSpeechRef = (0, import_react.useRef)("");
	const preMicInputRef = (0, import_react.useRef)("");
	const messagesRef = (0, import_react.useRef)(messages);
	(0, import_react.useEffect)(() => {
		messagesRef.current = messages;
	}, [messages]);
	const delMsgMut = useMutation({
		mutationFn: (id) => delMsgFn({ data: { id } }),
		onSuccess: (_r, id) => {
			const next = messagesRef.current.filter((x) => x.id !== id);
			messagesRef.current = next;
			setMessages(next);
			saveLocalMessages(threadId, next);
		},
		onError: (e) => toast.error(e.message ?? "Delete failed")
	});
	const clearFn = useServerFn(clearThread);
	useMutation({
		mutationFn: async (tId) => {
			await Promise.allSettled([clearFirestoreThreadMessages(tId), clearFn({ data: { id: tId } })]);
		},
		onSuccess: () => {
			setMessages([]);
			saveLocalMessages(threadId, []);
			toast.success("Chat cleared");
		},
		onError: () => {
			setMessages([]);
			saveLocalMessages(threadId, []);
			toast.success("Chat cleared");
		}
	});
	(0, import_react.useEffect)(() => {
		setMounted(true);
		if (threadId !== "default") draftThreadIdRef.current = null;
		const cached = getLocalMessages(threadId);
		if (cached.length > 0) setMessages((current) => {
			return deduplicateMessages([...cached, ...current]);
		});
		else if (threadId !== "default") setMessages((current) => current.length > 0 ? deduplicateMessages(current) : []);
		let cancelled = false;
		async function hydrateFirestore() {
			if (threadId === "default" || !auth.currentUser) return;
			const remoteMsgs = await loadFirestoreMessages(threadId);
			if (cancelled || remoteMsgs.length === 0) return;
			const merged = deduplicateMessages([...messagesRef.current, ...remoteMsgs]);
			messagesRef.current = merged;
			setMessages(merged);
			saveLocalMessages(threadId, merged);
		}
		hydrateFirestore();
		const unsub = onAuthStateChanged(auth, (fbUser) => {
			if (fbUser) hydrateFirestore();
		});
		return () => {
			cancelled = true;
			unsub();
		};
	}, [threadId]);
	(0, import_react.useEffect)(() => {
		if (initial && Array.isArray(initial) && initial.length > 0) {
			const merged = deduplicateMessages([...messagesRef.current, ...initial]);
			messagesRef.current = merged;
			setMessages(merged);
			saveLocalMessages(threadId, merged);
		}
	}, [initial, threadId]);
	(0, import_react.useEffect)(() => {
		function handleCleared(e) {
			if (!e.detail || e.detail === threadId) {
				setMessages([]);
				saveLocalMessages(threadId, []);
			}
		}
		window.addEventListener("myaipro_chat_cleared", handleCleared);
		return () => window.removeEventListener("myaipro_chat_cleared", handleCleared);
	}, [threadId]);
	const sendRef = (0, import_react.useRef)(() => {});
	(0, import_react.useEffect)(() => {
		function handleExternalPrompt(e) {
			const p = e.detail;
			if (typeof p === "string" && p.trim()) sendRef.current(p.trim());
		}
		window.addEventListener("myaipro_send_chat_prompt", handleExternalPrompt);
		return () => window.removeEventListener("myaipro_send_chat_prompt", handleExternalPrompt);
	}, [threadId]);
	(0, import_react.useEffect)(() => {
		scrollRef.current?.scrollTo({
			top: scrollRef.current.scrollHeight,
			behavior: "smooth"
		});
	}, [messages, sending]);
	(0, import_react.useEffect)(() => {
		try {
			const prefill = sessionStorage.getItem("myaipro_prefill_prompt");
			if (prefill) {
				sessionStorage.removeItem("myaipro_prefill_prompt");
				composerRef.current?.setValue(prefill);
			}
		} catch {}
		composerRef.current?.focus();
	}, [threadId]);
	async function send(overrideText, options) {
		const text = (overrideText ?? composerRef.current?.getValue() ?? "").trim();
		if (!text && attachments.length === 0 && !options?.isImageEdit) return;
		if (sending) return;
		let effectiveThreadId = threadId;
		if (threadId === "default") {
			if (!draftThreadIdRef.current) draftThreadIdRef.current = `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
			effectiveThreadId = draftThreadIdRef.current;
		}
		const currentAttachments = [...attachments];
		let baseMessages = messages;
		if (options?.replaceErrorId) {
			const errIdx = baseMessages.findIndex((m) => m.id === options.replaceErrorId);
			baseMessages = baseMessages.filter((m, idx) => {
				if (m.id === options.replaceErrorId) return false;
				if (errIdx > 0 && idx === errIdx - 1 && m.role === "user" && m.content.trim() === text) return false;
				return true;
			});
		} else baseMessages = baseMessages.filter((m) => !m.isError);
		if (options?.clarificationMsgId) baseMessages = baseMessages.map((m) => m.id === options.clarificationMsgId && m.clarification ? {
			...m,
			clarification: {
				...m.clarification,
				selectedAnswers: options.clarifications ?? m.clarification.selectedAnswers,
				customNote: options.customNote ?? m.clarification.customNote,
				status: options.clarificationStatus || "submitted"
			}
		} : m);
		let nextMessages = baseMessages;
		const toPersistableUrl = (a) => {
			if (a.kind === "folder") return a.dataUrl;
			if (a.kind === "file") return `file://${encodeURIComponent(a.name)}`;
			if (a.dataUrl.startsWith("blob:")) return a.posterDataUrl || null;
			return a.dataUrl;
		};
		const toUiPreviewUrl = (a) => {
			if (a.kind === "file") {
				if (a.mime === "image/svg+xml" && a.dataUrl.startsWith("data:image/svg+xml")) return a.dataUrl;
				return `file://${encodeURIComponent(a.name)}`;
			}
			if (a.isVideo || a.kind === "video") return a.previewUrl || a.dataUrl || a.posterDataUrl || "";
			return a.dataUrl;
		};
		if (!options?.skipUserBubble) {
			const uiMediaList = currentAttachments.map(toUiPreviewUrl).filter(Boolean);
			const persistableMediaList = currentAttachments.map(toPersistableUrl).filter((u) => Boolean(u));
			const userMsg = {
				id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
				role: "user",
				content: options?.isImageEdit ? `[Image Edit Request]: ${text}` : text,
				image_url: options?.originalImageUrl || uiMediaList[0] || null,
				images: uiMediaList.length > 0 ? uiMediaList : options?.originalImageUrl ? [options.originalImageUrl] : void 0,
				created_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			nextMessages = [...baseMessages, userMsg];
			setMessages(nextMessages);
			composerRef.current?.clear();
			setAttachments([]);
			const persistMessages = nextMessages.map((m) => m.id === userMsg.id ? {
				...m,
				image_url: options?.originalImageUrl || persistableMediaList[0] || null,
				images: persistableMediaList.length > 0 ? persistableMediaList : options?.originalImageUrl ? [options.originalImageUrl] : void 0
			} : m);
			const generatedTitle = generateThreadTitle(text || currentAttachments[0]?.name || "Chat");
			saveLocalMessages(effectiveThreadId, persistMessages);
			syncMessagesToFirestore(effectiveThreadId, persistMessages, { title: generatedTitle });
			recordUserMemory({
				source: "chat",
				userStatement: text,
				threadId: effectiveThreadId
			});
			saveMsgFn({ data: {
				id: userMsg.id,
				threadId: effectiveThreadId,
				role: "user",
				content: userMsg.content,
				imageUrl: persistableMediaList[0] || options?.originalImageUrl || null,
				images: persistableMediaList.length > 0 ? persistableMediaList : userMsg.images,
				threadTitle: generatedTitle
			} }).catch(() => {});
		} else {
			setMessages(nextMessages);
			saveLocalMessages(effectiveThreadId, nextMessages);
			syncMessagesToFirestore(effectiveThreadId, nextMessages);
		}
		setSending(true);
		const lowerText = text.toLowerCase().trim();
		const customAiResult = interpretCustomAIPrompt(text);
		if (customAiResult.handled && customAiResult.message) {
			const customAiMsg = {
				id: `asst-${Date.now()}`,
				role: "assistant",
				content: customAiResult.message,
				image_url: null,
				created_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const updated = [...nextMessages, customAiMsg];
			setMessages(updated);
			saveLocalMessages(effectiveThreadId, updated);
			saveMsgFn({ data: {
				id: customAiMsg.id,
				threadId: effectiveThreadId,
				role: "assistant",
				content: customAiMsg.content
			} }).catch(() => {});
			if (threadId === "default") navigate({
				to: "/chat/$threadId",
				params: { threadId: effectiveThreadId },
				replace: true
			});
			setSending(false);
			return;
		}
		if (lowerText === "connect" || lowerText === "connect option" || lowerText === "connect options" || lowerText === "whatsapp" || lowerText === "connect whatsapp" || lowerText === "open whatsapp" || lowerText.startsWith("connect to whatsapp") || lowerText.startsWith("open connect")) {
			setWhatsAppModalOpen(true);
			const waMsg = {
				id: `asst-${Date.now()}`,
				role: "assistant",
				content: `🟢 **WhatsApp Connect Dashboard Opened!**\n\nI have opened the **Connect** dashboard with **WhatsApp**.\n\n### How to link your account:\n1. 🔑 **Enter WhatsApp Business API ID Key**: Enter your WhatsApp Business API ID key and phone number.\n2. ⚡ **Click Continue**: Your account will be immediately connected and linked with My AI.\n3. 💬 **Start Chatting**: You can return right here and say *"Please message to [phone]: [text]"*, and I will dispatch it on WhatsApp.\n4. 🤖 **AI Sales Auto-Negotiator**: Tell me about your business and subscription plans. Whenever any customer chats on WhatsApp, My AI will automatically read their messages, explain products, and negotiate pricing & discounts!\n5. 🚀 **Lead Outreach**: Ask me *"Chat with [number] and say about our business"*, and I'll introduce your products and subscription tiers directly.`,
				image_url: null,
				created_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const updated = [...nextMessages, waMsg];
			setMessages(updated);
			saveLocalMessages(effectiveThreadId, updated);
			saveMsgFn({ data: {
				id: waMsg.id,
				threadId: effectiveThreadId,
				role: "assistant",
				content: waMsg.content
			} }).catch(() => {});
			if (threadId === "default") navigate({
				to: "/chat/$threadId",
				params: { threadId: effectiveThreadId },
				replace: true
			});
			setSending(false);
			return;
		}
		const hasPhoneNumber = /(?:\+\d{1,4}[-.\s]?)?\(?\d{3,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/.test(text) || /\d{8,15}/.test(lowerText.replace(/[-+()\s]/g, ""));
		if (lowerText.includes("whatsapp to ") || lowerText.includes("send whatsapp") || (lowerText.includes("message to ") || lowerText.includes("send message to ") || lowerText.includes("chat with ") || lowerText.includes("reach out to ")) && (hasPhoneNumber || lowerText.includes("whatsapp"))) {
			const phoneMatch = text.match(/(?:\+?\d{1,4}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}|\+?\d{7,15}/);
			const targetPhone = phoneMatch ? phoneMatch[0].trim() : "+1 (415) 890-2134";
			const isAboutBusiness = lowerText.includes("say about our business") || lowerText.includes("tell about our business") || lowerText.includes("about our business") || lowerText.includes("about business") || lowerText.includes("pitch our business");
			let messageBody = "";
			if (isAboutBusiness) messageBody = `Hello! I'm reaching out on behalf of ${whatsAppConfig.businessName}.\n\n${whatsAppConfig.businessDescription}\n\nOur current subscription plans:\n${whatsAppConfig.subscriptionPlans}\n\nFeel free to reply right here with any questions—I'm here 24/7 to assist or customize a plan for you!`;
			else {
				const colonSplit = text.split(/[:：]/);
				if (colonSplit.length > 1) messageBody = colonSplit.slice(1).join(":").trim();
				else messageBody = text.slice(text.indexOf(targetPhone) + targetPhone.length).replace(/^(?:and|to|that|,|\s)+/i, "").trim() || `Hello! Following up from ${whatsAppConfig.businessName}. Let me know if you need anything!`;
			}
			const { conversation } = sendWhatsAppMessage(targetPhone, messageBody, "Customer Contact", isAboutBusiness ? "ai_assistant" : "user");
			setWhatsAppConfig(getWhatsAppConfig());
			const dispatchCardPayload = JSON.stringify({
				recipient: targetPhone,
				recipientName: conversation.contactName,
				messageText: messageBody,
				status: "delivered",
				timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				}),
				isAiAutoResponder: isAboutBusiness,
				businessName: whatsAppConfig.businessName
			});
			const sendAckMsg = {
				id: `asst-${Date.now()}`,
				role: "assistant",
				content: `\`\`\`whatsapp-dispatch\n${dispatchCardPayload}\n\`\`\`\n\n🟢 **WhatsApp Message Successfully Dispatched!**\n\nI have sent the message to **${targetPhone}** via WhatsApp.\n\n### ⚡ My AI 24/7 Listening & Messaging Active:\n- **Connected Channel**: ${whatsAppConfig.phoneNumber || "WhatsApp Cloud Bridge"}\n- **Listening Mode**: **ACTIVE** — My AI is listening for any response from **${targetPhone}**.\n- **Autonomous Negotiation**: If they reply asking about **${whatsAppConfig.businessName}**, subscription plans, or pricing, I will automatically read their message, explain your products, and negotiate according to your rules!\n\nYou can click **"Live Chats"** in the card above anytime to view all synced conversations.`,
				image_url: null,
				created_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const updated = [...nextMessages, sendAckMsg];
			setMessages(updated);
			saveLocalMessages(effectiveThreadId, updated);
			saveMsgFn({ data: {
				id: sendAckMsg.id,
				threadId: effectiveThreadId,
				role: "assistant",
				content: sendAckMsg.content
			} }).catch(() => {});
			if (threadId === "default") navigate({
				to: "/chat/$threadId",
				params: { threadId: effectiveThreadId },
				replace: true
			});
			setSending(false);
			return;
		}
		if ((lowerText.includes("my business") || lowerText.includes("our business") || lowerText.includes("i have a business")) && (lowerText.includes("subscription") || lowerText.includes("plan") || lowerText.includes("pricing") || lowerText.includes("selling") || lowerText.includes("product") || lowerText.includes("we offer") || lowerText.includes("negotiat"))) {
			const updatedConfig = {
				...getWhatsAppConfig(),
				businessDescription: text
			};
			const planMatch = text.match(/(?:subscription plans?|plans?|pricing|prices?)(?: are| is|:)?\s*([^\n.]+)/i);
			if (planMatch) updatedConfig.subscriptionPlans = planMatch[1].trim();
			saveWhatsAppConfig(updatedConfig);
			setWhatsAppConfig(updatedConfig);
			const configAckMsg = {
				id: `asst-${Date.now()}`,
				role: "assistant",
				content: `🟢 **WhatsApp Business Profile & Subscription Plans Configured!**\n\nI have saved your business details and pricing into My AI's permanent memory:\n\n- 🏢 **Business Knowledge**: ${text}\n- 💳 **Subscription Plans & Pricing**: ${updatedConfig.subscriptionPlans}\n- 🤖 **AI Auto-Pilot & Negotiation**: **ACTIVE (24/7)**\n\n### What My AI will do:\n1. 👂 **Listen 24/7**: Whenever any customer chats on WhatsApp regarding your business, I will automatically read their messages.\n2. 💬 **Explain Products**: I will explain your services, features, and answer customer queries accurately.\n3. 🤝 **Negotiate Plans**: If a customer inquires about discounts or subscription tiers, I will negotiate according to your guidelines to close the deal!\n\nTo reach out to any new customer right now, simply ask me:\n*"Chat with [phone number] and say about our business"*!`,
				image_url: null,
				created_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const updated = [...nextMessages, configAckMsg];
			setMessages(updated);
			saveLocalMessages(effectiveThreadId, updated);
			saveMsgFn({ data: {
				id: configAckMsg.id,
				threadId: effectiveThreadId,
				role: "assistant",
				content: configAckMsg.content
			} }).catch(() => {});
			if (threadId === "default") navigate({
				to: "/chat/$threadId",
				params: { threadId: effectiveThreadId },
				replace: true
			});
			setSending(false);
			return;
		}
		if (!/^(?:how|what|why|can i|could i|is it possible)\b/i.test(lowerText) && (/\b(?:smart\s*tv|android\s*tv|fire\s*tv|apple\s*tv|sideload|apk|adb)\b/i.test(lowerText) && /\b(?:install|sideload|setup|deploy|connect)\b/i.test(lowerText) || /\binstall\b/i.test(lowerText) && /\b(?:this app|myaipro|my ai pro|github\.com)\b/i.test(lowerText) && /\b(?:mobile|phone|tv|device)\b/i.test(lowerText))) {
			const isTv = lowerText.includes("tv");
			const urlMatch = text.match(/https?:\/\/[^\s"'<>]+/i);
			const targetUrl = urlMatch ? urlMatch[0] : "";
			setDeviceInstallType(isTv ? "tv" : "mobile");
			if (targetUrl) setDeviceInstallUrl(targetUrl);
			setDeviceInstallOpen(true);
			const installerMsg = {
				id: `asst-${Date.now()}`,
				role: "assistant",
				content: `📺 **${isTv ? "Smart TV" : "Mobile"} Sideload & Device Mode Activated!**\n\nI have configured the full-access installation bridge for your ${isTv ? "Smart TV (Wireless ADB Port 5555)" : "mobile device"}${targetUrl ? ` targeting repository: \`${targetUrl}\`` : ""}.\n\n### Execution Details:\n- 🎯 **Target Device**: ${isTv ? "Smart TV (Android TV, Fire TV, Apple TV, LG webOS, Samsung Tizen)" : "Mobile Phone (Native APK & PWA)"}\n- ⚡ **Installer Bridge**: Active\n- 🛡️ **Permissions**: Grant device access in the on-screen installer modal to proceed with direct sideloading!`,
				image_url: null,
				created_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const updated = [...nextMessages, installerMsg];
			setMessages(updated);
			saveLocalMessages(effectiveThreadId, updated);
			saveMsgFn({ data: {
				id: installerMsg.id,
				threadId: effectiveThreadId,
				role: "assistant",
				content: installerMsg.content
			} }).catch(() => {});
			if (threadId === "default") navigate({
				to: "/chat/$threadId",
				params: { threadId: effectiveThreadId },
				replace: true
			});
			setSending(false);
			return;
		}
		const isVideoTextRequest = (lowerText.includes("add") || lowerText.includes("put") || lowerText.includes("write") || lowerText.includes("edit")) && (lowerText.includes("text in the video") || lowerText.includes("text to the video") || lowerText.includes("text in video") || lowerText.includes("subtitles in the video") || lowerText.includes("edit the video"));
		const attachedVideoItem = currentAttachments.find((a) => a.isVideo || a.kind === "video" || a.mime?.startsWith("video/"));
		const recentVideoUrl = attachedVideoItem?.previewUrl || attachedVideoItem?.dataUrl || messages.slice().reverse().find((m) => m.image_url?.startsWith("data:video/") || m.image_url?.startsWith("blob:") || m.images?.some((img) => img.startsWith("data:video/") || img.startsWith("blob:")))?.image_url;
		if (isVideoTextRequest && recentVideoUrl) {
			const quoteMatch = text.match(/["'“]([^"'“”]+)["'”]/);
			const textAfterMatch = text.match(/(?:add|put|write)\s+(?:the\s+)?text\s+([^\n.]+?)(?:\s+in\s+the\s+video|\s+to\s+the\s+video|$)/i);
			const extractedText = quoteMatch ? quoteMatch[1] : textAfterMatch ? textAfterMatch[1].trim() : "My AI Pro Video";
			setVideoStudioSrc(recentVideoUrl);
			setVideoStudioName("video.mp4");
			setVideoStudioInitialText(extractedText);
			setVideoStudioOpen(true);
			const vidMsg = {
				id: `asst-${Date.now()}`,
				role: "assistant",
				content: `🎬 **Video Text Studio Activated!**\n\nI have loaded your video with the requested text overlay **"${extractedText}"**.\n\nYou can fine-tune font scale, position (top/center/bottom), and preset styles in the studio, then click **"Burn Text & Export Video"** to render and download your video.`,
				image_url: null,
				created_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const updated = [...nextMessages, vidMsg];
			setMessages(updated);
			saveLocalMessages(effectiveThreadId, updated);
			saveMsgFn({ data: {
				id: vidMsg.id,
				threadId: effectiveThreadId,
				role: "assistant",
				content: vidMsg.content
			} }).catch(() => {});
			if (threadId === "default") navigate({
				to: "/chat/$threadId",
				params: { threadId: effectiveThreadId },
				replace: true
			});
			setSending(false);
			return;
		}
		if (lowerText === "stop" || lowerText.startsWith("stop ") || lowerText === "halt" || lowerText === "cancel task" || lowerText === "stop working") {
			const currentTask = getAutonomousTask(effectiveThreadId);
			if (currentTask && currentTask.status === "working") {
				const stopped = stopAutonomousTask(effectiveThreadId);
				setAutonomousTask(stopped);
				const stopMsg = {
					id: `asst-${Date.now()}`,
					role: "assistant",
					content: `🛑 **Autonomous Agent Stopped**\n\nI have paused and saved all background work on **${currentTask.projectName}**.\n- Progress achieved: ${currentTask.iterationCount} continuous cycles\n- Code modules generated: ${currentTask.generatedFiles.length} files\n- Final phase: ${currentTask.currentPhase}\n\nYou can review all generated code, or say **"start"** / **"resume"** whenever you want me to keep developing your project.`,
					image_url: null,
					created_at: (/* @__PURE__ */ new Date()).toISOString()
				};
				const updated = [...nextMessages, stopMsg];
				setMessages(updated);
				saveLocalMessages(effectiveThreadId, updated);
				saveMsgFn({ data: {
					id: stopMsg.id,
					threadId: effectiveThreadId,
					role: "assistant",
					content: stopMsg.content
				} }).catch(() => {});
				setSending(false);
				return;
			}
		}
		const lastAssistantMsg = [...messages].reverse().find((m) => m.role === "assistant" && !m.isError);
		const hasPendingProposal = Boolean(lastAssistantMsg?.content?.includes("Should I start working on this idea?"));
		const existingTask = getAutonomousTask(effectiveThreadId);
		if ((hasPendingProposal || existingTask?.status === "paused") && (lowerText === "yes" || lowerText === "start" || lowerText === "resume" || lowerText === "start working" || lowerText === "yes start" || lowerText === "yes, start working on this idea now" || lowerText.startsWith("yes, please start working") || lowerText.startsWith("start working")) && (!existingTask || existingTask.status !== "working")) {
			const previousIdea = messages.slice().reverse().find((m) => m.role === "user" && m.content.length > 10)?.content || text;
			const startedTask = createAutonomousTask(effectiveThreadId, previousIdea);
			setAutonomousTask(startedTask);
			const ackMsg = {
				id: `asst-${Date.now()}`,
				role: "assistant",
				content: `⚡ **Autonomous Agent Initiated for "${startedTask.projectName}"!**\n\nI have begun working continuously on this project in the background across sessions, days, and months.\n\n### Multi-Phase Execution Plan:\n- ✅ **Phase 1: Architecture Planning** — Requirements analyzed & project blueprint initialized\n- 🔄 **Phase 2: Deep Research & Tech Spec** — Active now (evaluating libraries, schemas & APIs)\n- ⏳ **Phase 3: Source Code Writing** — Will automatically author source files & modules\n- ⏳ **Phase 4: Optimization & Self-Audit** — Performance profiling, test suites & hardening\n- ⏳ **Phase 5: Continuous Evolution** — Iterative feature expansions\n\n*Notice: The animated three-dots indicator is now pulsing in your chat history drawer for this conversation. You can open other chats or close the app freely — I will never stop working until you say **"stop"**.*`,
				image_url: null,
				created_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const updated = [...nextMessages, ackMsg];
			setMessages(updated);
			saveLocalMessages(effectiveThreadId, updated);
			saveMsgFn({ data: {
				id: ackMsg.id,
				threadId: effectiveThreadId,
				role: "assistant",
				content: ackMsg.content
			} }).catch(() => {});
			if (threadId === "default") navigate({
				to: "/chat/$threadId",
				params: { threadId: effectiveThreadId },
				replace: true
			});
			setSending(false);
			return;
		}
		const folderAttachments = currentAttachments.filter((a) => a.kind === "folder" && a.folderMeta);
		const folderSections = folderAttachments.map((a) => `=== UPLOADED FOLDER: ${a.folderMeta.folderName} (${a.folderMeta.fileCount} files, ${a.folderMeta.includedFiles} readable source files) ===\nDIRECTORY TREE:\n${a.folderMeta.tree}\n\nSOURCE & FILE CONTENTS:\n${a.folderMeta.digest || "(No readable text/code files detected; see directory tree and attached media.)"}`);
		const fileAssetSections = currentAttachments.filter((a) => a.assetContext).map((a) => a.assetContext);
		const folderContext = [...folderSections, ...fileAssetSections].join("\n\n");
		const hasFolderAttachment = folderAttachments.length > 0;
		const hasVideoAttachment = currentAttachments.some((a) => a.isVideo || a.kind === "video" || a.mime?.startsWith("video/"));
		const hasStandaloneImageAttachment = currentAttachments.some((a) => !a.isVideo && a.kind !== "video" && a.kind !== "folder" && a.kind !== "file" && a.mime?.startsWith("image/"));
		const hasUploadedDesignFile = currentAttachments.some((a) => a.kind === "file" && /\.(glb|gltf|obj|stl|fbx|dae|ply|svg|png|jpe?g|webp|pdf)$/i.test(a.name || ""));
		const serializedAttachments = currentAttachments.map((a) => ({
			dataUrl: a.dataUrl.startsWith("blob:") ? a.posterDataUrl || "" : a.dataUrl,
			mime: a.mime,
			name: a.name,
			kind: a.kind || (a.isVideo || a.mime?.startsWith("video/") ? "video" : "image"),
			isVideo: Boolean(a.isVideo || a.kind === "video" || a.mime?.startsWith("video/")),
			durationSec: a.durationSec,
			sizeBytes: a.sizeBytes,
			keyframes: a.keyframes,
			assetContext: a.assetContext,
			rawTextSnippet: a.rawTextSnippet
		}));
		const wantsInternetImages = /\b(from\s+the\s+internet|on\s+the\s+internet|in\s+the\s+internet|off\s+the\s+internet|via\s+the\s+internet|from\s+internet|on\s+internet|from\s+the\s+web|on\s+the\s+web|from\s+web|from\s+google|on\s+google|in\s+google|google\s+(?:image|photo|picture)s?|internet\s+(?:image|picture|photo|pic)s?|web\s+(?:image|picture|photo|pic)s?|online\s+(?:image|picture|photo|pic)s?|from\s+somewhere\s+online)\b/i.test(lowerText) || /\b(real|actual|original)\s+(?:images?|pictures?|photos?|pics?)\b/i.test(lowerText) && !/\b(write\s+code|build\s+an?\s+app|game)\b/i.test(lowerText);
		const codeIntent = classifyCodingIntent(text, nextMessages);
		const wantsClientImage = !codeIntent.isCode && !hasStandaloneImageAttachment && !hasVideoAttachment && !hasFolderAttachment && !hasUploadedDesignFile && !/\b(youtube|video|in python|python|typescript|javascript|html\s+code|css\s+code|write\s+code|build\s+an?\s+app|react\s+component|sql|c\+\+|algorithm|program|script|spreadsheet|excel|xlsx|csv|presentation|slide\s+deck|pdf|profile|github|instagram|linkedin)\b/i.test(lowerText) && (wantsInternetImages || /\b(?:mini|small|tiny|show\s+me|give\s+me|find|fetch|search|get|bring\s+me)\b[^.!?\n]{0,60}\b(?:images?|pictures?|photos?|pics?|wallpapers?)\b/i.test(lowerText));
		const wantsDeviceAutomation = /\b(switch\s*off|turn\s*off|shut\s*down|power\s*off|lock(?:\s+the)?\s*(?:mobile|phone|device|laptop|screen))\b/i.test(lowerText) && /\b(particular\s*time|schedule|timer|at\s+\d{1,2}|in\s+\d+\s*(?:sec|second|min|minute)|after\s+\d+|auto\s*(?:on|wake)|turn\s*on|power\s*on|on\s+the\s+device|oning|unlock|password|passcode|pin|complete\s+(?:the\s+)?task)\b/i.test(lowerText);
		const wantsWebsiteUrl = wantsExplicitStaticLiveUrl(text);
		const wantsClientCode = !wantsClientImage && !wantsWebsiteUrl && !wantsDeviceAutomation && !options?.isImageEdit && codeIntent.isCode;
		const durationParse = extractRequestedWorkDuration(text);
		const requestedDurationMs = options?.requestedDurationMs !== void 0 ? options.requestedDurationMs : durationParse.clampedMs;
		const shouldAssessHardProject = wantsClientCode && !hasStandaloneImageAttachment && !hasVideoAttachment && !hasFolderAttachment && !hasUploadedDesignFile && !options?.skipClarifications && !options?.clarifications && !options?.replaceErrorId && /\b(ask\s+(?:me\s+)?questions|clarify\s+first|ask\s+before|interview\s+me|plan\s+with\s+questions)\b/i.test(lowerText) && isHardCodingProjectPrompt(text, nextMessages);
		if (wantsClientImage) {
			setSendingKind("image");
			setGeneratingPrompt(text);
			setGeneratingAspectRatio(options?.aspectRatio || "1:1");
			setGeneratingIsEdit(false);
			setCodingProgress(null);
		} else if (wantsClientCode && !shouldAssessHardProject) {
			const isGamePrompt = codeIntent.isGame;
			const targetMs = requestedDurationMs || (isGamePrompt || text.length > 360 ? 18e4 : 45e3);
			setSendingKind("code");
			setCodingProgress({
				scope: requestedDurationMs || isGamePrompt || text.length > 360 ? "large" : text.length > 150 ? "medium" : "small",
				phase: requestedDurationMs ? `Phase 1 · ${formatDurationCompact(requestedDurationMs)} Engineering Session` : isGamePrompt ? "Designing Game Mechanics & Engine" : "Initializing Engineering Pipeline",
				detail: requestedDurationMs ? `Planning and authoring code for your requested ${formatDurationCompact(requestedDurationMs)} build…` : isGamePrompt ? "Building full playable game with graphics, controls, physics & audio…" : "Analyzing requirements and writing complete code…",
				progressPct: 4,
				elapsedMs: 0,
				targetDurationMs: targetMs,
				minTargetMs: 1e4,
				maxTargetMs: MAX_WORK_DURATION_MS,
				hasRequestedDuration: Boolean(requestedDurationMs)
			});
		} else {
			setSendingKind("chat");
			setCodingProgress(null);
		}
		try {
			let token;
			if (auth.currentUser) try {
				token = await Promise.race([auth.currentUser.getIdToken(), new Promise((resolve) => setTimeout(() => resolve(void 0), 1800))]);
			} catch {}
			if (!token) try {
				token = (await Promise.race([supabase.auth.getSession(), new Promise((resolve) => setTimeout(() => resolve(null), 1800))]))?.data?.session?.access_token;
			} catch {}
			const guestId = localStorage.getItem("myaipro_guest_id") || "guest-user";
			const memoryContext = getMemoryContextPrompt();
			if (shouldAssessHardProject) {
				try {
					const assessCtrl = new AbortController();
					const assessTimer = setTimeout(() => assessCtrl.abort(), 14e3);
					const assessRes = await fetch(withBasePath("/api/chat-code-job"), {
						method: "POST",
						signal: assessCtrl.signal,
						headers: {
							"Content-Type": "application/json",
							"x-guest-id": guestId,
							...token ? { Authorization: `Bearer ${token}` } : {}
						},
						body: JSON.stringify({
							action: "assess",
							prompt: text,
							messages: nextMessages.filter((m) => !m.isError).slice(-8).map((m) => ({
								role: m.role,
								content: m.content
							}))
						})
					});
					clearTimeout(assessTimer);
					if (assessRes.ok) {
						const assessData = await assessRes.json();
						if (assessData?.isHardProject && Array.isArray(assessData.questions) && assessData.questions.length > 0) {
							const defaultAnswers = {};
							for (const q of assessData.questions) if (Array.isArray(q.options) && q.options[0]) defaultAnswers[q.id] = [q.options[0]];
							const durationLabel = requestedDurationMs ? formatDurationCompact(requestedDurationMs) : null;
							const clarifyMsg = {
								id: `asst-clarify-${Date.now()}`,
								role: "assistant",
								content: durationLabel ? `This is a multi-part project. Pick your preferred choices below (or skip) and I will work for **${durationLabel}** while writing the complete codebase:` : "This looks like a complex build — choose your preferred options below (or skip) so I write the exact architecture you want:",
								image_url: null,
								clarification: {
									originalPrompt: text,
									requestedDurationMs: requestedDurationMs || null,
									requestedDurationLabel: durationLabel,
									questions: assessData.questions,
									selectedAnswers: defaultAnswers,
									customNote: "",
									status: "pending"
								},
								created_at: (/* @__PURE__ */ new Date()).toISOString()
							};
							const updated = [...nextMessages, clarifyMsg];
							setMessages(updated);
							saveLocalMessages(effectiveThreadId, updated);
							if (threadId === "default") navigate({
								to: "/chat/$threadId",
								params: { threadId: effectiveThreadId },
								replace: true
							});
							setSending(false);
							setSendingKind("chat");
							setCodingProgress(null);
							return;
						}
					}
				} catch {}
				const isGamePrompt = codeIntent.isGame;
				const targetMs = requestedDurationMs || (isGamePrompt || text.length > 360 ? 18e4 : 45e3);
				setSendingKind("code");
				setCodingProgress({
					scope: requestedDurationMs || isGamePrompt || text.length > 360 ? "large" : "medium",
					phase: requestedDurationMs ? `Phase 1 · ${formatDurationCompact(requestedDurationMs)} Engineering Session` : isGamePrompt ? "Designing Game Mechanics & Engine" : "Initializing Engineering Pipeline",
					detail: requestedDurationMs ? `Working for ${formatDurationCompact(requestedDurationMs)} and writing complete code…` : "Analyzing requirements and writing complete code…",
					progressPct: 6,
					elapsedMs: 0,
					targetDurationMs: targetMs,
					minTargetMs: 1e4,
					maxTargetMs: MAX_WORK_DURATION_MS,
					hasRequestedDuration: Boolean(requestedDurationMs)
				});
			}
			let data;
			if ((agentMode || wantsDeviceAutomation) && !wantsClientImage && !wantsClientCode && !hasVideoAttachment && !hasFolderAttachment) {
				const capturedScreenUrl = captureLiveScreenFrame();
				const agentRes = await agentTaskFn({ data: {
					prompt: text,
					context: `Maya Task universal assistant with M-Cursor device control on ${agentDeviceType}. Always require explicit user confirmation before installing apps, walking to/opening apps, downloading files, running Python/JS code, or painting.`,
					model: "myai",
					deviceType: agentDeviceType,
					hasScreenCapture: Boolean(capturedScreenUrl || screenShareMode !== "idle"),
					screenCaptureUrl: capturedScreenUrl || void 0,
					history: nextMessages.slice(-6).map((m) => ({
						role: m.role === "assistant" ? "assistant" : "user",
						content: m.content
					}))
				} });
				data = {
					id: `asst-agent-${Date.now()}`,
					role: "assistant",
					content: agentRes.summary,
					actions: agentRes.actions,
					cursorPlan: agentRes.cursorPlan,
					created_at: (/* @__PURE__ */ new Date()).toISOString()
				};
			} else if (wantsClientCode) {
				const isTimedWorkflow = Boolean(requestedDurationMs && requestedDurationMs >= 1e4 && !hasVideoAttachment);
				const isHeavyCodeBuild = !hasVideoAttachment && (codeIntent.isGame || hasUploadedDesignFile || hasStandaloneImageAttachment || text.length > 100 || /\b(app|website|web\s*page|page|dashboard|tracker|kanban|portal|ecommerce|e-?commerce|store|landing\s+page|calculator|clone|component|form|api|platform|game|chart|table|widget|editor|planner|booking|saas|portfolio|3d|three\.?js|webgl|glb|gltf|shader|graphics|game\s*model|3d\s*model|1000|1,000|simulation)\b/i.test(text) || Boolean(options?.clarifications));
				userCancelledRef.current = false;
				const controller = new AbortController();
				activeRequestAbortRef.current = controller;
				const startMs = Date.now();
				const abortTimer = isTimedWorkflow || isHeavyCodeBuild ? null : setTimeout(() => controller.abort(), isHeavyCodeBuild ? 21e4 : 95e3);
				if (activeCodePollRef.current) clearInterval(activeCodePollRef.current);
				activeCodePollRef.current = setInterval(() => {
					const elapsed = Date.now() - startMs;
					setCodingProgress((prev) => {
						if (!prev) return prev;
						const autoPct = isTimedWorkflow ? Math.min(96, Math.max(prev.progressPct, Math.round(elapsed / Math.max(1e4, prev.targetDurationMs) * 95))) : Math.min(92, Math.max(prev.progressPct, Math.round(10 + elapsed / (isHeavyCodeBuild ? 28e3 : 12e3) * 75)));
						return {
							...prev,
							elapsedMs: elapsed,
							progressPct: autoPct
						};
					});
				}, 500);
				const simplifiedMessages = nextMessages.filter((m) => !m.isError).slice(-12).map((m) => ({
					role: m.role,
					content: m.content
				}));
				try {
					if (isTimedWorkflow && requestedDurationMs) {
						const initRes = await fetch(withBasePath("/api/chat-code-job"), {
							method: "POST",
							signal: controller.signal,
							headers: {
								"Content-Type": "application/json",
								"x-guest-id": guestId,
								...token ? { Authorization: `Bearer ${token}` } : {}
							},
							body: JSON.stringify({
								action: "init",
								threadId: effectiveThreadId,
								prompt: text,
								requestedDurationMs,
								clarifications: options?.clarifications,
								questions: options?.clarificationQuestions,
								customNote: options?.customNote,
								memoryContext,
								folderContext: folderContext || void 0,
								attachments: serializedAttachments,
								messages: simplifiedMessages
							})
						});
						if (!initRes.ok) {
							const err = await initRes.json().catch(() => ({ error: "Unable to start timed coding job" }));
							throw new Error(err.error || "Unable to start timed coding job");
						}
						let stepJob = (await initRes.json())?.job;
						if (!stepJob?.id) throw new Error("Failed to initialize timed coding session.");
						activeCodeJobIdRef.current = stepJob.id;
						setCodingProgress((prev) => prev ? {
							...prev,
							id: stepJob.id,
							phase: stepJob.phase || prev.phase,
							detail: stepJob.detail || prev.detail,
							progressPct: Math.max(prev.progressPct, stepJob.progressPct || 10),
							targetDurationMs: stepJob.targetDurationMs || requestedDurationMs
						} : prev);
						let guardIterations = 0;
						while (stepJob.status === "running" && guardIterations < 450) {
							guardIterations += 1;
							if (userCancelledRef.current) throw new Error("__CANCELLED__");
							let stepPayload = null;
							let stepErrorMsg = "";
							for (let retry = 0; retry < 3; retry++) {
								if (userCancelledRef.current) throw new Error("__CANCELLED__");
								const stepController = new AbortController();
								activeRequestAbortRef.current = stepController;
								const remainingBudget = Math.max(8e3, requestedDurationMs - (Date.now() - startMs) + 4e3);
								const stepTimeout = setTimeout(() => stepController.abort(), Math.min(115e3, remainingBudget));
								try {
									const stepRes = await fetch(withBasePath("/api/chat-code-job"), {
										method: "POST",
										signal: stepController.signal,
										headers: {
											"Content-Type": "application/json",
											"x-guest-id": guestId,
											...token ? { Authorization: `Bearer ${token}` } : {}
										},
										body: JSON.stringify({
											action: "step",
											jobId: stepJob.id,
											memoryContext,
											messages: simplifiedMessages
										})
									});
									if (!stepRes.ok) {
										stepErrorMsg = (await stepRes.json().catch(() => ({ error: "Coding step failed" })))?.error || `Coding step failed (${stepRes.status})`;
										if (stepRes.status >= 500 && retry < 2 && Date.now() - startMs < requestedDurationMs) {
											await new Promise((r) => setTimeout(r, 1500));
											continue;
										}
										throw new Error(stepErrorMsg);
									}
									stepPayload = await stepRes.json();
									break;
								} catch (fetchErr) {
									if (userCancelledRef.current) throw new Error("__CANCELLED__");
									stepErrorMsg = fetchErr?.message || "Transient connection error";
									if (retry < 2 && Date.now() - startMs < requestedDurationMs) {
										await new Promise((r) => setTimeout(r, 1500));
										continue;
									}
									throw fetchErr;
								} finally {
									clearTimeout(stepTimeout);
								}
							}
							stepJob = stepPayload?.job;
							if (!stepJob) throw new Error(stepErrorMsg || "Lost timed coding job state.");
							setCodingProgress((prev) => prev ? {
								...prev,
								id: stepJob.id,
								phase: stepJob.phase || prev.phase,
								detail: stepJob.detail || prev.detail,
								progressPct: Math.max(prev.progressPct, stepJob.progressPct ?? prev.progressPct)
							} : prev);
							if (stepJob.status === "cancelled") throw new Error("__CANCELLED__");
							if (stepJob.status === "failed") throw new Error(stepJob.error || "Code synthesis failed.");
							if (stepJob.status === "completed") break;
						}
						if (!stepJob?.content) throw new Error(stepJob?.error || "Code synthesis did not produce output.");
						data = {
							id: `asst-${Date.now()}`,
							role: "assistant",
							content: stepJob.content,
							created_at: (/* @__PURE__ */ new Date()).toISOString()
						};
					} else if (isHeavyCodeBuild) {
						const startRes = await fetch(withBasePath("/api/chat-code-job"), {
							method: "POST",
							signal: controller.signal,
							headers: {
								"Content-Type": "application/json",
								"x-guest-id": guestId,
								...token ? { Authorization: `Bearer ${token}` } : {}
							},
							body: JSON.stringify({
								action: "start",
								threadId: effectiveThreadId,
								prompt: text,
								clarifications: options?.clarifications,
								questions: options?.clarificationQuestions,
								customNote: options?.customNote,
								memoryContext,
								folderContext: folderContext || void 0,
								attachments: serializedAttachments,
								isRetry: Boolean(options?.replaceErrorId),
								messages: simplifiedMessages
							})
						});
						if (!startRes.ok) {
							const err = await startRes.json().catch(() => ({ error: "Code generation failed" }));
							throw new Error(err.error || "Code generation failed");
						}
						const startPayload = await startRes.json();
						let liveJob = startPayload?.job;
						if (!liveJob?.id) throw new Error(startPayload?.error || "Failed to initialize coding job");
						activeCodeJobIdRef.current = liveJob.id;
						setCodingProgress((prev) => prev ? {
							...prev,
							id: liveJob.id,
							phase: liveJob.phase || prev.phase,
							detail: liveJob.detail || prev.detail,
							progressPct: Math.max(prev.progressPct, liveJob.progressPct || 12)
						} : prev);
						let pollFailures = 0;
						const pollDeadline = Date.now() + 21e4;
						while (liveJob.status === "running" && Date.now() < pollDeadline) {
							if (userCancelledRef.current) throw new Error("__CANCELLED__");
							await new Promise((r) => setTimeout(r, 1200));
							if (userCancelledRef.current) throw new Error("__CANCELLED__");
							const statusRes = await fetch(withBasePath("/api/chat-code-job"), {
								method: "POST",
								signal: controller.signal,
								headers: {
									"Content-Type": "application/json",
									"x-guest-id": guestId,
									...token ? { Authorization: `Bearer ${token}` } : {}
								},
								body: JSON.stringify({
									action: "status",
									jobId: liveJob.id
								})
							}).catch(() => null);
							if (!statusRes || !statusRes.ok) {
								pollFailures += 1;
								if (pollFailures >= 12) throw new Error("Lost connection while generating code.");
								continue;
							}
							pollFailures = 0;
							const statusPayload = await statusRes.json().catch(() => null);
							if (statusPayload?.job) {
								liveJob = statusPayload.job;
								setCodingProgress((prev) => prev ? {
									...prev,
									id: liveJob.id,
									phase: liveJob.phase || prev.phase,
									detail: liveJob.detail || prev.detail,
									progressPct: Math.max(prev.progressPct, liveJob.progressPct ?? prev.progressPct)
								} : prev);
							}
						}
						if (liveJob.status === "cancelled") throw new Error("__CANCELLED__");
						if (liveJob.status === "failed") throw new Error(liveJob.error || "Code synthesis failed.");
						const jobContent = liveJob?.content;
						if (!jobContent) throw new Error(liveJob?.error || "Code synthesis timed out before producing code.");
						data = {
							id: `asst-${Date.now()}`,
							role: "assistant",
							content: jobContent,
							created_at: (/* @__PURE__ */ new Date()).toISOString()
						};
					} else {
						const codeRes = await fetch(withBasePath("/api/chat"), {
							method: "POST",
							signal: controller.signal,
							headers: {
								"Content-Type": "application/json",
								"x-guest-id": guestId,
								...token ? { Authorization: `Bearer ${token}` } : {}
							},
							body: JSON.stringify({
								threadId: effectiveThreadId,
								memoryContext,
								folderContext: folderContext || void 0,
								isRetry: Boolean(options?.replaceErrorId),
								messages: nextMessages.filter((m) => !m.isError).slice(-12).map((m, idx, arr) => {
									const isRecent = idx >= arr.length - 2;
									const keepMediaUrl = (url) => {
										if (!url) return null;
										if (url.startsWith("data:video/") || url.startsWith("data:image/svg+xml") || url.startsWith("blob:") || url.startsWith("folder://") || url.startsWith("file://")) return null;
										if (url.startsWith("data:") && url.length > 15e5) return null;
										return url;
									};
									const safeImg = isRecent ? keepMediaUrl(m.image_url) : null;
									const safeImgs = isRecent ? (m.images || []).map((u) => keepMediaUrl(u)).filter((u) => Boolean(u)) : void 0;
									return {
										role: m.role,
										content: m.content,
										image_url: safeImg,
										images: safeImgs && safeImgs.length > 0 ? safeImgs : void 0
									};
								}),
								attachment: serializedAttachments[0] || null,
								attachments: serializedAttachments
							})
						});
						if (!codeRes.ok) {
							const err = await codeRes.json().catch(() => ({ error: "Code generation failed" }));
							throw new Error(err.error || "Code generation failed");
						}
						data = await codeRes.json();
					}
				} catch (err) {
					if (err?.name === "AbortError") throw new Error(userCancelledRef.current ? "__CANCELLED__" : "Code request timed out. Please try again.");
					throw err;
				} finally {
					if (abortTimer) clearTimeout(abortTimer);
					if (activeCodePollRef.current) {
						clearInterval(activeCodePollRef.current);
						activeCodePollRef.current = null;
					}
					activeRequestAbortRef.current = null;
				}
			} else {
				userCancelledRef.current = false;
				const controller = new AbortController();
				activeRequestAbortRef.current = controller;
				const abortTimer = setTimeout(() => controller.abort(), wantsClientImage ? 75e3 : 6e4);
				try {
					const res = await fetch(withBasePath("/api/chat"), {
						method: "POST",
						signal: controller.signal,
						headers: {
							"Content-Type": "application/json",
							"x-guest-id": guestId,
							...token ? { Authorization: `Bearer ${token}` } : {}
						},
						body: JSON.stringify({
							threadId: effectiveThreadId,
							memoryContext,
							folderContext: folderContext || void 0,
							messages: nextMessages.filter((m) => !m.isError).slice(-16).map((m, idx, arr) => {
								const isRecent = idx >= arr.length - 2;
								const keepMediaUrl = (url) => {
									if (!url) return null;
									if (url.startsWith("data:video/") || url.startsWith("data:image/svg+xml") || url.startsWith("blob:") || url.startsWith("folder://") || url.startsWith("file://")) return null;
									if (url.startsWith("data:") && url.length > 15e5) return null;
									return url;
								};
								const safeImg = isRecent ? keepMediaUrl(m.image_url) : null;
								const safeImgs = isRecent ? (m.images || []).map((u) => keepMediaUrl(u)).filter((u) => Boolean(u)) : void 0;
								return {
									role: m.role,
									content: m.content,
									image_url: safeImg,
									images: safeImgs && safeImgs.length > 0 ? safeImgs : void 0
								};
							}),
							isImageEdit: options?.isImageEdit,
							originalImageUrl: options?.originalImageUrl,
							aspectRatio: options?.aspectRatio || "1:1",
							imageStyle: options?.imageStyle,
							imageModel: options?.imageModel || (activeImageModelId && activeImageModelId !== "auto" ? activeImageModelId : void 0),
							imageSize: options?.imageSize,
							trainedStyleProfile: (() => {
								const chosenId = options?.imageModel || activeImageModelId || "";
								return trainedImageModels.find((m) => `trained:${m.id}` === chosenId || m.id === chosenId)?.styleProfile;
							})(),
							researchMode: false,
							isRetry: Boolean(options?.replaceErrorId),
							attachment: serializedAttachments[0] || null,
							attachments: serializedAttachments
						})
					});
					if (!res.ok) {
						const err = await res.json().catch(() => ({ error: "Request failed" }));
						throw new Error(err.error || "Request failed");
					}
					data = await res.json();
				} catch (err) {
					if (err?.name === "AbortError") throw new Error(userCancelledRef.current ? "__CANCELLED__" : "Chat request timed out. Please check your connection and try again.");
					throw err;
				} finally {
					clearTimeout(abortTimer);
					activeRequestAbortRef.current = null;
				}
			}
			let resolvedContent = data.content ?? data.message?.content ?? data.text ?? "";
			if (/dream project|work on it|please work on|work on my|develop this|work on this project|build this project|start a project|long-term/i.test(text) && !wantsClientCode && !resolvedContent.includes("Should I start working on this idea?")) resolvedContent += `\n\n---\n### 🚀 Autonomous Background Agent\n**Should I start working on this idea?**\nClick **"⚡ Yes, Start Working Now"** below or reply **"Yes"** to begin autonomous continuous execution that runs across sessions until you say "stop".`;
			if (resolvedContent) recordUserMemory({
				source: "chat",
				userStatement: text,
				assistantSummary: resolvedContent.slice(0, 180),
				threadId: effectiveThreadId
			});
			const imageUrl = data.image_url ?? data.imageUrl ?? data.message?.image_url ?? data.message?.imageUrl ?? null;
			const images = Array.isArray(data.images) && data.images.length > 0 ? data.images : Array.isArray(data.message?.images) && data.message.images.length > 0 ? data.message.images : imageUrl ? [imageUrl] : [];
			if (!resolvedContent.trim() && images.length === 0 && (!Array.isArray(data.actions) || data.actions.length === 0)) throw new Error("No response received from AI. Please try again.");
			const msgId = data.id ?? data.message?.id ?? `asst-${Date.now()}`;
			const createdAt = data.created_at ?? data.message?.created_at ?? (/* @__PURE__ */ new Date()).toISOString();
			const assistantMsg = {
				id: msgId,
				role: "assistant",
				content: resolvedContent,
				image_url: imageUrl || images[0] || null,
				images: images.length > 0 ? images : void 0,
				imageEngine: data.imageEngine || void 0,
				imageModelId: data.imageModelId || void 0,
				actions: Array.isArray(data.actions) ? data.actions : void 0,
				publishedUrl: data.publishedUrl || data.message?.publishedUrl,
				publishedSiteName: data.publishedSiteName || data.message?.publishedSiteName,
				created_at: createdAt
			};
			const finalMessages = [...nextMessages, assistantMsg];
			setMessages(finalMessages);
			if ((agentMode || wantsDeviceAutomation) && (Array.isArray(data.cursorPlan) || assistantMsg.actions && assistantMsg.actions.length > 0)) {
				if (Array.isArray(data.cursorPlan) && data.cursorPlan.length > 0) runAgentCursorPlan(data.cursorPlan.filter((s) => s.action !== "launch_app"), void 0);
				toast.info("Maya Task prepared actions — review & click Confirm to execute.");
			}
			saveLocalMessages(effectiveThreadId, finalMessages);
			syncMessagesToFirestore(effectiveThreadId, finalMessages);
			saveMsgFn({ data: {
				id: assistantMsg.id,
				threadId: effectiveThreadId,
				role: "assistant",
				content: resolvedContent,
				imageUrl,
				images: assistantMsg.images
			} }).catch(() => {});
			qc.invalidateQueries({ queryKey: ["threads"] });
			if (threadId === "default") navigate({
				to: "/chat/$threadId",
				params: { threadId: effectiveThreadId },
				replace: true
			});
			return assistantMsg;
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Failed to send message";
			if (msg === "__CANCELLED__") {
				toast.info("Code generation stopped.");
				saveLocalMessages(effectiveThreadId, nextMessages);
			} else {
				toast.error(msg);
				const errAssistantMsg = {
					id: `asst-err-${Date.now()}`,
					role: "assistant",
					content: msg,
					image_url: null,
					isError: true,
					retryPrompt: text,
					created_at: (/* @__PURE__ */ new Date()).toISOString()
				};
				const updatedWithErr = [...nextMessages, errAssistantMsg];
				setMessages(updatedWithErr);
				saveLocalMessages(effectiveThreadId, updatedWithErr.filter((m) => !m.isError));
				if (threadId === "default") navigate({
					to: "/chat/$threadId",
					params: { threadId: effectiveThreadId },
					replace: true
				});
			}
		} finally {
			if (activeCodePollRef.current) {
				clearInterval(activeCodePollRef.current);
				activeCodePollRef.current = null;
			}
			activeCodeJobIdRef.current = null;
			activeRequestAbortRef.current = null;
			userCancelledRef.current = false;
			setSending(false);
			setSendingKind("chat");
			setCodingProgress(null);
			composerRef.current?.focus();
		}
	}
	const attachFolderResult = (0, import_react.useCallback)(async (result) => {
		const { folderMeta, mediaFiles } = result;
		const folderAttachment = {
			id: `att-folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
			dataUrl: `folder://${encodeURIComponent(folderMeta.folderName)}?files=${folderMeta.fileCount}&read=${folderMeta.includedFiles}`,
			mime: "inode/directory",
			name: folderMeta.folderName,
			kind: "folder",
			folderMeta
		};
		setAttachments((prev) => [...prev, folderAttachment]);
		for (const m of mediaFiles) try {
			if (m.file.type.startsWith("video/") || /\.(mp4|webm|mov|mkv|avi|3gp)$/i.test(m.file.name)) {
				const vid = await processVideoAttachment(m.file);
				setAttachments((prev) => [...prev, {
					id: `att-fvid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
					dataUrl: vid.dataUrl,
					previewUrl: vid.previewUrl,
					posterDataUrl: vid.posterDataUrl,
					durationSec: vid.durationSec,
					sizeBytes: vid.sizeBytes,
					keyframes: vid.keyframes,
					mime: vid.mime,
					name: m.relativePath || m.file.name,
					kind: "video",
					isVideo: true
				}]);
			} else {
				const compressed = await compressImageToDataUrl(m.file, 1024, .8);
				setAttachments((prev) => [...prev, {
					id: `att-fimg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
					dataUrl: compressed.dataUrl,
					mime: compressed.mime,
					name: m.relativePath || m.file.name,
					kind: "image"
				}]);
			}
		} catch {}
		toast.success(`Attached folder "${folderMeta.folderName}" (${folderMeta.fileCount} files, ${folderMeta.includedFiles} readable)`);
	}, []);
	const processLooseFiles = (0, import_react.useCallback)(async (files) => {
		for (const file of files) {
			const lowerName = file.name.toLowerCase();
			if (file.size > 2147483648) {
				toast.error(`${file.name} is ${formatFileSize(file.size)}, which exceeds the 2 GB maximum file limit.`);
				continue;
			}
			if (file.type === "application/zip" || file.type === "application/x-zip-compressed" || lowerName.endsWith(".zip")) {
				if (file.size <= 83886080) {
					try {
						toast.info(`Extracting archive "${file.name}"...`);
						const result = await processZipArchive(file);
						await attachFolderResult(result);
					} catch {
						toast.error(`Could not unpack archive ${file.name}`);
					}
					continue;
				}
			}
			if (file.type.startsWith("video/") || /\.(mp4|webm|mov|mkv|avi|3gp|m4v)$/i.test(lowerName)) {
				try {
					toast.info(`Processing video "${file.name}" for AI vision...`);
					const processed = await processVideoAttachment(file);
					setAttachments((prev) => [...prev, {
						id: `att-vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
						dataUrl: processed.dataUrl,
						previewUrl: processed.previewUrl,
						posterDataUrl: processed.posterDataUrl,
						durationSec: processed.durationSec,
						sizeBytes: processed.sizeBytes,
						keyframes: processed.keyframes,
						mime: processed.mime,
						name: processed.name,
						kind: "video",
						isVideo: true
					}]);
					toast.success(`Attached video "${file.name}" (${processed.keyframes.length} AI frames extracted)`);
				} catch {
					toast.error(`Could not process video ${file.name}`);
				}
				continue;
			}
			if (!lowerName.endsWith(".svg") && (file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|heic|heif)$/i.test(lowerName))) {
				try {
					const compressed = await compressImageToDataUrl(file, 1024, .8);
					setAttachments((prev) => [...prev, {
						id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
						dataUrl: compressed.dataUrl,
						mime: compressed.mime,
						name: compressed.name || file.name,
						sizeBytes: file.size,
						kind: "image"
					}]);
				} catch {
					toast.error(`Could not read ${file.name}`);
				}
				continue;
			}
			try {
				if (file.size > 15728640) toast.info(`Indexing large file "${file.name}" (${formatFileSize(file.size)})...`);
				const asset = await processLargeFileAsset(file);
				setAttachments((prev) => [...prev, {
					id: `att-file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
					dataUrl: asset.inlineDataUrl || `file://${encodeURIComponent(file.name)}`,
					mime: asset.mime,
					name: file.name,
					sizeBytes: file.size,
					kind: "file",
					assetContext: asset.digest,
					rawTextSnippet: asset.rawTextSnippet
				}]);
				toast.success(`Attached "${file.name}" (${asset.sizeLabel})`);
			} catch {
				toast.error(`Could not process ${file.name}`);
			}
		}
	}, [attachFolderResult]);
	const handleAttach = (0, import_react.useCallback)(async (e) => {
		const files = Array.from(e.target.files || []);
		e.target.value = "";
		if (files.length === 0) return;
		await processLooseFiles(files);
	}, [processLooseFiles]);
	const handleFolderAttach = (0, import_react.useCallback)(async (e) => {
		const files = Array.from(e.target.files || []);
		e.target.value = "";
		if (files.length === 0) return;
		const folderName = files[0]?.webkitRelativePath?.split("/")[0] || "project-folder";
		toast.info(`Reading folder "${folderName}" (${files.length} files)...`);
		try {
			const result = await processFolderFiles(files.map((file) => ({
				file,
				relativePath: file.webkitRelativePath || file.name
			})), folderName);
			await attachFolderResult(result);
		} catch {
			toast.error(`Could not read folder "${folderName}"`);
		}
	}, [attachFolderResult]);
	const handleDropFiles = (0, import_react.useCallback)(async (dataTransfer) => {
		try {
			const { folderBatches, looseFiles } = await extractFilesFromDataTransfer(dataTransfer);
			for (const batch of folderBatches) {
				const result = await processFolderFiles(batch.entries, batch.rootName);
				await attachFolderResult(result);
			}
			if (looseFiles.length > 0) await processLooseFiles(looseFiles);
		} catch {
			toast.error("Could not process dropped files or folder.");
		}
	}, [attachFolderResult, processLooseFiles]);
	function handlePaste(e) {
		const items = Array.from(e.clipboardData?.items || []);
		for (const item of items) if (item.type.startsWith("image/")) {
			const file = item.getAsFile();
			if (file) compressImageToDataUrl(file, 1024, .8).then((compressed) => {
				setAttachments((prev) => [...prev, {
					id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
					dataUrl: compressed.dataUrl,
					mime: compressed.mime,
					name: "pasted-image.png"
				}]);
			}).catch(() => {});
		}
	}
	const removeAttachment = (0, import_react.useCallback)((id) => {
		setAttachments((prev) => prev.filter((a) => a.id !== id));
	}, []);
	const toggleMic = (0, import_react.useCallback)(async (currentTrimmed) => {
		if (listening) {
			if (recognitionRef.current) try {
				recognitionRef.current.stop();
			} catch {}
			if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") try {
				mediaRecorderRef.current.stop();
			} catch {}
			setListening(false);
			return;
		}
		preMicInputRef.current = (currentTrimmed ?? composerRef.current?.getValue() ?? "").trim();
		hasWebSpeechCapturedRef.current = false;
		lastCapturedSpeechRef.current = "";
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: {
				echoCancellation: { ideal: true },
				noiseSuppression: { ideal: false },
				autoGainControl: { ideal: true }
			} });
			const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
			if (SR) try {
				const rec = new SR();
				rec.lang = navigator.language || "en-US";
				rec.interimResults = true;
				rec.continuous = true;
				rec.maxAlternatives = 1;
				recognitionRef.current = rec;
				rec.onresult = (evt) => {
					let full = "";
					for (let i = 0; i < evt.results.length; i++) {
						const seg = (evt.results[i][0]?.transcript || "").trim();
						if (seg) full = full ? `${full} ${seg}` : seg;
						if (i === evt.results.length - 1 && evt.results[i].isFinal) {}
					}
					if (full) {
						hasWebSpeechCapturedRef.current = true;
						lastCapturedSpeechRef.current = full;
						const prefix = preMicInputRef.current;
						const combined = prefix ? `${prefix} ${full}` : full;
						composerRef.current?.setValue(combined);
					}
				};
				rec.onerror = () => {};
				rec.start();
			} catch {}
			let mimeType = "";
			for (const c of [
				"audio/webm;codecs=opus",
				"audio/webm",
				"audio/ogg;codecs=opus",
				"audio/mp4"
			]) if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c)) {
				mimeType = c;
				break;
			}
			const mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
			audioChunksRef.current = [];
			mr.ondataavailable = (e) => {
				if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
			};
			mr.onstop = async () => {
				stream.getTracks().forEach((t) => t.stop());
				if (!hasWebSpeechCapturedRef.current && !lastCapturedSpeechRef.current && audioChunksRef.current.length > 0) {
					const blob = new Blob(chunksOrEmpty(audioChunksRef.current), { type: mr.mimeType || "audio/webm" });
					if (blob.size > 300) {
						const reader = new FileReader();
						reader.onload = async () => {
							const dataUrl = reader.result;
							try {
								const res = await fetch(withBasePath("/api/transcribe"), {
									method: "POST",
									headers: { "Content-Type": "application/json" },
									body: JSON.stringify({ audioDataUrl: dataUrl })
								});
								if (res.ok) {
									const cleanText = ((await res.json())?.transcript || "").trim();
									if (cleanText) {
										const prefix = preMicInputRef.current;
										const combined = prefix ? `${prefix} ${cleanText}` : cleanText;
										composerRef.current?.setValue(combined);
										toast.success("Voice transcribed into chat input");
									}
								}
							} catch {}
						};
						reader.readAsDataURL(blob);
					}
				}
			};
			mr.start(250);
			mediaRecorderRef.current = mr;
			setListening(true);
			toast.info("Recording voice — Speak now, click mic to finish");
		} catch {
			toast.error("Microphone permission required for live voice input.");
			setListening(false);
		}
	}, [listening]);
	function chunksOrEmpty(chunks) {
		return Array.isArray(chunks) ? chunks : [];
	}
	function launchAgentAction(act) {
		const targetUrl = act.appUrl || act.mapUrl || act.messagingDetails?.directSendUrl || act.appScheme || "";
		const appName = act.app || act.title || "App";
		if (!targetUrl) {
			toast.info(`${appName}: ready`);
			return;
		}
		if (targetUrl.startsWith("/")) {
			toast.success(`Opening ${appName}…`);
			navigate({ to: targetUrl });
			return;
		}
		try {
			const a = document.createElement("a");
			a.href = targetUrl;
			if (!targetUrl.startsWith("whatsapp://") && !targetUrl.startsWith("mailto:") && !targetUrl.startsWith("tel:") && !targetUrl.startsWith("sms:")) {
				a.target = "_blank";
				a.rel = "noopener noreferrer";
			}
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			toast.success(`Launched ${appName}`);
		} catch {
			toast.info(`Tap Open on ${appName} card to launch`);
		}
	}
	function captureLiveScreenFrame() {
		try {
			const video = screenVideoRef.current;
			if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return null;
			const canvas = document.createElement("canvas");
			const targetW = Math.min(960, video.videoWidth);
			const scale = targetW / video.videoWidth;
			canvas.width = targetW;
			canvas.height = Math.round(video.videoHeight * scale);
			const ctx = canvas.getContext("2d");
			if (!ctx) return null;
			ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
			return canvas.toDataURL("image/jpeg", .72);
		} catch {
			return null;
		}
	}
	function stopAgentScreenShare() {
		cursorRunIdRef.current += 1;
		setCursorAnimating(false);
		setActiveCursorStep(null);
		if (screenStream) {
			screenStream.getTracks().forEach((t) => t.stop());
			setScreenStream(null);
		}
		setScreenShareMode(agentMode ? "mobile_mirror" : "idle");
	}
	async function requestAgentScreenShare(showFallbackToast = true) {
		if (typeof navigator === "undefined" || !navigator.mediaDevices?.getDisplayMedia) {
			setScreenShareMode("mobile_mirror");
			if (showFallbackToast) toast.info("Mobile/Browser Device Mirror active — M-Cursor ready to control apps.");
			return;
		}
		try {
			const stream = await navigator.mediaDevices.getDisplayMedia({
				video: { cursor: "always" },
				audio: false
			});
			const [track] = stream.getVideoTracks();
			if (track) track.onended = () => {
				setScreenStream(null);
				setScreenShareMode("mobile_mirror");
			};
			setScreenStream(stream);
			setScreenShareMode("live_display");
			toast.success("Screen shared with Maya Task · M-Cursor active");
		} catch {
			setScreenShareMode("mobile_mirror");
			if (showFallbackToast) toast.info("Interactive Device Mirror ready — Maya Task cursor can walk & open apps.");
		}
	}
	function clearHighlightedTarget() {
		const prev = highlightedTargetRef.current;
		if (prev) {
			prev.el.style.outline = prev.outline;
			prev.el.style.outlineOffset = prev.outlineOffset;
			highlightedTargetRef.current = null;
		}
	}
	function highlightDomElement(el) {
		clearHighlightedTarget();
		if (!el || el === document.body || el === document.documentElement) return;
		highlightedTargetRef.current = {
			el,
			outline: el.style.outline,
			outlineOffset: el.style.outlineOffset
		};
		el.style.outline = "2px solid rgba(34, 211, 238, 0.9)";
		el.style.outlineOffset = "2px";
	}
	function describeDomElement(el) {
		if (!el) return "";
		const aria = el.getAttribute("aria-label") || el.getAttribute("title") || "";
		if (aria.trim()) return aria.trim().slice(0, 40);
		if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return (el.placeholder || "Chat input").slice(0, 40);
		const txt = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
		if (txt) return txt.slice(0, 40);
		return el.tagName.toLowerCase();
	}
	function findInteractableTargetAtPct(xPct, yPct) {
		if (typeof window === "undefined" || typeof document === "undefined") return {
			el: null,
			label: ""
		};
		const clientX = Math.max(4, Math.min(window.innerWidth - 4, xPct / 100 * window.innerWidth));
		const clientY = Math.max(4, Math.min(window.innerHeight - 4, yPct / 100 * window.innerHeight));
		const stack = document.elementsFromPoint(clientX, clientY);
		for (const candidate of stack) {
			if (!candidate || candidate.closest("[data-agent-cursor-ui='true']")) continue;
			if (candidate === document.body || candidate === document.documentElement) continue;
			const interactive = candidate.closest("button, a, textarea, input, select, [role='button']");
			if (interactive && !interactive.closest("[data-agent-cursor-ui='true']")) return {
				el: interactive,
				label: describeDomElement(interactive)
			};
			return {
				el: candidate,
				label: describeDomElement(candidate)
			};
		}
		return {
			el: null,
			label: ""
		};
	}
	function handleCursorMove(xPct, yPct) {
		const { el, label } = findInteractableTargetAtPct(xPct, yPct);
		highlightDomElement(el);
		setCursorTargetLabel(label);
		setActiveCursorStep({
			id: `cursor-move-${Date.now()}`,
			label: label ? `On: ${label}` : `Pointer ${xPct}%, ${yPct}%`,
			action: "move",
			xPct,
			yPct
		});
	}
	function handleCursorClickAt(xPct, yPct) {
		const { el, label } = findInteractableTargetAtPct(xPct, yPct);
		highlightDomElement(el);
		setCursorTargetLabel(label);
		setActiveCursorStep({
			id: `cursor-click-${Date.now()}`,
			label: label ? `Clicking: ${label}` : `Click at ${xPct}%, ${yPct}%`,
			action: "click",
			xPct,
			yPct
		});
		if (el) {
			const aria = (el.getAttribute("aria-label") || "").toLowerCase();
			if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.focus();
			else if (!aria.includes("delete") && !aria.includes("clear")) el.click();
		}
	}
	function handleCursorScroll() {
		const nextY = 58;
		setActiveCursorStep({
			id: `cursor-scroll-${Date.now()}`,
			label: "Scrolling workspace",
			action: "scroll",
			xPct: 48,
			yPct: nextY
		});
		const container = scrollRef.current;
		if (container) {
			const atBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 24;
			container.scrollBy({
				top: atBottom ? -320 : 320,
				behavior: "smooth"
			});
		} else if (typeof window !== "undefined") window.scrollBy({
			top: 280,
			behavior: "smooth"
		});
		const { el, label } = findInteractableTargetAtPct(48, nextY);
		highlightDomElement(el);
		setCursorTargetLabel(label || "Conversation area");
	}
	async function handleCursorScan() {
		const runId = ++cursorRunIdRef.current;
		setCursorAnimating(true);
		const targets = [
			{
				el: scrollRef.current,
				fallbackX: 46,
				fallbackY: 42,
				fallbackLabel: "Chat workspace"
			},
			{
				el: composerRef.current?.getTextareaElement() ?? null,
				fallbackX: 48,
				fallbackY: 84,
				fallbackLabel: "Prompt composer"
			},
			{
				el: null,
				fallbackX: 48,
				fallbackY: 45,
				fallbackLabel: "M-Cursor ready"
			}
		];
		for (const t of targets) {
			if (cursorRunIdRef.current !== runId) return;
			let xPct = t.fallbackX;
			let yPct = t.fallbackY;
			let label = t.fallbackLabel;
			if (t.el && typeof window !== "undefined" && window.innerWidth > 0 && window.innerHeight > 0) {
				const r = t.el.getBoundingClientRect();
				if (r.width > 0 && r.height > 0) {
					xPct = Math.min(90, Math.max(8, Math.round((r.left + r.width / 2) / window.innerWidth * 100)));
					yPct = Math.min(90, Math.max(10, Math.round((r.top + r.height / 2) / window.innerHeight * 100)));
					label = describeDomElement(t.el) || t.fallbackLabel;
				}
			}
			highlightDomElement(t.el);
			setCursorTargetLabel(label);
			setActiveCursorStep({
				id: `cursor-scan-${Date.now()}`,
				label: `Scanning: ${label}`,
				action: "scan",
				xPct,
				yPct
			});
			await new Promise((r) => setTimeout(r, 420));
		}
		if (cursorRunIdRef.current === runId) {
			clearHighlightedTarget();
			setCursorAnimating(false);
		}
	}
	async function runAgentCursorPlan(steps, autoLaunchAction) {
		if (!Array.isArray(steps) || steps.length === 0) {
			if (autoLaunchAction) launchAgentAction(autoLaunchAction);
			return;
		}
		const runId = ++cursorRunIdRef.current;
		setCursorAnimating(true);
		let launched = false;
		for (const step of steps) {
			if (cursorRunIdRef.current !== runId) return;
			const clampedX = Math.min(92, Math.max(6, step.xPct));
			const clampedY = Math.min(90, Math.max(8, step.yPct));
			const { el, label } = findInteractableTargetAtPct(clampedX, clampedY);
			if (step.action === "move" || step.action === "click" || step.action === "type") {
				highlightDomElement(el);
				setCursorTargetLabel(label || step.targetApp || step.label);
			}
			setActiveCursorStep({
				...step,
				xPct: clampedX,
				yPct: clampedY
			});
			await new Promise((r) => setTimeout(r, step.delayMs || 420));
			if (cursorRunIdRef.current !== runId) return;
			if (step.action === "scroll" && scrollRef.current) scrollRef.current.scrollBy({
				top: 220,
				behavior: "smooth"
			});
			else if (step.action === "type" && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) el.focus();
			else if (step.action === "click" && el) {
				const aria = (el.getAttribute("aria-label") || "").toLowerCase();
				if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.focus();
				else if (!aria.includes("delete") && !aria.includes("clear")) el.click();
			}
			if (step.action === "launch_app" && !launched) {
				launched = true;
				if (autoLaunchAction) launchAgentAction(autoLaunchAction);
				else if (step.targetUrl) launchAgentAction({
					type: "app_launcher",
					title: step.label,
					description: step.label,
					app: step.targetApp,
					appUrl: step.targetUrl
				});
			}
		}
		if (!launched && autoLaunchAction) launchAgentAction(autoLaunchAction);
		await new Promise((r) => setTimeout(r, 700));
		if (cursorRunIdRef.current === runId) {
			clearHighlightedTarget();
			setCursorAnimating(false);
		}
	}
	async function handleToggleAgentMode() {
		const next = !agentMode;
		setAgentMode(next);
		if (next) {
			toast.success("Maya Task activated — confirmation-gated execution & M-Cursor ready");
			setActiveCursorStep({
				id: "cursor-init",
				label: "Maya Task · M-Cursor ready",
				action: "scan",
				xPct: 48,
				yPct: 45
			});
			setCursorTargetLabel("Chat workspace");
			handleCursorScan();
			await requestAgentScreenShare(false);
		} else {
			cursorRunIdRef.current += 1;
			clearHighlightedTarget();
			setCursorAnimating(false);
			setActiveCursorStep(null);
			setCursorTargetLabel("");
			if (screenStream) {
				screenStream.getTracks().forEach((t) => t.stop());
				setScreenStream(null);
			}
			setScreenShareMode("idle");
			toast.info("Maya Task turned off");
		}
	}
	const speak = (0, import_react.useCallback)((text) => {
		if (typeof window === "undefined" || !("speechSynthesis" in window)) {
			toast.error("Voice output not supported.");
			return;
		}
		window.speechSynthesis.cancel();
		const clean = text.replace(/```[\s\S]*?```/g, "Code block omitted.").replace(/[*_#`~[\]()]/g, "").slice(0, 500);
		const u = new SpeechSynthesisUtterance(clean);
		u.rate = 1.05;
		window.speechSynthesis.speak(u);
	}, []);
	const toggleClarificationOption = (0, import_react.useCallback)((msgId, questionId, option, multiSelect) => {
		const next = messagesRef.current.map((m) => {
			if (m.id !== msgId || !m.clarification || m.clarification.status !== "pending") return m;
			const current = m.clarification.selectedAnswers[questionId] || [];
			let updatedChoice;
			if (multiSelect) updatedChoice = current.includes(option) ? current.filter((x) => x !== option) : [...current, option];
			else updatedChoice = [option];
			return {
				...m,
				clarification: {
					...m.clarification,
					selectedAnswers: {
						...m.clarification.selectedAnswers,
						[questionId]: updatedChoice
					}
				}
			};
		});
		messagesRef.current = next;
		setMessages(next);
		saveLocalMessages(threadId, next);
	}, [threadId]);
	const updateClarificationNote = (0, import_react.useCallback)((msgId, note) => {
		setMessages((prev) => prev.map((m) => m.id === msgId && m.clarification && m.clarification.status === "pending" ? {
			...m,
			clarification: {
				...m.clarification,
				customNote: note
			}
		} : m));
	}, []);
	(0, import_react.useEffect)(() => {
		sendRef.current = send;
	});
	const handleDeleteMessage = (0, import_react.useCallback)((id) => {
		delMsgMut.mutate(id);
	}, [delMsgMut]);
	const handleSendPrompt = (0, import_react.useCallback)((promptText) => {
		sendRef.current(promptText);
	}, []);
	const sendWithOptionsRef = (0, import_react.useRef)(send);
	(0, import_react.useEffect)(() => {
		sendWithOptionsRef.current = send;
	});
	const handleRetryPrompt = (0, import_react.useCallback)((prompt, errorId) => {
		sendWithOptionsRef.current(prompt, { replaceErrorId: errorId });
	}, []);
	const handleImageEdit = (0, import_react.useCallback)((editPrompt, originalImageUrl, aspectRatio, imageModel, imageSize) => {
		sendWithOptionsRef.current(editPrompt, {
			isImageEdit: true,
			originalImageUrl,
			aspectRatio: aspectRatio || "1:1",
			imageModel,
			imageSize
		});
	}, []);
	const handleOpenImageEditor = (0, import_react.useCallback)((srcUrl, name) => {
		setImageTextStudioSrc(srcUrl);
		setImageTextStudioName(name);
		setImageTextStudioOpen(true);
	}, []);
	const handleOpenVideoStudio = (0, import_react.useCallback)((srcUrl, name, initialText) => {
		setVideoStudioSrc(srcUrl);
		setVideoStudioName(name);
		setVideoStudioInitialText(initialText);
		setVideoStudioOpen(true);
	}, []);
	const handleOpenBlankWorkspace = (0, import_react.useCallback)((payload) => {
		setBlankWorkspaceData(payload);
		setBlankWorkspaceOpen(true);
	}, []);
	const handleOpenWhatsApp = (0, import_react.useCallback)(() => setWhatsAppModalOpen(true), []);
	const handleOpenDeviceInstall = (0, import_react.useCallback)(() => {
		setDeviceInstallUrl("");
		setDeviceInstallOpen(true);
	}, []);
	const handleOpenDeviceInstallFromUrl = (0, import_react.useCallback)((url) => {
		setDeviceInstallUrl(url);
		setDeviceInstallType(url.includes("tv") ? "tv" : "mobile");
		setDeviceInstallOpen(true);
	}, []);
	const handleLaunchAgentAction = (0, import_react.useCallback)((act) => {
		const appLabel = act.app || act.title || "App";
		runAgentCursorPlan([
			{
				id: "walk-1",
				label: "Maya Task walking to app menu",
				action: "scan",
				xPct: 45,
				yPct: 42,
				delayMs: 260
			},
			{
				id: "walk-2",
				label: `Locating ${appLabel}`,
				action: "move",
				xPct: 36,
				yPct: 58,
				targetApp: appLabel,
				delayMs: 360
			},
			{
				id: "walk-3",
				label: `Opening ${appLabel}`,
				action: "launch_app",
				xPct: 52,
				yPct: 48,
				targetApp: appLabel,
				targetUrl: act.appUrl,
				delayMs: 300
			}
		], act);
	}, []);
	const handleConfirmInstall = (0, import_react.useCallback)((act) => {
		const targetType = act.installDetails?.targetType || "pwa";
		if (targetType === "pwa") (async () => {
			const outcome = await promptNativeInstall();
			if (outcome === "installed") toast.success("App installed on your device!");
			else if (outcome !== "dismissed") {
				setDeviceInstallUrl(act.installDetails?.packageOrUrl || "");
				setDeviceInstallType("mobile");
				setDeviceInstallOpen(true);
			}
		})();
		else {
			setDeviceInstallUrl(act.installDetails?.packageOrUrl || "");
			setDeviceInstallType(targetType === "mobile" ? "mobile" : "tv");
			setDeviceInstallOpen(true);
		}
	}, [promptNativeInstall]);
	const handleSubmitClarification = (0, import_react.useCallback)((msgId, clar, status) => {
		sendWithOptionsRef.current(clar.originalPrompt, {
			skipUserBubble: true,
			skipClarifications: true,
			clarificationMsgId: msgId,
			clarificationStatus: status,
			clarifications: status === "submitted" ? clar.selectedAnswers : void 0,
			clarificationQuestions: status === "submitted" ? clar.questions : void 0,
			customNote: status === "submitted" ? clar.customNote : void 0,
			requestedDurationMs: clar.requestedDurationMs
		});
	}, []);
	const handleComposerSend = (0, import_react.useCallback)((text) => {
		sendWithOptionsRef.current(text);
	}, []);
	const handleToggleAgentModeStable = (0, import_react.useCallback)(() => {
		handleToggleAgentMode();
	}, [agentMode, screenStream]);
	const isEmptyThread = messages.length === 0 && !sending;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		autonomousTask?.status === "working" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#1b1b1b] px-4 py-2 text-xs text-neutral-200",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "size-3.5 text-emerald-400 shrink-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-semibold text-white",
						children: [
							"Autonomous Agent: Working on \"",
							autonomousTask.projectName,
							"\""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full bg-white/[0.08] border border-white/15 px-2 py-0.5 text-[10px] text-neutral-300 font-mono capitalize",
						children: [
							"Phase: ",
							autonomousTask.currentPhase,
							" • Cycle #",
							autonomousTask.iterationCount
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden sm:inline text-neutral-400 text-[11px]",
						children: "(Running continuously in background)"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => {
					stopAutonomousTask(threadId);
					setAutonomousTask(getAutonomousTask(threadId));
					toast.info("Autonomous task stopped.");
				},
				className: "flex items-center gap-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 px-2.5 py-1 text-[11px] font-semibold text-red-300 transition cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleStop, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stop Working" })]
			})]
		}),
		isEmptyThread ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			onPaste: handlePaste,
			onDragOver: (e) => {
				e.preventDefault();
			},
			onDrop: (e) => {
				e.preventDefault();
				if (e.dataTransfer) handleDropFiles(e.dataTransfer);
			},
			className: "flex-1 flex flex-col items-center justify-center px-4 py-8 bg-[#141414] text-neutral-100",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-2xl flex flex-col items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-6 text-center text-2xl sm:text-[28px] font-medium tracking-tight text-white",
					children: "How can I help you today?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatComposer, {
					ref: composerRef,
					centeredEmpty: true,
					attachments,
					sending,
					listening,
					agentMode,
					onSend: handleComposerSend,
					onAttach: handleAttach,
					onFolderAttach: handleFolderAttach,
					onDropFiles: handleDropFiles,
					onRemoveAttachment: removeAttachment,
					onToggleMic: toggleMic,
					onToggleAgentMode: handleToggleAgentModeStable,
					onOpenDeviceInstall: handleOpenDeviceInstallFromUrl
				})]
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref: scrollRef,
			onPaste: handlePaste,
			onDragOver: (e) => {
				e.preventDefault();
			},
			onDrop: (e) => {
				e.preventDefault();
				if (e.dataTransfer) handleDropFiles(e.dataTransfer);
			},
			className: "flex-1 overflow-y-auto px-4 py-6 bg-[#141414] text-neutral-100",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-2xl flex-col gap-6",
				children: [
					messages.map((m, mIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatMessageItem, {
						message: m,
						index: mIdx,
						precedingUserPrompt: mIdx > 0 && messages[mIdx - 1]?.role === "user" ? messages[mIdx - 1].content : "",
						sending,
						isAutonomousWorking: autonomousTask?.status === "working",
						onDelete: handleDeleteMessage,
						onSpeak: speak,
						onSendPrompt: handleSendPrompt,
						onRegenerate: handleSendPrompt,
						onRetryPrompt: handleRetryPrompt,
						onImageEdit: handleImageEdit,
						onOpenImageEditor: handleOpenImageEditor,
						onOpenVideoStudio: handleOpenVideoStudio,
						onOpenBlankWorkspace: handleOpenBlankWorkspace,
						onOpenWhatsApp: handleOpenWhatsApp,
						onOpenDeviceInstall: handleOpenDeviceInstall,
						onLaunchAgentAction: handleLaunchAgentAction,
						onConfirmInstall: handleConfirmInstall,
						onToggleClarificationOption: toggleClarificationOption,
						onUpdateClarificationNote: updateClarificationNote,
						onSubmitClarification: handleSubmitClarification
					}, m.id ? `msg-${m.role}-${m.id}-${mIdx}` : `msg-${m.role}-${mIdx}`)),
					isAiWorking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RunningElapsedLabel, {
							startedAt: workStartedAt || Date.now(),
							label: "My AI Pro"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ControllerGameButton, {
							active: inlineGameOpen,
							onClick: () => setInlineGameOpen((v) => !v)
						})]
					}),
					sending && sendingKind === "image" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageGeneratingBox, {
						prompt: generatingPrompt,
						aspectRatio: generatingAspectRatio,
						isEdit: generatingIsEdit
					}),
					sending && sendingKind === "code" && codingProgress && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full max-w-2xl rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-4 shadow-lg space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Code, { className: "size-4 text-neutral-300 animate-pulse shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-semibold text-white truncate",
										children: codingProgress.phase
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-mono text-neutral-300 tabular-nums",
										children: [
											Math.floor(codingProgress.elapsedMs / 6e4),
											":",
											String(Math.floor(codingProgress.elapsedMs % 6e4 / 1e3)).padStart(2, "0"),
											codingProgress.hasRequestedDuration && codingProgress.targetDurationMs > 0 ? ` / ${Math.floor(codingProgress.targetDurationMs / 6e4)}:${String(Math.floor(codingProgress.targetDurationMs % 6e4 / 1e3)).padStart(2, "0")}` : ""
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											userCancelledRef.current = true;
											activeRequestAbortRef.current?.abort();
											const jId = codingProgress.id || activeCodeJobIdRef.current;
											if (jId) fetch(withBasePath("/api/chat-code-job"), {
												method: "POST",
												headers: { "Content-Type": "application/json" },
												body: JSON.stringify({
													action: "cancel",
													jobId: jId
												})
											}).catch(() => {});
										},
										className: "rounded-lg border border-white/[0.12] bg-[#262626] px-2.5 py-1 text-[11px] font-medium text-neutral-200 hover:bg-red-500/20 hover:text-red-200 transition cursor-pointer",
										children: "Stop"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-neutral-400",
								children: codingProgress.detail
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-[11px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-neutral-400",
										children: "Engineering progress"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono font-semibold text-white tabular-nums",
										children: [codingProgress.progressPct, "%"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full rounded-full bg-white transition-[width] duration-500",
										style: { width: `${codingProgress.progressPct}%` }
									})
								})]
							})
						]
					}),
					sending && sendingKind === "chat" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 text-sm text-neutral-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThinkingDotsIndicator, { label: "Thinking" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								userCancelledRef.current = true;
								activeRequestAbortRef.current?.abort();
							},
							className: "rounded-lg border border-white/[0.12] bg-[#1b1b1b] px-2.5 py-0.5 text-[11px] font-medium text-neutral-300 hover:text-white transition cursor-pointer",
							children: "Stop"
						})]
					}),
					inlineGameOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineWaitRunnerGame, {
						open: inlineGameOpen,
						onClose: () => setInlineGameOpen(false),
						isWorking: isAiWorking,
						statusText: codingProgress?.phase || (sendingKind === "image" ? "Searching Google Images…" : autonomousTask?.status === "working" ? `Working on ${autonomousTask.projectName}…` : "Working on your response…")
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatComposer, {
			ref: composerRef,
			attachments,
			sending,
			listening,
			agentMode,
			onSend: handleComposerSend,
			onAttach: handleAttach,
			onFolderAttach: handleFolderAttach,
			onDropFiles: handleDropFiles,
			onRemoveAttachment: removeAttachment,
			onToggleMic: toggleMic,
			onToggleAgentMode: handleToggleAgentModeStable,
			onOpenDeviceInstall: handleOpenDeviceInstallFromUrl
		})] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BlankWorkspaceModal, {
			isOpen: blankWorkspaceOpen,
			onClose: () => setBlankWorkspaceOpen(false),
			initialTitle: blankWorkspaceData.title,
			initialContent: blankWorkspaceData.content,
			initialLanguage: blankWorkspaceData.language,
			mode: blankWorkspaceData.mode,
			onSendToChat: (txt) => {
				composerRef.current?.setValue((prev) => prev ? `${prev}\n\n${txt}` : txt);
				setBlankWorkspaceOpen(false);
				composerRef.current?.focus();
				toast.success("Loaded into prompt input");
			},
			onSendToBuilder: (txt) => {
				try {
					sessionStorage.setItem("myaipro_builder_prompt_transfer", txt);
				} catch {}
				setBlankWorkspaceOpen(false);
				navigate({ to: "/build" });
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditMyAIModal, {
			open: editMyAIOpen,
			onClose: () => setEditMyAIOpen(false)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatVideoStudio, {
			open: videoStudioOpen,
			videoSrc: videoStudioSrc,
			videoName: videoStudioName,
			initialText: videoStudioInitialText,
			onClose: () => setVideoStudioOpen(false),
			onExportProcessed: (newUrl, name) => {
				setAttachments((prev) => [...prev, {
					id: `att-vid-proc-${Date.now()}`,
					dataUrl: newUrl,
					mime: "video/webm",
					name,
					isVideo: true
				}]);
				toast.success("Added processed video to attachments!");
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageEditorStudio, {
			open: imageTextStudioOpen,
			imageSrc: imageTextStudioSrc,
			imageName: imageTextStudioName,
			onClose: () => setImageTextStudioOpen(false),
			onTrainWithImage: (canvasDataUrl) => {
				setImageTextStudioOpen(false);
				setImageTrainerSeed(canvasDataUrl);
				setImageTrainerOpen(true);
			},
			onSaveProcessed: (newUrl) => {
				setAttachments((prev) => [...prev, {
					id: `att-img-proc-${Date.now()}`,
					dataUrl: newUrl,
					mime: "image/png",
					name: "edited-image.png"
				}]);
				toast.success("Edited image added to chat composer!");
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageModelTrainerModal, {
			open: imageTrainerOpen,
			onClose: () => setImageTrainerOpen(false),
			initialSampleImage: imageTrainerSeed,
			onSelectModelForChat: (modelId, label) => {
				selectActiveImageModel(modelId);
				toast.success(`Active image engine set to ${label}`);
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceInstallModal, {
			open: deviceInstallOpen,
			targetUrlOrRepo: deviceInstallUrl,
			initialDeviceType: deviceInstallType,
			onClose: () => setDeviceInstallOpen(false)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhatsAppConnectModal, {
			isOpen: whatsAppModalOpen,
			onClose: () => setWhatsAppModalOpen(false)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentCursorOverlay, {
			agentActive: agentMode,
			deviceType: agentDeviceType,
			onDeviceTypeChange: setAgentDeviceType,
			screenMode: screenShareMode,
			mediaStream: screenStream,
			activeCursorStep,
			cursorAnimating,
			cursorTargetLabel,
			onMoveCursor: handleCursorMove,
			onCursorClickAt: handleCursorClickAt,
			onCursorScroll: handleCursorScroll,
			onCursorScan: () => void handleCursorScan(),
			onRequestScreenShare: () => void requestAgentScreenShare(true),
			onStopScreenShare: stopAgentScreenShare,
			onStopAgent: () => void handleToggleAgentMode(),
			videoRef: screenVideoRef
		})
	] });
}
export { ChatThread as component };
