import { useEffect, useState, useCallback } from "react";
import { stripBasePath, withBasePath } from "@/lib/base-path";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type InstallListener = () => void;

declare global {
  interface Window {
    __deferredPWAInstallPrompt?: BeforeInstallPromptEvent | null;
    __pwaInstalled?: boolean;
  }
}

let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
let globalSessionInstalled = false;
let listenerInitialized = false;
const subscribers = new Set<InstallListener>();

function notifySubscribers() {
  for (const fn of subscribers) {
    try {
      fn();
    } catch {
      // ignore
    }
  }
}

function syncFromWindowGlobals() {
  if (typeof window === "undefined") return;
  if (window.__deferredPWAInstallPrompt) {
    globalDeferredPrompt = window.__deferredPWAInstallPrompt;
  }
  if (window.__pwaInstalled) {
    globalSessionInstalled = true;
    globalDeferredPrompt = null;
  }
}

export function initPWAInstallListener(): void {
  if (typeof window === "undefined") return;
  syncFromWindowGlobals();
  if (listenerInitialized) return;
  listenerInitialized = true;

  window.addEventListener("beforeinstallprompt", (e: Event) => {
    e.preventDefault();
    const promptEvt = e as BeforeInstallPromptEvent;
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
    if (mq && typeof mq.addEventListener === "function") {
      mq.addEventListener("change", notifySubscribers);
    }
  } catch {
    // ignore
  }
}

if (typeof window !== "undefined") {
  initPWAInstallListener();
}

function checkStandaloneInstalled(): boolean {
  if (typeof window === "undefined") return false;
  const standaloneMedia = window.matchMedia?.("(display-mode: standalone)").matches;
  const iosStandalone =
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return Boolean(standaloneMedia || iosStandalone || globalSessionInstalled);
}

function detectIOS(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const isAppleMobile = /iphone|ipad|ipod/.test(ua);
  const isIPadOS =
    window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1;
  return isAppleMobile || isIPadOS;
}

function detectInIframe(): boolean {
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
export function getStandaloneAppOrigin(): string {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}

/**
 * Returns the public shared URL (ais-pre-*) if running in AI Studio dev preview.
 */
export function getPublicSharedOrigin(): string {
  if (typeof window === "undefined") return "";
  try {
    const parsed = new URL(window.location.href);
    if (parsed.hostname.startsWith("ais-dev-")) {
      parsed.hostname = parsed.hostname.replace(/^ais-dev-/, "ais-pre-");
    }
    return parsed.origin;
  } catch {
    return window.location.origin;
  }
}

export function getStandaloneLaunchUrl(preferredPath?: string): string {
  if (typeof window === "undefined") return withBasePath(preferredPath || "/chat/default");
  const standaloneOrigin = getStandaloneAppOrigin();
  const cleanPathname = stripBasePath(window.location.pathname || "/");
  const rawPath =
    preferredPath ||
    (cleanPathname && cleanPathname !== "/"
      ? `${cleanPathname}${window.location.search || ""}`
      : "/chat/default");
  return `${standaloneOrigin}${withBasePath(rawPath)}`;
}

async function getEmbeddedLogoDataUrl(origin: string): Promise<string> {
  const logoUrl = withBasePath("/logo.png");
  try {
    const res = await fetch(logoUrl);
    if (!res.ok) return `${origin}${logoUrl}`;
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string" && reader.result.startsWith("data:")) {
          resolve(reader.result);
        } else {
          resolve(`${origin}${logoUrl}`);
        }
      };
      reader.onerror = () => resolve(`${origin}${logoUrl}`);
      reader.readAsDataURL(blob);
    });
  } catch {
    return `${origin}${logoUrl}`;
  }
}

export async function downloadAppToDevice(): Promise<boolean> {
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
  </script>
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
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  return true;
}

export type PWANativeInstallOutcome =
  | "installed"
  | "dismissed"
  | "ios-instructions"
  | "unavailable";

export type PWAInstallOutcome =
  | "installed"
  | "dismissed"
  | "downloaded";

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(globalDeferredPrompt);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isInIframe, setIsInIframe] = useState<boolean>(false);

  useEffect(() => {
    initPWAInstallListener();

    const syncState = () => {
      setDeferredPrompt(globalDeferredPrompt);
      setIsInstalled(checkStandaloneInstalled());
      setIsIOS(detectIOS());
      setIsInIframe(detectInIframe());
    };

    syncState();
    subscribers.add(syncState);

    const navAny = navigator as unknown as {
      getInstalledRelatedApps?: () => Promise<Array<{ id?: string; platform?: string }>>;
    };
    if (typeof navAny.getInstalledRelatedApps === "function") {
      navAny
        .getInstalledRelatedApps()
        .then((apps) => {
          if (Array.isArray(apps) && apps.length > 0) {
            globalSessionInstalled = true;
            setIsInstalled(true);
          }
        })
        .catch(() => {
          // ignore
        });
    }

    return () => {
      subscribers.delete(syncState);
    };
  }, []);

  /**
   * Directly triggers the captured PWA `beforeinstallprompt` event for native device install.
   */
  const promptNativeInstall = useCallback(async (): Promise<PWANativeInstallOutcome> => {
    syncFromWindowGlobals();
    const promptEvt = globalDeferredPrompt || deferredPrompt;
    if (promptEvt) {
      try {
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
      } catch {
        // Fall through if browser invalidated the deferred prompt
      }
    }

    if (detectIOS()) {
      return "ios-instructions";
    }
    return "unavailable";
  }, [deferredPrompt]);

  const downloadApp = useCallback(async (): Promise<boolean> => {
    return downloadAppToDevice();
  }, []);

  const install = useCallback(async (): Promise<PWAInstallOutcome> => {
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
    install,
  };
}
