import { home } from "../../content/home.ts";
import { THANK_YOU_PATH } from "../leads/fields.ts";

import type { JsonLdGraph } from "./jsonld.ts";
import { breadcrumbs, graph, organization, website } from "./jsonld.ts";

/** Organization, WebSite and BreadcrumbList for /thank-you (seo.md §6, every page). */
export function thankYouJsonLd(): JsonLdGraph {
  return graph([
    organization({ description: home.meta.description }),
    website(),
    breadcrumbs([
      { name: "Home", path: "/" },
      { name: "Thank you", path: THANK_YOU_PATH },
    ]),
  ]);
}
