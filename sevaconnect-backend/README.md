  # SevaConnect Backend

NGO–College Community Engagement Program (CEP) collaboration platform — API service.

Built with **NestJS** (TypeScript), **PostgreSQL** via **Prisma ORM 7**, **Redis**, and **JWT** auth. Pairs with the `sevaconnect-frontend` Next.js app in the sibling folder.

---

## Prerequisites

| Tool | Required version | Why |
|---|---|---|
| Node.js | **22+** | pnpm 11 requires Node 22+; earlier Node versions will fail package installs |
| pnpm | 11.x (via Corepack) | package manager |
| Docker Desktop | any recent | runs local Postgres + Redis |

```bash
corepack enable
corepack prepare pnpm@latest --activate
node -v    # confirm 22.x or newer
pnpm -v    # confirm 11.x
```

> If you're stuck on Node < 22 for some reason, pin pnpm to v10 instead: `corepack prepare pnpm@10 --activate`.

---

## First-time setup

```bash
# 1. Install dependencies
pnpm install

# 2. Copy the env template and fill in real values
cp .env.example .env
```

Generate strong secrets for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (use a **different** value for each):
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

```bash
# 3. Start local Postgres + Redis 
docker compose up -d
docker compose ps   # confirm sevaconnect-postgres and sevaconnect-redis are both "running"

# 4. Apply the database schema
npx prisma migrate dev --name init
npx prisma generate

# 5. Run the dev server
pnpm start:dev
```

Then check:
- API: http://localhost:4000
- Swagger docs: http://localhost:4000/api/docs
- Prisma Studio (separate terminal): `npx prisma studio` → http://localhost:5555

---

## Project structure

```
sevaconnect-backend/
├── prisma/
│   ├── schema.prisma       # models — no connection URL here (Prisma 7)
│   └── migrations/
├── prisma.config.ts        # connection URL + migration config (Prisma 7)
├── docker-compose.yml      # local Postgres + Redis
├── .env                    # local secrets — never committed
├── .env.example            # template — safe to commit
└── src/
    ├── main.ts              # bootstrap: dotenv, helmet, CORS, validation, Swagger
    ├── app.module.ts         # imports every feature module below
    ├── prisma/               # PrismaService (NestJS wrapper, not Prisma's own folder)
    ├── auth/                 # JWT strategy, guards, login/register logic
    ├── ngo/
    ├── college/
    ├── problem-statement/
    ├── application/
    ├── chat/                 # WebSocket gateway
    ├── notification/
    ├── audit-log/
    ├── storage/              # Cloudinary (images) + R2/S3 (documents)
    └── public/
        └── contact.controller.ts   # consumed by the frontend's About page form
```

---

## Common commands

```bash
pnpm start:dev        # dev server, watch mode
pnpm build             # production build
pnpm start:prod        # run the built app

pnpm test              # unit tests
pnpm test:e2e          # e2e tests — requires a separate test database, see below

npx prisma studio       # visual DB browser
npx prisma migrate dev  # create + apply a new migration
npx prisma generate     # regenerate the Prisma client after a schema change
```

### Running e2e tests without touching dev data

```bash
docker exec -it sevaconnect-postgres psql -U sevaconnect -d sevaconnect \
  -c "CREATE DATABASE sevaconnect_test;"

DATABASE_URL="postgresql://sevaconnect:sevaconnect_dev@localhost:5433/sevaconnect_test?schema=public" \
  npx prisma migrate deploy

pnpm test:e2e
```
`test/setup-env.ts` (wired via `test/jest-e2e.json`'s `setupFiles`) points e2e runs at `sevaconnect_test` instead of your dev database.

---

## Known version-specific gotchas

These aren't obvious from the NestJS/Prisma docs alone — worth knowing before you hit them fresh on another machine:

1. **pnpm 11 requires Node 22+.** If installs silently fail, check `node -v` first.
2. **Prisma 7 removed `datasource.url` from `schema.prisma`.** The connection string lives in `prisma.config.ts` now, and `PrismaClient` must be constructed with a driver adapter (`@prisma/adapter-pg`) — a bare `new PrismaClient()` throws `PrismaClientInitializationError`. See `src/prisma/prisma.service.ts`.
3. **NestJS doesn't auto-load `.env`.** `import 'dotenv/config';` must be the first line of `src/main.ts`, or anything reading `process.env.*` in a provider constructor (like `JwtStrategy`) will see `undefined`.
4. **`@Global()` modules still need to be imported once.** `PrismaModule` is marked `@Global()`, but it only becomes available app-wide after it's added to `AppModule`'s `imports` array — it's not automatic just because of the decorator.
5. **`expiresIn` in `@nestjs/jwt`'s sign options expects `number | StringValue`, not a plain string.** Convert env values like `"15m"` using the `ms` package (`ms('15m') / 1000` → seconds) rather than passing the raw string through.

---

## Environment variables reference

See `.env.example` for the full list. Notable ones:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string, read by `prisma.config.ts` and `PrismaService` |
| `REDIS_URL` | Redis connection, used by BullMQ queues and the chat Socket.io adapter |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Must be long, random, and different from each other |
| `CLOUDINARY_*` | Public-facing images (NGO photos, Problem Statement covers, gallery) |
| `STORAGE_*` | Cloudflare R2 / S3 — verification documents only, kept private with signed URLs |

---

## Storage: what goes where

- **Cloudinary** → public marketing/content images.
- **R2 / S3** → NGO/College verification documents (Registration Certificates, Trust Deeds, PAN, Authorization Letters). Private by default, served via short-lived signed URLs, never public.

Before accepting real documents in production: wire virus/malware scanning into `StorageService.uploadDocument()` before the upload call — currently a `TODO` in `src/storage/storage.service.ts`, intentionally not implemented yet.

---

## Connecting the frontend

In `sevaconnect-frontend/.env.local`:
```bash
NEXT_PUBLIC_API_URL=http://localhost:4000
```

The frontend's About page contact form calls `POST /public/contact` — see `src/public/contact.controller.ts` for the corresponding handler.
