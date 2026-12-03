import { describe, expect, it } from "vitest";

import {
  approvedClient,
  approvedQuote,
  caseStudyCopyFrom,
  resultsOf,
  toCaseStudy,
  toCaseStudySummary,
} from "@/lib/case-studies/normalize.ts";
import type { CaseStudy as CaseStudyDoc } from "@/payload-types.ts";

const MEDIA = {
  id: 11,
  alt: "Call log dashboard",
  url: "/media/cover.png",
  width: 1600,
  height: 900,
  updatedAt: "",
  createdAt: "",
};

const DOC = {
  id: 1,
  title: "Law Firm AI Receptionist Case Study",
  slug: "law-firm-ai-receptionist",
  category: "ai-receptionist",
  industry: " Law firm ",
  client: "Smith Law",
  clientApproved: false,
  quote: "Great work.",
  quoteApproved: false,
  problem: {},
  solution: {},
  content: {},
  stack: ["Vapi", " "],
  timeline: "3 weeks",
  results: [
    { label: "Response time", value: "under 60 seconds" },
    { label: "Empty", value: "" },
  ],
  result: "Every call answered.",
  resultApproved: true,
  coverImage: MEDIA,
  gallery: [MEDIA, 12],
  relatedPages: ["/gohighlevel-agency"],
  author: 3,
  datePublished: null,
  dateModified: null,
  createdAt: "2026-11-20T10:00:00.000Z",
  updatedAt: "2026-11-28T10:00:00.000Z",
  seo: { title: "T | Nayab Gull", metaDescription: "Meta description." },
} as unknown as CaseStudyDoc;

describe("approval guards (content.md §6)", () => {
  it("never shows a client name or quote that is not approved", () => {
    const study = toCaseStudy(DOC);
    expect(study?.client).toBeUndefined();
    expect(study?.quote).toBeUndefined();
    expect(caseStudyCopyFrom(DOC as unknown as Record<string, unknown>).quote).toBeUndefined();
  });

  it("shows them once approved", () => {
    const doc = {
      client: "Smith Law",
      clientApproved: true,
      quote: " Great work. ",
      quoteApproved: true,
    };
    expect(approvedClient(doc)).toBe("Smith Law");
    expect(approvedQuote(doc)).toBe("Great work.");
    expect(approvedClient({ client: " ", clientApproved: true })).toBeUndefined();
  });
});

describe("toCaseStudySummary / toCaseStudy", () => {
  it("cleans the fields and falls back to Payload timestamps", () => {
    const study = toCaseStudySummary(DOC);
    expect(study).toMatchObject({
      industry: "Law firm",
      results: [{ label: "Response time", value: "under 60 seconds" }],
      coverImage: { url: "/media/cover.png", alt: "Call log dashboard" },
      datePublished: "2026-11-20T10:00:00.000Z",
      dateModified: "2026-11-28T10:00:00.000Z",
      description: "Meta description.",
    });
    expect(toCaseStudy(DOC)?.stack).toEqual(["Vapi"]);
    expect(toCaseStudy(DOC)?.gallery).toHaveLength(1);
  });

  it("drops a document with an unknown category", () => {
    expect(
      toCaseStudySummary({ ...DOC, category: "nope" as CaseStudyDoc["category"] }),
    ).toBeUndefined();
    expect(toCaseStudy({ ...DOC, category: "nope" as CaseStudyDoc["category"] })).toBeUndefined();
  });

  it("reads results defensively", () => {
    expect(resultsOf(undefined)).toEqual([]);
    expect(resultsOf([null, { label: "A", value: "B" }])).toEqual([{ label: "A", value: "B" }]);
  });
});
