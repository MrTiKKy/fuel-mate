# Research — polish slices

## Slice 1 — Cloud delete sync (shipped #2)

**Date:** 2026-12-06  
See git history / ADR 0002. Ranked #1; shipped `pruneMissing` on ongoing push.

---

## Slice 2 — Sync reliability (failure UX + chatter) — current

**Date:** 2026-12-06  
**Roadmap item:** Sync reliability / incremental API

### Sub-options

| Option | Impact | Scope | Rank |
| --- | --- | --- | --- |
| **Visible push failure + Retry** | High — silent `console.error` today hides sync loss | Small | **1a** |
| **Debounce / coalesce dumps** | Medium — fewer full POSTs on rapid edits | Small | **1b** |
| Incremental per-entity CRUD API | High long-term | Large rewrite | Later |
| Offline queue with durable outbox | High | Medium–large | Later |

### Problem

`maybePushLocalToCloud()` fires a full dump on every repository write. Failures only `console.error`. Users see local success toasts while Neon can diverge (including after pruneMissing — a failed push leaves cloud stale). Rapid FAB/form saves stampede the migrate endpoint.

### Recommendation (this PR)

Ship **1a + 1b** together as one scoped change:

1. Debounce scheduled pushes (~800ms) so bursts collapse to one dump.
2. Keep the serial promise queue after debounce for ordering.
3. On HTTP/network failure: Sonner error toast with **Retry** (reuses existing toast stack).
4. If `navigator.onLine === false`, skip fetch and toast once (avoid hammering).

**Defer:** incremental CRUD API, durable offline outbox, transactional upsert+prune.

### Needs Andi

None for this slice. Live Neon verification of push/retry remains optional Needs Andi later.
