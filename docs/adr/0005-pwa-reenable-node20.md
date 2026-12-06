# ADR 0005 — Re-enable `@ducanh2912/next-pwa` on Node 20 builds

- **Status:** Accepted
- **Date:** 2026-12-06
- **Context:** PWA was disabled in `next.config.ts` after `@ducanh2912/next-pwa` hung Next config load on **Node 24**. The repo targets Node 20 LTS (`.nvmrc`, CI). Manifest icons and `/offline` already exist. Roadmap ranks careful PWA restore next after guest entry.

## Decision

1. Wrap `next.config` with `withPWAInit` from `@ducanh2912/next-pwa` (already a dependency).
2. **`disable: NODE_ENV === "development"`** so day-to-day `next dev` stays lean; production `next build` (CI Node 20) emits the service worker under `public/` (gitignored artifacts).
3. Document fallback: `fallbacks.document = "/offline"` (existing App Router page).
4. Do **not** migrate to Serwist in this slice (optional later).
5. No Vercel/env changes.

## Consequences

- Installable / offline shell behavior returns for production deploys.
- Developers on Node 24 may still hit plugin issues — engines stay `<23`; stick to Node 20.
- Precaching + SW update lifecycle need light QA on a real device after merge.
