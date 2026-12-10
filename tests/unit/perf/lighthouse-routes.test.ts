import { describe, expect, it } from "vitest";

import { indexableCmsRoutes, isNoindex } from "@/lib/perf/lighthouse-routes.ts";

describe("isNoindex", () => {
  it("reads the robots meta tag", () => {
    expect(isNoindex('<head><meta name="robots" content="noindex, follow"/></head>')).toBe(true);
    expect(isNoindex("<meta content='NOINDEX' name='robots'>")).toBe(true);
    expect(isNoindex('<meta name="robots" content="index, follow"/>')).toBe(false);
  });

  it("ignores other meta tags and pages without one", () => {
    expect(isNoindex('<meta name="description" content="noindex in the copy"/>')).toBe(false);
    expect(isNoindex('<meta name="robots"/>')).toBe(false);
    expect(isNoindex("<p>no head</p>")).toBe(false);
  });

  it("reads the X-Robots-Tag header", () => {
    expect(isNoindex("", "noindex, nofollow")).toBe(true);
    expect(isNoindex("", "all")).toBe(false);
  });
});

describe("indexableCmsRoutes", () => {
  it("lists only the routes that are indexable", () => {
    expect(
      indexableCmsRoutes([
        { route: "/case-studies", noindex: false },
        { route: "/other", noindex: true },
      ]),
    ).toBe("/case-studies");
    expect(indexableCmsRoutes([{ route: "/case-studies", noindex: true }])).toBe("");
  });
});
