import Image from "next/image";
import type { CSSProperties } from "react";

import { ICONS } from "@/components/ui/icon-map.tsx";
import { InView } from "@/components/ui/InView.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import type { ChatDemoBlock } from "@/content/pages/types.ts";

import { IconCardList } from "./IconCards.tsx";

/**
 * A small chat window: the messages appear one by one, then the events (lead saved, call booked).
 * Decorative: the caption below says what it shows. A screenshot from Payload Media
 * (`demo.media`) replaces it when one is set.
 */
export function ChatDemo({ demo }: { demo: ChatDemoBlock["demo"] }) {
  const caption = (
    <figcaption className="mt-4 text-center text-small text-text-muted">{demo.caption}</figcaption>
  );
  if (demo.media) {
    return (
      <figure>
        <Image
          src={demo.media.src}
          alt={demo.media.alt}
          width={demo.media.width}
          height={demo.media.height}
          sizes="(min-width: 1024px) 26rem, 90vw"
          className="h-auto w-full rounded-lg"
        />
        {caption}
      </figure>
    );
  }
  const count = demo.messages.length + demo.events.length;
  const vars = (index: number) => ({ "--seq-i": index, "--seq-n": count }) as CSSProperties;
  return (
    <figure>
      <InView className="chat-demo" threshold={0.4}>
        <div aria-hidden="true">
          <div className="chat-demo-head">
            <span className="dot-live size-2 rounded-full" />
            {demo.channel}
          </div>
          <div className="chat-demo-body">
            {demo.messages.map((message, index) => (
              <span
                key={message.text}
                className={`chat-line chat-bubble-${message.from}`}
                style={vars(index)}
              >
                {message.text}
              </span>
            ))}
            {demo.events.map((event, index) => {
              const Icon = ICONS[event.icon];
              return (
                <span
                  key={event.text}
                  className="chat-line chat-event"
                  style={vars(demo.messages.length + index)}
                >
                  <Icon className="size-4 shrink-0" />
                  {event.text}
                </span>
              );
            })}
          </div>
        </div>
      </InView>
      {caption}
    </figure>
  );
}

/** Icon cards on one side, the animated chat on the other. */
export function ChatDemoSection({ block }: { block: ChatDemoBlock }) {
  const headingId = `${block.id}-heading`;
  return (
    <Section id={block.id} labelledBy={headingId}>
      <SectionHeader
        id={headingId}
        eyebrow={block.eyebrow}
        heading={block.heading}
        intro={block.intro ? <RichText value={block.intro} /> : undefined}
      />
      <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1.3fr_1fr]">
        <IconCardList items={block.items} columns={2} />
        <div className="lg:sticky lg:top-24">
          <ChatDemo demo={block.demo} />
        </div>
      </div>
      {block.outro ? (
        <p className="mx-auto mt-10 max-w-[60ch] text-center text-lead font-semibold">
          <RichText value={block.outro} />
        </p>
      ) : null}
    </Section>
  );
}
