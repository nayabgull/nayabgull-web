import type { CSSProperties } from "react";

import { ICONS } from "@/components/ui/icon-map.tsx";
import { InView } from "@/components/ui/InView.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import { ToolIcon } from "@/components/ui/tool-icons.tsx";
import type { ProcessTrackBlock } from "@/content/pages/types.ts";

/**
 * Process as a track: the steps are numbered cards, and a line fills from each card to the next
 * while a call travels along it (refresh.css, ".pt-*"). The text never moves out of view, and
 * nothing moves under prefers-reduced-motion.
 */
export function ProcessTrackSection({ block }: { block: ProcessTrackBlock }) {
  const headingId = `${block.id}-heading`;
  const count = block.steps.length;
  return (
    <Section id={block.id} labelledBy={headingId}>
      <SectionHeader
        id={headingId}
        eyebrow={block.eyebrow}
        heading={block.heading}
        intro={block.intro ? <RichText value={block.intro} /> : undefined}
      />
      <InView className="@container mt-12" threshold={0.3}>
        <ol className="pt">
          {block.steps.map((step, index) => {
            const Icon = ICONS[step.icon];
            const last = index === count - 1;
            return (
              <li
                key={step.title}
                className="pt-step"
                style={{ "--seq-i": index, "--seq-n": count } as CSSProperties}
              >
                <span className="pt-card seq-item">
                  <span aria-hidden="true" className="flex items-center gap-3">
                    <span className="build-step-number">{index + 1}</span>
                    <span className="icon-tile">
                      <Icon className="size-5" />
                    </span>
                  </span>
                  <strong className="mt-4 block font-display text-h3 leading-snug font-semibold text-text">
                    {step.title}
                  </strong>
                  <span className="mt-2 block text-text-muted">{step.text}</span>
                </span>
                {last ? null : (
                  <span aria-hidden="true" className="pt-line">
                    <span className="pt-fill" />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </InView>
      <div className="mt-12">
        <h3 className="text-center text-h3 font-semibold">{block.toolsHeading}</h3>
        <ul className="mx-auto mt-6 grid max-w-4xl gap-4 sm:grid-cols-3">
          {block.tools.map((item) => (
            <li key={item.tool} className="tool-chip">
              <span aria-hidden="true" className="icon-tile">
                <ToolIcon tool={item.tool} className="size-6" />
              </span>
              <span>
                <strong className="block font-display font-semibold text-text">{item.tool}</strong>
                <span className="text-small text-text-muted">{item.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      {block.outro ? (
        <p className="mx-auto mt-10 max-w-[60ch] text-center text-lead font-semibold">
          {block.outro}
        </p>
      ) : null}
    </Section>
  );
}
