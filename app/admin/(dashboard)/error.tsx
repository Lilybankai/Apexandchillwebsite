'use client';

import { BUTTON, Notice } from '@/components/admin/ui';

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div className="space-y-4">
      <Notice tone="error">The database didn’t answer, so this can’t be shown right now. Your data is safe.</Notice>
      <button type="button" className={BUTTON} onClick={reset}>
        Try again
      </button>
    </div>
  );
}
