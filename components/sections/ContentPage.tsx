import { JsonLd } from "@/components/seo/JsonLd.tsx";
import { DIRECT_BENEFIT, home } from "@/content/home.ts";
import type { Block, PageContent } from "@/content/pages/types.ts";
import { WE_DIRECT_BENEFIT } from "@/content/voice.ts";
import { pageJsonLd } from "@/lib/seo/page-jsonld.ts";

import { About } from "./About.tsx";
import { AgentFlow } from "./blocks/AgentFlow.tsx";
import { CallFlowSection } from "./blocks/CallFlowSection.tsx";
import { CardsSection } from "./blocks/CardsSection.tsx";
import { CompareSection } from "./blocks/CompareSection.tsx";
import { ExplainerSection } from "./blocks/ExplainerSection.tsx";
import { FeaturesSection } from "./blocks/FeaturesSection.tsx";
import { LinksSection } from "./blocks/LinksSection.tsx";
import { PricesSection } from "./blocks/PricesSection.tsx";
import { ProseSection } from "./blocks/ProseSection.tsx";
import { StepperSection } from "./blocks/StepperSection.tsx";
import { TableSection } from "./blocks/TableSection.tsx";
import { TwoWaySection } from "./blocks/TwoWaySection.tsx";
import { UseCasesSection } from "./blocks/UseCasesSection.tsx";
import { CtaCard } from "./CtaCard.tsx";
import "./refresh.css";
import { Faq } from "./Faq.tsx";
import { LeadFlow } from "./LeadFlow.tsx";
import { PageHero } from "./PageHero.tsx";
import { Process } from "./Process.tsx";
import { QuoteSection } from "./QuoteSection.tsx";
import { BeforeAfterDemoSection } from "./refresh/BeforeAfterDemo.tsx";
import { BuildsSection } from "./refresh/BuildsSection.tsx";
import { ChatDemoSection } from "./refresh/ChatDemo.tsx";
import { DemoLineSection } from "./refresh/DemoLine.tsx";
import { FixFlowSection } from "./refresh/FixFlowSection.tsx";
import { IconCardsSection } from "./refresh/IconCards.tsx";
import { LitStepsSection } from "./refresh/LitSteps.tsx";
import { ProcessTrackSection } from "./refresh/ProcessTrack.tsx";
import { ProofSlot } from "./refresh/ProofSlot.tsx";
import { WorkflowDemoSection } from "./refresh/WorkflowDemo.tsx";

function BlockSection({ block }: { block: Block }) {
  switch (block.kind) {
    case "call-flow":
      return <CallFlowSection block={block} />;
    case "prose":
      return <ProseSection block={block} />;
    case "cards":
      return <CardsSection block={block} />;
    case "steps":
      return <Process process={block} />;
    case "prices":
      return <PricesSection block={block} />;
    case "links":
      return <LinksSection block={block} />;
    case "table":
      return <TableSection block={block} />;
    case "flow":
      return <LeadFlow flow={block} id={block.id} />;
    case "profile":
      return <About about={block.about} />;
    case "compare":
      return <CompareSection block={block} />;
    case "agent-flow":
      return <AgentFlow block={block} />;
    case "explainer":
      return <ExplainerSection block={block} />;
    case "features":
      return <FeaturesSection block={block} />;
    case "use-cases":
      return <UseCasesSection block={block} />;
    case "stepper":
      return <StepperSection block={block} />;
    case "two-way":
      return <TwoWaySection block={block} />;
    case "icon-cards":
      return <IconCardsSection block={block} />;
    case "fix-flow":
      return <FixFlowSection block={block} />;
    case "builds":
      return <BuildsSection block={block} />;
    case "lit-steps":
      return <LitStepsSection block={block} />;
    case "chat-demo":
      return <ChatDemoSection block={block} />;
    case "before-after-demo":
      return <BeforeAfterDemoSection block={block} />;
    case "process-track":
      return <ProcessTrackSection block={block} />;
    case "demo-line":
      return <DemoLineSection block={block} />;
    case "workflow-demo":
      return <WorkflowDemoSection block={block} />;
    case "slot":
      return <ProofSlot slot={block} />;
  }
}

/**
 * Every launch page except the homepage and /contact: hero, content blocks, FAQ, then the quote
 * form section with "Book a free call" that closes the page, or the CtaCard on refreshed pages.
 */
export function ContentPage({ content }: { content: PageContent }) {
  const sections = (
    <>
      {content.blocks.map((block) => (
        <BlockSection key={block.id} block={block} />
      ))}
      {content.faq ? <Faq faq={content.faq} /> : null}
    </>
  );
  return (
    <>
      <JsonLd data={pageJsonLd(content)} />
      <PageHero content={content} />
      {content.tones ? <div className="section-tones">{sections}</div> : sections}
      {content.ctaCard ? (
        <CtaCard
          card={content.ctaCard}
          note={content.voice === "we" ? WE_DIRECT_BENEFIT : DIRECT_BENEFIT}
        />
      ) : (
        <QuoteSection
          quote={{ ...home.quote, ...content.closing }}
          source={content.path}
          request={content.request}
          band={content.closing?.band}
        />
      )}
    </>
  );
}
