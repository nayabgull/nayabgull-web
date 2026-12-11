import Image from "next/image";
import Link from "next/link";

import { Breadcrumbs } from "@/components/seo/Breadcrumbs.tsx";
import { formatDate, wasUpdated } from "@/lib/blog/view.ts";
import { categoryLabel } from "@/lib/case-studies/categories.ts";
import { CASE_STUDIES_CRUMB } from "@/lib/case-studies/jsonld.ts";
import type { CaseStudy } from "@/lib/case-studies/types.ts";
import { AUTHOR_BIO_PATH } from "@/lib/cms/case-study-rules.ts";

/**
 * Top of a case study: breadcrumbs, category, H1, byline with dates (content.md §6), the facts
 * (industry, approved client name, timeline), the cover image (the LCP element, so it loads with
 * priority) and the main result.
 */
export function CaseStudyHeader({ study }: { study: CaseStudy }) {
  const facts = [
    { label: "Industry", value: study.industry },
    ...(study.client ? [{ label: "Client", value: study.client }] : []),
    ...(study.timeline ? [{ label: "Timeline", value: study.timeline }] : []),
  ].filter((fact) => fact.value !== "");
  return (
    <div className="pt-2 sm:pt-4">
      <Breadcrumbs current={study.title} parent={CASE_STUDIES_CRUMB} />
      <p className="mt-4 text-small font-semibold tracking-[0.16em] text-accent uppercase">
        {categoryLabel(study.category)}
      </p>
      <h1 className="mt-3 text-display leading-[1.08] font-bold break-words">{study.title}</h1>
      <p className="mt-4 text-small text-text-muted">
        {study.author ? (
          <>
            By{" "}
            <Link href={AUTHOR_BIO_PATH} prefetch={false} className="text-link">
              {study.author.name}
            </Link>{" "}
            ·{" "}
          </>
        ) : null}
        {wasUpdated(study) ? (
          <>
            Updated <time dateTime={study.dateModified}>{formatDate(study.dateModified)}</time> ·
            Published <time dateTime={study.datePublished}>{formatDate(study.datePublished)}</time>
          </>
        ) : (
          <>
            Published <time dateTime={study.datePublished}>{formatDate(study.datePublished)}</time>
          </>
        )}
      </p>
      {facts.length > 0 ? (
        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-small text-text-muted">{fact.label}</dt>
              <dd className="font-semibold break-words">{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {study.coverImage ? (
        <Image
          src={study.coverImage.url}
          alt={study.coverImage.alt}
          width={study.coverImage.width}
          height={study.coverImage.height}
          priority
          sizes="(min-width: 768px) 720px, 100vw"
          className="mt-6 h-auto w-full rounded-lg border border-border"
        />
      ) : null}
      {study.result ? (
        <div className="mt-6 rounded-lg border-l-4 border-accent bg-surface p-5">
          <p className="text-small font-semibold tracking-[0.12em] text-accent uppercase">
            The result
          </p>
          <p className="mt-2 text-lead">{study.result}</p>
        </div>
      ) : null}
    </div>
  );
}
