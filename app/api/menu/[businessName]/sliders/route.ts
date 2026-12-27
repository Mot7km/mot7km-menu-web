import { proxyToBackend } from '../../../_proxy';

export async function GET(
  request: Request,
  context: { params: Promise<{ businessName: string }> }
): Promise<Response> {
  const { businessName } = await context.params;
  return proxyToBackend(
    `/api/menu/${encodeURIComponent(businessName)}/sliders`,
    request,
    {
      revalidate: 30,
      cacheControl: 'public, max-age=60, s-maxage=60, stale-while-revalidate=30',
    }
  );
}
