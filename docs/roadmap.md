# Roadmap — Garage+ / Car Companion

Living plan. The team updates this as Research lands and work ships. Merge gate: **CI + Reviewer** (Andi standing instructions).

## Goals

- Ship a complete, polished car companion: fuel, multi-car, service, documents, calculators, insights — reliable cloud sync after login.
- Keep offline-friendly IndexedDB UX while Neon remains the cloud source of truth for authenticated users.
- Safe iteration: additive changes only; no destructive live DB work; no paid/hosting/env actions without Andi.

## Next

1. **Docs/code cleanup** — remove unused `USE_CLOUD_DB` (ADR 0006; optional Vercel key delete → Needs Andi).  
   Status: in progress (this PR).
2. **Incremental sync API** — replace full-dump transport when ready (larger follow-up).
3. **Durable offline outbox** — survive reload while offline.

## Done

- **PWA re-enable (Node 20)** — ADR 0005 ([#5](https://github.com/MrTiKKy/fuel-mate/pull/5), SHA `f33ec59`).
- **Guest / offline entry** — ADR 0004 ([#4](https://github.com/MrTiKKy/fuel-mate/pull/4), SHA `f9811f9`).
- **Cloud push reliability** — ADR 0003 ([#3](https://github.com/MrTiKKy/fuel-mate/pull/3), SHA `b3caf61`).
- **Cloud delete sync (`pruneMissing`)** — ADR 0002 ([#2](https://github.com/MrTiKKy/fuel-mate/pull/2), SHA `346e2e5`).
- **Agent-team setup** — docs + Vitest/Playwright CI ([#1](https://github.com/MrTiKKy/fuel-mate/pull/1), SHA `2169ff0`).
