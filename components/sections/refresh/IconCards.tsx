import Link from "next/link";
import type { CSSProperties } from "react";

import { ICONS } from "@/components/ui/icon-map.tsx";
import { ArrowRightIcon } from "@/components/ui/icons.tsx";
import { InView } from "@/components/ui/InView.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import { ToolIcon } from "@/components/ui/tool-icons.tsx";
import type { IconCard, IconCardsBlock } from "@/content/pages/types.ts";

const COLUMNS = {
  2: "@xl:grid-cols-2",
  3: "@2xl:grid-cols-2 @5xl:grid-cols-3",
  4: "@2xl:grid-cols-2 @4xl:grid-cols-4",
  5: "@2xl:grid-cols-2 @5xl:grid-cols-5",
} as const;

/**
 * One card: icon tile, title, short text. With a link the whole card is clickable (stretched link),
 * and the visible link text is the descriptive anchor.
 */
export function IconCardItem({
  card,
  turn,
}: {
  card: IconCard;
  /** Place in the glow sequence (refresh.css ".seq-item"); left out: the card does not glow. */
  turn?: { index: number; count: number };
}) {
  const Icon = ICONS[card.icon];
  return (
    <li
      className={turn ? "icon-card seq-item" : "icon-card"}
      style={turn ? ({ "--seq-i": turn.index, "--seq-n": turn.count } as CSSProperties) : undefined}
    >
      <span aria-hidden="true" className="icon-tile">
        {card.tool ? <ToolIcon tool={card.tool} className="size-6" /> : <Icon className="size-6" />}
      </span>
      <h3 className="text-h3 leading-snug font-semibold">{card.title}</h3>
      <p className="text-text-muted">
        <RichText value={card.text} />
      </p>
      {card.link ? (
        <Link
          prefetch={false}
          href={card.link.href}
          className="stretched-link text-link mt-auto inline-flex min-h-11 items-center gap-2 pt-2 font-semibold"
        >
          <span>{card.link.label}</span>
          <ArrowRightIcon className="size-4 shrink-0" />
        </Link>
      ) : null}
    </li>
  );
}

export function IconCardList({
  items,
  columns,
  lit = false,
}: {
  items: readonly IconCard[];
  columns: IconCardsBlock["columns"];
  lit?: boolean;
}) {
  const list = (
    <ul className={`grid gap-5 ${COLUMNS[columns]}`}>
      {items.map((card, index) => (
        <IconCardItem
          key={card.title}
          card={card}
          turn={lit ? { index, count: items.length } : undefined}
        />
      ))}
    </ul>
  );
  return <div className="@container">{lit ? <InView threshold={0.25}>{list}</InView> : list}</div>;
}

/** A section of icon cards (problems, benefits, industries…), with an optional closing line. */
export function IconCardsSection({ block }: { block: IconCardsBlock }) {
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
        <IconCardList items={block.items} columns={block.columns} lit={block.lit} />
      </div>
      {block.outro ? (
        <p className="mx-auto mt-10 max-w-[60ch] text-center text-lead font-semibold">
          <RichText value={block.outro} />
        </p>
      ) : null}
    </Section>
  );
}
