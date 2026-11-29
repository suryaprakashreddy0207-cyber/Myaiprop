import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

type BundlerLog = string | { code?: string; message?: string };

const NITRO_IGNORED_WARNING_CODES = new Set([
  "EVAL",
  "CIRCULAR_DEPENDENCY",
  "THIS_IS_UNDEFINED",
  "EMPTY_BUNDLE",
  "MODULE_LEVEL_DIRECTIVE",
]);

function isIgnoredDirectiveLog(log: BundlerLog): boolean {
  if (typeof log === "string") {
    return (
      log.includes("MODULE_LEVEL_DIRECTIVE") || log.includes("use client")
    );
  }
  return (
    log.code === "MODULE_LEVEL_DIRECTIVE" ||
    Boolean(log.message?.includes("use client"))
  );
}

function handleViteWarn(
  warning: BundlerLog,
  warn: (warning: BundlerLog) => void,
) {
  if (isIgnoredDirectiveLog(warning)) {
    return;
  }
  warn(warning);
}

function handleNitroLog(
  level: string,
  log: BundlerLog,
  defaultHandler: (level: string, log: BundlerLog) => void,
) {
  if (level === "warn" && isIgnoredDirectiveLog(log)) {
    return;
  }
  defaultHandler(level, log);
}

function handleNitroWarn(
  warning: BundlerLog,
  warn: (warning: BundlerLog) => void,
) {
  if (
    isIgnoredDirectiveLog(warning) ||
    (typeof warning === "object" &&
      warning.code &&
      NITRO_IGNORED_WARNING_CODES.has(warning.code))
  ) {
    return;
  }
  warn(warning);
}

function normalizeBase(raw?: string): string {
  const trimmed = (raw || "/").trim();
  if (!trimmed || trimmed === "/" || trimmed === "." || trimmed === "./") {
    return "/";
  }
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

const appBase = normalizeBase(
  process.env.VITE_BASE_PATH ||
    process.env.BASE_PATH ||
    process.env.NITRO_APP_BASE_URL ||
    "/",
);

function withAppBase(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return appBase === "/" ? clean : `${appBase.slice(0, -1)}${clean}`;
}

export default defineConfig({
  plugins: [
    VitePWA({
      base: appBase,
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.ico",
        "favicon.png",
        "logo.png",
        "apple-touch-icon.png",
        "pwa-192x192.png",
        "pwa-512x512.png",
        "pwa-maskable-512x512.png",
      ],
      manifest: {
        id: appBase,
        name: "My AI Pro",
        short_name: "My AI Pro",
        description:
          "All-in-one AI platform with code builder, chat, presentations, voice assistant, and project workspace.",
        theme_color: "#070e20",
        background_color: "#070e20",
        display: "standalone",
        start_url: appBase,
        scope: appBase,
        icons: [
          {
            src: withAppBase("/pwa-192x192.png"),
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: withAppBase("/pwa-512x512.png"),
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: withAppBase("/pwa-maskable-512x512.png"),
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2}"],
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "gstatic-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
        type: "module",
      },
    }),
  ],
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    preset: "node-server",
    baseURL: appBase,
    ...({
      rolldownConfig: {
        onLog: handleNitroLog,
        onwarn: handleNitroWarn,
      },
      rollupConfig: {
        onwarn: handleNitroWarn,
      },
    } as Record<string, unknown>),
  },
  vite: {
    base: appBase,
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-dom/client",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@google/genai",
        "@supabase/supabase-js",
        "@tanstack/react-query",
        "@tanstack/react-router",
        "@tanstack/react-store",
        "clsx",
        "firebase/app",
        "firebase/auth",
        "firebase/firestore",
        "jszip",
        "lucide-react",
        "pptxgenjs",
        "react-markdown",
        "sonner",
        "tailwind-merge",
        "zod",
      ],
      ignoreOutdatedRequests: true,
    },
    server: {
      host: "0.0.0.0",
      port: 3000,
      allowedHosts: true,
      hmr: process.env.DISABLE_HMR !== "true",
      watch: process.env.DISABLE_HMR === "true" ? null : {},
    },
    build: {
      rolldownOptions: {
        onLog: handleNitroLog as any,
        onwarn: handleViteWarn as any,
      },
    },
  },
});
