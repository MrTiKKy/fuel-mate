# Backlog — known open items

Short list of real gaps found in the current codebase / deploy path. Product sequencing lives in `docs/roadmap.md`.

## Needs Andi

Items that require paid services, domains, Vercel/hosting settings, env vars/secrets, or external accounts. **Agents must not do these** — park here and continue other work.

| Item | Why Andi |
| --- | --- |
| Set Vercel env: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL` | Hosting / secrets — production auth + Neon will not work until set |
| Optional: delete leftover `USE_CLOUD_DB` on Vercel if present | Docs no longer define the flag (ADR 0006); agents must not touch Vercel env |
| Neon project / connection string access if rotated | External account + secret |
| Any custom domain or Vercel plan/add-on | Domain / paid / hosting settings |
| Optional CI secrets for live Neon integration tests | Secrets in GitHub/Vercel |

## Product / platform gaps (agents can design & code)

- [x] **Cloud delete sync** — ongoing push sends `pruneMissing: true` (ADR 0002). One-time Unește remains union. Follow-up: QA with live Neon (Needs Andi secrets).
- [x] **Cloud push failure UX + debounce** — ADR 0003 (toast + Retry, offline skip, ~800ms debounce). Durable outbox still open.
- [x] **Remove unused `USE_CLOUD_DB`** — ADR 0006: docs/example env only; guest/`data-mode` remains the local vs cloud control. Optional Vercel key cleanup → Needs Andi.
- [ ] **UI polish (see `docs/ui-review.md`)** — fake car-detail stats, About placeholders, PDF stub, units vs settings, nav/a11y; small PRs.
- [ ] **Incremental sync API** — deferred behind UI polish; full-dump transport remains (debounced).

- [ ] **Durable offline outbox** — survive reload while offline; beyond in-memory debounce queue.
- [ ] **Document attachments in cloud** — `document_files` / hydrate path is MVP; blob size and round-trip need a deliberate design (prefer free/in-repo options; paid blob providers → Needs Andi).
- [x] **Re-enable PWA carefully** — ADR 0005: production builds emit SW; disabled in development. Device QA still recommended.
- [ ] **Prisma as source of truth or retire it** — `prisma/schema.prisma` is reference-only; drift vs Neon SQL editor is likely. Prefer additive SQL only; never destructive live migrate.
- [ ] **Auth hardening (code-side)** — validation, clearer errors, client UX. Email verification / OAuth / paid email providers → Needs Andi.
- [x] **Guest / offline-first entry** — ADR 0004: Continuă pe dispozitiv + Settings sign-in CTA; README/About aligned.
- [ ] **Expand tests beyond smoke** — migrate/auth coverage without live Neon where possible; live DB jobs need Andi secrets.

## Agent-team process (meta)

- [x] Document staged roles + standing autonomy in `AGENTS.md`
- [x] Research delivers `docs/research.md` for cloud delete sync slice
- [x] Architect ADR 0002 + architecture notes for pruneMissing
- [ ] QA expands beyond unit prune helpers once slice merges (live Neon = Needs Andi)
- [ ] Reviewer remains separate from Developer on every PR; merge only with CI + Reviewer
