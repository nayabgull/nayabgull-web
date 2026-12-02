import type { Locator } from "@playwright/test";
import { expect, test } from "@playwright/test";

import { CONSENT_LABEL, SMS_CONSENT_LABEL } from "../../lib/leads/consent.ts";
import { BUSINESS_TYPES, SERVICES } from "../../lib/leads/options.ts";

/**
 * These tests only send submissions the server rejects (a bad phone number), so they never save a
 * lead. That keeps them safe for the post-deploy smoke test against production.
 */
async function fillInvalid(form: Locator) {
  await form.getByLabel("Name", { exact: true }).fill("Playwright Test");
  await form.getByLabel("Email", { exact: true }).fill("test@example.com");
  await form.getByLabel("Phone (optional)", { exact: true }).fill("abc");
  await form.getByLabel("Business type").selectOption({ label: "Roofing" });
  await form.getByLabel("What you need").selectOption({ label: "Full system" });
  await form.getByLabel("Your message").fill("Playwright test message.");
  await form.getByLabel(CONSENT_LABEL).check();
}

test.describe("homepage quote forms", () => {
  test("the hero shows the form next to the H1, which stays the largest text", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("section", { has: page.locator("h1") });
    const form = hero.getByRole("form", { name: "Get a free quote" });
    await expect(form).toBeVisible();
    await expect(form.getByRole("button", { name: "Get my free quote" })).toBeVisible();
    await expect(form.getByLabel("Business type").locator("option")).toHaveText([
      "Choose one",
      ...BUSINESS_TYPES.map((option) => option.label),
    ]);
    await expect(form.getByLabel("What you need").locator("option")).toHaveText([
      "Choose one",
      ...SERVICES.map((option) => option.label),
    ]);
  });

  test("the page ends with a second quote form", async ({ page }) => {
    await page.goto("/");
    const closing = page.locator("main > section").last();
    await expect(closing).toHaveAttribute("id", "quote");
    await expect(closing.getByRole("form")).toBeVisible();
    await expect(page.getByRole("form")).toHaveCount(2);
  });

  test("the server rejects a bad phone number and keeps what was typed", async ({ page }) => {
    await page.goto("/");
    const form = page.getByRole("form", { name: "Get a free quote" });
    await fillInvalid(form);
    await form.getByRole("button", { name: "Get my free quote" }).click();
    await expect(form.getByRole("alert")).toContainText("Please fix the marked fields");
    await expect(form.getByLabel("Phone (optional)", { exact: true })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(form.getByText("Please enter a valid phone number.")).toBeVisible();
    await expect(form.getByLabel("Name", { exact: true })).toHaveValue("Playwright Test");
  });

  test("counts the message live and the browser enforces its limits", async ({ page }) => {
    await page.goto("/");
    const form = page.getByRole("form", { name: "Get a free quote" });
    const message = form.getByLabel("Your message");
    await expect(message).toHaveAttribute("minlength", "10");
    await expect(message).toHaveAttribute("maxlength", "1000");
    await expect(form.getByText("0 / 1,000 characters")).toBeVisible();
    await message.fill("Hello there");
    await expect(form.getByText("11 / 1,000 characters")).toBeVisible();
    await message.fill("x".repeat(1200));
    await expect(message).toHaveValue("x".repeat(1000));
    await expect(form.getByText("1,000 / 1,000 characters")).toBeVisible();
  });

  test("needs the contact consent; texts stay optional; both legal pages are linked", async ({
    page,
  }) => {
    await page.goto("/");
    const form = page.getByRole("form", { name: "Get a free quote" });
    await fillInvalid(form);
    await form.getByLabel("Phone (optional)", { exact: true }).fill("");
    const consent = form.getByLabel(CONSENT_LABEL);
    await consent.uncheck();
    await expect(form.getByLabel(SMS_CONSENT_LABEL)).not.toBeChecked();
    await form.getByRole("button", { name: "Get my free quote" }).click();
    // The browser blocks the send: nothing reaches the server and the page stays put.
    expect(await consent.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
    await expect(page).toHaveURL("/");
    await expect(form.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "href",
      "/privacy-policy",
    );
    await expect(form.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
  });

  test("the checkboxes are full 44 px tap targets and toggle by their label", async ({ page }) => {
    await page.goto("/");
    const form = page.getByRole("form", { name: "Get a free quote" });
    const sms = form.getByLabel(SMS_CONSENT_LABEL);
    const box = await sms.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    await form.getByText("Text me about my request too").click();
    await expect(sms).toBeChecked();
    await sms.press("Space");
    await expect(sms).not.toBeChecked();
  });

  test("loads no Turnstile script before the form is focused", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator('script[src*="challenges.cloudflare.com"]')).toHaveCount(0);
  });
});

test.describe("quote form without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders on the server and posts to the Server Action", async ({ page }) => {
    await page.goto("/contact");
    const form = page.getByRole("form", { name: "Get a free quote" });
    await expect(form.getByRole("button", { name: "Get my free quote" })).toBeVisible();
    await fillInvalid(form);
    await form.getByRole("button", { name: "Get my free quote" }).click();
    await expect(page.getByRole("alert")).toContainText("Please fix the marked fields");
    await expect(page.getByText("Please enter a valid phone number.")).toBeVisible();
    await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Playwright Test");
  });
});

test.describe("contact page", () => {
  test("loads with its h1, the form, the call link and no console errors", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => consoleErrors.push(error.message));

    const response = await page.goto("/contact", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText("Contact Nayab Gull for a free quote");
    await expect(page.getByRole("form", { name: "Get a free quote" })).toBeInViewport();
    await expect(
      page.locator("#other-ways").getByRole("link", { name: "Book a free call" }),
    ).toHaveAttribute("href", "https://cal.com/nayab-gull/strategy-call");
    expect(consoleErrors).toEqual([]);
  });
});

test.describe("lead flow animation", () => {
  test("starts when the section scrolls into view", async ({ page }) => {
    await page.goto("/");
    const flow = page.locator("#how-it-works .flow");
    await expect(flow).toHaveAttribute("data-inview", "false");
    await flow.scrollIntoViewIfNeeded();
    await expect(flow).toHaveAttribute("data-inview", "true");
    await expect(flow.locator("li")).toHaveCount(4);
  });

  test("shows every step in its finished state with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const flow = page.locator("#how-it-works .flow");
    await flow.scrollIntoViewIfNeeded();
    const animated = await flow.evaluate(
      (element) =>
        [...element.querySelectorAll("*")].filter(
          (node) => getComputedStyle(node).animationName !== "none",
        ).length,
    );
    expect(animated).toBe(0);
  });
});

test.describe("sticky calls to action", () => {
  test("the header keeps a Book a free call button", async ({ page }) => {
    await page.goto("/");
    // The first one is the sticky button; the second sits inside the closed mobile menu.
    const button = page.locator("header").getByRole("link", { name: "Book a free call" }).first();
    await page.mouse.wheel(0, 3000);
    await expect(button).toBeInViewport();
  });

  test("phones get a bottom bar once the hero is out of view", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const quote = page.getByRole("link", { name: "Get a quote" });
    await expect(quote).toBeHidden();
    await page.locator("#industries").scrollIntoViewIfNeeded();
    await expect(quote).toBeVisible();
    const bar = page.locator("body > div.fixed");
    await expect(bar.getByRole("link", { name: "Book a free call", exact: true })).toHaveAttribute(
      "href",
      "https://cal.com/nayab-gull/strategy-call",
    );
    await page.locator("#quote").scrollIntoViewIfNeeded();
    await expect(quote).toBeHidden();
  });
});
