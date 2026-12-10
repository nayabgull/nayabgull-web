/** Slugs of the test-only documents that seed.ts creates in the throwaway e2e database. */
export const E2E = {
  post: "e2e-test-post",
  draft: "e2e-draft-post",
  category: "e2e-test-category",
  author: "e2e-test-author",
  tag: "e2e-test-tag",
  title: "E2E Test Post About Automation",
  directAnswer: "This is a test post that exists only in the e2e test database.",
  faqQuestion: "Is this post only in the test database?",
  hub: "/gohighlevel-agency",
  /** Case studies: clearly marked SAMPLE, for design work and e2e only (never production). */
  caseStudy: "sample-law-firm-ai-receptionist",
  caseStudyTitle: "SAMPLE: Law Firm AI Receptionist Case Study",
  caseStudyClient: "Sample Approved Law Group",
  caseStudyQuote: "SAMPLE quote: the client approved these exact words for the e2e test.",
  /** Published with a client name and a quote that are NOT approved: the page must hide both. */
  hiddenCaseStudy: "sample-roofing-gohighlevel-crm",
  hiddenCaseStudyTitle: "SAMPLE: Roofing GoHighLevel CRM Case Study",
  hiddenClient: "Sample Unapproved Roofing Co",
  hiddenQuote: "SAMPLE quote that was never approved and must not appear.",
  draftCaseStudy: "sample-draft-case-study",
} as const;
