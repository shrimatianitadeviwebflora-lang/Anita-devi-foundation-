# Donation landing-page tracking update — 24 December 2026

The owner requested automatic tracking when a visitor opens `/donate`, without requiring an Allow click, because ads will target that landing page. This supersedes the original opt-in-only, site-wide event scope. After reviewing the local result, the owner explicitly requested a push on 24 December 2026. The connected Vercel deployment must be checked separately; provider verification below remains pending.

## Behavior

- Fresh `/donate` and `/donate/` visits start PageView and ViewContent automatically after hydration. Both browser and server use dataset `2202790307779055`, matching event names and IDs. No stored affirmative consent is manufactured.
- Existing v2 and legacy v1 declines remain effective. Privacy Policy settings let visitors disable or re-enable measurement. Unreadable preference storage fails closed. Withdrawal still revokes queued events and clears matching cookies.
- Other pages do not initialize Pixel or produce new CAPI contexts, including campaign pages and receipt pages. Leaving `/donate` revokes the browser Pixel; returning produces a distinct visit ID. The API rejects page events sourced from other routes.
- InitiateCheckout remains tied to a backend-created order, not a button click. Donate still requires captured/paid Razorpay verification and the confirmed amount/currency. Failed, cancelled, authorized or unverified payments never become Donate. No additional failure/cancellation advertising events are invented.
- The bounded browser cross-tab donation lock completes before the normal success redirect, preventing the route restriction from suppressing the verified browser event. Lock failure does not prevent navigation or independent server delivery.
- Automatic measurement does not share donor email/phone, including hashes. Retry delivery filters matching data from earlier contexts/queue payloads too; old queued events outside `/donate` become `dead / route_disabled`. Event time and ID are preserved on eligible retries.
- English/Hindi disclosures and the privacy policy describe the actual default and opt-out. The footer measurement link is removed; controls live on the Privacy Policy page. The donation page has a short non-blocking notice with a privacy link. Receipt, tax, payment configuration and payment verification are preserved. No schema or new environment variable is required.

## Evidence already observed on the deployed original release

- Vercel showed production commit `7ec5327` Ready, `/api/meta/retry` POST 200 each minute, and three `/api/meta/events` POST 200 requests.
- User's Supabase screenshots showed three `sent / accepted` events, zero donation events, and one active `adf-meta-capi-retry` job scheduled every minute.
- Meta Overview subsequently showed a direct CAPI series in the existing dataset. Browser Test Events showed processed events. These are evidence for the original deployment, not this local update.
- Meta-hosted "Conversions API with Meta" is also connected. Its overlap with direct CAPI still needs account-side review. Aggregate counts and a source label do not prove duplicate counting or correct deduplication.
- Meta deduplication was still parsing. Actual Razorpay sandbox capture and live Donate pairing remain unverified. No real payment or synthetic production donation was initiated.

## Validation

| Check                        | Observed result                                                                                                                                                                                                           |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Full suite                   | **119/119 passed**, 9 files; `npm.cmd test -- --reporter=json --outputFile=<temporary-report> --silent --maxWorkers=1 --testTimeout=15000`; 100.3 seconds                                                                 |
| TypeScript                   | `node node_modules/typescript/bin/tsc --noEmit` passed, exit 0                                                                                                                                                            |
| Lint                         | `npm.cmd run lint` passed, exit 0; 0 errors, 12 existing Fast Refresh warnings                                                                                                                                            |
| Production build             | `npm.cmd run build` passed, exit 0; a harmless token sentinel was supplied to check build isolation                                                                                                                       |
| Desktop Chrome               | Mock tracking harness **12/12 passed**                                                                                                                                                                                    |
| iPhone SE emulation, 375×667 | Same harness **12/12 passed** after reload                                                                                                                                                                                |
| Browser console              | 0 displayed console messages in the harness, on desktop and mobile                                                                                                                                                        |
| Local request checks         | Page requests and withdrawal requests HTTP 200; browser/page request IDs matched. CAPI was deliberately disabled (`queued:false, reason:disabled`) in the local fixture, so these responses are not Meta acknowledgements |
| Footer and policy SSR        | `/` HTTP 200 without the measurement settings link; `/privacy-policy-2` HTTP 200 with the settings control                                                                                                                |
| Whitespace                   | `git diff --check` passed                                                                                                                                                                                                 |

The final public-build secret scan checked 36 files and found no configured secret values, build sentinel or server credential references.

Tests use mocked external providers and local SQLite. Assertions cover fresh automatic visits, saved/legacy declines, unreadable storage, route entry/exit, distinct return-visit IDs, private URL suppression, browser/server event IDs, verified INR amounts, failed/cancelled payments, repeated callbacks/webhooks, receipt refresh, opt-out during a pending browser lock, authenticated retries and retirement of legacy campaign captures without recovery starvation. They do not prove a real Razorpay sandbox capture or live Meta deduplication.

Initial overlapping build/test runs and a later run concurrent with local Vite work hit UI timeouts. Final verification ran without those competing tasks, with one test worker and a 15-second test budget; functional assertions were retained. The existing Hindi multi-route case also has an explicit 15-second budget because it renders five full routes including the gallery. Browser checks used ports 8180/8181 because 8080/8081 were already occupied; the QA proxy now accepts an optional, validated `TRACKING_QA_BACKEND_PORT` (default 8080). Temporary servers started for this update were stopped after verification.

## Files changed

- `src/lib/meta.ts`: shared route scope.
- `src/components/donation/meta-pixel.ts`: automatic eligibility, retained opt-out and bounded Donate delivery.
- `src/components/donation/DonationProvider.tsx`: complete the browser lock before success navigation.
- `src/server/meta.ts`, `src/server/donations.ts`: route enforcement, contact exclusions and safe legacy retries.
- `src/components/site/Footer.tsx`, `LegalPage.tsx`, `MetaPixelConsent.tsx`: remove the footer item and place controls on the privacy page.
- `src/routes/donate.tsx`, `src/content/legal.ts`: accurate English/Hindi measurement disclosure.
- `src/test/meta-pixel.test.tsx`, `meta-capi.test.ts`, `site-e2e.test.tsx`: relevant regression coverage and realistic browser path handling.
- `scripts/tracking-browser-qa.html`, `scripts/tracking-qa.config.mjs`: updated mock harness and optional local backend port.
- `TRACKING-REPORT.md`: mark the old opt-in report as historical. This new report records the requested update.

The existing `scripts/setup-meta-retry-cron.sql` is included as the companion scheduler setup artifact; pushing it does not execute SQL or modify the already configured schedule. No migration, dependency, hosting setting or production environment variable was changed. Removing contact matching may change Event Match Quality; no higher score or 100% live pairing is claimed.

## Release conditions and remaining verification

- Review the default measurement model against the audiences/jurisdictions served before production deployment. Meta requires the necessary rights, permissions and lawful basis for shared data; the owner's requested default is not a legal compliance determination. See [Meta's compliance guidance](https://www.secure.facebook.com/business/data-privacy/compliance). Where prior consent is required, automatic advertising tracking must remain gated by an appropriate consent mechanism.
- Keep the old opt-out honored in QA. For a genuinely fresh visit, use a clean isolated browser profile rather than clearing another visitor's saved decline.
- In an isolated environment, test a fresh `/donate` visit without Allow, opted-out visits, homepage-to-donate navigation, route exit/return, checkout, successful/failed/cancelled payments, duplicate callback/webhook, and receipt refresh. Verify browser/server IDs and INR amounts. Test code `META_CAPI_TEST_EVENT_CODE` only applies to test-mode server events, never production queue entries.
- Remove or reconcile account-side redundant event sources only after their IDs/behavior are understood. Current code cannot disable Meta-hosted settings or unrelated browser extensions.
- Exposed Meta, Supabase, mail and retry credentials still require replacement. Preserve the existing donation encryption key until a controlled re-encryption migration is prepared.
- The owner explicitly requested the push after local verification and was informed that the connected Vercel project can automatically deploy it. Verify the resulting production deployment separately. No credential change, manual redeploy or Meta-account configuration change is included.
