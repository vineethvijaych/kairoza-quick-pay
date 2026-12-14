# Production payment integration boundary

This repository is a frontend demonstration, not a production payment processing implementation. The mock adapters make no gateway calls, hold no credentials and do not authenticate real cardholders. Provider names are illustrative and do not indicate approval or a partnership.

## Required before real payments

- Approved merchant accounts and provider-specific business/category eligibility verification for Paytm, Pine Labs / Plural and PayU.
- A secure backend that creates provider orders/sessions, validates allowed currency and invoice ownership, calculates exact amounts in integer minor units, and applies server-owned fee policies.
- Server-side payment status verification. Redirect/callback query parameters and frontend success screens are never evidence of payment.
- Provider-specific webhook signature verification, replay protection, durable idempotent event handling and controlled retries.
- Idempotency keys tied to the invoice/payment intent, duplicate-payment prevention, a persistent transactional ledger and state transition controls.
- Transaction reconciliation against provider reports and settlement records, including delayed/ambiguous outcomes.
- Secret management outside frontend source, browser storage and build-time public environment variables. Separate test and production credentials with appropriate rotation and access controls.
- Provider-hosted or approved tokenized checkout. Never add card/CVV/OTP/UPI PIN/bank-password inputs to this demo.
- Real 3D Secure authentication performed through the chosen provider and issuer-supported flow. The simulation is not certified authentication and cannot authorize real payments.
- Applicable PCI DSS scope assessment/compliance, HTTPS, legal/privacy/refund policies, data minimization, retention rules and applicable regulatory obligations.
- Production admin authentication, role-based authorization, refund controls, audit trails, access monitoring and secure storage for customer records.
- Production deployment threat review, content security policy, secure sessions where applicable, observability, rate limits, abuse controls, incident procedures and disaster recovery.

Provider-specific SDK/API procedures, eligibility and commercial terms must be verified against each provider’s official current documentation during implementation. This checklist is an engineering handoff, not a certification or legal determination.

## Adapter boundary

`src/providers/mock.ts` defines `PaymentProvider`:

- `createPaymentSession(details, fee)`
- `initiateCheckout(session, method)`
- `retrievePaymentStatus(id)`
- `simulateAuthentication(approved)`
- `simulateRefund(transaction)`
- `handleResult(session, method, status)`

Each provider has a separate entry point. Production adapters should call your authenticated backend rather than a provider API requiring merchant secrets. Authentication and refunds must become server/provider workflows, and simulation controls must be excluded from the production build.

## Payment state and failover

Model a parent payment intent with immutable provider attempts. Pending/unknown outcomes must remain unresolved until server verification or reconciliation establishes the result. Do not create another charge while a previous attempt may have succeeded. Only confirmed terminal failure permits a policy-approved fallback attempt; re-authentication may be necessary and provider rules must be respected.

The demo deliberately records a failed attempt and a successful alternate separately. Its fallback success is illustrative, not a claim that credentials or authentication can be transferred between providers. Its browser-local click lock is a UI affordance, not production idempotency.

## Current limitations

Local storage, fictional fixtures, mock provider status maps, simulated full refunds and PDF receipts should all be replaced or supplemented with server-owned records and authorization. The dashboard is intentionally public within the demo and must never contain real customer information. Do not simply add merchant secrets and publish this demo as a real payment system.
