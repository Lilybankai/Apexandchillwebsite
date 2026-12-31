/**
 * `POST /api/admin/products/import` — copy the hand-coded Tapstitch range into
 * the store, so it can be edited in /admin like everything else. Skips any
 * product already there, so it's safe to press twice.
 */

import { NextResponse } from 'next/server';
import { listProductRows, saveProduct } from '@/lib/merch/admin-products';
import { revalidateStore } from '@/lib/merch/revalidate';
import { TAPSTITCH_CATALOG } from '@/lib/merch/tapstitch';

export async function POST(): Promise<NextResponse> {
  const existing = new Set((await listProductRows()).rows.map((r) => r.handle));
  let added = 0;
  for (const p of TAPSTITCH_CATALOG) {
    if (existing.has(p.handle)) continue;
    const saved = await saveProduct(
      null,
      {
        handle: p.handle,
        title: p.title,
        subtitle: null,
        description: p.description,
        category: p.category,
        status: 'active',
        fulfilment: 'made_to_order',
        supplier: 'Tapstitch',
        images: p.images,
        tags: p.tags,
        badge: null,
        featured: false,
        sort_order: 0,
        highlights: [],
        features: [],
        specs: [],
        box_contents: [],
        compatibility: [],
        faqs: [],
        video_url: null,
        aio_features: [],
        personalization: p.personalization ?? null,
        shipping_pence: null,
        dispatch_note: null,
        brand: null,
        google_category: p.category === 'Hoodies' || p.category === 'T-Shirts' ? 'Apparel & Accessories > Clothing' : null,
        google_feed: true,
      },
      p.variants.map((v, position) => ({
        id: null,
        sku: null,
        name: v.name,
        size: v.size ?? null,
        color: v.color ?? null,
        price_pence: Math.round(v.price * 100),
        stock: null,
        stock_was: null,
        available: v.available,
        image: v.image ?? null,
        gtin: null,
        mpn: null,
        position,
      })),
    );
    if (!saved.ok) return NextResponse.json({ error: saved.error, added }, { status: 409 });
    added += 1;
  }
  revalidateStore();
  return NextResponse.json({ added });
}
