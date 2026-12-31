import { HUB_FEATURES } from '@/components/aio/hub/features';
import { listProductRows } from '@/lib/merch/admin-products';

const STARTER_CATEGORIES = ['Rig Accessories', 'Dashes & DDUs', 'Hoodies', 'T-Shirts', 'Accessories'];

/** The choices the product form offers: categories in use, and Apex AIO features. */
export async function productFormOptions() {
  const { rows } = await listProductRows();
  return {
    categories: [...new Set([...STARTER_CATEGORIES, ...rows.map((r) => r.category)])].sort(),
    aioOptions: HUB_FEATURES.map((f) => ({ id: f.id, label: f.label })),
  };
}
