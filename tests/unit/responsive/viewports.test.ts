import { describe, expect, it } from "vitest";

import { hasVisualSnapshot, viewportMatrix } from "../../responsive/viewports.ts";

describe("hasVisualSnapshot", () => {
  const snapped = (project: string) =>
    viewportMatrix()
      .filter((v) => hasVisualSnapshot(v, project))
      .map((v) => v.label);

  it("snapshots Chromium portrait at 375, 768 and 1440 px only", () => {
    expect(snapped("chromium")).toEqual(["375-portrait", "768-portrait", "1440-portrait"]);
  });

  it("never snapshots Firefox or WebKit", () => {
    expect(snapped("firefox")).toEqual([]);
    expect(snapped("webkit")).toEqual([]);
  });

  it("keeps the full viewport matrix for layout checks", () => {
    expect(viewportMatrix()).toHaveLength(25);
  });
});
