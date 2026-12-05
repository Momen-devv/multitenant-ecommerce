# Marketplace frontend

The marketplace and three workspaces share one Next.js App Router package. Visitors can search published products across active stores from `/` and `/search`. The dashboard layout serves `/account`, `/manage`, and `/admin`.

## Local development

Use Node.js 22 or newer. Follow the [API setup](../README.md#local-setup) to start NestJS on port 3000. The Next.js server forwards requests for `/api/v1/...`, `/api/auth/...`, and `/api/csrf-token` to NestJS. Set `API_ORIGIN` in `web/.env.local` if NestJS runs at a different origin. Add the frontend origin to `TRUSTED_ORIGINS` in the API's `.env` so auth requests and notification streams accept that origin. Restart the API after editing the file.

```dotenv
TRUSTED_ORIGINS=http://localhost:3000,http://localhost:3001
STRIPE_CHECKOUT_SUCCESS_URL=http://localhost:3001/account/checkouts?return=payment
STRIPE_CHECKOUT_CANCEL_URL=http://localhost:3001/account/checkouts?return=cancel
```

In a second terminal, from the repository root:

```sh
cd web
npm ci
npm run dev
```

Open [the marketplace](http://localhost:3001). Marketplace search, account access, recovery, and dashboard previews require the NestJS API.

Run `npm run build` from `web/` to verify the production build and `npm start` to serve it on port 3001.

## End-to-end verification

Use a disposable database, Redis, and Meilisearch for this run. Follow the [API setup](../README.md#local-setup) for dependencies and provider configuration. From the repository root in PowerShell, start PostgreSQL and LocalStack, create the fixture database, and start separate Redis and Meilisearch containers.

```powershell
docker compose up -d postgres localstack
docker compose exec -T postgres sh -c 'createdb -U "$POSTGRES_USER" multitenant_ecommerce_frontend_verification'
docker run --rm -d --name frontend-verification-redis -p 127.0.0.1:16379:6379 redis:7-alpine
docker run --rm -d --name frontend-verification-search -p 127.0.0.1:17700:7700 -e MEILI_MASTER_KEY=frontend-verification-search-key getmeili/meilisearch:v1.11

$env:FRONTEND_VERIFICATION_DATABASE_URL = node --env-file=.env -e "const url = new URL(process.env.DATABASE_URL); url.pathname = '/multitenant_ecommerce_frontend_verification'; console.log(url.href)"
$env:FRONTEND_VERIFICATION_PASSWORD = 'Local-Verification-Only-2026!'
npx tsx web/scripts/seed-verification.ts
```

The seed applies the committed migrations and prints the two Store IDs and Product IDs. It requires an empty user table. All accounts use the password supplied above and addresses of the form `verification-<account>@example.invalid`. The shopper has a verified test phone and an Egyptian delivery address. Both Stores have published Products, an active fixture subscription, and Cash on Delivery enabled.

Set these variables in the API terminal. Start Nest with local HTTP cookie settings and use a production build of Next.js.

```powershell
$env:DATABASE_URL = $env:FRONTEND_VERIFICATION_DATABASE_URL
$env:NODE_ENV = 'development'
$env:PORT = '13000'
$env:BASE_URL = 'http://localhost:13000'
$env:BETTER_AUTH_URL = 'http://localhost:13001'
$env:TRUSTED_ORIGINS = 'http://localhost:13000,http://localhost:13001'
$env:REDIS_URL = 'redis://localhost:16379'
$env:ENDPOINT_CACHE_REDIS_URL = $env:REDIS_URL
$env:MEILI_PORT = '17700'
$env:MEILI_MASTER_KEY = 'frontend-verification-search-key'
$env:AWS_S3_BUCKET_NAME = 'frontend-verification'
$env:NOTIFICATION_EMAIL_ENABLED = 'false'
$env:STRIPE_CHECKOUT_SUCCESS_URL = 'http://localhost:13001/account/checkouts?return=payment'
$env:STRIPE_CHECKOUT_CANCEL_URL = 'http://localhost:13001/account/checkouts?return=cancel'
$env:STRIPE_CONNECT_ONBOARDING_RETURN_URL = 'http://localhost:13001/manage/settings/payments?stripe=return'
$env:STRIPE_CONNECT_ONBOARDING_REFRESH_URL = 'http://localhost:13001/manage/settings/payments?stripe=refresh'
npm run build
npm run search:rebuild
node dist/src/main.js
```

Once `http://localhost:13000/api/v1/health/ready` responds successfully, start Next.js from a second terminal at the repository root.

```powershell
npm ci --prefix web
$env:API_ORIGIN = 'http://localhost:13000'
npm run build --prefix web
npm run start --prefix web -- --port 13001
```

Open [the verification frontend](http://localhost:13001) and use separate browser profiles for simultaneous sessions.

| Account | Routes and checks |
| --- | --- |
| Signed out | At a 390 px viewport, open `/search?q=Verification%20Mug` and expect both Stores. Open `/stores/verification-alpha/search?q=Verification%20Mug` and expect only Alpha. Open a missing Store and check the 404. Deep-link to `/account/orders` and verify sign-in returns to the requested route. |
| `shopper` | Add the Alpha Product from `/stores/verification-alpha/products/verification-mug`. Follow `/cart` to `/checkout/<alpha-store-id>`, select **Home** and **Cash on delivery**, review the quote, and place the Order. Open its detail from `/account/orders` and reload. Check the quote's pending state with a slow connection. Post, edit, and delete a Product comment, and check public visibility in a signed-out window. |
| `manager`, `support` | Set the organization slug to `verification-alpha` on `/manage`. In `/manage/orders/<order-id>`, check that support can view the Order and lacks fulfillment actions. As manager, mark it preparing, shipped, and delivered. Confirm cash collection and reload after each action. Reopen the shopper Order and confirm delivery. |
| `owner-beta` | Open `verification-beta` on `/manage`. Try the Alpha Order detail, switching to Alpha, and `/admin/stores`. Check that the Order stays hidden and that platform actions are denied. |
| `owner-alpha`, `guest` | Open Alpha and send the guest a Support invitation from `/manage/team`. Keep `/account/notifications` open as the guest and check the unread badge, invitation event, and event stream after reload. Open the invitation from `/account/invitations`, accept it, and verify Alpha lists the guest as Support. |
| `admin` | Open `/admin/stores/<alpha-store-id>`, suspend and reactivate Alpha with audit reasons, and reload. Check the Product route before, during, and after suspension. In `/admin/users`, exercise ban/unban and deactivate/reactivate on the disposable shopper. Start impersonation on the shopper detail, reload, confirm the banner and shopper access, and end impersonation to restore platform access. |
| `owner-alpha`, `admin` | Run a Store invitation command on `/manage/assistant` for a spare `example.invalid` address and check `/manage/team`. Run a shopper session-list command on `/admin/assistant`. Try an unrelated command and attempt both assistant routes as the shopper. These actions use the configured TypeSafe development key. |

### Verify Stripe Checkout

Use the same sandbox for the API key, the connected Store, and Stripe CLI. Run the Connect listener below, set its printed signing secret as `STRIPE_CONNECT_WEBHOOK_SECRET` in the API terminal, and restart Nest. If testing platform subscriptions too, run a separate listener with `--forward-to http://localhost:13000/api/v1/webhooks/stripe` and use that listener's secret as `STRIPE_WEBHOOK_SECRET`. The seeded plan price is a local fixture. Use a sandbox-provisioned plan and price for subscription checkout.

```powershell
stripe listen --forward-connect-to http://localhost:13000/api/v1/webhooks/stripe-connect
```

1. As `owner-alpha`, open Alpha, follow **Connect Stripe** in `/manage/settings/payments`, and complete sandbox onboarding. Use **Refresh status** and check that the Store Payment Account is ready. Enable **Online payments** under **Checkout settings**. [Stripe Connect testing](https://docs.stripe.com/connect/testing)
2. As the shopper, add the Alpha Product and take a new quote with **Online payment**. Continue to Stripe and use test Visa `4242 4242 4242 4242`, a future expiration date, and a three-digit CVC. On return to `/account/checkouts?return=payment`, verify the attempt and paid Order after webhook processing. Refresh and confirm a single Order. [Stripe test cards](https://docs.stripe.com/testing#cards)
3. Start a separate online attempt and use Stripe Checkout's back link. At `/account/checkouts?return=cancel`, check the attempt and verify that it can be resumed or explicitly canceled as permitted. Check the stored attempt and shopper Orders after refresh.

See the [issue 30 run record](../.scratch/frontend/issues/30-end-to-end-verification.md#verification-run) for the checks exercised and provider limitations.

## Store payments sandbox

Configure the API's root `.env` with a secret key from a Connect-enabled Stripe sandbox. From the repository root, run `npm run stripe:listen:connect` using the same sandbox and use the listener's signing secret. Restart the API after changing its environment.

```dotenv
STRIPE_SECRET_KEY=sk_test_replace_me
STRIPE_CONNECT_WEBHOOK_SECRET=whsec_replace_me
STRIPE_CONNECT_SANDBOX_MODE=true
STRIPE_CONNECT_ONBOARDING_RETURN_URL=http://localhost:3001/manage/settings/payments?stripe=return
STRIPE_CONNECT_ONBOARDING_REFRESH_URL=http://localhost:3001/manage/settings/payments?stripe=refresh
```

1. Sign in as the owner of a disposable Store. Select that Store on `/manage`, open **Payments**, and choose **Connect Stripe**.
2. Leave onboarding before completing it. Back in **Payments**, choose **Refresh status**, confirm that setup is incomplete, then choose **Continue setup**. To test expired-link recovery, revisit an already-used onboarding link and choose **Continue setup** on the page Stripe returns you to.
3. Complete the sandbox onboarding and choose **Refresh status**. Confirm that `GET /api/v1/stores/me/payments/connection` returns `data.ready: true` and the card shows **Ready**. Readiness is determined by the API after a provider check or webhook. [Stripe-hosted onboarding](https://docs.stripe.com/connect/hosted-onboarding)
4. Keep the Store eligible to sell, set at least one delivery country, and enable **Online payments** in **Checkout settings**. As a signed-in shopper, verify that `GET /api/v1/stores/{storeId}/checkout-options` includes `online` in `data.paymentMethods`, then follow the [checkout flow](../.scratch/frontend/issues/12-checkout-and-attempts.md).

## API client

Import `api` from `@/lib/api/client` in Client Components. It sends browser cookies and fetches a session-bound CSRF token before every write. Import `getServerApi` from `@/lib/api/server` for Server Component reads. It forwards the incoming request's cookies to NestJS and disables caching. Perform session-changing calls through the browser so it can store the upstream cookies.

```ts
const { body } = await api.request('/api/v1/marketplace/products/search', 'get', {
  query: { q: 'shirt', offset: 0 },
});
const nextOffset = body.data?.nextOffset;
```

Use `params` for route placeholders, `query` for pagination and filters, and `body` for JSON or `FormData` on upload routes. Requests accept an abort signal and headers such as `Idempotency-Key`. The result includes the HTTP status and headers alongside the original response body. Nest responses retain their envelope, auth endpoints return the provider body, and a bodyless response has an undefined body. `ApiError.kind` distinguishes validation, unauthenticated, and forbidden responses. Use `messages` for validation feedback and `correlationId` to locate an API request in logs.

Use `api.stream('/api/v1/notifications/stream', { signal })` for a readable SSE response. For OAuth, configure `BETTER_AUTH_URL` and the provider's registered callback URLs to use the public frontend origin and `/api/auth/callback/<provider>` when Next.js serves callbacks. Navigate the browser to provider or verification links so redirects and cookies are applied.

Run `npm run api:types` from `web/` after API contract changes. The generator reads the live Swagger document using the root `.env` credentials and updates `src/lib/api/schema.ts`. Set `API_ORIGIN` in the generating process when Swagger is on another origin. Use `contracts.ts` for controller responses whose body shapes are missing from Swagger.

## Upstream templates

| Template | Imported or adapted | License |
| --- | --- | --- |
| [Epic Design Labs Next.js Ecommerce Starter](https://github.com/Epic-Design-Labs/nextjs-ecommerce-starter/tree/8618a0080492b157c5609ddd8b18c48440728e2d), revision `8618a0080492b157c5609ddd8b18c48440728e2d` | Storefront layout, header, footer, home page frame, search form, Product card, dialog sheet, button, separator, and theme | [MIT terms](licenses/Epic-Design-Labs-MIT.txt). The upstream README and package metadata declare MIT. |
| [TailAdmin Free](https://github.com/TailAdmin/free-nextjs-admin-dashboard/tree/8075866c23d1841508ea0eb57cc861781a2fe28d), revision `8075866c23d1841508ea0eb57cc861781a2fe28d` | Dashboard layout, sidebar, header, table, form controls, sign-in and sign-up forms, theme utilities, and sidebar logo icon | [MIT notice](licenses/TailAdmin-MIT.txt) |

Tailwind runs one shared compilation. Storefront color tokens are defined on the storefront and its mobile menu portal. TailAdmin uses its own brand colors and utility classes. Inter and Outfit load locally through Fontsource under the SIL Open Font License. [Inter notice](licenses/Inter-OFL.txt) · [Outfit notice](licenses/Outfit-OFL.txt)
