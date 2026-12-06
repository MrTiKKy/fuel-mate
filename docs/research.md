# Research — polish slices

## Slice 1–4 (shipped)

1. Cloud delete sync — ADR 0002 · [#2](https://github.com/MrTiKKy/fuel-mate/pull/2)  
2. Push reliability — ADR 0003 · [#3](https://github.com/MrTiKKy/fuel-mate/pull/3)  
3. Guest local entry — ADR 0004 · [#4](https://github.com/MrTiKKy/fuel-mate/pull/4)

---

## Slice 5 — PWA re-enable (Node 20) — current

**Date:** 2026-12-06  
**Problem:** `@ducanh2912/next-pwa` was commented out after Node 24 config-load hangs. Manifest + `/offline` remain; users cannot install / get SW caching in production.

### Options

| Option | Impact | Scope | Rank |
| --- | --- | --- | --- |
| **Re-enable existing next-pwa; disable in `development`** | High for install/offline shell | Small | **1** |
| Migrate to Serwist now | Cleaner long-term | Medium rewrite | Later |
| Skip PWA; docs-only | Low | Tiny | Rejected |

### Recommendation

Ship ADR 0005: wrap config with `withPWAInit`, disable only in development, fallback document `/offline`. Verify `next build` on Node 20/22 emits SW. Also fix ADR 0004 follow-up: restore `data-mode=cloud` when an already-migrated user hydrates after guest.
