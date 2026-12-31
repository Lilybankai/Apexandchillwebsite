/** `POST /api/admin/products` — add a product. Gated by the admin middleware. */

import { NextResponse } from 'next/server';
import { saveProduct } from '@/lib/merch/admin-products';
import { parseProduct } from '@/lib/merch/product-input';
import { revalidateStore } from '@/lib/merch/revalidate';

export async function POST(request: Request): Promise<NextResponse> {
  const parsed = parseProduct(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const saved = await saveProduct(null, parsed.product, parsed.variants);
  if (!saved.ok) return NextResponse.json({ error: saved.error }, { status: 409 });
  revalidateStore();
  return NextResponse.json({ id: saved.id });
}
