'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react';
import { api, BUTTON, Field, INPUT, Notice, PRIMARY } from '@/components/admin/ui';
import type { ProductRow, ProductStatus } from '@/lib/merch/admin-products';
import { slugify } from '@/lib/merch/catalog';
import { STANDARD_SHIPPING_PENCE } from '@/lib/merch/shipping';
import { cn } from '@/lib/utils';

type Pair = { a: string; b: string };
type Feature = { title: string; body: string; image: string };
/** Numbers stay as typed text until saving. */
type Variant = {
  key: string;
  id: string | null;
  name: string;
  size: string;
  color: string;
  price: string;
  stock: string;
  stockWas: number | null;
  sku: string;
  gtin: string;
  mpn: string;
  image: string;
  available: boolean;
};

const money = (pence: number | null) => (pence === null ? '' : (pence / 100).toFixed(2));
/** "24.99" → 2499. Null when it isn't a price. */
const toPence = (s: string): number | null =>
  /^\d+(\.\d{1,2})?$/.test(s.trim()) ? Math.round(Number(s) * 100) : null;
const toCount = (s: string): number | null => (/^-?\d+$/.test(s.trim()) ? Number(s) : null);
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);

const blankVariant = (): Variant => ({
  key: crypto.randomUUID(),
  id: null,
  name: 'Standard',
  size: '',
  color: '',
  price: '',
  stock: '',
  stockWas: null,
  sku: '',
  gtin: '',
  mpn: '',
  image: '',
  available: true,
});

const variantsOf = (row: ProductRow | null): Variant[] =>
  row
    ? row.store_variants.map((v) => ({
        key: v.id,
        id: v.id,
        name: v.name,
        size: v.size ?? '',
        color: v.color ?? '',
        price: money(v.price_pence),
        stock: v.stock === null ? '' : String(v.stock),
        stockWas: v.stock,
        sku: v.sku ?? '',
        gtin: v.gtin ?? '',
        mpn: v.mpn ?? '',
        image: v.image ?? '',
        available: v.available,
      }))
    : [{ ...blankVariant(), key: 'first' }];

/** Spec rows worth filling in for electronics. Empty ones are never saved. */
const DISPLAY_SPECS = [
  'Screen size',
  'Resolution',
  'Refresh rate',
  'Rev lights',
  'Connection',
  'Power',
  'Mounting',
  'Dimensions',
  'Weight',
  'Software',
  'Warranty',
];
const MOUNT_SPECS = ['Material', 'Colour', 'Fits', 'Fixings', 'Dimensions', 'Weight'];

function Panel({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-surface/60 p-5 sm:p-6">
      <h2 className="text-xl text-ink">{title}</h2>
      {intro && <p className="mt-2 text-sm text-muted">{intro}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line text-muted hover:text-ink disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Send photos to storage and hand back their addresses. */
async function uploadPhotos(files: FileList): Promise<{ urls: string[]; error?: string }> {
  const urls: string[] = [];
  for (const file of Array.from(files)) {
    if (file.size > 10 * 1024 * 1024) return { urls, error: `${file.name} is over 10 MB.` };
    const link = await api<{ uploadUrl?: string; publicUrl?: string }>('/api/admin/uploads', 'POST', { type: file.type });
    if (link.error || !link.uploadUrl || !link.publicUrl) return { urls, error: link.error ?? 'Upload failed.' };
    const sent = await fetch(link.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file }).catch(
      () => null,
    );
    if (!sent?.ok) return { urls, error: `${file.name} didn’t upload. Try again.` };
    urls.push(link.publicUrl);
  }
  return { urls };
}

function UploadButton({ label, multiple, onDone }: { label: string; multiple?: boolean; onDone: (urls: string[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <label className={cn(BUTTON, 'cursor-pointer focus-within:border-cyan', busy && 'opacity-50')}>
        <Upload className="h-4 w-4" aria-hidden />
        {busy ? 'Uploading…' : label}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple={multiple}
          disabled={busy}
          className="sr-only"
          onChange={async (e) => {
            const { files } = e.target;
            if (!files?.length) return;
            setBusy(true);
            const result = await uploadPhotos(files);
            e.target.value = '';
            setBusy(false);
            setError(result.error ?? null);
            if (result.urls.length) onDone(result.urls);
          }}
        />
      </label>
      {error && (
        <p role="alert" className="mt-2 text-sm text-flag-red">
          {error}
        </p>
      )}
    </div>
  );
}

/** Rows of two linked boxes: specs, and questions with their answers. */
function PairEditor({
  rows,
  onChange,
  labels,
  addLabel,
  long,
}: {
  rows: Pair[];
  onChange: (rows: Pair[]) => void;
  labels: [string, string];
  addLabel: string;
  long?: boolean;
}) {
  const set = (i: number, patch: Partial<Pair>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div className="space-y-3">
      {rows.map((row, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className={cn('grid flex-1 gap-2', !long && 'sm:grid-cols-[1fr_2fr]')}>
            <input aria-label={labels[0]} placeholder={labels[0]} className={INPUT} value={row.a} onChange={(e) => set(i, { a: e.target.value })} />
            {long ? (
              <textarea aria-label={labels[1]} placeholder={labels[1]} rows={3} className={INPUT} value={row.b} onChange={(e) => set(i, { b: e.target.value })} />
            ) : (
              <input aria-label={labels[1]} placeholder={labels[1]} className={INPUT} value={row.b} onChange={(e) => set(i, { b: e.target.value })} />
            )}
          </div>
          <IconButton label="Remove" onClick={() => onChange(rows.filter((_, j) => j !== i))}>
            <Trash2 className="h-4 w-4" />
          </IconButton>
        </div>
      ))}
      <button type="button" className={BUTTON} onClick={() => onChange([...rows, { a: '', b: '' }])}>
        <Plus className="h-4 w-4" aria-hidden /> {addLabel}
      </button>
    </div>
  );
}

export interface ProductFormProps {
  /** Null when adding a new one. */
  row: ProductRow | null;
  categories: string[];
  aioOptions: { id: string; label: string }[];
}

/** Add or edit a product: everything that appears on its page. */
export function ProductForm({ row, categories, aioOptions }: ProductFormProps) {
  const router = useRouter();
  const [f, setF] = useState({
    title: row?.title ?? '',
    handle: row?.handle ?? '',
    subtitle: row?.subtitle ?? '',
    description: row?.description ?? '',
    category: row?.category ?? '',
    status: row?.status ?? ('draft' as ProductStatus),
    fulfilment: row?.fulfilment ?? ('stock' as ProductRow['fulfilment']),
    supplier: row?.supplier ?? '',
    badge: row?.badge ?? '',
    featured: row?.featured ?? false,
    sortOrder: String(row?.sort_order ?? 0),
    charity: row?.tags.includes('amc') ?? false,
    highlights: row?.highlights.join('\n') ?? '',
    box: row?.box_contents.join('\n') ?? '',
    compatibility: row?.compatibility.join('\n') ?? '',
    video: row?.video_url ?? '',
    aio: row?.aio_features ?? [],
    customLabel: row?.personalization?.label ?? '',
    customMax: String(row?.personalization?.maxLength ?? 20),
    customRequired: row?.personalization?.required ?? true,
    customPlaceholder: row?.personalization?.placeholder ?? '',
    shipping: money(row?.shipping_pence ?? null),
    dispatch: row?.dispatch_note ?? '',
    brand: row?.brand ?? '',
    googleCategory: row?.google_category ?? '',
    googleFeed: row?.google_feed ?? true,
  });
  const [images, setImages] = useState(row?.images ?? []);
  const [features, setFeatures] = useState<Feature[]>(row?.features.map((x) => ({ ...x, image: x.image ?? '' })) ?? []);
  const [specs, setSpecs] = useState<Pair[]>(row?.specs.map((s) => ({ a: s.label, b: s.value })) ?? []);
  const [faqs, setFaqs] = useState<Pair[]>(row?.faqs.map((q) => ({ a: q.q, b: q.a })) ?? []);
  const [variants, setVariants] = useState<Variant[]>(() => variantsOf(row));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  // After a save the page reloads its data: take the new option ids and any
  // stock that sold meanwhile, so the next save starts from the truth.
  const updatedAt = row?.updated_at;
  useEffect(() => {
    setVariants(variantsOf(row));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedAt]);

  const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K]) => setF((old) => ({ ...old, [key]: value }));
  const setVariant = (i: number, patch: Partial<Variant>) =>
    setVariants((old) => old.map((v, j) => (j === i ? { ...v, ...patch } : v)));
  const addSpecs = (labels: string[]) =>
    setSpecs((old) => [...old, ...labels.filter((l) => !old.some((s) => s.a === l)).map((a) => ({ a, b: '' }))]);
  const counted = f.fulfilment === 'stock';

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (f.shipping.trim() && toPence(f.shipping) === null) {
      return setMessage({ tone: 'error', text: 'The delivery price should look like 4.99.' });
    }
    setBusy(true);
    setMessage(null);
    const otherTags = (row?.tags ?? []).filter((t) => t !== 'amc');
    const result = await api<{ id?: string }>(row ? `/api/admin/products/${row.id}` : '/api/admin/products', row ? 'PUT' : 'POST', {
      product: {
        title: f.title,
        handle: f.handle || f.title,
        subtitle: f.subtitle,
        description: f.description,
        category: f.category,
        status: f.status,
        fulfilment: f.fulfilment,
        supplier: counted ? '' : f.supplier,
        images,
        tags: f.charity ? [...otherTags, 'amc'] : otherTags,
        badge: f.badge,
        featured: f.featured,
        sort_order: toCount(f.sortOrder) ?? 0,
        highlights: lines(f.highlights),
        features,
        specs: specs.map((s) => ({ label: s.a, value: s.b })),
        box_contents: lines(f.box),
        compatibility: lines(f.compatibility),
        faqs: faqs.map((q) => ({ q: q.a, a: q.b })),
        video_url: f.video,
        aio_features: f.aio,
        personalization: {
          label: f.customLabel,
          required: f.customRequired,
          maxLength: toCount(f.customMax) ?? 20,
          placeholder: f.customPlaceholder,
        },
        shipping_pence: toPence(f.shipping),
        dispatch_note: f.dispatch,
        brand: f.brand,
        google_category: f.googleCategory,
        google_feed: f.googleFeed,
      },
      variants: variants.map((v) => ({
        id: v.id,
        name: v.name,
        size: v.size,
        color: v.color,
        price_pence: toPence(v.price),
        stock: counted ? toCount(v.stock) : null,
        stock_was: v.stockWas,
        sku: v.sku,
        gtin: v.gtin,
        mpn: v.mpn,
        image: v.image,
        available: v.available,
      })),
    });
    setBusy(false);
    if (result.error || !result.id) return setMessage({ tone: 'error', text: result.error ?? 'That didn’t save. Try again.' });
    if (row) {
      setMessage({ tone: 'ok', text: 'Saved.' });
      router.refresh();
    } else {
      router.replace(`/admin/products/${result.id}`);
    }
  }

  async function remove() {
    if (!row || !window.confirm(`Delete “${row.title}” for good? Past orders keep their record of it.`)) return;
    setBusy(true);
    const result = await api(`/api/admin/products/${row.id}`, 'DELETE');
    if (!result.error) return router.replace('/admin/products');
    setBusy(false);
    setMessage({ tone: 'error', text: result.error });
  }

  return (
    <form onSubmit={save} className="space-y-6 pb-28">
      <Panel title="The basics">
        <Field label="Name">
          <input className={INPUT} required value={f.title} onChange={(e) => set('title', e.target.value)} />
        </Field>
        <Field label="One-line summary" hint="Shown under the name in the store and in Google results.">
          <input className={INPUT} maxLength={200} value={f.subtitle} onChange={(e) => set('subtitle', e.target.value)} />
        </Field>
        <Field label="Description">
          <textarea className={INPUT} rows={5} value={f.description} onChange={(e) => set('description', e.target.value)} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" hint="Becomes a filter in the store. Pick one or type a new one.">
            <input className={INPUT} list="categories" value={f.category} onChange={(e) => set('category', e.target.value)} />
            <datalist id="categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Field label="Visibility">
            <select className={INPUT} value={f.status} onChange={(e) => set('status', e.target.value as ProductStatus)}>
              <option value="draft">Draft: only you can see it</option>
              <option value="coming_soon">Coming soon: on show, not for sale</option>
              <option value="active">In the store: on sale</option>
              <option value="archived">Archived: hidden</option>
            </select>
          </Field>
        </div>
      </Panel>

      <Panel title="Photos" intro="The first photo is the main one. Square photos of 1200 pixels or more look best.">
        {images.length > 0 && (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {images.map((src, i) => (
              <li key={src}>
                <div className="relative aspect-square overflow-hidden rounded-lg border border-line bg-elevated">
                  <Image src={src} alt={`Photo ${i + 1}`} fill sizes="200px" className="object-cover" />
                </div>
                <div className="mt-2 flex justify-between">
                  <IconButton label="Move earlier" disabled={i === 0} onClick={() => setImages(move(images, i, i - 1))}>
                    <ArrowUp className="h-4 w-4 -rotate-90" />
                  </IconButton>
                  <IconButton label="Move later" disabled={i === images.length - 1} onClick={() => setImages(move(images, i, i + 1))}>
                    <ArrowDown className="h-4 w-4 -rotate-90" />
                  </IconButton>
                  <IconButton label="Remove photo" onClick={() => setImages(images.filter((_, j) => j !== i))}>
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              </li>
            ))}
          </ul>
        )}
        <UploadButton label="Upload photos" multiple onDone={(urls) => setImages((old) => [...old, ...urls])} />
      </Panel>

      <Panel title="Price and stock" intro="Add an option for each size, colour or version. One option is fine.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Where it comes from">
            <select
              className={INPUT}
              value={f.fulfilment}
              onChange={(e) => set('fulfilment', e.target.value as ProductRow['fulfilment'])}
            >
              <option value="stock">Our own stock: count it</option>
              <option value="made_to_order">Made to order: don’t count it</option>
            </select>
          </Field>
          {!counted && (
            <Field label="Who makes it" hint="Shown on the order so you know where to place it.">
              <input className={INPUT} placeholder="Tapstitch" value={f.supplier} onChange={(e) => set('supplier', e.target.value)} />
            </Field>
          )}
        </div>
        <ul className="space-y-4">
          {variants.map((v, i) => (
            <li key={v.key} className="rounded-lg border border-line p-4">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
                <Field label="Option name" className="col-span-2 sm:col-span-1">
                  <input className={INPUT} value={v.name} onChange={(e) => setVariant(i, { name: e.target.value })} />
                </Field>
                <Field label="Price (£)">
                  <input className={INPUT} inputMode="decimal" placeholder="24.99" value={v.price} onChange={(e) => setVariant(i, { price: e.target.value })} />
                </Field>
                {counted ? (
                  <Field label="In stock">
                    <input className={INPUT} inputMode="numeric" placeholder="0" value={v.stock} onChange={(e) => setVariant(i, { stock: e.target.value })} />
                  </Field>
                ) : (
                  <span />
                )}
                <div className="flex items-end">
                  <IconButton label={`Remove ${v.name}`} disabled={variants.length === 1} onClick={() => setVariants(variants.filter((_, j) => j !== i))}>
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-cyan">Size, colour, photo and codes</summary>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <Field label="Size">
                    <input className={INPUT} value={v.size} onChange={(e) => setVariant(i, { size: e.target.value })} />
                  </Field>
                  <Field label="Colour">
                    <input className={INPUT} value={v.color} onChange={(e) => setVariant(i, { color: e.target.value })} />
                  </Field>
                  <Field label="Photo for this option">
                    <select className={INPUT} value={v.image} onChange={(e) => setVariant(i, { image: e.target.value })}>
                      <option value="">Main photo</option>
                      {[...new Set([...images, ...(v.image ? [v.image] : [])])].map((src, n) => (
                        <option key={src} value={src}>
                          Photo {n + 1}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Your code (SKU)">
                    <input className={INPUT} value={v.sku} onChange={(e) => setVariant(i, { sku: e.target.value })} />
                  </Field>
                  <Field label="Barcode (GTIN)" hint="Only if it has one.">
                    <input className={INPUT} inputMode="numeric" value={v.gtin} onChange={(e) => setVariant(i, { gtin: e.target.value })} />
                  </Field>
                  <Field label="Maker’s part number">
                    <input className={INPUT} value={v.mpn} onChange={(e) => setVariant(i, { mpn: e.target.value })} />
                  </Field>
                </div>
                <label className="mt-4 flex items-center gap-3 text-sm text-ink">
                  <input type="checkbox" className="h-5 w-5 accent-cyan" checked={v.available} onChange={(e) => setVariant(i, { available: e.target.checked })} />
                  Can be bought
                </label>
              </details>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={BUTTON}
          onClick={() => setVariants([...variants, { ...blankVariant(), name: '', price: variants.at(-1)?.price ?? '' }])}
        >
          <Plus className="h-4 w-4" aria-hidden /> Add an option
        </button>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Delivery price (£)" hint={`Leave empty for the usual £${money(STANDARD_SHIPPING_PENCE)}. A mixed basket pays the highest one, once.`}>
            <input className={INPUT} inputMode="decimal" placeholder={money(STANDARD_SHIPPING_PENCE)} value={f.shipping} onChange={(e) => set('shipping', e.target.value)} />
          </Field>
          <Field label="Dispatch note" hint="For example: Posted within 2 working days.">
            <input className={INPUT} value={f.dispatch} onChange={(e) => set('dispatch', e.target.value)} />
          </Field>
        </div>
      </Panel>

      <Panel title="Selling points" intro="Short ticks beside the price. Three to five works well.">
        <Field label="One per line">
          <textarea className={INPUT} rows={4} value={f.highlights} onChange={(e) => set('highlights', e.target.value)} />
        </Field>
      </Panel>

      <Panel title="Features" intro="Big sections further down the page. Add a photo to each if you can.">
        {features.map((feature, i) => {
          const patch = (p: Partial<Feature>) => setFeatures(features.map((x, j) => (j === i ? { ...x, ...p } : x)));
          return (
            <div key={i} className="space-y-3 rounded-lg border border-line p-4">
              <div className="flex gap-2">
                <input aria-label="Feature heading" placeholder="Heading" className={INPUT} value={feature.title} onChange={(e) => patch({ title: e.target.value })} />
                <IconButton label="Move up" disabled={i === 0} onClick={() => setFeatures(move(features, i, i - 1))}>
                  <ArrowUp className="h-4 w-4" />
                </IconButton>
                <IconButton label="Remove feature" onClick={() => setFeatures(features.filter((_, j) => j !== i))}>
                  <Trash2 className="h-4 w-4" />
                </IconButton>
              </div>
              <textarea aria-label="Feature text" placeholder="What it does and why it matters" rows={4} className={INPUT} value={feature.body} onChange={(e) => patch({ body: e.target.value })} />
              <div className="flex flex-wrap items-center gap-4">
                {feature.image && (
                  <>
                    <div className="relative h-20 w-28 overflow-hidden rounded-lg border border-line">
                      <Image src={feature.image} alt="" fill sizes="112px" className="object-cover" />
                    </div>
                    <button type="button" className={BUTTON} onClick={() => patch({ image: '' })}>
                      Remove photo
                    </button>
                  </>
                )}
                <UploadButton label={feature.image ? 'Replace photo' : 'Add a photo'} onDone={([url]) => patch({ image: url })} />
              </div>
            </div>
          );
        })}
        <button type="button" className={BUTTON} onClick={() => setFeatures([...features, { title: '', body: '', image: '' }])}>
          <Plus className="h-4 w-4" aria-hidden /> Add a feature
        </button>
        <Field label="YouTube video" hint="Optional. Paste the link.">
          <input className={INPUT} type="url" value={f.video} onChange={(e) => set('video', e.target.value)} />
        </Field>
      </Panel>

      <Panel
        title="Works with Apex AIO"
        intro="Tick what this product does with the app, and the page explains each one using the app’s own feature text."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {aioOptions.map((o) => (
            <label key={o.id} className="flex items-center gap-3 text-ink">
              <input
                type="checkbox"
                className="h-5 w-5 accent-cyan"
                checked={f.aio.includes(o.id)}
                onChange={(e) => set('aio', e.target.checked ? [...f.aio, o.id] : f.aio.filter((id) => id !== o.id))}
              />
              {o.label}
            </label>
          ))}
        </div>
      </Panel>

      <Panel title="Specs and details" intro="Rows left without a value don’t show.">
        <PairEditor rows={specs} onChange={setSpecs} labels={['Spec', 'Value']} addLabel="Add a spec" />
        <div className="flex flex-wrap gap-3">
          <button type="button" className={BUTTON} onClick={() => addSpecs(DISPLAY_SPECS)}>
            Add rows for a dash or DDU
          </button>
          <button type="button" className={BUTTON} onClick={() => addSpecs(MOUNT_SPECS)}>
            Add rows for a holder or mount
          </button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="In the box" hint="One per line.">
            <textarea className={INPUT} rows={4} value={f.box} onChange={(e) => set('box', e.target.value)} />
          </Field>
          <Field label="Fits and works with" hint="One per line: rigs, profiles, sims.">
            <textarea className={INPUT} rows={4} value={f.compatibility} onChange={(e) => set('compatibility', e.target.value)} />
          </Field>
        </div>
      </Panel>

      <Panel title="Questions and answers">
        <PairEditor rows={faqs} onChange={setFaqs} labels={['Question', 'Answer']} addLabel="Add a question" long />
      </Panel>

      <Panel title="Store and Google settings">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Badge on the photo" hint="For example: New, or Limited run.">
            <input className={INPUT} maxLength={30} value={f.badge} onChange={(e) => set('badge', e.target.value)} />
          </Field>
          <Field label="Order in the store" hint="Lower numbers come first.">
            <input className={INPUT} inputMode="numeric" value={f.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} />
          </Field>
          <Field label="Brand" hint="Leave empty for Apex & Chill Racing.">
            <input className={INPUT} value={f.brand} onChange={(e) => set('brand', e.target.value)} />
          </Field>
          <Field label="Google category" hint="Optional. Google works it out if you leave this empty.">
            <input className={INPUT} value={f.googleCategory} onChange={(e) => set('googleCategory', e.target.value)} />
          </Field>
          <Field label="Web address" hint={`apexandchillracing.co.uk/merch/${slugify(f.handle || f.title) || '…'}`}>
            <input className={INPUT} placeholder={slugify(f.title)} value={f.handle} onChange={(e) => set('handle', e.target.value)} />
          </Field>
          <Field label="Let buyers personalise it" hint="Name the box they fill in, such as “Race number”. Empty means no.">
            <input className={INPUT} value={f.customLabel} onChange={(e) => set('customLabel', e.target.value)} />
          </Field>
          {f.customLabel && (
            <>
              <Field label="Most characters allowed">
                <input className={INPUT} inputMode="numeric" value={f.customMax} onChange={(e) => set('customMax', e.target.value)} />
              </Field>
              <Field label="Example shown in the box">
                <input className={INPUT} value={f.customPlaceholder} onChange={(e) => set('customPlaceholder', e.target.value)} />
              </Field>
            </>
          )}
        </div>
        <div className="space-y-3 text-ink">
          {f.customLabel && (
            <label className="flex items-center gap-3">
              <input type="checkbox" className="h-5 w-5 accent-cyan" checked={f.customRequired} onChange={(e) => set('customRequired', e.target.checked)} />
              Buyers have to fill in “{f.customLabel}”
            </label>
          )}
          <label className="flex items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-cyan" checked={f.featured} onChange={(e) => set('featured', e.target.checked)} />
            Show at the top of the store
          </label>
          <label className="flex items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-cyan" checked={f.googleFeed} onChange={(e) => set('googleFeed', e.target.checked)} />
            List on Google once it’s on sale
          </label>
          <label className="flex items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-cyan" checked={f.charity} onChange={(e) => set('charity', e.target.checked)} />
            Part of the Andy’s Man Club charity range
          </label>
        </div>
      </Panel>

      {row && (
        <button type="button" onClick={remove} disabled={busy} className="text-sm text-flag-red hover:underline">
          Delete this product
        </button>
      )}

      <div className="fixed inset-x-0 bottom-0 z-[80] border-t border-line bg-base/95 backdrop-blur">
        <div className="container-rail flex flex-wrap items-center gap-4 py-3">
          <button type="submit" className={PRIMARY} disabled={busy}>
            {busy ? 'Saving…' : row ? 'Save changes' : 'Add product'}
          </button>
          {row && (
            <Link href={`/admin/products/${row.id}/preview`} target="_blank" className={BUTTON}>
              Preview last save
            </Link>
          )}
          {message && <Notice tone={message.tone}>{message.text}</Notice>}
        </div>
      </div>
    </form>
  );
}
