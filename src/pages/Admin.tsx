import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  Palette,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { useStore } from "../hooks/useStore";
import { navigate } from "../router";
import { gateways, methods } from "../types";
import { money } from "../utils/format";
import { TransactionTable } from "../features/transactions/TransactionTable";
import { SettingsPanel } from "../features/admin/Settings";
const tabs = [
  ["Overview", LayoutDashboard],
  ["Transactions", ReceiptText],
  ["Analytics", BarChart3],
  ["Gateways", CreditCard],
  ["Branding", Palette],
] as const;
type AdminTab = (typeof tabs)[number][0];
export default function Admin({ search }: { search: string }) {
  const { transactions } = useStore();
  const requested = new URLSearchParams(search).get("tab");
  const tab: AdminTab = tabs.some(([name]) => name === requested)
    ? (requested as AdminTab)
    : "Overview";
  const success = transactions.filter((t) => t.status === "successful");
  const refunds = transactions.filter((t) => t.status === "refunded");
  const failures = transactions.filter((t) =>
    ["failed", "authentication unsuccessful", "gateway unavailable"].includes(
      t.status,
    ),
  );
  const settled = transactions.filter(
    (t) => t.status !== "pending" && t.status !== "cancelled",
  );
  const rate = settled.length
    ? Math.round(((success.length + refunds.length) / settled.length) * 100)
    : 0;
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - 6 + i);
    const tx = success.filter(
      (t) => new Date(t.date).toLocaleDateString() === day.toLocaleDateString(),
    );
    return {
      label: day.toLocaleDateString("en-IN", { weekday: "short" }),
      value: tx.reduce((s, t) => s + t.amount + t.fee, 0),
    };
  });
  const max = Math.max(...days.map((d) => d.value), 1);
  const distribution = (
    title: string,
    labels: readonly string[],
    key: "gateway" | "method" | "status",
  ) => (
    <section className="panel distribution">
      <h3>{title}</h3>
      {labels.map((label) => {
        const count = transactions.filter((t) => t[key] === label).length;
        return (
          <div key={label} className="distribution-row">
            <div>
              <span className="capitalize">{label}</span>
              <strong>{count}</strong>
            </div>
            <div className="bar-track">
              <span
                style={{
                  width: `${transactions.length ? (count / transactions.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        );
      })}
    </section>
  );
  const analytics = (
    <>
      <section className="panel chart-panel">
        <div className="section-heading">
          <div>
            <h2>Collection activity</h2>
            <p>Successful simulated collections · Last 7 days</p>
          </div>
          <span className="badge">INR</span>
        </div>
        <div
          className="trend-chart"
          role="img"
          aria-label={days
            .map((d) => `${d.label}: ${money(d.value)}`)
            .join(", ")}
        >
          {days.map((d, i) => (
            <div className="chart-column" key={i}>
              <span className="chart-value">
                {money(d.value).replace(".00", "")}
              </span>
              <div className="chart-track">
                <div
                  style={{ height: `${Math.max((d.value / max) * 100, 2)}%` }}
                />
              </div>
              <span>{d.label}</span>
            </div>
          ))}
        </div>
      </section>
      <div className="distribution-grid">
        {distribution("Gateway usage", gateways, "gateway")}
        {distribution("Payment methods", methods, "method")}
        {distribution(
          "Transaction statuses",
          [
            "successful",
            "pending",
            "failed",
            "refunded",
            "cancelled",
            "authentication unsuccessful",
            "gateway unavailable",
          ],
          "status",
        )}
      </div>
    </>
  );
  return (
    <main className="admin-main">
      <div className="page-intro">
        <div>
          <div className="eyebrow">MERCHANT WORKSPACE</div>
          <h1>Payments, at a glance.</h1>
          <p>A clear picture of your payment operations.</p>
        </div>
        <span className="badge">Fictional demonstration data</span>
      </div>
      <div className="admin-warning">
        Demo dashboard · No production authentication. Use fictional customer
        information only.
      </div>
      <nav className="admin-tabs" aria-label="Admin sections">
        {tabs.map(([name, Icon]) => {
          const I = Icon as typeof Wallet;
          return (
            <button
              key={name}
              className={tab === name ? "active" : ""}
              onClick={() =>
                navigate(
                  name === "Overview"
                    ? "/admin"
                    : `/admin?tab=${encodeURIComponent(name)}`,
                )
              }
            >
              <I size={17} />
              {name}
            </button>
          );
        })}
      </nav>
      {tab === "Overview" && (
        <>
          <div className="metrics">
            {[
              [
                "Simulated collections",
                money(success.reduce((s, t) => s + t.amount + t.fee, 0)),
              ],
              ["Successful payments", success.length],
              [
                "Pending payments",
                transactions.filter((t) => t.status === "pending").length,
              ],
              ["Failed payments", failures.length],
              ["Refunds", refunds.length],
              ["Payment success rate", `${rate}%`],
            ].map(([label, value]) => (
              <section className="panel metric" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </section>
            ))}
          </div>
          {analytics}
          <TransactionTable />
        </>
      )}
      {tab === "Transactions" && <TransactionTable />}
      {tab === "Analytics" && analytics}
      {tab === "Gateways" && <SettingsPanel />}
      {tab === "Branding" && <SettingsPanel branding />}
    </main>
  );
}
