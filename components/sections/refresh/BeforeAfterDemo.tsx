import type { CSSProperties } from "react";

import { ICONS } from "@/components/ui/icon-map.tsx";
import { CheckIcon } from "@/components/ui/icons.tsx";
import { InView } from "@/components/ui/InView.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import type { BeforeAfterDemoBlock } from "@/content/pages/types.ts";

type Lane = BeforeAfterDemoBlock["manual"];

function BeforeAfterLane({ lane, kind }: { lane: Lane; kind: "manual" | "auto" }) {
  return (
    <div className={`ba-lane ba-${kind}`}>
      <p className="ba-label">{lane.label}</p>
      <ol className="ba-steps">
        {lane.steps.map((step, index) => {
          const Icon = ICONS[step.icon];
          return (
            <li key={step.label} className="ba-step" style={{ "--ba-i": index } as CSSProperties}>
              <Icon className="size-5 shrink-0" />
              <span>{step.label}</span>
            </li>
          );
        })}
        <li className="ba-step ba-end" style={{ "--ba-i": lane.steps.length } as CSSProperties}>
          <CheckIcon className="size-5 shrink-0" />
          <span>{lane.end}</span>
        </li>
      </ol>
    </div>
  );
}

/**
 * The same task by hand and automated. In the manual lane each step lights up slowly, one after
 * another; in the automated lane the whole run flashes by in a moment, then both loop. Decorative:
 * the caption below says what it shows. Nothing moves under prefers-reduced-motion.
 */
export function BeforeAfterDemoSection({ block }: { block: BeforeAfterDemoBlock }) {
  const headingId = `${block.id}-heading`;
  return (
    <Section id={block.id} labelledBy={headingId}>
      <SectionHeader
        id={headingId}
        eyebrow={block.eyebrow}
        heading={block.heading}
        intro={block.intro ? <RichText value={block.intro} /> : undefined}
      />
      <figure className="mx-auto mt-12 max-w-4xl">
        <InView className="@container" threshold={0.35}>
          <div aria-hidden="true" className="ba glass grid gap-6 p-5 sm:p-7">
            <BeforeAfterLane lane={block.manual} kind="manual" />
            <BeforeAfterLane lane={block.automated} kind="auto" />
          </div>
        </InView>
        <figcaption className="mt-4 text-center text-small text-text-muted">
          {block.caption}
        </figcaption>
      </figure>
    </Section>
  );
}
