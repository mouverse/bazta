# Build context: repository root (the pnpm workspace and lockfile live there)
#   docker build -f apps/api/Dockerfile -t bazta-api .

FROM node:22-bookworm-slim AS build
WORKDIR /repo
# Prisma detects libssl at install time and needs it at runtime.
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@11.21.0
# Placeholder: prisma.config.ts requires DATABASE_URL during install (`prisma generate`, never connects).
# Stays in this stage only; the real value comes from the environment at runtime.
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build

# Manifests first, so the dependency layer is reused until a package.json or the lockfile changes.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY packages/types/package.json packages/types/package.json
# postinstall runs `prisma generate`, which needs the schema and config.
# tsconfig.json is needed too: Prisma reads it to pick the import style (.js) of the generated client.
COPY apps/api/prisma apps/api/prisma
COPY apps/api/prisma.config.ts apps/api/prisma.config.ts
COPY apps/api/tsconfig.json apps/api/tsconfig.json
RUN pnpm install --frozen-lockfile --filter @bazta/api...

COPY apps/api apps/api
COPY packages packages
RUN pnpm --filter @bazta/api build

# Production dependencies only, in a self-contained folder.
RUN pnpm --filter @bazta/api --prod deploy --legacy /out/api

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

COPY --from=build --chown=node:node /out/api ./
COPY --from=build --chown=node:node /repo/apps/api/dist ./dist
# Migrations run from here at startup.
COPY --from=build --chown=node:node /repo/apps/api/prisma ./prisma
COPY --from=build --chown=node:node /repo/apps/api/prisma.config.ts ./prisma.config.ts

USER node
EXPOSE 4000

# DATABASE_URL and STRIPE_SECRET_KEY are runtime variables: set them in Dokploy, not here.
CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && exec node dist/main.js"]
