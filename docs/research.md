# Research — polish slices

## Slice 1–4 (shipped)

1. Cloud delete sync — ADR 0002 · [#2](https://github.com/MrTiKKy/fuel-mate/pull/2)  
2. Push reliability — ADR 0003 · [#3](https://github.com/MrTiKKy/fuel-mate/pull/3)  
3. Guest local entry — ADR 0004 · [#4](https://github.com/MrTiKKy/fuel-mate/pull/4)

---

## Slice 5 — PWA re-enable (Node 20) — shipped

ADR 0005 · [#5](https://github.com/MrTiKKy/fuel-mate/pull/5)

---

## Slice 6 — Remove unused `USE_CLOUD_DB` — current

**Date:** 2026-12-06  
**Problem:** `USE_CLOUD_DB` appears in `.env.example` / README but no runtime code reads it. Guest-local + `data-mode` already gate device-only vs cloud (ADR 0004).

### Options

| Option | Impact | Scope | Rank |
| --- | --- | --- | --- |
| **Remove from docs/example env; keep guest/`data-mode`** | Clears dead weight; no behavior change | Tiny | **1** |
| Wire flag into AuthGate / push | Duplicate control plane; risks confusion | Small–medium | Rejected |
| Leave documented but unused | Continues misleading setup | None | Rejected |

### Recommendation

Ship ADR 0006: delete the flag from docs only. Do not touch Vercel env; park optional leftover-key delete under Needs Andi.
