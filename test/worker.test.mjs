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

test('contact: invalid input → 400', async () => {
  const r = await fetch(BASE + '/api/kontakt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'A', email: 'x', message: 'm' }) });
  assert.equal(r.status, 400);
});

test('contact: honeypot → ok without sending', async () => {
  const r = await fetch(BASE + '/api/kontakt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'A', email: 'a@b.cz', message: 'm', web: 'spam' }) });
  assert.equal(r.status, 200);
});

test('contact: valid → ok (local simulated send)', async () => {
  const r = await fetch(BASE + '/api/kontakt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Test', email: 'test@example.com', message: 'Ahoj' }) });
  const d = await r.json();
  assert.equal(r.status, 200, JSON.stringify(d));
  assert.equal(d.ok, true);
});

test('GET /api/kontakt → 405', async () => {
  assert.equal((await get('/api/kontakt')).status, 405);
});
