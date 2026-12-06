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
| **med** | Display units often **hardcoded** `L`, `L/100km`, `km`, locale `"en-US"` despite Settings volume/distance/consumption | dashboard, fuel page, statistics charts/details, cars utils, calculators suffixes | Central formatters that read settings (or document “storage is metric, display converts”); stop hardcoding `"en-US"` |
| **med** | About links: `GITHUB_URL = "https://github.com/"`, `WEBSITE_URL = "https://example.com"`; Privacy “coming soon” | `settings/constants.ts`, About section | Point GitHub at real repo `MrTiKKy/fuel-mate` (or hide link); hide/disable Website/Privacy until real URLs exist — no fake destinations |
| **med** | Statistics **PDF export** is a toast placeholder (“coming soon”) | `export.ts` `exportStatisticsPdfPlaceholder`, `stats-export-bar.tsx` | Hide PDF button or mark disabled with honest copy; keep CSV |
| **med** | Accent colors other than teal are disabled “Coming soon” but still in UI | settings Appearance | Keep teal-only until themed CSS vars exist; or remove disabled options |
| **med** | `APP_VERSION` / `APP_NAME` duplicated (`settings/constants` vs `lib/constants/navigation`) | both | Single source of truth (prefer package.json / one module) |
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

| Sev | Issue | Fix |
| --- | --- | --- |
| med | PDF export placeholder | Hide/disable until real |
| med | Charts/details hardcode liters / L/100km / en-US | Settings-aware |
| low | Empty / filtered-empty / skeleton / dynamic chart load — good | — |
| low | Insights list from real series — OK | — |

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
| low | Reminder notifications not actually scheduled | Copy honesty in Settings |

### Insights `/insights`

| Sev | Issue | Fix |
| --- | --- | --- |
| low | Locked / empty / list states from real engine — good | — |
| med | Insight strings hardcode `L/100km` | Respect consumption unit when formatting |

### Calculators hub + tools + saved

| Sev | Issue | Fix |
| --- | --- | --- |
| low | Hub cards from `CALCULATORS` constants — OK | — |
| med | Input suffixes hardcoded `L/100km` | Align with settings or label “assumes L/100km storage” |
| low | Shell “Saved as placeholder” is opacity-0 + `aria-hidden` — OK | Prefer empty string |
| low | Saved list filters/empty — check empty CTA | — |

### Settings `/settings`

| Sev | Issue | Fix |
| --- | --- | --- |
| **med** | Fake GitHub / Website / Privacy placeholders | Real URL or remove (see cross-cutting) |
| med | Accent “coming soon” clutter | Teal-only until ready |
| low | Guest CTA / cloud account rows — good | — |
| low | Backup section: confirm `id="backup"` for More deep-link | Add if missing |
| low | Version badge vs BUILD_VERSION rarely shown | Show build in About or drop unused constant |

---

## Hardcoded / fake data checklist (actionable)

| Item | Status | Action |
| --- | --- | --- |
| Car detail fuel/distance/cost stats | **Fake** | Compute from IDB |
| Settings GitHub / Website | **Fake URLs** | Real or hide |
| Privacy About row | Placeholder | Hide or real policy page (in-repo static OK) |
| Statistics PDF | Stub | Hide button |
| Accent non-teal | Stub | Hide options |
| Units display | Hardcoded metric labels | Wire to settings formatters |
| Calculator defaults | Magic numeric defaults in fields | OK if labeled; prefer last-used / active car tank & consumption from IDB where easy |
| Nav labels / calculator catalog | Config constants | Keep as named constants |

---

## Prioritized fix order (small PRs)

1. **Cars detail — real stats from fuel log** (high; fake data) → branch area: `cars` detail  
2. **Settings About links + accent honesty** (med; fake URLs / coming-soon clutter)  
3. **Statistics export bar — hide PDF stub** (med; small)  
4. **Units/formatters pass** (med; shared; may split dashboard / fuel / statistics / insights)  
5. **Nav More icon** (low; shell; `#backup` id already present)  
6. **a11y labels on filter selects** (low; fuel/service/documents)  
7. **Calculators: prefill from active car / settings units** (med/low; after formatters)  
8. **Language consistency AuthGate** (low; product decision)

After each merge, tick the item here and in `docs/roadmap.md`.

---

## Out of scope this phase

- Incremental sync API / durable outbox (deferred per Andi)  
- Implementing paid push notifications, custom domains, Vercel env  
- Full i18n framework  
- Serwist / PWA install QA (separate device pass)
