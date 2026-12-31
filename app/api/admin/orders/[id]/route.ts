/**
 * `PATCH /api/admin/orders/[id]` — move an order along: status, courier,
 * tracking and notes, optionally emailing the customer or putting the items
 * back in stock. Gated by the admin middleware.
 */

import { NextResponse } from 'next/server';
import { trackingUrlFor, CARRIERS } from '@/lib/merch/carriers';
import { sendShippedEmail } from '@/lib/merch/order-email';
import { ORDER_STATUSES, type OrderStatus } from '@/lib/merch/order-status';
import { restockOrder, updateOrder } from '@/lib/merch/orders';
import { isUuid } from '@/lib/merch/product-input';
import { revalidateStore } from '@/lib/merch/revalidate';

export const runtime = 'nodejs';

const text = (v: unknown, max: number): string | null => (typeof v === 'string' && v.trim().slice(0, max)) || null;

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const status = body?.status as OrderStatus;
  if (!isUuid(id) || !body || !ORDER_STATUSES.includes(status)) {
    return NextResponse.json({ error: 'Unknown order or status.' }, { status: 400 });
  }

  const carrier = text(body.carrier, 40);
  if (carrier && !(carrier in CARRIERS)) return NextResponse.json({ error: 'Unknown courier.' }, { status: 400 });
  const trackingNumber = text(body.trackingNumber, 80);
  const pasted = text(body.trackingUrl, 500);
  if (pasted && !/^https:\/\/[^\s"'<>]+$/.test(pasted)) {
    return NextResponse.json({ error: 'The tracking link needs to start with https://' }, { status: 400 });
  }

  const result = await updateOrder(id, {
    status,
    carrier,
    trackingNumber,
    trackingUrl: pasted ?? trackingUrlFor(carrier, trackingNumber),
    notes: text(body.notes, 2000),
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });

  const emailed = body.notify === true && status === 'shipped' ? await sendShippedEmail(result.order) : null;
  let restocked: boolean | null = null;
  if (body.restock === true && (status === 'cancelled' || status === 'refunded')) {
    restocked = await restockOrder(id);
    revalidateStore();
  }
  return NextResponse.json({ emailed, restocked });
}
