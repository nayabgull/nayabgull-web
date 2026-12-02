import type { CSSProperties } from "react";

import { InView } from "@/components/ui/InView.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import type { BuildsBlock } from "@/content/pages/types.ts";

import { IconCardList } from "./IconCards.tsx";
import { IntegrationHub } from "./IntegrationHub.tsx";

/** Steps of a build in a row (a column on phones); each one lights up in turn. */
function BuildSteps({ heading, steps }: Pick<BuildsBlock, "steps"> & { heading: string }) {
  return (
    <div>
      <h3 className="text-h3 font-semibold">{heading}</h3>
      <InView>
        <ol className="mt-6 grid gap-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="build-step seq-item"
              style={{ "--seq-i": index, "--seq-n": steps.length } as CSSProperties}
            >
              <span aria-hidden="true" className="build-step-number">
                {index + 1}
              </span>
              <span>
                <strong className="block font-display font-semibold text-text">
                  {step.title}{" "}
                  <span className="font-sans text-small text-accent">· {step.when}</span>
                </strong>
                <span className="text-text-muted">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </InView>
    </div>
  );
}

/** "What we build": linked icon cards, then the integration hub beside the steps of a build. */
export function BuildsSection({ block }: { block: BuildsBlock }) {
  const headingId = `${block.id}-heading`;
  return (
    <Section id={block.id} labelledBy={headingId}>
      <SectionHeader
        id={headingId}
        eyebrow={block.eyebrow}
        heading={block.heading}
        intro={block.intro ? <RichText value={block.intro} /> : undefined}
      />
      <div className="mt-12">
        <IconCardList items={block.items} columns={3} />
      </div>
      <div className="mt-16 grid items-center gap-12 lg:grid-cols-2">
        <IntegrationHub hub={block.hub} />
        <BuildSteps heading={block.stepsHeading} steps={block.steps} />
      </div>
    </Section>
  );
}
