import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { CaseStudySummary } from "@/lib/case-studies/types.ts";

vi.mock("next/image", () => ({ default: () => null }));
const state = vi.hoisted(() => ({ studies: [] as CaseStudySummary[] }));
vi.mock("@/lib/case-studies/data.ts", () => ({
  getPublishedCaseStudies: () => Promise.resolve(state.studies),
}));

const { CaseStudyGrid } = await import("@/components/sections/CaseStudyGrid.tsx");
const { FreeDemoLine, ProofSlot } = await import("@/components/sections/refresh/ProofSlot.tsx");

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("shared proof slot", () => {
  it("shows a short free-demo line that jumps to the hero form, and no negative claim", () => {
    const { container } = render(<FreeDemoLine />);
    expect(container.textContent).toContain("Want to see it on your own workflow?");
    expect(screen.getByRole("link", { name: "Ask for a free demo." })).toHaveAttribute(
      "href",
      "#hero-quote",
    );
    expect(container.textContent).not.toMatch(/no approved|will not invent/i);
  });

  it("falls back to that line in production when no case study matches the category", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    render(
      await CaseStudyGrid({
        id: "case-studies",
        eyebrow: "Results",
        heading: "Automation case studies",
        filter: { categories: ["automation"] },
        fallback: <FreeDemoLine />,
      }),
    );
    expect(screen.getByRole("link", { name: "Ask for a free demo." })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Automation case studies" })).toBeNull();
  });

  it("renders nothing for a reviews slot or an unknown category", () => {
    const reviews = render(
      <ProofSlot slot={{ kind: "slot", id: "r", source: "reviews", category: "chatbots" }} />,
    );
    expect(reviews.container).toBeEmptyDOMElement();
    const unknown = render(
      <ProofSlot slot={{ kind: "slot", id: "c", source: "case-studies", category: "nope" }} />,
    );
    expect(unknown.container).toBeEmptyDOMElement();
  });
});
