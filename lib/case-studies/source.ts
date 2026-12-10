import type { BasePayload, Where } from "payload";

import { toCaseStudy, toCaseStudySummary } from "./normalize.ts";
import type { CaseStudy, CaseStudySummary } from "./types.ts";

/** The part of the Payload Local API the case study pages read with. Tests pass a fake. */
export type CaseStudyClient = Pick<BasePayload, "find">;

const PUBLISHED: Where = { _status: { equals: "published" } };

/** Every published case study, newest first, without the long copy. Drafts are never returned. */
export async function findPublishedCaseStudies(
  client: CaseStudyClient,
): Promise<CaseStudySummary[]> {
  const result = await client.find({
    collection: "case-studies",
    where: PUBLISHED,
    sort: "-datePublished",
    depth: 1,
    pagination: false,
    draft: false,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      category: true,
      industry: true,
      result: true,
      results: true,
      coverImage: true,
      relatedPages: true,
      datePublished: true,
      dateModified: true,
      createdAt: true,
      updatedAt: true,
      seo: true,
    },
  });
  return result.docs.flatMap((doc) => {
    const summary = toCaseStudySummary(doc);
    return summary ? [summary] : [];
  });
}

/** One published case study with everything its page shows. */
export async function findPublishedCaseStudy(
  client: CaseStudyClient,
  slug: string,
): Promise<CaseStudy | undefined> {
  const result = await client.find({
    collection: "case-studies",
    where: { and: [PUBLISHED, { slug: { equals: slug } }] },
    depth: 2,
    limit: 1,
    draft: false,
    overrideAccess: false,
  });
  const doc = result.docs[0];
  return doc ? toCaseStudy(doc) : undefined;
}
