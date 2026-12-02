import Link from "next/link";

import { ICONS } from "@/components/ui/icon-map.tsx";
import { ArrowRightIcon } from "@/components/ui/icons.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import type { IconCard, IconCardsBlock } from "@/content/pages/types.ts";

const COLUMNS = {
  2: "@2xl:grid-cols-2",
  3: "@2xl:grid-cols-2 @5xl:grid-cols-3",
  4: "@2xl:grid-cols-2 @6xl:grid-cols-4",
} as const;

/**
 * One card: icon tile, title, short text. With a link the whole card is clickable (stretched link),
 * and the visible link text is the descriptive anchor.
 */
export function IconCardItem({ card }: { card: IconCard }) {
  const Icon = ICONS[card.icon];
  return (
    <li className="icon-card">
      <span aria-hidden="true" className="icon-tile">
        <Icon className="size-6" />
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
}: {
  items: readonly IconCard[];
  columns: IconCardsBlock["columns"];
}) {
  return (
    <div className="@container">
      <ul className={`grid gap-5 ${COLUMNS[columns]}`}>
        {items.map((card) => (
          <IconCardItem key={card.title} card={card} />
        ))}
      </ul>
    </div>
  );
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
        <IconCardList items={block.items} columns={block.columns} />
      </div>
      {block.outro ? (
        <p className="mx-auto mt-10 max-w-[60ch] text-center text-lead font-semibold">
          <RichText value={block.outro} />
        </p>
      ) : null}
    </Section>
  );
}
