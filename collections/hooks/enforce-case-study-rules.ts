import { ValidationError } from "payload";
import type { CollectionBeforeChangeHook, PayloadRequest } from "payload";

import { caseStudyDocument } from "@/lib/case-studies/document.ts";
import { caseStudyCopyFrom } from "@/lib/case-studies/normalize.ts";
import { isPublishing, toCandidate } from "@/lib/cms/candidate.ts";
import { checkCaseStudyRules } from "@/lib/cms/case-study-rules.ts";
import type { PostRelationLoader } from "@/lib/cms/post-relations.ts";
import { relationId, resolvePostRelations } from "@/lib/cms/post-relations.ts";
import { checkPublishRules, fieldForRule, pathFor } from "@/lib/cms/publish-rules.ts";
import { canonicalFor } from "@/lib/seo/site.ts";

import { payloadLoader } from "./enforce-post-rules.ts";

type Doc = Record<string, unknown>;

const asDoc = (value: unknown): Doc =>
  typeof value === "object" && value !== null ? (value as Doc) : {};
const text = (value: unknown): string => (typeof value === "string" ? value : "");

/**
 * Case studies: drafts always save. Publishing fills in the dates, then runs the shared SEO and
 * content rules on the copy the page renders, plus the case study rules (lib/cms/case-study-rules.ts).
 * Any failure blocks the publish and shows the editor every error on its field.
 */
export function enforceCaseStudyRules(
  loaderFor: (req: PayloadRequest) => PostRelationLoader,
  now: () => Date = () => new Date(),
): CollectionBeforeChangeHook {
  return async ({ data, originalDoc, req }) => {
    const incoming = asDoc(data);
    const merged: Doc = { ...asDoc(originalDoc), ...incoming };
    const candidate = toCandidate("case-studies", merged);
    const path = pathFor(candidate);

    if (candidate.slug !== "") {
      const seo = { ...asDoc(merged.seo), canonical: canonicalFor(path) };
      incoming.seo = seo;
      merged.seo = seo;
    }
    if (!isPublishing(merged)) return incoming;

    const stamp = now().toISOString();
    if (!text(merged.datePublished)) incoming.datePublished = stamp;
    incoming.dateModified = stamp;

    const loader = loaderFor(req);
    // FAQ text and image alt text live in other documents while the editor works.
    const [problem, solution, body, cover] = await Promise.all([
      resolvePostRelations({ content: merged.problem }, loader),
      resolvePostRelations({ content: merged.solution }, loader),
      resolvePostRelations({ content: merged.content }, loader),
      resolvePostRelations({ heroImage: merged.coverImage }, loader),
    ]);
    const galleryIds = (Array.isArray(merged.gallery) ? merged.gallery : [])
      .map(relationId)
      .filter((id) => id !== undefined);
    const galleryAlts: ReadonlyMap<string, string | undefined> =
      galleryIds.length > 0 ? await loader.mediaAlts(galleryIds) : new Map();

    const resolved: Doc = {
      ...merged,
      ...incoming,
      problem: problem.content,
      solution: solution.content,
      content: body.content,
    };
    const copy = caseStudyCopyFrom(resolved);
    const caseStudyIssues = checkCaseStudyRules({
      path,
      category: merged.category,
      industry: text(merged.industry),
      client: text(merged.client),
      clientApproved: merged.clientApproved === true,
      quote: text(merged.quote),
      quoteApproved: merged.quoteApproved === true,
      result: copy.result,
      results: copy.results,
      problem: copy.problem,
      solution: copy.solution,
      content: copy.content,
      stack: copy.stack,
      hasAuthor: relationId(merged.author) !== undefined,
      datePublished: text(resolved.datePublished),
      dateModified: text(resolved.dateModified),
      coverImageAlt: cover.heroImageAlt,
      galleryAlts: galleryIds.map((id) => galleryAlts.get(String(id))),
      bodyImageAlts: [...problem.bodyImageAlts, ...solution.bodyImageAlts, ...body.bodyImageAlts],
      relatedPages: copy.related.map((related) => related.path),
    }).map((issue) => ({ ...issue, field: fieldForRule(issue.rule) }));

    const issues = [
      ...checkPublishRules({ ...candidate, content: caseStudyDocument(copy) }),
      ...caseStudyIssues,
    ];
    if (issues.length > 0) {
      throw new ValidationError({
        collection: "case-studies",
        errors: issues.map((issue) => ({
          message: `[${issue.rule}] ${issue.message}`,
          path: issue.field,
        })),
      });
    }
    return incoming;
  };
}

export const enforceCaseStudyPublishRules = enforceCaseStudyRules(payloadLoader);
