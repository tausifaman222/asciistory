// The counting rules, tested against an in-memory stand-in for Netlify Blobs.
import assert from 'node:assert/strict';
import { dayOf, publicCount, record, summary } from '../netlify/counts.mjs';
const m = new Map(), tag = v => '"' + v + '"';
const store = { set: async (k, v, o = {}) => { if (o.onlyIfNew && m.has(k) || o.onlyIfMatch && tag(m.get(k)) !== o.onlyIfMatch) return { modified: false }; m.set(k, v); return { modified: true }; }, setJSON: async (k, v) => m.set(k, JSON.stringify(v)), get: async (k, o) => m.has(k) ? (o?.type === 'json' ? JSON.parse(m.get(k)) : m.get(k)) : null, getWithMetadata: async k => m.has(k) ? { data: m.get(k), etag: tag(m.get(k)) } : null, delete: async k => m.delete(k), list: async ({ prefix }) => ({ blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }) };
const a = { ip: '1.1.1.1', ua: 'iPhone Mobile', country: 'IN', src: 'linkedin.com' }, b = { ip: '2.2.2.2', ua: 'Windows', country: 'US', src: '' };
assert.equal(await record(store, { ...a, e: 'visit' }), 1); assert.equal(await record(store, { ...a, ua: 'another browser', e: 'visit' }), 1); assert.equal(await record(store, { ...b, e: 'visit' }), 2);
await record(store, { ...a, e: 'style', film: 'galaxy' }); await record(store, { ...a, e: 'done', film: 'galaxy' }); await record(store, { ...b, e: 'live' });
assert.equal(await record(store, { ...a, e: 'hack' }), false);
await record(store, { ip: '4.4.4.4', ua: 'x', e: 'visit', src: '../../<b>evil~x/y', country: 'I~' });
const old = dayOf(new Date(Date.now() - 3 * 864e5)); m.set(`v/${old}/abc~in~-~phone`, '1'); m.set(`e/${old}/done/ocean~1`, '1'); m.set('l/1/ghost', '1');
let s = await summary(store, 5); const t = s.days[0];
assert.equal(t.visitors, 3); assert.equal(t.events.visit, 3); assert.equal(t.made.galaxy, 1); assert.equal(t.sources['linkedin.com'], 1); assert.equal(t.hours.reduce((x, y) => x + y), 3); assert.equal(s.recent.length, 4); assert.equal(s.recent.find(r => r.name === 'done').film, 'galaxy'); assert.match(s.recent[0].at, /^\d{4}$/); assert.equal(t.sources.direct, 1); assert.equal(s.online, 3);
assert.equal(s.days[3].visitors, 1); assert.equal(s.days[3].made.ocean, 1); assert.ok(m.has(`sum/${old}`)); assert.ok(!m.has(`v/${old}/abc~in~-~phone`)); assert.ok(!m.has('l/1/ghost'));
s = await summary(store, 5); assert.equal(s.days[3].visitors, 1); assert.ok(![...m.keys()].join().includes('1.1.1.1'), 'no IP is ever stored');
const p = await publicCount(store); assert.deepEqual(p, { online: 3, today: 3, unique: 3, films: 2 }); assert.deepEqual(await publicCount(store), p);
const crowd = await Promise.all(Array.from({ length: 8 }, (_, i) => record(store, { ip: '9.9.9.' + i, ua: 'x', e: 'visit' }))); assert.equal(new Set(crowd).size, 8, 'visitors arriving together get different numbers');

// Connection codes are forgotten after about three months, and people who come back keep their number.
const { forgetOld, monthsBack } = await import('../netlify/counts.mjs');
assert.deepEqual(monthsBack(3, new Date('2027-01-10T12:00:00Z')), ['2027-01', '2026-12', '2026-11']);
const mine = [...m.keys()].find(k => k.startsWith('n/') && m.get(k) === '1'), codeOf = mine.split('/')[2]; m.delete(mine); m.set(`u/${codeOf}`, '1');
assert.equal(await record(store, { ...a, e: 'visit' }), 1, 'an old code keeps its number'); assert.ok(!m.has(`u/${codeOf}`));
assert.equal(await forgetOld(store), 0); assert.ok(await forgetOld(store, new Date(Date.now() + 200 * 864e5)) >= 11); assert.ok(![...m.keys()].some(k => /^[nu]\//.test(k)));

// The bouncer: real browsers pass, bots and other sites do not.
const { flooded, looksReal } = await import('../netlify/guard.mjs'), { FILMS } = await import('../netlify/counts.mjs'), { default: api } = await import('../netlify/functions/api.mjs');
const chrome = { 'user-agent': 'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36', 'accept-language': 'en-IN', origin: 'https://asciistory.netlify.app', 'sec-fetch-site': 'same-origin' }, ask = (h, method = 'POST') => looksReal(new Request('https://asciistory.netlify.app/api/hit', { method, headers: { ...chrome, ...h } }));
assert.ok(ask({})); for (const bad of [{ 'user-agent': 'python-requests/2.32 (linux; x86_64)' }, { 'user-agent': 'Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)' }, { 'user-agent': 'x' }, { origin: 'https://evil.example' }, { origin: '' }, { 'accept-language': '' }, { 'sec-fetch-site': 'cross-site' }]) assert.equal(ask(bad), false, JSON.stringify(bad)); assert.equal(ask({}, 'GET'), false);
for (let i = 0; i < 600; i++) assert.equal(flooded(600, 1), false); assert.equal(flooded(600, 1), true); assert.equal(flooded(600, 2), false);
assert.equal((await api(new Request('https://a.b/api/nope'), {})).status, 404); assert.equal((await api(new Request('https://a.b/api/stats'), {})).status, 503);
const { readFileSync } = await import('node:fs'); assert.deepEqual([...readFileSync('public/js/films.js', 'utf8').matchAll(/^\{id:'([^']+)'/gm)].map(m => m[1]).sort(), [...FILMS].sort(), 'counts.mjs knows every film');

// Alarms: right moment, right words, never twice in a row, and nothing personal in them.
process.env.NTFY_TOPIC = 'test-topic-123'; const sent = [], realFetch = globalThis.fetch; globalThis.fetch = async (u, o) => { sent.push(JSON.parse(o.body)); return new Response('{}'); };
const { lastAlerts, raise, watch } = await import('../netlify/alarm.mjs'), { refuse, wrongKey } = await import('../netlify/guard.mjs');
await watch(store, { online: 40, visits: 90, photos: 50 }); assert.equal(sent.length, 0, 'a normal day is quiet');
await watch(store, { online: 120, visits: 400, photos: 200, countries: { in: 380, us: 20 } }); assert.match(sent[0].message, /real people/); assert.match(sent[0].message, /IN 380/);
await watch(store, { online: 130, visits: 500, photos: 220 }); assert.equal(sent.length, 1, 'the same alert is not repeated');
await watch(store, { online: 350, visits: 2000, photos: 4 }); assert.match(sent[1].message, /may be bots/); assert.equal(sent[1].priority, 5);
await watch(store, { online: 1, bots: 60 }); assert.equal(sent[2].title, 'A wave of bots'); assert.ok(!/\d+\.\d+\.\d+\.\d+/.test(JSON.stringify(sent)));
assert.equal((await lastAlerts(store)).length, 3); globalThis.fetch = async () => { throw Error('ntfy is down'); }; assert.equal(await raise(store, 'x', 'a', 'b'), true, 'a dead ntfy breaks nothing'); globalThis.fetch = realFetch;
assert.ok(ask({ 'sec-fetch-site': '' })); assert.deepEqual(Array.from({ length: 300 }, () => refuse()).filter(Boolean).length, 1); assert.equal(ask({ 'sec-fetch-site': '' }), false, 'stricter during an attack'); assert.ok(ask({}), 'real browsers still count');
assert.equal(Array.from({ length: 30 }, () => wrongKey()).filter(Boolean).length, 1);
const { genuine, sign } = await import('../scripts/watch.mjs'), at = 1798000000, msg = (o = {}) => ({ title: 'ASCII Story is down', time: at, tags: [sign('ASCII Story is down', Math.floor(at / 600), 'k')], ...o });
assert.ok(genuine(msg(), 'k')); for (const fake of [msg({ tags: [] }), msg({ title: 'ASCII Story is back' }), msg({ time: at + 7200 }), msg({ tags: ['sig-' + '0'.repeat(24)] })]) assert.equal(genuine(fake, 'k'), false, 'a forged or replayed message cannot silence an alarm'); assert.equal(genuine(msg(), ''), false);
const { setup } = await import('../scripts/watch.mjs'); assert.equal(setup('asciistorymonitoring-k3v9x2mq7tz1p8wd', 'k').length, 0); for (const weak of ['', 'asciistorymonitoring', 'asciistorymonitoring-1234', 'asciistorymonitoring-aaaaaaaaaaaaaaaaaaaa', 'https://ntfy.sh/x']) { const w = setup(weak, 'k'); assert.equal(w.length, 1, weak); assert.ok(!weak || !w[0].includes(weak + '.'), 'the topic is never printed'); }
const { inspect } = await import('../scripts/watch.mjs'), { createHash: sha } = await import('node:crypto'), H = new Headers({ 'content-security-policy': "script-src 'self'", 'strict-transport-security': '1', 'x-content-type-options': '1', 'x-frame-options': '1' }), good = '<title>ASCII Story</title><canvas id="stage">', fp = sha('sha256').update('js').digest('hex').slice(0, 10);
assert.deepEqual(inspect(good, H, 'js', fp), []); assert.equal(inspect(good + '<script src="https://evil.example/x.js">', H, 'js2', fp).length, 2); assert.ok(inspect('<h1>hacked</h1>', new Headers(), null).length >= 4);
console.log('OK: counting, bot rules and alarms'); process.exit(0);
