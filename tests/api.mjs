// The counting rules, tested against an in-memory stand-in for Netlify Blobs.
import assert from 'node:assert/strict';
import { dayOf, publicCount, record, summary } from '../netlify/counts.mjs';
const m = new Map(), tag = v => '"' + v + '"';
const store = { set: async (k, v, o = {}) => { if (o.onlyIfNew && m.has(k) || o.onlyIfMatch && tag(m.get(k)) !== o.onlyIfMatch) return { modified: false }; m.set(k, v); return { modified: true }; }, setJSON: async (k, v) => m.set(k, JSON.stringify(v)), get: async (k, o) => m.has(k) ? (o?.type === 'json' ? JSON.parse(m.get(k)) : m.get(k)) : null, getWithMetadata: async k => m.has(k) ? { data: m.get(k), etag: tag(m.get(k)) } : null, delete: async k => m.delete(k), list: async ({ prefix }) => ({ blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }) };
const a = { ip: '1.1.1.1', ua: 'iPhone Mobile', country: 'IN', src: 'linkedin.com' }, b = { ip: '2.2.2.2', ua: 'Windows', country: 'US', src: '' };
assert.equal(await record(store, { ...a, e: 'visit' }), 1); assert.equal(await record(store, { ...a, ua: 'another browser', e: 'visit' }), 1); assert.equal(await record(store, { ...b, e: 'visit' }), 2);
await record(store, { ...a, e: 'style', film: 'galaxy' }); await record(store, { ...a, e: 'done', film: 'galaxy' }); await record(store, { ...b, e: 'live' });
assert.equal(await record(store, { ...a, e: 'hack' }), false); assert.equal(await record(store, { ip: '3', ua: 'Googlebot', e: 'visit' }), false);
await record(store, { ip: '4.4.4.4', ua: 'x', e: 'visit', src: '../../<b>evil~x/y', country: 'I~' });
const old = dayOf(new Date(Date.now() - 3 * 864e5)); m.set(`v/${old}/abc~in~-~phone`, '1'); m.set(`e/${old}/done/ocean~1`, '1'); m.set('l/1/ghost', '1');
let s = await summary(store, 5); const t = s.days[0];
assert.equal(t.visitors, 3); assert.equal(t.events.visit, 4); assert.equal(t.made.galaxy, 1); assert.equal(t.sources['linkedin.com'], 1); assert.equal(t.hours.reduce((x, y) => x + y), 4); assert.equal(s.recent.length, 5); assert.equal(s.recent.find(r => r.name === 'done').film, 'galaxy'); assert.match(s.recent[0].at, /^\d{4}$/); assert.equal(t.sources.direct, 1); assert.equal(s.online, 3);
assert.equal(s.days[3].visitors, 1); assert.equal(s.days[3].made.ocean, 1); assert.ok(m.has(`sum/${old}`)); assert.ok(!m.has(`v/${old}/abc~in~-~phone`)); assert.ok(!m.has('l/1/ghost'));
s = await summary(store, 5); assert.equal(s.days[3].visitors, 1); assert.ok(![...m.keys()].join().includes('1.1.1.1'), 'no IP is ever stored');
const p = await publicCount(store); assert.deepEqual(p, { online: 3, today: 3, unique: 3, films: 2 }); assert.deepEqual(await publicCount(store), p);
const crowd = await Promise.all(Array.from({ length: 8 }, (_, i) => record(store, { ip: '9.9.9.' + i, ua: 'x', e: 'visit' }))); assert.equal(new Set(crowd).size, 8, 'visitors arriving together get different numbers');
console.log('OK: counting');
