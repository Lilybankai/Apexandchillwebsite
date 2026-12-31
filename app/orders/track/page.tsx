import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { AfterCheckout } from '@/components/orders/AfterCheckout';
import { TrackForm } from '@/components/orders/TrackForm';
import { Button } from '@/components/ui/Button';
import { findOrder, type MerchOrder } from '@/lib/merch/orders';
import { isUuid } from '@/lib/merch/product-input';
import { CONTACT_EMAIL } from '@/lib/site';
import { cn, formatRaceDate } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Track Your Order',
  description: 'See where your Apex & Chill Racing order is.',
  // Private links live here, so keep them out of search and out of referrers.
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

const gbp = (pence: number) => `£${(pence / 100).toFixed(2)}`;

function Progress({ order }: { order: MerchOrder }) {
  const reached = { new: 0, processing: 1, shipped: 2, delivered: 3, cancelled: -1, refunded: -1 }[order.status];
  if (reached < 0) {
    return (
      <p className="rounded-card border border-line bg-surface p-5 text-ink">
        {order.status === 'refunded'
          ? 'This order has been refunded. It can take 5 to 10 days to show on your statement.'
          : 'This order has been cancelled.'}
      </p>
    );
  }
  const steps = [
    { label: 'Order received', date: order.createdAt },
    { label: 'Being prepared', date: null },
    { label: 'Shipped', date: order.shippedAt },
    { label: 'Delivered', date: order.deliveredAt },
  ];
  return (
    <ol className="grid gap-0 sm:grid-cols-4">
      {steps.map((step, i) => {
        const done = i <= reached;
        return (
          <li
            key={step.label}
            aria-current={i === reached ? 'step' : undefined}
            className="relative flex gap-4 pb-7 last:pb-0 sm:flex-col sm:gap-3 sm:pb-0"
          >
            {i > 0 && (
              <span
                aria-hidden
                className={cn(
                  'absolute bottom-full left-[15px] h-7 w-0.5 sm:bottom-auto sm:left-auto sm:right-full sm:top-[15px] sm:h-0.5 sm:w-[calc(100%-32px)]',
                  done ? 'bg-success' : 'bg-line',
                )}
              />
            )}
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2',
                done ? 'border-success bg-success text-black' : 'border-line text-subtle',
              )}
            >
              {done && <Check className="h-4 w-4" aria-hidden />}
            </span>
            <div>
              <p className={cn('font-semibold', done ? 'text-ink' : 'text-subtle')}>
                {step.label}
                {!done && <span className="sr-only"> (not yet)</span>}
              </p>
              {done && step.date && <p className="text-sm text-muted">{formatRaceDate(step.date)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function OrderView({ order, justPaid }: { order: MerchOrder; justPaid: boolean }) {
  return (
    <>
      <h1 className="text-4xl text-ink sm:text-5xl">{justPaid ? 'Thanks for your order' : 'Your order'}</h1>
      <p className="mt-4 text-lg text-muted">
        {order.orderNumber && (
          <>
            Order <strong className="tabular text-ink">{order.orderNumber}</strong>.{' '}
          </>
        )}
        {justPaid && 'Keep that number: with your email address, it brings you back to this page.'}
      </p>

      <div className="mt-10">
        <Progress order={order} />
      </div>

      {(order.trackingUrl || order.trackingNumber) && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-5 rounded-card border border-cyan/40 bg-cyan/5 p-5">
          <div>
            <p className="text-muted">{order.carrier && order.carrier !== 'Other' ? order.carrier : 'Courier'} tracking</p>
            {order.trackingNumber && <p className="tabular text-lg text-ink">{order.trackingNumber}</p>}
          </div>
          {order.trackingUrl && (
            <Button href={order.trackingUrl} target="_blank" rel="noopener noreferrer">
              Track your parcel
            </Button>
          )}
        </div>
      )}

      <h2 className="mt-12 text-2xl text-ink">What you ordered</h2>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {order.lines.map((l, i) => (
          <li key={`${l.variantId}-${i}`} className="flex justify-between gap-4 py-3.5">
            <span className="text-ink">
              {l.quantity} × {l.title}
              {l.variantName !== 'Standard' && <span className="text-muted"> ({l.variantName})</span>}
              {l.custom && <span className="block text-sm text-muted">Personalised: {l.custom}</span>}
            </span>
            <span className="tabular shrink-0 text-muted">{gbp(Math.round(l.unitPrice * 100) * l.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex justify-between text-ink">
        <span>Total paid, including delivery</span>
        <strong className="tabular">{gbp(order.amountTotalPence)}</strong>
      </p>

      <p className="mt-10 text-muted">
        Something not right?{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-cyan underline underline-offset-4">
          Email us
        </a>{' '}
        with your order number, or read our{' '}
        <Link href="/returns" className="text-cyan underline underline-offset-4">
          returns policy
        </Link>
        .
      </p>
    </>
  );
}

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { t, session } = await searchParams;
  const sessionId = typeof session === 'string' && /^cs_\w+$/.test(session) ? session : null;
  const order = sessionId
    ? await findOrder({ sessionId })
    : isUuid(t)
      ? await findOrder({ token: t })
      : null;

  return (
    <div className="container-rail max-w-3xl py-14 sm:py-20">
      {sessionId && <AfterCheckout waiting={!order} sessionId={sessionId} />}
      {order ? (
        <OrderView order={order} justPaid={Boolean(sessionId)} />
      ) : sessionId ? (
        <div aria-live="polite">
          <h1 className="text-4xl text-ink sm:text-5xl">Thanks for your order</h1>
          <p className="mt-4 text-lg text-muted">
            Your payment went through and we&apos;re just adding your order. This page updates by itself, usually within
            a minute. Your order is safe if you close it.
          </p>
        </div>
      ) : (
        <>
          <h1 className="text-4xl text-ink sm:text-5xl">Track your order</h1>
          <p className="mb-9 mt-4 text-lg text-muted">
            {t ? 'That link doesn’t match an order. Look it up here instead.' : 'Your order number starts with AC and is in your confirmation email.'}
          </p>
          <TrackForm />
          <p className="mt-10 text-muted">
            Can&apos;t find it?{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-cyan underline underline-offset-4">
              Email us
            </a>{' '}
            and we&apos;ll look. Or{' '}
            <Link href="/merch" className="text-cyan underline underline-offset-4">
              go back to the store
            </Link>
            .
          </p>
        </>
      )}
    </div>
  );
}
