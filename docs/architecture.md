# Architecture — Garage+ (as built today)

This document describes the **current** system. It is not a target-state design. Last reviewed against the `fuel-mate` codebase for the agent-team setup.

## High-level shape

```
Browser (Next.js client)
  ├─ AuthGate + Auth.js session (JWT)
  ├─ Feature UI → repositories → IndexedDB (idb, DB "car-companion")
  └─ Cloud helpers
        ├─ hydrate from GET /api/me/snapshot
        └─ push via POST /api/migrate (full local dump, upsert)

Vercel (Next.js server)
  ├─ Auth.js Credentials → Neon `users` (bcrypt password_hash)
  └─ Neon SQL via @neondatabase/serverless (DATABASE_URL)
```

The interactive app is **IndexedDB-first**. After login and successful migration, Neon is treated as cloud source of truth for that user; the UI still reads/writes IndexedDB and pushes dumps when `garage-plus:data-mode` is `cloud`.

## Frontend

- **Next.js 15 App Router** under `src/app/` (dashboard, cars, fuel, service, documents, calculators, statistics, insights, settings, auth, offline).
- **Root layout** wraps the tree with Theme → Auth session → **AuthGate** → settings → `AppShell`. Unauthenticated users see login/signup, or may choose **Continue on this device** (guest-local IndexedDB only, ADR 0004). Cloud hydrate/migrate still requires Auth.js.
- **Feature modules** in `src/features/*` own hooks, repositories, and page clients. Shared chrome and shadcn primitives live in `src/components/`.
- Branding constants: `APP_NAME = "Garage+"` in `src/lib/constants/navigation.ts`. Package name: `garage-plus`.

## Local data (IndexedDB)

- Entry: `src/lib/db/index.ts`.
- DB name **`car-companion`** (legacy name kept for existing installs), version **4**.
- Object stores: `cars`, `fuelEntries`, `serviceRecords`, `documents`, `documentFiles`, `savedCalculations`, `settings`.
- Settings defaults include currency RON, km + L volume, `consumptionUnit: "l_100km"`, dark theme, teal accent.
- Export/import/backup flows exist under `src/features/settings/services/`.

## Cloud data (Neon)

- Runtime client: `src/lib/db/neon.ts` (`getSql()`). Requires `DATABASE_URL`.
- Tables (documented in `prisma/schema.prisma` and `docs/database.md`): `users`, `cars`, `fuel_entries`, `service_records`, `documents`, `document_files`, `saved_calculations`, `user_settings`.
- **Prisma is documentation / future client only.** Live schema was managed in the Neon SQL editor. Do not run destructive `prisma migrate` against production without review.
- Domain reads for snapshots: `src/lib/cloud/user-data.ts` (always filtered by `user_id`).
- Health: `GET /api/db/health` pings Neon.

## Auth

- **Auth.js (NextAuth v5)** in `src/auth.ts` — Credentials provider only (no OAuth/Clerk).
- Signup creates a row in `users` with bcrypt `password_hash`; login verifies hash.
- Session strategy: **JWT**. `session.user.id` === `users.id` and is used as `user_id` on all cloud rows.
- Route handlers: `src/app/api/auth/[...nextauth]/route.ts`.
- Custom sign-in page: `/auth` (also inlined by AuthGate).
- `requireUserId()` guards migrate and snapshot APIs (401 if missing).
- Env: `AUTH_SECRET`, `AUTH_URL` (see `.env.example`). `trustHost: true` for Vercel.

## Sync / migration model

1. On authenticated session, AuthGate checks `localStorage['garage-plus:migration-completed:<userId>']`.
2. If not completed: compare local IndexedDB counts vs `GET /api/migrate` summary.
   - Local empty → mark complete, hydrate from cloud.
   - Cloud empty + local data → auto `merge` migrate.
   - Both non-empty → conflict UI (`merge` / `cloud` / `local`).
3. Migrate implementation: `src/lib/migrate/run-migration.ts` — per-row upserts keyed by id + `user_id` strategies.
4. After success: `garage-plus:data-mode = cloud`, then hydrate IndexedDB from snapshot.
5. Ongoing writes: repositories call `maybePushLocalToCloud()` which schedules a **debounced** POST of the entire local dump with strategy `merge` and **`pruneMissing: true`** (`src/lib/cloud/push-local.ts`, ADR 0002 + 0003). Serial queue after debounce; failures show a Sonner toast with **Retry** (not console-only). Prune deletes this user’s Neon rows whose ids are absent from the dump. One-time AuthGate migrate calls leave `pruneMissing` false so Merge stays a union.

There is **no** incremental row API yet; cloud deletes for ongoing sync are handled via dump + prune, not per-entity DELETE routes.

## API surface (today)

| Route | Auth | Role |
| --- | --- | --- |
| `POST/GET /api/auth/[...nextauth]` | — | Auth.js |
| `GET/POST /api/migrate` | required | Cloud summary / IDB dump → Neon |
| `GET /api/me/snapshot` | required | Full user dataset |
| `GET /api/db/health` | — | Neon ping |

## Deployment

- Intended host: **Vercel** (Next.js defaults; no `vercel.json` in repo).
- Required project env (see backlog): `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`. Local-only vs cloud is guest/`data-mode` (ADR 0004), not an env flag — `USE_CLOUD_DB` removed (ADR 0006).
- PWA: `withPWAInit` in `next.config.ts` — off in `next dev`, on for `next build` / production (Node 20; avoid Node 24). Fallback document `/offline`. Same-origin `GET /api/*` is **NetworkOnly** (not default NetworkFirst) so session/snapshot/migrate/health are never stale-cached.

## Risks and tech debt (observed)

1. **~~Deletes do not remove Neon rows~~ (addressed in ADR 0002).** Ongoing sync sends `pruneMissing: true`. Residual risk: failed/queued push, or prune bugs on document_files scoping — still verify in QA.
2. **~~`USE_CLOUD_DB` unused~~ (ADR 0006).** Removed from docs/example env; leftover Vercel key (if any) is optional Andi cleanup.
3. **Full-dump sync** remains the transport (debounced, still chatty vs incremental CRUD). Upsert+prune is not one DB transaction; can race with hydrate. Durable offline outbox not built yet.
4. **Document file blobs:** schema supports Neon bytes / `storage_key`, but hydrate comments note MVP gaps; large attachments via migrate JSON/base64 are fragile.
5. **Prisma vs hand-written SQL** drift risk; schema changes need dual care.
6. **~~PWA disabled~~ (ADR 0005).** Production SW generation restored; still verify install/update UX on devices.
7. **Credentials auth** with no email verification, rate limiting, or account recovery flows.
8. **Health endpoint is unauthenticated** — fine for smoke checks, but exposes DB connectivity status.
9. **~~AuthGate blocks the whole app~~ (ADR 0004).** Guest-local entry works without Neon. Cloud sync still needs env/account (Needs Andi for production Vercel vars).
10. **No automated tests existed** prior to agent-team setup (added minimal Vitest + Playwright + CI separately).

## Intentional non-goals of this document

- Does not propose a new sync protocol, ORM migration, or auth provider switch by itself — those belong in Research → Architect → ADR when the roadmap picks them up.
- Does not authorize Vercel/env/secrets/domain/paid changes (see Andi standing instructions in `AGENTS.md` and `docs/backlog.md` → Needs Andi).
- Schema/data changes must stay additive and reversible; never delete user data or run destructive live migrations.
