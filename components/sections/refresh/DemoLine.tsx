import { ButtonLink } from "@/components/ui/ButtonLink.tsx";
import { ArrowDownIcon, PhoneIcon } from "@/components/ui/icons.tsx";
import { Section } from "@/components/ui/Section.tsx";
import { SectionHeader } from "@/components/ui/SectionHeader.tsx";
import { DEMO_LINE_PHONE } from "@/content/demo-line.ts";
import type { DemoLineBlock } from "@/content/pages/types.ts";

/** A tel: link for a phone number, or undefined when the number is empty or not a phone number. */
export function demoLineHref(phone: string): string | undefined {
  const value = phone.trim();
  if (!/^\+?[\d\s().-]{7,20}$/.test(value)) return undefined;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 ? `tel:${value.startsWith("+") ? "+" : ""}${digits}` : undefined;
}

/**
 * Demo section. "Call the demo line" shows only when the one config value (content/demo-line.ts)
 * holds a number; "Request a custom demo" always jumps to the hero form.
 */
export function DemoLineSection({
  block,
  phone = DEMO_LINE_PHONE,
}: {
  block: DemoLineBlock;
  phone?: string;
}) {
  const headingId = `${block.id}-heading`;
  const href = demoLineHref(phone);
  return (
    <Section id={block.id} labelledBy={headingId}>
      <SectionHeader id={headingId} eyebrow={block.eyebrow} heading={block.heading} />
      <div className="mx-auto mt-8 max-w-[60ch] space-y-4 text-center text-text-muted">
        {block.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
        {href ? (
          <ButtonLink href={href} icon={<PhoneIcon className="size-5" />}>
            {block.callLabel}
          </ButtonLink>
        ) : null}
        <ButtonLink
          href="#hero-quote"
          variant={href ? "secondary" : "primary"}
          icon={<ArrowDownIcon className="size-5" />}
        >
          {block.requestLabel}
        </ButtonLink>
      </div>
    </Section>
  );
}
