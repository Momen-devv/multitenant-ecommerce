import { AddressDetails } from '@/addresses/address-details';
import { formatPrice } from '@/storefront/product-display';
import { type CheckoutQuote, statusLabel } from './api';

export function PurchaseSummary({
  purchase,
}: {
  purchase: Pick<
    CheckoutQuote,
    | 'items'
    | 'subtotal'
    | 'couponCode'
    | 'discountAmount'
    | 'shippingFee'
    | 'total'
    | 'currency'
    | 'shippingAddress'
    | 'shippingPolicy'
    | 'paymentMethod'
  >;
}) {
  const { currency } = purchase;
  return (
    <>
      <ul className="divide-y divide-border text-sm">
        {purchase.items.map((item) => (
          <li key={item.variantId} className="flex justify-between gap-4 py-2">
            <span>
              {item.name} · {item.variantTitle} × {item.quantity}
            </span>
            <span>{formatPrice(item.lineTotal, currency)}</span>
          </li>
        ))}
      </ul>
      <dl className="space-y-2 border-t border-border pt-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt>Subtotal</dt>
          <dd>{formatPrice(purchase.subtotal, currency)}</dd>
        </div>
        {purchase.discountAmount > 0 && (
          <div className="flex justify-between gap-4">
            <dt>Coupon {purchase.couponCode}</dt>
            <dd>−{formatPrice(purchase.discountAmount, currency)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt>Shipping</dt>
          <dd>{formatPrice(purchase.shippingFee, currency)}</dd>
        </div>
        <div className="flex justify-between gap-4 text-base font-semibold">
          <dt>Total</dt>
          <dd>{formatPrice(purchase.total, currency)}</dd>
        </div>
      </dl>
      <div className="space-y-2 border-t border-border pt-3">
        <h3 className="font-semibold">Delivery address</h3>
        <AddressDetails address={purchase.shippingAddress} />
        {purchase.shippingPolicy && (
          <p className="whitespace-pre-wrap wrap-break-word text-sm">
            {purchase.shippingPolicy}
          </p>
        )}
      </div>
      <p className="text-sm">
        Payment method · {statusLabel(purchase.paymentMethod)}
      </p>
    </>
  );
}
