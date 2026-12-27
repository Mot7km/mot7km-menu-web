import { proxyToBackend } from '../../../../_proxy';

export async function POST(
  request: Request,
  context: { params: Promise<{ tenantId: string }> }
): Promise<Response> {
  const { tenantId } = await context.params;
  return proxyToBackend(
    `/api/public/menu/${encodeURIComponent(tenantId)}/events`,
    request,
    { softFailTelemetry: true }
  );
}
