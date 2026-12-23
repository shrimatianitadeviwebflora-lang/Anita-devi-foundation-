# Tracking audit and baseline — 23 December 2026

Baseline recorded before implementation. Working tree was clean.

## Architecture and findings

- React 19, TypeScript 5.8, Vite 8.1.7, TanStack Start 1.168.61 / Router 1.170.42; file routes, SSR, lazy donation dialog. Nitro build defaults to Cloudflare module; backend also supports Vercel. Actual deployed infrastructure is not established by repository configuration alone.
- Single existing Pixel: 2202790307779055. Consent is opt-in through footer settings; no default marketing consent. No GTM, CAPI, CAPI token or generic analytics endpoint found.
- Pixel initialized once per module, PageView only at initialization (no SPA route tracking), Donate after captured backend response. No event IDs on either event. Donate refresh suppression already exists.
- No ViewContent, InitiateCheckout or AddPaymentInfo instrumentation. No server/browser pairing, durable tracking queue or retry delivery.
- Razorpay: server-created orders, encrypted donor records, token ownership, HMAC checkout and raw webhook signatures, provider reconciliation of order/payment amount, INR and captured/paid status, atomic payment/receipt assignment, duplicate webhook handling and email delivery claims. Preserve these controls and receipt/email functionality.
- Supabase service-role ledger or libSQL; local SQLite fallback only in development. Existing database stores amounts in paise. Production environment credentials exist locally; no values printed or used for transactions. No Meta credentials available.
- No app-wide CSP in local HTTP response. Hosted CSP, external tag installs, business settings and consent classification require deployment/account inspection. No duplicate Pixel loader found in source.

## Baseline evidence

| Check                                                        | Result                                                                                                                                                                        |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript (`node node_modules/typescript/bin/tsc --noEmit`) | Passed                                                                                                                                                                        |
| `npm.cmd test -- --reporter=dot`                             | 8 files, 92 tests passed; existing React act warnings                                                                                                                         |
| `npm.cmd run lint`                                           | Failed: 14 formatting errors in root route / receipt PDF; 12 existing refresh warnings                                                                                        |
| `npm.cmd run build`                                          | Passed; Nitro Cloudflare module output                                                                                                                                        |
| Dev startup                                                  | Passed on 127.0.0.1:8080 with fixture Razorpay credentials; see environment correction below                                                                                  |
| SSR HTTP /                                                   | 200, no pre-consent Pixel script, no CSP header                                                                                                                               |
| Chrome UI                                                    | Initial page, donation amount and donor details stages rendered successfully                                                                                                  |
| Payment safety                                               | Existing fixture tests passed for invalid signatures, failed/cancelled payments, amount checks, duplicate callbacks/webhooks, refresh and receipts; no real payment initiated |
| CAPI                                                         | Absent; live Test Events unavailable without token/code                                                                                                                       |

PowerShell blocks npm.ps1; use npm.cmd without changing system policy. Git required a command-scoped safe.directory setting because the sandbox user differs from the workspace owner. Browser automation host reports unavailable; native Chrome inspection is available. Real browser network/console evidence is recorded separately below as work proceeds.

## Subsequent browser findings and environment correction

- Vite's environment loader repopulates an absent variable from `.env`; assigning an empty PowerShell environment value removes the variable. Consequently the initial empty remote-database/email overrides were insufficient isolation. No payment API request or production conversion was initiated. Early local tracking API requests returned 503. Final browser QA used an explicit gitignored `.env.trackingqa` fixture file with empty remote credentials, fixture test keys and disabled Meta delivery; the local SQLite file was confirmed present.
- The native Chrome baseline dev logs include hydration warnings for browser-extension-injected body attributes and reveal-animation attributes (`data-reveal-wait`) on deferred route content. Those pre-existing visual/extension issues are separate from Pixel initialization; no random values or markup were added by tracking. The isolated tracking harness has no React hydration warnings or console errors on final reload.
- Browser lock callbacks are asynchronous. The harness now waits for the lock queue before asserting Donate counts; the implementation already serializes repeated Donate callbacks.
- Final Chrome harness: 11/11 checks passed on desktop and iPhone SE emulation (375×667); local page endpoints returned 200 with `queued:false, reason:disabled`, and consent endpoints returned 200. These are deliberately not evidence of live Meta acceptance.
