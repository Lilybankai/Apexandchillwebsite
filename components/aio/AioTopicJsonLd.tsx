import { JsonLd } from "@/components/aio/JsonLd";
import type { AioPageKey } from "@/lib/aio-pages";
import { buildAioBreadcrumbJsonLd, buildAioTopicSoftwareJsonLd, buildAioWebPageJsonLd } from "@/lib/aio-seo";

/**
 * A topic page's structured data: its breadcrumb, the page itself, and the
 * app as this page describes it (SoftwareApplication, with the features the
 * page is about). The FAQPage block comes from `AioFaq` with the questions it
 * shows.
 */
export function AioTopicJsonLd({
  page,
  features,
}: {
  page: Exclude<AioPageKey, "overview">;
  features: readonly string[];
}) {
  return (
    <>
      <JsonLd data={buildAioBreadcrumbJsonLd(page)} />
      <JsonLd data={buildAioWebPageJsonLd(page)} />
      <JsonLd data={buildAioTopicSoftwareJsonLd(page, features)} />
    </>
  );
}
