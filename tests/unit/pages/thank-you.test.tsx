import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import sitemap from "@/app/(site)/sitemap.ts";
import { generateMetadata } from "@/app/(site)/thank-you/page.tsx";
import { ThankYouPage } from "@/components/sections/ThankYouPage.tsx";
import { navHrefs } from "@/content/navigation.ts";
import { thankYou } from "@/content/thank-you.ts";
import { findBannedPhrases } from "@/lib/content/banned-phrases.ts";
import { THANK_YOU_PATH } from "@/lib/leads/fields.ts";
import { auditNoindexPage } from "@/lib/seo/audit-rules.ts";
import { validateJsonLd } from "@/lib/seo/jsonld-validate.ts";
import { keywordFor } from "@/lib/seo/keywords.ts";
import {
  ALL_ROUTES,
  INDEXABLE_ROUTES,
  NOINDEX_ROUTES,
  REDIRECT_ONLY_ROUTES,
} from "@/lib/seo/routes.ts";
import { canonicalFor } from "@/lib/seo/site.ts";
import { snapshot } from "@/lib/seo/snapshot.ts";

const html = renderToStaticMarkup(
  <html lang="en-US">
    <body>
      <main>
        <ThankYouPage content={thankYou} />
      </main>
    </body>
  </html>,
);
// <title>, canonical and robots come from generateMetadata in the route file.
const page = {
  ...snapshot(html),
  title: thankYou.meta.title,
  canonical: canonicalFor(THANK_YOU_PATH),
  robots: "noindex, follow",
};

describe("/thank-you", () => {
  it("is noindex, follow, out of the sitemap, with no keyword, reached only by a redirect", async () => {
    const metadata = generateMetadata();
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(metadata.alternates?.canonical).toBe("https://nayabgull.com/thank-you");
    expect(NOINDEX_ROUTES).toContain(THANK_YOU_PATH);
    expect(REDIRECT_ONLY_ROUTES).toEqual([THANK_YOU_PATH]);
    expect(ALL_ROUTES).toContain(THANK_YOU_PATH);
    expect(INDEXABLE_ROUTES).not.toContain(THANK_YOU_PATH);
    expect(keywordFor(THANK_YOU_PATH)).toBeUndefined();
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls).not.toContain(canonicalFor(THANK_YOU_PATH));
    expect(navHrefs()).not.toContain(THANK_YOU_PATH);
  });

  it("passes the noindex SEO rules and has valid JSON-LD", () => {
    expect(auditNoindexPage(page, THANK_YOU_PATH, [])).toEqual([]);
    expect(page.jsonLd).toHaveLength(1);
    expect(validateJsonLd(page.jsonLd, "pricing")).toEqual([]);
  });

  it("has an Open Graph and Twitter title and description", () => {
    const metadata = generateMetadata();
    expect(metadata.openGraph?.title).toBe(thankYou.meta.title);
    expect(metadata.twitter?.description).toBe(thankYou.meta.description);
    expect(thankYou.meta.title.length).toBeGreaterThanOrEqual(30);
    expect(thankYou.meta.title.length).toBeLessThanOrEqual(60);
    expect(thankYou.meta.description.length).toBeGreaterThanOrEqual(120);
    expect(thankYou.meta.description.length).toBeLessThanOrEqual(155);
  });

  it("says what happens next, with the approved reply time", () => {
    expect(page.headings.filter((h) => h.level === 1).map((h) => h.text)).toEqual([
      "Thanks, your request is in",
    ]);
    expect(page.bodyText).toContain("I will reply within one business day");
    expect(page.headings.map((h) => h.text)).toContain("What to expect from here");
    // Every copy block ends a sentence; the link list items are anchors, not copy.
    const anchors = new Set(thankYou.explore.links.map((link) => link.label));
    const copy = page.paragraphs.filter((p) => !anchors.has(p));
    expect(copy.filter((p) => !/[.!?]$/.test(p))).toEqual([]);
    expect(findBannedPhrases(page.bodyText)).toEqual([]);
    expect(page.bodyText).not.toMatch(/\b(we|our|ours|us)\b/i);
  });

  it("links home and to three service hubs, plus the call booking", () => {
    const internal = page.links.filter((link) => link.href.startsWith("/")).map((l) => l.href);
    expect(internal).toEqual([
      "/",
      "/gohighlevel-agency",
      "/ai-automation-agency",
      "/services/web-design-development",
    ]);
    expect(internal.every((href) => ALL_ROUTES.includes(href))).toBe(true);
    expect(page.links.find((link) => link.text === "Book a free call")?.href).toBe(
      "https://cal.com/nayab-gull/strategy-call",
    );
    expect(page.links.every((link) => link.text.split(" ").length >= 3)).toBe(true);
  });
});
