import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import { isAbortError } from "@/lib/error-capture";
import { auth, ensureAuthReady } from "@/lib/firebase";
import { AuthProvider } from "@/lib/auth-context";
import { withBasePath } from "@/lib/base-path";
import { onAuthStateChanged } from "firebase/auth";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { Toaster } from "@/components/ui/sonner";
import { OfflineIndicator } from "@/components/offline-indicator";
import { initPWAInstallListener } from "@/hooks/use-pwa-install";
import { deductUsageMinuteCredit, resetUsageTickTimestamp } from "@/lib/subscription";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-7xl text-ink">404</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          This page doesn't exist.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2 text-sm font-medium text-neutral-950 hover:bg-neutral-200 transition"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

const CHUNK_RELOAD_KEY = "myaipro_chunk_reload_at";

function isDynamicImportError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? "");
  return (
    msg.includes("Failed to fetch dynamically imported module") ||
    msg.includes("Importing a module script failed") ||
    msg.includes("error loading dynamically imported module") ||
    msg.includes("Loading chunk")
  );
}

function tryGuardedChunkReload(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const now = Date.now();
    const last = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || "0");
    if (now - last > 15_000) {
      sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
      window.location.reload();
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const isChunkErr = isDynamicImportError(error);

  useEffect(() => {
    if (isChunkErr && tryGuardedChunkReload()) {
      return;
    }
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error, isChunkErr]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-3xl text-ink">
          {isChunkErr ? "Updating app module" : "Something broke"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isChunkErr
            ? "A page module was refreshed. Reload to load the latest version."
            : error instanceof Error
              ? error.message
              : "An unexpected error occurred."}
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <button
            onClick={() => {
              if (isChunkErr && typeof window !== "undefined") {
                window.location.reload();
                return;
              }
              router.invalidate();
              reset();
            }}
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-neutral-200 transition cursor-pointer"
          >
            {isChunkErr ? "Reload page" : "Try again"}
          </button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: "MyGen — Build Web Apps, AI Chat & Presentations" },
        {
          name: "description",
          content:
            "Build and publish web apps with no-code tools, auto-provisioned MyGen Databases, AI chat, research, and slide presentations at mygen.online.",
        },
        { property: "og:site_name", content: "MyGen" },
        { property: "og:title", content: "MyGen — Build Web Apps, AI Chat & Presentations" },
        {
          property: "og:description",
          content:
            "Build and publish web apps with no-code tools, auto-provisioned MyGen Databases, AI chat, research, and slide presentations at mygen.online.",
        },
        { property: "og:url", content: "https://mygen.online/" },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "MyGen — Build Web Apps, AI Chat & Presentations" },
        {
          name: "twitter:description",
          content:
            "Build and publish web apps with no-code tools, auto-provisioned MyGen Databases, AI chat, research, and slide presentations at mygen.online.",
        },
        { name: "robots", content: "index, follow" },
        { name: "theme-color", content: "#141414" },
        { name: "mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
        { name: "apple-mobile-web-app-title", content: "MyGen" },
        {
          property: "og:image",
          content: "https://mygen.online/logo.png",
        },
        {
          name: "twitter:image",
          content: "https://mygen.online/logo.png",
        },
      ],
      links: [
        { rel: "canonical", href: "https://mygen.online/" },
        { rel: "stylesheet", href: appCss },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap",
        },
        { rel: "icon", type: "image/png", href: withBasePath("/logo.png") },
        { rel: "apple-touch-icon", href: withBasePath("/apple-touch-icon.png") },
        { rel: "manifest", href: withBasePath("/manifest.webmanifest") },
      ],
    }),
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  },
);

const JSON_LD_SCHEMA = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "MyGen",
  url: "https://mygen.online/",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "All",
  description:
    "Build and publish web apps with no-code tools, auto-provisioned MyGen Databases, AI chat, research, and slide presentations.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON_LD_SCHEMA }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{window.__pwaInstalled=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone===true;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__deferredPWAInstallPrompt=e;window.dispatchEvent(new Event('myaipro:pwa-ready'));});window.addEventListener('appinstalled',function(){window.__pwaInstalled=true;window.__deferredPWAInstallPrompt=null;window.dispatchEvent(new Event('myaipro:pwa-ready'));});}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    let active = true;
    let prevFirebaseUid: string | undefined;
    let unsubFirebase: (() => void) | undefined;

    void ensureAuthReady().then((readyUser) => {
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

    let supabaseUnsubscribe: (() => void) | undefined;
    if (isSupabaseConfigured) {
      try {
        const { data } = supabase.auth.onAuthStateChange((event) => {
          if (
            event !== "SIGNED_IN" &&
            event !== "SIGNED_OUT" &&
            event !== "USER_UPDATED"
          )
            return;
          router.invalidate();
          if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
        });
        supabaseUnsubscribe = () => data.subscription.unsubscribe();
      } catch {
        // ignore if Supabase auth is not active in this environment
      }
    }

    return () => {
      active = false;
      unsubFirebase?.();
      supabaseUnsubscribe?.();
    };
  }, [router, queryClient]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("myaipro_custom_config");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.themeId) {
          const paletteMap: Record<string, { p: string; a: string; g: string }> = {
            "cosmic-blue": { p: "#2563eb", a: "#38bdf8", g: "rgba(59, 130, 246, 0.4)" },
            "cyber-purple": { p: "#9333ea", a: "#ec4899", g: "rgba(236, 72, 153, 0.4)" },
            "emerald-matrix": { p: "#059669", a: "#10b981", g: "rgba(16, 185, 129, 0.4)" },
            "sunset-gold": { p: "#d97706", a: "#f59e0b", g: "rgba(245, 158, 11, 0.4)" },
            "crimson-ruby": { p: "#e11d48", a: "#f43f5e", g: "rgba(244, 63, 94, 0.4)" },
            "stealth-dark": { p: "#475569", a: "#94a3b8", g: "rgba(148, 163, 184, 0.3)" },
          };
          const pal = paletteMap[parsed.themeId];
          if (pal) {
            document.documentElement.style.setProperty("--custom-theme-primary", pal.p);
            document.documentElement.style.setProperty("--custom-theme-accent", pal.a);
            document.documentElement.style.setProperty("--custom-theme-glow", pal.g);
            document.documentElement.setAttribute("data-myai-theme", parsed.themeId);
          }
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handlePreloadError = (event: Event) => {
      event.preventDefault();
      tryGuardedChunkReload();
    };
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (isAbortError(event.reason)) {
        event.preventDefault();
        return;
      }
      if (isDynamicImportError(event.reason)) {
        event.preventDefault();
        tryGuardedChunkReload();
      }
    };
    window.addEventListener("vite:preloadError", handlePreloadError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    return () => {
      window.removeEventListener("vite:preloadError", handlePreloadError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
    };
  }, []);

  useEffect(() => {
    initPWAInstallListener();
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

    const swUrl = withBasePath("/sw.js");
    const scopeUrl = withBasePath("/");

    const ensureSafeSW = () => {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          for (const reg of registrations) {
            const scriptUrl = reg.active?.scriptURL || reg.installing?.scriptURL || reg.waiting?.scriptURL || "";
            if (scriptUrl && !scriptUrl.endsWith("/sw.js")) {
              void reg.unregister();
            }
          }
          return navigator.serviceWorker.register(swUrl, { scope: scopeUrl });
        })
        .catch(() => {
          // ignore if SW not supported in this browser context
        });
    };

    if (import.meta.env.DEV) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          for (const reg of registrations) {
            void reg.unregister();
          }
        })
        .catch(() => {
          // ignore if SW not supported in this browser context
        });
      return;
    }

    void import("virtual:pwa-register")
      .then(({ registerSW }) => {
        registerSW({
          immediate: true,
          onRegisterError: () => {
            ensureSafeSW();
          },
        });
      })
      .catch(() => {
        ensureSafeSW();
      });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isAuthRoute = () => {
      const p = window.location.pathname || "";
      return p.startsWith("/auth") || p.startsWith("/reset-password");
    };
    resetUsageTickTimestamp();
    const tick = () => {
      if (document.visibilityState !== "visible" || isAuthRoute()) {
        resetUsageTickTimestamp();
        return;
      }
      deductUsageMinuteCredit();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        resetUsageTickTimestamp();
      } else {
        tick();
      }
    };
    const id = window.setInterval(tick, 15_000);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Outlet />
        <Toaster position="top-right" offset={56} duration={2600} />
        <OfflineIndicator />
      </AuthProvider>
    </QueryClientProvider>
  );
}
