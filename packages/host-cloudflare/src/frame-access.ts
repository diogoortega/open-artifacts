/** Prime Access in a top-level navigation. Never send a signed page path to the login provider.
 * These redirects carry no authorization. Access still evaluates every host and the normal
 * app handler must authorize the user before it supplies an artifact or a page origin.
 */
import { contentOriginOf, pageHostOpaque, pageOriginOf, type HostConfig } from '@openartifactsai/host';

export const ACCESS_RETURN = '/__open-artifacts/frame-access';
const headers = { 'cache-control': 'private, no-store', 'referrer-policy': 'no-referrer' };

export function returnToApp(config: HostConfig, id: string, inner: boolean): Response {
  const target = new URL('/a/' + encodeURIComponent(id), config.appOrigin);
  target.searchParams.set('_oaStep', inner ? '2' : '1');
  return new Response(null, {status:303, headers:{...headers, location:target.href}});
}

export async function primeFrame(request: Request, response: Response, config: HostConfig,
  id: string, user: string, page: boolean, epoch: number): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== 'GET' || ['iframe','frame'].includes(request.headers.get('sec-fetch-dest') ?? '') ||
      url.pathname !== '/a/' + id || response.status !== 200 || !response.headers.get('content-type')?.includes('text/html')) return response;
  const step = url.searchParams.get('_oaStep');
  const cookie = '__Host-oa-ready-' + id;
  const ready = request.headers.get('cookie')?.split(';').some(s => s.trim() === cookie + '=1');
  if (ready && !step) return response;
  // Do not lose or disclose arbitrary query parameters during the round trip.
  if ([...url.searchParams.keys()].some(k => k !== '_oaStep')) return response;
  const next = new Headers(headers);
  for (const value of response.headers.getSetCookie()) next.append('set-cookie', value);
  if (!step) next.set('location', contentOriginOf(config,id) + ACCESS_RETURN);
  else if (step === '1' && page) {
    const opaque = await pageHostOpaque(config.signingKeys,id,{kind:'user',id:user},epoch);
    next.set('location',pageOriginOf(config,id,opaque) + ACCESS_RETURN);
  } else {
    // The marker is only a short-lived navigation hint. It grants no permissions.
    next.append('set-cookie',cookie + '=1; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=1800');
    next.set('location',url.origin + url.pathname);
  }
  return new Response(null,{status:303,headers:next});
}
