export const gateways = ["Paytm", "Pine Labs", "PayU"] as const;
export type Gateway = (typeof gateways)[number];
export const outcomes = [
  "successful",
  "failed",
  "pending",
  "cancelled",
  "authentication unsuccessful",
  "gateway unavailable",
] as const;
export type Status = (typeof outcomes)[number] | "refunded";
export type Scenario = (typeof outcomes)[number] | "failover";
export const methods = [
  "Credit card",
  "Debit card",
  "UPI",
  "Net banking",
] as const;
export type Method = (typeof methods)[number];
export interface Details {
  name: string;
  email: string;
  country: string;
  mobile: string;
  reference: string;
  purpose: string;
  amount: number;
}
export interface Transaction extends Details {
  id: string;
  gateway: Gateway;
  method: Method;
  status: Status;
  date: string;
  fee: number;
  note?: string;
}
export interface Settings {
  merchant: string;
  logo: string;
  color: string;
  email: string;
  phone: string;
  currency: "INR";
  title: string;
  enabled: Gateway[];
  primary: Gateway;
  priority: Gateway[];
  customerChoice: boolean;
  failover: boolean;
  min: number;
  max: number;
  fee: number;
}
