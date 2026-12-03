import Image from "next/image";
import Link from "next/link";

import { categoryLabel } from "@/lib/case-studies/categories.ts";
import { caseStudyPath } from "@/lib/case-studies/paths.ts";
import type { CaseStudySummary } from "@/lib/case-studies/types.ts";
import { topResults } from "@/lib/case-studies/view.ts";

/**
 * One published case study on a card: cover image, category and industry, title link and the top two
 * results. The title is the only link, so a grid adds one internal link per card (seo.md §4).
 */
export function CaseStudyCard({
  study,
  headingLevel = 3,
}: {
  study: CaseStudySummary;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const results = topResults(study);
  return (
    <article className="@container flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface">
      {study.coverImage ? (
        <Image
          src={study.coverImage.url}
          alt={study.coverImage.alt}
          width={study.coverImage.width}
          height={study.coverImage.height}
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="aspect-[16/9] h-auto w-full border-b border-border object-cover"
        />
      ) : study.sample ? (
        <div
          aria-hidden="true"
          className="aspect-[16/9] w-full border-b border-border bg-surface-strong"
        />
      ) : null}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {study.sample ? (
          <p className="mb-2">
            <span className="inline-block rounded-pill border border-accent px-3 py-1 text-small font-semibold text-accent">
              Sample
            </span>
          </p>
        ) : null}
        <p className="text-small text-text-muted">
          <span className="font-semibold text-accent">{categoryLabel(study.category)}</span>
          {study.industry ? <> · {study.industry}</> : null}
        </p>
        <Heading className="mt-2 text-h3 leading-snug font-bold break-words">
          {study.sample ? (
            study.title
          ) : (
            <Link href={caseStudyPath(study.slug)} prefetch={false} className="text-link">
              {study.title}
            </Link>
          )}
        </Heading>
        {results.length > 0 ? (
          <dl className="mt-4 grid gap-3 @sm:grid-cols-2">
            {results.map((result) => (
              <div key={result.label} className="rounded-md border border-border p-3">
                <dt className="text-small text-text-muted">{result.label}</dt>
                <dd className="mt-1 font-display font-semibold break-words">{result.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {study.sample ? (
          <p className="mt-4 text-small text-text-muted">{study.description}</p>
        ) : null}
      </div>
    </article>
  );
}
