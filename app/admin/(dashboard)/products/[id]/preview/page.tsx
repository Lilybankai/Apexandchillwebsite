import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Notice } from '@/components/admin/ui';
import { ProductDetail } from '@/components/merch/ProductDetail';
import { ProductStory } from '@/components/merch/ProductStory';
import { getProductRow, toProduct } from '@/lib/merch/admin-products';

export const metadata: Metadata = { title: 'Admin: Preview', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

/** The product page as customers will see it, whatever its status. */
export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const row = await getProductRow((await params).id);
  if (!row) notFound();
  const product = toProduct(row);
  return (
    <>
      <div className="mb-8">
        <Notice>This is a preview of the last saved version. Only you can see it.</Notice>
      </div>
      <ProductDetail product={product} />
      <ProductStory product={product} />
    </>
  );
}
