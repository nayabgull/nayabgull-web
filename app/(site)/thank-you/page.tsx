import type { Metadata } from "next";

import { ThankYouPage } from "@/components/sections/ThankYouPage.tsx";
import { thankYou } from "@/content/thank-you.ts";
import { THANK_YOU_PATH } from "@/lib/leads/fields.ts";
import { pageMetadata } from "@/lib/seo/metadata.ts";

export function generateMetadata(): Metadata {
  return pageMetadata({ ...thankYou.meta, path: THANK_YOU_PATH, noindex: true });
}

export default function Page() {
  return <ThankYouPage content={thankYou} />;
}
