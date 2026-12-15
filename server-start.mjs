// Production server launcher for Cloud Run, Vercel build-output fallback, and local deployments
// Ensures IPv4 0.0.0.0 binding so health checks succeed immediately.
import fs from "node:fs";
import path from "node:path";

if (!process.env.HOST) {
  process.env.HOST = "0.0.0.0";
}
if (!process.env.NITRO_HOST) {
  process.env.NITRO_HOST = "0.0.0.0";
}

const port = process.env.PORT || process.env.NITRO_PORT || "3000";
process.env.PORT = port;
process.env.NITRO_PORT = port;

const cwd = process.cwd();
const nodeServerEntry = path.join(cwd, ".output", "server", "index.mjs");
const vercelServerEntry = path.join(
  cwd,
  ".vercel",
  "output",
  "functions",
  "__server.func",
  "index.mjs",
);
const vercelStaticDir = path.join(cwd, ".vercel", "output", "static");

console.log(`[Production Server] Launching on ${process.env.HOST}:${port}...`);

async function startServer() {
  if (fs.existsSync(nodeServerEntry)) {
    await import(nodeServerEntry);
    console.log(`[Production Server] Ready and listening on port ${port}`);
    return;
  }

  if (fs.existsSync(vercelServerEntry)) {
    const [{ serve }, { staticMiddleware }, mod] = await Promise.all([
      import("srvx"),
      import("srvx/static"),
      import(vercelServerEntry),
    ]);
    const handler = mod.default;
    const server = serve({
      hostname: process.env.HOST,
      port: Number(port),
      middleware: fs.existsSync(vercelStaticDir)
        ? [staticMiddleware({ dir: vercelStaticDir })]
        : [],
      fetch(req) {
        return handler.fetch(req);
      },
    });
    await server.ready();
    console.log(`[Production Server] Ready (vercel build output) on port ${port}`);
    return;
  }

  throw new Error(
    "No production build found (.output/server/index.mjs or .vercel/output/functions/__server.func/index.mjs). Run `npm run build` first.",
  );
}

startServer().catch((err) => {
  console.error(`[Production Server] Fatal startup error:`, err);
  process.exit(1);
});
