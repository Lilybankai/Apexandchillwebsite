'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, BUTTON, INPUT } from '@/components/admin/ui';
import { cn } from '@/lib/utils';

/** Change one option's stock count without opening the product. */
export function StockInput({ variantId, label, stock }: { variantId: string; label: string; stock: number }) {
  const router = useRouter();
  const [value, setValue] = useState(String(stock));
  const [saved, setSaved] = useState(stock);
  const [seen, setSeen] = useState(stock);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A sale or another tab changed the count since this was drawn.
  if (stock !== seen) {
    setSeen(stock);
    setSaved(stock);
    setValue(String(stock));
  }

  const changed = value !== String(saved);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const result = await api<{ stock?: number }>(`/api/admin/variants/${variantId}`, 'PATCH', {
      stock: value.trim() === '' ? null : Number(value),
      was: saved,
    });
    setBusy(false);
    setError(result.error ?? null);
    if (result.stock === undefined || result.error) return;
    setSaved(result.stock);
    setValue(String(result.stock));
    router.refresh();
  }

  return (
    <form onSubmit={save} className="flex flex-wrap items-center justify-end gap-2">
      <label className="flex items-center gap-3 text-sm text-muted">
        {label}
        <input
          inputMode="numeric"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={cn(
            INPUT,
            'tabular w-20 text-center',
            saved <= 0 ? 'border-flag-red text-flag-red' : saved <= 5 && 'border-flag-amber text-flag-amber',
          )}
        />
      </label>
      {changed && (
        <button type="submit" className={BUTTON} disabled={busy}>
          {busy ? 'Saving…' : 'Save'}
        </button>
      )}
      {saved < 0 && <p className="w-full text-right text-sm text-flag-red">Oversold by {-saved}</p>}
      {error && (
        <p role="alert" className="w-full text-right text-sm text-flag-red">
          {error}
        </p>
      )}
    </form>
  );
}
