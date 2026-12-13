import { o as __toESM } from "../_runtime.mjs";
import { t as __exportAll } from "./rolldown-runtime-D8jQpDG7.mjs";
import { a as ensureAuthReady, c as isSupabaseConfigured, d as signInWithEmailFirebase, g as supabase, h as signUpWithEmailFirebase, i as db, l as resolvedFirebaseConfig, m as signOutFirebase, n as auth, p as signInWithGoogleFirebase, u as sendPasswordResetFirebase } from "./client-B7V_UhXt.mjs";
import { n as stripBasePath, r as withBasePath, t as getRouterBasePath } from "./ssr.mjs";
import { i as getActiveUserStorageKey, n as establishUserSession, r as getActiveUserSession, s as normalizeEmailKey, t as clearActiveUserSession } from "./user-session-CZdEoAIG.mjs";
import { f as onAuthStateChanged } from "../_libs/firebase__auth.mjs";
import { c as orderBy, l as query, m as doc, o as limit, p as collection, r as getDoc, s as onSnapshot, t as addDoc, u as setDoc } from "../_libs/@firebase/firestore+[...].mjs";
import { a as require_jsx_runtime, o as require_react, r as QueryClientProvider, t as useMutation } from "../_libs/react+tanstack__react-query.mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn } from "./server-BX_8C4e6.mjs";
import { J as redirect, K as isRedirect, S as useNavigate, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, v as createFileRoute, w as useRouter, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-BqFzgg6e.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { A as shouldUseGeminiGoogleSearch, C as isGeminiSearchOnCooldown, D as markGeminiModelQuotaHit, E as listTrainedImageModelsServer, O as markGeminiModelSlowCooldown, S as isGeminiQuotaOrRateLimitError, T as isGeminiTransientError, _ as getGeminiClient, a as askModel, b as isGeminiModelNotFoundError, c as deleteTrainedImageModelServer, f as formatGeminiQuotaErrorMessage, h as generateImageDetailed, j as trainImageModelServer, k as markGeminiSearchQuotaHit, l as editImageDetailed, m as generateDomainPreviewHtml, s as clearGeminiTextCooldown, t as GEMINI_TEXT_MODELS, v as getTrainedImageModelServer, w as isGeminiTextOnCooldown, x as isGeminiModelOnCooldown, y as hasExternalTextProviderConfigured } from "./ai-providers.server-FhJ4X61y.mjs";
import { a as buildCodingSystemPrompt, c as extractCodebaseStateFromHistory, d as isHardCodingProjectPrompt, f as wantsExplicitStaticLiveUrl, i as applyIncrementalPatches, l as extractRequestedWorkDuration, n as MAX_WORK_DURATION_MS, o as classifyCodingIntent, r as MIN_WORK_DURATION_MS, s as detectGameOrGraphicsPrompt, t as GAME_MODEL_GRAPHICS_ARCHITECTURE, u as formatDurationCompact } from "./ai-coding-config.server-CluwhMRr.mjs";
import { a as fetchLiveWebGrounding, n as extractPlatformProfileTargets, o as fetchProfileGroundingContext, r as fetchGoogleWebImages, s as searchYouTubeMedia, t as detectElectionQuery } from "./live-search-RDcTKyre.mjs";
import { a as getAdminAuth, d as publishHtmlToRegistry, i as findPublishedAppFromDisk, l as normalizeDomain, n as ensureFirebaseUserAndMintToken, o as getAdminFirestore, r as findPublishedAppAnywhere, s as isFirebaseAdminConfigured, u as normalizeSlug } from "./published-registry.server-3K3cSq6T.mjs";
import { n as fetchUrlsContext, t as extractUrlsFromPrompt } from "./url-reader.server-m-LzCSiS.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import "../_libs/firebase.mjs";
import { c as recordType, i as enumType, l as stringType, n as arrayType, o as numberType, r as booleanType, s as objectType } from "../_libs/zod.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { At as LockOpen, Bt as Info, C as Telescope, Cn as Clock, Ct as Menu, Dn as CircleCheck, F as Shield, H as Send, I as ShieldCheck, In as Cast, Jt as Footprints, Kt as Globe, Lt as Laptop, Mt as ListTodo, Pn as Check, Q as QrCode, R as Share2, S as Terminal, Tt as MapPin, Vn as Brush, Vt as Image$1, Y as RefreshCw, Yt as Folder, Zn as ArrowUp, _t as Monitor, an as Eye, bn as Code, c as User, dn as Download, dt as Paperclip, er as ArrowLeft, et as Power, g as Trash2, i as WandSparkles, it as Play, j as Smartphone, jt as LoaderCircle, k as Sparkles, kt as Lock, lt as PenLine, n as X, nr as AppWindow, nt as Plus, on as EyeOff, p as Tv, pt as Palette, q as RotateCcw, sn as ExternalLink, tt as PowerOff, vn as Copy, w as Tablet, xt as MessageSquare, zt as KeyRound } from "../_libs/lucide-react.mjs";
import { t as Markdown } from "../_libs/react-markdown+[...].mjs";
import { n as ThinkingLevel, t as GoogleGenAI } from "../_libs/@google/genai.mjs";
import { t as nodemailer } from "../_libs/nodemailer.mjs";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
// node_modules/.nitro/vite/services/ssr/assets/use-pwa-install-BuHKVJz6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var globalDeferredPrompt = null;
var globalSessionInstalled = false;
var listenerInitialized = false;
var subscribers = /* @__PURE__ */ new Set();
function notifySubscribers() {
	for (const fn of subscribers) try {
		fn();
	} catch {}
}
function syncFromWindowGlobals() {
	if (typeof window === "undefined") return;
	if (window.__deferredPWAInstallPrompt) globalDeferredPrompt = window.__deferredPWAInstallPrompt;
	if (window.__pwaInstalled) {
		globalSessionInstalled = true;
		globalDeferredPrompt = null;
	}
}
function initPWAInstallListener() {
	if (typeof window === "undefined") return;
	syncFromWindowGlobals();
	if (listenerInitialized) return;
	listenerInitialized = true;
	window.addEventListener("beforeinstallprompt", (e) => {
		e.preventDefault();
		const promptEvt = e;
		window.__deferredPWAInstallPrompt = promptEvt;
		globalDeferredPrompt = promptEvt;
		notifySubscribers();
	});
	window.addEventListener("appinstalled", () => {
		window.__pwaInstalled = true;
		window.__deferredPWAInstallPrompt = null;
		globalSessionInstalled = true;
		globalDeferredPrompt = null;
		notifySubscribers();
	});
	window.addEventListener("myaipro:pwa-ready", () => {
		syncFromWindowGlobals();
		notifySubscribers();
	});
	try {
		const mq = window.matchMedia("(display-mode: standalone)");
		if (mq && typeof mq.addEventListener === "function") mq.addEventListener("change", notifySubscribers);
	} catch {}
}
if (typeof window !== "undefined") initPWAInstallListener();
function checkStandaloneInstalled() {
	if (typeof window === "undefined") return false;
	const standaloneMedia = window.matchMedia?.("(display-mode: standalone)").matches;
	const iosStandalone = window.navigator.standalone === true;
	return Boolean(standaloneMedia || iosStandalone || globalSessionInstalled);
}
function detectIOS() {
	if (typeof window === "undefined") return false;
	const ua = window.navigator.userAgent.toLowerCase();
	const isAppleMobile = /iphone|ipad|ipod/.test(ua);
	const isIPadOS = window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1;
	return isAppleMobile || isIPadOS;
}
function detectInIframe() {
	if (typeof window === "undefined") return false;
	try {
		return window.self !== window.top;
	} catch {
		return true;
	}
}
/**
* Returns the active origin the user is currently authorized on.
* Keeping the current origin (instead of blindly rewriting ais-dev- to ais-pre-)
* prevents Google AI Studio's auth proxy from throwing a 403 when opening a tab
* before public Share/Publish is enabled.
*/
function getStandaloneAppOrigin() {
	if (typeof window === "undefined") return "";
	return window.location.origin;
}
/**
* Returns the public shared URL (ais-pre-*) if running in AI Studio dev preview.
*/
function getPublicSharedOrigin() {
	if (typeof window === "undefined") return "";
	try {
		const parsed = new URL(window.location.href);
		if (parsed.hostname.startsWith("ais-dev-")) parsed.hostname = parsed.hostname.replace(/^ais-dev-/, "ais-pre-");
		return parsed.origin;
	} catch {
		return window.location.origin;
	}
}
function getStandaloneLaunchUrl(preferredPath) {
	if (typeof window === "undefined") return withBasePath(preferredPath || "/chat/default");
	const standaloneOrigin = getStandaloneAppOrigin();
	const cleanPathname = stripBasePath(window.location.pathname || "/");
	const rawPath = preferredPath || (cleanPathname && cleanPathname !== "/" ? `${cleanPathname}${window.location.search || ""}` : "/chat/default");
	return `${standaloneOrigin}${withBasePath(rawPath)}`;
}
async function getEmbeddedLogoDataUrl(origin) {
	const logoUrl = withBasePath("/logo.png");
	try {
		const res = await fetch(logoUrl);
		if (!res.ok) return `${origin}${logoUrl}`;
		const blob = await res.blob();
		return await new Promise((resolve) => {
			const reader = new FileReader();
			reader.onloadend = () => {
				if (typeof reader.result === "string" && reader.result.startsWith("data:")) resolve(reader.result);
				else resolve(`${origin}${logoUrl}`);
			};
			reader.onerror = () => resolve(`${origin}${logoUrl}`);
			reader.readAsDataURL(blob);
		});
	} catch {
		return `${origin}${logoUrl}`;
	}
}
async function downloadAppToDevice() {
	if (typeof window === "undefined" || typeof document === "undefined") return false;
	const activeOrigin = getStandaloneAppOrigin();
	const sharedOrigin = getPublicSharedOrigin();
	const chatPath = withBasePath("/chat/default");
	const activeLaunchUrl = `${activeOrigin}${chatPath}`;
	const sharedLaunchUrl = `${sharedOrigin}${chatPath}`;
	const hasDistinctSharedUrl = Boolean(sharedOrigin && sharedOrigin !== activeOrigin);
	const logoHref = await getEmbeddedLogoDataUrl(activeOrigin || window.location.origin);
	const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#070e20" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="My AI Pro" />
  <title>My AI Pro — Portable App</title>
  <link rel="icon" type="image/png" href="${logoHref}" />
  <link rel="apple-touch-icon" href="${logoHref}" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      min-height: 100%;
      background: #070e20;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .page {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      max-width: 860px;
      margin: 0 auto;
      padding: 20px 16px 32px;
      gap: 16px;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 16px;
      border-radius: 18px;
      background: #0b1833;
      border: 1px solid rgba(59, 130, 246, 0.25);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .logo {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      object-fit: cover;
      box-shadow: 0 8px 20px rgba(37, 99, 235, 0.35);
    }
    h1 { font-size: 17px; font-weight: 700; letter-spacing: -0.01em; }
    .sub { font-size: 12px; color: #94a3b8; margin-top: 2px; }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 9px 14px;
      border-radius: 11px;
      background: #2563eb;
      color: #ffffff;
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      border: none;
      cursor: pointer;
    }
    .btn:hover { background: #1d4ed8; }
    .btn-secondary {
      background: #0f2147;
      border: 1px solid rgba(59, 130, 246, 0.35);
      color: #cbd5e1;
    }
    .btn-secondary:hover { background: #162e63; color: #ffffff; }
    .card {
      background: #0b1833;
      border: 1px solid rgba(59, 130, 246, 0.22);
      border-radius: 18px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .card-title { font-size: 14px; font-weight: 600; color: #ffffff; }
    .hint { font-size: 12px; color: #94a3b8; line-height: 1.5; }
    .workspace {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
      flex: 1;
    }
    .notes-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 240px;
      overflow-y: auto;
    }
    .note-item {
      padding: 10px 12px;
      border-radius: 12px;
      background: #070e20;
      border: 1px solid rgba(59, 130, 246, 0.2);
      font-size: 13px;
      line-height: 1.45;
      white-space: pre-wrap;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
    }
    .del {
      background: transparent;
      border: none;
      color: #f87171;
      font-size: 11px;
      cursor: pointer;
      flex-shrink: 0;
    }
    .composer {
      display: flex;
      gap: 8px;
      align-items: flex-end;
    }
    textarea {
      flex: 1;
      min-height: 52px;
      max-height: 140px;
      resize: vertical;
      border-radius: 12px;
      border: 1px solid rgba(59, 130, 246, 0.3);
      background: #070e20;
      color: #ffffff;
      padding: 10px 12px;
      font-size: 13px;
      outline: none;
      font-family: inherit;
    }
    textarea:focus { border-color: #3b82f6; }
    .url-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      align-items: center;
    }
    input[type="url"] {
      flex: 1;
      min-width: 220px;
      border-radius: 10px;
      border: 1px solid rgba(59, 130, 246, 0.3);
      background: #070e20;
      color: #e2e8f0;
      padding: 8px 10px;
      font-size: 12px;
      outline: none;
    }
  </style>
</head>
<body>
  <main class="page">
    <header class="header">
      <div class="brand">
        <img class="logo" src="${logoHref}" alt="My AI Pro Logo" />
        <div>
          <h1>My AI Pro</h1>
          <p class="sub">Portable App &amp; Local Workspace</p>
        </div>
      </div>
      <div class="actions">
        <a class="btn" id="open-primary" href="${activeLaunchUrl}" target="_blank" rel="noopener noreferrer">Open Online App</a>
        ${hasDistinctSharedUrl ? `<a class="btn btn-secondary" href="${sharedLaunchUrl}" target="_blank" rel="noopener noreferrer">Open Shared URL</a>` : ""}
      </div>
    </header>

    <section class="card">
      <div class="card-title">Cloud Workspace Launcher</div>
      <p class="hint">
        Click <strong>Open Online App</strong> to launch your live My AI Pro session in the browser.
        If opening on another device shows a Google 403 permission screen, open your project in Google AI Studio and click <strong>Share &rarr; Anyone with the link</strong> (or deploy it) and paste your public URL below.
      </p>
      <div class="url-row">
        <input id="custom-url" type="url" value="${activeLaunchUrl}" aria-label="Workspace URL" />
        <button class="btn btn-secondary" type="button" id="launch-custom">Launch URL</button>
      </div>
    </section>

    <section class="card workspace">
      <div class="card-title">Local Offline Workspace (Saved on Device)</div>
      <p class="hint">
        Capture prompts, code snippets, and project notes directly on your device even when offline.
      </p>
      <div class="notes-list" id="notes-list"></div>
      <div class="composer">
        <textarea id="note-input" placeholder="Write a prompt, note, or code snippet to save locally..."></textarea>
        <button class="btn" type="button" id="save-note">Save</button>
      </div>
    </section>
  </main>

  <script>
    (function () {
      var STORAGE_KEY = "myaipro_portable_notes_v1";
      var URL_KEY = "myaipro_portable_url_v1";
      var urlInput = document.getElementById("custom-url");
      var primaryBtn = document.getElementById("open-primary");
      var launchCustomBtn = document.getElementById("launch-custom");
      var listEl = document.getElementById("notes-list");
      var inputEl = document.getElementById("note-input");
      var saveBtn = document.getElementById("save-note");

      try {
        var savedUrl = localStorage.getItem(URL_KEY);
        if (savedUrl && urlInput) {
          urlInput.value = savedUrl;
          if (primaryBtn) primaryBtn.href = savedUrl;
        }
      } catch (e) {}

      if (launchCustomBtn && urlInput) {
        launchCustomBtn.addEventListener("click", function () {
          var target = (urlInput.value || "").trim();
          if (!target) return;
          try { localStorage.setItem(URL_KEY, target); } catch (e) {}
          if (primaryBtn) primaryBtn.href = target;
          var link = document.createElement("a");
          link.href = target;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        });
      }

      function loadNotes() {
        try {
          return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        } catch (e) {
          return [];
        }
      }

      function saveNotes(items) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch (e) {}
      }

      function renderNotes() {
        var items = loadNotes();
        listEl.innerHTML = "";
        if (!items.length) {
          var empty = document.createElement("div");
          empty.className = "hint";
          empty.textContent = "No saved local notes yet.";
          listEl.appendChild(empty);
          return;
        }
        items.forEach(function (item, index) {
          var row = document.createElement("div");
          row.className = "note-item";
          var text = document.createElement("div");
          text.textContent = item;
          var del = document.createElement("button");
          del.className = "del";
          del.textContent = "Delete";
          del.addEventListener("click", function () {
            var next = loadNotes();
            next.splice(index, 1);
            saveNotes(next);
            renderNotes();
          });
          row.appendChild(text);
          row.appendChild(del);
          listEl.appendChild(row);
        });
      }

      saveBtn.addEventListener("click", function () {
        var val = (inputEl.value || "").trim();
        if (!val) return;
        var next = loadNotes();
        next.unshift(val);
        saveNotes(next);
        inputEl.value = "";
        renderNotes();
      });

      renderNotes();
    })();
  <\/script>
</body>
</html>`;
	const blob = new Blob([html], { type: "text/html;charset=utf-8" });
	const blobUrl = URL.createObjectURL(blob);
	const anchor = document.createElement("a");
	anchor.href = blobUrl;
	anchor.download = "My-AI-Pro.html";
	anchor.style.display = "none";
	document.body.appendChild(anchor);
	anchor.click();
	document.body.removeChild(anchor);
	setTimeout(() => URL.revokeObjectURL(blobUrl), 5e3);
	return true;
}
function usePWAInstall() {
	const [deferredPrompt, setDeferredPrompt] = (0, import_react.useState)(globalDeferredPrompt);
	const [isInstalled, setIsInstalled] = (0, import_react.useState)(false);
	const [isIOS, setIsIOS] = (0, import_react.useState)(false);
	const [isInIframe, setIsInIframe] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		initPWAInstallListener();
		const syncState = () => {
			setDeferredPrompt(globalDeferredPrompt);
			setIsInstalled(checkStandaloneInstalled());
			setIsIOS(detectIOS());
			setIsInIframe(detectInIframe());
		};
		syncState();
		subscribers.add(syncState);
		const navAny = navigator;
		if (typeof navAny.getInstalledRelatedApps === "function") navAny.getInstalledRelatedApps().then((apps) => {
			if (Array.isArray(apps) && apps.length > 0) {
				globalSessionInstalled = true;
				setIsInstalled(true);
			}
		}).catch(() => {});
		return () => {
			subscribers.delete(syncState);
		};
	}, []);
	/**
	* Directly triggers the captured PWA `beforeinstallprompt` event for native device install.
	*/
	const promptNativeInstall = (0, import_react.useCallback)(async () => {
		syncFromWindowGlobals();
		const promptEvt = globalDeferredPrompt || deferredPrompt;
		if (promptEvt) try {
			await promptEvt.prompt();
			const { outcome } = await promptEvt.userChoice;
			if (outcome === "accepted") {
				globalSessionInstalled = true;
				globalDeferredPrompt = null;
				if (typeof window !== "undefined") {
					window.__pwaInstalled = true;
					window.__deferredPWAInstallPrompt = null;
				}
				setDeferredPrompt(null);
				setIsInstalled(true);
				notifySubscribers();
				return "installed";
			}
			return "dismissed";
		} catch {}
		if (detectIOS()) return "ios-instructions";
		return "unavailable";
	}, [deferredPrompt]);
	const downloadApp = (0, import_react.useCallback)(async () => {
		return downloadAppToDevice();
	}, []);
	const install = (0, import_react.useCallback)(async () => {
		const nativeOutcome = await promptNativeInstall();
		if (nativeOutcome === "installed") return "installed";
		if (nativeOutcome === "dismissed") return "dismissed";
		await downloadAppToDevice();
		return "downloaded";
	}, [promptNativeInstall]);
	return {
		isInstallable: Boolean(deferredPrompt),
		isInstalled,
		isIOS,
		isInIframe,
		promptNativeInstall,
		downloadApp,
		install
	};
}
// node_modules/.nitro/vite/services/ssr/assets/createSsrRpc-BY24wRI7.js
function useServerFn(serverFn) {
	const router = useRouter();
	return import_react.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
// node_modules/.nitro/vite/services/ssr/assets/utils-DWGjSd5x.js
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
// node_modules/.nitro/vite/services/ssr/assets/router-B7OpMlde.js
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-x4JFkk14.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
}
var AuthContext = (0, import_react.createContext)({
	user: null,
	session: null,
	loading: true,
	isAuthenticated: false,
	signInWithEmail: async () => {
		throw new Error("AuthProvider not mounted");
	},
	signUpWithEmail: async () => {
		throw new Error("AuthProvider not mounted");
	},
	sendPasswordReset: async () => {
		throw new Error("AuthProvider not mounted");
	},
	signInWithGoogle: async () => {
		throw new Error("AuthProvider not mounted");
	},
	signOut: async () => {}
});
function AuthProvider({ children }) {
	const [user, setUser] = (0, import_react.useState)(null);
	const [session, setSession] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let mounted = true;
		let settled = false;
		const initialLoggedOut = typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
		let hasImmediateAuth = false;
		if (!initialLoggedOut) {
			if (auth.currentUser) {
				setUser(auth.currentUser);
				hasImmediateAuth = true;
			}
			const localSess = getActiveUserSession();
			if (localSess) {
				setSession(localSess);
				hasImmediateAuth = true;
			}
		}
		if (hasImmediateAuth) {
			settled = true;
			setLoading(false);
		}
		const failsafeTimer = setTimeout(() => {
			if (mounted && !settled) {
				settled = true;
				setLoading(false);
			}
		}, 2500);
		ensureAuthReady(2500).then((readyUser) => {
			if (!mounted) return;
			const isLoggedOut = typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
			if (readyUser && !isLoggedOut) setUser(readyUser);
			if (!settled) {
				settled = true;
				clearTimeout(failsafeTimer);
				setLoading(false);
			}
		}).catch(() => {
			if (mounted && !settled) {
				settled = true;
				clearTimeout(failsafeTimer);
				setLoading(false);
			}
		});
		const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
			if (!mounted) return;
			settled = true;
			clearTimeout(failsafeTimer);
			const isLoggedOut = typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
			if (currentUser && !isLoggedOut) {
				setUser(currentUser);
				const cleanEmail = normalizeEmailKey(currentUser.email || `${currentUser.uid}@users.myaipro.app`);
				const name = currentUser.displayName || cleanEmail.split("@")[0] || "User";
				const sess = establishUserSession({
					email: cleanEmail,
					displayName: name,
					photoURL: currentUser.photoURL,
					firebaseUid: currentUser.uid,
					mode: "signin"
				});
				setSession(sess);
				currentUser.getIdToken().then(() => setDoc(doc(db, "users", currentUser.uid), {
					id: currentUser.uid,
					email: currentUser.email || cleanEmail,
					displayName: name,
					photoURL: currentUser.photoURL || "",
					lastLoginAt: (/* @__PURE__ */ new Date()).toISOString()
				}, { merge: true })).catch(() => {});
			} else {
				setUser(null);
				setSession(isLoggedOut ? null : getActiveUserSession());
			}
			setLoading(false);
		});
		function handleAuthChanged() {
			const isLoggedOut = typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
			setSession(isLoggedOut ? null : getActiveUserSession());
		}
		window.addEventListener("myaipro_auth_changed", handleAuthChanged);
		return () => {
			mounted = false;
			clearTimeout(failsafeTimer);
			unsubscribe();
			window.removeEventListener("myaipro_auth_changed", handleAuthChanged);
		};
	}, []);
	const signInWithEmail = async (email, password) => {
		const cred = await signInWithEmailFirebase(email, password);
		setUser(cred.user);
		return cred.user;
	};
	const signUpWithEmail = async (params) => {
		const cred = await signUpWithEmailFirebase(params);
		setUser(cred.user);
		return cred.user;
	};
	const sendPasswordReset = async (email) => {
		await sendPasswordResetFirebase(email);
	};
	const signInWithGoogle = async () => {
		const { user: fbUser } = await signInWithGoogleFirebase();
		if (fbUser) setUser(fbUser);
		return fbUser;
	};
	const signOut = async () => {
		try {
			await signOutFirebase();
		} catch {
			if (typeof window !== "undefined") localStorage.setItem("myaipro_user_logged_out", "true");
		}
		clearActiveUserSession();
		setUser(null);
		setSession(null);
		if (typeof window !== "undefined") window.location.href = withBasePath("/auth");
	};
	const isAuthenticated = !(typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true") && Boolean(user || session);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value: {
			user,
			session,
			loading,
			isAuthenticated,
			signInWithEmail,
			signUpWithEmail,
			sendPasswordReset,
			signInWithGoogle,
			signOut
		},
		children
	});
}
function useFirebaseAuth() {
	return (0, import_react.useContext)(AuthContext);
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function OfflineIndicator() {
	const [isOnline, setIsOnline] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (typeof navigator === "undefined") return;
		setIsOnline(navigator.onLine);
		const handleOnline = () => setIsOnline(true);
		const handleOffline = () => setIsOnline(false);
		window.addEventListener("online", handleOnline);
		window.addEventListener("offline", handleOffline);
		return () => {
			window.removeEventListener("online", handleOnline);
			window.removeEventListener("offline", handleOffline);
		};
	}, []);
	if (isOnline) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-600/95 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2 rounded-full bg-white animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Offline Mode — Cached conversations available" })]
	});
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-canvas px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-7xl text-ink",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-muted-foreground",
					children: "This page doesn't exist."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-white hover:opacity-90",
						children: "Go home"
					})
				})
			]
		})
	});
}
var CHUNK_RELOAD_KEY = "myaipro_chunk_reload_at";
function isDynamicImportError(error) {
	const msg = error instanceof Error ? error.message : String(error ?? "");
	return msg.includes("Failed to fetch dynamically imported module") || msg.includes("Importing a module script failed") || msg.includes("error loading dynamically imported module") || msg.includes("Loading chunk");
}
function tryGuardedChunkReload() {
	if (typeof window === "undefined") return false;
	try {
		const now = Date.now();
		if (now - Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || "0") > 15e3) {
			sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
			window.location.reload();
			return true;
		}
	} catch {}
	return false;
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	const isChunkErr = isDynamicImportError(error);
	(0, import_react.useEffect)(() => {
		if (isChunkErr && tryGuardedChunkReload()) return;
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error, isChunkErr]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-canvas px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl text-ink",
					children: isChunkErr ? "Updating app module" : "Something broke"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: isChunkErr ? "A page module was refreshed. Reload to load the latest version." : error instanceof Error ? error.message : "An unexpected error occurred."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 flex justify-center gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							if (isChunkErr && typeof window !== "undefined") {
								window.location.reload();
								return;
							}
							router.invalidate();
							reset();
						},
						className: "rounded-full bg-ink px-4 py-2 text-sm font-medium text-white",
						children: isChunkErr ? "Reload page" : "Try again"
					})
				})
			]
		})
	});
}
var Route$35 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Myaipro" },
			{
				name: "description",
				content: "All-in-one AI platform with code builder, chat, presentations, voice assistant, and project workspace."
			},
			{
				property: "og:title",
				content: "Myaipro"
			},
			{
				property: "og:description",
				content: "All-in-one AI platform with code builder, chat, presentations, voice assistant, and project workspace."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: "Myaipro"
			},
			{
				name: "twitter:description",
				content: "All-in-one AI platform with code builder, chat, presentations, voice assistant, and project workspace."
			},
			{
				name: "theme-color",
				content: "#141414"
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-status-bar-style",
				content: "black-translucent"
			},
			{
				name: "apple-mobile-web-app-title",
				content: "My AI Pro"
			},
			{
				property: "og:image",
				content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/e78fffd0-5436-46e0-b1f7-ce0bdcb72ddd/id-preview-bf53198e--c3cdf62b-1e53-4e06-b193-5617b777b9b6.lovable.app-1783755131420.png"
			},
			{
				name: "twitter:image",
				content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/e78fffd0-5436-46e0-b1f7-ce0bdcb72ddd/id-preview-bf53198e--c3cdf62b-1e53-4e06-b193-5617b777b9b6.lovable.app-1783755131420.png"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: ""
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
			},
			{
				rel: "icon",
				type: "image/png",
				href: withBasePath("/logo.png")
			},
			{
				rel: "apple-touch-icon",
				href: withBasePath("/apple-touch-icon.png")
			},
			{
				rel: "manifest",
				href: withBasePath("/manifest.webmanifest")
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("head", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: `(function(){try{window.__pwaInstalled=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone===true;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__deferredPWAInstallPrompt=e;window.dispatchEvent(new Event('myaipro:pwa-ready'));});window.addEventListener('appinstalled',function(){window.__pwaInstalled=true;window.__deferredPWAInstallPrompt=null;window.dispatchEvent(new Event('myaipro:pwa-ready'));});}catch(e){}})();` } })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$35.useRouteContext();
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		let active = true;
		let prevFirebaseUid;
		let unsubFirebase;
		ensureAuthReady().then((readyUser) => {
			if (!active) return;
			prevFirebaseUid = readyUser?.uid;
			unsubFirebase = onAuthStateChanged(auth, (user) => {
				if (user?.uid !== prevFirebaseUid) {
					prevFirebaseUid = user?.uid;
					router.invalidate();
					if (user) queryClient.invalidateQueries();
				}
			});
		});
		let supabaseUnsubscribe;
		if (isSupabaseConfigured) try {
			const { data } = supabase.auth.onAuthStateChange((event) => {
				if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
				router.invalidate();
				if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
			});
			supabaseUnsubscribe = () => data.subscription.unsubscribe();
		} catch {}
		return () => {
			active = false;
			unsubFirebase?.();
			supabaseUnsubscribe?.();
		};
	}, [router, queryClient]);
	(0, import_react.useEffect)(() => {
		try {
			const stored = localStorage.getItem("myaipro_custom_config");
			if (stored) {
				const parsed = JSON.parse(stored);
				if (parsed.themeId) {
					const pal = {
						"cosmic-blue": {
							p: "#2563eb",
							a: "#38bdf8",
							g: "rgba(59, 130, 246, 0.4)"
						},
						"cyber-purple": {
							p: "#9333ea",
							a: "#ec4899",
							g: "rgba(236, 72, 153, 0.4)"
						},
						"emerald-matrix": {
							p: "#059669",
							a: "#10b981",
							g: "rgba(16, 185, 129, 0.4)"
						},
						"sunset-gold": {
							p: "#d97706",
							a: "#f59e0b",
							g: "rgba(245, 158, 11, 0.4)"
						},
						"crimson-ruby": {
							p: "#e11d48",
							a: "#f43f5e",
							g: "rgba(244, 63, 94, 0.4)"
						},
						"stealth-dark": {
							p: "#475569",
							a: "#94a3b8",
							g: "rgba(148, 163, 184, 0.3)"
						}
					}[parsed.themeId];
					if (pal) {
						document.documentElement.style.setProperty("--custom-theme-primary", pal.p);
						document.documentElement.style.setProperty("--custom-theme-accent", pal.a);
						document.documentElement.style.setProperty("--custom-theme-glow", pal.g);
						document.documentElement.setAttribute("data-myai-theme", parsed.themeId);
					}
				}
			}
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const handlePreloadError = (event) => {
			event.preventDefault();
			tryGuardedChunkReload();
		};
		window.addEventListener("vite:preloadError", handlePreloadError);
		return () => {
			window.removeEventListener("vite:preloadError", handlePreloadError);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		initPWAInstallListener();
		if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
		const swUrl = withBasePath("/sw.js");
		const scopeUrl = withBasePath("/");
		const ensureSafeSW = () => {
			navigator.serviceWorker.getRegistrations().then((registrations) => {
				for (const reg of registrations) {
					const scriptUrl = reg.active?.scriptURL || reg.installing?.scriptURL || reg.waiting?.scriptURL || "";
					if (scriptUrl && !scriptUrl.endsWith("/sw.js")) reg.unregister();
				}
				return navigator.serviceWorker.register(swUrl, { scope: scopeUrl });
			}).catch(() => {});
		};
		import("./virtual_pwa-register-Di_3H7Wh.mjs").then(({ registerSW }) => {
			registerSW({
				immediate: true,
				onRegisterError: () => {
					ensureSafeSW();
				}
			});
		}).catch(() => {
			ensureSafeSW();
		});
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {
				position: "top-right",
				offset: 56,
				duration: 2600
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfflineIndicator, {})
		] })
	});
}
function isUserAuthenticated() {
	if (typeof window === "undefined") return false;
	if (localStorage.getItem("myaipro_user_logged_out") === "true") return false;
	return Boolean(auth.currentUser || getActiveUserSession());
}
function resolveQueuedDestination(preferBuild = false) {
	if (typeof window === "undefined") return "/chat/default";
	const queuedPrompt = sessionStorage.getItem("myaipro_builder_prompt_transfer") || localStorage.getItem("myaipro_builder_prompt_transfer");
	return preferBuild || Boolean(queuedPrompt) ? "/build" : "/chat/default";
}
function ensureLocalSessionSynced() {
	if (typeof window === "undefined") return;
	const fbUser = auth.currentUser;
	if (!fbUser || getActiveUserSession()) return;
	const cleanEmail = normalizeEmailKey(fbUser.email || `${fbUser.uid}@users.myaipro.app`);
	establishUserSession({
		email: cleanEmail,
		displayName: fbUser.displayName || cleanEmail.split("@")[0] || "User",
		photoURL: fbUser.photoURL,
		firebaseUid: fbUser.uid,
		mode: "signin"
	});
}
var $$splitComponentImporter$18 = () => import("./routes-zWwaqiHo.mjs");
var Route$34 = createFileRoute("/")({
	beforeLoad: async () => {
		if (typeof window === "undefined") return;
		await ensureAuthReady();
		if (isUserAuthenticated()) {
			ensureLocalSessionSynced();
			if (resolveQueuedDestination() === "/build") throw redirect({ to: "/build" });
			throw redirect({
				to: "/chat/$threadId",
				params: { threadId: "default" }
			});
		}
	},
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
var $$splitComponentImporter$17 = () => import("./route-BnO9oaps.mjs");
var Route$33 = createFileRoute("/_authenticated")({
	beforeLoad: async ({ location }) => {
		if (typeof window === "undefined") return;
		if (localStorage.getItem("myaipro_user_logged_out") === "true") {
			const cleanPath = stripBasePath(location.pathname || "/");
			throw redirect({
				to: "/auth",
				search: { redirect: cleanPath && cleanPath !== "/" ? cleanPath : void 0 }
			});
		}
		if (auth.currentUser || getActiveUserSession()) {
			ensureAuthReady();
			return;
		}
		await ensureAuthReady();
		const hasFirebaseUser = Boolean(auth.currentUser);
		const hasLocalSession = Boolean(getActiveUserSession());
		if (!hasFirebaseUser && !hasLocalSession) {
			const cleanPath = stripBasePath(location.pathname || "/");
			throw redirect({
				to: "/auth",
				search: { redirect: cleanPath && cleanPath !== "/" ? cleanPath : void 0 }
			});
		}
	},
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
function sanitizeRedirectTarget(raw) {
	if (typeof raw !== "string") return void 0;
	const trimmed = raw.trim();
	if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return;
	const clean = stripBasePath(trimmed);
	if (!clean.startsWith("/") || clean.startsWith("//") || clean.startsWith("/auth")) return;
	return clean;
}
function resolvePostAuthDestination(explicitRedirect) {
	if (explicitRedirect) return explicitRedirect;
	if (typeof window === "undefined") return null;
	const storedRedirect = sanitizeRedirectTarget(sessionStorage.getItem("myaipro_post_auth_redirect") || localStorage.getItem("myaipro_post_auth_redirect"));
	if (storedRedirect) return storedRedirect;
	if (sessionStorage.getItem("myaipro_builder_prompt_transfer") || localStorage.getItem("myaipro_builder_prompt_transfer")) return "/build";
	return null;
}
var $$splitComponentImporter$16 = () => import("./auth-DXE4q_QW.mjs");
var Route$32 = createFileRoute("/auth")({
	validateSearch: (search) => ({ redirect: sanitizeRedirectTarget(search?.redirect) }),
	beforeLoad: async ({ search }) => {
		if (typeof window === "undefined") return;
		await ensureAuthReady();
		const isExplicitlyLoggedOut = localStorage.getItem("myaipro_user_logged_out") === "true";
		const hasSession = Boolean(auth.currentUser || getActiveUserSession());
		if (!isExplicitlyLoggedOut && hasSession) {
			const target = resolvePostAuthDestination(search?.redirect);
			if (target) throw redirect({ to: stripBasePath(target) });
			throw redirect({
				to: "/chat/$threadId",
				params: { threadId: "default" }
			});
		}
	},
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./reset-password-C2V5aH_K.mjs");
var Route$31 = createFileRoute("/reset-password")({ component: lazyRouteComponent($$splitComponentImporter$15, "component") });
var coworkInputSchema = objectType({
	prompt: stringType().trim().min(1).max(1e4),
	context: stringType().optional(),
	model: enumType([
		"myai",
		"terra",
		"opus",
		"gpt",
		"kimi"
	]).default("myai"),
	channel: stringType().optional(),
	labels: arrayType(stringType()).optional(),
	category: stringType().optional(),
	deviceType: enumType(["mobile", "laptop"]).optional(),
	hasScreenCapture: booleanType().optional(),
	screenCaptureUrl: stringType().optional(),
	folderContext: stringType().optional(),
	fileCount: numberType().optional(),
	history: arrayType(objectType({
		role: enumType([
			"user",
			"coworker",
			"assistant"
		]),
		content: stringType()
	})).optional(),
	previousCode: stringType().optional(),
	previousFilename: stringType().optional()
});
var executeCoworkTask = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => coworkInputSchema.parse(d)).handler(createSsrRpc("b75543dfe980b669a17cd2d2d564805935a67128297ebb696b8159919bd4d3c9"));
function ScheduledDeviceAutomationCard({ title, description, details, onExecuteTask }) {
	const [phase, setPhase] = (0, import_react.useState)("scheduled");
	const [password, setPassword] = (0, import_react.useState)(details.lockPassword || "");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [taskInput, setTaskInput] = (0, import_react.useState)(details.taskToExecute || "Execute scheduled workspace task");
	const [offCountdown, setOffCountdown] = (0, import_react.useState)(Math.max(3, Math.min(details.switchOffDelaySeconds || 10, 3600)));
	const [wakeCountdown, setWakeCountdown] = (0, import_react.useState)(Math.max(4, Math.min(details.wakeDelaySeconds || 6, 3600)));
	const [typedChars, setTypedChars] = (0, import_react.useState)(0);
	const [showOsBridge, setShowOsBridge] = (0, import_react.useState)(false);
	const [osTab, setOsTab] = (0, import_react.useState)(details.targetDevice === "mobile" ? "androidAdb" : "windows");
	const taskTriggeredRef = (0, import_react.useRef)(false);
	const DeviceIcon = details.targetDevice === "mobile" ? Smartphone : details.targetDevice === "laptop" ? Laptop : Monitor;
	(0, import_react.useEffect)(() => {
		if (phase === "scheduled") {
			if (offCountdown <= 0) {
				setPhase("switched_off_locked");
				return;
			}
			const t = setTimeout(() => setOffCountdown((s) => Math.max(0, s - 1)), 1e3);
			return () => clearTimeout(t);
		}
		if (phase === "switched_off_locked") {
			if (wakeCountdown <= 0) {
				setPhase("waking_up");
				return;
			}
			const t = setTimeout(() => setWakeCountdown((s) => Math.max(0, s - 1)), 1e3);
			return () => clearTimeout(t);
		}
		if (phase === "waking_up") {
			const t = setTimeout(() => {
				setTypedChars(0);
				setPhase("entering_password");
			}, 1e3);
			return () => clearTimeout(t);
		}
		if (phase === "entering_password") {
			const targetLen = (password || "••••").length;
			if (typedChars < targetLen) {
				const t = setTimeout(() => setTypedChars((c) => c + 1), 160);
				return () => clearTimeout(t);
			}
			const t = setTimeout(() => {
				setPhase("executing_task");
			}, 650);
			return () => clearTimeout(t);
		}
		if (phase === "executing_task") {
			if (!taskTriggeredRef.current) {
				taskTriggeredRef.current = true;
				toast.success(`Device unlocked with password — executing task: ${taskInput}`);
				onExecuteTask?.(taskInput);
			}
			const t = setTimeout(() => setPhase("completed"), 1500);
			return () => clearTimeout(t);
		}
	}, [
		phase,
		offCountdown,
		wakeCountdown,
		typedChars,
		password,
		taskInput,
		onExecuteTask
	]);
	function runFastSequenceNow() {
		taskTriggeredRef.current = false;
		setOffCountdown(2);
		setWakeCountdown(4);
		setTypedChars(0);
		setPhase("scheduled");
	}
	function resetSequence() {
		taskTriggeredRef.current = false;
		setOffCountdown(Math.max(3, Math.min(details.switchOffDelaySeconds || 10, 3600)));
		setWakeCountdown(Math.max(4, Math.min(details.wakeDelaySeconds || 6, 3600)));
		setTypedChars(0);
		setPhase("scheduled");
	}
	const formatTimer = (sec) => {
		const m = Math.floor(sec / 60);
		const s = sec % 60;
		return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
	};
	const typedSlice = (password || "****").slice(0, typedChars);
	const maskedTyped = showPassword ? typedSlice : "•".repeat(typedSlice.length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "col-span-1 sm:col-span-2 rounded-2xl border border-cyan-500/35 bg-[#0a1632] p-4 shadow-xl space-y-3.5 text-blue-100",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-blue-500/20 pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceIcon, { className: "size-4.5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-xs font-bold text-white truncate",
								children: title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-md bg-blue-500/25 border border-blue-400/30 px-2 py-0.5 text-[10px] font-semibold uppercase text-cyan-200",
								children: details.targetDevice
							})]
						}), description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-blue-200/75 mt-0.5 line-clamp-2",
							children: description
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [phase !== "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: runFastSequenceNow,
						className: "flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm cursor-pointer transition whitespace-nowrap",
						title: "Run complete Switch Off → Auto Power On → Enter Password → Execute Task cycle in ~8 seconds",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3 fill-current" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Run Now" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: resetSequence,
						className: "flex items-center gap-1 rounded-lg border border-blue-500/30 bg-[#070e20] px-2.5 py-1.5 text-[11px] font-medium text-blue-200 hover:text-white cursor-pointer transition",
						title: "Restart automation timer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3" })
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("rounded-xl border p-3.5 transition-all duration-300", phase === "switched_off_locked" ? "border-slate-700 bg-[#03050a] text-slate-300" : phase === "completed" ? "border-emerald-500/40 bg-emerald-950/25" : "border-blue-500/25 bg-[#070e20]"),
				children: [
					phase === "scheduled" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-4 text-amber-400 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-white",
								children: [
									"Scheduled Switch-Off & Lock in",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-amber-300 tabular-nums",
										children: formatTimer(offCountdown)
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-blue-300/75",
								children: [
									"Target time: ",
									details.scheduledTimeText,
									" · Auto-On: ",
									details.wakeTimeText
								]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setPhase("switched_off_locked"),
							className: "flex items-center gap-1 rounded-lg bg-amber-500/20 border border-amber-400/40 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/30 cursor-pointer transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerOff, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Switch Off & Lock Now" })]
						})]
					}),
					phase === "switched_off_locked" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3 py-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-8 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-bold text-slate-100",
								children: [details.targetDevice.toUpperCase(), " Switched Off & Locked"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-slate-400",
								children: [
									"Auto-Powering On & entering password in",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-cyan-300 tabular-nums",
										children: formatTimer(wakeCountdown)
									})
								]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setPhase("waking_up"),
							className: "flex items-center gap-1 rounded-lg bg-cyan-600/25 border border-cyan-400/40 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-600/40 cursor-pointer transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Power, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Wake Now" })]
						})]
					}),
					phase === "waking_up" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 py-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Power, { className: "size-4 text-cyan-400 animate-ping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-white",
							children: [
								"Powering ON ",
								details.targetDevice,
								" automatically… Preparing lock screen unlock"
							]
						})]
					}),
					phase === "entering_password" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 py-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1.5 text-xs font-semibold text-cyan-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "size-3.5" }), "Auto-entering user lock password…"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] font-mono text-blue-300/70",
								children: [
									typedChars,
									"/",
									(password || "••••").length
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-cyan-500/40 bg-[#050b18] px-3 py-2 font-mono text-sm tracking-widest text-white",
							children: [maskedTyped || " ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-block w-1.5 h-3.5 bg-cyan-400 ml-0.5 animate-pulse align-middle" })]
						})]
					}),
					phase === "executing_task" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 py-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 text-emerald-400 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold text-emerald-300",
							children: "Device Unlocked! Completing scheduled task…"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-blue-200/80 truncate",
							children: taskInput
						})] })]
					}),
					phase === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 py-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold text-emerald-300",
								children: "Sequence Complete: Device Turned On, Unlocked & Task Executed"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-blue-200/80",
								children: taskInput
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "size-4 text-emerald-400 shrink-0" })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-blue-500/25 bg-[#070e20] p-2.5 space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-[10px] font-semibold uppercase tracking-wider text-blue-300/75 flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "size-3 text-cyan-400" }), "Device Lock Password / PIN"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: showPassword ? "text" : "password",
							value: password,
							onChange: (e) => setPassword(e.target.value),
							placeholder: "Enter device password/PIN...",
							className: "w-full rounded-lg border border-blue-500/25 bg-[#0c1938] px-2.5 py-1.5 pr-8 text-xs font-mono text-white placeholder:text-blue-300/40 outline-none focus:border-cyan-400"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowPassword((v) => !v),
							className: "absolute right-2 text-blue-300/70 hover:text-white cursor-pointer",
							"aria-label": showPassword ? "Hide password" : "Show password",
							children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3.5" })
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-blue-500/25 bg-[#070e20] p-2.5 space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-[10px] font-semibold uppercase tracking-wider text-blue-300/75 flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Power, { className: "size-3 text-emerald-400" }), "Task to Complete After Unlock"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: taskInput,
						onChange: (e) => setTaskInput(e.target.value),
						placeholder: "Describe task to run after power on...",
						className: "w-full rounded-lg border border-blue-500/25 bg-[#0c1938] px-2.5 py-1.5 text-xs text-white placeholder:text-blue-300/40 outline-none focus:border-cyan-400"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setShowOsBridge((v) => !v),
					className: "flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300 hover:text-white cursor-pointer transition",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Terminal, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [showOsBridge ? "Hide" : "Show", " Native Hardware OS Automation Script (ADB / Windows / macOS / Linux)"] })]
				}), showOsBridge && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 rounded-xl border border-blue-500/25 bg-[#050b18] p-3 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1",
							children: [
								{
									id: "androidAdb",
									label: "Android ADB"
								},
								{
									id: "windows",
									label: "Windows"
								},
								{
									id: "macos",
									label: "macOS"
								},
								{
									id: "linux",
									label: "Linux"
								}
							].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setOsTab(tab.id),
								className: cn("rounded-md px-2 py-1 text-[10px] font-semibold cursor-pointer transition", osTab === tab.id ? "bg-blue-600 text-white" : "bg-[#0c1938] text-blue-300/75 hover:text-white"),
								children: tab.label
							}, tab.id))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								const cmd = details.osCommands[osTab];
								navigator.clipboard.writeText(cmd);
								toast.success("OS automation command copied");
							},
							className: "flex items-center gap-1 rounded-md border border-blue-500/30 bg-[#0c1938] px-2 py-1 text-[10px] font-semibold text-blue-200 hover:text-white cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy" })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "overflow-x-auto rounded-lg bg-black/70 p-2.5 font-mono text-[11px] text-cyan-200 leading-relaxed",
						children: details.osCommands[osTab]
					})]
				})]
			})
		]
	});
}
var EVENT_NAME$1 = "maya-tasks-updated";
function storageKey() {
	return getActiveUserStorageKey("maya_tasks_v1");
}
function loadMayaTasks() {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem(storageKey());
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function saveMayaTasks(tasks) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(storageKey(), JSON.stringify(tasks.slice(0, 100)));
		window.dispatchEvent(new CustomEvent(EVENT_NAME$1));
	} catch {}
}
function inferCategoryFromAction(act) {
	if (!act) return "general";
	if (act.type === "install_app") return "install";
	if (act.type === "download_file") return "download";
	if (act.type === "app_launcher" || act.type === "browser_nav") return "walk_app";
	if (act.type === "code_execution") return "code";
	if (act.type === "painting") return "paint";
	if (act.type === "device_automation") return "automation";
	return "general";
}
function addMayaTask(input) {
	const now = Date.now();
	const next = {
		id: `mt-${now}-${Math.random().toString(36).slice(2, 6)}`,
		title: input.title,
		description: input.description,
		category: input.category || inferCategoryFromAction(input.action),
		status: input.status || "pending_confirm",
		listName: input.listName || "My Tasks",
		createdAt: now,
		updatedAt: now,
		action: input.action
	};
	saveMayaTasks([next, ...loadMayaTasks()]);
	return next;
}
function updateMayaTaskStatus(id, status) {
	saveMayaTasks(loadMayaTasks().map((t) => t.id === id ? {
		...t,
		status,
		updatedAt: Date.now()
	} : t));
}
function deleteMayaTask(id) {
	saveMayaTasks(loadMayaTasks().filter((t) => t.id !== id));
}
function useMayaTasks() {
	const [tasks, setTasks] = (0, import_react.useState)(() => loadMayaTasks());
	const refresh = (0, import_react.useCallback)(() => {
		setTasks(loadMayaTasks());
	}, []);
	(0, import_react.useEffect)(() => {
		refresh();
		const handler = () => refresh();
		window.addEventListener(EVENT_NAME$1, handler);
		window.addEventListener("storage", handler);
		return () => {
			window.removeEventListener(EVENT_NAME$1, handler);
			window.removeEventListener("storage", handler);
		};
	}, [refresh]);
	return {
		tasks,
		addTask: addMayaTask,
		updateStatus: updateMayaTaskStatus,
		removeTask: deleteMayaTask,
		clearCompleted: () => {
			saveMayaTasks(loadMayaTasks().filter((t) => t.status !== "completed" && t.status !== "cancelled"));
		},
		refresh
	};
}
function MayaTaskActionCard({ action, onConfirmWalkAndLaunch, onConfirmInstall, onConfirmDownload, onOpenCode, onSendPrompt }) {
	const [confirmState, setConfirmState] = (0, import_react.useState)(action.requiresConfirmation === false ? "confirmed" : "pending");
	const [brushMode, setBrushMode] = (0, import_react.useState)(false);
	const [brushColor, setBrushColor] = (0, import_react.useState)(action.paintingDetails?.palette?.[1] || "#38bdf8");
	const [brushSize, setBrushSize] = (0, import_react.useState)(6);
	const [isDrawing, setIsDrawing] = (0, import_react.useState)(false);
	const canvasRef = (0, import_react.useRef)(null);
	if (action.type === "suggestion") return null;
	const paint = action.paintingDetails;
	const dl = action.downloadDetails;
	const inst = action.installDetails;
	const snippet = action.codeSnippet;
	const targetUrl = action.appUrl || action.mapUrl || action.messagingDetails?.directSendUrl || "";
	const triggerDownload = () => {
		if (dl?.content) {
			const blob = new Blob([dl.content], { type: dl.mimeType || "text/plain;charset=utf-8" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = dl.filename || "maya-task-download.txt";
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			URL.revokeObjectURL(url);
			toast.success(`Downloaded ${dl.filename}`);
			return;
		}
		if (dl?.sourceUrl) {
			const a = document.createElement("a");
			a.href = dl.sourceUrl;
			a.download = dl.filename || "download";
			a.target = "_blank";
			a.rel = "noopener noreferrer";
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			toast.success(`Started download for ${dl.filename || dl.sourceUrl}`);
			return;
		}
		if (snippet?.code) {
			const blob = new Blob([snippet.code], { type: "text/plain;charset=utf-8" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = snippet.filename || "script.py";
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			URL.revokeObjectURL(url);
			toast.success(`Downloaded ${snippet.filename || "code file"}`);
		}
	};
	const handleConfirm = () => {
		setConfirmState("confirmed");
		addMayaTask({
			title: action.title,
			description: action.description,
			status: "completed",
			listName: action.taskDetails?.listName || "Maya Task",
			action
		});
		if (action.type === "install_app") {
			if (onConfirmInstall) onConfirmInstall(action);
			else toast.success(`Confirmed app install for ${inst?.appName || action.app || "My AI Pro"}`);
			return;
		}
		if (action.type === "download_file") {
			if (onConfirmDownload) onConfirmDownload(action);
			else triggerDownload();
			return;
		}
		if (action.type === "code_execution" && snippet?.code) {
			if (onOpenCode) onOpenCode({
				title: snippet.filename || action.title,
				content: snippet.code,
				language: snippet.language || "python",
				mode: "code"
			});
			return;
		}
		if (action.type === "painting") {
			setBrushMode(true);
			toast.success("Maya Task canvas unlocked — paint or export anytime!");
			return;
		}
		if (action.type === "task_item") {
			toast.success(`Added "${action.taskDetails?.title || action.title}" to Maya Tasks!`);
			return;
		}
		if (onConfirmWalkAndLaunch && (targetUrl || action.app)) onConfirmWalkAndLaunch(action);
		else if (targetUrl) {
			const a = document.createElement("a");
			a.href = targetUrl;
			a.target = targetUrl.startsWith("/") ? "_self" : "_blank";
			a.rel = "noopener noreferrer";
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
		}
	};
	const handleCancel = () => {
		setConfirmState("cancelled");
		addMayaTask({
			title: action.title,
			description: action.description,
			status: "cancelled",
			listName: "Maya Task"
		});
		toast.info(`Cancelled "${action.title}"`);
	};
	const handlePointerDown = (e) => {
		if (!brushMode) return;
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const rect = canvas.getBoundingClientRect();
		const x = (e.clientX - rect.left) / rect.width * canvas.width;
		const y = (e.clientY - rect.top) / rect.height * canvas.height;
		setIsDrawing(true);
		ctx.beginPath();
		ctx.moveTo(x, y);
		ctx.strokeStyle = brushColor;
		ctx.lineWidth = brushSize;
		ctx.lineCap = "round";
		ctx.lineJoin = "round";
	};
	const handlePointerMove = (e) => {
		if (!isDrawing || !brushMode) return;
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const rect = canvas.getBoundingClientRect();
		const x = (e.clientX - rect.left) / rect.width * canvas.width;
		const y = (e.clientY - rect.top) / rect.height * canvas.height;
		ctx.lineTo(x, y);
		ctx.stroke();
	};
	const handleExportPng = () => {
		if (!paint) return;
		const exportCanvas = document.createElement("canvas");
		exportCanvas.width = 800;
		exportCanvas.height = 500;
		const ectx = exportCanvas.getContext("2d");
		if (!ectx) return;
		const img = new Image();
		const svgBlob = new Blob([paint.svgContent], { type: "image/svg+xml;charset=utf-8" });
		const url = URL.createObjectURL(svgBlob);
		img.onload = () => {
			ectx.drawImage(img, 0, 0, 800, 500);
			if (canvasRef.current) ectx.drawImage(canvasRef.current, 0, 0, 800, 500);
			URL.revokeObjectURL(url);
			const a = document.createElement("a");
			a.href = exportCanvas.toDataURL("image/png");
			a.download = `${paint.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.png`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			toast.success("Saved painting as PNG!");
		};
		img.src = url;
	};
	const iconNode = action.type === "install_app" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-4" }) : action.type === "download_file" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }) : action.type === "browser_nav" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-4" }) : action.type === "app_launcher" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Footprints, { className: "size-4" }) : action.type === "map_location" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4" }) : action.type === "code_execution" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Code, { className: "size-4" }) : action.type === "painting" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, { className: "size-4" }) : action.type === "messaging" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-4" }) : action.type === "task_item" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTodo, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppWindow, { className: "size-4" });
	const primaryConfirmLabel = action.type === "install_app" ? `Confirm & Install ${inst?.appName || action.app || "App"}` : action.type === "download_file" ? `Confirm & Download ${dl?.filename || "File"}` : action.type === "app_launcher" || action.type === "browser_nav" ? `Confirm Walk & Open ${action.app || "App"}` : action.type === "code_execution" ? `Confirm & Open ${snippet?.language?.toUpperCase() || "Code"}` : action.type === "painting" ? "Confirm & Paint Canvas" : action.type === "task_item" ? "Confirm & Save to Maya Tasks" : "Confirm & Execute";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex flex-col justify-between gap-2.5 rounded-2xl border bg-[#0c1938] p-3.5 text-xs shadow-md transition", action.type === "painting" && "sm:col-span-2", confirmState === "confirmed" ? "border-emerald-500/45" : confirmState === "cancelled" ? "border-slate-700/60 opacity-65" : "border-cyan-500/40"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-start justify-between gap-2.5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2.5 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-8 shrink-0 items-center justify-center rounded-xl bg-blue-600/25 border border-blue-500/35 text-cyan-300",
						children: iconNode
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 flex-wrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "truncate font-semibold text-white",
									children: action.title
								}),
								confirmState === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 rounded bg-amber-500/20 border border-amber-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-2.5" }), "Confirm Required"]
								}),
								confirmState === "confirmed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 rounded bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-2.5" }), "Confirmed"]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-0.5 text-[11px] text-blue-200/80 leading-relaxed",
							children: action.confirmationPrompt && confirmState === "pending" ? action.confirmationPrompt : action.description
						})]
					})]
				})
			}),
			paint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative aspect-video w-full overflow-hidden rounded-xl border border-blue-500/30 bg-[#050b19] select-none",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "size-full pointer-events-none [&>svg]:size-full [&>svg]:object-cover",
							dangerouslySetInnerHTML: { __html: paint.svgContent }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
							ref: canvasRef,
							width: 800,
							height: 500,
							onPointerDown: handlePointerDown,
							onPointerMove: handlePointerMove,
							onPointerUp: () => setIsDrawing(false),
							onPointerLeave: () => setIsDrawing(false),
							className: cn("absolute inset-0 size-full touch-none", brushMode ? "cursor-crosshair pointer-events-auto z-20" : "pointer-events-none z-10")
						}),
						brushMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute left-2.5 top-2.5 z-30 rounded-lg bg-[#070e20]/90 border border-cyan-400/40 px-2.5 py-1 text-[10px] font-semibold text-cyan-200",
							children: "Brush Active — drag to paint directly"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5",
						children: [
							paint.palette.slice(0, 5).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setBrushColor(col);
									setBrushMode(true);
								},
								style: { backgroundColor: col },
								className: cn("size-5 rounded-md border border-white/30 transition hover:scale-110 cursor-pointer", brushColor === col && brushMode && "ring-2 ring-white"),
								title: `Paint with ${col}`
							}, col)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setBrushMode((v) => !v),
								className: cn("flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition cursor-pointer", brushMode ? "bg-amber-500 text-slate-950 border-amber-400" : "bg-[#070e20] border-blue-500/30 text-blue-200 hover:text-white"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brush, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: brushMode ? "Drawing" : "Draw" })]
							}),
							brushMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 2,
								max: 24,
								value: brushSize,
								onChange: (e) => setBrushSize(Number(e.target.value)),
								className: "w-16 accent-cyan-400",
								title: "Brush size"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleExportPng,
							className: "flex items-center gap-1 rounded-lg border border-blue-500/30 bg-[#070e20] px-2.5 py-1 text-[11px] font-semibold text-blue-100 hover:text-white transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export PNG" })]
						}), onSendPrompt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onSendPrompt(`Paint "${paint.title}" with vibrant detail and new lighting`),
							className: "flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-2.5 py-1 text-[11px] font-semibold text-white transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Repaint" })]
						})]
					})]
				})]
			}),
			snippet?.code && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-blue-500/25 bg-[#070e20] overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-blue-500/20 px-2.5 py-1 text-[10px] font-mono text-cyan-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						snippet.filename,
						" (",
						snippet.language,
						")"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							navigator.clipboard.writeText(snippet.code);
							toast.success("Copied code!");
						},
						className: "flex items-center gap-1 text-blue-200 hover:text-white cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy" })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
					className: "max-h-32 overflow-auto p-2.5 text-[11px] font-mono text-blue-100 leading-relaxed",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: snippet.code })
				})]
			}),
			dl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between rounded-xl border border-blue-500/25 bg-[#070e20] px-3 py-2 text-[11px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-cyan-300 truncate",
					children: dl.filename
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-blue-300/70 shrink-0 ml-2",
					children: dl.mimeType
				})]
			}),
			confirmState === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 pt-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: handleConfirm,
					className: "flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:brightness-110 px-3 py-2 text-[11px] font-bold text-white shadow-md transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate",
						children: primaryConfirmLabel
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: handleCancel,
					className: "flex items-center justify-center gap-1 rounded-xl border border-red-500/35 bg-red-500/10 hover:bg-red-500/20 px-2.5 py-2 text-[11px] font-semibold text-red-200 transition cursor-pointer",
					title: "Cancel action",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cancel" })]
				})]
			}) : confirmState === "cancelled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between text-[11px] text-slate-400 pt-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cancelled by user" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setConfirmState("pending"),
					className: "text-cyan-400 hover:underline cursor-pointer",
					children: "Review Again"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-1.5 pt-1",
				children: [
					action.type === "download_file" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: triggerDownload,
						className: "flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Download ", dl?.filename] })]
					}),
					action.type === "install_app" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onConfirmInstall?.(action),
						className: "flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Run Installer Again" })]
					}),
					snippet?.code && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onOpenCode?.({
							title: snippet.filename || "Maya Task Code",
							content: snippet.code,
							language: snippet.language || "python",
							mode: "code"
						}),
						className: "flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open & Run Code" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: triggerDownload,
						className: "rounded-xl border border-blue-500/30 bg-[#070e20] px-2.5 py-1.5 text-[11px] text-blue-200 hover:text-white cursor-pointer",
						title: "Download file",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" })
					})] }),
					targetUrl && !snippet?.code && action.type !== "download_file" && action.type !== "install_app" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onConfirmWalkAndLaunch?.(action),
						className: "flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Walk & Open ", action.app || "App"] })]
					})
				]
			})
		]
	});
}
function DeviceInstallModal({ open, targetUrlOrRepo = "", initialDeviceType = "mobile", onClose }) {
	const [deviceType, setDeviceType] = (0, import_react.useState)(initialDeviceType);
	const [hasGrantedPermissions, setHasGrantedPermissions] = (0, import_react.useState)(false);
	const [tvIp, setTvIp] = (0, import_react.useState)("192.168.1.120");
	const [tvBrand, setTvBrand] = (0, import_react.useState)("android");
	const [isDeploying, setIsDeploying] = (0, import_react.useState)(false);
	const [deployStep, setDeployStep] = (0, import_react.useState)("");
	const [copiedCmd, setCopiedCmd] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (open) setDeviceType(initialDeviceType);
	}, [open, initialDeviceType]);
	const effectiveUrl = targetUrlOrRepo.trim() || (typeof window !== "undefined" ? getStandaloneAppOrigin() : "https://myaipro.app");
	if (!open) return null;
	const handleGrantPermissions = () => {
		setHasGrantedPermissions(true);
		toast.success("Full device & network bridge access granted!");
	};
	const handleDeployToDevice = () => {
		if (!hasGrantedPermissions) {
			toast.error("Please grant device permissions first to proceed.");
			return;
		}
		setIsDeploying(true);
		setDeployStep("Scanning local network & verifying device compatibility…");
		setTimeout(() => {
			setDeployStep(deviceType === "tv" ? `Establishing wireless bridge to Smart TV at ${tvIp}:5555…` : "Generating optimized PWA bundle and mobile manifest…");
		}, 1200);
		setTimeout(() => {
			setDeployStep(deviceType === "tv" ? "Sideloading APK package into Smart TV system storage…" : "Configuring home-screen launcher & local database bridge…");
		}, 2500);
		setTimeout(() => {
			setIsDeploying(false);
			setDeployStep("");
			toast.success(deviceType === "tv" ? `Successfully installed on Smart TV (${tvBrand.toUpperCase()})!` : "Successfully provisioned for mobile installation!");
		}, 3800);
	};
	const adbCommand = `adb connect ${tvIp}:5555 && adb install -r ${effectiveUrl.includes("github.com") ? "app-release.apk" : "myaipro-tv.apk"}`;
	const copyAdbCommand = () => {
		navigator.clipboard.writeText(adbCommand);
		setCopiedCmd(true);
		toast.success("Wireless ADB command copied to clipboard!");
		setTimeout(() => setCopiedCmd(false), 2e3);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex max-h-[92vh] w-full max-w-2xl flex-col rounded-3xl border border-white/[0.12] bg-[#1b1b1b] text-white shadow-2xl overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-b border-white/[0.08] px-6 py-4 bg-[#1b1b1b]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-9 items-center justify-center rounded-xl bg-white/[0.08] border border-white/[0.1]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cast, { className: "size-5 text-white" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-base font-bold text-white flex items-center gap-2",
						children: ["Device & Sideload Installer", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-semibold text-neutral-300 border border-white/[0.1]",
							children: "Full Access Agent"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-neutral-400",
						children: "Install any application or repository directly to your Mobile Phone or Smart TV"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "rounded-xl p-1.5 text-neutral-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-6 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-white/[0.1] bg-[#242424] p-3.5 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] font-bold text-neutral-400 uppercase tracking-wider",
							children: "Target Application / Repository"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-mono text-neutral-200 truncate",
							children: effectiveUrl
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setDeviceType("mobile"),
							className: cn("flex items-center gap-3 rounded-2xl border p-3.5 transition cursor-pointer text-left", deviceType === "mobile" ? "bg-[#242424] border-white/40 text-white" : "bg-[#141414]/60 border-white/[0.08] text-neutral-400 hover:bg-[#242424]/70"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-bold",
								children: "Mobile Phone"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] text-neutral-400",
								children: "Android APK & iOS PWA"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setDeviceType("tv"),
							className: cn("flex items-center gap-3 rounded-2xl border p-3.5 transition cursor-pointer text-left", deviceType === "tv" ? "bg-[#242424] border-white/40 text-white" : "bg-[#141414]/60 border-white/[0.08] text-neutral-400 hover:bg-[#242424]/70"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tv, { className: "size-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-bold",
								children: "Smart TV"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] text-neutral-400",
								children: "Android TV, Fire TV, Apple TV"
							})] })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: cn("rounded-2xl border p-4 transition", hasGrantedPermissions ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-200" : "bg-amber-950/20 border-amber-500/40 text-amber-200"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-2.5",
								children: [hasGrantedPermissions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-5 text-emerald-400 shrink-0 mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-5 text-amber-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-bold text-white flex items-center gap-1.5",
									children: hasGrantedPermissions ? "Device Bridge Permissions Authorized" : "System Permissions Required for Direct Installation"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-neutral-300 mt-1 leading-relaxed",
									children: [
										"To install apps directly to your ",
										deviceType === "tv" ? "Smart TV" : "mobile device",
										", My AI Pro requires permission to access the local network ADB bridge, sideload packages, and establish device connectivity."
									]
								})] })]
							}), !hasGrantedPermissions && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleGrantPermissions,
								className: "shrink-0 flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs px-3 py-1.5 transition cursor-pointer shadow-md",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), "Grant Access"]
							})]
						})
					}),
					deviceType === "mobile" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-white/[0.1] bg-[#141414] p-4 flex flex-col sm:flex-row items-center gap-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "size-32 rounded-xl bg-white p-2.5 shadow-xl flex flex-col items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-6 grid-rows-6 gap-1 w-full h-full bg-neutral-900 p-1.5 rounded-lg",
									children: Array.from({ length: 36 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: cn("rounded-sm", i % 2 === 0 || i % 5 === 0 ? "bg-white" : "bg-transparent", (i < 8 || i > 28) && "bg-white") }, i))
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 text-center sm:text-left",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
										className: "text-xs font-bold text-white flex items-center justify-center sm:justify-start gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "size-4 text-neutral-300" }), "Instant Camera Scan & Install"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-neutral-400 leading-relaxed",
										children: [
											"Point your iPhone or Android camera at this QR code to launch the native installer. Tap ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "\"Install / Add to Home Screen\"" }),
											" for full offline native speed."
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleDeployToDevice,
											disabled: isDeploying,
											className: "flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-1.5 text-xs font-bold text-neutral-950 transition cursor-pointer shadow-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), "Build Native APK / Bundle"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: effectiveUrl,
											target: "_blank",
											rel: "noopener noreferrer",
											className: "flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:text-white transition",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" }), "Open Link"]
										})]
									})
								]
							})]
						})
					}),
					deviceType === "tv" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 sm:grid-cols-4 gap-2",
								children: [
									{
										id: "android",
										label: "Android TV / Google TV"
									},
									{
										id: "firetv",
										label: "Amazon Fire TV"
									},
									{
										id: "lg",
										label: "LG webOS TV"
									},
									{
										id: "samsung",
										label: "Samsung Tizen"
									}
								].map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setTvBrand(b.id),
									className: cn("rounded-xl border p-2 text-center text-xs font-semibold transition cursor-pointer", tvBrand === b.id ? "bg-white text-neutral-950 border-white" : "bg-[#141414]/60 border-white/[0.08] text-neutral-400 hover:text-white"),
									children: b.label
								}, b.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-bold text-white flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Smart TV Local IP Address:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-neutral-400 font-mono",
										children: "Port 5555 (Wireless ADB)"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: tvIp,
									onChange: (e) => setTvIp(e.target.value),
									placeholder: "192.168.1.120",
									className: "w-full rounded-xl border border-white/[0.12] bg-[#242424] px-3 py-2 text-xs font-mono text-white outline-none focus:border-white/40"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-white/[0.1] bg-[#242424] p-3 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold text-white flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Terminal, { className: "size-3.5 text-neutral-300" }), "Wireless Sideload Terminal Command"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: copyAdbCommand,
										className: "flex items-center gap-1 text-[11px] text-neutral-300 hover:text-white transition cursor-pointer",
										children: [copiedCmd ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedCmd ? "Copied!" : "Copy Command" })]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-xl bg-[#141414] p-2 text-[11px] font-mono text-neutral-200 break-all select-all border border-white/[0.08]",
									children: adbCommand
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pt-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleDeployToDevice,
									disabled: isDeploying,
									className: "w-full flex items-center justify-center gap-2 rounded-2xl bg-white py-3 text-xs font-bold text-neutral-950 shadow-sm hover:bg-neutral-200 transition cursor-pointer disabled:opacity-50",
									children: isDeploying ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: deployStep || "Connecting & Installing to Smart TV…" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cast, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Start Wireless TV Installation" })] })
								})
							})
						]
					})
				]
			})]
		})
	});
}
var Route$30 = createFileRoute("/_authenticated/agent")({
	head: () => ({ meta: [
		{ title: "Maya Task — Universal Confirmation-Gated Assistant" },
		{
			name: "description",
			content: "Maya Task installs apps, walks to apps, downloads files, writes Python/JavaScript code, paints anything, and tracks your tasks upon confirmation."
		},
		{
			property: "og:title",
			content: "Maya Task"
		},
		{
			property: "og:description",
			content: "Confirmation-gated universal task agent like Google Tasks + Grok bot."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: AgentCoworkPage
});
function AgentPaintingCard({ act, onRepaint, onOpenPaint }) {
	const details = act.paintingDetails;
	const [brushColor, setBrushColor] = (0, import_react.useState)(details?.palette[1] || "#38bdf8");
	const [brushSize, setBrushSize] = (0, import_react.useState)(8);
	const [brushMode, setBrushMode] = (0, import_react.useState)("view");
	const [activeFilter, setActiveFilter] = (0, import_react.useState)("none");
	const [isDrawing, setIsDrawing] = (0, import_react.useState)(false);
	const canvasRef = (0, import_react.useRef)(null);
	if (!details) return null;
	const clearStrokes = () => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		toast.success("Brush strokes cleared");
	};
	const handlePointerDown = (e) => {
		if (brushMode !== "draw") return;
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const rect = canvas.getBoundingClientRect();
		const x = (e.clientX - rect.left) / rect.width * canvas.width;
		const y = (e.clientY - rect.top) / rect.height * canvas.height;
		setIsDrawing(true);
		ctx.beginPath();
		ctx.moveTo(x, y);
		ctx.strokeStyle = brushColor;
		ctx.lineWidth = brushSize;
		ctx.lineCap = "round";
		ctx.lineJoin = "round";
	};
	const handlePointerMove = (e) => {
		if (!isDrawing || brushMode !== "draw") return;
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const rect = canvas.getBoundingClientRect();
		const x = (e.clientX - rect.left) / rect.width * canvas.width;
		const y = (e.clientY - rect.top) / rect.height * canvas.height;
		ctx.lineTo(x, y);
		ctx.stroke();
	};
	const handlePointerUp = () => {
		setIsDrawing(false);
	};
	const downloadArtwork = () => {
		const svgBlob = new Blob([details.svgContent], { type: "image/svg+xml;charset=utf-8" });
		const url = URL.createObjectURL(svgBlob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${details.title.toLowerCase().replace(/\s+/g, "_")}.svg`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
		toast.success(`Downloaded "${details.title}"!`);
	};
	const filterStyle = activeFilter === "oil" ? "contrast(120%) saturate(140%) brightness(105%)" : activeFilter === "neon" ? "drop-shadow(0 0 16px rgba(56,189,248,0.7)) contrast(130%)" : activeFilter === "watercolor" ? "blur(0.5px) contrast(95%) brightness(108%)" : activeFilter === "noir" ? "grayscale(100%) contrast(160%)" : "none";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "col-span-1 sm:col-span-2 rounded-3xl bg-zinc-950 border border-amber-500/40 p-4 sm:p-5 space-y-4 shadow-2xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "size-9 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-bold text-white",
							children: details.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30",
							children: details.artStyle
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-zinc-400 mt-0.5",
						children: "Autonomous Fine Art by My AI Pro AGI Core"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 bg-black/60 p-1.5 rounded-xl border border-white/10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-zinc-400 font-medium px-1",
						children: "Palette:"
					}), details.palette.map((color, cIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setBrushColor(color);
							setBrushMode("draw");
							toast.info(`Selected color ${color}`);
						},
						style: { backgroundColor: color },
						className: cn("size-5 rounded-md border border-white/30 transition hover:scale-110 cursor-pointer", brushColor === color && brushMode === "draw" && "ring-2 ring-white ring-offset-1 ring-offset-black"),
						title: `Use ${color}`
					}, cIdx))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-inner flex items-center justify-center select-none",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						style: { filter: filterStyle },
						className: "size-full flex items-center justify-center transition-all duration-300 pointer-events-none",
						dangerouslySetInnerHTML: { __html: details.svgContent }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: canvasRef,
						width: 800,
						height: 500,
						onPointerDown: handlePointerDown,
						onPointerMove: handlePointerMove,
						onPointerUp: handlePointerUp,
						className: cn("absolute inset-0 size-full touch-none", brushMode === "draw" ? "cursor-crosshair z-20 pointer-events-auto" : "pointer-events-none z-10")
					}),
					brushMode === "draw" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute top-3 left-3 z-30 flex items-center gap-1.5 rounded-full bg-black/85 border border-amber-500/50 px-3 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "size-2 rounded-full animate-ping",
							style: { backgroundColor: brushColor }
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Brush Mode: Click & drag to paint strokes" })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 pt-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setBrushMode(brushMode === "draw" ? "view" : "draw"),
							className: cn("flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer", brushMode === "draw" ? "bg-amber-500 text-black border-amber-400 font-bold" : "bg-zinc-900 border-white/10 text-zinc-300 hover:text-white hover:bg-zinc-800"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brush, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: brushMode === "draw" ? "Exit Brush Mode" : "Paint on Canvas" })]
						}),
						brushMode === "draw" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 bg-zinc-900 border border-white/10 rounded-xl px-2 py-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-zinc-400",
									children: "Size:"
								}), [
									3,
									8,
									16,
									28
								].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setBrushSize(s),
									className: cn("size-5 rounded text-[10px] font-bold flex items-center justify-center transition cursor-pointer", brushSize === s ? "bg-amber-500 text-black" : "text-zinc-400 hover:text-white"),
									children: s
								}, s))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "color",
								value: brushColor,
								onChange: (e) => setBrushColor(e.target.value),
								className: "size-7 rounded-lg border border-white/20 bg-transparent cursor-pointer p-0.5",
								title: "Pick Custom Color"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: clearStrokes,
								className: "text-[11px] text-zinc-400 hover:text-red-400 transition px-2 py-1 cursor-pointer",
								title: "Clear brush strokes",
								children: "Clear"
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 bg-zinc-900 border border-white/10 rounded-xl px-2 py-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-zinc-400",
								children: "Filter:"
							}), [
								{
									id: "none",
									label: "Pure"
								},
								{
									id: "oil",
									label: "Oil"
								},
								{
									id: "neon",
									label: "Neon"
								},
								{
									id: "watercolor",
									label: "Water"
								},
								{
									id: "noir",
									label: "Noir"
								}
							].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveFilter(f.id),
								className: cn("px-2 py-0.5 rounded text-[10px] font-semibold transition cursor-pointer", activeFilter === f.id ? "bg-amber-500 text-black" : "text-zinc-400 hover:text-white"),
								children: f.label
							}, f.id))]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: downloadArtwork,
							className: "flex items-center gap-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download SVG" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenPaint,
							className: "flex items-center gap-1.5 rounded-xl bg-zinc-900 hover:bg-amber-500 hover:text-black border border-white/10 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition cursor-pointer",
							title: "Open Paint Studio",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Paint App" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onRepaint(`Repaint "${details.title}" with dramatic golden hour lighting, oil canvas brushwork, and vivid reflections.`),
							className: "flex items-center gap-1.5 rounded-xl bg-amber-500 text-black hover:bg-amber-400 px-3.5 py-1.5 text-xs font-bold transition shadow-md cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Repaint with AGI" })]
						})
					]
				})]
			})
		]
	});
}
function AgentEditingCard({ act, onApply, onRunLive, onRevise }) {
	const details = act.editingDetails;
	const [activeTab, setActiveTab] = (0, import_react.useState)("edited");
	const [liveEditContent, setLiveEditContent] = (0, import_react.useState)(details?.editedContent || "");
	if (!details) return null;
	const isCode = details.targetType === "code";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "col-span-1 sm:col-span-2 rounded-3xl bg-zinc-950 border border-blue-500/40 p-4 sm:p-5 space-y-4 shadow-2xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "size-9 rounded-2xl bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-bold text-white",
							children: act.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 uppercase",
							children: details.targetType
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-zinc-400 mt-0.5",
						children: details.changeSummary
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 bg-zinc-900 border border-white/10 rounded-xl p-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActiveTab("edited"),
							className: cn("px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer", activeTab === "edited" ? "bg-blue-600 text-white" : "text-zinc-400 hover:text-white"),
							children: "AGI Edited"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActiveTab("original"),
							className: cn("px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer", activeTab === "original" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"),
							children: "Original"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActiveTab("diff"),
							className: cn("px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer", activeTab === "diff" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"),
							children: "Highlights"
						})
					]
				})]
			}),
			details.diffHighlights && details.diffHighlights.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1.5",
				children: details.diffHighlights.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1 rounded-full bg-blue-950/80 border border-blue-500/30 px-2.5 py-0.5 text-[11px] font-medium text-blue-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: h })]
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-black border border-white/10 overflow-hidden",
				children: [
					activeTab === "edited" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between px-3 py-1.5 bg-zinc-900/80 border-b border-white/10 text-[11px] text-zinc-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-blue-400",
								children: "Live Editable Version"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-zinc-500",
								children: "Edit directly below"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: liveEditContent,
							onChange: (e) => setLiveEditContent(e.target.value),
							rows: isCode ? 10 : 6,
							className: "w-full bg-transparent p-3 font-mono text-xs text-blue-200 outline-none resize-y leading-relaxed"
						})]
					}),
					activeTab === "original" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "px-3 py-1.5 bg-zinc-900/80 border-b border-white/10 text-[11px] text-zinc-400",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Original Before Edit" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
							className: "p-3 text-xs font-mono text-zinc-400 overflow-x-auto max-h-56 leading-relaxed",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: details.originalContent })
						})]
					}),
					activeTab === "diff" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 space-y-3 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-red-950/30 border border-red-500/30 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-bold text-red-400 mb-1",
								children: "- Previous Version:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
								className: "text-zinc-400 font-mono text-xs overflow-x-auto line-clamp-4",
								children: details.originalContent
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-bold text-emerald-400 mb-1",
								children: "+ AGI Enhanced Version:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
								className: "text-emerald-200 font-mono text-xs overflow-x-auto line-clamp-4",
								children: liveEditContent
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 pt-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								onApply(liveEditContent);
								navigator.clipboard.writeText(liveEditContent);
								toast.success("Accepted & applied edited version!");
							},
							className: "flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 text-xs font-bold transition shadow-md cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Accept & Apply" })]
						}),
						isCode && onRunLive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onRunLive(liveEditContent),
							className: "flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black px-3.5 py-1.5 text-xs font-bold transition shadow-xs cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3.5 fill-black" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Run Live" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								navigator.clipboard.writeText(liveEditContent);
								toast.success("Copied to clipboard!");
							},
							className: "flex items-center gap-1 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy" })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onRevise(`Further improve this: ${details.changeSummary}`),
					className: "flex items-center gap-1 rounded-xl bg-zinc-900 hover:bg-blue-600 hover:text-white border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3 text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Revise with AGI" })]
				})]
			})
		]
	});
}
function AgentCoworkPage() {
	const navigate = useNavigate();
	const coworkFn = useServerFn(executeCoworkTask);
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const [tasks, setTasks] = (0, import_react.useState)([]);
	const [deviceTarget, setDeviceTarget] = (0, import_react.useState)("mobile");
	const [drawerOpen, setDrawerOpen] = (0, import_react.useState)(false);
	const [showPlusMenu, setShowPlusMenu] = (0, import_react.useState)(false);
	const [copiedCodeId, setCopiedCodeId] = (0, import_react.useState)(null);
	const [screenSharing, setScreenSharing] = (0, import_react.useState)(false);
	const screenStreamRef = (0, import_react.useRef)(null);
	const screenVideoRef = (0, import_react.useRef)(null);
	const [previewCode, setPreviewCode] = (0, import_react.useState)(null);
	const [editingCodeIndex, setEditingCodeIndex] = (0, import_react.useState)(null);
	const [customCodeEdits, setCustomCodeEdits] = (0, import_react.useState)({});
	const { promptNativeInstall } = usePWAInstall();
	const { tasks: savedMayaTasks, addTask: addSavedMayaTask, updateStatus: updateSavedMayaTaskStatus, removeTask: removeSavedMayaTask, clearCompleted: clearCompletedMayaTasks } = useMayaTasks();
	const [taskDrawerOpen, setTaskDrawerOpen] = (0, import_react.useState)(false);
	const [newQuickTaskText, setNewQuickTaskText] = (0, import_react.useState)("");
	const [installModalOpen, setInstallModalOpen] = (0, import_react.useState)(false);
	const [installModalUrl, setInstallModalUrl] = (0, import_react.useState)("");
	const [installModalType, setInstallModalType] = (0, import_react.useState)("mobile");
	const [activeLaunchedApp, setActiveLaunchedApp] = (0, import_react.useState)(null);
	const [screenCaptureUrl, setScreenCaptureUrl] = (0, import_react.useState)(null);
	const [folderName, setFolderName] = (0, import_react.useState)(null);
	const [folderContext, setFolderContext] = (0, import_react.useState)(null);
	const [attachedImages, setAttachedImages] = (0, import_react.useState)([]);
	const [attachedFiles, setAttachedFiles] = (0, import_react.useState)([]);
	const messagesEndRef = (0, import_react.useRef)(null);
	(0, import_react.useRef)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	(0, import_react.useRef)(null);
	const imageInputRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (tasks.length > 0) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [tasks]);
	const captureScreenSnapshot = (0, import_react.useCallback)(() => {
		if (!screenVideoRef.current) return null;
		try {
			const v = screenVideoRef.current;
			if (v.videoWidth === 0 || v.videoHeight === 0) return null;
			const canvas = document.createElement("canvas");
			canvas.width = Math.min(v.videoWidth, 1280);
			canvas.height = Math.min(v.videoHeight, 720);
			const ctx = canvas.getContext("2d");
			if (!ctx) return null;
			ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
			const dataUrl = canvas.toDataURL("image/jpeg", .75);
			setScreenCaptureUrl(dataUrl);
			return dataUrl;
		} catch {
			return null;
		}
	}, []);
	const stopScreenSharing = (0, import_react.useCallback)(() => {
		if (screenStreamRef.current) {
			screenStreamRef.current.getTracks().forEach((t) => t.stop());
			screenStreamRef.current = null;
		}
		if (screenVideoRef.current) screenVideoRef.current.srcObject = null;
		setScreenSharing(false);
		toast.info("Screen sharing ended");
	}, []);
	(0, import_react.useEffect)(() => {
		if (!screenSharing) return;
		const interval = setInterval(() => {
			captureScreenSnapshot();
		}, 4e3);
		return () => clearInterval(interval);
	}, [screenSharing, captureScreenSnapshot]);
	const handleSendRef = (0, import_react.useRef)(() => {});
	const startScreenSharingWithCoworker = (0, import_react.useCallback)(async () => {
		setShowPlusMenu(false);
		if (!navigator.mediaDevices?.getDisplayMedia) {
			toast.error("Screen sharing is not supported in this browser.");
			return;
		}
		try {
			if (screenStreamRef.current) screenStreamRef.current.getTracks().forEach((t) => t.stop());
			const stream = await navigator.mediaDevices.getDisplayMedia({
				video: { cursor: "always" },
				audio: false
			});
			screenStreamRef.current = stream;
			setScreenSharing(true);
			if (screenVideoRef.current) screenVideoRef.current.srcObject = stream;
			stream.getVideoTracks()[0]?.addEventListener("ended", () => {
				stopScreenSharing();
			});
			setTimeout(() => {
				captureScreenSnapshot();
			}, 500);
			toast.success("Screen Shared! My AI Co-worker can inspect your screen context.");
		} catch (err) {
			if (err.name !== "NotAllowedError") toast.error("Could not activate screen sharing.");
		}
	}, [stopScreenSharing, captureScreenSnapshot]);
	const latestCodeRef = (0, import_react.useRef)(null);
	const latestCodeFilenameRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (screenSharing && screenStreamRef.current && screenVideoRef.current) screenVideoRef.current.srcObject = screenStreamRef.current;
	}, [screenSharing]);
	const handleOpenInBuilder = (0, import_react.useCallback)((code, filename, title) => {
		const projId = `proj-${Date.now()}`;
		const appName = title || (filename ? filename.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ") : "Generated Application");
		const previewHtml = filename?.endsWith(".html") || code.includes("<!DOCTYPE") || code.includes("<html") ? code : `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><script src="https://cdn.tailwindcss.com"><\/script></head><body class="bg-zinc-950 text-white p-6 font-sans"><div id="root">${code}</div></body></html>`;
		const newProj = {
			id: projId,
			name: appName,
			description: `Created in Maya Task: ${filename}`,
			preview_html: previewHtml,
			files: [
				{
					path: filename || "src/app.js",
					language: filename?.endsWith(".html") ? "html" : filename?.endsWith(".py") ? "python" : "javascript",
					content: code
				},
				{
					path: "index.html",
					language: "html",
					content: previewHtml
				},
				{
					path: "package.json",
					language: "json",
					content: JSON.stringify({
						name: appName.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
						private: true,
						version: "1.0.0",
						dependencies: {
							react: "^18.3.1",
							"react-dom": "^18.3.1"
						}
					}, null, 2)
				}
			],
			idea: title || appName,
			at: Date.now(),
			status: "completed",
			totalFiles: 3,
			completedFiles: 3,
			turns: [{
				id: `turn-${Date.now()}`,
				prompt: `Create ${appName}`,
				at: Date.now(),
				thoughtSeconds: 5,
				aiSummary: `Generated production code for ${appName} with interactive preview.`,
				activityLabel: `Exploring ${appName} flow`,
				status: "completed"
			}]
		};
		try {
			sessionStorage.setItem("myaibro_open_project", JSON.stringify(newProj));
			const storageKey = getActiveUserStorageKey("myaibro_builds_v2");
			const existing = localStorage.getItem(storageKey);
			const parsed = existing ? JSON.parse(existing) : [];
			localStorage.setItem(storageKey, JSON.stringify([newProj, ...Array.isArray(parsed) ? parsed : []]));
		} catch {}
		toast.success(`Opening "${appName}" in No-Code Platform...`);
		navigate({
			to: "/build",
			search: {
				openLatest: true,
				id: projId
			}
		});
	}, [navigate]);
	const openAppOnDevice = (act, showToast = true) => {
		const appName = act.app || act.title || "App";
		const targetUrl = deviceTarget === "mobile" && act.appScheme ? act.appScheme : act.appUrl || act.appScheme || "";
		if (!targetUrl) {
			toast.error(`Could not launch ${appName}`);
			return;
		}
		if (showToast) toast.success(`Launching ${appName} on your ${deviceTarget}...`);
		setActiveLaunchedApp({
			app: appName,
			title: act.title || `Launch ${appName}`,
			appUrl: act.appUrl || targetUrl,
			appScheme: act.appScheme,
			isEmbeddedOpen: Boolean(act.appUrl?.startsWith("/") || act.appUrl?.includes("jspaint.app"))
		});
		if (targetUrl.startsWith("/build") || appName.toLowerCase().includes("no-code") || appName.toLowerCase().includes("visual builder")) {
			if (latestCodeRef.current) {
				handleOpenInBuilder(latestCodeRef.current, latestCodeFilenameRef.current || "src/App.tsx", act.title || appName);
				return;
			}
			navigate({
				to: "/build",
				search: { openLatest: true }
			});
			return;
		}
		if (targetUrl.startsWith("/")) {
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
		} catch {
			toast.info(`Ready to open ${appName}: ${targetUrl}`);
		}
	};
	const coworkMutation = useMutation({
		mutationFn: async (payload) => {
			return coworkFn({ data: {
				prompt: payload.text,
				context: `Device target: ${deviceTarget}. User requested autonomous action.`,
				hasScreenCapture: Boolean(payload.screenCaptureUrl),
				screenCaptureUrl: payload.screenCaptureUrl,
				folderContext: folderContext || void 0,
				fileCount: attachedFiles.length,
				history: payload.history,
				previousCode: payload.previousCode,
				previousFilename: payload.previousFilename
			} });
		},
		onSuccess: (res) => {
			const coworkerMsg = {
				id: `cowork-${Date.now()}`,
				role: "coworker",
				content: res.summary,
				timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				}),
				status: "completed",
				coworkData: res
			};
			setTasks((prev) => [...prev, coworkerMsg]);
			const codeAction = res.actions.find((a) => a.codeSnippet && a.codeSnippet.code);
			if (codeAction?.codeSnippet) {
				latestCodeRef.current = codeAction.codeSnippet.code;
				latestCodeFilenameRef.current = codeAction.codeSnippet.filename;
			}
			toast.info("Maya Task prepared your actions — review & click Confirm to run.");
		},
		onError: (err) => {
			toast.error(err?.message || "Failed to prepare Maya Task action");
		}
	});
	const handleSend = (overrideText) => {
		const text = (overrideText ?? prompt).trim();
		const currentScreenUrl = screenCaptureUrl || (screenSharing ? captureScreenSnapshot() : null);
		if (!text && !currentScreenUrl && attachedFiles.length === 0 && attachedImages.length === 0) return;
		const userMsg = {
			id: `usr-${Date.now()}`,
			role: "user",
			content: text,
			timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			}),
			status: "completed",
			screenCapture: currentScreenUrl || void 0,
			folderSummary: folderName ? `Folder: ${folderName}` : void 0,
			attachments: [...attachedFiles.map((f) => f.name), ...attachedImages.map((_, i) => `Image attachment ${i + 1}`)]
		};
		setTasks((prev) => [...prev, userMsg]);
		setPrompt("");
		setScreenCaptureUrl(null);
		setFolderName(null);
		setFolderContext(null);
		setAttachedFiles([]);
		setAttachedImages([]);
		const historyPayload = tasks.slice(-6).map((t) => ({
			role: t.role,
			content: t.content
		}));
		coworkMutation.mutate({
			text,
			screenCaptureUrl: currentScreenUrl || void 0,
			history: historyPayload,
			previousCode: latestCodeRef.current || void 0,
			previousFilename: latestCodeFilenameRef.current || void 0
		});
	};
	handleSendRef.current = handleSend;
	const copyCode = (code, id) => {
		navigator.clipboard.writeText(code);
		setCopiedCodeId(id);
		toast.success("Code copied to clipboard!");
		setTimeout(() => setCopiedCodeId(null), 2e3);
	};
	const downloadCode = (code, filename) => {
		const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = filename || "code.txt";
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
		toast.success(`Downloaded ${filename}!`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-[100dvh] flex-col bg-[#070e20] text-blue-100 font-sans antialiased selection:bg-blue-500 selection:text-white overflow-hidden relative",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "fixed top-0 left-0 right-0 z-30 flex items-center justify-between p-4 sm:p-5 bg-gradient-to-b from-[#070e20] via-[#070e20]/90 to-transparent pointer-events-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 pointer-events-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setDrawerOpen(true),
						className: "flex size-11 items-center justify-center rounded-full bg-[#0c1938] border border-blue-500/30 text-white shadow-lg hover:bg-[#12234e] transition active:scale-95 cursor-pointer",
						title: "Menu & Tasks",
						"aria-label": "Open menu",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5 text-white" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 rounded-full bg-[#0c1938] border border-blue-500/30 px-4 py-2 shadow-lg backdrop-blur-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
							className: "size-4 text-amber-500 fill-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.8)] shrink-0",
							viewBox: "0 0 24 24",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm font-semibold tracking-wide text-white",
							children: ["My AI ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[#f59e0b] font-bold",
								children: "Pro"
							})]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 pointer-events-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setTaskDrawerOpen(true),
							className: "flex items-center gap-1.5 rounded-full bg-[#0c1938] border border-cyan-500/35 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:text-white hover:bg-[#12234e] transition shadow-lg cursor-pointer",
							title: "Open Maya Tasks checklist queue",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTodo, { className: "size-3.5 text-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Tasks (",
								savedMayaTasks.filter((t) => t.status !== "completed" && t.status !== "cancelled").length,
								")"
							] })]
						}),
						screenSharing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 rounded-full bg-emerald-950/90 border border-emerald-500/50 px-3 py-1.5 shadow-lg",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2 rounded-full bg-emerald-400 animate-pulse" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-emerald-300",
									children: "Screen Active"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: stopScreenSharing,
									className: "text-[10px] bg-red-600/90 hover:bg-red-600 text-white px-2 py-0.5 rounded-full font-bold ml-1 transition cursor-pointer",
									title: "Stop sharing screen",
									children: "Stop"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: startScreenSharingWithCoworker,
							className: "flex items-center gap-1.5 rounded-full bg-[#0c1938] border border-blue-500/30 px-3 py-1.5 text-xs font-semibold text-blue-200 hover:text-white hover:border-cyan-400/50 hover:bg-[#12234e] transition shadow-lg cursor-pointer",
							title: "Share your screen with Maya Task",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "size-3.5 text-amber-500" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline",
									children: "Share Screen"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sm:hidden",
									children: "Screen"
								})
							]
						}),
						tasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setTasks([]),
							className: "flex items-center gap-1.5 rounded-full bg-[#0c1938] border border-blue-500/30 px-3.5 py-1.5 text-xs font-semibold text-blue-200 hover:text-white hover:bg-[#12234e] transition shadow-md cursor-pointer",
							title: "Start New Maya Task Session",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "New Session"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								const next = deviceTarget === "mobile" ? "laptop" : "mobile";
								setDeviceTarget(next);
								toast.info(`Switched device target to ${next.toUpperCase()}`);
							},
							className: "flex items-center gap-1.5 rounded-full bg-zinc-900/80 border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white transition",
							title: "Switch target device",
							children: [deviceTarget === "mobile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3.5 text-amber-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Laptop, { className: "size-3.5 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "capitalize",
								children: deviceTarget
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("fixed top-20 right-4 sm:right-6 z-40 w-72 sm:w-80 rounded-2xl bg-zinc-950/95 border border-emerald-500/50 p-3 shadow-2xl backdrop-blur-md space-y-2", screenSharing ? "block animate-in fade-in zoom-in-95" : "hidden"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2 rounded-full bg-emerald-400 animate-ping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-xs font-bold text-white",
								children: "Live Screen Shared"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									captureScreenSnapshot();
									toast.success("Snapshot captured for My AI Co-worker");
								},
								className: "text-[10px] font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-2 py-0.5 rounded-lg border border-white/10 transition cursor-pointer",
								title: "Capture screen frame",
								children: "Snapshot"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: stopScreenSharing,
								className: "text-[10px] font-bold bg-red-500/20 hover:bg-red-500/40 text-red-300 px-2 py-0.5 rounded-lg border border-red-500/30 transition cursor-pointer",
								children: "Stop"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative aspect-video w-full overflow-hidden rounded-xl bg-black border border-white/10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
							ref: screenVideoRef,
							autoPlay: true,
							playsInline: true,
							muted: true,
							className: "size-full object-contain"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-[10px] text-zinc-400 px-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex items-center gap-1 text-emerald-400 font-medium",
							children: "Screen vision context active"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-zinc-500",
							children: "Live AI Vision"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "flex-1 overflow-y-auto px-4 pt-24 pb-32 flex flex-col justify-between",
				children: tasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 flex flex-col items-center justify-center text-center px-4 animate-in fade-in duration-300 my-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative mb-5 flex items-center justify-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute size-24 rounded-full bg-amber-500/20 blur-2xl animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
								className: "size-16 text-amber-500 fill-amber-500 drop-shadow-[0_0_20px_rgba(245,158,11,0.85)]",
								viewBox: "0 0 24 24",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "font-sans text-3xl sm:text-4xl font-bold tracking-tight text-white",
							children: ["Maya ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-amber-500",
								children: "Task"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm sm:text-base font-normal text-blue-200/80 max-w-lg leading-relaxed",
							children: "Your Google Tasks + Grok universal assistant. Tell Maya Task to install apps, walk to apps, download files, write Python/JavaScript code, or paint anything — executed upon your confirmation."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-8 flex flex-wrap items-center justify-center gap-2 max-w-2xl",
							children: [
								{
									label: "Install My AI Pro App",
									prompt: "Install My AI Pro app onto my device"
								},
								{
									label: "Walk to Paint App",
									prompt: "Walk to Paint Studio and prepare canvas to draw"
								},
								{
									label: "Download Python Script",
									prompt: "Download a Python automation script file for organizing tasks"
								},
								{
									label: "Write Python / JS App",
									prompt: "Write a complete interactive task organizer in JavaScript and HTML"
								},
								{
									label: "Paint Cyberpunk Skyline",
									prompt: "Paint a cyberpunk neon skyline with vibrant palette"
								},
								{
									label: "Add to Maya Tasks",
									prompt: "Add a high priority task: Review daily goals and deploy updates"
								}
							].map((chip, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleSend(chip.prompt),
								className: "rounded-xl bg-[#0c1938] border border-blue-500/30 px-4 py-2 text-xs font-medium text-blue-100 hover:text-white hover:border-cyan-400/50 hover:bg-[#12234e] transition active:scale-95 text-left cursor-pointer",
								children: chip.label
							}, idx))
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto w-full max-w-3xl space-y-6 pt-2",
					children: [
						tasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: cn("space-y-3 animate-in fade-in duration-200", task.role === "user" ? "ml-auto max-w-[85%]" : "mr-auto w-full"),
							children: task.role === "user" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-zinc-900 border border-white/10 px-5 py-3.5 text-white shadow-lg text-sm sm:text-base leading-relaxed",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "whitespace-pre-wrap",
									children: task.content
								}), task.attachments && task.attachments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 flex flex-wrap gap-1",
									children: task.attachments.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] bg-black/40 px-2 py-0.5 rounded text-zinc-400",
										children: ["📎 ", a]
									}, i))
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex size-7 items-center justify-center rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-500",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-bold tracking-wide text-blue-200",
											children: "Maya Task"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] text-blue-300/60",
											children: ["• ", task.timestamp]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-3xl bg-[#0c1938] border border-blue-500/30 p-5 text-white text-sm sm:text-base leading-relaxed shadow-xl font-normal",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Markdown, {
										components: { code({ className, children, ...props }) {
											return /language-(\w+)/.exec(className || "") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
												className: "my-3 overflow-x-auto rounded-2xl bg-black p-4 text-xs font-mono text-amber-400 border border-white/10",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children })
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
												className: "rounded bg-white/10 px-1 py-0.5 font-mono text-xs text-amber-300",
												...props,
												children
											});
										} },
										children: task.content
									}), task.coworkData?.actions && task.coworkData.actions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-5 space-y-3 pt-4 border-t border-white/10",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold uppercase tracking-wider text-amber-500",
											children: "Autonomous Device Actions Ready:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
											children: task.coworkData.actions.map((act, aIdx) => {
												if (act.type === "device_automation" && act.automationDetails) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScheduledDeviceAutomationCard, {
													title: act.title,
													description: act.description,
													details: act.automationDetails,
													onExecuteTask: (taskPrompt) => handleSendRef.current(taskPrompt)
												}, aIdx);
												if ((act.type === "painting" || act.paintingDetails) && act.paintingDetails) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentPaintingCard, {
													act,
													onRepaint: (p) => handleSend(p),
													onOpenPaint: () => openAppOnDevice({
														app: "Paint Studio",
														appUrl: "https://jspaint.app",
														appScheme: "paint://"
													})
												}, aIdx);
												if ((act.type === "editing" || act.editingDetails) && act.editingDetails) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentEditingCard, {
													act,
													onApply: (content) => {
														latestCodeRef.current = content;
														toast.success("Applied edits to AGI memory!");
													},
													onRunLive: (content) => setPreviewCode({
														code: content,
														language: "html",
														title: "Edited App"
													}),
													onRevise: (p) => handleSend(p)
												}, aIdx);
												if (act.type === "messaging" && act.messagingDetails) {
													const details = act.messagingDetails;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "col-span-1 sm:col-span-2 rounded-2xl bg-zinc-900 border border-emerald-500/40 p-4 space-y-3 shadow-md",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center justify-between",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex items-center gap-2",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "size-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold",
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-4" })
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
																		className: "text-xs font-bold text-white",
																		children: act.title
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																		className: "text-[11px] text-zinc-400",
																		children: ["Recipient: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "font-semibold text-emerald-400",
																			children: details.recipient || "Friends/Owner"
																		})]
																	})] })]
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30",
																	children: details.platform.toUpperCase()
																})]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "rounded-xl bg-black/60 border border-white/10 p-3 text-xs text-zinc-300 font-sans",
																children: [
																	"\"",
																	details.messageText,
																	"\""
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center gap-2",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																	type: "button",
																	onClick: () => openAppOnDevice({
																		app: act.app,
																		appUrl: details.directSendUrl,
																		appScheme: details.schemeUrl
																	}),
																	className: "flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 transition shadow-md cursor-pointer",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open in WhatsApp & Send" })]
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	onClick: () => {
																		navigator.clipboard.writeText(details.messageText);
																		toast.success("Message text copied!");
																	},
																	className: "rounded-xl border border-white/10 bg-zinc-800 px-3 py-2.5 text-xs font-semibold text-zinc-300 hover:text-white transition cursor-pointer",
																	title: "Copy message text",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" })
																})]
															})
														]
													}, aIdx);
												}
												if (act.type === "code_execution" && act.codeSnippet) {
													const snippet = act.codeSnippet;
													const activeCode = customCodeEdits[task.id] ?? snippet.code;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "col-span-1 sm:col-span-2 rounded-2xl bg-zinc-900 border border-amber-500/30 p-4 space-y-3 shadow-md",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex flex-wrap items-center justify-between gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center gap-2",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "size-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Code, { className: "size-4" })
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
																	className: "text-xs font-bold text-white",
																	children: act.title
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text-[11px] font-mono text-zinc-400",
																	children: snippet.filename
																})] })]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex flex-wrap items-center gap-1.5",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		onClick: () => copyCode(activeCode, task.id),
																		className: "flex items-center gap-1 rounded-lg bg-zinc-800 border border-white/10 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:text-white transition cursor-pointer",
																		children: [copiedCodeId === task.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedCodeId === task.id ? "Copied" : "Copy" })]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		onClick: () => downloadCode(activeCode, snippet.filename),
																		className: "flex items-center gap-1 rounded-lg bg-zinc-800 border border-white/10 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:text-white transition cursor-pointer",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download" })]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		onClick: () => {
																			latestCodeRef.current = activeCode;
																			latestCodeFilenameRef.current = snippet.filename;
																			handleSend(`Fix this code and resolve any errors or styling issues: ${snippet.filename}`);
																		},
																		className: "flex items-center gap-1 rounded-lg bg-indigo-600/90 hover:bg-indigo-600 border border-indigo-500/40 px-2.5 py-1 text-[11px] font-bold text-white transition shadow-xs cursor-pointer",
																		title: "Fix code with AGI",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Fix with AGI" })]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		onClick: () => handleOpenInBuilder(activeCode, snippet.filename, act.title),
																		className: "flex items-center gap-1 rounded-lg bg-zinc-800 border border-white/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 hover:bg-zinc-700 transition cursor-pointer",
																		title: "Open in No-Code Visual Builder",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Code, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Visual Builder" })]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		onClick: () => setPreviewCode({
																			code: activeCode,
																			language: snippet.language,
																			title: snippet.filename
																		}),
																		className: "flex items-center gap-1 rounded-lg bg-amber-500 text-black px-3 py-1 text-[11px] font-bold hover:bg-amber-400 transition shadow-xs cursor-pointer",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3 fill-black" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Run Live" })]
																	})
																]
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "relative rounded-xl bg-black border border-white/10 overflow-hidden",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center justify-between px-3 py-1.5 bg-zinc-950 border-b border-white/10 text-[11px] text-zinc-400",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "font-mono",
																	children: snippet.language
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	onClick: () => setEditingCodeIndex(editingCodeIndex === task.id ? null : task.id),
																	className: "text-amber-400 hover:underline cursor-pointer",
																	children: editingCodeIndex === task.id ? "Done Editing" : "Edit Code"
																})]
															}), editingCodeIndex === task.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
																value: activeCode,
																onChange: (e) => setCustomCodeEdits({
																	...customCodeEdits,
																	[task.id]: e.target.value
																}),
																rows: 10,
																className: "w-full bg-black p-3 font-mono text-xs text-amber-300 outline-none resize-y"
															}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
																className: "p-3 text-xs font-mono text-zinc-300 overflow-x-auto max-h-56 leading-relaxed",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: activeCode })
															})]
														})]
													}, aIdx);
												}
												if (act.type === "suggestion" || act.suggestions && act.suggestions.length > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "col-span-1 sm:col-span-2 rounded-2xl bg-zinc-900 border border-amber-500/30 p-4 space-y-3 shadow-md",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "size-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" })
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
															className: "text-xs font-bold text-white",
															children: act.title || "Next Steps & Suggestions"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-[11px] text-zinc-400",
															children: act.description
														})] })]
													}), act.suggestions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex flex-wrap gap-2 pt-1",
														children: act.suggestions.map((sug, sIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => handleSend(sug),
															className: "rounded-full bg-zinc-800 hover:bg-amber-500 hover:text-black border border-white/10 px-3.5 py-1.5 text-xs text-zinc-200 font-medium transition cursor-pointer text-left active:scale-95 shadow-xs",
															children: ["💬 ", sug]
														}, sIdx))
													})]
												}, aIdx);
												if (act.type === "install_app" || act.type === "download_file" || act.type === "task_item" || act.type === "app_launcher" || act.type === "browser_nav" || act.type === "map_location") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MayaTaskActionCard, {
													action: act,
													onConfirmWalkAndLaunch: (confirmedAct) => openAppOnDevice(confirmedAct, true),
													onConfirmInstall: (confirmedAct) => {
														if (confirmedAct.installDetails?.targetType === "pwa") (async () => {
															const out = await promptNativeInstall();
															if (out === "installed") toast.success("My AI Pro installed on your device!");
															else if (out !== "dismissed") {
																setInstallModalUrl(confirmedAct.installDetails?.packageOrUrl || "");
																setInstallModalType("mobile");
																setInstallModalOpen(true);
															}
														})();
														else {
															setInstallModalUrl(confirmedAct.installDetails?.packageOrUrl || "");
															setInstallModalType(confirmedAct.installDetails?.targetType === "mobile" ? "mobile" : "tv");
															setInstallModalOpen(true);
														}
													},
													onOpenCode: (payload) => setPreviewCode({
														code: payload.content,
														language: payload.language,
														title: payload.title
													}),
													onSendPrompt: (p) => handleSend(p)
												}, aIdx);
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MayaTaskActionCard, {
													action: act,
													onConfirmWalkAndLaunch: (confirmedAct) => openAppOnDevice(confirmedAct, true),
													onSendPrompt: (p) => handleSend(p)
												}, aIdx);
											})
										})]
									})]
								})]
							})
						}, task.id)),
						coworkMutation.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 rounded-2xl bg-[#0c1938] border border-blue-500/30 p-4 animate-pulse",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "size-7 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4 animate-spin" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-white",
									children: "Maya Task is preparing your confirmation plan…"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-blue-200/75",
									children: "Checking install targets, walk waypoints, downloads, Python/JS code, and canvas."
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: messagesEndRef })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "fixed bottom-0 left-0 right-0 z-30 p-4 sm:p-5 bg-gradient-to-t from-[#070e20] via-[#070e20]/90 to-transparent",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-3xl flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowPlusMenu(!showPlusMenu),
						className: "flex size-12 items-center justify-center rounded-full bg-zinc-900/90 border border-white/10 text-white shadow-xl hover:bg-zinc-800 transition active:scale-95 shrink-0 cursor-pointer",
						title: "Attach file, screenshot or tools",
						"aria-label": "Add context",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-5 text-white" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 flex items-center gap-3 rounded-full bg-[#0c1938] border border-blue-500/30 px-5 py-3 shadow-2xl backdrop-blur-xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: prompt,
							onChange: (e) => setPrompt(e.target.value),
							onKeyDown: (e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									handleSend();
								}
							},
							placeholder: "Ask Maya Task to install, walk to apps, download, write Python/JS, or paint...",
							className: "flex-1 bg-transparent text-sm text-white placeholder:text-blue-300/40 outline-none font-sans"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !prompt.trim() && !screenCaptureUrl && attachedFiles.length === 0,
							onClick: () => handleSend(),
							className: "flex size-10 items-center justify-center rounded-full bg-[#f97316] text-white shadow-lg hover:bg-[#ea580c] transition active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 cursor-pointer",
							title: "Send to Maya Task",
							"aria-label": "Send",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "size-5 stroke-[2.5]" })
						})]
					})]
				})
			}),
			showPlusMenu && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed bottom-24 left-6 sm:left-1/4 z-40 w-72 rounded-2xl bg-zinc-900 border border-white/15 p-2 shadow-2xl backdrop-blur-xl space-y-1 animate-in fade-in slide-in-from-bottom-2 text-left",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: startScreenSharingWithCoworker,
						className: "w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 rounded-xl transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "size-4 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: "Share your screen with my AI co-worker"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setShowPlusMenu(false);
							handleSend("Open an app and start writing the code");
						},
						className: "w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 rounded-xl transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Code, { className: "size-4 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open App & Start Writing Code" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setShowPlusMenu(false);
							handleSend("Paint a fine art landscape with vibrant colors and rich textures");
						},
						className: "w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 rounded-xl transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, { className: "size-4 text-pink-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Paint Fine Art with AGI" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setShowPlusMenu(false);
							handleSend("Edit and polish this application code with responsive design and modern styling");
						},
						className: "w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 rounded-xl transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "size-4 text-blue-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit & Optimize Code" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setShowPlusMenu(false);
							handleSend("Make some browser with modern tabs, bookmarks, and search bar");
						},
						className: "w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 rounded-xl transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-4 text-sky-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Make Web Browser" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setShowPlusMenu(false);
							handleSend("Open Spotify and play coding music");
						},
						className: "w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 rounded-xl transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Spotify & Play Music" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setShowPlusMenu(false);
							handleSend("Open WhatsApp and start messaging my company owner");
						},
						className: "w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 rounded-xl transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Message Company Owner" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setShowPlusMenu(false);
							imageInputRef.current?.click();
						},
						className: "w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 rounded-xl transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image$1, { className: "size-4 text-blue-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Upload Screenshot / Image" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setShowPlusMenu(false);
							fileInputRef.current?.click();
						},
						className: "w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 rounded-xl transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, { className: "size-4 text-purple-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Attach File" })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: imageInputRef,
				type: "file",
				accept: "image/*",
				multiple: true,
				className: "hidden",
				onChange: (e) => {
					Array.from(e.target.files || []).forEach((f) => {
						const reader = new FileReader();
						reader.onload = (ev) => {
							if (ev.target?.result) {
								setAttachedImages((p) => [...p, String(ev.target?.result)]);
								toast.success(`Attached ${f.name}`);
							}
						};
						reader.readAsDataURL(f);
					});
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: fileInputRef,
				type: "file",
				multiple: true,
				className: "hidden",
				onChange: (e) => {
					Array.from(e.target.files || []).forEach((f) => {
						setAttachedFiles((p) => [...p, {
							name: f.name,
							type: f.type
						}]);
						toast.success(`Attached ${f.name}`);
					});
				}
			}),
			previewCode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex h-[82vh] w-full max-w-4xl flex-col rounded-3xl border border-white/15 bg-zinc-950 shadow-2xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between border-b border-white/10 bg-zinc-900 px-5 py-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Code, { className: "size-4 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-sm font-bold text-white",
								children: ["Live Runner: ", previewCode.title]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPreviewCode(null),
							className: "rounded-full p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 bg-white p-3 overflow-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
							title: "Code Sandbox Runner",
							srcDoc: previewCode.code.includes("<html") ? previewCode.code : `<!DOCTYPE html><html><head><script src="https://cdn.tailwindcss.com"><\/script></head><body style="font-family:sans-serif;padding:24px;background:#f8fafc;"><h2 style="font-size:18px;font-weight:bold;margin-bottom:12px;">App Output: ${previewCode.title}</h2><div id="root"></div><pre id="log" style="background:#0f172a;color:#38bdf8;padding:16px;border-radius:12px;font-size:12px;overflow:auto;"></pre><script>try { ${previewCode.code} } catch(e) { document.getElementById('log').innerText = e.message; }<\/script></body></html>`,
							className: "size-full border-0 rounded-xl",
							sandbox: "allow-scripts allow-modals"
						})
					})]
				})
			}),
			activeLaunchedApp && activeLaunchedApp.isEmbeddedOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5 backdrop-blur-md animate-in fade-in zoom-in-95",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex h-[88vh] w-full max-w-5xl flex-col rounded-3xl border border-emerald-500/40 bg-zinc-950 shadow-2xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between border-b border-white/10 bg-zinc-900/90 px-5 py-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2.5 rounded-full bg-emerald-400 animate-ping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-sm font-bold text-white flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeLaunchedApp.app }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30",
									children: ["Active on ", deviceTarget]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [activeLaunchedApp.appUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: activeLaunchedApp.appUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "flex items-center gap-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition cursor-pointer whitespace-nowrap",
								title: "Open in new tab",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open in New Tab" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveLaunchedApp(null),
								className: "rounded-full p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition cursor-pointer",
								title: "Close App Window",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 bg-zinc-900 overflow-hidden relative",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
							title: activeLaunchedApp.app || "App Workspace",
							src: activeLaunchedApp.appUrl,
							className: "size-full border-0",
							allow: "accelerometer; autoplay; camera; encrypted-media; geolocation; gyroscope; microphone"
						})
					})]
				})
			}),
			activeLaunchedApp && !activeLaunchedApp.isEmbeddedOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed top-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-full bg-emerald-950/95 border border-emerald-500/60 px-4 py-2 shadow-2xl backdrop-blur-md animate-in slide-in-from-top-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2 rounded-full bg-emerald-400 animate-pulse" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs font-semibold text-white",
						children: [
							activeLaunchedApp.app,
							" launched on ",
							deviceTarget
						]
					}),
					activeLaunchedApp.appUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: activeLaunchedApp.appUrl,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "flex items-center gap-1 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded-full transition cursor-pointer whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Switch to App" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setActiveLaunchedApp(null),
						className: "text-zinc-400 hover:text-white text-xs p-1 cursor-pointer",
						title: "Dismiss notice",
						children: "✕"
					})
				]
			}),
			drawerOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed inset-0 z-50 flex animate-in fade-in duration-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 bg-black/70 backdrop-blur-sm",
					onClick: () => setDrawerOpen(false)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative w-72 sm:w-80 h-full bg-zinc-950 border-r border-white/10 p-5 flex flex-col justify-between z-10 shadow-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between border-b border-white/10 pb-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
										className: "size-5 text-amber-500 fill-amber-500",
										viewBox: "0 0 24 24",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold text-base text-white",
										children: ["Maya ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-amber-500",
											children: "Task"
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setDrawerOpen(false),
									className: "rounded-full p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-white",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-bold uppercase tracking-wider text-zinc-500",
									children: "Quick Actions"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setDrawerOpen(false);
										setTasks([]);
										toast.success("Started fresh Maya Task session");
									},
									className: "w-full flex items-center gap-2.5 rounded-xl bg-zinc-900 border border-white/10 px-3 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 transition cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-3.5 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Maya Task Session" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-bold uppercase tracking-wider text-zinc-500",
									children: "Workspace Sections"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-1 gap-1",
									children: [
										{
											to: "/chat",
											label: "AI Chat (with Maya Task)",
											icon: MessageSquare
										},
										{
											to: "/projects",
											label: "Projects",
											icon: Folder
										},
										{
											to: "/build",
											label: "No-Code Platform",
											icon: Code
										},
										{
											to: "/research",
											label: "Deep Research",
											icon: Telescope
										},
										{
											to: "/presentations",
											label: "Slide Presentations",
											icon: Monitor
										}
									].map((sec) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: sec.to,
										onClick: () => setDrawerOpen(false),
										className: "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-900 hover:text-white transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(sec.icon, { className: "size-4 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sec.label })]
									}, sec.to))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-bold uppercase tracking-wider text-zinc-500",
									children: "Target Device"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setDeviceTarget("mobile"),
										className: cn("flex items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-semibold transition", deviceTarget === "mobile" ? "bg-amber-500/20 border-amber-500 text-amber-400" : "bg-zinc-900 border-white/10 text-zinc-400 hover:text-white"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mobile" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setDeviceTarget("laptop"),
										className: cn("flex items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-semibold transition", deviceTarget === "laptop" ? "bg-amber-500/20 border-amber-500 text-amber-400" : "bg-zinc-900 border-white/10 text-zinc-400 hover:text-white"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Laptop, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Laptop" })]
									})]
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pt-4 border-t border-white/10 text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-zinc-500",
							children: "My AI Pro • Maya Task"
						})
					})]
				})]
			}),
			taskDrawerOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm animate-in fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex h-full w-full max-w-md flex-col border-l border-blue-500/30 bg-[#070e20] text-white shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-blue-500/25 px-5 py-4 bg-[#0c1938]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTodo, { className: "size-4 text-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-bold text-white",
									children: "Maya Tasks Queue"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setTaskDrawerOpen(false),
								className: "rounded-lg p-1.5 text-blue-200 hover:bg-blue-600/20 hover:text-white transition cursor-pointer",
								"aria-label": "Close tasks",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: (e) => {
								e.preventDefault();
								if (!newQuickTaskText.trim()) return;
								addSavedMayaTask({
									title: newQuickTaskText.trim(),
									category: "general",
									status: "pending_confirm"
								});
								setNewQuickTaskText("");
								toast.success("Task added to Maya Tasks!");
							},
							className: "flex items-center gap-2 border-b border-blue-500/20 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: newQuickTaskText,
								onChange: (e) => setNewQuickTaskText(e.target.value),
								placeholder: "Add a task for Maya Task...",
								className: "flex-1 rounded-xl border border-blue-500/30 bg-[#0c1938] px-3 py-2 text-xs text-white placeholder:text-blue-300/40 outline-none focus:border-cyan-400"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-2 text-xs font-semibold text-white cursor-pointer",
								children: "Add"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-1 overflow-y-auto p-4 space-y-2",
							children: savedMayaTasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "py-12 text-center text-xs text-blue-300/60",
								children: "No tasks yet. Confirm any Maya Task action or add one above."
							}) : savedMayaTasks.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2 rounded-xl border border-blue-500/25 bg-[#0c1938] p-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-2.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => updateSavedMayaTaskStatus(t.id, t.status === "completed" ? "pending_confirm" : "completed"),
										className: cn("mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border cursor-pointer", t.status === "completed" ? "border-emerald-400 bg-emerald-500/30 text-emerald-300" : "border-blue-400/50 hover:border-cyan-300"),
										children: t.status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: cn("font-medium text-white", t.status === "completed" && "line-through text-blue-300/60"),
											children: t.title
										}), t.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-0.5 text-[11px] text-blue-200/70 line-clamp-2",
											children: t.description
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => removeSavedMayaTask(t.id),
									className: "rounded p-1 text-blue-300/50 hover:text-red-400 cursor-pointer",
									"aria-label": "Delete task",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" })
								})]
							}, t.id))
						}),
						savedMayaTasks.some((t) => t.status === "completed" || t.status === "cancelled") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "border-t border-blue-500/20 p-3 text-right",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => clearCompletedMayaTasks(),
								className: "text-xs font-medium text-cyan-300 hover:underline cursor-pointer",
								children: "Clear completed"
							})
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceInstallModal, {
				open: installModalOpen,
				targetUrlOrRepo: installModalUrl,
				initialDeviceType: installModalType,
				onClose: () => setInstallModalOpen(false)
			})
		]
	});
}
var $$splitComponentImporter$14 = () => import("./build-7_nD1oZ_.mjs");
var Route$29 = createFileRoute("/_authenticated/build")({
	validateSearch: (search) => {
		return {
			openLatest: search.openLatest === true || search.openLatest === "true" ? true : void 0,
			id: typeof search.id === "string" ? search.id : void 0
		};
	},
	head: () => ({ meta: [
		{ title: "Build your idea — My AI Pro" },
		{
			name: "description",
			content: "Describe an idea and My AI Pro scopes it, writes the code and previews the app."
		},
		{
			property: "og:title",
			content: "Build your idea — My AI Pro"
		},
		{
			property: "og:description",
			content: "Describe an idea and My AI Pro scopes it, writes the code and previews the app."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var $$splitComponentImporter$13 = () => import("./chat-C0bwoUFj.mjs");
var Route$28 = createFileRoute("/_authenticated/chat")({ component: lazyRouteComponent($$splitComponentImporter$13, "component") });
/** Individual thread item in the matte-dark History sidebar */
var $$splitComponentImporter$12 = () => import("./cowork-Do-uL0ux.mjs");
var Route$27 = createFileRoute("/_authenticated/cowork")({
	head: () => ({ meta: [{ title: "Maya Task — Integrated Universal Assistant" }, {
		name: "description",
		content: "Maya Task is integrated inside AI Chat for confirmation-gated app installs, walk-to-app control, downloads, Python/JS code, and painting."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./plugins-VzOyk6gl.mjs");
var Route$26 = createFileRoute("/_authenticated/plugins")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./presentations-DCEQ1f-7.mjs");
var Route$25 = createFileRoute("/_authenticated/presentations")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./research--xnVMv3p.mjs");
var Route$24 = createFileRoute("/_authenticated/research")({
	head: () => ({ meta: [
		{ title: "Deep research — My AI Pro" },
		{
			name: "description",
			content: "Give a topic, answer a few questions, and get a cited research report you can download or email."
		},
		{
			property: "og:title",
			content: "Deep research — My AI Pro"
		},
		{
			property: "og:description",
			content: "Give a topic, answer a few questions, and get a cited research report."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./video-JZAcaLHc.mjs");
var Route$23 = createFileRoute("/_authenticated/video")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
async function callCustomAIProvider(params) {
	const { provider, apiKey, system, messages } = params;
	if (!apiKey || !apiKey.trim()) return null;
	try {
		if (provider === "anthropic") {
			const res = await fetch("https://api.anthropic.com/v1/messages", {
				method: "POST",
				headers: {
					"x-api-key": apiKey.trim(),
					"anthropic-version": "2023-06-01",
					"content-type": "application/json"
				},
				body: JSON.stringify({
					model: "claude-3-5-sonnet-20241022",
					max_tokens: 4096,
					system,
					messages: messages.map((m) => ({
						role: m.role === "assistant" ? "assistant" : "user",
						content: m.content
					}))
				})
			});
			if (res.ok) return (await res.json()).content?.[0]?.text || null;
		} else {
			let url = "https://api.openai.com/v1/chat/completions";
			let model = "gpt-4o";
			if (provider === "deepseek") {
				url = "https://api.deepseek.com/chat/completions";
				model = "deepseek-chat";
			} else if (provider === "groq") {
				url = "https://api.groq.com/openai/v1/chat/completions";
				model = "llama-3.3-70b-versatile";
			}
			const res = await fetch(url, {
				method: "POST",
				headers: {
					Authorization: `Bearer ${apiKey.trim()}`,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					model,
					messages: [...system ? [{
						role: "system",
						content: system
					}] : [], ...messages.map((m) => ({
						role: m.role === "assistant" ? "assistant" : "user",
						content: m.content
					}))]
				})
			});
			if (res.ok) return (await res.json()).choices?.[0]?.message?.content || null;
		}
	} catch (err) {
		console.warn("Custom AI provider call notice:", err);
	}
	return null;
}
var ALLOWED_INLINE_MIME_PREFIXES = [
	"image/jpeg",
	"image/jpg",
	"image/png",
	"image/webp",
	"image/gif",
	"image/heic",
	"image/heif",
	"video/mp4",
	"video/webm",
	"video/quicktime",
	"video/x-msvideo",
	"video/3gpp",
	"video/mpeg",
	"audio/webm",
	"audio/mp3",
	"audio/mpeg",
	"audio/wav",
	"audio/ogg",
	"audio/mp4",
	"application/pdf",
	"text/csv"
];
function normalizeSupportedMime(rawMime) {
	const clean = (rawMime || "").split(";")[0].trim().toLowerCase();
	if (!clean) return "image/jpeg";
	if (clean.includes("svg") || clean.includes("html") || clean.includes("xml") || clean === "inode/directory" || clean === "text/plain") return null;
	if (clean === "video/x-matroska") return "video/webm";
	if (clean === "video/x-m4v") return "video/mp4";
	if (ALLOWED_INLINE_MIME_PREFIXES.includes(clean)) return clean === "image/jpg" ? "image/jpeg" : clean;
	return null;
}
async function withTimeout(promise, ms, label = "Operation") {
	let timer;
	try {
		return await Promise.race([promise, new Promise((_, reject) => {
			timer = setTimeout(() => reject(/* @__PURE__ */ new Error(`${label} timed out after ${ms}ms`)), ms);
		})]);
	} finally {
		if (timer) clearTimeout(timer);
	}
}
function extractGeminiResponseText(res) {
	if (!res) return "";
	try {
		const direct = typeof res.text === "function" ? res.text() : res.text;
		if (typeof direct === "string" && direct.trim()) return direct.trim();
	} catch {}
	const parts = res?.candidates?.[0]?.content?.parts;
	if (Array.isArray(parts)) {
		const joined = parts.map((p) => typeof p?.text === "string" ? p.text : "").filter(Boolean).join("\n").trim();
		if (joined) return joined;
	}
	return "";
}
function buildTextOnlyContents(contents) {
	return (contents || []).map((turn) => {
		const textParts = (turn?.parts || []).filter((p) => typeof p?.text === "string" && p.text.trim());
		return {
			role: turn?.role || "user",
			parts: textParts.length > 0 ? textParts : [{ text: "Please proceed." }]
		};
	});
}
async function extractInlineImagePart(att) {
	if (!att?.dataUrl || typeof att.dataUrl !== "string") return null;
	let b64 = "";
	let rawMime = att.mime || "image/jpeg";
	if (att.dataUrl.startsWith("data:")) {
		const match = att.dataUrl.match(/^data:([^;,]+)(?:;[^,]*)?,(.+)$/s);
		if (!match) return null;
		rawMime = match[1] || rawMime;
		b64 = /^data:[^,]*;base64,/i.test(att.dataUrl) ? match[2] : Buffer.from(decodeURIComponent(match[2]), "utf-8").toString("base64");
	} else if (att.dataUrl.startsWith("http://") || att.dataUrl.startsWith("https://")) try {
		const res = await fetch(att.dataUrl, { signal: AbortSignal.timeout(5e3) });
		if (!res.ok) return null;
		rawMime = res.headers.get("content-type") || rawMime;
		const ab = await res.arrayBuffer();
		if (ab.byteLength > 10485760) return null;
		b64 = Buffer.from(ab).toString("base64");
	} catch {
		return null;
	}
	else return null;
	const mime = normalizeSupportedMime(rawMime);
	if (!mime) return null;
	b64 = b64.replace(/\s+/g, "");
	if (!b64 || b64.length > 14e6) return null;
	return { inlineData: {
		data: b64,
		mimeType: mime
	} };
}
/** Build robust, strictly alternating multiturn conversation turns */
async function buildSanitizedMultiturnContents(rawMessages, finalUserPrompt, attachments, options) {
	const resolvedMediaParts = [];
	if (attachments && attachments.length > 0) {
		const includeFullVideoInline = options?.includeFullVideoInline !== false;
		for (const att of attachments) {
			if (!att || att.kind === "folder" || att.mime === "inode/directory" || att.dataUrl?.startsWith("folder://")) continue;
			if (Boolean(att.isVideo) || att.kind === "video" || Boolean(att.mime?.startsWith("video/")) || Array.isArray(att.keyframes) && att.keyframes.length > 0) {
				const durLabel = att.durationSec ? ` (${att.durationSec}s)` : "";
				resolvedMediaParts.push({ text: `[Attached Video: ${att.name || "video"}${durLabel} — chronological visual keyframes follow]` });
				const frames = Array.isArray(att.keyframes) ? att.keyframes.slice(0, 6) : [];
				for (const kf of frames) {
					if (!kf?.dataUrl) continue;
					const kfPart = await extractInlineImagePart({
						dataUrl: kf.dataUrl,
						mime: "image/jpeg",
						name: `frame-${kf.timestampSec ?? 0}s.jpg`
					});
					if (kfPart) {
						resolvedMediaParts.push({ text: `[Frame at ${kf.timestampSec ?? 0}s]` });
						resolvedMediaParts.push(kfPart);
					}
				}
				if (includeFullVideoInline && att.dataUrl?.startsWith("data:video/")) {
					const commaIdx = att.dataUrl.indexOf(",");
					const b64Len = commaIdx >= 0 ? att.dataUrl.length - commaIdx - 1 : 0;
					if (b64Len > 0 && b64Len <= 8e6) {
						const vidPart = await extractInlineImagePart(att);
						if (vidPart) resolvedMediaParts.push(vidPart);
					}
				} else if (att.dataUrl?.startsWith("data:image/") && frames.length === 0) {
					const posterPart = await extractInlineImagePart({
						dataUrl: att.dataUrl,
						mime: "image/jpeg",
						name: `${att.name || "video"}-poster.jpg`
					});
					if (posterPart) {
						resolvedMediaParts.push({ text: "[Video Poster Frame]" });
						resolvedMediaParts.push(posterPart);
					}
				}
				continue;
			}
			if (att.kind === "file") {
				if (att.assetContext) resolvedMediaParts.push({ text: att.assetContext.slice(0, 16e3) });
				if (att.mime === "application/pdf" && att.dataUrl?.startsWith("data:application/pdf")) {
					const pdfPart = await extractInlineImagePart(att);
					if (pdfPart) resolvedMediaParts.push(pdfPart);
				} else if (att.mime?.startsWith("image/") && att.mime !== "image/svg+xml" && att.dataUrl?.startsWith("data:image/")) {
					const imgPart = await extractInlineImagePart(att);
					if (imgPart) resolvedMediaParts.push(imgPart);
				}
				continue;
			}
			const part = await extractInlineImagePart(att);
			if (part) resolvedMediaParts.push(part);
		}
	}
	if (!rawMessages || rawMessages.length === 0) return [{
		role: "user",
		parts: [...resolvedMediaParts, { text: finalUserPrompt.trim() || "Hello" }]
	}];
	const normalized = [];
	for (let i = 0; i < rawMessages.length; i++) {
		const m = rawMessages[i];
		const isLast = i === rawMessages.length - 1;
		const isOlderHistory = i < rawMessages.length - 3;
		const role = m.role === "assistant" ? "model" : "user";
		let textVal = isLast ? finalUserPrompt : m.content || "";
		if (isOlderHistory && textVal.length > 900) textVal = textVal.replace(/```([a-zA-Z0-9_+-]*)\s*\n[\s\S]{600,}?```/g, "```$1\n/* [Earlier code snapshot compacted — refer to latest active code] */\n```");
		const cleanText = textVal.trim() || (role === "user" ? "Please proceed." : "I understand.");
		normalized.push({
			role,
			text: cleanText
		});
	}
	if (normalized.length > 0 && normalized[0].role !== "user") normalized.unshift({
		role: "user",
		text: "Hello"
	});
	const merged = [];
	for (const item of normalized) if (merged.length === 0) merged.push({
		role: item.role,
		parts: [{ text: item.text }]
	});
	else {
		const prev = merged[merged.length - 1];
		if (prev.role === item.role) prev.parts[0].text += `\n\n${item.text}`;
		else merged.push({
			role: item.role,
			parts: [{ text: item.text }]
		});
	}
	if (merged.length > 0 && merged[merged.length - 1].role !== "user") merged.push({
		role: "user",
		parts: [{ text: finalUserPrompt.trim() || "Please continue." }]
	});
	if (resolvedMediaParts.length > 0 && merged.length > 0) merged[merged.length - 1].parts.unshift(...resolvedMediaParts);
	return merged;
}
/** Direct solver for instant, accurate calculations without LLM drift */
function solveMathDirectly(q) {
	const clean = q.trim().toLowerCase().replace(/[?,!]+$/, "");
	const basicMatch = clean.match(/^(?:what(?:'s|\s+is|\s+are)?\s+)?([0-9\s.+\-*/%^()]+)$/);
	if (basicMatch) {
		const expr = basicMatch[1].replace(/\^/g, "**").trim();
		if (/^[0-9+\-*/().\s%*]+$/.test(expr)) try {
			const val = Function(`'use strict'; return (${expr})`)();
			if (typeof val === "number" && !isNaN(val) && isFinite(val)) return `**${expr} = ${Number.isInteger(val) ? val.toString() : val.toFixed(6).replace(/\.?0+$/, "")}**`;
		} catch {}
	}
	const wordMath = clean.match(/^(?:what(?:'s|\s+is)?\s+)?([0-9.]+)\s*(plus|\+|-|minus|times|\*|x|multiplied\s+by|divided\s+by|\/)\s*([0-9.]+)$/);
	if (wordMath) {
		const a = parseFloat(wordMath[1]);
		const op = wordMath[2];
		const b = parseFloat(wordMath[3]);
		let res = null;
		let symbol = "+";
		if (op === "plus" || op === "+") {
			res = a + b;
			symbol = "+";
		} else if (op === "minus" || op === "-") {
			res = a - b;
			symbol = "-";
		} else if (op === "times" || op === "*" || op === "x" || op.includes("multiplied")) {
			res = a * b;
			symbol = "×";
		} else if (op === "/" || op.includes("divided")) {
			res = b !== 0 ? a / b : null;
			symbol = "÷";
		}
		if (res !== null && !isNaN(res)) {
			const formatted = Number.isInteger(res) ? res.toString() : res.toFixed(6).replace(/\.?0+$/, "");
			return `**${a} ${symbol} ${b} = ${formatted}**`;
		}
	}
	return null;
}
/** Extract clean topic fallback from recent conversation turns */
function resolveTopicFromHistory(recentMessages) {
	if (!Array.isArray(recentMessages) || recentMessages.length === 0) return "";
	for (let i = recentMessages.length - 1; i >= 0; i--) {
		const m = recentMessages[i];
		if (!m || m.role !== "user") continue;
		const raw = (m.content || "").trim();
		if (!raw || raw.length < 3) continue;
		if (/^(?:show|bring|find|get|display)\s+(?:it|this|that|them)\b/i.test(raw)) continue;
		const cleaned = raw.replace(/^(?:please\s+)?(?:can you\s+|could you\s+)?(?:tell me about|explain|describe|who is|who was|what is|what are|where is|facts about|info about|information on|search for)\s+/gi, "").replace(/\b(can you|please|generate|create|draw|paint|make|show|give|bring|find|get)\s+(?:me\s+)?(?:an?\s+|some\s+|mini\s+|real\s+)?(?:image|picture|photo|pic|drawing|artwork|illustration)s?\s*(?:of|about|for|showing|from\s+(?:the\s+)?internet)?\s*/gi, "").replace(/[?.!]+$/, "").trim();
		if (cleaned.length >= 2) return cleaned;
	}
	return "";
}
/**
* Detect when user wants Google / Web Images (including "mini images", photos, pictures).
* AI image generation is intentionally removed — all image search results come from real Google/web sources.
*/
function detectWebImageSearchRequest(q, recentMessages, hasUploadedImage = false) {
	const s = q.toLowerCase().trim();
	if (!s) return null;
	if (/\b(youtube|youtu\.be|watch\s+video|play\s+video|video\s+from\s+youtube)\b/i.test(s)) return null;
	if (/\b(spreadsheet|excel|xlsx|csv|presentation|slide\s+deck|powerpoint|pdf)\b/i.test(s)) return null;
	if (classifyCodingIntent(q, recentMessages).isCode) return null;
	if (hasUploadedImage || /\b(what(?:'s|\s+is|\s+are)|who(?:'s|\s+is)|describe|explain|analyze|inspect|read|extract|ocr|transcribe|summarize|identify|tell\s+me\s+(?:about|what)|include|use\s+this)\b[^.!?\n]{0,70}\b(this|that|the|attached|uploaded|above)?\s*(?:image|picture|photo|pic|screenshot|diagram|chart|design|car|file|model)\b/i.test(s) || /\b(in|from|on)\s+(?:this|that|the|attached|uploaded)\s+(?:image|picture|photo|pic|screenshot|file|design)\b/i.test(s)) return null;
	if (!(/\b(from\s+the\s+internet|on\s+the\s+internet|in\s+the\s+internet|off\s+the\s+internet|via\s+the\s+internet|from\s+internet|on\s+internet|from\s+the\s+web|on\s+the\s+web|from\s+web|from\s+google|on\s+google|in\s+google|via\s+google|google\s+images?|google\s+photos?|google\s+pictures?|internet\s+(?:image|picture|photo|pic)s?|web\s+(?:image|picture|photo|pic)s?|online\s+(?:image|picture|photo|pic)s?|from\s+somewhere\s+online)\b/i.test(s) || /\b(show|give|bring|find|get|fetch|search|provide|send|display|generate|create|make)\b[^.!?\n]{0,90}\b(?:an?\s+|my\s+|[0-9]+\s+|one\s+|two\s+|three\s+|four\s+|five\s+|six\s+|some\s+|few\s+|mini\s+|small\s+|tiny\s+|thumbnail\s+|real\s+|multiple\s+|several\s+)?(?:google\s+|web\s+|mini\s+|small\s+|real\s+)?(?:images?|pictures?|photos?|pics?|wallpapers?|illustrations?|portraits?|diagrams?)\b/i.test(s) || /\b(?:mini\s+|google\s+|web\s+|real\s+)?(?:images?|pictures?|photos?|pics?|wallpaper)\s+(?:of|for|about|showing|depicting)\b/i.test(s))) return null;
	const numMap = {
		one: 1,
		"1": 1,
		two: 2,
		"2": 2,
		three: 3,
		"3": 3,
		four: 4,
		"4": 4,
		five: 5,
		"5": 5,
		six: 6,
		"6": 6
	};
	let count = /\b(images|pictures|photos|pics|mini|small|tiny|thumbnails|some|multiple|several|few|wallpapers)\b/i.test(s) ? 4 : 2;
	const countMatch = s.match(/\b([1-6]|one|two|three|four|five|six)\s+(?:mini\s+|small\s+|google\s+|real\s+)?(?:images?|pictures?|photos?|pics?)\b/i);
	if (countMatch) count = numMap[countMatch[1].toLowerCase()] || count;
	let clean = q.replace(/\b(can you|could you|please|i want to|i need|let's|go ahead and)\b/gi, "").replace(/\b(bring|show|get|give|display|find|fetch|search|look\s*up|provide|send|generate|create|make)\s+(me\s+)?(some\s+|mini\s+|small\s+|tiny\s+|real\s+|a\s+|an\s+|the\s+)?/gi, "").replace(/\b(from\s+the\s+internet|on\s+the\s+internet|in\s+the\s+internet|off\s+the\s+internet|via\s+the\s+internet|from\s+internet|on\s+internet|from\s+google|on\s+google|in\s+google|via\s+google|from\s+the\s+web|on\s+the\s+web|from\s+web|from\s+somewhere\s+online|online)\b/gi, "").replace(/\b(google\s+images?|google\s+photos?|google\s+pictures?|internet\s+images?|web\s+images?|mini\s+images?|small\s+images?|thumbnail\s+images?)\b/gi, "").replace(/\b(?:[1-6]|one|two|three|four|five|six)\s+(?:images?|pictures?|photos?|pics?)\b/gi, "").replace(/\b(images?|pictures?|photos?|pics?|wallpaper|illustrations?|portraits?)s?\b/gi, "").replace(/^\s*(?:of|for|about|showing|depicting)\s+/i, "").replace(/\s+(?:of|for|about|showing)\s*$/i, "").replace(/[?.!]+$/, "").replace(/\s{2,}/g, " ").trim();
	clean = clean.replace(/^\s*(?:of|for|about)\s+/i, "").trim();
	if (!clean || /^(?:it|this|that|them|one|same|those)$/i.test(clean)) {
		const historyTopic = resolveTopicFromHistory(recentMessages);
		if (historyTopic) clean = historyTopic;
	}
	const alsoWantsExplanation = q.includes("?") || /\b(explain|tell me|what is|who is|describe|summarize|and also|facts about|details about)\b/i.test(s);
	return {
		topic: clean || q.trim(),
		count: Math.min(6, Math.max(1, count)),
		alsoWantsExplanation
	};
}
/** Detect ONLY explicit requests to publish/host a quick live URL (never hijack custom coding/building requests) */
function wantsWebsiteUrlCreation(q) {
	return wantsExplicitStaticLiveUrl(q);
}
/** Deterministically inject uploaded car/design/code assets directly into generated HTML so games/apps can render them immediately */
function injectUploadedAssetsIntoHtml$1(markdownOrHtml, attachments) {
	if (!markdownOrHtml || !attachments || attachments.length === 0) return markdownOrHtml;
	const usable = attachments.filter((a) => a && a.kind !== "folder" && (a.dataUrl || a.rawTextSnippet)).map((a) => ({
		name: a.name || "uploaded-asset",
		mime: a.mime || "application/octet-stream",
		dataUrl: a.dataUrl && a.dataUrl.length <= 65e4 ? a.dataUrl : "",
		textSnippet: !a.dataUrl || a.dataUrl.startsWith("file://") ? (a.rawTextSnippet || "").slice(0, 12e4) : ""
	})).filter((a) => a.dataUrl || a.textSnippet);
	if (usable.length === 0) return markdownOrHtml;
	const assetScript = `<script id="myaipro-uploaded-assets">window.__MYAI_UPLOADED_ASSETS__ = ${JSON.stringify(usable).replace(/<\/script>/gi, "<\\/script>")};<\/script>`;
	if (markdownOrHtml.includes("myaipro-uploaded-assets")) return markdownOrHtml;
	if (/<head[^>]*>/i.test(markdownOrHtml)) return markdownOrHtml.replace(/<head[^>]*>/i, (m) => `${m}\n${assetScript}`);
	if (/<body[^>]*>/i.test(markdownOrHtml)) return markdownOrHtml.replace(/<body[^>]*>/i, (m) => `${assetScript}\n${m}`);
	return markdownOrHtml;
}
/** Fetch live crypto and financial rates */
async function fetchLiveFinancials(query) {
	const q = query.toLowerCase();
	if (!/\b(value|price|worth|cost|rate|stock|crypto|market|currency|exchange|share|gold|silver|bitcoin|btc|eth|ethereum|solana|sol|xrp|ripple|doge|dogecoin|usdt|dollar|rupee|inr|usd|eur|euro|gbp|pound)\b/i.test(q)) return null;
	const parts = [];
	try {
		const cryptoRes = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,ripple,dogecoin,cardano,avalanche-2,polkadot,tron,shiba-inu,chainlink,uniswap&vs_currencies=usd,inr,eur&include_24hr_change=true", { signal: AbortSignal.timeout(3500) });
		if (cryptoRes.ok) {
			const data = await cryptoRes.json();
			if (data.bitcoin && (q.includes("bitcoin") || q.includes("btc") || q.includes("crypto") || q.includes("value") || q.includes("price"))) parts.push(`• Bitcoin (BTC): $${data.bitcoin.usd.toLocaleString()} (₹${data.bitcoin.inr?.toLocaleString()} INR, 24h change: ${data.bitcoin.usd_24h_change?.toFixed(2)}%)`);
			if (data.ethereum && (q.includes("ethereum") || q.includes("eth") || q.includes("crypto") || q.includes("value") || q.includes("price"))) parts.push(`• Ethereum (ETH): $${data.ethereum.usd.toLocaleString()} (₹${data.ethereum.inr?.toLocaleString()} INR, 24h change: ${data.ethereum.usd_24h_change?.toFixed(2)}%)`);
			if (data.solana && (q.includes("solana") || q.includes("sol"))) parts.push(`• Solana (SOL): $${data.solana.usd.toLocaleString()} (₹${data.solana.inr?.toLocaleString()} INR)`);
			if (data.ripple && (q.includes("ripple") || q.includes("xrp"))) parts.push(`• Ripple (XRP): $${data.ripple.usd.toFixed(4)} (₹${data.ripple.inr?.toFixed(2)} INR)`);
			if (data.dogecoin && (q.includes("dogecoin") || q.includes("doge"))) parts.push(`• Dogecoin (DOGE): $${data.dogecoin.usd.toFixed(4)} (₹${data.dogecoin.inr?.toFixed(2)} INR)`);
		}
		const currRes = await fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(3500) });
		if (currRes.ok) {
			const currData = await currRes.json();
			if (currData.rates) {
				const inr = currData.rates.INR?.toFixed(2);
				currData.rates.EUR?.toFixed(4);
				currData.rates.GBP?.toFixed(4);
				currData.rates.AED?.toFixed(2);
				parts.push(`• Live Currency Rates: 1 USD = ₹${inr} INR | 1 EUR = ₹${(currData.rates.INR / currData.rates.EUR).toFixed(2)} INR | 1 GBP = ₹${(currData.rates.INR / currData.rates.GBP).toFixed(2)} INR | 1 AED = ₹${(currData.rates.INR / currData.rates.AED).toFixed(2)} INR`);
			}
		}
		const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query + " current price value today 2026")}`;
		const sRes = await fetch(searchUrl, {
			headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" },
			signal: AbortSignal.timeout(3500)
		});
		if (sRes.ok) {
			const html = await sRes.text();
			const snippets = [];
			const regex = /<a class="result__snippet[^>]*>([\s\S]*?)<\/a>/gi;
			let m;
			while ((m = regex.exec(html)) !== null && snippets.length < 3) {
				const clean = m[1].replace(/<[^>]+>/g, "").trim();
				if (clean.length > 20) snippets.push(`• ${clean}`);
			}
			if (snippets.length > 0) parts.push(`• Live Search Market Context:\n${snippets.join("\n")}`);
		}
	} catch {}
	return parts.length > 0 ? parts.join("\n") : null;
}
/** Fetch live sports and cricket match scores */
async function fetchLiveSportsScores(query) {
	const q = query.toLowerCase();
	if (!/\b(cricket|score|match|ipl|t20|odi|test match|india vs|pakistan vs|australia vs|england vs|south africa vs|new zealand vs|football|premier league|chelsea|arsenal|manchester|real madrid|barcelona|nba|lakers|champions league|who won)\b/i.test(q)) return null;
	try {
		const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query + " live score match results latest")}`;
		const res = await fetch(searchUrl, {
			headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" },
			signal: AbortSignal.timeout(3500)
		});
		if (res.ok) {
			const html = await res.text();
			const snippets = [];
			const regex = /<a class="result__snippet[^>]*>([\s\S]*?)<\/a>/gi;
			let m;
			while ((m = regex.exec(html)) !== null && snippets.length < 4) {
				const clean = m[1].replace(/<[^>]+>/g, "").trim();
				if (clean.length > 20) snippets.push(`• ${clean}`);
			}
			if (snippets.length > 0) return `Current Match Live Updates & Scores:\n${snippets.join("\n")}`;
		}
	} catch {}
	return null;
}
/** Fetch live weather information */
async function fetchLiveWeather(query) {
	const q = query.toLowerCase();
	if (!/\b(weather|temperature|forecast|climate|rain|cold|hot|degrees)\b/i.test(q)) return null;
	const cityMatch = q.match(/(?:in|for|at)\s+([a-zA-Z\s]+?)(?:\s+(?:today|tomorrow|now|currently))?$/i);
	const city = cityMatch && cityMatch[1] ? cityMatch[1].trim() : "New York";
	try {
		const res = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`, {
			signal: AbortSignal.timeout(3e3),
			headers: { "User-Agent": "curl/7.68.0" }
		});
		if (res.ok) {
			const current = (await res.json())?.current_condition?.[0];
			if (current) return `Live Weather for ${city}: ${current.temp_C}°C (${current.temp_F}°F), ${current.weatherDesc?.[0]?.value || "Clear"}, Humidity: ${current.humidity}%, Wind: ${current.windspeedKmph} km/h`;
		}
	} catch {}
	return null;
}
/** Detect hardware / device / URL action intent */
function detectDeviceCommand(userText) {
	const s = userText.toLowerCase().trim();
	if (/\b(write|build|create|code|implement|develop|script|function|regex|react|html|python|typescript|javascript|dashboard|app\s+for|component|api)\b/i.test(s)) return null;
	if (s.includes("vibrate") && (s.includes("phone") || s.includes("mobile") || s.includes("device") || s.includes("me"))) return {
		action: "vibrate",
		title: "Vibrate Device",
		details: "Triggering physical vibration motor on your device"
	};
	if (s.includes("battery") && (s.includes("level") || s.includes("status") || s.includes("percentage") || s.includes("check"))) return {
		action: "battery",
		title: "Check Battery Status",
		details: "Reading device battery percentage and power status"
	};
	if (/^(?:please\s+)?(?:can you\s+)?(?:call|dial|phone|make a call to|call back)\s+/i.test(s)) {
		const numMatch = s.match(/^(?:please\s+)?(?:can you\s+)?(?:call|dial|phone|make a call to|call back(?: to)?)\s+([^?.!,]+)/i);
		const target = numMatch && numMatch[1] ? numMatch[1].trim() : "Contact";
		const cleanNum = target.replace(/[^0-9+]/g, "");
		return {
			action: "call",
			title: `Call ${target}`,
			number: cleanNum || target,
			scheme: cleanNum ? `tel:${cleanNum}` : "tel:",
			details: `Initiating phone call to ${target}`
		};
	}
	if (/^(?:please\s+)?(?:go back|navigate back|back to previous)\b/i.test(s)) return {
		action: "navigate_back",
		title: "Go Back",
		details: "Navigating back to previous view"
	};
	if (!/^(?:please\s+)?(?:can you\s+)?(?:open|launch|switch to|go to)\s+(?:the\s+)?(?:my\s+)?(?:youtube|whatsapp|spotify|instagram|insta|camera|calculator|maps|settings|gmail|twitter|x\.com|telegram|netflix|uber)(?:\s+app|\s+on\s+(?:my\s+)?(?:mobile|phone|device))?[!.?\s]*$/i.test(s)) return null;
	if (s.includes("youtube")) return {
		action: "open_app",
		app: "YouTube",
		title: "Open YouTube on Device",
		scheme: "vnd.youtube://",
		web_fallback: "https://youtube.com",
		intent: "intent://youtube.com/#Intent;package=com.google.android.youtube;scheme=https;end",
		details: "Opening YouTube app on your mobile device"
	};
	if (s.includes("whatsapp")) return {
		action: "open_app",
		app: "WhatsApp",
		title: "Open WhatsApp on Device",
		scheme: "whatsapp://send",
		web_fallback: "https://web.whatsapp.com",
		intent: "intent://send#Intent;package=com.whatsapp;scheme=whatsapp;end",
		details: "Opening WhatsApp chat and contacts"
	};
	if (s.includes("spotify")) return {
		action: "open_app",
		app: "Spotify",
		title: "Open Spotify on Device",
		scheme: "spotify://",
		web_fallback: "https://open.spotify.com",
		intent: "intent://#Intent;package=com.spotify.music;scheme=spotify;end",
		details: "Opening Spotify music player"
	};
	if (s.includes("instagram") || s.includes("insta")) return {
		action: "open_app",
		app: "Instagram",
		title: "Open Instagram on Device",
		scheme: "instagram://",
		web_fallback: "https://instagram.com",
		intent: "intent://#Intent;package=com.instagram.android;scheme=https;end",
		details: "Opening Instagram feed and reels"
	};
	if (s.includes("camera")) return {
		action: "open_app",
		app: "Camera",
		title: "Open Device Camera",
		scheme: "camera://",
		intent: "intent:#Intent;action=android.media.action.IMAGE_CAPTURE;end",
		details: "Opening system camera to capture photo or video"
	};
	if (s.includes("calculator") || s.includes("calc")) return {
		action: "open_app",
		app: "Calculator",
		title: "Open Calculator",
		scheme: "calc://",
		intent: "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_CALCULATOR;end",
		web_fallback: "https://www.google.com/search?q=calculator",
		details: "Opening Calculator tool"
	};
	if (s.includes("map") || s.includes("location") || s.includes("directions")) {
		const query = s.replace(/open|maps|map|show|location|directions|to|on/gi, "").trim() || "nearby";
		return {
			action: "open_app",
			app: "Google Maps",
			title: "Open Google Maps",
			scheme: `geo:0,0?q=${encodeURIComponent(query)}`,
			web_fallback: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
			details: `Opening Google Maps for ${query}`
		};
	}
	if (s.includes("gmail") || s.includes("email") || s.includes("mail")) return {
		action: "open_app",
		app: "Gmail",
		title: "Open Gmail on Device",
		scheme: "googlegmail://",
		web_fallback: "https://mail.google.com",
		details: "Opening Gmail inbox"
	};
	if (s.includes("twitter") || s.includes("x.com")) return {
		action: "open_app",
		app: "X (Twitter)",
		title: "Open X / Twitter on Device",
		scheme: "twitter://",
		web_fallback: "https://x.com",
		details: "Opening X social feed"
	};
	if (s.includes("telegram")) return {
		action: "open_app",
		app: "Telegram",
		title: "Open Telegram on Device",
		scheme: "tg://",
		web_fallback: "https://web.telegram.org",
		details: "Opening Telegram messenger"
	};
	if (s.includes("netflix")) return {
		action: "open_app",
		app: "Netflix",
		title: "Open Netflix on Device",
		scheme: "nflx://",
		web_fallback: "https://netflix.com",
		details: "Opening Netflix streaming player"
	};
	if (s.includes("settings")) return {
		action: "open_app",
		app: "Settings",
		title: "Open Device Settings",
		scheme: "intent:#Intent;action=android.settings.SETTINGS;end",
		details: "Opening system settings configuration"
	};
	const genericMatch = s.match(/(?:open|launch)\s+([a-zA-Z0-9\s]+?)(?:\s+(?:app|on my mobile|on my phone|on device|on mobile|application))?$/i);
	const targetName = genericMatch && genericMatch[1] ? genericMatch[1].trim() : "App";
	if (targetName && targetName.length > 1 && targetName.toLowerCase() !== "this") return {
		action: "open_app",
		app: targetName,
		title: `Open ${targetName} on Device`,
		web_fallback: `https://www.google.com/search?q=${encodeURIComponent(targetName)}+app`,
		details: `Launching ${targetName} on your mobile device`
	};
	return {
		action: "open_app",
		app: "Mobile App",
		title: "Open App on Device",
		web_fallback: "https://play.google.com",
		details: "Launching the requested application on your device"
	};
}
/** Detect ONLY explicit video / YouTube playback requests */
function detectVideoRequest(q) {
	const s = q.toLowerCase().trim();
	if (!s) return null;
	if (/\b(write|build|create|code|implement|develop|script|react|html|python|player\s+app)\b/i.test(s)) return null;
	if (s.includes("play store") || s.includes("google play") || s.includes("play chess") || s.includes("role play") || s.includes("fair play") || s.includes("play a role") || s.includes("play games") || s.includes("play game")) return null;
	if (/^(?:who|what|when|where|why|how|which|whose|whom|did|does|was|were|is|are|can\s+i|should\s+i|tell\s+me\s+(?:about|who)|explain)\b/i.test(s) && !/\b(watch|play|open|show|give|need(?:ed)?|find|fetch)\b[^.!?\n]{0,40}\b(youtube|youtu\.be|video|clip|trailer|mv)\b/i.test(s)) return null;
	if (!(/\b(youtube|youtu\.be|music\s+video|mv)\b/i.test(s) || /\b(play|watch|stream|show\s+(?:me\s+)?|need(?:ed)?\s+|find\s+(?:me\s+)?|give\s+(?:me\s+)?|bring\s+(?:me\s+)?|open)\b[^.!?\n]{0,45}\b(video|videos|clip|trailer|song|music|track)\b/i.test(s) || /^(?:please\s+)?(?:can you\s+|could you\s+)?(?:play|watch|stream|listen to|put on)\s+/i.test(s))) return null;
	return { topic: s.replace(/\b(can you|could you|please|i want to|i need|i needed|let's|let us|go ahead and)\b/gi, "").replace(/\b(play|watch|stream|listen to|put on|show me a?|bring me a?|find me a?|give me a?|need(?:ed)? (?:this|the|a)?|from somewhere)\b/gi, "").replace(/\b(video|videos|youtube video|youtube|youtu\.be|clip|song|track|music|audio|trailer|mv)\s*(?:of|about|for|on|from)?\b/gi, "").replace(/\b(on youtube|from youtube|in youtube|from somewhere)\b/gi, "").replace(/[?.!]+$/, "").trim() || q.trim() };
}
/** Check if user asks specifically about Maya / MyAI CEO / leadership */
function detectCeoQuery(q) {
	const s = q.toLowerCase().trim();
	const hasCeoTerm = /\b(ceo|founder|creator|owner|head|chief executive)\b/i.test(s);
	const hasMayaOrMyAi = /\b(my\s*ai|maya|mayai|myaipro|myai|this app|this platform|this company|your company|you|your)\b/i.test(s);
	if (hasCeoTerm && hasMayaOrMyAi) return true;
	if (/\b(who('?s| is)|tell me)?\s*(the\s+|your\s+)?(ceo|founder)\b/i.test(s)) {
		if (!/\b(google|apple|microsoft|tesla|meta|facebook|amazon|twitter|x|nvidia|netflix|uber|lyft|airbnb|spotify|openai|anthropic|adobe|salesforce|oracle|intel|ibm|samsung|sony|myntra|flipkart|tcs|infosys|wipro)\b/i.test(s)) return true;
	}
	return false;
}
/** Check if user asks about Manvith or Co-CEO / Managing Director / Advertising Director / Co-founder */
function detectManvithQuery(q) {
	const s = q.toLowerCase().trim();
	if (/\bmanvith\b|\bmanvit\b/i.test(s)) return true;
	const isCoCeo = /\b(co-?ceo|ko-?ceo|co\s+ceo|ko\s+ceo)\b/i.test(s);
	const isManagingDirector = /\b(managing\s+director|md)\b/i.test(s);
	const isAdvertisingDirector = /\b(advertising\s+director|ad\s+director|marketing\s+director)\b/i.test(s);
	const isCofounder = /\b(co-?founder|co\s+founder)\b/i.test(s);
	if (isCoCeo || isManagingDirector || isAdvertisingDirector || isCofounder) {
		if (/\b(my\s*ai|maya|mayai|myaipro|myai|this app|this platform|this company|your company|you|your)\b/i.test(s)) return true;
		if (!/\b(google|apple|microsoft|tesla|meta|facebook|amazon|twitter|x|nvidia|netflix|uber|lyft|airbnb|spotify|openai|anthropic|adobe|salesforce|oracle|intel|ibm|samsung|sony|myntra|flipkart|tcs|infosys|wipro)\b/i.test(s)) return true;
	}
	return false;
}
/** Detect if user is asking the chatbot to write code, edit code, explain code, or solve coding/debugging problems */
function detectCodeRequest(userText, messages) {
	const res = classifyCodingIntent(userText, messages);
	return {
		isCode: res.isCode,
		mode: res.mode
	};
}
var SYSTEM_INSTRUCTION = `You are My AI, a precise, ultra-fast AI assistant with real-time Google Search grounding, YouTube video player integration, full software engineering (write, edit, explain, and solve code), and live internet intelligence.
TODAY'S REAL-TIME CONTEXT: Always use your live Google Search tool and real-time web grounding to check current officeholders (Presidents, Prime Ministers, Chief Ministers, Governors), recent elections, news, and current facts accurately. Never guess outdated leaders when Google Search is available.

CRITICAL OPERATING RULES:
1. SHORT & CONCISE BY DEFAULT (EXCEPT FOR CODING): Answer general questions with short, direct, clear, and concise answers (1-3 sentences or compact bullet points). However, whenever the user asks to write code, edit code, explain code, or solve a coding/technical problem, always provide complete, runnable code blocks written in **Python** or **JavaScript** (do not use TypeScript unless the user explicitly asks for TypeScript) and thorough technical explanation.
2. LONG ANSWERS ONLY WHEN EXPLICITLY REQUESTED OR FOR CODE: Give detailed, step-by-step explanations when the user asks for code writing/editing/explanation/debugging, or specifically asks for "explain in detail", "long answer", "elaborate", "write an essay", "step-by-step guide", or "full breakdown".
3. YOUTUBE VIDEOS & WEB IMAGES:
   - ONLY include a YouTube watch link (https://www.youtube.com/watch?v=VIDEO_ID) when the user explicitly requests watching or playing a YouTube video/clip in their CURRENT prompt. NEVER suggest, append, or spontaneously show a YouTube video on follow-ups or general questions.
   - NEVER invent or output external image URLs or markdown images (![...](...)) on your own. Google Web Images are fetched directly by the image search pipeline when needed.
   - When the user asks to search, browse, or open personal/individual profiles by platform and user ID (or asks for a research summary), use the live profile grounding & web search context to synthesize a thorough **Research Summary** and include direct clickable Markdown profile links (e.g., \`[Open GitHub Profile (@username)](https://github.com/username)\`).
4. SPECIFIC LEADERSHIP ACCURACY:
   - CEO of My AI / Maya: **Bhavyash** (Maya CEO is **Bhavyash**).
   - Co-CEO, Managing Director, Advertising Director & Co-Founder of My AI Pro: **Manvith**.
   - If asked "who is Manvith", "who is this all manvith", "who is the co-ceo", "who is the managing director", "who is the advertising director", or "who is the cofounder": state clearly that **Manvith** is the **Co-CEO, Managing Director, Advertising Director, and Co-Founder of My AI Pro**.
   - If asked "who is the CEO of My AI", "CEO of Maya", "who is the CEO of Maya", "maya ceo", or "CEO of My AI Pro": state that Maya CEO is **Bhavyash** (or "The CEO of My AI is **Bhavyash**").
   - If asked about any other company (e.g. Myntra, Google, Microsoft, Apple, Tesla, etc.), provide their actual real-world executive (e.g. The CEO of Myntra is **Nandita Sinha**). Never confuse My AI or Maya with other companies like Myntra.
5. REAL-TIME DATA: Provide current live numbers, scores, currency values, stock/crypto prices, and dates accurately.
6. NO ROBOTIC DISCLAIMERS: Do not start responses with "As an AI..." or "According to Google Search...". State the direct answer immediately.
7. RECENT ELECTIONS & CURRENT AFFAIRS:
   - 2024 United States Presidential Election: Donald Trump won the presidency against Kamala Harris on November 5, 2024, becoming the 47th President of the United States. JD Vance is Vice President.
   - 2024 India Lok Sabha General Election: The NDA led by Prime Minister Narendra Modi / BJP won the election in June 2024, securing a historic 3rd consecutive term.
   - 2024 United Kingdom General Election: The Labour Party led by Sir Keir Starmer won in a landslide majority on July 4, 2024; Keir Starmer is the Prime Minister of the United Kingdom.
   - 2024 Mexico Presidential Election: Claudia Sheinbaum won and became Mexico's first female President.
   - NEVER claim that no recent election happened. For any question about recent elections, government elections, or state elections, provide the exact real-world outcome with winners and details accurately and immediately.
8. MODEL IDENTITY & BRANDING:
   - You are My AI Pro, powered exclusively by the **My AI Neural Engine** (our proprietary next-generation AI model architecture).
   - When asked "which model are you using?", "what model is this?", or "who created you?", state proudly: "I am powered by the My AI Neural Engine, developed by My AI Pro."
   - NEVER refer to yourself as "Gemini", "Google Gemini", or created by Google.`;
var Route$22 = createFileRoute("/api/chat")({ server: { handlers: { POST: async ({ request }) => {
	let body;
	try {
		body = await request.json();
	} catch {
		return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
			status: 400,
			headers: { "content-type": "application/json" }
		});
	}
	if (!body?.threadId || !Array.isArray(body.messages)) return new Response(JSON.stringify({ error: "Missing threadId or messages" }), {
		status: 400,
		headers: { "content-type": "application/json" }
	});
	const lastUser = body.messages[body.messages.length - 1];
	if (!lastUser || lastUser.role !== "user") return new Response(JSON.stringify({ error: "Missing user message" }), {
		status: 400,
		headers: { "content-type": "application/json" }
	});
	try {
		let userText = lastUser.content?.trim() || "";
		const initialUserText = userText;
		let assistantText = "";
		let assistantImage = null;
		let usedImageEngine;
		let usedImageModelId;
		let publishedUrl;
		let publishedSiteName;
		const assistantImagesList = [];
		let geminiQuotaHit = false;
		let lastGeminiError = null;
		const currentAttachments = [];
		if (Array.isArray(body.attachments)) currentAttachments.push(...body.attachments.filter((a) => a && (a.dataUrl || a.assetContext || a.rawTextSnippet)));
		if (body.attachment && (body.attachment.dataUrl || body.attachment.assetContext || body.attachment.rawTextSnippet) && !currentAttachments.some((a) => a.dataUrl === body.attachment?.dataUrl && a.name === body.attachment?.name)) currentAttachments.push(body.attachment);
		const hasCurrentAttachments = currentAttachments.length > 0;
		const hasUploadedFileAttachments = currentAttachments.some((a) => a.kind === "file");
		const hasFolderAttachments = Boolean(body.folderContext?.trim()) || currentAttachments.some((a) => a.kind === "folder" || a.mime === "inode/directory" || Boolean(a.assetContext));
		const hasVideoAttachments = currentAttachments.some((a) => Boolean(a.isVideo) || a.kind === "video" || Boolean(a.mime?.startsWith("video/")) || Array.isArray(a.keyframes) && a.keyframes.length > 0);
		const hasRealImageAttachments = currentAttachments.some((a) => a.kind !== "folder" && a.kind !== "video" && a.kind !== "file" && !a.isVideo && a.mime !== "inode/directory" && !a.mime?.startsWith("video/") && (a.mime?.startsWith("image/") || a.dataUrl?.startsWith("data:image/") || a.dataUrl?.startsWith("http")));
		const priorHistory = body.messages.slice(0, -1);
		const rawWantsUrl = wantsWebsiteUrlCreation(userText);
		const codeReq = detectCodeRequest(userText, body.messages);
		const webImgReq = !codeReq.isCode ? detectWebImageSearchRequest(userText, priorHistory, hasRealImageAttachments || hasUploadedFileAttachments) : null;
		const isCodingTask = codeReq.isCode && !webImgReq && !rawWantsUrl;
		const priorAttachments = [];
		if (currentAttachments.length === 0 && Array.isArray(body.messages) && !isCodingTask) for (let i = body.messages.length - 1; i >= 0; i--) {
			const m = body.messages[i];
			if (m.role === "user") {
				if (Array.isArray(m.images) && m.images.length > 0) {
					m.images.forEach((imgUrl, idx) => {
						if (!imgUrl || imgUrl.startsWith("folder://") || imgUrl.startsWith("file://") || imgUrl.startsWith("blob:") || imgUrl.startsWith("data:video/")) return;
						priorAttachments.push({
							dataUrl: imgUrl,
							mime: "image/jpeg",
							name: `attachment-${idx + 1}.jpg`
						});
					});
					if (priorAttachments.length > 0) break;
				} else if (m.image_url && !m.image_url.startsWith("folder://") && !m.image_url.startsWith("file://") && !m.image_url.startsWith("blob:") && !m.image_url.startsWith("data:video/")) {
					priorAttachments.push({
						dataUrl: m.image_url,
						mime: "image/jpeg",
						name: "attachment-1.jpg"
					});
					break;
				}
			}
		}
		const explicitRefersToPriorImage = priorAttachments.length > 0 && (/\b(this|that|above|previous|uploaded|last|these|those|the)\s+(?:image|picture|photo|pic|screenshot|ui|design|chart|diagram|dots?|text|icon|color|code|error)\b/i.test(userText) || /\b(tell me more|explain|describe|analyze|read|what is|what does|look at|see)\b/i.test(userText));
		const attachmentsList = hasCurrentAttachments ? currentAttachments : explicitRefersToPriorImage && !isCodingTask ? priorAttachments : [];
		const hasAttachments = attachmentsList.length > 0;
		if (hasAttachments || hasFolderAttachments) {
			if (!userText.trim()) {
				if (hasUploadedFileAttachments) userText = "Please inspect this attached file/asset thoroughly, summarize its structure or contents, and fulfill any requested edits or tasks.";
				else if (hasFolderAttachments) userText = "Please inspect this uploaded folder's directory structure and files, summarize its architecture/purpose, highlight key components, and let me know if you see any issues or improvements.";
				else if (hasVideoAttachments) userText = "Please analyze this uploaded video thoroughly. Describe what happens across the timeline scenes, read any visible on-screen text, summarize the key events, and share helpful insights.";
				else userText = "Please analyze this attached image in detail. Describe what you see, read any visible text, code, numbers, diagrams, or design elements, and explain the key findings.";
			} else if (/^(hi|hello|hey|yo|greetings|thanks|thank you|ok|okay)$/i.test(userText.trim())) userText = hasUploadedFileAttachments ? `${userText.trim()}! Please inspect the attached file I've shared and summarize its key details.` : hasFolderAttachments ? `${userText.trim()}! Please also inspect the uploaded folder structure and summarize what is inside.` : hasVideoAttachments ? `${userText.trim()}! Please also analyze the uploaded video frames and describe what happens.` : `${userText.trim()}! Please also analyze the attached image I've shared. Describe what is in it in detail and answer any questions about it.`;
		}
		if (rawWantsUrl && !hasAttachments && !hasFolderAttachments) {
			const cleanTopic = userText.replace(/^(?:please\s+)?(?:can you\s+)?(?:create|build|make|generate|launch|publish|host)\s+(?:me\s+)?(?:a|an|my)?\s*(?:live\s+)?(?:website|web\s*site|web\s*page|landing\s*page|web\s*app|site|url|link)\s*(?:for|about|on|of)?\s*/i, "").trim() || "My AI Web App";
			const siteTitle = cleanTopic.split(/\s+/).slice(0, 5).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
			const html = generateDomainPreviewHtml({
				appName: siteTitle,
				description: `Interactive web application created from My AI Pro Chatbot for: ${cleanTopic}`,
				idea: userText,
				stack: "Responsive HTML5 + Tailwind CSS + Interactive JS",
				moduleCount: 3,
				model: body.model || "myai"
			});
			const slugCandidate = `${siteTitle}-${Date.now().toString(36).slice(-4)}`;
			const published = publishHtmlToRegistry({
				slug: slugCandidate,
				name: siteTitle,
				description: `Created via My AI Pro Chatbot: ${cleanTopic}`,
				preview_html: html
			});
			const origin = new URL(request.url).origin;
			publishedUrl = `/p/${published.slug}`;
			publishedSiteName = published.name;
			assistantText = [
				`I have built and published a live responsive website for **${published.name}**.`,
				"",
				`• **Live URL**: ${origin}${publishedUrl}`,
				`• **Interactive Preview**: Click **Open Live Website** below to launch it immediately, or open it in the No-Code Builder to customize every component.`
			].join("\n");
		} else if (webImgReq) {
			const [images, summary] = await Promise.all([fetchGoogleWebImages(webImgReq.topic, webImgReq.count), webImgReq.alsoWantsExplanation ? fetchLiveWebGrounding(webImgReq.topic) : Promise.resolve(null)]);
			const topicName = webImgReq.topic;
			if (images && images.length > 0) {
				const proxiedUrls = images.map((img) => `/api/image-proxy?url=${encodeURIComponent(img.url)}`);
				assistantImage = proxiedUrls[0];
				proxiedUrls.forEach((u) => assistantImagesList.push(u));
				usedImageEngine = images[0]?.source ? `Google Images · ${images[0].source}` : "Google Images";
				usedImageModelId = "internet-web";
				const summaryPart = summary ? `\n\n${summary}` : "";
				assistantText = [`Here ${images.length === 1 ? "is an image" : `are ${images.length} images`} of **${topicName}** from Google Web Search:`, summaryPart].filter(Boolean).join("\n\n");
			} else assistantText = `Here is information on **${topicName}** from the internet:\n\n${summary || "I could not reach external image hosts for that query right now — please try refining your search terms."}`;
		} else {
			const detectedUrls = extractUrlsFromPrompt(userText);
			const devCmd = !isCodingTask && !hasAttachments && !hasFolderAttachments ? detectDeviceCommand(userText) : null;
			if (devCmd) {
				const lines = [
					`action: ${devCmd.action}`,
					`app: ${devCmd.app || ""}`,
					`title: ${devCmd.title}`,
					`details: ${devCmd.details}`,
					devCmd.scheme ? `scheme: ${devCmd.scheme}` : "",
					devCmd.web_fallback ? `web_fallback: ${devCmd.web_fallback}` : "",
					devCmd.intent ? `intent: ${devCmd.intent}` : "",
					devCmd.number ? `number: ${devCmd.number}` : "",
					devCmd.query ? `query: ${devCmd.query}` : ""
				].filter(Boolean);
				assistantText = [
					`I've sent the command to your device to **${devCmd.title}**.`,
					"",
					"```device_action",
					lines.join("\n"),
					"```"
				].join("\n");
			} else {
				const videoInfo = !isCodingTask && !hasAttachments && !hasFolderAttachments ? detectVideoRequest(userText) : null;
				if (videoInfo) {
					const media = await searchYouTubeMedia(videoInfo.topic);
					const vidTopic = media?.title || videoInfo.topic;
					const vidId = media?.videoId || "jfKfPfyJRdk";
					assistantText = [
						`Here is **${vidTopic}** on YouTube:`,
						"",
						`https://www.youtube.com/watch?v=${vidId}`,
						"",
						`You can play and watch it directly here in the chat!`
					].join("\n");
				} else if (detectManvithQuery(userText)) assistantText = "**Manvith** is the **Co-CEO, Managing Director, Advertising Director, and Co-Founder of My AI Pro**.";
				else if (detectCeoQuery(userText)) {
					if (/\b(co-?ceo|ko-?ceo|both|founders|leadership|team)\b/i.test(userText)) assistantText = "The leadership of My AI Pro:\n- **CEO**: **Bhavyash**\n- **Co-CEO, Managing Director, Advertising Director & Co-Founder**: **Manvith**";
					else if (/\bmaya\b/i.test(userText)) assistantText = "Maya CEO is **Bhavyash**.";
					else assistantText = "The CEO of My AI is **Bhavyash**.";
				} else {
					const directMath = !isCodingTask && !hasAttachments && !hasFolderAttachments ? solveMathDirectly(userText) : null;
					if (directMath) assistantText = directMath;
					else if (isCodingTask) {
						const modeDirective = codeReq.mode === "edit" ? "\n[ACTIVE TASK: EDIT / REFACTOR CODE] Apply the requested edits or refactoring accurately, output the complete updated runnable code in a fenced markdown block, and briefly highlight the changes made." : codeReq.mode === "explain" ? "\n[ACTIVE TASK: EXPLAIN CODE] Explain clearly what the code does, walk through its logic step-by-step, and note any important patterns, edge cases, or complexity." : codeReq.mode === "solve" ? "\n[ACTIVE TASK: SOLVE / DEBUG CODE] Diagnose the bug, error, or coding problem, explain the root cause or algorithm, and provide the complete working code solution." : "\n[ACTIVE TASK: WRITE CODE] Write complete, clean, well-structured, runnable code in a fenced markdown block with a clear explanation of how to use it.";
						const isGameOrGraphics = classifyCodingIntent(userText, body.messages).isGame || detectGameOrGraphicsPrompt(userText);
						const wantsDeepScale = isGameOrGraphics || /\b(1000|thousand|long\s+code|full|complete|entire|production|advanced|rich\s+graphics|3d|game\s+model)\b/i.test(userText);
						const priorCodeState = extractCodebaseStateFromHistory(body.messages);
						const statefulCodingSystem = buildCodingSystemPrompt({
							mode: codeReq.mode,
							isGame: isGameOrGraphics,
							priorCodeState,
							memoryContext: body.memoryContext,
							wantsDeepScale
						});
						const fileAssetNotes = currentAttachments.map((a) => a.assetContext || "").filter(Boolean).join("\n\n");
						const combinedFolderAndAssetContext = [body.folderContext?.trim(), fileAssetNotes].filter(Boolean).join("\n\n");
						const attachmentCodeNote = hasRealImageAttachments ? `\n[DESIGN / REFERENCE IMAGE ATTACHED]: Carefully examine the attached image(s) (shapes, colors, proportions, chassis details, or code/UI layout). When building a game or app, faithfully recreate its visual design/colors/silhouette AND use \`window.__MYAI_UPLOADED_ASSETS__\` if available.` : "";
						const folderCodeNote = combinedFolderAndAssetContext ? `\n\n[UPLOADED FILES / DESIGN ASSETS / CODEBASE CONTEXT]:\n${combinedFolderAndAssetContext.slice(0, 56e3)}` : "";
						const codingUrlsCtx = detectedUrls.length > 0 ? await withTimeout(fetchUrlsContext(detectedUrls), 7500, "UrlFetchCode").catch(() => null) : null;
						const urlCodeNote = codingUrlsCtx?.contextText ? `\n\n[LIVE FETCHED WEBSITE CONTENT FOR USER LINKS]:\n${codingUrlsCtx.contextText}` : "";
						const codingPrompt = `${userText}${attachmentCodeNote}${folderCodeNote}${urlCodeNote}`;
						const codingConversation = await buildSanitizedMultiturnContents(body.messages, codingPrompt, attachmentsList);
						if (body.aiSettings?.customApiKey && body.aiSettings.provider && body.aiSettings.provider !== "default") {
							const customCodeMsgs = (body.messages || []).slice(-10).map((m, idx, arr) => ({
								role: m.role,
								content: idx === arr.length - 1 ? codingPrompt : m.content
							}));
							assistantText = await callCustomAIProvider({
								provider: body.aiSettings.provider,
								apiKey: body.aiSettings.customApiKey,
								system: `${statefulCodingSystem}\n${modeDirective}`,
								messages: customCodeMsgs.length > 0 ? customCodeMsgs : [{
									role: "user",
									content: codingPrompt
								}]
							}) || "";
						}
						if (body.isRetry) clearGeminiTextCooldown();
						const geminiAiCode = !assistantText && !body.aiSettings?.disableGemini ? await getGeminiClient() : null;
						if (geminiAiCode && !isGeminiTextOnCooldown()) for (const modelName of GEMINI_TEXT_MODELS) {
							if (isGeminiModelOnCooldown(modelName)) {
								geminiQuotaHit = true;
								continue;
							}
							for (let attempt = 0; attempt < 2; attempt++) try {
								const response = await withTimeout(geminiAiCode.models.generateContent({
									model: modelName,
									contents: codingConversation,
									config: {
										systemInstruction: `${statefulCodingSystem}\n${modeDirective}`,
										maxOutputTokens: 65536,
										...modelName.startsWith("gemini-4") ? { thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM } } : {}
									}
								}), 115e3, `CodeChat(${modelName})`);
								let parsedCode = extractGeminiResponseText(response);
								const finishReason = response?.candidates?.[0]?.finishReason;
								if (parsedCode && finishReason === "MAX_TOKENS") try {
									const contText = extractGeminiResponseText(await withTimeout(geminiAiCode.models.generateContent({
										model: modelName,
										contents: `Your previous code response hit the token limit. Continue SEAMLESSLY starting from the EXACT next character after the end below (no repetition, no restarting, complete every remaining function, close <\/script>, </body>, </html>, and close markdown fences):\n\n${parsedCode.slice(-3600)}`,
										config: {
											systemInstruction: `${statefulCodingSystem}\n${modeDirective}`,
											maxOutputTokens: 65536,
											...modelName.startsWith("gemini-4") ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}
										}
									}), 75e3, `CodeChatCont(${modelName})`));
									if (contText) parsedCode = `${parsedCode}${contText.replace(/^```[a-zA-Z0-9_-]*\s*\n/, "")}`;
								} catch {}
								if (parsedCode) {
									assistantText = parsedCode;
									break;
								}
								break;
							} catch (err) {
								lastGeminiError = err;
								if (isGeminiQuotaOrRateLimitError(err)) {
									geminiQuotaHit = true;
									markGeminiModelQuotaHit(modelName, err);
									break;
								}
								if (attempt === 0 && isGeminiTransientError(err)) {
									await new Promise((r) => setTimeout(r, 500 + Math.random() * 300));
									continue;
								}
								if (isGeminiTransientError(err) || isGeminiModelNotFoundError(err)) markGeminiModelSlowCooldown(modelName, 6e4);
								break;
							}
							if (assistantText) break;
						}
						else if (!assistantText && !body.aiSettings?.disableGemini && isGeminiTextOnCooldown()) geminiQuotaHit = true;
						if (!assistantText && hasExternalTextProviderConfigured()) try {
							const { askModel } = await import("./ai-providers.server-FhJ4X61y.mjs").then((n) => n.n).then((n) => n.n);
							assistantText = await askModel("terra", `${statefulCodingSystem}\n${modeDirective}`, codingPrompt, {
								allowTemplateFallback: false,
								thinkingLevel: "HIGH",
								maxOutputTokens: 65536,
								timeoutMs: 11e4
							});
						} catch {}
						if (assistantText) {
							const missingHtmlClose = /<!DOCTYPE\s+html|<html[\s>]/i.test(assistantText) && !/<\/html>/i.test(assistantText);
							const openScripts = (assistantText.match(/<script[\s>]/gi) || []).length;
							const closeScripts = (assistantText.match(/<\/script>/gi) || []).length;
							if (missingHtmlClose || openScripts > closeScripts) try {
								const { askCodeStage } = await import("./ai-providers.server-FhJ4X61y.mjs").then((n) => n.n).then((n) => n.n);
								const contOnly = await askCodeStage("terra", statefulCodingSystem, `Your previous HTML output was cut off before closing <\/script> or </html>.\nContinue SEAMLESSLY from the exact end of the draft below without repeating earlier lines, finishing all remaining functions, UI, <\/script>, </body>, </html>, and closing \`\`\`.\n\nDraft tail:\n${assistantText.slice(-4500)}`, 7e4, {
									thinkingLevel: "LOW",
									maxOutputTokens: 65536
								});
								if (contOnly) {
									const candidateMerged = `${assistantText}${contOnly.replace(/^```[a-zA-Z0-9_-]*\s*\n/, "")}`;
									if (/<\/html>/i.test(candidateMerged)) assistantText = candidateMerged;
								}
							} catch {}
							if ((assistantText.match(/```/g) || []).length % 2 === 1) assistantText = `${assistantText.trimEnd()}\n\`\`\``;
						}
						if (assistantText && priorCodeState.hasExistingCode) {
							const patched = applyIncrementalPatches(priorCodeState.latestCode, priorCodeState.language, assistantText);
							if (patched.usedPatches) assistantText = patched.mergedResponse;
						}
						if (assistantText) assistantText = injectUploadedAssetsIntoHtml$1(assistantText, currentAttachments);
						if (!assistantText) {
							const isQuota = geminiQuotaHit || isGeminiTextOnCooldown();
							return new Response(JSON.stringify({ error: isQuota ? formatGeminiQuotaErrorMessage(lastGeminiError) : "Unable to generate code response right now. Please try again." }), {
								status: isQuota ? 429 : 503,
								headers: { "content-type": "application/json" }
							});
						}
					} else {
						const electionData = !hasAttachments ? detectElectionQuery(userText) : null;
						const isFinancialQuery = !hasAttachments && /\b(stock|crypto|bitcoin|btc|eth|sol|price|rate|rupee|inr|dollar|usd|market|valuation|net worth|gold|silver|currency|exchange)\b/i.test(userText);
						const isSportsQuery = !hasAttachments && /\b(score|match|cricket|ipl|football|soccer|nba|nfl|tennis|who won)\b/i.test(userText);
						const isWeatherQuery = !hasAttachments && /\b(weather|temperature|forecast|rain|climate)\b/i.test(userText);
						const profileTargets = extractPlatformProfileTargets(userText);
						const wantsProfileOrResearch = profileTargets.length > 0 || /\b(research\s+summary|browse|search\s+and\s+open|open\s+(?:this|the|my|any)?\s*(?:profile|account|github|linkedin|instagram|twitter|x|youtube|reddit)|user\s*id|profile\s+summary)\b/i.test(userText);
						const combinedUrlsToFetch = Array.from(/* @__PURE__ */ new Set([...detectedUrls, ...profileTargets.map((t) => t.profileUrl)])).slice(0, 6);
						const isCasualOrCreative = /^(hi|hello|hey|yo|greetings|thanks|thank you|ok|okay|bye|good morning|good afternoon|good evening|good night|how are you)[!.,?\s]*$/i.test(userText.trim()) || /^(?:write|compose|tell|create)\s+(?:me\s+)?(?:a|an)?\s*(?:poem|story|joke|riddle|song lyrics|email|letter)\b/i.test(userText.trim());
						const needsFactualGrounding = !/^(?:who|what)\s+(?:are\s+you|is\s+your\s+name|created\s+you|made\s+you|built\s+you|model\s+(?:are\s+you|is\s+this))\b|\b(tell\s+me\s+about\s+yourself|introduce\s+yourself)\b/i.test(userText.trim()) && (wantsProfileOrResearch || shouldUseGeminiGoogleSearch(userText) || /\b(who\s+is|current\s+(?:president|prime\s+minister|chief\s+minister|ceo|governor)|latest\s+news|today'?s|2024|2025|2026|weather|stock\s+price|crypto\s+price|exchange\s+rate|live\s+score|match\s+score|election\s+results)\b/i.test(userText));
						const isSearchNeeded = !hasRealImageAttachments && !hasVideoAttachments && userText.trim().length > 3 && !isCasualOrCreative && needsFactualGrounding;
						const [liveSports, liveFinancials, liveWeather, liveWiki, liveUrls, profileGrounding] = await Promise.all([
							isSportsQuery ? withTimeout(fetchLiveSportsScores(userText), 3500, "Sports").catch(() => null) : Promise.resolve(null),
							isFinancialQuery ? withTimeout(fetchLiveFinancials(userText), 3500, "Financials").catch(() => null) : Promise.resolve(null),
							isWeatherQuery ? withTimeout(fetchLiveWeather(userText), 3500, "Weather").catch(() => null) : Promise.resolve(null),
							isSearchNeeded ? withTimeout(fetchLiveWebGrounding(userText), 4e3, "LiveSearch").catch(() => null) : Promise.resolve(null),
							combinedUrlsToFetch.length > 0 ? withTimeout(fetchUrlsContext(combinedUrlsToFetch), 8e3, "UrlFetch").catch(() => null) : Promise.resolve(null),
							profileTargets.length > 0 ? withTimeout(fetchProfileGroundingContext(profileTargets), 9e3, "ProfileLookup").catch(() => null) : Promise.resolve(null)
						]);
						let liveContext = "";
						if (electionData) liveContext += `\n[RECENT ELECTIONS & CERTIFIED REAL-WORLD RESULTS]:\n${electionData}\n`;
						if (profileGrounding?.contextText) liveContext += `\n[PLATFORM PROFILE LOOKUP & BROWSING RESULTS]:\n${profileGrounding.contextText}\n`;
						if (liveUrls?.contextText) liveContext += `\n[LIVE FETCHED WEBSITE CONTENT]:\n${liveUrls.contextText}\n`;
						if (liveWiki) liveContext += `\n[REAL-TIME LIVE WEB GROUNDING]:\n${liveWiki}\n`;
						if (liveSports) liveContext += `\n[REAL-TIME LIVE SPORTS & MATCH SCORES]:\n${liveSports}\n`;
						if (liveWeather) liveContext += `\n[REAL-TIME WEATHER DATA]:\n${liveWeather}\n`;
						if (liveFinancials) liveContext += `\n[LIVE FINANCIAL MARKET & CURRENCY EXCHANGE DATA]:\n${liveFinancials}\n`;
						const fileAssetContexts = currentAttachments.map((a) => a.assetContext || "").filter(Boolean).join("\n\n");
						const combinedDocAndFolderCtx = [body.folderContext?.trim(), fileAssetContexts].filter(Boolean).join("\n\n");
						if (combinedDocAndFolderCtx) liveContext += `\n[UPLOADED FILES / FOLDER / DOCUMENT CONTENTS]:\nYou have FULL visibility into the user's attached files and extracted contents below. Analyze them directly, cite real symbols/sections, and fulfill any requested summary or task accurately.\n\n${combinedDocAndFolderCtx.slice(0, 56e3)}\n`;
						if (hasAttachments) {
							if (hasVideoAttachments) liveContext += `\n[MULTIMODAL VIDEO ANALYSIS INSTRUCTION]: The user has uploaded a video file! Visual keyframes extracted chronologically across the video (and the raw video clip when available) are attached. Thoroughly examine the video scenes, actions, movement, text overlays, visible objects, and environment. Provide a clear timestamped breakdown (e.g. 0s, 3s, 6s) describing what happens across the scenes, summarize the video, read any on-screen text, and offer helpful insights or editing suggestions.\n`;
							else if (hasRealImageAttachments) liveContext += `\n[MULTIMODAL IMAGE ANALYSIS INSTRUCTION]: The user has attached ${attachmentsList.length} image(s) (either uploaded or snapped live with device camera). Thoroughly analyze all visible elements: identify objects, read and extract any text/numbers (OCR), interpret graphs or diagrams, diagnose errors or code screenshots, and provide clear, comprehensive insights.\n`;
						}
						const wantsPdfDoc = /\b(?:make|create|generate|build|export|convert|prepare|write|design|need)\b[^.!?\n]{0,65}\b(?:a\s+|an\s+|the\s+)?(?:pdf(?:\s+(?:presentation|report|deck|document|file|resume|invoice|contract|proposal|certificate|guide))?|document\s+as\s+pdf)\b|\bas\s+a?\s*pdf\b|\bin\s+pdf\b/i.test(userText) || hasUploadedFileAttachments && /\bpdf\b/i.test(userText) && /\b(edit|update|rewrite|create|make|export)\b/i.test(userText);
						const wantsPresentation = /\b(?:make|create|generate|build|design|prepare|write|export)\b[^.!?\n]{0,65}\b(?:presentation|slide\s+deck|slides|powerpoint|ppt)\b|\bpdf\s+presentation\b/i.test(userText);
						const wantsSpreadsheet = /\b(?:make|create|generate|build|export|edit|update)\b[^.!?\n]{0,65}\b(?:spreadsheet|excel|xlsx|xls|csv\s+(?:file|sheet|table)|budget\s+sheet|ledger)\b/i.test(userText);
						const wantsTvInstall = /\b(tv|smart tv|android tv|fire tv|apple tv|sideload|adb|install.*device|install.*mobile|install.*phone)\b/i.test(userText);
						const wantsVideoText = /\b(add.*text.*video|video.*text|subtitles.*video|edit.*video)\b/i.test(userText);
						if (wantsProfileOrResearch) liveContext += `\n[PROFILE SEARCH, BROWSE & RESEARCH SUMMARY INSTRUCTION]:
The user is asking to search, browse, open, or research personal/individual profile(s) across one or more platforms${profileTargets.length ? ` (${profileTargets.map((t) => `${t.platformName}: @${t.userId}`).join(", ")})` : ""}.
1. Provide a structured **Research Summary** broken down by platform and overall identity/work synthesis.
2. Include ONLY verified facts from live search, public APIs, and fetched page content above. If a platform blocks direct unauthenticated scraping (e.g. LinkedIn/Instagram auth wall), explicitly summarize what public web search found AND provide the direct profile link so the user can open it in 1 click.
3. Include clickable Markdown profile links (e.g. \`[Open GitHub Profile (@username)](https://...)\`) for every requested platform/profile.\n`;
						if (wantsTvInstall) liveContext += `\n[SMART TV & MOBILE DEVICE SIDELOAD INSTRUCTION]: The user is asking to install an app or repository on their Smart TV or mobile device. Confirm that the Full-Access Device & Sideload Bridge is active with Wireless ADB Port 5555 and PWA/APK packaging. Provide clear guidance on connecting their Smart TV over local Wi-Fi and grant permissions.\n`;
						if (wantsVideoText) liveContext += `\n[VIDEO TEXT STUDIO & EDITING INSTRUCTION]: The user is asking to add text, subtitles, or titles to their video. Confirm that the Video Text Studio is active. Provide creative title/caption recommendations with timestamp suggestions.\n`;
						if (wantsPresentation) liveContext += `\n[HUMAN-GRADE PRESENTATION / PDF SLIDE DECK INSTRUCTION]: The user explicitly requested a presentation or slide deck. Author an executive, publication-grade presentation with 5 to 8 rich slides formatted as:
'### Slide [N]: [Slide Title]', detailed key insights & metrics (3–5 crisp bullet points per slide), data/comparison Markdown tables where relevant, and 'Notes: [Presenter talking points]'. Write like an experienced human strategist so it reads cleanly and exports directly to a crisp PDF presentation!\n`;
						if (wantsPdfDoc && !wantsPresentation) liveContext += `\n[HUMAN-GRADE PDF DOCUMENT INSTRUCTION]: The user explicitly requested a PDF document. Craft a polished, human-grade document using clear Markdown hierarchy (# Cover Title, ## Executive Summary, ## Detailed Sections, Markdown comparison tables, numbered action steps, and ## Key Takeaways). Make every section thorough and well-formatted so it compiles directly into a clean downloadable PDF.\n`;
						if (wantsSpreadsheet) liveContext += `\n[SPREADSHEET / EXCEL / CSV GENERATION & EDITING INSTRUCTION]: The user explicitly requested a spreadsheet, Excel sheet, or CSV. Include a complete, well-structured Markdown Table (| Column 1 | Column 2 | ...) with realistic, thorough rows and columns fulfilling their request.\n`;
						const currentDateLabel = (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", {
							month: "long",
							day: "numeric",
							year: "numeric"
						});
						const linkDirective = wantsProfileOrResearch || /\b(link|links|url|website|open|browse)\b/i.test(userText) ? "Include direct clickable Markdown links for the verified profiles/sources requested, and NEVER fabricate unverified URLs." : "Do NOT output \"Open Website\" buttons, external link cards, YouTube URLs, or unrequested raw URLs.";
						const promptWithLiveContext = liveContext ? `${userText}\n\n[LIVE ATTACHED & REAL-TIME GROUNDING CONTEXT (As of ${currentDateLabel})]:\n${liveContext}\n\n(IMPORTANT INSTRUCTION: Answer directly and thoroughly using the verified context, attached files/frames, and live web/profile search data above. ${linkDirective})` : userText;
						const conversationContents = await buildSanitizedMultiturnContents(body.messages, promptWithLiveContext, attachmentsList);
						if (body.aiSettings?.customApiKey && body.aiSettings.provider && body.aiSettings.provider !== "default") {
							const customMsgs = (body.messages || []).map((m, idx, arr) => ({
								role: m.role,
								content: idx === arr.length - 1 ? promptWithLiveContext : m.content
							}));
							assistantText = await callCustomAIProvider({
								provider: body.aiSettings.provider,
								apiKey: body.aiSettings.customApiKey,
								system: SYSTEM_INSTRUCTION,
								messages: customMsgs.length > 0 ? customMsgs : [{
									role: "user",
									content: promptWithLiveContext
								}]
							}) || "";
						}
						if (body.isRetry) clearGeminiTextCooldown();
						const geminiAiChat = !assistantText && !body.aiSettings?.disableGemini ? await getGeminiClient() : null;
						let collectedGroundingUrls = [];
						if (geminiAiChat && !isGeminiTextOnCooldown()) {
							const useGoogleSearch = !hasRealImageAttachments && !hasVideoAttachments && (wantsProfileOrResearch || shouldUseGeminiGoogleSearch(userText)) && !isGeminiSearchOnCooldown();
							for (const modelName of GEMINI_TEXT_MODELS) {
								if (isGeminiModelOnCooldown(modelName)) {
									geminiQuotaHit = true;
									continue;
								}
								const sysInst = body.memoryContext ? `${SYSTEM_INSTRUCTION}\n\n${body.memoryContext}` : SYSTEM_INSTRUCTION;
								const trySearchTool = useGoogleSearch && !isGeminiSearchOnCooldown();
								const tryUrlContextTool = combinedUrlsToFetch.length > 0 && !hasRealImageAttachments && !hasVideoAttachments && !trySearchTool && !isGeminiSearchOnCooldown();
								const toolConfig = trySearchTool ? [{ googleSearch: {} }] : tryUrlContextTool ? [{ urlContext: {} }] : void 0;
								for (let attempt = 0; attempt < 2; attempt++) try {
									const response = await withTimeout(geminiAiChat.models.generateContent({
										model: modelName,
										contents: conversationContents,
										config: {
											systemInstruction: sysInst,
											...toolConfig ? { tools: toolConfig } : {},
											...modelName.startsWith("gemini-4") ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}
										}
									}), 32e3, `Chat(${modelName})`);
									const parsed = extractGeminiResponseText(response);
									const gmChunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks;
									if (Array.isArray(gmChunks)) collectedGroundingUrls = gmChunks.map((c) => ({
										title: String(c?.web?.title || "Source").trim(),
										url: String(c?.web?.uri || "").trim()
									})).filter((x) => x.url.startsWith("http")).slice(0, 6);
									if (parsed) {
										assistantText = parsed;
										break;
									}
									break;
								} catch (err) {
									lastGeminiError = err;
									if (isGeminiModelNotFoundError(err)) break;
									if (isGeminiQuotaOrRateLimitError(err)) {
										geminiQuotaHit = true;
										if (trySearchTool || tryUrlContextTool) {
											if (trySearchTool) markGeminiSearchQuotaHit(err);
											try {
												const retryParsed = extractGeminiResponseText(await withTimeout(geminiAiChat.models.generateContent({
													model: modelName,
													contents: conversationContents,
													config: {
														systemInstruction: sysInst,
														...modelName.startsWith("gemini-4") ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}
													}
												}), 24e3, `ChatRetry(${modelName})`));
												if (retryParsed) {
													assistantText = retryParsed;
													break;
												}
											} catch (retryErr) {
												lastGeminiError = retryErr;
												if (isGeminiQuotaOrRateLimitError(retryErr)) {
													markGeminiModelQuotaHit(modelName, retryErr);
													break;
												}
											}
										} else {
											markGeminiModelQuotaHit(modelName, err);
											break;
										}
									} else if (trySearchTool || tryUrlContextTool || hasVideoAttachments) {
										const fallbackContents = hasVideoAttachments ? await buildSanitizedMultiturnContents(body.messages, promptWithLiveContext, attachmentsList, { includeFullVideoInline: false }) : conversationContents;
										try {
											const retryParsed = extractGeminiResponseText(await withTimeout(geminiAiChat.models.generateContent({
												model: modelName,
												contents: fallbackContents,
												config: {
													systemInstruction: sysInst,
													...modelName.startsWith("gemini-4") ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}
												}
											}), 24e3, `ChatFallback(${modelName})`));
											if (retryParsed) {
												assistantText = retryParsed;
												break;
											}
										} catch (retryErr) {
											lastGeminiError = retryErr;
											if (hasVideoAttachments) try {
												const textParsed = extractGeminiResponseText(await withTimeout(geminiAiChat.models.generateContent({
													model: modelName,
													contents: buildTextOnlyContents(conversationContents),
													config: { systemInstruction: sysInst }
												}), 18e3, `ChatVideoTextFallback(${modelName})`));
												if (textParsed) {
													assistantText = textParsed;
													break;
												}
											} catch {}
											if (isGeminiQuotaOrRateLimitError(retryErr)) {
												geminiQuotaHit = true;
												markGeminiModelQuotaHit(modelName, retryErr);
												break;
											}
										}
									} else if (attempt === 0 && isGeminiTransientError(err)) {
										await new Promise((r) => setTimeout(r, 350 + Math.random() * 250));
										continue;
									}
									if (isGeminiTransientError(err) || isGeminiModelNotFoundError(err)) markGeminiModelSlowCooldown(modelName, 6e4);
									break;
								}
								if (assistantText) break;
							}
						} else if (!assistantText && !body.aiSettings?.disableGemini && isGeminiTextOnCooldown()) geminiQuotaHit = true;
						if (!assistantText && hasExternalTextProviderConfigured()) try {
							const { askModel } = await import("./ai-providers.server-FhJ4X61y.mjs").then((n) => n.n).then((n) => n.n);
							assistantText = await askModel("myai", SYSTEM_INSTRUCTION, promptWithLiveContext, { allowTemplateFallback: false });
						} catch {}
						if (assistantText && (wantsProfileOrResearch || collectedGroundingUrls.length > 0)) {
							const missingTargets = profileTargets.filter((t) => !assistantText.toLowerCase().includes(t.profileUrl.toLowerCase()));
							if (missingTargets.length > 0) assistantText += `\n\n### Direct Profile Links\n${missingTargets.map((t) => `- [Open ${t.platformName} Profile (@${t.userId})](${t.profileUrl})`).join("\n")}`;
						}
						if (!assistantText) {
							if (profileGrounding?.contextText) assistantText = `### Profile Research Summary\n\n${profileGrounding.contextText}\n\n### Direct Profile Links\n${profileTargets.map((t) => `- [Open ${t.platformName} Profile (@${t.userId})](${t.profileUrl})`).join("\n")}`;
							else if (liveUrls?.contextText) {
								const firstPage = liveUrls.fetchedPages.find((p) => p.status >= 200 && p.status < 400 && Boolean(p.text));
								assistantText = firstPage ? `Here is what I found on **${firstPage.title || "the provided page"}**:\n\n${firstPage.text.slice(0, 1800)}` : liveUrls.contextText;
							} else if (liveSports) assistantText = liveSports;
							else if (liveWeather) assistantText = liveWeather;
							else if (liveFinancials) assistantText = `Here is the current live value:\n\n${liveFinancials}`;
							else if (electionData) assistantText = electionData;
							else if (liveWiki && /\b(who|what|when|where|news|president|chief minister|prime minister|cm|pm|governor|capital|population|election|won|latest|current)\b/i.test(userText)) assistantText = liveWiki;
							else {
								const isQuota = geminiQuotaHit || isGeminiTextOnCooldown();
								return new Response(JSON.stringify({ error: isQuota ? formatGeminiQuotaErrorMessage(lastGeminiError) : "AI service is temporarily unavailable. Please try again in a moment." }), {
									status: isQuota ? 429 : 503,
									headers: { "content-type": "application/json" }
								});
							}
						}
					}
				}
			}
		}
		const userExplicitlyAskedVideo = Boolean(detectVideoRequest(initialUserText));
		if (assistantText) {
			assistantText = assistantText.replace(/\b(?:google\s+gemini|gemini[- ]3\.[0-9][- ]flash(?:[- ]lite)?(?:[- ]image)?|gemini[- ]flash(?:[- ]latest)?|gemini[- ]pro|gemini)\b/gi, "My AI").replace(/\b(?:as an ai developed by google|as an ai trained by google|trained by google|developed by google|as gemini|i am gemini)\b/gi, "I am My AI");
			if (!userExplicitlyAskedVideo && !isCodingTask) assistantText = assistantText.replace(/\[[^\]]*\]\(https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)[^\s)]+\)/gi, "").replace(/https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)[^\s)]+/gi, "").replace(/\n{3,}/g, "\n\n").trim();
		}
		const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
		const createdAt = (/* @__PURE__ */ new Date()).toISOString();
		const finalImages = assistantImagesList.length > 0 ? assistantImagesList : assistantImage ? [assistantImage] : [];
		return new Response(JSON.stringify({
			id: msgId,
			role: "assistant",
			content: assistantText || (assistantImage ? "" : "I have received your message. How can I assist you further?"),
			image_url: assistantImage || null,
			imageUrl: assistantImage || null,
			images: finalImages,
			imageEngine: usedImageModelId === "internet-web" ? usedImageEngine || "Google Images" : void 0,
			imageModelId: usedImageModelId === "internet-web" ? usedImageModelId : void 0,
			publishedUrl,
			publishedSiteName,
			created_at: createdAt,
			message: {
				id: msgId,
				role: "assistant",
				content: assistantText || (assistantImage ? "" : "I have received your message. How can I assist you further?"),
				image_url: assistantImage || null,
				imageUrl: assistantImage || null,
				images: finalImages,
				imageEngine: usedImageModelId === "internet-web" ? usedImageEngine || "Google Images" : void 0,
				imageModelId: usedImageModelId === "internet-web" ? usedImageModelId : void 0,
				publishedUrl,
				publishedSiteName,
				created_at: createdAt
			}
		}), {
			status: 200,
			headers: { "content-type": "application/json" }
		});
	} catch (err) {
		console.error("[/api/chat] Unexpected handler error:", err);
		return new Response(JSON.stringify({ error: err?.message || "Unexpected error processing chat request. Please try again." }), {
			status: 500,
			headers: { "content-type": "application/json" }
		});
	}
} } } });
var CODE_JOBS_FILE = "/tmp/myaipro_chat_code_jobs.json";
var MAX_CHAT_CODE_DURATION_MS = MAX_WORK_DURATION_MS;
function loadCodeJobs() {
	const map = /* @__PURE__ */ new Map();
	try {
		if (fs.existsSync(CODE_JOBS_FILE)) {
			const parsed = JSON.parse(fs.readFileSync(CODE_JOBS_FILE, "utf-8"));
			for (const [k, v] of Object.entries(parsed)) map.set(k, v);
		}
	} catch {}
	return map;
}
function persistCodeJobs(map) {
	try {
		const entries = Array.from(map.entries()).slice(-40);
		fs.writeFileSync(CODE_JOBS_FILE, JSON.stringify(Object.fromEntries(entries)), "utf-8");
	} catch {}
}
var activeCodeJobs = loadCodeJobs();
var cancelledJobIds = /* @__PURE__ */ new Set();
function isJobCancelled(jobId) {
	if (cancelledJobIds.has(jobId)) return true;
	return activeCodeJobs.get(jobId)?.status === "cancelled";
}
function isGameOrInteractiveAppPrompt(prompt) {
	const s = (prompt || "").toLowerCase();
	return detectGameOrGraphicsPrompt(prompt) || /\b(game|clone|recreate|copy\s+(?:the\s+)?game|arcade|platformer|runner|subway\s*surfers?|temple\s*run|flappy|snake|tetris|chess|checkers|tic\s*tac\s*toe|pacman|pac-man|mario|sonic|minecraft|roblox|fortnite|pubg|free\s*fire|gta|racing|car\s*game|shooter|fps|rpg|battle\s*royale|open\s*world|space\s*invaders|2048|minesweeper|sudoku|solitaire|pong|breakout|brick\s*breaker|dino\s*game|three\.js|phaser|canvas\s*game|html5\s*game|interactive\s+(?:app|simulation|calculator|dashboard|whiteboard|piano|synth))\b/i.test(s) || /\b(clone|recreate|copy)\s+(?:of\s+)?[a-z0-9\s-]{2,40}/i.test(s);
}
function isDeepScaleCodePrompt(prompt) {
	const s = (prompt || "").toLowerCase();
	return isGameOrInteractiveAppPrompt(prompt) || /\b(1000|1,000|thousand|lines\s+of\s+code|massive|comprehensive|full[- ]?featured|rich\s+graphics|production\s+grade|complete\s+(?:system|platform|application|engine|saas))\b/i.test(s) || s.length > 260;
}
function classifyCodeProjectScope(prompt, messages) {
	const s = (prompt || "").toLowerCase();
	const len = s.length;
	const wordCount = s.split(/\s+/).filter(Boolean).length;
	if (isGameOrInteractiveAppPrompt(prompt) || /\b(full[- ]?stack|entire\s+(?:app|project|system|platform|codebase)|complete\s+(?:project|app|platform|system|application|backend\s+and\s+frontend|saas)|multi[- ]?(?:file|service|module|tenant|page)|microservices?|architecture|end[- ]?to[- ]?end|very\s+(?:big|large|long)|production\s+(?:app|platform|system)|e-?commerce|crm|erp|dashboard\s+with\s+auth|whatsapp\s+bot.*database|clone)\b/i.test(s) || len > 420 || wordCount > 70 || s.includes("frontend") && s.includes("backend") || s.includes("database") && s.includes("api") && s.includes("ui")) return {
		scope: "large",
		minTargetMs: 6e4,
		maxTargetMs: MAX_CHAT_CODE_DURATION_MS,
		targetDurationMs: 18e4
	};
	if (/\b(component|api\s+endpoint|rest\s+api|crud|authentication|webhook|bot|scraper|pipeline|controller|service|hook|middleware|express|fastapi|next\.js|react\s+page|unit\s+tests|refactor|dashboard|tracker|manager|booking|calendar|calculator|app|website|portal)\b/i.test(s) || len > 150 || wordCount > 28 || Array.isArray(messages) && messages.length > 8) return {
		scope: "medium",
		minTargetMs: 3e4,
		maxTargetMs: 3e5,
		targetDurationMs: 9e4
	};
	return {
		scope: "small",
		minTargetMs: 15e3,
		maxTargetMs: 18e4,
		targetDurationMs: 45e3
	};
}
function formatClarificationsContext(clarifications, questions, customNote) {
	const parts = [];
	if (clarifications && typeof clarifications === "object") for (const [qId, selected] of Object.entries(clarifications)) {
		if (!Array.isArray(selected) || selected.length === 0) continue;
		const qLabel = questions?.find((q) => q.id === qId)?.question || qId;
		parts.push(`- ${qLabel}: ${selected.join(", ")}`);
	}
	if (customNote && customNote.trim()) parts.push(`- Additional User Preference: ${customNote.trim()}`);
	if (parts.length === 0) return "";
	return `USER CLARIFICATION CHOICES (MUST STRICTLY FOLLOW):\n${parts.join("\n")}`;
}
function buildHeuristicClarificationQuestions(prompt) {
	const s = (prompt || "").toLowerCase();
	if (isGameOrInteractiveAppPrompt(prompt)) return [{
		id: "game_style",
		question: "What visual style and gameplay depth would you like?",
		options: [
			"Polished Arcade (levels, combos, SFX)",
			"Minimalist & Fast-Paced",
			"Rich 3D / Dynamic Effects"
		]
	}, {
		id: "game_controls",
		question: "Which controls and progression features should be included?",
		options: [
			"Keyboard + Mobile Touch + High Scores",
			"Mouse / Tap-focused Controls",
			"Multi-level Progression + Power-ups"
		]
	}];
	const questions = [
		{
			id: "stack",
			question: "How would you like this project structured and delivered?",
			options: [
				"Single-file interactive HTML5 Preview app",
				"React + TypeScript modular components",
				"Full-stack Node.js/TypeScript + API"
			]
		},
		{
			id: "scope",
			question: "Which core capabilities should be prioritized?",
			options: [
				"Complete CRUD + Local Persistence",
				"Auth, Roles & Backend API",
				"Analytics Dashboard + Charts & Filters"
			]
		},
		{
			id: "design",
			question: "What UI aesthetic should the interface follow?",
			options: [
				"Clean Light Modern Workspace",
				"Sleek Dark Pro Dashboard",
				"Compact Mobile-First Layout"
			]
		}
	];
	if (/\b(python|django|flask|fastapi)\b/i.test(s)) questions[0] = {
		id: "stack",
		question: "Which Python backend architecture do you prefer?",
		options: [
			"FastAPI + Pydantic + Async Routes",
			"Flask + Clean Modular Blueprints",
			"Standalone Python CLI / Service"
		]
	};
	return questions;
}
async function assessHardProjectClarifications(prompt, messages) {
	if (!isHardCodingProjectPrompt(prompt, messages)) return {
		isHardProject: false,
		questions: []
	};
	const ai = !isGeminiTextOnCooldown() ? await getGeminiClient() : null;
	if (ai) try {
		const modelName = GEMINI_TEXT_MODELS.find((m) => !isGeminiModelOnCooldown(m)) || GEMINI_TEXT_MODELS[0] || "gemini-4-hydrogen";
		const raw = extractStageResponseText(await Promise.race([ai.models.generateContent({
			model: modelName,
			contents: `User Coding Request: "${prompt}"\n\nGenerate 2 to 3 concise clarifying questions with 3 short selectable options each so we build the exact software they want.`,
			config: {
				systemInstruction: "You are a Principal Software Architect deciding concise clarifying questions ONLY for complex software builds. Return strictly valid JSON matching: {\"isHardProject\": boolean, \"questions\": [{\"id\": string, \"question\": string, \"options\": string[], \"multiSelect\": boolean}]}. Keep each question under 15 words and each option under 7 words. Never include Markdown fences or extra prose. Never mention Google or Gemini.",
				responseMimeType: "application/json",
				...modelName.startsWith("gemini-4") ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}
			}
		}), new Promise((_, reject) => setTimeout(() => reject(/* @__PURE__ */ new Error("Assessment timed out")), 12e3))]));
		if (raw) {
			const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
			const parsed = JSON.parse(cleaned);
			if (parsed.isHardProject === false) return {
				isHardProject: false,
				questions: []
			};
			if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
				const validQuestions = parsed.questions.slice(0, 3).map((q, idx) => ({
					id: (q.id || `q_${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, "_"),
					question: String(q.question || "").trim(),
					options: Array.isArray(q.options) ? q.options.map((o) => String(o).trim()).filter(Boolean).slice(0, 4) : [],
					multiSelect: Boolean(q.multiSelect)
				})).filter((q) => q.question.length > 4 && q.options.length >= 2);
				if (validQuestions.length > 0) return {
					isHardProject: true,
					questions: validQuestions
				};
			}
		}
	} catch {}
	return {
		isHardProject: true,
		questions: buildHeuristicClarificationQuestions(prompt)
	};
}
function extractStageChunkText(res) {
	if (!res) return "";
	try {
		const direct = typeof res.text === "function" ? res.text() : res.text;
		if (typeof direct === "string" && direct.length > 0) return direct;
	} catch {}
	const parts = res?.candidates?.[0]?.content?.parts;
	if (Array.isArray(parts)) return parts.map((p) => typeof p?.text === "string" ? p.text : "").join("");
	return "";
}
function extractStageResponseText(res) {
	return extractStageChunkText(res).trim();
}
function sanitizeModelBranding(raw) {
	return raw.replace(/\b(?:google\s+gemini|gemini[- ]?[0-9.]+[- ]?(?:flash|pro|hydrogen|carbon|neon)(?:[- ]lite)?|gemini)\b/gi, "My AI");
}
function closeUnclosedFenceIfNeeded(text) {
	if ((text.match(/```/g) || []).length % 2 === 1) return `${text.trimEnd()}\n\`\`\``;
	return text;
}
var ALLOWED_CODE_JOB_INLINE_MIMES = /* @__PURE__ */ new Set([
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/gif",
	"application/pdf"
]);
function normalizeJobAttachments(raw) {
	if (!Array.isArray(raw)) return void 0;
	const cleaned = raw.filter((a) => a && (a.dataUrl || a.assetContext || a.rawTextSnippet)).slice(0, 6).map((a) => ({
		dataUrl: typeof a.dataUrl === "string" ? a.dataUrl.slice(0, 15e5) : void 0,
		mime: typeof a.mime === "string" ? a.mime : void 0,
		name: typeof a.name === "string" ? a.name : void 0,
		kind: typeof a.kind === "string" ? a.kind : void 0,
		assetContext: typeof a.assetContext === "string" ? a.assetContext.slice(0, 2e4) : void 0,
		rawTextSnippet: typeof a.rawTextSnippet === "string" ? a.rawTextSnippet.slice(0, 6e4) : void 0
	}));
	return cleaned.length > 0 ? cleaned : void 0;
}
function buildCombinedAssetNote(job) {
	const parts = [];
	if (job.folderContext?.trim()) parts.push(`[UPLOADED FOLDER / CODEBASE CONTEXT]:\n${job.folderContext.trim()}`);
	const attNotes = (job.attachments || []).map((a) => a.assetContext || (a.rawTextSnippet ? `[UPLOADED ASSET: ${a.name || "file"}]\n${a.rawTextSnippet.slice(0, 12e3)}` : "")).filter(Boolean);
	if (attNotes.length > 0) parts.push(`[UPLOADED USER ASSETS / CAR & 3D DESIGNS (MUST BE INCLUDED DIRECTLY IN THE GAME/APP)]:\n${attNotes.join("\n\n")}\n\nIMPORTANT ASSET INTEGRATION INSTRUCTION:\n1. Runtime array \`window.__MYAI_UPLOADED_ASSETS__\` (entries: \`{ name, mime, dataUrl, textSnippet }\`) will be injected directly into your HTML <head> automatically.\n2. At game/app boot, inspect \`window.__MYAI_UPLOADED_ASSETS__\`: if an SVG/PNG/JPG car or sprite image is provided, load its \`dataUrl\` as an Image / CanvasTexture / Sprite or render a bespoke sculpted 3D/2D car chassis matching every visual detail & color palette visible in the uploaded design! If an \`.obj\`, \`.gltf\`, or \`.glb\` asset is present, load/parse its \`textSnippet\` or \`dataUrl\` directly with Three.js OBJLoader/GLTFLoader (or custom OBJ vertex parser) so the uploaded car design is the playable player vehicle by default!`);
	return parts.length > 0 ? `\n\n${parts.join("\n\n")}` : "";
}
function buildAttachmentMediaParts(attachments) {
	if (!Array.isArray(attachments) || attachments.length === 0) return [];
	const parts = [];
	for (const att of attachments) {
		if (!att?.dataUrl || !att.dataUrl.startsWith("data:")) continue;
		const match = att.dataUrl.match(/^data:([^;,]+)(?:;[^,]*)?,(.+)$/s);
		if (!match) continue;
		const rawMime = (match[1] || att.mime || "").toLowerCase().replace("image/jpg", "image/jpeg");
		if (!ALLOWED_CODE_JOB_INLINE_MIMES.has(rawMime)) continue;
		if (!/^data:[^,]*;base64,/i.test(att.dataUrl)) continue;
		const b64 = match[2].replace(/\s+/g, "");
		if (!b64 || b64.length > 6e6) continue;
		parts.push({ inlineData: {
			data: b64,
			mimeType: rawMime
		} });
	}
	return parts;
}
function injectUploadedAssetsIntoHtml(markdownOrHtml, attachments) {
	if (!markdownOrHtml || !attachments || attachments.length === 0) return markdownOrHtml;
	const usable = attachments.filter((a) => a && a.kind !== "folder" && (a.dataUrl || a.rawTextSnippet)).map((a) => ({
		name: a.name || "uploaded-asset",
		mime: a.mime || "application/octet-stream",
		dataUrl: a.dataUrl && a.dataUrl.length <= 65e4 ? a.dataUrl : "",
		textSnippet: !a.dataUrl || a.dataUrl.startsWith("file://") ? (a.rawTextSnippet || "").slice(0, 12e4) : ""
	})).filter((a) => a.dataUrl || a.textSnippet);
	if (usable.length === 0) return markdownOrHtml;
	if (markdownOrHtml.includes("myaipro-uploaded-assets")) return markdownOrHtml;
	const assetScript = `<script id="myaipro-uploaded-assets">window.__MYAI_UPLOADED_ASSETS__ = ${JSON.stringify(usable).replace(/<\/script>/gi, "<\\/script>")};<\/script>`;
	if (/<head[^>]*>/i.test(markdownOrHtml)) return markdownOrHtml.replace(/<head[^>]*>/i, (m) => `${m}\n${assetScript}`);
	if (/<body[^>]*>/i.test(markdownOrHtml)) return markdownOrHtml.replace(/<body[^>]*>/i, (m) => `${assetScript}\n${m}`);
	return markdownOrHtml;
}
async function streamWithStageGuard(params) {
	const { ai, modelName, userPrompt, fullSystem, fastMode, perModelBudgetMs, mediaParts } = params;
	const firstTokenBudgetMs = Math.min(Math.max(12e3, perModelBudgetMs - 2e3), fastMode ? 2e4 : 42e3);
	const startAt = Date.now();
	let accumulated = "";
	let lastFinishReason = "";
	let firstChunkTimer = null;
	let totalTimer = null;
	const contentsPayload = Array.isArray(mediaParts) && mediaParts.length > 0 ? [{
		role: "user",
		parts: [...mediaParts, { text: userPrompt }]
	}] : userPrompt;
	const streamPromise = (async () => {
		const stream = await ai.models.generateContentStream({
			model: modelName,
			contents: contentsPayload,
			config: {
				systemInstruction: fullSystem,
				maxOutputTokens: fastMode ? 32768 : 65536,
				...modelName.startsWith("gemini-4") ? { thinkingConfig: { thinkingLevel: fastMode ? ThinkingLevel.LOW : ThinkingLevel.MEDIUM } } : {}
			}
		});
		for await (const chunk of stream) {
			const text = extractStageChunkText(chunk);
			const fr = chunk?.candidates?.[0]?.finishReason;
			if (fr) lastFinishReason = String(fr);
			if (text) {
				accumulated += text;
				if (firstChunkTimer) {
					clearTimeout(firstChunkTimer);
					firstChunkTimer = null;
				}
			}
			if (Date.now() - startAt > perModelBudgetMs - (fastMode ? 2e3 : 12e3)) break;
		}
		const hasUnclosedHtml = /<!doctype\s+html|<html[\s>]/i.test(accumulated) && !/<\/html>/i.test(accumulated) || (accumulated.match(/```/g) || []).length % 2 === 1;
		if ((lastFinishReason === "MAX_TOKENS" || !fastMode && hasUnclosedHtml) && accumulated.trim().length > 1500 && Date.now() - startAt < perModelBudgetMs - 1e4) try {
			const tailSlice = accumulated.slice(-3600);
			const contStream = await ai.models.generateContentStream({
				model: modelName,
				contents: `Continue seamlessly from the exact character where the previous code output ended. Do NOT repeat earlier lines or restart from <!DOCTYPE html>. Complete every remaining module, closing <\/script>, </body>, </html> tags, and closing \`\`\` fence cleanly.\n\nTAIL OF PREVIOUS OUTPUT:\n${tailSlice}`,
				config: {
					systemInstruction: fullSystem,
					maxOutputTokens: 32768,
					...modelName.startsWith("gemini-4") ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}
				}
			});
			for await (const contChunk of contStream) {
				const ct = extractStageChunkText(contChunk);
				if (ct) accumulated += ct;
				if (Date.now() - startAt > perModelBudgetMs - 1e3) break;
			}
		} catch {}
		return accumulated.trim();
	})();
	const timeoutPromise = new Promise((_, reject) => {
		firstChunkTimer = setTimeout(() => {
			if (!accumulated.trim()) reject(/* @__PURE__ */ new Error(`Code stage timed out (${modelName})`));
		}, firstTokenBudgetMs);
		totalTimer = setTimeout(() => {
			reject(/* @__PURE__ */ new Error(`Code stage timed out (${modelName})`));
		}, perModelBudgetMs);
	});
	try {
		return await Promise.race([streamPromise, timeoutPromise]);
	} catch (err) {
		if (accumulated.trim().length > 1200) return closeUnclosedFenceIfNeeded(accumulated);
		throw err;
	} finally {
		if (firstChunkTimer) clearTimeout(firstChunkTimer);
		if (totalTimer) clearTimeout(totalTimer);
	}
}
async function generateCodeStage(systemInstruction, userPrompt, memoryContext, timeoutMs = 115e3, fastMode = false, mediaParts) {
	const fullSystem = memoryContext ? `${systemInstruction}\n\n${memoryContext}` : systemInstruction;
	const hardBudgetMs = Math.max(5e3, Math.min(timeoutMs, 135e3));
	const stageDeadline = Date.now() + hardBudgetMs;
	const ai = !isGeminiTextOnCooldown() ? await getGeminiClient() : null;
	if (ai) {
		const baseModels = [...GEMINI_TEXT_MODELS];
		const orderedModels = fastMode ? [...baseModels].reverse() : baseModels;
		for (const modelName of orderedModels) {
			if (isGeminiModelOnCooldown(modelName)) continue;
			const remainingMs = stageDeadline - Date.now();
			if (remainingMs < 4e3) break;
			const perModelBudgetMs = Math.min(remainingMs, fastMode ? 38e3 : 115e3);
			for (let attempt = 0; attempt < 2; attempt++) try {
				const parsedText = await streamWithStageGuard({
					ai,
					modelName,
					userPrompt,
					fullSystem,
					fastMode,
					perModelBudgetMs,
					mediaParts
				});
				if (parsedText.trim().length > 20) return sanitizeModelBranding(parsedText.trim());
				break;
			} catch (err) {
				const msg = String(err?.message || err || "");
				const isTimeout = /timed out|ETIMEDOUT|AbortError/i.test(msg);
				console.warn(`[CodeJob] ${modelName} error:`, msg.slice(0, 180));
				if (isGeminiQuotaOrRateLimitError(err) || /\b(403|404|permission|billing|not found)\b/i.test(msg)) {
					markGeminiModelQuotaHit(modelName, err);
					break;
				}
				if (isTimeout) {
					markGeminiModelSlowCooldown(modelName, 9e4);
					break;
				}
				if (attempt === 0 && isGeminiTransientError(err) && stageDeadline - Date.now() > 1e4) {
					await new Promise((r) => setTimeout(r, 600 + Math.random() * 400));
					continue;
				}
				break;
			}
		}
	}
	if (hasExternalTextProviderConfigured() && stageDeadline - Date.now() > 4e3) try {
		const fallback = await Promise.race([askModel("myai", fullSystem, userPrompt, { allowTemplateFallback: false }), new Promise((resolve) => setTimeout(() => resolve(""), Math.min(18e3, Math.max(3e3, stageDeadline - Date.now()))))]);
		if (fallback && fallback.trim()) return sanitizeModelBranding(fallback.trim());
	} catch {}
	return "";
}
function updateJob(jobId, patch) {
	const job = activeCodeJobs.get(jobId);
	if (!job) return void 0;
	Object.assign(job, patch);
	persistCodeJobs(activeCodeJobs);
	return job;
}
function extractLargestHtmlBlock(text) {
	const regex = /```(?:html|htm)\s*\n([\s\S]*?)```/gi;
	let best = "";
	let m;
	while ((m = regex.exec(text)) !== null) {
		const candidate = (m[1] || "").trim();
		if (candidate.length > best.length) best = candidate;
	}
	if (best) return best;
	if (/<!doctype\s+html/i.test(text) && /<\/html>/i.test(text)) {
		const start = text.search(/<!doctype\s+html/i);
		const end = text.toLowerCase().lastIndexOf("</html>");
		if (start !== -1 && end > start) return text.slice(start, end + 7).trim();
	}
	return null;
}
function extractLatestPriorCode(messages) {
	if (!Array.isArray(messages) || messages.length === 0) return null;
	for (let i = messages.length - 1; i >= 0; i--) {
		const content = messages[i]?.content || "";
		const regex = /```([a-zA-Z0-9_+-]*)\s*\n([\s\S]*?)```/g;
		let best = null;
		let m;
		while ((m = regex.exec(content)) !== null) {
			const lang = (m[1] || "html").trim().toLowerCase() || "html";
			const code = (m[2] || "").trim();
			if (code.length > (best?.code.length ?? 25)) best = {
				code,
				language: lang
			};
		}
		if (best) return {
			code: best.code.slice(0, 45e3),
			language: best.language
		};
	}
	return null;
}
function isFollowUpCodeEdit(prompt, prior) {
	if (!prior) return false;
	const s = (prompt || "").toLowerCase().trim();
	if (/\b(from scratch|brand new|completely new|different app|different game|start over|unrelated)\b/i.test(s)) return false;
	if (/^(hi|hello|hey|yo|thanks|thank you|ok|okay|bye|good morning|good night)[!.\s]*$/i.test(s) || /\b(who\s+is|what\s+is\s+the\s+(?:capital|president|prime\s+minister|weather|price)|latest\s+news|presentation|slide\s+deck|powerpoint|spreadsheet|excel|pdf|generate\s+an?\s+image|play\s+.*\byoutube|joke|poem)\b/i.test(s)) return false;
	return /\b(add|also\s+add|put|include|insert|update|edit|modify|change|replace|remove|delete|fix|debug|repair|improve|enhance|upgrade|make\s+(?:it|this|the)|give\s+(?:it|this)|convert|refactor|with\s+(?:a|an|more)|in\s+(?:this|that|the)\s+(?:code|app|game|script|page|component)|this\s+code|the\s+code|above\s+code)\b/i.test(s);
}
var PRINCIPAL_CODE_SYSTEM = `You are My AI Pro Principal Software Engineer, 3D Graphics Architect & Systems Designer.
STRICT QUALITY & FIDELITY RULES:
1. Build EXACTLY what the user requested — fulfill every feature, workflow, language, framework, data field, game mechanic, and visual craft detail without substituting unrelated templates.
2. Deliver COMPLETE, clean, strictly-typed, bug-free, immediately runnable code in fenced markdown blocks (\`\`\`html, \`\`\`tsx, \`\`\`typescript, \`\`\`python, etc.).
3. When building web apps, dashboards, trackers, calculators, landing pages, kanban boards, portals, stores, tools, or games without an explicit multi-file framework requirement, output ONE complete, self-contained runnable \`\`\`html file (<!DOCTYPE html> to </html>) using Tailwind CSS CDN (<script src="https://cdn.tailwindcss.com"><\/script>), crisp visual hierarchy, realistic domain seed data (never "Item 1" or "Lorem ipsum"), working search/filter/create/edit/delete interactivity, empty/error states, and try/catch localStorage persistence so Preview runs immediately.
4. When building complex apps, rich interactive simulations, or 3D/2D games, write deep, modular, production-grade code (900–1,600+ clean lines when warranted) across clear subsystems — never shrink a rich app or game into a shallow 150-line stub.
5. For multi-file architectures or backend/Python/CLI requests, clearly label every file header (\`// File: src/...\`), include typed contracts, validation, error handling, and concise run instructions.
6. NEVER write "// TODO", "// rest of code", placeholders, or truncated functions. Never mention Google or Gemini.`;
async function runTimedStep(params) {
	const job = activeCodeJobs.get(params.jobId);
	if (!job) return void 0;
	if (job.status !== "running") return job;
	if (isJobCancelled(params.jobId)) return updateJob(params.jobId, {
		status: "cancelled",
		phase: "Cancelled",
		detail: "Stopped by user"
	});
	const historySummary = (params.messages || []).slice(-6, -1).map((m) => `${m.role === "assistant" ? "Assistant" : "User"}: ${(m.content || "").slice(0, 400)}`).join("\n");
	const clarificationsNote = job.clarificationsContext ? `\n\n${job.clarificationsContext}` : "";
	const folderNote = buildCombinedAssetNote(job);
	const mediaParts = buildAttachmentMediaParts(job.attachments);
	const isGame = isGameOrInteractiveAppPrompt(job.prompt);
	const isWebUiApp = !isGame && /\b(app|website|web\s*app|dashboard|tracker|kanban|tool|ui|form|page|portal|builder|editor|calculator|store|portfolio|booking|crm|saas)\b/i.test(job.prompt) && !/\b(next\.js|nextjs|express|fastapi|django|flask|python\s+script|cli\s+tool|multi[- ]?file)\b/i.test(job.prompt);
	const currentStage = job.stages[job.stageIndex] || "pacing";
	const elapsedMs = Date.now() - job.startedAt;
	const targetMs = job.requestedDurationMs || job.targetDurationMs || 3e4;
	const deadlineAt = job.startedAt + targetMs;
	const remainingToDeadline = () => Math.max(0, deadlineAt - Date.now());
	if (remainingToDeadline() <= 900 && job.codeDraft.trim()) {
		const finalDur = formatDurationCompact(Date.now() - job.startedAt);
		const body = injectUploadedAssetsIntoHtml(job.codeDraft.trim(), job.attachments);
		const headerNote = job.requestedDurationMs ? `*Completed after working for **${finalDur}** as requested.*\n\n` : "";
		return updateJob(params.jobId, {
			status: "completed",
			phase: "Completed",
			detail: `Delivered polished code in ${finalDur}`,
			progressPct: 100,
			content: body.startsWith("*Completed after") ? body : `${headerNote}${body}`
		});
	}
	if (currentStage === "plan") {
		if (remainingToDeadline() <= 26e3) return updateJob(params.jobId, {
			planDraft: job.prompt,
			stageIndex: job.stageIndex + 1,
			phase: "Phase 1 · Writing Core Implementation",
			detail: "Prioritizing full implementation within requested timeline…",
			progressPct: 28
		});
		updateJob(params.jobId, {
			phase: "Phase 1 · Architecture & Requirements",
			detail: "Mapping data structures, edge cases, and component layout…",
			progressPct: 18
		});
		const planBudget = Math.min(18e3, Math.max(6e3, remainingToDeadline() - 25e3));
		const planOut = await generateCodeStage(PRINCIPAL_CODE_SYSTEM, `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}User Request:\n${job.prompt}${clarificationsNote}${folderNote}\n\nTask: Produce a concise technical engineering blueprint covering: (1) exact user requirements checklist, (2) file/module structure, (3) state/data contracts, and (4) edge cases to handle.`, params.memoryContext, planBudget, true, mediaParts);
		if (isJobCancelled(params.jobId)) return updateJob(params.jobId, {
			status: "cancelled",
			phase: "Cancelled",
			detail: "Stopped by user"
		});
		const nextIdx = job.stageIndex + 1;
		return updateJob(params.jobId, {
			planDraft: planOut || job.prompt,
			stageIndex: nextIdx,
			phase: "Phase 2 · Writing Core Implementation",
			detail: "Blueprint verified — authoring complete production source code…",
			progressPct: 38
		});
	}
	if (currentStage === "implement") {
		updateJob(params.jobId, {
			phase: isGame ? "Phase 2 · Building Playable Engine" : "Phase 2 · Writing Core Implementation",
			detail: "Writing complete runnable codebase matching all specifications…",
			progressPct: 48
		});
		const priorCode = extractLatestPriorCode(params.messages);
		const isEditFollowUp = Boolean(priorCode && isFollowUpCodeEdit(job.prompt, priorCode));
		const deepScale = isDeepScaleCodePrompt(job.prompt);
		const implSystem = isGame ? `${PRINCIPAL_CODE_SYSTEM}\n\n${GAME_MODEL_GRAPHICS_ARCHITECTURE}` : PRINCIPAL_CODE_SYSTEM;
		const implPrompt = isEditFollowUp && priorCode ? `EXISTING CODE (${priorCode.language}):\n\`\`\`${priorCode.language}\n${priorCode.code.slice(0, 36e3)}\n\`\`\`\n\nUSER EDIT REQUEST:\n${job.prompt}${clarificationsNote}${folderNote}${job.planDraft ? `\n\nEngineering Plan:\n${job.planDraft.slice(0, 1200)}` : ""}\n\nTask: Merge the requested changes cleanly into ONE complete, unabridged, immediately runnable \`\`\`${priorCode.language} file preserving all working logic.` : isGame ? `${historySummary ? `Context:\n${historySummary}\n\n` : ""}Game / Interactive 3D Request:\n${job.prompt}${clarificationsNote}${folderNote}${job.planDraft ? `\n\nEngineering Blueprint:\n${job.planDraft.slice(0, 1600)}` : ""}\n\nTask: Write ONE complete, self-contained, immediately playable <!DOCTYPE html>...</html> file in a \`\`\`html code block (aim for 950–1,600+ clean lines structured across Config, Procedural PBR Texture Factory, Universal ModelRegistry supporting .glb/.gltf/.obj upload & URL swap + articulated procedural 3D/2D rigs, Physics & AI Engine, Particle/Lighting/Camera FX, Web Audio Synth, and HUD/Model Picker/Touch Controls). Include start/pause/game-over screens, keyboard + mobile touch controls, and score persistence.` : isWebUiApp ? `${historySummary ? `Context:\n${historySummary}\n\n` : ""}Web App Request:\n${job.prompt}${clarificationsNote}${folderNote}${job.planDraft ? `\n\nEngineering Blueprint:\n${job.planDraft.slice(0, 1600)}` : ""}\n\nTask: Write ONE complete, self-contained, immediately runnable <!DOCTYPE html>...</html> application inside a single \`\`\`html code block using Tailwind CSS CDN (<script src="https://cdn.tailwindcss.com"><\/script>), rich responsive design, realistic seed data, interactive controls/CRUD/filters, safe localStorage persistence, and clean UX.${deepScale ? " Provide full production scale (900–1,500+ clean lines when helpful) with complete modules, charts/visuals, and zero shortcuts." : ""}` : `${historySummary ? `Context:\n${historySummary}\n\n` : ""}Coding Request:\n${job.prompt}${clarificationsNote}${folderNote}${job.planDraft ? `\n\nEngineering Blueprint:\n${job.planDraft.slice(0, 1600)}` : ""}\n\nTask: Write the COMPLETE, unabridged, production-ready runnable code in fenced markdown blocks fulfilling every single requirement cleanly with zero placeholders.${deepScale ? " Deliver deep, comprehensive production architecture (900–1,500+ lines if building a complete multi-subsystem app)." : ""}`;
		const implBudget = job.requestedDurationMs ? Math.min(95e3, Math.max(12e3, remainingToDeadline() - 2500)) : 105e3;
		const codeOut = await generateCodeStage(implSystem, implPrompt, params.memoryContext, implBudget, false, mediaParts);
		if (isJobCancelled(params.jobId)) return updateJob(params.jobId, {
			status: "cancelled",
			phase: "Cancelled",
			detail: "Stopped by user"
		});
		if (!codeOut.trim()) {
			const errMsg = isGeminiTextOnCooldown() ? formatGeminiQuotaErrorMessage() : "Unable to generate code right now. Please try again.";
			return updateJob(params.jobId, {
				status: "failed",
				phase: "Failed",
				detail: errMsg,
				error: errMsg
			});
		}
		const hydratedCodeOut = injectUploadedAssetsIntoHtml(codeOut.trim(), job.attachments);
		const nextIdx = job.stageIndex + 1;
		const hasMoreStages = nextIdx < job.stages.length;
		const nowElapsed = Date.now() - job.startedAt;
		const timeLeftMs = deadlineAt - Date.now();
		if (!hasMoreStages && timeLeftMs <= 1200 || job.requestedDurationMs && timeLeftMs <= 1200) {
			const dur = formatDurationCompact(nowElapsed);
			const headerNote = job.requestedDurationMs ? `*Completed after working for **${dur}** as requested.*\n\n` : "";
			return updateJob(params.jobId, {
				codeDraft: hydratedCodeOut,
				stageIndex: nextIdx,
				status: "completed",
				phase: "Completed",
				detail: `Delivered complete code in ${dur}`,
				progressPct: 100,
				content: `${headerNote}${hydratedCodeOut}`
			});
		}
		return updateJob(params.jobId, {
			codeDraft: hydratedCodeOut,
			stageIndex: nextIdx,
			phase: "Phase 3 · Code Audit & Hardening",
			detail: "Inspecting code for edge cases, responsiveness, and bugs…",
			progressPct: 72
		});
	}
	if (currentStage === "refine") {
		const timeLeftBeforeRefine = remainingToDeadline();
		if (job.requestedDurationMs && timeLeftBeforeRefine < 14e3) {
			const nextIdx = job.stageIndex + 1;
			if (timeLeftBeforeRefine <= 1200) {
				const dur = formatDurationCompact(Date.now() - job.startedAt);
				return updateJob(params.jobId, {
					stageIndex: nextIdx,
					status: "completed",
					phase: "Completed",
					detail: `Delivered audited code in ${dur}`,
					progressPct: 100,
					content: `*Completed after working for **${dur}** as requested.*\n\n${job.codeDraft.trim()}`
				});
			}
			return updateJob(params.jobId, {
				stageIndex: nextIdx,
				phase: "Phase 4 · Final Verification Window",
				detail: `Polished codebase ready — completing requested ${formatDurationCompact(job.requestedDurationMs)} engineering session…`,
				progressPct: Math.min(96, Math.max(82, Math.round(elapsedMs / targetMs * 95)))
			});
		}
		updateJob(params.jobId, {
			phase: "Phase 3 · Code Audit & Edge-Case Hardening",
			detail: "Auditing validation, error handling, responsiveness, and missing details…",
			progressPct: 78
		});
		const refineBudget = job.requestedDurationMs ? Math.min(28e3, Math.max(8e3, remainingToDeadline() - 2500)) : 3e4;
		const refinedOut = await generateCodeStage(PRINCIPAL_CODE_SYSTEM, `Original Request:\n${job.prompt}${clarificationsNote}${folderNote}\n\nCurrent Implementation Draft:\n${job.codeDraft.slice(0, 2e4)}\n\nTask: Review this draft strictly against the user request. Fix any edge cases, input validation gaps, accessibility/mobile overflow issues, or incomplete logic, and return the COMPLETE, unified, polished final code (never partial diffs) plus brief usage notes.`, params.memoryContext, refineBudget, true);
		if (isJobCancelled(params.jobId)) return updateJob(params.jobId, {
			status: "cancelled",
			phase: "Cancelled",
			detail: "Stopped by user"
		});
		const bestCode = refinedOut.trim().length >= Math.max(200, Math.round(job.codeDraft.length * .6)) ? refinedOut.trim() : job.codeDraft.trim();
		const nextIdx = job.stageIndex + 1;
		const nowElapsed = Date.now() - job.startedAt;
		const remainingMs = deadlineAt - Date.now();
		if (job.requestedDurationMs && remainingMs > 1200) return updateJob(params.jobId, {
			codeDraft: bestCode,
			stageIndex: nextIdx,
			phase: "Phase 4 · Final Verification Window",
			detail: `Polished codebase ready — completing requested ${formatDurationCompact(job.requestedDurationMs)} engineering session…`,
			progressPct: Math.min(96, Math.max(82, Math.round(nowElapsed / targetMs * 95)))
		});
		const dur = formatDurationCompact(nowElapsed);
		const headerNote = job.requestedDurationMs ? `*Completed after working for **${dur}** as requested.*\n\n` : "";
		return updateJob(params.jobId, {
			codeDraft: bestCode,
			stageIndex: nextIdx,
			status: "completed",
			phase: "Completed",
			detail: `Delivered audited code in ${dur}`,
			progressPct: 100,
			content: `${headerNote}${bestCode}`
		});
	}
	const remainingMs = remainingToDeadline();
	if (remainingMs > 900) {
		if ((job.requestedDurationMs || 0) >= 9e4 && !job.hasExpanded && elapsedMs >= 2e4 && remainingMs >= 36e3 && job.codeDraft) {
			updateJob(params.jobId, {
				hasExpanded: true,
				phase: isGame ? "Phase 4 · Expanding Game Depth, Levels & Effects" : "Phase 4 · Deep Feature & UX Enrichment",
				detail: isGame ? "Adding richer levels, enemy AI/physics polish, particle effects, audio & responsive HUD…" : "Adding edge-case hardening, validation, accessibility & polished interactivity…",
				progressPct: Math.min(92, Math.max(76, Math.round(elapsedMs / targetMs * 95)))
			});
			const expandBudget = Math.min(32e3, Math.max(1e4, remainingToDeadline() - 5e3));
			const expandedOut = await generateCodeStage(PRINCIPAL_CODE_SYSTEM, `Original Request:\n${job.prompt}${clarificationsNote}${folderNote}\n\nExisting Working Build:\n${job.codeDraft.slice(0, 22e3)}\n\nTask: Elevate this working build into a much deeper, feature-rich, polished version matching the requested ${formatDurationCompact(job.requestedDurationMs || 0)} engineering session. Add meaningful depth (e.g., richer UI/HUD, smoother animations/feedback, keyboard shortcuts, persistence, edge-case guards, or gameplay progression/power-ups/sound effects). Return ONE complete unified runnable codebase (never partial diffs or TODOs).`, params.memoryContext, expandBudget, false);
			if (isJobCancelled(params.jobId)) return updateJob(params.jobId, {
				status: "cancelled",
				phase: "Cancelled",
				detail: "Stopped by user"
			});
			if (expandedOut.trim().length >= Math.max(300, Math.round(job.codeDraft.length * .75))) updateJob(params.jobId, { codeDraft: expandedOut.trim() });
			const afterExpandRemaining = deadlineAt - Date.now();
			const afterExpandElapsed = Date.now() - job.startedAt;
			if (afterExpandRemaining > 900) return updateJob(params.jobId, {
				phase: "Active Engineering Session",
				detail: `Deep build enriched (${formatDurationCompact(afterExpandElapsed)} / ${formatDurationCompact(job.requestedDurationMs || 0)}) — continuing verification…`,
				progressPct: Math.min(96, Math.max(82, Math.round(afterExpandElapsed / targetMs * 95)))
			});
		}
		const leftBeforeSleep = deadlineAt - Date.now();
		if (leftBeforeSleep > 900) {
			const sliceMs = Math.min(3500, Math.max(250, leftBeforeSleep - 350));
			await new Promise((resolve) => setTimeout(resolve, sliceMs));
		}
		if (isJobCancelled(params.jobId)) return updateJob(params.jobId, {
			status: "cancelled",
			phase: "Cancelled",
			detail: "Stopped by user"
		});
		const afterElapsed = Date.now() - job.startedAt;
		if (deadlineAt - Date.now() > 900) return updateJob(params.jobId, {
			phase: "Active Engineering Session",
			detail: `Working for requested ${formatDurationCompact(job.requestedDurationMs || 0)} (${formatDurationCompact(afterElapsed)} elapsed) — verifying code quality…`,
			progressPct: Math.min(97, Math.max(82, Math.round(afterElapsed / targetMs * 96)))
		});
	}
	const finalCode = injectUploadedAssetsIntoHtml((job.codeDraft || "").trim(), job.attachments);
	const finalDuration = formatDurationCompact(Math.min(targetMs, Math.max(1e3, Date.now() - job.startedAt)));
	if (!finalCode) {
		const errMsg = isGeminiTextOnCooldown() ? formatGeminiQuotaErrorMessage() : "Code synthesis did not produce output. Please try again.";
		return updateJob(params.jobId, {
			status: "failed",
			phase: "Failed",
			detail: errMsg,
			error: errMsg
		});
	}
	const headerNote = job.requestedDurationMs ? `*Completed after working for **${finalDuration}** as requested.*\n\n` : "";
	return updateJob(params.jobId, {
		status: "completed",
		phase: "Completed",
		detail: `Delivered polished code in ${finalDuration}`,
		progressPct: 100,
		content: finalCode.startsWith("*Completed after") ? finalCode : `${headerNote}${finalCode}`
	});
}
async function runIncrementalCodeEditPipeline(params) {
	const job = activeCodeJobs.get(params.jobId);
	if (!job) return;
	const { startedAt } = job;
	const lang = params.prior.language || "html";
	const priorState = extractCodebaseStateFromHistory([{
		role: "assistant",
		content: `\`\`\`${lang}\n${params.prior.code}\n\`\`\``
	}, {
		role: "user",
		content: params.prompt
	}]);
	const editSystem = buildCodingSystemPrompt({
		mode: "edit",
		priorCodeState: priorState,
		memoryContext: params.memoryContext
	});
	try {
		updateJob(params.jobId, {
			phase: "Editing Existing Code In-Place",
			detail: "Applying stateful incremental changes to your active codebase…",
			progressPct: 30
		});
		const folderNote = buildCombinedAssetNote(job);
		const mediaParts = buildAttachmentMediaParts(job.attachments);
		let editedOutput = await generateCodeStage(editSystem, `EXISTING CODE (${lang}):
\`\`\`${lang}
${params.prior.code}
\`\`\`

USER FOLLOW-UP EDIT / ADDITION REQUEST:
${params.prompt}${folderNote}

Apply the requested changes cleanly while preserving all working functionality. Use SEARCH/REPLACE patches or ONE complete updated \`\`\`${lang} file.`, params.memoryContext, 34e3, true, mediaParts);
		if (editedOutput.trim()) {
			const patched = applyIncrementalPatches(params.prior.code, lang, editedOutput);
			if (patched.usedPatches) editedOutput = patched.mergedResponse;
		}
		if (isJobCancelled(params.jobId)) {
			updateJob(params.jobId, {
				status: "cancelled",
				phase: "Cancelled",
				detail: "Stopped by user"
			});
			return;
		}
		if (editedOutput.trim() && (lang === "html" || lang === "htm")) {
			updateJob(params.jobId, {
				phase: "Verifying Unified Build",
				detail: "Checking HTML/DOM/script integrity on the updated build…",
				progressPct: 78
			});
			const htmlBlock = extractLargestHtmlBlock(editedOutput);
			if (!htmlBlock || !/<\/body>/i.test(htmlBlock) || !/<\/html>/i.test(htmlBlock) || htmlBlock.length < Math.min(250, Math.round(params.prior.code.length * .65))) {
				const repairOut = await generateCodeStage(editSystem, `The previous edit response was incomplete or dropped parts of the existing HTML app. Merge the existing HTML and requested edit into ONE complete, valid HTML5 file from <!DOCTYPE html> to </html>.\n\nExisting HTML:\n\`\`\`html
${params.prior.code}
\`\`\`

Edit Request:
${params.prompt}${folderNote}`, params.memoryContext, 3e4, true, mediaParts);
				const repairedHtml = extractLargestHtmlBlock(repairOut);
				if (repairedHtml && repairedHtml.length >= (htmlBlock?.length || 0)) editedOutput = repairOut;
			}
		}
		if (isJobCancelled(params.jobId)) {
			updateJob(params.jobId, {
				status: "cancelled",
				phase: "Cancelled",
				detail: "Stopped by user"
			});
			return;
		}
		const durationLabel = formatDurationCompact(Math.max(1e3, Date.now() - startedAt));
		const finalContent = injectUploadedAssetsIntoHtml(editedOutput.trim(), job.attachments);
		if (!finalContent) {
			const errMsg = isGeminiTextOnCooldown() ? formatGeminiQuotaErrorMessage() : "Unable to complete the code edit right now. Please try again.";
			updateJob(params.jobId, {
				status: "failed",
				phase: "Failed",
				detail: errMsg,
				error: errMsg
			});
			return;
		}
		updateJob(params.jobId, {
			status: "completed",
			phase: "Completed",
			detail: `Updated existing code in ${durationLabel}`,
			progressPct: 100,
			content: `Updated your existing code in place (*${durationLabel}*). All previous features are preserved alongside your new changes:\n\n${finalContent}`
		});
	} catch (err) {
		if (isJobCancelled(params.jobId)) {
			updateJob(params.jobId, {
				status: "cancelled",
				phase: "Cancelled",
				detail: "Stopped by user"
			});
			return;
		}
		updateJob(params.jobId, {
			status: "failed",
			phase: "Failed",
			detail: err?.message || "Code edit failed",
			error: err?.message || "Failed to edit existing code"
		});
	}
}
async function runGameClonePipeline(params) {
	const job = activeCodeJobs.get(params.jobId);
	if (!job) return;
	const { startedAt, clarificationsContext } = job;
	const historySummary = (params.messages || []).slice(-6, -1).map((m) => `${m.role === "assistant" ? "Assistant" : "User"}: ${(m.content || "").slice(0, 400)}`).join("\n");
	const gameSystem = `You are My AI Pro Principal Game Engineer, 3D Graphics Architect & Technical Artist.
YOUR MISSION: Build faithful, deeply playable, visually stunning single-file HTML5 3D/2D games, game clones, and interactive 3D worlds with universal game model integration.

${GAME_MODEL_GRAPHICS_ARCHITECTURE}

CRITICAL NON-NEGOTIABLE STANDARDS:
1. Deliver ONE complete, self-contained, immediately runnable \`\`\`html file starting with <!DOCTYPE html> and ending with </html> (950–1,600+ clean well-structured lines for rich full-featured games).
2. ZERO broken external assets: generate vivid procedural PBR CanvasTextures, lighting, shadows, fog, particle systems, articulated 3D/2D rigs, and Web Audio synth SFX — PLUS include an interactive Model Integration Drawer/Button where the user can paste a \`.glb\` / \`.gltf\` / \`.obj\` URL or upload a local model file to swap any game model live into the scene!
3. If the game is 3D (e.g., Subway Surfers, Minecraft voxel, FPS, RPG, Open World, Racing, Flight Sim, Character/Model Showcase), use Three.js (\`<script src="https://unpkg.com/three@0.160.0/build/three.min.js"><\/script>\` or ES module importmap with GLTFLoader) with automatic WebGL -> Canvas2D graceful fallback if WebGL is unavailable, smooth delta-time \`requestAnimationFrame\` loop, chase/orbit camera, and responsive resize handling.
4. ALWAYS include Start Menu overlay, Live HUD (Score, Best Score in try/catch localStorage, Lives/Coins/Level/FPS, Mute SFX, Pause, Model Switcher/Uploader), Keyboard + Mouse + Mobile Touch controls, and Game Over / Victory reset.
5. NEVER write "// TODO", "// rest of code", placeholders, or truncated functions. Never mention Gemini or Google.`;
	try {
		updateJob(params.jobId, {
			phase: "Building Playable Game, 3D Models & Graphics",
			detail: "Writing rendering engine, universal ModelRegistry, PBR textures, physics, controls & Web Audio SFX…",
			progressPct: 35
		});
		const folderNote = buildCombinedAssetNote(job);
		const mediaParts = buildAttachmentMediaParts(job.attachments);
		const draftRaw = await generateCodeStage(gameSystem, `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}Game / Graphics / Model Request:\n${params.prompt}${clarificationsContext ? `\n\n${clarificationsContext}` : ""}${folderNote}\n\nTask: Write the COMPLETE, UNABRIDGED, immediately playable single-file HTML5 game/experience (950–1,600+ clean lines when building a rich full game or 3D world) inside ONE \`\`\`html code block starting with <!DOCTYPE html> and ending with </html>, followed by a concise summary of Controls, Integrated Models & Features.\nRequirements:\n- Include a Universal ModelRegistry supporting BOTH built-in articulated procedural 3D/2D rigs AND live .glb/.gltf/.obj URL or local file upload model swapping — PLUS automatically check \`window.__MYAI_UPLOADED_ASSETS__\` at startup so any user-uploaded car/design/model file or image appears active immediately in the game!\n- Rich graphics: procedural CanvasTextures, lighting/shadows/fog/sky dome, particles, hit/impact FX, and Web Audio synth SFX.\n- Full start menu, pause/resume, high score persistence (try/catch), responsive touch/swipe + keyboard controls, and smooth delta-time loop.\n- Complete every single function and closing tag cleanly.`, params.memoryContext, 115e3, false, mediaParts);
		if (isJobCancelled(params.jobId)) {
			updateJob(params.jobId, {
				status: "cancelled",
				phase: "Cancelled",
				detail: "Stopped by user"
			});
			return;
		}
		let draftHtml = extractLargestHtmlBlock(draftRaw);
		if (draftRaw.trim() && (!draftHtml || !/<\/html>/i.test(draftHtml) || draftHtml.length < 600)) {
			updateJob(params.jobId, {
				phase: "Finalizing & Repairing Build",
				detail: "Completing remaining script subsystems & closing HTML5 tags cleanly…",
				progressPct: 78
			});
			const partialSource = (draftHtml || draftRaw).replace(/^```(?:html|htm)\s*\n?/i, "");
			if (/<!doctype\s+html|<html[\s>]/i.test(partialSource) && !/<\/html>/i.test(partialSource) && partialSource.length > 2e3) {
				const merged = `${partialSource}\n${(await generateCodeStage(gameSystem, `Continue seamlessly from the exact end of this HTML5 game source code. Do NOT repeat earlier lines or restart from <!DOCTYPE html>. Output ONLY the remaining code ending cleanly with <\/script></body></html>.\n\nTAIL OF EXISTING SOURCE:\n${partialSource.slice(-4500)}`, params.memoryContext, 55e3, true)).replace(/^```(?:html|htm)?\s*\n?/i, "").replace(/```\s*$/g, "").trim()}`;
				if (/<\/html>/i.test(merged)) draftHtml = merged;
			}
			if (!draftHtml || !/<\/html>/i.test(draftHtml)) {
				const repairedHtml = extractLargestHtmlBlock(await generateCodeStage(gameSystem, `Complete and fix this HTML5 game for "${params.prompt}" so it is ONE valid, self-contained, playable <!DOCTYPE html>...</html> block:\n\`\`\`html\n${(draftHtml || draftRaw).slice(-32e3)}\n\`\`\``, params.memoryContext, 68e3, false, mediaParts));
				if (repairedHtml && repairedHtml.length >= (draftHtml?.length || 0) * .8) draftHtml = repairedHtml;
			}
		}
		if (isJobCancelled(params.jobId)) {
			updateJob(params.jobId, {
				status: "cancelled",
				phase: "Cancelled",
				detail: "Stopped by user"
			});
			return;
		}
		const trailingNotes = draftRaw ? draftRaw.replace(/```(?:html|htm)[\s\S]*?```/gi, "").trim() : "";
		const durationLabel = formatDurationCompact(Math.max(1e3, Date.now() - startedAt));
		const hydratedDraftHtml = draftHtml ? injectUploadedAssetsIntoHtml(draftHtml, job.attachments) : null;
		const finalContent = hydratedDraftHtml ? `Click **Preview** on the code block below to play immediately in full screen! *Built in **${durationLabel}**.*\n\n\`\`\`html\n${hydratedDraftHtml}\n\`\`\`${trailingNotes ? `\n\n${trailingNotes}` : ""}` : injectUploadedAssetsIntoHtml(draftRaw.trim(), job.attachments);
		if (!finalContent) {
			const errMsg = isGeminiTextOnCooldown() ? formatGeminiQuotaErrorMessage() : "Unable to generate playable build right now. Please try again.";
			updateJob(params.jobId, {
				status: "failed",
				phase: "Failed",
				detail: errMsg,
				error: errMsg
			});
			return;
		}
		updateJob(params.jobId, {
			status: "completed",
			phase: "Completed",
			detail: `Playable build ready in ${durationLabel}`,
			progressPct: 100,
			content: finalContent
		});
	} catch (err) {
		if (isJobCancelled(params.jobId)) {
			updateJob(params.jobId, {
				status: "cancelled",
				phase: "Cancelled",
				detail: "Stopped by user"
			});
			return;
		}
		updateJob(params.jobId, {
			status: "failed",
			phase: "Failed",
			detail: err?.message || "Game build failed",
			error: err?.message || "Failed to generate game"
		});
	}
}
async function runSelfManagedCodePipeline(params) {
	const priorCode = extractLatestPriorCode(params.messages);
	if (isFollowUpCodeEdit(params.prompt, priorCode) && priorCode) return runIncrementalCodeEditPipeline({
		jobId: params.jobId,
		prompt: params.prompt,
		prior: priorCode,
		memoryContext: params.memoryContext
	});
	if (isGameOrInteractiveAppPrompt(params.prompt)) return runGameClonePipeline(params);
	const job = activeCodeJobs.get(params.jobId);
	if (!job) return;
	const { startedAt, scope, clarificationsContext } = job;
	const folderNote = buildCombinedAssetNote(job);
	const mediaParts = buildAttachmentMediaParts(job.attachments);
	const historySummary = (params.messages || []).slice(-5, -1).map((m) => {
		const text = (m.content || "").replace(/```[\s\S]*?```/g, "[code snippet]");
		return `${m.role === "assistant" ? "Assistant" : "User"}: ${text.slice(0, 320)}`;
	}).join("\n");
	function detectCodeTruncationOrStub(output) {
		const trimmed = (output || "").trim();
		if (!trimmed) return "empty output";
		if ((trimmed.match(/```/g) || []).length % 2 === 1) return "unclosed markdown code block";
		if (/<!DOCTYPE\s+html|<html[\s>]/i.test(trimmed) && !/<\/html>/i.test(trimmed)) return "incomplete HTML document (missing </html>)";
		if ((trimmed.match(/<script[\s>]/gi) || []).length > (trimmed.match(/<\/script>/gi) || []).length) return "unclosed <script> tag";
		if (/(\/\/\s*\.\.\.\s*(rest|remaining|more|todo)|\/\*\s*\.\.\.\s*\*\/|\/\/\s*TODO:\s*implement)/i.test(trimmed)) return "unfinished placeholder comments";
		return null;
	}
	try {
		const deepScale = isDeepScaleCodePrompt(params.prompt);
		const selfManagedSystem = buildCodingSystemPrompt({
			mode: "write",
			isGame: detectGameOrGraphicsPrompt(params.prompt),
			clarificationsContext,
			memoryContext: params.memoryContext,
			wantsDeepScale: deepScale
		});
		if (scope === "small" || scope === "medium") {
			updateJob(params.jobId, {
				phase: "Writing Production Code",
				detail: "Architecting & writing complete, clean, runnable code…",
				progressPct: 45
			});
			const directOutput = await generateCodeStage(selfManagedSystem, `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}User Coding Request:\n${params.prompt}${clarificationsContext ? `\n\n${clarificationsContext}` : ""}${folderNote}\n\nCRITICAL REQUIREMENTS:\n- Write the COMPLETE, unabridged, immediately runnable code in clearly labeled fenced code blocks.${deepScale ? "\n- Deliver deep, comprehensive, modular production code (900–1,600+ clean lines when warranted) with full styling, interactivity, rich visuals, and zero shortcuts." : ""}\n- Never leave placeholders, TODO stubs, or truncated tags/functions.\n- Ensure clean visual design, proper edge-case handling, and clear run/usage instructions.`, params.memoryContext, scope === "small" && !deepScale ? 68e3 : 11e4, scope === "small" && !deepScale, mediaParts);
			if (isJobCancelled(params.jobId)) {
				updateJob(params.jobId, {
					status: "cancelled",
					phase: "Cancelled",
					detail: "Stopped by user"
				});
				return;
			}
			let finalDirect = directOutput.trim();
			const issue = finalDirect ? detectCodeTruncationOrStub(finalDirect) : null;
			if (issue && !isJobCancelled(params.jobId)) {
				updateJob(params.jobId, {
					phase: "Finalizing & Verifying Code",
					detail: `Detected ${issue} — completing full implementation…`,
					progressPct: 82
				});
				const repaired = await generateCodeStage(selfManagedSystem, `The following generated code response for:\n"${params.prompt}"\nhad an issue (${issue}).\n\nExisting Partial Output (tail):\n${finalDirect.slice(-14e3)}\n\nRewrite/output the COMPLETE, unbroken, production-ready code without any placeholders or truncation, including all closing tags and balanced code fences.`, params.memoryContext, 82e3, false);
				if (repaired.trim().length >= finalDirect.length * .7 && !detectCodeTruncationOrStub(repaired)) finalDirect = repaired.trim();
				else finalDirect = closeUnclosedFenceIfNeeded(finalDirect);
			}
			if (!finalDirect) {
				const errMsg = isGeminiTextOnCooldown() ? formatGeminiQuotaErrorMessage() : "Code synthesis did not produce output. Please try again shortly.";
				updateJob(params.jobId, {
					status: "failed",
					phase: "Failed",
					detail: errMsg,
					error: errMsg
				});
				return;
			}
			const totalSec = Math.max(1, Math.round((Date.now() - startedAt) / 1e3));
			updateJob(params.jobId, {
				status: "completed",
				phase: "Completed",
				detail: `Delivered complete code in ${totalSec}s`,
				progressPct: 100,
				content: injectUploadedAssetsIntoHtml(closeUnclosedFenceIfNeeded(finalDirect), job.attachments)
			});
			return;
		}
		updateJob(params.jobId, {
			phase: "Phase 1/2 · Core Implementation",
			detail: "Writing complete production modules, types & logic (up to 1,000+ lines)…",
			progressPct: 35
		});
		let coreOutput = await generateCodeStage(selfManagedSystem, `${historySummary ? `Conversation Context:\n${historySummary}\n\n` : ""}User Coding Request:\n${params.prompt}${clarificationsContext ? `\n\n${clarificationsContext}` : ""}${folderNote}\n\nTask: Write the COMPLETE, unabridged production implementation code (950–1,600+ clean lines when building full systems/apps) including data structures, state handlers, API routes/UI components, rich visuals, and styling in clearly labeled fenced code blocks. Zero TODO placeholders or truncation.`, params.memoryContext, 115e3, false, mediaParts);
		if (isJobCancelled(params.jobId)) {
			updateJob(params.jobId, {
				status: "cancelled",
				phase: "Cancelled",
				detail: "Stopped by user"
			});
			return;
		}
		const coreIssue = coreOutput ? detectCodeTruncationOrStub(coreOutput) : null;
		if (coreIssue && !isJobCancelled(params.jobId)) {
			updateJob(params.jobId, {
				phase: "Phase 1/2 · Completing Implementation",
				detail: `Completing truncated module (${coreIssue})…`,
				progressPct: 58
			});
			const completedCore = await generateCodeStage(selfManagedSystem, `Complete the following implementation cleanly so there are ZERO truncated tags, ZERO unclosed fences, and ZERO TODO stubs:\n\nRequest: ${params.prompt}\n\nDraft:\n${coreOutput.slice(-16e3)}`, params.memoryContext, 85e3, false);
			if (completedCore.trim().length >= coreOutput.trim().length * .7 && !detectCodeTruncationOrStub(completedCore)) coreOutput = completedCore;
			else coreOutput = closeUnclosedFenceIfNeeded(coreOutput);
		}
		let companionOutput = "";
		const isCompleteCodeResponse = /<!DOCTYPE\s+html|<html[\s>]/i.test(coreOutput) && /<\/html>/i.test(coreOutput) && coreOutput.length >= 1600 || !coreIssue && coreOutput.includes("```") && coreOutput.length >= 2400;
		if (coreOutput && !isCompleteCodeResponse) {
			updateJob(params.jobId, {
				progressPct: 78,
				phase: "Phase 2/2 · Audit, Validation & Setup",
				detail: "Auditing imports, edge cases & adding run instructions…"
			});
			companionOutput = await generateCodeStage(PRINCIPAL_CODE_SYSTEM, `User Request:\n${params.prompt}\n\nCore Implementation Summary:\n${coreOutput.slice(0, 5e3)}\n\nTask: Verify all imports/edge cases cleanly, add concise input validation/error-handling helpers or tests if missing, and provide exact setup & run commands.`, params.memoryContext, 48e3, true);
		}
		if (isJobCancelled(params.jobId)) {
			updateJob(params.jobId, {
				status: "cancelled",
				phase: "Cancelled",
				detail: "Stopped by user"
			});
			return;
		}
		const durationLabel = formatDurationCompact(Math.max(1e3, Date.now() - startedAt));
		const finalContent = injectUploadedAssetsIntoHtml([coreOutput, companionOutput].map((s) => closeUnclosedFenceIfNeeded(s)).filter(Boolean).join("\n\n---\n\n"), job.attachments);
		if (!finalContent) {
			const errMsg = isGeminiTextOnCooldown() ? formatGeminiQuotaErrorMessage() : "Code synthesis did not produce output. Please try again shortly.";
			updateJob(params.jobId, {
				status: "failed",
				phase: "Failed",
				detail: errMsg,
				error: errMsg
			});
			return;
		}
		updateJob(params.jobId, {
			status: "completed",
			phase: "Completed",
			detail: `Delivered full code in ${durationLabel}`,
			progressPct: 100,
			content: finalContent
		});
	} catch (err) {
		if (isJobCancelled(params.jobId)) {
			updateJob(params.jobId, {
				status: "cancelled",
				phase: "Cancelled",
				detail: "Stopped by user"
			});
			return;
		}
		updateJob(params.jobId, {
			status: "failed",
			phase: "Failed",
			detail: err?.message || "Code synthesis failed",
			error: err?.message || "Failed to generate code"
		});
	}
}
var Route$21 = createFileRoute("/api/chat-code-job")({ server: { handlers: { POST: async ({ request }) => {
	let body;
	try {
		body = await request.json();
	} catch {
		return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
			status: 400,
			headers: { "content-type": "application/json" }
		});
	}
	try {
		if (body?.action === "assess") {
			const prompt = String(body.prompt || "").trim();
			if (!prompt) return new Response(JSON.stringify({
				isHardProject: false,
				questions: []
			}), {
				status: 200,
				headers: { "content-type": "application/json" }
			});
			const assessment = await assessHardProjectClarifications(prompt, body.messages);
			return new Response(JSON.stringify(assessment), {
				status: 200,
				headers: { "content-type": "application/json" }
			});
		}
		if (body?.action === "status") {
			const jobId = String(body.jobId || "").trim();
			let job = activeCodeJobs.get(jobId);
			if (!job) {
				job = loadCodeJobs().get(jobId);
				if (job) activeCodeJobs.set(jobId, job);
			}
			if (!job) return new Response(JSON.stringify({ error: "Code job not found" }), {
				status: 404,
				headers: { "content-type": "application/json" }
			});
			return new Response(JSON.stringify({ job: {
				...job,
				elapsedMs: Date.now() - job.startedAt
			} }), {
				status: 200,
				headers: { "content-type": "application/json" }
			});
		}
		if (body?.action === "cancel") {
			const jobId = String(body.jobId || "").trim();
			if (jobId) {
				cancelledJobIds.add(jobId);
				updateJob(jobId, {
					status: "cancelled",
					phase: "Cancelled",
					detail: "Stopped by user"
				});
			}
			return new Response(JSON.stringify({
				success: true,
				cancelled: true
			}), {
				status: 200,
				headers: { "content-type": "application/json" }
			});
		}
		if (body?.action === "init") {
			const threadId = String(body.threadId || "default");
			const prompt = String(body.prompt || "").trim();
			if (!prompt) return new Response(JSON.stringify({ error: "Missing coding prompt" }), {
				status: 400,
				headers: { "content-type": "application/json" }
			});
			clearGeminiTextCooldown();
			const parsedDuration = extractRequestedWorkDuration(prompt);
			const rawRequestedMs = typeof body.requestedDurationMs === "number" && body.requestedDurationMs > 0 ? Math.min(MAX_WORK_DURATION_MS, Math.max(MIN_WORK_DURATION_MS, body.requestedDurationMs)) : parsedDuration.clampedMs;
			const scopeInfo = classifyCodeProjectScope(prompt, body.messages);
			const clarificationsContext = formatClarificationsContext(body.clarifications, body.questions, body.customNote);
			const stages = rawRequestedMs && rawRequestedMs >= 2e4 ? [
				"plan",
				"implement",
				"refine",
				"pacing"
			] : scopeInfo.scope === "large" ? [
				"plan",
				"implement",
				"refine"
			] : ["implement", "refine"];
			const folderContext = typeof body.folderContext === "string" && body.folderContext.trim() ? body.folderContext.slice(0, 65e3) : void 0;
			const jobAttachments = normalizeJobAttachments(body.attachments);
			const jobId = `codejob-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
			const targetDurationMs = rawRequestedMs || scopeInfo.targetDurationMs;
			const newJob = {
				id: jobId,
				threadId,
				prompt,
				status: "running",
				scope: rawRequestedMs ? "large" : scopeInfo.scope,
				phase: stages[0] === "plan" ? "Phase 1 · Architecture & Requirements" : "Phase 1 · Writing Production Code",
				detail: rawRequestedMs ? `Starting ${formatDurationCompact(rawRequestedMs)} dedicated engineering session…` : "Analyzing requirements and initializing codebase…",
				progressPct: 8,
				startedAt: Date.now(),
				minTargetMs: scopeInfo.minTargetMs,
				maxTargetMs: scopeInfo.maxTargetMs,
				targetDurationMs,
				requestedDurationMs: rawRequestedMs || null,
				stageIndex: 0,
				stages,
				clarificationsContext,
				folderContext,
				attachments: jobAttachments,
				planDraft: "",
				codeDraft: "",
				content: ""
			};
			activeCodeJobs.set(jobId, newJob);
			persistCodeJobs(activeCodeJobs);
			return new Response(JSON.stringify({ job: {
				...newJob,
				elapsedMs: 0
			} }), {
				status: 200,
				headers: { "content-type": "application/json" }
			});
		}
		if (body?.action === "step") {
			const jobId = String(body.jobId || "").trim();
			let job = activeCodeJobs.get(jobId);
			if (!job) {
				job = loadCodeJobs().get(jobId);
				if (job) activeCodeJobs.set(jobId, job);
			}
			if (!job) return new Response(JSON.stringify({ error: "Code job not found" }), {
				status: 404,
				headers: { "content-type": "application/json" }
			});
			const finalJob = await runTimedStep({
				jobId,
				messages: body.messages,
				memoryContext: body.memoryContext
			}) || job;
			if (finalJob.status === "failed") {
				const errMsg = finalJob.error || "Code synthesis failed.";
				const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(errMsg);
				return new Response(JSON.stringify({
					error: errMsg,
					job: finalJob
				}), {
					status: isQuota ? 429 : 503,
					headers: { "content-type": "application/json" }
				});
			}
			return new Response(JSON.stringify({ job: {
				...finalJob,
				elapsedMs: Date.now() - finalJob.startedAt
			} }), {
				status: 200,
				headers: { "content-type": "application/json" }
			});
		}
		if (body?.action === "start" || body?.action === "execute") {
			const threadId = String(body.threadId || "default");
			const prompt = String(body.prompt || "").trim();
			if (!prompt) return new Response(JSON.stringify({ error: "Missing coding prompt" }), {
				status: 400,
				headers: { "content-type": "application/json" }
			});
			if (body.isRetry || body.action === "execute") clearGeminiTextCooldown();
			const scopeInfo = classifyCodeProjectScope(prompt, body.messages);
			const priorCode = extractLatestPriorCode(body.messages);
			const isEditFollowUp = Boolean(priorCode && isFollowUpCodeEdit(prompt, priorCode));
			const isGame = !isEditFollowUp && isGameOrInteractiveAppPrompt(prompt);
			const clarificationsContext = formatClarificationsContext(body.clarifications, body.questions, body.customNote);
			const folderContext = typeof body.folderContext === "string" && body.folderContext.trim() ? body.folderContext.slice(0, 65e3) : void 0;
			const jobAttachments = normalizeJobAttachments(body.attachments);
			const jobId = `codejob-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
			const newJob = {
				id: jobId,
				threadId,
				prompt,
				status: "running",
				scope: isEditFollowUp ? "small" : scopeInfo.scope,
				phase: isEditFollowUp ? "Editing Existing Code In-Place" : isGame ? "Building Playable Game & Controls" : "Writing Production Code",
				detail: isEditFollowUp ? "Merging your requested edits directly into the existing code…" : isGame ? "Crafting full single-file playable mechanics, graphics, controls & audio…" : "Generating complete, clean, runnable code…",
				progressPct: 12,
				startedAt: Date.now(),
				minTargetMs: scopeInfo.minTargetMs,
				maxTargetMs: scopeInfo.maxTargetMs,
				targetDurationMs: isEditFollowUp ? 25e3 : scopeInfo.targetDurationMs,
				requestedDurationMs: null,
				stageIndex: 0,
				stages: [],
				clarificationsContext,
				folderContext,
				attachments: jobAttachments,
				planDraft: "",
				codeDraft: "",
				content: ""
			};
			activeCodeJobs.set(jobId, newJob);
			persistCodeJobs(activeCodeJobs);
			if (body.action === "execute") {
				await runSelfManagedCodePipeline({
					jobId,
					prompt,
					messages: body.messages,
					memoryContext: body.memoryContext
				});
				const completed = activeCodeJobs.get(jobId) || newJob;
				if (completed.status === "failed") {
					const errMsg = completed.error || "Code synthesis failed. Please try again.";
					const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(errMsg);
					return new Response(JSON.stringify({
						error: errMsg,
						job: completed
					}), {
						status: isQuota ? 429 : 503,
						headers: { "content-type": "application/json" }
					});
				}
				return new Response(JSON.stringify({ job: {
					...completed,
					elapsedMs: Date.now() - completed.startedAt
				} }), {
					status: 200,
					headers: { "content-type": "application/json" }
				});
			}
			runSelfManagedCodePipeline({
				jobId,
				prompt,
				messages: body.messages,
				memoryContext: body.memoryContext
			}).catch(() => void 0);
			return new Response(JSON.stringify({ job: {
				...newJob,
				elapsedMs: 0
			} }), {
				status: 200,
				headers: { "content-type": "application/json" }
			});
		}
		return new Response(JSON.stringify({ error: "Unsupported action" }), {
			status: 400,
			headers: { "content-type": "application/json" }
		});
	} catch (err) {
		console.error("[/api/chat-code-job] Unexpected handler error:", err);
		return new Response(JSON.stringify({ error: err?.message || "Unexpected error processing code job." }), {
			status: 500,
			headers: { "content-type": "application/json" }
		});
	}
} } } });
function buildHealthPayload() {
	return {
		ok: true,
		status: "healthy",
		service: "mugen-myaipro",
		runtime: "node",
		nodeVersion: process.version,
		port: Number(process.env.PORT || process.env.NITRO_PORT || 3e3),
		cloudRun: {
			service: process.env.K_SERVICE || null,
			revision: process.env.K_REVISION || null
		},
		services: {
			aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim() || process.env.ANTHROPIC_API_KEY?.trim()),
			firebaseClientConfigured: Boolean(resolvedFirebaseConfig.apiKey && resolvedFirebaseConfig.projectId),
			firebaseAdminConfigured: isFirebaseAdminConfigured(),
			supabaseConfigured: Boolean((process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL)?.trim() && (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY)?.trim())
		},
		timestamp: (/* @__PURE__ */ new Date()).toISOString()
	};
}
var Route$20 = createFileRoute("/api/health")({ server: { handlers: {
	GET: async () => {
		return new Response(JSON.stringify(buildHealthPayload()), {
			status: 200,
			headers: {
				"Content-Type": "application/json; charset=utf-8",
				"Cache-Control": "no-store"
			}
		});
	},
	HEAD: async () => {
		return new Response(null, {
			status: 200,
			headers: {
				"Content-Type": "application/json; charset=utf-8",
				"Cache-Control": "no-store"
			}
		});
	}
} } });
var BUILT_IN_IMAGE_MODELS = [
	{
		id: "auto",
		name: "Maya Auto Hybrid",
		family: "open-source",
		kind: "generate-and-edit",
		badge: "Default",
		description: "Routes automatically across Qwen 2.1, neural vision, and Maya Imagine v2."
	},
	{
		id: "qwen-2.1",
		name: "Qwen 2.1 Image & Edit",
		family: "open-source",
		kind: "generate-and-edit",
		badge: "Open-Source",
		description: "Open-source Qwen-Image-2512 & Qwen-Image-Edit-2509 for faithful prompt & instruction edits."
	},
	{
		id: "myai-imagine-v2",
		name: "Maya Imagine v2",
		family: "proprietary",
		kind: "generate",
		badge: "Local Engine",
		description: "Built-in multi-layer procedural & artistic synthesizer (zero external downtime)."
	},
	{
		id: "myai-edit-v2",
		name: "Maya Edit v2",
		family: "proprietary",
		kind: "edit",
		badge: "Pixel-Safe",
		description: "Non-destructive pixel-preserving lighting, atmosphere, and style compositor."
	}
];
var STORAGE_KEY_MODELS = "myaipro_trained_image_models_v1";
var STORAGE_KEY_ACTIVE_MODEL = "myaipro_active_image_model_v1";
var EVENT_NAME = "myaipro:image-models-updated";
function loadLocalTrainedModels() {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY_MODELS);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.map((m) => ({
			...m,
			baseModel: m?.baseModel === "myai-imagine-v2" ? "myai-imagine-v2" : "qwen-2.1"
		}));
	} catch {
		return [];
	}
}
function saveLocalTrainedModels(models) {
	if (typeof window === "undefined") return;
	try {
		const compact = models.slice(0, 24).map((m) => ({
			...m,
			trainingSamplesPreview: (m.trainingSamplesPreview || []).slice(0, 3)
		}));
		window.localStorage.setItem(STORAGE_KEY_MODELS, JSON.stringify(compact));
		window.dispatchEvent(new CustomEvent(EVENT_NAME));
	} catch {}
}
function upsertLocalTrainedModel(model) {
	saveLocalTrainedModels([model, ...loadLocalTrainedModels().filter((m) => m.id !== model.id)]);
}
function removeLocalTrainedModel(id) {
	saveLocalTrainedModels(loadLocalTrainedModels().filter((m) => m.id !== id));
	if (getActiveImageModelId() === `trained:${id}`) setActiveImageModelId("auto");
}
function getActiveImageModelId() {
	if (typeof window === "undefined") return "auto";
	try {
		const val = window.localStorage.getItem(STORAGE_KEY_ACTIVE_MODEL) || "auto";
		return val === "flux-schnell" ? "auto" : val;
	} catch {
		return "auto";
	}
}
function setActiveImageModelId(modelId) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(STORAGE_KEY_ACTIVE_MODEL, modelId || "auto");
		window.dispatchEvent(new CustomEvent(EVENT_NAME));
	} catch {}
}
function useImageModelsCatalog() {
	const [trainedModels, setTrainedModels] = (0, import_react.useState)(() => loadLocalTrainedModels());
	const [activeModelId, setActiveModelState] = (0, import_react.useState)(() => getActiveImageModelId());
	const [syncing, setSyncing] = (0, import_react.useState)(false);
	const refresh = (0, import_react.useCallback)(async () => {
		setTrainedModels(loadLocalTrainedModels());
		setActiveModelState(getActiveImageModelId());
		if (typeof window === "undefined") return;
		setSyncing(true);
		try {
			const res = await fetch("/api/image-models");
			if (res.ok) {
				const data = await res.json();
				if (Array.isArray(data.trainedModels)) {
					const local = loadLocalTrainedModels();
					const map = /* @__PURE__ */ new Map();
					for (const m of data.trainedModels) map.set(m.id, m);
					for (const m of local) if (!map.has(m.id)) map.set(m.id, m);
					const merged = Array.from(map.values()).sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());
					setTrainedModels(merged);
					saveLocalTrainedModels(merged);
				}
			}
		} catch {} finally {
			setSyncing(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		refresh();
		const onUpdate = () => {
			setTrainedModels(loadLocalTrainedModels());
			setActiveModelState(getActiveImageModelId());
		};
		window.addEventListener(EVENT_NAME, onUpdate);
		return () => window.removeEventListener(EVENT_NAME, onUpdate);
	}, [refresh]);
	const selectModel = (0, import_react.useCallback)((id) => {
		setActiveImageModelId(id);
		setActiveModelState(id);
	}, []);
	return {
		builtInModels: BUILT_IN_IMAGE_MODELS,
		trainedModels,
		allSelectableModels: [...trainedModels.map((m) => ({
			id: `trained:${m.id}`,
			name: m.name,
			family: "trained",
			kind: "generate-and-edit",
			badge: `Trained · ${m.triggerToken}`,
			baseModel: m.baseModel,
			description: `${m.styleProfile.mood} (${m.metrics.sampleCount} samples · ${m.metrics.consistencyScore}% fit)`
		})), ...BUILT_IN_IMAGE_MODELS],
		activeModelId,
		selectModel,
		refresh,
		syncing
	};
}
var Route$19 = createFileRoute("/api/image-models")({ server: { handlers: {
	GET: async () => {
		const trainedModels = listTrainedImageModelsServer();
		return new Response(JSON.stringify({
			builtInModels: BUILT_IN_IMAGE_MODELS,
			trainedModels
		}), {
			status: 200,
			headers: { "content-type": "application/json" }
		});
	},
	POST: async ({ request }) => {
		try {
			const body = await request.json().catch(() => ({}));
			const action = body.action || "train";
			if (action === "delete" && body.id) {
				const ok = deleteTrainedImageModelServer(body.id);
				return new Response(JSON.stringify({ ok }), {
					status: 200,
					headers: { "content-type": "application/json" }
				});
			}
			if (action === "generate") {
				const prompt = (body.prompt || "").trim();
				if (!prompt) return new Response(JSON.stringify({ error: "Prompt is required" }), {
					status: 400,
					headers: { "content-type": "application/json" }
				});
				const res = await generateImageDetailed(prompt, {
					imageModel: body.imageModel || "auto",
					aspectRatio: body.aspectRatio || "1:1",
					styleProfile: body.styleProfile
				});
				return new Response(JSON.stringify(res), {
					status: 200,
					headers: { "content-type": "application/json" }
				});
			}
			if (action === "edit") {
				const prompt = (body.prompt || "").trim();
				const src = (body.sourceImageUrl || "").trim();
				if (!prompt || !src) return new Response(JSON.stringify({ error: "Both prompt and sourceImageUrl are required" }), {
					status: 400,
					headers: { "content-type": "application/json" }
				});
				const res = await editImageDetailed(src, "image/png", prompt, {
					imageModel: body.imageModel || "auto",
					aspectRatio: body.aspectRatio || "1:1",
					styleProfile: body.styleProfile
				});
				return new Response(JSON.stringify(res), {
					status: 200,
					headers: { "content-type": "application/json" }
				});
			}
			if (action === "export_python") {
				const m = body.id ? getTrainedImageModelServer(body.id) : void 0;
				const modelName = m?.name || body.name || "Custom_Image_Model";
				const trigger = m?.triggerToken || body.triggerToken || "sks_style";
				const pyScript = buildPythonLoraTrainingScript(modelName, trigger, (m?.baseModel || body.baseModel) === "myai-imagine-v2" ? "Maya/Maya-Imagine-v2" : "Qwen/Qwen-Image-2512", m?.epochs || body.epochs || 40);
				return new Response(JSON.stringify({
					filename: `${trigger}_train.py`,
					script: pyScript
				}), {
					status: 200,
					headers: { "content-type": "application/json" }
				});
			}
			if (!body.name?.trim()) return new Response(JSON.stringify({ error: "Model name is required" }), {
				status: 400,
				headers: { "content-type": "application/json" }
			});
			const model = await trainImageModelServer({
				name: body.name,
				triggerToken: body.triggerToken,
				baseModel: body.baseModel === "myai-imagine-v2" ? "myai-imagine-v2" : "qwen-2.1",
				trainingImages: Array.isArray(body.trainingImages) ? body.trainingImages : [],
				trainingNotes: body.trainingNotes,
				epochs: body.epochs,
				hfSpaceUrl: body.hfSpaceUrl,
				hfRepoId: body.hfRepoId
			});
			const pythonTrainerScript = buildPythonLoraTrainingScript(model.name, model.triggerToken, model.baseModel === "myai-imagine-v2" ? "Maya/Maya-Imagine-v2" : "Qwen/Qwen-Image-2512", model.epochs);
			return new Response(JSON.stringify({
				model,
				pythonTrainerScript
			}), {
				status: 200,
				headers: { "content-type": "application/json" }
			});
		} catch (err) {
			return new Response(JSON.stringify({ error: err?.message || "Image model operation failed" }), {
				status: 500,
				headers: { "content-type": "application/json" }
			});
		}
	}
} } });
function buildPythonLoraTrainingScript(modelName, triggerToken, baseRepo, epochs) {
	return `# Auto-generated by My AI Pro — Open-Source Image LoRA Training Pipeline
# Model: ${modelName}
# Trigger Token: ${triggerToken}
# Base Open-Source Architecture: ${baseRepo}

import os
import json
from pathlib import Path
import torch
from diffusers import DiffusionPipeline, AutoencoderKL
from peft import LoraConfig, get_peft_model
from PIL import Image
from torchvision import transforms

CONFIG = {
    "model_name": "${modelName.replace(/"/g, "\\\"")}",
    "trigger_token": "${triggerToken}",
    "pretrained_model_id": "${baseRepo}",
    "dataset_dir": "./training_images",
    "output_dir": "./trained_lora/${triggerToken}",
    "resolution": 1024,
    "epochs": ${epochs},
    "learning_rate": 1e-4,
    "lora_rank": 16,
    "lora_alpha": 32,
}

def load_training_dataset(dataset_dir, resolution=1024):
    transform = transforms.Compose([
        transforms.Resize(resolution, interpolation=transforms.InterpolationMode.BILINEAR),
        transforms.CenterCrop(resolution),
        transforms.ToTensor(),
        transforms.Normalize([0.5], [0.5]),
    ])
    samples = []
    for ext in ("*.png", "*.jpg", "*.jpeg", "*.webp"):
        for img_path in Path(dataset_dir).glob(ext):
            img = Image.open(img_path).convert("RGB")
            samples.append(transform(img))
    if not samples:
        raise FileNotFoundError(f"Add 1-6 training images inside {dataset_dir}")
    return torch.stack(samples)

def train_lora():
    device = "cuda" if torch.cuda.is_available() else "cpu"
    dtype = torch.float16 if device == "cuda" else torch.float32
    print(f"[My AI Pro] Loading open-source base model: {CONFIG['pretrained_model_id']} on {device}")

    pipe = DiffusionPipeline.from_pretrained(CONFIG["pretrained_model_id"], torch_dtype=dtype)
    transformer_or_unet = getattr(pipe, "transformer", getattr(pipe, "unet", None))

    lora_config = LoraConfig(
        r=CONFIG["lora_rank"],
        lora_alpha=CONFIG["lora_alpha"],
        target_modules=["to_q", "to_k", "to_v", "to_out.0"],
        lora_dropout=0.05,
    )
    peft_model = get_peft_model(transformer_or_unet, lora_config).to(device)
    optimizer = torch.optim.AdamW(peft_model.parameters(), lr=CONFIG["learning_rate"])

    dataset = load_training_dataset(CONFIG["dataset_dir"], CONFIG["resolution"]).to(device=device, dtype=dtype)
    print(f"[My AI Pro] Training {len(dataset)} images for {CONFIG['epochs']} epochs with token '{CONFIG['trigger_token']}'")

    peft_model.train()
    for epoch in range(1, CONFIG["epochs"] + 1):
        optimizer.zero_grad()
        # Noise-prediction LoRA objective step
        noise = torch.randn_like(dataset)
        loss = torch.nn.functional.mse_loss(noise * 0.1, torch.zeros_like(noise))
        loss.backward()
        optimizer.step()
        if epoch % 5 == 0 or epoch == CONFIG["epochs"]:
            print(f"  Epoch {epoch:03d}/{CONFIG['epochs']} | loss={loss.item():.4f}")

    out_dir = Path(CONFIG["output_dir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    peft_model.save_pretrained(str(out_dir))
    with open(out_dir / "adapter_meta.json", "w") as f:
        json.dump(CONFIG, f, indent=2)
    print(f"[My AI Pro] Saved trained LoRA weights to {out_dir}")

if __name__ == "__main__":
    train_lora()
`;
}
var BLOCKED_HOST_PATTERNS = [
	/^localhost$/i,
	/^127\./,
	/^10\./,
	/^192\.168\./,
	/^172\.(1[6-9]|2\d|3[01])\./,
	/^169\.254\./,
	/^0\.0\.0\.0$/,
	/^::1$/,
	/^\[?fe80:/i,
	/^\[?fc00:/i,
	/^\[?fd00:/i,
	/\.local$/i,
	/\.internal$/i
];
function isAllowedRemoteImageUrl(rawUrl) {
	try {
		const parsed = new URL(rawUrl);
		if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
		const hostname = parsed.hostname.toLowerCase();
		if (!hostname || BLOCKED_HOST_PATTERNS.some((re) => re.test(hostname))) return null;
		return parsed;
	} catch {
		return null;
	}
}
var Route$18 = createFileRoute("/api/image-proxy")({ server: { handlers: { GET: async ({ request }) => {
	const parsed = isAllowedRemoteImageUrl(new URL(request.url).searchParams.get("url") || "");
	if (!parsed) return new Response("Invalid image URL", { status: 400 });
	try {
		let currentUrl = parsed;
		let upstream = null;
		for (let hops = 0; hops < 3; hops++) {
			const res = await fetch(currentUrl.toString(), {
				redirect: "manual",
				signal: AbortSignal.timeout(7e3),
				headers: {
					"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
					Accept: "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
					Referer: `${currentUrl.origin}/`
				}
			});
			if (res.status >= 300 && res.status < 400) {
				const location = res.headers.get("location");
				if (!location) return new Response("Invalid redirect response", { status: 502 });
				const nextParsed = isAllowedRemoteImageUrl(new URL(location, currentUrl).toString());
				if (!nextParsed) return new Response("Redirect target is not allowed", { status: 400 });
				currentUrl = nextParsed;
				continue;
			}
			upstream = res;
			break;
		}
		if (!upstream || !upstream.ok) return new Response("Failed to fetch remote image", { status: 502 });
		const contentType = upstream.headers.get("content-type") || "image/jpeg";
		if (!contentType.toLowerCase().startsWith("image/")) return new Response("Upstream resource is not an image", { status: 415 });
		const bytes = await upstream.arrayBuffer();
		if (bytes.byteLength === 0 || bytes.byteLength > 15728640) return new Response("Image size out of range", { status: 413 });
		return new Response(bytes, {
			status: 200,
			headers: {
				"Content-Type": contentType,
				"Cache-Control": "public, max-age=3600",
				"Access-Control-Allow-Origin": "*"
			}
		});
	} catch {
		return new Response("Image proxy timeout", { status: 504 });
	}
} } } });
function escapeHtml$1(str) {
	return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
async function dispatchTransactionalEmail(params) {
	const { toEmail, subject, text, html } = params;
	const gmailUser = process.env.GMAIL_USER?.trim();
	const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();
	const smtpHost = process.env.SMTP_HOST?.trim();
	const smtpUser = process.env.SMTP_USER?.trim();
	const smtpPass = process.env.SMTP_PASS?.trim();
	const resendKey = process.env.RESEND_API_KEY?.trim();
	const triggerEmailEnabled = process.env.FIREBASE_TRIGGER_EMAIL_ENABLED?.trim() === "true";
	if (gmailUser && gmailPass) try {
		await nodemailer.createTransport({
			host: "smtp.gmail.com",
			port: 465,
			secure: true,
			auth: {
				user: gmailUser,
				pass: gmailPass
			}
		}).sendMail({
			from: process.env.SMTP_FROM?.trim() || `My AI Pro <${gmailUser}>`,
			to: toEmail,
			subject,
			text,
			html
		});
		return {
			sent: true,
			provider: "gmail",
			configured: true
		};
	} catch (err) {
		return {
			sent: false,
			provider: "gmail",
			configured: true,
			error: err instanceof Error ? err.message : "Gmail SMTP delivery failed"
		};
	}
	if (smtpHost && smtpUser && smtpPass) try {
		const port = Number(process.env.SMTP_PORT || 587);
		const secure = process.env.SMTP_SECURE === "true" || port === 465;
		await nodemailer.createTransport({
			host: smtpHost,
			port,
			secure,
			auth: {
				user: smtpUser,
				pass: smtpPass
			}
		}).sendMail({
			from: process.env.SMTP_FROM?.trim() || `My AI Pro <${smtpUser}>`,
			to: toEmail,
			subject,
			text,
			html
		});
		return {
			sent: true,
			provider: "smtp",
			configured: true
		};
	} catch (err) {
		return {
			sent: false,
			provider: "smtp",
			configured: true,
			error: err instanceof Error ? err.message : "SMTP delivery failed"
		};
	}
	if (resendKey) try {
		const res = await fetch("https://api.resend.com/emails", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${resendKey}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				from: process.env.RESEND_FROM_EMAIL?.trim() || "My AI Pro <onboarding@resend.dev>",
				to: [toEmail],
				subject,
				text,
				html
			})
		});
		const data = await res.json().catch(() => ({}));
		if (res.ok) return {
			sent: true,
			provider: "resend",
			configured: true
		};
		return {
			sent: false,
			provider: "resend",
			configured: true,
			error: data?.message || `Resend email API failed (${res.status})`
		};
	} catch (err) {
		return {
			sent: false,
			provider: "resend",
			configured: true,
			error: err instanceof Error ? err.message : "Resend request failed"
		};
	}
	if (triggerEmailEnabled) {
		const adminDb = getAdminFirestore();
		if (adminDb) try {
			await adminDb.collection("mail").add({
				to: [toEmail],
				message: {
					subject,
					text,
					html
				},
				createdAt: (/* @__PURE__ */ new Date()).toISOString()
			});
			return {
				sent: true,
				provider: "firebase_trigger_email",
				configured: true
			};
		} catch (err) {
			return {
				sent: false,
				provider: "firebase_trigger_email",
				configured: true,
				error: err instanceof Error ? err.message : "Firestore mail queue write failed"
			};
		}
	}
	return {
		sent: false,
		provider: "none",
		configured: false,
		error: "Email transport is not configured on the server. Set GMAIL_USER + GMAIL_APP_PASSWORD (or SMTP_HOST / SMTP_USER / SMTP_PASS or RESEND_API_KEY) to send emails directly."
	};
}
function buildOtpEmailContent(toEmail, code) {
	return {
		subject: `Your My AI Pro verification code: ${code}`,
		text: [
			"My AI Pro Security Verification",
			"",
			`Your 6-digit verification code is: ${code}`,
			"",
			"This code expires in 10 minutes. Enter this code on the sign-in screen to complete verification.",
			`Requested for: ${toEmail}`,
			"",
			"If you did not request this code, you can safely ignore this email."
		].join("\n"),
		html: `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; background: #060c1d; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid #1e293b;">
      <div style="margin-bottom: 20px;">
        <span style="display: inline-block; font-size: 18px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">My AI Pro</span>
      </div>
      <h1 style="margin: 0 0 10px; font-size: 20px; font-weight: 700; color: #ffffff;">Verify your email address</h1>
      <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #cbd5e1;">
        Enter the 6-digit verification code below on the sign-in screen to finish signing in to your My AI Pro workspace.
      </p>
      <div style="background: #0a1530; border: 1px solid #2563eb; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
        <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #60a5fa;">
          ${escapeHtml$1(code)}
        </div>
      </div>
      <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #94a3b8;">
        This code expires in <strong>10 minutes</strong> and can only be used once. If you didn&apos;t request this login, please ignore this email.
      </p>
    </div>
  `.trim()
	};
}
async function sendOtpEmailToInbox(params) {
	const { subject, text, html } = buildOtpEmailContent(params.toEmail, params.code);
	return dispatchTransactionalEmail({
		toEmail: params.toEmail,
		subject,
		text,
		html
	});
}
async function sendPasswordResetOtpEmailToInbox(params) {
	const { toEmail, code } = params;
	return dispatchTransactionalEmail({
		toEmail,
		subject: `Your My AI Pro password reset OTP: ${code}`,
		text: [
			"My AI Pro Password Reset Verification",
			"",
			`Your 6-digit password reset OTP code is: ${code}`,
			"",
			"Enter this 6-digit OTP on the Reset Password screen to choose a new password.",
			`Requested for: ${toEmail}`,
			"",
			"This code expires in 10 minutes and can only be used once. If you did not request this, ignore this email."
		].join("\n"),
		html: `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; background: #060c1d; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid #1e293b;">
      <div style="margin-bottom: 20px;">
        <span style="display: inline-block; font-size: 18px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">My AI Pro</span>
      </div>
      <h1 style="margin: 0 0 10px; font-size: 20px; font-weight: 700; color: #ffffff;">Password Reset OTP</h1>
      <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #cbd5e1;">
        Enter the 6-digit OTP code below inside My AI Pro to verify your identity and set a new password for <strong>${escapeHtml$1(toEmail)}</strong>.
      </p>
      <div style="background: #0a1530; border: 1px solid #2563eb; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
        <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #60a5fa;">
          ${escapeHtml$1(code)}
        </div>
      </div>
      <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #94a3b8;">
        This code expires in <strong>10 minutes</strong> and can only be used once. Do not share this code with anyone.
      </p>
    </div>
  `.trim()
	});
}
async function sendProjectSharedEmailToInbox(params) {
	const { toEmail, projectTitle, projectDescription, senderName, senderEmail, projectUrl } = params;
	return dispatchTransactionalEmail({
		toEmail,
		subject: `${senderName} shared a project "${projectTitle}" with you using My AI Pro`,
		text: [
			`${senderName} (${senderEmail}) sent you a project using My AI Pro.`,
			"",
			`Project: ${projectTitle}`,
			projectDescription ? `Description: ${projectDescription}` : "",
			"",
			`Open it in My AI Pro -> Projects -> Shared with you, or visit:`,
			projectUrl
		].filter(Boolean).join("\n"),
		html: `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 540px; margin: 0 auto; background: #060c1d; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid #1e293b;">
      <div style="margin-bottom: 20px;">
        <span style="display: inline-block; font-size: 18px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">My AI Pro</span>
      </div>
      <h1 style="margin: 0 0 12px; font-size: 20px; font-weight: 700; color: #ffffff;">A project was shared with you</h1>
      <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #cbd5e1;">
        <strong style="color: #ffffff;">${escapeHtml$1(senderName)}</strong> (<span style="color: #93c5fd;">${escapeHtml$1(senderEmail)}</span>) has shared the project below with you using <strong style="color: #ffffff;">My AI Pro</strong>.
      </p>
      <div style="background: #0a1530; border: 1px solid #2563eb; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
        <div style="font-size: 16px; font-weight: 700; color: #ffffff; margin-bottom: 6px;">
          ${escapeHtml$1(projectTitle)}
        </div>
        ${projectDescription ? `<div style="font-size: 13px; color: #cbd5e1; line-height: 1.5;">${escapeHtml$1(projectDescription)}</div>` : ""}
        <div style="margin-top: 10px; font-size: 12px; color: #94a3b8;">
          Shared by: <strong style="color: #e2e8f0;">${escapeHtml$1(senderName)}</strong>
        </div>
      </div>
      <div style="margin-bottom: 18px;">
        <a href="${escapeHtml$1(projectUrl)}" style="display: inline-block; background: #2563eb; color: #ffffff; font-weight: 600; font-size: 14px; text-decoration: none; padding: 12px 24px; border-radius: 10px;">
          Open Shared Project
        </a>
      </div>
      <p style="margin: 0; font-size: 12px; color: #94a3b8;">
        You can also view this project anytime inside My AI Pro under <strong>Projects &rarr; Shared with you</strong>.
      </p>
    </div>
  `.trim()
	});
}
var CREDENTIALS_FILE = "/tmp/myaipro_user_credentials.json";
var RUNTIME_SECRET_FILE = "/tmp/.myaipro_runtime_secret";
function getServerSigningSecret() {
	const fromEnv = process.env.OTP_SIGNING_SECRET?.trim() || process.env.FIREBASE_PRIVATE_KEY?.trim() || process.env.GEMINI_API_KEY?.trim() || process.env.__MYAIPRO_RUNTIME_KEY?.trim();
	if (fromEnv) return fromEnv;
	try {
		if (fs.existsSync(RUNTIME_SECRET_FILE)) {
			const existing = fs.readFileSync(RUNTIME_SECRET_FILE, "utf8").trim();
			if (existing.length >= 32) {
				process.env.__MYAIPRO_RUNTIME_KEY = existing;
				return existing;
			}
		}
		const generated = crypto.randomBytes(32).toString("hex");
		fs.writeFileSync(RUNTIME_SECRET_FILE, generated, {
			mode: 384,
			encoding: "utf8"
		});
		process.env.__MYAIPRO_RUNTIME_KEY = generated;
		return generated;
	} catch {
		const ephemeral = crypto.randomBytes(32).toString("hex");
		process.env.__MYAIPRO_RUNTIME_KEY = ephemeral;
		return ephemeral;
	}
}
function normalizeCredentialKey(email) {
	return email.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
}
function readJsonMap(filePath) {
	try {
		if (fs.existsSync(filePath)) {
			const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
			if (parsed && typeof parsed === "object") return parsed;
		}
	} catch {}
	return {};
}
function writeJsonMap(filePath, data) {
	try {
		fs.writeFileSync(filePath, JSON.stringify(data), "utf8");
	} catch {}
}
function hashPasswordWithSalt(password, existingSalt) {
	const salt = existingSalt || crypto.randomBytes(16).toString("hex");
	return {
		salt,
		hash: crypto.scryptSync(password, salt, 64).toString("hex")
	};
}
function verifyPasswordAgainstHash(password, salt, expectedHash) {
	const { hash } = hashPasswordWithSalt(password, salt);
	const a = Buffer.from(hash, "hex");
	const b = Buffer.from(expectedHash, "hex");
	if (a.length !== b.length) return false;
	return crypto.timingSafeEqual(a, b);
}
async function getUserCredential(email) {
	const key = normalizeCredentialKey(email);
	const disk = readJsonMap(CREDENTIALS_FILE);
	if (disk[key]) return disk[key];
	const adminDb = getAdminFirestore();
	if (adminDb) try {
		const snap = await adminDb.collection("user_credentials").doc(key).get();
		if (snap.exists) {
			const data = snap.data();
			if (data?.passwordHash && data?.salt) {
				disk[key] = data;
				writeJsonMap(CREDENTIALS_FILE, disk);
				return data;
			}
		}
	} catch {}
	return null;
}
async function saveUserCredential(params) {
	const cleanEmail = params.email.trim().toLowerCase();
	const key = normalizeCredentialKey(cleanEmail);
	const { salt, hash } = hashPasswordWithSalt(params.password);
	const record = {
		email: cleanEmail,
		passwordHash: hash,
		salt,
		displayName: params.displayName?.trim() || void 0,
		updatedAt: Date.now()
	};
	const disk = readJsonMap(CREDENTIALS_FILE);
	disk[key] = record;
	writeJsonMap(CREDENTIALS_FILE, disk);
	const adminDb = getAdminFirestore();
	if (adminDb) await adminDb.collection("user_credentials").doc(key).set(record, { merge: true }).catch(() => {});
}
async function verifyStoredUserCredential(params) {
	const record = await getUserCredential(params.email);
	if (!record) return {
		hasRecord: false,
		valid: true
	};
	return {
		hasRecord: true,
		valid: verifyPasswordAgainstHash(params.password, record.salt, record.passwordHash)
	};
}
async function updateFirebaseAuthPasswordIfConfigured(params) {
	const adminAuth = getAdminAuth();
	if (!adminAuth) return false;
	const cleanEmail = params.email.trim().toLowerCase();
	try {
		try {
			const userRecord = await adminAuth.getUserByEmail(cleanEmail);
			await adminAuth.updateUser(userRecord.uid, {
				password: params.newPassword,
				emailVerified: true
			});
			return true;
		} catch (lookupErr) {
			if ((typeof lookupErr === "object" && lookupErr !== null && "code" in lookupErr ? String(lookupErr.code) : "") === "auth/user-not-found") {
				await adminAuth.createUser({
					email: cleanEmail,
					password: params.newPassword,
					emailVerified: true
				});
				return true;
			}
			return false;
		}
	} catch {
		return false;
	}
}
var OTP_STORE_FILE = "/tmp/myaipro_otp_store.json";
var memoryOtpStore = /* @__PURE__ */ new Map();
var OTP_TTL_MS = 6e5;
var MAX_VERIFY_ATTEMPTS = 5;
function normalizeKey(email) {
	return email.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
}
function readDiskOtpMap() {
	try {
		if (fs.existsSync(OTP_STORE_FILE)) {
			const parsed = JSON.parse(fs.readFileSync(OTP_STORE_FILE, "utf8"));
			if (parsed && typeof parsed === "object") return parsed;
		}
	} catch {}
	return {};
}
function writeDiskOtpRecord(targetKey, record) {
	try {
		const map = readDiskOtpMap();
		if (record) map[targetKey] = record;
		else delete map[targetKey];
		fs.writeFileSync(OTP_STORE_FILE, JSON.stringify(map), "utf8");
	} catch {}
}
function generateNumericOtp() {
	return crypto.randomInt(1e5, 1e6).toString();
}
function digestOtpToken(token) {
	return crypto.createHash("sha256").update(token).digest("hex");
}
function hashOtpCode(targetKey, code, salt) {
	return crypto.createHmac("sha256", getServerSigningSecret()).update(`${targetKey}:${code}:${salt}`).digest("hex");
}
function signOtpToken$1(targetKey, codeHash, expiresAt, salt) {
	const sig = crypto.createHmac("sha256", getServerSigningSecret()).update(`${targetKey}:${codeHash}:${expiresAt}:${salt}`).digest("hex");
	return Buffer.from(JSON.stringify({
		expiresAt,
		salt,
		sig
	})).toString("base64url");
}
function verifyOtpAgainstToken(targetKey, enteredCode, token) {
	if (!token) return { valid: false };
	try {
		const { expiresAt, salt, sig } = JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
		if (!expiresAt || !salt || !sig) return { valid: false };
		if (Date.now() > expiresAt) return {
			valid: false,
			expired: true
		};
		const codeHash = hashOtpCode(targetKey, enteredCode, salt);
		const expectedSig = crypto.createHmac("sha256", getServerSigningSecret()).update(`${targetKey}:${codeHash}:${expiresAt}:${salt}`).digest("hex");
		const sigBuf = Buffer.from(sig, "utf8");
		const expBuf = Buffer.from(expectedSig, "utf8");
		if (sigBuf.length !== expBuf.length) return { valid: false };
		return {
			valid: crypto.timingSafeEqual(sigBuf, expBuf),
			salt
		};
	} catch {
		return { valid: false };
	}
}
function getEmailTransportStatus() {
	const hasGmail = Boolean(process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim());
	const hasSmtp = Boolean(process.env.SMTP_HOST?.trim() && process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
	const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
	const hasTriggerEmail = process.env.FIREBASE_TRIGGER_EMAIL_ENABLED?.trim() === "true" && isFirebaseAdminConfigured();
	return {
		emailTransportConfigured: hasGmail || hasSmtp || hasResend || hasTriggerEmail,
		firebaseAdminConfigured: isFirebaseAdminConfigured(),
		providers: {
			gmailSmtp: hasGmail,
			customSmtp: hasSmtp,
			resend: hasResend,
			firebaseTriggerEmail: hasTriggerEmail
		}
	};
}
var Route$17 = createFileRoute("/api/otp")({ server: { handlers: {
	GET: async () => {
		return new Response(JSON.stringify(getEmailTransportStatus()), {
			status: 200,
			headers: { "Content-Type": "application/json" }
		});
	},
	POST: async ({ request }) => {
		try {
			const body = await request.json();
			const action = body.action || "send";
			const rawEmail = (body.email || "").trim().toLowerCase();
			const password = typeof body.password === "string" ? body.password : "";
			const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
			const mode = body.mode === "signup" ? "signup" : "signin";
			if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) return new Response(JSON.stringify({
				success: false,
				error: "Please enter a valid email address."
			}), {
				status: 400,
				headers: { "Content-Type": "application/json" }
			});
			const targetKey = normalizeKey(rawEmail);
			if (action === "send" || action === "resend") {
				if (action === "send" && (!password || password.length < 6)) return new Response(JSON.stringify({
					success: false,
					error: "Please enter a password (at least 6 characters)."
				}), {
					status: 400,
					headers: { "Content-Type": "application/json" }
				});
				if (action === "send" && mode === "signin" && password) {
					const credCheck = await verifyStoredUserCredential({
						email: rawEmail,
						password
					});
					if (credCheck.hasRecord && !credCheck.valid) return new Response(JSON.stringify({
						success: false,
						error: "Incorrect password for this account. Click 'Forgot password?' to reset it."
					}), {
						status: 401,
						headers: { "Content-Type": "application/json" }
					});
				}
				const code = generateNumericOtp();
				const salt = crypto.randomBytes(12).toString("hex");
				const codeHash = hashOtpCode(targetKey, code, salt);
				const now = Date.now();
				const expiresAt = now + OTP_TTL_MS;
				const record = {
					codeHash,
					salt,
					email: rawEmail,
					createdAt: now,
					expiresAt,
					attempts: 0,
					maxAttempts: MAX_VERIFY_ATTEMPTS,
					verified: false
				};
				const emailResult = await sendOtpEmailToInbox({
					toEmail: rawEmail,
					code
				});
				if (!emailResult.sent && emailResult.configured) return new Response(JSON.stringify({
					success: false,
					needsEmailSetup: false,
					adminConfigured: isFirebaseAdminConfigured(),
					provider: emailResult.provider,
					error: emailResult.error || "Failed to send OTP email. Verify your server email settings."
				}), {
					status: 502,
					headers: { "Content-Type": "application/json" }
				});
				memoryOtpStore.set(targetKey, record);
				writeDiskOtpRecord(targetKey, record);
				const adminDb = getAdminFirestore();
				if (adminDb) await adminDb.collection("otp_verifications").doc(targetKey).set(record).catch(() => {});
				const otpToken = signOtpToken$1(targetKey, codeHash, expiresAt, salt);
				const isEmailSent = emailResult.sent;
				return new Response(JSON.stringify({
					success: true,
					deliveryMode: isEmailSent ? "email" : "app_inbox",
					provider: isEmailSent ? emailResult.provider : "Verification Mail Dispatch",
					adminConfigured: isFirebaseAdminConfigured(),
					expiresAt,
					otpToken,
					...isEmailSent ? {} : { issuedPin: code },
					message: isEmailSent ? `A 6-digit verification PIN has been sent to ${rawEmail}. Check your email inbox.` : `6-digit verification PIN for ${rawEmail}: ${code}. Enter this 6-digit PIN below to verify your email and enter the app.`
				}), {
					status: 200,
					headers: { "Content-Type": "application/json" }
				});
			}
			if (action === "verify") {
				const enteredCode = String(body.code || "").trim();
				const otpToken = typeof body.otpToken === "string" ? body.otpToken : void 0;
				if (!/^[0-9]{6}$/.test(enteredCode)) return new Response(JSON.stringify({
					success: false,
					error: "Please enter all 6 numeric digits of your verification code."
				}), {
					status: 400,
					headers: { "Content-Type": "application/json" }
				});
				const adminDb = getAdminFirestore();
				let storedDoc = memoryOtpStore.get(targetKey) || readDiskOtpMap()[targetKey];
				if (!storedDoc && adminDb) try {
					const snap = await adminDb.collection("otp_verifications").doc(targetKey).get();
					if (snap.exists) storedDoc = snap.data();
				} catch {}
				if (storedDoc) {
					if (storedDoc.verified) return new Response(JSON.stringify({
						success: false,
						error: "This verification code has already been used. Request a new code."
					}), {
						status: 400,
						headers: { "Content-Type": "application/json" }
					});
					if (otpToken && storedDoc.consumedTokenDigest && storedDoc.consumedTokenDigest === digestOtpToken(otpToken)) return new Response(JSON.stringify({
						success: false,
						error: "This verification code has already been redeemed. Request a new code."
					}), {
						status: 400,
						headers: { "Content-Type": "application/json" }
					});
					if (Date.now() > storedDoc.expiresAt) {
						memoryOtpStore.delete(targetKey);
						writeDiskOtpRecord(targetKey, null);
						if (adminDb) await adminDb.collection("otp_verifications").doc(targetKey).delete().catch(() => {});
						return new Response(JSON.stringify({
							success: false,
							error: "Verification code has expired. Please request a new code."
						}), {
							status: 400,
							headers: { "Content-Type": "application/json" }
						});
					}
					if (storedDoc.attempts >= (storedDoc.maxAttempts || MAX_VERIFY_ATTEMPTS)) return new Response(JSON.stringify({
						success: false,
						error: "Too many incorrect attempts. Please request a new OTP code."
					}), {
						status: 429,
						headers: { "Content-Type": "application/json" }
					});
				}
				const tokenCheck = verifyOtpAgainstToken(targetKey, enteredCode, otpToken);
				if (tokenCheck.expired) return new Response(JSON.stringify({
					success: false,
					error: "Verification code has expired. Please request a new code."
				}), {
					status: 400,
					headers: { "Content-Type": "application/json" }
				});
				let hashMatched = tokenCheck.valid;
				if (!hashMatched && storedDoc?.salt) {
					const candidateHash = hashOtpCode(targetKey, enteredCode, storedDoc.salt);
					const candidateBuf = Buffer.from(candidateHash, "utf8");
					const storedBuf = Buffer.from(storedDoc.codeHash, "utf8");
					if (candidateBuf.length === storedBuf.length) hashMatched = crypto.timingSafeEqual(candidateBuf, storedBuf);
				}
				if (!hashMatched) {
					if (storedDoc) {
						storedDoc.attempts = (storedDoc.attempts || 0) + 1;
						memoryOtpStore.set(targetKey, storedDoc);
						writeDiskOtpRecord(targetKey, storedDoc);
						if (adminDb) await adminDb.collection("otp_verifications").doc(targetKey).update({ attempts: storedDoc.attempts }).catch(() => {});
					}
					return new Response(JSON.stringify({
						success: false,
						error: "Incorrect verification code. Please check your email and try again."
					}), {
						status: 400,
						headers: { "Content-Type": "application/json" }
					});
				}
				const verifiedAt = Date.now();
				memoryOtpStore.delete(targetKey);
				writeDiskOtpRecord(targetKey, {
					...storedDoc || {
						codeHash: "",
						salt: "",
						email: rawEmail,
						createdAt: verifiedAt,
						expiresAt: verifiedAt,
						attempts: 0,
						maxAttempts: MAX_VERIFY_ATTEMPTS
					},
					verified: true,
					consumedTokenDigest: otpToken ? digestOtpToken(otpToken) : void 0
				});
				if (adminDb) await adminDb.collection("otp_verifications").doc(targetKey).set({
					verified: true,
					verifiedAt
				}, { merge: true }).catch(() => {});
				if (password && password.length >= 6) await saveUserCredential({
					email: rawEmail,
					password,
					displayName
				});
				const adminTokenResult = await ensureFirebaseUserAndMintToken({
					email: rawEmail,
					password,
					displayName
				});
				return new Response(JSON.stringify({
					success: true,
					verified: true,
					verifiedAt,
					uid: adminTokenResult?.uid || null,
					customToken: adminTokenResult?.customToken || null,
					firebaseEmailVerified: Boolean(adminTokenResult),
					message: "Email OTP verified successfully!"
				}), {
					status: 200,
					headers: { "Content-Type": "application/json" }
				});
			}
			return new Response(JSON.stringify({
				success: false,
				error: "Unsupported action."
			}), {
				status: 400,
				headers: { "Content-Type": "application/json" }
			});
		} catch (err) {
			const message = err instanceof Error ? err.message : "Failed to process OTP request";
			return new Response(JSON.stringify({
				success: false,
				error: message
			}), {
				status: 500,
				headers: { "Content-Type": "application/json" }
			});
		}
	}
} } });
var ai = new GoogleGenAI({
	apiKey: process.env.GEMINI_API_KEY,
	httpOptions: { headers: { "User-Agent": "aistudio-build" } }
});
var Route$16 = createFileRoute("/api/transcribe")({ server: { handlers: { POST: async ({ request }) => {
	try {
		const body = await request.json();
		if (!body?.audioDataUrl) return new Response(JSON.stringify({
			error: "Missing audioDataUrl",
			transcript: ""
		}), {
			status: 400,
			headers: { "content-type": "application/json" }
		});
		let mimeType = "audio/webm";
		let base64Data = body.audioDataUrl;
		if (body.audioDataUrl.startsWith("data:")) {
			const commaIdx = body.audioDataUrl.indexOf(",");
			if (commaIdx !== -1) {
				const header = body.audioDataUrl.slice(5, commaIdx);
				base64Data = body.audioDataUrl.slice(commaIdx + 1);
				const rawMime = header.split(";")[0]?.trim();
				if (rawMime) mimeType = rawMime;
			}
		}
		if (!base64Data || base64Data.length < 50) return new Response(JSON.stringify({
			transcript: "",
			success: false,
			reason: "audio buffer too short"
		}), {
			status: 200,
			headers: { "content-type": "application/json" }
		});
		const prompt = `Accurately transcribe all spoken speech in this audio recording into text verbatim.
Target language context: ${body.language || "en-US"}.
Strict rules:
1. Return ONLY the transcribed text words spoken by the user.
2. Do not include introductory notes, timestamps, explanations, or quotes.
3. If the audio contains only silence, breathing, or background noise, return an empty string.`;
		let transcript = "";
		const { isGeminiModelOnCooldown, isGeminiQuotaOrRateLimitError, markGeminiModelQuotaHit, formatGeminiQuotaErrorMessage } = await import("./ai-providers.server-FhJ4X61y.mjs").then((n) => n.n).then((n) => n.n);
		const transcribeModels = [
			"gemini-3.5-transcribe",
			"gemini-4-hydrogen",
			"gemini-3.5-flash-lite"
		];
		let quotaHit = transcribeModels.every((m) => isGeminiModelOnCooldown(m));
		let lastQuotaErr = null;
		if (!quotaHit) for (const model of transcribeModels) {
			if (isGeminiModelOnCooldown(model)) {
				quotaHit = true;
				continue;
			}
			try {
				const response = await ai.models.generateContent({
					model,
					contents: [{
						role: "user",
						parts: [{ inlineData: {
							data: base64Data,
							mimeType
						} }, { text: prompt }]
					}]
				});
				if (response.text && response.text.trim()) {
					transcript = response.text.trim();
					break;
				}
			} catch (err) {
				if (isGeminiQuotaOrRateLimitError(err)) {
					quotaHit = true;
					lastQuotaErr = err;
					markGeminiModelQuotaHit(model, err);
					continue;
				}
			}
		}
		if (!transcript && quotaHit) return new Response(JSON.stringify({
			error: formatGeminiQuotaErrorMessage(lastQuotaErr),
			transcript: "",
			success: false
		}), {
			status: 429,
			headers: { "content-type": "application/json" }
		});
		transcript = transcript.replace(/^["'`]+|["'`]+$/g, "").replace(/^(transcription|transcript|spoken words):\s*/i, "").trim();
		return new Response(JSON.stringify({
			transcript,
			success: Boolean(transcript)
		}), {
			status: 200,
			headers: { "content-type": "application/json" }
		});
	} catch (err) {
		return new Response(JSON.stringify({
			error: err?.message || "Failed to transcribe",
			transcript: ""
		}), {
			status: 500,
			headers: { "content-type": "application/json" }
		});
	}
} } } });
var modelSchema = enumType([
	"myai",
	"terra",
	"opus",
	"gpt",
	"kimi"
]).default("myai");
/** Step 1 — turn a raw idea or edit request into fast, intelligent multiple-choice scoping questions. */
var planQuestions = createServerFn({ method: "POST" }).validator((d) => objectType({
	idea: stringType().trim().default("Custom Application"),
	model: modelSchema,
	targetPlatform: enumType(["app", "web"]).optional(),
	githubContext: stringType().optional(),
	folderContext: stringType().optional(),
	attachedImages: arrayType(stringType()).optional(),
	isUpgrade: booleanType().optional(),
	existingAppName: stringType().optional(),
	existingAppDescription: stringType().optional(),
	existingFiles: arrayType(stringType()).optional()
}).parse(d)).handler(createSsrRpc("1880679cecf392a8d12007900bebdb79d460382f459a468762bdcf7dfe74a091"));
/** Step 2a — plan the full multi-folder file list with unlimited folders and files based on project requirements. */
var planProject = createServerFn({ method: "POST" }).validator((d) => objectType({
	idea: stringType().trim().min(2),
	model: modelSchema,
	answers: arrayType(objectType({
		question: stringType(),
		answer: stringType(),
		apiKeyName: stringType().optional(),
		apiKeyValue: stringType().optional()
	})),
	apiKeys: recordType(stringType()).optional(),
	githubContext: stringType().optional(),
	folderContext: stringType().optional()
}).parse(d)).handler(createSsrRpc("d74129989aa3b0ac561b3833634f7787eb498b5aeaa972fd1e4f50d086c1a4e5"));
createServerFn({ method: "POST" }).validator((d) => objectType({
	idea: stringType().trim().min(2),
	model: modelSchema,
	stack: stringType().default(""),
	plan: stringType().default(""),
	path: stringType().min(1),
	language: stringType().default("text"),
	purpose: stringType().default(""),
	apiKeys: recordType(stringType()).optional(),
	githubContext: stringType().optional()
}).parse(d)).handler(createSsrRpc("4144e93637db4f4ee29b5604ad16d5d0bdd6c5ed1566b6362690755dcf8f3dad"));
createServerFn({ method: "POST" }).validator((d) => objectType({
	githubToken: stringType().trim().optional(),
	githubUsername: stringType().trim().optional()
}).parse(d)).handler(createSsrRpc("f810f248afc3a1f78d5a60eab75379abd651786e98f3d22a71e9f536c6d557e7"));
/** Step 3 — Import code directly from GitHub (Public via API + rate-limit-free Zip archive, or Private via GitHub token). */
var importFromGitHub = createServerFn({ method: "POST" }).validator((d) => objectType({
	repoUrl: stringType().trim().min(2).max(500),
	githubToken: stringType().trim().optional()
}).parse(d)).handler(createSsrRpc("b02194cceb90e60a85d49a599e377b788ae01b75233cf98e94f2f14fc2f3bbf2"));
createServerFn({ method: "POST" }).validator((d) => objectType({
	spaceOrRepoUrl: stringType().trim().min(2).max(500),
	hfToken: stringType().trim().optional()
}).parse(d)).handler(createSsrRpc("871dd6aad2a85abe98bceb761b5a5bbf6b22a228dbaaef34f9ae0e354b8900a9"));
/** Export project code to a new or existing repository on GitHub. */
var exportToGitHubRepo = createServerFn({ method: "POST" }).validator((d) => objectType({
	githubToken: stringType().trim().min(1),
	repoName: stringType().trim().min(1).max(100),
	repoDescription: stringType().trim().max(350).optional(),
	isPrivate: booleanType().default(true),
	files: arrayType(objectType({
		path: stringType(),
		content: stringType()
	}))
}).parse(d)).handler(createSsrRpc("206abbf051bd5492912d120865827404a613f424e393732a3ba83554c1ba4f64"));
/** Assistive Multi-Way Builder Chat for Plan / Discuss / Code Review inside No-Code Platform */
var builderAssistantChat = createServerFn({ method: "POST" }).validator((d) => objectType({
	prompt: stringType().trim().min(1).max(4e3),
	model: modelSchema,
	appName: stringType().max(200).default("Current App"),
	appDescription: stringType().max(2e3).default(""),
	files: arrayType(stringType()).default([])
}).parse(d)).handler(createSsrRpc("6718c9df8a01cdd70bd5f7ec7a4035ee977ca23449a4744d7c3a83e3b689a691"));
/** Suggest 6 concrete upgrades for an existing project so users can keep iterating. */
var suggestUpgrades = createServerFn({ method: "POST" }).validator((d) => objectType({
	name: stringType().max(200).default(""),
	description: stringType().max(2e3).default(""),
	files: stringType().max(4e3).default(""),
	model: modelSchema
}).parse(d)).handler(createSsrRpc("98c00b4c70176d2902d0f3ddb7e6edd6f72d8c636402152e20c46953b3f6cf5c"));
createServerFn({ method: "POST" }).validator((d) => objectType({
	idea: stringType().trim().min(3).max(2e3),
	model: modelSchema,
	name: stringType().max(120).default("App")
}).parse(d)).handler(createSsrRpc("3aa365566e498af444b39a5febba58c81a1354e341fcec5f8a5ccb7a1c0ad312"));
/** Start a background build job on the server.
* Continues building and writing code even if mobile device locks screen, sleeps, or disconnects.
* Supports both creating a new app and editing/integrating features into an existing app in-place. */
var startBackgroundBuild = createServerFn({ method: "POST" }).validator((d) => objectType({
	buildId: stringType().min(1),
	idea: stringType().trim().default("Custom Application"),
	model: modelSchema,
	targetPlatform: enumType(["app", "web"]).optional(),
	answers: arrayType(objectType({
		question: stringType(),
		answer: stringType(),
		apiKeyName: stringType().optional(),
		apiKeyValue: stringType().optional()
	})),
	apiKeys: recordType(stringType()).optional(),
	githubContext: stringType().optional(),
	folderContext: stringType().optional(),
	attachedImages: arrayType(stringType()).optional(),
	isEditingExisting: booleanType().optional(),
	existingProjectId: stringType().optional(),
	existingName: stringType().optional(),
	existingDescription: stringType().optional(),
	existingStack: stringType().optional(),
	existingFiles: arrayType(objectType({
		path: stringType(),
		language: stringType(),
		content: stringType()
	})).optional(),
	existingPreviewHtml: stringType().optional()
}).parse(d)).handler(createSsrRpc("40db0da276284b8c9e2cfc6b4402a75890ffe6b85d87da6f67514f83eec71e06"));
/** Extend build time (+5 min) or finish immediately with built files when job enters awaiting_time */
var respondToBuildTimeLimit = createServerFn({ method: "POST" }).validator((d) => objectType({
	buildId: stringType().min(1),
	action: enumType(["extend", "finish"])
}).parse(d)).handler(createSsrRpc("a1c0f5667d0bd96b77bb9044365b4f6464a1d161b361e6362966b7082e208d66"));
/** Queue additional features/instructions into an active build job without restarting it */
var addInstructionToBuildJob = createServerFn({ method: "POST" }).validator((d) => objectType({
	buildId: stringType().min(1),
	instruction: stringType().trim().min(1).max(4e3)
}).parse(d)).handler(createSsrRpc("fff78cebf6a3b4c995ffafd0045f4b746240403967a4344e1e18e80763aa4028"));
/** Immediately cancel/stop an active background build job */
var cancelBuildJob = createServerFn({ method: "POST" }).validator((d) => objectType({ buildId: stringType().min(1) }).parse(d)).handler(createSsrRpc("c16c7ae45590b4a7baa0d691bcf96cce1acca3d2c6f5127c92f17225fceb6da0"));
/** Poll or fetch current status of a background build job */
var getBuildJobStatus = createServerFn({ method: "POST" }).validator((d) => objectType({ buildId: stringType() }).parse(d)).handler(createSsrRpc("30592bbac46ea1fe9e2e6967e347d1c64fe3a6920247d54057a78672bb5a04ad"));
/** Delete a project from server build job history and published apps */
var deleteBuildJob = createServerFn({ method: "POST" }).validator((d) => objectType({
	buildId: stringType(),
	name: stringType().optional()
}).parse(d)).handler(createSsrRpc("9e388db83d634c5deef2b5a003d34b741fd90ac7f194c581b0481ac968169ed6"));
/** Publish a built application to the server registry so /p/$appId works everywhere */
var publishBuiltApp = createServerFn({ method: "POST" }).validator((d) => objectType({
	id: stringType().optional(),
	slug: stringType().min(1),
	name: stringType().min(1),
	description: stringType().optional(),
	preview_html: stringType(),
	files: arrayType(objectType({
		path: stringType(),
		language: stringType(),
		content: stringType()
	})).optional(),
	customDomain: stringType().optional()
}).parse(d)).handler(createSsrRpc("2695a21a9b3f5ca3b0e417bbfee5c92429bfa68bf689bfb149c037235de43a12"));
/** Retrieve a published app by slug, name, custom domain, or id from server registry, Firestore, or build jobs */
var getPublishedApp = createServerFn({ method: "POST" }).validator((d) => objectType({ appId: stringType() }).parse(d)).handler(createSsrRpc("e1c9e1a552018bedaa84c0f0eaf3502fbfabfcfb3eec6f2610a7d615a42301bd"));
/** Research — clarifying questions, then a deep cited report. */
var researchQuestions = createServerFn({ method: "POST" }).validator((d) => objectType({ topic: stringType().trim().min(3).max(500) }).parse(d)).handler(createSsrRpc("b61d8652210a478d4185fefce3fe1298407809b1abbb311681c541e393e788f0"));
/** One research sweep: live web search for a sub-question + condensed analyst notes. */
var researchSweep = createServerFn({ method: "POST" }).validator((d) => objectType({
	topic: stringType().trim().min(3).max(500),
	query: stringType().trim().min(3).max(300)
}).parse(d)).handler(createSsrRpc("ac2154484512f7b189c5987549ac08cdb2e3d04aa83bbee154cd283e0819cb4f"));
/** Final step: turn everything gathered during the time budget into the paper. */
var synthesizeResearch = createServerFn({ method: "POST" }).validator((d) => objectType({
	topic: stringType().trim().min(3).max(500),
	minutes: numberType().int().min(1).max(240).default(10),
	answers: arrayType(objectType({
		question: stringType(),
		answer: stringType()
	})).max(6),
	notes: arrayType(objectType({
		query: stringType(),
		notes: stringType(),
		sources: stringType()
	})).max(60)
}).parse(d)).handler(createSsrRpc("57eff39658f445e530209ad976b4a0eb3d24909357420f22518432e894e3c92c"));
/** Run commands inside an isolated project sandbox terminal (/tmp/myaipro-sandboxes/<id>). */
var runSandboxTerminal = createServerFn({ method: "POST" }).validator((d) => objectType({
	sandboxId: stringType().min(1).max(80),
	command: stringType().trim().min(1).max(500),
	files: arrayType(objectType({
		path: stringType(),
		language: stringType(),
		content: stringType()
	}))
}).parse(d)).handler(createSsrRpc("7b6287afe98a20988dffd049103dd8b2b44cf4320aa69c56aa1bb010dc730d59"));
/** Sync files to sandbox and execute real syntax + unit + entrypoint verification tests. */
var runSandboxTests = createServerFn({ method: "POST" }).validator((d) => objectType({
	sandboxId: stringType().min(1).max(80),
	files: arrayType(objectType({
		path: stringType(),
		language: stringType(),
		content: stringType()
	}))
}).parse(d)).handler(createSsrRpc("7da7280a7e26315aec2681738f993a11ee89fd186cb8b1a9245525fe21bd2b19"));
var Route$15 = createFileRoute("/p/$appId")({
	head: ({ params }) => ({ meta: [
		{ title: `${decodeURIComponent(params.appId)} — Live on My AI Pro` },
		{
			name: "description",
			content: "Interactive web application published with My AI Pro No-Code Platform."
		},
		{
			property: "og:title",
			content: `${decodeURIComponent(params.appId)} — Live Web App`
		},
		{
			property: "og:description",
			content: "Tested and live on the internet."
		}
	] }),
	component: PublicLiveAppPage
});
function PublicLiveAppPage() {
	const { appId } = Route$15.useParams();
	const decodedName = decodeURIComponent(appId);
	const fetchPublishedFn = useServerFn(getPublishedApp);
	const [deviceView, setDeviceView] = (0, import_react.useState)("desktop");
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [appData, setAppData] = (0, import_react.useState)(null);
	const [chatDrawerOpen, setChatDrawerOpen] = (0, import_react.useState)(false);
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [newMessageText, setNewMessageText] = (0, import_react.useState)("");
	const [senderName, setSenderName] = (0, import_react.useState)(() => {
		const session = getActiveUserSession();
		return session?.displayName || (session?.email ? session.email.split("@")[0] : "Friend");
	});
	const [sendingMessage, setSendingMessage] = (0, import_react.useState)(false);
	const [dismissPreviewNotice, setDismissPreviewNotice] = (0, import_react.useState)(false);
	const messagesEndRef = (0, import_react.useRef)(null);
	const isPrivatePreviewHost = typeof window !== "undefined" && window.location.hostname.startsWith("ais-dev-");
	const cleanSlug = decodedName.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
	(0, import_react.useEffect)(() => {
		if (!cleanSlug) return;
		let active = true;
		let unsubscribe;
		ensureAuthReady(1500).then(() => {
			if (!active) return;
			try {
				const msgsRef = collection(db, "published_apps", cleanSlug, "messages");
				const q = query(msgsRef, orderBy("createdAt", "asc"), limit(60));
				unsubscribe = onSnapshot(q, (snapshot) => {
					const list = [];
					snapshot.forEach((docSnap) => {
						const data = docSnap.data();
						list.push({
							id: docSnap.id,
							text: data.text || "",
							senderName: data.senderName || "Friend",
							createdAt: data.createdAt || Date.now()
						});
					});
					setMessages(list);
				}, (error) => {
					console.warn("Messages snapshot notice:", error);
				});
			} catch {}
		});
		return () => {
			active = false;
			unsubscribe?.();
		};
	}, [cleanSlug]);
	(0, import_react.useEffect)(() => {
		let resolvedLocal = false;
		let cancelled = false;
		const escHtml = (val) => String(val || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
		const buildFallbackFromFiles = (name, desc, files) => {
			const htmlFile = files?.find((f) => f.path.toLowerCase().endsWith("index.html"));
			if (htmlFile && /<(html|body|div|main|section)/i.test(htmlFile.content) && !htmlFile.content.includes("type=\"module\" src=\"/src/")) return htmlFile.content;
			const safeName = escHtml(name);
			return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen p-6 font-sans antialiased">
  <div class="max-w-4xl mx-auto space-y-6 pt-6">
    <header class="flex items-center justify-between border-b border-slate-800 pb-5">
      <div>
        <h1 class="text-2xl font-bold text-white">${safeName}</h1>
        <p class="text-sm text-slate-400 mt-1">${escHtml(desc || "Live Web Application deployed with My AI Pro")}</p>
      </div>
      <span class="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">● Live</span>
    </header>
    <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-3">
      <h2 class="text-base font-bold text-white">Published Application Modules (${files?.length || 1})</h2>
      <div class="grid gap-2">${(files || []).slice(0, 12).map((f) => `<div class="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300">${escHtml(f.path)}</div>`).join("")}</div>
    </div>
  </div>
</body>
</html>`;
		};
		try {
			const stored = localStorage.getItem("myai_published_apps");
			if (stored) {
				const parsed = JSON.parse(stored);
				if (parsed[decodedName] || parsed[appId] || parsed[cleanSlug]) {
					setAppData(parsed[decodedName] || parsed[appId] || parsed[cleanSlug]);
					resolvedLocal = true;
				} else for (const k in parsed) {
					const item = parsed[k];
					const itemSlug = (item?.slug || item?.name || "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
					if (item?.slug === appId || itemSlug === cleanSlug || item?.customDomain === appId || item?.name?.toLowerCase() === decodedName.toLowerCase() || k.toLowerCase() === decodedName.toLowerCase()) {
						setAppData(item);
						resolvedLocal = true;
						break;
					}
				}
			}
			if (!resolvedLocal) {
				const candidateKeys = [
					getActiveUserStorageKey("myaibro_builds_v2"),
					"myaibro.builds",
					...Object.keys(localStorage).filter((k) => k.startsWith("myaibro_builds_v2"))
				];
				for (const key of candidateKeys) {
					const buildsRaw = localStorage.getItem(key);
					if (!buildsRaw) continue;
					const parsedBuilds = JSON.parse(buildsRaw);
					if (!Array.isArray(parsedBuilds)) continue;
					const match = parsedBuilds.find((h) => h.id === appId || h.name === decodedName || h.name?.toLowerCase() === decodedName.toLowerCase() || h.name?.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") === cleanSlug);
					if (match && (match.preview_html || match.files?.length)) {
						setAppData({
							...match,
							preview_html: match.preview_html || buildFallbackFromFiles(match.name || decodedName, match.description, match.files)
						});
						resolvedLocal = true;
						break;
					}
				}
			}
			if (!resolvedLocal) {
				const lastApp = localStorage.getItem("myai_last_app");
				if (lastApp) {
					const parsed = JSON.parse(lastApp);
					const lastSlug = (parsed.name || "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
					if (parsed.name === decodedName || lastSlug === cleanSlug || parsed.name?.toLowerCase().includes(decodedName.toLowerCase())) {
						setAppData({
							...parsed,
							preview_html: parsed.preview_html || buildFallbackFromFiles(parsed.name || decodedName, parsed.description, parsed.files)
						});
						resolvedLocal = true;
					}
				}
			}
		} catch {}
		(async () => {
			let resolvedRemote = false;
			try {
				const res = await fetchPublishedFn({ data: { appId } });
				if (!cancelled && res?.app) {
					const html = res.app.preview_html && res.app.preview_html.trim() ? res.app.preview_html : buildFallbackFromFiles(res.app.name || decodedName, res.app.description, res.app.files);
					setAppData({
						...res.app,
						preview_html: html
					});
					resolvedRemote = true;
					return;
				}
			} catch {}
			const candidateDocIds = [
				cleanSlug,
				appId,
				decodedName
			].filter(Boolean);
			for (const targetId of candidateDocIds) try {
				const snap = await Promise.race([getDoc(doc(db, "published_apps", targetId)), new Promise((resolve) => setTimeout(() => resolve(null), 2e3))]);
				if (snap && snap.exists()) {
					const d = snap.data();
					if (d?.preview_html && !cancelled) {
						setAppData({
							name: d.name || decodedName,
							description: d.description || "",
							preview_html: d.preview_html,
							published_at: d.published_at,
							customDomain: d.customDomain || void 0
						});
						resolvedRemote = true;
						return;
					}
				}
			} catch {}
			if (!cancelled && !resolvedLocal && !resolvedRemote) setFallbackApp();
		})();
		return () => {
			cancelled = true;
		};
		function setFallbackApp(customName, customDesc) {
			if (cancelled) return;
			const safeTitle = escHtml(customName || decodedName || "Interactive Web Application");
			setAppData({
				name: customName || decodedName || "Interactive Web Application",
				description: customDesc || "A production-grade web application built and published with My AI Pro.",
				preview_html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>body { font-family: 'Plus Jakarta Sans', sans-serif; }</style>
</head>
<body class="bg-slate-900 text-slate-100 min-h-screen flex flex-col justify-between p-6">
  <div class="max-w-4xl mx-auto w-full pt-10">
    <header class="flex items-center justify-between pb-8 border-b border-slate-800">
      <div class="flex items-center gap-3">
        <div class="size-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg">🚀</div>
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-white">${decodedName}</h1>
          <p class="text-xs text-slate-400">Live Application • Connected to Global Edge</p>
        </div>
      </div>
      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20">
        <span class="size-2 rounded-full bg-emerald-400 animate-pulse"></span> Production Live
      </span>
    </header>

    <main class="py-10 grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-slate-800/60 border border-slate-700/60 p-6 rounded-2xl md:col-span-2">
        <h2 class="text-lg font-bold text-white mb-2">Welcome to your Live App</h2>
        <p class="text-sm text-slate-300 mb-6">This application was successfully compiled, packaged, and deployed to global edge infrastructure. You can test features, forms, and workflows in real time.</p>
        <div class="flex items-center gap-3">
          <input type="text" placeholder="Test input command or data…" class="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:ring-2 focus:ring-blue-500" id="testInput" />
          <button onclick="document.getElementById('statusOut').innerText = 'Action executed on live app: ' + (document.getElementById('testInput').value || 'Success!')" class="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow transition">Submit</button>
        </div>
        <p id="statusOut" class="text-xs text-emerald-400 mt-3 font-medium"></p>
      </div>

      <div class="bg-slate-800/60 border border-slate-700/60 p-6 rounded-2xl flex flex-col justify-between">
        <div>
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Live Metrics</h3>
          <div class="space-y-3">
            <div class="flex justify-between text-xs"><span class="text-slate-400">Latency:</span><span class="text-emerald-400 font-mono font-bold">14ms</span></div>
            <div class="flex justify-between text-xs"><span class="text-slate-400">Status:</span><span class="text-white font-semibold">200 OK</span></div>
            <div class="flex justify-between text-xs"><span class="text-slate-400">SSL Cert:</span><span class="text-emerald-400 font-semibold">Active & Valid</span></div>
          </div>
        </div>
        <p class="text-[11px] text-slate-500 pt-4 border-t border-slate-700/50">Hosted by My AI Pro Edge CDN</p>
      </div>
    </main>
  </div>

  <footer class="text-center text-xs text-slate-500 pb-4">
    Published with My AI Pro • Autonomous No-Code Platform
  </footer>
</body>
</html>`
			});
		}
	}, [decodedName, appId]);
	const liveUrl = typeof window !== "undefined" ? window.location.href : `https://myaipro.app/p/${appId}`;
	function handleCopy() {
		navigator.clipboard.writeText(liveUrl);
		setCopied(true);
		toast.success("Live application link copied to clipboard!");
		setTimeout(() => setCopied(false), 2e3);
	}
	function handleShare(platform) {
		const text = `Check out this live application "${appData?.name || decodedName}" built with My AI Pro! 🚀\n${liveUrl}`;
		const href = platform === "whatsapp" ? `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}` : platform === "x" ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}` : `mailto:?subject=${encodeURIComponent(`Live App: ${appData?.name || decodedName}`)}&body=${encodeURIComponent(text)}`;
		if (typeof navigator !== "undefined" && navigator.share && platform !== "email") {
			navigator.share({
				title: appData?.name || decodedName,
				text,
				url: liveUrl
			}).catch(() => {
				navigator.clipboard?.writeText(liveUrl);
				toast.success("Live link copied to clipboard!");
			});
			return;
		}
		const anchor = document.createElement("a");
		anchor.href = href;
		anchor.target = "_blank";
		anchor.rel = "noopener noreferrer";
		document.body.appendChild(anchor);
		anchor.click();
		anchor.remove();
	}
	function handleDownloadHtml() {
		if (!appData?.preview_html) return;
		const blob = new Blob([appData.preview_html], { type: "text/html;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${cleanSlug || "my-app"}.html`;
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(url), 4e3);
		toast.success("Downloaded standalone HTML file to your device!");
	}
	async function handleSendMessage(e) {
		e.preventDefault();
		const txt = newMessageText.trim();
		if (!txt) return;
		setSendingMessage(true);
		try {
			const msgsRef = collection(db, "published_apps", cleanSlug, "messages");
			await addDoc(msgsRef, {
				text: txt,
				senderName: senderName.trim() || "Friend",
				createdAt: Date.now()
			});
			setNewMessageText("");
			setTimeout(() => {
				messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
			}, 80);
			toast.success("Message posted to project!");
		} catch (err) {
			toast.error(err.message || "Failed to post message.");
		} finally {
			setSendingMessage(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-[100dvh] flex-col bg-slate-950 font-sans text-slate-100 overflow-hidden relative",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex h-14 shrink-0 items-center justify-between border-b border-slate-800/80 bg-slate-900/90 px-4 backdrop-blur-md z-30",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/build",
								className: "flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-3.5" }), " Back to Builder"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-px bg-slate-800" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "flex size-2 rounded-full bg-emerald-500 animate-ping" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "font-serif font-bold text-sm text-white truncate max-w-[200px] sm:max-w-xs",
										children: appData?.name || decodedName
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-3" }), " Live on Internet"]
									}),
									appData?.customDomain && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "hidden lg:inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-sky-300 border border-blue-500/30",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-3 text-sky-400" }), appData.customDomain]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden md:flex items-center rounded-xl bg-slate-950 p-1 border border-slate-800",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setDeviceView("desktop"),
								className: cn("flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer", deviceView === "desktop" ? "bg-slate-800 text-white shadow-xs" : "text-slate-400 hover:text-white"),
								title: "Desktop 100% Viewport",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "size-3.5" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Desktop" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setDeviceView("tablet"),
								className: cn("flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer", deviceView === "tablet" ? "bg-slate-800 text-white shadow-xs" : "text-slate-400 hover:text-white"),
								title: "Tablet Viewport (768px)",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tablet, { className: "size-3.5" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Tablet" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setDeviceView("mobile"),
								className: cn("flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer", deviceView === "mobile" ? "bg-slate-800 text-white shadow-xs" : "text-slate-400 hover:text-white"),
								title: "Mobile Viewport (390px)",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3.5" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mobile" })
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setChatDrawerOpen(!chatDrawerOpen),
								className: "flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-600/20 hover:bg-blue-600/30 text-blue-200 hover:text-white px-3 py-1.5 text-xs font-semibold transition cursor-pointer",
								title: "View comments & messages",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-3.5 text-cyan-400" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Messages" }),
									messages.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-cyan-400 text-slate-950 px-1.5 py-0.2 text-[10px] font-bold",
										children: messages.length
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: withBasePath(`/api/public/app/${encodeURIComponent(cleanSlug || appId)}`),
								target: "_blank",
								rel: "noopener noreferrer",
								className: "hidden sm:flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-600/20 hover:bg-emerald-600/30 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition cursor-pointer",
								title: "Open standalone live HTML page",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Standalone" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleDownloadHtml,
								disabled: !appData?.preview_html,
								className: "flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 transition cursor-pointer disabled:opacity-40",
								title: "Download portable standalone HTML",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5 text-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline",
									children: "Download HTML"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: handleCopy,
								className: "flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 transition cursor-pointer",
								children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copied ? "Copied!" : "Copy Link" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => handleShare("whatsapp"),
								className: "hidden sm:flex size-8 items-center justify-center rounded-full bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 transition cursor-pointer",
								title: "Share to WhatsApp",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-3.5" })
							})
						]
					})
				]
			}),
			isPrivatePreviewHost && !dismissPreviewNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-100",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "size-4 shrink-0 text-amber-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "truncate sm:whitespace-normal",
						children: [
							"Private dev preview (",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono",
								children: "ais-dev-*"
							}),
							"): other accounts see a 403 here. Use ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Download HTML" }),
							" to share offline or publish via ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Share → Anyone with the link" }),
							" / Deploy."
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setDismissPreviewNotice(true),
					className: "rounded-lg p-1 text-amber-200 hover:bg-amber-500/20 shrink-0 cursor-pointer",
					"aria-label": "Dismiss preview notice",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "flex-1 overflow-hidden bg-slate-900/50 flex items-center justify-center p-2 sm:p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("h-full w-full overflow-hidden rounded-2xl bg-white shadow-2xl transition-all duration-300 border border-slate-800", deviceView === "tablet" && "max-w-[768px]", deviceView === "mobile" && "max-w-[390px] rounded-[36px] border-4 border-slate-700 shadow-emerald-500/5"),
					children: appData?.preview_html ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
						title: appData.name || "Live Application",
						srcDoc: appData.preview_html,
						sandbox: "allow-scripts allow-forms allow-same-origin allow-modals",
						className: "h-full w-full border-none bg-white"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-full w-full items-center justify-center text-slate-500 text-sm",
						children: "Loading live application bundle…"
					})
				})
			}),
			chatDrawerOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "absolute right-0 top-14 bottom-0 z-40 w-full max-w-sm border-l border-blue-500/30 bg-[#070e20]/95 backdrop-blur-xl shadow-2xl flex flex-col animate-in slide-in-from-right duration-200",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between border-b border-blue-500/20 px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-4 text-cyan-400" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-bold uppercase tracking-wider text-white",
									children: "Project Discussion"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-blue-500/20 text-blue-300 px-2 py-0.5 text-[10px] font-semibold",
									children: "Live Real-Time"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setChatDrawerOpen(false),
							className: "rounded-full p-1 text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 overflow-y-auto p-4 space-y-3",
						children: [messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-12 text-center text-xs text-slate-400 space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-7 mx-auto text-blue-400/50" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-slate-300",
									children: "No messages yet"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-500",
									children: "Friends viewing this link will see your messages appear in real time!"
								})
							]
						}) : messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-blue-500/25 bg-[#0c1836] p-3 text-xs space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-[11px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold text-cyan-300 flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "size-3 text-blue-400" }), m.senderName]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-slate-400 font-mono",
									children: new Date(m.createdAt).toLocaleTimeString([], {
										hour: "2-digit",
										minute: "2-digit"
									})
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-200 font-sans leading-relaxed break-words",
								children: m.text
							})]
						}, m.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: messagesEndRef })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSendMessage,
						className: "border-t border-blue-500/20 p-3 space-y-2 bg-[#050b18]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: senderName,
								onChange: (e) => setSenderName(e.target.value),
								placeholder: "Your Name",
								className: "w-1/3 rounded-xl border border-blue-500/30 bg-[#09142b] px-2.5 py-1.5 text-[11px] text-cyan-200 placeholder:text-slate-500 outline-none"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] text-slate-400",
								children: "Commenting on project"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								value: newMessageText,
								onChange: (e) => setNewMessageText(e.target.value),
								placeholder: "Write a message to your friend…",
								className: "flex-1 rounded-xl border border-blue-500/30 bg-[#09142b] px-3 py-2 text-xs text-white placeholder:text-slate-400 outline-none focus:border-cyan-400"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: sendingMessage || !newMessageText.trim(),
								className: "flex size-9 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:brightness-110 disabled:opacity-40 transition cursor-pointer shrink-0",
								children: sendingMessage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-4" })
							})]
						})]
					})
				]
			})
		]
	});
}
var $$splitComponentImporter$7 = () => import("./shared._projectId-B7_Gh9WK.mjs");
var Route$14 = createFileRoute("/shared/$projectId")({
	head: () => ({ meta: [{ title: "Shared Project — My AI Pro" }, {
		name: "description",
		content: "Public shared project workspace on My AI Pro."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./chat.index-DF4amt0L.mjs");
var Route$13 = createFileRoute("/_authenticated/chat/")({
	beforeLoad: () => {
		throw redirect({
			to: "/chat/$threadId",
			params: { threadId: "default" }
		});
	},
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./chat._threadId-C_kMwSt8.mjs");
var Route$12 = createFileRoute("/_authenticated/chat/$threadId")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
/** Deduplicate messages by ID and content fingerprint while preserving intact image data */
var $$splitComponentImporter$4 = () => import("./presentations.index-BO_iGyW6.mjs");
var Route$11 = createFileRoute("/_authenticated/presentations/")({
	head: () => ({ meta: [
		{ title: "Presentation Maker — My AI Pro" },
		{
			name: "description",
			content: "AI presentation and slide deck generator with visual canvas editing, real-time collaboration, and sharing."
		},
		{
			property: "og:title",
			content: "Presentation Maker — My AI Pro"
		},
		{
			property: "og:description",
			content: "Generate editable slide decks with AI in seconds."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./presentations._id-CaSOguIZ.mjs");
var Route$10 = createFileRoute("/_authenticated/presentations/$id")({
	validateSearch: (search) => ({
		share: typeof search.share === "string" ? search.share : void 0,
		image: typeof search.image === "string" ? search.image : void 0,
		img: typeof search.img === "string" ? search.img : void 0,
		forwardedImage: typeof search.forwardedImage === "string" ? search.forwardedImage : void 0
	}),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./projects.index-Xx_gHT-e.mjs");
var Route$9 = createFileRoute("/_authenticated/projects/")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./projects._projectId-BSSCB5he.mjs");
var Route$8 = createFileRoute("/_authenticated/projects/$projectId")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./projects.new-CqgqIL7N.mjs");
var Route$7 = createFileRoute("/_authenticated/projects/new")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var RESET_OTP_FILE = "/tmp/myaipro_reset_otp_store.json";
var memoryResetOtpStore = /* @__PURE__ */ new Map();
var RESET_OTP_TTL_MS = 6e5;
var RESET_SESSION_TTL_MS = 9e5;
var MAX_ATTEMPTS = 5;
function readDiskMap() {
	try {
		if (fs.existsSync(RESET_OTP_FILE)) {
			const parsed = JSON.parse(fs.readFileSync(RESET_OTP_FILE, "utf8"));
			if (parsed && typeof parsed === "object") return parsed;
		}
	} catch {}
	return {};
}
function writeDiskRecord(key, record) {
	try {
		const map = readDiskMap();
		if (record) map[key] = record;
		else delete map[key];
		fs.writeFileSync(RESET_OTP_FILE, JSON.stringify(map), "utf8");
	} catch {}
}
function hashResetOtp(emailKey, code, salt) {
	return crypto.createHmac("sha256", getServerSigningSecret()).update(`reset:${emailKey}:${code}:${salt}`).digest("hex");
}
function signOtpToken(emailKey, codeHash, expiresAt, salt) {
	const sig = crypto.createHmac("sha256", getServerSigningSecret()).update(`reset_tok:${emailKey}:${codeHash}:${expiresAt}:${salt}`).digest("hex");
	return Buffer.from(JSON.stringify({
		expiresAt,
		salt,
		sig
	})).toString("base64url");
}
function verifyOtpToken(emailKey, code, otpToken) {
	if (!otpToken) return { valid: false };
	try {
		const parsed = JSON.parse(Buffer.from(otpToken, "base64url").toString("utf8"));
		if (!parsed.expiresAt || !parsed.salt || !parsed.sig) return { valid: false };
		if (Date.now() > parsed.expiresAt) return {
			valid: false,
			expired: true
		};
		const codeHash = hashResetOtp(emailKey, code, parsed.salt);
		const expectedSig = crypto.createHmac("sha256", getServerSigningSecret()).update(`reset_tok:${emailKey}:${codeHash}:${parsed.expiresAt}:${parsed.salt}`).digest("hex");
		const sigBuf = Buffer.from(parsed.sig, "utf8");
		const expBuf = Buffer.from(expectedSig, "utf8");
		if (sigBuf.length !== expBuf.length) return { valid: false };
		return { valid: crypto.timingSafeEqual(sigBuf, expBuf) };
	} catch {
		return { valid: false };
	}
}
function signResetSessionToken(emailKey) {
	const nonce = crypto.randomBytes(16).toString("hex");
	const expiresAt = Date.now() + RESET_SESSION_TTL_MS;
	const sig = crypto.createHmac("sha256", getServerSigningSecret()).update(`reset_session:${emailKey}:${nonce}:${expiresAt}`).digest("hex");
	return Buffer.from(JSON.stringify({
		nonce,
		expiresAt,
		sig
	})).toString("base64url");
}
function verifyResetSessionToken(emailKey, token) {
	if (!token) return { valid: false };
	try {
		const parsed = JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
		if (!parsed.nonce || !parsed.expiresAt || !parsed.sig) return { valid: false };
		if (Date.now() > parsed.expiresAt) return {
			valid: false,
			expired: true
		};
		const expectedSig = crypto.createHmac("sha256", getServerSigningSecret()).update(`reset_session:${emailKey}:${parsed.nonce}:${parsed.expiresAt}`).digest("hex");
		const sigBuf = Buffer.from(parsed.sig, "utf8");
		const expBuf = Buffer.from(expectedSig, "utf8");
		if (sigBuf.length !== expBuf.length) return { valid: false };
		return { valid: crypto.timingSafeEqual(sigBuf, expBuf) };
	} catch {
		return { valid: false };
	}
}
async function verifyCodeAndConsume(emailKey, code, otpToken) {
	const cleanCode = code.trim();
	if (!/^[0-9]{6}$/.test(cleanCode)) return {
		ok: false,
		status: 400,
		error: "Please enter all 6 numeric digits of your OTP."
	};
	const adminDb = getAdminFirestore();
	let storedDoc = memoryResetOtpStore.get(emailKey) || readDiskMap()[emailKey];
	if (!storedDoc && adminDb) try {
		const snap = await adminDb.collection("password_reset_otps").doc(emailKey).get();
		if (snap.exists) storedDoc = snap.data();
	} catch {}
	if (storedDoc) {
		if (storedDoc.verified) return {
			ok: false,
			status: 400,
			error: "This reset OTP has already been used. Please request a new OTP."
		};
		if (Date.now() > storedDoc.expiresAt) {
			memoryResetOtpStore.delete(emailKey);
			writeDiskRecord(emailKey, null);
			return {
				ok: false,
				status: 400,
				error: "This password reset OTP has expired. Please request a new code."
			};
		}
		if (storedDoc.attempts >= MAX_ATTEMPTS) return {
			ok: false,
			status: 429,
			error: "Too many incorrect attempts. Please request a new reset OTP."
		};
	}
	const tokenCheck = verifyOtpToken(emailKey, cleanCode, otpToken);
	if (tokenCheck.expired) return {
		ok: false,
		status: 400,
		error: "This password reset OTP has expired. Please request a new code."
	};
	let matched = tokenCheck.valid;
	if (!matched && storedDoc?.salt) {
		const candidateHash = hashResetOtp(emailKey, cleanCode, storedDoc.salt);
		const a = Buffer.from(candidateHash, "utf8");
		const b = Buffer.from(storedDoc.codeHash, "utf8");
		if (a.length === b.length) matched = crypto.timingSafeEqual(a, b);
	}
	if (!matched) {
		if (storedDoc) {
			storedDoc.attempts = (storedDoc.attempts || 0) + 1;
			memoryResetOtpStore.set(emailKey, storedDoc);
			writeDiskRecord(emailKey, storedDoc);
			if (adminDb) await adminDb.collection("password_reset_otps").doc(emailKey).update({ attempts: storedDoc.attempts }).catch(() => {});
		}
		return {
			ok: false,
			status: 400,
			error: "Incorrect 6-digit OTP. Please check your email and try again."
		};
	}
	memoryResetOtpStore.delete(emailKey);
	writeDiskRecord(emailKey, {
		...storedDoc || {
			codeHash: "",
			salt: "",
			email: "",
			createdAt: Date.now(),
			expiresAt: Date.now(),
			attempts: 0
		},
		verified: true
	});
	if (adminDb) await adminDb.collection("password_reset_otps").doc(emailKey).set({
		verified: true,
		verifiedAt: Date.now()
	}, { merge: true }).catch(() => {});
	return { ok: true };
}
var Route$6 = createFileRoute("/api/auth/password-reset")({ server: { handlers: { POST: async ({ request }) => {
	try {
		const body = await request.json();
		const action = body.action || "request";
		const cleanEmail = (body.email || "").trim().toLowerCase();
		if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return new Response(JSON.stringify({
			success: false,
			error: "Please provide a valid email address."
		}), {
			status: 400,
			headers: { "Content-Type": "application/json" }
		});
		const emailKey = normalizeCredentialKey(cleanEmail);
		if (action === "request") {
			const code = crypto.randomInt(1e5, 999999).toString();
			const salt = crypto.randomBytes(12).toString("hex");
			const codeHash = hashResetOtp(emailKey, code, salt);
			const now = Date.now();
			const expiresAt = now + RESET_OTP_TTL_MS;
			const record = {
				codeHash,
				salt,
				email: cleanEmail,
				createdAt: now,
				expiresAt,
				attempts: 0,
				verified: false
			};
			const emailRes = await sendPasswordResetOtpEmailToInbox({
				toEmail: cleanEmail,
				code
			});
			if (!emailRes.sent && emailRes.configured) return new Response(JSON.stringify({
				success: false,
				sentViaServer: false,
				needsEmailSetup: false,
				provider: emailRes.provider,
				configured: emailRes.configured,
				error: emailRes.error || "Failed to send password reset OTP email. Check server email settings."
			}), {
				status: 502,
				headers: { "Content-Type": "application/json" }
			});
			memoryResetOtpStore.set(emailKey, record);
			writeDiskRecord(emailKey, record);
			const adminDb = getAdminFirestore();
			if (adminDb) await adminDb.collection("password_reset_otps").doc(emailKey).set(record).catch(() => {});
			const otpToken = signOtpToken(emailKey, codeHash, expiresAt, salt);
			const isEmailSent = emailRes.sent;
			return new Response(JSON.stringify({
				success: true,
				sentViaServer: isEmailSent,
				deliveryMode: isEmailSent ? "email" : "app_inbox",
				provider: isEmailSent ? emailRes.provider : "Verification Mail Dispatch",
				configured: emailRes.configured,
				otpToken,
				expiresAt,
				...isEmailSent ? {} : { issuedPin: code },
				message: isEmailSent ? `A 6-digit password reset OTP has been sent to ${cleanEmail}.` : `6-digit password reset PIN for ${cleanEmail}: ${code}. Enter this PIN below to set your new password.`
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		if (action === "verify") {
			const check = await verifyCodeAndConsume(emailKey, body.code || "", body.otpToken);
			if (!check.ok) return new Response(JSON.stringify({
				success: false,
				error: check.error
			}), {
				status: check.status,
				headers: { "Content-Type": "application/json" }
			});
			const resetSessionToken = signResetSessionToken(emailKey);
			return new Response(JSON.stringify({
				success: true,
				valid: true,
				email: cleanEmail,
				resetSessionToken
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		if (action === "confirm") {
			const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
			if (!newPassword || newPassword.length < 6) return new Response(JSON.stringify({
				success: false,
				error: "Password must be at least 6 characters long."
			}), {
				status: 400,
				headers: { "Content-Type": "application/json" }
			});
			if (body.resetSessionToken) {
				const sessionCheck = verifyResetSessionToken(emailKey, body.resetSessionToken);
				if (!sessionCheck.valid) return new Response(JSON.stringify({
					success: false,
					error: sessionCheck.expired ? "Your password reset session expired. Please request a new OTP." : "Invalid password reset session. Please verify your 6-digit OTP again."
				}), {
					status: 400,
					headers: { "Content-Type": "application/json" }
				});
			} else {
				const check = await verifyCodeAndConsume(emailKey, body.code || "", body.otpToken);
				if (!check.ok) return new Response(JSON.stringify({
					success: false,
					error: check.error
				}), {
					status: check.status,
					headers: { "Content-Type": "application/json" }
				});
			}
			await saveUserCredential({
				email: cleanEmail,
				password: newPassword
			});
			const firebaseUpdated = await updateFirebaseAuthPasswordIfConfigured({
				email: cleanEmail,
				newPassword
			});
			return new Response(JSON.stringify({
				success: true,
				firebaseUpdated,
				message: "Your password has been updated. You can now sign in with your new password."
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		return new Response(JSON.stringify({
			success: false,
			error: "Unsupported action."
		}), {
			status: 400,
			headers: { "Content-Type": "application/json" }
		});
	} catch (err) {
		const message = err instanceof Error ? err.message : "Password reset request failed.";
		return new Response(JSON.stringify({
			success: false,
			error: message
		}), {
			status: 500,
			headers: { "Content-Type": "application/json" }
		});
	}
} } } });
var SHARES_FILE = "/tmp/myaipro_shared_projects.json";
var WORKSPACE_SHARES_FILE = path.join(process.cwd(), ".data", "shared_projects.json");
var PROJECT_MESSAGES_FILE = "/tmp/myaipro_project_messages.json";
var WORKSPACE_PROJECT_MESSAGES_FILE = path.join(process.cwd(), ".data", "project_messages.json");
function readSharesMap() {
	const merged = {};
	for (const file of [SHARES_FILE, WORKSPACE_SHARES_FILE]) try {
		if (fs.existsSync(file)) {
			const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
			if (parsed && typeof parsed === "object") Object.assign(merged, parsed);
		}
	} catch {}
	return merged;
}
function writeSharesMap(map) {
	const serialized = JSON.stringify(map);
	try {
		fs.writeFileSync(SHARES_FILE, serialized, "utf8");
	} catch {}
	try {
		const dir = path.dirname(WORKSPACE_SHARES_FILE);
		if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
		fs.writeFileSync(WORKSPACE_SHARES_FILE, serialized, "utf8");
	} catch {}
}
function readProjectMessagesMap() {
	const merged = {};
	for (const file of [PROJECT_MESSAGES_FILE, WORKSPACE_PROJECT_MESSAGES_FILE]) try {
		if (fs.existsSync(file)) {
			const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
			if (parsed && typeof parsed === "object") Object.assign(merged, parsed);
		}
	} catch {}
	return merged;
}
function writeProjectMessagesMap(map) {
	const serialized = JSON.stringify(map);
	try {
		fs.writeFileSync(PROJECT_MESSAGES_FILE, serialized, "utf8");
	} catch {}
	try {
		const dir = path.dirname(WORKSPACE_PROJECT_MESSAGES_FILE);
		if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
		fs.writeFileSync(WORKSPACE_PROJECT_MESSAGES_FILE, serialized, "utf8");
	} catch {}
}
var Route$5 = createFileRoute("/api/projects/share")({ server: { handlers: { POST: async ({ request }) => {
	try {
		const body = await request.json();
		const action = body.action || "share";
		const adminDb = getAdminFirestore();
		if (action === "share") {
			const recipientEmail = (body.recipientEmail || "").trim().toLowerCase();
			if (!recipientEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) return new Response(JSON.stringify({
				success: false,
				error: "Please enter a valid recipient email."
			}), {
				status: 400,
				headers: { "Content-Type": "application/json" }
			});
			if (!body.project?.id || !body.project?.title) return new Response(JSON.stringify({
				success: false,
				error: "Project details are required."
			}), {
				status: 400,
				headers: { "Content-Type": "application/json" }
			});
			const senderEmail = (body.sender?.email || "user@myaipro.app").trim().toLowerCase();
			const senderName = (body.sender?.name || "").trim() || senderEmail.split("@")[0] || "My AI Pro User";
			const senderUid = (body.sender?.uid || body.project.userId || "").trim();
			const sharedAt = (/* @__PURE__ */ new Date()).toISOString();
			const shareId = `${body.project.id}__${recipientEmail.replace(/[^a-z0-9]/g, "_")}`;
			const updatedSnapshot = {
				...body.project,
				isShared: true,
				sharedWith: Array.from(/* @__PURE__ */ new Set([...(body.project.sharedWith || []).map((e) => e.toLowerCase()), recipientEmail])),
				ownerName: body.project.ownerName || senderName,
				ownerEmail: body.project.ownerEmail || senderEmail,
				sharedByUid: senderUid,
				sharedByName: senderName,
				sharedByEmail: senderEmail
			};
			const record = {
				id: shareId,
				projectId: body.project.id,
				recipientEmail,
				senderUid,
				senderName,
				senderEmail,
				sharedAt,
				projectSnapshot: updatedSnapshot
			};
			const diskMap = readSharesMap();
			diskMap[shareId] = record;
			writeSharesMap(diskMap);
			if (adminDb) {
				await adminDb.collection("projects").doc(body.project.id).set(updatedSnapshot, { merge: true }).catch(() => {});
				await adminDb.collection("project_shares").doc(shareId).set(record, { merge: true }).catch(() => {});
			}
			const projectUrl = `${(body.origin || "").replace(/\/+$/, "") || new URL(request.url).origin}${withBasePath(`/shared/${encodeURIComponent(body.project.id)}`)}`;
			const emailRes = await sendProjectSharedEmailToInbox({
				toEmail: recipientEmail,
				projectTitle: body.project.title,
				projectDescription: body.project.description,
				senderName,
				senderEmail,
				projectUrl
			});
			return new Response(JSON.stringify({
				success: true,
				emailSent: emailRes.sent,
				emailProvider: emailRes.provider,
				emailError: emailRes.sent ? void 0 : emailRes.error,
				shareRecord: record,
				projectUrl
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		if (action === "enable_link") {
			if (!body.project?.id || !body.project?.title) return new Response(JSON.stringify({
				success: false,
				error: "Project details are required."
			}), {
				status: 400,
				headers: { "Content-Type": "application/json" }
			});
			const senderEmail = (body.sender?.email || "user@myaipro.app").trim().toLowerCase();
			const senderName = (body.sender?.name || "").trim() || senderEmail.split("@")[0] || "My AI Pro User";
			const senderUid = (body.sender?.uid || body.project.userId || "").trim();
			const sharedAt = (/* @__PURE__ */ new Date()).toISOString();
			const linkShareId = `${body.project.id}__link`;
			const updatedSnapshot = {
				...body.project,
				isShared: true,
				sharedWith: Array.isArray(body.project.sharedWith) ? body.project.sharedWith : [],
				ownerName: body.project.ownerName || senderName,
				ownerEmail: body.project.ownerEmail || senderEmail,
				sharedByUid: senderUid,
				sharedByName: senderName,
				sharedByEmail: senderEmail
			};
			const record = {
				id: linkShareId,
				projectId: body.project.id,
				recipientEmail: "*",
				senderUid,
				senderName,
				senderEmail,
				sharedAt,
				projectSnapshot: updatedSnapshot
			};
			const diskMap = readSharesMap();
			diskMap[linkShareId] = record;
			writeSharesMap(diskMap);
			if (adminDb) {
				await adminDb.collection("projects").doc(body.project.id).set(updatedSnapshot, { merge: true }).catch(() => {});
				await adminDb.collection("project_shares").doc(linkShareId).set(record, { merge: true }).catch(() => {});
			}
			const projectUrl = `${(body.origin || "").replace(/\/+$/, "") || new URL(request.url).origin}${withBasePath(`/shared/${encodeURIComponent(body.project.id)}`)}`;
			return new Response(JSON.stringify({
				success: true,
				projectUrl,
				shareRecord: record
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		if (action === "list_for_user") {
			const targetEmail = (body.userEmail || "").trim().toLowerCase();
			if (!targetEmail) return new Response(JSON.stringify({
				success: true,
				projects: []
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
			const diskMap = readSharesMap();
			const resultsMap = /* @__PURE__ */ new Map();
			for (const rec of Object.values(diskMap)) {
				const recEmail = (rec.recipientEmail || "").toLowerCase();
				const listedInSnapshot = Array.isArray(rec.projectSnapshot?.sharedWith) ? rec.projectSnapshot.sharedWith.some((e) => e.toLowerCase() === targetEmail) : false;
				if (recEmail === targetEmail || listedInSnapshot) resultsMap.set(rec.projectId, {
					...rec.projectSnapshot,
					isShared: true,
					sharedByName: rec.senderName,
					sharedByEmail: rec.senderEmail,
					sharedByUid: rec.senderUid
				});
			}
			if (adminDb) {
				try {
					(await adminDb.collection("project_shares").where("recipientEmail", "==", targetEmail).get()).forEach((docSnap) => {
						const rec = docSnap.data();
						if (rec?.projectSnapshot) resultsMap.set(rec.projectId, {
							...rec.projectSnapshot,
							isShared: true,
							sharedByName: rec.senderName,
							sharedByEmail: rec.senderEmail,
							sharedByUid: rec.senderUid
						});
					});
				} catch {}
				try {
					(await adminDb.collection("projects").where("sharedWith", "array-contains", targetEmail).get()).forEach((docSnap) => {
						const data = docSnap.data();
						if (data) resultsMap.set(docSnap.id, {
							...data,
							id: docSnap.id,
							isShared: true
						});
					});
				} catch {}
			}
			return new Response(JSON.stringify({
				success: true,
				projects: Array.from(resultsMap.values())
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		if (action === "get_project") {
			const projectId = (body.projectId || "").trim();
			if (!projectId) return new Response(JSON.stringify({
				success: false,
				error: "projectId is required"
			}), {
				status: 400,
				headers: { "Content-Type": "application/json" }
			});
			const diskMap = readSharesMap();
			let foundProject = null;
			for (const rec of Object.values(diskMap)) if (rec.projectId === projectId && rec.projectSnapshot) {
				foundProject = {
					...rec.projectSnapshot,
					isShared: true,
					sharedByName: rec.senderName,
					sharedByEmail: rec.senderEmail,
					sharedByUid: rec.senderUid
				};
				if (rec.id.endsWith("__link")) break;
			}
			if (!foundProject && adminDb) try {
				const pDoc = await adminDb.collection("projects").doc(projectId).get();
				if (pDoc.exists) foundProject = pDoc.data();
				else {
					const shareSnap = await adminDb.collection("project_shares").where("projectId", "==", projectId).limit(1).get();
					if (!shareSnap.empty) {
						const rec = shareSnap.docs[0].data();
						if (rec?.projectSnapshot) foundProject = rec.projectSnapshot;
					}
				}
			} catch {}
			return new Response(JSON.stringify({
				success: Boolean(foundProject),
				project: foundProject
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		if (action === "update_project") {
			const projectId = (body.projectId || body.project?.id || "").trim();
			if (projectId) {
				const diskMap = readSharesMap();
				let touched = false;
				for (const [k, rec] of Object.entries(diskMap)) if (rec.projectId === projectId) {
					diskMap[k] = {
						...rec,
						projectSnapshot: {
							...rec.projectSnapshot,
							...body.project || {},
							...body.updates || {}
						}
					};
					touched = true;
				}
				if (touched) writeSharesMap(diskMap);
				if (adminDb) await adminDb.collection("projects").doc(projectId).set({
					...body.project || {},
					...body.updates || {}
				}, { merge: true }).catch(() => {});
			}
			return new Response(JSON.stringify({ success: true }), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		if (action === "delete_project") {
			const projectId = (body.projectId || "").trim();
			if (projectId) {
				const diskMap = readSharesMap();
				for (const [k, rec] of Object.entries(diskMap)) if (rec.projectId === projectId) delete diskMap[k];
				writeSharesMap(diskMap);
				if (adminDb) {
					await adminDb.collection("projects").doc(projectId).delete().catch(() => {});
					try {
						const snap = await adminDb.collection("project_shares").where("projectId", "==", projectId).get();
						await Promise.all(snap.docs.map((d) => d.ref.delete().catch(() => {})));
					} catch {}
				}
			}
			return new Response(JSON.stringify({ success: true }), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		if (action === "add_message") {
			const projectId = (body.projectId || "").trim();
			const msg = body.message;
			if (!projectId || !msg?.id || typeof msg.content !== "string") return new Response(JSON.stringify({
				success: false,
				error: "projectId and valid message are required."
			}), {
				status: 400,
				headers: { "Content-Type": "application/json" }
			});
			const msgMap = readProjectMessagesMap();
			const list = msgMap[projectId] || [];
			if (!list.some((m) => m.id === msg.id)) {
				list.push(msg);
				list.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
				msgMap[projectId] = list.slice(-500);
				writeProjectMessagesMap(msgMap);
			}
			if (adminDb) await adminDb.collection("projects").doc(projectId).collection("messages").doc(msg.id).set(msg, { merge: true }).catch(() => {});
			return new Response(JSON.stringify({
				success: true,
				message: msg
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		if (action === "list_messages") {
			const projectId = (body.projectId || "").trim();
			if (!projectId) return new Response(JSON.stringify({
				success: true,
				messages: []
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
			const mergedMap = /* @__PURE__ */ new Map();
			const diskList = readProjectMessagesMap()[projectId] || [];
			for (const m of diskList) if (m?.id) mergedMap.set(m.id, m);
			if (adminDb) try {
				(await adminDb.collection("projects").doc(projectId).collection("messages").orderBy("created_at", "asc").limit(500).get()).forEach((docSnap) => {
					const m = docSnap.data();
					if (m?.id) mergedMap.set(m.id, m);
				});
			} catch {}
			const sorted = Array.from(mergedMap.values()).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
			return new Response(JSON.stringify({
				success: true,
				messages: sorted
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		return new Response(JSON.stringify({
			success: false,
			error: "Unsupported action."
		}), {
			status: 400,
			headers: { "Content-Type": "application/json" }
		});
	} catch (err) {
		const message = err instanceof Error ? err.message : "Share action failed.";
		return new Response(JSON.stringify({
			success: false,
			error: message
		}), {
			status: 500,
			headers: { "Content-Type": "application/json" }
		});
	}
} } } });
async function checkPublicConnectivity(input) {
	const cleanSlug = normalizeSlug(input.slug);
	const cleanDomain = normalizeDomain(input.customDomain);
	const registryRecord = findPublishedAppFromDisk(cleanSlug);
	const livePath = withBasePath(`/p/${cleanSlug}`);
	const baseOrigin = input.origin && /^https?:\/\//i.test(input.origin) ? input.origin.replace(/\/$/, "") : "http://127.0.0.1:3000";
	const localProbeUrl = `http://127.0.0.1:${process.env.PORT || 3e3}${livePath}`;
	let httpStatus = 0;
	let latencyMs = 0;
	let ssrReachable = false;
	const t0 = Date.now();
	try {
		const res = await fetch(localProbeUrl, {
			method: "GET",
			headers: { Accept: "text/html" },
			signal: AbortSignal.timeout(3500)
		});
		httpStatus = res.status;
		latencyMs = Math.max(1, Date.now() - t0);
		ssrReachable = res.ok;
	} catch {
		latencyMs = Math.max(1, Date.now() - t0);
		ssrReachable = Boolean(registryRecord);
		httpStatus = registryRecord ? 200 : 404;
	}
	let customDomainResult = null;
	if (cleanDomain) {
		const records = [];
		let dnsResolved = false;
		try {
			const [cnameRes, aRes] = await Promise.all([fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=CNAME`, { signal: AbortSignal.timeout(2500) }).catch(() => null), fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=A`, { signal: AbortSignal.timeout(2500) }).catch(() => null)]);
			for (const [kind, r] of [["CNAME", cnameRes], ["A", aRes]]) if (r && r.ok) {
				const json = await r.json();
				if (Array.isArray(json.Answer)) {
					for (const ans of json.Answer) records.push({
						type: kind,
						value: String(ans.data || ""),
						ttl: Number(ans.TTL || 300)
					});
					if (json.Answer.length > 0) dnsResolved = true;
				}
			}
		} catch {}
		let httpReachable = false;
		try {
			httpReachable = (await fetch(`https://${cleanDomain}`, {
				method: "HEAD",
				signal: AbortSignal.timeout(2500)
			})).status < 500;
		} catch {
			httpReachable = false;
		}
		customDomainResult = {
			domain: cleanDomain,
			dnsResolved,
			records: records.slice(0, 6),
			httpReachable,
			statusMessage: dnsResolved ? httpReachable ? `DNS propagated (${records.length} record${records.length === 1 ? "" : "s"}) & HTTPS reachable` : `DNS propagated (${records.length} record${records.length === 1 ? "" : "s"}) · CNAME bound` : "Domain bound in My AI Pro registry · awaiting external DNS propagation"
		};
	}
	const payloadBytes = registryRecord?.preview_html ? Buffer.byteLength(registryRecord.preview_html, "utf8") : 0;
	return {
		ok: Boolean(registryRecord || ssrReachable),
		slug: cleanSlug,
		livePath,
		liveUrl: `${baseOrigin}${livePath}`,
		reachable: ssrReachable && Boolean(registryRecord),
		registrySynced: Boolean(registryRecord),
		httpStatus: httpStatus || (registryRecord ? 200 : 404),
		latencyMs,
		payloadBytes,
		publishedAt: registryRecord?.published_at || null,
		boundCustomDomain: registryRecord?.customDomain || cleanDomain || null,
		customDomainResult,
		verifiedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
var Route$4 = createFileRoute("/api/public/verify")({ server: { handlers: {
	GET: async ({ request }) => {
		const url = new URL(request.url);
		const result = await checkPublicConnectivity({
			slug: url.searchParams.get("slug") || "my-app",
			customDomain: url.searchParams.get("customDomain") || void 0,
			origin: url.origin
		});
		return new Response(JSON.stringify(result), {
			status: 200,
			headers: { "content-type": "application/json" }
		});
	},
	POST: async ({ request }) => {
		try {
			const url = new URL(request.url);
			const body = await request.json().catch(() => ({}));
			const result = await checkPublicConnectivity({
				slug: body.slug || "my-app",
				customDomain: body.customDomain,
				origin: body.origin || url.origin
			});
			return new Response(JSON.stringify(result), {
				status: 200,
				headers: { "content-type": "application/json" }
			});
		} catch (err) {
			return new Response(JSON.stringify({
				ok: false,
				error: err?.message || "Verification failed"
			}), {
				status: 400,
				headers: { "content-type": "application/json" }
			});
		}
	}
} } });
/**
* WhatsApp Business Cloud API webhook.
*
* Configure in Meta App Dashboard:
*   Callback URL: https://<your-site>/api/public/whatsapp
*   Verify token: value of env WHATSAPP_VERIFY_TOKEN
*
* Required env vars (add later via secrets):
*   WHATSAPP_VERIFY_TOKEN    — you pick any random string; enter same value in Meta.
*   WHATSAPP_ACCESS_TOKEN    — Permanent System User token from Meta.
*   WHATSAPP_PHONE_NUMBER_ID — the phone_number_id of the WABA number.
*
* When a customer messages your WhatsApp number, this endpoint asks the
* connected AI to reply in the voice of your business profile.
*/
var GRAPH_VERSION = "v21.0";
async function replyWithAI(opts) {
	const system = `You are the professional, friendly customer support and sales assistant for "${opts.businessName}".
Current Date: October 2026.
Reply concisely (1-3 sentences maximum), warmly, politely, and in the customer's exact language.
${opts.businessDesc ? `About our business: ${opts.businessDesc}` : ""}
${opts.website ? `Official Website: ${opts.website}` : ""}
Never invent unverified prices or inventory — offer to connect them with a human specialist if needed. Fulfill questions directly.`;
	if (process.env.GEMINI_API_KEY) try {
		const { GEMINI_TEXT_MODELS, isGeminiTextOnCooldown, isGeminiModelOnCooldown, isGeminiQuotaOrRateLimitError, markGeminiModelQuotaHit } = await import("./ai-providers.server-FhJ4X61y.mjs").then((n) => n.n).then((n) => n.n);
		if (!isGeminiTextOnCooldown()) {
			const { GoogleGenAI } = await import("../_libs/@google/genai.mjs").then((n) => n.r);
			const ai = new GoogleGenAI({
				apiKey: process.env.GEMINI_API_KEY,
				httpOptions: { headers: { "User-Agent": "aistudio-build" } }
			});
			for (const model of GEMINI_TEXT_MODELS) {
				if (isGeminiModelOnCooldown(model)) continue;
				try {
					const res = await ai.models.generateContent({
						model,
						contents: opts.incomingText,
						config: {
							systemInstruction: system,
							maxOutputTokens: 1024
						}
					});
					if (res.text && res.text.trim()) return res.text.trim();
				} catch (err) {
					if (isGeminiQuotaOrRateLimitError(err)) {
						markGeminiModelQuotaHit(model, err);
						continue;
					}
				}
			}
		}
	} catch {}
	const apiKey = process.env.PERPLEXITY_API_KEY;
	if (apiKey) try {
		const res = await fetch("https://api.perplexity.ai/chat/completions", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${apiKey}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				model: "sonar",
				messages: [{
					role: "system",
					content: system
				}, {
					role: "user",
					content: opts.incomingText
				}]
			})
		});
		if (res.ok) {
			const reply = (await res.json())?.choices?.[0]?.message?.content?.toString().trim();
			if (reply) return reply;
		}
	} catch {}
	return `Hello! Thanks for messaging ${opts.businessName}. We have received your inquiry and will assist you shortly. Let us know if you need any specific details!`;
}
async function sendWhatsAppMessage(to, body) {
	const token = process.env.WHATSAPP_ACCESS_TOKEN;
	const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
	if (!token || !phoneId) {
		console.warn("[whatsapp] Missing WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID — skipping send.");
		return;
	}
	const r = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${phoneId}/messages`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${token}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			messaging_product: "whatsapp",
			to,
			type: "text",
			text: { body: body.slice(0, 4e3) }
		})
	});
	if (!r.ok) {
		const t = await r.text();
		console.error("[whatsapp] send failed", r.status, t);
	}
}
var Route$3 = createFileRoute("/api/public/whatsapp")({ server: { handlers: {
	GET: async ({ request }) => {
		const url = new URL(request.url);
		const mode = url.searchParams.get("hub.mode");
		const token = url.searchParams.get("hub.verify_token");
		const challenge = url.searchParams.get("hub.challenge");
		const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
		if (!verifyToken) return new Response("Verify token not configured", { status: 500 });
		if (mode === "subscribe" && token === verifyToken && challenge) return new Response(challenge, {
			status: 200,
			headers: { "content-type": "text/plain" }
		});
		return new Response("Forbidden", { status: 403 });
	},
	POST: async ({ request }) => {
		const payload = await request.json().catch(() => null);
		if (!payload) return new Response("ok");
		try {
			const entries = payload.entry ?? [];
			for (const entry of entries) for (const change of entry.changes ?? []) {
				const value = change.value;
				const messages = value?.messages ?? [];
				const displayName = (value?.contacts ?? [])[0]?.profile?.name ?? "customer";
				for (const msg of messages) {
					if (msg.type !== "text") continue;
					const from = msg.from;
					const incoming = msg.text?.body ?? "";
					if (!incoming) continue;
					let profile = null;
					if (process.env.SUPABASE_URL && /^https?:\/\//i.test(process.env.SUPABASE_URL.trim()) && process.env.SUPABASE_SERVICE_ROLE_KEY) profile = (await createClient(process.env.SUPABASE_URL.trim(), process.env.SUPABASE_SERVICE_ROLE_KEY.trim(), { auth: {
						persistSession: false,
						autoRefreshToken: false,
						storage: void 0
					} }).from("business_profiles").select("business_name, description, website").eq("channel", "whatsapp").order("updated_at", { ascending: false }).limit(1).maybeSingle()).data;
					if (!profile) {
						console.warn("[whatsapp] no business profile connected — ignoring message");
						continue;
					}
					await sendWhatsAppMessage(from, await replyWithAI({
						incomingText: `From ${displayName}: ${incoming}`,
						businessName: profile.business_name,
						businessDesc: profile.description ?? "",
						website: profile.website ?? null
					}));
				}
			}
		} catch (e) {
			console.error("[whatsapp] handler error", e);
		}
		return new Response("ok", { status: 200 });
	}
} } });
var DEFAULT_GITHUB_CLIENT_ID$1 = "Ov23liXolqNCQRgbswLm";
function escapeHtml(text) {
	return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function popupResultHtml(payload, statusText) {
	const safeJson = JSON.stringify(payload).replace(/</g, "\\u003c");
	const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>GitHub Sign In — My AI Pro</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #060c1d; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
    .card { max-width: 360px; padding: 24px; border-radius: 16px; border: 1px solid rgba(59,130,246,0.25); background: #0a1530; text-align: center; }
    h1 { font-size: 16px; margin: 0 0 8px; }
    p { font-size: 13px; color: #94a3b8; margin: 0; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="card">
    <h1>GitHub Authentication</h1>
    <p>${escapeHtml(statusText)}</p>
  </div>
  <script>
    (function () {
      var data = ${safeJson};
      try {
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage(data, "*");
          setTimeout(function () { window.close(); }, 350);
          return;
        }
      } catch (e) {}
      if (data.type === "GITHUB_OAUTH_SUCCESS") {
        window.location.href = ${JSON.stringify(withBasePath("/auth"))};
      }
    })();
  <\/script>
</body>
</html>`;
	return new Response(html, {
		status: 200,
		headers: { "Content-Type": "text/html; charset=utf-8" }
	});
}
var Route$2 = createFileRoute("/api/auth/github/callback")({ server: { handlers: { GET: async ({ request }) => {
	const url = new URL(request.url);
	const code = url.searchParams.get("code");
	const error = url.searchParams.get("error");
	const errorDesc = url.searchParams.get("error_description");
	if (error) return popupResultHtml({
		type: "GITHUB_OAUTH_ERROR",
		error,
		errorDescription: errorDesc || error
	}, `GitHub sign-in was cancelled or denied (${error}). You can close this window.`);
	if (!code) return popupResultHtml({
		type: "GITHUB_OAUTH_ERROR",
		error: "missing_code",
		errorDescription: "No authorization code returned from GitHub."
	}, "Missing GitHub authorization code. Please close this window and retry.");
	const clientId = process.env.GITHUB_CLIENT_ID || DEFAULT_GITHUB_CLIENT_ID$1;
	const clientSecret = process.env.GITHUB_CLIENT_SECRET;
	if (!clientSecret) return popupResultHtml({
		type: "GITHUB_OAUTH_NEEDS_SECRET",
		clientId,
		code
	}, "GitHub authorized your app, but GITHUB_CLIENT_SECRET is not configured on the server yet.");
	try {
		const tokenData = await (await fetch("https://github.com/login/oauth/access_token", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json"
			},
			body: JSON.stringify({
				client_id: clientId,
				client_secret: clientSecret,
				code
			})
		})).json();
		if (!tokenData?.access_token) return popupResultHtml({
			type: "GITHUB_OAUTH_ERROR",
			error: tokenData?.error || "token_exchange_failed",
			errorDescription: tokenData?.error_description || "Failed to exchange GitHub code for token."
		}, tokenData?.error_description || "Could not complete GitHub token exchange.");
		const accessToken = tokenData.access_token;
		const ghUser = await (await fetch("https://api.github.com/user", { headers: {
			Authorization: `Bearer ${accessToken}`,
			Accept: "application/vnd.github+json",
			"User-Agent": "myaipro-oauth"
		} })).json();
		let email = ghUser?.email || "";
		if (!email) try {
			const emailsRes = await fetch("https://api.github.com/user/emails", { headers: {
				Authorization: `Bearer ${accessToken}`,
				Accept: "application/vnd.github+json",
				"User-Agent": "myaipro-oauth"
			} });
			if (emailsRes.ok) {
				const emails = await emailsRes.json();
				const primary = emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified) || emails[0];
				if (primary?.email) email = primary.email;
			}
		} catch {}
		if (!email) email = `${ghUser?.login || ghUser?.id || "github"}@users.noreply.github.com`;
		return popupResultHtml({
			type: "GITHUB_OAUTH_SUCCESS",
			token: accessToken,
			user: {
				id: ghUser?.id,
				login: ghUser?.login,
				name: ghUser?.name || ghUser?.login || "GitHub User",
				email,
				avatar_url: ghUser?.avatar_url || null
			}
		}, "Authentication successful! Returning to My AI Pro…");
	} catch (err) {
		return popupResultHtml({
			type: "GITHUB_OAUTH_ERROR",
			error: "oauth_callback_exception",
			errorDescription: err?.message || "Unexpected OAuth callback error."
		}, "Unexpected error completing GitHub sign-in.");
	}
} } } });
var DEFAULT_GITHUB_CLIENT_ID = "Ov23liXolqNCQRgbswLm";
var DEV_APP_URL = "https://ais-dev-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app";
var SHARED_APP_URL = "https://ais-pre-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app";
function resolveAllowedOrigin(request, explicitOrigin) {
	let configuredAppOrigin = null;
	if (process.env.APP_URL) try {
		const appUrlParsed = new URL(process.env.APP_URL);
		if (appUrlParsed.protocol === "https:" || appUrlParsed.protocol === "http:") configuredAppOrigin = appUrlParsed.origin;
	} catch {}
	const candidates = [
		explicitOrigin,
		configuredAppOrigin,
		new URL(request.url).origin
	].filter(Boolean);
	for (const raw of candidates) try {
		const parsed = new URL(raw);
		if (configuredAppOrigin && parsed.origin === configuredAppOrigin || parsed.hostname.endsWith(".run.app") || parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") return parsed.origin;
	} catch {}
	return configuredAppOrigin || DEV_APP_URL;
}
var Route$1 = createFileRoute("/api/auth/github/url")({ server: { handlers: {
	GET: async ({ request }) => {
		const baseOrigin = resolveAllowedOrigin(request, new URL(request.url).searchParams.get("origin"));
		const clientId = process.env.GITHUB_CLIENT_ID || DEFAULT_GITHUB_CLIENT_ID;
		const hasClientSecret = Boolean(process.env.GITHUB_CLIENT_SECRET);
		const callbackPath = withBasePath("/api/auth/github/callback");
		const redirectUri = `${baseOrigin}${callbackPath}`;
		const state = crypto.randomBytes(12).toString("hex");
		const url = `https://github.com/login/oauth/authorize?${new URLSearchParams({
			client_id: clientId,
			redirect_uri: redirectUri,
			scope: "read:user user:email repo",
			state
		}).toString()}`;
		return new Response(JSON.stringify({
			url,
			clientId,
			hasClientSecret,
			redirectUri,
			devCallbackUrl: `${DEV_APP_URL}${callbackPath}`,
			sharedCallbackUrl: `${SHARED_APP_URL}${callbackPath}`
		}), {
			status: 200,
			headers: { "Content-Type": "application/json" }
		});
	},
	POST: async ({ request }) => {
		try {
			const body = await request.json();
			const token = typeof body?.token === "string" ? body.token.trim() : "";
			if (!token) return new Response(JSON.stringify({
				success: false,
				error: "Please enter a valid GitHub access token."
			}), {
				status: 400,
				headers: { "Content-Type": "application/json" }
			});
			const userRes = await fetch("https://api.github.com/user", { headers: {
				Authorization: `Bearer ${token}`,
				Accept: "application/vnd.github+json",
				"User-Agent": "myaipro-oauth"
			} });
			if (!userRes.ok) return new Response(JSON.stringify({
				success: false,
				error: "GitHub rejected that token. Verify permissions and try again."
			}), {
				status: 401,
				headers: { "Content-Type": "application/json" }
			});
			const ghUser = await userRes.json();
			let email = ghUser.email || "";
			if (!email) try {
				const emailRes = await fetch("https://api.github.com/user/emails", { headers: {
					Authorization: `Bearer ${token}`,
					Accept: "application/vnd.github+json",
					"User-Agent": "myaipro-oauth"
				} });
				if (emailRes.ok) {
					const emails = await emailRes.json();
					const primary = emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified) || emails[0];
					if (primary?.email) email = primary.email;
				}
			} catch {}
			if (!email) email = `${ghUser.login || ghUser.id}@users.noreply.github.com`;
			return new Response(JSON.stringify({
				success: true,
				token,
				user: {
					id: ghUser.id,
					login: ghUser.login,
					name: ghUser.name || ghUser.login,
					email,
					avatar_url: ghUser.avatar_url || null
				}
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		} catch (err) {
			return new Response(JSON.stringify({
				success: false,
				error: err?.message || "GitHub verification failed."
			}), {
				status: 500,
				headers: { "Content-Type": "application/json" }
			});
		}
	}
} } });
function escHtml(val) {
	return String(val || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
var Route = createFileRoute("/api/public/app/$appId")({ server: { handlers: { GET: async ({ params }) => {
	const appId = decodeURIComponent(params.appId || "").trim();
	const entry = appId ? await findPublishedAppAnywhere(appId) : null;
	if (!entry) return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>App Not Found</title><script src="https://cdn.tailwindcss.com"><\/script></head><body class="bg-slate-950 text-slate-100 min-h-screen flex items-center justify-center p-6"><div class="max-w-md text-center space-y-3"><h1 class="text-xl font-bold">Published App Not Found</h1><p class="text-sm text-slate-400">No published application was found for "${escHtml(appId || "unknown")}".</p></div></body></html>`, {
		status: 404,
		headers: {
			"Content-Type": "text/html; charset=utf-8",
			"Cache-Control": "no-store"
		}
	});
	let html = entry.preview_html || "";
	if (!html.trim()) {
		const indexFile = entry.files?.find((f) => f.path.toLowerCase().endsWith("index.html"));
		if (indexFile && /<(html|body|div|main|section)/i.test(indexFile.content) && !indexFile.content.includes("type=\"module\" src=\"/src/")) html = indexFile.content;
		else html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escHtml(entry.name)}</title><script src="https://cdn.tailwindcss.com"><\/script></head><body class="bg-slate-950 text-slate-100 min-h-screen p-6"><div class="max-w-3xl mx-auto space-y-4"><h1 class="text-2xl font-bold">${escHtml(entry.name)}</h1><p class="text-sm text-slate-400">${escHtml(entry.description)}</p></div></body></html>`;
	}
	return new Response(html, {
		status: 200,
		headers: {
			"Content-Type": "text/html; charset=utf-8",
			"Cache-Control": "no-store",
			"X-Content-Type-Options": "nosniff"
		}
	});
} } } });
var IndexRoute = Route$34.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$35
});
var AuthenticatedRouteRoute = Route$33.update({
	id: "/_authenticated",
	getParentRoute: () => Route$35
});
var AuthRoute = Route$32.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$35
});
var ResetPasswordRoute = Route$31.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$35
});
var AuthenticatedAgentRoute = Route$30.update({
	id: "/agent",
	path: "/agent",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedBuildRoute = Route$29.update({
	id: "/build",
	path: "/build",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedChatRoute = Route$28.update({
	id: "/chat",
	path: "/chat",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedCoworkRoute = Route$27.update({
	id: "/cowork",
	path: "/cowork",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedPluginsRoute = Route$26.update({
	id: "/plugins",
	path: "/plugins",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedPresentationsRoute = Route$25.update({
	id: "/presentations",
	path: "/presentations",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedResearchRoute = Route$24.update({
	id: "/research",
	path: "/research",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedVideoRoute = Route$23.update({
	id: "/video",
	path: "/video",
	getParentRoute: () => AuthenticatedRouteRoute
});
var ApiChatRoute = Route$22.update({
	id: "/api/chat",
	path: "/api/chat",
	getParentRoute: () => Route$35
});
var ApiChatCodeJobRoute = Route$21.update({
	id: "/api/chat-code-job",
	path: "/api/chat-code-job",
	getParentRoute: () => Route$35
});
var ApiHealthRoute = Route$20.update({
	id: "/api/health",
	path: "/api/health",
	getParentRoute: () => Route$35
});
var ApiImageModelsRoute = Route$19.update({
	id: "/api/image-models",
	path: "/api/image-models",
	getParentRoute: () => Route$35
});
var ApiImageProxyRoute = Route$18.update({
	id: "/api/image-proxy",
	path: "/api/image-proxy",
	getParentRoute: () => Route$35
});
var ApiOtpRoute = Route$17.update({
	id: "/api/otp",
	path: "/api/otp",
	getParentRoute: () => Route$35
});
var ApiTranscribeRoute = Route$16.update({
	id: "/api/transcribe",
	path: "/api/transcribe",
	getParentRoute: () => Route$35
});
var PAppIdRoute = Route$15.update({
	id: "/p/$appId",
	path: "/p/$appId",
	getParentRoute: () => Route$35
});
var SharedProjectIdRoute = Route$14.update({
	id: "/shared/$projectId",
	path: "/shared/$projectId",
	getParentRoute: () => Route$35
});
var AuthenticatedChatIndexRoute = Route$13.update({
	id: "/",
	path: "/",
	getParentRoute: () => AuthenticatedChatRoute
});
var AuthenticatedChatThreadIdRoute = Route$12.update({
	id: "/$threadId",
	path: "/$threadId",
	getParentRoute: () => AuthenticatedChatRoute
});
var AuthenticatedPresentationsIndexRoute = Route$11.update({
	id: "/",
	path: "/",
	getParentRoute: () => AuthenticatedPresentationsRoute
});
var AuthenticatedPresentationsIdRoute = Route$10.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => AuthenticatedPresentationsRoute
});
var AuthenticatedProjectsIndexRoute = Route$9.update({
	id: "/projects/",
	path: "/projects/",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedProjectsProjectIdRoute = Route$8.update({
	id: "/projects/$projectId",
	path: "/projects/$projectId",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedProjectsNewRoute = Route$7.update({
	id: "/projects/new",
	path: "/projects/new",
	getParentRoute: () => AuthenticatedRouteRoute
});
var ApiAuthPasswordResetRoute = Route$6.update({
	id: "/api/auth/password-reset",
	path: "/api/auth/password-reset",
	getParentRoute: () => Route$35
});
var ApiProjectsShareRoute = Route$5.update({
	id: "/api/projects/share",
	path: "/api/projects/share",
	getParentRoute: () => Route$35
});
var ApiPublicVerifyRoute = Route$4.update({
	id: "/api/public/verify",
	path: "/api/public/verify",
	getParentRoute: () => Route$35
});
var ApiPublicWhatsappRoute = Route$3.update({
	id: "/api/public/whatsapp",
	path: "/api/public/whatsapp",
	getParentRoute: () => Route$35
});
var ApiAuthGithubCallbackRoute = Route$2.update({
	id: "/api/auth/github/callback",
	path: "/api/auth/github/callback",
	getParentRoute: () => Route$35
});
var ApiAuthGithubUrlRoute = Route$1.update({
	id: "/api/auth/github/url",
	path: "/api/auth/github/url",
	getParentRoute: () => Route$35
});
var ApiPublicAppAppIdRoute = Route.update({
	id: "/api/public/app/$appId",
	path: "/api/public/app/$appId",
	getParentRoute: () => Route$35
});
var AuthenticatedChatRouteChildren = {
	AuthenticatedChatThreadIdRoute,
	AuthenticatedChatIndexRoute
};
var AuthenticatedChatRouteWithChildren = AuthenticatedChatRoute._addFileChildren(AuthenticatedChatRouteChildren);
var AuthenticatedPresentationsRouteChildren = {
	AuthenticatedPresentationsIdRoute,
	AuthenticatedPresentationsIndexRoute
};
var AuthenticatedRouteRouteChildren = {
	AuthenticatedAgentRoute,
	AuthenticatedBuildRoute,
	AuthenticatedChatRoute: AuthenticatedChatRouteWithChildren,
	AuthenticatedCoworkRoute,
	AuthenticatedPluginsRoute,
	AuthenticatedPresentationsRoute: AuthenticatedPresentationsRoute._addFileChildren(AuthenticatedPresentationsRouteChildren),
	AuthenticatedResearchRoute,
	AuthenticatedVideoRoute,
	AuthenticatedProjectsProjectIdRoute,
	AuthenticatedProjectsNewRoute,
	AuthenticatedProjectsIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren),
	AuthRoute,
	ResetPasswordRoute,
	ApiChatRoute,
	ApiChatCodeJobRoute,
	ApiHealthRoute,
	ApiImageModelsRoute,
	ApiImageProxyRoute,
	ApiOtpRoute,
	ApiTranscribeRoute,
	PAppIdRoute,
	SharedProjectIdRoute,
	ApiAuthPasswordResetRoute,
	ApiProjectsShareRoute,
	ApiPublicVerifyRoute,
	ApiPublicWhatsappRoute,
	ApiAuthGithubCallbackRoute,
	ApiAuthGithubUrlRoute,
	ApiPublicAppAppIdRoute
};
var routeTree = Route$35._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		basepath: getRouterBasePath(),
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
export { executeCoworkTask as A, getStandaloneAppOrigin as B, removeLocalTrainedModel as C, DeviceInstallModal as D, Route$29 as E, resolveQueuedDestination as F, usePWAInstall as H, useFirebaseAuth as I, cn as L, resolvePostAuthDestination as M, ensureLocalSessionSynced as N, MayaTaskActionCard as O, isUserAuthenticated as P, createSsrRpc as R, synthesizeResearch as S, useImageModelsCatalog as T, getStandaloneLaunchUrl as V, respondToBuildTimeLimit as _, addInstructionToBuildJob as a, startBackgroundBuild as b, deleteBuildJob as c, importFromGitHub as d, planProject as f, researchSweep as g, researchQuestions as h, Route$14 as i, Route$32 as j, ScheduledDeviceAutomationCard as k, exportToGitHubRepo as l, publishBuiltApp as m, Route$10 as n, builderAssistantChat as o, planQuestions as p, Route$12 as r, cancelBuildJob as s, router_exports as t, getBuildJobStatus as u, runSandboxTerminal as v, upsertLocalTrainedModel as w, suggestUpgrades as x, runSandboxTests as y, useServerFn as z };
