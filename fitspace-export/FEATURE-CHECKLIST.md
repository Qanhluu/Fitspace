# FITSPACE acceptance checklist

This checklist records source-level verification separately from real-device and hosted-service acceptance. A feature is not marked complete until the listed acceptance evidence exists.

## Verified in this source checkout

- [x] Nutrition dashboard logs calories and macros by date and breakfast/lunch/dinner/snacks; supports water, editable targets/off mode, 7-day totals, frequent foods, saved meals, custom-food CRUD and household portion conversion.
- [x] Mifflin–St Jeor calculation documents the equation and 1.20/1.375/1.55/1.725 activity assumptions; adult validation, optional targets and conservative deficit limits remain in place.
- [x] Offline EN/VI food catalogue includes Vietnamese dishes and accent-insensitive bilingual search; the USDA FoodData Central rice row is separately sourced and other starter foods are visibly estimates.
- [x] Existing diary records retain the original storage key and are normalized without dropping logged calories/macros; account data remains scoped by authenticated user.
- [x] Nutrition writes schedule debounced account snapshot sync and use ETag comparison to avoid silently overwriting a cloud revision. Source-level behavior is implemented; live R2/auth conflict acceptance remains pending.
- [x] Added nutrition unit coverage for serving conversions, seven-day actual-entry trends, legacy record retention and catalog sources/search; all 33 Node tests pass.
- [x] Service-worker cache is `fitspace-v27`, including `nutrition-foods.js`; all static cache paths exist.
- [ ] Cross-device account sync, first-time restore/conflict UX and offline retry behavior are not yet verified against live Firebase/R2 accounts or on multiple devices.
- [ ] Nutrition flow and 320px mobile layout have not yet been reviewed in a live browser or on iOS/Android; photos stay on-device and nutrition values are not inferred from photos.

- [x] Progress date filters cover rolling 7/30/90-day windows, calendar 6-month/1-year windows, and all history; frequency, weekly goal progress and consistency are derived from saved sessions.
- [x] Exercise histories distinguish external load and reps; lifetime PR events are filtered to the selected period and link to source workout records.
- [x] Weekly muscle balance counts completed working sets only, shows primary sets separately, and applies a documented 0.5 effective-set credit to secondary muscles.
- [x] External load volume, bodyweight repetitions, band repetitions and timed work are reported in separate units; only saved workout durations contribute to duration analytics.
- [x] Existing nutrition weigh-ins are reused; optional weight/body measurements are validated and saved without replacing the nutrition profile or meal log.
- [x] EN/VI Progress dictionary keys have parity; the analytics module remains in the current `fitspace-v27` offline shell.
- [x] Progress analytics and body-entry unit tests pass as part of the 33-test suite.
- [x] FITSPACE Site version 30 is deployed at the existing public URL; Progress was previously reviewed on desktop. Nutrition visual/device acceptance remains pending.
- [x] Adaptive workout generator accepts the six requested duration choices, multiple equipment options, location, effort preference, and optional fatigue/soreness self-report.
- [x] Equipment swaps use routine/library alternatives and prioritize movement-pattern and primary-muscle similarity; logged user performance informs duration and candidate ranking.
- [x] Time adaptation reduces lower-priority accessory sets/exercises before key compound work and reports when its minimum safe version still exceeds the selected time.
- [x] Duration estimator accounts for repetitions or hold time, sets, rest intervals, transitions, a warm-up allowance, and actual logged repetitions when available.
- [x] Preview supports exercise replacement, exercise removal, and set edits; accept starts a session-only variation, reject discards it, and unit coverage confirms the source routine object is not mutated.
- [x] Fatigue and soreness stay optional, are treated as self-reports, and do not produce a recovery score.
- [x] Adaptive generator entry points are connected to Today and Train, user settings are persisted in their local workout data, and the module remains in service-worker cache `fitspace-v27`.
- [x] All 33 Node tests pass; JavaScript syntax checks, `git diff --check`, and Worker site build pass.
- [x] 123 unique exercise IDs have English and Vietnamese names and guides; the original 112 IDs are preserved for existing routines and history.
- [x] Every catalog exercise has a supported movement pattern, difficulty, valid alternative references, and explicit media state; no remote or unlicensed media is used.
- [x] Existing generic guide templates were replaced by localized, movement-pattern-specific steps, breathing cues, and technique errors.
- [x] English and Vietnamese exercise search, including accented/unaccented Vietnamese, and combined muscle/equipment/difficulty filters pass unit tests.
- [x] The interactive front/rear muscle selector, favorites, recent exercise state, and per-user performance history are connected in the library source.
- [x] Custom exercise validation requires bilingual guidance and valid metadata; custom entries are stored separately and do not mutate the shared catalog.
- [x] Kettlebell and resistance-band catalog entries are integrated with alternatives, session logging, and equipment-specific progression behavior.
- [x] Exercise catalog checks pass within the current 33-test suite; modified JavaScript syntax checks, `git diff --check`, and Worker site build pass.
- [x] Site version 21 was published to the existing public FITSPACE URL and deployment returned `succeeded`.
- [x] Sample routine exercise references resolve to the exercise catalog and have EN/VI routine names.
- [x] The app, account, and nutrition dictionaries have matching EN/VI keys and non-empty copy.
- [x] Nutrition calculations reject invalid macro splits and keep the planned reduction within the model's configured cap.
- [x] Workout-history import validates date and exercise IDs; repeat imports do not duplicate matching sessions.
- [x] Rule-based overload uses comparable exercise/equipment/rep-scheme history; load increases require two configured top-range sessions with acceptable RPE/RIR; focused tests cover regression, missing effort, increments, substitutions, bodyweight, assisted and timed movements.
- [x] Recommendation UI is connected to saved history on Today, Active Workout and Progress, with Accept/Edit/Dismiss controls; accepting only changes uncompleted sets or queues a matching future session (source review and unit tests).
- [x] Canvas movement guidance draws a still pose while paused and schedules animation frames only during playback.
- [x] PWA source includes standalone manifest metadata and pre-caches the app shell.
- [x] Every service-worker pre-cache path exists in this source checkout; cache version is `fitspace-v27` and includes the exercise library, adaptive workout and nutrition modules.
- [x] Design tokens cover requested dark palette plus semantic colors; light theme and persistent five-destination navigation are wired in source.
- [x] Source tests check primary, secondary, and selected-control text contrast against the dark/light backgrounds and surfaces against WCAG AA thresholds used in the test.
- [x] Worker route tests verify guest account response, unauthorized snapshot rejection, invalid auth origin rejection, and unknown-route 404.
- [x] Firebase auth credentials are exchanged server-side and session tokens are placed in Secure, HttpOnly, SameSite cookies (source review).
- [x] Account snapshots are user-keyed, size-limited, revision-checked, and validated before R2 storage (source review).
- [x] Today dashboard calculations derive weekly calendar status, same-period workout totals, completed working sets, missed scheduled sessions, and load PR events from saved history (unit tests).
- [x] Recovery check-in is a user-entered local self-report with no computed recovery score (source review).
- [x] Onboarding split selection, editable localized routine generation, equipment filtering, and routine JSON validation pass focused unit tests.
- [x] Active workout session logic pre-fills from latest logged sets, validates completed values, classifies warm-up/working/drop sets, reorders/adds exercises, and computes unique completion summaries (unit tests with stored-history fixtures).
- [x] Draft JSON round-trip preserves completed sets and rest deadline across a simulated reload; workout completion rejects duplicate IDs and empty/invalid submissions (unit tests).

## Implemented in code; acceptance remains pending

- [ ] Sign-up, sign-in, password reset, token refresh, sign-out, and cross-account isolation against the live Firebase project.
- [ ] Save/load conflict handling and rollback using two real accounts/devices against the configured R2 bucket.
- [ ] Workout creation, editing, set entry, rest alerts, swaps, history, backup, and analytics through a real browser UI session.
- [ ] Active workout UI on 320px/desktop, touch-completion, actual app-close/reopen, offline session logging, audio/vibration permissions, and finished-summary rendering on iOS Safari and Android Chrome.
- [ ] Meal photo capture, IndexedDB persistence, and photo cleanup on supported iOS/Android browsers.
- [ ] Offline refresh and PWA update behavior after deploying a new service-worker cache version.
- [ ] Install prompts and the iOS Safari/Android Chrome instructions on actual devices.
- [ ] Responsive layout and accessibility review with keyboard navigation, screen readers, contrast checks, and reduced-motion preference.
- [ ] EN/VI coverage across every screen, modal, validation error, install state, and exercise guide in rendered UI.
- [ ] Exercise Library map/filter behavior, custom exercise creation, accessibility, and catalog history display in a real browser/device.
- [ ] Adaptive workout modal, field changes, customization controls, acceptance/rejection and responsive layout in a real browser/device.
- [ ] Today dashboard layout and all new check-in/calendar states in rendered desktop and mobile UI.
- [ ] First-visit onboarding, language switching during the wizard, skip/create/import paths, Profile preference editing, and account-optional guest access in rendered UI.
- [ ] Usability test confirms a new user can reach and start the first workout in approximately three minutes.

Browser automation was attempted with Playwright, but this environment's `/usr/bin/chromium` wrapper points to the missing `/usr/lib/chromium/chromium` binary. No desktop or mobile visual acceptance result is claimed.

## Known product and architecture gaps

- [ ] Nutrition changes queue automatic debounced cloud snapshots when signed in and online; they require an existing cloud revision or an empty snapshot and stop on ETag conflict. Real Firebase/R2 conflict and retry behavior remains unverified. Workout/routine sync remains user-initiated, and browser background execution is not guaranteed.
- [ ] Workout data is stored in localStorage. Photos use IndexedDB. Cloud snapshots are stored in R2; Firebase Authentication is not the workout database.
- [ ] Recovery check-ins are stored locally with workout data and are not included in account cloud snapshots.
- [ ] UI, business logic, and storage are split into modules, but `app.js` remains a large screen renderer and delegated event handler. Further extraction should follow tested screen boundaries.
- [ ] No CI pipeline, browser automation suite, migration framework, or automated dependency/security scanner is configured in this source folder.
- [ ] Privacy notice, account deletion/data export policy, production observability, and support flows need product/legal review before a public commercial launch.
- [ ] The platform's legacy ChatGPT sign-out link may still appear for sessions authenticated by the hosting platform; email/password FITSPACE auth does not require it.
