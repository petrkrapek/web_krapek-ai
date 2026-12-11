// krapek.ai – Worker: www → apex, statické soubory z ./public
const CANONICAL_HOST = 'krapek.ai';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === `www.${CANONICAL_HOST}`) {
      url.hostname = CANONICAL_HOST;
      return Response.redirect(url.toString(), 301);
    }

    const res = await env.ASSETS.fetch(request);
    if (res.status === 404 && (request.method === 'GET' || request.method === 'HEAD')) {
      return Response.redirect(new URL('/', url).toString(), 301);
    }
    const out = new Response(res.body, res);
    out.headers.set('x-content-type-options', 'nosniff');
    out.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    if (url.hostname !== CANONICAL_HOST) out.headers.set('x-robots-tag', 'noindex');
    if (url.pathname === '/llms.txt') out.headers.set('content-type', 'text/markdown; charset=utf-8');
    return out;
  },
};
