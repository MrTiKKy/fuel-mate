# ADR 0003 — Debounced cloud push + failure toast

- **Status:** Accepted
- **Date:** 2026-12-06
- **Context:** After ADR 0002, ongoing sync still logs failures only to the console and POSTs a full dump on every local write. Users can believe data is saved while Neon diverges. Incremental APIs are out of scope for this slice (`docs/research.md` slice 2).

## Decision

1. **Debounce** `maybePushLocalToCloud` (~800ms) so rapid writes coalesce into one dump; retain the serial promise queue for ordered execution.
2. **Surface failures** with Sonner error toast + **Retry** action; skip fetch when `navigator.onLine` is false and toast instead.
3. Do **not** introduce per-entity sync APIs or a durable outbox in this change.

## Consequences

- Fewer migrate POSTs under bursty editing; clearer recovery path when push fails.
- Debounce delays cloud catch-up by <1s after the last local write (acceptable for this app).
- Offline / failed pushes still leave cloud stale until Retry or a later successful write — durable outbox remains a later roadmap item.
