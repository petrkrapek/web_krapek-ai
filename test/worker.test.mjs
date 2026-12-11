import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const PORT = 8799;
const BASE = `http://127.0.0.1:${PORT}`;
let proc;

before(async () => {
  proc = spawn('npx', ['wrangler', 'dev', '--port', String(PORT), '--ip', '127.0.0.1', '--local'], { stdio: 'ignore', detached: true });
  for (let i = 0; i < 60; i++) {
    try { await fetch(BASE + '/robots.txt'); return; } catch { await new Promise((r) => setTimeout(r, 1000)); }
  }
  throw new Error('wrangler dev did not start');
});
after(() => { try { process.kill(-proc.pid, 'SIGTERM'); } catch {} });

const get = (p, host) => fetch(BASE + p, { redirect: 'manual', headers: host ? { 'x-forwarded-host': host } : {} });

test('homepage', async () => {
  const r = await get('/');
  assert.equal(r.status, 200);
  const t = await r.text();
  assert.match(t, /<link rel="canonical" href="https:\/\/krapek\.ai\/"/);
  assert.match(t, /krapek\.ai — AI studio/);
  assert.match(t, /mailto:info@krapek\.ai/);
  assert.doesNotMatch(t, /777 020 505|cdn-cgi|email-protection/);
});

test('static SEO files', async () => {
  for (const p of ['/robots.txt', '/sitemap.xml', '/llms.txt', '/favicon.svg']) {
    assert.equal((await get(p)).status, 200, p);
  }
});

test('unknown path redirects home', async () => {
  const r = await get('/neexistuje');
  assert.equal(r.status, 301);
  assert.equal(new URL(r.headers.get('location')).pathname, '/');
});

test('contact page', async () => {
  const r = await get('/kontakt');
  assert.equal(r.status, 200);
  const t = await r.text();
  assert.match(t, /<link rel="canonical" href="https:\/\/krapek\.ai\/kontakt"/);
  assert.match(t, /<h1[^>]*>[\s\S]*?Kontakt[\s\S]*?<\/h1>/);
  assert.match(t, /mailto:info@krapek\.ai/);
  assert.doesNotMatch(t, /<form/);
});

test('home has no form and links to /kontakt', async () => {
  const t = await (await get('/')).text();
  assert.doesNotMatch(t, /<form|contactForm|\/api\/kontakt/);
  assert.match(t, /href="\/kontakt"/);
});

test('old form endpoint is gone', async () => {
  const r = await fetch(BASE + '/api/kontakt', { method: 'POST', body: '{}' });
  assert.notEqual(r.status, 200);
});
