import { z } from "zod";
import { gateways, methods, outcomes } from "../types";
import type { Settings, Transaction } from "../types";
export const defaults: Settings = {
  merchant: "Your business",
  logo: "YB",
  color: "#087f68",
  email: "support@example.com",
  phone: "",
  currency: "INR",
  title: "A simpler way to pay.",
  enabled: [...gateways],
  primary: "Paytm",
  priority: [...gateways],
  customerChoice: true,
  failover: false,
  min: 1,
  max: 500000,
  fee: 0,
};
export function seed(): Transaction[] {
  return Array.from({ length: 24 }, (_, i) => ({
    id: `DEMO-SEED-${10024 - i}`,
    name: [
      "Alex Morgan (demo)",
      "Sam Taylor (demo)",
      "Jordan Lee (demo)",
      "Casey Patel (demo)",
    ][i % 4],
    email: "customer@example.com",
    country: "+91",
    mobile: "0000000000",
    reference: `INV-2026-${1048 - i}`,
    purpose: "Invoice payment",
    amount: [12500, 4800, 24000, 7500, 1800, 9600][i % 6],
    fee: 0,
    gateway: gateways[i % 3],
    method: methods[i % 4],
    status: (
      [
        "successful",
        "successful",
        "successful",
        "pending",
        "failed",
        "refunded",
      ] as const
    )[i % 6],
    date: new Date(Date.now() - i * 13 * 3600000).toISOString(),
  }));
}
const settingsSchema = z
  .object({
    merchant: z.string().min(1).max(60),
    logo: z.string().max(4),
    color: z.string().regex(/^#[0-9a-f]{6}$/i),
    email: z.email(),
    phone: z.string().max(30),
    currency: z.literal("INR"),
    title: z.string().min(1).max(90),
    enabled: z.array(z.enum(gateways)).min(1),
    primary: z.enum(gateways),
    priority: z.array(z.enum(gateways)).length(3),
    customerChoice: z.boolean(),
    failover: z.boolean(),
    min: z.number().positive(),
    max: z.number().positive(),
    fee: z.number().min(0),
  })
  .refine(
    (s) =>
      s.max >= s.min &&
      s.enabled.includes(s.primary) &&
      new Set(s.priority).size === 3,
  );
const txSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  country: z.string(),
  mobile: z.string(),
  reference: z.string(),
  purpose: z.string(),
  amount: z.number().finite().positive(),
  fee: z.number().nonnegative(),
  gateway: z.enum(gateways),
  method: z.enum(methods),
  status: z.enum([...outcomes, "refunded"]),
  date: z.iso.datetime(),
  note: z.string().optional(),
});
export { settingsSchema };
export function readStore(): {
  settings: Settings;
  transactions: Transaction[];
} {
  try {
    const data = JSON.parse(localStorage.getItem("kairoza-demo-v1") || "null");
    return {
      settings: settingsSchema.parse(data.settings),
      transactions: z.array(txSchema).parse(data.transactions),
    };
  } catch {
    return { settings: { ...defaults }, transactions: seed() };
  }
}
