# Meta tracking implementation and QA report

> Historical report for the original opt-in release. The owner's 24 December request changes the scope to automatic `/donate` measurement with opt-out and removes contact matching. See [TRACKING-DONATE-UPDATE.md](TRACKING-DONATE-UPDATE.md) for current behavior and verification; the original audit and baseline below remain historical evidence.

Website: https://shrimatianitadevifoundation.org/

Organization: Shrimati Anita Devi Foundation

Existing dataset: **SADF_NEW_WEBSITE — 2202790307779055**

Date: 23 December 2026

**Local implementation is complete. No production deployment, database migration, account configuration change, real payment or production donation conversion was performed.** Meta acceptance, account diagnostics and a real Razorpay sandbox transaction remain external verification items. Mock success is not proof of live provider acceptance.

## 1. Initial audit and baseline

See [TRACKING-AUDIT.md](TRACKING-AUDIT.md) for the pre-change record and subsequent environment corrections.

The repository uses React 19, TypeScript, TanStack Start 1.168.61, Router 1.170.42, Vite 8.1.7 and Nitro. Routes are file based, server rendered and hydrated. The donation dialog loads lazily. The production build defaults to a Cloudflare module; Vercel support also exists. The actual live hosting topology was not inferred from these defaults.

One consent-gated Pixel loader used the correct existing dataset. No GTM, CAPI implementation, Meta access token or CAPI event receiver was present in repository code. Pixel initialization fired PageView once, but did not subscribe to route changes. Donate already waited for the verified backend result and avoided ordinary refresh duplication; neither browser event carried an event ID. The other requested funnel events were missing.

Payment controls were already substantial: server-created orders, strict input checks, opaque session tokens, encrypted donor records, checkout and raw webhook HMAC signatures, Razorpay API reconciliation, exact order/payment/amount/INR checks, captured payment plus paid order requirements, atomic receipt assignment and duplicate webhook/email handling. These controls were preserved.

Baseline: TypeScript passed; production build passed; 92 tests in 8 files passed. Lint failed with 14 existing formatting errors and 12 warnings. Local HTTP returned 200 without a pre-consent Pixel script or CSP header. Native Chrome rendered the home page, amount selector and donor-details stage. No real checkout was submitted.

## 2. Root causes and diagnostic interpretation

The code-level causes were missing route subscriptions, missing event IDs, absent server delivery, and no durable tracking context or retry queue. These explain gaps in this repository's instrumentation; they do **not** establish the source of the dataset's reported existing server events.

The reported CAPI coverage, 6.1/10 match quality, 94% event ID coverage, completed allowlist and processing diagnostics were supplied in the task. Account access was unavailable, so these figures were not independently re-measured. Existing server events may originate from another deployment, gateway or legacy integration. Inspect those sources before enabling this implementation in production to avoid duplicate independent installations.

## 3. Implemented corrections

- Preserved dataset 2202790307779055; created no Pixel or dataset.
- Added a renderless tracking component with a post-mount initial visit and TanStack `onResolved` navigation subscription. Re-renders and search/hash-only changes do not create extra page visits; leaving and returning creates a new action ID.
- Preserved one Pixel loader and initialization across module reloads. Disabled automatic configuration; no noscript bypass of consent was added.
- Added IDs to all browser events and the identical ID/name to corresponding server events.
- Added same-origin, bounded, rate-limited page-event and consent endpoints. Browser requests cannot submit Donate, InitiateCheckout, amounts, arbitrary user data or arbitrary source URLs.
- Attached optional consent context to order creation; saved only validated source path, actual browser matching cookies, browser information and hashes of already-required receipt contact fields. No extra donor form fields were introduced.
- Created server InitiateCheckout from an actual backend order, and Donate only from the persisted verified payment. `value` is backend paise divided by 100; currency is INR.
- Added a durable outbox with unique IDs, atomic leases, preserved timestamps, bounded retries and safe result categories. HTTP 200 is successful only when Meta acknowledges exactly one received event without an error.
- Added an authenticated retry endpoint and recovery for verified captures whose saved context exists but whose outbox enqueue failed after payment commit.
- Added consent withdrawal tombstones, cancellation/redaction of queued payloads, cookie cleanup and retry of a pending browser withdrawal request. A re-grant uses a fresh consent ID. Already-transmitted events cannot be recalled.
- Upgraded consent to `adf.meta.consent.v2`; old Pixel-only grants do not silently authorize the new server matching. Updated only the relevant English/Hindi disclosure text.
- Added optional real visitor IP matching from an explicitly configured trusted Cloudflare or Vercel ingress. IP is never accepted from request JSON, guessed, hashed or taken from a generic forwarded header.
- CAPI URLs contain an allowlisted path, with no query or fragment. Because Pixel itself reads browser URLs, its browser copy is suppressed for unrecognized query parameters or unsafe fragments/referrers. This can intentionally produce server-only events. PAN, address, dedication and donation-purpose fields are excluded from tracking payloads.
- Matching cookies are read when legitimately present; click IDs are never fabricated. Email is trimmed/lowercased before SHA-256. Indian phone numbers are normalized with country code 91 before hashing. Hashes remain personal matching data, not anonymous information.
- Tracking failure does not change payment status or receipts. Hosts exposing `waitUntil` deliver in the execution context after durable enqueue; other runtimes await bounded delivery. An outbox scheduler remains necessary for idle-site retries and cleanup.
- Fixed the baseline formatting errors in the root route and receipt PDF module; PDF behavior/content did not change.

## 4. Before and after

| Component        | Before                         | After                                                                                          |
| ---------------- | ------------------------------ | ---------------------------------------------------------------------------------------------- |
| Pixel ID         | Correct existing ID            | Same ID                                                                                        |
| Initial PageView | Once at initialization, no ID  | Consent gated, unique ID                                                                       |
| SPA PageView     | Missing                        | Completed route changes, no re-render duplicates                                               |
| ViewContent      | Missing                        | Public campaign/donation paths, paired IDs                                                     |
| InitiateCheckout | Missing                        | Backend-created order and matching browser metadata                                            |
| AddPaymentInfo   | Missing                        | Deliberately omitted: Razorpay owns this UI and provides no verified entry signal to this site |
| Donate           | Verified browser event, no ID  | Verified browser/server events with stable payment-based ID and confirmed amount               |
| Server delivery  | Absent                         | Durable outbox, acknowledgement checks, retry/recovery                                         |
| Consent          | Pixel-only opt-in              | Fresh opt-in covering server matching and withdrawal                                           |
| Sensitive fields | No deliberate Pixel parameters | Explicit payload exclusions, sanitized CAPI sources and guarded browser URLs                   |

## 5. Event-by-event verification

| Event            | Trigger and ID                                                | Local evidence                                                                 | Live status                                     |
| ---------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------- |
| PageView         | Initial visit / completed valid pathname change; UUID         | Browser/mock pairs and router tests; one event on re-render                    | Meta receipt pending                            |
| ViewContent      | Public seva/donation route visit; separate UUID               | Campaign test and browser harness, distinct from PageView                      | Meta receipt pending                            |
| InitiateCheckout | Validated order creation; `checkout:<donation-reference>`     | Provider fixtures, stable retry ID, rupees/INR                                 | Real gateway order + Meta receipt pending       |
| AddPaymentInfo   | No trustworthy observable trigger                             | No invented event is emitted                                                   | Not applicable with current hosted checkout     |
| Donate           | Verified captured payment + paid order; `donate:<payment-id>` | Actual handler and SQLite tests; browser metadata uses same ID, value and name | Actual sandbox capture and Meta receipt pending |

CAPI sends `event_name`, `event_id`, `event_time`, `action_source:website`, validated `event_source_url` and eligible `user_data`. Monetary events additionally send `custom_data.value` and `currency:INR`. Page events omit invented monetary values. Pixel uses the standard browser fields and `{eventID}` option; server envelope fields are not added as arbitrary browser custom parameters.

Donation time is the authenticated capture/order-paid webhook occurrence time when supplied and plausible, otherwise the first successful server verification time. It is saved once and does not become the retry or page-refresh time. Razorpay payment creation time is not substituted for capture time.

## 6. Deduplication and payment QA

Automated checks exercise duplicate checkout submissions, repeated callbacks, simultaneous paid webhooks, out-of-order webhook delivery, missed browser callbacks, later capture after cancellation, page refresh and stable receipt assignment. Browser deduplication combines in-memory state, persistent event markers and browser locks where available. Server delivery uses one outbox key per action and atomic leases across concurrent workers. Retries retain the same payload, ID and timestamp.

Razorpay requests were mocked; SQLite transactions, signature verification and application handlers ran for real. Invalid signatures, unverified/authorized payments, incorrect currency/amount, failed payments, cancellations and forged confirmation-page inputs do not create a donation conversion. Existing email/PDF and donation-flow regression tests were retained. No actual sandbox credentials were supplied for a real Razorpay transaction; none was claimed as completed.

| Requested scenario                                      | Evidence                                                                                                       |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Visit and campaign navigation                           | Router tests and Chrome harness                                                                                |
| Open form, select amount, donor details, begin checkout | Existing full React donation-flow tests; native form inspection                                                |
| Successful payment                                      | Real handler/SQLite with signed provider fixtures; actual sandbox pending                                      |
| Failed / cancelled payment                              | Provider and UI fixtures; no Donate                                                                            |
| Duplicate callbacks / webhooks                          | Concurrent handler tests; one conversion and receipt                                                           |
| Refresh after success                                   | No repeat browser Donate; server outbox remains unique                                                         |
| Browser/server pairing                                  | Exact IDs, event names, dataset, amount and INR asserted                                                       |
| Accepted / declined / withdrawn consent                 | Browser and server tests, queue redaction, new consent ID                                                      |
| Desktop / mobile                                        | Chrome harness 11/11 on desktop and iPhone SE 375×667 emulation; existing mobile UPI recovery tests            |
| Meta transient and permanent failures                   | Rate-limit retry, positive acknowledgement, permanent rejection, lease expiry, event expiry and recovery tests |

## 7. Final validation

The final command results are recorded at the end of this report after the last code change. Browser inspection used an isolated mock Pixel harness, never a real donation event sender. Its real local page API requests returned HTTP 200 with delivery explicitly disabled, and consent calls returned HTTP 200. The harness console had zero displayed errors after reload. No Facebook or Razorpay loader was installed by that harness.

The existing app's development logs did show pre-existing hydration warnings involving injected browser-extension body attributes and the reveal observer mutating deferred content. These were recorded in the audit; visual/extension code was not changed. A clean full-site production runtime inspection without extensions remains a release check. Browser automation host access was unavailable, so native Chrome UI was used. Physical Android/iOS devices and real UPI apps were not available.

One full run during concurrent build activity timed out in the existing multi-page Hindi test; the next full run with build/dev load removed passed. Existing React `act(...)`, Fast Refresh and Node SQLite experimental warnings are distinguished from failures.

## 8. Files created or modified

New: `src/lib/meta.ts`, `src/components/site/MetaTracking.tsx`, `src/server/meta.ts`, `src/server/meta-store.ts`, `src/test/meta-capi.test.ts`, `supabase/migrations/20261223000000_meta_tracking.sql`, `scripts/tracking-browser-qa.html`, `scripts/tracking-qa.config.mjs`, `scripts/check-tracking-secrets.mjs`, `TRACKING-AUDIT.md`, `TRACKING-REPORT.md`.

Modified: `src/components/donation/meta-pixel.ts`, `checkout.ts`, `PaymentStep.tsx`, `src/components/site/MetaPixelConsent.tsx`, `src/content/legal.ts`, `src/lib/payment.ts`, `src/routes/__root.tsx`, `src/server.ts`, `src/server/donations.ts`, `src/server/donation-receipt-pdf.ts` (formatting only), `src/test/meta-pixel.test.tsx`, `src/test/site-e2e.test.tsx`, `vite.config.ts`, `.env.example`.

A local, gitignored `.env.trackingqa` fixture and local `.donations` SQLite/key were created for isolation. Existing `.env` was not edited. No runtime dependency was added. QA HTML is outside production routes/public assets and was confirmed absent from the public build.

## 9. Exact environment variables

| Name                                                                                                                                         | Scope and purpose                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `META_CAPI_ACCESS_TOKEN`                                                                                                                     | Server-only dataset token; required for live CAPI delivery                                                                                |
| `META_CAPI_TEST_EVENT_CODE`                                                                                                                  | Server-only optional Test Events code; required to send Razorpay test-mode events; never attached retroactively to live queue entries     |
| `META_CAPI_RETRY_SECRET`                                                                                                                     | Long random server-only bearer secret for authenticated POST `/api/meta/retry`; required for scheduled retries                            |
| `META_CAPI_TRUSTED_PROXY`                                                                                                                    | Optional `cloudflare` or `vercel`, only for that verified ingress; empty otherwise. Configure correctly for anonymous visitor IP matching |
| `RAZORPAY_MODE`                                                                                                                              | Existing `live` or `test`; existing production handler rejects test mode outside local development                                        |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`                                                                          | Existing server payment credentials; test keys for sandbox only                                                                           |
| `DONATION_DATA_KEY`                                                                                                                          | Existing 64-character hex encryption key; retain the current key for existing records                                                     |
| `DONATION_ORIGIN`                                                                                                                            | Existing comma-separated approved HTTPS origins                                                                                           |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`                                                                           | Existing explicitly public Supabase settings                                                                                              |
| `SUPABASE_SERVICE_ROLE_KEY`                                                                                                                  | Existing server-only privileged ledger credential                                                                                         |
| `DONATION_DATABASE_URL`, `DONATION_DATABASE_TOKEN`                                                                                           | Existing alternative libSQL credentials; optional when using Supabase                                                                     |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`                                                                                                     | Existing fallback aliases for libSQL                                                                                                      |
| `DONATION_HOSTINGER_MAIL_API_KEY`, `DONATION_HOSTINGER_ALERT_MAILBOX_ID`, `DONATION_HOSTINGER_RECEIPT_MAILBOX_ID`, `DONATION_EMAIL_ALERT_TO` | Existing receipt/alert delivery configuration; retain for receipts                                                                        |
| `DONATION_EMAIL_TEST_TO`                                                                                                                     | Existing optional explicit QA recipient for sandbox email tests                                                                           |

No public Meta access token, `VITE_*` token or new Pixel-ID variable is required. The dataset is fixed in shared non-secret source. Dev Vite loads only the server-prefixed Meta settings into `process.env`; they are not injected into client definitions. No actual secret value is included in this report.

## 10. Deployment checklist — requires explicit approval

1. Review the code and consent/privacy wording. Check Events Manager for any existing gateway, GTM, automatic event setup or prior server source and resolve overlapping installations before enabling CAPI.
2. Identify the actual hosting runtime/ingress. Keep the dataset and payment settings unchanged. Confirm current Meta restrictions permit these events; do not bypass restricted data-source categories by renaming events.
3. Apply `20261223000000_meta_tracking.sql` to an isolated Supabase database first. Verify RPC execution and RLS: only service role may read or mutate the tracking tables. PostgreSQL migration execution was not performed in this session. The SQLite implementation was tested directly. For an existing libSQL database, initialization creates only the new tracking tables.
4. Configure the server-only Meta token, retry secret and, only for a verified provider ingress, trusted-proxy setting. Test code belongs to authorized sandbox testing. Do not change or rotate existing donation encryption keys.
5. Run `node node_modules/typescript/bin/tsc --noEmit`, `npm.cmd run lint`, `npm.cmd test -- --reporter=dot`, `npm.cmd run build`, then `node scripts/check-tracking-secrets.mjs`. Build for the actual hosting preset if different from the default Cloudflare module.
6. Complete authorized Razorpay test-mode success/failure/cancellation and signed webhook checks in an isolated environment. The existing handler's non-local test-mode restriction must be respected. Never switch production payment credentials for QA.
7. Use a valid authorized Meta Test Events code for server test-mode requests. Confirm acknowledgement, IDs, values, timestamps and permitted matching fields in the account. Browser sandbox Donate is deliberately suppressed to prevent fake production conversions.
8. Schedule authenticated POST `/api/meta/retry` at least once per minute using `Authorization: Bearer <META_CAPI_RETRY_SECRET>`. Each invocation considers up to 10 queued events and recovers up to 10 captures. Scale invocation frequency for volume; do not log authorization headers. This scheduler is also required for seven-day context cleanup. It was not configured on a remote host.
9. Confirm actual CSP allows the intended Meta script/network destinations only after consent and preserves Razorpay/Supabase functionality. Do not weaken an existing hosted CSP without reviewing it.
10. Obtain explicit production deployment approval. No approval was requested or presumed by this report.

## 11. Post-deployment verification

- With fresh storage, verify neither Pixel nor CAPI runs before opt-in; verify decline and withdrawal. Old v1 grants should not activate matching. Check both languages and mobile/desktop.
- Verify one PageView on initial load and one on committed route navigation, plus ViewContent on campaign pages. Search/hash-only changes must not duplicate. Inspect browser `eventID` against server `event_id` and event names in the same dataset.
- Follow a genuinely successful authorized donation: backend captured/paid verification, correct INR amount, receipt/email preserved, one stable Donate ID, no Donate on the button, forged URL, failure or cancellation. Never create a synthetic live donation merely to populate diagnostics.
- Repeat signed webhook delivery and refresh the receipt. Check one stored conversion key. Verify transient error retries and scheduler execution without replaying unrelated events.
- Monitor only safe aggregate queue state, for example `select state,result,count(*) from public.adf_meta_outbox group by state,result;`. Investigate dead/permanently rejected rows and retry exhaustion; do not dump payloads into logs.
- Review Events Manager coverage, ID coverage and deduplication after processing of genuine eligible traffic. This code supplies IDs on all four emitted event types; it cannot guarantee the account's total ID coverage is 100% if other installations emit events, consent is missing, scripts are blocked or providers reject requests. No new numerical match-quality score is claimed.
- Remove Test Events configuration when sandbox verification ends. Verify no test-mode events appear as live conversions. Confirm deployment rollback preserves the new tables and all existing payment records.

## 12. Operational limits and pending access

Missing external evidence: Meta token/Test Events/account diagnostics, actual Razorpay sandbox capture, deployed Supabase migration/RPC execution, physical devices, production CSP/runtime and remote scheduler configuration. Local mocks explicitly cover these interfaces but do not replace those checks.

Outbox recovery covers the gap between a verified capture and failed enqueue when a saved consent context exists. A failure to persist that initial optional context is logged safely and does not block the donation; a conversion cannot be reconstructed later without legitimate consent data. Revocation received while an external request is already in flight cannot recall that request. Browser storage restrictions can weaken cross-tab suppression; stable server event IDs remain available for Meta deduplication. Expired events and permanent provider errors are not retried indefinitely.

## References consulted

[Meta event deduplication](https://developers.facebook.com/documentation/ads-commerce/conversions-api/deduplicate-pixel-and-server-events), [CAPI parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/v25.0/), [customer matching formats](https://developers.facebook.com/documentation/ads-commerce/conversions-api/parameters/customer-information-parameters), [Pixel event reference](https://developers.facebook.com/documentation/meta-pixel/reference), [Razorpay verification](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps), [Cloudflare visitor headers](https://developers.cloudflare.com/fundamentals/reference/http-headers/), [Vercel request headers](https://vercel.com/docs/headers/request-headers).

## Final command evidence

| Check                                                              | Final observed result                                                                                                |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| TypeScript (`node node_modules/typescript/bin/tsc --noEmit`)       | Passed, exit 0                                                                                                       |
| Lint (`npm.cmd run lint`)                                          | Passed, exit 0; 0 errors, 12 pre-existing Fast Refresh warnings                                                      |
| Full suite (`npm.cmd test -- --reporter=dot`)                      | 9 files, **112/112 tests passed**, 36.96 seconds                                                                     |
| Production build (`npm.cmd run build`)                             | Passed, exit 0, Cloudflare module output; a harmless Meta token sentinel was supplied only to the build process      |
| Public secret scan (`node scripts/check-tracking-secrets.mjs`)     | **36 public build files checked**; no configured secret values, build sentinel or server credential references found |
| QA-only HTML in production public output                           | Absent                                                                                                               |
| Git whitespace (`git diff --check`, command-scoped safe.directory) | Passed                                                                                                               |
| Final Chrome rerun after client changes                            | **11/11 passed**, desktop and iPhone SE emulation; no displayed console errors; all local tracking requests HTTP 200 |
| Real Meta / Razorpay sandbox / PostgreSQL migration                | Not executed; external verification pending                                                                          |

To reproduce browser QA locally, use the gitignored `.env.trackingqa` fixture already created in this workspace; do not substitute production credentials. In separate terminals run `npm.cmd run dev -- --host 127.0.0.1 --mode trackingqa` and `node node_modules/vite/bin/vite.js --config scripts/tracking-qa.config.mjs`, then open `http://127.0.0.1:8081/scripts/tracking-browser-qa.html`. The second server proxies only local tracking API requests to the first. The harness mocks the Pixel and never invokes Razorpay. The Git-ignored fixture is not part of a clean checkout; recreate it with test fixture keys and explicitly empty remote database, email and Meta settings before using that mode elsewhere.
