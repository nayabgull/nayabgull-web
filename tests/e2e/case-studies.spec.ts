import { expect, test } from "@playwright/test";

// Safe on every server, production included: these URLs never exist, published case studies or not.
// Full case study coverage runs against a seeded test database in tests/cms-e2e.
for (const path of [
  "/case-studies/this-case-study-does-not-exist-e2e",
  "/og/case-studies/this-case-study-does-not-exist-e2e",
]) {
  test(`${path} answers 404`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(404);
  });
}

// Launch rule: the hub stays out of search and out of sight until the first case study is published,
// then appears by itself. Reads the published state from /llms.txt, so it holds on every server.
test("the case study hub is noindex and hidden until a case study is published", async ({
  page,
  request,
}) => {
  const llms = await (await request.get("/llms.txt")).text();
  const published = llms.includes("## Case studies");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap.includes("https://nayabgull.com/case-studies")).toBe(published);

  await page.goto("/");
  for (const name of ["Primary", "Footer"]) {
    await expect(
      page
        .getByRole("navigation", { name })
        .getByRole("link", { name: "Case studies", exact: true }),
    ).toHaveCount(published ? 1 : 0);
  }

  const hub = await page.goto("/case-studies");
  expect(hub?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveText("Nayab Gull Case Studies");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://nayabgull.com/case-studies",
  );
  const robots = page.locator('meta[name="robots"]');
  if (published) {
    await expect(robots).toHaveCount(0);
  } else {
    await expect(robots).toHaveAttribute("content", "noindex, follow");
    // This build is not production (no VERCEL_ENV=production), so the empty hub shows the one
    // SAMPLE card for design review: badged "Sample", no link, never in production
    // (tests/unit/case-studies/sample.test.ts guards that).
    const cards = page.getByRole("article");
    await expect(cards).toHaveCount(1);
    await expect(cards.getByText("Sample", { exact: true })).toBeVisible();
    await expect(cards.getByRole("heading")).toHaveText(/^SAMPLE:/);
    await expect(cards.getByRole("link")).toHaveCount(0);
  }
  const og = await request.get("/og/case-studies/index");
  expect(og.status()).toBe(200);
  expect(og.headers()["content-type"]).toContain("image/png");
});
