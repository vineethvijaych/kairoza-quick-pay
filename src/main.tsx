import React, { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";
import {
  CircleHelp,
  Command,
  ExternalLink,
  FlaskConical,
  SlidersHorizontal,
} from "lucide-react";
import { StoreContext } from "./hooks/useStore";
import { defaults, readStore, seed } from "./services/store";
import { Modal } from "./components/Modal";
import Payment from "./pages/Payment";
import { migratePathRoute, routeHref, useAppRoute } from "./router";
import { outcomes } from "./types";
import type { Scenario, Settings, Transaction } from "./types";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "./styles.css";
const Admin = lazy(() => import("./pages/Admin"));
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="panel error-boundary">
        <h1>Let’s reload the demonstration.</h1>
        <p>An unexpected error interrupted the page.</p>
        <button className="primary" onClick={() => location.reload()}>
          Reload
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
function App() {
  const route = useAppRoute();
  const [store, setStore] = useState(readStore);
  const [storageError, setStorageError] = useState(false);
  const [revision, setRevision] = useState(0);
  const [presentation, setPresentation] = useState(false);
  const [help, setHelp] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [scenario, setScenario] = useState<Scenario>("successful");
  const admin = route.path === "/admin" || route.path.startsWith("/admin/");
  useEffect(() => {
    try {
      localStorage.setItem("kairoza-demo-v1", JSON.stringify(store));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [store]);
  const saveSettings = (settings: Settings) =>
    setStore((s) => ({ ...s, settings }));
  const saveTransaction = (tx: Transaction) =>
    setStore((s) => ({
      ...s,
      transactions: [tx, ...s.transactions.filter((t) => t.id !== tx.id)],
    }));
  const reset = () => {
    setStore({ settings: { ...defaults }, transactions: seed() });
    setScenario("successful");
    setRevision((r) => r + 1);
    setConfirmReset(false);
    setPresentation(false);
  };
  // Keep custom button colors readable, including very light brand colors.
  const hex = store.settings.color.slice(1);
  const luminance = [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  return (
    <StoreContext.Provider
      value={{ ...store, saveSettings, saveTransaction, reset }}
    >
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion="user">
          <div
            style={
              {
                "--accent": store.settings.color,
                "--on-accent": luminance > 0.179 ? "#101f32" : "#ffffff",
              } as React.CSSProperties
            }
          >
            <div className="demo-strip">
              <FlaskConical size={13} />
              <span>DEMONSTRATION MODE</span>
              <span className="strip-divider" />
              <span>No real payments. Just possibilities.</span>
            </div>
            <header className="site-header">
              <a href={routeHref("/")} className="merchant-brand">
                <div className="brand-mark">{store.settings.logo || "YB"}</div>
                <span>
                  {store.settings.merchant}
                  <small>PAYMENT PORTAL</small>
                </span>
              </a>
              <nav>
                <a className={!admin ? "active" : ""} href={routeHref("/")}>
                  Quick Pay
                </a>
                <a
                  className={admin ? "active admin-link" : "admin-link"}
                  href={routeHref("/admin")}
                >
                  Dashboard <ExternalLink size={12} />
                </a>
                <span className="nav-divider" />
                <button
                  aria-label="Help & support"
                  onClick={() => setHelp(true)}
                >
                  <CircleHelp size={16} />
                  <span>Help & support</span>
                </button>
              </nav>
            </header>
            {storageError && (
              <div className="storage-warning" role="alert">
                Browser storage is unavailable. Changes will only last in this
                session.
              </div>
            )}
            <Suspense
              fallback={
                <main className="loading">Loading merchant workspace…</main>
              }
            >
              {admin ? (
                <Admin search={route.search} />
              ) : (
                <Payment key={revision} scenario={scenario} />
              )}
            </Suspense>
            <footer className="site-footer">
              <span>
                © {new Date().getFullYear()} {store.settings.merchant}. Demo
                experience.
              </span>
              <span className="built-by">
                Designed & developed by{" "}
                <a href="https://kairoza.in" target="_blank" rel="noreferrer">
                  KAIROZA<span className="brand-dot">.</span>
                </a>
              </span>
              <button
                className="presentation-button"
                onClick={() => setPresentation(true)}
              >
                <SlidersHorizontal size={14} />
                Presentation controls
              </button>
            </footer>
            {help && (
              <Modal title="Help & support" onClose={() => setHelp(false)}>
                <p className="muted">
                  For invoice queries, contact your merchant. This portal is a
                  demonstration; no actual payment can be made.
                </p>
                <dl className="review-list">
                  <div>
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${store.settings.email}`}>
                        {store.settings.email}
                      </a>
                    </dd>
                  </div>
                  {store.settings.phone && (
                    <div>
                      <dt>Phone</dt>
                      <dd>
                        <a href={`tel:${store.settings.phone}`}>
                          {store.settings.phone}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
                <p className="notice">
                  Default merchant and contact details are placeholders.
                  Configure them in Dashboard → Branding.
                </p>
              </Modal>
            )}
            {presentation && (
              <Modal
                title="Presentation controls"
                onClose={() => setPresentation(false)}
              >
                <div className="control-intro">
                  <Command size={20} />
                  <p>A complete client walkthrough in under two minutes.</p>
                </div>
                <label className="field">
                  <span>Next payment scenario</span>
                  <select
                    value={scenario}
                    onChange={(e) => setScenario(e.target.value as Scenario)}
                  >
                    {outcomes.map((o) => (
                      <option key={o} value={o}>
                        {o[0].toUpperCase() + o.slice(1)}
                      </option>
                    ))}
                    <option value="failover">Gateway failover</option>
                  </select>
                </label>
                <p className="muted">
                  Choose Credit card or Debit card at checkout to demonstrate 3D
                  Secure. Failover simulates an unavailable gateway and retries
                  another enabled provider.
                </p>
                <div className="presentation-links">
                  <a href={routeHref("/admin?tab=Transactions")}>
                    Refund workflow / transactions <ExternalLink size={15} />
                  </a>
                  <a href={routeHref("/admin")}>
                    Admin dashboard <ExternalLink size={15} />
                  </a>
                  <a href={routeHref("/admin?tab=Branding")}>
                    Merchant branding <ExternalLink size={15} />
                  </a>
                </div>
                <button
                  className="primary full"
                  onClick={() => setPresentation(false)}
                >
                  Apply scenario
                </button>
                <button
                  className="text-button full"
                  onClick={() => setConfirmReset(true)}
                >
                  Reset demonstration data
                </button>
                {confirmReset && (
                  <div className="notice">
                    <p>Reset local settings and all fictional transactions?</p>
                    <div className="button-row">
                      <button className="secondary" onClick={reset}>
                        Confirm reset
                      </button>
                      <button
                        className="text-button"
                        onClick={() => setConfirmReset(false)}
                      >
                        Keep data
                      </button>
                    </div>
                  </div>
                )}
              </Modal>
            )}
          </div>
        </MotionConfig>
      </LazyMotion>
    </StoreContext.Provider>
  );
}
migratePathRoute();
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
