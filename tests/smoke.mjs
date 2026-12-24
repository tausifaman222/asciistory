// Opens the built page in a real browser and draws every film once. Frames are kept in test-output/.
import { createServer } from 'node:http'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { extname } from 'node:path'; import assert from 'node:assert/strict'; import { chromium } from 'playwright';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const srv = createServer((q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = 'dist' + (p === '/' ? '/index.html' : p); if (f.includes('..')) throw 0; const d = readFileSync(f); r.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream', 'Content-Security-Policy': POLICY }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const POLICY = readFileSync('dist/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)[1];
await new Promise(r => srv.once('listening', r)); mkdirSync('test-output', { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await b.newPage({ viewport: { width: 1280, height: 820 } }), errors = [];
page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForFunction(() => window.MOW?.ready, null, { timeout: 60000 });
await page.screenshot({ path: 'test-output/home.png' }); await page.click('[data-try="3"]'); await page.waitForSelector('#s3:visible');
const ids = await page.evaluate('MOW.FILMS.map(f=>f.id)'); assert.equal(new Set(ids).size, ids.length);
for (const id of ids) {
  const { url, light } = await page.evaluate(id => { const c = MOW.frame(id, 11.5), x = document.createElement('canvas'); x.width = 60; x.height = 106; const g = x.getContext('2d'); g.drawImage(c, 0, 0, 60, 106); const d = g.getImageData(0, 0, 60, 106).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) { lo = Math.min(lo, d[i + 1]); hi = Math.max(hi, d[i + 1]); } return { url: c.toDataURL('image/jpeg', .8), light: hi - lo }; }, id);
  writeFileSync(`test-output/${id}.jpg`, Buffer.from(url.split(',')[1], 'base64')); assert.ok(light > 40, `${id} drew an empty frame`);
}
await page.click('.bar2 [data-home]'); assert.deepEqual(await page.evaluate("[step,playing,hear,$('done').paused]"), [0, false, false, true], 'going home stops everything');
await page.click('.hero [data-try]'); await page.waitForTimeout(800); assert.deepEqual(await page.evaluate('[step,P.id,!!photo,!!result]'), [3, 0, false, false], 'a new start is clean');
// A one minute film: three scenes with their own words, a soft cut between them, and one soundtrack.
await page.evaluate("setLen(60)"); assert.deepEqual(await page.evaluate("[count(),SC.slice(0,3).every(c=>c.l1),document.querySelectorAll('#scenes button').length]"), [3, true, 4]);
const cuts = await page.evaluate("(()=>{setPlay(false);if(stale===3)build();const o=[];for(let i=0;i<3;i++){draw(at(11,i));o.push([on,film.id,!!B.title])}const c=start(1);draw(c-.05);draw(c+.05);o.push(snapFor);return o})()"); assert.deepEqual(cuts, [[0, ids.at(-1), false], [1, 'tunnel', false], [2, 'city', true], 1]);
assert.equal(await page.evaluate('score().then(b=>b.duration)'), 60);
await page.click('#steps [data-go="2"]'); await page.click('#scenes [data-scene="1"]'); await page.fill('#l1', 'Only in scene two'); await page.reload(); await page.waitForFunction(() => window.MOW?.ready, null, { timeout: 60000 }); await page.evaluate('enter(2,true)'); await page.click('#scenes [data-scene="1"]'); assert.equal(await page.inputValue('#l1'), 'Only in scene two', 'words survive a reload'); assert.deepEqual(await page.evaluate("[SC[0].l1!==SC[1].l1,SC[1].own,cur]"), [true, true, 1]);
await page.screenshot({ path: 'test-output/scenes.png' }); await page.click('#tpl [data-t="love"]'); await page.click('#undo'); assert.equal(await page.inputValue('#l1'), 'Only in scene two', 'undo brings the words back');
// What a browser has stored is never trusted.
await page.evaluate("localStorage.setItem('asciistory-3',JSON.stringify({len:9e9,shape:'<img>',name:'<img src=x onerror=alert(1)>'.repeat(9),scenes:[{l1:'<b>x',film:'__proto__',grade:'\"]',tpl:'constructor'},7,null]}))"); await page.reload(); await page.waitForFunction(() => window.MOW?.ready, null, { timeout: 60000 });
assert.deepEqual(await page.evaluate("[count(),S.name.length,S.film,document.querySelectorAll('img[src=x]').length]"), [1, 28, 'novel', 0]);
await page.click('#private [data-forget]'); await page.waitForTimeout(300); assert.equal(await page.evaluate("Object.keys(localStorage).filter(k=>/ascii/.test(k)).length"), 0, 'clearing really clears');
await page.goto(`http://localhost:${srv.address().port}/privacy.html`); await page.click('#forget'); await page.waitForFunction(() => document.getElementById('forget').disabled);
await page.goto(`http://localhost:${srv.address().port}/stats.html?demo`); await page.waitForSelector('#room:visible'); await page.waitForTimeout(1500); assert.ok(await page.locator('#log p').count() > 5); await page.screenshot({ path: 'test-output/control-room.png' });
await b.close(); srv.close(); assert.deepEqual(errors, []); console.log(`OK: page opens and ${ids.length} films draw`);
