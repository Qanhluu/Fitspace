# FITSPACE Help release 39

## Source audit

- Today and workout session: inspected routine editor, session start/hide/resume,
  set validation and completion, rest timer, copy previous, session finish and history.
  Routine duplication, editing a finished session and pausing the elapsed clock are
  identified as unavailable.
- Train: inspected exercise lookup, built-in and remote demonstrations, custom
  exercises, swap choices and application, and adaptive session controls.
- Training logic: verified default two-session progression, effort threshold,
  equipment increments and exercise comparability in `training-progress.js`.
- Progress: checked metric definitions against `progress-analytics.js`, Wrapped
  and achievement logic. The glossary distinguishes an estimated 1RM from an
  implemented statistic.
- Nutrition: checked diary serving calculations, water, favorites, custom food,
  TDEE and AI availability against the form and nutrition model.
- Profile: inspected email authentication, verification and reset, sync
  revision checks, export, restore, local scope, reminders and subscription
  status. Google sign-in, a pound toggle and native billing are not documented
  as available controls.
- Public plans: inspected verified publishing, import, moderation, versioning
  and revocation. Identified external links as public copies.

## Implementation and boundaries

Help lives at `#help` and is also available in independent contextual dialogs.
The knowledge base is in `public/help-content.js`. Tutorials preview sanitized
copies of app components and use an isolated example for set entry and meal
portions. There is no mutation of workout or nutrition records in practice.
Search recents, feedback and activity counters stay in browser storage.
Support prepares a downloadable JSON report with optional screenshot and coarse
device diagnostics. No ticket is sent and no real support endpoint is configured.
Static screenshots are not bundled, so visual instructions use component previews
where available rather than potentially stale screenshots.

## Verification

Run `npm test` for Vietnamese/English search, category filtering, glossary and
article references, tutorial definitions and the existing app regression suite.
Use the published site for device-level dialog, keyboard, tutorial and viewport
acceptance. The support form has no external transmission step to test.
