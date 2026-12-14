# KAIROZA Quick Pay demonstration

A local-first, frontend-only payment portal built with React 19, Vite 8, TypeScript 6, Tailwind CSS 4, Framer Motion, Lucide, React Hook Form and Zod. Dependencies are pinned and a lockfile is included.

**No money is collected. No live gateway APIs, card numbers, CVVs, OTPs, banking credentials or UPI PINs are used.** Merchant branding and contact details are configurable placeholders. Use fictional customer details only.

## Run

Requires Node.js 22.12+ (developed with Node 24) and npm.

```sh
npm ci
npm run dev
```

- Payment page: http://localhost:5173/
- Admin demonstration: http://localhost:5173/admin
- Branding: http://localhost:5173/admin?tab=Branding
- Transactions and refunds: http://localhost:5173/admin?tab=Transactions

Local development is served from `/`. Production builds use the GitHub Pages
repository base path; `npm run preview` therefore serves
http://127.0.0.1:4173/kairoza-quick-pay/.

## Features

- Accessible, responsive payment form with Zod validation; INR amount precision, configurable limits, optional explicitly configured demo fees, instant summary and one-click fictional details.
- Selectable Paytm, Pine Labs and PayU mock adapters, or automatic assignment of the configured primary provider.
- Review → checkout → educational 3D Secure simulation for cards → processing → result → downloadable branded PDF / printable receipt.
- Credit card, debit card, UPI and net banking illustrations without financial credential inputs.
- Successful, failed, pending, cancelled, rejected authentication and unavailable gateway results. Explicit failure-only simulated failover records both attempts.
- Lazy-loaded admin and checkout; reduced-motion support; locally bundled Inter fonts; keyboard-accessible dialogs; responsive transaction cards.
- Collections, success rate, refunds, seven-day collections and gateway/method/status charts derived from current fictional transactions.
- Transaction search, status/provider filters, date/amount sorting, pagination, CSV export, detail drawer and full simulated refunds.
- Gateway availability, primary provider, six priority orders, customer selection, failover, limits and optional demo fee settings.
- Branding with merchant name, initials placeholder, accessible button text color, page title and contact details. INR is the only enabled currency.
- Local persistence, storage validation and graceful storage-unavailable notification. Reset controls restore the original 24 fictional transactions and settings.

## Project structure

```text
src/
  components/                 Native modal / drawer
  features/admin/             Gateway and branding settings
  features/checkout/          Simulated checkout state machine and receipt
  features/transactions/      Table, filtering, export and refunds
  hooks/                      Shared store context
  pages/                      Payment page and lazy-loaded admin
  providers/                  Shared interface, mock implementation and failover policy
    paytm/ pinelabs/ payu/    Separate provider adapters
  schemas/                    Payment validation
  services/                   Default settings, seed data and persistence validation
  types/                      Shared domain model
  utils/                      INR/date formatting and safe CSV/download helpers
  main.tsx                    App shell, persistence, presentation controls and error boundary
  styles.css                  Responsive design system
  vite-env.d.ts
 tests/                       Unit and browser tests
```

## GitHub Pages

The demo is published from the compiled `dist/` artifact by
`.github/workflows/deploy.yml` whenever `master` is pushed. The workflow uses
the official Pages actions, installs with `npm ci`, and builds with
`VITE_BASE_PATH=/kairoza-quick-pay/`.

- Payment page: https://vineethvijaych.github.io/kairoza-quick-pay/
- Admin dashboard: https://vineethvijaych.github.io/kairoza-quick-pay/#/admin
- Transactions:
  https://vineethvijaych.github.io/kairoza-quick-pay/#/admin?tab=Transactions
- Branding:
  https://vineethvijaych.github.io/kairoza-quick-pay/#/admin?tab=Branding

In-app navigation uses hash routes, so direct links, refreshes, and back/forward
navigation work without a server rewrite. The build also emits `404.html`, which
upgrades legacy `/kairoza-quick-pay/admin` links to the hash route. The repository
must keep **Settings → Pages → Build and deployment → Source** set to
**GitHub Actions** (the workflow does not publish source files).

Vite keeps local development at `/`, uses the repository base path for production
builds, and uses `/` on Vercel or when `VITE_BASE_PATH` is set explicitly.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview   # http://127.0.0.1:4173/kairoza-quick-pay/
npm run test:e2e
```

Playwright uses local Chrome on this machine, a `CHROME_PATH` override if set, or bundled Chromium elsewhere. Install the latter with `npx playwright install chromium` if necessary. The test configuration starts a production preview on port 4173 (run the build first) and can reuse an existing preview. Tests run against the built artifact to avoid development hot-reload interruptions. Screenshots are saved under ignored `test-results/`.

## Vercel

This project is prepared for deployment but has **not been published**. No linked Vercel project was present in the workspace.

1. Push this directory to your chosen Git repository.
2. Import it into Vercel and select the Vite framework preset.
3. Use `npm ci` as the install command, `npm run build` as the build command, and `dist` as the output directory.
4. Select a supported Node runtime (Node 24 recommended).
5. No environment variables or secrets are needed for the demo.
6. Review the deployment preview before authorizing public publication. `vercel.json` provides SPA fallback for `/admin` and basic response headers.

## Demonstration boundaries

- Data is stored only in this browser origin under `kairoza-demo-v1`. It is not encrypted, synced across devices, or suitable for real customer data. Separate active tabs are not live synchronized; reload to read the latest saved state.
- Admin has no production authentication. Merchant names, totals, charts and transactions are fictional.
- Pending outcomes remain pending until the demo is reset; there is no backend polling or settlement.
- Mock session status is in-memory; transaction history persists separately in local storage. Reloading an in-progress checkout returns to the payment form.
- Receipt download is a branded PDF with embedded fonts and a clear demo disclaimer. Print uses the browser dialog, where Save as PDF may be available. No email is sent.
- Refunds are full simulated refunds only. There is no bank reconciliation, real gateway pricing, certification, approval or production 3D Secure implementation.
- The reference quick-pay website could not be fetched during development; the implementation follows the supplied functional brief and uses an original layout.

See [DEMO_GUIDE.md](DEMO_GUIDE.md) for the presentation and [PRODUCTION_INTEGRATION.md](PRODUCTION_INTEGRATION.md) for the required production work.

## Verified delivery results

On 14 December 2026, the following checks completed successfully:

| Check                            | Result                                                                            |
| -------------------------------- | --------------------------------------------------------------------------------- |
| TypeScript                       | Passed                                                                            |
| ESLint                           | Passed                                                                            |
| Vitest                           | 25 tests passed                                                                   |
| Playwright on production preview | 31 tests passed, 31.5 seconds, served under `/kairoza-quick-pay/`                 |
| Production build                 | Passed; initial JS 464.90 kB / 149.66 kB gzip; separate admin and checkout chunks |
| Asset checks                     | JS, CSS, favicon, touch icon and receipt fonts returned 200 under the Pages base  |
| Responsive overflow checks       | Passed at 320, 375, 390, 412, 768, 1024 and 1440 px                               |
| Visual review                    | Desktop payment page and narrow-phone payment/admin layouts inspected             |

Browser coverage includes all three adapters, every outcome, every payment method, authentication approval/rejection/cancellation, receipts, print CSS, validation, transaction search/filter/sort/pagination/export, refund persistence, branding, gateway settings, mobile checkout, duplicate-click protection, pending-state failover prevention, hash-route deep links, refresh, back/forward navigation, legacy path migration, asset/favicon loading, reset and corrupt-storage recovery. Print styling was checked automatically; a physical printer and real iOS/Android hardware were not used. Browser testing used local Chrome with viewport emulation.
