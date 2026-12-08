import type { NextRequest } from 'next/server';
import { apiOrigin } from '@/lib/api/origin';

const requestHeaders = [
  'accept',
  'accept-language',
  'content-type',
  'cookie',
  'idempotency-key',
  'last-event-id',
  'origin',
  'referer',
  'sec-fetch-dest',
  'sec-fetch-mode',
  'sec-fetch-site',
  'stripe-signature',
  'user-agent',
  'x-correlation-id',
  'x-csrf-token',
  'x-expected-store-id',
];

const omittedResponseHeaders = new Set([
  'connection',
  'content-encoding',
  'content-length',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'set-cookie',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

async function proxyApi(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!/^\/api\/(?:v1(?:\/|$)|auth(?:\/|$)|csrf-token$)/.test(pathname)) {
    return new Response(null, { status: 404 });
  }

  const url = new URL(apiOrigin());
  url.pathname = pathname;
  url.search = search;
  const headers = new Headers({ 'Accept-Encoding': 'identity' });
  for (const name of requestHeaders) {
    const value = request.headers.get(name);
    if (value !== null) headers.set(name, value);
  }

  const upstream = await fetch(url, {
    method: request.method,
    headers,
    ...(request.body && { body: request.body, duplex: 'half' }),
    signal: request.signal,
    redirect: 'manual',
    cache: 'no-store',
  });

  const outgoing = new Headers();
  const connectionHeaders = new Set(
    upstream.headers
      .get('connection')
      ?.toLowerCase()
      .split(',')
      .map((name) => name.trim()),
  );
  for (const [name, value] of upstream.headers) {
    if (!omittedResponseHeaders.has(name) && !connectionHeaders.has(name)) {
      outgoing.set(name, value);
    }
  }
  for (const cookie of upstream.headers.getSetCookie())
    outgoing.append('Set-Cookie', cookie);
  outgoing.set('Cache-Control', 'private, no-store, no-transform');

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: outgoing,
  });
}

export {
  proxyApi as GET,
  proxyApi as HEAD,
  proxyApi as POST,
  proxyApi as PUT,
  proxyApi as PATCH,
  proxyApi as DELETE,
  proxyApi as OPTIONS,
};
