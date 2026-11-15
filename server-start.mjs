// Production server launcher for Cloud Run and local deployments
// Ensures IPv4 0.0.0.0 binding so Cloud Run health checks succeed immediately.

if (!process.env.HOST) {
  process.env.HOST = "0.0.0.0";
}
if (!process.env.NITRO_HOST) {
  process.env.NITRO_HOST = "0.0.0.0";
}

const port = process.env.PORT || process.env.NITRO_PORT || "3000";
process.env.PORT = port;
process.env.NITRO_PORT = port;

console.log(`[Production Server] Launching on ${process.env.HOST}:${port}...`);

import("./.output/server/index.mjs")
  .then(() => {
    console.log(`[Production Server] Ready and listening on port ${port}`);
  })
  .catch((err) => {
    console.error(`[Production Server] Fatal startup error:`, err);
    process.exit(1);
  });
