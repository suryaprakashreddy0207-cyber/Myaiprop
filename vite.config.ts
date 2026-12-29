import path from "node:path";
import type { ConfigEnv } from "vite";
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

const nitroPreset = (
  process.env.NITRO_PRESET || (process.env.VERCEL ? "vercel" : "node-server")
).trim();
const pwaStaticOutDir =
  nitroPreset === "vercel" || nitroPreset === "vercel-edge"
    ? ".vercel/output/static"
    : ".output/public";

function scopePwaPlugins(pwaPlugins: ReturnType<typeof VitePWA>) {
  return pwaPlugins.map((plugin) => {
    if (plugin && plugin.name === "vite-plugin-pwa:build") {
      return {
        ...plugin,
        applyToEnvironment(environment: { name: string }) {
          return environment.name === "client";
        },
      };
    }
    return plugin;
  });
}

function devServerFnWarmPlugin() {
  const warmed = new Map<string, number>();
  return {
    name: "mygen:dev-server-fn-warm",
    apply: "serve" as const,
    configureServer(server: {
      environments?: Record<string, { transformRequest?: (url: string) => Promise<unknown> }>;
      transformRequest?: (url: string) => Promise<unknown>;
      middlewares: {
        use: (
          fn: (
            req: { url?: string },
            res: unknown,
            next: () => void,
          ) => void | Promise<void>,
        ) => void;
      };
    }) {
      const serverFnMarker = "/_serverFn/";
      const srcRoot = path.resolve(process.cwd(), "src");

      server.middlewares.use(async (req, _res, next) => {
        try {
          const rawUrl = req.url || "";
          const markerIdx = rawUrl.indexOf(serverFnMarker);
          if (markerIdx === -1) {
            next();
            return;
          }
          const after = rawUrl.slice(markerIdx + serverFnMarker.length);
          const fnId = after.split(/[/?#]/)[0];
          if (!fnId || fnId.length > 512) {
            next();
            return;
          }

          let decoded: { file?: unknown } | null = null;
          try {
            decoded = JSON.parse(
              Buffer.from(fnId, "base64url").toString("utf8"),
            ) as { file?: unknown };
          } catch {
            next();
            return;
          }
          if (!decoded || typeof decoded.file !== "string") {
            next();
            return;
          }

          let sourceFile = decoded.file.split("?")[0];
          if (sourceFile.startsWith("/@fs/")) {
            sourceFile = sourceFile.slice("/@fs".length);
          } else if (sourceFile.startsWith("/@id/")) {
            sourceFile = sourceFile.slice("/@id/".length);
          }

          const absFile = sourceFile.startsWith("/")
            ? path.resolve(
                sourceFile.startsWith(process.cwd())
                  ? sourceFile
                  : path.join(process.cwd(), sourceFile.slice(1)),
              )
            : path.resolve(process.cwd(), sourceFile);

          if (
            !absFile.startsWith(srcRoot + path.sep) ||
            !/\.(ts|tsx|js|jsx|mts|mjs)$/.test(absFile)
          ) {
            next();
            return;
          }

          const relUrl = `/${path.relative(process.cwd(), absFile).replace(/\\/g, "/")}`;
          const now = Date.now();
          const lastWarmed = warmed.get(relUrl) ?? 0;
          if (now - lastWarmed > 1500) {
            const ssrEnv = server.environments?.ssr;
            const clientEnv = server.environments?.client;
            if (ssrEnv?.transformRequest) {
              await ssrEnv.transformRequest(relUrl);
            } else if (clientEnv?.transformRequest) {
              await clientEnv.transformRequest(relUrl);
            } else if (server.transformRequest) {
              await server.transformRequest(relUrl);
            }
            warmed.set(relUrl, now);
          }
        } catch {
          // Never block normal request handling if warm-up fails
        }
        next();
      });
    },
  };
}

export default (env: ConfigEnv) =>
  defineConfig({
  plugins: [
    devServerFnWarmPlugin(),
    ...scopePwaPlugins(
      VitePWA({
        base: appBase,
        outDir: pwaStaticOutDir,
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
          name: "MyGen",
          short_name: "MyGen",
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
          swDest: `${pwaStaticOutDir}/sw.js`,
          globPatterns: [],
          navigateFallback: null,
          mode: "development",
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
          enabled: false,
          type: "module",
        },
      }),
    ),
  ],
  tanstackStart: {
    server: { entry: "server" },
    ...(env.command === "serve"
      ? {
          router: {
            codeSplittingOptions: {
              defaultBehavior: [],
            },
          },
        }
      : {}),
  },
  nitro: {
    preset: nitroPreset,
    ...({
      baseURL: appBase,
      renderer: {
        handler: path.resolve(
          process.cwd(),
          "node_modules/nitro/dist/runtime/internal/vite/ssr-renderer.mjs",
        ),
      },
      minify: false,
      sourcemap: false,
      traceDeps: [
        "firebase-admin*",
        "@google-cloud/firestore*",
        "google-gax*",
        "@grpc/grpc-js*",
        "protobufjs*",
        "espeak-ng*",
      ],
      rolldownConfig: {
        external: ["typescript", "espeak-ng"],
        onLog: handleNitroLog,
        onwarn: handleNitroWarn,
      },
      rollupConfig: {
        external: ["typescript", "espeak-ng"],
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
        "@lovable.dev/cloud-auth-js",
        "@supabase/supabase-js",
        "@tanstack/react-query",
        "@tanstack/react-router",
        "@tanstack/react-store",
        "class-variance-authority",
        "clsx",
        "cmdk",
        "date-fns",
        "embla-carousel-react",
        "firebase/app",
        "firebase/auth",
        "firebase/firestore",
        "input-otp",
        "jszip",
        "lucide-react",
        "pptxgenjs",
        "qrcode",
        "@radix-ui/react-accordion",
        "@radix-ui/react-alert-dialog",
        "@radix-ui/react-aspect-ratio",
        "@radix-ui/react-avatar",
        "@radix-ui/react-checkbox",
        "@radix-ui/react-collapsible",
        "@radix-ui/react-context-menu",
        "@radix-ui/react-dialog",
        "@radix-ui/react-dropdown-menu",
        "@radix-ui/react-hover-card",
        "@radix-ui/react-label",
        "@radix-ui/react-menubar",
        "@radix-ui/react-navigation-menu",
        "@radix-ui/react-popover",
        "@radix-ui/react-progress",
        "@radix-ui/react-radio-group",
        "@radix-ui/react-scroll-area",
        "@radix-ui/react-select",
        "@radix-ui/react-separator",
        "@radix-ui/react-slider",
        "@radix-ui/react-slot",
        "@radix-ui/react-switch",
        "@radix-ui/react-tabs",
        "@radix-ui/react-toggle",
        "@radix-ui/react-toggle-group",
        "@radix-ui/react-tooltip",
        "react-day-picker",
        "react-hook-form",
        "react-markdown",
        "react-resizable-panels",
        "recharts",
        "sonner",
        "tailwind-merge",
        "vaul",
        "zod",
      ],
      ignoreOutdatedRequests: true,
    },
    server: {
      host: "0.0.0.0",
      port: 3000,
      allowedHosts: true,
      hmr: process.env.DISABLE_HMR !== "true",
      watch:
        process.env.DISABLE_HMR === "true"
          ? null
          : {
              ignored: [
                "**/.output/**",
                "**/.vercel/**",
                "**/dist/**",
                "**/dev-dist/**",
                "**/.tanstack/**",
                "**/.data/**",
              ],
            },
    },
    build: {
      sourcemap: false,
      reportCompressedSize: false,
      chunkSizeWarningLimit: 1500,
      rolldownOptions: {
        onLog: handleNitroLog as any,
        onwarn: handleViteWarn as any,
      },
    },
  },
  })(env);
