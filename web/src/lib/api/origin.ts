export function apiOrigin() {
  const url = new URL(process.env.API_ORIGIN ?? 'http://localhost:3000');
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.href !== `${url.origin}/`
  ) {
    throw new Error(
      'API_ORIGIN must be an HTTP(S) origin without a path or credentials.',
    );
  }
  return url.origin;
}
