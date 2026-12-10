import { renderOgImage } from "@/app/(site)/_og/render.tsx";
import { CASE_STUDIES_COPY } from "@/lib/case-studies/copy.ts";
import { getPublishedCaseStudy } from "@/lib/case-studies/data.ts";

/**
 * Open Graph images of the case study pages (slug "index" is the hub), rendered on request from
 * published data only. Outside /api, so crawlers may fetch them: the image is also the Article `image`.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const title =
    slug === "index" ? CASE_STUDIES_COPY.hub.h1 : (await getPublishedCaseStudy(slug))?.title;
  if (!title) return new Response("Not found", { status: 404 });
  return renderOgImage(title);
}
