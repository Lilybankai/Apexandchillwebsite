/** Order stages, shared by /admin, the tracking page and the emails. */
export const ORDER_STATUSES = ['new', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'New',
  processing: 'Being prepared',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

/** Still needs something doing by us. */
export const isOpen = (s: OrderStatus): boolean => s === 'new' || s === 'processing';
