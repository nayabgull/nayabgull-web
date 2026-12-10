/**
 * CMS pages (the case study hub) change between noindex and indexable without a deploy: the hub is
 * `noindex, follow` until the first case study is published. scripts/lhci.ts fetches each one before
 * Lighthouse runs and passes the indexable ones to lighthouserc.cjs in this variable; every other
 * CMS route runs in the noindex pass, where only "is-crawlable" is skipped (approved by Nayab
 * 2026-12-02, quality-gates.md).
 */
export const INDEXABLE_CMS_ROUTES_ENV = "LIGHTHOUSE_INDEXABLE_CMS_ROUTES";

const ROBOTS_META = /<meta\b[^>]*\bname=["']robots["'][^>]*>/gi;
const CONTENT = /\bcontent=["']([^"']*)["']/i;

/** True when the response asks search engines not to index the page (meta robots or X-Robots-Tag). */
export function isNoindex(html: string, robotsHeader: string | null = null): boolean {
  if (robotsHeader !== null && /\bnoindex\b/i.test(robotsHeader)) return true;
  for (const tag of html.match(ROBOTS_META) ?? []) {
    const content = CONTENT.exec(tag)?.[1] ?? "";
    if (/\bnoindex\b/i.test(content)) return true;
  }
  return false;
}

/** The env value lighthouserc.cjs reads: the CMS routes that are indexable right now. */
export function indexableCmsRoutes(pages: readonly { route: string; noindex: boolean }[]): string {
  return pages
    .filter((page) => !page.noindex)
    .map((page) => page.route)
    .join(",");
}
