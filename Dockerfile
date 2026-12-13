# ---- Stage 1: Build production bundle with Node 22 + Bun ----
FROM node:22-slim AS builder

WORKDIR /app

RUN npm install -g bun@1.2.15 --no-audit --no-fund

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .

ENV NODE_ENV=production
ENV NITRO_PRESET=node-server
ENV NODE_OPTIONS=--max-old-space-size=2048
RUN npm run build

# ---- Stage 2: Minimal Cloud Run production runtime ----
FROM node:22-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV NITRO_HOST=0.0.0.0
ENV PORT=8080

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/server-start.mjs ./server-start.mjs
COPY --from=builder /app/firebase-applet-config.json ./firebase-applet-config.json
COPY --from=builder /app/.output ./.output

RUN chown -R node:node /app

USER node

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 8080) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server-start.mjs"]
