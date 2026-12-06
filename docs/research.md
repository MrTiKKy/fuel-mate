# Research — polish slices

## Slice 1 — Cloud delete sync (shipped #2)

ADR 0002 · `pruneMissing` on ongoing push.

## Slice 2 — Sync reliability (shipped #3)

ADR 0003 · debounce + failure toast + offline skip.

---

## Slice 3 — Guest / offline entry clarity — current

**Date:** 2026-12-06  
**Problem:** AuthGate blocked the entire shell behind credentials, while README/About claimed offline-first / device-only data. Users (and CI without Neon) could not use IndexedDB features without an account that needs `DATABASE_URL`.

### Options

| Option | Impact | Scope | Rank |
| --- | --- | --- | --- |
| **Guest “continue on device”** | High — restores local-first entry; matches IndexedDB architecture | Small | **1** |
| Docs-only rewrite (account always required) | Low — honest docs, worse product | Tiny | Rejected |
| Full guest + multi-device without auth | High risk | Large | Out of scope |

### Recommendation

Ship opt-in **Continuă pe dispozitiv** (ADR 0004): local `guest-local` flag + `data-mode=local`; Settings CTA to return to AuthGate for cloud. No env/Vercel changes.
