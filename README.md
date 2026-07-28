# Mercatus

An AI-powered talent marketplace — companies post roles, workers apply and
get matched, with a full application/interview pipeline. Built as a
production-style project to practice real backend architecture (auth,
role-based access, Postgres + Prisma, Dockerized infra) rather than a
toy CRUD app.

Three roles: Worker, Recruiter, Admin.

## Status

Actively being built in daily checkpoints. Currently done:

- [x] Repo scaffold, Docker Compose, Prisma schema
- [x] Auth (signup/login/JWT)
- [ ] Profiles
- [ ] Jobs
- [ ] Applications
- [ ] Dashboards
- [ ] Admin panel

## Stack

- **Web**: Next.js 15, TypeScript, TailwindCSS, shadcn/ui, React Query, React Hook Form + Zod, Axios
- **API**: NestJS, TypeScript, Prisma ORM, PostgreSQL, Redis, JWT + Passport
- **Infra**: Docker Compose, Nginx (added when a checkpoint needs it), Swagger, Pino

## Repo layout

```
apps/
  web/                 Next.js frontend
  api/                 NestJS backend (one feature folder per module)
packages/
  database/            Prisma schema + migrations, re-exports PrismaClient
  shared-types/        Enums/DTOs shared between web and api
docker-compose.yml
```

Each backend feature module (`auth`, `users`, `profiles`, `jobs`, `applications`)
follows controller -> service -> repository -> DTOs. Feature modules are added
incrementally — empty folders currently just reserve the structure.

## Running locally

### 1. First-time setup

```
cp .env.example .env
pnpm install
```

Edit `.env` if you want different local credentials. The committed defaults
are fine for local development.

### 2. Bring the full stack up with Docker

```
docker compose up --build
```

This starts, in order:

1. `postgres` (with a healthcheck gate)
2. `redis` (with a healthcheck gate)
3. `api` - waits for postgres and redis to be healthy, runs `prisma migrate
   deploy` against the database, then starts the NestJS server
4. `web` - waits for `api`, then starts the Next.js server

Once it's up:

- Web: http://localhost:3000
- API health check: http://localhost:4000/health
- Swagger docs: http://localhost:4000/api/docs

### 3. Everyday development (without rebuilding containers)

If you'd rather run the apps directly on your machine against dockerized
Postgres/Redis:

```
docker compose up postgres redis
pnpm db:migrate          # applies/creates migrations against your local DATABASE_URL
pnpm dev:api              # NestJS with hot reload on :4000
pnpm dev:web               # Next.js with hot reload on :3000
```

For this mode, point `DATABASE_URL` in `.env` at `localhost` instead of the
`postgres` service name (Docker's internal DNS only resolves inside the
Compose network).

## Database

Schema lives in `packages/database/prisma/schema.prisma`. Useful commands
from the repo root:

```
pnpm db:generate          # regenerate the Prisma client
pnpm db:migrate           # create + apply a migration in dev
pnpm db:migrate:deploy    # apply existing migrations (what the api container runs)
pnpm db:studio            # open Prisma Studio
```

## Notes on ports

Postgres is mapped to host port **5433**, not the default 5432. This avoids
clashing with a locally-installed Postgres service, which several dev
machines already have running on 5432. The `api` container always talks to
Postgres over the internal Docker network (`postgres:5432`), so this only
matters if you connect from the host (`psql`, GUI clients, `prisma migrate
dev` run outside Docker).

## Notes for Windows hosts

`next build` with `output: "standalone"` creates symlinks while tracing
dependency files. On Windows, this can fail with `EPERM: operation not
permitted, symlink` unless Developer Mode is enabled or the shell is
elevated. This only affects running `next build` directly on a Windows host;
the Docker build runs inside a Linux container and is unaffected. For local
web development on Windows, use `pnpm dev:web` instead.
