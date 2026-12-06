# AGENTS.md — Garage+ / Car Companion

Guidance for humans and coding agents working in this repository (`fuel-mate`, also called **garage +** / **tripbuddy**).

## What this app is

**Garage+ (Car Companion)** is a premium, mobile-feel vehicle companion:

- Multi-car garage
- Fuel logging and stats
- Trip / fuel / ownership calculators
- Service reminders
- Documents (insurance, ITP, etc.)
- Insights dashboard

Product positioning: offline-friendly UI with **IndexedDB** as the interactive cache, plus optional **Neon Postgres** cloud sync after Auth.js login. Hosted target: **Vercel**.

Owner: **Andi Georgian**. Product direction toward a complete/polished app is owned by the agent team (see `docs/roadmap.md`), within Andi’s standing constraints below.

## Andi standing instructions (effective 2026-12-06)

1. **Full development autonomy.** Agents may push branches, open PRs, and **merge into `main` when CI is green and a separate Reviewer thread has approved the PR**.
2. **Team owns product direction** to make the app complete and polished, informed by Research. Keep **`docs/roadmap.md`** visible (Goals / Next / Done) and update it as work progresses. After the agent-team setup PR merges, continue the roadmap autonomously.
3. **Development only — never do these without Andi:**
   - Paid services, plans, subscriptions, or add-ons
   - New domains
   - Vercel / hosting settings changes
   - Env vars / secrets changes
   - Creating or managing external accounts  
   If work needs any of the above, add a **`needs Andi`** item in `docs/backlog.md` and continue other work.
4. **Data safety.** Never delete user data or run destructive live DB migrations. Prefer additive, reversible schema/data changes.

Stage handoffs (Research → Architect → Developer → QA → Reviewer) still run in order for quality, but **Andi does not need to approve each stage**. The merge gate is **CI + Reviewer approval**.

## Stack (as used today)

| Layer | Choice |
| --- | --- |
| App | Next.js 15 (App Router) · React 19 · TypeScript |
| UI | Tailwind CSS 4 · shadcn/ui (Radix) · Framer Motion · Recharts |
| Local data | IndexedDB via `idb` (`src/lib/db/index.ts`, DB name `car-companion`) |
| Cloud data | Neon Postgres via `@neondatabase/serverless` (`src/lib/db/neon.ts`) |
| Schema docs | `prisma/schema.prisma` (reference only — runtime does **not** use Prisma Client) |
| Auth | Auth.js / NextAuth v5 · Credentials (email/password, bcrypt) · JWT sessions |
| Deploy | Vercel (env vars in project settings — **Andi only**) |
| PWA | `@ducanh2912/next-pwa` — production builds only (disabled in `next dev`; ADR 0005) |

Node: **20 LTS** (see `.nvmrc`). Engines: `>=20 <23`.

## How to run, test, and build

```bash
nvm use          # Node 20
npm install
cp .env.example .env.local   # fill DATABASE_URL, AUTH_SECRET, AUTH_URL (local only)
npm run dev                  # http://127.0.0.1:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Local Next.js server |
| `npm run build` / `npm start` | Production build + serve |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run format` / `format:check` | Prettier |
| `npm run test` | Unit tests (Vitest) |
| `npm run test:e2e` | E2E smoke (Playwright) |
| `npm run test:ci` | Unit + e2e for CI |

Do not keep the project on iCloud Desktop — Next file watching can hang. Prefer a normal local folder.

## Folder structure

```
src/
  app/                 # Next.js routes + API (`/api/auth`, `/api/migrate`, `/api/me/snapshot`, `/api/db/health`)
  components/          # layout, providers (AuthGate), shared UI, shadcn primitives
  features/            # domain modules (cars, fuel, service, documents, calculators, …)
  lib/                 # db, cloud sync, migrate, validations, utils
  hooks/ · types/
prisma/schema.prisma   # Neon table reference (not applied by CI)
docs/                  # architecture, backlog, roadmap, research, ADRs
```

Conventions:

- Feature code lives under `src/features/<domain>/` (hooks, repository, components).
- Repositories talk to **IndexedDB** first; cloud push is `maybePushLocalToCloud()` after writes when `localStorage['garage-plus:data-mode'] === 'cloud'`.
- Path alias: `@/*` → `src/*`.
- Prefer small, reviewable PRs. Match existing patterns; do not rewrite architecture in drive-by changes.
- Schema/data changes must be **additive and reversible**; never wipe user data.

## Team workflow

Pipeline (quality order; no Andi stage-gate):

1. **Research** → `docs/research.md` (problem, competitors, options) → feeds roadmap
2. **Architect** → `docs/architecture.md` + short ADRs in `docs/adr/`
3. **Developer** → small scoped PRs following architecture; push + open PR
4. **QA** → unit + e2e; file bugs as issues with repro steps
5. **Reviewer** → **separate from Developer**; reviews every PR (architecture, security, tests)

**Merge rule:** CI green **and** Reviewer approval → merge to `main`. Developer must not self-merge without that Reviewer approval.

Keep `docs/roadmap.md` updated (Goals / Next / Done) whenever priorities shift or items ship.

## Role duties

| Role | Owns | Does | Does not |
| --- | --- | --- | --- |
| Research | `docs/research.md`, roadmap input | Evidence, options, open questions | Implementation PRs; paid/external setup |
| Architect | `docs/architecture.md`, `docs/adr/*` | Decisions that match reality + intentional change | Shipping feature code as Architect; destructive migrations |
| Developer | Feature/fix PRs | Small scoped changes; follow architecture & roadmap; merge only after CI + Reviewer | Vercel/env/secrets/domains/paid services; self-merge without Reviewer |
| QA | Tests, bug issues | Unit + e2e; repro steps; regressions | Silent “works on my machine” without evidence |
| Reviewer | PR approval | Architecture, security, tests before merge | Acting as the Developer on the same change |

## Docs map

| Doc | Purpose |
| --- | --- |
| `docs/roadmap.md` | Goals / Next / Done — living product plan |
| `docs/product.md` | Product purpose, users, JTBD, journeys (Research) |
| `docs/features.md` | Per-feature purpose, usage, gaps, ideal fit (Architect) |
| `docs/ui-review.md` | Route UI / fake-data findings |
| `docs/architecture.md` | Current architecture (as built), risks, debt |
| `docs/backlog.md` | Known gaps + **`needs Andi`** items |
| `docs/database.md` | Neon / IndexedDB notes |
| `docs/research.md` | Research handoffs (created by Research role) |
| `docs/adr/` | Architecture Decision Records |
| `README.md` | Quick start, auth, migrate checklist |
