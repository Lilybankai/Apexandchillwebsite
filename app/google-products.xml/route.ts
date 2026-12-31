/**
 * `/google-products.xml` — the product feed Google Merchant Center fetches on a
 * schedule. If the catalogue can't be read this errors rather than serving an
 * empty feed, which would take every listing down.
 */

import { buildGoogleFeed } from '@/lib/merch/google';
import { loadMergedCatalog } from '@/lib/merch/store';

export const revalidate = 3600;

export async function GET(): Promise<Response> {
  return new Response(buildGoogleFeed(await loadMergedCatalog()), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
