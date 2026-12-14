import { useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  LoaderCircle,
  Printer,
  ShieldCheck,
  XCircle,
  Clock3,
} from "lucide-react";
import { m } from "framer-motion";
import { methods } from "../../types";
import type {
  Details,
  Gateway,
  Method,
  Scenario,
  Status,
  Transaction,
} from "../../types";
import { useStore } from "../../hooks/useStore";
import { providers } from "../../providers";
import { failoverTarget } from "../../providers/mock";
import type { Session } from "../../providers/mock";
import { dateTime, money } from "../../utils/format";
export default function Checkout({
  details,
  gateway,
  scenario,
  onDone,
  onComplete,
}: {
  details: Details;
  gateway: Gateway;
  scenario: Scenario;
  onDone: () => void;
  onComplete: (gateway: Gateway) => void;
}) {
  const { settings, saveTransaction } = useStore();
  const [step, setStep] = useState<
    "review" | "checkout" | "auth" | "processing" | "result"
  >("review");
  const [method, setMethod] = useState<Method>("Credit card");
  const [session, setSession] = useState<Session>();
  const [result, setResult] = useState<Transaction>();
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function guarded(fn: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch {
      setError("The demo could not complete this step. Please try again.");
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  const pause = () => new Promise((r) => setTimeout(r, 650));
  async function finish(status: Status, s = session) {
    if (!s) return;
    setStep("processing");
    setMessage("Confirming the simulated payment…");
    await pause();
    let tx = await providers[s.gateway].handleResult(s, method, status);
    saveTransaction(tx);
    const target = failoverTarget(
      status === "refunded" ? "successful" : status,
      settings.enabled,
      settings.priority,
      s.gateway,
      settings.failover || scenario === "failover",
    );
    if (target) {
      setMessage(`${s.gateway} confirmed failure. Trying ${target}…`);
      await pause();
      const next = await providers[target].createPaymentSession(
        details,
        settings.fee,
      );
      await providers[target].initiateCheckout(next, method);
      tx = await providers[target].handleResult(next, method, "successful");
      tx.note = `Simulated failover after confirmed failure of ${s.id}.`;
      saveTransaction(tx);
    }
    await providers[tx.gateway].retrievePaymentStatus(tx.id);
    setMessage("Updating your transaction record…");
    await pause();
    setResult(tx);
    setStep("result");
    onComplete(tx.gateway);
  }
  async function begin() {
    const s = await providers[gateway].createPaymentSession(
      details,
      settings.fee,
    );
    setSession(s);
    await providers[gateway].initiateCheckout(s, method);
    setStep("checkout");
  }
  async function pay() {
    if (method.includes("card")) {
      setStep("auth");
      return;
    }
    await finish(scenario === "failover" ? "gateway unavailable" : scenario);
  }
  async function receipt() {
    if (!result) return;
    await guarded(async () => {
      const { downloadReceipt } = await import("./receipt");
      await downloadReceipt(result, settings);
    });
  }
  const labels: Record<string, string> = {
    successful: "Payment successful",
    failed: "Payment failed",
    pending: "Payment pending",
    cancelled: "Payment cancelled",
    "authentication unsuccessful": "Authentication unsuccessful",
    "gateway unavailable": "Gateway temporarily unavailable",
  };
  return (
    <section className="flow-card panel" aria-live="polite">
      <div className="eyebrow">DEMONSTRATION CHECKOUT</div>
      {step === "review" && (
        <>
          <h2>Everything look right?</h2>
          <p className="muted">
            Review your details before opening the simulated checkout.
          </p>
          <dl className="review-list">
            <div>
              <dt>Paying to</dt>
              <dd>{settings.merchant}</dd>
            </div>
            <div>
              <dt>Customer</dt>
              <dd>{details.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{details.email}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>{details.reference}</dd>
            </div>
            <div>
              <dt>Purpose</dt>
              <dd>{details.purpose}</dd>
            </div>
            <div>
              <dt>Payment provider</dt>
              <dd>{gateway}</dd>
            </div>
            <div className="total-row">
              <dt>Total payable</dt>
              <dd>{money(details.amount + settings.fee)}</dd>
            </div>
          </dl>
          <button
            className="primary full"
            disabled={busy}
            onClick={() => guarded(begin)}
          >
            {busy ? (
              <LoaderCircle className="spin" size={18} />
            ) : (
              <ShieldCheck size={18} />
            )}
            Continue to demo checkout
          </button>
          <button className="text-button full" disabled={busy} onClick={onDone}>
            Edit payment details
          </button>
        </>
      )}
      {step === "checkout" && (
        <>
          <div className="provider-title">
            {gateway}
            <span className="badge">Simulated provider</span>
          </div>
          <h2>{money(details.amount + settings.fee)}</h2>
          <p className="muted">
            {settings.merchant} · {details.reference}
          </p>
          <h3>Choose a payment method</h3>
          <div className="method-grid">
            {methods.map((m) => (
              <button
                key={m}
                className={`method ${method === m ? "selected" : ""}`}
                onClick={() => setMethod(m)}
              >
                <CreditCard size={19} />
                {m}
                {method === m && <Check size={15} />}
              </button>
            ))}
          </div>
          <div className="instrument">
            <CreditCard size={26} />
            <div>
              <strong>
                {method.includes("card")
                  ? "Fictional demo card •••• 4242"
                  : method === "UPI"
                    ? "demo@fictional (illustration)"
                    : "Fictional Demo Bank"}
              </strong>
              <p>No financial details are requested or transmitted.</p>
            </div>
          </div>
          <button
            className="primary full"
            disabled={busy}
            onClick={() => guarded(pay)}
          >
            Simulate payment · {money(details.amount + settings.fee)}
          </button>
          <button
            className="text-button full"
            disabled={busy}
            onClick={() => guarded(() => finish("cancelled"))}
          >
            Cancel payment
          </button>
        </>
      )}
      {step === "auth" && (
        <>
          <div className="status-icon">
            <ShieldCheck size={32} />
          </div>
          <h2>Cardholder authentication</h2>
          <span className="badge">Educational 3D Secure simulation</span>
          <p className="flow-copy">
            In a live payment, your issuing bank and payment provider perform
            cardholder authentication. This demonstration uses no OTPs or bank
            credentials.
          </p>
          <div className="notice">
            Fictional demo card ending in 4242
            <br />
            {money(details.amount + settings.fee)} · {settings.merchant}
          </div>
          <button
            className="primary full"
            disabled={busy}
            onClick={() =>
              guarded(async () => {
                await providers[gateway].simulateAuthentication(true);
                await finish(
                  scenario === "failover" ? "gateway unavailable" : scenario,
                );
              })
            }
          >
            Simulate authentication approval
          </button>
          <button
            className="secondary full"
            disabled={busy}
            onClick={() =>
              guarded(async () => {
                await providers[gateway].simulateAuthentication(false);
                await finish("authentication unsuccessful");
              })
            }
          >
            Simulate authentication rejection
          </button>
          <button
            className="text-button full"
            disabled={busy}
            onClick={() => guarded(() => finish("cancelled"))}
          >
            Cancel authentication
          </button>
        </>
      )}
      {step === "processing" && (
        <div className="processing">
          <LoaderCircle className="spin" size={46} />
          <h2>Processing demo payment</h2>
          <p>{message}</p>
          <small>Please keep this page open. No money is moving.</small>
        </div>
      )}
      {step === "result" && result && (
        <div className="receipt">
          <m.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className={`status-icon ${result.status === "successful" ? "" : "neutral"}`}
          >
            {result.status === "successful" ? (
              <CheckCircle2 size={36} />
            ) : result.status === "pending" ? (
              <Clock3 size={36} />
            ) : (
              <XCircle size={36} />
            )}
          </m.div>
          <h2>{labels[result.status]}</h2>
          <p className="muted">
            {result.status === "successful"
              ? "Your demonstration payment is complete."
              : result.status === "pending"
                ? "The simulated result is unconfirmed. Do not retry this payment."
                : "No money was transferred. You can start a new demo."}
          </p>
          <div className="result-amount">
            {money(result.amount + result.fee)}
          </div>
          <dl className="review-list">
            <div>
              <dt>Transaction ID</dt>
              <dd>{result.id}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>{result.reference}</dd>
            </div>
            <div>
              <dt>Payment provider</dt>
              <dd>{result.gateway}</dd>
            </div>
            <div>
              <dt>Date & time</dt>
              <dd>{dateTime(result.date)}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd className="capitalize">{result.status}</dd>
            </div>
          </dl>
          {result.note && <p className="notice">{result.note}</p>}
          <p className="receipt-disclaimer">
            DEMONSTRATION · No actual money was transferred.
            <br />
            This is not proof of payment.
          </p>
          {result.status === "successful" && (
            <div className="button-row no-print">
              <button className="secondary" disabled={busy} onClick={receipt}>
                <Download size={16} />
                {busy ? "Preparing PDF…" : "Download PDF receipt"}
              </button>
              <button className="secondary" onClick={() => window.print()}>
                <Printer size={16} />
                Print
              </button>
            </div>
          )}
          <button className="primary full no-print" onClick={onDone}>
            Make another payment
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <p className="flow-footer">
        <ShieldCheck size={14} />
        Demo environment · No real payment APIs connected
      </p>
    </section>
  );
}
