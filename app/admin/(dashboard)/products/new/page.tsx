import type { Metadata } from 'next';
import { ProductForm } from '@/components/admin/ProductForm';
import { productFormOptions } from '@/components/admin/product-form-options';

export const metadata: Metadata = { title: 'Admin: Add a product', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function NewProductPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl text-ink">Add a product</h1>
      <ProductForm row={null} {...(await productFormOptions())} />
    </>
  );
}
