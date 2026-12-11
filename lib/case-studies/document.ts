/**
 * The copy a case study page shows, in reading order, as one Lexical document. The publish rules
 * audit this document, so the CMS checks exactly the words, headings and links the page renders.
 */

/** Fixed H2s of the case study template. The editor's own H2s follow them, from the body. */
export const SECTION_HEADINGS = {
  problem: "The problem",
  solution: "The solution",
  results: "The results",
  stack: "Tech stack and timeline",
  related: "Services behind this project",
} as const;

export interface CaseStudyCopy {
  result: string;
  problem: unknown;
  solution: unknown;
  results: readonly { label: string; value: string }[];
  stack: readonly string[];
  timeline: string;
  content: unknown;
  /** Only an approved quote; the page never shows another one. */
  quote: string | undefined;
  related: readonly { label: string; path: string }[];
}

type Node = Record<string, unknown>;

const text = (value: string): Node => ({ type: "text", text: value, format: 0, version: 1 });
const heading = (value: string): Node => ({
  type: "heading",
  tag: "h2",
  version: 1,
  children: [text(value)],
});
const paragraph = (value: string): Node => ({
  type: "paragraph",
  version: 1,
  children: [text(value)],
});
const list = (items: readonly Node[][]): Node => ({
  type: "list",
  listType: "bullet",
  version: 1,
  children: items.map((children) => ({ type: "listitem", version: 1, children })),
});
const link = (url: string, label: string): Node => ({
  type: "link",
  version: 3,
  fields: { url, linkType: "custom", newTab: false },
  children: [text(label)],
});

/** Top-level nodes of a Lexical state, or none. */
export function rootChildren(state: unknown): Node[] {
  if (typeof state !== "object" || state === null) return [];
  const root = (state as { root?: unknown }).root;
  if (typeof root !== "object" || root === null) return [];
  const children = (root as { children?: unknown }).children;
  return Array.isArray(children)
    ? children.filter((child): child is Node => typeof child === "object" && child !== null)
    : [];
}

/** True when a rich-text field holds at least one word. */
export function hasText(state: unknown): boolean {
  const visit = (node: Node): boolean =>
    (typeof node.text === "string" && node.text.trim() !== "") ||
    (Array.isArray(node.children) &&
      node.children.some(
        (child) => typeof child === "object" && child !== null && visit(child as Node),
      ));
  return rootChildren(state).some(visit);
}

export const resultLine = (result: { label: string; value: string }): string =>
  `${result.label}: ${result.value}`;

/** The whole page body as one Lexical document (everything under the H1). */
export function caseStudyDocument(copy: CaseStudyCopy): { root: Node } {
  const stackLines = [
    ...copy.stack.map((tool) => [text(tool)]),
    ...(copy.timeline.trim() !== "" ? [[text(`Timeline: ${copy.timeline.trim()}`)]] : []),
  ];
  const children: Node[] = [
    ...(copy.result.trim() !== "" ? [paragraph(copy.result.trim())] : []),
    heading(SECTION_HEADINGS.problem),
    ...rootChildren(copy.problem),
    heading(SECTION_HEADINGS.solution),
    ...rootChildren(copy.solution),
    heading(SECTION_HEADINGS.results),
    ...(copy.results.length > 0 ? [list(copy.results.map((r) => [text(resultLine(r))]))] : []),
    heading(SECTION_HEADINGS.stack),
    ...(stackLines.length > 0 ? [list(stackLines)] : []),
    ...rootChildren(copy.content),
    ...(copy.quote ? [{ type: "quote", version: 1, children: [text(copy.quote)] }] : []),
    heading(SECTION_HEADINGS.related),
    ...(copy.related.length > 0 ? [list(copy.related.map((r) => [link(r.path, r.label)]))] : []),
  ];
  return { root: { type: "root", version: 1, children } };
}
