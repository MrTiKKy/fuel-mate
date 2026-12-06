# Backlog — known open items

Short list of real gaps found in the current codebase / deploy path. Product sequencing lives in `docs/roadmap.md`.

## Needs Andi

Items that require paid services, domains, Vercel/hosting settings, env vars/secrets, or external accounts. **Agents must not do these** — park here and continue other work.

| Item | Why Andi |
| --- | --- |
| Set Vercel env: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL` | Hosting / secrets — production auth + Neon will not work until set |
| Confirm/set `USE_CLOUD_DB` on Vercel (or remove from docs if unused) | Env var; code does not read it today |
| Neon project / connection string access if rotated | External account + secret |
| Any custom domain or Vercel plan/add-on | Domain / paid / hosting settings |
| Optional CI secrets for live Neon integration tests | Secrets in GitHub/Vercel |

## Product / platform gaps (agents can design & code)

- [x] **Cloud delete sync** — ongoing push sends `pruneMissing: true` (ADR 0002). One-time Unește remains union. Follow-up: QA with live Neon (Needs Andi secrets).
- [x] **Cloud push failure UX + debounce** — ADR 0003 (toast + Retry, offline skip, ~800ms debounce). Durable outbox still open.
- [ ] **Wire or remove `USE_CLOUD_DB` in code** — documented flag with no runtime effect; AuthGate always enforces account + cloud path. (Vercel env change still Needs Andi if kept.)
- [ ] **Incremental sync API** — full-dump transport remains (now debounced); no per-entity CRUD routes yet.
- [ ] **Durable offline outbox** — survive reload while offline; beyond in-memory debounce queue.
- [ ] **Document attachments in cloud** — `document_files` / hydrate path is MVP; blob size and round-trip need a deliberate design (prefer free/in-repo options; paid blob providers → Needs Andi).
- [ ] **Re-enable PWA carefully** — `@ducanh2912/next-pwa` disabled in `next.config.ts` (Node 24 hang history); revisit on Node 20 only.
- [ ] **Prisma as source of truth or retire it** — `prisma/schema.prisma` is reference-only; drift vs Neon SQL editor is likely. Prefer additive SQL only; never destructive live migrate.
- [ ] **Auth hardening (code-side)** — validation, clearer errors, client UX. Email verification / OAuth / paid email providers → Needs Andi.
- [ ] **Guest / offline-first entry** — README still describes local IndexedDB use, but AuthGate requires an account before the shell.
- [ ] **Expand tests beyond smoke** — migrate/auth coverage without live Neon where possible; live DB jobs need Andi secrets.

## Agent-team process (meta)

- [x] Document staged roles + standing autonomy in `AGENTS.md`
- [x] Research delivers `docs/research.md` for cloud delete sync slice
- [x] Architect ADR 0002 + architecture notes for pruneMissing
- [ ] QA expands beyond unit prune helpers once slice merges (live Neon = Needs Andi)
- [ ] Reviewer remains separate from Developer on every PR; merge only with CI + Reviewer
