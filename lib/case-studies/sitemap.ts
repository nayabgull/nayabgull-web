import type { SitemapEntry } from "../blog/sitemap.ts";
import { canonicalFor } from "../seo/site.ts";

import { CASE_STUDIES_PATH, caseStudyPath } from "./paths.ts";
import type { CaseStudySummary } from "./types.ts";
import { isHubIndexable } from "./view.ts";

/** Sitemap URLs: every published case study, and the hub once it is indexable. Drafts never. */
export function caseStudySitemapEntries(studies: readonly CaseStudySummary[]): SitemapEntry[] {
  if (!isHubIndexable(studies.length)) {
    return studies.map((study) => ({
      url: canonicalFor(caseStudyPath(study.slug)),
      lastModified: new Date(study.dateModified),
    }));
  }
  const newest = Math.max(...studies.map((study) => new Date(study.dateModified).getTime()));
  return [
    { url: canonicalFor(CASE_STUDIES_PATH), lastModified: new Date(newest) },
    ...studies.map((study) => ({
      url: canonicalFor(caseStudyPath(study.slug)),
      lastModified: new Date(study.dateModified),
    })),
  ];
}
