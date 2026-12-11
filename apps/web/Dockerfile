# Build context: repository root (the pnpm workspace and lockfile live there)
#   docker build -f apps/web/Dockerfile -t bazta-web .

FROM node:22-bookworm-slim AS build
WORKDIR /repo
RUN npm install -g pnpm@11.21.0

# Manifests first, so the dependency layer is reused until a package.json or the lockfile changes.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/web/package.json apps/web/package.json
COPY apps/api/package.json apps/api/package.json
COPY packages/types/package.json packages/types/package.json
RUN pnpm install --frozen-lockfile --filter @bazta/web...

COPY apps/web apps/web
COPY packages packages
# `next build` prerenders the product and category pages, so it fetches the catalog from the API.
# Pass a publicly reachable API URL as a Dokploy build-time argument (the build can't resolve internal service names).
ARG BAZTA_API_URL
RUN pnpm --filter @bazta/web build && rm -rf apps/web/.next/cache

# Production dependencies only, in a self-contained folder.
RUN pnpm --filter @bazta/web --prod deploy --legacy /out/web

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
# Docker sets HOSTNAME to the container id; Next.js must listen on all interfaces instead.
ENV HOSTNAME=0.0.0.0
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=build --chown=node:node /out/web ./
COPY --from=build --chown=node:node /repo/apps/web/.next ./.next

USER node
EXPOSE 3000

# BAZTA_API_URL is also read at runtime: set it in Dokploy's environment, not here.
CMD ["./node_modules/.bin/next", "start"]
