import { proxyToBackend } from '../../../_proxy';

export async function GET(
  request: Request,
  context: { params: Promise<{ tenantId: string }> }
): Promise<Response> {
  const { tenantId } = await context.params;
  return proxyToBackend(`/api/menu/header/${encodeURIComponent(tenantId)}`, request, {
    revalidate: 60,
    cacheControl: 'public, max-age=60, s-maxage=60, stale-while-revalidate=60',
  });
}
