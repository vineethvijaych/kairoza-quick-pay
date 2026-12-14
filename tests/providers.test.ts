import { describe, it, expect } from "vitest";
import { providers } from "../src/providers";
import { gateways, outcomes } from "../src/types";
import { failoverTarget } from "../src/providers/mock";
import { paymentSchema } from "../src/schemas/payment";
import { settingsSchema, defaults } from "../src/services/store";
import { csvCell } from "../src/utils/format";
const details = {
  name: "Alex Demo",
  email: "demo@example.com",
  country: "+91",
  mobile: "0000000000",
  reference: "INV-DEMO",
  purpose: "Invoice payment",
  amount: 5000,
};
describe.each(gateways)("%s adapter", (g) => {
  it.each(outcomes)("records %s outcome", async (status) => {
    const p = providers[g];
    const s = await p.createPaymentSession(details, 0);
    await p.initiateCheckout(s, "Credit card");
    const tx = await p.handleResult(s, "Credit card", status);
    expect(tx.gateway).toBe(g);
    expect(tx.id).toMatch(/^DEMO-/);
    expect(await p.retrievePaymentStatus(tx.id)).toBe(status);
  });
  it("supports approval, rejection, and refunds", async () => {
    const p = providers[g];
    expect(await p.simulateAuthentication(true)).toBe(true);
    expect(await p.simulateAuthentication(false)).toBe(false);
    const s = await p.createPaymentSession(details, 0);
    const tx = await p.handleResult(s, "UPI", "successful");
    expect((await p.simulateRefund(tx)).status).toBe("refunded");
    await expect(
      p.simulateRefund({ ...tx, status: "pending" }),
    ).rejects.toThrow();
  });
});
it("never fails over an ambiguous or cancelled transaction", () => {
  for (const status of [
    "pending",
    "cancelled",
    "authentication unsuccessful",
    "successful",
  ] as const)
    expect(
      failoverTarget(status, [...gateways], [...gateways], "Paytm", true),
    ).toBeUndefined();
  expect(
    failoverTarget("failed", [...gateways], [...gateways], "Paytm", true),
  ).toBe("Pine Labs");
  expect(
    failoverTarget("failed", [...gateways], [...gateways], "Paytm", false),
  ).toBeUndefined();
  expect(
    failoverTarget(
      "gateway unavailable",
      ["Paytm"],
      [...gateways],
      "Paytm",
      true,
    ),
  ).toBeUndefined();
});
it("validates amounts, precision, contact and references", () => {
  const schema = paymentSchema(1, 10000);
  expect(schema.safeParse(details).success).toBe(true);
  for (const amount of [0, -1, NaN, Infinity, 10001, 1.001])
    expect(schema.safeParse({ ...details, amount }).success).toBe(false);
  for (const change of [
    { email: "wrong" },
    { mobile: "123" },
    { reference: "" },
    { name: " " },
  ])
    expect(schema.safeParse({ ...details, ...change }).success).toBe(false);
});
it("rejects unusable gateway settings", () => {
  expect(settingsSchema.safeParse(defaults).success).toBe(true);
  expect(settingsSchema.safeParse({ ...defaults, enabled: [] }).success).toBe(
    false,
  );
  expect(
    settingsSchema.safeParse({ ...defaults, min: 100, max: 10 }).success,
  ).toBe(false);
  expect(
    settingsSchema.safeParse({ ...defaults, enabled: ["PayU"] }).success,
  ).toBe(false);
});
it("escapes CSV quotes and formula prefixes", () => {
  expect(csvCell("=SUM(A1)")).toBe('" =SUM(A1)"');
  expect(csvCell('a"b')).toBe('"a""b"');
});
