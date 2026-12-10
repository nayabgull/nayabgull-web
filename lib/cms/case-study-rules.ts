import { isCaseStudyCategory } from "../case-studies/categories.ts";
import { hasText } from "../case-studies/document.ts";
import { CASE_STUDIES_PATH } from "../case-studies/paths.ts";
import { isRelatedPage, MAX_RELATED_PAGES } from "../case-studies/related.ts";
import { extractLexical } from "../content/lexical.ts";
import { words } from "../content/readability.ts";
import type { Issue } from "../seo/issue.ts";
import { ALL_ROUTES } from "../seo/routes.ts";
import { sitePath, SITE_URL } from "../seo/site.ts";

import { validateAlt } from "./alt.ts";
import { MAX_INTERNAL_LINKS, MIN_INTERNAL_LINKS } from "./post-rules.ts";

/** seo.md §10: a case study has at least 800 words of its own copy. */
export const CASE_STUDY_MIN_WORDS = 800;

/** What the case study rules need, with relationships already read (the hook loads media). */
export interface CaseStudyRuleInput {
  path: string;
  category: unknown;
  industry: string;
  client: string;
  clientApproved: boolean;
  quote: string;
  quoteApproved: boolean;
  result: string;
  results: readonly { label: string; value: string }[];
  problem: unknown;
  solution: unknown;
  content: unknown;
  stack: readonly string[];
  hasAuthor: boolean;
  datePublished: string;
  dateModified: string;
  /** Alt text of the cover image; `null` when no image is set. */
  coverImageAlt: string | null;
  galleryAlts: readonly (string | undefined)[];
  bodyImageAlts: readonly (string | undefined)[];
  relatedPages: readonly string[];
}

/**
 * Internal links the case study template always renders inside <main>: the breadcrumbs (Home, Case
 * studies), the author's bio (the About page, content.md §6) and the related service pages. CI
 * counts them together with the body links.
 */
export const AUTHOR_BIO_PATH = "/about";

export function caseStudyTemplateLinks(relatedPages: readonly string[]): string[] {
  return ["/", CASE_STUDIES_PATH, AUTHOR_BIO_PATH, ...relatedPages];
}

const isInternal = (href: string): boolean =>
  (href.startsWith("/") && !href.startsWith("//")) || href.startsWith(SITE_URL);

function isKnownTarget(path: string): boolean {
  if (/^\/(admin|api)(\/|$)/.test(path)) return false;
  return (
    ALL_ROUTES.includes(path) ||
    path === CASE_STUDIES_PATH ||
    path.startsWith(`${CASE_STUDIES_PATH}/`) ||
    path === "/blog" ||
    path.startsWith("/blog/")
  );
}

function checkFields(input: CaseStudyRuleInput): Issue[] {
  const issues: Issue[] = [];
  if (!isCaseStudyCategory(input.category)) {
    issues.push({ rule: "category", message: "Choose a category." });
  }
  if (input.industry.trim() === "") {
    issues.push({ rule: "industry", message: "Write the client's industry." });
  }
  if (!input.hasAuthor) issues.push({ rule: "author", message: "Choose the author." });
  if (input.datePublished === "" || input.dateModified === "") {
    issues.push({ rule: "date-published", message: "Set the published and modified dates." });
  }
  if (input.client.trim() !== "" && !input.clientApproved) {
    issues.push({
      rule: "client-approved",
      message:
        "A client name is filled in but not approved. Tick “Client approved” once the client agrees, or clear the name.",
    });
  }
  if (input.quote.trim() !== "" && !input.quoteApproved) {
    issues.push({
      rule: "quote-approved",
      message:
        "A quote is filled in but not approved. Tick “Quote approved” once the client agrees, or clear the quote.",
    });
  }
  return issues;
}

/** seo.md §10: problem, solution, stack and a measurable result. */
function checkChecklist(input: CaseStudyRuleInput): Issue[] {
  const issues: Issue[] = [];
  if (!hasText(input.problem)) issues.push({ rule: "problem", message: "Describe the problem." });
  if (!hasText(input.solution)) {
    issues.push({ rule: "solution", message: "Describe the solution." });
  }
  if (input.stack.filter((tool) => tool.trim() !== "").length === 0) {
    issues.push({ rule: "stack", message: "Add at least one tool to the stack." });
  }
  if (input.result.trim() === "") {
    issues.push({ rule: "result", message: "Write the main measurable result." });
  }
  const complete = input.results.filter((r) => r.label.trim() !== "" && r.value.trim() !== "");
  if (complete.length === 0) {
    issues.push({
      rule: "results",
      message:
        'Add at least one measured result (label and value, e.g. "Response time" / "under 60 seconds").',
    });
  }
  const copy = [
    input.result,
    ...input.results.map((r) => `${r.label} ${r.value}`),
    ...[input.problem, input.solution, input.content].flatMap((state) => {
      const extracted = extractLexical(state);
      return [...extracted.headings.map((h) => h.text), ...extracted.paragraphs];
    }),
  ].join(" ");
  const count = words(copy).length;
  if (count < CASE_STUDY_MIN_WORDS) {
    issues.push({
      rule: "case-study-words",
      message: `The case study has ${count} words in problem, solution, results and body (min ${CASE_STUDY_MIN_WORDS}).`,
    });
  }
  return issues;
}

function checkImages(input: CaseStudyRuleInput): Issue[] {
  const issues: Issue[] = [];
  if (input.coverImageAlt === null) {
    issues.push({ rule: "cover-image", message: "Add a cover image." });
  } else {
    const alt = validateAlt(input.coverImageAlt);
    if (alt !== true) issues.push({ rule: "cover-image", message: `Cover image: ${alt}` });
  }
  input.galleryAlts.forEach((value, index) => {
    const alt = validateAlt(value);
    if (alt !== true)
      issues.push({ rule: "gallery-alt", message: `Gallery image ${index + 1}: ${alt}` });
  });
  input.bodyImageAlts.forEach((value, index) => {
    const alt = validateAlt(value);
    if (alt !== true)
      issues.push({ rule: "image-alt", message: `Image ${index + 1} in the body: ${alt}` });
  });
  return issues;
}

function checkLinks(input: CaseStudyRuleInput): Issue[] {
  const issues: Issue[] = [];
  const related = input.relatedPages.map((path) => path.trim()).filter((path) => path !== "");
  if (related.length === 0 || related.length > MAX_RELATED_PAGES) {
    issues.push({
      rule: "related-pages",
      message: `Choose 1–${MAX_RELATED_PAGES} service pages this case study proves (found ${related.length}).`,
    });
  }
  for (const path of related.filter((p) => !isRelatedPage(p))) {
    issues.push({ rule: "related-pages", message: `${path} is not a service page on the site.` });
  }
  const bodyLinks = [input.problem, input.solution, input.content].flatMap((state) =>
    extractLexical(state).links.map((l) => l.href),
  );
  const internal = bodyLinks.filter(isInternal).map(sitePath);
  for (const path of internal.filter((p) => !isKnownTarget(p))) {
    issues.push({
      rule: "internal-link-target",
      message: `Link to ${path} does not match a page on the site. Use the exact path, for example /gohighlevel-agency.`,
    });
  }
  const targets = new Set(
    [...caseStudyTemplateLinks(related), ...internal].filter((path) => path !== input.path),
  );
  if (targets.size < MIN_INTERNAL_LINKS || targets.size > MAX_INTERNAL_LINKS) {
    issues.push({
      rule: "internal-links",
      message: `The case study links to ${targets.size} internal pages (${MIN_INTERNAL_LINKS}–${MAX_INTERNAL_LINKS}). The template already links Home, Case studies, About and the related service pages; adjust the links in the body.`,
    });
  }
  return issues;
}

/**
 * Case-study-only publish rules, on top of the shared ones in publish-rules.ts (which include the
 * approved result): category, industry, author, dates, approved client name and quote, the seo.md
 * §10 checklist (800+ words, problem, solution, stack, measurable result), image alt text and links.
 */
export function checkCaseStudyRules(input: CaseStudyRuleInput): Issue[] {
  return [
    ...checkFields(input),
    ...checkChecklist(input),
    ...checkImages(input),
    ...checkLinks(input),
  ];
}
