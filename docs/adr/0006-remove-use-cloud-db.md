# ADR 0006 — Remove unused `USE_CLOUD_DB` flag

- **Status:** Accepted
- **Date:** 2026-12-06
- **Context:** `.env.example` and README documented `USE_CLOUD_DB`, but no application code read it. AuthGate + guest-local already choose cloud vs device-only via Auth.js session and `garage-plus:data-mode` / `garage-plus:guest-local` (ADR 0004). Keeping a second, inert env flag confused setup and invited false toggles.

## Decision

1. **Remove** `USE_CLOUD_DB` from `.env.example`, README, and architecture required-env lists — do **not** wire it into runtime.
2. Local-only UX remains: **Continue on this device** + `data-mode=local`. Cloud path remains: authenticated migrate/hydrate + `data-mode=cloud`.
3. Do **not** change Vercel/hosting/env/secrets in this slice. If a leftover `USE_CLOUD_DB` key exists on the Vercel project, deleting it is optional cleanup for Andi (Needs Andi).

## Consequences

- One fewer misleading setup step for local and production env.
- No behavioral change: code never consulted the flag.
- Agents must not invent a new env-gated cloud switch without a fresh ADR; guest/data-mode is the control plane.
