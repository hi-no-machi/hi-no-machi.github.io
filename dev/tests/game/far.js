// 遠くの景色： cd dev && NODE_PATH=$(npm root -g) node tests/game/far.js
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const D0 = path.join(__dirname, '../../'); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'NG  ', n, x); };
(async () => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; fs.readFile(path.join(D0, 'game', u), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': (/html/.test(u) ? 'text/html' : 'text/javascript') + '; charset=utf-8' }); r.end(b); }); }).listen(0);
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const p = await (await br.newContext({ viewport: { width: 390, height: 700 } })).newPage(), ev = (f, a) => p.evaluate(f, a); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => /THREE|shader/i.test(m.text()) && m.type() === 'error' && errs.push(m.text().slice(0, 300)));
  await p.route('**/three.min.js', r => r.fulfill({ path: D0 + 'node_modules/three/build/three.min.js' })); await p.route(/fonts\.g/, r => r.abort());
  await p.addInitScript(s => { window.__notitle = true; localStorage.setItem('chika3-v1', JSON.stringify(s)); }, { ava: { type: 'human', name: 'テスト', skin: 0, hair: 'bob', hairc: 2, wear: 'tunic', c1: 0, c2: 8, c3: 1, head: 'none', neck: 'none', back: 'none', eye: 'round' }, hello: 1, tip: { all: 1, one: 1 }, eco: 1, amb: 500, rank: 0, debt: 0, pid: 'testtesttest', store: [], res: { wood: 7, stone: 3, crystal: 1, wheat: 5, shroom: 2 }, bl: {}, sky: 1, rec: { dive: 3, win: 1, best: 0 } });
  await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForFunction('typeof musicTick==="function"&&!!me');
  await ev(() => { window.requestAnimationFrame = () => 0; window.go = (n = 30) => { const f = R.render; R.render = () => {}; try { for (let i = 0; i < n; i++) { if (BM.on) buildFrame(.05, i * .05); else townFrame(.05, i * .05); } } finally { R.render = f; } }; window.px = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1; }; });
  let r = await ev(() => { toTown(); sheet(''); go(80); const q = { cave: FR.cave.visible && FR.g.visible && px(0, 2, CVZ), fog: TS.fog.far - cam.position.distanceTo(new T.Vector3(0, 1, CVZ)), me: px(me.position.x, 0, me.position.z + 2), sg: TS.children.filter(o => o.sgn && o.position.z < -8 && o.visible).length }; townFrame(.05, 9); return q; });
  ok('南の門から、洞窟が画面に入り、もやに消えない', r.cave && r.fog > 8, JSON.stringify(r)); ok('足もとの2m手前も見える', r.me); ok('遠くの森の名札は出ない', r.sg === 0);
  ok('森に入ると、名札が出る', await ev(() => { me.position.set(0, 0, -20); go(10); return TS.children.some(o => o.sgn && o.position.z < -8 && o.visible); }));
  r = await ev(() => { const n = () => R.info.memory.geometries; buildTown(); townFrame(.05, 1); buildTown(); townFrame(.05, 1); const a = n(); for (let i = 0; i < 5; i++) { buildTown(); townFrame(.05, 1); } return [a, n()]; }); ok('街を作り直しても、形がたまらない（地面と道の2つは、前から）', r[1] <= r[0] + 10, r);
  r = await ev(() => { const s = { ...housePlan('hut') }; D.home = { ...newHome(), b: pack16(s.a), p: cleanProps(s.p), t: -500 }; toHill(); sheet(''); go(80); const vis = () => TS.children.filter(o => o.visible).length, a = vis(); let hid = 0; const f = R.render; R.render = () => { hid = farHid.length; }; townFrame(.05, 2); R.render = f; const b = vis(); townFrame(.05, 3); return { a, b, hid, left: farHid.length, tilt: FAR.tilt, cm: FAR.cm.visible }; });
  ok('丘では、描く間だけ街を隠し、すぐ戻す', r.hid > 50 && !r.left && Math.abs(r.a - r.b) < 4, JSON.stringify(r)); ok('丘から、洞窟の岩山が見える', r.cm && r.tilt > .1);
  const t = (n, f) => ev(f).then(v => ok(n, v < .002, v));
  await t('家の中では、カメラが元の向き', () => { const i = rankOf(D.pid), [x, z] = lotAt(i); me.position.set(x + 4, 0, z + 3.5); go(160); return HM.inside ? FAR.tilt : 9; });
  ok('建てる画面でも、山があり、街がこわれない', await ev(() => { openBuild(); go(5); buildFrame(.05, 1); const v = [BM.on, FAR.g.visible, !FAR.cm.visible, !farHid.length, !HM.dark]; closeBuild(); sheet(''); return v; }).then(v => v.every(x => x)));
  await t('長い夜は、カメラが元の向き', () => { toTown(); go(20); nightStart({ i: 'far-test', t: Date.now() - 20000 }); go(160); return NG.on ? FAR.tilt : 9; });
  ok('エラーなし', !errs.length, errs.join(' / ')); await br.close(); srv.close(); console.log(bad ? `NG ${bad}` : 'ぜんぶok'); process.exit(bad ? 1 : 0);
})();
