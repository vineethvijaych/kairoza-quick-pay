import { lazy, Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  ChevronRight,
  CreditCard,
  FileText,
  Info,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Wallet,
  CircleHelp,
} from "lucide-react";
import { m } from "framer-motion";
import { paymentSchema } from "../schemas/payment";
import { useStore } from "../hooks/useStore";
import type { Details, Gateway, Scenario } from "../types";
import { money } from "../utils/format";
const Checkout = lazy(() => import("../features/checkout/Checkout"));
export default function Payment({ scenario }: { scenario: Scenario }) {
  const { settings } = useStore();
  const [selected, setSelected] = useState<Gateway>(settings.primary);
  const gateway =
    settings.customerChoice && settings.enabled.includes(selected)
      ? selected
      : settings.primary;
  const [details, setDetails] = useState<Details>();
  const [completed, setCompleted] = useState(false);
  const [resultGateway, setResultGateway] = useState<Gateway>();
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Details>({
    resolver: zodResolver(paymentSchema(settings.min, settings.max)),
    defaultValues: {
      name: "",
      email: "",
      country: "+91",
      mobile: "",
      reference: "",
      purpose: "",
      amount: undefined,
    },
  });
  const amount = watch("amount");
  const reference = watch("reference");
  const total = (Number.isFinite(amount) ? amount : 0) + settings.fee;
  const fill = () =>
    reset({
      name: "Alex Morgan",
      email: "alex@example.com",
      country: "+91",
      mobile: "0000000000",
      reference: "INV-2026-1048",
      purpose: "Invoice payment",
      amount: 5000,
    });
  const input = (
    key: "name" | "email" | "mobile" | "reference",
    label: string,
    placeholder: string,
    type = "text",
  ) => (
    <label className="field" htmlFor={key}>
      <span>
        {label} <b>*</b>
      </span>
      <input
        id={key}
        {...register(key)}
        type={type}
        placeholder={placeholder}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `${key}-error` : undefined}
        autoComplete="off"
        inputMode={
          key === "mobile" ? "tel" : key === "email" ? "email" : "text"
        }
      />
      {errors[key] && (
        <small id={`${key}-error`} className="error">
          {errors[key]?.message}
        </small>
      )}
    </label>
  );
  return (
    <main className="payment-main">
      <div className="breadcrumb">
        Payments <ChevronRight size={13} />
        <span>Quick Pay</span>
      </div>
      <div className="page-intro">
        <div>
          <div className="eyebrow">PAYMENTS, MADE SIMPLE</div>
          <h1>{settings.title}</h1>
          <p>One place to pay. A clear view of every detail.</p>
        </div>
        <span className="secure-label">
          <ShieldCheck size={17} />
          Payment portal demo
        </span>
      </div>
      <div className="steps" aria-label="Payment progress">
        {["Payment details", "Review & pay", "Confirmation"].map((s, i) => (
          <div
            key={s}
            className={i === (completed ? 2 : details ? 1 : 0) ? "active" : ""}
          >
            <span>{i === 0 && details ? <Check size={13} /> : i + 1}</span>
            {s}
            {i < 2 && <div className="step-line" />}
          </div>
        ))}
      </div>
      <div className="payment-grid">
        <div>
          {details ? (
            <Suspense
              fallback={
                <div className="panel flow-card">Opening demo checkout…</div>
              }
            >
              <Checkout
                details={details}
                gateway={gateway}
                scenario={scenario}
                onComplete={(g) => {
                  setCompleted(true);
                  setResultGateway(g);
                }}
                onDone={() => {
                  setDetails(undefined);
                  setCompleted(false);
                  setResultGateway(undefined);
                }}
              />
            </Suspense>
          ) : (
            <m.form
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="panel payment-form"
              onSubmit={handleSubmit(setDetails)}
              noValidate
            >
              <div className="section-heading">
                <div className="heading-with-icon">
                  <div className="small-icon">
                    <FileText size={19} />
                  </div>
                  <div>
                    <h2>Payment details</h2>
                    <p>Tell us who you are and what you’re paying for.</p>
                  </div>
                </div>
                <button type="button" className="fill-button" onClick={fill}>
                  <Sparkles size={14} />
                  Fill demo details
                </button>
              </div>
              <div className="form-grid">
                {input("name", "Full name", "Name as on your invoice")}
                {input("email", "Email address", "you@example.com", "email")}
                <div className="phone-field">
                  <label htmlFor="mobile">
                    Mobile number <b>*</b>
                  </label>
                  <div className="phone-input">
                    <select aria-label="Country code" {...register("country")}>
                      <option>+91</option>
                      <option>+1</option>
                      <option>+44</option>
                      <option>+971</option>
                      <option>+65</option>
                    </select>
                    <input
                      id="mobile"
                      {...register("mobile")}
                      type="tel"
                      inputMode="tel"
                      placeholder="Mobile number"
                      aria-invalid={!!errors.mobile}
                      aria-describedby="mobile-error"
                    />
                  </div>
                  {errors.mobile && (
                    <small id="mobile-error" className="error">
                      {errors.mobile.message}
                    </small>
                  )}
                </div>
                {input(
                  "reference",
                  "Invoice / customer reference",
                  "e.g. INV-2026-1048",
                )}
                <label className="field" htmlFor="purpose">
                  <span>
                    Payment purpose <b>*</b>
                  </span>
                  <select
                    id="purpose"
                    {...register("purpose")}
                    aria-invalid={!!errors.purpose}
                  >
                    <option value="">Select a payment purpose</option>
                    {[
                      "Invoice payment",
                      "Service payment",
                      "Advance payment",
                      "Outstanding balance",
                      "Other",
                    ].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                  {errors.purpose && (
                    <small className="error">{errors.purpose.message}</small>
                  )}
                </label>
                <label className="field" htmlFor="amount">
                  <span>
                    Payment amount <b>*</b>
                  </span>
                  <div className="amount-input">
                    <span>₹</span>
                    <input
                      id="amount"
                      {...register("amount", { valueAsNumber: true })}
                      type="number"
                      inputMode="decimal"
                      min={settings.min}
                      max={settings.max}
                      step="0.01"
                      placeholder="0.00"
                      aria-invalid={!!errors.amount}
                      aria-describedby="amount-error"
                    />
                    <span>INR</span>
                  </div>
                  {errors.amount && (
                    <small id="amount-error" className="error">
                      {errors.amount.message}
                    </small>
                  )}
                </label>
              </div>
              <div className="provider-section">
                <div className="section-heading">
                  <div>
                    <h3>
                      {settings.customerChoice
                        ? "Choose your payment provider"
                        : "Your payment provider"}
                    </h3>
                    <p>Continue with your preferred payment partner.</p>
                  </div>
                  <span className="subtle-label">DEMO GATEWAYS</span>
                </div>
                <div
                  className="gateway-grid"
                  role="group"
                  aria-label="Payment provider"
                >
                  {(settings.customerChoice ? settings.enabled : [gateway]).map(
                    (g) => (
                      <button
                        type="button"
                        key={g}
                        aria-pressed={gateway === g}
                        onClick={() => setSelected(g)}
                        className={`gateway ${gateway === g ? "selected" : ""}`}
                      >
                        <span className="gateway-top">
                          <strong
                            className={`brand-${g.replace(" ", "").toLowerCase()}`}
                          >
                            {g}
                          </strong>
                          <span className="radio">
                            {gateway === g && <span />}
                          </span>
                        </span>
                        <span className="gateway-methods">
                          UPI · Cards · Net banking
                        </span>
                        <span className="gateway-demo">Demo available</span>
                      </button>
                    ),
                  )}
                </div>
              </div>
              <div className="form-note">
                <Info size={16} />
                <span>
                  This is a demonstration. Use fictional details only. No actual
                  money will be collected.
                </span>
              </div>
              <div className="mobile-pay">
                <button
                  className="primary full"
                  disabled={isSubmitting}
                  type="submit"
                >
                  <LockKeyhole size={16} />
                  Proceed to Pay {money(total)}
                </button>
              </div>
              <button className="sr-only" type="submit">
                Review payment
              </button>
            </m.form>
          )}
          <div className="bottom-assurance">
            <div>
              <ShieldCheck size={20} />
              <span>
                <strong>You’re in control</strong>
                <small>Review before you pay</small>
              </span>
            </div>
            <div>
              <CreditCard size={20} />
              <span>
                <strong>More ways to pay</strong>
                <small>Cards, UPI & net banking</small>
              </span>
            </div>
            <div>
              <FileText size={20} />
              <span>
                <strong>Clear payment records</strong>
                <small>Download a demo receipt</small>
              </span>
            </div>
          </div>
        </div>
        <aside>
          <section className="summary panel">
            <div className="summary-top">
              <span>PAYMENT SUMMARY</span>
              <Wallet size={19} />
            </div>
            <div className="merchant-summary">
              <div className="merchant-avatar">{settings.logo || "YB"}</div>
              <div>
                <small>You’re paying</small>
                <strong>{settings.merchant}</strong>
                <span>
                  {settings.merchant === "Your business"
                    ? "Merchant name placeholder"
                    : "Configured demo merchant"}
                </span>
              </div>
            </div>
            <div className="summary-lines">
              <div>
                <span>Payment amount</span>
                <strong>{money(amount)}</strong>
              </div>
              <div>
                <span>Currency</span>
                <strong>INR · Indian Rupee</strong>
              </div>
              <div>
                <span>
                  {settings.fee ? "Configured demo fee" : "Additional fees"}
                </span>
                <strong>{settings.fee ? money(settings.fee) : "None"}</strong>
              </div>
            </div>
            <div className="summary-total">
              <span>Total payable</span>
              <strong>{money(total)}</strong>
              <small>All amounts shown in Indian Rupees</small>
            </div>
            <div className="summary-reference">
              <div>
                <span>Reference</span>
                <strong>{reference || "Not entered yet"}</strong>
              </div>
              <div>
                <span>Payment provider</span>
                <strong>{resultGateway || gateway}</strong>
              </div>
            </div>
            {!details && (
              <button
                className="primary full desktop-pay"
                disabled={isSubmitting}
                onClick={() => handleSubmit(setDetails)()}
              >
                <LockKeyhole size={16} />
                Proceed to Pay {money(total)}
              </button>
            )}
            <p className="summary-caption">
              You’ll review your details before checkout.
            </p>
            <div className="summary-safe">
              <ShieldCheck size={16} />
              <span>Simulated checkout. No bank credentials needed.</span>
            </div>
          </section>
          <section className="help-card">
            <CircleHelp size={20} />
            <div>
              <h3>A little help?</h3>
              <p>
                For payment or invoice questions,
                <br />
                contact your merchant’s support team.
              </p>
              <a href={`mailto:${settings.email}`}>
                Contact support <ChevronRight size={13} />
              </a>
              {settings.phone && (
                <a href={`tel:${settings.phone}`}>{settings.phone}</a>
              )}
            </div>
          </section>
          <p className="provider-disclaimer">
            Provider names are shown for demonstration.
            <br />
            No live gateway integration is connected.
          </p>
        </aside>
      </div>
    </main>
  );
}
