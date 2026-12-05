# FITSPACE PWA

## Source layout

- `public/` contains the bilingual PWA app shell and its offline assets.
- `public/app.js` connects the workout, exercise, nutrition, progress and profile screens.
- `public/onboarding.js` generates starter splits and validates imported routine JSON.
- `public/i18n.js` contains the English and Vietnamese UI dictionaries.
- `public/exercises.js` contains the exercise library and starter programs.
- `server/` contains the existing Worker routes and Firebase authentication integration.
- `tests/` contains dependency-free Node acceptance tests; run `npm test`.
- `CHANGELOG.md` and `FEATURE-CHECKLIST.md` track changes and evidence.

## Run locally

From `public/`, use `python3 -m http.server 5500` and open `http://localhost:5500/`. Service workers require localhost or HTTPS. Workout history stays in the local browser storage unless the user signs in and explicitly synchronizes the supported account data.

## Onboarding and routine files

New users can complete the four-step English/Vietnamese questionnaire, skip it, create a routine, or import a FITSPACE routine JSON file. A template is downloadable in the wizard. Routine data uses `format: "fitspace-routine"`, `version: 1`, and localized `names`, `day`, `ids`, and per-exercise `targets`. Onboarding preferences stay on the device. Nutrition edits automatically sync to a signed-in account when online after a safe cloud revision is established; workout/routine sync remains available through Profile > Save to account. First-time device setup may require loading the account copy before editing to avoid a conflict.

See [public/README.md](public/README.md) for exercise media, account setup and PWA notes.

## FITSPACE Firebase deployment

Use the existing Firebase project with Email/Password enabled and a Cloud Firestore
database named `(default)`. Publish `firestore.rules` to that project
(`firebase deploy --only firestore:rules --project PROJECT_ID`). Review existing
rules first if other apps use the database. Set `FIREBASE_PROJECT_ID` to that same
project ID in the Sites production runtime alongside its existing
`FIREBASE_WEB_API_KEY`. Set `FIRESTORE_ENABLED=true` only after publishing the rules and checking the database from an authenticated test account. Keep the existing R2 binding for snapshot migration and
meal-analysis quotas. Firestore calls use the signed-in user's ID token.

For development, use separate runtime variables and a Firebase test project or
the Firebase Emulator Suite. The worker currently targets Google's live REST
hosts, so emulator routing requires a separate local adapter. Social providers
are intentionally disabled until their OAuth configuration is available.

Migration schema v1 writes a revision manifest and UID-scoped document chunks
in one Firestore commit. If a Firestore snapshot does not exist, the API reads
the existing account snapshot from R2. On the device that holds the desired
history, inspect the account copy, then use Profile → Save to account. Confirm
the migrated copy on another device via Profile → Load from account. Migration
preserves the local and legacy R2 copies. A different cloud revision stops
automatic sync and requires review in Profile. Active workouts and meal photos
remain local to the device. Sign in with the same UID on each device.

Before enabling deletion or announcing production readiness, test real verification
and reset email delivery, refresh after ID-token expiry, both UID access directions
against deployed rules, concurrent updates, offline reconnect and deletion with a
disposable account. Device-local drafts/photos on other devices cannot be erased
remotely. Cloud erasure and Auth deletion are separate operations; if erasure
succeeds but Auth deletion fails the request can be retried.

## Routine sharing and moderation

Public routine URLs contain a random share ID. The shared copy is projected onto a
fixed schema with exercise IDs, targets, public creator name, instructions and
discovery filters. FITSPACE stores these copies in the existing R2 bucket under
`routine-sharing/v1/`, outside the private account snapshot. Only accounts with
verified email can publish link-only shares or submit them for discovery review.
The public catalogue includes FITSPACE starter plans and approved submissions.

Set the optional production variables `ROUTINE_MODERATOR_UIDS` and
`ROUTINE_CREATOR_UIDS` to comma-separated Firebase UIDs. Moderators reach the
review queue from Discover. Approved creator status is assigned on publication
and does not bypass review. Revising a listed routine takes it out of discovery
until the revised version is approved. Revocation disables the link and listing.
Existing imported copies are independent. Account deletion revokes the owner's
links and redacts their public content.

The owner dashboard reports aggregate views, unique signed-in imports and
referral sign-ups. View deduplication occurs in browser session storage. It
measures views rather than unique people. Imports and referrals use opaque keyed
account markers for deduplication. The sharing analytics store no IP address or
email. Referral attribution is last viewed shared plan in the browser session
and is only credited after successful email registration. Link-based previews
and QR rendering do not require an external analytics or image service.

## FITSPACE membership

The PWA uses Stripe Checkout for new web subscriptions and the Stripe Customer
Portal for cancellation and billing management. FITSPACE binds the Stripe
customer to the authenticated Firebase UID in server-only R2 storage. Status,
paid AI access and restoration query Stripe using that binding. The browser never
submits an entitlement or billing amount. Test and live bindings occupy separate
paths. No checkout or trial is created by the public comparison page.

### Runtime settings

- Default with no settings: membership comparison and Free features only, no
  checkout. Previously shipped analytics, workouts and reports keep their current
  access. AI meal logging keeps its existing access until expressly gated.
- Staging: set `BILLING_MODE=test`, the matching `STRIPE_SECRET_KEY`,
  `STRIPE_PRICE_ID` for an active recurring per-unit price, and
  `BILLING_CHECKOUT_ENABLED=true` only in a staging deployment. Enable
  cancellation in that Stripe Customer Portal configuration.
- Pricing experiment: point `STRIPE_PRICE_ID` at the current offer in a
  deployment. Keep previous still-valid Price IDs in
  `STRIPE_ALLOWED_PRICE_IDS` (comma separated) so existing members retain access.
  The comparison page retrieves amount, currency and interval from Stripe.
- Production: leave `BILLING_CHECKOUT_ENABLED` off until checkout, renewal,
  cancellation, failed payment, expiration, restore and duplicate purchase
  behavior pass end-to-end tests. Verify the billing portal, geographic
  availability, tax treatment and both legal pages. Only then use
  `BILLING_MODE=live`, a matching live key and price,
  `BILLING_TERMS_URL`, `BILLING_PRIVACY_URL` and
  `BILLING_LAUNCH_VERIFIED=true`, then enable checkout.
- `MEMBERSHIP_ENFORCE_AI=true` independently switches the existing meal AI
  request endpoint to server-verified Pro only. Activate after billing acceptance.
  Workout history, manual meals, routines, exports and cloud sync are outside
  the entitlement gate. Local personal export includes workout and nutrition
  records and onboarding preferences. Meal image files are device-local.

### Native store distribution

This repository ships a web PWA. If FITSPACE is distributed through an Apple or
Google store, route in-store purchases through StoreKit or Google Play Billing
under the policy applicable to that storefront. Keep the web checkout UI out of
the native purchase surface until compliance is verified. Implement provider
adapters that verify Apple signed transactions / App Store Server API and Google
purchase tokens / Play Developer API, bind ownership to the authenticated UID,
handle store notices, expiry and revocation, and expose the same tier/status
contract. Native restoration and store purchases are not wired in this PWA.

## Habit reminders

Profile → Workout reminders is opt-in and device-scoped. The planner reads the
actual routine weekdays, completed workouts, active draft and one-off moves.
Planned reminders are suppressed on days without a workout, after the matching
routine is completed and during quiet hours. A reminder falling late in overnight
quiet hours is skipped. Up to two reminders are delivered per day, three hours
apart. Weekly reminders refer to the prior completed Monday–Sunday period.

On the PWA, in-app banners work without browser permission. The explicit browser
permission control enables service-worker notifications while a FITSPACE page can
run its timer. No Web Push subscription or closed-app background scheduler is
configured. Browser suspension can delay or skip delivery. Scheduling settings
and the attribution log stay on the current device. One-off routine moves are
included in the existing cloud snapshot.

The native bridge is `public/expo-reminders.js`. In a configured Expo app,
import `expo-notifications`, configure the native plugin and foreground notification
handler, inject the Notifications API into `createExpoReminders`, request
permission from an explicit user action, and reconcile on app foreground,
routine edits, completion, timezone/preferences changes and sign-out. Call
`cancel` when switching accounts or disabling notifications. The bridge schedules
the next seven days and only cancels entries with its FITSPACE marker. The PWA
repository has no APK/iOS native build or production Expo configuration.

### Reminder measurement

Local counts work without sharing. Signed-in users can separately opt in to
share counts. Set `REMINDER_METRICS_SECRET` in the runtime to enable the private
counter endpoint. Counters are grouped by UTC month and keyed to a rotating HMAC
pseudonym. Events contain only a fixed event type. Device/client-reported
numbers are bounded per day. No workout identifier, health data, reminder text,
email or IP is stored in the metrics records.

Assign `REMINDER_ANALYTICS_UIDS` to approved Firebase UIDs to read current-month
paginated aggregate counts from `GET /api/reminder-metrics`. Sum pages before
computing rates: opted-in ÷ exposed, opted-out ÷ enabled users, and converted ÷
delivered. A conversion requires opening a workout reminder and completing the
matching routine on the same device within 24 hours. The metrics are directional
and can miss events while offline or across month boundaries.
