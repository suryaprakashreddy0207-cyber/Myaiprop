import { createFileRoute } from "@tanstack/react-router";
import { findPublishedAppAnywhere } from "@/lib/published-registry.server";
import { buildExecutablePreviewHtml } from "@/lib/preview-bundler";

function escHtml(val: string): string {
  return String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const Route = createFileRoute("/api/public/app/$appId")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const appId = decodeURIComponent(params.appId || "").trim();
        const entry = appId ? await findPublishedAppAnywhere(appId) : null;

        if (!entry) {
          return new Response(
            `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>App Not Found</title><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-slate-950 text-slate-100 min-h-screen flex items-center justify-center p-6"><div class="max-w-md text-center space-y-3"><h1 class="text-xl font-bold">Published App Not Found</h1><p class="text-sm text-slate-400">No published application was found for "${escHtml(appId || "unknown")}".</p></div></body></html>`,
            {
              status: 404,
              headers: {
                "Content-Type": "text/html; charset=utf-8",
                "Cache-Control": "no-store",
              },
            },
          );
        }

        let html = entry.preview_html || "";
        if (!html.trim() && entry.files?.length) {
          html = buildExecutablePreviewHtml({
            name: entry.name,
            description: entry.description,
            files: entry.files,
          });
        }
        if (!html.trim()) {
          const indexFile = entry.files?.find((f) =>
            f.path.toLowerCase().endsWith("index.html"),
          );
          if (
            indexFile &&
            /<(html|body|div|main|section)/i.test(indexFile.content) &&
            !indexFile.content.includes('type="module" src="/src/')
          ) {
            html = indexFile.content;
          } else {
            html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escHtml(entry.name)}</title><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-slate-950 text-slate-100 min-h-screen p-6"><div class="max-w-3xl mx-auto space-y-4"><h1 class="text-2xl font-bold">${escHtml(entry.name)}</h1><p class="text-sm text-slate-400">${escHtml(entry.description)}</p></div></body></html>`;
          }
        }

        return new Response(html, {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
