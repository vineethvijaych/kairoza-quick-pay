import type {
  Details,
  Gateway,
  Method,
  Scenario,
  Status,
  Transaction,
} from "../types";
export interface Session {
  id: string;
  details: Details;
  gateway: Gateway;
  fee: number;
}
export interface PaymentProvider {
  createPaymentSession(details: Details, fee: number): Promise<Session>;
  initiateCheckout(session: Session, method: Method): Promise<void>;
  retrievePaymentStatus(id: string): Promise<Status | undefined>;
  simulateAuthentication(approved: boolean): Promise<boolean>;
  simulateRefund(tx: Transaction): Promise<Transaction>;
  handleResult(
    session: Session,
    method: Method,
    status: Status,
  ): Promise<Transaction>;
}
const delay = () => new Promise<void>((r) => setTimeout(r, 220));
export function createMockProvider(gateway: Gateway): PaymentProvider {
  const results = new Map<string, Status>();
  return {
    async createPaymentSession(details, fee) {
      await delay();
      return {
        id: `DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        details,
        gateway,
        fee,
      };
    },
    async initiateCheckout() {
      await delay();
    },
    async retrievePaymentStatus(id) {
      return results.get(id);
    },
    async simulateAuthentication(approved) {
      await delay();
      return approved;
    },
    async simulateRefund(tx) {
      if (tx.gateway !== gateway || tx.status !== "successful")
        throw new Error("Only successful payments can be refunded.");
      await delay();
      results.set(tx.id, "refunded");
      return { ...tx, status: "refunded" };
    },
    async handleResult(session, method, status) {
      results.set(session.id, status);
      return {
        ...session.details,
        id: session.id,
        gateway,
        fee: session.fee,
        method,
        status,
        date: new Date().toISOString(),
      };
    },
  };
}
export function failoverTarget(
  status: Scenario,
  enabled: Gateway[],
  priority: Gateway[],
  current: Gateway,
  allowed: boolean,
) {
  return allowed && (status === "failed" || status === "gateway unavailable")
    ? priority.find((g) => g !== current && enabled.includes(g))
    : undefined;
}
