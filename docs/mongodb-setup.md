# MongoDB Atlas setup and data migration

BizTrack now uses MongoDB when `MONGODB_URI` is configured. The JSON file is retained only as an explicit demo fallback. Live mode (`DEMO_MODE=false`) refuses to use file storage. Configuring MongoDB disables password-free demo login even if an old DEMO_MODE=true setting remains. PostgreSQL has been replaced; any old PostgreSQL deployment needs its own explicit export/migration, not a connection-string swap.

## Configure Atlas

1. Create or select the Atlas cluster you want to use.
2. Create a dedicated database user with read/write access to the `biztrack` database. This is a database user, separate from your Atlas website login.
3. Allow the development machine/application server's outbound IP in Atlas network access, or use a private connection. Restrict access to the app's network.
4. Copy Atlas's Node.js driver connection string. Substitute the database username/password, encoding reserved password characters as required. Follow the [official Atlas connection guide](https://www.mongodb.com/docs/atlas/driver-connection/).
5. Add these settings to `.env.local` (never commit it or paste the password into chat):

```dotenv
MONGODB_URI="mongodb+srv://USERNAME:ENCODED_PASSWORD@YOUR_CLUSTER.mongodb.net/?retryWrites=true&w=majority"
MONGODB_DB="biztrack"
DEMO_MODE=false
SESSION_SECRET="YOUR_EXISTING_OR_NEW_RANDOM_SECRET_AT_LEAST_32_CHARACTERS"
ADMIN_EMAIL="YOUR_PLATFORM_ADMIN_EMAIL"
ADMIN_PASSWORD="YOUR_UNIQUE_PLATFORM_ADMIN_PASSWORD"
```

Keep an existing strong session secret if you already have one. Remove unused `DATABASE_URL`. Restart the app after changing environment settings. Configure the same secrets on the hosting platform before deployment.

Run:

```sh
npm run db:check
```

The check verifies the connection, transaction-capable deployment and collection indexes. The app uses transactions with snapshot reads and majority writes, so a sale, its payment and audit changes commit together. Standalone MongoDB is rejected; Atlas or a configured replica set is required. See [MongoDB transaction requirements](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/).

## Bring across existing JSON records

Sync all devices first and stop the old application server before taking the final migration. Pending browser transactions and unfinished customer tabs are device-local; they are not in the server JSON file until synced/closed. Keep the same tenant/user IDs so existing queued work still belongs to the right business.

Review a migration dry run:

```sh
npm run db:migrate
```

This reads `.data/store.json` (or `BIZTRACK_DATA_DIR/store.json`), validates identities/credentials/record IDs and checks for destination conflicts. It may initialize MongoDB collections/indexes, but does not import business records.

Apply the reviewed migration:

```sh
npm run db:migrate:apply
```

The command writes a local backup under `.data/migration-backups`, imports each business atomically, reads it back, and verifies a canonical digest of the full original business data. It preserves IDs, password hashes, sales, payments, audit records, initial balances, opening corrections, reconciliations, imported workbook history and original workbook archive. It never deletes the original JSON file. Identical imports can be run again safely; different existing destination data is rejected rather than overwritten. A failure can leave earlier businesses already verified; rerunning resumes safely after resolving the conflict.

An alternative source path can be passed directly:

```sh
npx tsx scripts/migrate-mongodb.ts --source "C:/path/to/store.json"
npx tsx scripts/migrate-mongodb.ts --source "C:/path/to/store.json" --apply
```

Start the application only after migration verification succeeds. Demo logins must be disabled for real use. If the source has known demo passwords/accounts, replace those with real client credentials before handover; migration intentionally retains existing credentials. Alternatively, sign in as platform administrator and create a fresh business with a strong owner password.

## Storage layout and safeguards

- `biztrack_tenants`: business metadata, unique slug, revision and lightweight platform summaries.
- Separate tenant-scoped collections for services/items, sales (with line/payment snapshots), users, audit, closed dates and processed operation IDs.
- Separate tenant-scoped finance collections for accounts, ledger entries/payments, reconciliations, imported values and opening corrections.
- Imported workbook metadata is separate from its source records. Normal API reads skip original archive bytes; export downloads load them explicitly. Original archives are split into small chunks, so the business's growing history and workbook bytes are not placed into one large MongoDB document.
- Tenant API queries use the business ID from the verified session. Platform lookup/administration has dedicated functions. MongoDB isolation here is enforced by the application; this is not PostgreSQL RLS.
- Each update transaction writes the tenant revision before changing records. Concurrent writers conflict/retry, while operation IDs keep retries from duplicating sales or payments. Failed transactions roll back the whole change.
- Business-record writes update only changed records. Stable order keys avoid rewriting the entire audit collection when a new event is prepended.
- A connection failure never sends a live write to JSON as a fallback. Connection credentials are not returned by APIs or printed by the check/migration commands.

The workspace API still loads a full business snapshot for the current UI. Database records are separated and indexed, but very large installations will need paginated server reports/workspace queries. Tenant identity/authentication remain part of the app's security boundary.

## Backups and checks

The original JSON and local migration snapshot are not a cloud backup strategy. Configure appropriate database backups/retention for the Atlas deployment and test a restore before relying on it for live financial records. Retain the original workbook download and per-business exports as additional recovery material. Browser IndexedDB is offline storage, not the authoritative backup.

```sh
npm test
npm run test:mongodb
npm run build
```

MongoDB integration tests start and stop a temporary local replica set. They use a test database, not the configured Atlas connection. They cover migration idempotency/conflicts, tenant-scoped queries with identical record IDs across businesses, concurrent updates, one-time sales/payment persistence, rollback after a failed write, summaries and workbook archives larger than a single document.
