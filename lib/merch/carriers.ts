/** Couriers offered in /admin, with the tracking page each one links to. */
export const CARRIERS: Record<string, ((tracking: string) => string) | null> = {
  'Royal Mail': (n) => `https://www.royalmail.com/track-your-item#/tracking-results/${encodeURIComponent(n)}`,
  Evri: (n) => `https://www.evri.com/track/parcel/${encodeURIComponent(n)}/details`,
  UPS: (n) => `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}`,
  DHL: (n) => `https://www.dhl.com/gb-en/home/tracking.html?tracking-id=${encodeURIComponent(n)}`,
  // Their link formats vary, so paste the one the courier gives you.
  DPD: null,
  Yodel: null,
  Other: null,
};

export function trackingUrlFor(carrier: string | null, tracking: string | null): string | null {
  return (carrier && tracking && CARRIERS[carrier]?.(tracking)) || null;
}
