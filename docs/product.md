# Product — Garage+ (Car Companion)

**Status:** Research draft for product review (2026-12-06)  
**Repo / app:** [MrTiKKy/fuel-mate](https://github.com/MrTiKKy/fuel-mate) · brand **Garage+** (`APP_NAME`)  
**Grounding:** live App Router + features under `src/`, plus [`architecture.md`](./architecture.md), [`research.md`](./research.md), [`roadmap.md`](./roadmap.md), [`backlog.md`](./backlog.md), [`ui-review.md`](./ui-review.md).

This document answers *what we are building and for whom*. Feature-by-feature fitness (purpose, current state, gaps) belongs in **`docs/features.md`** (Architect / next Research+Architect step). Sequencing lives in the roadmap.

---

## Purpose

Garage+ is an **offline-first digital garage**: one place to track vehicles, fuel spend, maintenance, and compliance documents, then turn that log into **cost visibility**, **local insights**, and **trip/fuel calculators**.

It is built as a **premium mobile-feel PWA** (bottom nav + sidebar). Data lives in **IndexedDB on device** so the garage works without an account. After Auth.js login, the same dataset can sync to **Neon Postgres** (full-dump migrate/push; see architecture).

One-line product promise (from app constants):

> Your offline-first digital garage for vehicles, fuel, documents, service, and insights.

---

## Target users

Primary: **individual car owners / household garage keepers** who:

- Run **one or a few vehicles** (multi-car is first-class: active car, filters, cost-by-vehicle).
- Care about **fuel cost and consumption**, not fleet telematics.
- Need **offline use** (commute, pump, garage) and optional **cross-device sync** when they create an account.
- Are comfortable in a **metric / RON-default** world (defaults: km, L, L/100km, RON) but expect Settings currency/units to stick once wired everywhere.

Secondary: the same person acting as **household admin** — ITP / RCA / registration reminders, service history, document files kept with the car.

**Not** the primary audience (today): fleets, workshops, insurance brokers, or users who need OAuth/SSO, live maps, or paid cloud add-ons.

Regional flavor in the product today: Romanian compliance vocabulary (RCA, ITP) and RO-friendly defaults, with English UI on most surfaces (AuthGate language was aligned toward English).

---

## Problem

Car ownership data is **scattered and forgettable**:

| Pain | What happens without Garage+ |
| --- | --- |
| Fuel spend is opaque | Receipts / memory; no trend vs distance or vehicle |
| Multi-car bleed | Family cars share a tank in someone’s head |
| Compliance slips | ITP / insurance / registration dates live in wallets or photos |
| Service is reactive | No durable log → skipped intervals, weak resale story |
| “What will this trip cost?” | Ad-hoc phone math, not tied to the car’s real averages |
| Cloud-only apps fail offline | Pump / weak signal → can’t log the fill-up when it happens |

Spreadsheet or notes apps can store rows, but they do not give a **coherent garage loop**: log → understand → decide → remind → back up.

---

## Jobs to be done (JTBD)

When I own one or more cars, I want to **keep a trustworthy garage log on my phone** so I can **control cost, stay compliant, and plan trips** without depending on the network or a dealer portal.

Supporting jobs the app already aims at:

1. **Capture** — Log fuel, service, and documents quickly (guest or signed-in).
2. **See** — Dashboard + Statistics show spend, consumption, and activity from real IDB data (not demo charts).
3. **Decide** — Calculators estimate fuel/trip/ownership costs before driving; Insights surface local-rule recommendations once enough history exists.
4. **Stay current** — Service + document reminders on Home / dedicated lists.
5. **Keep data** — Device backup/export/import; optional cloud sync after sign-in so a new device can hydrate.

Non-jobs (explicit for now): AI coaching, marketplace, social, paid notifications delivery, custom domains / hosting ops (those stay Needs Andi).

---

## Product principles (from how it is built)

1. **IndexedDB-first** — UI reads/writes local stores; cloud is hydrate + dump push after login (`architecture.md`).
2. **Honest empty / locked states** — Prefer “no data yet” / unlock thresholds over fake zeros (ui-review still tracks remaining honesty gaps).
3. **Guest is real** — “Continue on this device” is a supported path (ADR 0004), not a demo mode.
4. **Additive safety** — No destructive live DB; no agent-driven Vercel/env/secrets/paid changes (`backlog.md` → Needs Andi).
5. **Small PRs + Reviewer** — Product direction → roadmap → scoped implementation with CI + separate Reviewer.

---

## Information architecture (as shipped)

| Surface | Route(s) | Role in the garage |
| --- | --- | --- |
| Home | `/` | Active car, summaries, quick actions, reminders, recent fuel/docs/insights |
| Cars | `/cars`, `/cars/[id]` | Garage roster + per-car detail / stats |
| Fuel | `/fuel`, `/fuel/[id]` | Fill-up log (core cost signal) |
| Stats | `/statistics` | Charts, filters, export (CSV/JSON), inline highlights |
| More | `/more` | Hub to Documents, Insights, Calculators, Saved, Service, Settings |
| Documents | `/documents`, `/documents/[id]` | RCA, ITP, registration, licenses, attachments |
| Insights | `/insights` | On-device rule engine (unlock after history) |
| Calculators | `/calculators/*`, `/calculators/saved` | Estimates + named saves |
| Service | `/service`, `/service/[id]` | Maintenance records + reminders |
| Settings | `/settings` (#backup) | Units, currency, appearance, backup, account / guest CTA |
| Auth | AuthGate / `/auth` | Sign in, sign up, or continue locally |
| Offline / 404 | `/offline`, `not-found` | PWA / navigation fallbacks |

Primary mobile chrome: Home · Cars · Fuel · Stats · More. Desktop: sidebar expands More items.

---

## Main user journeys

Ideal happy path Andi asked to review (guest → cars → fuel → stats/insights → calculators → service/docs → settings/sync). Steps map to **current** routes and behaviors.

### 1. Enter as guest (or account)

1. Open the PWA / site → AuthGate.
2. Choose **Continue on this device** → local IndexedDB only (`garage-plus:data-mode` stays local until cloud migrate).
3. Or **Create account / Sign in** (Credentials) → JWT session → migrate/hydrate when cloud is configured.

**Success:** User reaches Home without being blocked on Neon.  
**Known friction:** Production cloud needs Andi-set env; guest path remains the zero-config start.

### 2. Add cars (garage foundation)

1. Home empty state → **Add Vehicle** → `/cars`.
2. Create car(s); optionally set active car from Home / Cars.
3. Open `/cars/[id]` for profile + detail actions (fuel, service, docs deep links).

**Success:** At least one car exists; dashboard leaves the “add first vehicle” empty state.  
**Note:** Detail stats should reflect fuel log (ui-review priority; wired in polish tranche).

### 3. Log fuel (core habit)

1. Quick action or FAB → `/fuel` → add entry (liters, price, distance, full tank, etc.).
2. Repeat over time; filter by vehicle.
3. Home shows last fill-up / activity; Fuel page shows list + summary cards.

**Success:** Entries land in `fuelEntries` and drive stats/insights/calculators.  
**Why it matters:** Almost every “understand cost” job depends on this log.

### 4. Understand with Statistics and Insights

1. **Stats** (`/statistics`) — period/vehicle filters, monthly/cost/consumption charts, history, CSV/JSON export. Data from IDB fuel (no demo series).
2. **Insights** (`/insights`, also Home teaser) — local rules unlock after ~3 months or ~10 fuel/expense events; copy stresses on-device math, not AI.

**Success:** User can answer “what did I spend / how thirsty is this car?” and see actionable highlights when unlocked.  
**Gaps tracked:** honesty (errors, currency/units), Insights progress/CTAs, stats vs Insights duplication — see ui-review / upcoming `features.md`.

### 5. Decide with Calculators

1. More → **Calculators** hub → pick tool (fuel cost, trip split, tank fill, cost/km, annual, maintenance, fuel needed, …).
2. Optionally **Save** a named estimate → `/calculators/saved` → reopen later.
3. Hub tip: save/star results for reuse.

**Success:** Pre-drive estimate without leaving the garage mental model.  
**Gaps tracked:** Settings currency/units on results, prefill from active car / last price, trip-split default dirty state (polish / feature-fit).

### 6. Stay compliant — Service and Documents

1. **Service** — log maintenance; Home **Reminder board** surfaces upcoming/overdue; Settings toggles reminder categories (oil, insurance, ITP, etc.).
2. **Documents** — store RCA / ITP / registration / licenses (+ files); Home documents section + expiry-oriented reminders.

**Success:** User is nudged before compliance or service dates slip.  
**Honesty note:** Notification prefs are local toggles; delivery is not a push product yet (ui-review).

### 7. Settings, backup, and optional sync

1. **Settings** — currency, distance/volume/consumption units, theme/accent, fuel-type prefs, reminder toggles, About.
2. **Backup** (`#backup`) — export/import / last-backup UX for device portability.
3. **Account** — guest sees Sign in / create account CTA; signed-in users can sign out; cloud users get migrate + ongoing dump push (debounce + prune, ADRs 0002–0004).

**Success:** Preferences stick; data can leave the device via backup and/or cloud hydrate on a new login.  
**Non-goals here:** agents changing Vercel/env; destructive Neon resets.

---

## Journey map (summary)

```text
AuthGate ─┬─ Guest (local IDB) ──────────────────────────────┐
          └─ Sign in / Sign up → migrate/hydrate (cloud) ────┤
                                                             ▼
                         Home (empty → Add Vehicle)
                                                             ▼
              Cars ──► Fuel log (habit loop) ──► Stats / Insights
                       │                            ▲
                       ├─► Calculators (± saved) ───┘
                       ├─► Service + Documents (reminders on Home)
                       └─► Settings (units, backup, account/sync)
```

---

## How this feeds the next docs

| Doc | Owner | Role |
| --- | --- | --- |
| **`docs/product.md`** (this file) | Research | Purpose, users, problem, JTBD, journeys |
| **`docs/features.md`** | Research + Architect (next) | Every feature: purpose, need, real use, state, gaps/fake data |
| **`docs/roadmap.md` / `backlog.md`** | Team | Prioritize feature-fit PRs after product review; finish in-flight UI only until then |

Constraints unchanged: development only — no paid / Vercel / env / secrets / destructive DB work without Andi.
