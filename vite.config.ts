import { defineConfig } from "@lovable.dev/vite-tanstack-config";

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

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    preset: "node-server",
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
      hmr: process.env.DISABLE_HMR !== "true",
      watch: process.env.DISABLE_HMR === "true" ? null : {},
    },
    build: {
      rolldownOptions: {
        onLog: handleNitroLog,
        onwarn: handleViteWarn,
      },
    },
  },
});
