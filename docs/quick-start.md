# BizTrack quick start

## Start at the sales counter

The app opens directly at **Sales counter**. Products and services are on the left; the current customer's checkout is on the right. No popup is needed.

Tap an item to add it. Tap it again for another, or change the quantity in checkout. Search by name or use a category to find items quickly. If your business has no items yet, use **Add item** and enter a name and price.

## Serve several people at once

Enter the customer's name in checkout so their tab is easy to find. Use **New customer** (or F2) to start another order. Each customer's items, quantities, payment choice and notes stay separate.

Use **Hold / minimize** while someone is still being served. Their tab stays along the bottom, like an Excel worksheet tab. Tap it to resume. The compact row shows name, unit price, quantity, total and delete. Tabs show whether an order is open or held.

You can keep A, B and C open, finish D, and return to any of them. **Close & save sale** closes only the selected customer. A fresh order opens automatically; the others stay in their tabs. Ctrl/Cmd+Enter can close the current sale.

Closing creates the sale and its financial entries. Holding a customer preserves unfinished work; it does not post a sale or payment. Unfinished customer tabs are saved on this device for the signed-in user, not shared live between devices. Use a single browser tab for a counter; the customer tabs inside it are fully supported.

## Get paid

Choose **Cash**, **Bank / POS**, or **Pay later**. Bank/POS lets you select the receiving account or platform. Pay later requires a customer name and optionally accepts an amount paid now, with the remaining amount tracked as owed. Part payments are posted when the order is closed.

**More details** has phone, notes and manager date/price controls. Held orders close on today's business date unless a manager explicitly chooses a different date.

## Use the cash book

Owners and managers open **Cash book** for cash, bank/platform balances, agency transactions, expenses, receivables, payables and customer contributions.

- Owners set the real **opening balance** and start date for each account. Unconfigured accounts assume zero before recorded activity; they are clearly labelled.
- Agency entries record customer deposits/withdrawals, principal handled, platform, office charge, bank charge and stamp duty. Principal is not revenue. Net fees are office charge minus bank charge minus stamp duty.
- Receivables/payables can represent unpaid invoices/bills or actual cash advanced/borrowed. Select the explicit money-moved checkbox only when money moved at creation. Record later full or partial settlements against the original entry.
- Daily and monthly **contributions** are money held for customers, not business earnings. Use **Pay out** to return funds.
- **Count & reconcile** records actual closing cash and platform balances. Blank means not counted. Counted minus expected is the excess/shortage. The next day carries forward actual counted closing where supplied, or expected closing otherwise.
- **Move money** handles transfers between accounts without calling them revenue.

Use **Import existing workbook** once, before entering overlapping records in a business. Select the workbook month and last completed day, review existing values, confirm all six closing balances, match your services to Excel columns and enter actual outstanding debts/held customer funds. Continue from the next day. The original uploaded file remains available unchanged.

**Full Excel template** preserves the uploaded workbook layout and adds supported new records to its connected sheets. **Download [section] report** exports only that section. **Detailed workbook** supports all app accounts and services. If your original template runs out of rows or cannot represent an app entry, full-template export explains the problem; it never silently omits it. You can update service-column mappings beneath Your Excel cash book.

In **Reports**, download the selected report as one Excel sheet, or choose **Download item** beside a service. Sync before server workbook downloads. CSV and report-sheet Excel can be generated on the device while offline.

## Keep working offline

Open BizTrack online once so the app and business data are available on the device. Completed sales and financial changes enter a saved queue and sync on reconnection. Unfinished customer tabs also survive reloads while offline.

Do not clear browser data before syncing or downloading a backup. Wait for **All changes saved** before changing accounts when completed records are pending. A customer's unfinished order is still local work until closed.

**Install app** is available on Dashboard. On iPhone, use Safari's Share menu, then **Add to Home Screen**. On Android, Chrome offers **Install app** or **Add to home screen** when supported. Reopen the app with a connection to send saved changes; background sync while it is closed is not implemented.

On phones, the current order total and **Close sale** remain above the customer tabs. Tap the order summary to jump to the full checkout. With cash selected, a simple sale can be recorded by tapping the product and then **Close sale**.

Revenue BC means revenue from the services already sold at the sales counter (photocopying, printing, typing, lamination and every other service). It is not a second manual income ledger. **Cash book → Revenue BC** shows those sales automatically, with service totals and an explicit distinction between revenue and payments collected. Credit sales count as revenue once; later collection moves cash/bank and reduces the receivable without adding revenue again. Imported Revenue BC amounts remain included, with historical quantities marked unavailable when the workbook did not record them. Use Download Revenue BC report for its dedicated Excel sheet.


## Daily opening balances

There is no daily reset or repeated opening setup. Each account automatically starts from its previous closing, including over weekends, inactive days and month boundaries. A counted closing takes priority; otherwise the calculated closing carries forward. Set the initial balance once when starting the account.

Owners can select a cash-book date and choose **Correct opening balance** when the carried amount needs correcting. The form starts with the existing calculated opening. Choose the account, enter the corrected amount and give a reason. Earlier closing records remain unchanged. The correction carries forward until a later counted closing or correction. Corrections work offline, are checked for conflicting changes when synchronized, and appear in the audit log and Excel balances. Closed/imported dates cannot be changed with this action. Actual money received or withdrawn still belongs in the relevant transaction entry.


Customer tabs now stay fixed at the bottom. Readiness controls have been removed; each order line contains only name, unit price, quantity, total and delete. Services are compact tap-to-add cards. Demo upload and later cleanup instructions are in docs/demo-guide.md.

For the current installation steps, supported offline actions and connection requirements, see [Offline and PWA guide](offline-pwa.md).

Customer tabs have a top-right close button. Empty tabs close immediately. Tabs containing unfinished items ask for confirmation; closing a held or background tab does not switch away from the current customer. Closing the last tab opens a fresh empty order. Confirmed removal is saved on the device.

Business details and settings are in the company menu in the top navigation. Use the user-avatar menu for appearance and sign-out. The sidebar contains navigation, install and help actions; it no longer repeats business/account details.

## Payout history, corrections and reversals

In Cash Book → Contributions or Payables, choose **Payout history** beside the transaction. History shows original payments, effective amounts, accounts, staff, and dated corrections/reversals with reasons. It remains visible after full payment or reversal.

Owners and managers can choose **Edit payout** or **Reverse payout**. Enter the corrected amount (for an edit), a reason, and your own sign-in password, then confirm. These actions require an online connection and all device changes to be synced. Passwords are sent only to the protected correction endpoint and are never placed in the offline queue or stored in payment history.

The original payment is retained. Corrections post the difference today to the original payment account. Changing ₦2,000 to ₦200 records a ₦1,800 return to the account and restores ₦1,800 to the amount held/owed. Reversing the remaining ₦200 restores the rest. An increased payout deducts only the extra amount. Closed or imported past days stay unchanged; today must be open. Cash-book movements, balances and both section/full-template Excel payment sheets include the signed adjustments. Payouts cannot be deleted; reversed payouts remain in history and cannot be edited or reversed again.

For received payments, open **Cash Book → Receivables → Payment history**. Both manual debts and credit sales have **Edit receipt** and **Reverse receipt** actions, including fully paid transactions. A reason, confirmation and your sign-in password are required online. Records are retained, not deleted. Reducing a receipt from ₦2,000 to ₦200 posts a ₦1,800 reduction to the receiving account today and restores that amount to what the customer owes. Reversals restore the remaining receipt amount. Original sale revenue is unchanged. Receipt adjustments are included in cash-book movements and Excel payment sheets.

## Enter several Agency/POS transactions together

Open Cash Book → Agency / POS → **Add transactions**. Add one row at a time with **Add row**, or five blank rows with **+ 5 rows**. Each row has the same date, withdrawal/deposit choice, cash account, platform/wallet, principal, office charge, bank charge, stamp duty, reference and optional customer fields as the single-entry form. New rows copy the previous row's date, transaction choice and accounts to reduce repeated selection; amounts are cleared.

Use **Save N transactions** to record all rows together (up to 100). Each becomes an independent standard entry, with the original cash-book calculations and Excel layout. If any row is rejected, none are posted. Retrying a successfully received batch does not duplicate its rows. Saving works offline and syncs later. Unsaved rows ask for confirmation before discarding; use Save to persist them on the device before leaving or reloading.
