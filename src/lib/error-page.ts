export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>MyGen — Reloading</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #141414; color: #f5f5f5; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 26rem; width: 100%; text-align: center; padding: 2rem; border-radius: 1.25rem; background: #1b1b1b; border: 1px solid rgba(255,255,255,0.1); }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; color: #ffffff; }
      p { color: #a3a3a3; margin: 0 0 1.5rem; font-size: 0.925rem; }
      .actions { display: flex; gap: 0.625rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.55rem 1.15rem; border-radius: 9999px; font: inherit; font-size: 0.875rem; font-weight: 600; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #ffffff; color: #0a0a0a; }
      .secondary { background: #262626; color: #ffffff; border-color: rgba(255,255,255,0.14); }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>This page didn't load</h1>
      <p>Something went wrong on our end. Try refreshing or head back home.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </div>
  </body>
</html>`;
}
