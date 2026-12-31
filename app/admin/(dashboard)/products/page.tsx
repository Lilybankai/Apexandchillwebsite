import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ImportButton } from '@/components/admin/ImportButton';
import { StockInput } from '@/components/admin/StockInput';
import { BUTTON, Notice, PRIMARY } from '@/components/admin/ui';
import { listProductRows, type ProductRow, type ProductStatus } from '@/lib/merch/admin-products';
import { TAPSTITCH_CATALOG } from '@/lib/merch/tapstitch';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Admin: Products', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const STATUS: Record<ProductStatus, { label: string; className: string }> = {
  active: { label: 'In the store', className: 'bg-success/20 text-success' },
  coming_soon: { label: 'Coming soon', className: 'bg-cyan/20 text-cyan' },
  draft: { label: 'Draft', className: 'bg-elevated text-muted' },
  archived: { label: 'Archived', className: 'bg-elevated text-subtle' },
};

function ProductLine({ product }: { product: ProductRow }) {
  const status = STATUS[product.status];
  const prices = product.store_variants.map((v) => v.price_pence);
  const low = Math.min(...prices);
  return (
    <li className="flex flex-wrap items-start gap-5 py-5">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-elevated">
        {product.images[0] && <Image src={product.images[0]} alt="" fill sizes="80px" className="object-cover" />}
      </div>
      <div className="min-w-[12rem] flex-1">
        <Link href={`/admin/products/${product.id}`} className="text-lg font-semibold text-ink hover:text-cyan">
          {product.title}
        </Link>
        <p className="mt-1 text-sm text-muted">
          {product.category}, {Math.max(...prices) > low ? 'from ' : ''}£{(low / 100).toFixed(2)}
        </p>
        <p className="mt-2 flex flex-wrap gap-2 text-xs font-bold">
          <span className={cn('rounded px-2 py-1', status.className)}>{status.label}</span>
          {product.featured && <span className="rounded bg-accent/25 px-2 py-1 text-ink">Top of the store</span>}
        </p>
      </div>
      {product.fulfilment === 'stock' ? (
        <div className="space-y-2">
          {product.store_variants.map((v) => (
            <StockInput
              key={v.id}
              variantId={v.id}
              label={product.store_variants.length > 1 ? v.name : 'In stock'}
              stock={v.stock ?? 0}
            />
          ))}
        </div>
      ) : (
        <p className="py-2 text-sm text-muted">Made to order{product.supplier ? ` by ${product.supplier}` : ''}</p>
      )}
    </li>
  );
}

export default async function AdminProductsPage() {
  const { rows, ready } = await listProductRows();
  if (!ready) {
    return (
      <Notice>
        The product tables aren’t set up yet. Open the Supabase SQL editor, run{' '}
        <code>supabase/migrations/20261231_store.sql</code>, then reload this page. The shop keeps working as it is until
        then.
      </Notice>
    );
  }
  const handles = new Set(rows.map((r) => r.handle));
  const toImport = TAPSTITCH_CATALOG.filter((p) => !handles.has(p.handle)).length;
  const low = rows
    .filter((p) => p.status === 'active' && p.fulfilment === 'stock')
    .flatMap((p) => p.store_variants.filter((v) => v.available && (v.stock ?? 0) <= 5)).length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl text-ink">Products ({rows.length})</h1>
        <div className="flex gap-3">
          <a href="/merch" className={BUTTON}>
            View store
          </a>
          <Link href="/admin/products/new" className={PRIMARY}>
            Add a product
          </Link>
        </div>
      </div>
      <div className="mt-6 space-y-4">
        {low > 0 && (
          <Notice>
            {low} {low === 1 ? 'option is' : 'options are'} down to 5 or fewer.
          </Notice>
        )}
        {toImport > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface p-4">
            <p className="max-w-xl text-sm text-muted">
              {toImport} Tapstitch {toImport === 1 ? 'item is' : 'items are'} still written into the site’s code. Move{' '}
              {toImport === 1 ? 'it' : 'them'} here to edit prices, photos and descriptions yourself. Customers won’t see
              any change.
            </p>
            <ImportButton count={toImport} />
          </div>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="py-14 text-center text-muted">No products here yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line">
          {rows.map((p) => (
            <ProductLine key={p.id} product={p} />
          ))}
        </ul>
      )}
    </div>
  );
}
