// POST /api/hit : counts one anonymous event. A visit is answered with that visitor's number. Problems are swallowed, so counting can never break the page.
import { getStore } from '@netlify/blobs';
import { record } from '../counts.mjs';
export default async (req, context) => {
  const ok = new Response(null, { status: 204 });
  if (req.method !== 'POST') return ok;
  try {
    const from = req.headers.get('origin');
    if (from && new URL(from).host !== new URL(req.url).host) return ok;
    const text = await req.text(); if (text.length > 400) return ok;
    const { e, film, src } = JSON.parse(text);
    const n = await record(getStore({ name: 'traffic', consistency: 'strong' }), { e, film, src, ip: context.ip, ua: req.headers.get('user-agent'), country: context.geo?.country?.code });
    if (typeof n === 'number') return Response.json({ n });
  } catch (err) { console.warn('hit skipped:', err.message); }
  return ok;
};
export const config = { path: '/api/hit', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
