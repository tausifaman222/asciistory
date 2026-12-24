/* The whole server side of ASCII Story, in one function so that one rate limit protects all of it.
     POST /api/hit     counts one anonymous event; a visit is answered with that visitor's number
     GET  /api/live    the public counter in the pill
     GET  /api/stats   totals for the owner, needs the header "Authorization: Bearer <GUESTBOOK_INK>"
   Films are never made here. If this function is down or blocked, the site still works. */
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';
import { publicCount, record, summary, turnedAway } from '../counts.mjs';
import { floodStarts, flooded, looksReal, refuse, wrongKey } from '../guard.mjs';
import { lastAlerts, raise, watch } from '../alarm.mjs';
const traffic = () => getStore({ name: 'traffic', consistency: 'strong' });
const nothing = () => new Response(null, { status: 204 }), hash = s => createHash('sha256').update(s).digest();

async function hit(req, context) {
  if (flooded()) { if (floodStarts()) later(context, raise(traffic(), 'flood', 'The visitor counter is being flooded', 'One server copy got more than 600 requests in a minute and stopped counting for the rest of it. The site and films still work. Look at the control room to see if these are real people.', { priority: 5 })); return nothing(); }
  try {
    if (!looksReal(req)) { if (refuse()) later(context, raise(traffic(), 'bots', 'A wave of bots', 'More than 200 fake requests were turned away in one minute. Stricter checks are on for the next half hour. You do not have to do anything unless this keeps coming back.', { priority: 5 })); await turnedAway(traffic(), context.ip); return nothing(); }
    if (+req.headers.get('content-length') > 400) return nothing();
    const text = await req.text(); if (text.length > 400) return nothing();
    const { e, film, src } = JSON.parse(text);
    const n = await record(traffic(), { e, film, src, ip: context.ip, ua: req.headers.get('user-agent'), country: context.geo?.country?.code });
    if (typeof n === 'number') return Response.json({ n });
  } catch (err) { console.warn('hit skipped:', err.message); }
  return nothing();
}
/* Alerts are sent after the visitor already has an answer. */
const later = (context, job) => { const j = Promise.resolve(job).catch(e => console.warn('alert:', e.message)); context?.waitUntil ? context.waitUntil(j) : 0; return j; };
const past = {};
let last = { at: 0, body: null };
async function live(context) {
  try {
    if (Date.now() - last.at > 45000) last = { at: Date.now(), body: await publicCount(traffic(), past) }, later(context, watch(traffic(), { ...past.now, online: last.body.online }));
    // Netlify's cache answers most calls. Netlify-Vary stops people from dodging it with made-up ?addresses.
    return Response.json(last.body, { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': 'public, durable, max-age=60, stale-while-revalidate=600', 'Netlify-Vary': 'query=v' } });
  } catch (err) { console.warn('live skipped:', err.message); return Response.json({ error: 'resting' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
}
async function stats(req, context) {
  const key = process.env.GUESTBOOK_INK, given = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  if (!key) return Response.json({ error: 'Not set up yet.' }, { status: 503 });
  if (!timingSafeEqual(hash(key), hash(given))) { if (given && wrongKey()) later(context, raise(traffic(), 'key', 'Someone is guessing your control room key', 'Ten wrong keys in an hour. If it was not you, nothing was opened. A long random key cannot be guessed at this speed. To be safe, change GUESTBOOK_INK in Netlify and in GitHub.', { priority: 5 })); return Response.json({ error: 'Wrong key' }, { status: 401 }); }
  const days = Math.min(60, Math.max(1, +new URL(req.url).searchParams.get('days') || 14));
  return Response.json({ ...await summary(traffic(), days), alerts: await lastAlerts(traffic()) }, { headers: { 'Cache-Control': 'no-store' } });
}
export default async (req, context) => {
  const path = new URL(req.url).pathname.replace(/\/$/, '');
  if (path === '/api/hit') return hit(req, context);
  if (path === '/api/live' && req.method === 'GET') return live(context);
  if (path === '/api/stats' && req.method === 'GET') return stats(req, context);
  return new Response('Not here', { status: 404 });
};
export const config = { path: '/api/*', rateLimit: { windowLimit: 240, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
