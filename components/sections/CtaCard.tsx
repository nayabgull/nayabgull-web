import Link from "next/link";

import { ButtonLink } from "@/components/ui/ButtonLink.tsx";
import { Container } from "@/components/ui/Container.tsx";
import { ArrowRightIcon } from "@/components/ui/icons.tsx";
import type { CtaCardContent } from "@/content/pages/types.ts";

const isExternal = (href: string): boolean => /^https?:\/\//.test(href);

/**
 * Closing call to action: a rounded, soft green card with a big heading, one short gray line, the
 * page's primary CTA as a glowing pill and a small secondary text link. It keeps the `quote` id, so
 * the mobile CTA bar's "#quote" link still lands on the page's last call to action.
 */
export function CtaCard({ card, note }: { card: CtaCardContent; note?: string }) {
  const { button, link } = card;
  return (
    <section id="quote" aria-labelledby="quote-heading" className="py-section">
      <Container>
        <div
          data-cta-zone
          className="cta-card mx-auto max-w-4xl px-6 py-12 text-center sm:px-12 sm:py-16"
        >
          <h2 id="quote-heading" className="text-h2 leading-tight font-bold">
            {card.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-[48ch] text-lead text-text-muted">{card.text}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
            <ButtonLink
              href={button.href}
              className="cta-glow"
              icon={<ArrowRightIcon className="size-5" />}
            >
              {button.label}
            </ButtonLink>
            {isExternal(link.href) ? (
              <a href={link.href} rel="noopener" className="cta-link">
                {link.label}
              </a>
            ) : (
              <Link prefetch={false} href={link.href} className="cta-link">
                {link.label}
              </Link>
            )}
          </div>
          {note ? (
            <p className="mx-auto mt-8 max-w-[56ch] text-small text-text-muted">{note}</p>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
