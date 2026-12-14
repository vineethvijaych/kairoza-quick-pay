import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
async function fill(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Fill demo details" }).click();
}
async function scenario(page: Page, value: string) {
  await page.getByRole("button", { name: "Presentation controls" }).click();
  await page.getByLabel("Next payment scenario").selectOption(value);
  await page.getByRole("button", { name: "Apply scenario" }).click();
}
async function checkout(page: Page) {
  await page
    .getByRole("button", { name: /Proceed to Pay/ })
    .filter({ visible: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Everything look right?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Continue to demo checkout" }).click();
}
async function approve(page: Page) {
  await page.getByRole("button", { name: /Simulate payment/ }).click();
  await page
    .getByRole("button", {
      name: "Simulate authentication approval",
      exact: true,
    })
    .click();
}
for (const gateway of ["Paytm", "Pine Labs", "PayU"]) {
  test(`complete ${gateway} card payment and receipt`, async ({ page }) => {
    await fill(page);
    await page
      .getByRole("button", { name: new RegExp(`^${gateway} UPI`) })
      .click();
    await checkout(page);
    await approve(page);
    await expect(
      page.getByRole("heading", { name: "Payment successful", exact: true }),
    ).toBeVisible();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PDF receipt" }).click();
    const pdf = await download;
    await pdf.saveAs(
      `test-results/${gateway.replaceAll(" ", "-")}-receipt.pdf`,
    );
    expect(pdf.suggestedFilename()).toMatch(/^DEMO-.*-receipt\.pdf$/);
    await page.getByRole("button", { name: "Make another payment" }).click();
    await expect(
      page.getByRole("button", { name: "Fill demo details" }),
    ).toBeVisible();
  });
}
for (const [value, title] of [
  ["failed", "Payment failed"],
  ["pending", "Payment pending"],
  ["cancelled", "Payment cancelled"],
  ["authentication unsuccessful", "Authentication unsuccessful"],
  ["gateway unavailable", "Gateway temporarily unavailable"],
])
  test(`scenario ${value}`, async ({ page }) => {
    await fill(page);
    await scenario(page, value);
    await checkout(page);
    await approve(page);
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Download PDF receipt" }),
    ).toHaveCount(0);
  });
test("failover records failure and successful alternate provider", async ({
  page,
}) => {
  await fill(page);
  await scenario(page, "failover");
  await checkout(page);
  await approve(page);
  await expect(
    page.getByRole("heading", { name: "Payment successful", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(/Simulated failover after confirmed failure/),
  ).toBeVisible();
  await page.goto("/admin?tab=Transactions");
  await expect(page.locator("tbody tr").first()).toContainText("Pine Labs");
  await expect(page.locator("tbody tr").nth(1)).toContainText(
    "gateway unavailable",
  );
});
test("authentication rejection and cancellation", async ({ page }) => {
  await fill(page);
  await checkout(page);
  await page.getByRole("button", { name: /Simulate payment/ }).click();
  await page
    .getByRole("button", { name: "Simulate authentication rejection" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Authentication unsuccessful" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Make another payment" }).click();
  await checkout(page);
  await page.getByRole("button", { name: /Simulate payment/ }).click();
  await page.getByRole("button", { name: "Cancel authentication" }).click();
  await expect(
    page.getByRole("heading", { name: "Payment cancelled" }),
  ).toBeVisible();
});
for (const method of ["UPI", "Net banking", "Debit card"])
  test(`method ${method}`, async ({ page }) => {
    await fill(page);
    await checkout(page);
    await page.getByRole("button", { name: method, exact: true }).click();
    await page.getByRole("button", { name: /Simulate payment/ }).click();
    if (method === "Debit card")
      await page
        .getByRole("button", {
          name: "Simulate authentication approval",
          exact: true,
        })
        .click();
    await expect(
      page.getByRole("heading", { name: "Payment successful", exact: true }),
    ).toBeVisible();
  });
test("validation, live total and bounds", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: /Proceed to Pay/ })
    .filter({ visible: true })
    .click();
  await expect(page.getByText("Enter your full name.")).toBeVisible();
  await page.getByRole("button", { name: "Fill demo details" }).click();
  await page.getByLabel("Payment amount").fill("-1");
  await page
    .getByRole("button", { name: /Proceed to Pay/ })
    .filter({ visible: true })
    .click();
  await expect(page.getByText("Minimum payment is ₹1.")).toBeVisible();
  await page.getByLabel("Payment amount").fill("2500.50");
  await expect(page.locator(".summary-total")).toContainText("₹2,500.50");
  await page.getByLabel("Email address").fill("invalid");
  await page
    .getByRole("button", { name: /Proceed to Pay/ })
    .filter({ visible: true })
    .click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
});
test("dashboard search, filters, sorting, pagination, export and refund", async ({
  page,
}) => {
  await page.goto("/admin?tab=Transactions");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText(/Page 2 of/)).toBeVisible();
  await page.getByLabel("Search transactions").fill("1048");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByRole("button", { name: "View details" }).click();
  await page.getByRole("button", { name: "Simulate full refund" }).click();
  await expect(page.getByText("Demo refund completed.")).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByLabel("Search transactions").fill("");
  await page.getByLabel("Filter status").selectOption("refunded");
  await expect(page.locator("tbody tr")).toHaveCount(5);
  await page.getByLabel("Sort transactions").selectOption("amount");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  expect((await download).suggestedFilename()).toBe(
    "fictional-demo-transactions.csv",
  );
  await page.reload();
  await page.getByLabel("Search transactions").fill("1048");
  await expect(page.locator("tbody tr")).toContainText("refunded");
});
test("branding and gateway settings persist", async ({ page }) => {
  await page.goto("/admin?tab=Branding");
  await page
    .getByLabel("Merchant name", { exact: true })
    .fill("Example merchant demo");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page.getByText("Settings saved. Your payment page is updated."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Gateways", exact: true }).click();
  await page
    .getByRole("combobox", { name: /^Primary gateway/ })
    .selectOption("PayU");
  await page.getByLabel("Let customers choose a gateway").uncheck();
  await page.getByLabel("Configured demo fee").fill("10");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.goto("/");
  await expect(page.locator(".merchant-brand")).toContainText(
    "Example merchant demo",
  );
  await expect(page.locator(".gateway")).toHaveCount(1);
  await expect(page.locator(".gateway")).toContainText("PayU");
  await page.getByRole("button", { name: "Fill demo details" }).click();
  await expect(page.locator(".summary-total")).toContainText("₹5,010.00");
});
for (const width of [320, 375, 390, 412, 768, 1024, 1440])
  test(`responsive layout ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "A simpler way to pay." }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/payment-${width}.png`,
      fullPage: true,
    });
    await page.goto("/admin");
    await expect(
      page.getByRole("heading", { name: "Payments, at a glance." }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/admin-${width}.png`,
      fullPage: true,
    });
  });
test("reset and modal keyboard navigation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Presentation controls" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Presentation controls" }).click();
  await page.getByRole("button", { name: "Reset demonstration data" }).click();
  await page.getByRole("button", { name: "Confirm reset" }).click();
  await page.goto("/admin?tab=Transactions");
  await expect(page.getByText(/24 fictional transactions/)).toBeVisible();
});

test("mobile checkout and confirmation progress", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await fill(page);
  await checkout(page);
  await approve(page);
  await expect(
    page.getByRole("heading", { name: "Payment successful", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".steps .active")).toContainText("Confirmation");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".receipt-disclaimer")).toBeVisible();
  await expect(page.locator(".site-header")).toBeHidden();
});

test("pending never fails over even when automatic failover is enabled", async ({
  page,
}) => {
  await page.goto("/admin?tab=Gateways");
  await page.getByLabel("Simulated automatic failover").check();
  await page.getByRole("button", { name: "Save changes" }).click();
  await fill(page);
  await scenario(page, "pending");
  await checkout(page);
  await approve(page);
  await expect(
    page.getByRole("heading", { name: "Payment pending", exact: true }),
  ).toBeVisible();
  await page.goto("/admin?tab=Transactions");
  await expect(page.getByText(/25 fictional transactions/)).toBeVisible();
  await expect(page.locator("tbody tr").first()).toContainText("pending");
});

test("rapid repeated approval does not duplicate a payment", async ({
  page,
}) => {
  await fill(page);
  await checkout(page);
  await page.getByRole("button", { name: /Simulate payment/ }).click();
  await page
    .getByRole("button", {
      name: "Simulate authentication approval",
      exact: true,
    })
    .evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
      button.click();
    });
  await expect(
    page.getByRole("heading", { name: "Payment successful", exact: true }),
  ).toBeVisible();
  await page.goto("/admin?tab=Transactions");
  await expect(page.getByText(/25 fictional transactions/)).toBeVisible();
});

test("invalid persisted data recovers safely", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("kairoza-demo-v1", "{broken"),
  );
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "A simpler way to pay." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Fill demo details" }).click();
  await checkout(page);
});
