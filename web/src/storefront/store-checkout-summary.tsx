import { CreditCard, Truck } from 'lucide-react';
import type { components } from '@/lib/api/schema';
import { formatPrice } from './product-display';

type Checkout = components['schemas']['StoreCheckoutOptionsResponseDto'];

const countryNames = new Intl.DisplayNames('en', {
  type: 'region',
  fallback: 'code',
});
const countryList = new Intl.ListFormat('en', { type: 'conjunction' });
const paymentNames = {
  cash_on_delivery: 'Cash on delivery',
  online: 'Online payment',
};

export function StoreCheckoutSummary({ checkout }: { checkout: Checkout }) {
  const {
    checkoutAvailable,
    deliveryCountries,
    shippingFee,
    currency,
    paymentMethods,
    shippingPolicy,
  } = checkout;

  return (
    <section
      aria-label="Delivery and payment"
      className="space-y-2 rounded-xl border bg-muted/50 px-4 py-3 text-sm"
    >
      {checkoutAvailable ? (
        <dl className="flex flex-wrap gap-x-6 gap-y-3">
          <div className="min-w-0">
            <dt className="flex items-center gap-2 text-xs text-muted-foreground">
              <Truck aria-hidden="true" className="size-4 shrink-0" />
              Delivery
            </dt>
            <dd className="pl-6 font-medium">
              {countryList.format(
                deliveryCountries.map((code) => countryNames.of(code) ?? code),
              )}
              {' · '}
              {shippingFee === 0
                ? 'Free shipping'
                : `${formatPrice(shippingFee, currency)} shipping`}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 text-xs text-muted-foreground">
              <CreditCard aria-hidden="true" className="size-4 shrink-0" />
              Payment
            </dt>
            <dd className="pl-6 font-medium">
              {paymentMethods.map((method) => paymentNames[method]).join(' · ')}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="font-medium">
          This store isn’t accepting orders right now.
        </p>
      )}
      {shippingPolicy && (
        <details>
          <summary className="w-fit cursor-pointer text-muted-foreground underline underline-offset-4 hover:text-foreground">
            Shipping policy
          </summary>
          <p className="mt-2 whitespace-pre-wrap break-words">
            {shippingPolicy}
          </p>
        </details>
      )}
    </section>
  );
}
