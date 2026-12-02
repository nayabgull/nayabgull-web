import type { Metadata } from "next";

import { PostCta } from "@/components/blog/PostCta.tsx";
import { CaseStudyCard } from "@/components/case-studies/CaseStudyCard.tsx";
import { HubSections } from "@/components/case-studies/HubSections.tsx";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs.tsx";
import { JsonLd } from "@/components/seo/JsonLd.tsx";
import { Container } from "@/components/ui/Container.tsx";
import { CASE_STUDIES_COPY } from "@/lib/case-studies/copy.ts";
import { getPublishedCaseStudies } from "@/lib/case-studies/data.ts";
import { hubJsonLd } from "@/lib/case-studies/jsonld.ts";
import { hubMetadata } from "@/lib/case-studies/metadata.ts";
import { withPreviewSample } from "@/lib/case-studies/sample.ts";
import { HUB_MAX_CARDS } from "@/lib/case-studies/view.ts";

const COPY = CASE_STUDIES_COPY.hub;

export async function generateMetadata(): Promise<Metadata> {
  return hubMetadata((await getPublishedCaseStudies()).length);
}

/**
 * The case study hub. `noindex, follow` and out of the sitemap and menu until the first case study
 * is published; then it lists the newest ones (HUB_MAX_CARDS keeps it inside 3–8 internal links).
 */
export default async function Page() {
  const published = (await getPublishedCaseStudies()).slice(0, HUB_MAX_CARDS);
  // JSON-LD, indexing and the sitemap use real case studies only; the SAMPLE card (local and
  // previews only) is for design review.
  const shown = withPreviewSample(published);
  return (
    <>
      <JsonLd data={hubJsonLd(published)} />
      <Container className="max-w-5xl! pt-2 pb-section sm:pt-4">
        <Breadcrumbs current={COPY.name} />
        <h1 className="mt-4 text-display leading-[1.08] font-bold break-words">{COPY.h1}</h1>
        <p className="mt-4 max-w-[60ch] text-lead text-text-muted">{COPY.lede}</p>
        {shown.length > 0 ? (
          <section aria-labelledby="case-study-list" className="mt-12">
            <h2 id="case-study-list" className="text-h2 leading-tight font-bold">
              {COPY.listHeading}
            </h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((study) => (
                <li key={study.slug}>
                  <CaseStudyCard study={study} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <HubSections />
        <div className="max-w-3xl">
          <PostCta fields={COPY.closing} />
        </div>
      </Container>
    </>
  );
}
