/**
 * Store products as the database holds them: reads for the shop and /admin, and
 * the writes behind the admin forms. Server-only (service-role client).
 */

import type { Product, ProductPersonalization, ProductVariant } from '@/lib/types';
import { getSupabaseAdminClient } from '@/lib/supabase';

export type ProductStatus = 'draft' | 'active' | 'coming_soon' | 'archived';

export interface VariantRow {
  id: string;
  sku: string | null;
  name: string;
  size: string | null;
  color: string | null;
  price_pence: number;
  stock: number | null;
  available: boolean;
  image: string | null;
  gtin: string | null;
  mpn: string | null;
  position: number;
}

export interface ProductRow {
  id: string;
  handle: string;
  title: string;
  subtitle: string | null;
  description: string;
  category: string;
  status: ProductStatus;
  fulfilment: 'stock' | 'made_to_order';
  supplier: string | null;
  images: string[];
  tags: string[];
  badge: string | null;
  featured: boolean;
  sort_order: number;
  highlights: string[];
  features: { title: string; body: string; image?: string }[];
  specs: { label: string; value: string }[];
  box_contents: string[];
  compatibility: string[];
  faqs: { q: string; a: string }[];
  video_url: string | null;
  aio_features: string[];
  personalization: ProductPersonalization | null;
  shipping_pence: number | null;
  dispatch_note: string | null;
  brand: string | null;
  google_category: string | null;
  google_feed: boolean;
  updated_at: string;
  store_variants: VariantRow[];
}

/** What the form sends: a product without its server-owned fields. */
export type ProductInput = Omit<ProductRow, 'id' | 'updated_at' | 'store_variants'>;
/** `stock_was` is the count the operator was looking at; see store_set_stock. */
export type VariantInput = Omit<VariantRow, 'id'> & { id: string | null; stock_was: number | null };

const FALLBACK_IMAGE = '/brand/about.png';

/** True when the store migration hasn't been run on this database yet. */
export function isMissingSchema(error: { code?: string } | null): boolean {
  return ['PGRST200', 'PGRST205', 'PGRST202', 'PGRST204', '42P01', '42703', '42883'].includes(error?.code ?? '');
}

function toVariant(v: VariantRow): ProductVariant {
  return {
    id: `store:${v.id}`,
    name: v.name,
    size: v.size ?? undefined,
    color: v.color ?? undefined,
    price: v.price_pence / 100,
    available: v.available && (v.stock === null || v.stock > 0),
    stock: v.stock ?? undefined,
    image: v.image ?? undefined,
    sku: v.sku ?? undefined,
    gtin: v.gtin ?? undefined,
    mpn: v.mpn ?? undefined,
  };
}

/** A database row in the shape the shop, cart and checkout already use. */
export function toProduct(row: ProductRow): Product {
  const comingSoon = row.status === 'coming_soon';
  const variants = row.store_variants
    .map(toVariant)
    .map((v) => (comingSoon ? { ...v, available: false } : v));
  return {
    id: `store:${row.id}`,
    handle: row.handle,
    title: row.title,
    description: row.description,
    provider: 'store',
    images: row.images.length ? row.images : [FALLBACK_IMAGE],
    priceFrom: variants.length ? Math.min(...variants.map((v) => v.price)) : 0,
    currency: 'GBP',
    variants,
    category: row.category,
    tags: row.tags,
    personalization: row.personalization ?? undefined,
    subtitle: row.subtitle ?? undefined,
    fulfilment: row.fulfilment,
    supplier: row.supplier ?? undefined,
    comingSoon,
    featured: row.featured,
    badge: row.badge ?? undefined,
    highlights: row.highlights,
    features: row.features,
    specs: row.specs,
    boxContents: row.box_contents,
    compatibility: row.compatibility,
    faqs: row.faqs,
    videoUrl: row.video_url ?? undefined,
    aioFeatures: row.aio_features,
    shippingPence: row.shipping_pence ?? undefined,
    dispatchNote: row.dispatch_note ?? undefined,
    brand: row.brand ?? undefined,
    googleCategory: row.google_category ?? undefined,
    googleFeed: row.google_feed,
    updatedAt: row.updated_at,
  };
}

export interface ProductListResult {
  rows: ProductRow[];
  /** False when Supabase isn't connected or the store migration hasn't run. */
  ready: boolean;
}

/**
 * Every product, any status, in shop order.
 *
 * @throws when the database is set up but can't be read. Callers must not treat
 *         an outage as an empty shop.
 */
export async function listProductRows(): Promise<ProductListResult> {
  const db = getSupabaseAdminClient();
  if (!db) return { rows: [], ready: false };
  const { data, error } = await db
    .from('store_products')
    .select('*, store_variants(*)')
    .order('featured', { ascending: false })
    .order('sort_order')
    .order('created_at', { ascending: false })
    .order('position', { referencedTable: 'store_variants' });
  if (error) {
    if (isMissingSchema(error)) return { rows: [], ready: false };
    throw new Error(`Could not read store products: ${error.message}`);
  }
  return { rows: data as unknown as ProductRow[], ready: true };
}

export async function getProductRow(id: string): Promise<ProductRow | null> {
  return (await listProductRows()).rows.find((r) => r.id === id) ?? null;
}

export type SaveResult = { ok: true; id: string } | { ok: false; error: string };

function friendly(error: { code?: string; message: string }): string {
  if (isMissingSchema(error)) return 'The store tables are missing. Run supabase/migrations/20261231_store.sql first.';
  if (error.code === '23505') {
    return error.message.includes('sku')
      ? 'Another product already uses one of those SKUs.'
      : 'Another product already uses that web address.';
  }
  return error.message;
}

export async function saveProduct(
  id: string | null,
  product: ProductInput,
  variants: VariantInput[],
): Promise<SaveResult> {
  const db = getSupabaseAdminClient();
  if (!db) return { ok: false, error: 'Supabase isn’t connected.' };
  const { data, error } = await db.rpc('store_save_product', { p_id: id, p: product, p_variants: variants });
  return error ? { ok: false, error: friendly(error) } : { ok: true, id: String(data) };
}

export async function deleteProduct(id: string): Promise<string | null> {
  const db = getSupabaseAdminClient();
  if (!db) return 'Supabase isn’t connected.';
  const { error } = await db.from('store_products').delete().eq('id', id);
  return error ? friendly(error) : null;
}

/** Change one variant's stock from the list page. Returns the resulting count. */
export async function setVariantStock(
  id: string,
  stock: number | null,
  was: number | null,
): Promise<{ ok: true; stock: number | null } | { ok: false; error: string }> {
  const db = getSupabaseAdminClient();
  if (!db) return { ok: false, error: 'Supabase isn’t connected.' };
  const { data, error } = await db.rpc('store_set_stock', { p_variant: id, p_new: stock, p_was: was });
  return error ? { ok: false, error: friendly(error) } : { ok: true, stock: data as number | null };
}

/** A one-time link the browser uploads a photo to, and where it will live. */
export async function createPhotoUpload(
  extension: string,
): Promise<{ ok: true; uploadUrl: string; publicUrl: string } | { ok: false; error: string }> {
  const db = getSupabaseAdminClient();
  if (!db) return { ok: false, error: 'Supabase isn’t connected.' };
  const path = `products/${crypto.randomUUID()}.${extension}`;
  const bucket = db.storage.from('store');
  const { data, error } = await bucket.createSignedUploadUrl(path);
  if (error) return { ok: false, error: `Could not start the upload: ${error.message}` };
  return { ok: true, uploadUrl: data.signedUrl, publicUrl: bucket.getPublicUrl(path).data.publicUrl };
}
