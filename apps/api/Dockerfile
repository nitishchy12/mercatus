# Build context is the monorepo root (see docker-compose.yml).

FROM node:20-alpine AS base
RUN apk add --no-cache openssl libc6-compat
RUN npm install -g pnpm@9.12.0
WORKDIR /repo

FROM base AS deps
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/database/package.json packages/database/package.json
COPY packages/shared-types/package.json packages/shared-types/package.json
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
RUN pnpm --filter @mercatus/database run generate
RUN pnpm --filter @mercatus/shared-types run build
RUN pnpm --filter @mercatus/api run build

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=build /repo ./
EXPOSE 4000
CMD ["sh", "-c", "pnpm --filter @mercatus/database exec prisma migrate deploy && node apps/api/dist/main.js"]
