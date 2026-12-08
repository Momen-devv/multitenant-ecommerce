import type { CheckoutSnapshot } from '@/infrastructure/database/schema/orders.schema';

export function couponDiscountAmount(
  subtotal: number,
  type: 'percentage' | 'fixed',
  value: number,
) {
  return type === 'fixed'
    ? Math.min(subtotal, value)
    : Math.round((subtotal * value) / 100);
}

export function paymentMerchandise(snapshot: CheckoutSnapshot) {
  let runningSubtotal = 0n;
  let allocatedDiscount = 0;

  return snapshot.items.map((item) => {
    const original = {
      quantity: item.quantity,
      unitAmount: item.unitPrice,
      productName: item.name,
      productDescription: item.variantTitle,
    };
    if (!snapshot.coupon) return original;

    // Allocate from cumulative amounts so line discounts add up to the exact
    // order discount, even when a proportion falls between two cents.
    runningSubtotal += BigInt(item.lineTotal);
    const cumulativeDiscount = Number(
      (runningSubtotal * BigInt(snapshot.coupon.amount)) /
        BigInt(snapshot.subtotal),
    );
    const netLineTotal =
      item.lineTotal - (cumulativeDiscount - allocatedDiscount);
    allocatedDiscount = cumulativeDiscount;
    if (netLineTotal % item.quantity === 0) {
      return { ...original, unitAmount: netLineTotal / item.quantity };
    }
    // Keep the variant on one Stripe line using an integer amount and show
    // the number of units in the description.
    return {
      ...original,
      quantity: 1,
      unitAmount: netLineTotal,
      productDescription: `${item.variantTitle} × ${item.quantity}`,
    };
  });
}
