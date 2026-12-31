/**
 * What Google is told about products: the Merchant Center feed and the matching
 * schema.org markup on product pages. Google compares the two, so ids, prices
 * and availability come from the same helpers.
 */

import { createHash } from 'node:crypto';
import type { Product, ProductVariant } from '@/lib/types';
import { SHIPPING_COUNTRIES, productShippingPence } from '@/lib/merch/shipping';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const APPAREL_CATEGORIES = /^(hoodies|t-shirts|apparel|caps|hats)$/i;

const isApparel = (p: Product): boolean =>
  p.googleCategory ? p.googleCategory.startsWith('Apparel') : APPAREL_CATEGORIES.test(p.category);

const absolute = (src: string): string => (src.startsWith('http') ? src : `${SITE_URL}${src}`);

/** Google caps ids at 50 characters. Long ones are hashed, which keeps them stable. */
const shortId = (id: string): string => (id.length <= 50 ? id : createHash('sha1').update(id).digest('hex'));

const offerId = (v: ProductVariant): string => shortId(v.sku ?? v.id);

export function variantUrl(product: Product, variant: ProductVariant): string {
  const base = `${SITE_URL}/merch/${product.handle}`;
  return product.variants.length > 1 ? `${base}?variant=${encodeURIComponent(variant.id)}` : base;
}

const describe = (p: Product): string => p.description || p.subtitle || p.title;

/** `Standard` is the placeholder name for a product with no options. */
const fullName = (p: Product, v: ProductVariant): string =>
  p.variants.length > 1 ? `${p.title} — ${v.name}` : p.title;

function escapeXml(s: string): string {
  return s
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

type Field = [name: string, value: string | undefined];

function itemXml(product: Product, variant: ProductVariant): string {
  const image = variant.image ?? product.images[0];
  const fields: Field[] = [
    ['g:id', offerId(variant)],
    ['g:item_group_id', product.variants.length > 1 ? shortId(product.id) : undefined],
    ['g:title', fullName(product, variant).slice(0, 150)],
    ['g:description', describe(product).slice(0, 5000)],
    ['g:link', variantUrl(product, variant)],
    ['g:image_link', absolute(image)],
    ...product.images
      .filter((src) => src !== image)
      .slice(0, 10)
      .map((src): Field => ['g:additional_image_link', absolute(src)]),
    ['g:availability', variant.available ? 'in_stock' : 'out_of_stock'],
    ['g:price', `${variant.price.toFixed(2)} GBP`],
    ['g:condition', 'new'],
    ['g:brand', product.brand ?? SITE_NAME],
    ['g:gtin', variant.gtin],
    ['g:mpn', variant.mpn],
    ['g:identifier_exists', variant.gtin || variant.mpn ? undefined : 'no'],
    ['g:google_product_category', product.googleCategory],
    ['g:product_type', product.category],
    ['g:color', variant.color],
    ['g:size', variant.size],
    ['g:gender', isApparel(product) ? 'unisex' : undefined],
    ['g:age_group', isApparel(product) ? 'adult' : undefined],
  ];
  const shipping = SHIPPING_COUNTRIES.map(
    (country) =>
      `<g:shipping><g:country>${country}</g:country><g:service>Standard</g:service><g:price>${(productShippingPence(product) / 100).toFixed(2)} GBP</g:price></g:shipping>`,
  ).join('');
  const body = fields
    .filter((f): f is [string, string] => Boolean(f[1]))
    .map(([name, value]) => `<${name}>${escapeXml(value)}</${name}>`)
    .join('\n');
  return `<item>\n${body}\n${shipping}\n</item>`;
}

/** The Merchant Center feed. Coming-soon products wait until they can be bought. */
export function buildGoogleFeed(products: Product[]): string {
  const items = products
    .filter((p) => !p.comingSoon && p.googleFeed !== false)
    .flatMap((p) => p.variants.map((v) => itemXml(p, v)));
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${escapeXml(SITE_NAME)}</title>
<link>${SITE_URL}/merch</link>
<description>Sim racing gear and merch from ${escapeXml(SITE_NAME)}</description>
${items.join('\n')}
</channel>
</rss>`;
}

/** schema.org Product (or ProductGroup, when there are options) for its page. */
export function buildProductJsonLd(product: Product): object | null {
  if (product.comingSoon || product.variants.length === 0) return null;
  const brand = { '@type': 'Brand', name: product.brand ?? SITE_NAME };
  const shippingDetails = {
    '@type': 'OfferShippingDetails',
    shippingRate: {
      '@type': 'MonetaryAmount',
      value: (productShippingPence(product) / 100).toFixed(2),
      currency: 'GBP',
    },
    shippingDestination: SHIPPING_COUNTRIES.map((c) => ({ '@type': 'DefinedRegion', addressCountry: c })),
  };
  // Personalised items are exempt from the 14 days. Keep in step with /returns.
  const returnPolicy = {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: SHIPPING_COUNTRIES,
    merchantReturnLink: `${SITE_URL}/returns`,
    ...(product.personalization?.required
      ? { returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted' }
      : {
          returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
          merchantReturnDays: 14,
          returnMethod: 'https://schema.org/ReturnByMail',
          returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
        }),
  };
  const toNode = (v: ProductVariant) => ({
    '@type': 'Product',
    name: fullName(product, v),
    description: describe(product),
    image: absolute(v.image ?? product.images[0]),
    sku: offerId(v),
    brand,
    ...(v.gtin ? { gtin: v.gtin } : {}),
    ...(v.mpn ? { mpn: v.mpn } : {}),
    ...(v.color ? { color: v.color } : {}),
    ...(v.size ? { size: v.size } : {}),
    offers: {
      '@type': 'Offer',
      url: variantUrl(product, v),
      price: v.price.toFixed(2),
      priceCurrency: 'GBP',
      availability: `https://schema.org/${v.available ? 'InStock' : 'OutOfStock'}`,
      itemCondition: 'https://schema.org/NewCondition',
      shippingDetails,
      hasMerchantReturnPolicy: returnPolicy,
    },
  });
  if (product.variants.length === 1) {
    return { '@context': 'https://schema.org', ...toNode(product.variants[0]), image: product.images.map(absolute) };
  }
  const variesBy = [
    product.variants.some((v) => v.color) && 'https://schema.org/color',
    product.variants.some((v) => v.size) && 'https://schema.org/size',
  ].filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProductGroup',
    name: product.title,
    description: describe(product),
    url: `${SITE_URL}/merch/${product.handle}`,
    productGroupID: shortId(product.id),
    brand,
    ...(variesBy.length ? { variesBy } : {}),
    hasVariant: product.variants.map(toNode),
  };
}
