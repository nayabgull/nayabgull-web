/**
 * Two SAMPLE case studies and one draft for the throwaway e2e / local design database. Called by
 * seed.ts, which refuses any database that is not a local test database, so these documents can
 * never reach Neon or the committed page content.
 *
 * Both samples are created as drafts through the Local API and marked published with SQL: their
 * keywords are not (and must never be) in docs/seo/keyword-map.md, so the publish hook would block
 * them. The hook itself is covered by tests/unit/cms/enforce-case-study-rules.test.ts.
 */
import { sql } from "@payloadcms/db-postgres";
import type { Payload } from "payload";
import sharp from "sharp";

import type { CaseStudy } from "@/payload-types.ts";

import { E2E } from "./fixtures.ts";

const text = (value: string) => ({
  type: "text",
  text: value,
  format: 0,
  detail: 0,
  mode: "normal",
  style: "",
  version: 1,
});
const element = { format: "", indent: 0, version: 1, direction: "ltr" as const };
const paragraph = (value: string) => ({
  ...element,
  type: "paragraph",
  textFormat: 0,
  children: [text(value)],
});
const heading = (value: string) => ({
  ...element,
  type: "heading",
  tag: "h2",
  children: [text(value)],
});
const rich = (...children: unknown[]) =>
  ({ root: { ...element, type: "root", children } }) as unknown as CaseStudy["problem"];

/** A 1600×900 cover that says SAMPLE, so nobody mistakes it for real work. */
async function sampleImage(payload: Payload, label: string, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900">
    <rect width="1600" height="900" fill="${color}"/>
    <text x="800" y="420" font-size="140" font-family="sans-serif" font-weight="700" fill="#ffffff" text-anchor="middle">SAMPLE</text>
    <text x="800" y="540" font-size="56" font-family="sans-serif" fill="#ffffff" text-anchor="middle">${label}</text>
  </svg>`;
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return payload.create({
    collection: "media",
    data: { alt: `SAMPLE cover for the ${label} test case study` },
    file: {
      data: png,
      mimetype: "image/png",
      name: `sample-${label.toLowerCase().replace(/\W+/g, "-")}.png`,
      size: png.length,
    },
  });
}

export async function seedCaseStudies(payload: Payload, authorId: number): Promise<void> {
  const lawCover = await sampleImage(payload, "Law firm AI receptionist", "#0e7490");
  const roofCover = await sampleImage(payload, "Roofing GoHighLevel CRM", "#3f6212");

  const base = {
    author: authorId,
    result:
      "SAMPLE result: every new caller got an answer, and booked consults went into the calendar without staff help.",
    resultApproved: true,
    stack: ["Vapi", "GoHighLevel", "Next.js"],
    timeline: "3 weeks",
    content: rich(
      heading("SAMPLE lessons from this project"),
      paragraph(
        "SAMPLE body copy. This text exists only in the local test database for design work.",
      ),
      paragraph("SAMPLE body copy. Replace it in the admin with the real story of a real project."),
    ),
  };

  await payload.create({
    collection: "case-studies",
    draft: true,
    data: {
      ...base,
      title: E2E.caseStudyTitle,
      slug: E2E.caseStudy,
      category: "ai-receptionist",
      industry: "Law firm",
      client: E2E.caseStudyClient,
      clientApproved: true,
      quote: E2E.caseStudyQuote,
      quoteApproved: true,
      problem: rich(
        paragraph(
          "SAMPLE problem: calls after 5 PM went to voicemail, and most callers never left a message.",
        ),
        paragraph(
          "SAMPLE problem: the front desk spent the first hour of each day calling people back.",
        ),
      ),
      solution: rich(
        paragraph(
          "SAMPLE solution: an AI receptionist answers every call, asks three intake questions and books a consult.",
        ),
        paragraph(
          "SAMPLE solution: each call summary lands in the CRM, and urgent cases text the attorney.",
        ),
      ),
      results: [
        { label: "Response time", value: "under 60 seconds" },
        { label: "After-hours calls answered", value: "SAMPLE 100%" },
        { label: "Setup time", value: "3 weeks" },
      ],
      coverImage: lawCover.id,
      gallery: [roofCover.id],
      relatedPages: [
        "/ai-automation-agency/ai-receptionist-for-small-business",
        "/industries/law-firm-website-design",
      ],
      seo: {
        title: "SAMPLE Law Firm AI Receptionist Case Study | Nayab Gull",
        metaDescription:
          "SAMPLE case study for local design work and e2e tests only. It shows the case study template with an approved client name, quote and results.",
        primaryKeyword: "sample law firm ai receptionist case study",
      },
    },
  });
  await payload.create({
    collection: "case-studies",
    draft: true,
    data: {
      ...base,
      title: E2E.hiddenCaseStudyTitle,
      slug: E2E.hiddenCaseStudy,
      category: "gohighlevel",
      industry: "Roofing",
      client: E2E.hiddenClient,
      clientApproved: false,
      quote: E2E.hiddenQuote,
      quoteApproved: false,
      problem: rich(
        paragraph(
          "SAMPLE problem: storm leads sat in an inbox for a day before anyone called back.",
        ),
      ),
      solution: rich(
        paragraph(
          "SAMPLE solution: a GoHighLevel pipeline texts each lead in a minute and books an inspection.",
        ),
      ),
      results: [
        { label: "First reply", value: "SAMPLE 1 minute" },
        { label: "Inspections booked", value: "SAMPLE +40%" },
      ],
      coverImage: roofCover.id,
      relatedPages: ["/gohighlevel-agency/workflows-automation"],
      seo: {
        title: "SAMPLE Roofing GoHighLevel CRM Case Study | Nayab Gull",
        metaDescription:
          "SAMPLE case study for local design work and e2e tests only. Its client name and quote are not approved, so the page must never show them.",
        primaryKeyword: "sample roofing gohighlevel crm case study",
      },
    },
  });
  await payload.create({
    collection: "case-studies",
    draft: true,
    data: {
      ...base,
      title: "SAMPLE: Draft Case Study",
      slug: E2E.draftCaseStudy,
      category: "ai-agents",
      industry: "Dental",
      problem: rich(paragraph("SAMPLE draft.")),
      solution: rich(paragraph("SAMPLE draft.")),
      coverImage: lawCover.id,
    },
  });

  await payload.db.drizzle.execute(sql`
    UPDATE "case_studies" SET "_status" = 'published',
      "date_published" = '2026-11-20T10:00:00Z', "date_modified" = '2026-11-28T10:00:00Z'
    WHERE "slug" IN (${E2E.caseStudy}, ${E2E.hiddenCaseStudy})`);
}
