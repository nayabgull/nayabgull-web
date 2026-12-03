import type { PostSummary } from "../blog/types.ts";
import { CASE_STUDIES_PATH, caseStudyPath } from "../case-studies/paths.ts";
import type { CaseStudySummary } from "../case-studies/types.ts";

import { canonicalFor } from "./site.ts";

export interface LlmsPage {
  name: string;
  path: string;
  description: string;
}

const line = (name: string, path: string, description: string): string =>
  `- [${name}](${canonicalFor(path)}): ${description.replace(/\s+/g, " ").trim()}`;

/**
 * /llms.txt (llmstxt.org format): the key pages with a one-line description each, then the
 * published blog posts and case studies (seo.md §7). Drafts never reach it: the caller passes
 * published documents only.
 */
export function buildLlmsTxt(input: {
  title: string;
  summary: string;
  pages: readonly LlmsPage[];
  posts: readonly PostSummary[];
  /** Published case studies only; with none, the section and the hub line are left out. */
  caseStudies?: readonly CaseStudySummary[];
}): string {
  const sections = [
    `# ${input.title}`,
    `> ${input.summary}`,
    ["## Pages", ...input.pages.map((page) => line(page.name, page.path, page.description))].join(
      "\n",
    ),
  ];
  if (input.posts.length > 0) {
    sections.push(
      [
        "## Blog",
        ...input.posts.map((post) => line(post.title, `/blog/${post.slug}`, post.excerpt)),
      ].join("\n"),
    );
  }
  const caseStudies = input.caseStudies ?? [];
  if (caseStudies.length > 0) {
    sections.push(
      [
        "## Case studies",
        line("Case studies", CASE_STUDIES_PATH, "Real projects with results the client approved."),
        ...caseStudies.map((study) =>
          line(study.title, caseStudyPath(study.slug), study.description),
        ),
      ].join("\n"),
    );
  }
  return `${sections.join("\n\n")}\n`;
}
