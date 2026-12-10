import { Suspense } from "react";

import { CaseStudyGrid } from "@/components/sections/CaseStudyGrid.tsx";
import { Container } from "@/components/ui/Container.tsx";
import type { SlotBlock } from "@/content/pages/types.ts";
import type { CaseStudyCategory } from "@/lib/case-studies/categories.ts";
import { isCaseStudyCategory } from "@/lib/case-studies/categories.ts";

/**
 * Shown where case studies would go while there is none for the page (production). Never a
 * statement about what we do not have, only the next step: the free demo in the hero form.
 */
export function FreeDemoLine() {
  return (
    <section className="py-section">
      <Container>
        <p className="mx-auto max-w-[60ch] text-center text-lead font-semibold">
          Want to see it on your own workflow?{" "}
          <a href="#hero-quote" className="text-link">
            Ask for a free demo.
          </a>
        </p>
      </Container>
    </section>
  );
}

/**
 * Where real proof goes. Case study slots render the published case studies of `slot.category`
 * (CaseStudyGrid). With none, production shows the short free-demo line (FreeDemoLine); local and
 * preview builds show one SAMPLE card for design review. Never dummy copy in page content.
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
        fallback={<FreeDemoLine />}
      />
    </Suspense>
  );
}
