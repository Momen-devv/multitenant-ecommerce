import { ApiError } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export const quoteEndpoint = '/api/v1/stores/{storeId}/cart/quote';
export const startCheckoutEndpoint = '/api/v1/stores/{storeId}/cart/checkout';
export const attemptsEndpoint = '/api/v1/users/me/checkouts';
export const attemptEndpoint = '/api/v1/users/me/checkouts/{attemptId}';
export const cancelAttemptEndpoint =
  '/api/v1/users/me/checkouts/{attemptId}/cancel';

export type CheckoutQuote = components['schemas']['QuoteResponseDto'];
export type CheckoutAttempt = components['schemas']['AttemptResponseDto'];
export type CheckoutResult = components['schemas']['StartCheckoutResponseDto'];
export type PaymentMethod =
  components['schemas']['CreateCheckoutQuoteDto']['paymentMethod'];

export function checkoutData<T>({ data }: { data?: T | null }): T {
  if (!data) throw new Error('Missing checkout response.');
  return data;
}

export function attemptHref(attemptId: string) {
  return `/account/checkouts?attemptId=${encodeURIComponent(attemptId)}`;
}

export function checkoutError(error: unknown, fallback: string) {
  return error instanceof ApiError && error.status < 500
    ? error.message
    : fallback;
}

export function paymentLink(value: string | null | undefined) {
  if (!value) return undefined;
  const url = URL.parse(value);
  return url?.protocol === 'https:' ? url.href : undefined;
}

export function statusLabel(status: string) {
  return status
    .replaceAll('_', ' ')
    .replace(/^./, (first) => first.toUpperCase());
}

export function checkoutDate(value: string) {
  return (
    new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    }).format(new Date(value)) + ' UTC'
  );
}
