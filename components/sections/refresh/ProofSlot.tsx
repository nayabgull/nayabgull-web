import { Suspense } from "react";

import { CaseStudyGrid } from "@/components/sections/CaseStudyGrid.tsx";
import type { SlotBlock } from "@/content/pages/types.ts";
import type { CaseStudyCategory } from "@/lib/case-studies/categories.ts";
import { isCaseStudyCategory } from "@/lib/case-studies/categories.ts";

/**
 * Where real proof goes. Case study slots render the published case studies of `slot.category`
 * (CaseStudyGrid). With none, production shows nothing at all; local and preview builds show one
 * SAMPLE card for design review. Never dummy copy in page content.
 *
 * TODO(reviews): when the Reviews collection ships, render the approved reviews whose category is
 * `slot.category` for source "reviews". Until then that source renders nothing.
 */
export function ProofSlot({ slot }: { slot: SlotBlock }) {
  if (slot.source !== "case-studies" || !isCaseStudyCategory(slot.category)) return null;
  const categories: CaseStudyCategory[] = [slot.category];
  return (
    <Suspense fallback={null}>
      <CaseStudyGrid
        id={slot.id}
        eyebrow={slot.eyebrow ?? "Proof"}
        heading={slot.heading ?? "Case studies"}
        filter={{ categories }}
      />
    </Suspense>
  );
}
