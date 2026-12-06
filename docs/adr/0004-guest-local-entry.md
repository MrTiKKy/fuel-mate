# ADR 0004 — Optional guest / device-only entry

- **Status:** Accepted
- **Date:** 2026-12-06
- **Context:** AuthGate required an account before the shell, while README and About copy described offline-first / no-account IndexedDB use. That blocked local-only use and contradicted product positioning. Full anonymous cloud access is not desired.

## Decision

1. AuthGate keeps account signup/login as the primary path for **cloud sync**.
2. Add **Continue on this device** — sets `garage-plus:guest-local=1` and `garage-plus:data-mode=local`, then enters the app without Auth.js.
3. Guest mode uses IndexedDB only; `maybePushLocalToCloud` already no-ops when not `cloud`.
4. Settings shows a **Sign in / create account** CTA for guests (clears guest flag and returns to AuthGate). Authenticated sessions clear the guest flag and run the existing migrate/hydrate path.
5. Docs (README / About) state: local-first optional; cloud optional after account.

## Consequences

- Users can try the app offline-friendly without Neon/env.
- Later sign-in still uses existing migrate conflict strategies.
- E2E covers gate + guest continue. No Vercel/env changes.
