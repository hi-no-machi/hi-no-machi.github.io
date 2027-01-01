// 家の色をぬるテスト： cd dev && NODE_PATH=$(npm root -g) node tests/game/paint.js [絵の置き場] [前の版の game フォルダ]
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const D0 = path.join(__dirname, '../../'), OUT = process.argv[2] || '/tmp/paint', OLD = process.argv[3]; fs.mkdirSync(OUT, { recursive: true }); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'NG  ', n, x); };
(async () => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = u.startsWith('/old/') ? path.join(OLD || '', u.slice(5)) : path.join(D0, 'game', u); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': (/html/.test(u) ? 'text/html' : 'text/javascript') + '; charset=utf-8' }); r.end(b); }); }).listen(8144);
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [], c = await br.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const open = async (url, save) => {
    const p = await c.newPage(); p.on('pageerror', e => errs.push(url + ' ' + e.message)); await p.route('**/three.min.js', r => r.fulfill({ path: D0 + 'node_modules/three/build/three.min.js' })); await p.route(/fonts\.g/, r => r.abort());
    await p.addInitScript(s => { window.__notitle = true; if (s && !localStorage.getItem('chika3-v1')) localStorage.setItem('chika3-v1', JSON.stringify(s)); }, save); await p.goto('http://localhost:8144/' + url); await p.waitForFunction('typeof musicTick==="function"&&!!me'); await p.waitForTimeout(500); return p;
  };
  const save = { ava: { type: 'human', name: 'テスト', skin: 0, hair: 'bob', hairc: 2, wear: 'tunic', c1: 0, c2: 8, c3: 1, head: 'none', neck: 'none', back: 'none', eye: 'round' }, hello: 1, tip: { all: 1, one: 1 }, gatn: 1, eco: 1, amb: 9000, rank: 4, debt: 0, pid: 'testtesttest', store: [], res: { wood: 7, stone: 3, crystal: 1, wheat: 5, shroom: 2, soil: 1, water: 1 }, bl: { stone: 5 }, sky: 1, rec: { dive: 3, win: 1, best: 0 }, home: { hn: '色の家', b: '40c20A10E6I4Q5m2g3i', u: '', p: [], t: 1000, v: 1000 } };
  let p = await open('index.html', save); const ev = (f, a) => p.evaluate(f, a); await ev(() => sheet(''));
  // 読み書き
  const r = await ev(() => {
    const o = {}, b0 = D.home.b; o.old = pack16(unpack16(b0)) === b0; o.n = BDEF.length < 256 && Object.keys(TILES).length <= 64; const keys = [...BID.keys()].filter(k => k.length > 1); o.safe = keys.every(k => JSON.stringify(k).length === k.length + 2);
    const a = new Uint8Array(GND + UD * UN * UN); a.set(natOf('x'), GND); keys.forEach((k, i) => { a[i * 2] = a[i * 2 + 1] = a[GND + i] = BID.get(k); }); for (let i = 400; i < GND; i++) a[i] = 1 + (i * 7 + (i >> 3)) % (BDEF.length - 1);
    const s = pack16(a), u = packU(a, 'x'), q = homeArr(s, u, 'x'); o.round = q.every((v, i) => v === a[i]); o.len = s.length < 14000; o.lenv = s.length; o.future = unpack16('3A~2c').slice(0, 6).join() === [BID.get('A'), BID.get('A'), BID.get('A'), BID.get('c'), BID.get('c'), 0].join(); return { ...o, s };
  });
  ok('色のない家は、前と1文字も変わらない', r.old); ok('番号と模様が、入れ物に収まる', r.n); ok('印が、保存をこわさない', r.safe); ok('書いて読むと同じ（地下も）', r.round); ok('でたらめに全部ぬっても、長さの上限に入る', r.len, r.lenv); ok('知らない印は読みとばす', r.future);
  // ぬる
  await ev(() => { toHill(D.pid); openBuild(); setView('top'); construct(housePlan('cozy')); if (BM.film) { TS.remove(BM.film.g); BM.film = null; $('build').classList.remove('film'); } BM.grow = 0; redrawLot(); }); await p.waitForTimeout(600);
  await p.tap('[data-bm="ink"]'); ok('色の一覧が出る', await ev(() => $('bpal').children.length === 14 && !$('bink').hidden)); await p.tap('[data-ik="E,"]'); await p.waitForTimeout(200);
  const roofAt = await ev(() => { for (let y = 250; y < 500; y += 6) { const h = hit(195, y); if (h && BM.a[cellI(...h.c)] && BDEF[BM.a[cellI(...h.c)]].g === 'tile') return y; } return 0; }), cnt = () => ev(() => { const m = {}; for (const v of BM.a.subarray(0, GND)) if (v) m[BDEF[v].key || BDEF[v].c] = (m[BDEF[v].key || BDEF[v].c] || 0) + 1; return { m, s: JSON.stringify([D.res, D.bl]), r: [...BM.a.subarray(0, GND)].map(v => BDEF[v]?.r ?? '').join('') }; });
  const a0 = await cnt(); await p.touchscreen.tap(195, roofAt); await p.waitForTimeout(400); const a1 = await cnt(); ok('屋根が1回で全部変わる', a1.m['E,'] === a0.m.A && !a1.m.A, a0.m.A + '個'); ok('材料は変わらない', a1.s === a0.s); ok('屋根の向きはそのまま', a1.r === a0.r);
  await p.screenshot({ path: OUT + '/ink.png' }); await p.tap('#bundo'); ok('戻せる', JSON.stringify(await cnt()) === JSON.stringify(a0));
  await p.touchscreen.tap(195, roofAt); await p.tap('[data-ik="I("]'); await p.tap('[data-iw="one"]'); await p.touchscreen.tap(195, roofAt); await p.waitForTimeout(200); ok('1つだけ', (await cnt()).m['I('] === 1);
  const fl = await ev(() => { const i = BM.a.subarray(0, GND).findIndex(v => BDEF[v]?.g === 'pl'), c = [i % 16, i >> 8, (i >> 4) % 16]; inkAt({ c }); const t = INK.g === 'pl'; INK.w = 'join'; const n = inkCells(c).length; INK.w = 'all'; INK.k = 'f)'; inkAt({ c }); const s = stock('stone'), pl = D.bl.pl || 0; delAt(c); return [t, n > 1, pl + 1 === D.bl.pl && stock('stone') === s]; }); ok('ちがう材料を押すと、その色に切りかわる', fl[0]); ok('つながった所', fl[1]); ok('ぬったしっくいをこわしても、石材に化けない', fl[2]);
  const no = await ev(() => { const a = BM.a.join(), i = BM.a.subarray(0, GND).findIndex(v => BDEF[v]?.c === 'h'); inkAt({ c: [i % 16, i >> 8, (i >> 4) % 16] }); return BM.a.join() === a; }); ok('丸太はぬれない', no);
  await p.tap('[data-bm="put"]'); await p.tap('[data-bt="roof"]'); ok('ぬった色を、そのまま置ける', await ev(() => { BM.sel = 'E,'; BM.rot = 1; BM.tab = 'roof'; D.res.stone = 5; const w = putAt([0, 9, 0]), B = BDEF[BM.a[cellI(0, 9, 0)]]; return !!document.querySelector('[data-bv="E,"]') && w === '' && B.m === ',' && B.r === 1; }));
  await ev(() => { BM.dirty = true; BM.sel = 'c'; palette(); closeBuild(); }); await p.waitForTimeout(600); await p.screenshot({ path: OUT + '/hill.png' }); const kept = await ev(() => D.home.b); ok('保存に色が残る', kept.includes(',') && kept.includes('f)'), kept.length + '文字');
  await p.reload(); await p.waitForFunction('typeof musicTick==="function"&&!!me'); ok('開き直しても同じ', await ev(b => D.home.b === b && pack16(unpack16(b)) === b, kept));
  // 工務店
  await ev(() => { sheet(''); OV.k = 'cozy'; OV.up = false; orderView(); }); await p.tap('[data-om]'); await p.tap('[data-or="E*"]'); await p.tap('[data-ow="d!"]'); await p.waitForTimeout(300); ok('工務店でも選べる', await ev(() => { const s = new Set(housePlan(OV.k, OV.w, OV.r).a); return s.has(BID.get('E*')) && s.has(BID.get('G*')) && s.has(BID.get('d!')); }));
  await ev(() => { $('sheet').firstElementChild.scrollTop = 0; }); await p.screenshot({ path: OUT + '/order.png' }); await ev(() => document.querySelector('[data-or="E*"]').scrollIntoView({ block: 'center' })); await p.screenshot({ path: OUT + '/order2.png' }); await ev(() => sheet(''));
  // 共同の現場では出さない
  ok('現場では、色をぬるが出ない', await ev(() => { toHill(D.pid); openBuild(0); const h = document.querySelector('[data-bm="ink"]').hidden; BM.dirty = false; closeBuild(); return h; }));
  if (OLD) { await p.close(); p = await open('old/index.html'); const o = await ev(b => { const a = unpack16(b), n = a.reduce((t, v) => t + !!v, 0); return [D.home.b === b, n, new Set([...a].filter(Boolean).map(v => BDEF[v].n)).has('青い屋根')]; }, kept); const n = await ev(([b]) => [...b.matchAll(/(\d{0,4})([A-Za-z.])/g)].reduce((t, m) => t + (m[2] === '.' ? 0 : +(m[1] || 1)), 0), [kept]); ok('前の版でも、家の形はそのまま。近い色で見える', o[0] && o[1] === n && o[2], o.join()); }
  ok('エラーなし', !errs.length, errs.join(' / ')); await br.close(); srv.close(); console.log(bad ? `NG ${bad}` : '全部ok'); process.exit(bad ? 1 : 0);
})();
