import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

import { CONSENT_LABEL, SMS_CONSENT_LABEL } from "../../lib/leads/consent.ts";

/**
 * A real, successful submission. It saves a lead, so it runs only against the throwaway e2e
 * database (CI `e2e` job, CMS step), never in the production smoke test.
 */
async function sendQuote(page: Page, path: string, name: string) {
  await page.goto(path);
  const form = page.getByRole("form", { name: "Get a free quote" });
  await form.getByLabel("Name", { exact: true }).fill(name);
  await form.getByLabel("Email", { exact: true }).fill("e2e-lead@example.com");
  await form.getByLabel("Business type").selectOption({ label: "Roofing" });
  await form.getByLabel("What you need").selectOption({ label: "Custom project" });
  await form.getByLabel("Your message").fill("E2E test lead, please ignore.");
  await form.getByLabel(CONSENT_LABEL).check();
  await form.getByLabel(SMS_CONSENT_LABEL).check();
  await form.getByRole("button", { name: "Get my free quote" }).click();
}

test.describe("successful quote form", () => {
  test("redirects to /thank-you", async ({ page }) => {
    await sendQuote(page, "/contact", "E2E Lead With JavaScript");
    await expect(page).toHaveURL("/thank-you");
    await expect(page.locator("h1")).toHaveText("Thanks, your request is in");
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("redirects to /thank-you too", async ({ page }) => {
      await sendQuote(page, "/contact", "E2E Lead Without JavaScript");
      await expect(page).toHaveURL("/thank-you");
      await expect(page.locator("h1")).toHaveText("Thanks, your request is in");
    });
  });
});
