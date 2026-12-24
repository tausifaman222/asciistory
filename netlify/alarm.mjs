/* Tells the owner's phone when something is wrong. Uses ntfy, with the topic kept in Netlify's environment variables (NTFY_TOPIC, and NTFY_TOKEN if the topic is protected).
   Without a topic nothing is sent, but alerts still appear in the control room. Messages hold totals only, never an address or anything about one visitor.
   The same alert is sent at most once in a few hours, so an attack cannot flood your phone either. */
export async function send(title, message, priority = 4, tags = ['rotating_light']) {
  const { NTFY_TOPIC: topic, NTFY_TOKEN: token, URL: site } = process.env; if (!/^[\w-]{6,64}$/.test(topic || '')) return false;
  try { const r = await fetch('https://ntfy.sh/', { method: 'POST', signal: AbortSignal.timeout(3000), headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ topic, title, message, priority, tags, ...(site ? { click: `${site}/stats.html` } : {}) }) }); return r.ok; } catch (e) { console.warn('alert not sent:', e.message); return false; }
}
export async function raise(store, kind, title, message, { priority = 4, hours = 3, tags } = {}) {
  const key = `alert/${kind}/${Math.floor(Date.now() / (hours * 36e5))}`;
  if (!(await store.set(key, JSON.stringify({ at: Date.now(), title }), { onlyIfNew: true })).modified) return false;
  console.warn('ALERT', title, '-', message); await send(title, message, priority, tags); return true;
}
const FIREWALL = 'If this is an attack: Netlify, Project configuration, Access & security, Firewall traffic rules, block the country or address.';
/* Looks at the latest totals. `now` = { online, visits, photos, bots, countries }, bots = different addresses turned away in this ten minute block. */
export async function watch(store, { online, visits = 0, photos = 0, bots = 0, countries = {} }) {
  const done = [], top = Object.entries(countries).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, n]) => `${c.toUpperCase()} ${n}`).join(', '), idle = visits >= 100 && photos / visits < .03;
  for (const [level, priority] of [[1000, 5], [300, 4], [100, 3]]) if (online >= level) {
    if (await raise(store, `busy${level}`, `${online} people on the site right now`, `${visits} visitors today, ${photos} added a photo. Mostly from ${top || 'unknown'}. ${idle ? 'Almost nobody is using the tool, so this may be bots. ' + FIREWALL : 'They are using the tool, so this looks like real people. Check your Netlify credits.'}`, { priority: idle ? 5 : priority, hours: 6, tags: [idle ? 'warning' : 'tada'] })) done.push('busy'); break;
  }
  if (bots >= 40 && await raise(store, 'bots', 'A wave of bots', `${bots} different addresses were turned away in the last ten minutes. They are not counted. ${FIREWALL}`, { priority: 5 })) done.push('bots');
  return done;
}
/* The last alerts, for the control room. */
export async function lastAlerts(store) {
  const keys = (await store.list({ prefix: 'alert/' })).blobs.map(b => b.key), all = (await Promise.all(keys.slice(-60).map(k => store.get(k, { type: 'json' }).then(v => v && { ...v, key: k })))).filter(Boolean).sort((a, b) => b.at - a.at);
  await Promise.all(all.filter(a => Date.now() - a.at > 30 * 864e5).map(a => store.delete(a.key))); return all.slice(0, 5).map(({ at, title }) => ({ at, title }));
}
