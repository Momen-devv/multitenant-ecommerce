export enum OrderEmailType {
  Placed = 'placed',
  Shipped = 'shipped',
  Delivered = 'delivered',
  Cancelled = 'cancelled',
  Refunded = 'refunded',
}

export function parseOrderEmailType(value: string): OrderEmailType | null {
  return Object.values(OrderEmailType).includes(value as OrderEmailType)
    ? (value as OrderEmailType)
    : null;
}

/** Immutable description of the transition that caused a shopper email. */
export type OrderEmailIntent = {
  type: OrderEmailType;
  orderId: string;
  version: number;
  to: string;
  recipientName: string;
  total: number;
  currency: string;
  reason: string | null;
  coupon?: { code: string; amount: number };
};

/** Accept intents written before recipient details were added without querying
 * the mutable Order record. */
export function parseOrderEmailIntent(value: unknown): OrderEmailIntent | null {
  if (!value || typeof value !== 'object') return null;
  const input = value as Record<string, unknown>;
  if (
    typeof input.orderId === 'string' &&
    typeof input.version === 'number' &&
    typeof input.to === 'string' &&
    typeof input.total === 'number' &&
    typeof input.currency === 'string' &&
    typeof input.type === 'string' &&
    parseOrderEmailType(input.type) !== null
  ) {
    const coupon = input.coupon as Record<string, unknown> | undefined;
    return {
      type: input.type as OrderEmailType,
      orderId: input.orderId,
      version: input.version,
      to: input.to,
      recipientName:
        typeof input.recipientName === 'string' ? input.recipientName : 'there',
      total: input.total,
      currency: input.currency,
      reason: typeof input.reason === 'string' ? input.reason : null,
      ...(coupon &&
      typeof coupon.code === 'string' &&
      typeof coupon.amount === 'number' &&
      Number.isSafeInteger(coupon.amount) &&
      coupon.amount > 0
        ? { coupon: { code: coupon.code, amount: coupon.amount } }
        : {}),
    };
  }
  return null;
}
