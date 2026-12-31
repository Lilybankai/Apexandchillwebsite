/**
 * Delivery pricing. One order is one parcel: it's charged at the highest rate
 * among its items, so adding a sticker to a dash doesn't add a second postage.
 */

/** Used by any product without its own rate, in pence. */
export const STANDARD_SHIPPING_PENCE = 499;

export const SHIPPING_COUNTRIES = ['GB', 'IE'] as const;

export function productShippingPence(product: { shippingPence?: number }): number {
  return product.shippingPence ?? STANDARD_SHIPPING_PENCE;
}

export function orderShippingPence(products: { shippingPence?: number }[]): number {
  return products.length ? Math.max(...products.map(productShippingPence)) : STANDARD_SHIPPING_PENCE;
}
