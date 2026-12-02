import { BRAND, SITE_URL } from "./site.ts";

/** The only place JSON-LD is built (seo.md §6). Markup must match visible content. */

export type JsonLdNode = Record<string, unknown>;

export interface JsonLdGraph {
  "@context": "https://schema.org";
  "@graph": JsonLdNode[];
}

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PERSON_ID = `${SITE_URL}/#nayab-gull`;

export interface OrganizationInput {
  description: string;
  /** Profile URLs. Left empty until Nayab confirms the real ones. */
  sameAs?: readonly string[];
}

export function organization(input: OrganizationInput): JsonLdNode {
  return {
    "@type": "ProfessionalService",
    "@id": ORGANIZATION_ID,
    name: BRAND,
    url: SITE_URL,
    description: input.description,
    areaServed: { "@type": "Country", name: "United States" },
    founder: { "@id": PERSON_ID },
    ...withSameAs(input.sameAs),
  };
}

export function website(): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: BRAND,
    url: SITE_URL,
    inLanguage: "en-US",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export interface Crumb {
  name: string;
  /** Site-relative path, e.g. "/" or "/services". */
  path: string;
}

export function breadcrumbs(crumbs: readonly Crumb[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.path === "/" ? SITE_URL : `${SITE_URL}${crumb.path}`,
    })),
  };
}

export interface PersonInput {
  name: string;
  jobTitle: string;
  locality: string;
  country: string;
  /** Only real, confirmed profile URLs (LinkedIn, GitHub, Upwork). */
  sameAs?: readonly string[];
}

export function person(input: PersonInput): JsonLdNode {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: input.name,
    jobTitle: input.jobTitle,
    url: SITE_URL,
    address: {
      "@type": "PostalAddress",
      addressLocality: input.locality,
      addressCountry: input.country,
    },
    worksFor: { "@id": ORGANIZATION_ID },
    ...withSameAs(input.sameAs),
  };
}

export interface FaqInput {
  question: string;
  answer: string;
}

/** Built from the same items the visible FAQ renders, so the two can never drift apart. */
export function faqPage(items: readonly FaqInput[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export interface OfferInput {
  name: string;
  /** Starting price in US dollars. The page shows it as "starts at", so it is a minimum, not a fixed price. */
  from: number;
}

export interface ServiceInput {
  name: string;
  serviceType: string;
  description: string;
  /** Site-relative path of the page that sells the service. */
  path: string;
  /** Only prices that are visible on the page (seo.md §6). */
  offers?: readonly OfferInput[];
}

export function service(input: ServiceInput): JsonLdNode {
  const url = `${SITE_URL}${input.path}`;
  const offers = (input.offers ?? []).map((offer) => ({
    "@type": "Offer",
    name: offer.name,
    priceSpecification: {
      "@type": "PriceSpecification",
      minPrice: offer.from,
      priceCurrency: "USD",
    },
  }));
  return {
    "@type": "Service",
    "@id": `${url}#service`,
    name: input.name,
    serviceType: input.serviceType,
    description: input.description,
    url,
    provider: { "@id": ORGANIZATION_ID },
    areaServed: { "@type": "Country", name: "United States" },
    ...(offers.length > 0 ? { offers } : {}),
  };
}

export interface ArticleAuthorInput {
  name: string;
  /** Site-relative path of the author's page. */
  path: string;
  jobTitle?: string | undefined;
  /** Only real profile URLs the author entered in the CMS. */
  sameAs?: readonly string[];
}

export interface BlogPostingInput {
  headline: string;
  description: string;
  /** Site-relative path of the post. */
  path: string;
  /** Absolute or site-relative URL of a crawlable 1200×630 image. */
  image: string;
  /** ISO 8601. */
  datePublished: string;
  dateModified: string;
  author: ArticleAuthorInput;
  section?: string | undefined;
  keywords?: readonly string[];
}

const absolute = (url: string): string => (url.startsWith("/") ? `${SITE_URL}${url}` : url);

/** BlogPosting (seo.md §6): author Person, datePublished, dateModified and image. */
export function blogPosting(input: BlogPostingInput): JsonLdNode {
  const url = `${SITE_URL}${input.path}`;
  const authorUrl = `${SITE_URL}${input.author.path}`;
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: input.headline,
    description: input.description,
    url,
    mainEntityOfPage: url,
    image: absolute(input.image),
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    inLanguage: "en-US",
    author: {
      "@type": "Person",
      "@id": `${authorUrl}#person`,
      name: input.author.name,
      url: authorUrl,
      ...(input.author.jobTitle ? { jobTitle: input.author.jobTitle } : {}),
      ...withSameAs(input.author.sameAs),
    },
    publisher: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": WEBSITE_ID },
    ...(input.section ? { articleSection: input.section } : {}),
    ...(input.keywords && input.keywords.length > 0 ? { keywords: input.keywords.join(", ") } : {}),
  };
}

export interface ArticleInput {
  headline: string;
  description: string;
  /** Site-relative path of the article. */
  path: string;
  /** Absolute or site-relative URL of a crawlable 1200×630 image. */
  image: string;
  /** ISO 8601. */
  datePublished: string;
  dateModified: string;
  author: ArticleAuthorInput;
  section?: string | undefined;
  /** Site-relative paths of the service pages the article is about. */
  about?: readonly string[];
}

/** Article (seo.md §6, case studies): author Person, both dates and image. */
export function article(input: ArticleInput): JsonLdNode {
  const url = `${SITE_URL}${input.path}`;
  const authorUrl = `${SITE_URL}${input.author.path}`;
  const about = (input.about ?? []).map((path) => ({ "@id": `${SITE_URL}${path}#service` }));
  return {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: input.headline,
    description: input.description,
    url,
    mainEntityOfPage: url,
    image: absolute(input.image),
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    inLanguage: "en-US",
    author: {
      "@type": "Person",
      "@id": `${authorUrl}#person`,
      name: input.author.name,
      url: authorUrl,
      ...(input.author.jobTitle ? { jobTitle: input.author.jobTitle } : {}),
      ...withSameAs(input.author.sameAs),
    },
    publisher: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": WEBSITE_ID },
    ...(input.section ? { articleSection: input.section } : {}),
    ...(about.length > 0 ? { about } : {}),
  };
}

export interface CollectionPageInput {
  name: string;
  description: string;
  /** Site-relative path of the list page. */
  path: string;
  /** Site-relative paths of the items the page visibly lists, in order. */
  items: readonly { name: string; path: string }[];
}

/** CollectionPage with an ItemList of what the page shows (the case study hub). */
export function collectionPage(input: CollectionPageInput): JsonLdNode {
  const url = `${SITE_URL}${input.path}`;
  return {
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    name: input.name,
    description: input.description,
    url,
    inLanguage: "en-US",
    isPartOf: { "@id": WEBSITE_ID },
    ...(input.items.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
            itemListElement: input.items.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.name,
              url: `${SITE_URL}${item.path}`,
            })),
          },
        }
      : {}),
  };
}

export function graph(nodes: readonly JsonLdNode[]): JsonLdGraph {
  return { "@context": "https://schema.org", "@graph": [...nodes] };
}

/** JSON for a <script type="application/ld+json"> block, with "<" escaped so it cannot close the tag. */
export function serializeJsonLd(data: JsonLdGraph): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function withSameAs(sameAs: readonly string[] | undefined): JsonLdNode {
  return sameAs && sameAs.length > 0 ? { sameAs: [...sameAs] } : {};
}
