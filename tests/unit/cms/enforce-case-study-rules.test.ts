import { ValidationError } from "payload";
import type { CollectionBeforeChangeHook } from "payload";
import { describe, expect, it, vi } from "vitest";

import { enforceCaseStudyRules } from "@/collections/hooks/enforce-case-study-rules.ts";
import type { PostRelationLoader } from "@/lib/cms/post-relations.ts";
import type * as Keywords from "@/lib/seo/keywords.ts";

import { GOOD_CASE_DATA, TEST_CASE_ENTRY } from "../case-studies/fixtures.ts";

import { lexical, paragraph } from "./fixtures.ts";

// The test case study's keyword is registered only inside this test.
type KeywordsModule = typeof Keywords;

vi.mock("@/lib/seo/keywords.ts", async (importOriginal) => {
  const actual = await importOriginal<KeywordsModule>();
  const { TEST_CASE_ENTRY: entry } = await import("../case-studies/fixtures.ts");
  return {
    ...actual,
    keywordFor: (url: string) => (url === entry.url ? entry : actual.keywordFor(url)),
  };
});

type Args = Parameters<CollectionBeforeChangeHook>[0];

const loader = (alt = "Call log dashboard"): PostRelationLoader => ({
  mediaAlts: (ids) => Promise.resolve(new Map(ids.map((id) => [String(id), alt]))),
  faqs: () => Promise.resolve(new Map()),
});

const NOW = new Date("2026-12-02T12:00:00.000Z");

const run = async (
  data: Record<string, unknown>,
  originalDoc?: Record<string, unknown>,
  relations: PostRelationLoader = loader(),
) =>
  (await enforceCaseStudyRules(
    () => relations,
    () => NOW,
  )({
    data,
    originalDoc,
    req: {},
    operation: originalDoc ? "update" : "create",
  } as unknown as Args)) as Record<string, unknown>;

async function errorsOf(promise: Promise<unknown>): Promise<{ message: string; path: string }[]> {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ValidationError);
    return (error as ValidationError).data.errors;
  }
  return [];
}

const rulesOf = async (data: Record<string, unknown>, relations?: PostRelationLoader) =>
  (await errorsOf(run(data, undefined, relations))).map((error) => ({
    rule: /^\[([^\]]+)\]/.exec(error.message)?.[1],
    path: error.path,
  }));

describe("enforceCaseStudyRules", () => {
  it("lets a draft save even when it breaks every rule", async () => {
    const result = await run({ _status: "draft", title: "x", slug: "x", quote: "Not approved" });
    expect(result).toMatchObject({ title: "x" });
    expect(result.datePublished).toBeUndefined();
  });

  it("fills in the canonical from the slug", async () => {
    const result = await run({ _status: "draft", slug: "my-case" });
    expect(result.seo).toMatchObject({ canonical: "https://nayabgull.com/case-studies/my-case" });
  });

  it("publishes a case study that passes every rule and stamps both dates", async () => {
    const result = await run({ ...GOOD_CASE_DATA });
    expect(result.datePublished).toBe(NOW.toISOString());
    expect(result.dateModified).toBe(NOW.toISOString());
    expect(result.seo).toMatchObject({ canonical: `https://nayabgull.com${TEST_CASE_ENTRY.url}` });
  });

  it("keeps the first publish date and moves dateModified on a later publish", async () => {
    const result = await run(
      { ...GOOD_CASE_DATA },
      { datePublished: "2026-11-01T00:00:00.000Z", _status: "published" },
    );
    expect(result.datePublished).toBeUndefined();
    expect(result.dateModified).toBe(NOW.toISOString());
  });

  it("blocks publishing until the result is approved", async () => {
    expect(await rulesOf({ ...GOOD_CASE_DATA, resultApproved: false })).toContainEqual({
      rule: "result-approved",
      path: "resultApproved",
    });
  });

  it("blocks publishing a client name that is not approved, and allows an approved one", async () => {
    expect(await rulesOf({ ...GOOD_CASE_DATA, client: "Smith Law" })).toContainEqual({
      rule: "client-approved",
      path: "client",
    });
    await expect(
      run({ ...GOOD_CASE_DATA, client: "Smith Law", clientApproved: true }),
    ).resolves.toBeDefined();
  });

  it("blocks publishing a quote that is not approved, and allows an approved one", async () => {
    const quote = "We stopped missing calls in the first week.";
    expect(await rulesOf({ ...GOOD_CASE_DATA, quote })).toContainEqual({
      rule: "quote-approved",
      path: "quote",
    });
    await expect(run({ ...GOOD_CASE_DATA, quote, quoteApproved: true })).resolves.toBeDefined();
  });

  it("blocks publishing without an author", async () => {
    expect(await rulesOf({ ...GOOD_CASE_DATA, author: null })).toContainEqual({
      rule: "author",
      path: "author",
    });
  });

  it("blocks publishing a case study under 800 words", async () => {
    expect(
      await rulesOf({ ...GOOD_CASE_DATA, content: lexical(paragraph("Short.")) }),
    ).toContainEqual({ rule: "case-study-words", path: "content" });
  });

  it.each([
    ["problem", { problem: lexical() }, "problem"],
    ["solution", { solution: lexical() }, "solution"],
    ["stack", { stack: [] }, "stack"],
    ["results", { results: [{ label: "Response time", value: "" }] }, "results"],
    ["result", { result: "" }, "result"],
    ["category", { category: "unknown" }, "category"],
    ["industry", { industry: " " }, "industry"],
    ["related-pages", { relatedPages: [] }, "relatedPages"],
    ["related-pages", { relatedPages: ["/not-a-page"] }, "relatedPages"],
    ["cover-image", { coverImage: null }, "coverImage"],
  ])("blocks publishing without %s", async (rule, patch, path) => {
    expect(await rulesOf({ ...GOOD_CASE_DATA, ...patch })).toContainEqual({ rule, path });
  });

  it("blocks publishing with bad alt text on the cover and gallery images", async () => {
    const rules = await rulesOf({ ...GOOD_CASE_DATA }, loader("Image of a dashboard"));
    expect(rules).toContainEqual({ rule: "cover-image", path: "coverImage" });
    expect(rules).toContainEqual({ rule: "gallery-alt", path: "gallery" });
  });

  it("blocks publishing when the keyword is not registered for the URL", async () => {
    expect(await rulesOf({ ...GOOD_CASE_DATA, slug: "unregistered-case" })).toContainEqual({
      rule: "keyword-registered",
      path: "seo.primaryKeyword",
    });
  });
});
