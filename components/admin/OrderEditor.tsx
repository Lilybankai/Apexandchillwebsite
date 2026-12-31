'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CARRIERS } from '@/lib/merch/carriers';
import { ORDER_STATUSES, STATUS_LABELS, type OrderStatus } from '@/lib/merch/order-status';
import { api, Field, INPUT, Notice, PRIMARY } from '@/components/admin/ui';

export interface OrderEditorProps {
  id: string;
  status: OrderStatus;
  carrier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  notes: string | null;
  hasEmail: boolean;
  /** Customer emails need a verified sending domain. */
  canEmail: boolean;
  /** Has counted items that haven't been put back already. */
  canRestock: boolean;
}

/** Move an order along and record its tracking. */
export function OrderEditor(props: OrderEditorProps) {
  const router = useRouter();
  const [status, setStatus] = useState(props.status);
  const [carrier, setCarrier] = useState(props.carrier ?? '');
  const [trackingNumber, setTrackingNumber] = useState(props.trackingNumber ?? '');
  const [trackingUrl, setTrackingUrl] = useState(props.trackingUrl ?? '');
  const [notes, setNotes] = useState(props.notes ?? '');
  const [notify, setNotify] = useState(props.status !== 'shipped');
  const [restock, setRestock] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error' | 'warn'; text: string } | null>(null);

  // Couriers with a known tracking page get their link made for them.
  const needsLink = Boolean(carrier) && !CARRIERS[carrier];
  const ended = status === 'cancelled' || status === 'refunded';
  const emailing = status === 'shipped' && props.canEmail && props.hasEmail && notify;
  const restocking = ended && props.canRestock && restock;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const result = await api<{ emailed?: boolean | null }>(`/api/admin/orders/${props.id}`, 'PATCH', {
      status,
      carrier,
      trackingNumber,
      trackingUrl: needsLink ? trackingUrl : '',
      notes,
      notify: emailing,
      restock: restocking,
    });
    setBusy(false);
    if (result.error) return setMessage({ tone: 'error', text: result.error });
    if (emailing) setNotify(false);
    setMessage(
      emailing && !result.emailed
        ? { tone: 'warn', text: 'Saved, but the email to the customer didn’t send.' }
        : { tone: 'ok', text: emailing ? 'Saved, and the customer has been emailed.' : 'Saved.' },
    );
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Status">
          <select className={INPUT} value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Courier">
          <select className={INPUT} value={carrier} onChange={(e) => setCarrier(e.target.value)}>
            <option value="">Not set</option>
            {Object.keys(CARRIERS).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Tracking number">
          <input className={INPUT} value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} />
        </Field>
      </div>
      {needsLink && (
        <Field label="Tracking link" hint="Paste the link the courier gave you.">
          <input
            className={INPUT}
            type="url"
            placeholder="https://"
            value={trackingUrl}
            onChange={(e) => setTrackingUrl(e.target.value)}
          />
        </Field>
      )}
      <Field label="Private notes">
        <textarea className={INPUT} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      {status === 'shipped' && props.hasEmail && (
        <label className="flex items-center gap-3 text-sm text-ink">
          <input
            type="checkbox"
            className="h-5 w-5 accent-cyan"
            checked={notify && props.canEmail}
            disabled={!props.canEmail}
            onChange={(e) => setNotify(e.target.checked)}
          />
          {props.canEmail
            ? 'Email the customer that it’s on its way'
            : 'Customer emails are off until a sending domain is verified in Resend'}
        </label>
      )}
      {ended && props.canRestock && (
        <label className="flex items-center gap-3 text-sm text-ink">
          <input
            type="checkbox"
            className="h-5 w-5 accent-cyan"
            checked={restock}
            onChange={(e) => setRestock(e.target.checked)}
          />
          Put the items back in stock
        </label>
      )}
      {ended && <p className="text-sm text-muted">This doesn’t move any money. Refund the payment in Stripe.</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className={PRIMARY} disabled={busy}>
          {busy ? 'Saving…' : 'Save order'}
        </button>
        {message && <Notice tone={message.tone}>{message.text}</Notice>}
      </div>
    </form>
  );
}
