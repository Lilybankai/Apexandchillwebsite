import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Product } from '@/lib/types';
import { loadMergedCatalog } from '@/lib/merch/store';
import { buildProductJsonLd } from '@/lib/merch/google';
import { ProductDetail } from '@/components/merch/ProductDetail';
import { ProductStory } from '@/components/merch/ProductStory';
import { ProductCard } from '@/components/merch/ProductCard';
import { Cart } from '@/components/merch/Cart';
import { JsonLd } from '@/components/aio/JsonLd';
import { buildBreadcrumbJsonLd } from '@/lib/seo';

/**
 * Revalidate every 5 minutes. Next.js requires `revalidate` to be a STATIC
 * literal, kept in sync with the data layer's CACHE_TTL_SECONDS.
 */
export const revalidate = 300;

/** One catalogue read per request, shared by the metadata and the page. */
const loadCatalog = cache(() => loadMergedCatalog());

/** Pre-render the known product pages; others render on demand. */
export async function generateStaticParams(): Promise<{ handle: string }[]> {
  const products = await loadCatalog();
  return products.map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const product = (await loadCatalog()).find((p) => p.handle === handle);
  if (!product) return { title: 'Product not found', robots: { index: false } };
  const full = product.subtitle || product.description || `${product.title} from the Apex & Chill Racing store.`;
  const description = full.length > 160 ? `${full.slice(0, 157).trimEnd()}…` : full;
  const image = product.images[0];
  return {
    title: product.title,
    description,
    alternates: { canonical: `/merch/${product.handle}` },
    openGraph: {
      title: product.title,
      description,
      url: `/merch/${product.handle}`,
      ...(image ? { images: [image] } : {}),
    },
  };
}

/**
 * Product detail page. Resolves the product by handle from the merged catalog
 * and renders the interactive {@link ProductDetail} purchase panel plus a small
 * "more from the store" strip. Unknown handles 404.
 */
export default async function ProductPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const products = await loadCatalog();
  const product = products.find((p) => p.handle === handle);
  if (!product) notFound();

  // Same category first, then whatever else is in the store.
  const others = products.filter((p) => p.handle !== product.handle);
  const related = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, 4);
  const productJsonLd = buildProductJsonLd(product);

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Store', path: '/merch' },
          { name: product.title, path: `/merch/${product.handle}` },
        ])}
      />
      {productJsonLd && <JsonLd data={productJsonLd} />}
      <div className="container-rail py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="mb-8">
          <Link
            href="/merch"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-cyan"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Store
            <span aria-hidden className="text-subtle">/</span>
            <span className="text-subtle">{product.category}</span>
          </Link>
        </nav>

        <ProductDetail key={product.id} product={product} />
        <ProductStory product={product} />

        {related.length > 0 && (
          <section className="mt-20 border-t border-line pt-12">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl text-ink">More From The Store</h2>
              </div>
              <Link
                href="/merch"
                className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-cyan transition-colors hover:text-ink"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      <Cart />
    </>
  );
}
