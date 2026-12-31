# Verification — 17 November 2026

- Production Next.js build: passed, including page generation and server routes.
- TypeScript: passed.
- Domain, offline projection, authorization and request-validation suite: 13/13 passed.
- Authenticated API integration: passed (sign-in, idempotent sale creation, partial credit collection, version conflict, origin rejection, cashier data redaction, admin/export restriction, audited void).
- Chrome production browser test: passed. Recorded a credit sale offline, reloaded without a network, recovered the outbox from IndexedDB, reconnected, and verified exactly one server sale. Reports, service dialog, mobile width and sale dialog checks passed. No browser runtime errors were observed.
- Desktop and mobile screenshots captured under ignored `.qa/` for visual review.
- npm audit: zero reported vulnerabilities in the final dependency set.
- Packaging: postbuild removes local business data from the standalone copy. Source business data remains in `.data/store.json`.

## Not verified or implemented for launch

No PostgreSQL connection was provided, so live PostgreSQL/RLS integration, load and restore tests were not run. The demo file store was used for functional checks. No deployment destination or billing provider was configured. Account recovery, automatic billing/quotas, shared rate limiting, monitoring and operational backup/restore remain launch work. Full limitations and deployment setup are in README.md.

## Everyday usability update

- Production build and postbuild packaging passed.
- All 13 existing domain/request/offline tests passed.
- Updated production browser test passed: tap-to-select sales, offline saving, reload, reconnection and exactly-once server synchronization; no runtime errors observed.
- Read-only usability test passed: repeated-tap quantities, required customer for Pay later, collapsed optional details, checkout visibility at 320/390/768/1440px and a 390x500 keyboard-sized viewport, phone navigation, mobile payment collection, generic item form, mocked PWA install prompt handling, and recovery from an aborted connection without a misleading sign-in prompt.
- Native installation on physical iOS/Android devices was not tested; browser install controls and platform instructions are implemented.
- The proposed cache-clearing empty-workspace browser test was not run. The replacement usability test uses unsaved drafts and read-only navigation and does not delete cached or business records.
- Business-user instructions are in docs/quick-start.md.

## Counter and cash-book verification — 19 December 2026

- Final Next.js production build and packaging passed, including the new cash-book Excel route.
- 27 domain, security, request validation, counter and accounting tests passed.
- Final isolated production browser scenario passed: default inline counter; independent A/B/C customer tabs and partial readiness; D closed offline; refresh preserved A/B/C; one-time sale sync; account-specific partial payments and credit collection; agency net earnings; supplier payment; cash counting and shortage; Excel guard while pending; mobile close action; responsive widths; cashier financial privacy.
- Read-only usability scenario passed: right-hand desktop checkout, independent unsaved drafts, hold/resume, partial-payment draft restoration after navigating away, 320/390/768/1440px layouts, phone checkout button above customer tabs, and mocked installation prompt handling. It did not post sales or financial entries.
- Excel download was independently opened with openpyxl. All 13 sheets, the agency fee formula and cached net earnings were valid. ZIP/XML parts also parsed successfully.
- Dependency audit after the final dependency change reported zero vulnerabilities. The earlier Excel library was removed; export uses fflate and a focused OOXML writer.
- Original workbook was read only. Its sample balances and transactions were not imported. User confirmed contributions are customer funds held and later paid back.
- Browser tests used a separate demo data directory under .qa; the original business data was not changed. Tests did not clear the user's browser cache or local drafts.
- Live PostgreSQL/RLS integration and physical-device/native PWA installation were not tested. Existing production launch requirements remain in README.md.

## Template import and preservation verification

- Production build and postbuild sanitization passed. The bundled template is traced into the standalone export route.
- 38 unit/domain tests passed; after the last historical-balance change, all 11 workbook tests passed again. Coverage includes every original formula, source provenance, six-account carry-forward, no duplicated cash on import, partial opening-debt settlement, cashless invoices/bills, stale/duplicate/overlapping import rejection, private archive serialization, source layout/styles, formula repairs, later-month blank templates, single-sheet/item filtering, and explicit export refusal for unsupported sections/accounts.
- Independent openpyxl/ZIP/XML validation passed for the template round-trip and actual browser downloads. Source sample revenue remained 1000, new printing revenue 200, and closing cash 3200 in the unit export. Browser import followed by a 100 partial collection produced closing cash 3100 and receivable collections 100. All 13 source sheet names and worksheet layout outside sheetData were preserved; source styles matched. The untouched uploaded file download matched its bytes exactly.
- Isolated production Chrome scenario passed: mobile import review at 390px, closing/service mapping confirmation, outstanding debt and customer-held funds, import commit/reload, partial collection and synchronization, source/full/section downloads, desktop/mobile overflow checks, and offline reload with imported history. Browser reported no page errors. Tests used only `.qa/workbook-import-browser`; original business data and the user's workbook were not changed.
- Production dependency audit reported zero vulnerabilities.
- Import supports one initial migration from the known template, with owner-confirmed missing customer/opening information. Repeat/merge imports, arbitrary layouts, row/column expansion and full-template representation of extra app-only types/accounts are not implemented. These cases fail explicitly or use detailed exports; they are not silently discarded.
- Physical-device PWA installation and a live PostgreSQL deployment remain unverified.

## Revenue BC service-sales connection

Revenue BC explicitly represents sales of existing catalogue services, including printing and photocopying. Added a read-only Revenue BC tab inside Cash book, an explicit service-revenue summary label, per-service daily totals (including traceable imported amounts), and a dedicated Revenue BC Excel report. Service revenue is sourced from existing counter sales; no duplicate entry is needed. Cash/transfer payments affect their receiving accounts, while credit revenue is recognized once and later collections reduce the receivable without adding revenue again.

TypeScript validation passed. All 25 targeted accounting/workbook tests and the dedicated service-revenue aggregation test passed, including workbook-level service revenue → CASHBOOK links, initial partial payment, later collection, imported totals, and exclusion of voided/out-of-period sales. The new view was type-checked; a new browser/production build was not run for this small follow-up.

## Automatic opening carry-forward and corrections

- Opening balances automatically use prior counted closing, or calculated closing where no count exists, across inactive days and month boundaries.
- Added owner-only dated `finance.opening` corrections, with required reason, expected-opening/version conflict checks, date locks, cash validation, audit detail and idempotent sync. Initial account balances remain intact. Corrections affect subsequent balances until a later counted closing/correction; they do not count as money received, service revenue or expenses.
- Added Correct opening balance to Cash book, prefilled from the selected account/date. Offline projection matches server calculation. Template B/F cells and detailed cash-book export reflect the correction without rewriting earlier closing records.
- TypeScript validation passed. All 32 targeted opening/accounting/workbook tests passed. An isolated development Chrome scenario passed mobile form sizing, prefill, offline correction, carry-forward across inactive days, subsequent synchronization and audit record, with no page errors. QA used the existing isolated .qa/workbook-import-browser store, not original business data. No new production build was run for this follow-up.

## MongoDB storage and migration verification

- Replaced PostgreSQL persistence with the official MongoDB driver. Data is split into indexed tenant-scoped collections for metadata, services, sales/payments, users, audits, finance records, closed days and operation IDs. Workbook archives are chunked, and normal requests skip their bytes; exports load them explicitly. This avoids one growing tenant document and repeated archive downloads.
- Uses snapshot/majority multi-document transactions and a tenant revision write for concurrency. Stable record positions reduce audit prepend writes. Live mode refuses JSON persistence; failed MongoDB connections never fall back to JSON. MongoDB configuration disables password-free demo login even if an old DEMO_MODE=true remains. Production sessions still require a strong secret.
- Added connection check, migration dry run and verified apply commands. Migration preserves a local backup, source data/IDs/password hashes, financial records, opening corrections and Excel archives. Conflicting existing destination data is rejected. Read-back digests verify each imported business. Original JSON is not deleted.
- 52 regression/unit tests passed. After the login safeguard, all 10 targeted storage/auth/operation tests passed. All 8 MongoDB replica-set integration tests passed, including concurrent updates, tenant-scoped queries, one-time sale/payment/audit persistence, transaction rollback, unique slugs, migration idempotency/conflicts and archives larger than a single document. Normal writes were verified not to erase an archive skipped during reads.
- Final production build and packaging passed. The standalone package includes the MongoDB driver and bundled workbook, and excludes local .data and .env copies.
- Final production HTTP/Chrome verification passed against an owned temporary replica set: password login, blocked password-free demo login despite a leftover demo setting, persisted sale retries, persistence after app-server restart, original Excel archive bytes after normal writes, mobile Revenue BC, staff restrictions, platform business creation/summaries, suspension and cross-business isolation. Test server/database processes were stopped afterward.
- The actual existing local store passed read-only migration validation (one business, 487 sales, three users). Original business records were not migrated or modified. No Atlas URI was configured at verification time, so Atlas authentication/network access, live cutover and hosted backups remain pending. Setup instructions are in docs/mongodb-setup.md.
- Dependency installation/audit reported zero vulnerabilities. Physical-device PWA installation and production load/restore testing remain separate deployment checks.

## Compact counter and online demo handover

- Customer tabs are viewport-fixed and aligned with the counter at desktop/tablet/phone widths. On phones, tabs remain above navigation and the current total/Close sale bar stays above the tabs. The counter subtitle is removed; the services catalogue and checkout spacing are compacted. Order lines now show only name, unit price, quantity, total and remove; readiness controls/statuses are removed without discarding older draft fields.
- Production build passed. All 52 unit/regression tests passed. Production Chrome counter verification passed at 320/390/768/1000/1200/1440px: fixed dock during page scroll, no horizontal overflow, smaller cards/rows, no readiness controls, isolated held customers, quantity edits and offline reload/draft restoration. A development-only HMR chunk error occurred in the initial offline check; the production check passed without page errors.
- Added tagged demo import/status and cleanup commands. An isolated replica-set test passed initial preview/import, repeated seeding without overwriting new activity, rejection of an untagged business, stale-backup protection, tenant-scoped deletion across all parts, preserved unrelated business and repeat cleanup idempotency. Cleanup writes a local snapshot and requires the stored marker/receipt; the preview command deletes nothing.
- Atlas connection checked successfully. Demo business acme was uploaded and verified with 487 sales, 3 users and its existing services, preserving source IDs and credentials. Local source and receipts/backups are preserved. Status and cleanup preview confirmed the tagged active demo; no cleanup was applied. The required session secret was configured privately; the URI was preserved.
- Online sign-in and UI verification passed with 487 sales, 3 users and 11 items, the demo marker, compact desktop/mobile counter and Revenue BC. Verification used read-only API checks and browser-local drafts only; no online test sales were posted. See docs/demo-guide.md for the walkthrough and future cleanup commands.

## Fitted counter, registration and platform administration

- Reduced top navigation height/padding without reducing its contents. Removed the extra counter progress/header rows; New customer sits beside the heading. Service buttons are compact name/price rows.
- The catalogue and order list use allocated viewport space. Current order, the total and save action remain visible while line items scroll. Customer tabs stay fixed. Tablet counter navigation collapses to the menu to preserve room; short keyboard-sized phone layouts temporarily use the top menu instead of bottom navigation.
- Added `/login`, `/register`, `/admin` and POST `/api/register`. Signup creates a new isolated owner workspace with salted password hash, unique business ID, Free Trial label and registration audit entry. It accepts no client-supplied role or plan. Online registration is rate-limited with shared MongoDB counters and TTL expiry. Login/signup require a connection and never queue passwords in offline data.
- Auth navigation opens the workspace after successful sign-in/signup and returns to business login after sign-out. Pending changes block registration/platform switching. Admin sign-in checks the configured email and password; the directory shows every business, search/refresh, plan controls and suspension.
- The platform credential was configured privately in `.env` and saved to `.data/access/platform-admin.txt`. It was not printed or added to version control. The release sanitization excludes both environment settings and the local data/access directory.
- All 54 regression/unit tests passed, including owner registration, password hashing, input validation and privilege rejection. Final production build passed with all public auth routes and the registration API.
- Production Chrome checks passed at 1440x900, 1366x768, 1000x768, 768x844, 390x844, 390x667, 320x667 and 390x500. Verified fixed order title/total/save, internal order scrolling, no page-height growth, small service buttons and unchanged checkout height as items are added.
- Isolated production browser registration/sign-in/logout/admin tests passed, including duplicate business rejection, owner isolation and directory visibility of all fixture companies. Development hot-reload/cache route churn interrupted earlier checks; final verification used the compiled production app and fresh isolated data.
- Registration email verification, recovery and automated trial billing/enforcement are not configured. Account details and operating instructions are in docs/auth-guide.md.
- Final isolated MongoDB production API/browser scenario passed registration (201), duplicate rejection (409), forbidden privileged signup fields (400), owner-only access and platform administration, alongside persistence/restart and tenant-isolation checks.
- Actual Atlas platform-admin sign-in passed using the private credential file. The directory showed the one existing online company; search and the mobile layout worked without changing any company records. Private .env/.data files were confirmed absent from the standalone release. Owned QA servers were stopped.

## Offline PWA and counter alignment

- Search is fixed to a normal 38px input row, with left-aligned input text. Service names use a consistent two-line area above a price row. Order rows group the item name and unit price beside compact quantity, total and delete controls. Chrome layout checks passed at 320, 390, 768 and 1440px without horizontal overflow, including empty search results.
- Service worker v6 caches the production shell and its assets before reporting readiness, retains separate navigation documents, excludes APIs and RSC requests, and avoids development asset caches. IndexedDB is preserved during cache updates. Installation controls are shared across the app with browser/Safari instructions and a saved-work backup action.
- Sync returns an atomic role-scoped workspace snapshot with operation results, drains successive 100-operation batches, reconciles confirmed operation IDs after interrupted responses, and retains newer work and rejected changes. Lost-acknowledgement projection tests cover duplicate payment prevention and accepted-record preservation.
- Production build and typecheck passed; all 57 unit/regression tests passed. The isolated production Chrome offline workflow passed: cached root after visiting registration, installation-prompt handling, 106 sales, service creation, agency/POS, expenses, receivables/payables and collections, contributions/payouts, transfers, opening corrections, counted balances, settings, offline section XLSX and backup downloads, offline reload and held-order recovery. More than 100 queued changes drained on reconnect without duplicate records. The sync response also preserved cashier field restrictions. Live Atlas records were not changed by these checks.
- Native installation on physical devices is still a deployment check. Background synchronization while the app is closed is not guaranteed. Initial authentication, credential creation, platform administration and original-template Excel import/full download remain online actions. See [Offline and PWA guide](offline-pwa.md).

- Final isolated MongoDB production HTTP/browser verification also passed: authenticated access, idempotent sale retries, persisted data after server restart, Revenue BC, cashier restrictions, registration, platform administration and tenant isolation. Temporary server and database processes stopped afterward.

## Compact management UI and customer tab closing

- Added a separate top-right close button to every customer tab. Empty tabs close immediately; unfinished items require a confirmation modal. Background-tab removal preserves the active order, active-tab removal selects an adjacent tab, and removing the final tab creates a fresh order. Device-saved tabs are updated through the existing serialized IndexedDB writes.
- Simplified page headings to a title and relevant action controls. Reduced Items & services card padding, icon size and internal gaps while retaining service details.
- Moved business details/settings and user identity, appearance and sign-out into top-navigation menus. Removed duplicated sidebar business/user blocks and promotional plan card. The sidebar uses smaller navigation spacing and a slim fallback scrollbar.

- Final production Chrome UI checks passed at 320/390/768/1440px: inactive-tab close with cancellation/confirmation, immediate empty-tab closing, preserved active order, removal surviving reload, fresh order after closing the last tab, business dropdown within viewport, compact service cards, simplified headings, business/user menus and a desktop sidebar fitting without scrolling. TypeScript validation passed. QA used isolated local records.

- Final production build completed successfully, including release sanitization of local data and environment files. Owned UI test server stopped after verification.

- Restyled the customer-close dialog with padded content, an order summary, clear destructive styling and aligned responsive actions. Keep tab receives initial focus; Escape and cancellation preserve the order. Removed stacked logo/workspace padding and margins. Isolated Chrome checks passed at 320/390/1440px, including dialog bounds, action alignment, initial focus, cancellation and logo/menu spacing. Temporary preview cache was isolated from the normal development build.

## Payout corrections and reversal history

- Added payout history for contributions, monthly contributions and payables on desktop and mobile, including fully paid entries. Original payment values are immutable; dated signed adjustments update the effective payout, held/owed balance and account movements. Corrections do not rewrite closed-day history. Reversed payments remain visible and cannot be modified further.
- Added a separate authenticated, role-scoped, password-verified correction endpoint with bounded request parsing, origin validation, attempt limiting, version conflict checks and idempotent request IDs. Passwords are not queued, persisted or included in audit records. Financial mutations remain transactional through the configured store. Existing entry cancellation refuses entries with any payment history.
- Section Excel and original-template exports now include payment adjustment events. Unit checks cover 2000→200 refund1800, remaining200 reversal, increase deltas, overpayment rejection, wrong password, cashier denial, stale versions, closed days and retry idempotency. All 60 regression tests passed, including existing workbook export and revenue checks.
- Isolated Chrome workflow passed history display, incorrect-password rejection, update and refreshed balances, 390px history layout, reversal and retained original records. Live Atlas records were untouched; temporary preview server stopped afterward.

## Receivable receipt history

- Extended password-confirmed corrections and reversals to manual receivables and credit-sale receipts. Cash Book → Receivables offers Payment history even for fully settled debts. History uses receipt-specific wording and explains the receiving-account/debt effects.
- Manual receipts retain immutable original amounts plus adjustments. Credit-sale receipts retain originalAmount and adjustment history while their effective amount drives existing sale balance calculations. Cash-book movements and Excel payment exports expand original and dated adjustment events; revenue totals stay unchanged.
- All 62 regression tests passed, including manual and credit-sale receipt correction/reversal arithmetic, overpayment protection, original preservation and unchanged sale totals. TypeScript passed. Isolated Chrome checks passed history, incorrect-password rejection, receipt correction, refreshed balances, mobile layout and reversal. The preview used local QA records and was stopped afterward.

## Multi-row Agency/POS entry

- Replaced the Agency/POS entry action with Add transactions. Users add/remove rows (up to 100), reuse date/account selections, review principal/earnings totals and save all rows together. Closing unfinished rows asks for confirmation. The save footer remains visible while rows scroll on phone and desktop.
- Added an atomic finance.batch operation restricted to standard agency entries. It calls the existing single-entry apply path for each row, preserving original transaction fields, independent records, fees, cash/wallet calculations and workbook mappings. Invalid rows leave all business records unchanged. Batch and row references provide retry idempotency. Offline projection expands the same row payloads and saved batches sync together.
- All 64 tests passed. A ten-row batch was compared against ten individual entry operations: records, cash/wallet movements, account balances, earnings and every detailed workbook worksheet XML matched. Tests also cover duplicate retries, invalid accounts, closed dates, duplicate row IDs, excessive row counts and cashier restrictions.
- Isolated Chrome checks passed 10 mixed deposit/withdrawal rows, row additions/removal, retained fields after cancelled discard, visible save controls at 320/390/1440px, and offline save/reconnect into ten independent entries. Live Atlas records were untouched; the preview server stopped after testing.
