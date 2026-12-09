import type {
  ApiArguments,
  ApiBody,
  ApiHttpMethod,
  ApiMethod,
  ApiPath,
  ApiResult,
} from './contracts';

export type ApiErrorKind =
  | 'validation'
  | 'unauthenticated'
  | 'forbidden'
  | 'http';

export class ApiError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;
  readonly code?: string;
  readonly correlationId?: string;
  readonly messages: string[];
  readonly headers: Headers;
  readonly payload: unknown;

  constructor(response: Response, payload: unknown) {
    const fields =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : {};
    const message = fields.message;
    const messages = Array.isArray(message)
      ? message.filter((item): item is string => typeof item === 'string')
      : typeof message === 'string'
        ? [message]
        : [];
    super(
      messages.join(' ') || `API request failed (HTTP ${response.status}).`,
    );
    this.name = 'ApiError';
    this.status = response.status;
    this.code = typeof fields.code === 'string' ? fields.code : undefined;
    this.correlationId =
      response.headers.get('X-Correlation-Id') ??
      (typeof fields.correlationId === 'string'
        ? fields.correlationId
        : undefined);
    this.messages = messages;
    this.headers = response.headers;
    this.payload = payload;

    if (this.status === 401) this.kind = 'unauthenticated';
    else if (this.status === 403) this.kind = 'forbidden';
    else if (this.status === 400 || this.status === 422)
      this.kind = 'validation';
    else this.kind = 'http';
  }
}

function appendQuery(search: URLSearchParams, key: string, value: unknown) {
  if (value == null) return;
  if (Array.isArray(value)) {
    for (const item of value) appendQuery(search, `${key}[]`, item);
  } else if (typeof value === 'object') {
    for (const [field, item] of Object.entries(value)) {
      appendQuery(search, `${key}[${field}]`, item);
    }
  } else {
    search.append(key, String(value));
  }
}

function requestPath(path: ApiPath, params: object = {}, query: object = {}) {
  const values = params as Record<string, string | number>;
  const resolved = path.replace(/\{([^}]+)\}/g, (_, key: string) => {
    const value = values[key];
    if (value === undefined || ['', '.', '..'].includes(String(value))) {
      throw new TypeError(`Invalid API path parameter: ${key}`);
    }
    return encodeURIComponent(value);
  });
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query))
    appendQuery(search, key, value);
  return search.size ? `${resolved}?${search}` : resolved;
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  if (response.headers.get('Content-Type')?.includes('json')) {
    if (response.ok) return JSON.parse(text);
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
  return text;
}

type Transport = (path: string, init: RequestInit) => Promise<Response>;
type StreamPath = '/api/v1/notifications/stream';

let sessionChangeChannel: BroadcastChannel | undefined;

export function getSessionChangeChannel() {
  if (typeof BroadcastChannel !== 'undefined') {
    sessionChangeChannel ??= new BroadcastChannel('marketplace-session-change');
  }
  return sessionChangeChannel;
}

export function createApiClient<
  AllowedMethod extends ApiHttpMethod = ApiHttpMethod,
>(transport: Transport) {
  let pendingWrite: Promise<unknown> = Promise.resolve();
  let changingSession = false;

  async function send(path: string, init: RequestInit) {
    return transport(path, {
      ...init,
      credentials: 'include',
      cache: 'no-store',
      redirect: 'manual',
    });
  }

  async function getCsrfToken(signal?: AbortSignal | null) {
    const response = await send('/api/csrf-token', {
      headers: { Accept: 'application/json' },
      signal,
    });
    const body = await readBody(response);
    if (!response.ok) throw new ApiError(response, body);
    if (
      !body ||
      typeof body !== 'object' ||
      !('csrfToken' in body) ||
      typeof body.csrfToken !== 'string' ||
      !body.csrfToken
    ) {
      throw new Error('The API did not return a CSRF token.');
    }
    return body.csrfToken;
  }

  async function write(path: string, init: RequestInit, headers: Headers) {
    headers.set('X-CSRF-Token', await getCsrfToken(init.signal));
    return send(path, init);
  }

  async function reloadSession(destination: string) {
    const signal = AbortSignal.timeout(8000);
    try {
      const session = await send(
        '/api/v1/auth/get-session?disableCookieCache=true&disableRefresh=true',
        { signal },
      );
      if (session.ok) await getCsrfToken(signal);
    } catch {
      // The new document reads the session again and each write fetches its own token.
    }
    getSessionChangeChannel()?.postMessage('changed');
    window.location.replace(destination);
  }

  return {
    async request<P extends ApiPath, M extends ApiMethod<P> & AllowedMethod>(
      path: P,
      method: M,
      ...[options]: ApiArguments<P, M>
    ): Promise<ApiResult<ApiBody<P, M>>> {
      const url = requestPath(path, options?.params, options?.query);
      const headers = new Headers(options?.headers);
      headers.set('Accept', 'application/json');
      const body = options?.body;
      if (body instanceof FormData) headers.delete('Content-Type');
      else if (body !== undefined)
        headers.set('Content-Type', 'application/json');
      const init: RequestInit = {
        method: method.toUpperCase(),
        headers,
        signal: options?.signal,
        body: body instanceof FormData ? body : JSON.stringify(body),
      };

      let response: Response;
      if (method === 'get') {
        response = await send(url, init);
      } else {
        if (changingSession) throw new Error('The active session is changing.');
        const destination = options?.reloadSessionAt;
        if (destination) changingSession = true;
        // A new session can replace the CSRF cookie. Keep each token/write pair together.
        const request = pendingWrite.then(async () => {
          let result: Response;
          try {
            result = await write(url, init, headers);
          } catch (error) {
            if (destination) changingSession = false;
            throw error;
          }
          if (destination) {
            if (result.ok) await reloadSession(destination);
            else changingSession = false;
          }
          return result;
        });
        pendingWrite = request.catch(() => undefined);
        response = await request;
      }

      const payload = await readBody(response);
      if (!response.ok) throw new ApiError(response, payload);
      return {
        status: response.status,
        headers: response.headers,
        body: payload as ApiBody<P, M>,
      };
    },

    async stream(path: StreamPath, options?: { signal?: AbortSignal }) {
      const response = await send(path, {
        headers: { Accept: 'text/event-stream' },
        signal: options?.signal,
      });
      if (!response.ok) throw new ApiError(response, await readBody(response));
      if (
        !response.body ||
        !response.headers.get('Content-Type')?.startsWith('text/event-stream')
      ) {
        throw new Error('The API did not return an event stream.');
      }
      return {
        status: response.status,
        headers: response.headers,
        body: response.body,
      };
    },
  };
}

export const api = createApiClient((path, init) => fetch(path, init));

export async function setActiveStore(organizationId: string) {
  await api.request('/api/v1/stores/organization/set-active', 'post', {
    body: { organizationId },
  });
  getSessionChangeChannel()?.postMessage('store-changed');
}
