// krapek.ai – Worker: www → apex, kontaktní formulář, statické soubory z ./public
const CANONICAL_HOST = 'krapek.ai';
const TO = 'info@krapek.ai';
const FROM = { email: 'web@krapek.ai', name: 'Web krapek.ai' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const log = (level, msg, extra = {}) => console[level](JSON.stringify({ msg, ...extra }));

async function handleContact(request, env) {
  if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  const len = Number(request.headers.get('content-length') || 0);
  if (len > 20000) return json({ ok: false, error: 'too_large' }, 413);

  let data;
  try {
    const type = request.headers.get('content-type') || '';
    data = type.includes('application/json')
      ? await request.json()
      : Object.fromEntries(await request.formData());
  } catch {
    return json({ ok: false, error: 'invalid' }, 400);
  }

  const name = String(data.name || '').trim().slice(0, 200);
  const email = String(data.email || '').trim().slice(0, 200);
  const message = String(data.message || '').trim().slice(0, 5000);

  // honeypot: roboti vyplní skryté pole „web“ – tváříme se, že je vše v pořádku
  if (String(data.web || '').trim()) return json({ ok: true });
  if (!name || !message || !EMAIL_RE.test(email)) return json({ ok: false, error: 'invalid' }, 400);

  if (!env.EMAIL) {
    log('error', 'send_email binding missing');
    return json({ ok: false, error: 'unavailable' }, 503);
  }

  const text = `Nový dotaz z webu krapek.ai\n\nJméno: ${name}\nE-mail: ${email}\n\n${message}\n`;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const html = `<p><strong>Nový dotaz z webu krapek.ai</strong></p><p>Jméno: ${esc(name)}<br>E-mail: ${esc(email)}</p><p style="white-space:pre-wrap">${esc(message)}</p>`;

  try {
    const res = await env.EMAIL.send({
      from: FROM,
      to: TO,
      replyTo: email,
      subject: `Dotaz z webu: ${name}`,
      text,
      html,
    });
    log('log', 'contact sent', { messageId: res && res.messageId });
    return json({ ok: true });
  } catch (err) {
    log('error', 'contact send failed', { code: err && err.code, message: err && err.message });
    const status = err && err.code === 'E_RATE_LIMIT_EXCEEDED' ? 429 : 502;
    return json({ ok: false, error: 'send_failed' }, status);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === `www.${CANONICAL_HOST}`) {
      url.hostname = CANONICAL_HOST;
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === '/api/kontakt') return handleContact(request, env);

    const res = await env.ASSETS.fetch(request);
    if (res.status === 404 && (request.method === 'GET' || request.method === 'HEAD')) {
      return Response.redirect(new URL('/', url).toString(), 301);
    }
    const out = new Response(res.body, res);
    out.headers.set('x-content-type-options', 'nosniff');
    out.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    const isPreview = url.hostname !== CANONICAL_HOST;
    if (isPreview) out.headers.set('x-robots-tag', 'noindex');
    if (url.pathname === '/llms.txt') out.headers.set('content-type', 'text/markdown; charset=utf-8');
    return out;
  },
};
