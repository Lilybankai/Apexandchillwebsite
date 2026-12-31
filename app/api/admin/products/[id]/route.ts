/** Save or delete one product. Gated by the admin middleware. */

import { NextResponse } from 'next/server';
import { deleteProduct, saveProduct } from '@/lib/merch/admin-products';
import { isUuid, parseProduct } from '@/lib/merch/product-input';
import { revalidateStore } from '@/lib/merch/revalidate';

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context): Promise<NextResponse> {
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: 'Unknown product.' }, { status: 404 });
  const parsed = parseProduct(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const saved = await saveProduct(id, parsed.product, parsed.variants);
  if (!saved.ok) return NextResponse.json({ error: saved.error }, { status: 409 });
  revalidateStore();
  return NextResponse.json({ id: saved.id });
}

export async function DELETE(_request: Request, { params }: Context): Promise<NextResponse> {
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: 'Unknown product.' }, { status: 404 });
  const error = await deleteProduct(id);
  if (error) return NextResponse.json({ error }, { status: 409 });
  revalidateStore();
  return NextResponse.json({ ok: true });
}
