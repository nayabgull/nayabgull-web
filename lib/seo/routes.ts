import { PAGES } from "../../content/pages/index.ts";
import { THANK_YOU_PATH } from "../leads/fields.ts";

/** Pages that are built outside content/pages (own component, own content file). */
export const CONTACT_PATH = "/contact";

/** Indexable public routes: the homepage, every launch page that is not `noindex`, and /contact. */
export const INDEXABLE_ROUTES: readonly string[] = [
  "/",
  ...PAGES.filter((page) => !page.noindex).map((page) => page.path),
  CONTACT_PATH,
];

/** Public pages that carry `noindex, follow` (legal pages, /thank-you). Never in the sitemap. */
export const NOINDEX_ROUTES: readonly string[] = [
  ...PAGES.filter((page) => page.noindex).map((page) => page.path),
  THANK_YOU_PATH,
];

/**
 * Pages a visitor reaches only through a redirect, never through a link: /thank-you after the quote
 * form. The link graph does not require an incoming link or a click depth for them (approved by
 * Nayab 2026-12-02, quality-gates.md); every other noindex check still applies. Navigation must
 * never link to them.
 */
export const REDIRECT_ONLY_ROUTES: readonly string[] = [THANK_YOU_PATH];

/** Every public route. Navigation may only link to these. */
export const ALL_ROUTES: readonly string[] = [...INDEXABLE_ROUTES, ...NOINDEX_ROUTES];
