# Features — purpose audit (Garage+)

**Role:** Architect  
**Date:** 2026-12-06  
**Basis:** App as built on `main` + [`docs/ui-review.md`](./ui-review.md) (and related polish PRs that already landed).  
**Note:** Research’s [`docs/product.md`](./product.md) is on `main` (#23). This audit is grounded in **app reality**; spot-check JTBD / journeys against `product.md` and adjust wording if they diverge.

Each section: purpose → user need → real usage → current state → gaps → confusing UX → hardcoded/fake → ideal fit.

---

## Dashboard (`/`)

**Purpose.** First screen after entry: “how is my garage doing?” — active car, recent fuel/activity, reminders, documents peek, insights teaser, quick actions.

**User need.** Glanceable health of the fleet without opening every module; decide what to do next (log fuel, service, open a car).

**Real usage.** Open app → see active vehicle + KPIs for the month / overall → tap Quick action (Add fuel, etc.) or scroll to reminders / recent activity → optionally pull-to-refresh.

**Current state.** IndexedDB-backed via `useDashboard` / `buildDashboardSnapshot`. Empty states for no cars / no fuel / no activity are solid. Pull-to-refresh, skeletons, ReminderBoard + documents + insights sections use real data. Currency/units via `useFormatters` on summary, vehicle/fuel cards, activity subtitles, and reminder distances.

**Gaps / bugs / missing.**
- ~~Hook exposes `error`, but the page never renders it~~ — **done:** shared `LoadErrorState` + Retry on Dashboard list load.
- Summary vs “Monthly overview” can duplicate the same fuel cost / distance / avg consumption.
- Insights unlock copy historically hardcodes thresholds; prefer shared constants + progress (insights open PRs / dashboard section).
- Greeting emoji and uneven 5-KPI grid remain polish nits.

**Confusing UX.** “Manage Cars” on the current-vehicle card goes to the list, not the car detail. Two nearly identical monthly/summary blocks after the user has fuel data.

**Hardcoded / fake.** KPIs are **real** from IDB — not mock. ~~Locale/`L/100km` labels still appear hardcoded in places despite Settings units.~~ Display path uses Settings formatters (calculator input suffixes still metric — follow-up).

**Ideal fit.** One primary summary (overall **or** this month, clearly labeled); always show load error + retry; active-car CTA → `/cars/[id]`; ~~units/currency from Settings~~ **done** on dashboard display; insights teaser shows unlock progress + CTA to log data; excellent empty onboarding (add first car → first fill-up).

---

## Auth / guest (`AuthGate`, `/auth`)

**Purpose.** Gate the shell: either sign in for cloud sync (Neon) or continue as **guest-local** on this device (ADR 0004).

**User need.** Start using the app without an account; optionally create an account later and migrate IndexedDB → cloud without losing data.

**Real usage.** First visit → signup/login **or** “Continue on this device” → use app on IndexedDB. Later, Settings → Sign in → migrate (merge / cloud / local conflict UI) → `data-mode = cloud` → ongoing push.

**Current state.** Auth.js Credentials + JWT; guest flag + local data-mode; English AuthGate (PR #14). Conflict strategies implemented. `/auth` redirects to `/` (gate owns UI).

**Gaps / bugs / missing.**
- No email verification, rate limiting, or recovery (Needs Andi for paid email/OAuth).
- Password `minLength={6}` with weak visible policy hint.
- `/auth` blank flash while redirecting.
- Labels/`htmlFor` a11y gaps on gate fields (partially improved).
- Migrate conflict copy can still feel technical for non-dev users.

**Confusing UX.** Guest vs cloud mental model is easy to miss until Settings; migrate jargon (“idempotent”, IndexedDB) in conflict UI.

**Hardcoded / fake.** None for demo accounts. Placeholders (`Alex`, `you@email.com`) are form UX only.

**Ideal fit.** Crystal-clear primary paths: Guest (device-only) vs Account (sync). Plain-language migrate consequences; progress + error for hydrate/migrate; accessible form fields; never brick the app when Neon env is missing in guest mode (already the intent).

---

## Cars (`/cars`, `/cars/[id]`)

**Purpose.** Multi-car garage registry: identity, profile fields, which car is active, jump-off into fuel/service/docs for that vehicle.

**User need.** “Which car am I logging against?” Manage several vehicles and see per-car truth from the fuel log.

**Real usage.** Add car → set active → open detail for plate/specs → use action grid (fuel/service/…) → edit/delete from menu.

**Current state.** Full CRUD + active car. **Detail Statistics are now computed from the fuel log** (`computeCarStats`) — Placeholder zeros removed. Empty garage + FAB solid.

**Gaps / bugs / missing.**
- ~~List hooks return `error` but clients don’t surface it~~ — **done** on Cars list (`LoadErrorState`). Detail pages still a follow-up.
- Card navigation is pointer/long-press heavy; keyboard/`Link` semantics weak.
- ~~Distance/currency on detail may still ignore Settings units in spots (`en-US` / bare `km`).~~ **done** — cards/detail use `useFormatters`.
- Long-press actions are undiscoverable vs visible overflow menu.

**Confusing UX.** Profile “avg consumption” vs log-computed avg — mitigated by hints (“From fuel log” / “From profile”) but easy to misread.

**Hardcoded / fake.** **Fixed:** no more `hint="Placeholder"` fake KPIs. Form placeholders (e.g. Volkswagen) are OK.

**Ideal fit.** Detail stats always honest (— when empty); ~~Settings-aware units/currency~~ **done**; Link-based cards; clear Active badge; error+retry; soft education when profile avg differs from log.

---

## Fuel (`/fuel`, `/fuel/[id]`)

**Purpose.** Core logbook: every fill-up (distance, liters, price, full/partial tank) — source of truth for consumption and cost analytics.

**User need.** Log fills quickly at the pump; later review history and per-entry metrics.

**Real usage.** Pick vehicle → FAB add entry → list cards → open detail → edit/duplicate/delete. Stats strip summarizes the selected vehicle.

**Current state.** Strong domain math (`calculateEntryMetrics`, `computeFuelStats`). Cards/detail/summary use `useFormatters` (currency + units). Empty states for no car / no entries. Cloud push after writes when in cloud mode.

**Gaps / bugs / missing.**
- ~~List `error` unused~~ — **done** on Fuel list (`LoadErrorState`). Detail page still a follow-up.
- List cards not reliably keyboard-accessible (article + long-press pattern).
- ~~Page-level summary stats historically ignored currency/locale in places~~ — **done** via `useFormatters` (form input labels still metric storage).
- Dense 6-stat grid on mobile; “This vehicle” labeling vague next to the select.

**Confusing UX.** Partial-tank entries omit consumption (correct math) but users may think the app “lost” the number. Full-tank rule is easy to miss.

**Hardcoded / fake.** Stats are **real**. Form number placeholders are UX examples, not fake series.

**Ideal fit.** Sub-30s fill-up flow; clear full vs partial; ~~Settings units~~ **done** on list/detail/summary display; error+retry; keyboard-friendly list; optional station field used consistently in Stats history.

---

## Statistics (`/statistics`)

**Purpose.** Analytic view of fuel history: filters, summary KPIs, charts, vehicle comparison, export, short “highlights.”

**User need.** Answer “what did I spend / consume over this period?” and compare cars — beyond the fuel list.

**Real usage.** Open Stats → filter vehicle/period → read overview → expand charts/details → export CSV/JSON.

**Current state.** Series built from real IDB fuel (`buildMonthlySeries`, etc.) — **no demo chart data**. Custom range validation + pie clarity improved (#19). PDF stub **removed** (CSV/JSON only). Shared formatters respect Settings after #11; cost/distance labels follow Settings distance unit. Load `error` + Retry via shared `LoadErrorState`.

**Gaps / bugs / missing.**
- ~~Load error not rendered~~ — **done** (shared `LoadErrorState`; started in #16).
- ~~Fuel cost history always “No station”~~ — **done** (#16 maps `fuelStation` / omits when absent).
- Page “Insights” / highlights use a **weaker separate engine** from `/insights` — naming collision.
- History truncates (e.g. 12) without “show more.”
- Overview card count can leave awkward grid rows.

**Confusing UX.** “Insights” on Stats vs full Insights product — naming collision remains.

**Hardcoded / fake.** Charts **real**. Station line honesty fixed in #16. ~~Currency defaults largely fixed; re-audit any leftover RON/`en-US`.~~ Display formatters Settings-aware.

**Ideal fit.** Error+retry; omit station when absent; rename Highlights or deep-link to Insights; ~~Settings locale/units everywhere~~ **done** on overview KPIs; expandable history; clear empty vs filtered-empty.

---

## Insights (`/insights`)

**Purpose.** Rule-based recommendations from fuel / service / documents once enough history exists (unlock gates).

**User need.** Proactive nudges (consumption drift, maintenance gaps, expiry risk) without reading raw tables.

**Real usage.** Keep logging → unlock → read cards by severity → (ideally) jump to the fixing flow.

**Current state.** Real rules engine over IDB; unlock thresholds local math; currency wired in hook. Locked UX historically weak (no progress/CTA); improvements in flight (PR #17). Dashboard teaser shares the feature.

**Gaps / bugs / missing.**
- Locked state needs progress + CTAs to `/fuel` / `/service` (if #17 not merged yet).
- Hook may still swallow errors without retry.
- Cards often non-actionable (no deep links).
- ~~Consumption copy may hardcode `L/100km`.~~ **done** — rules use Settings volume/consumption units.
- Magic unlock mins (`3` months / `10` expenses) must stay shared with UI copy.
- Statistics page duplicates a lighter “insights” list.

**Confusing UX.** Locked page with no next step; badge tokens like `vehicle_health` / `critical` on mobile.

**Hardcoded / fake.** Insight **list is real** (not mock). Thresholds are product rules, not fake data — expose them honestly.

**Ideal fit.** Transparent unlock progress; every insight has a next action; ~~Settings units~~ **done** in rule copy; one insight engine shared with Stats highlights or clearly separated naming; error+retry; empty-unlocked soft CTA to keep logging.

---

## Calculators — hub (`/calculators`)

**Purpose.** On-device what-if tools for trips, fuel, tank, and ownership costs; entry to Saved.

**User need.** Estimate before driving or budgeting without leaving the garage app.

**Real usage.** Open hub → pick a tool → optionally open Saved.

**Current state.** Catalog from `CALCULATORS` constants; Saved feature card; offline-friendly tip. Math is pure/`utils.ts` — no fake result series.

**Gaps / bugs / missing.** Hub tip still uses ⭐ emoji in copy while product prefers Lucide (open polish PRs). Prefill/units/toolbar issues live on child tools.

**Confusing UX.** Many tools look similar; descriptions help but don’t guide “start here.”

**Hardcoded / fake.** Catalog text is config, not fake data.

**Ideal fit.** Suggest a starter tool from active car context; Lucide-only chrome; consistent currency/units; obvious path to Saved.

---

### Fuel cost (`/calculators/fuel`)

**Purpose.** Trip fuel volume + cost + cost/km from distance, consumption, price.

**User need.** “What will this drive cost?”

**Real usage.** Enter distance / consumption / price → read results → Save/Copy/Reset.

**Current state.** Pure calc; currency via `useCurrency` on main. Prefill from active car / last fill in flight (#15).

**Gaps.** Hardcoded unit suffixes historically; narrow toolbar overflow; silent invalid inputs.

**Ideal fit.** Prefill tank/consumption/last price; Settings suffixes; inline validation; save with a clear name.

---

### Trip cost split (`/calculators/trip`)

**Purpose.** Split a trip cost across passengers (equal or weighted).

**User need.** Fair split after a shared ride.

**Real usage.** Enter total + passengers (+ optional weights) → per-person amounts → Save.

**Current state.** Math real. Default `passengers: "2"` made Reset always dirty — fix in flight (#20).

**Gaps.** Magic passenger cap silent fail; custom weights placeholder easy to miss; reduced-motion on animated numbers (#20).

**Ideal fit.** Empty defaults until user types; inline 1–20 validation; clear equal vs weighted; clipboard Copy ≠ Duplicate.

---

### Annual fuel cost (`/calculators/annual`)

**Purpose.** Project monthly/yearly fuel spend from distance + consumption + price.

**User need.** Budget ownership fuel for the year.

**Real usage.** Enter yearly distance (or monthly) + rates → see annual + even monthly projection.

**Gaps.** Clarify “even monthly” vs seasonal reality; input suffixes still metric (display currency wired).

**Ideal fit.** Honest subtitle that monthly is annual÷12; prefill from stats when possible; Settings input unit conversion (follow-up).

---

### Fuel needed (`/calculators/fuel-needed`)

**Purpose.** Liters required for a distance at a given consumption.

**User need.** Quick volume estimate (no price).

**Ideal fit.** Prefill consumption from active car; Settings volume/distance units on inputs (follow-up — display path done elsewhere).

---

### Tank fill (`/calculators/tank-fill`)

**Purpose.** Liters and cost to go from current % to full (or target).

**User need.** At the pump: how much / how much money to top up.

**Gaps.** Invalid percent historically failed silently → “—” (fix #21). Needs tank capacity prefill from car.

**Ideal fit.** Prefill capacity; inline 0–100% errors; currency on cost.

---

### Cost per kilometer (`/calculators/cost-per-km`)

**Purpose.** Running cost/km from consumption × fuel price.

**User need.** Compare efficiency economics quickly.

**Ideal fit.** Prefill from last fill-up price + car consumption; Settings currency/units.

---

### Maintenance cost (`/calculators/maintenance`)

**Purpose.** Rough ownership cost and cost/km from fixed + variable maintenance inputs.

**User need.** Ballpark “what does keeping this car cost?”

**Gaps.** “Add yearly distance” prose inside result cell is awkward; not tied to Service log yet.

**Ideal fit.** Optional pull of yearly service totals from Service feature; clean empty helpers; never fake sample costs.

---

### Saved calculations (`/calculators/saved`)

**Purpose.** Persist named calculator outputs in IndexedDB for reuse.

**User need.** Reopen a trip estimate without retyping.

**Real usage.** Save from a tool → list/filter → open (`?saved=`) / duplicate / delete.

**Gaps.** “Copy” vs shell clipboard Copy naming; silent fail on bad `?saved=`; filter select unlabeled.

**Ideal fit.** Duplicate vs Copy naming; toast on missing saved id; sync with cloud when logged in (already via dump push).

---

## Service (`/service`, `/service/[id]`)

**Purpose.** Maintenance log + reminder metadata (intervals, due soon/overdue).

**User need.** Don’t miss oil/ITP-adjacent service; keep cost/history per car.

**Real usage.** Add service record → filter by vehicle/type/status → open detail → mark complete / edit.

**Current state.** Real records drive stats; patterns mirror fuel. Reminder **notifications are not scheduled** (local prefs only).

**Gaps / bugs / missing.**
- Filtered-empty can look like true-empty.
- ~~Hook `error` unsurfaced on list~~ — **done** (`LoadErrorState`). Cards still weak keyboard access.
- Search copy historically mentioned fields not on the form (verify current placeholder).
- Dense filters on mobile.

**Confusing UX.** Settings toggles imply alerts work; they don’t push yet.

**Hardcoded / fake.** Stats **real**. Notification helper intentionally placeholder.

**Ideal fit.** Distinct filtered-empty; honest “on-device reminders only” until push exists (Needs Andi for real push); deep links from Insights; error+retry.

---

## Documents (`/documents`, `/documents/[id]`)

**Purpose.** Store vehicle documents (insurance, ITP, licenses, invoices) + optional attachments; expiry awareness.

**User need.** Find a policy/ITP photo when needed; see what’s expiring.

**Real usage.** Pick vehicle → add doc + dates → attach file → filter/search → open detail.

**Current state.** IDB + `documentFiles`; cloud blob path is MVP/fragile for large attachments. Empty “needs vehicle” is good.

**Gaps.** Attachment cloud round-trip incomplete; dense filters on xs; ~~load errors silent~~ — **done** (`error` on `useDocuments` + `LoadErrorState`); expiry insights should deep-link here.

**Confusing UX.** Users may expect full cloud backup of large PDFs/photos — not reliably true yet.

**Hardcoded / fake.** Lists **real**. No demo documents.

**Ideal fit.** Clear size limits; guest-local always works; cloud attachments designed additively (free/in-repo first; paid blob → Needs Andi); expiry CTAs from Insights/Dashboard.

---

## Settings (`/settings`)

**Purpose.** Units, currency, theme, notifications prefs, guest/account, backup/import/export, About, danger zone.

**User need.** Make the app match locale/money preferences; escape hatch for backup; sign in when ready.

**Real usage.** Change currency/units → see formatters update; export backup; guest CTA to account; reset only when intentional.

**Current state.** Guest CTA present (ADR 0004). GitHub points at real repo; fake Website/Privacy removed. Accents teal-only until themed. `#backup` deep-link from More. **`APP_NAME` / `APP_VERSION` unified** in `lib/constants/app.ts` (#22).

**Gaps.** Notification toggles still don’t deliver alerts. Reset database may appear in more than one place historically. Licenses row inert. Settings load failure may fall back to defaults quietly. `BUILD_VERSION` still a static stamp.

**Confusing UX.** “Push not enabled” vs live toggles; storage metrics duplicated (profile vs database).

**Hardcoded / fake.** **Fixed:** example.com / fake GitHub. Accents no longer show multi “coming soon” clutter. Version no longer duplicated across modules.

**Ideal fit.** Keep single source for app name/version; toggles disabled or clearly “saved preference only”; one currency control; backup deep-link reliable on mobile; never destructive without confirm + export prompt.

---

## More / app shell (`/more`, `AppShell`, nav)

**Purpose.** Overflow IA for modules not in the 5-tab bar; consistent chrome (header, side nav desktop, bottom nav mobile).

**User need.** Reach Documents, Insights, Calculators, Service, Settings without cluttering the primary tabs.

**Real usage.** Tap More → FeatureCards → destination. Desktop uses sidebar for primary + more items as designed.

**Current state.** More uses `LayoutGrid` (Settings icon collision fixed). Sections: Garage / Tools / App. Backup card → `/settings#backup`.

**Gaps.** Zoom lock on viewport (`maximumScale`) hurts a11y. SideNav decorative icons a11y. Offline/404 still inside full shell. Duplicate Settings entry (More + sometimes header).

**Confusing UX.** Bottom nav “Stats” vs More “Insights” overlap in user mental model.

**Hardcoded / fake.** None.

**Ideal fit.** Predictable IA; allow pinch-zoom; optional slim chrome for offline/404; one obvious Settings path; More remains a hub only (no fake tiles).

---

## Offline / not-found (`/offline`, `not-found`)

**Purpose.** Honest fallbacks when the SW/network can’t load a page, or a route doesn’t exist.

**User need.** Know what happened and how to get back (Home / retry).

**Real usage.** Hit unknown URL → 404 empty state. Go offline with PWA → offline page (ADR 0005; SW in production builds).

**Current state.** Clear EmptyStates; still wrapped in AppShell. Device QA for SW routing still recommended.

**Gaps.** May feel “page missing inside chrome.” Limited live status beyond static copy.

**Hardcoded / fake.** None.

**Ideal fit.** Distinct minimal chrome; SW reliably routes offline; retry + home CTAs; never show fake cached stats.

---

## Prioritized implementation list (for roadmap / backlog)

Ordered for **user trust first**, then polish. Prefer small PRs. Skip paid/Vercel/env/secrets/destructive DB.

1. ~~**Surface load errors + retry** on Dashboard, Statistics, Fuel, Service, Documents, Cars~~ — **done** (shared `LoadErrorState`; list pages). Detail-route errors still optional follow-up.
2. **Statistics honesty leftovers** — rename/clarify Stats “Insights” vs `/insights` (“No station” done in #16).
3. **Land / finish in-flight UI polish PRs** (#15–22) without expanding scope.
4. **Calculators honesty** — prefill from active car; inline validation; toolbar/Duplicate naming; hub emoji → Lucide (if not merged).
5. **Insights actionability** — unlock progress + CTAs; deep links on cards; shared threshold constants (if not merged).
6. **Keyboard / Link semantics** on Fuel, Service, Cars list cards.
7. **Settings honesty** — notification copy vs reality; Licenses row (APP_VERSION unified in #22).
8. **Filtered-empty vs true-empty** on Service (and similar lists).
9. **Shell a11y** — allow zoom; aria-hidden on decorative nav icons.
10. **Document attachments design** (Architect ADR later) — free/in-repo options first.
11. **Durable offline outbox** (after UI trust tranche).
12. **Incremental sync API** — deferred per Andi until polish progresses.

Revisit prioritization against [`docs/product.md`](./product.md) (now on `main`).

---

## Doc maintenance

- After each feature PR merges, tick the related gap here and in `docs/ui-review.md` / `docs/roadmap.md`.
- Architect owns structure of this file; Research owns `product.md`; Developers implement small PRs from the priority list.
