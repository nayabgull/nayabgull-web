import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import { findLayoutProblems } from "../responsive/layout-checks.ts";

import { E2E } from "./fixtures.ts";

/**
 * Case study routes against the throwaway e2e database seeded by tests/cms-e2e/seed.ts (two SAMPLE
 * case studies and a draft). Never runs against production, where the samples do not exist.
 */
const STUDY = `/case-studies/${E2E.caseStudy}`;
const HIDDEN = `/case-studies/${E2E.hiddenCaseStudy}`;
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

const jsonLdTypes = async (page: Page): Promise<string[]> => {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.flatMap((raw) =>
    (JSON.parse(raw) as { "@graph": { "@type": string }[] })["@graph"].map((node) => node["@type"]),
  );
};

test.describe("published case study", () => {
  test("renders the template with the approved client name and quote", async ({ page }) => {
    expect((await page.goto(STUDY))?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText(E2E.caseStudyTitle);
    const main = page.locator("main");
    for (const name of [
      "The problem",
      "The solution",
      "The results",
      "Tech stack and timeline",
      "Services behind this project",
    ]) {
      await expect(main.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    // Approved client: named in the facts list and under the quote.
    await expect(main.getByText(E2E.caseStudyClient)).toHaveCount(2);
    await expect(main.getByText(E2E.caseStudyQuote)).toBeVisible();
    await expect(main.getByText("under 60 seconds")).toBeVisible();
    await expect(main.getByText(/Updated November 28, 2026/)).toBeVisible();
    await expect(main.getByRole("link", { name: "E2E Test Author" })).toHaveAttribute(
      "href",
      "/about",
    );
    await expect(main.getByRole("link", { name: "AI receptionist", exact: true })).toHaveAttribute(
      "href",
      "/ai-automation-agency/ai-receptionist-for-small-business",
    );
  });

  test("hides a client name and a quote that are not approved", async ({ page }) => {
    expect((await page.goto(HIDDEN))?.status()).toBe(200);
    const body = await page.locator("body").innerText();
    expect(body).not.toContain(E2E.hiddenClient);
    expect(body).not.toContain(E2E.hiddenQuote);
    await expect(page.locator("main blockquote")).toHaveCount(0);
  });

  test("has SEO metadata and Article and BreadcrumbList JSON-LD", async ({ page }) => {
    await page.goto(STUDY);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://nayabgull.com${STUDY}`,
    );
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    expect(await jsonLdTypes(page)).toEqual(expect.arrayContaining(["Article", "BreadcrumbList"]));
  });

  test("serves its Open Graph image", async ({ request }) => {
    const response = await request.get(`/og/case-studies/${E2E.caseStudy}`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/png");
  });
});

test.describe("drafts and unknown URLs", () => {
  for (const path of [
    `/case-studies/${E2E.draftCaseStudy}`,
    "/case-studies/no-such-case-study",
    `/og/case-studies/${E2E.draftCaseStudy}`,
  ]) {
    test(`${path} is a 404`, async ({ request }) => {
      expect((await request.get(path)).status()).toBe(404);
    });
  }
});

test.describe("hub and site-wide", () => {
  test("the hub lists published case studies only and is indexable", async ({ page }) => {
    expect((await page.goto("/case-studies"))?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    const list = page.getByRole("region", { name: "Recent projects" });
    await expect(list.getByRole("link", { name: E2E.caseStudyTitle })).toHaveAttribute(
      "href",
      STUDY,
    );
    await expect(list.getByRole("link", { name: E2E.hiddenCaseStudyTitle })).toBeVisible();
    await expect(page.getByText("SAMPLE: Draft Case Study")).toHaveCount(0);
    expect(await jsonLdTypes(page)).toEqual(expect.arrayContaining(["CollectionPage"]));
  });

  test("header and footer link the hub once a case study is published", async ({ page }) => {
    await page.goto("/");
    for (const name of ["Primary", "Footer"]) {
      await expect(
        page
          .getByRole("navigation", { name })
          .getByRole("link", { name: "Case studies", exact: true }),
      ).toHaveAttribute("href", "/case-studies");
    }
  });

  test("the sitemap and llms.txt list the published case studies only", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("<loc>https://nayabgull.com/case-studies</loc>");
    expect(sitemap).toContain(`<loc>https://nayabgull.com${STUDY}</loc>`);
    expect(sitemap).not.toContain(E2E.draftCaseStudy);
    const llms = await (await request.get("/llms.txt")).text();
    expect(llms).toContain(`(https://nayabgull.com${STUDY})`);
    expect(llms).not.toContain(E2E.draftCaseStudy);
  });
});

for (const path of ["/case-studies", STUDY]) {
  test.describe(`${path} in the browser`, () => {
    for (const colorScheme of ["light", "dark"] as const) {
      test(`has no axe-core violations (${colorScheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(path, { waitUntil: "networkidle" });
        const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        expect(results.violations.map((v) => `${v.id} (${v.nodes.length})`)).toEqual([]);
      });
    }
    for (const width of [375, 768, 1440]) {
      test(`has no layout problems at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path, { waitUntil: "networkidle" });
        const problems = await findLayoutProblems(page);
        expect.soft(problems.horizontalOverflow, "horizontal scroll").toBe(false);
        expect.soft(problems.overlapping, "overlapping interactive elements").toEqual([]);
        expect.soft(problems.clipped, "clipped text").toEqual([]);
        expect.soft(problems.smallTargets, "tap targets under 44 × 44 px").toEqual([]);
      });
    }
  });
}
