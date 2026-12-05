import type { components } from '@/lib/api/schema';

export type SavedAddress = components['schemas']['AddressResponseDto'];

type DisplayAddress = Omit<
  components['schemas']['CheckoutAddressDto'],
  'addressLine2' | 'region' | 'postalCode'
> &
  Pick<SavedAddress, 'addressLine2' | 'region' | 'postalCode'> &
  Partial<Pick<SavedAddress, 'label' | 'isDefault'>>;

export function AddressDetails({ address }: { address: DisplayAddress }) {
  return (
    <span className="block min-w-0 space-y-1 text-sm wrap-break-word">
      {address.label && (
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-base font-semibold">{address.label}</span>
          {address.isDefault && <span>Default</span>}
        </span>
      )}
      <span className="block">
        {address.recipientName} · {address.recipientPhone}
      </span>
      <span className="block">
        {[address.addressLine1, address.addressLine2]
          .filter(Boolean)
          .join(', ')}
      </span>
      <span className="block">
        {[address.city, address.region, address.postalCode, address.countryCode]
          .filter(Boolean)
          .join(', ')}
      </span>
    </span>
  );
}
