# ADR 0001 — Minimal Vitest + Playwright CI

- **Status:** Accepted
- **Date:** 2026-12-06
- **Context:** Agent-team setup requires unit + e2e tooling and a CI check on every PR. The repo had lint/typecheck/scripts but **no** test runner, e2e harness, or `.github` workflows. Product behavior must not change.

## Decision

1. **Vitest** for unit tests — lightweight, works with the existing TypeScript/`@/*` path alias, no React Testing Library required for smoke coverage of pure helpers (`src/lib/numbers.ts`, fuel metric helpers).
2. **Playwright** for one e2e smoke test — boots `next start` (after build) or `next dev` via Playwright `webServer`, asserts the AuthGate login surface renders without needing Neon.
3. **GitHub Actions** workflow `.github/workflows/ci.yml` runs `lint`, `typecheck`, `test`, and `test:e2e` on pull requests and pushes to `main`.
4. CI supplies a dummy `AUTH_SECRET` / `AUTH_URL` so NextAuth can boot; **no** `DATABASE_URL` in default CI (smoke stays offline of Neon).

## Consequences

- Agents/QA have a green baseline and a place to grow tests.
- Cloud migrate/auth flows are **not** covered until secrets + Neon are intentionally added (**Needs Andi** — agents must not set GitHub/Vercel secrets).
- No app runtime code paths changed for this decision beyond adding scripts and test files.
- CI green is one half of the merge gate; a separate Reviewer approval is still required.
