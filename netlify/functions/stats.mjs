// GET /api/stats : totals for the owner. Needs the header "Authorization: Bearer <STATS_KEY>".
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';
import { summary } from '../counts.mjs';
const h = s => createHash('sha256').update(s).digest();
export default async req => {
  const key = process.env.STATS_KEY, given = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  if (!key) return Response.json({ error: 'Add STATS_KEY in Netlify first.' }, { status: 503 });
  if (!timingSafeEqual(h(key), h(given))) return Response.json({ error: 'Wrong key' }, { status: 401 });
  const days = Math.min(60, Math.max(1, +new URL(req.url).searchParams.get('days') || 14));
  return Response.json(await summary(getStore({ name: 'traffic', consistency: 'strong' }), days), { headers: { 'Cache-Control': 'no-store' } });
};
export const config = { path: '/api/stats', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
