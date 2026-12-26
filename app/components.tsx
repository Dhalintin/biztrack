"use client";
import { useState, ReactNode } from "react";
import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  Wallet,
  CreditCard,
  ReceiptText,
  MoreHorizontal,
  Download,
  Search,
  Printer,
  Package,
  FileText,
  Clock,
  Banknote,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";
import { Sale, Item, today, money, balance } from "@/lib/model";
import {excelFile} from "@/lib/xlsx";
import { FriendlySales } from "./easy";
export const dayLabel = (v: string) =>
  new Date(v + "T12:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const initials = (s: string) =>
  s
    .split(" ")
    .map((v) => v[0])
    .slice(0, 2)
    .join("");
export function Empty({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="empty">
      <ReceiptText size={30} />
      <h3>{title}</h3>
      <p>{detail}</p>
    </div>
  );
}
export function Stat({
  label,
  value,
  icon,
  tone,
  trend,
  sub,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  tone: string;
  trend: string;
  sub: string;
}) {
  return (
    <div className={"stat-card " + tone}>
      <div className="stat-label">
        <span>{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-bottom">
        <div>
          <span
            className={
              "stat-trend " + (trend.startsWith("-") ? "negative" : "")
            }
          >
            {tone === "green" &&
              (trend.startsWith("-") ? (
                <ArrowDownRight size={13} />
              ) : (
                <ArrowUpRight size={13} />
              ))}{" "}
            {trend}
          </span>
          <small>{sub}</small>
        </div>
        <div className="mini-bars" aria-hidden="true">
          {[19, 27, 23, 35, 30, 42, 36, 49, 43, 55].map((h, i) => (
            <i
              key={i}
              style={{ height: h * 0.62, opacity: 0.22 + i * 0.075 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
export function RevenueChart({
  sales,
  currency,
  range,
  setRange,
}: {
  sales: Sale[];
  currency: string;
  range: string;
  setRange: (s: string) => void;
}) {
  const days = range === "This week" ? 7 : 30;
  const data = Array.from({ length: days }, (_, i) => {
    const d = new Date(today() + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() - (days - 1 - i));
    const date = d.toISOString().slice(0, 10);
    const group = sales.filter((s) => s.date === date);
    return {
      date,
      total: group.reduce((n, s) => n + s.total, 0),
      paid: group
        .filter((s) => s.method !== "credit")
        .reduce((n, s) => n + s.total, 0),
    };
  });
  const total = data.reduce((n, d) => n + d.total, 0);
  const max = Math.max(...data.map((d) => d.total), 1000000) * 1.25;
  const path = (key: "total" | "paid") =>
    data
      .map(
        (d, i) =>
          `${i ? "L" : "M"}${55 + (i * 600) / (days - 1)},${
            190 - (d[key] / max) * 165
          }`
      )
      .join(" ");
  const [hover, setHover] = useState<number | null>(null);
  return (
    <section className="panel revenue-panel">
      <div className="panel-title">
        <div>
          <h2>Revenue overview</h2>
          <p>A daily look at your business performance.</p>
        </div>
        <select
          className="select-button"
          value={range}
          onChange={(e) => setRange(e.target.value)}
        >
          <option>This month</option>
          <option>This week</option>
        </select>
      </div>
      <div className="revenue-summary">
        <strong>{money(total, currency)}</strong>
        <span className="badge green">
          <TrendingUp size={12} />
          Revenue
        </span>
        <div className="chart-legend">
          <span>
            <i className="legend-dot green-dot" />
            Total sales
          </span>
          <span>
            <i className="legend-dot blue-dot" />
            Paid sales
          </span>
        </div>
      </div>
      <div className="chart-container">
        <svg
          viewBox="0 0 690 235"
          role="img"
          aria-label={`${range} revenue: ${money(total, currency)}`}
        >
          <defs>
            <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#13a87d" stopOpacity=".13" />
              <stop offset="100%" stopColor="#13a87d" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <text x="0" y={29 + i * 41} className="axis-text">
                {Math.round((max * (4 - i)) / 4 / 100000)}k
              </text>
              <line
                x1="48"
                y1={25 + i * 41}
                x2="666"
                y2={25 + i * 41}
                stroke="var(--border)"
                strokeDasharray="4 5"
              />
            </g>
          ))}
          <path
            d={`${path("total")} L655,190 L55,190 Z`}
            fill="url(#revenue-fill)"
          />
          <path
            d={path("paid")}
            fill="none"
            stroke="#81a9ec"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          <path
            d={path("total")}
            fill="none"
            stroke="#15a37d"
            strokeWidth="2.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {data.map((d, i) => (
            <rect
              key={d.date}
              x={45 + (i * 600) / (days - 1)}
              y="0"
              width={Math.max(20, 600 / days)}
              height="205"
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
          {hover !== null && (
            <g pointerEvents="none">
              <line
                x1={55 + (hover * 600) / (days - 1)}
                x2={55 + (hover * 600) / (days - 1)}
                y1="20"
                y2="190"
                stroke="#15a37d"
                strokeDasharray="4 3"
              />
              <circle
                cx={55 + (hover * 600) / (days - 1)}
                cy={190 - (data[hover].total / max) * 165}
                r="5"
                fill="#15a37d"
                stroke="white"
                strokeWidth="3"
              />
            </g>
          )}
          {data
            .filter((_, i) => i % Math.ceil(days / 6) === 0 || i === days - 1)
            .map((d) => (
              <text
                key={d.date}
                x={55 + (data.indexOf(d) * 600) / (days - 1)}
                y="221"
                textAnchor="middle"
                className="axis-text"
              >
                {new Date(d.date + "T12:00:00Z").toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                })}
              </text>
            ))}
        </svg>
        {hover !== null && (
          <div className="chart-tooltip">
            {dayLabel(data[hover].date)}{" "}
            <strong>{money(data[hover].total, currency)}</strong>
          </div>
        )}
      </div>
      <div className="chart-footnote">
        <span className="status-dot" />
        Every transaction, a clearer picture.<span>Last {days} days</span>
      </div>
    </section>
  );
}
export function PaymentCard({
  sales,
  currency,
}: {
  sales: Sale[];
  currency: string;
}) {
  const total = sales.reduce((n, s) => n + s.total, 0);
  const methods = [
    { key: "cash", name: "Cash", color: "#16a47a" },
    { key: "transfer", name: "Transfer / POS", color: "#4c83e6" },
    { key: "credit", name: "Credit", color: "#f1b14b" },
  ];
  let offset = 0;
  return (
    <section className="panel payment-panel">
      <div className="panel-title">
        <div>
          <h2>Payment breakdown</h2>
          <p>How your customers paid today.</p>
        </div>
        <CreditCard size={18} className="muted" />
      </div>
      <div className="donut-wrap">
        <svg viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r="76"
            fill="none"
            stroke="var(--border)"
            strokeWidth="20"
          />
          {methods.map((method) => {
            const amount = sales
              .filter((s) => s.method === method.key)
              .reduce((n, s) => n + s.total, 0);
            const portion = total ? amount / total : 0,
              start = offset;
            offset += portion;
            return (
              <circle
                key={method.key}
                cx="100"
                cy="100"
                r="76"
                fill="none"
                stroke={method.color}
                strokeWidth="20"
                strokeDasharray={`${Math.max(0, portion * 477.5 - 5)} 477.5`}
                strokeDashoffset={-start * 477.5}
                transform="rotate(-90 100 100)"
              />
            );
          })}
        </svg>
        <div>
          <small>Total sales</small>
          <strong>{money(total, currency)}</strong>
          <span>across {sales.length} transactions</span>
        </div>
      </div>
      <div className="payment-legend">
        {methods.map((method) => {
          const amount = sales
            .filter((s) => s.method === method.key)
            .reduce((n, s) => n + s.total, 0);
          return (
            <div key={method.key}>
              <i style={{ background: method.color }} />
              <span>{method.name}</span>
              <strong>{money(amount, currency)}</strong>
              <small>{total ? Math.round((amount / total) * 100) : 0}%</small>
            </div>
          );
        })}
      </div>
    </section>
  );
}
export function TopServices({
  sales,
  currency,
}: {
  sales: Sale[];
  currency: string;
}) {
  const map = new Map<string, { name: string; qty: number; total: number }>();
  sales.forEach((s) =>
    s.lines.forEach((l) => {
      const c = map.get(l.itemId) || { name: l.name, qty: 0, total: 0 };
      c.qty += l.quantity;
      c.total += l.price * l.quantity;
      map.set(l.itemId, c);
    })
  );
  const items = [...map.values()].sort((a, b) => b.total - a.total).slice(0, 4),
    max = Math.max(...items.map((i) => i.total), 1);
  return (
    <section className="panel services-panel">
      <div className="panel-title">
        <div>
          <h2>Top services</h2>
          <p>Your best performers today.</p>
        </div>
        <TrendingUp size={18} className="muted" />
      </div>
      {!items.length ? (
        <Empty
          title="Ready for your first sale"
          detail="Your popular services appear here."
        />
      ) : (
        <div className="top-services">
          {items.map((i, n) => (
            <div key={i.name}>
              <div className="top-service-heading">
                <span className={"service-tile tone-" + n}>
                  {n === 0 ? (
                    <Printer size={17} />
                  ) : n === 1 ? (
                    <FileText size={17} />
                  ) : (
                    <Package size={17} />
                  )}
                </span>
                <div>
                  <strong>{i.name}</strong>
                  <small>{i.qty} units sold</small>
                </div>
                <b>{money(i.total, currency)}</b>
              </div>
              <div className="progress-track">
                <i style={{ width: `${(i.total / max) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="services-note">
        <span>✧</span> Small sales. Meaningful growth.
      </div>
    </section>
  );
}
export function SalesTable({
  sales,
  currency,
  onSale,
  compact = false,
}: {
  sales: Sale[];
  currency: string;
  onSale: (s: Sale) => void;
  compact?: boolean;
}) {
  if (!sales.length)
    return (
      <Empty
        title="No transactions yet"
        detail="Your next sale is the start of something good."
      />
    );
  return (
    <>
      <FriendlySales sales={sales} currency={currency} onSale={onSale} />
      <div className="table-scroll desktop-sales">
        <table>
          <thead>
            <tr>
              <th>
                TRANSACTION <ArrowDownRight size={12} />
              </th>
              <th>CUSTOMER</th>
              {!compact && <th>DATE</th>}
              <th>AMOUNT</th>
              <th>PAYMENT</th>
              <th>STATUS</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr
                key={s.id}
                onClick={() => onSale(s)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onSale(s);
                }}
              >
                <td>
                  <div className="transaction-cell">
                    <span
                      className={
                        "transaction-icon " +
                        (s.method === "credit" ? "credit" : "")
                      }
                    >
                      <ReceiptText size={16} />
                    </span>
                    <div>
                      <strong>#{s.id.slice(0, 6).toUpperCase()}</strong>
                      <small>
                        {s.lines[0]?.name}
                        {s.lines.length > 1 ? ` +${s.lines.length - 1}` : ""}
                      </small>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="customer-name">
                    {s.customer || "Walk-in customer"}
                  </span>
                  <small className="cell-small">
                    {compact
                      ? new Date(s.createdAt).toLocaleTimeString("en-NG", {
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Africa/Lagos",
                        })
                      : s.staff}
                  </small>
                </td>
                {!compact && <td>{dayLabel(s.date)}</td>}
                <td className="amount-cell">{money(s.total, currency)}</td>
                <td>
                  <span className="method-label">
                    {s.method === "cash" ? (
                      <Banknote size={13} />
                    ) : s.method === "transfer" ? (
                      <ArrowLeftRight size={13} />
                    ) : (
                      <Clock size={13} />
                    )}{" "}
                    {s.method === "transfer"
                      ? "Transfer"
                      : s.method === "cash"
                      ? "Cash"
                      : "Credit"}
                  </span>
                </td>
                <td>
                  <span
                    className={
                      "badge " +
                      (s.voided ? "red" : balance(s) > 0 ? "orange" : "green")
                    }
                  >
                    <i />
                    {s.voided ? "Voided" : balance(s) > 0 ? "Pending" : "Paid"}
                  </span>
                </td>
                <td>
                  <button
                    className="icon-button"
                    aria-label="View transaction"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSale(s);
                    }}
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export function Transactions({
  sales,
  currency,
  search,
  setSearch,
  onSale,
}: {
  sales: Sale[];
  currency: string;
  search: string;
  setSearch: (s: string) => void;
  onSale: (s: Sale) => void;
}) {
  const [method, setMethod] = useState("all"),
    [date, setDate] = useState(""),
    [page, setPage] = useState(0);
  const filtered = [...sales]
    .filter(
      (s) =>
        (method === "all" || s.method === method) &&
        (!date || s.date === date) &&
        `${s.id} ${s.customer} ${s.staff} ${s.lines
          .map((l) => l.name)
          .join(" ")}`
          .toLowerCase()
          .includes(search.toLowerCase())
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <div className="panel">
      <div className="panel-title">
        <div>
          <h2>
            Sales history <span className="count-badge">{filtered.length}</span>
          </h2>
          <p>Keep a clear record of your everyday business.</p>
        </div>
        <button
          className="button secondary small"
          onClick={() => exportSales(filtered, currency)}
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>
      <div className="table-toolbar">
        <div className="search-input">
          <Search size={17} />
          <input
            placeholder="Search items, people or sale numbers…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <input
          className="date-filter"
          type="date"
          aria-label="Filter by date"
          value={date}
          max={today()}
          onChange={(e) => {
            setDate(e.target.value);
            setPage(0);
          }}
        />
        <select
          className="select-button"
          value={method}
          onChange={(e) => {
            setMethod(e.target.value);
            setPage(0);
          }}
        >
          <option value="all">All payments</option>
          <option value="cash">Cash</option>
          <option value="transfer">Transfer / POS</option>
          <option value="credit">Credit</option>
        </select>
        {(date || search || method !== "all") && (
          <button
            className="text-button"
            onClick={() => {
              setDate("");
              setSearch("");
              setMethod("all");
              setPage(0);
            }}
          >
            Clear
          </button>
        )}
      </div>
      <SalesTable
        sales={filtered.slice(page * 10, page * 10 + 10)}
        currency={currency}
        onSale={onSale}
      />
      <div className="pagination">
        <span>
          Showing{" "}
          {filtered.length ? Math.min(page * 10 + 1, filtered.length) : 0}–
          {Math.min(page * 10 + 10, filtered.length)} of {filtered.length}{" "}
          transactions
        </span>
        <div>
          <button
            className="button secondary small"
            disabled={!page}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft size={14} />
            Previous
          </button>
          <button
            className="button secondary small"
            disabled={(page + 1) * 10 >= filtered.length}
            onClick={() => setPage(page + 1)}
          >
            Next
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
export function Services({
  items,
  currency,
  search,
  setSearch,
  onEdit,
  onAdd,
}: {
  items: Item[];
  currency: string;
  search: string;
  setSearch: (s: string) => void;
  onEdit: (i: Item) => void;
  onAdd: () => void;
}) {
  const [category, setCategory] = useState("All categories"),
    [inactive, setInactive] = useState(false);
  const filtered = items.filter(
    (i) =>
      (inactive || i.active) &&
      (category === "All categories" || i.category === category) &&
      i.name.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <>
      <div className="panel service-toolbar">
        <div className="search-input">
          <Search size={17} />
          <input
            placeholder="Find an item or service…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="select-button"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {["All categories", ...new Set(items.map((i) => i.category))].map(
            (c) => (
              <option key={c}>{c}</option>
            )
          )}
        </select>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={inactive}
            onChange={(e) => setInactive(e.target.checked)}
          />
          Show inactive
        </label>
        <span className="muted">{filtered.length} services</span>
      </div>
      <div className="service-grid">
        {filtered.map((i, n) => (
          <button className="service-card" key={i.id} onClick={() => onEdit(i)}>
            <div className="service-card-top">
              <span className={"service-tile tone-" + (n % 4)}>
                {i.category === "Printing" ? (
                  <Printer size={22} />
                ) : (
                  <Package size={22} />
                )}
              </span>
              <MoreHorizontal size={19} />
            </div>
            <span className="category-label">{i.category}</span>
            <h3>{i.name}</h3>
            <p>
              {money(i.price, currency)} <small>/ {i.unit}</small>
            </p>
            <div className="service-card-foot">
              <span className={"badge " + (i.active ? "green" : "neutral")}>
                <i />
                {i.active ? "Active" : "Inactive"}
              </span>
              <span>
                Edit service
                <ArrowUpRight size={14} />
              </span>
            </div>
          </button>
        ))}
        <button className="add-service-card" onClick={onAdd}>
          <span>
            <Plus size={23} />
          </span>
          <strong>Add something you sell</strong>
          <small>Products, services, or both.</small>
        </button>
      </div>
    </>
  );
}
export function Credit({
  sales,
  currency,
  onPay,
  onDetail,
}: {
  sales: Sale[];
  currency: string;
  onPay: (s: Sale) => void;
  onDetail: (s: Sale) => void;
}) {
  const [filter, setFilter] = useState("Outstanding"),
    [search, setSearch] = useState(""),
    [age, setAge] = useState("all");
  const ageDays = (s: Sale) =>
    Math.floor((Date.parse(today()) - Date.parse(s.date)) / 86400000);
  const filtered = sales
    .filter(
      (s) =>
        (filter === "All credit sales" || balance(s) > 0) &&
        s.customer.toLowerCase().includes(search.toLowerCase()) &&
        (age === "all" || ageDays(s) >= Number(age))
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  return (
    <>
      <div className="credit-summary">
        {[
          [
            "Total outstanding",
            sales.reduce((n, s) => n + balance(s), 0),
            "Across all unpaid credit sales",
            "orange",
          ],
          [
            "Credit collected",
            sales.flatMap((s) => s.payments).reduce((n, p) => n + p.amount, 0),
            "Payments received on credit sales",
            "green",
          ],
          [
            "Over 7 days old",
            sales
              .filter((s) => ageDays(s) >= 7)
              .reduce((n, s) => n + balance(s), 0),
            "A friendly follow-up goes a long way.",
            "red",
          ],
        ].map(([label, value, sub, tone]) => (
          <div className="panel" key={label}>
            <span className={"stat-icon " + tone}>
              <Wallet size={20} />
            </span>
            <p>{label}</p>
            <strong>{money(Number(value), currency)}</strong>
            <small>{sub}</small>
          </div>
        ))}
      </div>
      <div className="panel">
        <div className="table-toolbar">
          <div className="segmented">
            {["Outstanding", "All credit sales"].map((f) => (
              <button
                key={f}
                className={f === filter ? "selected" : ""}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="search-input">
            <Search size={16} />
            <input
              placeholder="Search customer…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="select-button"
            aria-label="Credit age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          >
            <option value="all">All ages</option>
            <option value="7">7+ days old</option>
            <option value="30">30+ days old</option>
          </select>
        </div>
        {filtered.length ? (
          <>
            <div className="credit-mobile">
              {filtered.map((s) => (
                <article key={s.id}>
                  <button className="credit-person" onClick={() => onDetail(s)}>
                    <span className="avatar">{initials(s.customer)}</span>
                    <span>
                      <strong>{s.customer}</strong>
                      <small>
                        {dayLabel(s.date)} · {ageDays(s)} days ago
                      </small>
                    </span>
                    <ArrowUpRight size={17} />
                  </button>
                  <div className="credit-mobile-balance">
                    <span>
                      {balance(s) > 0 ? "Still owes" : "Paid in full"}
                    </span>
                    <strong>{money(balance(s), currency)}</strong>
                  </div>
                  {balance(s) > 0 && (
                    <button
                      className="button secondary"
                      onClick={() => onPay(s)}
                    >
                      Record payment
                      <ArrowRight size={16} />
                    </button>
                  )}
                </article>
              ))}
            </div>
            <div className="table-scroll credit-desktop">
              <table>
                <thead>
                  <tr>
                    <th>CUSTOMER</th>
                    <th>SALE DATE</th>
                    <th>ORIGINAL AMOUNT</th>
                    <th>OUTSTANDING</th>
                    <th>AGE</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <button
                          className="text-button customer-link"
                          onClick={() => onDetail(s)}
                        >
                          {s.customer}
                        </button>
                        <small className="cell-small">
                          {s.phone || "#" + s.id.slice(0, 6).toUpperCase()}
                        </small>
                      </td>
                      <td>{dayLabel(s.date)}</td>
                      <td>{money(s.total, currency)}</td>
                      <td className="amount-cell">
                        {money(balance(s), currency)}
                      </td>
                      <td>
                        <span
                          className={
                            "badge " +
                            (balance(s) === 0
                              ? "green"
                              : ageDays(s) >= 7
                              ? "red"
                              : "orange")
                          }
                        >
                          {balance(s) === 0 ? "Settled" : `${ageDays(s)} days`}
                        </span>
                      </td>
                      <td>
                        {balance(s) > 0 && (
                          <button
                            className="button secondary small"
                            onClick={() => onPay(s)}
                          >
                            Record payment
                            <ArrowUpRight size={14} />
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
            title="All clear here"
            detail="No credit sales match this view."
          />
        )}
      </div>
    </>
  );
}
export function download(content: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function csv(rows: (string | number)[][], name: string) {
  download(
    "\uFEFF" +
      rows
        .map((r) =>
          r
            .map(
              (c) =>
                '"' +
                String(c)
                  .replace(/^[\s=+@\-]/, "'$&")
                  .replace(/"/g, '""') +
                '"'
            )
            .join(",")
        )
        .join("\r\n"),
    name,
    "text/csv;charset=utf-8"
  );
}
function exportSales(sales: Sale[], currency: string) {
  csv(
    [
      [
        "Reference",
        "Date",
        "Customer",
        "Staff",
        "Payment",
        `Amount (${currency})`,
        "Outstanding",
        "Status",
      ],
      ...sales.map((s) => [
        s.id,
        s.date,
        s.customer,
        s.staff,
        s.method,
        s.total / 100,
        balance(s) / 100,
        s.voided ? "Voided" : "Active",
      ]),
    ],
    "biztrack-transactions.csv"
  );
}
export function Reports({
  sales,
  currency,
}: {
  sales: Sale[];
  currency: string;
}) {
  const [range, setRange] = useState("This month"),
    [from, setFrom] = useState(today().slice(0, 8) + "01"),
    [to, setTo] = useState(today()),
    [type, setType] = useState("Daily summary");
  const bounds = () => {
    const now = today(),
      d = new Date(now + "T12:00:00Z");
    let start = now,
      end = now;
    if (range === "Yesterday") {
      d.setUTCDate(d.getUTCDate() - 1);
      start = end = d.toISOString().slice(0, 10);
    }
    if (range === "This month") start = now.slice(0, 8) + "01";
    if (range === "Last month") {
      d.setUTCDate(0);
      end = d.toISOString().slice(0, 10);
      start = end.slice(0, 8) + "01";
    }
    if (range === "This year") start = now.slice(0, 4) + "-01-01";
    if (range === "This week" || range === "Last week") {
      const diff = (d.getUTCDay() + 6) % 7;
      d.setUTCDate(d.getUTCDate() - diff - (range === "Last week" ? 7 : 0));
      start = d.toISOString().slice(0, 10);
      if (range === "Last week") {
        d.setUTCDate(d.getUTCDate() + 6);
        end = d.toISOString().slice(0, 10);
      }
    }
    if (range === "All time") start = "0000-01-01";
    if (range === "Custom range") {
      start = from;
      end = to;
    }
    return { start, end };
  };
  function exportExcel(only?:string){const chosen=only?list.filter(([k])=>k===only):list;const bytes=excelFile([{name:type.slice(0,31),rows:[['Name','Count',`Amount (${currency})`,...(type==='Profit report'?['Gross profit']:[])],...chosen.map(([k,v])=>[k,v.count,v.amount/100,...(type==='Profit report'?[v.profit/100]:[])])]}]);const url=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');a.href=url;a.download=(only||type).replace(/[^a-z0-9 -]/gi,'-')+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  const { start, end } = bounds();
  const filtered = sales.filter((s) => s.date >= start && s.date <= end),
    total = filtered.reduce((n, s) => n + s.total, 0),
    profit = filtered.reduce(
      (n, s) =>
        n + s.lines.reduce((a, l) => a + (l.price - l.cost) * l.quantity, 0),
      0
    );
  const rows = new Map<
    string,
    { count: number; amount: number; profit: number }
  >();
  filtered.forEach((s) => {
    const entries =
      type === "Item performance"
        ? s.lines.map((l) => ({
            key: l.name,
            count: l.quantity,
            amount: l.price * l.quantity,
            profit: (l.price - l.cost) * l.quantity,
          }))
        : [
            {
              key:
                type === "Staff performance"
                  ? s.staff
                  : type === "Payment methods"
                  ? s.method
                  : type === "Credit report"
                  ? s.method === "credit"
                    ? s.customer
                    : ""
                  : s.date,
              count: 1,
              amount: type === "Credit report" ? balance(s) : s.total,
              profit: s.lines.reduce(
                (n, l) => n + (l.price - l.cost) * l.quantity,
                0
              ),
            },
          ];
    entries
      .filter((e) => e.key)
      .forEach((e) => {
        const a = rows.get(e.key) || { count: 0, amount: 0, profit: 0 };
        a.count += e.count;
        a.amount += e.amount;
        a.profit += e.profit;
        rows.set(e.key, a);
      });
  });
  const list = [...rows.entries()].sort((a, b) => b[1].amount - a[1].amount);
  return (
    <>
      <div className="panel report-filters">
        <div>
          <CalendarDays size={18} />
          <strong>Reporting period</strong>
        </div>
        <select
          className="select-button"
          value={range}
          onChange={(e) => setRange(e.target.value)}
        >
          {[
            "Today",
            "Yesterday",
            "This week",
            "Last week",
            "This month",
            "Last month",
            "This year",
            "All time",
            "Custom range",
          ].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        {range === "Custom range" && (
          <>
            <input
              aria-label="Start date"
              type="date"
              value={from}
              max={to}
              onChange={(e) => setFrom(e.target.value)}
            />
            <span>to</span>
            <input
              aria-label="End date"
              type="date"
              min={from}
              max={today()}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </>
        )}
        <span className="muted">
          {range !== "All time"
            ? `${dayLabel(start)} — ${dayLabel(end)}`
            : "All recorded transactions"}
        </span>
      </div>
      <div className="stats-grid report-stats">
        <Stat
          label="Total revenue"
          value={money(total, currency)}
          icon={<TrendingUp size={19} />}
          tone="green"
          trend={`${filtered.length} sales`}
          sub="in selected period"
        />
        <Stat
          label="Gross profit"
          value={money(profit, currency)}
          icon={<BarChartIcon />}
          tone="blue"
          trend={
            total
              ? `${((profit / total) * 100).toFixed(1)}% margin`
              : "0% margin"
          }
          sub="before operating expenses"
        />
        <Stat
          label="Outstanding in period"
          value={money(
            filtered.reduce((n, s) => n + balance(s), 0),
            currency
          )}
          icon={<Wallet size={19} />}
          tone="orange"
          trend="Credit balances"
          sub="remaining today"
        />
        <Stat
          label="Average sale"
          value={money(filtered.length ? total / filtered.length : 0, currency)}
          icon={<ReceiptText size={19} />}
          tone="purple"
          trend={`${new Set(filtered.map((s) => s.staff)).size} team members`}
          sub="contributed to sales"
        />
      </div>
      <div className="panel">
        <div className="report-tabs">
          {[
            "Daily summary",
            "Item performance",
            "Payment methods",
            "Credit report",
            "Staff performance",
            "Profit report",
          ].map((v) => (
            <button
              className={type === v ? "active" : ""}
              key={v}
              onClick={() => setType(v)}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="panel-title">
          <div>
            <h2>{type}</h2>
            <p>
              {type === "Profit report"
                ? "Gross profit uses cost prices captured at the time of sale."
                : "Clear numbers. Better business decisions."}
            </p>
          </div>
          <button className="button secondary small" onClick={()=>exportExcel()}><Download size={15}/>Download this report (.xlsx)</button><button
            className="button secondary small"
            onClick={() =>
              csv(
                [
                  ["Name", "Count", `Amount (${currency})`, "Gross profit"],
                  ...list.map(([k, v]) => [
                    k,
                    v.count,
                    v.amount / 100,
                    v.profit / 100,
                  ]),
                ],
                "biztrack-report.csv"
              )
            }
          >
            <Download size={15} />
            Export CSV
          </button>
        </div>
        {list.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>
                    {type === "Daily summary" || type === "Profit report"
                      ? "DATE"
                      : type === "Item performance"
                      ? "SERVICE"
                      : type === "Staff performance"
                      ? "TEAM MEMBER"
                      : type === "Credit report"
                      ? "CUSTOMER"
                      : "METHOD"}
                  </th>
                  <th>
                    {type === "Item performance"
                      ? "UNITS SOLD"
                      : "TRANSACTIONS"}
                  </th>
                  <th>
                    {type === "Credit report" ? "OUTSTANDING" : "REVENUE"}
                  </th>
                  {type === "Profit report" && <th>GROSS PROFIT</th>}
                  <th>SHARE</th>
                </tr>
              </thead>
              <tbody>
                {list.map(([k, v]) => (
                  <tr key={k}>
                    <td>
                      <strong>
                        {type === "Daily summary" || type === "Profit report"
                          ? dayLabel(k)
                          : k}
                      </strong>
                    </td>
                    <td>{v.count}{type==='Item performance'&&<button className="text-button" aria-label={'Download '+k+' report'} onClick={()=>exportExcel(k)}>Download item</button>}</td>
                    <td className="amount-cell">{money(v.amount, currency)}</td>
                    {type === "Profit report" && (
                      <td className="green-text">
                        {money(v.profit, currency)}
                      </td>
                    )}
                    <td>
                      <div className="report-share">
                        <div className="progress-track">
                          <i
                            style={{
                              width: `${total ? (v.amount / total) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        {total ? ((v.amount / total) * 100).toFixed(1) : 0}%
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td>TOTAL</td>
                  <td>{list.reduce((n, [, v]) => n + v.count, 0)}</td>
                  <td>
                    {money(
                      list.reduce((n, [, v]) => n + v.amount, 0),
                      currency
                    )}
                  </td>
                  {type === "Profit report" && (
                    <td>{money(profit, currency)}</td>
                  )}
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <Empty
            title="No sales in this period"
            detail="Choose a different date range to explore your reports."
          />
        )}
      </div>
    </>
  );
}
function BarChartIcon() {
  return <TrendingUp size={19} />;
}
