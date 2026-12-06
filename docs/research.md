# Research — first polish slice (post-setup)

**Date:** 2026-12-06  
**Goal:** Rank backlog gaps for the smallest high-impact product fix toward a complete/polished Garage+.

## Candidates (from `docs/backlog.md`)

| Gap | User impact | Code scope | Needs Andi? | Rank |
| --- | --- | --- | --- | --- |
| **Cloud delete sync** | High — deleted cars/fuel/etc. come back after hydrate | Small — extend migrate push | No | **1** |
| Incremental sync API | High long-term (perf/races) | Large rewrite | No | Later |
| Guest / offline entry | Medium UX clarity | Medium (AuthGate redesign) | No | Later |
| Wire/remove `USE_CLOUD_DB` | Low confusion | Tiny code + docs | Env cleanup → Andi if Vercel | Later |
| Document attachments cloud | Medium | Medium + storage design | Paid blob → Andi | Later |
| PWA re-enable | Medium offline story | Config risk (prior hang) | No | Later |
| Auth hardening (code) | Medium | Medium | Email/OAuth → Andi | Later |

## Problem (rank 1) — cloud delete sync

**Today:** Repositories write IndexedDB then call `maybePushLocalToCloud()`, which POSTs a **full dump** to `/api/migrate` with `strategy: "merge"`. Server **upserts** rows only. Local deletes leave Neon orphans. On next login/hydrate (`hydrateIndexedDbFromCloud`), orphans reappear.

**Why not tombstones / per-row DELETE APIs yet:** Larger design (schema or many routes). Standing rules prefer small scoped PRs and additive changes. Full-dump sync already sends the complete local truth for ongoing cloud mode — pruning missing IDs is the natural mirror operation.

**Critical nuance:** Initial conflict **Unește (`merge`)** means *union* (keep cloud-only rows + upsert local). Ongoing sync after hydrate means *local dump is source of truth* — missing IDs are intentional deletes. Therefore prune must be **opt-in**, not tied blindly to `strategy: "merge"`.

## Recommended approach

1. Add optional `pruneMissing: boolean` (default `false`) on migrate payload.
2. Set `pruneMissing: true` only from `maybePushLocalToCloud()` (post-hydrate cloud mode writes).
3. After upserts, for that user only, `DELETE` domain rows whose ids are not in the payload (FK-safe order). Never touch other users’ rows.
4. Leave AuthGate one-time strategies (`merge` / `cloud` / `local`) with `pruneMissing` unset/false so Unește does not wipe cloud-only data.
5. Unit-test pure ID-diff helpers; no live Neon required in CI.

## Out of scope for this slice

- Replacing full-dump with incremental CRUD
- Schema migrations / paid storage
- Vercel env changes
- Guest mode / PWA

## Open questions (non-blocking)

- Should conflict strategy `local` eventually prune cloud-only rows? UI copy today says overwrite fields, not “replace dataset” — keep prune off for now.
- document_files hydrate completeness remains a separate MVP gap.
