import { accountProfilePath } from '../navigation';

const defaultReturnPath = accountProfilePath;

export function getReturnPath(value: string | string[] | undefined) {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\') ||
    /\s|[\x00-\x1f\x7f]/.test(value)
  ) {
    return defaultReturnPath;
  }

  const url = new URL(value, 'https://marketplace.invalid');
  if (url.pathname.startsWith('//')) return defaultReturnPath;
  return url.pathname + url.search + url.hash;
}

export function authHref(
  page:
    | '/sign-in'
    | '/sign-up'
    | '/forgot-password'
    | '/sign-in/phone'
    | '/forgot-password/phone'
    | '/reactivate-account'
    | '/reset-password'
    | '/verify-email',
  returnTo: string,
  status?: Record<string, string>,
) {
  const query = new URLSearchParams(status);
  if (returnTo !== defaultReturnPath) query.set('returnTo', returnTo);
  return query.size ? `${page}?${query}` : page;
}
