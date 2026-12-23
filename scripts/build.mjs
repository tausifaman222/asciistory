// Copies public/ to dist/ and fills in the live address, which LinkedIn and WhatsApp need for link previews.
import { cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const url = (process.env.URL || 'https://asciistory.netlify.app').replace(/\/$/, '');
rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });
const f = 'dist/index.html';
writeFileSync(f, readFileSync(f, 'utf8').replaceAll('__SITE_URL__', url));
const files = ['./', ...['css', 'js', 'fonts'].flatMap(d => readdirSync('public/' + d).map(n => `${d}/${n}`)), ...readdirSync('public/clips').filter(n => n.endsWith('.jpg')).map(n => 'clips/' + n)];
writeFileSync('dist/sw.js', readFileSync('dist/sw.js', 'utf8').replace('__BUILD__', (process.env.COMMIT_REF || Date.now().toString(36)).slice(0, 12)).replace('__FILES__', JSON.stringify(files)));
console.log('Built dist/ for', url);
