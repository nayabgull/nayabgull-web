import type { Link } from "./home.ts";
import { CALL_CTA } from "./home.ts";

/**
 * /thank-you: where the quote form sends a visitor after a successful submission. `noindex, follow`,
 * never in the sitemap and linked from no page (it is reached only by the form's redirect), so it has
 * no keyword in docs/seo/keyword-map.md. The reply time ("within one business day") is approved by
 * Nayab (see content/contact.ts).
 */
export interface ThankYouContent {
  meta: { title: string; description: string };
  hero: { eyebrow: string; headline: string; lede: string };
  next: {
    eyebrow: string;
    heading: string;
    steps: readonly { title: string; text: string }[];
  };
  explore: {
    eyebrow: string;
    heading: string;
    intro: string;
    /** The homepage first, then the main service hubs. */
    links: readonly Link[];
    call: { text: string; cta: Link };
  };
}

export const thankYou: ThankYouContent = {
  meta: {
    title: "Thanks, Your Request Is In | Nayab Gull",
    description:
      "Your request reached Nayab Gull. Here is what happens next: a personal reply within one business day, then a free call to plan your project.",
  },
  hero: {
    eyebrow: "Request received",
    headline: "Thanks, your request is in",
    lede: "Your details came straight to my inbox. I will reply within one business day, usually sooner.",
  },
  next: {
    eyebrow: "What happens next",
    heading: "What to expect from here",
    steps: [
      {
        title: "Check your inbox",
        text: "My reply comes from a real person, not a bot. If you do not see it in one business day, look in your spam folder.",
      },
      {
        title: "Answer a few questions",
        text: "I may ask about your goals, your current tools and your timeline. Short answers are fine.",
      },
      {
        title: "Get a clear plan",
        text: "You get a scope and a price range in writing, or a time for a short call if your project needs one.",
      },
    ],
  },
  explore: {
    eyebrow: "While you wait",
    heading: "Read more about the work",
    intro: "These pages show how each kind of project works, what it costs and how long it takes.",
    links: [
      { label: "Back to the homepage", href: "/" },
      { label: "GoHighLevel setup and automation", href: "/gohighlevel-agency" },
      { label: "AI automation for your business", href: "/ai-automation-agency" },
      { label: "Website design and development", href: "/services/web-design-development" },
    ],
    call: {
      text: "Want to talk sooner? Pick a time that suits you.",
      cta: CALL_CTA,
    },
  },
};
