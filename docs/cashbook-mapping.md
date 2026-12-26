# Cash-book workbook mapping

Reference: `CASH BOOK TEMPLATE.xlsx` supplied by the user. Original file is read-only and is not imported or changed.

| Reference sheet | App workflow |
| --- | --- |
| REVENUE AGENCY | Agency / POS: principal deposited or withdrawn, platform, office charge, bank charge, stamp duty and net fees. Principal moves between cash and a wallet; it is not revenue. |
| REVENUE BC | Sales counter and daily service revenue reports; actual quantities and captured unit costs support item/profit reports. |
| RECEIVABLES | Credit sales plus manually entered unpaid invoices / money advanced. |
| RECEIVABLE PAID | Full or partial customer collections, with payment date and receiving account. |
| PAYABLE | Supplier bills / other obligations. An explicit checkbox identifies borrowed money actually received. |
| PAYABLE PAID | Full or partial payments against obligations. |
| CONTRIBUTION | Customer daily funds held, kept separate from business earnings. |
| CONTRIBUTION PAYMENT | Payouts against daily customer funds. |
| MONTHLY CONTRIBUTION | Monthly customer funds held separately. |
| MONTHLY CONT PAYMENT | Payouts against monthly funds. |
| EXPENSES AGENCY | Agency operating expenses and paying account. |
| EXPENSES BUSINESS | Business-centre operating expenses and paying account. |
| CASHBOOK | Cash and platform brought-forward balances, money in/out, expected closing, actual counted closing, excess/shortage, next-day carry-forward. |

The user confirmed that daily/monthly contributions are money held for customers and paid back later. They are liabilities, not sales revenue.

## Calculation rules

- The workbook’s `REVENUE AGENCY!F72` calculates office charge minus bank charge and stamp duty. The app applies that same fee arithmetic per entry. It assumes office charges are collected in cash and bank/stamp charges reduce the platform account; the entry form states this assumption.
- The template’s CASHBOOK account rows 2–7 track Access CLOSA, First Monie, Moniepoint, UBA Monie, OPay and Cash. The app supplies these account names, a general Bank/POS account, and the ability to add others. No sample balances are loaded.
- Each account: expected closing = brought forward + recorded inflows − recorded outflows. Actual count minus expected closing is the difference. A prior counted closing becomes the next opening; otherwise the expected balance carries forward.
- Receivables are not cash until collected. Payables are not cash received unless the cash-received option is chosen. Contributions received and returned affect money held, not earnings. Transfers between accounts do not change revenue.
- The template’s `CASHBOOK!B21` references `C11`, while its receivable-payment value is in `B11`. Its first-day `C23` subtracts closing from opening-adjusted totals, while later columns reverse the subtraction. The app uses consistent transaction-based reconciliation rather than carrying those cell-reference/sign inconsistencies forward.
- The app includes both daily and monthly contribution movements in account balances, even though the template’s main cash-book rows 14–15 reference only the daily contribution tabs.

## Import and Excel output

Owners can import an existing `.xlsx` using this exact 13-sheet template through **Cash book → Import existing workbook**. Import is online and one-time per business. Preview checks the workbook month, supported layout, formulas, source values and last completed date. Commit requires a fresh tenant revision, owner confirmation, six closing balances, service-column mappings, and the owner's actual outstanding customer balances. Businesses with overlapping or later records are rejected. The original uploaded ZIP is retained privately and downloadable unchanged.

Historical values retain sheet/cell provenance. They are not fabricated into item quantities, payment methods, accounts or named customer sales: the template does not reliably contain that information. Daily/monthly contributions are customer liabilities. Confirmed outstanding debts and held funds are opening ledger balances without a new cash movement; later partial settlements create real account movements. The day after the completed date begins with confirmed closing balances. Imported dates and earlier dates cannot receive native edits.

**Full Excel template** uses the uploaded archive (or the bundled template before import), preserving sheet names/order, leading space in ` EXPENSES BUSINESS`, styles, widths, merged ranges, page setup and other worksheet layout. Existing values are retained; supported subsequent entries populate the original input blocks. Formulas are evaluated, cached and recalculation enabled. Receipt links, daily account carry-forward, monthly contribution links and excess/shortage signs are normalized after explicit owner acknowledgment. The untouched original remains available separately. Cashless manual invoices/bills stay in their debt sheets without creating cash in/out in CASHBOOK. Account closing uses actual count when available, otherwise expected closing.

**Download [section] report** exports that section only. Some sections have multiple relevant sheets (for example, receivables and receivable collections). **Historical sheet** exports one imported source section. **Detailed workbook** exports all operational tables and all accounts/services plus labelled imported history, without the original repeated-column layout. **Reports** also supports a single Excel sheet for the selected report and a separate download for each item-performance row, using the selected date range and on-device records.

The original template has six account rows, 13 business revenue columns, 14 detail slots per day and 69 agency slots per day. Unmapped services, extra accounts, overflow and types without a source section (owner capital, other income and transfers) stop full-template export explicitly instead of silently dropping records. Use detailed exports for those cases. Structural expansion, arbitrary workbooks and repeat/merge imports are not supported. Imported history appears in the cash-book area; staff/quantity/profit reports cannot reconstruct details absent from Excel. Preserve earlier workbook files when starting a later month.

Import and server workbook downloads require a connection. Sync pending changes first. On-device CSV and report-sheet Excel generation remain available offline. This remains an operating cash book and customer-funds ledger, not a statutory/general-ledger accounting package.
