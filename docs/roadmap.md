# Roadmap — Garage+ / Car Companion

Living plan. The team updates this as Research lands and work ships. Merge gate: **CI + Reviewer** (Andi standing instructions).

## Goals

- Ship a complete, polished car companion: fuel, multi-car, service, documents, calculators, insights — reliable cloud sync after login.
- Keep offline-friendly IndexedDB UX while Neon remains the cloud source of truth for authenticated users.
- Safe iteration: additive changes only; no destructive live DB work; no paid/hosting/env actions without Andi.
- Every feature has purpose docs in [`docs/features.md`](./features.md); product direction in [`docs/product.md`](./product.md) (Research — re-check features JTBD after both land).

## Next

1. **Research JTBD pass** — re-align [`docs/features.md`](./features.md) wording against [`docs/product.md`](./product.md) now that both are on `main` (#23, #24).  
   Andi direction: finish/merge in-flight UI polish only; **no new UI slices** until product docs land (gate met — continue honesty leftovers + open polish PRs).
2. **Trust / honesty leftovers** (from features + ui-review; small PRs):  
   1. ~~Surface load `error` + retry (Dashboard, Statistics, Fuel, Service, Documents, Cars)~~ — **done** (#25)  
   2. Clarify Stats highlights vs `/insights` — “No station” / history show-more **done** (#16)  
   3. ~~Units/currency leftovers after #11~~ — Cars/Fuel/Dashboard/Insights/Service display via `useFormatters` (this PR); calculator input suffixes still metric follow-up  
   4. Finish open polish PRs without expanding scope  
   5. Calculators prefill / validation / Duplicate naming / Lucide hub tip (if still open)  
   6. Insights unlock progress + CTAs + deep links (if still open)  
   7. Keyboard/`Link` list cards; Service filtered-empty; Settings notification honesty  
   8. Shell a11y (zoom, decorative icons)
3. **Feature-fit sequencing** — continue small PRs from [`docs/features.md`](./features.md) / [`docs/product.md`](./product.md) (CI + separate Reviewer). Prefer honesty over new surface area.
4. **Document attachments design** — Architect ADR; prefer free/in-repo; paid blob → Needs Andi.
5. **Durable offline outbox** — survive reload while offline.
6. **Incremental sync API** — deferred until UI trust / product docs progress (Andi direction).

## Done

- **Units/currency leftovers** — Cars/Fuel/Dashboard/Insights/Service + cost-rate labels via `useFormatters` (this PR; builds on #11). Calculator input unit conversion still open.
- **Surface load errors + retry** — shared `LoadErrorState` on Dashboard, Statistics, Fuel, Service, Documents, Cars list pages ([#25](https://github.com/MrTiKKy/fuel-mate/pull/25)).
- **Features purpose audit** — [`docs/features.md`](./features.md) ([#24](https://github.com/MrTiKKy/fuel-mate/pull/24), SHA `5e3099c`).
- **Product definition** — [`docs/product.md`](./product.md) ([#23](https://github.com/MrTiKKy/fuel-mate/pull/23), SHA `370fa5b`).
- **Statistics honesty** — load error + Retry; map `fuelStation`; history show-more ([#16](https://github.com/MrTiKKy/fuel-mate/pull/16)).
- **Statistics filters / cost pie clarity** — [#19](https://github.com/MrTiKKy/fuel-mate/pull/19).
- **Settings-aware formatters (currency/units pass)** — [#11](https://github.com/MrTiKKy/fuel-mate/pull/11).
- **AuthGate English** — [#14](https://github.com/MrTiKKy/fuel-mate/pull/14).
- **More nav icon / filter a11y** — [#12](https://github.com/MrTiKKy/fuel-mate/pull/12), [#13](https://github.com/MrTiKKy/fuel-mate/pull/13).
- **Cars detail — real stats from fuel log** (Placeholder zeros removed).
- **Settings About honesty** — real GitHub URL; fake Website/Privacy removed; teal-only accents.
- **Statistics PDF stub removed** — CSV/JSON export only.
- **APP_NAME / APP_VERSION single source** — [#22](https://github.com/MrTiKKy/fuel-mate/pull/22).
- **UI review inventory** — [`docs/ui-review.md`](./ui-review.md).
- **Remove unused `USE_CLOUD_DB`** — ADR 0006 ([#6](https://github.com/MrTiKKy/fuel-mate/pull/6), SHA `3701a51`).
- **PWA re-enable (Node 20)** — ADR 0005 ([#5](https://github.com/MrTiKKy/fuel-mate/pull/5), SHA `f33ec59`).
- **Guest / offline entry** — ADR 0004 ([#4](https://github.com/MrTiKKy/fuel-mate/pull/4), SHA `f9811f9`).
- **Cloud push reliability** — ADR 0003 ([#3](https://github.com/MrTiKKy/fuel-mate/pull/3), SHA `b3caf61`).
- **Cloud delete sync (`pruneMissing`)** — ADR 0002 ([#2](https://github.com/MrTiKKy/fuel-mate/pull/2), SHA `346e2e5`).
- **Agent-team setup** — docs + Vitest/Playwright CI ([#1](https://github.com/MrTiKKy/fuel-mate/pull/1), SHA `2169ff0`).
