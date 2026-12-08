import type { components } from '@/lib/api/schema';
import { formatPrice } from '@/storefront/product-display';
import type { PaymentMethod } from './api';

export type CheckoutOptions =
  components['schemas']['StoreCheckoutOptionsResponseDto'];

export const methodLabels = {
  cash_on_delivery: 'Cash on delivery',
  online: 'Pay online',
} satisfies Record<CheckoutOptions['paymentMethods'][number], string>;

export function CheckoutPaymentMethods({
  options,
  countryCode,
  methods,
  value,
  disabled,
  onChange,
}: {
  options: CheckoutOptions;
  countryCode?: string;
  methods: PaymentMethod[];
  value?: PaymentMethod;
  disabled: boolean;
  onChange: (method: PaymentMethod) => void;
}) {
  return (
    <section className="space-y-4">
      <div className="space-y-1 rounded-lg border border-border p-4 text-sm">
        <p>
          Shipping fee{' '}
          <span className="font-semibold">
            {formatPrice(options.shippingFee, options.currency)}
          </span>
        </p>
        {options.shippingPolicy && (
          <p className="whitespace-pre-wrap wrap-break-word text-muted-foreground">
            {options.shippingPolicy}
          </p>
        )}
      </div>
      <fieldset className="space-y-3" disabled={disabled}>
        <legend className="mb-3 text-lg font-semibold">Payment method</legend>
        {methods.length ? (
          methods.map((method) => (
            <label
              key={method}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4 text-sm font-medium has-checked:border-foreground"
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method}
                checked={value === method}
                onChange={() => onChange(method)}
                className="accent-foreground"
              />
              {methodLabels[method]}
            </label>
          ))
        ) : (
          <p role="status" className="text-sm text-muted-foreground">
            {!options.checkoutAvailable || !options.paymentMethods.length
              ? 'Checkout is currently unavailable for this Store.'
              : countryCode
                ? 'This Store does not deliver to the selected address.'
                : 'Select a delivery address to see available payment methods.'}
          </p>
        )}
      </fieldset>
    </section>
  );
}
