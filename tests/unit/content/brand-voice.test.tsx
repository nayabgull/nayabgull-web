import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { ContactPage } from "@/components/sections/ContactPage.tsx";
import { ContentPage } from "@/components/sections/ContentPage.tsx";
import { HomePage } from "@/components/sections/HomePage.tsx";
import { contact } from "@/content/contact.ts";
import { DIRECT_BENEFIT, home, IDENTITY_LINE, TRUSTED_TEAM_LINE } from "@/content/home.ts";
import { PAGES } from "@/content/pages/index.ts";
import { WE_DIRECT_BENEFIT } from "@/content/voice.ts";
import { snapshot } from "@/lib/seo/snapshot.ts";

vi.mock("next/image", () => ({ default: () => null }));

function page(element: React.ReactElement) {
  const html = renderToStaticMarkup(<main>{element}</main>);
  const hero = /<section[^>]*aria-labelledby="hero-heading"[\s\S]*?<\/section>/.exec(html)?.[0];
  return { body: snapshot(html).bodyText, hero: snapshot(hero ?? "").bodyText };
}

const ALL = [
  { path: "/", we: false, ...page(<HomePage content={home} />) },
  { path: "/contact", we: false, ...page(<ContactPage content={contact} email={null} />) },
  ...PAGES.map((content) => ({
    path: content.path,
    we: content.voice === "we",
    ...page(<ContentPage content={content} />),
  })),
];

/** Pages that already speak as "we" (content.md §1, approved by Nayab 2026-12-02). */
const WE_PAGES = [
  "/ai-automation-agency",
  "/ai-automation-agency/ai-agent-development",
  "/ai-automation-agency/n8n-automation-agency",
  "/ai-automation-agency/ai-chatbot-development",
  "/ai-automation-agency/ai-receptionist-for-small-business",
  "/ai-automation-agency/business-process-automation-services",
];

/**
 * One identity everywhere: a small web development agency run by Nayab Gull. The site moves to
 * "we/our" in stages; a page that has not switched yet still uses "I" and the identity line.
 */
describe.each(ALL)("brand voice on $path", ({ body, hero, we }) => {
  it('opens an "I" hero subline with the identity line, and a "we" one without it', () => {
    if (we) expect(hero).not.toContain(IDENTITY_LINE);
    else expect(hero).toContain(IDENTITY_LINE);
  });

  it("repeats the direct-contact benefit of its voice word for word", () => {
    expect(body).toContain(we ? WE_DIRECT_BENEFIT : DIRECT_BENEFIT);
  });

  it('says "we" only in the sentence about trusted developers, unless the page uses "we"', () => {
    const rest = body.split(TRUSTED_TEAM_LINE).join(" ");
    if (we) {
      expect(rest).toMatch(/\b(we|our)\b/i);
      return;
    }
    expect(rest).not.toMatch(/\b(we|we're|we'll|we've|our|ours|let's)\b/i);
    expect(rest).not.toMatch(/\bus\b/);
  });

  it("never describes the business as a solo act or invents a team", () => {
    expect(body).not.toMatch(
      /\b(one-person|of one|one person|single developer|solo|our team|team of \d+)\b/i,
    );
  });
});

describe("voice rollout", () => {
  it('switches only pages that Nayab approved for "we" so far', () => {
    const switched = ALL.filter((entry) => entry.we).map((entry) => entry.path);
    expect(WE_PAGES).toEqual(expect.arrayContaining(switched));
  });

  it('keeps the "we" benefit line agreed with Nayab', () => {
    expect(WE_DIRECT_BENEFIT).toBe(
      "You talk directly to the people who build your system. No account managers, no handoffs.",
    );
  });
});

describe("brand identity constants", () => {
  it("are the agreed sentences", () => {
    expect(IDENTITY_LINE).toBe("I run a small web development agency for US businesses.");
    expect(DIRECT_BENEFIT).toBe(
      "You work directly with the person who builds your system. No account managers, no handoffs.",
    );
    expect(TRUSTED_TEAM_LINE).toMatch(/trusted developers/);
    expect(TRUSTED_TEAM_LINE).toMatch(/\bwe\b/);
  });

  it("tells the trusted-developers story on the homepage and the About page", () => {
    for (const path of ["/", "/about"]) {
      expect(ALL.find((entry) => entry.path === path)?.body).toContain(TRUSTED_TEAM_LINE);
    }
  });
});
