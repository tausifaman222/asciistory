/* The whole server side of ASCII Story, in one function so that one rate limit protects all of it.
     POST /api/hit     counts one anonymous event; a visit is answered with that visitor's number
     GET  /api/live    the public counter in the pill
     GET  /api/stats   totals for the owner, needs the header "Authorization: Bearer <GUESTBOOK_INK>"
   Films are never made here. If this function is down or blocked, the site still works. */
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';
import { publicCount, record, summary, turnedAway } from '../counts.mjs';
import { flooded, looksReal } from '../guard.mjs';
const traffic = () => getStore({ name: 'traffic', consistency: 'strong' });
const nothing = () => new Response(null, { status: 204 }), hash = s => createHash('sha256').update(s).digest();

async function hit(req, context) {
  if (flooded()) return nothing();
  try {
    if (!looksReal(req)) { await turnedAway(traffic(), context.ip); return nothing(); }
    if (+req.headers.get('content-length') > 400) return nothing();
    const text = await req.text(); if (text.length > 400) return nothing();
    const { e, film, src } = JSON.parse(text);
    const n = await record(traffic(), { e, film, src, ip: context.ip, ua: req.headers.get('user-agent'), country: context.geo?.country?.code });
    if (typeof n === 'number') return Response.json({ n });
  } catch (err) { console.warn('hit skipped:', err.message); }
  return nothing();
}
let last = { at: 0, body: null };
async function live() {
  try {
    if (Date.now() - last.at > 20000) last = { at: Date.now(), body: await publicCount(traffic()) };
    // Netlify's cache answers most calls. Netlify-Vary stops people from dodging it with made-up ?addresses.
    return Response.json(last.body, { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': 'public, durable, max-age=30, stale-while-revalidate=120', 'Netlify-Vary': 'query=v' } });
  } catch (err) { console.warn('live skipped:', err.message); return Response.json({ error: 'resting' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
}
async function stats(req) {
  const key = process.env.GUESTBOOK_INK, given = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  if (!key) return Response.json({ error: 'Not set up yet.' }, { status: 503 });
  if (!timingSafeEqual(hash(key), hash(given))) return Response.json({ error: 'Wrong key' }, { status: 401 });
  const days = Math.min(60, Math.max(1, +new URL(req.url).searchParams.get('days') || 14));
  return Response.json(await summary(traffic(), days), { headers: { 'Cache-Control': 'no-store' } });
}
export default async (req, context) => {
  const path = new URL(req.url).pathname.replace(/\/$/, '');
  if (path === '/api/hit') return hit(req, context);
  if (path === '/api/live' && req.method === 'GET') return live();
  if (path === '/api/stats' && req.method === 'GET') return stats(req);
  return new Response('Not here', { status: 404 });
};
export const config = { path: '/api/*', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
