import type { ReactNode } from "react";

import { CaseStudyCard } from "@/components/case-studies/CaseStudyCard.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import { getPublishedCaseStudies } from "@/lib/case-studies/data.ts";
import { withPreviewSample } from "@/lib/case-studies/sample.ts";
import type { CaseStudySummary } from "@/lib/case-studies/types.ts";
import type { CaseStudyFilter } from "@/lib/case-studies/view.ts";
import { filterCaseStudies, MAX_GRID_CARDS } from "@/lib/case-studies/view.ts";

export interface CaseStudyGridProps {
  id: string;
  eyebrow: string;
  heading: string;
  intro?: ReactNode;
  /** Categories and/or the page these case studies prove. No filter shows the newest ones. */
  filter?: CaseStudyFilter;
  limit?: number;
  /** Shown instead of the grid when nothing matches. Leave out to render nothing at all. */
  fallback?: ReactNode;
}

/** The grid itself, for a list that is already loaded (the hub, tests). */
export function CaseStudyGridView({
  id,
  eyebrow,
  heading,
  intro,
  studies,
  fallback = null,
}: Omit<CaseStudyGridProps, "filter" | "limit"> & { studies: readonly CaseStudySummary[] }) {
  if (studies.length === 0) return <>{fallback}</>;
  const headingId = `${id}-heading`;
  return (
    <Section id={id} labelledBy={headingId}>
      <SectionHeader id={headingId} eyebrow={eyebrow} heading={heading} intro={intro} />
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {studies.map((study) => (
          <li key={study.slug}>
            <CaseStudyCard study={study} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/**
 * Published case studies for one page, filtered by category or by the page they prove. With none,
 * it renders `fallback` or nothing in production: never an empty box or placeholder text on the live
 * site. Local and preview builds show one SAMPLE card instead, for design review.
 */
export async function CaseStudyGrid({
  filter,
  limit = MAX_GRID_CARDS,
  ...props
}: CaseStudyGridProps) {
  // Outside production an empty slot shows the SAMPLE card for design review (sample.ts).
  const studies = withPreviewSample(
    filterCaseStudies(await getPublishedCaseStudies(), filter, limit),
  );
  return <CaseStudyGridView {...props} studies={studies} />;
}
