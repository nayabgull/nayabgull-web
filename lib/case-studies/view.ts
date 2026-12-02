import { keywordFor } from "../seo/keywords.ts";

import type { CaseStudyCategory } from "./categories.ts";
import { CASE_STUDIES_PATH } from "./paths.ts";
import type { CaseStudyResult, CaseStudySummary } from "./types.ts";

/** Most cards one grid shows, so a section stays inside the 3–8 internal-link budget (seo.md §4). */
export const MAX_GRID_CARDS = 3;

export interface CaseStudyFilter {
  /** Case studies in any of these categories. */
  categories?: readonly CaseStudyCategory[];
  /** Case studies that list this page as one they prove. */
  relatedPage?: string;
}

/**
 * Published case studies that match the filter: in one of the categories OR proving the page. No
 * filter means every case study. Newest first, as the source sorts them.
 */
export function filterCaseStudies(
  studies: readonly CaseStudySummary[],
  filter: CaseStudyFilter = {},
  limit: number = MAX_GRID_CARDS,
): CaseStudySummary[] {
  const categories = filter.categories ?? [];
  const noFilter = categories.length === 0 && filter.relatedPage === undefined;
  return studies
    .filter(
      (study) =>
        noFilter ||
        categories.includes(study.category) ||
        (filter.relatedPage !== undefined && study.relatedPages.includes(filter.relatedPage)),
    )
    .slice(0, limit);
}

/** The results a card shows: the first two the editor entered. */
export const topResults = (study: CaseStudySummary, count = 2): CaseStudyResult[] =>
  study.results.slice(0, count);

/**
 * The hub is indexable once at least one case study is published and its keyword is registered.
 * Until then it is `noindex, follow`, out of the sitemap and out of the menu.
 */
export function isHubIndexable(publishedCount: number): boolean {
  return publishedCount > 0 && keywordFor(CASE_STUDIES_PATH) !== undefined;
}

/**
 * Most cards the hub lists. With the breadcrumb and the two service links in its copy, the hub then
 * links to at most 8 internal pages (seo.md §4).
 */
export const HUB_MAX_CARDS = 5;
