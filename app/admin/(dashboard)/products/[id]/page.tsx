import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductForm } from '@/components/admin/ProductForm';
import { productFormOptions } from '@/components/admin/product-form-options';
import { getProductRow } from '@/lib/merch/admin-products';

export const metadata: Metadata = { title: 'Admin: Edit product', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const [row, options] = await Promise.all([getProductRow((await params).id), productFormOptions()]);
  if (!row) notFound();
  return (
    <>
      <h1 className="mb-6 text-3xl text-ink">{row.title}</h1>
      <ProductForm row={row} {...options} />
    </>
  );
}
