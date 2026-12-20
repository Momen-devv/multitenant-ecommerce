<p align="center">
  <img src=".github/readme-assets/marketplace-logo.png" alt="Marketplace logo" width="160" />
</p>

<h1 align="center">Multitenant Ecommerce</h1>

<p align="center">
  A marketplace for shoppers, with dedicated workspaces for store teams and platform admins.
</p>

<p align="center">
  <a href="#local-setup">Local setup</a> ·
  <a href="#api-access">API access</a> ·
  <a href="#api-benchmarks">Benchmarks</a> ·
  <a href="#documentation">Documentation</a>
</p>

## Marketplace preview

<p align="center">
  <a href=".github/readme-assets/marketplace-home.png"><img src=".github/readme-assets/marketplace-home.png" alt="Marketplace home with new arrivals and featured stores" width="48%" /></a>
  <a href=".github/readme-assets/marketplace-search.png"><img src=".github/readme-assets/marketplace-search-demo.gif" alt="Animated search for shoes, filtered to blue sneakers in stock and sorted by lowest price" width="48%" /></a>
</p>

Select either preview to open its full-size screenshot.

## Features

- **Shopper accounts** — Browse products across stores, keep a cart per store, check out, and track orders.
- **Store workspaces** — Manage products, inventory, categories, staff permissions, and order fulfillment.
- **Platform administration** — Manage plans, subscriptions, stores, and user accounts.
- **Payments** — Platform subscriptions use Stripe Billing. Shopper checkout supports cash on delivery and sandbox card payments through Stripe Connect.

The Next.js frontend talks to a NestJS API. PostgreSQL and Drizzle store application data, Meilisearch indexes published products, Better Auth manages sessions, Redis and BullMQ handle caching and background work, and S3-compatible storage serves catalog media.

Stores share a PostgreSQL database. Store membership and roles govern staff access, and repositories scope store-owned records to the relevant store.

[![DeepScan grade](https://deepscan.io/api/teams/27600/projects/31885/branches/1036555/badge/grade.svg)](https://deepscan.io/dashboard#view=project&tid=27600&pid=31885&bid=1036555)

## Local setup

Use Node.js 22.12 or newer, npm, and Docker with Compose. Run these steps from the repository root.

1. Install the API and frontend dependencies.

   ```sh
   npm ci
   npm ci --prefix web
   ```

2. Copy [`.env.example`](.env.example) to `.env`. Replace the provider placeholders with development credentials. Startup validates settings for Resend, TypeSafe AI, Google OAuth, GitHub OAuth, and Stripe. Twilio credentials are only needed for SMS. See the [core configuration guide](src/core/README.md) and [environment schema](src/core/config/env.validation.ts) for details.

3. Start PostgreSQL, Redis, LocalStack, and Meilisearch. Once the services are healthy, apply the committed migrations.

   ```sh
   docker compose up -d postgres redis localstack meilisearch
   docker compose ps
   npm run db:migrate
   ```

4. Start the API, then start the frontend in a second terminal.

   ```sh
   npm run start:dev
   ```

   ```sh
   npm run dev --prefix web
   ```

Open the [marketplace](http://localhost:3001) or [Swagger UI](http://localhost:3000/api). To populate a fresh database with the products and stores shown above, follow the [demo catalog import](catalog-seed/README.md#validate-and-seed). The import needs a Stripe sandbox key. The search rebuild command runs compiled code, so run `npm run build` before `npm run search:rebuild`.

## API access

| Endpoint                                                            | Purpose                                                      |
| ------------------------------------------------------------------- | ------------------------------------------------------------ |
| [`/api`](http://localhost:3000/api)                                 | Swagger UI protected by the Basic Auth credentials in `.env` |
| `/api/v1/…`                                                         | Versioned application endpoints                              |
| `/api/auth/…`                                                       | Better Auth handler and OAuth callbacks                      |
| `GET /api/csrf-token`                                               | CSRF token for versioned API writes                          |
| [`/api/v1/health/ready`](http://localhost:3000/api/v1/health/ready) | PostgreSQL, required Redis, and BullMQ readiness             |

### Authentication and CSRF

Application authentication uses session cookies. For versioned API writes, preserve cookies, fetch `GET /api/csrf-token`, and send the returned token in `X-CSRF-Token`. Fetch a new token after changing sessions. Swagger handles the token automatically. See the [auth module](src/modules/auth/README.md) and [shared API conventions](src/common/README.md) for request flows and exceptions. For OAuth through Next.js, see the [frontend guide](web/README.md#api-client).

### Stripe webhooks

Run `npm run stripe:listen` for platform billing and `npm run stripe:listen:connect` for shopper payments in separate terminals with the Stripe CLI authenticated. Put each listener's signing secret in the corresponding variable in `.env` and restart the API. See the [payments guide](src/infrastructure/payments/README.md) and [sandbox walkthrough](web/README.md#store-payments-sandbox).

## Development commands

| Command                                       | Purpose                                                        |
| --------------------------------------------- | -------------------------------------------------------------- |
| `npm run build`                               | Compile the API before running `npm run start:prod`            |
| `npm test` / `npm run test:e2e`               | Run unit or end-to-end tests                                   |
| `npm run test:cov`                            | Collect test coverage                                          |
| `npm run lint:check` / `npm run format:check` | Check TypeScript lint rules and formatting                     |
| `npm run db:generate` / `npm run db:migrate`  | Generate migrations or apply committed ones                    |
| `npm run db:push`                             | Apply the schema directly to a disposable development database |

## API benchmarks

[![Default k6 load targets. Per-request p95 latency under 500 ms for browsing and under 2,000 ms for signup and shopping. The load profile targets 10 operations per second with 100 virtual users for 3 minutes.](.github/readme-assets/api-benchmark-targets.gif)](benchmark/README.md#options-and-targets)

The panel shows the default k6 thresholds. See the [benchmark guide](benchmark/README.md) to run the scenarios and record measured results.

## Documentation

| Start                                  | Build                                                  | Operate                                                              |
| -------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------- |
| [Frontend guide](web/README.md)        | [Feature modules and workflows](src/modules/README.md) | [Infrastructure and provider adapters](src/infrastructure/README.md) |
| [Demo catalog](catalog-seed/README.md) | [Shared API conventions](src/common/README.md)         | [Environment and process roles](src/core/README.md)                  |
| [Commerce domain](CONTEXT.md)          | [Architecture decisions](docs/adr/)                    | [PM2 process management](PM2.md)                                     |
