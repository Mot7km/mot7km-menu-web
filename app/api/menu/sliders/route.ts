import { proxyToBackend } from '../../_proxy';

export async function GET(request: Request): Promise<Response> {
  return proxyToBackend('/api/menu/sliders', request, {
    revalidate: 30,
    cacheControl: 'public, max-age=60, s-maxage=60, stale-while-revalidate=30',
  });
}
