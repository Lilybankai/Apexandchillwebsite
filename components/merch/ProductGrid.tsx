'use client';

import { useMemo, useState } from 'react';
import type { Product } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ProductCard } from './ProductCard';

export interface ProductGridProps {
  products: Product[];
}

const ALL = 'Everything';
/** Matched by the `amc` tag rather than category. */
const AMC_FILTER = "Andy's Man Club";

const SORTS = {
  featured: 'Featured',
  low: 'Price: low to high',
  high: 'Price: high to low',
} as const;

/** The product list with category filters (taken from the products) and sorting. */
export function ProductGrid({ products }: ProductGridProps) {
  const [active, setActive] = useState(ALL);
  const [sort, setSort] = useState<keyof typeof SORTS>('featured');

  const filters = useMemo(() => {
    const categories = [...new Set(products.map((p) => p.category))].sort();
    return [ALL, ...categories, ...(products.some((p) => p.tags.includes('amc')) ? [AMC_FILTER] : [])];
  }, [products]);

  const visible = useMemo(() => {
    const list = products.filter(
      (p) => active === ALL || (active === AMC_FILTER ? p.tags.includes('amc') : p.category === active),
    );
    if (sort === 'featured') return list;
    return list.sort((a, b) => (sort === 'low' ? a.priceFrom - b.priceFrom : b.priceFrom - a.priceFrom));
  }, [products, active, sort]);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-line pb-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter products">
          {filters.map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => setActive(label)}
              aria-pressed={label === active}
              className={cn(
                'min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors',
                label === active
                  ? 'border-ink bg-ink text-black'
                  : 'border-line text-muted hover:border-muted hover:text-ink',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          Sort by
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}
            className="min-h-10 rounded-lg border border-line bg-surface px-3 text-ink"
          >
            {Object.entries(SORTS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? 'product' : 'products'}
      </p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
