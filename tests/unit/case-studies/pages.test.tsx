import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { CaseStudy, CaseStudySummary } from "@/lib/case-studies/types.ts";
import type * as Keywords from "@/lib/seo/keywords.ts";

import { caseStudy, summary, TEST_CASE_PATH } from "./fixtures.ts";

// A plain element with the attributes next/image renders, so the CI image rules can run.
vi.mock("next/image", async () => {
  const { createElement } = await import("react");
  return {
    default: (props: { alt: string; width: number; height: number }) =>
      createElement("img", {
        alt: props.alt,
        width: props.width,
        height: props.height,
        "data-nimg": "1",
      }),
  };
});

const state = vi.hoisted(() => ({
  studies: [] as CaseStudySummary[],
  study: undefined as CaseStudy | undefined,
}));
vi.mock("@/lib/case-studies/data.ts", () => ({
  getPublishedCaseStudies: () => Promise.resolve(state.studies),
  getPublishedCaseStudy: () => Promise.resolve(state.study),
  hasPublishedCaseStudies: () => Promise.resolve(state.studies.length > 0),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
// The test case study's keyword is registered only inside this test.
vi.mock("@/lib/seo/keywords.ts", async (importOriginal) => {
  const actual = await importOriginal<typeof Keywords>();
  const { TEST_CASE_ENTRY: entry } = await import("./fixtures.ts");
  return {
    ...actual,
    keywordFor: (url: string) => (url === entry.url ? entry : actual.keywordFor(url)),
  };
});

const { default: HubPage, generateMetadata: hubMeta } =
  await import("@/app/(site)/case-studies/page.tsx");
const { default: StudyPage, generateMetadata: studyMeta } =
  await import("@/app/(site)/case-studies/[slug]/page.tsx");
const { auditContent } = await import("@/lib/content/audit-rules.ts");
const { checkHeadings, checkImages, checkInternalLinks, checkMetaDescription, checkTitle } =
  await import("@/lib/seo/audit-rules.ts");
const { validateJsonLd } = await import("@/lib/seo/jsonld-validate.ts");
const { keywordFor } = await import("@/lib/seo/keywords.ts");
const { snapshot } = await import("@/lib/seo/snapshot.ts");
const { CASE_STUDIES_COPY } = await import("@/lib/case-studies/copy.ts");

const html = (element: React.ReactElement) =>
  renderToStaticMarkup(
    <html lang="en-US">
      <body>
        <main>{element}</main>
      </body>
    </html>,
  );

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("/case-studies hub", () => {
  it("is noindex with no published case study, and lists none in production", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    state.studies = [];
    expect((await hubMeta()).robots).toEqual({ index: false, follow: true });
    const page = snapshot(html(await HubPage()));
    expect(page.headings.map((h) => h.text)).not.toContain(CASE_STUDIES_COPY.hub.listHeading);
    expect(checkInternalLinks(page, "/case-studies")).toEqual([]);
  });

  it("shows the SAMPLE card outside production, still noindex, out of JSON-LD and every rule passes", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    state.studies = [];
    expect((await hubMeta()).robots).toEqual({ index: false, follow: true });
    const markup = html(await HubPage());
    expect(markup).toContain("SAMPLE: Law Firm AI Receptionist Case Study");
    const page = {
      ...snapshot(markup),
      title: CASE_STUDIES_COPY.hub.title,
      metaDescription: CASE_STUDIES_COPY.hub.description,
    };
    expect(JSON.stringify(page.jsonLd)).not.toMatch(/sample/i);
    const entry = keywordFor("/case-studies");
    expect(checkHeadings(page, entry)).toEqual([]);
    expect(checkInternalLinks(page, "/case-studies")).toEqual([]);
    expect(auditContent({ ...page, entry })).toEqual([]);
  });

  it("is indexable once one is published and passes every SEO and content rule", async () => {
    state.studies = [summary()];
    const meta = await hubMeta();
    expect(meta.robots).toBeUndefined();
    const page = {
      ...snapshot(html(await HubPage())),
      title: CASE_STUDIES_COPY.hub.title,
      metaDescription: CASE_STUDIES_COPY.hub.description,
    };
    const entry = keywordFor("/case-studies");
    expect(entry?.pageType).toBe("case-study-hub");
    expect(checkTitle(page, entry)).toEqual([]);
    expect(checkMetaDescription(page, entry)).toEqual([]);
    expect(checkHeadings(page, entry)).toEqual([]);
    expect(checkImages(page)).toEqual([]);
    expect(checkInternalLinks(page, "/case-studies")).toEqual([]);
    expect(auditContent({ ...page, entry })).toEqual([]);
    expect(validateJsonLd(page.jsonLd, "case-study-hub")).toEqual([]);
  });

  it("stays inside 8 internal links with the most cards", async () => {
    state.studies = Array.from({ length: 9 }, (_, i) => summary({ slug: `case-${i}` }));
    const page = snapshot(html(await HubPage()));
    expect(checkInternalLinks(page, "/case-studies")).toEqual([]);
  });
});

describe("/case-studies/[slug]", () => {
  const params = Promise.resolve({ slug: "law-firm-ai-receptionist" });

  it("is a 404 for a draft or unknown slug", async () => {
    state.study = undefined;
    await expect(StudyPage({ params })).rejects.toThrow("NEXT_NOT_FOUND");
    expect(await studyMeta({ params })).toEqual({});
  });

  it("renders the template with Article JSON-LD, and links 3–8 pages", async () => {
    state.study = caseStudy({ relatedPages: ["/gohighlevel-agency"] });
    const page = snapshot(html(await StudyPage({ params })));
    expect(page.headings.map((h) => `${h.level} ${h.text}`)).toEqual([
      "1 Law Firm AI Receptionist Case Study",
      "2 The problem",
      "2 The solution",
      "2 The results",
      "2 Tech stack and timeline",
      "2 Services behind this project",
      "2 Want a system like this for your business?",
    ]);
    expect(validateJsonLd(page.jsonLd, "case-study")).toEqual([]);
    expect(checkInternalLinks(page, TEST_CASE_PATH)).toEqual([]);
    expect(checkImages(page)).toEqual([]);
    expect((await studyMeta({ params })).openGraph).toMatchObject({ type: "article" });
  });

  it("shows an approved client name and quote, and nothing otherwise", async () => {
    state.study = caseStudy();
    const hidden = html(await StudyPage({ params }));
    expect(hidden).not.toContain("<blockquote");
    expect(hidden).not.toContain("Client</dt>");

    state.study = caseStudy({ client: "Smith Law", quote: "Approved words." });
    const shown = html(await StudyPage({ params }));
    expect(shown).toContain("Approved words.");
    expect(shown).toContain("Smith Law");
  });
});
