# BizTrack

A Next.js App Router application for service businesses, with React frontend and Next.js route-handler backend. Includes a persistent demonstration business, sales and credit management, services, reports, team roles, audit records, business day closing and platform administration.

## Run locally

Requires Node.js 22+.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Development mode opens a clearly seeded sample business automatically. Demo records persist in `.data/store.json`. Sign out to test other roles:

- Business ID: `acme`
- Owner: `owner@biztrack.demo`
- Manager: `manager@biztrack.demo`
- Cashier: `staff@biztrack.demo`
- All demo passwords: `demo-password`

The sample data is generated relative to the first launch date, using Africa/Lagos for business dates. All amounts are stored as integer minor units (kobo for NGN). Prices and costs are captured on each sale.

## Production configuration

Use MongoDB Atlas for live business data. Add `MONGODB_URI`, `MONGODB_DB=biztrack`, `DEMO_MODE=false`, a strong `SESSION_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` to `.env.local` / hosting secrets. See [MongoDB setup and migration](docs/mongodb-setup.md) for exact steps.

```sh
npm run db:check
npm run db:migrate
npm run db:migrate:apply
```

The migration first supports a dry run, then preserves a local backup, imports without overwriting conflicting records and verifies each business after reading it back. The original `.data/store.json` is retained. Existing IDs/password hashes, financial history and workbook archives are preserved. PostgreSQL has been replaced.

MongoDB stores services, sales/payments, users, audits, ledger records and other business data in separate tenant-scoped collections. Multi-document transactions protect consistency; revision conflicts retry safely and operation IDs prevent duplicate sales/payments. Workbook archives are chunked rather than embedded in one growing tenant document. Atlas or a transaction-capable replica set is required. The app enforces tenant filtering from the signed session; MongoDB does not provide the previous PostgreSQL RLS mechanism.

When MongoDB is configured, connection failures never fall back to JSON. File persistence is demo-only and unsuitable for multiple server instances or client financial records. Deploy Next.js on a Node.js host with HTTPS. Configure database backups and verify restoration before client handover. The current workspace still reads complete tenant snapshots; add server pagination for very large histories.

## Offline behavior

The PWA service worker caches the application shell and loaded static assets. Authenticated workspace data and an operation outbox are persisted in IndexedDB. You must open/sign in once online before offline use is available. HTTPS or localhost is required. API responses are never cached by the service worker.

Sales, payments and service changes enter the local outbox before success is displayed. Reconnection, the sync indicator and a 20-second timer trigger sync. The server uses operation UUIDs for idempotency and versions to reject concurrent payment/edit conflicts. Failed operations remain visible, with retry, download and explicit discard controls. Offline totals are provisional until sync accepts them. Closed days and permission changes can reject offline operations.

Do not clear browser data or uninstall the app before syncing. IndexedDB is browser/device-local, not a backup; download pending changes if they cannot be synced. This release supports one active account per browser profile: finish syncing and sign out before switching accounts. Offline access retains the last signed-in workspace on the device; use trusted devices with OS access protection. Background sync while the app is closed is not implemented; reopen the app to sync.

## Authorization

- Owner: business settings, team creation, operations, reporting and exports.
- Manager: sales, services, credit collections, reporting, audits and day closing.
- Cashier: record current-day sales at configured prices and view today's transactions; historical sales, team data, costs and audit records are withheld by the API.
- Platform admin: create businesses, assign plans and suspend/reactivate tenants. Enable through `ADMIN_PASSWORD`, then use Platform administrator on the sign-in screen.

Passwords use scrypt with individual salts; sessions are HMAC-signed, HTTP-only, SameSite Strict and Secure in production. Sessions expire after 24 hours. Mutations validate origin and payloads server-side. Business suspension and member status are checked when accessing/mutating tenant data. CSV cells are escaped against spreadsheet formula injection.

## Verification

```sh
npm run typecheck
npm test
npm run build
```

Tests cover tenant isolation, revoked roles, idempotent operations, price snapshots, partial collections, overpayment prevention, stale versions, cashier restrictions, closed days, invalid quantities/dates, void audit trails and secret redaction.

## Scope and launch work remaining

This is a functional pilot implementation, not a completed commercial SaaS launch. Subscription labels are managed manually; there is no payment gateway, automatic billing, enforced plan quotas, trial expiry, customer messaging, account recovery, self-service password change, MFA, support impersonation, platform announcements, logo upload or bulk price editing. Business self-registration is implemented; email verification and account recovery are not configured. Sale editing covers customer/note details with an audit reason; financial corrections use void and re-entry. Inventory, branches, loyalty and public API remain future work.

Reports export individual XLSX sheets and CSV, and use the browser print dialog to save PDF. The Cash book now has native XLSX export; PDF still uses browser printing. The dashboard's month view represents a trailing 30-day overview; Reports uses calendar periods. Gross profit excludes operating expenses and assumes zero cost when no cost is entered. Payment breakdown groups sale totals by original payment method; credit collections are included in money collected on their payment date.

Before a public launch, complete deployment-specific MongoDB load/restore tests, account recovery, shared/distributed rate limiting at the reverse proxy (the built-in sign-in limiter is process-local), observability, automated backups/restores, accessibility/browser testing and a security review. Realtime cross-tab editing is not supported; use one tab per device.

## Container deployment

A multi-stage Dockerfile builds Next.js standalone output and runs as an unprivileged user. Build with `docker build -t biztrack .` and supply production configuration through your hosting service or `docker run --env-file .env.production -p 3000:3000 biztrack`. Terminate TLS at your reverse proxy and set a connection pool appropriate to the PostgreSQL host. Demo data and environment files are excluded from the image.

Run `node tests/api.mjs` while the demo dev server is running for end-to-end route checks. This creates a labelled verification credit sale, records a partial payment, checks stale-version rejection and cashier access, then voids the verification sale with an audit reason. It does not remove the audit trail.

Credential-bearing staff creation requires a connection and bypasses the persistent offline outbox. Route request bodies have bounded streaming reads (16 KiB for authentication/platform management, 1 MiB for sync) before JSON parsing. Keep sensitive customer data on trusted devices.

Browser checks: `node tests/browser.mjs` uses an existing installed Chrome (`CHROME_PATH` can override the Windows default). It verifies the offline outbox through a reload and reconnection, captures desktop/mobile screenshots into ignored `.qa/`, and voids its labelled verification sale afterward. Use a production build with `DEMO_MODE=true` for reliable service-worker testing; development hot reload is not an offline runtime. On a fresh online visit, service-worker installation precaches the root document and the script/style assets referenced by that document.

Development and production builds use separate output directories (`.next-dev` and `.next`). Deployment tracing declares exclusions for local records and caches. The postbuild step also removes local data, caches, screenshots and environment files from the standalone release directory; it never changes the source workspace data. Demo sessions use a random process-local signing secret when no explicit secret is configured; restarting that process requires signing in again.


## Everyday interface

The home screen prioritizes Make a sale, See my sales and Collect a payment. Charts are collapsed by default. Phones use bottom navigation, readable sale/customer cards and a full-screen sale sheet with a fixed checkout footer. Product selection supports search, categories and repeat-tap quantities. Cash, Bank / POS and Pay later replace accounting-heavy labels. A new product/service only requires a name and price; all other fields are optional details, including custom units. PWA installation guidance and offline readiness appear on Home.

See `docs/quick-start.md` for the business-user guide. Run `TEST_URL=http://localhost:4317 node tests/ease.mjs` (set the environment variable using your shell's syntax) against a running demo to check draft forms, bottom navigation, payment collection, checkout visibility at 320/390/768/1440 pixels, and mocked install-prompt handling. This test does not alter records. The existing browser test still verifies a real offline sale, reload and exactly-once synchronization.

## Sales counter and cash-book update

The default screen is now the inline Sales counter, with searchable products/services on the left and a persistent checkout on the right. Customer tabs support simultaneous orders, hold/minimize, compact item rows and individual checkout. Unfinished work is saved in separate per-tenant/per-user IndexedDB records and survives navigation, refresh and offline reload. Closing one customer queues an idempotent sale using its stable ticket ID; other customers remain open. Dates default to the day of completion unless explicitly overridden by a manager.

The Cash book adds agency/POS principal and net fees, business/agency expenses, manual receivables and payables with settlements, daily/monthly customer funds and payouts, account opening balances, transfers, owner money in/out and counted reconciliation with next-day carry-forward. Existing tenant records migrate lazily through the optional finance property. Cashiers receive account names/types but not opening balances, financial entries or reconciliations. Financial mutations are manager/owner scoped with audit and closed-day checks.

`docs/cashbook-mapping.md` maps all 13 sheets in the client's reference workbook to the implemented workflow and records formula inconsistencies that were not carried into the application. The original reference workbook was not changed. Owners can now import an existing populated copy through a reviewed, one-time setup with closing balances, customer debt/funds confirmation and service mappings. Full-template downloads preserve the uploaded layout; detailed and section downloads are separate. Workbook import/export uses a focused OOXML implementation with `fflate` and `fast-xml-parser`. See the mapping guide for fixed template capacities and unsupported cases; exports stop rather than omit unrepresentable records. Server downloads require synced data; on-device CSV and report-sheet XLSX work offline.

For an isolated demo test server, set `DEMO_MODE=true`, `PORT=4317` and `BIZTRACK_DATA_DIR` to a new directory under `.qa/`, then run `npm start` after building. `tests/counter-browser.mjs` (also invoked by `tests/browser.mjs`) exercises customer A/B/C/D isolation, offline completion and reload, one-time synchronization, cash-book financial flows, Excel download, mobile widths and cashier privacy. It writes labelled scenario records to the selected demo server, so use an isolated data directory. `tests/ease.mjs` exercises unsaved drafts/navigation only. Use `TEST_URL` to point tests at that server. Atlas connection and real-data migration require the client connection settings; isolated MongoDB integration tests are included.



For a tagged online demonstration and tenant-scoped cleanup commands, see [Demo guide](docs/demo-guide.md).


Business sign-in, self-registration and platform administration are available at `/login`, `/register` and `/admin`. See [Account and admin guide](docs/auth-guide.md). The platform admin credential is stored privately under `.data/access/platform-admin.txt`, not in source control.
