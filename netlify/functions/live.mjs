// GET /api/live : the public counter on the homepage. Netlify's cache answers most calls, so it costs almost nothing.
import { getStore } from '@netlify/blobs';
import { publicCount } from '../counts.mjs';
export default async () => {
  try {
    return Response.json(await publicCount(getStore('traffic')), { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': 'public, durable, max-age=30, stale-while-revalidate=120' } });
  } catch (err) { console.warn('live skipped:', err.message); return Response.json({ error: 'resting' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
};
export const config = { path: '/api/live' };
