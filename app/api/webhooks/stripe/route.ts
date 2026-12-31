/**
 * `POST /api/webhooks/stripe` — Stripe webhook receiver + fulfilment.
 *
 * Stripe calls this endpoint after a payment. We verify the signature with
 * `STRIPE_WEBHOOK_SECRET`, then record the paid order (which also takes its items
 * out of stock), email the operator and the customer, and push any Printify items
 * to Printify. A full refund in Stripe marks the order refunded.
 *
 * ── OPERATOR: GOING LIVE ─────────────────────────────────────────────────────
 *  1. Deploy the site, then in the Stripe Dashboard → Developers → Webhooks add
 *     an endpoint pointing at your production URL:
 *
 *         https://<your-domain>/api/webhooks/stripe
 *
 *     (Use the FINAL canonical host — if the site redirects to `www.`, point
 *     Stripe at the `www.` URL; Stripe does not follow redirects.)
 *  2. Subscribe it to `checkout.session.completed`,
 *     `checkout.session.async_payment_succeeded` and `charge.refunded`, and copy the
 *     signing secret (`whsec_…`) into `.env.local` as STRIPE_WEBHOOK_SECRET.
 *  3. Printify orders are created but NOT sent to production by default (review
 *     + send from the Printify dashboard). Set `PRINTIFY_AUTO_CONFIRM=true` to
 *     fulfil automatically. Everything else is packed or ordered by hand from
 *     /admin.
 *
 * ── RELIABILITY NOTES ────────────────────────────────────────────────────────
 *  - The raw request body is read verbatim for signature verification (do NOT
 *    parse it first — that would break the signature).
 *  - We pass the Stripe session id as Printify's `external_id`, so a webhook
 *    that Stripe retries won't create duplicate Printify orders.
 *  - An order that can't be saved is emailed to the operator at once, and we
 *    answer 500 so Stripe keeps retrying until it is saved. Saving is idempotent
 *    on the session id, so a retry never duplicates an order or its stock.
 *  - A Printify failure after that is logged and still returns 200: the order is
 *    in /admin, flagged with no Printify id.
 *
 * @packageDocumentation
 */

import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripe as stripeEnv, isConfigured } from '@/lib/env';
import { decodeCartMetadata } from '@/lib/merch/cart-metadata';
import { loadVariantIndex, type CatalogEntry } from '@/lib/merch/store';
import {
  recordOrder,
  attachPrintifyResult,
  markRefunded,
  type MerchOrder,
  type MerchOrderLine,
  type OrderShipping,
  type RecordOrderResult,
} from '@/lib/merch/orders';
import { sendOrderConfirmation, sendOrderNotification } from '@/lib/merch/order-email';
import { revalidateStore } from '@/lib/merch/revalidate';
import {
  createPrintifyOrder,
  type PrintifyOrderItem,
  type PrintifyRecipient,
} from '@/lib/merch/printify';

// Stripe signature verification needs the Node runtime (crypto) and the raw,
// unbuffered body — never the Edge runtime or a cached/static response.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Loose shape of the shipping block, tolerant to Stripe API-version drift. */
interface ShippingLike {
  name?: string | null;
  address?: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  } | null;
}

const PRINTIFY_PREFIX = 'printify:';

/** Pull the shipping details off a session across Stripe API-version shapes. */
function shippingOf(session: Stripe.Checkout.Session): ShippingLike | null {
  const s = session as unknown as {
    shipping_details?: ShippingLike | null;
    collected_information?: { shipping_details?: ShippingLike | null } | null;
  };
  return s.shipping_details ?? s.collected_information?.shipping_details ?? null;
}

/** Split a full name into first / last for Printify's `address_to`. */
function splitName(name: string | undefined): { first_name?: string; last_name?: string } {
  const trimmed = (name ?? '').trim();
  if (!trimmed) return {};
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return { first_name: parts[0] };
  return { first_name: parts.slice(0, -1).join(' '), last_name: parts[parts.length - 1] };
}

/** Build a Printify recipient from a completed Checkout Session. */
function recipientOf(session: Stripe.Checkout.Session): PrintifyRecipient {
  const shipping = shippingOf(session);
  const customer = session.customer_details;
  return {
    ...splitName(shipping?.name ?? customer?.name ?? undefined),
    email: customer?.email ?? undefined,
    phone: customer?.phone ?? undefined,
    country: shipping?.address?.country ?? undefined,
    region: shipping?.address?.state ?? undefined,
    address1: shipping?.address?.line1 ?? undefined,
    address2: shipping?.address?.line2 ?? undefined,
    city: shipping?.address?.city ?? undefined,
    zip: shipping?.address?.postal_code ?? undefined,
  };
}

/** Normalise the session shipping into the persisted order-record shape. */
function orderShippingOf(session: Stripe.Checkout.Session): OrderShipping | null {
  const shipping = shippingOf(session);
  const customer = session.customer_details;
  const name = shipping?.name ?? customer?.name ?? undefined;
  const addr = shipping?.address;
  if (!name && !addr) return null;
  return {
    name: name ?? undefined,
    address1: addr?.line1 ?? undefined,
    address2: addr?.line2 ?? undefined,
    city: addr?.city ?? undefined,
    state: addr?.state ?? undefined,
    postalCode: addr?.postal_code ?? undefined,
    country: addr?.country ?? undefined,
  };
}

/**
 * Parse a checkout variant id into a Printify order line. Our ids are
 * `printify:<product_id>:<variant_id>` (the variant id is numeric). Returns null
 * for sample/malformed ids so they route to manual fulfilment instead.
 */
function parsePrintifyItem(variantId: string, quantity: number): PrintifyOrderItem | null {
  if (!variantId.startsWith(PRINTIFY_PREFIX)) return null;
  const rest = variantId.slice(PRINTIFY_PREFIX.length);
  const sep = rest.lastIndexOf(':');
  if (sep <= 0) return null; // no product/variant split (e.g. a sample id)
  const productId = rest.slice(0, sep);
  const variant = Number(rest.slice(sep + 1));
  if (!productId || !Number.isInteger(variant) || variant <= 0) return null;
  return { product_id: productId, variant_id: variant, quantity };
}

/** Names and prices as Stripe charged them, in basket order. */
async function stripeLines(stripe: Stripe, sessionId: string): Promise<{ name?: string; price?: number }[]> {
  try {
    const items = await stripe.checkout.sessions.listLineItems(sessionId, { limit: 100 });
    return items.data.map((i) => ({
      name: i.description ?? undefined,
      price: i.price?.unit_amount != null ? i.price.unit_amount / 100 : undefined,
    }));
  } catch {
    return [];
  }
}

/**
 * Fulfil a paid session: record the order, send the emails, then auto-push any
 * Printify items. Everything else is flagged for the operator to pack or order.
 *
 * @throws when the order couldn't be saved, so that Stripe tries again.
 */
async function fulfilSession(stripe: Stripe, session: Stripe.Checkout.Session): Promise<void> {
  // Bank-style payments complete checkout before the money arrives. Those come
  // back as `async_payment_succeeded` once it has.
  if (session.payment_status === 'unpaid') return;

  const cart = decodeCartMetadata(session.metadata);
  if (cart.length === 0) {
    console.warn(`[stripe-webhook] session ${session.id} had no decodable cart metadata; nothing to fulfil.`);
    return;
  }

  // Enrich each cart line with trusted product/variant detail from the catalog,
  // and split into auto-fulfillable Printify items vs. ones we handle.
  // If the catalogue can't be read, carry on far enough to email the operator.
  let index = new Map<string, CatalogEntry>();
  let catalogueError: string | null = null;
  try {
    index = await loadVariantIndex({ includeHidden: true });
  } catch (err) {
    catalogueError = err instanceof Error ? err.message : 'unknown error';
  }
  const paidFor = cart.every((l) => index.has(l.variantId)) ? [] : await stripeLines(stripe, session.id);
  const lines: MerchOrderLine[] = [];
  const printifyItems: PrintifyOrderItem[] = [];
  let needsManualFulfilment = false;

  for (const [i, line] of cart.entries()) {
    const entry = index.get(line.variantId);
    lines.push({
      variantId: line.variantId,
      quantity: line.quantity,
      title: entry?.product.title ?? paidFor[i]?.name ?? line.variantId,
      variantName: entry?.variant.name ?? 'Standard',
      unitPrice: entry?.variant.price ?? paidFor[i]?.price ?? 0,
      provider: entry?.product.provider ?? (line.variantId.startsWith('store:') ? 'store' : 'sample'),
      ...(entry?.product.supplier ? { supplier: entry.product.supplier } : {}),
      ...(entry?.product.fulfilment === 'stock' ? { fromStock: true } : {}),
      ...(line.custom ? { custom: line.custom } : {}),
    });

    const item = parsePrintifyItem(line.variantId, line.quantity);
    if (item) {
      printifyItems.push(item);
    } else {
      needsManualFulfilment = true;
    }
  }

  // 1) Persist the order (idempotent on the Stripe session id). Only the FIRST
  //    delivery of a given session proceeds to email + fulfilment; a Stripe retry
  //    finds the row already present and short-circuits.
  const amountTotalPence =
    typeof session.amount_total === 'number'
      ? session.amount_total
      : lines.reduce((sum, l) => sum + Math.round(l.unitPrice * 100) * l.quantity, 0);
  const shipping = orderShippingOf(session);
  const currency = (session.currency ?? 'gbp').toUpperCase();
  const email = session.customer_details?.email ?? undefined;
  const customerName = session.customer_details?.name ?? undefined;

  const record: RecordOrderResult = catalogueError
    ? { ok: false, created: false, order: null, error: catalogueError }
    : await recordOrder({
        stripeSessionId: session.id,
        email,
        customerName,
        amountTotalPence,
        currency,
        shipping,
        lines,
        needsManualFulfilment,
      });

  if (record.ok && !record.created) {
    console.info(`[stripe-webhook] session ${session.id} already recorded; skipping email + fulfilment.`);
    return;
  }

  // 2) Emails (best-effort; they never block fulfilment).
  const order: MerchOrder = record.order ?? {
    id: '',
    stripeSessionId: session.id,
    orderNumber: null,
    accessToken: null,
    email,
    customerName,
    amountTotalPence,
    currency,
    shipping,
    lines,
    needsManualFulfilment,
    status: 'new',
    carrier: null,
    trackingNumber: null,
    trackingUrl: null,
    shippedAt: null,
    deliveredAt: null,
    restockedAt: null,
    printifyOrderId: null,
    printifyStatus: null,
    notes: null,
    createdAt: new Date().toISOString(),
    fulfilledAt: null,
  };
  await sendOrderNotification(order, { saved: record.ok });
  if (!record.ok && isConfigured('supabaseAdmin')) {
    // Stop before Printify: the retry that does save the order will push it.
    throw new Error(`could not save order for session ${session.id}: ${record.error}`);
  }
  await sendOrderConfirmation(order);
  if (record.ok) revalidateStore();

  // 3) Auto-push any Printify items, then record the result on the order row.
  if (printifyItems.length > 0) {
    if (!isConfigured('printify')) {
      console.warn(
        `[stripe-webhook] session ${session.id} has ${printifyItems.length} Printify item(s) but PRINTIFY_API_KEY / PRINTIFY_SHOP_ID are unset — cannot fulfil.`,
      );
    } else {
      const result = await createPrintifyOrder(recipientOf(session), printifyItems, {
        externalId: session.id,
      });
      if (result.ok) {
        console.info(
          `[stripe-webhook] Printify order ${result.id} (${result.status ?? 'created'}) for session ${session.id}.`,
        );
        await attachPrintifyResult(session.id, { id: result.id, status: result.status });
      } else {
        console.error(`[stripe-webhook] Printify order FAILED for session ${session.id}: ${result.error}`);
      }
    }
  }

  if (needsManualFulfilment) {
    console.info(`[stripe-webhook] session ${session.id} has items to pack or order by hand — see /admin.`);
  }
}

/** A full refund made in Stripe shows on the order. Part refunds don't change it. */
async function recordRefund(stripe: Stripe, charge: Stripe.Charge): Promise<void> {
  const paymentIntent = typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id;
  if (!charge.refunded || !paymentIntent) return;
  const sessions = await stripe.checkout.sessions.list({ payment_intent: paymentIntent, limit: 1 });
  if (sessions.data[0]) await markRefunded(sessions.data[0].id);
}

/**
 * Receive and verify a Stripe webhook, then fulfil completed checkouts.
 *
 * @param request - The raw incoming Stripe webhook request.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!isConfigured('stripe') || !stripeEnv.webhookSecret) {
    // Misconfiguration, not a bad request — 500 so Stripe retries after setup.
    console.error('[stripe-webhook] STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET not configured.');
    return NextResponse.json({ error: 'Webhook not configured.' }, { status: 500 });
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header.' }, { status: 400 });
  }

  // The RAW body — parsing it first would invalidate the signature.
  const payload = await request.text();

  const stripe = new Stripe(stripeEnv.secretKey!);
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, stripeEnv.webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    console.error(`[stripe-webhook] signature verification failed: ${message}`);
    return NextResponse.json({ error: `Signature verification failed: ${message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        await fulfilSession(stripe, event.data.object);
        break;
      case 'charge.refunded':
        await recordRefund(stripe, event.data.object);
        break;
      default:
        // Unhandled event types are acknowledged so Stripe stops retrying them.
        break;
    }
  } catch (err) {
    // A 500 makes Stripe retry, for up to three days, until this works.
    const message = err instanceof Error ? err.message : 'unknown error';
    console.error(`[stripe-webhook] handler error for ${event.type} (${event.id}): ${message}`);
    return NextResponse.json({ error: 'Could not process the event.' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
