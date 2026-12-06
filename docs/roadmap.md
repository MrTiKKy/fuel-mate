# Roadmap — Garage+ / Car Companion

Living plan. The team updates this as Research lands and work ships. Merge gate: **CI + Reviewer** (Andi standing instructions).

## Goals

- Ship a complete, polished car companion: fuel, multi-car, service, documents, calculators, insights — reliable cloud sync after login.
- Keep offline-friendly IndexedDB UX while Neon remains the cloud source of truth for authenticated users.
- Safe iteration: additive changes only; no destructive live DB work; no paid/hosting/env actions without Andi.

## Next

1. **Guest / offline entry clarity** — ADR 0004; Continuă pe dispozitiv without account; Settings sign-in CTA.  
   Status: in progress (this PR).
2. **PWA re-enable (Node 20)** — careful config restore.
3. **Docs/code cleanup** — wire or remove unused `USE_CLOUD_DB` (Vercel env still Needs Andi).
4. **Incremental sync API** — replace full-dump transport when ready (larger follow-up).
5. **Durable offline outbox** — survive reload while offline.

## Done

- **Cloud push reliability** — ADR 0003 ([#3](https://github.com/MrTiKKy/fuel-mate/pull/3), SHA `b3caf61`).
- **Cloud delete sync (`pruneMissing`)** — ADR 0002 ([#2](https://github.com/MrTiKKy/fuel-mate/pull/2), SHA `346e2e5`).
- **Agent-team setup** — docs + Vitest/Playwright CI ([#1](https://github.com/MrTiKKy/fuel-mate/pull/1), SHA `2169ff0`).
