import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PostCta } from "@/components/blog/PostCta.tsx";
import { CaseStudyBody } from "@/components/case-studies/CaseStudyBody.tsx";
import { CaseStudyHeader } from "@/components/case-studies/CaseStudyHeader.tsx";
import { JsonLd } from "@/components/seo/JsonLd.tsx";
import { Container } from "@/components/ui/Container.tsx";
import { CASE_STUDIES_COPY } from "@/lib/case-studies/copy.ts";
import { getPublishedCaseStudy } from "@/lib/case-studies/data.ts";
import { caseStudyJsonLd } from "@/lib/case-studies/jsonld.ts";
import { caseStudyMetadata } from "@/lib/case-studies/metadata.ts";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const study = await getPublishedCaseStudy((await params).slug);
  return study ? caseStudyMetadata(study) : {};
}

/** A published case study. Drafts and unknown slugs are a real 404 (seo.md §7). */
export default async function Page({ params }: Props) {
  const study = await getPublishedCaseStudy((await params).slug);
  if (!study) notFound();
  return (
    <article>
      <JsonLd data={caseStudyJsonLd(study)} />
      <Container className="max-w-3xl! pb-section">
        <CaseStudyHeader study={study} />
        <CaseStudyBody study={study} />
        <PostCta fields={CASE_STUDIES_COPY.closing} />
      </Container>
    </article>
  );
}
