import { describe, expect, it } from "vitest";

import { categoryLabel, isCaseStudyCategory } from "@/lib/case-studies/categories.ts";
import { caseStudyDocument, hasText, rootChildren } from "@/lib/case-studies/document.ts";
import {
  isRelatedPage,
  RELATED_PAGE_OPTIONS,
  relatedPageLabel,
  validateRelatedPages,
} from "@/lib/case-studies/related.ts";
import { caseStudySitemapEntries } from "@/lib/case-studies/sitemap.ts";
import {
  filterCaseStudies,
  HUB_MAX_CARDS,
  isHubIndexable,
  MAX_GRID_CARDS,
  topResults,
} from "@/lib/case-studies/view.ts";
import { extractLexical } from "@/lib/content/lexical.ts";
import { buildLlmsTxt } from "@/lib/seo/llms.ts";

import { lexical, paragraph } from "../cms/fixtures.ts";

import { summary } from "./fixtures.ts";

const AI = summary({ slug: "ai", category: "ai-agents", relatedPages: ["/ai-automation-agency"] });
const GHL = summary({
  slug: "ghl",
  category: "gohighlevel",
  relatedPages: ["/gohighlevel-agency"],
});
const WEB = summary({ slug: "web", category: "websites", relatedPages: [] });

describe("filterCaseStudies", () => {
  it("returns the newest ones when there is no filter", () => {
    expect(filterCaseStudies([AI, GHL, WEB]).map((s) => s.slug)).toEqual(["ai", "ghl", "web"]);
  });

  it("matches any of the categories, or the page the case study proves", () => {
    expect(
      filterCaseStudies([AI, GHL, WEB], { categories: ["ai-agents", "websites"] }).map(
        (s) => s.slug,
      ),
    ).toEqual(["ai", "web"]);
    expect(
      filterCaseStudies([AI, GHL, WEB], { relatedPage: "/gohighlevel-agency" }).map((s) => s.slug),
    ).toEqual(["ghl"]);
    expect(
      filterCaseStudies([AI, GHL, WEB], {
        categories: ["websites"],
        relatedPage: "/ai-automation-agency",
      }).map((s) => s.slug),
    ).toEqual(["ai", "web"]);
  });

  it("returns nothing when nothing matches, and caps the grid", () => {
    expect(filterCaseStudies([AI, GHL], { categories: ["chatbots"] })).toEqual([]);
    const many = Array.from({ length: 6 }, (_, i) => summary({ slug: `s${i}` }));
    expect(filterCaseStudies(many)).toHaveLength(MAX_GRID_CARDS);
    expect(HUB_MAX_CARDS).toBeLessThanOrEqual(5);
  });

  it("shows the first two results on a card", () => {
    expect(topResults(AI).map((r) => r.label)).toEqual(["Response time", "Missed calls"]);
  });
});

describe("hub indexing and sitemap", () => {
  it("keeps the hub noindex until a case study is published", () => {
    expect(isHubIndexable(0)).toBe(false);
    expect(isHubIndexable(1)).toBe(true);
  });

  it("lists nothing with no case study, then the hub and every published case study", () => {
    expect(caseStudySitemapEntries([])).toEqual([]);
    expect(caseStudySitemapEntries([AI, GHL]).map((e) => e.url)).toEqual([
      "https://nayabgull.com/case-studies",
      "https://nayabgull.com/case-studies/ai",
      "https://nayabgull.com/case-studies/ghl",
    ]);
  });

  it("adds a case study section to llms.txt only when one is published", () => {
    const base = { title: "T", summary: "S", pages: [], posts: [] };
    expect(buildLlmsTxt({ ...base, caseStudies: [] })).not.toContain("## Case studies");
    const text = buildLlmsTxt({ ...base, caseStudies: [AI] });
    expect(text).toContain("## Case studies");
    expect(text).toContain("(https://nayabgull.com/case-studies/ai)");
  });
});

describe("categories and related pages", () => {
  it("knows the eight categories", () => {
    expect(isCaseStudyCategory("ai-agents")).toBe(true);
    expect(isCaseStudyCategory("nope")).toBe(false);
    expect(categoryLabel("shopify-wordpress")).toBe("Shopify/WordPress");
  });

  it("offers only live hub, service, industry and package pages", () => {
    const paths = RELATED_PAGE_OPTIONS.map((option) => option.value);
    expect(paths).toContain("/ai-automation-agency/ai-agent-development");
    expect(paths).toContain("/gohighlevel-agency");
    expect(paths).toContain("/industries/law-firm-website-design");
    for (const notProvable of ["/", "/about", "/contact", "/pricing", "/privacy-policy"]) {
      expect(paths).not.toContain(notProvable);
    }
    expect(relatedPageLabel("/gohighlevel-agency")).toBe("GoHighLevel agency");
    expect(isRelatedPage("/nope")).toBe(false);
  });

  it("validates the related pages field", () => {
    expect(validateRelatedPages(undefined)).toBe(true);
    expect(validateRelatedPages(["/gohighlevel-agency"])).toBe(true);
    expect(validateRelatedPages(["/nope"])).toMatch(/Not a service page on the site: \/nope/);
  });
});

describe("caseStudyDocument", () => {
  const copy = {
    result: "Every call answered.",
    problem: lexical(paragraph("Calls went to voicemail.")),
    solution: lexical(paragraph("An agent answers.")),
    results: [{ label: "Response time", value: "under 60 seconds" }],
    stack: ["Vapi"],
    timeline: "3 weeks",
    content: lexical(paragraph("Details.")),
    quote: "Approved words.",
    related: [{ label: "GoHighLevel agency", path: "/gohighlevel-agency" }],
  };

  it("holds the page copy in reading order", () => {
    const extracted = extractLexical(caseStudyDocument(copy));
    expect(extracted.headings.map((h) => h.text)).toEqual([
      "The problem",
      "The solution",
      "The results",
      "Tech stack and timeline",
      "Services behind this project",
    ]);
    expect(extracted.paragraphs).toEqual([
      "Every call answered.",
      "Calls went to voicemail.",
      "An agent answers.",
      "Response time: under 60 seconds",
      "Vapi",
      "Timeline: 3 weeks",
      "Details.",
      "Approved words.",
      "GoHighLevel agency",
    ]);
    expect(extracted.links).toEqual([{ href: "/gohighlevel-agency", text: "GoHighLevel agency" }]);
  });

  it("leaves out an empty result, stack, timeline and quote", () => {
    const extracted = extractLexical(
      caseStudyDocument({ ...copy, result: " ", stack: [], timeline: "", quote: undefined }),
    );
    expect(extracted.paragraphs).not.toContain("Approved words.");
    expect(extracted.paragraphs[0]).toBe("Calls went to voicemail.");
  });

  it("tells empty rich text apart from real copy", () => {
    expect(hasText(lexical(paragraph("Words")))).toBe(true);
    expect(hasText(lexical(paragraph("  ")))).toBe(false);
    expect(hasText(null)).toBe(false);
    expect(rootChildren({ root: {} })).toEqual([]);
  });
});

describe("case study JSON-LD and metadata", async () => {
  const { caseStudyJsonLd, hubJsonLd } = await import("@/lib/case-studies/jsonld.ts");
  const { caseStudyMetadata, hubMetadata } = await import("@/lib/case-studies/metadata.ts");
  const { validateJsonLd } = await import("@/lib/seo/jsonld-validate.ts");
  const { serializeJsonLd } = await import("@/lib/seo/jsonld.ts");
  const { caseStudy } = await import("./fixtures.ts");
  const { faqBlock, FAQ_DOC } = await import("../blog/fixtures.ts");

  it("builds a valid Article that points at the services it proves", () => {
    const data = caseStudyJsonLd(caseStudy());
    expect(validateJsonLd([serializeJsonLd(data)], "case-study")).toEqual([]);
    expect(data["@graph"][3]).toMatchObject({
      "@type": "Article",
      image: "https://nayabgull.com/og/case-studies/law-firm-ai-receptionist",
      author: { name: "Nayab Gull", url: "https://nayabgull.com/about" },
      articleSection: "AI receptionist",
      about: [
        {
          "@id":
            "https://nayabgull.com/ai-automation-agency/ai-receptionist-for-small-business#service",
        },
      ],
    });
  });

  it("adds FAQPage only when the body shows an FAQ, and copes with no author", () => {
    const withFaq = caseStudyJsonLd(
      caseStudy({ author: undefined, content: lexical(faqBlock([FAQ_DOC])) }),
    );
    expect(withFaq["@graph"].map((node) => node["@type"])).toContain("FAQPage");
  });

  it("builds a valid CollectionPage hub", () => {
    const data = hubJsonLd([summary()]);
    expect(validateJsonLd([serializeJsonLd(data)], "case-study-hub")).toEqual([]);
    expect(hubJsonLd([])["@graph"][3]).not.toHaveProperty("mainEntity");
  });

  it("marks only the empty hub noindex, and case studies as articles", () => {
    expect(hubMetadata(0).robots).toEqual({ index: false, follow: true });
    expect(hubMetadata(2).robots).toBeUndefined();
    const meta = caseStudyMetadata(caseStudy({ author: undefined }));
    expect(meta.openGraph).toMatchObject({ type: "article", authors: [] });
  });
});
