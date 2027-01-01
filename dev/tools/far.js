// 遠くの景色（森、洞窟、山）を撮る： cd dev && NODE_PATH=$(npm root -g) node tools/far.js <出力先> [場面,場面] [前の版のgameフォルダ]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const G = path.resolve(process.argv[4] || path.join(__dirname, '../game')), OUT = process.argv[2] || '/tmp/far'; fs.mkdirSync(OUT, { recursive: true });
const AT = { mid: [0, 3], gate: [0, 14.5], south: [0, 17.2], hillgate: [0, 47.5, 1], edge: [0, -6.5], pond: [-12, 9], flower: [14, 8], path: [fx(-14), -14], cave: [0, -22], hill: [0, 52, 1], hillmid: [0, 70, 1], hillend: [6, 88, 1] }; function fx(z) { return 2.3 * Math.sin((-8 - z) / 17 * Math.PI * 2); }
const SC = {}; for (const [k, at] of Object.entries(AT)) for (const [s, now] of Object.entries({ day: '12', eve: '17', night: '22', dawn: '06' })) for (const w of ['', 'pc']) SC[`${k}-${s}${w && '-' + w}`] = { at, now: `2026-12-28T${now}:30:00+09:00`, w };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(G, q.url.split('?')[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(b); }); }).listen(0), port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const n of (process.argv[3] || 'mid-day,gate-night,hill-day').split(',')) { const s = SC[n]; if (!s) { console.log('場面がない', n); continue; }
    const c = await b.newContext({ viewport: s.w ? { width: 1100, height: 650 } : { width: 390, height: 780 }, deviceScaleFactor: +process.env.DPR || 1, timezoneId: 'Asia/Tokyo' }), p = await c.newPage(); p.on('pageerror', e => console.log(n, 'ERR', e.message));
    await p.clock.setFixedTime(new Date(s.now)); await p.route('**/three.min.js', r => r.fulfill({ path: path.join(__dirname, '../node_modules/three/build/three.min.js') })); await p.route(/fonts\.g/, r => r.abort());
    await p.addInitScript(() => { window.__notitle = true; let q = 7; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647; }); await p.goto(`http://localhost:${port}/index.html`); await p.waitForFunction('typeof musicTick==="function"&&!!me');
    const r = await p.evaluate(s => { window.requestAnimationFrame = () => 0; $('maker').hidden = true; MK.on = false; OP.on = false; sheet(''); D.ava = D.ava || { ...AVA0, name: '' }; D.fs = null; D.sky = 0; D.tip = { all: 1, one: 1 }; D.hello = 1; D.rec.dive = 3; D.built = { lamp: 1, fountain: 1, well: 1, forge: 1 };
      if (s.at[2]) toHill(); else buildTown(); townHud(); sheet(''); const [x, z] = s.at; me.position.set(x, 0, z); me.ang = me.rotation.y = Math.PI; camT.copy(me.position); goal = null; $('log').replaceChildren(); for (let i = 0; i < 25; i++) { LOOK.tired = false; LOOK.ms = 16; if (i < 24) { const f = R.render; R.render = () => {}; townFrame(.05, i * .05); R.render = f; } } low = 0; resize(); R.info.autoReset = false; R.info.reset(); townFrame(.05, 2); return { calls: R.info.render.calls, tri: R.info.render.triangles }; }, s);
    if (process.env.JS) console.log(JSON.stringify(await p.evaluate(process.env.JS)));
    await p.screenshot({ path: `${OUT}/${n}.png` }); console.log(n, '描く回数', r.calls, '三角', r.tri); await c.close(); }
  await b.close(); srv.close();
})();
