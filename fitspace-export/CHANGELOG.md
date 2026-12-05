# Changelog

## 2026-12-04 — FITSPACE Nutrition module

- Reworked the nutrition screen into a bilingual daily dashboard with logged calories, protein/carbohydrate/fat, configurable targets, per-day water tracking, four meal slots, a 7-day logged-food trend, frequent foods, saved meals and optional weigh-ins.
- Added an adult-only Mifflin–St Jeor calculator with the equation and activity multipliers explained in the UI. Estimated intake targets remain optional, adjustable and capped; the module states that values are not medical prescriptions and includes referral guidance for higher-risk circumstances.
- Added an offline bilingual starter food catalogue covering cơm, phở, bún, bánh mì, home-cooked dishes, drinks and basic ingredients. Only the cooked rice record is tagged as USDA FoodData Central reference data; mixed Vietnamese dishes and other starter values are labeled estimates because recipes and portions vary. Users can search without Vietnamese diacritics, log g/ml/household servings, and create/edit/delete personal foods and meals.
- Preserved the existing nutrition localStorage key and migrated prior diary entries in memory without deleting them. Food logs, custom foods, goals, water and favorites remain account-scoped. Signed-in nutrition changes now use debounced account snapshots with ETag checks; conflicting cloud revisions are surfaced instead of overwritten. Initial cross-device setup still requires loading or saving the account copy. Meal photos remain device-only.
- Added focused unit tests for household portion conversion, weekly logged-day totals, legacy diary preservation, accent-insensitive Vietnamese food search and honest source labels. Bumped the service-worker cache to `fitspace-v27` and added the food catalogue to the offline shell.
- Verification: all 33 Node tests pass; edited modules pass `node --check`; `git diff --check` and the Worker site build pass. Published as Site version 30 to the existing public FITSPACE URL; deployment returned `succeeded`. Live account/R2 sync, production authentication, browser rendering, and physical iOS/Android offline acceptance remain pending.

## 2026-12-04 — Progress analytics dashboard

- Replaced the weekly volume-only Progress screen with bilingual analytics and date filters for 7, 30 and 90 days, 6 months, 1 year, and all time. Session frequency shows completed week/month counts and current weekly-goal progress; consistency is calculated against every week in the selected period, including weeks with no workouts.
- Added actual saved-duration trends, exercise-level top working-set load and rep history, and lifetime PR events filtered to the selected display period. Workout-history rows open the underlying logged sets.
- Added an interactive current-week muscle balance view based on completed working sets. Primary groups count as 1; secondary groups are separated and contribute 0.5 effective set. Warm-ups are excluded.
- Kept external load × reps, bodyweight reps, band reps, and timed work in separate units. Historical nutrition weigh-ins are reused; optional weight and circumference entries are saved in the same existing nutrition record without replacing meals or profile settings. No muscle-growth claim is inferred from volume or body trends.
- Weekly insight copy is generated from current-week completed data; overdue routine text is shown only when routine identity is available in the week logs. Added meaningful first-workout and no-data states.
- Added focused tests for date ranges, modality-specific volume, working/secondary muscle sets, records, duration, measurement validation and localized keys. Bumped service-worker cache to `fitspace-v26` and added the analytics module to its offline pre-cache.
- Verification: all 31 Node tests pass; changed JS modules pass `node --check`; `git diff --check` and `python3 server/build-site.py` pass. FITSPACE Site version 27 deployed successfully. Live desktop browser review confirmed the Progress screen and EN/VI copy, the no-history state, and service-worker refresh to the latest code. Physical mobile-device and offline-in-gym acceptance remain unverified.

## 2026-12-04 — Adaptive Workout Generator

- Added a per-session adaptive planner from Today and Train. Users can select 15/20/30/45/60/90 minutes, available equipment, training location, preferred effort and optional fatigue/soreness self-reports.
- The generator uses the selected routine, actual exercise catalog and logged history. It prefers linked Smart Swap alternatives, then ranks compatible exercises by movement pattern and primary/secondary muscle overlap; recent history informs candidate ranking and duration estimates.
- Time handling reduces sets on lower-priority accessories, then removes lower-priority exercises while preserving key compound work where possible. Duration estimates include work time, logged/target repetitions, rest periods, transitions and a warm-up allowance; the app warns when a safe short version still exceeds the selected time.
- Added an editable preview with exercise choices, include/remove controls, set counts, estimated time and localized reasons. Accept starts only the session variation; the stored routine is not modified. Reject closes the preview without saving the selection.
- User-selected generator defaults persist in the user's local workout profile and are seeded from existing onboarding equipment/location preferences. Accepted sessions retain adaptation settings and change metadata alongside their ordinary history entry.
- Fatigue/soreness are optional self-reports; only moderate/high inputs trigger conservative adjustments. No recovery score or medical claim is generated.
- Added EN/VI UI coverage, responsive modal styles, tests for substitutions, original routine immutability, time pruning, duration inputs, history-informed estimates, self-report behavior and Today/Train/PWA wiring. Service-worker cache is `fitspace-v24`.
- Verification: all 29 Node tests pass, changed JavaScript syntax checks and `git diff --check` pass, and the Worker site build succeeds. Browser/device rendering, screen-reader use and offline workout operation remain unverified.
- Existing routines, accounts and workout history are retained.

## 2026-12-04 — Exercise Library expansion and redesign

- Audited the existing exercise catalog before editing: 112 IDs were unique and already referenced by routines, workout history, PRs, Smart Swap and progression. All prior IDs and stored history keys remain unchanged.
- Expanded the catalog to 123 exercises with kettlebell and resistance-band options, plus structured movement pattern, difficulty and up to three catalog-linked alternatives for every entry.
- Replaced generic generated setup cues on the existing program catalog with localized, movement-pattern-specific steps, breathing guidance and common technique errors. Added bilingual names and full guides for the new exercises.
- Added English and Vietnamese search with accent-insensitive normalization, multi-select muscle/equipment/difficulty filters, front/rear interactive anatomy filters, favorites, recent exercises and per-user performance history.
- Added validated custom exercise creation in account/device-scoped data; custom entries can be used in routines and active sessions without modifying the shared catalog.
- Kept exercise demonstration media empty unless a local media item has explicit license metadata. Existing procedural motion remains available only for exercises with a defined motion profile; no external image or unlicensed GymVisual clip is hotlinked.
- Added unit tests for catalog integrity, preserved IDs, alternatives, metadata, localized search, combined filters, custom exercise validation and catalog isolation. Bumped the service-worker cache to `fitspace-v23` and pre-cached the new module.
- Verification: all 25 Node tests pass, modified JavaScript modules pass `node --check`, `git diff --check` is clean, and `python3 server/build-site.py` succeeds. Browser/device rendering, screen-reader behavior, and actual gym/offline use remain unverified.
- Published as Site version 21 to the existing public FITSPACE URL; the deployment returned `succeeded`.

## 2026-12-04 — Rule-based progressive overload engine

- Replaced the one-session load suggestion with an explainable double-progression engine. Load increases require the configured number of comparable sessions (default two), all planned working sets at the upper rep limit, and recorded acceptable RPE or RIR.
- Recommendations use the same exercise ID, equipment, unilateral setting, set count and rep range. Smart Swap therefore reads the substitute exercise's own history; missing or incomparable data never triggers an automatic increase.
- Added gradual rep recommendations, cautious hold/reduction logic when effort is high or complete-session performance declines, and separate bodyweight, assisted-load and timed-hold behavior. Drop and warm-up sets are excluded from progression comparisons.
- Added localized recommendation cards to Today, Active Workout and Progress, each showing suggested load/reps or duration, the reason, relevant previous performance and Accept/Edit/Dismiss actions. Accepted values affect only uncompleted current sets or queue for the next matching session; completed history remains unchanged.
- Added Profile settings for session threshold, maximum acceptable RPE and equipment increments. Defaults use the smallest available exercise/equipment increment; timed holds progress duration rather than external load.
- Added unit coverage for repeated progression, rep building, high effort/regression, missing effort/history, RIR, equipment increments, substitutions, unilateral/scheme comparability, bodyweight, assisted and timed movements, and history immutability.
- Bumped the service-worker cache to `fitspace-v22` so installed clients fetch the new engine and UI.
- Verification: all 23 Node tests and syntax checks for modified JavaScript modules pass. Browser rendering, device notifications/haptics, and real iOS/Android gym usage remain unverified.
- No workout records, accounts, storage keys, or existing user routines were removed or migrated.

## 2026-12-04 — Active workout logging (workspace source)

- Rebuilt the in-session screen as a compact list of localized exercise cards with the exercise demo, primary/secondary muscle labels, comparable previous performance, recommended weight and rep range, and set rows.
- Added prefilled set values, optional RPE/RIR, 44px completion/removal controls, warm-up/working/drop-set types, exercise reordering, exercise insertion, and rest adjustments/skip without obscuring set entry.
- Smart Swap now starts from the selected replacement exercise's own comparable history and preserves mapped routine prescriptions; it no longer carries unrelated working-set values into the substitute movement.
- Active sessions retain their original start time and locally saved set entries/rest deadline through reload; completion is validated and guarded by a stable session ID to prevent duplicate records.
- Workout summary now calculates elapsed time, working/drop/warm-up counts, working/drop volume, load PRs and volume/set/duration comparison with the last session of that routine.
- Added pure session logic and real-history fixture tests for prefill, progressive overload, invalid inputs, reload round-trip, classifications, volume, PRs, comparison and duplicate completion.
- Bumped the service-worker cache to `fitspace-v21` and pre-cached `workout-session.js` for offline workout use.
- Verification: all 17 Node tests pass; real-device interaction, visual regression, audio/vibration behavior and actual airplane-mode testing remain pending.
- Existing workout storage keys and saved history format remain in use; no account or historical data was removed or migrated.

## 2026-12-04 — Personalised onboarding (workspace source)

- Added a four-step EN/VI onboarding flow for goals, experience, weekly availability, session duration, training location, equipment, movement preferences and optional notes. No age, body measurements, account or permissions are requested.
- Recommended editable Full Body, Upper/Lower, PPL + Upper/Lower or twice-weekly PPL starter schedules based on available training days; starter exercises filter by selected equipment and use simpler volume/RPE for beginners.
- Added skip-to-explore and create-your-own actions, FITSPACE routine JSON import with a downloadable template, and a clear guest-first explanation of optional manual account sync.
- Added persisted per-account-device onboarding preferences and a Profile action to revisit them. Updating preferences does not silently overwrite existing routines or history; adding a new recommendation preserves existing user routines.
- Bumped the service-worker cache to `fitspace-v20` and added the onboarding module to the offline app shell.
- Source verification: all 14 Node tests passed, including routine recommendation/import cases; JavaScript syntax, 143 static EN/VI app-label references, all 22 service-worker precache paths and CSS brace balance passed. Browser UI/usability testing remains pending; no three-minute usability result is claimed.
- No existing workout history, account records, storage keys or user routines were deleted.

## 2026-12-04 — Source audit and maintainability baseline

- Added a dependency-free Node test runner and focused regression tests for exercise data, EN/VI dictionary parity, nutrition calculations, history import/merge, progression logic, equipment adaptation, Worker API routes, and PWA shell configuration.
- Added an acceptance checklist that separates code-level checks from hosted-service and real-device validation.
- Improved the Vietnamese guest-account copy to use consistent, product-appropriate language.
- Changed Canvas movement guidance to render a still frame while paused and schedule animation frames only during playback.
- Bumped the service-worker cache to `fitspace-v17` so the movement update is fetched on the next deployment.
- Kept the development-only npm manifest out of generated static Worker assets.
- Compared against the previously published source (`a4668d6`): app routing, workout and nutrition storage modules, exercise data, Worker/auth handlers, and CSS were unchanged. Existing storage keys remain intact.
- Final verification: all 9 Node tests passed; JavaScript syntax checks and Worker build passed. Browser UI verification was attempted but the environment's Chromium launcher points to a missing binary, so desktop/mobile UI acceptance remains pending.
- No workout history, account records, storage keys, or existing user data were migrated or deleted.

## 2026-12-04 — Mobile-first product redesign (workspace source)

- Replaced the stylesheet with a token-driven dark/light design system, simplified the dashboard surface, normalized controls/cards/charts/dialogs, and added responsive layouts down to 320px with safe-area-aware bottom navigation.
- Changed the five navigation labels/order to Today, Train, Progress, Nutrition, Profile while preserving existing route IDs and screen functions.
- Added a persisted dark/light appearance control in Profile and synchronized browser theme color; updated the PWA theme/background color.
- Updated the service-worker cache to `fitspace-v18` for the redesign.
- Added a contrast-aware focus token for selected navigation and a separate light-mode chart color. Updated the source acceptance tests and checklist.
- Final source checks: all 10 Node tests passed, JS syntax and Worker build passed, and CSS braces are balanced. Deployment and visual acceptance in a real browser/device remain pending.

## 2026-12-04 — Personalised Today dashboard (workspace source)

- Replaced the generic home dashboard with a schedule-aware Today view: time-of-day greeting, date, active/today/next session state, primary start/resume action, actual duration estimate, weekly target, and a seven-day calendar with completed/planned/rest/missed states.
- Added same-period week-over-week comparison for logged working sets and volume, recent load PRs derived chronologically from workout history, and a next-session/progression recommendation grounded in scheduled routines and previous sets.
- Added direct Nutrition navigation and a local self-reported sleep/energy/soreness check-in. The check-in does not calculate a recovery score and is not included in cloud account snapshots.
- Added pure dashboard helpers and tests for calendar states, missed sessions, next scheduled session, week comparisons, PRs, and recovery lookup. Bumped the PWA cache to `fitspace-v19` and pre-cached the helper module.
- Final source verification: all 11 Node tests passed; JavaScript syntax, Worker build, 121 static EN/VI key references, and CSS brace balance passed. Browser rendering and hosted Firebase/R2 validation remain pending; no dashboard UI acceptance is claimed until those checks run.

## Existing app behavior documented by audit

- Static HTML/CSS/ES-module PWA with service-worker app-shell caching.
- Local workout/routine data in localStorage; food photos in IndexedDB.
- Firebase email/password authentication with server-managed HttpOnly cookies; manual account snapshot sync stored in R2.
- Domain modules exist for exercises, training analytics, nutrition, account, history backups, and movement rendering. The main app shell and interaction dispatch still live in `app.js`.
