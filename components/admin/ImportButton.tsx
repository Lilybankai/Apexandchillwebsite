'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, BUTTON } from '@/components/admin/ui';

/** Bring the hand-coded Tapstitch range into the dashboard. */
export function ImportButton({ count }: { count: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    const result = await api('/api/admin/products/import', 'POST');
    setBusy(false);
    setError(result.error ?? null);
    router.refresh();
  }

  return (
    <div>
      <button type="button" className={BUTTON} onClick={run} disabled={busy}>
        {busy ? 'Moving…' : `Move ${count} merch ${count === 1 ? 'item' : 'items'} here`}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-flag-red">
          {error}
        </p>
      )}
    </div>
  );
}
