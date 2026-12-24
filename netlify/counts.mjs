/* Counting without cookies or personal data.
   Every event is one tiny key, so nothing has to be read back and two visitors can never overwrite each other:
     v/<day>/<visitor>~<country>~<source>~<device>     one per visitor per day (same visitor = same key)
     e/<day>/<event>/<film>~<hhmm>~<country>~<visitor> one per action, at most one a minute per visitor, so nobody can inflate it
     b/<day>/<hhmm>~<visitor>                          one per minute for each bot turned away
     l/<minute>/<visitor>                              seen in this minute, for "online now"
     n/<month>/<connection>                            one per internet connection. Its value is that visitor's number. Deleted about three months after the last visit.
     unique                                            how many connections have visited in total
   <visitor> is a one-way hash of IP + day + a secret, so it changes daily. <connection> is a one-way hash of IP + the secret.
   The IP address itself is never stored. People who share one connection, such as an office, count once. */
import { createHash } from 'node:crypto';
export const EVENTS = ['visit', 'photo', 'style', 'create', 'done', 'save', 'share', 'live'];
const TZ = process.env.STATS_TZ || 'Asia/Kolkata';
export const dayOf = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
export const daysBack = (n, from = new Date()) => Array.from({ length: n }, (_, i) => dayOf(new Date(from - i * 864e5)));
const clock = (d = new Date()) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d).replace(':', '');
const clean = (s, n = 40) => String(s || '').toLowerCase().replace(/[^a-z0-9.-]/g, '').slice(0, n) || '-';
const minute = (t = Date.now()) => Math.floor(t / 60000);

const visitor = (day, ip) => createHash('sha256').update([process.env.GUESTBOOK_INK || 'local', day, ip].join('|')).digest('hex').slice(0, 14);
export const FILMS = ['novel', 'galaxy', 'ocean', 'heart', 'rain', 'bang', 'typewriter', 'halo', 'ember', 'glitch', 'wind', 'globe', 'split', 'tunnel', 'stars', 'scan', 'fireworks', 'city', 'butterfly', 'helix'];
export const turnedAway = (store, ip) => { const day = dayOf(); return store.set(`b/${day}/${clock()}~${visitor(day, ip).slice(0, 10)}`, '1'); };

export async function record(store, { e, film, src, ip, ua, country }) {
  if (!EVENTS.includes(e)) return false;
  if (film && !FILMS.includes(film)) film = '';
  const day = dayOf(), who = visitor(day, ip);
  const jobs = [store.set(`l/${minute()}/${who}`, '1')];
  if (e === 'visit') jobs.push(store.set(`v/${day}/${who}~${clean(country, 2)}~${clean(src)}~${/mobi|android|iphone|ipad/i.test(ua || '') ? 'phone' : 'computer'}`, '1'));
  if (e !== 'live') jobs.push(store.set(`e/${day}/${e}/${clean(film, 16)}~${clock()}~${clean(country, 2)}~${who.slice(0, 10)}`, '1'));
  const [number] = await Promise.all([e === 'visit' ? visitorNumber(store, ip) : 0, ...jobs]); return number || true;
}
/* Codes are filed by month, and moved to the current month on each visit. A month that has passed out of KEEP is deleted. */
const KEEP = 3;
export const monthsBack = (n, from = new Date()) => { const [y, m] = dayOf(from).split('-').map(Number); return Array.from({ length: n }, (_, i) => new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7)); };
export async function forgetOld(store, from = new Date()) {
  const keep = monthsBack(KEEP, from), old = (await store.list({ prefix: 'n/' })).blobs.map(b => b.key).filter(k => !keep.includes(k.split('/')[1]));
  // Codes from before this rule have no month. They were all made in December 2026.
  if (keep.at(-1) > '2026-12') old.push(...(await store.list({ prefix: 'u/' })).blobs.map(b => b.key));
  for (let i = 0; i < old.length && i < 3000; i += 50) await Promise.all(old.slice(i, i + 50).map(k => store.delete(k)));
  return old.length;
}
/* Gives each new connection the next number, once. The counter only moves if nobody else moved it first. */
async function visitorNumber(store, ip) {
  const code = createHash('sha256').update(['u', process.env.GUESTBOOK_INK || 'local', ip].join('|')).digest('hex').slice(0, 20), [key, ...older] = [...monthsBack(KEEP).map(m => `n/${m}/${code}`), `u/${code}`], had = +await store.get(key, { type: 'text' });
  if (had) return had;
  for (const k of older) { const n = +await store.get(k, { type: 'text' }); if (n) { await store.set(key, String(n)); await store.delete(k); return n; } }
  if (!(await store.set(key, '0', { onlyIfNew: true })).modified) return 0;
  for (let i = 0; i < 6; i++) {
    const now = await store.getWithMetadata('unique', { type: 'text' }), n = (+now?.data || 0) + 1;
    const r = await store.set('unique', String(n), now ? { onlyIfMatch: now.etag } : { onlyIfNew: true });
    if (r.modified) { await store.set(key, String(n)); return n; }
    await new Promise(r => setTimeout(r, 30 + Math.random() * 120));
  }
  await store.delete(key); return 0;
}
const add = (o, k) => { o[k] = (o[k] || 0) + 1; };
async function countDay(store, day) {
  const out = { day, visitors: 0, events: {}, films: {}, made: {}, countries: {}, sources: {}, devices: {}, hours: Array(24).fill(0) }, seen = new Set(), recent = [];
  const [v, e, b] = await Promise.all(['v', 'e', 'b'].map(k => store.list({ prefix: `${k}/${day}/` }))); out.bots = b.blobs.length;
  for (const { key } of v.blobs) { const [who, country, src, device] = key.split('/')[2].split('~'); if (seen.has(who)) continue; seen.add(who); out.visitors++; add(out.countries, country); add(out.sources, src === '-' ? 'direct' : src); add(out.devices, device); }
  for (const { key } of e.blobs) { const [, , name, rest] = key.split('/'), [film, at, country] = rest.split('~'); add(out.events, name); if (/^\d{4}$/.test(at)) { if (name === 'visit') out.hours[+at.slice(0, 2)]++; if (name !== 'style') recent.push({ at, name, film, country }); } if (name === 'style' && film !== '-') add(out.films, film); if (name === 'done' && film !== '-') add(out.made, film); }
  recent.sort((a, b) => b.at.localeCompare(a.at));
  return { out, recent: recent.slice(0, 14), keys: [...v.blobs, ...e.blobs, ...b.blobs].map(b => b.key) };
}
/* Finished days are rolled into one small record, and their single keys are removed. */
export async function summary(store, days = 14) {
  const list = daysBack(days), today = list[0], result = []; let rolled = false, recent = [];
  for (const day of list) {
    let rec = day === today ? null : await store.get(`sum/${day}`, { type: 'json' });
    if (!rec) {
      const { out, keys, recent: r } = await countDay(store, day); rec = out; if (day === today) recent = r;
      if (day !== today && day !== list[1]) { await store.setJSON(`sum/${day}`, rec); for (let i = 0; i < keys.length && i < 2000; i += 50) await Promise.all(keys.slice(i, i + 50).map(k => store.delete(k))); rolled = true; }
    }
    result.push(rec);
  }
  if (rolled) {
    let visitors = 0, films = 0;
    for (const { key } of (await store.list({ prefix: 'sum/' })).blobs) { const r = await store.get(key, { type: 'json' }); visitors += r?.visitors || 0; films += r?.events?.done || 0; }
    await store.setJSON('total', { visitors, films });
  }
  const now = minute(), live = new Set(), old = [];
  for (const { key } of (await store.list({ prefix: 'l/' })).blobs) { const [, m, who] = key.split('/'); if (+m > now - 5) live.add(who); else if (+m < now - 10) old.push(key); }
  for (let i = 0; i < old.length && i < 1000; i += 50) await Promise.all(old.slice(i, i + 50).map(k => store.delete(k)));
  return { online: live.size, unique: +await store.get('unique', { type: 'text' }) || 0, days: result, recent, hour: +clock().slice(0, 2), at: new Date().toISOString() };
}

/* The three friendly numbers on the homepage. Finished days come from the saved total; only the last two days are counted. */
export async function publicCount(store, past = {}) {
  const [today, yesterday] = daysBack(2);
  if (await store.get('rolled', { type: 'text' }) !== today) {
    await store.set('rolled', today); await summary(store, 14);
    await forgetOld(store);
  }
  const now = minute(), minutes = Array.from({ length: 5 }, (_, i) => now - i);
  // Yesterday changes no more, so a busy server keeps it for ten minutes instead of counting it again.
  if (past.day !== yesterday || Date.now() - past.at > 6e5) Object.assign(past, await countDay(store, yesterday), { day: yesterday, at: Date.now() });
  const b = past, [a, total, unique, ...live] = await Promise.all([countDay(store, today), store.get('total', { type: 'json' }), store.get('unique', { type: 'text' }), ...minutes.map(m => store.list({ prefix: `l/${m}/` }))]);
  const block = clock().slice(0, 3); past.now = { visits: a.out.visitors, photos: a.out.events.photo || 0, countries: a.out.countries, bots: new Set((await store.list({ prefix: `b/${today}/${block}` })).blobs.map(x => x.key.split('~')[1])).size };
  const saved = await store.get(`sum/${yesterday}`, { type: 'json' });
  return { online: new Set(live.flatMap(l => l.blobs.map(x => x.key.split('/')[2]))).size, today: a.out.visitors, unique: +unique || 0, films: (total?.films || 0) + (a.out.events.done || 0) + (saved ? 0 : b.out.events.done || 0) };
}
