// 見くらべる画像を撮る： cd dev && npm install && node try/shoot.js <出力先>
// 1つの場面を止めたまま、見た目だけを切りかえて撮る。だから場所も、向きも、時間も、炎の形も同じになる
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const G = path.join(__dirname, '../game'), OUT = process.argv[2] || '/tmp/look'; fs.mkdirSync(OUT, { recursive: true });
const STEPS = { '0': {}, '1': { bloom: 1 }, '2': { bloom: 1, grade: 1 }, '3': { bloom: 1, grade: 1, refl: 1 } };
const POOLS = [[2.1, 4.05, .95, .55], [-2.2, 4.1, .9, .5], [.25, 2.05, .9, .4], [-14.5, 1.6, .95, .5], [-5, 11.5, 1, .5], [-3.4, 12.4, .6, .3]]; // 灯が映る位置だけに置く
const SCENES = {
  square: { at: [.3, 3.1], build: { lamp: 1, fountain: 1, well: 1 } }, fire: { at: [-12.7, 3.5], build: {} }, street: { at: [-2.9, 13.1], build: {} }, pond: { at: [-14.6, 9.3], build: {} }, day: { at: [.3, 3.1], sky: 1, build: { lamp: 1, fountain: 1, well: 1 } }, cave2: { cave: 5 }, cave4: { cave: 13 }
};
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(G, q.url.split('?')[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(b); }); }).listen(8131);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await Promise.all(Object.entries(SCENES).filter(([n]) => !process.argv[3] || process.argv[3].split(',').includes(n)).map(async ([n, s]) => {
    const c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 }), p = await c.newPage(); p.on('pageerror', e => console.log(n, 'ERR', e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load/.test(m.text()) && console.log(n, m.text().slice(0, 400)));
    await p.route('**/three.min.js', r => r.fulfill({ path: path.join(__dirname, '../node_modules/three/build/three.min.js') })); await p.route(/fonts\.g/, r => r.abort());
    await p.addInitScript(() => { window.__notitle = true; let q = 7; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647; });
    await p.goto('http://localhost:8131/index.html'); await p.waitForTimeout(2500); await p.addScriptTag({ path: path.join(__dirname, 'look.js') });
    await p.evaluate(({ s }) => { $('maker').hidden = true; MK.on = false; OP.on = false; sheet(''); D.ava = D.ava || { ...AVA0, name: '' }; D.fs = null; D.sky = s.sky || 2; D.built = s.build || {};
      if (s.cave) { begin(Core.start(['sword', 'ishield', 'maru'], {})); while (S.depth < s.cave) { const f = F(); S.p.x = f.down.x; S.p.y = f.down.y; f.mobs = []; S.over = null; Core.act(S, { a: 'stairs' }); } F().seen.fill(1); loadFloor(); } else { buildTown(); me.position.set(s.at[0], 0, s.at[1]); me.ang = me.rotation.y = .5; camT.set(s.at[0], 0, s.at[1]); } }, { s });
    await p.waitForTimeout(5000);
    const info = await p.evaluate(({ STEPS, POOLS }) => { window.requestAnimationFrame = () => 0; const now = performance.now(); performance.now = () => now; low = 0; R.setPixelRatio(2); R.shadowMap.enabled = true; sun.castShadow = tsun.castShadow = true; resize(); LOOK.pools(SKY(HOUR()).night ? POOLS : []); const sc0 = S ? sc : TS, r = {}; R.info.autoReset = false;
      if (me && !S) { me.tag.visible = false; TS.traverse(o => { if (o.isSprite && !o.material.depthTest) o.visible = false; }); }
      for (const [k, v] of Object.entries(STEPS)) { Object.assign(LOOK, { bloom: 0, grade: 0, refl: 0 }, v); R.info.reset(); R.render(sc0, cam); r[k] = { calls: R.info.render.calls, tris: R.info.render.triangles, png: $('view').toDataURL() }; } return { low, r }; }, { STEPS, POOLS });
    for (const [k, v] of Object.entries(info.r)) { fs.writeFileSync(path.join(OUT, `${n}-${k}.png`), Buffer.from(v.png.split(',')[1], 'base64')); console.log(n, k, 'calls', v.calls, 'tris', v.tris); } await c.close();
  }));
  await b.close(); srv.close();
})();
