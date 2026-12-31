'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

const FIELD = 'mt-1.5 h-12 w-full rounded-lg border border-line bg-surface px-4 text-ink focus:border-cyan';

/** Look an order up by number and email, then open its private link. */
export function TrackForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: form.get('order'), email: form.get('email') }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (data.token) router.push(`/orders/track?t=${data.token}`);
      else setError(data.error ?? 'Something went wrong. Please try again.');
    } catch {
      setError('We couldn’t reach the store. Check your connection and try again.');
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-5">
      <label className="block text-sm font-semibold text-ink">
        Order number
        <input name="order" required placeholder="AC-1F2E3D4C" autoComplete="off" className={`${FIELD} uppercase placeholder:text-subtle`} />
      </label>
      <label className="block text-sm font-semibold text-ink">
        Email you ordered with
        <input name="email" type="email" required autoComplete="email" className={FIELD} />
      </label>
      {error && (
        <p role="alert" className="rounded-lg border border-flag-red/40 bg-flag-red/10 px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? 'Looking…' : 'Find my order'}
      </Button>
    </form>
  );
}
