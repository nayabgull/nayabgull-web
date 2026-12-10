import { PAGES } from "../../content/pages/index.ts";
import { keywordFor } from "../seo/keywords.ts";

/** A case study links to at least one and at most this many service pages it proves. */
export const MAX_RELATED_PAGES = 4;

export interface RelatedPageOption {
  label: string;
  value: string;
}

const PROVABLE_TYPES = new Set(["hub", "service", "industry", "package"]);

/**
 * Pages a case study can prove: live hub, service, industry and package pages. Plain text paths in
 * the CMS, not a select, so a new service page joins without a database migration (like a post's hub).
 */
export const RELATED_PAGE_OPTIONS: readonly RelatedPageOption[] = PAGES.filter(
  (page) => !page.noindex && PROVABLE_TYPES.has(keywordFor(page.path)?.pageType ?? ""),
).map((page) => ({ label: page.name, value: page.path }));

export const relatedPageLabel = (path: string): string | undefined =>
  RELATED_PAGE_OPTIONS.find((option) => option.value === path)?.label;

export const isRelatedPage = (path: string): boolean =>
  RELATED_PAGE_OPTIONS.some((option) => option.value === path);

/** Field validation for `relatedPages`. Empty passes here; the publish rules require one. */
export function validateRelatedPages(value: unknown): string | true {
  if (value === null || value === undefined) return true;
  const paths = Array.isArray(value) ? value : [value];
  const unknown = paths.filter((path) => typeof path !== "string" || !isRelatedPage(path.trim()));
  if (unknown.length === 0) return true;
  return `Not a service page on the site: ${unknown.map(String).join(", ")}. Use one of: ${RELATED_PAGE_OPTIONS.map((option) => option.value).join(", ")}`;
}
