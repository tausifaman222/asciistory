/* Sign-in for the control room.
   The key is checked once and exchanged for a random session. The browser gets the session in a cookie that page scripts cannot read,
   and never keeps the key. The server keeps only a fingerprint of the session, so a leaked copy of the storage cannot be used to sign in.
     s/<fingerprint>   { made, seen, key }   deleted on log out, after 30 idle minutes, or after 8 hours
   Changing GUESTBOOK_INK ends every session, because each one remembers a fingerprint of the key it was opened with. */
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
export const IDLE = 30 * 60e3, LONGEST = 8 * 3600e3, NAME = '__Host-room';
const print = s => createHash('sha256').update(s).digest('hex'), keyMark = key => print('session|' + key).slice(0, 32);
export const sameKey = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
const cookie = (value, age) => `${NAME}=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`;
const tokenOf = req => (req.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(NAME + '='))?.slice(NAME.length + 1).match(/^[\w-]{43}$/)?.[0];
const ended = (s, key, now) => !s || s.key !== keyMark(key) || now - s.seen > IDLE || now - s.made > LONGEST || s.made > now + 60e3;
/* Requests that change something must come from our own page. The cookie is SameSite=Strict as well; this is the second lock. */
export function ownPage(req) { try { if (new URL(req.headers.get('origin')).host !== new URL(req.url).host) return false; } catch { return false; } const s = req.headers.get('sec-fetch-site'); return !s || s === 'same-origin'; }
export async function open(store, key, now = Date.now()) {
  for (const { key: k } of (await store.list({ prefix: 's/' })).blobs) if (ended(await store.get(k, { type: 'json' }), key, now)) await store.delete(k);
  const token = randomBytes(32).toString('base64url'); await store.setJSON('s/' + print(token), { made: now, seen: now, key: keyMark(key) });
  return cookie(token, LONGEST / 1000);
}
/* Is this request signed in? `active` is true only when a person touched the page, so the page refreshing by itself does not keep a session alive. */
export async function check(store, req, key, active, now = Date.now()) {
  const token = tokenOf(req); if (!token) return null;
  const id = 's/' + print(token), found = await store.getWithMetadata(id, { type: 'json' }), s = found?.data;
  if (ended(s, key, now)) { if (s) await store.delete(id); return null; }
  if (active && now - s.seen > 30e3) {
    // Written only if the session is still there and unchanged, so a refresh can never bring back one that was just closed. If the write did not happen, look again before letting anyone in.
    s.seen = now; const done = await store.setJSON(id, s, { onlyIfMatch: found.etag }).catch(() => null);
    if (!done?.modified && !await store.get(id, { type: 'json' })) return null;
  }
  return { idleLeft: IDLE - (now - s.seen), left: LONGEST - (now - s.made) };
}
export async function close(store, req, everywhere) {
  const token = tokenOf(req);
  if (everywhere) for (const { key: k } of (await store.list({ prefix: 's/' })).blobs) await store.delete(k); else if (token) await store.delete('s/' + print(token));
  return cookie('', 0);
}
