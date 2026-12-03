import {
  ALL_ROUTES,
  INDEXABLE_ROUTES,
  NOINDEX_ROUTES,
  REDIRECT_ONLY_ROUTES,
} from "../lib/seo/routes.ts";

/**
 * Indexable public routes: every on-page SEO and content audit visits these (plus every URL from
 * /sitemap.xml). The list comes from lib/seo/routes.ts, so a new page joins as soon as it is
 * registered.
 */
export const ROUTES: readonly string[] = INDEXABLE_ROUTES;

/** Legal pages and /thank-you: `noindex, follow`, never in the sitemap. `audit:seo` checks exactly that. */
export { NOINDEX_ROUTES };

/** Reached only by a redirect (/thank-you): no incoming link or click depth is required. */
export { REDIRECT_ONLY_ROUTES };

/** Every public route. The browser tests (a11y, responsive) visit all of them. */
export { ALL_ROUTES };

/**
 * Pages whose content comes from the CMS but that always answer 200: the case study hub (noindex
 * until the first case study is published). The browser tests (a11y, responsive layout) visit them;
 * they have no visual baseline, because their content changes without a deploy.
 */
export const CMS_ROUTES: readonly string[] = ["/case-studies"];
