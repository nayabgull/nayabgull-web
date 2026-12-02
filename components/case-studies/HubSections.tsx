import { RichText } from "@/components/ui/RichText.tsx";
import { CASE_STUDIES_COPY } from "@/lib/case-studies/copy.ts";

/** The fixed explainer sections of the case study hub (lib/case-studies/copy.ts). */
export function HubSections() {
  return (
    <div className="max-w-3xl">
      {CASE_STUDIES_COPY.hub.sections.map((section) => (
        <section key={section.id} aria-labelledby={section.id} className="mt-14">
          <h2 id={section.id} className="text-h2 leading-tight font-bold">
            {section.heading}
          </h2>
          {section.paragraphs.map((paragraph, index) => (
            <p key={index} className="mt-4 text-text-muted">
              <RichText value={paragraph} />
            </p>
          ))}
          {section.items.length > 0 ? (
            <ul className="mt-4 list-disc space-y-2 pl-6 text-text-muted">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
    </div>
  );
}
