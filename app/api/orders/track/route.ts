/**
 * `POST /api/orders/track` — swap an order number and email for the order's
 * private tracking link. Posted rather than put in a URL, so the email address
 * never reaches analytics or logs.
 */

import { NextResponse } from 'next/server';
import { findOrderByNumber } from '@/lib/merch/orders';

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json().catch(() => null)) as { order?: unknown; email?: unknown } | null;
  const order =
    typeof body?.order === 'string' && typeof body.email === 'string'
      ? await findOrderByNumber(body.order.slice(0, 40), body.email.slice(0, 254))
      : null;
  if (!order?.accessToken) {
    return NextResponse.json(
      { error: 'We can’t find an order with that number and email. Check both against your confirmation email.' },
      { status: 404 },
    );
  }
  return NextResponse.json({ token: order.accessToken });
}
