import { createFileRoute } from "@tanstack/react-router";
import { findPublishedAppAnywhere, normalizeSlug } from "@/lib/published-registry.server";
import { withBasePath } from "@/lib/base-path";

export const Route = createFileRoute("/api/public/manifest/$appId")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const rawId = decodeURIComponent(params.appId || "").trim();
        const entry = rawId ? await findPublishedAppAnywhere(rawId) : null;
        const slug = entry?.slug || normalizeSlug(rawId) || "my-app";
        const name = (entry?.name || slug.replace(/-/g, " ") || "MyGen App").trim();
        const shortName = name.slice(0, 24);
        const description = (
          entry?.description || `Interactive application built with MyGen: ${name}`
        ).slice(0, 200);

        const startUrl = withBasePath(`/api/public/app/${encodeURIComponent(slug)}`);
        const scopeUrl = withBasePath(`/api/public/app/`);

        const customIcons = entry?.logoUrl
          ? [
              {
                src: entry.logoUrl,
                sizes: "any",
                type: entry.logoUrl.startsWith("data:image/svg") ? "image/svg+xml" : "image/png",
                purpose: "any",
              },
            ]
          : [];

        const manifest = {
          name,
          short_name: shortName,
          description,
          start_url: startUrl,
          scope: scopeUrl,
          id: startUrl,
          display: "standalone",
          orientation: "any",
          background_color: "#090d16",
          theme_color: "#090d16",
          icons: [
            ...customIcons,
            {
              src: withBasePath("/pwa-192x192.png"),
              sizes: "192x192",
              type: "image/png",
              purpose: "any maskable",
            },
            {
              src: withBasePath("/pwa-512x512.png"),
              sizes: "512x512",
              type: "image/png",
              purpose: "any maskable",
            },
            {
              src: withBasePath("/logo.png"),
              sizes: "512x512",
              type: "image/png",
              purpose: "any",
            },
          ],
        };

        return new Response(JSON.stringify(manifest, null, 2), {
          status: 200,
          headers: {
            "Content-Type": "application/manifest+json; charset=utf-8",
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});
