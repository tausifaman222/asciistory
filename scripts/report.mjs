// Daily traffic report. Runs in GitHub Actions and sends to ntfy, email, or both.
import { spawnSync } from 'node:child_process';
const { SITE_URL, GUESTBOOK_INK, NTFY_TOPIC, NTFY_TOKEN, GMAIL_USER, GMAIL_APP_PASSWORD, REPORT_EMAIL, DRY_RUN } = process.env;
if (!SITE_URL || !GUESTBOOK_INK) { console.log('SITE_URL and GUESTBOOK_INK are not set yet, so there is nothing to report. See README, step 4.'); process.exit(0); }
const site = SITE_URL.replace(/\/$/, '');
const res = await fetch(`${site}/api/stats?days=14`, { headers: { Authorization: `Bearer ${GUESTBOOK_INK}` } });
if (!res.ok) { console.error('Stats answered', res.status, (await res.text()).slice(0, 200)); process.exit(1); }
const { days, unique } = await res.json();
const top = (o, n = 3) => Object.entries(o || {}).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ${v}`).join(', ') || 'none yet';
const y = days[1], b = days[2], ev = d => d?.events || {}, sum = f => days.slice(1, 8).reduce((s, d) => s + f(d), 0);
const diff = (a, c) => a === c ? 'same as the day before' : `${Math.abs(a - c)} ${a > c ? 'more' : 'fewer'} than the day before`;
const title = `ASCII Story: ${y.visitors} visitors, ${ev(y).done || 0} films`;
const lines = [
  `Yesterday, ${y.day}`,
  `Visitors: ${y.visitors} (${diff(y.visitors, b?.visitors || 0)})`,
  `Photos added: ${ev(y).photo || 0}`, `Films made: ${ev(y).done || 0}`, `Saved: ${ev(y).save || 0}`, `Shared: ${ev(y).share || 0}`, '',
  `Came from: ${top(y.sources)}`, `Countries: ${top(y.countries)}`, `Devices: ${top(y.devices)}`, `Films made most: ${top(y.made)}`, '',
  `Last 7 days: ${sum(d => d.visitors)} daily visitors, ${sum(d => ev(d).done || 0)} films`, `Unique visitors so far: ${unique}`, `Live page: ${site}/stats.html`];
const text = lines.join('\n'); console.log(title + '\n\n' + text);
if (DRY_RUN) process.exit(0);
let failed = false;
if (NTFY_TOPIC) {
  const r = await fetch('https://ntfy.sh/', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(NTFY_TOKEN ? { Authorization: `Bearer ${NTFY_TOKEN}` } : {}) }, body: JSON.stringify({ topic: NTFY_TOPIC, title, message: text, tags: ['clapper'], click: `${site}/stats.html` }) });
  console.log('\nntfy:', r.status); failed ||= !r.ok;
}
if (GMAIL_USER && GMAIL_APP_PASSWORD) {
  const to = REPORT_EMAIL || GMAIL_USER;
  const mail = [`From: ASCII Story <${GMAIL_USER}>`, `To: ${to}`, `Subject: ${title}`, `Date: ${new Date().toUTCString()}`, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', '', text].join('\r\n').replace(/(?<!\r)\n/g, '\r\n');
  // The password goes in a private temp file, not on the command line where other processes could read it.
  const cfg = `user = "${GMAIL_USER}:${GMAIL_APP_PASSWORD.replace(/\s/g, '')}"\n`;
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs'); const dir = mkdtempSync('/tmp/r-'); writeFileSync(`${dir}/c`, cfg, { mode: 0o600 }); writeFileSync(`${dir}/m`, mail);
  const r = spawnSync('curl', ['-sS', '--fail', '--ssl-reqd', '--url', 'smtps://smtp.gmail.com:465', '--mail-from', GMAIL_USER, '--mail-rcpt', to, '-T', `${dir}/m`, '-K', `${dir}/c`], { encoding: 'utf8' });
  rmSync(dir, { recursive: true }); console.log('email:', r.status === 0 ? 'sent' : r.stderr); failed ||= r.status !== 0;
}
if (!NTFY_TOPIC && !GMAIL_USER) console.log('\nNo NTFY_TOPIC or GMAIL_USER secret yet, so nothing was sent.');
process.exit(failed ? 1 : 0);
