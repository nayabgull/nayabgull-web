import type { BlogAuthor, BlogImage } from "../blog/types.ts";

import type { CaseStudyCategory } from "./categories.ts";

/** What the case study pages and cards render. Built from Payload documents by normalize.ts. */

export interface CaseStudyResult {
  label: string;
  value: string;
}

/** A case study on a card: no body, so list queries stay small. */
export interface CaseStudySummary {
  /** Only the design-review SAMPLE card (sample.ts): it has no page and never shows in production. */
  sample?: boolean;
  title: string;
  slug: string;
  category: CaseStudyCategory;
  industry: string;
  /** The main result in one or two sentences. */
  result: string;
  results: CaseStudyResult[];
  coverImage: BlogImage | undefined;
  relatedPages: string[];
  /** ISO 8601. */
  datePublished: string;
  dateModified: string;
  /** For llms.txt and the hub. */
  description: string;
}

export interface CaseStudy extends CaseStudySummary {
  /** Only a client who approved being named; otherwise undefined. */
  client: string | undefined;
  /** Only an approved quote; otherwise undefined. */
  quote: string | undefined;
  timeline: string;
  stack: string[];
  problem: unknown;
  solution: unknown;
  content: unknown;
  gallery: BlogImage[];
  author: BlogAuthor | undefined;
  seo: { title: string; metaDescription: string };
}
