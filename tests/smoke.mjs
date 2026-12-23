// Opens the built page in a real browser and draws every film once. Frames are kept in test-output/.
import { createServer } from 'node:http'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { extname } from 'node:path'; import assert from 'node:assert/strict'; import { chromium } from 'playwright';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const srv = createServer((q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = 'dist' + (p === '/' ? '/index.html' : p); if (f.includes('..')) throw 0; const d = readFileSync(f); r.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
await new Promise(r => srv.once('listening', r)); mkdirSync('test-output', { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await b.newPage({ viewport: { width: 1280, height: 820 } }), errors = [];
page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForFunction('window.MOW?.ready', null, { timeout: 60000 });
await page.screenshot({ path: 'test-output/home.png' }); await page.click('[data-try="3"]'); await page.waitForSelector('#s3:visible');
const ids = await page.evaluate('MOW.FILMS.map(f=>f.id)'); assert.equal(new Set(ids).size, ids.length);
for (const id of ids) {
  const { url, light } = await page.evaluate(id => { const c = MOW.frame(id, 11.5), x = document.createElement('canvas'); x.width = 60; x.height = 106; const g = x.getContext('2d'); g.drawImage(c, 0, 0, 60, 106); const d = g.getImageData(0, 0, 60, 106).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) { lo = Math.min(lo, d[i + 1]); hi = Math.max(hi, d[i + 1]); } return { url: c.toDataURL('image/jpeg', .8), light: hi - lo }; }, id);
  writeFileSync(`test-output/${id}.jpg`, Buffer.from(url.split(',')[1], 'base64')); assert.ok(light > 40, `${id} drew an empty frame`);
}
await page.click('.bar2 [data-home]'); assert.deepEqual(await page.evaluate("[step,playing,hear,$('done').paused]"), [0, false, false, true], 'going home stops everything');
await page.click('.hero [data-try]'); await page.waitForTimeout(800); assert.deepEqual(await page.evaluate('[step,P.id,!!photo,!!result]'), [3, 0, false, false], 'a new start is clean');
await page.goto(`http://localhost:${srv.address().port}/stats.html?demo`); await page.waitForSelector('#room:visible'); await page.waitForTimeout(1500); assert.ok(await page.locator('#log p').count() > 5); await page.screenshot({ path: 'test-output/control-room.png' });
await b.close(); srv.close(); assert.deepEqual(errors, []); console.log(`OK: page opens and ${ids.length} films draw`);
