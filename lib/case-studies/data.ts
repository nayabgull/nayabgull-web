import { unstable_cache } from "next/cache";
import { getPayload } from "payload";

import config from "@payload-config";

import { readSafely } from "../blog/data.ts";

import { CASE_STUDIES_CACHE_TAG } from "./paths.ts";
import { findPublishedCaseStudies, findPublishedCaseStudy } from "./source.ts";
import type { CaseStudy, CaseStudySummary } from "./types.ts";

/**
 * Cached case study reads for the public site, tagged with CASE_STUDIES_CACHE_TAG. The Payload hooks
 * revalidate the tag on publish, unpublish and delete; the hourly revalidate is a safety net. With no
 * database (CI placeholder) or a failing one, the site simply shows no case studies.
 */
const cacheOptions = { tags: [CASE_STUDIES_CACHE_TAG], revalidate: 3600 };

const client = () => getPayload({ config });

const cachedSummaries = unstable_cache(
  async () => findPublishedCaseStudies(await client()),
  ["case-studies", "summaries"],
  cacheOptions,
);
const cachedCaseStudy = unstable_cache(
  async (slug: string) => (await findPublishedCaseStudy(await client(), slug)) ?? null,
  ["case-studies", "one"],
  cacheOptions,
);

export const getPublishedCaseStudies = (): Promise<CaseStudySummary[]> =>
  readSafely(cachedSummaries, []);

export async function getPublishedCaseStudy(slug: string): Promise<CaseStudy | undefined> {
  return (await readSafely(() => cachedCaseStudy(slug), null)) ?? undefined;
}

/** The header, footer and hub index only once at least one case study is published. */
export async function hasPublishedCaseStudies(): Promise<boolean> {
  return (await getPublishedCaseStudies()).length > 0;
}
