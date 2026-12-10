import type { Rich } from "../../content/pages/types.ts";

/**
 * Fixed copy of the case study hub and template. Case study copy is written by Nayab in the CMS,
 * never here. Voice-neutral on purpose (no "I" or "we"), so it reads right in either site voice.
 * Primary keyword of the hub: "nayab gull case studies" (brand, approved by Nayab 2026-12-02).
 */
export const CASE_STUDIES_COPY = {
  hub: {
    name: "Case studies",
    h1: "Nayab Gull Case Studies",
    title: "Nayab Gull Case Studies: AI and Web Projects | Nayab Gull",
    description:
      "Nayab Gull case studies: real AI agent, GoHighLevel and website projects with results the client approved. See the work, then book a free call.",
    lede: "Real projects from start to finish: the problem, the system that fixed it and the result the client measured. Every number comes from the client's own data, and the client approved sharing it.",
    listHeading: "Recent projects",
    sections: [
      {
        id: "what-each-shows",
        heading: "What the Nayab Gull case studies show",
        paragraphs: [
          "Each page follows the same simple order. That makes it quick to compare one project with another, even if you only have two minutes.",
        ],
        items: [
          "Problem: what went wrong before the project, in the client's words where possible.",
          "Solution: what was built, from AI agents and GoHighLevel workflows to full websites.",
          "Stack and timeline: the tools behind the build and how many weeks it took.",
          "Results: measured numbers, like reply time, booked calls or hours saved each week.",
        ],
      },
      {
        id: "how-results-are-checked",
        heading: "How the results are checked",
        paragraphs: [
          "A result goes live only after the client confirms it. There are no estimates, no rounded-up guesses and no borrowed logos.",
          "Some clients prefer to stay private. Their page names the industry, not the company. The work and the numbers are just as real.",
          "Quotes follow the same rule. A quote shows up only when the client approved the exact words. If a client never sent one, the page has none.",
          "This matters because a case study is proof. A number you cannot trust tells you nothing about your own project.",
        ],
        items: [],
      },
      {
        id: "services-covered",
        heading: "Which services the projects cover",
        paragraphs: [
          [
            "Most projects fall into two groups. First comes AI work: chat agents, phone receptionists and the automations around them. You can read about that side on the ",
            { text: "AI automation agency page", href: "/ai-automation-agency" },
            ".",
          ],
          [
            "CRM work is the second group. Many small businesses run on GoHighLevel, so a lot of projects build its pipelines, forms and follow-up texts. The ",
            { text: "GoHighLevel agency page", href: "/gohighlevel-agency" },
            " covers that work.",
          ],
          "Websites sit under both groups. A fast site with a clear form is often the first step, because every lead starts there.",
        ],
        items: [],
      },
      {
        id: "good-match",
        heading: "What makes a project worth copying",
        paragraphs: [
          "The best match is not always your exact industry. A dental office and a law firm both lose money on missed calls, so the same fix can work for both.",
          "Look for the same pain, the same tools or the same team size. If two of those three match, that project is a good guide for yours.",
          "Small changes often matter most. A reply in one minute instead of one day can decide who wins the job.",
        ],
        items: [],
      },
      {
        id: "how-to-use",
        heading: "How to use these case studies",
        paragraphs: [
          "Start with a project close to your own business. Read the problem first. If it sounds like your week, the same kind of system can likely help you too.",
          "Next, look at the results and the timeline. They show what a project of that size can change, and how long the build takes from the first call to launch.",
          "Then write down your own numbers. How many calls do you miss each week? Note how long a new lead waits for a reply, too. Also count the hours your team spends copying data by hand.",
          "Bring those numbers to a free strategy call. You get a clear plan, a price range and a timeline for your own project.",
        ],
        items: [],
      },
    ] satisfies readonly {
      id: string;
      heading: string;
      paragraphs: readonly Rich[];
      items: readonly string[];
    }[],
    closing: {
      heading: "Want results like these?",
      text: "Book a free strategy call. You get a clear plan, a price range and a timeline for your project.",
    },
  },
  /** Closing CTA of every case study page (the site's one primary CTA, content.md §5). */
  closing: {
    heading: "Want a system like this for your business?",
    text: "Book a free strategy call. You get a clear plan, a price range and a timeline for your project.",
  },
} as const;
