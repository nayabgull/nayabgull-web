/**
 * Copy for pages in the "we" voice (content.md §1: "we/our" for the whole site, approved by Nayab
 * 2026-12-02). Pages switch in stages; a page opts in with `voice: "we"` in its content file.
 * The "I" versions live in content/home.ts until every page has switched.
 */

/** The one benefit every "we" page repeats, word for word (tests/unit/content/brand-voice.test.tsx). */
export const WE_DIRECT_BENEFIT =
  "You talk directly to the people who build your system. No account managers, no handoffs.";

/** Heading and one line above the quote form in a "we" hero. */
export const WE_QUOTE_FORM = {
  heading: "Get a free quote",
  text: "Tell us what you need. We reply within one business day.",
} as const;
