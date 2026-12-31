/**
 * Merch order persistence (Supabase `merch_orders`).
 *
 * The Stripe webhook records every completed checkout here; the /admin dashboard
 * reads and updates them. All access uses the service-role client (bypasses RLS)
 * — never call these from the browser.
 *
 * Every function degrades gracefully: when Supabase isn't configured the writes
 * no-op (returning `{ ok: false }`) and reads return `[]`, so a missing database
 * can never crash the payment webhook.
 *
 * @packageDocumentation
 */

import type { MerchProvider } from '@/lib/types';
import { getSupabaseAdminClient } from '@/lib/supabase';
import { isMissingSchema } from '@/lib/merch/admin-products';
import { ORDER_STATUSES, type OrderStatus } from '@/lib/merch/order-status';

/** A shipping address, normalised from the Stripe session. */
export interface OrderShipping {
  name?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

/** One line of a persisted order (enriched from the trusted catalog). */
export interface MerchOrderLine {
  variantId: string;
  quantity: number;
  /** Parent product title. */
  title: string;
  /** Variant label, e.g. `M` or `iPhone 15`. */
  variantName: string;
  /** Trusted unit price in GBP. */
  unitPrice: number;
  /** Which provider fulfils this line. */
  provider: MerchProvider;
  /** Made-to-order store items: who to order it from. */
  supplier?: string;
  /** True when it's posted from our own stock. */
  fromStock?: boolean;
  /** Buyer personalisation value (e.g. their chosen number), when present. */
  custom?: string;
}

/** Input to {@link recordOrder} — the webhook's view of a paid checkout. */
export interface MerchOrderInput {
  stripeSessionId: string;
  email?: string;
  customerName?: string;
  /** Total charged, in integer pence. */
  amountTotalPence: number;
  currency: string;
  shipping: OrderShipping | null;
  lines: MerchOrderLine[];
  /** True when any line needs us to pack it or order it by hand. */
  needsManualFulfilment: boolean;
}

/** A persisted order row as read back for the admin dashboard. */
export interface MerchOrder extends MerchOrderInput {
  id: string;
  /** What the customer quotes, e.g. `AC-1F2E3D4C`. Null before the store migration. */
  orderNumber: string | null;
  /** Secret in the customer's tracking link. */
  accessToken: string | null;
  status: OrderStatus;
  carrier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  restockedAt: string | null;
  printifyOrderId: string | null;
  printifyStatus: string | null;
  notes: string | null;
  createdAt: string;
  fulfilledAt: string | null;
}

/** Result of a write. `created` is false when the row already existed. */
export interface RecordOrderResult {
  ok: boolean;
  created: boolean;
  /** The saved order, when `created`. */
  order: MerchOrder | null;
  error: string | null;
}

/** `fulfilled` is what orders were called before tracking existed. */
function toStatus(value: unknown): OrderStatus {
  if (value === 'fulfilled') return 'shipped';
  return ORDER_STATUSES.includes(value as OrderStatus) ? (value as OrderStatus) : 'new';
}

/** Map a DB row (snake_case) to the {@link MerchOrder} shape (camelCase). */
function fromRow(row: Record<string, unknown>): MerchOrder {
  return {
    id: String(row.id),
    stripeSessionId: String(row.stripe_session_id),
    email: (row.email as string) ?? undefined,
    customerName: (row.customer_name as string) ?? undefined,
    amountTotalPence: Number(row.amount_total_pence ?? 0),
    currency: (row.currency as string) ?? 'GBP',
    shipping: (row.shipping as OrderShipping) ?? null,
    lines: Array.isArray(row.line_items) ? (row.line_items as MerchOrderLine[]) : [],
    needsManualFulfilment: Boolean(row.needs_manual_fulfilment),
    orderNumber: (row.order_number as string) ?? null,
    accessToken: (row.access_token as string) ?? null,
    status: toStatus(row.status),
    carrier: (row.carrier as string) ?? null,
    trackingNumber: (row.tracking_number as string) ?? null,
    trackingUrl: (row.tracking_url as string) ?? null,
    shippedAt: (row.shipped_at as string) ?? null,
    deliveredAt: (row.delivered_at as string) ?? null,
    restockedAt: (row.restocked_at as string) ?? null,
    printifyOrderId: (row.printify_order_id as string) ?? null,
    printifyStatus: (row.printify_status as string) ?? null,
    notes: (row.notes as string) ?? null,
    createdAt: String(row.created_at),
    fulfilledAt: (row.fulfilled_at as string) ?? null,
  };
}

/**
 * Insert a completed order. Idempotent on `stripe_session_id`: a webhook Stripe
 * retries upserts the same row and reports `created: false` so the caller can
 * avoid sending a duplicate notification email.
 */
export async function recordOrder(input: MerchOrderInput): Promise<RecordOrderResult> {
  const admin = getSupabaseAdminClient();
  if (!admin) return { ok: false, created: false, order: null, error: 'Supabase not configured.' };

  const { data, error } = await admin
    .from('merch_orders')
    .upsert(
      {
        stripe_session_id: input.stripeSessionId,
        email: input.email ?? null,
        customer_name: input.customerName ?? null,
        amount_total_pence: input.amountTotalPence,
        currency: input.currency,
        shipping: input.shipping,
        line_items: input.lines,
        needs_manual_fulfilment: input.needsManualFulfilment,
      },
      { onConflict: 'stripe_session_id', ignoreDuplicates: true },
    )
    .select('*');

  if (error) return { ok: false, created: false, order: null, error: error.message };
  // With ignoreDuplicates, a conflicting (already-seen) session returns no rows.
  const row = data?.[0];
  return { ok: true, created: Boolean(row), order: row ? fromRow(row) : null, error: null };
}

/** Attach the Printify order id/status to an order after auto-fulfilment. */
export async function attachPrintifyResult(
  stripeSessionId: string,
  printify: { id?: number | string; status?: string },
): Promise<void> {
  const admin = getSupabaseAdminClient();
  if (!admin) return;
  await admin
    .from('merch_orders')
    .update({
      printify_order_id: printify.id != null ? String(printify.id) : null,
      printify_status: printify.status ?? null,
    })
    .eq('stripe_session_id', stripeSessionId);
}

/** List orders, newest first, for the admin dashboard. */
export async function listOrders(limit = 100): Promise<MerchOrder[]> {
  const admin = getSupabaseAdminClient();
  if (!admin) return [];
  const { data, error } = await admin
    .from('merch_orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  // An outage must not look like "no orders".
  if (error) throw new Error(`Could not read orders: ${error.message}`);
  return data.map(fromRow);
}

/** Find one order by its tracking-link secret or its Stripe session id. */
export async function findOrder(by: { token: string } | { sessionId: string }): Promise<MerchOrder | null> {
  const admin = getSupabaseAdminClient();
  if (!admin) return null;
  const query = admin.from('merch_orders').select('*');
  const { data } = await ('token' in by
    ? query.eq('access_token', by.token)
    : query.eq('stripe_session_id', by.sessionId)
  ).maybeSingle();
  return data ? fromRow(data) : null;
}

/** Find an order from what a customer can type. Both have to match. */
export async function findOrderByNumber(orderNumber: string, email: string): Promise<MerchOrder | null> {
  const admin = getSupabaseAdminClient();
  if (!admin) return null;
  const { data } = await admin.from('merch_orders').select('*').eq('order_number', orderNumber.trim().toUpperCase());
  const wanted = email.trim().toLowerCase();
  const row = data?.find((r) => String(r.email ?? '').toLowerCase() === wanted);
  return wanted && row ? fromRow(row) : null;
}

export interface OrderUpdate {
  status: OrderStatus;
  carrier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  notes: string | null;
}

/** Save an order's progress. Shipped/delivered dates are stamped the first time. */
export async function updateOrder(
  id: string,
  update: OrderUpdate,
): Promise<{ ok: true; order: MerchOrder } | { ok: false; error: string }> {
  const admin = getSupabaseAdminClient();
  if (!admin) return { ok: false, error: 'Supabase isn’t connected.' };
  const { data: before, error: readError } = await admin.from('merch_orders').select('*').eq('id', id).maybeSingle();
  if (readError || !before) return { ok: false, error: readError?.message ?? 'Order not found.' };

  const now = new Date().toISOString();
  const sent = update.status === 'shipped' || update.status === 'delivered';
  const { data, error } = await admin
    .from('merch_orders')
    .update({
      status: update.status,
      carrier: update.carrier,
      tracking_number: update.trackingNumber,
      tracking_url: update.trackingUrl,
      notes: update.notes,
      shipped_at: sent ? (before.shipped_at ?? now) : null,
      delivered_at: update.status === 'delivered' ? (before.delivered_at ?? now) : null,
      fulfilled_at: sent ? (before.fulfilled_at ?? now) : null,
    })
    .eq('id', id)
    .select('*')
    .single();
  if (error) {
    return {
      ok: false,
      error: isMissingSchema(error)
        ? 'Order tracking needs supabase/migrations/20261231_store.sql to be run first.'
        : error.message,
    };
  }
  return { ok: true, order: fromRow(data) };
}

/** Put an order's items back in stock. Does nothing the second time. */
export async function restockOrder(id: string): Promise<boolean> {
  const admin = getSupabaseAdminClient();
  if (!admin) return false;
  const { data, error } = await admin.rpc('store_restock_order', { p_order: id });
  return !error && data === true;
}

/** Mark an order refunded, from Stripe. */
export async function markRefunded(stripeSessionId: string): Promise<void> {
  const admin = getSupabaseAdminClient();
  if (!admin) return;
  const { error } = await admin
    .from('merch_orders')
    .update({ status: 'refunded' })
    .eq('stripe_session_id', stripeSessionId);
  if (error) throw new Error(`Could not mark ${stripeSessionId} refunded: ${error.message}`);
}
