// Copies public/ to dist/ and fills in the live address, which LinkedIn and WhatsApp need for link previews.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const url = (process.env.URL || 'https://asciistory.netlify.app').replace(/\/$/, '');
rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });
const f = 'dist/index.html';
let html = readFileSync(f, 'utf8').replaceAll('__SITE_URL__', url);
// All scripts become one file named after its content: fewer requests, and browsers can keep it for a year.
const tags = html.match(/(?:<script src="js\/[^"]+"><\/script>)+/)[0], js = [...tags.matchAll(/js\/([^"]+)"/g)].map(m => readFileSync('public/js/' + m[1], 'utf8')).join('\n;');
const name = `js/site.${createHash('sha256').update(js).digest('hex').slice(0, 10)}.js`;
rmSync('dist/js', { recursive: true }); mkdirSync('dist/js'); writeFileSync('dist/' + name, js); html = html.replace(tags, `<script src="${name}"></script>`);
writeFileSync(f, html);
// On the live site these 3 MB come from public CDNs. Leaving them out stops bots from burning the hosting allowance with them.
if (['production', 'deploy-preview', 'branch-deploy'].includes(process.env.CONTEXT)) for (const d of ['lib', 'models']) rmSync('dist/' + d, { recursive: true });
// The content policy. Only our own files, two named CDN packages and the exact scripts inside our pages may run.
const pages = readdirSync('dist').filter(n => n.endsWith('.html')), prints = new Set();
for (const p of pages) for (const [, code] of readFileSync('dist/' + p, 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)) prints.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
const NPM = ['https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/'].flatMap(c => ['@vladmandic/human@3.3.6/dist/human.js', 'mp4-muxer@5.2.1/build/mp4-muxer.js'].map(f => c + f));
const policy = ["default-src 'self'", `script-src 'self' ${[...prints].join(' ')} ${NPM.join(' ')}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' blob:", "connect-src 'self' data: blob: https://cdn.jsdelivr.net/npm/@vladmandic/ https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.1/", "worker-src 'self' blob:", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"].join('; ');
writeFileSync('dist/_headers', `/*\n  Content-Security-Policy: ${policy}\n`);
const files = ['./', ...['css', 'js', 'fonts'].flatMap(d => readdirSync('dist/' + d).map(n => `${d}/${n}`)), ...readdirSync('public/clips').filter(n => n.endsWith('.jpg')).map(n => 'clips/' + n)];
writeFileSync('dist/sw.js', readFileSync('dist/sw.js', 'utf8').replace('__BUILD__', (process.env.COMMIT_REF || Date.now().toString(36)).slice(0, 12)).replace('__FILES__', JSON.stringify(files)));
console.log('Built dist/ for', url);
