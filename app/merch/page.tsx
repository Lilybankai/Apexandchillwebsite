import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { MessageCircle, PackageSearch, ShieldCheck, Truck } from 'lucide-react';
import { loadMergedCatalog } from '@/lib/merch/store';
import { STANDARD_SHIPPING_PENCE } from '@/lib/merch/shipping';
import { Button } from '@/components/ui/Button';
import { ProductGrid } from '@/components/merch/ProductGrid';
import { Cart } from '@/components/merch/Cart';
import { JsonLd } from '@/components/aio/JsonLd';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { DISCORD_URL } from '@/lib/site';
import type { Product } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Store: Sim Racing Gear & Merch',
  alternates: { canonical: '/merch' },
  description:
    'The Apex & Chill Racing store: sim racing gear, hoodies and tees, and the Andy’s Man Club charity range. Delivered to the UK & Ireland with order tracking.',
};

/** Edits in /admin and sales refresh this straight away; this is the backstop. */
export const revalidate = 300;

const PROMISES = [
  { icon: Truck, title: 'UK & Ireland delivery', body: `Usually £${(STANDARD_SHIPPING_PENCE / 100).toFixed(2)} an order` },
  { icon: PackageSearch, title: 'Track your order', body: 'See where it is on this site', href: '/orders/track' },
  { icon: ShieldCheck, title: 'Secure checkout', body: 'Card payments run by Stripe' },
  { icon: MessageCircle, title: 'Real people', body: 'Ask us anything on Discord', href: DISCORD_URL },
];

/** The product given the top of the page: one marked "featured" in /admin. */
function Spotlight({ product }: { product: Product }) {
  return (
    <section className="border-b border-line">
      <div className="container-rail grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-2 lg:gap-14">
        <Link
          href={`/merch/${product.handle}`}
          tabIndex={-1}
          aria-hidden
          className="relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-elevated"
        >
          <Image
            src={product.images[0]}
            alt=""
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </Link>
        <div>
          {(product.comingSoon || product.badge) && (
            <p className="mb-3 font-semibold text-cyan">{product.comingSoon ? 'Coming soon' : product.badge}</p>
          )}
          <h2 className="text-4xl text-ink sm:text-5xl">{product.title}</h2>
          {product.subtitle && <p className="mt-4 max-w-lg text-lg text-muted">{product.subtitle}</p>}
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <Button href={`/merch/${product.handle}`} size="lg">
              {product.comingSoon ? 'Take a look' : 'See the details'}
            </Button>
            <span className="tabular text-2xl font-bold text-ink">£{product.priceFrom.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function MerchPage() {
  const products = await loadMergedCatalog();
  const spotlight = products.find((p) => p.featured);
  const hasCharityRange = products.some((p) => p.tags.includes('amc'));

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd([{ name: 'Store', path: '/merch' }])} />

      <header className="container-rail pb-8 pt-12 sm:pt-16">
        <h1 className="text-5xl font-bold text-ink sm:text-6xl">The Apex &amp; Chill Store</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Gear for your rig and kit for your back, from the people you race with.
        </p>
      </header>

      <div className="border-y border-line bg-surface/50">
        <ul className="container-rail grid grid-cols-2 gap-x-6 gap-y-5 py-5 lg:grid-cols-4">
          {PROMISES.map(({ icon: Icon, title, body, href }) => (
            <li key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-cyan" aria-hidden />
              <div className="text-sm">
                {href ? (
                  <Link href={href} className="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-cyan">
                    {title}
                  </Link>
                ) : (
                  <p className="font-semibold text-ink">{title}</p>
                )}
                <p className="text-muted">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {spotlight && <Spotlight product={spotlight} />}

      <div className="container-rail space-y-20 py-12 sm:py-16">
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <p className="py-16 text-center text-lg text-muted">The store is being restocked. Check back soon.</p>
        )}

        {hasCharityRange && (
          <section className="flex flex-col items-start justify-between gap-6 rounded-card border border-pink/40 bg-pink/5 p-6 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="text-3xl text-ink">Racing for Andy&apos;s Man Club</h2>
              <p className="mt-3 max-w-xl text-muted">
                A share of every sale from the charity range supports men&apos;s mental health.{' '}
                <span className="font-semibold text-pink">#ITSOKAYTOTALK</span>
              </p>
            </div>
            <Button href="/partners" variant="outline" className="shrink-0">
              Our partnership
            </Button>
          </section>
        )}
      </div>

      <Cart />
    </>
  );
}
