/** Small shared pieces for the admin forms. */

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export const INPUT =
  'min-h-11 w-full rounded-lg border border-line bg-base px-3 py-2 text-ink placeholder:text-subtle focus:border-cyan disabled:opacity-50';

export const BUTTON =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold text-ink transition-colors hover:border-muted disabled:opacity-50';

export const PRIMARY =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 font-semibold text-white transition hover:brightness-110 disabled:opacity-50';

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-muted">{hint}</span>}
    </label>
  );
}

export function Notice({ tone = 'warn', children }: { tone?: 'warn' | 'error' | 'ok'; children: ReactNode }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-lg border px-4 py-3 text-sm text-ink',
        tone === 'warn' && 'border-flag-amber/40 bg-flag-amber/10',
        tone === 'error' && 'border-flag-red/40 bg-flag-red/10',
        tone === 'ok' && 'border-success/40 bg-success/10',
      )}
    >
      {children}
    </div>
  );
}

/** Send JSON to an admin endpoint; resolves to its answer or a readable error. */
export async function api<T>(url: string, method: string, body?: unknown): Promise<T & { error?: string }> {
  try {
    const res = await fetch(url, {
      method,
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    return res.ok || data.error ? data : { ...data, error: `That didn’t work (error ${res.status}). Try again.` };
  } catch {
    return { error: 'Couldn’t reach the site. Check your connection and try again.' } as T & { error?: string };
  }
}
