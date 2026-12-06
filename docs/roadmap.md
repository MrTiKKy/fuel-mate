# Roadmap — Garage+ / Car Companion

Living plan. The team updates this as Research lands and work ships. Merge gate: **CI + Reviewer** (Andi standing instructions).

## Goals

- Ship a complete, polished car companion: fuel, multi-car, service, documents, calculators, insights — reliable cloud sync after login.
- Keep offline-friendly IndexedDB UX while Neon remains the cloud source of truth for authenticated users.
- Safe iteration: additive changes only; no destructive live DB work; no paid/hosting/env actions without Andi.

## Next

1. **Cloud delete sync (pruneMissing)** — Research + ADR 0002 + implement dump prune on ongoing push so local deletes do not resurrect on hydrate.  
   Status: in progress (this PR).
2. **Sync reliability / incremental API** — reduce full-dump chatter; clearer failure UX when push fails (follow-up after prune lands).
3. **Guest / offline entry clarity** — AuthGate vs README offline story.
4. **PWA re-enable (Node 20)** — careful config restore.
5. **Docs/code cleanup** — wire or remove unused `USE_CLOUD_DB` (Vercel env still Needs Andi).

## Done

- **Agent-team setup** — `AGENTS.md`, architecture, backlog, roadmap, Vitest + Playwright + CI ([#1](https://github.com/MrTiKKy/fuel-mate/pull/1), SHA `2169ff0`).
