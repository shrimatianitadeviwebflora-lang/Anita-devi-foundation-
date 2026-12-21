# Donation checkout

The primary action in donor details is **Donate**. The bank transfer link keeps the previous manual UTR and email workflow. It never issues an automatic receipt.

## How the flow works

1. The donor selects an amount, cause and optional dedication. The form validates contact information and any requested 80G details. On submission, the browser saves one random recovery token in this tab. Treat it as confidential.
2. `POST /api/donations/create` validates the details again, converts whole rupees to paise and atomically reserves a donation before calling the Razorpay Orders API. The provider receives the reference, amount and currency. The donor fields are encrypted in the ledger. The browser passes name, contact number and email to Checkout for prefill. PAN and address stay out of Checkout, page URLs, browser storage and receipt downloads.
3. On mobile and desktop, the website releases its dialog and opens the Razorpay Standard Checkout modal with the server's order ID and public key. If checkout cannot load, donors can retry on the same site. UPI is preselected for a new order. Razorpay controls the available methods and may open the donor's chosen UPI app for payment approval.
4. `POST /api/donations/verify` verifies the HMAC using the stored order ID. `POST /api/donations/status` independently reconciles reloads, delayed responses and returns from other apps. Retries check the same order before reopening it. The server checks the reference, currency, amount, order, payment and paid total. An authorized payment stays unconfirmed.
5. The server assigns one receipt number, the donation reference, only after capture and a paid order. A unique payment ID and conditional atomic updates prevent duplicate receipts or a later downgrade. The downloadable HTML acknowledgement can be printed or saved as PDF. The foundation reviews 80G eligibility separately.
6. `POST /api/donations/webhook` verifies the raw request bytes before parsing. Duplicate signed bodies are deduplicated by digest. Concurrent or reordered deliveries use the same reconciliation path as the browser.

## Supabase and Vercel

The project uses TanStack Start. A request with a Supabase session cookie runs the SSR middleware for claims validation and cookie rotation. These responses are private and uncached. Anonymous donations do not require sign-in or a browser Supabase client. The server uses one stateless Supabase client per warm function instance. Vercel runs in Frankfurt near the database. Review the region and donor data handling before making changes to the project.

The three `adf_` tables have row level security enabled and no direct browser permissions. Only the server can call the rate limiter and payment transition functions. The database stores encrypted donor fields, opaque token hashes, amounts, order references and receipt state. The prior local development database remains separate. Existing local references must be reconciled against that ledger with its original key.

Store secrets in the private root `.env` file and the hosting provider's production environment. Avoid duplicate configuration in `.env.local`. Never commit either file, CLI metadata or the local ledger. After rotating secrets, redeploy and confirm an unknown random UUID at the status endpoint returns `404 unknown` with private, no-store caching. This exercises the rate limiter and database lookup without an order. An unsigned webhook must return `401 signature`. These checks do not confirm capture or delivery from Razorpay.

In the Razorpay live dashboard, configure `https://shrimati-anita-devi-foundation.vercel.app/api/donations/webhook` with the matching webhook secret and the three events listed below. Never send the API key secret as a webhook secret. Test delivery and confirm a successful response for a signed event before depending on background reconciliation.

## Automatic donation emails

A verified Razorpay `payment.captured` or `order.paid` webhook sends two emails after the ledger confirms payment, even when the donor closes the site. The foundation receives an alert from `donation@shrimatianitadevifoundation.org`. The donor receives a PDF acknowledgement from `receipt@shrimatianitadevifoundation.org` with the amount, cause, date and references. Manual transfers require foundation verification. The foundation reviews 80G requests separately.

1. In Hostinger, provision both addresses as mailboxes. Hostinger Mail API sends from the managed mailbox address. An alias has to be replaced by a mailbox to use it as a separate API sender. [Hostinger Mail API specification](https://github.com/hostinger/mail-api)
2. In Hostinger **Agentic mail → Manage keys**, create a token scoped to the two mailboxes and set it as the server variable `DONATION_HOSTINGER_MAIL_API_KEY`. Use the resource IDs returned from `GET https://api.mail.hostinger.com/api/v1/me` to set `DONATION_HOSTINGER_ALERT_MAILBOX_ID` and `DONATION_HOSTINGER_RECEIPT_MAILBOX_ID`. Set `DONATION_EMAIL_ALERT_TO` to the foundation's chosen alert inbox. Keep the token in the hosting secret manager.
3. Apply the donation email claim migration in Supabase before enabling the Hostinger token in production. For a Razorpay test-mode payment, set `DONATION_EMAIL_TEST_TO` to a QA inbox. Both test emails go there with a `[TEST]` prefix.

The server tracks each email separately so a webhook retry can send the missing message. Hostinger acceptance does not confirm inbox delivery. A timeout or ledger failure after provider acceptance can result in a duplicate on retry. Check Hostinger Sent mail using the receipt reference when investigating a delivery issue. Payment stays confirmed if email delivery fails. [Razorpay webhook retries](https://razorpay.com/docs/webhooks/best-practices)

## Local development

- Use Node 22.13+ with built-in SQLite and the project's Bun scripts. Set the variables from `.env.example` in a private local environment. Never overwrite existing live values with example data. Use a separate Razorpay test key pair for QA. A live pair on localhost creates real orders.
- Run `bun run dev` and open the displayed localhost address. The Node development server can use its private `.donations/` ledger and key when the hosted database is absent. Restrict access, preserve both files together and keep them out of web roots, build uploads, source control and sync tools. Never share or commit them. The production build does not include the local adapter.
- With no webhook secret, webhook requests fail closed. Browser reconciliation still runs locally. A test webhook needs a publicly reachable, HTTPS endpoint with the matching test environment. Built production artifacts require live mode. Do not expose the Vite server or a local live ledger over a public tunnel.
- Run `bun run test`, `node_modules/.bin/tsc --noEmit`, `bun run lint`, `bun run build` and `NITRO_PRESET=vercel bun run build` as appropriate. Provider fixtures run only in tests. An unconfigured production preview returns HTTP 503 for payment requests.

## Before enabling production

1. Deploy the server and client together. Serve the canonical site over HTTPS with the correct forwarded origin. Set `DONATION_ORIGIN` to that exact origin without a path or trailing slash. Redirect alternate hostnames to the canonical origin before opening the form. The API requires same-origin JSON POSTs except for signed webhooks. Bypass CDN caching for the donation endpoints.
2. Use the Supabase project linked to this workspace. Apply the migration under `supabase/migrations` with `supabase db push --linked --dry-run`, then `supabase db push --linked` after reviewing the plan. Supply `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and the **server-only** `SUPABASE_SERVICE_ROLE_KEY`. The last variable accepts the current Supabase secret key with service-role privileges. The Vite client has an explicit allowlist of just the two public values. Never use a user session client for ledger operations. Back up the database and test restores separately.
3. Generate an independent random 32-byte encryption key encoded as 64 hexadecimal characters for `DONATION_DATA_KEY`. Store it in the platform secret manager with restricted access. Preserve it across deployments and backups. Changing it without re-encrypting records makes existing donor data unreadable. Keep the database and secrets separate. Define retention and access controls for tax and donor records.
4. In Razorpay, enable the required payment methods and automatic capture. Configure the merchant's branding and support details. Set `RAZORPAY_MODE=live`, `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` on the server. Set a distinct random `RAZORPAY_WEBHOOK_SECRET` and register the **same** secret at the HTTPS URL ending in `/api/donations/webhook`. Subscribe to `payment.captured`, `payment.failed` and `order.paid`. Preserve the original request bytes in any proxy. Keep secrets out of client environment variables, monitoring payloads and source control.
5. Verify checkout.js and provider frames can load under the deployed content security policy. Confirm the proxy overwrites the trusted client IP header and apply edge rate limits. Monitor provider errors, pending orders, mismatches and webhook delivery failures. Use the donation reference to reconcile with the order receipt. Never mark a donation paid by editing browser state.
6. Test success, cancellation, delayed capture, duplicate callbacks, blocked SDK, app return, reload, and receipt download with sandbox credentials before release. Verify a real Android and iPhone with supported UPI apps plus desktop QR. Test the final HTTPS webhook and durable database with an authorized transaction before advertising availability. A test fixture or screenshot does not demonstrate payment settlement.

## Operational notes

A tab reload restores the token and checks status without automatically opening a UPI app. Closing the tab or clearing storage may remove the token. Donors can contact the foundation with their order or payment reference. Do not collect a UPI PIN, CVV or OTP. An ambiguous order creation is reconciled by its unique receipt. The 30-minute unused-order window is an application policy. Late verified capture can still supersede cancellation or expiry. If checkout is unavailable, use the manual bank route only after ruling out an existing debit.

Provider references include [Standard Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps), [UPI Intent](https://razorpay.com/docs/payments/payment-methods/upi/upi-intent), [order payments](https://razorpay.com/docs/api/orders/fetch-payments) and [webhook validation](https://razorpay.com/docs/webhooks/validate-test).
