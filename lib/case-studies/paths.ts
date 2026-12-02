/** Case study URLs. Every case study link on the site is built here. */
export const CASE_STUDIES_PATH = "/case-studies";

/** Cache tag for every case study query. Publishing, unpublishing or deleting revalidates it. */
export const CASE_STUDIES_CACHE_TAG = "case-studies";

export const caseStudyPath = (slug: string): string => `${CASE_STUDIES_PATH}/${slug}`;

/** The 1200×630 Open Graph image of a case study (or of the hub, slug "index"). Crawlable, not under /api. */
export const caseStudyImagePath = (slug: string): string => `/og/case-studies/${slug}`;
