/* Collab links: /c/<code>/ is a private preview of one beat for one rapper (page collab/page.html, script collab/collab.js).
   Everything lives in the Bunny storage zone "vaynex-collab", written by the Vaynex app:
     c/<code>/manifest.json        rapper, language, beat, expiry, versions (file, note, peaks)
     c/<code>/<random>.m4a, .jpg   tagged audio and cover
     c/<code>/comments/*.json      one file per comment, written here
     c/<code>/plays/*.json         one file per play, written here ("heard" in the app)
   The pull zone vaynex-collab.b-cdn.net has token authentication: files only load with a URL signed here,
   valid for a few hours and never past the link's expiry. Unknown or expired codes get the same "expired" answer.
   Netlify environment variables (secret, set by Fab): BUNNY_COLLAB_TOKEN_KEY, BUNNY_COLLAB_STORAGE_KEY.
   BUNNY_COLLAB_CDN and BUNNY_COLLAB_STORAGE_URL only override the hosts for the local test server. */

const env = k => (globalThis.Netlify && Netlify.env.get(k)) || '';
const CDN = () => env('BUNNY_COLLAB_CDN') || 'https://vaynex-collab.b-cdn.net';
const STORAGE = () => env('BUNNY_COLLAB_STORAGE_URL') || 'https://storage.bunnycdn.com/vaynex-collab';

const CODE = /^[A-Za-z0-9]{12,48}$/;
const FILE = /^[A-Za-z0-9._-]{1,120}$/;
const SIGN_SECONDS = 6 * 3600;
const MAX_COMMENTS = 200;
const MAX_PLAYS = 2000;

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer' };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...NO_STORE, 'content-type': 'application/json; charset=UTF-8' } });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Bunny storage API ----------
function storage(path, init = {}) {
  return fetch(`${STORAGE()}/${path}`, { ...init, headers: { ...(init.headers || {}), AccessKey: env('BUNNY_COLLAB_STORAGE_KEY') } });
}

async function manifest(code) {
  const r = await storage(`c/${code}/manifest.json`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('manifest HTTP ' + r.status);
  return r.json();
}

async function list(path) {
  const r = await storage(path + '/');
  if (r.status === 404) return [];
  if (!r.ok) throw new Error('list HTTP ' + r.status);
  const items = await r.json();
  return Array.isArray(items) ? items.filter(i => !i.IsDirectory) : [];
}

function put(path, data) {
  return storage(path, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
}

const rand = n => { const a = crypto.getRandomValues(new Uint8Array(n)); return [...a].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');

// ---------- Signed CDN URLs (Bunny token authentication, SHA256) ----------
async function sign(path, expires) {
  const data = new TextEncoder().encode(env('BUNNY_COLLAB_TOKEN_KEY') + path + expires);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  const token = btoa(String.fromCharCode(...hash)).replace(/\n/g, '').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  return `${CDN()}${path}?token=${token}&expires=${expires}`;
}

const isLive = m => m && Array.isArray(m.versions) && m.versions.length && Date.now() < Date.parse(m.expires);
const lang = m => ['en', 'de', 'it', 'fr'].includes(m && m.lang) ? m.lang : 'en';

// ---------- Routes ----------
async function data(code, m) {
  const until = Math.min(Math.floor(Date.now() / 1000) + SIGN_SECONDS, Math.floor(Date.parse(m.expires) / 1000));
  const file = f => FILE.test(f || '') ? sign(`/c/${code}/${f}`, until) : null;
  const versions = await Promise.all(m.versions.map(async v => ({
    v: +v.v, date: v.date, note: v.note || '', url: await file(v.file), peaks: Array.isArray(v.peaks) ? v.peaks : null
  })));
  const out = {
    ok: true, lang: lang(m), rapper: m.rapper || '', beat: m.beat || '', bpm: m.bpm || null, style: m.style || '',
    expires: m.expires, cover: await file(m.cover), versions: versions.filter(v => v.url), comments: await comments(code)
  };
  // Dev mock only: untagged audio plus the tag file, collab.js mixes it in the browser
  if (m.tag && m.tag.file) out.tag = { url: await file(m.tag.file), db: +m.tag.db, first: +m.tag.first, every: +m.tag.every };
  return json(out);
}

async function comments(code) {
  const items = (await list(`c/${code}/comments`)).slice(-MAX_COMMENTS);
  const all = await Promise.all(items.map(i => storage(`c/${code}/comments/${i.ObjectName}`).then(r => r.ok ? r.json() : null).catch(() => null)));
  return all.filter(Boolean).map(c => ({ id: c.id, v: c.v, t: c.t, text: c.text, at: c.at, by: c.by === 'vaynex' ? 'vaynex' : 'rapper' }));
}

async function readBody(request) {
  if ((request.headers.get('content-type') || '').indexOf('application/json') !== 0) return null;
  const text = await request.text();
  if (text.length > 5000) return null;
  try { return JSON.parse(text); } catch { return null; }
}

async function comment(code, m, request) {
  const b = await readBody(request);
  const text = b && typeof b.text === 'string' ? b.text.trim().slice(0, 1000) : '';
  const v = b && m.versions.some(x => +x.v === +b.v) ? +b.v : null;
  const t = b && typeof b.t === 'number' && b.t >= 0 && b.t < 36000 ? Math.round(b.t * 10) / 10 : null;
  if (!text || v == null) return json({ error: 'bad request' }, 400);
  if ((await list(`c/${code}/comments`)).length >= MAX_COMMENTS) return json({ error: 'too many comments' }, 429);
  const c = { id: rand(8), v, t, text, at: Date.now(), by: 'rapper' };
  const r = await put(`c/${code}/comments/${stamp()}-${c.id}.json`, c);
  if (!r.ok) throw new Error('comment HTTP ' + r.status);
  return json(c, 201);
}

async function play(code, m, request, context) {
  const b = await readBody(request);
  const v = b && m.versions.some(x => +x.v === +b.v) ? +b.v : null;
  if (v == null) return json({ error: 'bad request' }, 400);
  if ((await list(`c/${code}/plays`)).length >= MAX_PLAYS) return json({ ok: true });
  const ua = request.headers.get('user-agent') || '';
  const p = { v, at: Date.now(), device: /Mobi|Android|iPhone|iPad/i.test(ua) ? 'mobile' : 'desktop', country: context?.geo?.country?.code || '' };
  const r = await put(`c/${code}/plays/${stamp()}-${rand(4)}.json`, p);
  if (!r.ok) throw new Error('play HTTP ' + r.status);
  return json({ ok: true }, 201);
}

const OG = {
  en: (m, v) => [`${m.beat} v${v} for ${m.rapper}`, 'Private preview by Vaynex. Press play.'],
  de: (m, v) => [`${m.beat} v${v} für ${m.rapper}`, 'Private Vorschau von Vaynex. Einfach abspielen.'],
  it: (m, v) => [`${m.beat} v${v} per ${m.rapper}`, 'Anteprima privata di Vaynex. Premi play.'],
  fr: (m, v) => [`${m.beat} v${v} pour ${m.rapper}`, 'Écoute privée de Vaynex. Appuie sur lecture.']
};

async function page(request, code, m) {
  const r = await fetch(new URL('/collab/page.html', request.url));
  if (!r.ok) return new Response('Not available', { status: 503, headers: NO_STORE });
  let html = await r.text();
  if (isLive(m)) {
    const v = Math.max(...m.versions.map(x => +x.v));
    const [title, desc] = OG[lang(m)](m, v);
    const until = Math.floor(Date.parse(m.expires) / 1000);
    const img = FILE.test(m.cover || '') ? await sign(`/c/${code}/${m.cover}`, until) : 'https://www.vaynex.ch/images/portrait.jpg';
    const tags = [
      `<meta property="og:type" content="music.song" />`,
      `<meta property="og:site_name" content="Vaynex" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(desc)}" />`,
      `<meta property="og:image" content="${esc(img)}" />`,
      `<meta name="twitter:card" content="summary" />`
    ];
    html = html
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} · Vaynex</title>`)
      .replace('<!--OG-->', tags.join('\n  '))
      .replace('<html lang="en">', `<html lang="${lang(m)}">`);
  } else {
    html = html.replace('<!--OG-->', '').replace('<html lang="en">', `<html lang="${lang(m)}">`);
  }
  return new Response(html, { headers: { ...NO_STORE, 'content-type': 'text/html; charset=UTF-8' } });
}

// GET /c/_health: are both keys there, can we write to storage, does a signed URL load? Shows no key.
async function health() {
  const out = { tokenKey: !!env('BUNNY_COLLAB_TOKEN_KEY'), storageKey: !!env('BUNNY_COLLAB_STORAGE_KEY') };
  try {
    const w = await storage('_health/ping.txt', { method: 'PUT', body: 'ok ' + new Date().toISOString() });
    out.storageWrite = w.status;
    const url = await sign('/_health/ping.txt', Math.floor(Date.now() / 1000) + 60);
    out.signedRead = (await fetch(url)).status;
    out.unsignedRead = (await fetch(`${CDN()}/_health/ping.txt`)).status;
  } catch (e) { out.error = String(e.message || e); }
  out.ok = out.storageWrite === 201 && out.signedRead === 200 && out.unsignedRead === 403;
  return json(out);
}

export default async (request, context) => {
  const url = new URL(request.url);
  if (url.pathname === '/c/_health' || url.pathname === '/c/_health/') return health();
  const m = url.pathname.match(/^\/c\/([^/]+)(\/(?:data|comment|play)?)?$/);
  if (!m) return new Response('Not found', { status: 404, headers: NO_STORE });
  const [, code, rest] = m;
  if (!rest) return Response.redirect(new URL(`/c/${code}/`, url), 301);

  let man = null;
  try {
    if (CODE.test(code)) man = await manifest(code);
  } catch (e) {
    console.error(e);
    return rest === '/' ? new Response('Try again in a moment', { status: 503, headers: NO_STORE }) : json({ error: 'unavailable' }, 503);
  }
  const live = isLive(man);

  try {
    if (rest === '/') return await page(request, code, man);
    if (!live) return json({ ok: false, expired: true, lang: lang(man) }, rest === '/data' ? 200 : 410);
    if (rest === '/data' && request.method === 'GET') return await data(code, man);
    if (rest === '/comment' && request.method === 'POST') return await comment(code, man, request);
    if (rest === '/play' && request.method === 'POST') return await play(code, man, request, context);
    return json({ error: 'method not allowed' }, 405);
  } catch (e) {
    console.error(e);
    return json({ error: 'unavailable' }, 503);
  }
};

export const config = { path: '/c/*' };
