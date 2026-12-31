import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, Package } from 'lucide-react';
import { HUB_FEATURES } from '@/components/aio/hub/features';
import { getAioPage } from '@/lib/aio-pages';
import { youtubeId } from '@/lib/merch/product-input';
import type { Product } from '@/lib/types';
import { cn } from '@/lib/utils';

function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('border-t border-line pt-12', className)}>
      <h2 className="text-3xl text-ink sm:text-4xl">{title}</h2>
      <div className="mt-7">{children}</div>
    </section>
  );
}

function Ticks({ items, icon: Icon = Check }: { items: string[]; icon?: typeof Check }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 text-muted">
          <Icon className="mt-1 h-4 w-4 shrink-0 text-cyan" aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Everything below the buy panel: features, what it does with Apex AIO, video,
 * specs, what's in the box, compatibility and questions. Each part only shows
 * when it's been filled in, so a cup holder and a DDU share one page.
 */
export function ProductStory({ product }: { product: Product }) {
  const { features = [], specs = [], boxContents = [], compatibility = [], faqs = [] } = product;
  // Pulled from the Apex AIO page's own data, so the store never disagrees with it.
  const aio = HUB_FEATURES.filter((f) => product.aioFeatures?.includes(f.id));
  const video = product.videoUrl ? youtubeId(product.videoUrl) : null;
  if (![features, specs, boxContents, compatibility, faqs, aio].some((list) => list.length) && !video) return null;

  return (
    <div className="mt-20 space-y-16 sm:space-y-20">
      {features.length > 0 && (
        <section aria-label="Features" className="space-y-12 border-t border-line pt-12 sm:space-y-16">
          {features.map((f, i) => (
            <div
              key={`${f.title}-${i}`}
              className={cn('grid items-center gap-6 lg:gap-14', f.image && 'lg:grid-cols-2')}
            >
              {f.image && (
                <div
                  className={cn(
                    'relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-elevated',
                    i % 2 === 1 && 'lg:order-2',
                  )}
                >
                  <Image src={f.image} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
                </div>
              )}
              <div className="max-w-xl">
                <h2 className="text-3xl text-ink sm:text-4xl">{f.title}</h2>
                <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-muted">{f.body}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {aio.length > 0 && (
        <section className="rounded-card border border-accent/40 bg-gradient-to-br from-accent/15 via-surface to-cyan/10 p-6 sm:p-10">
          <h2 className="text-3xl text-ink sm:text-4xl">Works with Apex AIO</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Apex AIO is our own sim racing app for Windows. These are the parts of it this product is made for.
          </p>
          <ul className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-2">
            {aio.map((f) => (
              <li key={f.id} className="border-l-2 border-cyan/60 pl-5">
                <h3 className="text-xl text-ink">{f.label}</h3>
                <p className="mt-2 leading-relaxed text-muted">{f.summary}</p>
                {f.link && (
                  <Link href={f.link.href} className="mt-2 inline-block text-sm text-cyan hover:underline">
                    {f.link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <Link
            href={getAioPage('overview').path}
            className="mt-8 inline-flex items-center gap-2 font-display uppercase tracking-wide text-cyan hover:text-ink"
          >
            See everything Apex AIO does <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </section>
      )}

      {video && (
        <Section title="See it in action">
          <div className="aspect-video overflow-hidden rounded-card border border-line">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video}`}
              title={`${product.title} video`}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              className="h-full w-full"
            />
          </div>
        </Section>
      )}

      {(specs.length > 0 || boxContents.length > 0 || compatibility.length > 0) && (
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
          {specs.length > 0 && (
            <Section title="Specs">
              <dl className="divide-y divide-line">
                {specs.map((s) => (
                  <div key={s.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3">
                    <dt className="text-muted">{s.label}</dt>
                    <dd className="text-ink">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          )}
          {(boxContents.length > 0 || compatibility.length > 0) && (
            <div className="space-y-12">
              {boxContents.length > 0 && (
                <Section title="In the box">
                  <Ticks items={boxContents} icon={Package} />
                </Section>
              )}
              {compatibility.length > 0 && (
                <Section title="Fits and works with">
                  <Ticks items={compatibility} />
                </Section>
              )}
            </div>
          )}
        </div>
      )}

      {faqs.length > 0 && (
        <Section title="Questions">
          <div className="max-w-3xl divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="text-2xl leading-none text-cyan transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
