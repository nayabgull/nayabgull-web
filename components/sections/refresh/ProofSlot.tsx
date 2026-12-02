import type { SlotBlock } from "@/content/pages/types.ts";

/**
 * Where real proof will go. Renders nothing for now, so a page never shows dummy reviews or case
 * studies.
 *
 * TODO(reviews): when the Reviews collection ships, render the approved reviews whose category is
 * `slot.category` here (source "reviews").
 * TODO(case-studies): when CaseStudyGrid ships, render <CaseStudyGrid category={slot.category} />
 * here (source "case-studies"). Both must render nothing when the CMS has no entries.
 */
export function ProofSlot(_props: { slot: SlotBlock }) {
  return null;
}
