import type { CSSProperties } from "react";

import { ICONS } from "@/components/ui/icon-map.tsx";
import { InView } from "@/components/ui/InView.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import type { WorkflowDemoBlock } from "@/content/pages/types.ts";

/**
 * One lead moving through a workflow: the steps light up in turn and a line fills from each step to
 * the next (refresh.css, ".wf-*"). A row on wide containers, a column on phones. Decorative: the
 * text beside it and the caption below say the same thing.
 */
export function WorkflowDemo({ block }: { block: WorkflowDemoBlock }) {
  const count = block.nodes.length;
  return (
    <figure className="min-w-0">
      <InView className="@container" threshold={0.4}>
        <ol aria-hidden="true" className="wf glass grid gap-0 p-5 sm:p-7">
          {block.nodes.map((node, index) => {
            const Icon = ICONS[node.icon];
            const last = index === count - 1;
            return (
              <li
                key={node.label}
                className="wf-step"
                style={{ "--seq-i": index, "--seq-n": count } as CSSProperties}
              >
                <span className="wf-node seq-item">
                  <span className="icon-tile">
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display font-semibold">{node.label}</span>
                    <span className="block text-small text-text-muted">{node.caption}</span>
                  </span>
                </span>
                {last ? null : (
                  <span className="wf-line">
                    <span className="wf-fill" />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </InView>
      <figcaption className="mt-4 text-center text-small text-text-muted">
        {block.caption}
      </figcaption>
    </figure>
  );
}

/** Text on the left, the workflow picture on the right. */
export function WorkflowDemoSection({ block }: { block: WorkflowDemoBlock }) {
  const headingId = `${block.id}-heading`;
  return (
    <Section id={block.id} labelledBy={headingId}>
      <SectionHeader
        id={headingId}
        eyebrow={block.eyebrow}
        heading={block.heading}
        intro={block.intro ? <RichText value={block.intro} /> : undefined}
      />
      <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div className="space-y-4 text-text-muted">
          {block.paragraphs.map((paragraph, index) => (
            <p key={index} className={index === 0 ? "text-lead font-medium text-text" : undefined}>
              <RichText value={paragraph} />
            </p>
          ))}
        </div>
        <WorkflowDemo block={block} />
      </div>
    </Section>
  );
}
