import type { CSSProperties } from "react";

import { ICONS } from "@/components/ui/icon-map.tsx";
import { ArrowRightIcon, CheckIcon, SparkIcon } from "@/components/ui/icons.tsx";
import { InView } from "@/components/ui/InView.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import type { FixFlowBlock } from "@/content/pages/types.ts";

const vars = (row: number, cell: number, count: number) =>
  ({ "--seq-i": row, "--seq-sub": cell, "--seq-n": count }) as CSSProperties;

/**
 * Problem → AI step → result, one row per problem. While the section is on screen the rows light
 * up in turn, left to right (refresh.css, ".seq-*"). Without motion every row shows as is. The
 * column labels sit above the rows on desktop and inside each cell on phones.
 */
export function FixFlowSection({ block }: { block: FixFlowBlock }) {
  const headingId = `${block.id}-heading`;
  const count = block.rows.length;
  return (
    <Section id={block.id} labelledBy={headingId}>
      <SectionHeader
        id={headingId}
        eyebrow={block.eyebrow}
        heading={block.heading}
        intro={block.intro ? <RichText value={block.intro} /> : undefined}
      />
      <InView className="mx-auto mt-12 max-w-5xl">
        <div className="hidden grid-cols-[1fr_auto_1fr_auto_1fr] gap-3 px-2 pb-3 text-small font-semibold tracking-[0.12em] text-text-muted uppercase md:grid">
          <span>{block.labels.problem}</span>
          <span aria-hidden="true" className="w-6" />
          <span>{block.labels.step}</span>
          <span aria-hidden="true" className="w-6" />
          <span>{block.labels.result}</span>
        </div>
        <ol className="grid gap-10 md:gap-4">
          {block.rows.map((row, index) => {
            const Icon = ICONS[row.icon];
            return (
              <li
                key={row.problem}
                className="grid items-stretch gap-2 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:gap-3"
              >
                <p className="fix-cell fix-problem seq-item" style={vars(index, 0, count)}>
                  <Icon aria-hidden="true" className="size-5 shrink-0 text-danger" />
                  <span>
                    <span className="fix-label">{block.labels.problem}</span>
                    {row.problem}
                  </span>
                </p>
                <ArrowRightIcon aria-hidden="true" className="fix-arrow" />
                <p className="fix-cell fix-step seq-item" style={vars(index, 1, count)}>
                  <SparkIcon aria-hidden="true" className="size-5 shrink-0 text-accent" />
                  <span>
                    <span className="fix-label">{block.labels.step}</span>
                    {row.step}
                  </span>
                </p>
                <ArrowRightIcon aria-hidden="true" className="fix-arrow" />
                <p className="fix-cell fix-result seq-item" style={vars(index, 2, count)}>
                  <CheckIcon aria-hidden="true" className="size-5 shrink-0 text-lime-text" />
                  <span>
                    <span className="fix-label">{block.labels.result}</span>
                    {row.result}
                  </span>
                </p>
              </li>
            );
          })}
        </ol>
      </InView>
      <p className="mx-auto mt-10 max-w-[60ch] text-center text-lead font-semibold">
        {block.outro}
      </p>
    </Section>
  );
}
