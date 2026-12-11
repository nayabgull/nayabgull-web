/** Case study categories. A select in the CMS, so a new one needs a migration. */
export const CASE_STUDY_CATEGORIES = [
  { label: "AI agents", value: "ai-agents" },
  { label: "AI receptionist", value: "ai-receptionist" },
  { label: "Chatbots", value: "chatbots" },
  { label: "GoHighLevel", value: "gohighlevel" },
  { label: "Automation", value: "automation" },
  { label: "Websites", value: "websites" },
  { label: "Shopify/WordPress", value: "shopify-wordpress" },
  { label: "Other", value: "other" },
] as const;

export type CaseStudyCategory = (typeof CASE_STUDY_CATEGORIES)[number]["value"];

export function isCaseStudyCategory(value: unknown): value is CaseStudyCategory {
  return CASE_STUDY_CATEGORIES.some((category) => category.value === value);
}

export function categoryLabel(value: CaseStudyCategory): string {
  return CASE_STUDY_CATEGORIES.find((category) => category.value === value)?.label ?? value;
}
