/* The bouncer. Written for this site, no outside service.
   Netlify's free plan allows two rate limits per project: one covers the whole site (netlify.toml), one covers /api/* (functions/api.mjs).
   This file adds what those cannot see: whether a request looks like a real browser on our own page. */
const BOTS = /bot|crawl|spider|slurp|scrap|headless|phantom|puppeteer|playwright|selenium|webdriver|curl|wget|python|java\/|okhttp|go-http|libwww|httpclient|axios|node-fetch|undici|postman|insomnia|scan|preview|facebookexternalhit|monitor|lighthouse/i;
export function looksReal(req) {
  const h = n => req.headers.get(n) || '', ua = h('user-agent');
  if (req.method !== 'POST' || !/^Mozilla\/5\.0 \(.{4,}\) /.test(ua) || BOTS.test(ua) || !h('accept-language')) return false;
  try { if (new URL(h('origin')).host !== new URL(req.url).host) return false; } catch { return false; }
  const site = h('sec-fetch-site'); return !site || site === 'same-origin';
}
/* Stops writing when one server copy is flooded, so an attack from many addresses cannot fill the storage or burn compute. */
let minute = 0, count = 0;
export function flooded(max = 600, now = Math.floor(Date.now() / 60000)) { if (now !== minute) { minute = now; count = 0; } return ++count > max; }
