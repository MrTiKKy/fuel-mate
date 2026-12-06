# Backlog — known open items

Short list of real gaps found in the current codebase / deploy path. Product sequencing lives in `docs/roadmap.md`. Feature purpose + ideal fit: [`docs/features.md`](./features.md). UI findings: [`docs/ui-review.md`](./ui-review.md).

## Needs Andi

Items that require paid services, domains, Vercel/hosting settings, env vars/secrets, or external accounts. **Agents must not do these** — park here and continue other work.

| Item | Why Andi |
| --- | --- |
| Set Vercel env: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL` | Hosting / secrets — production auth + Neon will not work until set |
| Optional: delete leftover `USE_CLOUD_DB` on Vercel if present | Docs no longer define the flag (ADR 0006); agents must not touch Vercel env |
| Neon project / connection string access if rotated | External account + secret |
| Any custom domain or Vercel plan/add-on | Domain / paid / hosting settings |
| Optional CI secrets for live Neon integration tests | Secrets in GitHub/Vercel |
| Real push notification delivery / paid email verification / OAuth | Paid or external accounts |

## Product / platform gaps (agents can design & code)

### Trust / honesty (priority — see features.md)

- [x] **Surface load errors + retry** — shared `LoadErrorState` on Dashboard, Statistics, Fuel, Service, Documents, Cars list pages (#25; Statistics started in #16). Detail-route errors optional follow-up.
- [x] **Statistics “No station”** — map `fuelStation` / omit when absent (#16).
- [x] **Units/currency from Settings (display leftovers)** — Cars/Fuel/Dashboard/Insights/Service wired to `useFormatters` after #11 (this PR). Calculator input suffixes/unit conversion still open.
- [ ] **Stats “Insights” vs `/insights`** — rename Highlights or deep-link; avoid two engines confusing users.
- [ ] **Finish in-flight polish PRs** — calculators prefill/validation/shell, insights locked UX, APP_VERSION unification, etc. (#15–22); no new UI slices until product docs land.
- [ ] **List keyboard / Link semantics** — Fuel, Service, Cars cards.
- [ ] **Service filtered-empty** — distinct from true-empty + clear-filters CTA.
- [ ] **Settings notification honesty** — toggles must not imply push delivery.
- [ ] **Shell a11y** — allow user zoom; decorative SideNav icons `aria-hidden`.

### Platform

- [x] **Cloud delete sync** — ongoing push sends `pruneMissing: true` (ADR 0002). One-time Merge remains union. Follow-up: QA with live Neon (Needs Andi secrets).
- [x] **Cloud push failure UX + debounce** — ADR 0003 (toast + Retry, offline skip, ~800ms debounce). Durable outbox still open.
- [x] **Remove unused `USE_CLOUD_DB`** — ADR 0006: docs/example env only; guest/`data-mode` remains the local vs cloud control. Optional Vercel key cleanup → Needs Andi.
- [x] **Guest / offline-first entry** — ADR 0004: Continue on this device + Settings sign-in CTA; README/About aligned.
- [x] **Re-enable PWA carefully** — ADR 0005: production builds emit SW; disabled in development. Device QA still recommended.
- [ ] **UI polish remainder** — see `docs/ui-review.md` + `docs/features.md` (many high items already shipped).
- [ ] **Document attachments in cloud** — `document_files` / hydrate path is MVP; deliberate design (prefer free/in-repo; paid blob → Needs Andi).
- [ ] **Durable offline outbox** — survive reload while offline; beyond in-memory debounce queue.
- [ ] **Incremental sync API** — deferred behind UI polish / product docs; full-dump transport remains (debounced).
- [ ] **Prisma as source of truth or retire it** — `prisma/schema.prisma` is reference-only; drift vs Neon SQL editor is likely. Prefer additive SQL only; never destructive live migrate.
- [ ] **Auth hardening (code-side)** — validation, clearer errors, client UX. Email verification / OAuth / paid email → Needs Andi.
- [ ] **Expand tests beyond smoke** — migrate/auth coverage without live Neon where possible; live DB jobs need Andi secrets.

## Agent-team process (meta)

- [x] Document staged roles + standing autonomy in `AGENTS.md`
- [x] Research delivers `docs/research.md` for early polish slices
- [x] Architect ADRs 0002–0006 + architecture notes
- [x] Research `docs/product.md` (purpose, users, JTBD, journeys) — [#23](https://github.com/MrTiKKy/fuel-mate/pull/23)
- [ ] Architect `docs/features.md` purpose audit (this PR) — spot-check against product.md
- [ ] QA expands beyond unit helpers; live Neon = Needs Andi
- [ ] Reviewer remains separate from Developer on every PR; merge only with CI + Reviewer
