import { auditNoindexPage, auditSeoPage } from "../lib/seo/audit-rules.ts";
import type { Issue } from "../lib/seo/issue.ts";
import { validateJsonLd } from "../lib/seo/jsonld-validate.ts";
import { keywordFor } from "../lib/seo/keywords.ts";
import { allHrefs, checkLinkGraph, internalTargets } from "../lib/seo/link-graph.ts";
import { checkRobotsTxt, checkSecurityHeaders, parseSitemap } from "../lib/seo/site-rules.ts";
import { snapshot } from "../lib/seo/snapshot.ts";
import { NOINDEX_ROUTES, REDIRECT_ONLY_ROUTES } from "../tests/routes.ts";

import type { PageResult } from "./lib/site.ts";
import { discoverPaths, fetchOptional, fetchPath, run } from "./lib/site.ts";

async function auditSite(): Promise<PageResult> {
  const issues: Issue[] = [
    ...checkRobotsTxt(await fetchOptional("/robots.txt")),
    ...parseSitemap(await fetchOptional("/sitemap.xml")).issues,
  ];

  const missing = await fetchPath("/this-page-does-not-exist-audit");
  if (missing.status !== 404) {
    issues.push({
      rule: "status-404",
      message: `Missing pages answer ${missing.status}, expected 404.`,
    });
  }
  for (const path of ["/admin", "/api"]) {
    const res = await fetchPath(path);
    if (res.status < 400 && res.headers["x-robots-tag"] !== "noindex, nofollow") {
      issues.push({
        rule: "x-robots-tag",
        message: `${path} must send "X-Robots-Tag: noindex, nofollow".`,
      });
    }
  }
  return { path: "(site-wide)", issues };
}

async function auditPage(path: string): Promise<PageResult> {
  const res = await fetchPath(path);
  if (res.status !== 200) {
    return {
      path,
      issues: [{ rule: "status-200", message: `Answered ${res.status}, expected 200.` }],
    };
  }
  const page = snapshot(res.body);
  const entry = keywordFor(path);
  const issues = [
    ...auditSeoPage(page, path, entry),
    ...validateJsonLd(page.jsonLd, entry?.pageType ?? "service"),
    ...checkSecurityHeaders(res.headers),
  ];
  if (page.robots?.includes("noindex")) {
    issues.push({
      rule: "indexable",
      message: "Indexable page carries a noindex robots meta tag.",
    });
  }
  return { path, issues };
}

/** Legal pages: noindex on purpose, so only the rules that still apply are checked. */
async function auditNoindex(path: string, sitemapPaths: readonly string[]): Promise<PageResult> {
  const res = await fetchPath(path);
  if (res.status !== 200) {
    return {
      path,
      issues: [{ rule: "status-200", message: `Answered ${res.status}, expected 200.` }],
    };
  }
  const issues = [
    ...auditNoindexPage(snapshot(res.body), path, sitemapPaths),
    ...checkSecurityHeaders(res.headers),
  ];
  return { path: `${path} (noindex)`, issues };
}

/** seo.md §4: every page within 3 clicks of the homepage, none without an incoming link. */
async function auditLinkGraph(paths: readonly string[]): Promise<PageResult> {
  const graph = new Map<string, string[]>();
  for (const path of paths) {
    const res = await fetchPath(path);
    const hrefs = res.status === 200 ? allHrefs(res.body) : [];
    graph.set(path, internalTargets(path, hrefs));
  }
  return { path: "(link graph)", issues: checkLinkGraph(graph, REDIRECT_ONLY_ROUTES) };
}

await run("SEO audit", async () => {
  const noindex = new Set(NOINDEX_ROUTES);
  const sitemapPaths = parseSitemap(await fetchOptional("/sitemap.xml")).paths;
  const discovered = await discoverPaths();
  const paths = discovered.filter((path) => !noindex.has(path));
  return [
    await auditSite(),
    await auditLinkGraph([...new Set(["/", ...discovered, ...NOINDEX_ROUTES])]),
    ...(await Promise.all(paths.map(auditPage))),
    ...(await Promise.all(NOINDEX_ROUTES.map((path) => auditNoindex(path, sitemapPaths)))),
  ];
});
