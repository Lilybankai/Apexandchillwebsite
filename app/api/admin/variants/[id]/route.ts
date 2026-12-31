/** `PATCH /api/admin/variants/[id]` — set one option's stock: `{ stock, was }`. */

import { NextResponse } from 'next/server';
import { setVariantStock } from '@/lib/merch/admin-products';
import { isUuid } from '@/lib/merch/product-input';
import { revalidateStore } from '@/lib/merch/revalidate';

const isCount = (v: unknown): v is number => Number.isInteger(v) && Math.abs(v as number) <= 100_000;

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { stock?: unknown; was?: unknown } | null;
  if (!isUuid(id) || !isCount(body?.stock)) {
    return NextResponse.json({ error: 'Stock needs to be a whole number.' }, { status: 400 });
  }
  const result = await setVariantStock(id, body.stock, isCount(body.was) ? body.was : null);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
  revalidateStore();
  return NextResponse.json({ stock: result.stock });
}
