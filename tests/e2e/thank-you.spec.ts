import { expect, test } from "@playwright/test";

/** /thank-you is reached only after a successful quote form (tests/cms-e2e/lead.spec.ts sends one). */
test.describe("/thank-you", () => {
  test("loads as noindex, follow, says what happens next and links onward", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("pageerror", (error) => consoleErrors.push(error.message));
    const response = await page.goto("/thank-you", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://nayabgull.com/thank-you",
    );
    await expect(page.locator("h1")).toHaveText("Thanks, your request is in");
    await expect(page.getByText("I will reply within one business day")).toBeVisible();
    const explore = page.locator("#explore");
    for (const [name, href] of [
      ["Back to the homepage", "/"],
      ["GoHighLevel setup and automation", "/gohighlevel-agency"],
      ["AI automation for your business", "/ai-automation-agency"],
      ["Website design and development", "/services/web-design-development"],
    ] as const) {
      await expect(explore.getByRole("link", { name })).toHaveAttribute("href", href);
    }
    expect(consoleErrors).toEqual([]);
  });

  test("is not in the sitemap", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain("/thank-you");
  });
});
