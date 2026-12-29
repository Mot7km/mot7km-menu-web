import { API_BASE_URL } from '../../src/lib/constants';

export interface ProxyOptions {
  revalidate?: number | false;
  cacheControl?: string;
  cache?: RequestCache;
  softFailTelemetry?: boolean;
}

const STRIPPED_REQUEST_HEADERS = new Set([
  'host',
  'connection',
  'content-length',
  'origin',
  'referer',
  'accept-encoding',
  'cookie',
  'authorization',
  'proxy-authorization',
]);

const STRIPPED_RESPONSE_HEADERS = new Set([
  'content-encoding',
  'content-length',
  'transfer-encoding',
  'set-cookie',
]);

export async function proxyToBackend(
  path: string,
  request: Request,
  options?: ProxyOptions
): Promise<Response> {
  const backendUrl = new URL(path, API_BASE_URL);
  const incomingParams = new URL(request.url).searchParams;
  incomingParams.forEach((value, key) => {
    backendUrl.searchParams.set(key, value);
  });

  const isGetOrHead = request.method === 'GET' || request.method === 'HEAD';

  const forwardHeaders = new Headers();
  for (const [key, value] of request.headers.entries()) {
    const lower = key.toLowerCase();
    if (!STRIPPED_REQUEST_HEADERS.has(lower)) {
      forwardHeaders.set(key, value);
    }
  }

  try {
    const fetchOptions: RequestInit & { next?: { revalidate?: number | false } } = {
      method: request.method,
      headers: forwardHeaders,
      body: isGetOrHead ? undefined : await request.arrayBuffer(),
    };

    if (!isGetOrHead || options?.cache === 'no-store' || options?.revalidate === 0) {
      fetchOptions.cache = 'no-store';
    } else {
      fetchOptions.next = { revalidate: options?.revalidate ?? 60 };
    }

    const response = await fetch(backendUrl, fetchOptions);

    if (
      options?.softFailTelemetry &&
      !response.ok &&
      (response.status === 404 || response.status === 405 || response.status >= 500)
    ) {
      return Response.json(
        { ok: true, forwarded: false, status: response.status },
        { status: 202 }
      );
    }

    const headers = new Headers(response.headers);
    // fetch() decompresses body automatically; remove stale encoding/length and sensitive headers
    STRIPPED_RESPONSE_HEADERS.forEach((header) => headers.delete(header));

    if (isGetOrHead && response.ok) {
      headers.set(
        'Cache-Control',
        options?.cacheControl || 'public, s-maxage=60, stale-while-revalidate=300'
      );
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  } catch {
    if (options?.softFailTelemetry) {
      return Response.json(
        { ok: true, forwarded: false, reason: 'upstream_unreachable' },
        { status: 202 }
      );
    }

    return Response.json(
      { error: 'Unable to reach the backend service.' },
      { status: 502 }
    );
  }
}
