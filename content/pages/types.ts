import type { LeadType, ServiceNeed } from "../../lib/leads/options.ts";
import type { Flow, HomeContent, Link } from "../home.ts";

/**
 * Typed copy for every launch page except the homepage, so it can move to Payload later without
 * touching the components. Rules: docs/rules/content.md, docs/rules/seo.md, docs/seo/keyword-map.md.
 */

export interface LinkSpan {
  text: string;
  href: string;
}

/** Plain text, or text with inline links. */
export type Rich = string | readonly (string | LinkSpan)[];

export interface PageHero {
  /** Small label above the H1. Pages in the "we" voice (AI automation) leave it out. */
  eyebrow?: string;
  headline: { before: string; highlight: string; after: string };
  lede: string;
  /** Only confirmed facts. Rendered as one line above the CTAs. */
  proof: readonly string[];
  /**
   * "Book a free call" (Cal.com) on every page except the legal ones. A demo page (`request`) makes
   * "Get a free demo" (the form) primary and keeps "Book a free call" as `secondaryCta`.
   */
  primaryCta?: Link;
  secondaryCta?: Link;
  /**
   * Heading and one line above the quote form. Money pages set it: the hero then shows the form
   * card on the right, like the homepage. Without it the hero is centered text.
   */
  form?: { heading: string; text: string };
  /** Extra short paragraphs under the lede (service pages with a longer intro). */
  body?: readonly string[];
  /** One bold line right above the CTAs. */
  callout?: string;
}

interface BlockBase {
  /** Section id, unique on the page. */
  id: string;
  eyebrow: string;
  heading: string;
  intro?: Rich;
}

export interface ProseBlock extends BlockBase {
  kind: "prose";
  paragraphs: readonly Rich[];
  bullets?: readonly Rich[];
}

export interface Card {
  title: string;
  text: Rich;
  link?: Link;
}

export interface CardsBlock extends BlockBase {
  kind: "cards";
  columns: 2 | 3;
  items: readonly Card[];
}

export interface StepsBlock extends BlockBase {
  kind: "steps";
  intro: string;
  steps: HomeContent["process"]["steps"];
}

export interface Price {
  name: string;
  /** Starting price in whole US dollars. Only prices Nayab approved. */
  from: number;
  /** Full visible sentence, for example "Starts at $1,500." */
  label: string;
  text: string;
  includes: readonly string[];
}

export interface PricesBlock extends BlockBase {
  kind: "prices";
  items: readonly Price[];
  /** Says that these are starting prices, never guarantees. */
  note: string;
}

export interface RelatedLink extends Link {
  text: string;
}

export interface LinksBlock extends BlockBase {
  kind: "links";
  items: readonly RelatedLink[];
}

export interface TableRow {
  /** What this row compares, shown as a full-width label above its cells. */
  label: string;
  /** One cell per column, each one a short sentence. */
  cells: readonly string[];
}

/** A comparison table: one column per option, one row per point of comparison. */
export interface TableBlock extends BlockBase {
  kind: "table";
  /** Visible caption, read out by screen readers as the table's name. */
  caption: string;
  /** Column headers (the options). Keep them short: the table must fit a 280 px screen. */
  columns: readonly string[];
  rows: readonly TableRow[];
}

/** The animated "what happens to a lead" sequence, with its own centered header. */
export interface FlowBlock extends Flow {
  kind: "flow";
  id: string;
}

export interface ProfileBlock {
  kind: "profile";
  id: string;
  about: HomeContent["about"];
}

/** A comparison table: the first column names the row, the others compare the options. */
export interface CompareBlock extends BlockBase {
  kind: "compare";
  /** Header of the first column, for example "Question". */
  rowLabel: string;
  /** The options being compared, in column order. */
  columns: readonly string[];
  /** Each row has one full sentence per column. */
  rows: readonly { label: string; cells: readonly string[] }[];
  note?: Rich;
}

export interface AgentStep {
  /** Short name on the step button, for example "Trigger". */
  label: string;
  title: string;
  text: string;
  /** One concrete case, in plain words. */
  example: string;
  icon: IconName;
}

/** The click-through "how an agent works" sequence. Pure CSS, one step open at a time. */
export interface AgentFlowBlock extends BlockBase {
  kind: "agent-flow";
  steps: readonly AgentStep[];
  footer: string;
}

/** Icons that content may name (components/ui/icon-map.tsx). */
export type IconName =
  | "bell"
  | "calendar"
  | "cart"
  | "card"
  | "chat"
  | "check"
  | "chip"
  | "code"
  | "crm"
  | "database"
  | "flow"
  | "gauge"
  | "globe"
  | "layout"
  | "key"
  | "mail"
  | "person"
  | "phone"
  | "plug"
  | "receipt"
  | "rules"
  | "sheet"
  | "shield"
  | "spark"
  | "target"
  | "test"
  | "wrench";

/**
 * Short text on the left, a small "request → model → tools → action" picture on the right, then
 * the remaining points as small cards and one closing line.
 */
export interface ExplainerBlock extends BlockBase {
  kind: "explainer";
  paragraphs: readonly string[];
  /** Spoken name of the picture (its labels are decorative). */
  diagramLabel: string;
  diagram: readonly { label: string; caption: string; icon: IconName }[];
  notes: readonly { text: string; icon: IconName }[];
  callout: string;
}

export interface Feature {
  /** Bold card title. Checklist items have none. */
  title?: string;
  text: Rich;
  icon?: IconName;
}

/**
 * A section built from short pieces: lead paragraphs, an optional example card, then a grid of
 * icon cards (`cards`) or a two-column check list (`checklist`), then one closing line.
 */
export interface FeaturesBlock extends BlockBase {
  kind: "features";
  layout: "cards" | "checklist";
  paragraphs?: readonly Rich[];
  example?: { label: string; paragraphs: readonly string[]; afterList?: boolean };
  listIntro?: string;
  items?: readonly Feature[];
  outro?: Rich;
}

export interface UseCase {
  title: string;
  /** The example business, shown as a chip. */
  business: string;
  problem: string;
  agent: string;
  result: string;
  /** The rest of the example, behind "See the full example". Left out: no expander. */
  more?: readonly string[];
}

/** Use cases as cards: the problem → what the agent does → result, plus the full example. */
export interface UseCasesBlock extends BlockBase {
  kind: "use-cases";
  items: readonly UseCase[];
  /**
   * Row labels on every card. Defaults to "The problem", "What the agent does" and "Result"; a
   * page about plain workflows names the middle row after the workflow instead.
   */
  labels?: { problem: string; agent: string; result: string };
}

export interface TwoWayEnd {
  label: string;
  caption: string;
  icon: IconName;
}

/**
 * Two systems and the two ways data moves between them: a request from the left one (for example
 * an API call) and an event back from the right one (for example a webhook). Short text on the
 * left, the picture on the right, then small note cards and one closing line.
 */
export interface TwoWayBlock extends BlockBase {
  kind: "two-way";
  paragraphs: readonly Rich[];
  /** Spoken name of the picture (its labels are decorative). */
  diagramLabel: string;
  left: TwoWayEnd;
  right: TwoWayEnd;
  /** Top lane: left → right. */
  request: { tag: string; text: string };
  /** Bottom lane: right → left. */
  event: { tag: string; text: string };
  notes: readonly { text: Rich; icon: IconName }[];
  callout: string;
}

/** Numbered steps: a horizontal stepper on wide screens, a vertical one on small screens. */
export interface StepperBlock extends BlockBase {
  kind: "stepper";
  steps: readonly { title: string; text: string }[];
}

/**
 * One phone call from ring to text summary: numbered steps with what is said at each one, then the
 * text message the owner gets. HTML and CSS only (globals.css, ".call-*").
 */
export interface CallFlowBlock extends BlockBase {
  kind: "call-flow";
  steps: readonly {
    /** Who acts in this step, for example "Caller" or "AI receptionist". */
    who: string;
    title: string;
    /** A short line of the call, shown as a speech bubble. */
    says: string;
    icon: IconName;
  }[];
  /** The text the owner receives after the call. */
  summary: { label: string; lines: readonly { name: string; value: string }[] };
  footer: string;
}

/** A replaceable picture: a real screenshot from Payload Media takes the place of the drawn visual. */
export interface MediaImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface IconCard {
  title: string;
  text: Rich;
  icon: IconName;
  /** One of our tools: its small drawn icon replaces `icon` (components/ui/tool-icons.tsx). */
  tool?: ToolName;
  /** The whole card becomes a link to this page; the label is the visible, descriptive anchor. */
  link?: Link;
}

/** Cards with an icon tile, a border and a hover lift (components/sections/refresh/IconCards.tsx). */
export interface IconCardsBlock extends BlockBase {
  kind: "icon-cards";
  columns: 2 | 3 | 4 | 5;
  items: readonly IconCard[];
  /** The cards glow in turn while the section is on screen (a light animation). */
  lit?: boolean;
  outro?: Rich;
}

/** Problem → AI step → result, one row per problem. The rows light up in turn. */
export interface FixFlowBlock extends BlockBase {
  kind: "fix-flow";
  labels: { problem: string; step: string; result: string };
  rows: readonly { problem: string; step: string; result: string; icon: IconName }[];
  outro: string;
}

/**
 * "What we build": linked icon cards, the integration hub (our tools around the business) and the
 * steps of a build, which light up in turn.
 */
export interface BuildsBlock extends BlockBase {
  kind: "builds";
  items: readonly IconCard[];
  hub: {
    /** Center of the circle, for example "Your business". */
    center: string;
    /** Only tools we really use (G7). Shown as small monochrome labels. */
    tools: readonly string[];
    /** One visible sentence that names the tools (the drawing itself is decorative). */
    caption: string;
    media?: MediaImage;
  };
  stepsHeading: string;
  steps: readonly { title: string; when: string; text: string }[];
}

/**
 * One task, two ways: a lane of manual steps where the lead waits at every handoff, and a lane of
 * automated steps that run in a flash. Both lanes loop together (refresh.css, ".ba-*"). The picture
 * is decorative; the caption and the text around it say the same thing.
 */
export interface BeforeAfterDemoBlock extends BlockBase {
  kind: "before-after-demo";
  manual: { label: string; steps: readonly { label: string; icon: IconName }[]; end: string };
  automated: { label: string; steps: readonly { label: string; icon: IconName }[]; end: string };
  caption: string;
}

/**
 * Process as a track: the steps are cards joined by a line that fills while a call travels along
 * it, a row on wide screens and a column on phones. Tool chips (our tools, text plus a small
 * drawn icon) sit under it. HTML and CSS only (refresh.css, ".pt-*").
 */
export interface ProcessTrackBlock extends BlockBase {
  kind: "process-track";
  steps: readonly { title: string; text: string; icon: IconName }[];
  /** Only tools we really use: n8n, Make, Zapier, GoHighLevel, Vapi, OpenAI. */
  toolsHeading: string;
  tools: readonly { tool: ToolName; text: string }[];
  outro?: string;
}

export type ToolName = "n8n" | "Make" | "Zapier" | "GoHighLevel" | "Vapi" | "OpenAI";

/**
 * Demo section: "Call the demo line" (a tel: link, shown only when DEMO_LINE_PHONE in
 * content/demo-line.ts is set) and "Request a custom demo" (a link to the hero form).
 */
export interface DemoLineBlock extends BlockBase {
  kind: "demo-line";
  paragraphs: readonly string[];
  callLabel: string;
  requestLabel: string;
}

/**
 * Placeholder for real proof from the CMS: reviews (Reviews collection) or case studies
 * (CaseStudyGrid), filtered by `category`. Renders nothing until those land. Never put dummy
 * reviews or case studies in page content.
 */
export interface SlotBlock {
  kind: "slot";
  id: string;
  source: "reviews" | "case-studies";
  category: string;
  /** Section header of the case study grid. Defaults to "Proof" and "Case studies". */
  eyebrow?: string;
  heading?: string;
}

/**
 * Short text beside a picture of one lead moving through a workflow: each step lights up in turn
 * and a line fills from one step to the next. The picture is decorative; `diagramLabel` names it.
 */
export interface WorkflowDemoBlock extends BlockBase {
  kind: "workflow-demo";
  paragraphs: readonly Rich[];
  diagramLabel: string;
  /** The steps the lead passes, in order. The label may name one of our tools. */
  nodes: readonly { label: string; caption: string; icon: IconName }[];
  /** Visible line under the picture. */
  caption: string;
}

/** Numbered steps with icons that light up in turn (a row on wide screens, a column on phones). */
export interface LitStepsBlock extends BlockBase {
  kind: "lit-steps";
  steps: readonly { title: string; text: string; icon: IconName }[];
  outro?: string;
}

/**
 * Icon cards beside a small animated chat: the messages appear in turn, then the events (lead
 * saved, call booked). The chat is a picture; `demo.caption` says what it shows.
 */
export interface ChatDemoBlock extends BlockBase {
  kind: "chat-demo";
  items: readonly IconCard[];
  demo: {
    caption: string;
    /** Who the chat is with, shown in the panel header, for example "Website chat". */
    channel: string;
    messages: readonly { from: "customer" | "agent"; text: string }[];
    events: readonly { icon: IconName; text: string }[];
    media?: MediaImage;
  };
  outro?: Rich;
}

export type Block =
  | CallFlowBlock
  | LitStepsBlock
  | ChatDemoBlock
  | IconCardsBlock
  | FixFlowBlock
  | BuildsBlock
  | SlotBlock
  | ProcessTrackBlock
  | BeforeAfterDemoBlock
  | DemoLineBlock
  | WorkflowDemoBlock
  | ProseBlock
  | CardsBlock
  | StepsBlock
  | PricesBlock
  | LinksBlock
  | FlowBlock
  | ProfileBlock
  | CompareBlock
  | AgentFlowBlock
  | ExplainerBlock
  | FeaturesBlock
  | UseCasesBlock
  | StepperBlock
  | TableBlock
  | TwoWayBlock;

export interface ServiceSchema {
  name: string;
  serviceType: string;
  description: string;
}

export interface PageContent {
  /** Site-relative path, for example "/gohighlevel-agency". */
  path: string;
  /** Short name for breadcrumbs. */
  name: string;
  /** Hub above this page. Adds a middle step to the breadcrumb trail and its JSON-LD. */
  parent?: { name: string; path: string };
  /** ISO date of the last content review (sitemap lastModified). */
  updated: string;
  meta: { title: string; description: string };
  hero: PageHero;
  blocks: readonly Block[];
  faq?: HomeContent["faq"];
  /**
   * Heading and one line of the closing quote section. Every page ends with that section (quote
   * form plus "Book a free call"); pages without their own closing copy use the homepage's.
   */
  closing?: {
    heading: string;
    text: string;
    form?: { heading: string; text: string };
    /** Renders the closing section as a full-width call-to-action band. */
    band?: boolean;
  };
  /**
   * Set on a demo page: both forms send this request type, with the service preselected. Without
   * it the forms ask for a quote.
   */
  request?: { type: LeadType; service?: ServiceNeed };
  /** Service JSON-LD for hub, service and industry pages (seo.md §6). */
  service?: ServiceSchema;
  /** Person JSON-LD (About page). */
  person?: boolean;
  /** Legal pages only: `noindex, follow`, left out of the sitemap. */
  noindex?: boolean;
  /**
   * "we": the page speaks as "we/our" (content.md §1, approved by Nayab 2026-12-02). The hero then
   * skips the "I run a small web development agency" line, and the page repeats WE_DIRECT_BENEFIT
   * (content/voice.ts) instead of DIRECT_BENEFIT. Pages switch in stages; without it a page uses "I".
   */
  voice?: "we";
  /** Alternate section backgrounds (brand blue and soft green) so sections read as separate. */
  tones?: boolean;
  /**
   * Closing call-to-action card (components/sections/CtaCard.tsx). It replaces the closing quote
   * form section; the hero form stays.
   */
  ctaCard?: CtaCardContent;
}

export interface CtaCardContent {
  heading: string;
  /** One short gray line, two lines at most on a phone. */
  text: string;
  /** The page's primary CTA again (content.md §5). */
  button: Link;
  /** Small text link next to the button. */
  link: Link;
}

/** Every "starts at" price on a page, in page order (also feeds the Offer JSON-LD). */
export function pagePrices(content: PageContent): Price[] {
  return content.blocks.flatMap((block) => (block.kind === "prices" ? [...block.items] : []));
}

/** The H1 as plain text (also the title on the page's Open Graph image). */
export function headlineText(content: PageContent): string {
  const { before, highlight, after } = content.hero.headline;
  return `${before}${highlight}${after}`;
}
