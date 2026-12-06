# Roadmap — Garage+ / Car Companion

Living plan. The team updates this as Research lands and work ships. Merge gate: **CI + Reviewer** (Andi standing instructions).

## Goals

- Ship a complete, polished car companion: fuel, multi-car, service, documents, calculators, insights — reliable cloud sync after login.
- Keep offline-friendly IndexedDB UX while Neon remains the cloud source of truth for authenticated users.
- Safe iteration: additive changes only; no destructive live DB work; no paid/hosting/env actions without Andi.

## Next

1. **Agent-team setup** (this PR) — `AGENTS.md`, architecture, backlog, roadmap, Vitest + Playwright + CI.  
   Status: in progress → merge when CI + Reviewer approve.
2. **Research → Architect for polish backlog** — prioritize from `docs/backlog.md` and product gaps (cloud delete sync, sync reliability, guest/offline entry clarity, PWA, auth UX). Write/update `docs/research.md`, then architecture/ADRs for the chosen first slice.
3. **First product slice PR(s)** — smallest high-impact fix toward complete/polished (likely data-integrity: delete sync or sync correctness), with tests.

## Done

- _(empty until setup PR merges)_
