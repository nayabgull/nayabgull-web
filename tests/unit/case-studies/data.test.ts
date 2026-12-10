import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CaseStudyClient } from "@/lib/case-studies/source.ts";
import type { CaseStudy as CaseStudyDoc } from "@/payload-types.ts";

const find = vi.fn();
const revalidateTag = vi.fn();

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn, revalidateTag }));
vi.mock("payload", () => ({ getPayload: () => Promise.resolve({ find }) }));
vi.mock("@payload-config", () => ({ default: {} }));

const data = await import("@/lib/case-studies/data.ts");
const source = await import("@/lib/case-studies/source.ts");
const hooks = await import("@/collections/hooks/revalidate-case-studies.ts");

const DOC = {
  id: 1,
  title: "Law Firm AI Receptionist Case Study",
  slug: "law-firm-ai-receptionist",
  category: "ai-receptionist",
  industry: "Law firm",
  result: "Every call answered.",
  results: [{ label: "Response time", value: "under 60 seconds" }],
  coverImage: 11,
  relatedPages: ["/gohighlevel-agency"],
  stack: ["Vapi"],
  author: 3,
  createdAt: "2026-11-20T10:00:00.000Z",
  updatedAt: "2026-11-28T10:00:00.000Z",
} as unknown as CaseStudyDoc;

describe("case study source", () => {
  it("lists published case studies only, newest first, and drops unknown categories", async () => {
    const client = {
      find: vi.fn(() => Promise.resolve({ docs: [DOC, { ...DOC, category: "x" }] })),
    };
    const studies = await source.findPublishedCaseStudies(client as unknown as CaseStudyClient);
    expect(studies.map((s) => s.slug)).toEqual([DOC.slug]);
    expect(client.find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "case-studies",
        where: { _status: { equals: "published" } },
        sort: "-datePublished",
        draft: false,
        overrideAccess: false,
      }),
    );
  });

  it("finds one published case study by slug, or nothing", async () => {
    const found = { find: vi.fn(() => Promise.resolve({ docs: [DOC] })) };
    expect(
      (await source.findPublishedCaseStudy(found as unknown as CaseStudyClient, DOC.slug))?.title,
    ).toBe(DOC.title);
    const none = { find: vi.fn(() => Promise.resolve({ docs: [] })) };
    expect(
      await source.findPublishedCaseStudy(none as unknown as CaseStudyClient, "x"),
    ).toBeUndefined();
  });
});

describe("case study data", () => {
  const original = process.env.DATABASE_URI;
  beforeEach(() => {
    process.env.DATABASE_URI = "postgres://user:pass@db.example.com:5432/site";
    find.mockReset();
  });
  afterEach(() => {
    process.env.DATABASE_URI = original;
    vi.restoreAllMocks();
  });

  it("reads through Payload", async () => {
    find.mockResolvedValue({ docs: [DOC] });
    expect((await data.getPublishedCaseStudies()).map((s) => s.slug)).toEqual([DOC.slug]);
    expect((await data.getPublishedCaseStudy(DOC.slug))?.title).toBe(DOC.title);
    expect(await data.hasPublishedCaseStudies()).toBe(true);
    find.mockResolvedValue({ docs: [] });
    expect(await data.getPublishedCaseStudy("missing")).toBeUndefined();
    expect(await data.hasPublishedCaseStudies()).toBe(false);
  });

  it("shows no case studies when the CMS fails or is a CI placeholder", async () => {
    vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    find.mockRejectedValue(new Error("down"));
    expect(await data.getPublishedCaseStudies()).toEqual([]);
    expect(await data.getPublishedCaseStudy("x")).toBeUndefined();
    process.env.DATABASE_URI = "postgres://ci-placeholder:x@localhost:5432/ci-placeholder";
    find.mockReset();
    expect(await data.getPublishedCaseStudies()).toEqual([]);
    expect(find).not.toHaveBeenCalled();
  });
});

describe("case study revalidation hooks", () => {
  type Args = Parameters<typeof hooks.revalidateCaseStudyAfterChange>[0];
  const args = (doc: unknown, previousDoc?: unknown) => ({ doc, previousDoc }) as unknown as Args;

  it("revalidates on publish, unpublish and delete, never on a draft save", () => {
    revalidateTag.mockClear();
    hooks.revalidateCaseStudyAfterChange(args({ _status: "published" }, { _status: "draft" }));
    hooks.revalidateCaseStudyAfterChange(args({ _status: "draft" }, { _status: "published" }));
    hooks.revalidateCaseStudyAfterChange(args({ _status: "draft" }, { _status: "draft" }));
    const doc = { id: 1 };
    expect(
      hooks.revalidateCaseStudiesAfterDelete(
        args(doc) as unknown as Parameters<typeof hooks.revalidateCaseStudiesAfterDelete>[0],
      ),
    ).toBe(doc);
    expect(revalidateTag).toHaveBeenCalledTimes(3);
    expect(revalidateTag).toHaveBeenCalledWith("case-studies", { expire: 0 });
  });

  it("ignores the error Next.js throws outside a request", () => {
    revalidateTag.mockImplementationOnce(() => {
      throw new Error("static generation store missing");
    });
    expect(() => {
      hooks.revalidateCaseStudies();
    }).not.toThrow();
  });
});
