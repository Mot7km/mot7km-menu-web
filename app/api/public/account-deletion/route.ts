import { proxyToBackend } from '../../_proxy';

export async function POST(request: Request): Promise<Response> {
  return proxyToBackend('/api/public/account-deletion', request);
}
