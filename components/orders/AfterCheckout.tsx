'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { clearCart } from '@/lib/merch/cart';

/**
 * Runs when Stripe sends a customer back: empties the basket they just paid
 * for, and re-checks for the order for a minute, as Stripe can tell us about
 * the payment a few seconds after it returns the customer.
 */
export function AfterCheckout({ waiting, sessionId }: { waiting: boolean; sessionId: string }) {
  const router = useRouter();
  useEffect(() => {
    // Once per checkout, so reopening this page later spares a new basket.
    const key = 'apexchill.cleared';
    if (localStorage.getItem(key) === sessionId) return;
    clearCart();
    localStorage.setItem(key, sessionId);
  }, [sessionId]);
  useEffect(() => {
    if (!waiting) return;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      router.refresh();
      if (tries >= 20) clearInterval(timer);
    }, 3000);
    return () => clearInterval(timer);
  }, [waiting, router]);
  return null;
}
