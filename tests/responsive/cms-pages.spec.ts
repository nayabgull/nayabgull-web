import { expect, test } from "@playwright/test";

import { CMS_ROUTES } from "../routes.ts";

import { findLayoutProblems } from "./layout-checks.ts";
import { viewportMatrix } from "./viewports.ts";

/**
 * CMS-driven pages (tests/routes.ts CMS_ROUTES) across the full viewport matrix, light and dark.
 * Same layout checks as viewports.spec.ts; no visual snapshot, because their content changes
 * without a deploy. The seeded versions are checked again in tests/cms-e2e.
 */
for (const route of CMS_ROUTES) {
  for (const colorScheme of ["light", "dark"] as const) {
    for (const viewport of viewportMatrix()) {
      test.describe(`${route} @ ${viewport.label} (${colorScheme})`, () => {
        test.use({ viewport: { width: viewport.width, height: viewport.height }, colorScheme });

        test("has no layout problems", async ({ page }) => {
          await page.goto(route, { waitUntil: "networkidle" });
          await page.evaluate(() => document.fonts.ready);
          const problems = await findLayoutProblems(page);
          expect.soft(problems.horizontalOverflow, "horizontal scroll").toBe(false);
          expect.soft(problems.overlapping, "overlapping interactive elements").toEqual([]);
          expect.soft(problems.clipped, "clipped text").toEqual([]);
          expect.soft(problems.smallTargets, "tap targets under 44 × 44 px").toEqual([]);
        });
      });
    }
  }
}
