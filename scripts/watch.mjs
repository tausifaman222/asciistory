// The outside guard. GitHub runs it every 15 minutes, so it still works when Netlify itself is down or the site is paused.
// It checks that the site is up, quick, protected and not changed by anyone else, and tells your phone through ntfy.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
const { SITE_URL = 'https://asciistory.netlify.app', NTFY_TOPIC, NTFY_TOKEN, SIGNING_KEY = '', TEST } = process.env, site = SITE_URL.replace(/\/$/, ''), auth = NTFY_TOKEN ? { Authorization: `Bearer ${NTFY_TOKEN}` } : {};
/* Anyone who learns the topic can post to it. So this guard signs its own messages and only believes signed ones when it decides whether to stay quiet.
   The signature covers the title and the ten minute slot it was sent in, so an old message cannot be posted again to silence a new alarm. */
const slot = t => Math.floor(t / 600);
export const sign = (title, at, key = SIGNING_KEY) => 'sig-' + createHmac('sha256', key).update(`${title}|${at}`).digest('hex').slice(0, 24);
export const genuine = (m, key = SIGNING_KEY) => { const got = Buffer.from((m.tags || []).find(t => t.startsWith('sig-')) || ''); return !!key && [0, -1].some(d => { const want = Buffer.from(sign(m.title, slot(m.time) + d, key)); return got.length === want.length && timingSafeEqual(got, want); }); };
const send = async (title, message, priority = 4, tags = ['rotating_light']) => { console.log(title, '-', message); if (!NTFY_TOPIC) return console.log('NTFY_TOPIC is not set, so nothing was sent.'); try { const r = await fetch('https://ntfy.sh/', { method: 'POST', headers: { 'Content-Type': 'application/json', ...auth }, body: JSON.stringify({ topic: NTFY_TOPIC, title, message, priority, tags: SIGNING_KEY ? [...tags, sign(title, slot(Date.now() / 1000))] : tags, click: `${site}/stats.html` }) }); console.log('ntfy:', r.status); if (!r.ok) process.exitCode = 1; } catch (e) { console.log('ntfy:', e.message); process.exitCode = 1; } };
// What was said lately, read back from ntfy, so the same trouble is not repeated every 15 minutes.
const lately = async () => { if (!NTFY_TOPIC) return []; try { return (await (await fetch(`https://ntfy.sh/${NTFY_TOPIC}/json?poll=1&since=3h`, { headers: auth, signal: AbortSignal.timeout(15000) })).text()).split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(m => m.event === 'message' && genuine(m)).map(m => m.title); } catch { return []; } };
const get = (path = '/') => fetch(site + path, { signal: AbortSignal.timeout(20000), headers: { 'Cache-Control': 'no-cache' } });

/* Problems found on the page itself. Exported for the tests. */
export function inspect(html, headers, js, name) {
  const bad = [], csp = headers.get('content-security-policy') || '', host = new URL(site).host;
  if (!/<title>ASCII Story/.test(html) || !/id="stage"/.test(html)) bad.push('the page is not the one you published');
  if (!/script-src 'self'/.test(csp) || /script-src[^;]*'unsafe-inline'/.test(csp)) bad.push('the content policy is missing or weaker');
  for (const h of ['strict-transport-security', 'x-content-type-options', 'x-frame-options']) if (!headers.get(h)) bad.push(`the header ${h} is missing`);
  for (const [, src] of html.matchAll(/<script[^>]+src=["']([^"']+)/gi)) if (/^(https?:)?\/\//.test(src) && new URL(src, site).host !== host) bad.push(`an unknown script from ${new URL(src, site).host}`);
  for (const [, src] of html.matchAll(/<(?:iframe|form)[^>]+(?:src|action)=["']([^"']+)/gi)) if (/^https?:/.test(src) && new URL(src).host !== host) bad.push(`an unknown frame or form from ${new URL(src).host}`);
  if (js != null && createHash('sha256').update(js).digest('hex').slice(0, 10) !== name) bad.push('the main script was changed after it was built');
  return bad;
}
const look = async () => { const t = Date.now(); try { const r = await get(), html = await r.text(), ms = Date.now() - t; if (!r.ok || /Site not available/i.test(html)) return { down: /Site not available/i.test(html) ? 'is paused by Netlify, most likely because the monthly credits are used up' : `answered ${r.status}` }; if (/data-busy/.test(html)) return { down: 'is showing the crowded page' }; return { html, ms, headers: r.headers }; } catch (e) { return { down: `did not answer (${e.message})` }; } };

/* Says what is wrong with the alert setup, without ever printing the topic itself. */
const GUESSABLE = 'NTFY_TOPIC is easy to guess, so strangers could read alerts or post fake ones.';
export function setup(topic = '', key = '') {
  const bad = [], tail = topic.split('-').slice(1).join('');
  if (!topic) bad.push('NTFY_TOPIC is missing. Add it under Settings, Secrets and variables, Actions, Secrets tab, Repository secrets. An environment or a variable does not work.');
  else if (!/^[\w-]{6,64}$/.test(topic)) bad.push('NTFY_TOPIC may only have letters, numbers, - and _, up to 64 of them. Enter the name only, not a link.');
  else if (tail.length < 16 || new Set(tail).size < 8) bad.push(GUESSABLE + ' Use asciistorymonitoring- followed by at least 16 random letters and numbers.');
  if (!key) bad.push('GUESTBOOK_INK is missing from the repository secrets. Without it alerts are not signed, so the same one repeats every 15 minutes.');
  return bad;
}
async function main() {
  const wrong = setup(NTFY_TOPIC, SIGNING_KEY); for (const w of wrong) console.log(`::${TEST === 'true' && !w.startsWith(GUESSABLE) ? 'error' : 'warning'} title=Alert setup::${w}`);
  // A guessable name is the owner's choice. It is pointed out, but alerts still go out.
  if (TEST === 'true' && wrong.some(w => !w.startsWith(GUESSABLE))) { process.exitCode = 1; return; }
  if (TEST === 'true') return send('Test alert', 'If you can read this on your phone, alerts work.', 3, ['white_check_mark']);
  let s = await look(); if (s.down) { await new Promise(r => setTimeout(r, 30000)); s = await look(); }
  const said = await lately(), DOWN = 'ASCII Story is down', BACK = 'ASCII Story is back', last = said.filter(t => t === DOWN || t === BACK).at(-1);
  if (s.down) { if (last !== DOWN) await send(DOWN, `The site ${s.down}. Open Netlify and look at Usage and billing, then Deploys. What to do: docs/INCIDENTS.md.`, 5); console.log('Down:', s.down); process.exitCode = 1; return; }
  if (last === DOWN) await send(BACK, 'The site answers again.', 3, ['white_check_mark']);
  const name = s.html.match(/js\/site\.([0-9a-f]{10})\.js/)?.[1]; let js = null; if (name) try { const r = await get(`/js/site.${name}.js`); js = r.ok ? await r.text() : ''; } catch {}
  const bad = inspect(s.html, s.headers, js, name), CHANGED = 'ASCII Story may have been tampered with';
  if (bad.length) { if (!said.includes(CHANGED)) await send(CHANGED, `Found: ${bad.join('; ')}. If you did not do this, open Netlify, Deploys, and publish an older deploy. Then change your GitHub and Netlify passwords.`, 5); process.exitCode = 1; }
  if (s.ms > 8000 && !said.includes('ASCII Story is slow')) await send('ASCII Story is slow', `The page took ${(s.ms / 1000).toFixed(0)} seconds.`, 3, ['snail']);
  console.log(`Up in ${s.ms} ms.`, bad.length ? bad.join('; ') : 'Page, script and headers are as published.');
}
if (process.argv[1]?.endsWith('watch.mjs')) await main();
