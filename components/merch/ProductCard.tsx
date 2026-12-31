'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/types';
import { cn } from '@/lib/utils';
import { formatGBP } from '@/lib/merch/cart';

export interface ProductCardProps {
  product: Product;
}

/** The one thing worth saying over the photo, most important first. */
function flagFor(product: Product): { label: string; className: string } | null {
  if (product.comingSoon) return { label: 'Coming soon', className: 'bg-cyan text-black' };
  if (!product.variants.some((v) => v.available)) return { label: 'Sold out', className: 'bg-elevated text-muted' };
  if (product.badge) return { label: product.badge, className: 'bg-ink text-black' };
  if (product.tags.includes('amc')) return { label: 'Charity range', className: 'bg-pink text-black' };
  return null;
}

/** "5 colours", "3 options", or nothing for a product with no choice to make. */
function choices(product: Product): string | null {
  const colours = new Set(product.variants.map((v) => v.color).filter(Boolean)).size;
  if (colours > 1) return `${colours} colours`;
  return product.variants.length > 1 ? `${product.variants.length} options` : null;
}

/** A product tile. The whole tile is the link; buying happens on the product page. */
export function ProductCard({ product }: ProductCardProps) {
  const flag = flagFor(product);
  const choice = choices(product);
  const hoverImage = product.images[1];
  const varies = new Set(product.variants.map((v) => v.price)).size > 1;
  const sizes = '(max-width: 1024px) 50vw, 33vw';

  return (
    <Link href={`/merch/${product.handle}`} className="group flex flex-col rounded-card">
      <div className="relative aspect-square overflow-hidden rounded-card border border-line bg-elevated transition-colors group-hover:border-cyan/60">
        <Image
          src={product.images[0]}
          alt=""
          fill
          sizes={sizes}
          className={cn('object-cover transition-opacity duration-300', hoverImage && 'group-hover:opacity-0')}
        />
        {hoverImage && (
          <Image
            src={hoverImage}
            alt=""
            fill
            sizes={sizes}
            className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
        {flag && (
          <span className={cn('absolute left-3 top-3 rounded px-2.5 py-1 text-xs font-bold', flag.className)}>
            {flag.label}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pt-4">
        <h3 className="text-lg leading-tight text-ink transition-colors group-hover:text-cyan sm:text-xl">
          {product.title}
        </h3>
        {product.subtitle && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{product.subtitle}</p>}
        <p className="mt-auto flex flex-wrap items-baseline gap-x-3 pt-2.5">
          <span className="tabular text-lg font-bold text-ink">
            {varies && <span className="font-sans text-sm font-normal text-muted">from </span>}
            {formatGBP(product.priceFrom)}
          </span>
          {choice && <span className="text-sm text-muted">{choice}</span>}
        </p>
      </div>
    </Link>
  );
}
