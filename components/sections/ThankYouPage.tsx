import { JsonLd } from "@/components/seo/JsonLd.tsx";
import { ArrowLink } from "@/components/ui/ArrowLink.tsx";
import { ButtonLink } from "@/components/ui/ButtonLink.tsx";
import { Container } from "@/components/ui/Container.tsx";
import { CheckIcon } from "@/components/ui/icons.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import type { ThankYouContent } from "@/content/thank-you.ts";
import { thankYouJsonLd } from "@/lib/seo/thank-you-jsonld.ts";

/** /thank-you: confirms the request, says what happens next and points to the main service hubs. */
export function ThankYouPage({ content }: { content: ThankYouContent }) {
  const { hero, next, explore } = content;
  return (
    <>
      <JsonLd data={thankYouJsonLd()} />
      <section aria-labelledby="hero-heading" className="hero-bg pt-10 pb-16 sm:pt-14 lg:pb-20">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <span
              aria-hidden="true"
              className="mx-auto grid size-14 place-items-center rounded-full bg-lime text-on-lime"
            >
              <CheckIcon className="size-7" />
            </span>
            <span className="mt-5 block text-small font-semibold tracking-[0.16em] text-accent uppercase">
              {hero.eyebrow}
            </span>
            <h1
              id="hero-heading"
              className="mt-3 text-display leading-[1.08] font-bold break-words"
            >
              <span className="text-gradient">{hero.headline}</span>
            </h1>
            <p className="mx-auto mt-5 max-w-[60ch] text-lead text-text-muted">{hero.lede}</p>
          </div>
        </Container>
      </section>

      <Section id="next" labelledBy="next-heading">
        <SectionHeader id="next-heading" eyebrow={next.eyebrow} heading={next.heading} />
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {next.steps.map((step, index) => (
            <li key={step.title} className="glass p-6">
              <span
                aria-hidden="true"
                className="font-display text-h2 leading-none font-bold text-accent"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-h3 font-semibold">{step.title}</h3>
              <p className="mt-2 text-text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="explore" labelledBy="explore-heading">
        <SectionHeader
          id="explore-heading"
          eyebrow={explore.eyebrow}
          heading={explore.heading}
          intro={explore.intro}
        />
        <ul className="mx-auto mt-10 grid max-w-3xl gap-x-8 sm:grid-cols-2">
          {explore.links.map((link) => (
            <li key={link.href}>
              <ArrowLink href={link.href}>{link.label}</ArrowLink>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <p className="text-text-muted">{explore.call.text}</p>
          <ButtonLink href={explore.call.cta.href} variant="secondary">
            {explore.call.cta.label}
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
