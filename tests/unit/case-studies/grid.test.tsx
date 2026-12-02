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

afterEach(cleanup);

const props = { id: "proof", eyebrow: "Proof", heading: "Recent AI projects" };

describe("CaseStudyGrid", () => {
  it("renders nothing at all when no case study matches", async () => {
    state.studies = [summary({ category: "websites" })];
    const { container } = render(
      await CaseStudyGrid({ ...props, filter: { categories: ["ai-agents"] } }),
    );
    expect(container.innerHTML).toBe("");
  });

  it("renders the fallback instead when one is given", async () => {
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
