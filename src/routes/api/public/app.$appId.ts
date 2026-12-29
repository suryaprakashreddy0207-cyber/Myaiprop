import { createFileRoute } from "@tanstack/react-router";
import { findPublishedAppAnywhere, normalizeSlug } from "@/lib/published-registry.server";
import { buildExecutablePreviewHtml } from "@/lib/preview-bundler";
import { withBasePath } from "@/lib/base-path";

function escHtml(val: string): string {
  return String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function injectPwaInstallSupport(rawHtml: string, slug: string, appName: string, logoUrl?: string): string {
  const manifestHref = withBasePath(`/api/public/manifest/${encodeURIComponent(slug)}`);
  const iconHref = logoUrl && logoUrl.trim() ? logoUrl.trim() : withBasePath("/pwa-192x192.png");
  const swHref = withBasePath("/sw.js");
  const swScope = withBasePath("/");

  const headMeta = `
  <link rel="manifest" href="${escHtml(manifestHref)}" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="${escHtml(appName)}" />
  <meta name="theme-color" content="#090d16" />
  <link rel="icon" href="${escHtml(iconHref)}" />
  <link rel="apple-touch-icon" href="${escHtml(iconHref)}" />`;

  const installScript = `
  <script>
    (function () {
      try {
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.register('${escHtml(swHref)}', { scope: '${escHtml(swScope)}' }).catch(function(){});
        }
        var deferredPrompt = null;
        var isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
        var wantsInstall = /[?&]install=1/.test(window.location.search);

        function showInstallBar() {
          if (isStandalone || document.getElementById('mygen-app-install-bar')) return;
          var bar = document.createElement('div');
          bar.id = 'mygen-app-install-bar';
          bar.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:2147483647;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:16px;background:rgba(15,23,42,0.96);color:#f8fafc;border:1px solid rgba(56,189,248,0.45);box-shadow:0 14px 36px rgba(0,0,0,0.45);font-family:system-ui,-apple-system,sans-serif;font-size:12px;backdrop-filter:blur(12px);max-width:calc(100vw - 32px);';
          var text = document.createElement('span');
          text.textContent = deferredPrompt ? 'Install ${escHtml(appName)} as an app' : 'Browser menu → Install app / Add to Home Screen';
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = deferredPrompt ? 'Install' : 'OK';
          btn.style.cssText = 'padding:6px 12px;border-radius:10px;background:#38bdf8;color:#020617;font-weight:700;border:none;cursor:pointer;font-size:12px;white-space:nowrap;';
          btn.onclick = async function () {
            if (deferredPrompt) {
              deferredPrompt.prompt();
              try { await deferredPrompt.userChoice; } catch (e) {}
              deferredPrompt = null;
            }
            bar.remove();
          };
          var closeBtn = document.createElement('button');
          closeBtn.type = 'button';
          closeBtn.textContent = '×';
          closeBtn.style.cssText = 'background:transparent;color:#94a3b8;border:none;font-size:16px;line-height:1;cursor:pointer;padding:0 2px;';
          closeBtn.onclick = function () { bar.remove(); };
          bar.appendChild(text);
          bar.appendChild(btn);
          bar.appendChild(closeBtn);
          document.body.appendChild(bar);
        }

        window.addEventListener('beforeinstallprompt', function (e) {
          e.preventDefault();
          deferredPrompt = e;
          if (wantsInstall) showInstallBar();
        });

        if (wantsInstall) {
          window.addEventListener('DOMContentLoaded', function () {
            setTimeout(showInstallBar, 350);
          });
        }
      } catch (e) {}
    })();
  </script>`;

  let out = rawHtml;
  if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, `${headMeta}\n</head>`);
  } else {
    out = `${headMeta}\n${out}`;
  }
  if (/<\/body>/i.test(out)) {
    out = out.replace(/<\/body>/i, `${installScript}\n</body>`);
  } else {
    out = `${out}\n${installScript}`;
  }
  return out;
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

        const cleanSlug = entry.slug || normalizeSlug(appId) || "my-app";
        let html = entry.preview_html || "";
        const looksLikeStubHtml =
          html.includes("Published Application Modules") && !html.includes("__MYAI_BUNDLE_DATA__");
        if ((!html.trim() || looksLikeStubHtml) && entry.files?.length) {
          html = buildExecutablePreviewHtml({
            name: entry.name,
            description: entry.description,
            files: entry.files,
            logoUrl: entry.logoUrl,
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

        const enhancedHtml = injectPwaInstallSupport(
          html,
          cleanSlug,
          entry.name || cleanSlug,
          entry.logoUrl,
        );

        return new Response(enhancedHtml, {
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
