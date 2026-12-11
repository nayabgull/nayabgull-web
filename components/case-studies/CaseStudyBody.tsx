import Image from "next/image";
import Link from "next/link";

import { PostBody } from "@/components/blog/PostBody.tsx";
import { TagList } from "@/components/ui/TagList.tsx";
import { outline } from "@/lib/blog/toc.ts";
import { SECTION_HEADINGS } from "@/lib/case-studies/document.ts";
import { relatedPageLabel } from "@/lib/case-studies/related.ts";
import type { CaseStudy } from "@/lib/case-studies/types.ts";

const H2 = "mt-12 text-h2 leading-tight font-bold";

/** Rich text from the CMS (problem, solution, body), rendered like a blog post body. */
function Rich({ value }: { value: unknown }) {
  return <PostBody content={value} outline={outline(value)} />;
}

/**
 * The case study template under the header, in the same order the publish hook audits
 * (lib/case-studies/document.ts): problem, solution, results, stack and timeline, the editor's body,
 * the approved quote, the gallery and the service pages the project proves.
 */
export function CaseStudyBody({ study }: { study: CaseStudy }) {
  return (
    <>
      <h2 className={H2}>{SECTION_HEADINGS.problem}</h2>
      <Rich value={study.problem} />
      <h2 className={H2}>{SECTION_HEADINGS.solution}</h2>
      <Rich value={study.solution} />

      <h2 className={H2}>{SECTION_HEADINGS.results}</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {study.results.map((result) => (
          <li key={result.label} className="rounded-lg border border-border bg-surface p-5">
            <span className="block text-small text-text-muted">{result.label}:</span>
            <span className="mt-1 block font-display text-h3 font-bold break-words">
              {result.value}
            </span>
          </li>
        ))}
      </ul>

      <h2 className={H2}>{SECTION_HEADINGS.stack}</h2>
      <TagList tags={study.stack} className="mt-6" />
      {study.timeline ? <p className="mt-4 text-text-muted">Timeline: {study.timeline}</p> : null}

      <Rich value={study.content} />

      {study.quote ? (
        <figure className="mt-12 rounded-lg border border-border-strong bg-surface p-6 sm:p-8">
          <blockquote className="text-lead">“{study.quote}”</blockquote>
          <figcaption className="mt-4 text-small text-text-muted">
            {study.client ?? `Client, ${study.industry}`}
          </figcaption>
        </figure>
      ) : null}

      {study.gallery.length > 0 ? (
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {study.gallery.map((image) => (
            <Image
              key={image.url}
              src={image.url}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="(min-width: 768px) 360px, 100vw"
              className="h-auto w-full rounded-md border border-border"
            />
          ))}
        </div>
      ) : null}

      <h2 className={H2}>{SECTION_HEADINGS.related}</h2>
      <ul className="mt-6 grid gap-2">
        {study.relatedPages.map((path) => (
          <li key={path}>
            <Link
              href={path}
              prefetch={false}
              className="text-link inline-flex min-h-11 items-center font-semibold"
            >
              {relatedPageLabel(path) ?? path}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
