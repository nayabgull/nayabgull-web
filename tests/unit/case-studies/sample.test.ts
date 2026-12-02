import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  isProductionDeploy,
  SAMPLE_CASE_STUDY,
  withPreviewSample,
} from "@/lib/case-studies/sample.ts";

import { summary } from "./fixtures.ts";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("SAMPLE case study: production guarantee", () => {
  it("never returns the SAMPLE in production, with or without real case studies", () => {
    const production = { VERCEL_ENV: "production" };
    expect(withPreviewSample([], production)).toEqual([]);
    const real = [summary()];
    expect(withPreviewSample(real, production)).toEqual(real);
    expect(withPreviewSample(real, production)).not.toContain(SAMPLE_CASE_STUDY);
  });

  it("reads VERCEL_ENV from the process by default", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect(isProductionDeploy()).toBe(true);
    expect(withPreviewSample([])).toEqual([]);
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(isProductionDeploy()).toBe(false);
    expect(withPreviewSample([])).toEqual([SAMPLE_CASE_STUDY]);
  });

  it("shows the SAMPLE only in an empty slot outside production", () => {
    for (const env of [{ VERCEL_ENV: "preview" }, { VERCEL_ENV: "development" }, {}]) {
      expect(withPreviewSample([], env)).toEqual([SAMPLE_CASE_STUDY]);
      expect(withPreviewSample([summary()], env)).toHaveLength(1);
      expect(withPreviewSample([summary()], env)[0]?.sample).toBeUndefined();
    }
  });

  it("is marked as a sample everywhere a reader can see it", () => {
    expect(SAMPLE_CASE_STUDY.sample).toBe(true);
    expect(SAMPLE_CASE_STUDY.title).toMatch(/^SAMPLE:/);
  });

  it("never appears in committed page content or the production seed", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? files(path) : [path];
      });
    const committed = ["content", "app", "migrations"].flatMap(files);
    for (const file of committed) {
      expect(readFileSync(file, "utf8"), file).not.toContain(SAMPLE_CASE_STUDY.title);
      expect(readFileSync(file, "utf8"), file).not.toContain(SAMPLE_CASE_STUDY.slug);
    }
  });
});
