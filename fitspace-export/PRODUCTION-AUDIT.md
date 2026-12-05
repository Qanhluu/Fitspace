# FITSPACE production readiness audit

Audit date: 2026-12-05 (Asia/Ho_Chi_Minh). Baseline: release 39.
Scope: web PWA and Worker. No native app is attached to this repository.

**Release decision: NO-GO for production readiness.** The audit fixes are
suitable for deploying to the existing preview/public PWA, but destructive
account deletion and real authenticated cross-device isolation and recovery
need dedicated staging acceptance before readiness can be claimed.

PASS applies only to the test method listed in the same row. BLOCKED is not a pass.

| Area | Expected | Actual evidence | Result |
|---|---|---|---|
| Email register, verify, login, reset, refresh, logout | Firebase identity, secure cookies and replaceable credentials | Auth integration fixture verifies API calls and cookie flags. No real mailbox run. | PASS (mock); BLOCKED (live) |
| Guest and account isolation | Unauthenticated or wrong UID cannot read or write a private snapshot | Worker tests reject forged identity headers, expired tokens and mismatched account scope. | PASS (mock); BLOCKED (two real accounts) |
| Firebase rules | Only matching authenticated UID may read/write supported paths | Reviewed default deny and UID rule source. Tests mock UID mapping and conditional commits; rules were not executed in emulator or against deployed Firestore. | BLOCKED (rules enforcement) |
| Workout creation, editing, deletion | Routine changes persist without deleting logged sessions | Guest E2E runner covers create, edit, delete and prior history. Full scripted run needs Chromium. | BLOCKED (full browser lifecycle) |
| Active workout / refresh | Completed rows persist and finishing ignores untouched rows | Existing pure session tests cover restore and validation. Live Chrome: reopened a guest draft, completed 23 kg × 8, and saved while other rows were blank. Progress showed the entry and 184 kg. | PASS (unit and guest browser) |
| Rest timer | Counts accurate deadlines, survives screen changes | Rest deadline verified in session fixtures. Live Chrome showed a 2:30 countdown on completing the set. Wall-clock drift, audio and haptics under device suspension remain unmeasured. | PASS (state); BLOCKED (device accuracy/audio) |
| Progressive overload | Increase only with qualifying comparable history and effort | Existing tests cover defaults, increments, progression, decline and missing effort. Fixed decimal form step for 1.25 kg. | PASS (unit) |
| Smart Swap | Compare actual replacement exercise history, retain mapping | Existing tests cover comparable IDs, alternatives, and the replacement-history calculation. Full browser swap walkthrough remains outstanding. | PASS (unit); BLOCKED (full E2E) |
| Summary, PRs and analytics | Timed/assisted/bodyweight values cannot inflate external volume or load PR | Regression test verifies 4,000 sessions without recursive traversal and correct summary volume. | PASS (unit) |
| Nutrition | Correct serving and daily/weekly math, explicit AI confirmation | Existing tests cover macro/TDEE, portions, Vietnamese search, AI validation and offline provider failure. No real AI provider run. | PASS (unit/mock); BLOCKED (AI live) |
| Backup export/import | Preserve set type, effort, duration and session identity | Regression preserves RIR, drop sets, duration and distinct sessions; same stable ID does not re-import. | PASS (unit) |
| Offline/reconnect and edits across devices | Work locally; expired auth retries; concurrent cloud changes cannot be overwritten | Snapshot tests cover provider outage, wrong UID and stale ETag. Client retries pending writes and uses the revision loaded by this tab. Multiple open tabs can still conflict in local workout state. | PASS (transport mock); FAIL (full multi-tab editing guarantee); BLOCKED (live reconnect) |
| Localisation and Help | Vietnamese and English UI and searchable help | Dictionary parity, bilingual search, internal link and offline resource tests pass. Full UI strings remain subject to walkthrough. | PASS (unit); BLOCKED (full screen review) |
| Entitlements | Server denies expired and past-due Pro, allows existing valid price | Mock Stripe tests cover restore, account isolation, prior price and launch gate. Billing stays off. | PASS (mock); BLOCKED (provider sandbox/production) |
| Data export and account deletion | Export/download works; deletion reliably completes or can be retried | Export is covered by the guest E2E script. Deletion spans Firestore, R2 and Firebase Auth without an atomic orchestration/reconciliation job. Browser copies on other devices also require user action. | FAIL (end-to-end deletion guarantee) |
| Responsive and accessibility | Controls, labels and keyboard focus usable at mobile and desktop sizes | E2E script uses 390 px Vietnamese and 1440 px English. Physical devices, screen reader review and mobile measurements remain unverified. | BLOCKED (device acceptance) |
| Loading and caching | Defer optional JS, protect private API responses from cache | 124,501 raw JS bytes (Help, membership, Wrapped, QR) removed from the initial import graph. PWA still precaches these modules for offline use. Private API remains network-only. No field timings collected. | PASS (build/static); BLOCKED (field performance) |

## Priorities before release sign-off

1. Stage and verify account deletion plus reconciliation after provider failure.
   Depending on when a call fails, parts of the account can be deleted before
   all stores finish. Verify deletion of auxiliary data with approved retention
   requirements, including analytics and billing metadata.
2. Run Firestore rules in the Firebase Emulator Suite and with two disposable
   accounts in staging. Test auth refresh, offline reconnect, restore and two
   concurrent devices. Current applies optimistic cloud concurrency with no
   auto-merge. Cross-tab changes to locally cached workout data remain a risk.
3. Implement a safe retention/garbage collection plan for superseded Firestore
   revision documents. Legacy account blobs remain migration sources and were
   not destroyed in this audit.
4. Run mobile and desktop smoke on Safari and Chromium hardware. Validate
   keyboard navigation, contrast, reduced motion, rest timer values, vibration,
   screen reader behaviour and app installation.
5. Verify Stripe Checkout and Portal in sandbox before enabling any live billing.
   Verify AI scanning only after the approved provider setup is present.

## Replay

- `npm test`: 43 Node tests including existing suite and new regressions.
- `python3 server/build-site.py` and `node --check dist/server/index.js`:
  Worker packaging and syntax.
- `e2e/smoke.mjs`: optional Playwright guest scenarios in fresh contexts backed
  by a disposable local server. Install Playwright and its Chromium in the
  test environment, then run `node e2e/smoke.mjs`. The current executor is
  missing a runnable Chromium binary. It does not test real Firebase or Stripe.


## Live Chrome follow-up

Release 40 saved the guest workout, but the Today render failed on completed
days because a boolean was treated as a routine. Progress confirmed the
workout survived. The follow-up removes that invalid state and fixes the
missing Resume translation. This is a separate issue from the saved data.
