import type { SVGProps } from "react";

import type { ToolName } from "@/content/pages/types.ts";

/**
 * Small original drawings that stand for the tools we use (not their logos): one simple shape
 * each, in the current text color. Decorative; the tool name always sits beside them.
 */
const common = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const DRAWINGS: Record<ToolName, (props: SVGProps<SVGSVGElement>) => React.JSX.Element> = {
  /** Three linked nodes. */
  n8n: (props) => (
    <svg {...common} {...props}>
      <circle cx="5" cy="12" r="2.2" />
      <circle cx="19" cy="6" r="2.2" />
      <circle cx="19" cy="18" r="2.2" />
      <path d="M7.2 12h4l5.4-4.6M11.2 12l5.4 4.6" />
    </svg>
  ),
  /** Two overlapping rings. */
  Make: (props) => (
    <svg {...common} {...props}>
      <circle cx="9" cy="12" r="5" />
      <circle cx="15" cy="12" r="5" />
    </svg>
  ),
  /** A six-armed spark. */
  Zapier: (props) => (
    <svg {...common} {...props}>
      <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" />
    </svg>
  ),
  /** Stacked layers, like a pipeline of contacts. */
  GoHighLevel: (props) => (
    <svg {...common} {...props}>
      <path d="m12 4 8 4-8 4-8-4 8-4Z" />
      <path d="m4 12 8 4 8-4M4 16l8 4 8-4" />
    </svg>
  ),
  /** Sound-wave bars. */
  Vapi: (props) => (
    <svg {...common} {...props}>
      <path d="M5 10v4M9 6v12M13 9v6M17 4v16M21 11v2" />
    </svg>
  ),
  /** A knot of three loops. */
  OpenAI: (props) => (
    <svg {...common} {...props}>
      <path d="M12 3.5a4 4 0 0 1 3.5 6M20 12a4 4 0 0 1-6 3.5M12 20.5a4 4 0 0 1-3.5-6M4 12a4 4 0 0 1 6-3.5" />
      <circle cx="12" cy="12" r="1.6" />
    </svg>
  ),
};

export function ToolIcon({ tool, ...props }: { tool: ToolName } & SVGProps<SVGSVGElement>) {
  return DRAWINGS[tool](props);
}
