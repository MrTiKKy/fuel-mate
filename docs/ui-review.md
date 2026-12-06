# UI review — Garage+ (all routes)

**Date:** 2026-12-06  
**Scope:** Every App Router page at desktop (`md+` sidebar) and mobile (bottom nav). Criteria: layout, spacing, typography, alignment, responsiveness, empty/loading/error, component consistency, a11y basics, awkward flows, **and** hardcoded / mock / placeholder / fake stats or lists that should come from IndexedDB, settings, or named constants.

**Constraints:** No Vercel/env/secrets/domains; no destructive DB. Fixes ship as **small PRs** (one page/area), CI + separate Reviewer. Playwright screenshots where useful.

**Severity:** `high` = wrong/fake user-facing data or broken flow · `med` = polish that misleads or fights settings · `low` = consistency/a11y niceties.

---

## Inventory (routes)

| Route | Feature entry |
| --- | --- |
| `/` | `src/features/dashboard` |
| `/auth` | AuthGate / auth page |
| `/cars`, `/cars/[id]` | `src/features/cars` |
| `/fuel`, `/fuel/[id]` | `src/features/fuel` |
| `/statistics` | `src/features/statistics` |
| `/more` | `src/app/more` |
| `/documents`, `/documents/[id]` | `src/features/documents` |
| `/service`, `/service/[id]` | `src/features/service` |
| `/insights` | `src/features/insights` |
| `/calculators` (+ trip, fuel, fuel-needed, tank-fill, cost-per-km, annual, maintenance, saved) | `src/features/calculators` |
| `/settings` | `src/features/settings` |
| `/offline`, `not-found` | shell fallbacks |

Shell: `AppShell` + `SideNav` / `BottomNav` (`src/components/layout`).

---

## Cross-cutting findings

| Sev | Issue | Where | Suggested fix |
| --- | --- | --- | --- |
| **high** | Car detail **Statistics** show zeros with literal `hint="Placeholder"` — not computed from fuel log | `car-detail-view.tsx` + `EMPTY_CAR_STATS` | Compute `CarStats` from IndexedDB fuel entries for that `carId` (reuse `computeFuelStats`); empty → “—” / “No fuel data yet”, drop Placeholder hints |
| **high** | **Currency ignored** on Statistics + all Calculators (`formatCurrency` / `formatCalcCurrency` default RON) while Fuel uses `useCurrency()` | `features/statistics/**`, `features/calculators/utils.ts:139-149` | Thread settings currency on every money format in these areas |
| **med** | Display units often **hardcoded** `L`, `L/100km`, `km`, locale `"en-US"` despite Settings volume/distance/consumption | dashboard, fuel page, statistics charts/details, cars utils, calculators suffixes | Central formatters that read settings (or document “storage is metric, display converts”); stop hardcoding `"en-US"` |
| **med** | About links: `GITHUB_URL = "https://github.com/"`, `WEBSITE_URL = "https://example.com"`; Privacy “coming soon” | `settings/constants.ts`, About section | Point GitHub at real repo `MrTiKKy/fuel-mate` (or hide link); hide/disable Website/Privacy until real URLs exist — no fake destinations — **done** (#9) |
| **med** | Statistics **PDF export** is a toast placeholder (“coming soon”) | `export.ts:79-87` `exportStatisticsPdfPlaceholder`, `stats-export-bar.tsx:59-70` | Hide PDF button or mark disabled with honest copy; keep CSV/JSON |
| **med** | Accent colors other than teal are disabled “Coming soon” but still in UI | settings Appearance | Keep teal-only until themed CSS vars exist; or remove disabled options |
| **med** | `APP_VERSION` / `APP_NAME` duplicated (`settings/constants` vs `lib/constants/navigation`) | both | Single source of truth (prefer package.json / one module) — **done** (`lib/constants/app.ts` + package.json version) |
| **low** | Bottom nav “More” uses **Settings** icon — collisions with Settings in More menu | `navigation.ts` | Distinct icon (e.g. `Menu` / `LayoutGrid`) |
| **low** | Mixed RO/EN copy (AuthGate Romanian, rest English) | AuthGate vs app | Pick one product language per surface or i18n later |
| **low** | Form `placeholder` text is fine; not fake data | forms | No change |
| **low** | Notification prefs / service notification helper are local toggles without delivery | settings + `service/services/notifications.ts` | Keep as prefs; copy should not promise push until implemented |

---

## Per-page findings

### Shell / nav (`AppShell`, `/more`, `/offline`, `not-found`)

| Sev | Issue | Fix |
| --- | --- | --- |
| low | Mobile bottom nav 5 items; long titles can feel cramped (`text-[10px]`) | Spot-check i18n/length; keep touch targets |
| low | Sidebar brand “G+” is strong; header heights CSS vars — OK | — |
| **med** | Viewport locked zoom (`maximumScale: 1`, `userScalable: false`) | Allow pinch-zoom — **done** (`layout.tsx` viewport) |
| low | Decorative SideNav icons / active pill | `aria-hidden` — **done** |
| low | `/more` Backup card → `/settings#backup` | `id="backup"` already on Settings section — verify scroll-into-view UX on mobile |
| low | Offline / 404 empty states are clear | Keep |

### Auth / AuthGate (`/`, gate overlay)

| Sev | Issue | Fix |
| --- | --- | --- |
| med | Guest vs cloud copy is good; loading/migrate phases OK | — |
| low | Signup name placeholder “Andi”; mixed RO copy | Neutral placeholders; language consistency |
| low | Password `minLength={6}` — document vs stronger policy later | OK for now |

### Home `/` (dashboard)

| Sev | Issue | Fix |
| --- | --- | --- |
| med | Summary / monthly cards hardcode `L/100km` and `"en-US"` | Use settings-aware formatters |
| low | Good empty states (no cars / no fuel / no activity); skeleton + PTR | Keep |
| low | Quick actions grid 2×2 fine on mobile; desktop still 2-col in content column | Optional 4-col on wide |
| low | Reminder / documents / insights sections depend on real IDB — OK | — |

### Cars `/cars`, `/cars/[id]`

| Sev | Issue | Fix |
| --- | --- | --- |
| **high** | Detail stats are **fake zeros + Placeholder** | Wire to fuel entries (priority fix #1) |
| med | Avg. consumption on detail mixes profile field vs computed stats | Prefer computed from fuel when entries exist; else profile or “—” |
| low | List empty + FAB OK; detail actions grid OK on sm+ | — |
| low | Detail hero license plate mono uppercase — fine | — |

### Fuel `/fuel`, `/fuel/[id]`

| Sev | Issue | Fix |
| --- | --- | --- |
| med | Stat cards hardcode `L` / `L/100km` / `en-US` | Settings-aware units |
| low | Empty: no car / no entries — good CTAs | — |
| low | Vehicle select lacks visible `<label>` (placeholder only) | Add `aria-label` or Label |
| low | FAB hidden when no cars — correct | — |

### Statistics `/statistics`

**Sources:** `src/app/statistics/page.tsx` → `src/features/statistics/**`. Charts are **data-driven** from IndexedDB fuel (`buildMonthlySeries` / `buildConsumptionTrend` / `buildCostByVehicle`) — **no demo chart series**.

| Sev | Issue | File:line | Suggested fix |
| --- | --- | --- | --- |
| **high** | Load `error` is set in the hook but never rendered — failed IDB read looks like empty stats | `use-statistics.ts:22-45`, `statistics-page-client.tsx:43-60` (omits `error`) | Surface error + retry via `refresh`; do not fall through to “No statistics yet” — **done** |
| **high** | Currency displays ignore Settings — `formatCurrency(v)` defaults to RON; Fuel correctly uses `useCurrency()` | `statistics-page-client.tsx:128-139`, `stats-charts.tsx:71,157,219`, `stats-details.tsx:40,83,106`, `vehicle-comparison-grid.tsx:32` | Pass `useCurrency()` into every `formatCurrency` call |
| **high** | Inline stats insights default `currency = "RON"`; selectors never pass currency | `services/insights.ts:25`, `selectors.ts:64-68` | Thread app currency into `generateInsights` / `buildStatisticsSnapshot` |
| **med** | PDF export looks real but only toasts “coming soon” | `export.ts:79-87`, `stats-export-bar.tsx:59-70` | Hide or `disabled` + honest label; keep CSV/JSON — **done** (#10) |
| **med** | Fuel cost history always maps `station: undefined` → UI always **“No station”** even when legacy `fuelStation` exists | `series.ts:186-196`, `stats-details.tsx:36`, `types/index.ts:70` | Map `entry.fuelStation`; if absent, omit station text — **done** |
| **med** | Mixed locales: `"en-US"` liters/stops vs `ro-RO` distance/currency; insights mix both | `statistics-page-client.tsx:145,156`, `stats-charts.tsx:99,185`, `insights.ts:77` vs `:105` | One locale from settings / browser; stop hardcoding |
| **med** | Custom period with empty From/To = all time; no From≤To check | `filters.ts:53-60`, `stats-filters-bar.tsx:81-107` | Require both dates or show guidance; reject inverted ranges — **done** |
| **med** | Cost pie has no legend — one vehicle = unlabeled donut | `stats-charts.tsx:194-225` | Add `Legend` or list; hide pie when `< 2` vehicles — **done** |
| **med** | History hard-truncates to 12 with no “show more” | `stats-details.tsx:28,53` | Expand control or link to `/fuel` — **done** |
| **med** | Overview is 7 cards → awkward last row on `md`/`lg` grids | `statistics-page-client.tsx:115-159` | 6 metrics, or deliberate 2×3 / 4+3 layout |
| **low** | Filter labels not associated (`htmlFor`) | `stats-filters-bar.tsx:34-36,58-60` | Wire `htmlFor` / `aria-labelledby` — **done** |
| **low** | Summary icons inconsistent (3 of 7 missing) | `statistics-page-client.tsx:116-158` | Icons on all or none |
| **low** | Hardcoded dark chart tooltip colors; ChartCard lacks `aria-label`; `AnimatedNumber` ignores reduced motion | `stats-charts.tsx:27-43`, `chart-card.tsx:36-41`, `animated-number.tsx:13-39` | CSS vars; label charts; respect `prefers-reduced-motion` |
| **low** | Page “Insights” duplicates `/insights` with a weaker separate engine — no cross-link | `statistics-page-client.tsx:171-176`, `services/insights.ts` vs `features/insights` | Rename to “Highlights”, deep-link, or one engine |
| **low** | Expandables: `aria-expanded` OK, missing `aria-controls` | `stats-details.tsx:136-150` | Add panel `id` + `aria-controls` — **done** |

### Documents `/documents`, `/documents/[id]`

| Sev | Issue | Fix |
| --- | --- | --- |
| low | Requires vehicle empty state — good | — |
| low | Filter card dense on narrow screens (2-col selects) | Stack on xs if cramped |
| low | Attachment size display OK | — |
| low | Search/select placeholders are UI chrome, not fake data | — |

### Service `/service`, `/service/[id]`

| Sev | Issue | Fix |
| --- | --- | --- |
| low | Stats from real records; empty/list patterns mirror fuel | Ensure no-cars empty matches fuel tone |
| low | Filters bar a11y labels | Add `aria-label` on search/selects |
| low | Filtered-empty looked like true-empty | Distinct copy + **Clear filters** CTA — **done** |
| low | Reminder notifications not actually scheduled | Copy honesty in Settings |

### Insights `/insights`

**Sources:** `src/app/insights/page.tsx` → `src/features/insights/**`. Rules evaluate **real** fuel/service/documents (`rules/index.ts`); unlock gates are local math — **no mock insight list**. Currency is wired via `useCurrency()` in `use-insights.ts` (good).

| Sev | Issue | File:line | Suggested fix |
| --- | --- | --- | --- |
| **med** | Locked state has **no CTA** and **no progress** toward unlock (fuel count / months), despite unlock object exposing those fields | `insight-card.tsx:57-65`, `generator.ts:13-47`, `insights-page-client.tsx:32` | Show progress (`fuelEntries`/`monthsOfData` vs mins) + links to `/fuel` or `/service` |
| **med** | Hook swallows load failures — no `error` state / retry (unlike statistics hook) | `use-insights.ts:29-50` | Catch → set error; page shows retry |
| **med** | Insight cards are non-actionable (document expiry / maintenance gap don’t deep-link) | `insight-card.tsx:12-54`, rules e.g. `rules/index.ts:317-382` | Optional CTA by category → `/documents`, `/service`, `/fuel` |
| **med** | Consumption copy hardcodes `L/100km` | `rules/index.ts:123` | Respect settings consumption unit |
| **med** | Unlock math uses magic `MIN_MONTHS=3`, `MIN_FUEL/EXPENSES=10`, ~30-day months; copy says “about 3 months” but documents don’t count toward unlock | `generator.ts:9-37`, `insight-card.tsx:62` | Named constants shared with copy; clarify expenses = fuel+service only |
| **low** | Empty-unlocked (“Looking good”) has no next-step CTA | `insights-page-client.tsx:34-41` | Soft CTA to keep logging |
| **low** | Severity/category badges are raw tokens (`vehicle_health`, `critical`) — dense on mobile | `insight-card.tsx:31-45` | Human labels; consider icon-only severity on xs |
| **low** | Loading skeleton has no `aria-busy` (stats skeleton does) | `insights-page-client.tsx:24-29` vs `stats-skeleton.tsx:5` | Match stats a11y pattern |
| **low** | Dashboard “Learn more” for locked insights just reopens same locked page | `insights-dashboard-section.tsx:57-63` (outside route but same feature) | Point to fuel/service logging instead |

### Calculators hub + tools + saved

**Routes:** `/calculators`, `/fuel`, `/trip`, `/annual`, `/fuel-needed`, `/tank-fill`, `/cost-per-km`, `/maintenance`, `/saved`. Math is pure (`utils.ts`) — **no fake result series**. Main fake/magic risks are **currency**, **defaults**, and **missing car prefill**.

| Sev | Issue | File:line | Suggested fix |
| --- | --- | --- | --- |
| **high** | `formatCalcCurrency` hardcodes `currency = "RON"` / `locale = "ro-RO"` — all calculator results ignore Settings | `utils.ts:139-149`; every `*calculator.tsx` result row | Accept currency from `useCurrency()` (or format via shared formatters) |
| **high** | Trip split `passengers: "2"` makes `hasInput` always true → Reset always enabled; empty trip still “dirty” | `trip-split-calculator.tsx:14-17,29`, `use-calculator-fields.ts:18-21` | Default passengers `""` or exclude default-only fields from `hasInput` |
| **med** | No prefill from active car (tank capacity, avg consumption, last price) — empty magic blanks | all `INITIAL` blocks e.g. `fuel-cost-calculator.tsx:15-19`, `tank-fill-calculator.tsx:15-19` | Prefill from active car + recent fuel entry when available — **done** (`prefill.ts` + session mapping; skips `?saved=`) |
| **med** | Input suffixes hardcoded `km` / `L` / `L/100km` / `/L` (no currency symbol on price) | e.g. `fuel-cost-calculator.tsx:77-97`, `tank-fill-calculator.tsx:82-103` | Settings-aware units; price suffix `${currency}/L` |
| **med** | Results toolbar Save/Reset/Copy can overflow narrow widths (`w-[5.75rem]` Save) | `calculator-shell.tsx:150-193` | Icon-only under `sm`, or wrap actions under title — **done** |
| **med** | Saved card action **“Copy”** duplicates the calculation; shell **Copy** writes clipboard — same word, different verbs | `saved-calculation-card.tsx:100-107` vs `calculator-shell.tsx:180-192` | Rename list action to “Duplicate” — **done** |
| **med** | Hub tip uses emoji `⭐` (product elsewhere uses Lucide) | `calculators-hub.tsx:47` | Lucide `Star` inline or “Tap Save/star” — **done** |
| **med** | Custom weights field `placeholder=" "` (space) — floating label only; easy to miss optional semantics | `trip-split-calculator.tsx:112-123` | Real example placeholder when floated, or helper only |
| **med** | Magic caps: passengers `> 20`, tank percent `> 100` silent fail → “—” with no inline error | `trip-split-calculator.tsx:35-44`, `tank-fill-calculator.tsx:37-46` | Inline validation message under field — **tank % done** (passengers in #20) |
| **low** | DOM still contains text **“Saved as placeholder”** (opacity-0 + `aria-hidden`) | `calculator-shell.tsx:145-147` | Use `\u00a0` / empty string — **done** |
| **low** | Maintenance cost-per-km shows prose “Add yearly distance” inside result value cell | `maintenance-cost-calculator.tsx:69-74` | Keep “—” + helper under field |
| **low** | Saved filter select lacks visible label | `saved-calculations-page-client.tsx:59-77` | `aria-label="Filter by calculator"` |
| **low** | `?saved=` restore fails silently if id/type mismatch | `use-calculator-session.ts:25-38` | Toast “Saved calculation not found” |
| **low** | Annual `/12` monthly projection is fine math; ensure copy says “even monthly” | `utils.ts:72`, `annual-fuel-calculator.tsx:57-58` | Optional clarifying subtitle |

### Settings `/settings`

| Sev | Issue | Fix |
| --- | --- | --- |
| **med** | Fake GitHub / Website / Privacy placeholders | Real URL or remove (see cross-cutting) — **done** (#9) |
| med | Accent “coming soon” clutter | Teal-only until ready |
| low | Guest CTA / cloud account rows — good | — |
| low | Backup section: confirm `id="backup"` for More deep-link | Add if missing |
| low | Version badge vs BUILD_VERSION rarely shown | Show build in About or drop unused constant |

---

## Hardcoded / fake data checklist (actionable)

| Item | Status | Action |
| --- | --- | --- |
| Car detail fuel/distance/cost stats | **Fake** | Compute from IDB — **done** (#8) |
| Settings GitHub / Website | **Fake URLs** | Real or hide — **done** (#9; Website removed) |
| Privacy About row | Placeholder | Hide or real policy page (in-repo static OK) — **done** (#9; removed) |
| Statistics PDF | **Stub** | Hide/disable button — **done** (#10) |
| Statistics chart series | **Real** (IDB) | Keep; fix empty/legend only |
| Statistics “No station” | **Fake/misleading** | Drop or map `fuelStation` — **done** (#16 open) |
| Statistics / calculators currency | **Hardcoded RON** | `useCurrency()` — **done** (#11) |
| Stats inline insights locale | Mixed `en-US`/`ro-RO` | Unify — partly via #11 |
| Insights rule list | **Real** (engine) | Keep; add progress/CTAs — **done** (#17 open) |
| Insights unlock thresholds | Magic `3` / `10` | Named constants + UI progress — **done** (#17 open) |
| Accent non-teal | Stub | Hide options — **done** (#9; teal-only) |
| Units display | Hardcoded metric labels | Wire to settings formatters — **done** (#11) |
| Calculator trip `passengers: "2"` | Magic default | Don’t count as user input — **done** (#20 open) |
| Calculator results currency | **Hardcoded RON** | Pass settings currency — **done** (#11) |
| Calculator catalog / hub hint | Config constants | Keep; replace ⭐ emoji — **done** (#18 open) |
| APP_VERSION / APP_NAME duplication | Duplicated | Single module — **done** (#22) |
| Nav labels | Config constants | Keep as named constants |

---

## Prioritized fix order (small PRs)

Global (other areas):

1. **Cars detail — real stats from fuel log** (high; fake data) → branch area: `cars` detail — **done** (#8)  
2. **Settings About links + accent honesty** (med; fake URLs / coming-soon clutter) — **done** (#9)  
2b. **APP_VERSION / APP_NAME single source** — **done** (#22; `lib/constants/app.ts`)

**Statistics / Insights / Calculators only** (this deep-dive):

3. **Currency pass — Statistics + Calculators** (high) — thread `useCurrency()` through stats formatters + `formatCalcCurrency`; stop RON defaults on these screens  
4. **Statistics honesty** (high/med) — surface load `error`; hide/disable PDF stub; stop “No station” fake line (`series.ts` / `stats-details.tsx`) — **done** (PDF in #10; error/station/history in honesty PR)  
5. **Trip-split default passengers** (high) — fix `hasInput` / Reset always-on from `passengers: "2"` — **mitigated** (`hasInput` diffs Reset baseline; default `2` no longer forces dirty)  
6. **Insights locked UX** (med) — progress meters + CTA to `/fuel`/`/service`; error+retry on hook  
7. **Stats filters & charts polish** (med) — custom date validation; pie legend / hide single-vehicle; history “show more”; locale unify — **date/pie/htmlFor/history done**; locale unify still open (#11)  
8. **Calculators prefill + units + overflow** (med) — active-car tank/consumption/price (**prefill done**); settings suffixes; toolbar responsive; rename Saved “Copy” → “Duplicate” — **overflow/Duplicate/hub star done**; units suffixes still open (also #11)  
9. **a11y pass** (low) — filter `htmlFor`, chart labels, `AnimatedNumber` reduced-motion, insights skeleton `aria-busy`, drop “Saved as placeholder” text — **placeholder done**  


10. **Nav More icon / AuthGate language** (low; outside these three areas)

After each merge, tick the item here and in `docs/roadmap.md`.

---

## Out of scope this phase

- Incremental sync API / durable outbox (deferred per Andi)  
- Implementing paid push notifications, custom domains, Vercel env  
- Full i18n framework  
- Serwist / PWA install QA (separate device pass)
