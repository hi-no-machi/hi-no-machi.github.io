// 灯のにじみの、切と入を見くらべる画像を撮る： cd dev && npm install && node tools/shots.js <出力先> [場面,場面]
// 1つの場面を止めたまま、見た目だけを切りかえて撮る。だから場所も、向きも、時間も、炎の形も同じになる
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const G = path.join(__dirname, '../game'), OUT = process.argv[2] || '/tmp/look'; fs.mkdirSync(OUT, { recursive: true });
const B = { lamp: 1, fountain: 1, well: 1 };
const SCENES = { square: { at: [.3, 3.1], build: B }, fire: { at: [-12.7, 3.5] }, street: { at: [-2.9, 13.1] }, day: { at: [.3, 3.1], sky: 1, build: B }, dusk: { at: [-2.9, 13.1], now: '2026-12-28T17:30:00+09:00', sky: 9 }, cave1: { cave: 1 }, cave5: { cave: 5 }, cave13: { cave: 13 }, cave9: { cave: 9 }, cave17: { cave: 17 }, cave20: { cave: 20 }, ...Object.fromEntries([1, 11, 21, 31, 41, 51, 61, 71, 81, 91].map(d => ['deep' + d, { cave: d, deep: 1 }])) };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(G, q.url.split('?')[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(b); }); }).listen(8131);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await Promise.all(Object.entries(SCENES).filter(([n]) => !process.argv[3] || process.argv[3].split(',').includes(n)).map(async ([n, s]) => {
    const c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, timezoneId: 'Asia/Tokyo' }), p = await c.newPage(); p.on('pageerror', e => console.log(n, 'ERR', e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load/.test(m.text()) && console.log(n, m.text().slice(0, 400)));
    if (s.now) await p.clock.setFixedTime(new Date(s.now));
    await p.route('**/three.min.js', r => r.fulfill({ path: path.join(__dirname, '../node_modules/three/build/three.min.js') })); await p.route(/fonts\.g/, r => r.abort());
    await p.addInitScript(() => { window.__notitle = true; let q = 7; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647; });
    await p.goto('http://localhost:8131/index.html'); await p.waitForTimeout(2500);
    await p.evaluate(s => { $('maker').hidden = true; MK.on = false; OP.on = false; sheet(''); D.ava = D.ava || { ...AVA0, name: '' }; D.fs = null; D.sky = s.sky || 2; D.built = s.build || {};
      if (s.cave) { begin(Core.start(['sword', 'ishield', 'maru'], { deep: !!s.deep })); while (S.depth < s.cave) { const f = F(); S.p.x = f.down.x; S.p.y = f.down.y; f.mobs = []; S.p.hp = 99; S.over = null; Core.act(S, { a: 'stairs' }); } F().seen.fill(1); loadFloor(); } else { buildTown(); me.position.set(s.at[0], 0, s.at[1]); me.ang = me.rotation.y = .5; camT.set(s.at[0], 0, s.at[1]); } }, s);
    await p.waitForTimeout(4000);
    const r = await p.evaluate(() => { window.requestAnimationFrame = () => 0; const now = performance.now(); performance.now = () => now; low = 0; R.setPixelRatio(2); sun.castShadow = tsun.castShadow = true; resize(); R.info.autoReset = false; const r = {};
      for (const k of ['off', 'on']) { D.look = k; LOOK.tired = false; LOOK.t = now; R.info.reset(); R.render(S ? sc : TS, cam); r[k] = { calls: R.info.render.calls, png: $('view').toDataURL() }; } r.ok = LOOK.ok && LOOK.checked; return r; });
    for (const k of ['off', 'on']) fs.writeFileSync(path.join(OUT, `${n}-${k}.png`), Buffer.from(r[k].png.split(',')[1], 'base64')); console.log(n, '描く回数', r.off.calls, '→', r.on.calls, r.ok ? '' : '写せていません'); await c.close();
  }));
  await b.close(); srv.close();
})();
