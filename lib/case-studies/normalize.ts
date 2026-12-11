import type { CaseStudy as CaseStudyDoc } from "../../payload-types.ts";
import { toAuthor, toImage } from "../blog/normalize.ts";
import type { BlogImage } from "../blog/types.ts";

import { isCaseStudyCategory } from "./categories.ts";
import type { CaseStudyCopy } from "./document.ts";
import { relatedPageLabel } from "./related.ts";
import type { CaseStudy, CaseStudyResult, CaseStudySummary } from "./types.ts";

type Doc = Readonly<Record<string, unknown>>;

const isDoc = (value: unknown): value is Doc => typeof value === "object" && value !== null;
const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
const strings = (value: unknown): string[] =>
  (Array.isArray(value) ? value : []).map(text).filter((item) => item !== "");

/** Results with both a label and a value, in the editor's order. */
export function resultsOf(value: unknown): CaseStudyResult[] {
  return (Array.isArray(value) ? value : []).flatMap((row) => {
    if (!isDoc(row)) return [];
    const label = text(row.label);
    const resultValue = text(row.value);
    return label !== "" && resultValue !== "" ? [{ label, value: resultValue }] : [];
  });
}

/** The client's name only when the client approved it (content.md §6). */
export const approvedClient = (doc: Doc): string | undefined =>
  doc.clientApproved === true && text(doc.client) !== "" ? text(doc.client) : undefined;

/** The quote only when the client approved it (content.md §6). */
export const approvedQuote = (doc: Doc): string | undefined =>
  doc.quoteApproved === true && text(doc.quote) !== "" ? text(doc.quote) : undefined;

/** The copy a document's page would show (untyped: the publish hook reads partial documents). */
export function caseStudyCopyFrom(doc: Doc): CaseStudyCopy {
  return {
    result: text(doc.result),
    problem: doc.problem,
    solution: doc.solution,
    results: resultsOf(doc.results),
    stack: strings(doc.stack),
    timeline: text(doc.timeline),
    content: doc.content,
    quote: approvedQuote(doc),
    related: strings(doc.relatedPages).map((path) => ({
      path,
      label: relatedPageLabel(path) ?? path,
    })),
  };
}

const images = (value: CaseStudyDoc["gallery"]): BlogImage[] =>
  (value ?? []).flatMap((media) => {
    const image = toImage(media);
    return image ? [image] : [];
  });

/** The case study fields a list query selects (no long copy). */
export type SummarySource = Pick<
  CaseStudyDoc,
  | "title"
  | "slug"
  | "category"
  | "industry"
  | "result"
  | "results"
  | "coverImage"
  | "relatedPages"
  | "datePublished"
  | "dateModified"
  | "createdAt"
  | "updatedAt"
  | "seo"
>;

/** The card fields of a published case study. Dates fall back to Payload's own timestamps. */
export function toCaseStudySummary(doc: SummarySource): CaseStudySummary | undefined {
  if (!isCaseStudyCategory(doc.category)) return undefined;
  return {
    title: doc.title,
    slug: doc.slug,
    category: doc.category,
    industry: text(doc.industry),
    result: text(doc.result),
    results: resultsOf(doc.results),
    coverImage: toImage(doc.coverImage),
    relatedPages: strings(doc.relatedPages),
    datePublished: doc.datePublished ?? doc.createdAt,
    dateModified: doc.dateModified ?? doc.updatedAt,
    description: text(doc.seo?.metaDescription) || text(doc.result),
  };
}

export function toCaseStudy(doc: CaseStudyDoc): CaseStudy | undefined {
  const summary = toCaseStudySummary(doc);
  if (!summary) return undefined;
  const raw = doc as unknown as Doc;
  return {
    ...summary,
    client: approvedClient(raw),
    quote: approvedQuote(raw),
    timeline: text(doc.timeline),
    stack: strings(doc.stack),
    problem: doc.problem,
    solution: doc.solution,
    content: doc.content,
    gallery: images(doc.gallery),
    author: toAuthor(doc.author),
    seo: { title: doc.seo?.title ?? "", metaDescription: doc.seo?.metaDescription ?? "" },
  };
}
