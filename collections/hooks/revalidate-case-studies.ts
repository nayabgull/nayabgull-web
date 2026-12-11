import { revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from "payload";

import { postChangeIsPublic } from "@/lib/blog/revalidate.ts";
import { CASE_STUDIES_CACHE_TAG } from "@/lib/case-studies/paths.ts";

type Doc = Record<string, unknown>;

/**
 * On-demand revalidation of every case study query (pages, cards, header link, sitemap, llms.txt).
 * Outside a Next.js request (a migration or a script) there is no cache to clear.
 */
export function revalidateCaseStudies(): void {
  try {
    revalidateTag(CASE_STUDIES_CACHE_TAG, { expire: 0 });
  } catch {
    // Not inside Next.js (CLI, seed script): nothing is cached, so there is nothing to clear.
  }
}

/** Only a publish or an unpublish changes the site; draft saves change nothing public. */
export const revalidateCaseStudyAfterChange: CollectionAfterChangeHook = ({ doc, previousDoc }) => {
  if (postChangeIsPublic(doc as Doc, previousDoc as Doc)) revalidateCaseStudies();
  return doc as Doc;
};

export const revalidateCaseStudiesAfterDelete: CollectionAfterDeleteHook = ({ doc }) => {
  revalidateCaseStudies();
  return doc as Doc;
};
