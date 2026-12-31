/**
 * Order emails via Resend's REST API (no SDK — plain `fetch`, matching the other
 * provider clients): one to the operator for each paid order, and to the customer
 * a confirmation and a "shipped" note, both with their tracking link.
 *
 * Never throws: when Resend isn't configured, or a send fails, it logs and
 * returns `false`, so an email problem can never fail the payment webhook.
 *
 * @packageDocumentation
 */

import { resend as cfg, isConfigured } from '@/lib/env';
import type { MerchOrder, MerchOrderLine } from '@/lib/merch/orders';
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from '@/lib/site';

/** Format pennies as a GBP string, e.g. `2599` → `£25.99`. */
function gbp(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

/** Escape a string for safe interpolation into HTML. */
function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Render a one-line shipping address from the order's shipping block. */
function formatAddress(order: MerchOrder): string {
  const s = order.shipping;
  if (!s) return 'No shipping address on file.';
  return [s.name, s.address1, s.address2, s.city, s.state, s.postalCode, s.country]
    .filter(Boolean)
    .join(', ');
}

/** What the operator has to do about a line. */
function actionFor(l: MerchOrderLine): string {
  if (l.fromStock) return 'Pack and post';
  if (l.provider === 'printify') return 'Printify (automatic)';
  if (l.provider === 'store' && !l.supplier) return 'Check the product in /admin';
  return `Order from ${l.supplier ?? (l.provider === 'tapstitch' ? 'Tapstitch' : 'supplier')}`;
}

const lineName = (l: MerchOrderLine): string =>
  `${l.title}${l.variantName && l.variantName !== 'Standard' ? ` — ${l.variantName}` : ''}${l.custom ? ` (personalised: ${l.custom})` : ''}`;

const CELL = 'padding:8px 10px;border-bottom:1px solid #eee';

function linesTable(order: MerchOrder, forOperator: boolean): string {
  const rows = order.lines
    .map(
      (l) => `<tr>
        <td style="${CELL}">${esc(lineName(l))}</td>
        <td style="${CELL};text-align:center">${l.quantity}</td>
        <td style="${CELL};text-align:right">${gbp(Math.round(l.unitPrice * 100))}</td>
        ${forOperator ? `<td style="${CELL}">${esc(actionFor(l))}</td>` : ''}
      </tr>`,
    )
    .join('');
  return `<table style="width:100%;border-collapse:collapse;margin:16px 0">
    <thead><tr style="text-align:left;color:#666;font-size:13px">
      <th style="padding:6px 10px">Item</th>
      <th style="padding:6px 10px;text-align:center">Qty</th>
      <th style="padding:6px 10px;text-align:right">Each</th>
      ${forOperator ? '<th style="padding:6px 10px">To do</th>' : ''}
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p style="text-align:right;margin:0 0 16px"><strong>Total paid, including delivery: ${gbp(order.amountTotalPence)}</strong></p>`;
}

function wrap(body: string): string {
  return `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:640px;margin:0 auto;color:#111;line-height:1.5">${body}</div>`;
}

function button(href: string, label: string): string {
  return `<p style="margin:24px 0"><a href="${esc(href)}" style="background:#7c3aed;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:600">${esc(label)}</a></p>`;
}

interface Email {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

async function send(email: Email, ref: string): Promise<boolean> {
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: cfg.from,
        to: [email.to],
        subject: email.subject,
        html: email.html,
        text: email.text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
      }),
      cache: 'no-store',
    });
    if (res.ok) return true;
    console.error(`[order-email] Resend rejected "${email.subject}" for ${ref}: ${await res.text().catch(() => res.status)}`);
  } catch (err) {
    console.error(`[order-email] send failed for ${ref}: ${err instanceof Error ? err.message : 'unknown error'}`);
  }
  return false;
}

/**
 * Email the operator about a paid order.
 *
 * @param opts.saved - `false` when the order couldn't be stored, so this email
 *        is the only record outside Stripe and has to say so.
 */
export async function sendOrderNotification(order: MerchOrder, { saved = true } = {}): Promise<boolean> {
  if (!isConfigured('resend')) {
    console.warn(
      `[order-email] RESEND_API_KEY / ORDER_NOTIFICATION_EMAIL not set — skipping email for order ${order.stripeSessionId}.`,
    );
    return false;
  }
  const ref = order.orderNumber ?? order.stripeSessionId;
  const warning = saved
    ? ''
    : 'This order was paid for but could not be saved, so it may not be in your dashboard. Keep this email. If the order turns up in the dashboard later, it is the same one: only send it once.';
  return send(
    {
      to: cfg.to!,
      subject: `${saved ? '' : 'NOT SAVED: '}New order ${order.orderNumber ?? ''} — ${gbp(order.amountTotalPence)}`.replace('  ', ' '),
      html: wrap(`
        <h2 style="margin:0 0 4px">New order ${esc(order.orderNumber ?? '')}</h2>
        ${warning ? `<p style="background:#fdecec;border:1px solid #f3b4b4;border-radius:8px;padding:12px 14px;color:#8a1f1f">${warning}</p>` : ''}
        ${linesTable(order, true)}
        <h3 style="margin:16px 0 4px">Send to</h3>
        <p style="margin:0">${esc(formatAddress(order))}</p>
        <p style="margin:0;color:#666">${esc(order.email ?? 'no email')}</p>
        ${button(`${SITE_URL}/admin`, 'Open orders')}
        <p style="color:#999;font-size:13px">Stripe session ${esc(order.stripeSessionId)}</p>`),
      text: [
        `New order ${ref} — ${gbp(order.amountTotalPence)}`,
        warning,
        ...order.lines.map((l) => `- ${lineName(l)} x${l.quantity} [${actionFor(l)}]`),
        `Send to: ${formatAddress(order)}`,
        `Email: ${order.email ?? 'no email'}`,
        `${SITE_URL}/admin`,
      ]
        .filter(Boolean)
        .join('\n'),
    },
    ref,
  );
}

/**
 * Customers can only be emailed from a verified domain. Resend's shared test
 * sender delivers to nobody but the account owner.
 */
export function canEmailCustomers(): boolean {
  return Boolean(cfg.apiKey) && !cfg.from.includes('@resend.dev');
}

function trackingPage(order: MerchOrder): string {
  return order.accessToken ? `${SITE_URL}/orders/track?t=${order.accessToken}` : `${SITE_URL}/orders/track`;
}

async function sendToCustomer(order: MerchOrder, subject: string, intro: string, link: [string, string]): Promise<boolean> {
  if (!canEmailCustomers() || !order.email) return false;
  const footer = `Questions? Just reply to this email and quote ${order.orderNumber ?? 'your order'}.`;
  return send(
    {
      to: order.email,
      replyTo: CONTACT_EMAIL,
      subject,
      html: wrap(`
        <h2 style="margin:0 0 8px">${esc(subject)}</h2>
        <p>${esc(intro)}</p>
        ${button(link[0], link[1])}
        ${linesTable(order, false)}
        <p style="margin:0"><strong>Delivering to</strong><br>${esc(formatAddress(order))}</p>
        <p style="color:#666">${esc(footer)}</p>
        <p style="color:#666">You have 14 days after delivery to change your mind, except on personalised items. <a href="${SITE_URL}/returns">Returns policy</a></p>
        <p style="color:#666">${esc(SITE_NAME)}</p>`),
      text: [
        intro,
        `${link[1]}: ${link[0]}`,
        '',
        ...order.lines.map((l) => `- ${lineName(l)} x${l.quantity}`),
        `Total paid, including delivery: ${gbp(order.amountTotalPence)}`,
        `Delivering to: ${formatAddress(order)}`,
        '',
        footer,
        `You have 14 days after delivery to change your mind, except on personalised items: ${SITE_URL}/returns`,
        SITE_NAME,
      ].join('\n'),
    },
    order.orderNumber ?? order.stripeSessionId,
  );
}

/** Tell the customer we've got their order. */
export function sendOrderConfirmation(order: MerchOrder): Promise<boolean> {
  return sendToCustomer(
    order,
    `Order ${order.orderNumber ?? ''} confirmed`.replace('  ', ' '),
    'Thanks for your order. We’ll email you again when it’s on its way, and you can check on it any time.',
    [trackingPage(order), 'View your order'],
  );
}

/** Tell the customer their order has been posted. */
export function sendShippedEmail(order: MerchOrder): Promise<boolean> {
  const how = [order.carrier && order.carrier !== 'Other' ? `with ${order.carrier}` : '', order.trackingNumber ? `tracking number ${order.trackingNumber}` : '']
    .filter(Boolean)
    .join(', ');
  return sendToCustomer(
    order,
    `Order ${order.orderNumber ?? ''} is on its way`.replace('  ', ' '),
    `Your order has been posted${how ? ` ${order.carrier && order.carrier !== 'Other' ? '' : '— '}${how}` : ''}.`,
    order.trackingUrl ? [order.trackingUrl, 'Track your parcel'] : [trackingPage(order), 'View your order'],
  );
}
