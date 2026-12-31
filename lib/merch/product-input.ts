/** Checks and tidies what the admin product form posts, before it's saved. */

import type { ProductInput, VariantInput } from '@/lib/merch/admin-products';
import { slugify } from '@/lib/merch/catalog';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID.test(v);

/** Hosts next/image is allowed to load from; anything else would break the page. */
const IMAGE_HOSTS = /^https:\/\/([\w-]+\.supabase\.co|files\.tapstitch\.com|([\w-]+\.)*cdn\.tapstitch\.com|([\w-]+\.)*printify\.com)\//;
const isImage = (v: string) => IMAGE_HOSTS.test(v) || /^\/(?!\/)[\w\-./]+$/.test(v);

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v.slice(0, 200) : []);
const text = (v: unknown, max = 300): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const orNull = (v: unknown, max?: number): string | null => text(v, max) || null;
const texts = (v: unknown, max?: number): string[] => arr(v).map((x) => text(x, max)).filter(Boolean);
const pence = (v: unknown): number | null =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 1_000_000 ? v : null;
const count = (v: unknown): number | null =>
  typeof v === 'number' && Number.isInteger(v) && Math.abs(v) <= 100_000 ? v : null;

function oneOf<T extends string>(v: unknown, options: readonly T[], fallback: T): T {
  return options.includes(v as T) ? (v as T) : fallback;
}

export type ParsedProduct =
  | { ok: true; product: ProductInput; variants: VariantInput[] }
  | { ok: false; error: string };

export function parseProduct(body: unknown): ParsedProduct {
  const p = obj(obj(body).product);
  const fail = (error: string): ParsedProduct => ({ ok: false, error });

  const title = text(p.title, 150);
  if (!title) return fail('Give the product a name.');
  const handle = slugify(text(p.handle) || title);
  if (!handle) return fail('The web address needs at least one letter or number.');

  const images = texts(p.images, 1000);
  const features = arr(p.features)
    .map(obj)
    .map((f) => ({ title: text(f.title, 150), body: text(f.body, 3000), image: text(f.image, 1000) || undefined }))
    .filter((f) => f.title || f.body);
  const rawVariants = arr(obj(body).variants).map(obj);
  const badImage = [...images, ...features.map((f) => f.image), ...rawVariants.map((v) => text(v.image, 1000))].find(
    (src) => src && !isImage(src),
  );
  if (badImage) return fail(`This photo can’t be used from another website: ${badImage}. Upload it instead.`);

  const videoUrl = orNull(p.video_url);
  if (videoUrl && !youtubeId(videoUrl)) return fail('The video needs to be a YouTube link.');

  const status = oneOf(p.status, ['draft', 'active', 'coming_soon', 'archived'] as const, 'draft');
  const fulfilment = oneOf(p.fulfilment, ['stock', 'made_to_order'] as const, 'stock');

  if (rawVariants.length === 0) return fail('Add at least one option with a price.');
  const variants: VariantInput[] = [];
  for (const [position, v] of rawVariants.entries()) {
    const name = text(v.name, 100) || 'Standard';
    const price = pence(v.price_pence);
    if (!price) return fail(`Set a price for “${name}”.`);
    const stock = fulfilment === 'stock' ? count(v.stock) : null;
    if (fulfilment === 'stock' && stock === null) return fail(`Set how many “${name}” you have in stock (0 is fine).`);
    const gtin = text(v.gtin, 20).replace(/\s/g, '');
    if (gtin && !/^(\d{8}|\d{12,14})$/.test(gtin)) return fail(`The barcode for “${name}” should be 8, 12, 13 or 14 digits.`);
    variants.push({
      id: isUuid(v.id) ? v.id : null,
      sku: orNull(v.sku, 50),
      name,
      size: orNull(v.size, 40),
      color: orNull(v.color, 40),
      price_pence: price,
      stock,
      stock_was: count(v.stock_was),
      available: v.available !== false,
      image: orNull(v.image, 1000),
      gtin: gtin || null,
      mpn: orNull(v.mpn, 70),
      position,
    });
  }
  if ((status === 'active' || status === 'coming_soon') && images.length === 0) {
    return fail('Add at least one photo before putting this in the store.');
  }

  const custom = obj(p.personalization);
  const customLabel = text(custom.label, 60);
  return {
    ok: true,
    variants,
    product: {
      handle,
      title,
      subtitle: orNull(p.subtitle, 200),
      description: text(p.description, 10_000),
      category: text(p.category, 60) || 'Accessories',
      status,
      fulfilment,
      supplier: orNull(p.supplier, 60),
      images,
      tags: texts(p.tags, 40).map((t) => t.toLowerCase()),
      badge: orNull(p.badge, 30),
      featured: p.featured === true,
      sort_order: count(p.sort_order) ?? 0,
      highlights: texts(p.highlights),
      features,
      specs: arr(p.specs)
        .map(obj)
        .map((s) => ({ label: text(s.label, 100), value: text(s.value, 500) }))
        .filter((s) => s.label && s.value),
      box_contents: texts(p.box_contents),
      compatibility: texts(p.compatibility),
      faqs: arr(p.faqs)
        .map(obj)
        .map((f) => ({ q: text(f.q, 300), a: text(f.a, 3000) }))
        .filter((f) => f.q && f.a),
      video_url: videoUrl,
      aio_features: texts(p.aio_features, 60),
      personalization: customLabel
        ? {
            label: customLabel,
            required: custom.required !== false,
            maxLength: Math.min(32, Math.max(1, count(custom.maxLength) ?? 32)),
            placeholder: text(custom.placeholder, 60) || undefined,
          }
        : null,
      shipping_pence: pence(p.shipping_pence),
      dispatch_note: orNull(p.dispatch_note, 200),
      brand: orNull(p.brand, 70),
      google_category: orNull(p.google_category, 300),
      google_feed: p.google_feed !== false,
    },
  };
}

/** The video id in a YouTube link, or null when it isn't one. */
export function youtubeId(url: string): string | null {
  return (
    /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(url)?.[1] ??
    null
  );
}
