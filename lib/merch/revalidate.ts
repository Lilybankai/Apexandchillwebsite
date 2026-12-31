import { revalidatePath } from 'next/cache';

/** Refresh every page that shows products, after an edit or a sale. */
export function revalidateStore(): void {
  revalidatePath('/merch');
  revalidatePath('/merch/[handle]', 'page');
  revalidatePath('/api/merch/products');
  revalidatePath('/google-products.xml');
  revalidatePath('/sitemap.xml');
}
