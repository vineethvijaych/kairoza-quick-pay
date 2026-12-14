import { useState } from "react";
import { Save } from "lucide-react";
import { useStore } from "../../hooks/useStore";
import { settingsSchema } from "../../services/store";
import { gateways } from "../../types";
import type { Gateway } from "../../types";
export function SettingsPanel({ branding = false }: { branding?: boolean }) {
  const { settings, saveSettings } = useStore();
  const [draft, setDraft] = useState(settings);
  const [message, setMessage] = useState("");
  const update = (key: keyof typeof draft, value: unknown) => {
    setDraft((s) => ({ ...s, [key]: value }));
    setMessage("");
  };
  return (
    <form
      className="panel settings-panel"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = settingsSchema.safeParse(draft);
        if (!parsed.success) {
          setMessage(
            "Check your settings: enable the primary gateway, keep at least one provider, and use valid positive limits and contact details.",
          );
          return;
        }
        saveSettings(parsed.data);
        setMessage("Settings saved. Your payment page is updated.");
      }}
    >
      <h2>{branding ? "Make it your own" : "Payment gateway configuration"}</h2>
      <p className="muted">
        {branding
          ? "Preview your merchant identity across the payment experience."
          : "These controls affect simulated payments only. No API keys are required."}
      </p>
      {branding ? (
        <div className="form-grid">
          {(
            [
              ["merchant", "Merchant name"],
              ["logo", "Logo placeholder (up to 4 characters)"],
              ["title", "Payment page title"],
              ["email", "Support email"],
              ["phone", "Support phone"],
            ] as const
          ).map(([key, label]) => (
            <label className="field" key={key}>
              <span>{label}</span>
              <input
                value={draft[key]}
                maxLength={key === "logo" ? 4 : 90}
                type={key === "email" ? "email" : "text"}
                required={key !== "phone" && key !== "logo"}
                onChange={(e) => update(key, e.target.value)}
              />
            </label>
          ))}
          <label className="field">
            <span>Primary brand color</span>
            <input
              type="color"
              value={draft.color}
              onChange={(e) => update("color", e.target.value)}
            />
          </label>
          <label className="field">
            <span>Default currency</span>
            <select value="INR" disabled>
              <option>INR</option>
            </select>
            <small>Additional currencies require merchant approval.</small>
          </label>
        </div>
      ) : (
        <>
          <div className="gateway-settings">
            {gateways.map((g) => (
              <label className="setting-row" key={g}>
                <span>
                  <strong>{g}</strong>
                  <small>Mock adapter · no live credentials</small>
                </span>
                <input
                  type="checkbox"
                  checked={draft.enabled.includes(g)}
                  onChange={(e) =>
                    update(
                      "enabled",
                      e.target.checked
                        ? [...draft.enabled, g]
                        : draft.enabled.filter((v) => v !== g),
                    )
                  }
                />
              </label>
            ))}
          </div>
          <div className="form-grid">
            <label className="field">
              <span>Primary gateway</span>
              <select
                value={draft.primary}
                onChange={(e) => update("primary", e.target.value)}
              >
                {gateways.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Gateway priority</span>
              <select
                value={draft.priority.join(",")}
                onChange={(e) =>
                  update("priority", e.target.value.split(",") as Gateway[])
                }
              >
                {[
                  ["Paytm", "Pine Labs", "PayU"],
                  ["Paytm", "PayU", "Pine Labs"],
                  ["Pine Labs", "Paytm", "PayU"],
                  ["Pine Labs", "PayU", "Paytm"],
                  ["PayU", "Paytm", "Pine Labs"],
                  ["PayU", "Pine Labs", "Paytm"],
                ].map((v) => (
                  <option key={v.join(",")} value={v.join(",")}>
                    {v.join(" → ")}
                  </option>
                ))}
              </select>
            </label>
            {(
              [
                ["min", "Minimum demo payment"],
                ["max", "Maximum demo payment"],
                ["fee", "Configured demo fee (INR)"],
              ] as const
            ).map(([key, label]) => (
              <label className="field" key={key}>
                <span>{label}</span>
                <input
                  type="number"
                  step="0.01"
                  min={key === "fee" ? 0 : 0.01}
                  required
                  value={draft[key]}
                  onChange={(e) => update(key, e.target.valueAsNumber)}
                />
              </label>
            ))}
          </div>
          <label className="setting-row">
            <span>
              <strong>Let customers choose a gateway</strong>
              <small>Otherwise, payments use the primary gateway.</small>
            </span>
            <input
              type="checkbox"
              checked={draft.customerChoice}
              onChange={(e) => update("customerChoice", e.target.checked)}
            />
          </label>
          <label className="setting-row">
            <span>
              <strong>Simulated automatic failover</strong>
              <small>
                Only after confirmed failure. Never for pending transactions.
              </small>
            </span>
            <input
              type="checkbox"
              checked={draft.failover}
              onChange={(e) => update("failover", e.target.checked)}
            />
          </label>
        </>
      )}
      <div className="settings-save">
        <button className="primary" type="submit">
          <Save size={16} />
          Save changes
        </button>
        <p role="status">{message}</p>
      </div>
    </form>
  );
}
