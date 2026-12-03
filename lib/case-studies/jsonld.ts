import { home } from "../../content/home.ts";
import { faqSections } from "../blog/jsonld.ts";
import { AUTHOR_BIO_PATH } from "../cms/case-study-rules.ts";
import { faqPlainText } from "../content/faq.ts";
import type { Crumb, JsonLdGraph, JsonLdNode } from "../seo/jsonld.ts";
import {
  article,
  breadcrumbs,
  collectionPage,
  faqPage,
  graph,
  organization,
  website,
} from "../seo/jsonld.ts";

import { categoryLabel } from "./categories.ts";
import { CASE_STUDIES_COPY } from "./copy.ts";
import { CASE_STUDIES_PATH, caseStudyImagePath, caseStudyPath } from "./paths.ts";
import type { CaseStudy, CaseStudySummary } from "./types.ts";

export const CASE_STUDIES_CRUMB: Crumb = {
  name: CASE_STUDIES_COPY.hub.name,
  path: CASE_STUDIES_PATH,
};

/** Organization, WebSite, BreadcrumbList, Article, and FAQPage when the body shows an FAQ. */
export function caseStudyJsonLd(study: CaseStudy): JsonLdGraph {
  const path = caseStudyPath(study.slug);
  const nodes: JsonLdNode[] = [
    organization({ description: home.meta.description }),
    website(),
    breadcrumbs([{ name: "Home", path: "/" }, CASE_STUDIES_CRUMB, { name: study.title, path }]),
    article({
      headline: study.title,
      description: study.description,
      path,
      image: caseStudyImagePath(study.slug),
      datePublished: study.datePublished,
      dateModified: study.dateModified,
      author: {
        name: study.author?.name ?? "",
        path: AUTHOR_BIO_PATH,
        jobTitle: study.author?.jobTitle,
        sameAs: study.author?.profiles.map((profile) => profile.url) ?? [],
      },
      section: categoryLabel(study.category),
      about: study.relatedPages,
    }),
  ];
  const faqs = [study.problem, study.solution, study.content]
    .flatMap(faqSections)
    .flatMap((section) => section.items);
  if (faqs.length > 0) {
    nodes.push(
      faqPage(faqs.map((item) => ({ question: item.question, answer: faqPlainText(item.answer) }))),
    );
  }
  return graph(nodes);
}

/** The hub: Organization, WebSite, BreadcrumbList and a CollectionPage of the cards it shows. */
export function hubJsonLd(shown: readonly CaseStudySummary[]): JsonLdGraph {
  return graph([
    organization({ description: home.meta.description }),
    website(),
    breadcrumbs([{ name: "Home", path: "/" }, CASE_STUDIES_CRUMB]),
    collectionPage({
      name: CASE_STUDIES_COPY.hub.h1,
      description: CASE_STUDIES_COPY.hub.description,
      path: CASE_STUDIES_PATH,
      items: shown.map((study) => ({ name: study.title, path: caseStudyPath(study.slug) })),
    }),
  ]);
}
