// 倒れたとき・帰ったときの結果の画面： cd dev && NODE_PATH=$(npm root -g) node tests/game/over.js [絵の置き場]
// 連打したまま倒れても何も選ばれないか、手を止めると選べるか、選びなおせるか、残るのは選んだ1つだけか
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const D0 = path.join(__dirname, '../../'), OUT = process.argv[2] || '/tmp/over'; fs.mkdirSync(OUT, { recursive: true }); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'NG  ', n, x); };
(async () => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; fs.readFile(path.join(D0, 'game', u), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': (/html/.test(u) ? 'text/html' : 'text/javascript') + '; charset=utf-8' }); r.end(b); }); }).listen(0); await new Promise(r => srv.once('listening', r));
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const c = await br.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await c.addInitScript(() => { window.__notitle = true; if (!localStorage.getItem('chika3-v1')) localStorage.setItem('chika3-v1', JSON.stringify({ ava: { type: 'human', name: 'テスト', skin: 0, hair: 'bob', hairc: 2, wear: 'tunic', c1: 0, c2: 8, c3: 1, head: 'none', neck: 'none', back: 'none', eye: 'round' }, hello: 1, tip: { all: 1, one: 1 }, gatn: 1, eco: 1, amb: 300, rank: 2, debt: 0, pid: 'testtesttest', store: [], tre: [], res: {}, bl: {}, sky: 1, rec: { dive: 3, win: 1, best: 0 } })); });
  const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); await p.route('**/three.min.js', r => r.fulfill({ path: D0 + 'node_modules/three/build/three.min.js' })); await p.route(/fonts\.g/, r => r.abort());
  await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForFunction('typeof musicTick === "function"'); const ev = (f, a) => p.evaluate(f, a), W = n => p.waitForTimeout(n), mid = async q => { const b = await p.locator(q).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const dive = l => ev(l => { sheet(''); D.store = []; D.gear = []; begin(Core.start(l, {})); F().mobs = []; S.p.hp = 1; S.p.food = 0; S.p.inv = S.p.inv.filter(i => i.k !== 'life'); }, l), die = () => ev(async () => { for (let i = 0; i < 6 && !S.over; i++) await act({ a: 'wait' }); });
  const mash = async (pts, ms) => { const t = Date.now(); while (Date.now() - t < ms) { for (const [x, y] of pts) await p.touchscreen.tap(x, y); await W(60); } };
  const draw = v => ev(v => { window.__r ||= R.render; R.render = v ? window.__r : () => {}; }, v), shot = async n => { await draw(1); await W(900); await p.screenshot({ path: `${OUT}/${n}.png` }); await draw(0); }; // この環境では描くのが遅く、連打が間のびするので、ふだんは描かない
  const free = q => p.waitForFunction(q => { const b = document.querySelector(q); return b && !b.disabled; }, q), stat = () => ev(() => ({ in: !!S, store: D.store, gear: D.gear, on: [...document.querySelectorAll('[data-pick].on')].length }));

  await draw(0);
  await dive(['maru', { k: 'csword', p: 4, s: [] }, 'yakuso']); await die(); 
  const pts = [await mid('[data-pick]'), await mid('[data-keep]')]; await mash(pts, 2500); let s = await stat(); ok('連打しても、選ばれず、街へも戻らない', s.in && !s.on && !s.store.length, JSON.stringify(s));
  await p.screenshot({ path: OUT + '/1_手が止まるまで.png' }); await free('[data-pick]'); ok('手を止めると選べる。選ぶまでは決められない', await ev(() => $('sheet').querySelector('[data-keep]').disabled)); await shot('2_選べる');
  for (let i = 0; i < 4; i++) await p.touchscreen.tap(...pts[0]); s = await stat(); ok('同じ物を何度押しても、街へは戻らない', s.in && s.on === 1);
  await p.locator('[data-pick]').nth(1).tap(); s = await stat(); ok('選びなおせる', s.in && s.on === 1); await shot('3_選んだ');
  await p.tap('[data-keep]'); await W(500); s = await stat(); ok('選んだ1つだけが残る', !s.in && s.gear.length === 1 && s.gear[0].k === 'csword' && !s.store.length, JSON.stringify(s));

  await dive(['maru']); await die(); s = await stat(); ok('1つだけなら、もう選ばれている', s.on === 1); await mash([await mid('[data-keep]')], 1500); ok('1つだけでも、連打では進まない', (await stat()).in); await p.tap('[data-keep]'); await W(500); s = await stat(); ok('1つだけ：残る', !s.in && s.store.join() === 'maru');

  await dive(['maru', 'yakuso']); await die(); await ev(() => save()); await p.reload(); await p.waitForFunction('typeof musicTick === "function"'); await draw(0); await p.locator('[data-pick]').nth(1).tap(); await p.tap('[data-keep]'); await W(500); s = await stat(); ok('閉じて開き直しても、選べる', !s.in && s.store.join() === 'yakuso', JSON.stringify(s));

  await dive([]); await die(); await mash([await mid('[data-home]')], 1500); ok('残す物がないとき：連打では進まない', (await stat()).in); await p.tap('[data-home]'); await W(500); ok('残す物がないとき：街へ', !(await stat()).in);

  await dive(['maru', 'yakuso']); await ev(() => { S.over = { win: true, depth: 0 }; finish(); }); await mash([await mid('[data-home]')], 1500); ok('帰ったとき：連打では進まない', (await stat()).in); await p.tap('[data-home]'); await W(500); s = await stat(); ok('帰ったとき：全部残る', !s.in && s.store.length === 2);

  await dive(['maru', 'yakuso']); await die(); for (let i = 0; i < 20; i++) { await p.keyboard.press(i % 2 ? 'Enter' : ' '); await W(60); } s = await stat(); ok('キーの連打でも選ばれない', s.in && !s.on); await free('[data-pick]'); await p.focus('[data-pick]'); await p.keyboard.press('Enter'); await p.focus('[data-keep]'); await p.keyboard.press('Enter'); await W(500); s = await stat(); ok('キーでも選べる', !s.in && s.store.join() === 'maru', JSON.stringify(s));
  ok('エラーなし', !errs.length, errs.join('|')); await br.close(); srv.close(); console.log(bad ? `NG ${bad}` : 'ぜんぶ ok'); process.exit(bad ? 1 : 0);
})();
