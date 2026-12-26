# Install BizTrack and work offline

Use the production app over HTTPS (or localhost for testing). For local testing, stop the development server, run `npm run build`, then `npm start`. Development mode deliberately avoids caching changing development assets and does not advertise offline readiness.

Sign in with a connection once. Wait for **Offline ready** in the top bar. This checks both the saved business workspace and the cached application shell. Use **Install app** in the sidebar or dashboard. Chrome/Edge can install the app when their installation requirements are met; on iPhone/iPad use Safari → Share → Add to Home Screen. A PWA is installed through the browser, without a separate APK or EXE.

## Daily work without a connection

- Browse saved services and prices, add or update services, and record cash, bank/POS and credit sales.
- Keep several customer orders in tabs; unfinished orders survive a reload on the same browser and device.
- Record credit collections and cash-book activities, including agency/POS, expenses, receivables/payables, customer contributions and payouts, transfers, opening corrections and counted balances.
- Read reports from saved records and download section Excel/CSV reports, print receipts and export backups.

Changes are saved in IndexedDB on the device, then sent automatically when the connection returns while the app is open or reopened. Large queues are sent in successive batches. Operation IDs prevent duplicate records after retries. Conflicting or rejected changes remain visible for review instead of being silently discarded. Wait for **All changes saved** before signing out or switching accounts. Synchronization while the app is completely closed is not guaranteed.

The first sign-in, registration, staff password creation, platform administration, and original-template Excel import/full-workbook download require a connection. The original workbook is stored on the server; section reports can be produced locally from saved data. Offline reports reflect this device's saved records, not changes another device has yet to send.

Open the offline-status button for **Prepare offline access**, installation guidance and **Download offline backup**. Do not clear browser/site data with unsynced work or unfinished customer orders. Browser storage is device-specific and can be removed by the browser or user; persistent storage is requested where supported. Keep regular backups.

## Demo check

1. Open the production app online, sign in and wait for **Offline ready**.
2. Install it, then disconnect the device from the internet.
3. Record a sale, hold another customer order, add a cash-book entry and reload.
4. Confirm the records and held order remain available.
5. Reconnect with the app open and wait for **All changes saved**. Check the records from another signed-in device.

Physical-device installation and storage-retention behavior should also be checked on the browsers used by the client.
