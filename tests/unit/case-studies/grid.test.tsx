import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { CaseStudySummary } from "@/lib/case-studies/types.ts";

import { summary } from "./fixtures.ts";

// A plain element stands in for next/image (no loader in jsdom).
vi.mock("next/image", async () => {
  const { createElement } = await import("react");
  return { default: (props: { alt: string }) => createElement("img", { alt: props.alt }) };
});
const state = vi.hoisted(() => ({ studies: [] as CaseStudySummary[] }));
vi.mock("@/lib/case-studies/data.ts", () => ({
  getPublishedCaseStudies: () => Promise.resolve(state.studies),
}));

const { CaseStudyGrid, CaseStudyGridView } =
  await import("@/components/sections/CaseStudyGrid.tsx");

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const props = { id: "proof", eyebrow: "Proof", heading: "Recent AI projects" };

describe("CaseStudyGrid", () => {
  it("renders nothing at all in production when no case study matches", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    state.studies = [summary({ category: "websites" })];
    const { container } = render(
      await CaseStudyGrid({ ...props, filter: { categories: ["ai-agents"] } }),
    );
    expect(container.innerHTML).toBe("");
  });

  it("renders the fallback instead in production when one is given", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    state.studies = [];
    render(await CaseStudyGrid({ ...props, fallback: <p>Ask for a free demo.</p> }));
    expect(screen.getByText("Ask for a free demo.")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: props.heading })).toBeNull();
  });

  it("shows matching cards with cover image, industry, the top two results and a link", async () => {
    state.studies = [
      summary({ slug: "match", category: "ai-agents" }),
      summary({ slug: "other", category: "websites", title: "Other" }),
    ];
    render(await CaseStudyGrid({ ...props, filter: { categories: ["ai-agents"] } }));
    const section = screen.getByRole("region", { name: props.heading });
    expect(within(section).getAllByRole("article")).toHaveLength(1);
    const card = within(section).getByRole("article");
    expect(within(card).getByRole("img", { name: "Call log dashboard" })).toBeTruthy();
    expect(within(card).getByText(/Law firm/)).toBeTruthy();
    expect(within(card).getByText("under 60 seconds")).toBeTruthy();
    expect(within(card).getByText("none")).toBeTruthy();
    expect(within(card).queryByText("3 weeks")).toBeNull();
    expect(within(card).getByRole("link")).toHaveProperty("pathname", "/case-studies/match");
  });

  it("renders a card without image or results", () => {
    render(
      <CaseStudyGridView
        {...props}
        studies={[summary({ coverImage: undefined, results: [], industry: "" })]}
      />,
    );
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.queryByRole("term")).toBeNull();
  });
});

describe("CaseStudyGrid SAMPLE card (design review)", () => {
  for (const env of ["preview", "development", ""]) {
    it(`shows one SAMPLE card with a Sample badge and no link in an empty slot (VERCEL_ENV="${env}")`, async () => {
      vi.stubEnv("VERCEL_ENV", env);
      state.studies = [];
      render(await CaseStudyGrid({ ...props, filter: { categories: ["ai-agents"] } }));
      const card = screen.getByRole("article");
      expect(within(card).getByText("Sample")).toBeTruthy();
      expect(within(card).getByRole("heading", { level: 3 }).textContent).toMatch(/^SAMPLE:/);
      expect(within(card).queryByRole("link")).toBeNull();
    });
  }

  it("never shows the SAMPLE card next to real case studies", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    state.studies = [summary()];
    render(await CaseStudyGrid(props));
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.queryByText("Sample")).toBeNull();
  });
});
