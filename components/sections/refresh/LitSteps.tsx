import type { CSSProperties } from "react";

import { ICONS } from "@/components/ui/icon-map.tsx";
import { InView } from "@/components/ui/InView.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import type { LitStepsBlock } from "@/content/pages/types.ts";

/** Columns on wide screens; Tailwind needs the class names written out. */
const WIDE_COLUMNS: Record<number, string> = {
  3: "@5xl:grid-cols-3",
  4: "@5xl:grid-cols-4",
  5: "@5xl:grid-cols-5",
};

/**
 * Process steps: number, icon, title and one short text. While on screen they light up one after
 * another (refresh.css, ".seq-*"); the text never moves out of view.
 */
export function LitStepsSection({ block }: { block: LitStepsBlock }) {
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
      <InView className="@container mt-12">
        <ol className={`lit-steps grid gap-4 ${WIDE_COLUMNS[count] ?? "@5xl:grid-cols-5"}`}>
          {block.steps.map((step, index) => {
            const Icon = ICONS[step.icon];
            return (
              <li
                key={step.title}
                className="lit-step seq-item"
                style={{ "--seq-i": index, "--seq-n": count } as CSSProperties}
              >
                <span aria-hidden="true" className="flex items-center gap-3">
                  <span className="build-step-number">{index + 1}</span>
                  <span className="icon-tile">
                    <Icon className="size-5" />
                  </span>
                </span>
                <span className="mt-4 block">
                  <strong className="block font-display text-h3 leading-snug font-semibold text-text">
                    {step.title}
                  </strong>
                  <span className="mt-2 block text-text-muted">{step.text}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </InView>
      {block.outro ? (
        <p className="mx-auto mt-10 max-w-[60ch] text-center text-lead font-semibold">
          {block.outro}
        </p>
      ) : null}
    </Section>
  );
}
