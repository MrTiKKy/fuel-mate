# Roadmap — Garage+ / Car Companion

Living plan. The team updates this as Research lands and work ships. Merge gate: **CI + Reviewer** (Andi standing instructions).

## Goals

- Ship a complete, polished car companion: fuel, multi-car, service, documents, calculators, insights — reliable cloud sync after login.
- Keep offline-friendly IndexedDB UX while Neon remains the cloud source of truth for authenticated users.
- Safe iteration: additive changes only; no destructive live DB work; no paid/hosting/env actions without Andi.

## Next

1. **Finish in-flight UI polish merges only** — no **new** UI slices until product docs land (Andi direction 2026-12-06). Remaining polish already opened/queued may complete under CI + Reviewer; inventory still in [`docs/ui-review.md`](./ui-review.md).
2. **Product review docs**
   1. [`docs/product.md`](./product.md) — purpose, users, problem, JTBD, main journeys (Research).
   2. [`docs/features.md`](./features.md) — every feature: purpose, need, real use, current state, gaps / bugs / fake data (Research + Architect).
3. **Feature-fit sequencing** — from product + features, update this roadmap and [`docs/backlog.md`](./backlog.md), then implement **small feature-fit PRs** (CI + separate Reviewer). Prefer honesty (real data, settings-aware units/currency, clear empty/locked states) over new surface area.
4. **Incremental sync API** — deferred until after product review / early feature-fit progress (Andi direction).
5. **Durable offline outbox** — survive reload while offline.

## Done

- **UI polish tranche (partial)** — review doc + multiple small PRs (cars stats, Settings About, stats PDF, units/formatters, More icon, filter a11y, AuthGate EN, stats custom range/pie, etc.). See GitHub merges on `main` and ticks in [`docs/ui-review.md`](./ui-review.md).
- **Remove unused `USE_CLOUD_DB`** — ADR 0006 ([#6](https://github.com/MrTiKKy/fuel-mate/pull/6), SHA `3701a51`).
- **PWA re-enable (Node 20)** — ADR 0005 ([#5](https://github.com/MrTiKKy/fuel-mate/pull/5), SHA `f33ec59`).
- **Guest / offline entry** — ADR 0004 ([#4](https://github.com/MrTiKKy/fuel-mate/pull/4), SHA `f9811f9`).
- **Cloud push reliability** — ADR 0003 ([#3](https://github.com/MrTiKKy/fuel-mate/pull/3), SHA `b3caf61`).
- **Cloud delete sync (`pruneMissing`)** — ADR 0002 ([#2](https://github.com/MrTiKKy/fuel-mate/pull/2), SHA `346e2e5`).
- **Agent-team setup** — docs + Vitest/Playwright CI ([#1](https://github.com/MrTiKKy/fuel-mate/pull/1), SHA `2169ff0`).
