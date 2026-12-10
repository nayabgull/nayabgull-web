import type { Metadata } from "next";

import { pageMetadata } from "../seo/metadata.ts";

import { CASE_STUDIES_COPY } from "./copy.ts";
import { CASE_STUDIES_PATH, caseStudyImagePath, caseStudyPath } from "./paths.ts";
import type { CaseStudy } from "./types.ts";
import { isHubIndexable } from "./view.ts";

/** Case study metadata from the SEO fields the publish hook checked. Article type with both dates. */
export function caseStudyMetadata(study: CaseStudy): Metadata {
  return pageMetadata({
    title: study.seo.title,
    description: study.seo.metaDescription,
    path: caseStudyPath(study.slug),
    type: "article",
    image: { url: caseStudyImagePath(study.slug), alt: study.title },
    article: {
      publishedTime: study.datePublished,
      modifiedTime: study.dateModified,
      authors: study.author ? [study.author.name] : [],
    },
  });
}

/** The hub: `noindex, follow` until the first case study is published. */
export function hubMetadata(publishedCount: number): Metadata {
  return pageMetadata({
    title: CASE_STUDIES_COPY.hub.title,
    description: CASE_STUDIES_COPY.hub.description,
    path: CASE_STUDIES_PATH,
    image: { url: caseStudyImagePath("index"), alt: CASE_STUDIES_COPY.hub.h1 },
    noindex: !isHubIndexable(publishedCount),
  });
}
