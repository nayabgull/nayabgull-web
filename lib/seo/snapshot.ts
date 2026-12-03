import { load } from "cheerio";

export interface Heading {
  level: number;
  text: string;
}

export interface PageLink {
  href: string;
  text: string;
}

export interface PageImage {
  alt: string | undefined;
  width: string | undefined;
  height: string | undefined;
  /** True when the tag was rendered by next/image (it adds `data-nimg`). */
  fromNextImage: boolean;
}

/** Everything the SEO, content and structured-data audits need from one rendered page. */
export interface PageSnapshot {
  lang: string | undefined;
  title: string | undefined;
  metaDescription: string | undefined;
  canonical: string | undefined;
  robots: string | undefined;
  /** `<meta property|name>` → content, for Open Graph and Twitter tags. */
  meta: Record<string, string>;
  headings: Heading[];
  jsonLd: string[];
  /**
   * Links inside `<main>` (or `<body>` when there is no `<main>`), outside any `<form>`. The lead
   * form is shared site chrome like the header and footer, so its links (Privacy Policy, Terms) do
   * not count toward the 3–8 internal links of seo.md §4 (approved by Nayab 2026-12-02). The link
   * checker and the link graph still visit them.
   */
  links: PageLink[];
  images: PageImage[];
  /** Visible body copy blocks (paragraphs, list items, quotes, table cells) in reading order. */
  paragraphs: string[];
  /**
   * `paragraphs` without the blocks inside a `<form>`: the page's own copy. Per-page maximum word
   * counts use it, so the shared lead form never pushes a page over its limit (approved by Nayab
   * 2026-12-02). Minimum word counts and readability still use the full page.
   */
  copyParagraphs: string[];
  /** All visible body copy, with navigation, header and footer removed. */
  bodyText: string;
  /**
   * `bodyText` without anything inside a `<form>`. The lead form is shared site chrome (labels,
   * dropdown options, buttons), not page copy, so the uniqueness check (content.md §7) ignores it.
   * Page copy outside the form is always kept.
   */
  copyText: string;
}

const clean = (text: string): string => text.replace(/\s+/g, " ").trim();

export function snapshot(html: string): PageSnapshot {
  const $ = load(html);

  const meta: Record<string, string> = {};
  $("meta[property], meta[name]").each((_, el) => {
    const key = $(el).attr("property") ?? $(el).attr("name");
    const content = $(el).attr("content");
    if (key !== undefined && content !== undefined) meta[key] = content;
  });

  const headings: Heading[] = $("h1, h2, h3, h4, h5, h6")
    .toArray()
    .map((el) => ({ level: Number(el.tagName.slice(1)), text: clean($(el).text()) }));

  const jsonLd = $('script[type="application/ld+json"]')
    .toArray()
    .map((el) => $(el).text());

  const images: PageImage[] = $("img")
    .toArray()
    .map((el) => ({
      alt: $(el).attr("alt"),
      width: $(el).attr("width"),
      height: $(el).attr("height"),
      fromNextImage: $(el).attr("data-nimg") !== undefined,
    }));

  const root = $("main").length > 0 ? $("main").first() : $("body");
  const links: PageLink[] = root
    .find("a[href]")
    .toArray()
    .filter((el) => $(el).closest("form").length === 0)
    .map((el) => ({ href: $(el).attr("href") ?? "", text: clean($(el).text()) }));

  const body = $("body").clone();
  body
    .find("script, style, noscript, template, nav, header, footer, [aria-hidden='true']")
    .remove();
  const withoutForms = body.clone();
  withoutForms.find("form").remove();
  const blocks = body
    .find("p, li, blockquote, td, dd")
    .toArray()
    .filter((el) => $(el).find("p, li").length === 0);
  const blockText = (els: typeof blocks): string[] =>
    els.map((el) => clean($(el).text())).filter((text) => text !== "");
  const paragraphs = blockText(blocks);
  const copyParagraphs = blockText(blocks.filter((el) => $(el).closest("form").length === 0));

  return {
    lang: $("html").attr("lang"),
    title: $("head > title").first().text() || undefined,
    metaDescription: meta.description,
    canonical: $('link[rel="canonical"]').attr("href"),
    robots: meta.robots,
    meta,
    headings,
    jsonLd,
    links,
    images,
    paragraphs,
    copyParagraphs,
    bodyText: clean(body.text()),
    copyText: clean(withoutForms.text()),
  };
}
