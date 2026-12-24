// Fast checks without a browser: every file the page asks for exists, and the scripts load together in one scope.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
const html = readFileSync('public/index.html', 'utf8'), bad = [];
const css = readFileSync('public/css/site.css', 'utf8');
for (const [, u] of html.matchAll(/(?:src|href|poster|data-src)="([^"#:]+)"/g)) if (!existsSync('public/' + u)) bad.push('missing ' + u);
for (const [, u] of css.matchAll(/url\(\.\.\/([^)]+)\)/g)) if (!existsSync('public/' + u)) bad.push('missing ' + u);
for (const f of ['LICENSE', 'PRIVACY.md', 'README.md', 'public/LICENSES.txt', 'public/privacy.html', 'public/404.html', '.github/workflows/ci.yml', '.github/workflows/report.yml', 'netlify/functions/api.mjs', 'netlify/guard.mjs', 'netlify/alarm.mjs', 'netlify/session.mjs', 'public/busy.html', 'docs/INCIDENTS.md', 'public/robots.txt', 'SECURITY.md', 'docs/VAPT.md', 'public/.well-known/security.txt']) if (!existsSync(f)) bad.push('missing ' + f);
const js = [...html.matchAll(/<script src="js\/([^"]+)"/g)].map(m => m[1]);
for (const f of readdirSync('public/js')) if (!js.includes(f)) bad.push('js/' + f + ' is not loaded by index.html');
try { new Function(js.map(f => readFileSync('public/js/' + f, 'utf8')).join('\n')); } catch (e) { bad.push('scripts clash: ' + e.message); }
const films = [...readFileSync('public/js/films.js', 'utf8').matchAll(/^\{id:'([^']+)'/gm)].map(m => m[1]);
for (const id of films) for (const x of ['mp4', 'av1.mp4', 'jpg']) if (!existsSync(`public/clips/${id}.${x}`)) bad.push(`clips/${id}.${x} is missing: run scripts/make-clips.py ${id}`);
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
for (const id of ids) if (ids.filter(x => x === id).length > 1) bad.push('id used twice: ' + id);
if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); }
console.log(`OK: ${js.length} scripts, ${films.length} films`);
