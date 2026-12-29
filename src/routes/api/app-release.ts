import fs from "node:fs";
import path from "node:path";
import { createFileRoute } from "@tanstack/react-router";

export interface AppReleaseInfo {
  appName: string;
  apkAvailable: boolean;
  filename: string | null;
  downloadUrl: string | null;
  sizeBytes: number;
  updatedAt: string | null;
}

function inspectLatestApk(): AppReleaseInfo {
  const downloadsDir = path.join(process.cwd(), "public", "downloads");
  try {
    if (!fs.existsSync(downloadsDir)) {
      return {
        appName: "MyGen",
        apkAvailable: false,
        filename: null,
        downloadUrl: null,
        sizeBytes: 0,
        updatedAt: null,
      };
    }

    const candidates = fs
      .readdirSync(downloadsDir)
      .filter((f) => f.toLowerCase().endsWith(".apk"))
      .map((filename) => {
        const fullPath = path.join(downloadsDir, filename);
        const stat = fs.statSync(fullPath);
        return {
          filename,
          sizeBytes: stat.size,
          mtimeMs: stat.mtimeMs,
          updatedAt: stat.mtime.toISOString(),
        };
      })
      .filter((entry) => entry.sizeBytes > 1024)
      .sort((a, b) => b.mtimeMs - a.mtimeMs);

    const latest = candidates[0];
    if (!latest) {
      return {
        appName: "MyGen",
        apkAvailable: false,
        filename: null,
        downloadUrl: null,
        sizeBytes: 0,
        updatedAt: null,
      };
    }

    return {
      appName: "MyGen",
      apkAvailable: true,
      filename: latest.filename,
      downloadUrl: `/downloads/${encodeURIComponent(latest.filename)}`,
      sizeBytes: latest.sizeBytes,
      updatedAt: latest.updatedAt,
    };
  } catch {
    return {
      appName: "MyGen",
      apkAvailable: false,
      filename: null,
      downloadUrl: null,
      sizeBytes: 0,
      updatedAt: null,
    };
  }
}

export const Route = createFileRoute("/api/app-release")({
  server: {
    handlers: {
      GET: async () => {
        const info = inspectLatestApk();
        return new Response(JSON.stringify(info), {
          status: 200,
          headers: {
            "content-type": "application/json",
            "cache-control": "no-store",
          },
        });
      },
    },
  },
});
