import type { CaseStudy, CaseStudySummary } from "@/lib/case-studies/types.ts";
import type { KeywordEntry } from "@/lib/seo/keywords.ts";

import { heading, lexical, paragraph } from "../cms/fixtures.ts";

/**
 * Test-only keyword entry for a test case study. Real case studies get their keyword from
 * docs/seo/keyword-map.md (Nayab approves it in a small keyword PR); tests mock lib/seo/keywords.ts.
 */
export const TEST_CASE_PATH = "/case-studies/law-firm-ai-receptionist";
export const TEST_CASE_ENTRY: KeywordEntry = {
  url: TEST_CASE_PATH,
  pageType: "case-study",
  primary: "law firm ai receptionist case study",
  secondary: [],
};

/** About 860 words of plain copy with no keyword stuffing. */
const PADDING = Array.from({ length: 60 }, () =>
  paragraph(
    "The agent answers fast and books the consult. Staff read a short summary each morning.",
  ),
);

export const GOOD_CASE_DATA = {
  _status: "published",
  title: "Law Firm AI Receptionist Case Study: Every Call Answered",
  slug: "law-firm-ai-receptionist",
  category: "ai-receptionist",
  industry: "Law firm",
  client: "",
  clientApproved: false,
  quote: "",
  quoteApproved: false,
  result: "Every after-hours caller now gets an answer, and consults land in the calendar.",
  resultApproved: true,
  results: [
    { label: "Response time", value: "under 60 seconds" },
    { label: "Missed calls", value: "none after 5 PM" },
  ],
  stack: ["Vapi", "GoHighLevel"],
  timeline: "3 weeks",
  problem: lexical(
    paragraph("Calls after 5 PM went to voicemail. Most callers never left a message."),
  ),
  solution: lexical(
    paragraph("A voice agent answers each call, asks three questions and books a consult."),
  ),
  content: lexical(
    heading("h2", "What this law firm AI receptionist case study shows"),
    ...PADDING,
  ),
  coverImage: 11,
  gallery: [12],
  relatedPages: [
    "/ai-automation-agency/ai-receptionist-for-small-business",
    "/industries/law-firm-website-design",
  ],
  author: 3,
  seo: {
    title: "Law Firm AI Receptionist Case Study | Nayab Gull",
    metaDescription:
      "Law firm AI receptionist case study: how a voice agent answered every after-hours call and booked consults. See the results, then book a free call.",
    primaryKeyword: "law firm ai receptionist case study",
  },
};

export const IMAGE = {
  url: "/media/cover.png",
  alt: "Call log dashboard",
  width: 1600,
  height: 900,
};

export const summary = (overrides: Partial<CaseStudySummary> = {}): CaseStudySummary => ({
  title: "Law Firm AI Receptionist Case Study",
  slug: "law-firm-ai-receptionist",
  category: "ai-receptionist",
  industry: "Law firm",
  result: "Every caller gets an answer.",
  results: [
    { label: "Response time", value: "under 60 seconds" },
    { label: "Missed calls", value: "none" },
    { label: "Setup", value: "3 weeks" },
  ],
  coverImage: IMAGE,
  relatedPages: ["/ai-automation-agency/ai-receptionist-for-small-business"],
  datePublished: "2026-11-20T10:00:00.000Z",
  dateModified: "2026-11-28T10:00:00.000Z",
  description: "How a law firm answered every call.",
  ...overrides,
});

export const caseStudy = (overrides: Partial<CaseStudy> = {}): CaseStudy => ({
  ...summary(),
  client: undefined,
  quote: undefined,
  timeline: "3 weeks",
  stack: ["Vapi", "GoHighLevel"],
  problem: lexical(paragraph("Calls went to voicemail.")),
  solution: lexical(paragraph("An agent answers every call.")),
  content: lexical(paragraph("More detail.")),
  gallery: [],
  author: {
    name: "Nayab Gull",
    slug: "nayab-gull",
    jobTitle: "Full-stack developer",
    bio: "Bio.",
    photo: undefined,
    profiles: [{ label: "LinkedIn", url: "https://www.linkedin.com/in/example" }],
  },
  seo: { title: "Law Firm AI Receptionist Case Study | Nayab Gull", metaDescription: "Meta." },
  ...overrides,
});
