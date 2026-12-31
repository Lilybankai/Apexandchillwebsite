import type { Metadata } from 'next';
import Link from 'next/link';
import { isConfigured } from '@/lib/env';
import { listOrders, type MerchOrder, type MerchOrderLine } from '@/lib/merch/orders';
import { canEmailCustomers } from '@/lib/merch/order-email';
import { isOpen, STATUS_LABELS } from '@/lib/merch/order-status';
import { OrderEditor } from '@/components/admin/OrderEditor';
import { Notice } from '@/components/admin/ui';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Admin: Orders',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

const gbp = (pence: number) => `£${(pence / 100).toFixed(2)}`;

function when(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/London' });
}

function addressLines(order: MerchOrder): string[] {
  const s = order.shipping;
  if (!s) return ['No address on this order'];
  return [s.name, s.address1, s.address2, s.city, s.state, s.postalCode, s.country].filter((x): x is string => Boolean(x));
}

function toDo(line: MerchOrderLine): string {
  if (line.fromStock) return 'Pack and post';
  if (line.provider === 'printify') return 'Printify';
  if (line.provider === 'store' && !line.supplier) return 'Check the product';
  return `Order from ${line.supplier ?? (line.provider === 'tapstitch' ? 'Tapstitch' : 'supplier')}`;
}

function OrderCard({ order, canEmail }: { order: MerchOrder; canEmail: boolean }) {
  const open = isOpen(order.status);
  const printifyMissing = open && !order.printifyOrderId && order.lines.some((l) => l.provider === 'printify');
  return (
    <details open={open} className="rounded-card border border-line bg-surface/60">
      <summary className="flex cursor-pointer flex-wrap items-center gap-x-5 gap-y-1 p-5">
        <span className="tabular font-bold text-ink">{order.orderNumber ?? 'Order'}</span>
        <span className="text-ink">{order.customerName ?? order.shipping?.name ?? order.email}</span>
        <span className="text-sm text-muted">{when(order.createdAt)}</span>
        <span className="ml-auto tabular font-bold text-ink">{gbp(order.amountTotalPence)}</span>
        <span
          className={cn(
            'rounded px-2.5 py-1 text-xs font-bold',
            order.status === 'new' && 'bg-flag-amber text-black',
            order.status === 'processing' && 'bg-cyan text-black',
            (order.status === 'shipped' || order.status === 'delivered') && 'bg-success/20 text-success',
            (order.status === 'cancelled' || order.status === 'refunded') && 'bg-elevated text-muted',
          )}
        >
          {STATUS_LABELS[order.status]}
        </span>
      </summary>
      <div className="space-y-6 border-t border-line p-5">
        {printifyMissing && (
          <Notice tone="error">
            This order has Printify items but no Printify order was made. Place it by hand in Printify.
          </Notice>
        )}
        <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
          <ul className="space-y-3">
            {order.lines.map((l, i) => (
              <li key={`${l.variantId}-${i}`} className="flex justify-between gap-4">
                <div>
                  <p className="text-ink">
                    {l.quantity} × {l.title}
                    {l.variantName !== 'Standard' && <span className="text-muted"> ({l.variantName})</span>}
                  </p>
                  {l.custom && <p className="font-semibold text-flag-amber">Personalised: {l.custom}</p>}
                </div>
                <span className="shrink-0 text-sm text-cyan">{toDo(l)}</span>
              </li>
            ))}
          </ul>
          <address className="text-sm not-italic leading-relaxed text-muted">
            {addressLines(order).map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
            {order.email && (
              <a href={`mailto:${order.email}`} className="mt-2 block break-all text-cyan">
                {order.email}
              </a>
            )}
          </address>
        </div>
        {order.printifyOrderId && (
          <p className="text-sm text-muted">
            Printify order {order.printifyOrderId}
            {order.printifyStatus ? ` (${order.printifyStatus})` : ''}
          </p>
        )}
        <OrderEditor
          id={order.id}
          status={order.status}
          carrier={order.carrier}
          trackingNumber={order.trackingNumber}
          trackingUrl={order.trackingUrl}
          notes={order.notes}
          hasEmail={Boolean(order.email)}
          canEmail={canEmail}
          canRestock={!order.restockedAt && order.lines.some((l) => l.fromStock)}
        />
        {order.accessToken && (
          <Link href={`/orders/track?t=${order.accessToken}`} className="inline-block text-sm text-cyan hover:underline">
            See what the customer sees
          </Link>
        )}
      </div>
    </details>
  );
}

/** Orders, with the ones that still need something doing first. */
export default async function AdminOrdersPage() {
  if (!isConfigured('supabaseAdmin')) {
    return <Notice>Supabase isn’t connected, so orders can’t be shown. Set SUPABASE_SERVICE_ROLE_KEY.</Notice>;
  }
  const orders = await listOrders();
  const open = orders.filter((o) => isOpen(o.status));
  const done = orders.filter((o) => !isOpen(o.status));
  const canEmail = canEmailCustomers();

  return (
    <div className="space-y-12">
      <section>
        <h1 className="text-3xl text-ink">To send ({open.length})</h1>
        <div className="mt-5 space-y-4">
          {open.length === 0 && <p className="text-muted">Nothing waiting. New orders appear here as they’re paid.</p>}
          {open.map((o) => (
            <OrderCard key={o.id} order={o} canEmail={canEmail} />
          ))}
        </div>
      </section>
      {done.length > 0 && (
        <section>
          <h2 className="text-2xl text-ink">Sent and closed ({done.length})</h2>
          <div className="mt-5 space-y-3">
            {done.map((o) => (
              <OrderCard key={o.id} order={o} canEmail={canEmail} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
