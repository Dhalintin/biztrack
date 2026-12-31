"use client";
import { useState, FormEvent } from "react";
import PayoutHistory from './payout-history';
import AgencyBatch from './agency-batch';
import WorkbookPanel from "./workbook-panel";
import { cashbookWorkbook } from "@/lib/cashbook-export";
import RevenueBC from "./revenue-bc";
import {
  Plus,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  Check,
  Calculator,
  Landmark,
  CalendarDays,
  ArrowLeftRight,
  Search,
  Trash2,
  ClipboardCheck,
  ChevronRight,
  FileSpreadsheet,
} from "lucide-react";
import {
  PublicTenant,
  Session,
  Operation,
  LedgerEntry,
  LedgerKind,
  Sale,
  today,
  money,
  balance,
} from "@/lib/model";
import {
  financeOf,
  financeSummary,
  accountDay,
  movements,
  entryBalance,
  FINANCE_KINDS,
} from "@/lib/finance";
import { Modal } from "./forms";
import { download, dayLabel, Empty } from "./components";
type Dialog =
  | { kind: "entry"; defaultKind: LedgerKind }
  | { kind: "payment"; entry: LedgerEntry }
  | { kind: "account" }
  | { kind: "reconcile" }
  | { kind: "opening" }
  | { kind: "void"; entry: LedgerEntry }
  | null;
export default function CashBook({
  tenant,
  session,
  onSave,
  onSalePayment,
  pendingCount,
  onRefresh,
}: {
  tenant: PublicTenant;
  session: Session;
  pendingCount: number;
  onRefresh:()=>Promise<void>;
  onSave: (
    type: Operation["type"],
    p: Record<string, unknown>,
  ) => Promise<void>;
  onSalePayment: (s: Sale) => void;
}) {
  const [batch,setBatch]=useState(false);
  const [history,setHistory]=useState<LedgerEntry|null>(null);
  function receiptHistory(r:{entry?:LedgerEntry;sale?:Sale}){if(r.entry)setHistory(r.entry);else if(r.sale){const v=r.sale;setHistory({id:v.id,kind:'receivable',date:v.date,createdAt:v.createdAt,description:'Credit sale',party:v.customer,amount:v.total,accountId:'cash',officeCharge:0,bankCharge:0,stampDuty:0,cashMovement:false,payments:v.payments.map(p=>({...p,amount:p.originalAmount??p.amount,accountId:p.accountId||(p.method==='cash'?'cash':'bank')})),version:v.version,voided:v.voided,staff:v.staff})}}
  const [tab, setTab] = useState("Cash book"),
    [date, setDate] = useState(today()),
    [search, setSearch] = useState(""),
    [dialog, setDialog] = useState<Dialog>(null),
    [error, setError] = useState(""),
    [exporting, setExporting] = useState(false);
  const f = financeOf(tenant),
    m = (n: number) => money(n, tenant.currency),
    month = date.slice(0, 7),
    summary = financeSummary(tenant, month + "-01", date),
    daily = financeSummary(tenant, date, date),
    ms = movements(tenant),
    dayMoves = ms.filter((e) => e.date === date);
  const accounts = f.accounts.map((a) => ({
    ...a,
    ...accountDay(tenant, a.id, date),
  }));
  const save = async (
    type: Operation["type"],
    payload: Record<string, unknown>,
  ) => {
    await onSave(type, payload);
    setDialog(null);
  };
  const visibleEntries = f.entries
    .filter(
      (e) =>
        !e.voided &&
        e.date.startsWith(month) &&
        ((tab === "Agency / POS" && e.kind === "agency") ||
          (tab === "Expenses" && e.kind.startsWith("expense-")) ||
          (tab === "Contributions" &&
            ["contribution", "monthly-contribution"].includes(e.kind)) ||
          tab === "All entries") &&
        `${e.description} ${e.party}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
    );
  const debtRows: {
    id: string;
    party: string;
    date: string;
    total: number;
    owing: number;
    entry?: LedgerEntry;
    sale?: Sale;
  }[] = f.entries
    .filter(
      (e) =>
        !e.voided && e.kind === (tab === "Payables" ? "payable" : "receivable"),
    )
    .map((e) => ({
      id: e.id,
      party: e.party,
      date: e.date,
      total: e.amount,
      owing: entryBalance(e),
      entry: e,
    }));
  if (tab === "Receivables")
    debtRows.push(
      ...tenant.sales
        .filter((s) => !s.voided && s.method === "credit")
        .map((s) => ({
          id: s.id,
          party: s.customer,
          date: s.date,
          total: s.total,
          owing: balance(s),
          sale: s,
        })),
    );
  const debts = debtRows
    .filter((r) => r.party.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.owing - a.owing);
  async function exportWorkbook(section?: string) {
    setExporting(true);
    setError("");
    try {
      if (section && (!navigator.onLine || pendingCount)) {
        const bytes = await cashbookWorkbook(
            tenant,
            month,
            section === "All entries" ? undefined : section,
          ),
          url = URL.createObjectURL(
            new Blob([new Uint8Array(bytes)], {
              type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            }),
          ),
          a = document.createElement("a");
        a.href = url;
        a.download =
          "BizTrack-" +
          section.replace(/[^a-z0-9-]/gi, "-") +
          "-" +
          month +
          "-device.xlsx";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
      }
      if (pendingCount)
        throw new Error(
          "Sync saved changes before downloading the original full template. Section reports include on-device changes and work offline.",
        );
      if (!navigator.onLine)
        throw new Error(
          "The original full template needs a connection. Section Excel reports and CSV work offline.",
        );
      const r = await fetch(
        "/api/cashbook/export?month=" +
          month +
          (section
            ? "&format=detail" +
              (section === "All entries"
                ? ""
                : "&sheet=" + encodeURIComponent(section))
            : ""),
      );
      if (!r.ok) {
        const d = await r.json();
        throw new Error(d.error || "Export failed");
      }
      const blob = await r.blob(),
        url = URL.createObjectURL(blob),
        a = document.createElement("a");
      a.href = url;
      a.download = "BizTrack-cashbook-" + month + ".xlsx";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setExporting(false);
    }
  }
  function csv() {
    const rows = [
      ["Date", "Account", "Description", "Money in", "Money out", "Group"],
      ...ms
        .filter((e) => e.date.startsWith(month))
        .map((e) => [
          e.date,
          f.accounts.find((a) => a.id === e.accountId)?.name || e.accountId,
          e.description,
          e.amount > 0 ? e.amount / 100 : 0,
          e.amount < 0 ? -e.amount / 100 : 0,
          e.group,
        ]),
    ];
    download(
      "\uFEFF" +
        rows
          .map((r) =>
            r
              .map(
                (c) =>
                  '"' +
                  String(c)
                    .replace(/^[\s=+@-]/, "'$&")
                    .replace(/"/g, '""') +
                  '"',
              )
              .join(","),
          )
          .join("\r\n"),
      "cashbook-" + month + ".csv",
      "text/csv;charset=utf-8",
    );
  }
  return (
    <div className="cashbook">
      <div className="cashbook-tools">
        <h1>
          Cash book<span className="heading-dot">.</span>
        </h1>
        <label>
          <CalendarDays size={15} />
          <input
            aria-label="Cash-book date"
            type="date"
            value={date}
            max={today()}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <span>Daily balances · {dayLabel(date)}</span>
        <button className="button secondary" onClick={csv}>
          <Download size={16} />
          CSV
        </button>
        <button
          className="button secondary"
          disabled={exporting}
          onClick={() => exportWorkbook()}
        >
          <FileSpreadsheet size={17} />
          {exporting ? "Preparing…" : "Full Excel template"}
        </button>
      </div>
      {error && <div className="alert warning">{error}</div>}
      <div className="cashbook-summary">
        {[
          [
            "Service revenue (Revenue BC)",
            daily.businessRevenue,
            "From sales counter · includes credit sales",
          ],
          [
            "Agency earnings today",
            daily.agencyGross,
            "Office charge − bank charge − stamp duty",
          ],
          [
            "Business expenses today",
            daily.businessExpenses,
            "Agency expenses: " + m(daily.agencyExpenses),
          ],
          [
            "Customers owe",
            summary.receivables,
            "Payables outstanding: " + m(summary.payables),
          ],
        ].map(([title, value, note]) => (
          <div className="panel" key={String(title)}>
            <small>{title}</small>
            <strong>{m(Number(value))}</strong>
            <p>{note}</p>
          </div>
        ))}
      </div>
      <div className="cashbook-file-actions">
        <WorkbookPanel
          tenant={tenant}
          session={session}
          pendingCount={pendingCount}
          month={month}
        />
        <div className="cashbook-report-download">
          <button
            className="button secondary"
            disabled={exporting}
            onClick={() => exportWorkbook(tab)}
          >
            <Download size={16} />
            Download {tab} report
          </button>
          <button
            className="text-button"
            disabled={exporting}
            onClick={() => exportWorkbook("All entries")}
          >
            Detailed workbook (all accounts & services)
          </button>
        </div>
      </div>
      <div
        className="cashbook-navigation"
        role="tablist"
        aria-label="Cash-book sections"
      >
        {[
          "Cash book",
          "Revenue BC",
          "Agency / POS",
          "Expenses",
          "Receivables",
          "Payables",
          "Contributions",
          "All entries",
        ].map((v) => (
          <button
            role="tab"
            aria-selected={tab === v}
            className={tab === v ? "active" : ""}
            key={v}
            onClick={() => {
              setTab(v);
              setSearch("");
            }}
          >
            {v}
          </button>
        ))}
      </div>
      {tab === "Revenue BC" ? (
        <RevenueBC tenant={tenant} date={date} />
      ) : tab === "Cash book" &&
        tenant.workbookInfo &&
        date <= tenant.workbookInfo.through ? (
        <div className="panel panel-note">
          This date belongs to your imported workbook. Use the historical sheets
          above and Full Excel template for original balances. Live account
          balancing starts the day after {tenant.workbookInfo.through}.
        </div>
      ) : tab === "Cash book" ? (
        <>
          <div className="panel">
            <div className="panel-title">
              <div>
                <h2>Where your money is</h2>
                <p>
                  Previous closing automatically becomes the next opening, even
                  across days with no activity. Opening + money in − money out =
                  closing.
                </p>
              </div>
              <button
                className="button primary"
                onClick={() => setDialog({ kind: "reconcile" })}
              >
                <ClipboardCheck size={17} />
                Count & reconcile
              </button>
            </div>
            {accounts.some((a) => !a.configured) && (
              <div className="cashbook-opening-note">
                <Landmark size={20} />
                <span>
                  Set your real opening balances before relying on
                  reconciliation. Unconfigured accounts assume zero before
                  recorded activity.
                </span>
                {session.role === "owner" && (
                  <button
                    className="text-button"
                    onClick={() => setDialog({ kind: "account" })}
                  >
                    Set opening balances
                  </button>
                )}
              </div>
            )}
            <div className="cashbook-account-cards">
              {accounts.map((a) => (
                <article key={a.id}>
                  <header>
                    <strong>{a.name}</strong>
                    <span
                      className={
                        "badge " +
                        (a.difference === null
                          ? "neutral"
                          : a.difference === 0
                            ? "green"
                            : a.difference < 0
                              ? "red"
                              : "orange")
                      }
                    >
                      {a.difference === null
                        ? "Not counted"
                        : a.difference === 0
                          ? "Balanced"
                          : m(a.difference)}
                    </span>
                  </header>
                  <small>Expected closing</small>
                  <b>{m(a.expected)}</b>
                  <div className="account-card-numbers">
                    <span>
                      Opening<strong>{m(a.opening)}</strong>
                    </span>
                    <span>
                      In<strong className="green-text">{m(a.inflow)}</strong>
                    </span>
                    <span>
                      Out<strong>{m(a.outflow)}</strong>
                    </span>
                  </div>
                  <footer>
                    Counted closing
                    <strong>
                      {a.counted === null ? "Not counted" : m(a.counted)}
                    </strong>
                  </footer>
                  {!a.configured && (
                    <small className="account-unconfigured">
                      Opening balance not set
                    </small>
                  )}
                </article>
              ))}
            </div>
            <div className="table-scroll cashbook-account-table">
              <table>
                <thead>
                  <tr>
                    <th>ACCOUNT / PLATFORM</th>
                    <th>BROUGHT FORWARD</th>
                    <th>MONEY IN</th>
                    <th>MONEY OUT</th>
                    <th>EXPECTED CLOSING</th>
                    <th>COUNTED CLOSING</th>
                    <th>EXCESS / SHORTAGE</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.name}</strong>
                        {!a.configured && (
                          <small className="cell-small">
                            Opening balance not set
                          </small>
                        )}
                      </td>
                      <td>{m(a.opening)}</td>
                      <td className="green-text">{m(a.inflow)}</td>
                      <td>{m(a.outflow)}</td>
                      <td className="amount-cell">{m(a.expected)}</td>
                      <td>
                        {a.counted === null ? "Not counted" : m(a.counted)}
                      </td>
                      <td>
                        <span
                          className={
                            "badge " +
                            (a.difference === null
                              ? "neutral"
                              : a.difference === 0
                                ? "green"
                                : a.difference < 0
                                  ? "red"
                                  : "orange")
                          }
                        >
                          {a.difference === null
                            ? "Not reconciled"
                            : a.difference === 0
                              ? "Balanced"
                              : m(a.difference)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td>TOTAL</td>
                    <td>{m(accounts.reduce((n, a) => n + a.opening, 0))}</td>
                    <td>{m(accounts.reduce((n, a) => n + a.inflow, 0))}</td>
                    <td>{m(accounts.reduce((n, a) => n + a.outflow, 0))}</td>
                    <td>{m(accounts.reduce((n, a) => n + a.expected, 0))}</td>
                    <td>
                      {m(accounts.reduce((n, a) => n + (a.counted ?? 0), 0))}
                      <small className="cell-small">
                        Counted accounts only
                      </small>
                    </td>
                    <td>
                      {m(accounts.reduce((n, a) => n + (a.difference ?? 0), 0))}
                      <small className="cell-small">
                        Counted accounts only
                      </small>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <div className="panel-note">
              Opening balances carry forward automatically. A counted closing is
              used when available; otherwise the calculated closing is carried
              forward. Corrections apply to the selected date and keep their
              reason in the audit log.
            </div>
            <div className="cashbook-account-buttons">
              {session.role === "owner" && (
                <button
                  className="button secondary"
                  disabled={
                    !f.accounts.some(
                      (a) => a.configured && a.openingDate <= date,
                    ) || tenant.closedDays.includes(date)
                  }
                  onClick={() => setDialog({ kind: "opening" })}
                >
                  Correct opening balance
                </button>
              )}
              {session.role === "owner" && (
                <button
                  className="button secondary"
                  onClick={() => setDialog({ kind: "account" })}
                >
                  <Plus size={16} />
                  Account / opening balance
                </button>
              )}
              <button
                className="button secondary"
                onClick={() =>
                  setDialog({ kind: "entry", defaultKind: "transfer" })
                }
              >
                <ArrowLeftRight size={16} />
                Move money
              </button>
              <button
                className="button secondary"
                onClick={() =>
                  setDialog({ kind: "entry", defaultKind: "capital-in" })
                }
              >
                Owner money in / out
              </button>
            </div>
          </div>
          <div className="panel cashbook-daily">
            <div className="panel-title">
              <div>
                <h2>Today’s money movements</h2>
                <p>
                  Credit sales appear when money is collected. Agency principal
                  is kept out of revenue.
                </p>
              </div>
              <span className="count-badge">{dayMoves.length}</span>
            </div>
            {dayMoves.length ? (
              <>
                <div className="cashbook-movement-cards">
                  {dayMoves.map((e, i) => (
                    <article key={e.id + i}>
                      <div>
                        <strong>{e.description}</strong>
                        <small>
                          {f.accounts.find((a) => a.id === e.accountId)?.name} ·{" "}
                          {e.group}
                        </small>
                      </div>
                      <span
                        className={e.amount > 0 ? "green-text" : "money-out"}
                      >
                        {e.amount > 0 ? "+" : "−"}
                        {m(Math.abs(e.amount))}
                      </span>
                    </article>
                  ))}
                </div>
                <div className="table-scroll cashbook-movement-table">
                  <table>
                    <thead>
                      <tr>
                        <th>DETAILS</th>
                        <th>ACCOUNT</th>
                        <th>MONEY IN</th>
                        <th>MONEY OUT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dayMoves.map((e, i) => (
                        <tr key={e.id + i}>
                          <td>
                            <strong>{e.description}</strong>
                            <small className="cell-small">{e.group}</small>
                          </td>
                          <td>
                            {f.accounts.find((a) => a.id === e.accountId)?.name}
                          </td>
                          <td className="green-text">
                            {e.amount > 0 ? m(e.amount) : "—"}
                          </td>
                          <td>{e.amount < 0 ? m(-e.amount) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <Empty
                title="No money moved on this date"
                detail="Sales, collections, payments, expenses and account transfers will appear automatically."
              />
            )}
          </div>
          <div className="cashbook-month-note">
            <Calculator size={21} />
            <p>
              <strong>Month to {dayLabel(date)}</strong>Service revenue (Revenue
              BC) {m(summary.businessRevenue)} · Agency net fees{" "}
              {m(summary.agencyGross)} · Expenses{" "}
              {m(summary.businessExpenses + summary.agencyExpenses)}. These are
              operating receipts and expenses, not a full accounting profit
              statement.
            </p>
          </div>
        </>
      ) : (
        <div className="panel">
          <div className="panel-title">
            <div>
              <h2>{tab}</h2>
              <p>
                {["Receivables", "Payables"].includes(tab)
                  ? "All outstanding records, including earlier dates. Payments can be partial."
                  : "Showing entries for " +
                    month +
                    ". Each entry feeds the cash book automatically."}
              </p>
            </div>
            <button
              className="button primary"
              onClick={() =>
                tab==="Agency / POS"?setBatch(true):setDialog({
                  kind: "entry",
                  defaultKind:
                    tab === "Agency / POS"
                      ? "agency"
                      : tab === "Expenses"
                        ? "expense-business"
                        : tab === "Payables"
                          ? "payable"
                          : tab === "Receivables"
                            ? "receivable"
                            : tab === "Contributions"
                              ? "contribution"
                              : "other-income",
                })
              }
            >
              <Plus size={17} />
              {tab==="Agency / POS"?"Add transactions":"New entry"}
            </button>
          </div>
          <div className="table-toolbar">
            <div className="search-input">
              <Search size={17} />
              <input
                placeholder="Find a name or entry…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          {["Receivables", "Payables"].includes(tab) ? (
            debts.length ? (
              <>
                <div className="cashbook-debt-cards">
                  {debts.map((r) => (
                    <article key={r.id}>
                      <strong>{r.party}</strong>
                      <small>
                        {dayLabel(r.date)} ·{" "}
                        {r.entry?.description || "Credit sale"}
                      </small>
                      <div>
                        <span>Still owing</span>
                        <b>{m(r.owing)}</b>
                      </div>
                      {<button className="text-button" onClick={()=>receiptHistory(r)}>{tab==='Receivables'?'Payment history':'Payout history'}</button>}{r.owing > 0 && (
                        <button
                          className="button secondary"
                          onClick={() =>
                            r.sale
                              ? onSalePayment(r.sale)
                              : setDialog({ kind: "payment", entry: r.entry! })
                          }
                        >
                          {tab === "Receivables"
                            ? "Collect payment"
                            : "Record payment"}
                        </button>
                      )}
                    </article>
                  ))}
                </div>
                <div className="table-scroll cashbook-debt-table">
                  <table>
                    <thead>
                      <tr>
                        <th>PERSON / BUSINESS</th>
                        <th>DATE</th>
                        <th>ORIGINAL AMOUNT</th>
                        <th>STILL OWING</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {debts.map((r) => (
                        <tr key={r.id}>
                          <td>
                            <strong>{r.party}</strong>
                            <small className="cell-small">
                              {r.entry?.description || "Credit sale"}
                            </small>
                          </td>
                          <td>{dayLabel(r.date)}</td>
                          <td>{m(r.total)}</td>
                          <td className="amount-cell">{m(r.owing)}</td>
                          <td>
                            {<button className="text-button" onClick={()=>receiptHistory(r)}>{tab==='Receivables'?'Payment history':'Payout history'}</button>}{r.owing > 0 && (
                              <button
                                className="button secondary small"
                                onClick={() =>
                                  r.sale
                                    ? onSalePayment(r.sale)
                                    : setDialog({
                                        kind: "payment",
                                        entry: r.entry!,
                                      })
                                }
                              >
                                {tab === "Receivables"
                                  ? "Collect payment"
                                  : "Record payment"}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <Empty
                title="Nothing owing here"
                detail="Add a receivable or payable when money becomes due."
              />
            )
          ) : visibleEntries.length ? (
            <>
              <div className="cashbook-entry-cards">
                {visibleEntries.map((e) => (
                  <article key={e.id}>
                    <header>
                      <span>{dayLabel(e.date)}</span>
                      <small>{FINANCE_KINDS[e.kind]}</small>
                    </header>
                    <strong>{e.description}</strong>
                    <small>
                      {e.party || e.staff}
                      {e.kind === "agency"
                        ? " · " +
                          f.accounts.find((a) => a.id === e.otherAccountId)
                            ?.name
                        : ""}
                    </small>
                    <div>
                      <span>
                        {e.kind === "agency" ? "Principal handled" : "Amount"}
                      </span>
                      <b>{m(e.amount)}</b>
                    </div>
                    {e.kind === "agency" && (
                      <div className="entry-earnings">
                        <span>Net earnings</span>
                        <b>{m(e.officeCharge - e.bankCharge - e.stampDuty)}</b>
                      </div>
                    )}
                    {["contribution", "monthly-contribution"].includes(
                      e.kind,
                    ) && (
                      <>
                        <div>
                          <span>Still held</span>
                          <b>{m(entryBalance(e))}</b>
                        </div>
                        {<button className="text-button" onClick={()=>setHistory(e)}>Payout history</button>}{entryBalance(e) > 0 && (
                          <button
                            className="button secondary"
                            onClick={() =>
                              setDialog({ kind: "payment", entry: e })
                            }
                          >
                            Pay out
                          </button>
                        )}
                      </>
                    )}
                    {!e.payments.length && (
                      <button
                        className="text-button entry-cancel"
                        onClick={() => setDialog({ kind: "void", entry: e })}
                      >
                        Cancel entry
                      </button>
                    )}
                  </article>
                ))}
              </div>
              <div className="table-scroll cashbook-entry-table">
                <table>
                  <thead>
                    <tr>
                      <th>DATE</th>
                      <th>DETAILS</th>
                      <th>TYPE / PLATFORM</th>
                      <th>AMOUNT</th>
                      <th>
                        {tab === "Agency / POS" ? "NET EARNINGS" : "REMAINING"}
                      </th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {visibleEntries.map((e) => (
                      <tr key={e.id}>
                        <td>{dayLabel(e.date)}</td>
                        <td>
                          <strong>{e.description}</strong>
                          <small className="cell-small">
                            {e.party || e.staff}
                          </small>
                        </td>
                        <td>
                          {e.kind === "agency"
                            ? f.accounts.find((a) => a.id === e.otherAccountId)
                                ?.name
                            : FINANCE_KINDS[e.kind]}
                          <small className="cell-small">{e.direction}</small>
                        </td>
                        <td className="amount-cell">{m(e.amount)}</td>
                        <td>
                          {e.kind === "agency"
                            ? m(e.officeCharge - e.bankCharge - e.stampDuty)
                            : ["contribution", "monthly-contribution"].includes(
                                  e.kind,
                                )
                              ? m(entryBalance(e))
                              : "—"}
                        </td>
                        <td>
                          {["contribution", "monthly-contribution", "payable"].includes(e.kind)&&<button className="text-button" onClick={()=>setHistory(e)}>Payout history</button>}{["contribution", "monthly-contribution"].includes(
                            e.kind,
                          ) &&
                            entryBalance(e) > 0 && (
                              <button
                                className="button secondary small"
                                onClick={() =>
                                  setDialog({ kind: "payment", entry: e })
                                }
                              >
                                Pay out
                              </button>
                            )}
                          {!e.payments.length && (
                            <button
                              className="icon-button"
                              aria-label={"Cancel " + e.description}
                              onClick={() =>
                                setDialog({ kind: "void", entry: e })
                              }
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <Empty
              title="Ready for your first entry"
              detail="Use New entry to record this part of your cash book."
            />
          )}
          {tab === "Contributions" && (
            <div className="panel-note">
              Daily contributions still held: {m(summary.dailyContributions)} ·
              Monthly contributions still held:{" "}
              {m(summary.monthlyContributions)}. Contributions are held funds,
              not business revenue.
            </div>
          )}
        </div>
      )}
      {batch&&<AgencyBatch tenant={tenant} date={date} onClose={()=>setBatch(false)} onSave={onSave}/>}
      {history&&<PayoutHistory entry={history} tenant={tenant} pendingCount={pendingCount} onClose={()=>setHistory(null)} onRefresh={onRefresh}/>}
      {dialog && (
        <FinanceForm
          dialog={dialog}
          date={date}
          tenant={tenant}
          onClose={() => setDialog(null)}
          onSave={save}
        />
      )}
    </div>
  );
}
function FinanceForm({
  dialog,
  date,
  tenant,
  onClose,
  onSave,
}: {
  dialog: Exclude<Dialog, null>;
  date: string;
  tenant: PublicTenant;
  onClose: () => void;
  onSave: (
    type: Operation["type"],
    payload: Record<string, unknown>,
  ) => Promise<void>;
}) {
  const f = financeOf(tenant),
    [kind, setKind] = useState<LedgerKind>(
      dialog.kind === "entry" ? dialog.defaultKind : "expense-business",
    ),
    [accountId, setAccountId] = useState(
      dialog.kind === "account"
        ? f.accounts.find((a) => !a.configured)?.id || "new"
        : dialog.kind === "opening"
          ? f.accounts.find((a) => a.configured && a.openingDate <= date)?.id ||
            "cash"
          : "cash",
    ),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const account = f.accounts.find((a) => a.id === accountId),
    recon = f.reconciliations.find((r) => r.date === date);
  const title =
    dialog.kind === "entry"
      ? "Record a cash-book entry"
      : dialog.kind === "account"
        ? "Set an initial opening balance"
        : dialog.kind === "opening"
          ? "Correct opening balance"
          : dialog.kind === "reconcile"
            ? "Count & reconcile"
            : dialog.kind === "void"
              ? "Cancel this entry"
              : dialog.entry.kind === "receivable"
                ? "Collect a payment"
                : "Record a payment / payout";
  const accountOptions = f.accounts.filter((a) => a.openingDate <= date);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const d = new FormData(e.currentTarget),
      c = (name: string) => Math.round(Number(d.get(name) || 0) * 100);
    try {
      switch (dialog.kind) {
        case "entry":
          await onSave("finance.entry", {
            id: crypto.randomUUID(),
            kind,
            date: d.get("date"),
            description: d.get("description"),
            party: d.get("party") || "",
            amount: c("amount"),
            accountId: d.get("accountId"),
            otherAccountId: d.get("otherAccountId") || undefined,
            direction: d.get("direction") || undefined,
            officeCharge: c("officeCharge"),
            bankCharge: c("bankCharge"),
            stampDuty: c("stampDuty"),
            cashMovement: d.get("cashMovement") === "on",
          });
          break;
        case "payment":
          await onSave("finance.payment", {
            entryId: dialog.entry.id,
            version: dialog.entry.version,
            date: d.get("date"),
            amount: c("amount"),
            accountId: d.get("accountId"),
          });
          break;
        case "void":
          await onSave("finance.void", {
            entryId: dialog.entry.id,
            version: dialog.entry.version,
            reason: d.get("reason"),
          });
          break;
        case "account":
          await onSave("finance.account", {
            id: accountId === "new" ? crypto.randomUUID() : accountId,
            name: d.get("name"),
            kind: d.get("kind"),
            openingDate: d.get("openingDate"),
            openingBalance: c("openingBalance"),
            version: account?.version || 0,
          });
          break;
        case "opening":
          await onSave("finance.opening", {
            accountId,
            date,
            amount: c("amount"),
            reason: d.get("reason"),
            version:
              f.openingCorrections?.find(
                (c) => c.accountId === accountId && c.date === date,
              )?.version || 0,
            expectedOpening: accountDay(tenant, accountId, date).opening,
          });
          break;
        case "reconcile": {
          const counts = f.accounts
            .filter((a) => d.get(a.id) !== "" && d.has(a.id))
            .map((a) => ({ accountId: a.id, amount: c(a.id) }));
          if (!counts.length)
            throw new Error(
              "Enter a real closing balance for at least one account. Leave uncounted accounts blank.",
            );
          await onSave("finance.reconcile", {
            id: recon?.id || crypto.randomUUID(),
            date,
            version: recon?.version || 0,
            counts,
          });
          break;
        }
      }
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  const selectAccounts = (name = "accountId", cashOnly = false) => (
    <select
      name={name}
      defaultValue={
        cashOnly ? "cash" : name === "otherAccountId" ? "bank" : "cash"
      }
    >
      {accountOptions
        .filter((a) => !cashOnly || a.kind === "cash")
        .filter(
          (a) =>
            kind !== "agency" || name !== "otherAccountId" || a.kind === "bank",
        )
        .map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
    </select>
  );
  return (
    <Modal
      title={title}
      subtitle="Your cash book updates automatically. Changes can be saved offline."
      onClose={onClose}
      wide={dialog.kind === "reconcile"}
    >
      <form className="standard-form finance-form" onSubmit={submit}>
        {dialog.kind === "entry" && (
          <>
            <label>
              What are you recording?
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as LedgerKind)}
              >
                {Object.entries(FINANCE_KINDS).map(([k, v]) => (
                  <option value={k} key={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-grid">
              <label>
                Date
                <input
                  name="date"
                  type="date"
                  max={today()}
                  defaultValue={date}
                  required
                />
              </label>
              <label>
                {kind === "agency" ? "Principal amount handled" : "Amount"} (
                {tenant.currency})
                <input
                  name="amount"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  required
                />
              </label>
            </div>
            <label>
              Details / reference
              <input
                name="description"
                required
                minLength={2}
                maxLength={300}
                placeholder={
                  kind === "agency"
                    ? "Customer transaction or reference"
                    : "What is this entry for?"
                }
              />
            </label>
            {[
              "receivable",
              "payable",
              "contribution",
              "monthly-contribution",
              "agency",
            ].includes(kind) && (
              <label>
                {kind === "payable"
                  ? "Who do we owe?"
                  : kind === "receivable"
                    ? "Who owes us?"
                    : "Customer / contributor name"}
                <input
                  name="party"
                  required={kind !== "agency"}
                  maxLength={200}
                />
              </label>
            )}
            {kind === "agency" ? (
              <>
                <label>
                  Transaction
                  <select name="direction">
                    <option value="withdrawal">Customer withdraws cash</option>
                    <option value="deposit">Customer deposits cash</option>
                  </select>
                </label>
                <div className="form-grid">
                  <label>
                    Cash comes from / goes into
                    {selectAccounts("accountId", true)}
                  </label>
                  <label>
                    Platform / wallet{selectAccounts("otherAccountId")}
                  </label>
                </div>
                <div className="finance-fees">
                  <label>
                    Office charge collected
                    <input
                      name="officeCharge"
                      type="number"
                      min="0"
                      step="0.01"
                      defaultValue="0"
                    />
                  </label>
                  <label>
                    Bank charge
                    <input
                      name="bankCharge"
                      type="number"
                      min="0"
                      step="0.01"
                      defaultValue="0"
                    />
                  </label>
                  <label>
                    Stamp duty
                    <input
                      name="stampDuty"
                      type="number"
                      min="0"
                      step="0.01"
                      defaultValue="0"
                    />
                  </label>
                </div>
                <p className="form-hint">
                  The office fee is received in cash; bank charge and stamp duty
                  reduce the platform balance. Earnings = office charge − bank
                  charge − stamp duty. Principal moves between cash and the
                  platform and is not revenue.
                </p>
              </>
            ) : kind === "transfer" ? (
              <div className="form-grid">
                <label>From{selectAccounts("accountId")}</label>
                <label>To{selectAccounts("otherAccountId")}</label>
              </div>
            ) : (
              <label>
                {kind.startsWith("expense") || kind === "capital-out"
                  ? "Pay from"
                  : "Account"}
                {selectAccounts()}
              </label>
            )}
            {kind === "receivable" && (
              <label className="checkbox-label">
                <input name="cashMovement" type="checkbox" />
                We handed out this money now (cash advance).
              </label>
            )}
            {kind === "payable" && (
              <label className="checkbox-label">
                <input name="cashMovement" type="checkbox" />
                We received this money now (for example, a loan).
              </label>
            )}
            {["receivable", "payable"].includes(kind) && (
              <p className="form-hint">
                Leave this unchecked for an unpaid invoice or bill where no
                money moved yet. Use payments later to record the actual
                collection or payment.
              </p>
            )}
            {["contribution", "monthly-contribution"].includes(kind) && (
              <p className="form-hint">
                This records money received and held for the contributor. Use
                Pay out later. It is not counted as business revenue.
              </p>
            )}
          </>
        )}
        {dialog.kind === "payment" && (
          <>
            <div className="balance-highlight">
              <span>{dialog.entry.party} · remaining</span>
              <strong>
                {money(entryBalance(dialog.entry), tenant.currency)}
              </strong>
            </div>
            <div className="form-grid">
              <label>
                Amount
                <input
                  name="amount"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  max={entryBalance(dialog.entry) / 100}
                  step="0.01"
                  defaultValue={entryBalance(dialog.entry) / 100}
                  required
                />
              </label>
              <label>
                Date
                <input
                  name="date"
                  type="date"
                  min={dialog.entry.date}
                  max={today()}
                  defaultValue={date < dialog.entry.date ? today() : date}
                  required
                />
              </label>
            </div>
            <label>
              {dialog.entry.kind === "receivable" ? "Receive into" : "Pay from"}
              {selectAccounts()}
            </label>
          </>
        )}
        {dialog.kind === "void" && (
          <>
            <p className="form-hint">
              This keeps the original record and audit history, and removes its
              effect from balances. Entries with payments cannot be cancelled.
            </p>
            <label>
              Reason
              <input name="reason" required minLength={3} maxLength={500} />
            </label>
          </>
        )}
        {dialog.kind === "account" && (
          <>
            <label>
              Account
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
              >
                {f.accounts
                  .filter((a) => !a.configured)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                <option value="new">+ New account / platform</option>
              </select>
            </label>
            <div key={accountId} className="opening-account-fields">
              <label>
                Account name
                <input
                  name="name"
                  defaultValue={account?.name || ""}
                  minLength={2}
                  required
                />
              </label>
              <div className="form-grid">
                <label>
                  Type
                  <select name="kind" defaultValue={account?.kind || "bank"}>
                    <option value="cash">Physical cash</option>
                    <option value="bank">Bank / platform / wallet</option>
                  </select>
                </label>
                <label>
                  Starting date
                  <input
                    type="date"
                    name="openingDate"
                    defaultValue={date}
                    max={today()}
                    required
                  />
                </label>
              </div>
              <label>
                Balance at the START of that date
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  name="openingBalance"
                  defaultValue="0"
                  required
                />
              </label>
            </div>
            <p className="form-hint">
              This is your cutover balance. Earlier movements are excluded for
              this account. After this one-time setup, balances carry forward
              automatically. Use Correct opening balance for a dated correction,
              or record owner money in/out when money actually moves.
            </p>
          </>
        )}
        {dialog.kind === "opening" && (
          <>
            <p className="form-hint">
              For {dayLabel(date)}, the opening is carried from the previous
              closing automatically. Correct it here only when needed. Earlier
              closing records stay unchanged; the correction carries forward
              until the next counted closing or correction.
            </p>
            <label>
              Account
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
              >
                {f.accounts
                  .filter((a) => a.configured && a.openingDate <= date)
                  .map((a) => (
                    <option value={a.id} key={a.id}>
                      {a.name}
                    </option>
                  ))}
              </select>
            </label>
            <div key={accountId}>
              <div className="balance-highlight">
                <span>Current opening · {dayLabel(date)}</span>
                <strong>
                  {money(
                    accountDay(tenant, accountId, date).opening,
                    tenant.currency,
                  )}
                </strong>
              </div>
              <label>
                Correct opening amount
                <input
                  name="amount"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min={account?.kind === "cash" ? 0 : undefined}
                  defaultValue={
                    accountDay(tenant, accountId, date).opening / 100
                  }
                  required
                />
              </label>
              <label>
                Reason for correction
                <input
                  name="reason"
                  required
                  minLength={3}
                  maxLength={500}
                  placeholder="Explain why the opening needs correcting"
                />
              </label>
            </div>
          </>
        )}
        {dialog.kind === "reconcile" && (
          <>
            <p className="form-hint">
              Enter actual closing balances from cash counted and each
              bank/platform. Blank means not counted. The difference is counted
              closing minus expected closing; the next day starts from counted
              closing where available.
            </p>
            <div className="reconcile-inputs">
              {f.accounts
                .filter((a) => a.openingDate <= date)
                .map((a) => {
                  const v = accountDay(tenant, a.id, date);
                  return (
                    <label key={a.id}>
                      <span>
                        <strong>{a.name}</strong>
                        <small>
                          Expected: {money(v.expected, tenant.currency)}
                        </small>
                      </span>
                      <input
                        aria-label={"Counted " + a.name}
                        type="number"
                        name={a.id}
                        min={a.kind === "cash" ? 0 : undefined}
                        step="0.01"
                        inputMode="decimal"
                        placeholder="Not counted"
                        defaultValue={v.counted === null ? "" : v.counted / 100}
                      />
                    </label>
                  );
                })}
            </div>
          </>
        )}
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button primary" disabled={busy}>
            <Check size={17} />
            {busy
              ? "Saving…"
              : dialog.kind === "reconcile"
                ? "Save counted balances"
                : dialog.kind === "opening"
                  ? "Save opening correction"
                  : "Save entry"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
