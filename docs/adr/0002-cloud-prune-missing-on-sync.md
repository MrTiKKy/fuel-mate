# ADR 0002 — Prune Neon rows missing from ongoing local sync dumps

- **Status:** Accepted
- **Date:** 2026-12-06
- **Context:** After local deletes, `maybePushLocalToCloud()` upserts the remaining IndexedDB dump but never removes Neon rows. Hydrate then resurrects deleted entities. Initial AuthGate `merge` (Unește) must remain a union, so prune cannot ride on `strategy` alone. See `docs/research.md`.

## Decision

1. Extend migrate payload with optional **`pruneMissing`** (default `false`).
2. When `pruneMissing === true`, after upserts, delete **this user’s** rows in Neon whose ids are absent from the dump (cars, fuel_entries, service_records, documents, document_files scoped via user’s documents, saved_calculations), in FK-safe order.
3. `maybePushLocalToCloud()` sends `pruneMissing: true`. One-time AuthGate migrate strategies leave it false.
4. No new tables, tombstones, or Vercel/env changes. Additive API field only.

## Consequences

- Cloud mode local deletes stay deleted across hydrate/relogin (for successfully pushed syncs).
- Empty dump + pruneMissing would clear that user’s domain rows — acceptable only because push runs after AuthGate hydrate when local mirrors cloud; still user-scoped.
- Full-dump sync remains chatty; incremental APIs stay a later roadmap item.
- CI covers ID-diff / prune planning with unit tests; live Neon prune remains Needs Andi for integration jobs.
