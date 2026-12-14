import { useState } from "react";
import { Download, Search } from "lucide-react";
import { useStore } from "../../hooks/useStore";
import { gateways, outcomes } from "../../types";
import type { Transaction } from "../../types";
import { csvCell, dateTime, download, money } from "../../utils/format";
import { Modal } from "../../components/Modal";
import { providers } from "../../providers";
export function TransactionTable() {
  const { transactions, saveTransaction } = useStore();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [gateway, setGateway] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(0);
  const [detail, setDetail] = useState<Transaction>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const filtered = transactions
    .filter(
      (t) =>
        [t.name, t.reference, t.id]
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (status === "all" || t.status === status) &&
        (gateway === "all" || t.gateway === gateway),
    )
    .sort((a, b) =>
      sort === "amount"
        ? b.amount - a.amount
        : sort === "oldest"
          ? a.date.localeCompare(b.date)
          : b.date.localeCompare(a.date),
    );
  const pages = Math.max(1, Math.ceil(filtered.length / 7));
  const current = Math.min(page, pages - 1);
  const rows = filtered.slice(current * 7, current * 7 + 7);
  function exportCsv() {
    download(
      [
        [
          "Transaction ID",
          "Customer",
          "Reference",
          "Amount INR",
          "Fee INR",
          "Gateway",
          "Method",
          "Status",
          "Date",
        ],
        ...filtered.map((t) => [
          t.id,
          t.name,
          t.reference,
          t.amount,
          t.fee,
          t.gateway,
          t.method,
          t.status,
          t.date,
        ]),
      ]
        .map((row) => row.map(csvCell).join(","))
        .join("\r\n"),
      "fictional-demo-transactions.csv",
      "text/csv;charset=utf-8",
    );
  }
  async function refund() {
    if (!detail || busy) return;
    setBusy(true);
    try {
      const latest = transactions.find((t) => t.id === detail.id);
      if (!latest || latest.status !== "successful") throw new Error();
      const tx = await providers[detail.gateway].simulateRefund(latest);
      saveTransaction(tx);
      setDetail(tx);
    } catch {
      setError(
        "Refund could not be simulated. Only successful transactions are eligible.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel transaction-panel">
      <div className="section-heading">
        <div>
          <h2>Transactions</h2>
          <p>Every demo payment, in one place.</p>
        </div>
        <button className="secondary" onClick={exportCsv}>
          <Download size={16} />
          Export CSV
        </button>
      </div>
      <div className="table-filters">
        <label className="search-input">
          <Search size={16} />
          <input
            aria-label="Search transactions"
            placeholder="Search name, reference or ID"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </label>
        <select
          aria-label="Filter status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
        >
          <option value="all">All statuses</option>
          {[...outcomes, "refunded"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Filter gateway"
          value={gateway}
          onChange={(e) => {
            setGateway(e.target.value);
            setPage(0);
          }}
        >
          <option value="all">All gateways</option>
          {gateways.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <select
          aria-label="Sort transactions"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="amount">Highest amount</option>
        </select>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Customer / transaction</th>
              <th>Reference</th>
              <th>Amount</th>
              <th>Provider / method</th>
              <th>Status</th>
              <th>Date & time</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id}>
                <td data-label="Customer">
                  <strong>{t.name}</strong>
                  <small>{t.id}</small>
                </td>
                <td data-label="Reference">{t.reference}</td>
                <td data-label="Amount">
                  <strong>{money(t.amount + t.fee)}</strong>
                </td>
                <td data-label="Provider">
                  {t.gateway}
                  <small>{t.method}</small>
                </td>
                <td data-label="Status">
                  <span className={`status status-${t.status.split(" ")[0]}`}>
                    {t.status}
                  </span>
                </td>
                <td data-label="Date">{dateTime(t.date)}</td>
                <td>
                  <button
                    className="text-button"
                    onClick={() => {
                      setDetail(t);
                      setError("");
                    }}
                  >
                    View details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <div className="empty-state">
            No matching transactions. Try another search or filter.
          </div>
        )}
      </div>
      <div className="pagination">
        <span>
          {filtered.length} fictional transactions · Page {current + 1} of{" "}
          {pages}
        </span>
        <div>
          <button
            className="secondary"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            Previous
          </button>
          <button
            className="secondary"
            disabled={current >= pages - 1}
            onClick={() => setPage(current + 1)}
          >
            Next
          </button>
        </div>
      </div>
      {detail && (
        <Modal
          drawer
          title="Transaction details"
          onClose={() => setDetail(undefined)}
        >
          <span className={`status status-${detail.status.split(" ")[0]}`}>
            {detail.status}
          </span>
          <h2 className="result-amount">{money(detail.amount + detail.fee)}</h2>
          <dl className="review-list">
            {[
              ["Transaction ID", detail.id],
              ["Customer", detail.name],
              ["Email", detail.email],
              ["Reference", detail.reference],
              ["Gateway", detail.gateway],
              ["Method", detail.method],
              ["Date", dateTime(detail.date)],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="notice">
            Fictional transaction. Refunds are simulated and do not move money.
          </p>
          {detail.status === "successful" && (
            <button className="primary full" disabled={busy} onClick={refund}>
              {busy ? "Simulating refund…" : "Simulate full refund"}
            </button>
          )}
          {detail.status === "refunded" && (
            <p role="status">Demo refund completed.</p>
          )}
          {error && <p role="alert">{error}</p>}
        </Modal>
      )}
    </section>
  );
}
