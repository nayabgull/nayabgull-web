import { CASE_STUDY_CATEGORIES } from "@/lib/case-studies/categories.ts";
import {
  MAX_RELATED_PAGES,
  RELATED_PAGE_OPTIONS,
  validateRelatedPages,
} from "@/lib/case-studies/related.ts";
import { CASE_STUDY_MIN_WORDS } from "@/lib/cms/case-study-rules.ts";

import { enforceCaseStudyPublishRules } from "./hooks/enforce-case-study-rules.ts";
import {
  revalidateCaseStudiesAfterDelete,
  revalidateCaseStudyAfterChange,
} from "./hooks/revalidate-case-studies.ts";
import { pageCollection } from "./page-collection.ts";

/**
 * Case studies. Nayab enters them in the admin. A draft always saves; publishing needs an approved
 * result, an author, dates and the case study checklist from seo.md §10 (lib/cms/case-study-rules.ts).
 * A client name or a quote that is not approved blocks the publish, and the page never shows one.
 */
export const CaseStudies = pageCollection({
  slug: "case-studies",
  singular: "Case study",
  plural: "Case studies",
  defaultColumns: ["title", "slug", "category", "_status", "datePublished", "updatedAt"],
  beforeChange: [enforceCaseStudyPublishRules],
  afterChange: [revalidateCaseStudyAfterChange],
  afterDelete: [revalidateCaseStudiesAfterDelete],
  content: {
    admin: {
      description: `The rest of the story: details, lessons, what changed for the client. Start at H2; one H2 must contain the primary keyword. Problem, solution, results and this field together need ${CASE_STUDY_MIN_WORDS}+ words.`,
    },
  },
  fields: [
    {
      name: "category",
      type: "select",
      required: true,
      options: CASE_STUDY_CATEGORIES.map((category) => ({ ...category })),
      admin: { position: "sidebar", description: "Service pages show case studies by category." },
    },
    {
      name: "industry",
      type: "text",
      required: true,
      admin: {
        description: 'The client\'s industry in plain words, e.g. "Law firm" or "Roofing".',
      },
    },
    {
      name: "client",
      type: "text",
      admin: {
        description:
          "Optional. Only a client who approved being named. Leave empty to keep the client anonymous.",
      },
    },
    {
      name: "clientApproved",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description:
          "Tick only when the client approved showing their name. Without it, publishing is blocked while a name is filled in.",
      },
    },
    {
      name: "problem",
      type: "richText",
      required: true,
      admin: {
        description: "The client's problem before the project, in their words where you can.",
      },
    },
    {
      name: "solution",
      type: "richText",
      required: true,
      admin: { description: "What you built and how it fixed the problem." },
    },
    {
      name: "stack",
      type: "text",
      hasMany: true,
      admin: { description: "Tools and tech, e.g. GoHighLevel, Vapi, Next.js. At least one." },
    },
    {
      name: "timeline",
      type: "text",
      admin: { description: 'How long the project took, e.g. "3 weeks".' },
    },
    {
      name: "results",
      type: "array",
      labels: { singular: "Result", plural: "Results" },
      admin: {
        description:
          "Measured results, most important first. The first two show on the case study cards. Never an estimate.",
      },
      fields: [
        {
          name: "label",
          type: "text",
          required: true,
          admin: { description: 'What was measured, e.g. "Response time".' },
        },
        {
          name: "value",
          type: "text",
          required: true,
          admin: { description: 'The measured value, e.g. "under 60 seconds".' },
        },
      ],
    },
    {
      name: "result",
      type: "textarea",
      required: true,
      admin: {
        description:
          "The main result in one or two sentences. A measurable result Nayab confirmed. Never an estimate.",
      },
    },
    {
      name: "resultApproved",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description: "Tick only when the result is real and the client approved sharing it.",
      },
    },
    {
      name: "quote",
      type: "textarea",
      admin: {
        description: "Optional. The client's own words, exactly as they wrote or said them.",
      },
    },
    {
      name: "quoteApproved",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description:
          "Tick only when the client approved publishing the quote. Without it, publishing is blocked while a quote is filled in.",
      },
    },
    {
      name: "coverImage",
      type: "upload",
      relationTo: "media",
      required: true,
      admin: {
        description:
          "Shown on the page and on the cards. The media item's alt text is checked when you publish.",
      },
    },
    {
      name: "gallery",
      type: "upload",
      relationTo: "media",
      hasMany: true,
      admin: { description: "Optional screenshots. Every image needs alt text." },
    },
    {
      // Plain text, not a select: a select is a database enum, and every new service page would then
      // need a migration. The valid paths come from the live pages, so the list grows on its own.
      name: "relatedPages",
      type: "text",
      hasMany: true,
      validate: (value: unknown) => validateRelatedPages(value),
      admin: {
        description: `The service pages this case study proves (1–${MAX_RELATED_PAGES}). One of: ${RELATED_PAGE_OPTIONS.map((option) => option.value).join(", ")}`,
      },
    },
    {
      name: "author",
      type: "relationship",
      relationTo: "authors",
      required: true,
      admin: { position: "sidebar" },
    },
    {
      name: "datePublished",
      type: "date",
      admin: {
        position: "sidebar",
        description: "Filled in on the first publish if empty.",
        date: { pickerAppearance: "dayOnly" },
      },
    },
    {
      name: "dateModified",
      type: "date",
      admin: {
        position: "sidebar",
        readOnly: true,
        description: "Set automatically every time the case study is published.",
      },
    },
  ],
});
