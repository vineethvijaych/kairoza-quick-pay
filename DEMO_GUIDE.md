# Two-minute client presentation

Open https://vineethvijaych.github.io/kairoza-quick-pay/ (or http://localhost:5173/ with `npm run dev`). Keep the demonstration indicator visible and explain that no actual money moves.

The public dashboard is at https://vineethvijaych.github.io/kairoza-quick-pay/#/admin; the in-app **Dashboard** link opens it directly.

| Time      | Show                                                                                                                                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00–0:20 | Introduce the merchant placeholder, click **Fill demo details**, change the amount and switch among Paytm, Pine Labs and PayU. Point out the live summary.                                                          |
| 0:20–0:45 | **Proceed to Pay**, review the invoice and continue to demo checkout. Use the fictional credit card. Click **Simulate payment**, explain the educational 3D Secure step, then **Simulate authentication approval**. |
| 0:45–1:00 | Show the success record, transaction ID and receipt disclaimer. Download or print the demo receipt.                                                                                                                 |
| 1:00–1:25 | Open Dashboard. Show updated totals, charts and the new transaction. Open its detail drawer and choose **Simulate full refund**.                                                                                    |
| 1:25–1:45 | Open Gateways: show customer selection, primary gateway, priority, configurable limits and failure-only failover. Save any changes.                                                                                 |
| 1:45–2:00 | Open Branding, update the merchant name or initials, save and return to Quick Pay. Explain the secure backend work required for a production engagement.                                                            |

## Additional scenarios

**Presentation controls** in the footer selects the next payment outcome. Apply a scenario before starting checkout. The default is success.

- **3D Secure:** choose Credit card or Debit card. Approval, rejection and cancellation are explicit buttons; there are no OTP inputs.
- **Failed / unavailable:** transaction is recorded as failed or gateway unavailable. Retry starts a new demonstration.
- **Pending:** intentionally unconfirmed. No automatic retry, fallback, success receipt or refund is offered.
- **Gateway failover:** this presentation scenario enables fallback for that payment, simulates confirmed gateway unavailability, then records success on the first eligible alternate in the configured priority. At least two gateways must be enabled. The failed and successful attempts each remain visible, with the successful attempt referencing the failed ID.
- **Ordinary automatic failover:** enable it in Gateways; it applies only to failed / unavailable outcomes, not pending, cancellation or authentication rejection.
- **Refunds:** use the Transactions shortcut, find a successful record, open View details and simulate a full refund. Totals and distributions recalculate.
- **Reset:** open Presentation controls → Reset demonstration data → Confirm reset. This removes only locally stored fictional transactions and custom settings.

For mobile demos, use Fill demo details and the payment button beneath the form. Admin sections scroll horizontally; transactions become readable cards. The layout has dedicated narrow-phone styles starting at 320px.

Keep all entered details fictional. The support address `support@example.com`, merchant name and initials are placeholders; replace these through Branding when appropriate.
