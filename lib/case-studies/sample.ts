import type { CaseStudySummary } from "./types.ts";

/**
 * Design review only. Outside production (local and Vercel previews), an empty case study slot shows
 * one SAMPLE card so the layout can be checked before Nayab publishes real case studies. It lives
 * only in this file: never in the database, the seed for production or committed page content.
 * Production (VERCEL_ENV=production) shows published, approved case studies only.
 */

export type EnvSource = Readonly<Record<string, string | undefined>>;

/** True on the production deployment. Previews and local builds are not production. */
export const isProductionDeploy = (env: EnvSource = process.env): boolean =>
  env.VERCEL_ENV === "production";

export const SAMPLE_CASE_STUDY: CaseStudySummary = {
  sample: true,
  title: "SAMPLE: Law Firm AI Receptionist Case Study",
  slug: "sample-preview-card",
  category: "ai-receptionist",
  industry: "Law firm",
  result: "Sample result for design review.",
  results: [
    { label: "Response time", value: "Sample value" },
    { label: "Booked calls", value: "Sample value" },
  ],
  coverImage: undefined,
  relatedPages: [],
  datePublished: "",
  dateModified: "",
  description: "Sample card for design review. It never shows on the live site.",
};

/**
 * The case studies a slot shows. Real ones always win; an empty slot gets the SAMPLE card outside
 * production and stays empty in production.
 */
export function withPreviewSample(
  studies: readonly CaseStudySummary[],
  env: EnvSource = process.env,
): readonly CaseStudySummary[] {
  if (studies.length > 0 || isProductionDeploy(env)) return studies;
  return [SAMPLE_CASE_STUDY];
}
