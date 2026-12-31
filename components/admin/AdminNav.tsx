'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogoutButton } from '@/components/admin/LogoutButton';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/admin', label: 'Orders' },
  { href: '/admin/products', label: 'Products & stock' },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="mb-8 flex items-center justify-between gap-4 border-b border-line">
      <div className="flex">
        {TABS.map((tab) => {
          const active = tab.href === '/admin' ? pathname === '/admin' : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                '-mb-px border-b-2 px-4 py-3 font-semibold',
                active ? 'border-cyan text-ink' : 'border-transparent text-muted hover:text-ink',
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
      <LogoutButton />
    </nav>
  );
}
