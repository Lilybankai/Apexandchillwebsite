/**
 * The store's catalogue: products managed in /admin, plus any print-on-demand
 * ones that haven't been moved there. The shop, checkout, sitemap and Google
 * feed all read it from here, so there is one answer to what a variant is and
 * what it costs. The client is never trusted for either.
 *
 * Server-only.
 *
 * @packageDocumentation
 */

import type { Product, ProductVariant } from '@/lib/types';
import { listProductRows, toProduct, type ProductListResult } from '@/lib/merch/admin-products';
import { fetchTapstitchProducts } from '@/lib/merch/tapstitch';
import { fetchPrintifyProducts } from '@/lib/merch/printify';
import { mergeCatalogs } from '@/lib/merch/catalog';

/** A trusted, server-side view of a variant plus its parent product. */
export interface CatalogEntry {
  product: Product;
  variant: ProductVariant;
}

/**
 * During a build a database outage mustn't stop the deploy. Anywhere else it
 * throws: pages then keep their last good copy, and checkout refuses rather
 * than selling from a half-loaded list.
 */
async function loadRows(): Promise<ProductListResult> {
  try {
    return await listProductRows();
  } catch (err) {
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw err;
    console.error('[store] building without store products:', err);
    return { rows: [], ready: false };
  }
}

/**
 * Every product in the store. A product in /admin replaces a print-on-demand
 * one with the same handle even when it's a draft or archived, so hiding it
 * there hides it everywhere. Placeholder products are never included.
 *
 * @param includeHidden - Also return drafts and archived products, for naming
 *        items on an order that was paid just as one was taken down.
 */
export async function loadMergedCatalog({ includeHidden = false } = {}): Promise<Product[]> {
  const [{ rows }, tapstitch, printify] = await Promise.all([
    loadRows(),
    fetchTapstitchProducts(),
    fetchPrintifyProducts(),
  ]);
  const managed = new Set(rows.map((r) => r.handle));
  const own = rows
    .filter((r) => includeHidden || r.status === 'active' || r.status === 'coming_soon')
    .map(toProduct);
  const onDemand = mergeCatalogs(tapstitch.data, printify.data).filter(
    (p) => p.provider !== 'sample' && !managed.has(p.handle),
  );
  return [...own, ...onDemand];
}

/** Index a product list by variant id. */
export function buildVariantIndex(catalog: Product[]): Map<string, CatalogEntry> {
  const index = new Map<string, CatalogEntry>();
  for (const product of catalog) {
    for (const variant of product.variants) index.set(variant.id, { product, variant });
  }
  return index;
}

/** Load the catalogue and return its variant index. */
export async function loadVariantIndex(options?: { includeHidden?: boolean }): Promise<Map<string, CatalogEntry>> {
  return buildVariantIndex(await loadMergedCatalog(options));
}
