# Demo walkthrough and cleanup

## Counter changes

- Customer tabs are fixed at the bottom of the viewport. On phones, they sit above the navigation bar; the total and Close sale action sit above the customer tabs.
- Services are compact name/price cards with tap-to-add quantities.
- Each order row contains service name, unit price, quantity, total and delete. Readiness controls/statuses are removed. Existing saved drafts remain compatible.
- Hold a customer, start another, then select the earlier tab to continue. Close sale saves only the active customer. Search and category filters keep larger service lists easy to scan.

## Uploading this demonstration

The configured MongoDB connection is used. These commands read the existing local `.data/store.json`; they do not invent another set of sample records or overwrite another business.

```sh
npm run db:demo:preview
npm run db:demo:import
npm run db:demo:status
```

The importer backs up the local source, preserves all IDs/records/credentials, tags the destination business with a unique demo receipt, verifies its records in the transaction, and saves a local receipt under `.data/demo-imports/`. Re-running it preserves any new demo activity rather than overwriting it. A business that already exists without the matching demo marker is rejected.

MongoDB connections disable automatic/password-free demo login. Sign in with the business ID and its existing user credentials. Demo data remains online between app restarts and can be tested from multiple devices. A localhost URL is accessible on the computer running the app; use an HTTPS deployment to demonstrate from other locations or install the PWA on phones.

## Removing the online demo later

Stop demo activity and sync devices before cleanup. These commands target only businesses listed in the saved receipt for the current MongoDB deployment/database:

```sh
npm run db:demo:cleanup
```

This is a preview and deletes nothing. To actually remove those tagged demo businesses:

```sh
npm run db:demo:cleanup:apply
```

The apply command saves a local snapshot, checks that the business has not changed since that snapshot, and removes only that tenant's metadata and records across app collections in a transaction. Other businesses are preserved. The online receipt is retained as a deletion record. Missing receipts, mismatched demo markers or changed data stop cleanup. Original JSON and local backups remain available; this command does not delete local files.

After cleanup, sign out on demo devices. Offline drafts/cached demo data may remain on those devices and should not be reused for the real business. Create the real business with its own users and password; do not reuse a deleted demo's IDs. Database cleanup never silently clears a user's browser drafts.
