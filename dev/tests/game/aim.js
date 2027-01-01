// 建てるときのねらい： cd dev && NODE_PATH=$(npm root -g) node tests/game/aim.js [絵の置き場] [前の版の game フォルダ（くらべるだけ）]
// 画面に見えている物と、押したときに選ばれる物が同じかを、たくさんの点でくらべる
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const D0 = path.join(__dirname, '../../'), OUT = process.argv[2] || '/tmp/aim', OLD = process.argv[3]; fs.mkdirSync(OUT, { recursive: true }); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'NG  ', n, x); };
const SAVE = { ava: { type: 'human', name: 'テスト', skin: 0, hair: 'bob', hairc: 2, wear: 'tunic', c1: 0, c2: 8, c3: 1, head: 'none', neck: 'none', back: 'none', eye: 'round' }, hello: 1, tip: { all: 1, one: 1 }, gatn: 1, eco: 1, amb: 9000, rank: 4, debt: 0, pid: 'testtesttest', store: [], res: { wood: 9, stone: 9, crystal: 1, wheat: 5, shroom: 2, soil: 3, water: 1 }, bl: { stone: 5 }, sky: 1, rec: { dive: 3, win: 1, best: 0 }, home: { hn: 'ねらい', b: '', u: '', p: [], t: 1000, v: 1000 } };
(async () => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = u.startsWith('/old/') ? path.join(OLD || '', u.slice(5)) : path.join(D0, 'game', u); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': (/html/.test(u) ? 'text/html' : 'text/javascript') + '; charset=utf-8' }); r.end(b); }); }).listen(8146);
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const open = async (url, opt) => {
    const c = await br.newContext(opt), p = await c.newPage(); p.on('pageerror', e => errs.push(url + ' ' + e.message)); await p.route('**/three.min.js', r => r.fulfill({ path: D0 + 'node_modules/three/build/three.min.js' })); await p.route(/fonts\.g/, r => r.abort());
    await p.addInitScript(s => { window.__notitle = true; localStorage.setItem('chika3-v1', JSON.stringify(s)); }, SAVE); await p.goto('http://localhost:8146/' + url); await p.waitForFunction('typeof musicTick==="function"&&!!me'); await p.waitForTimeout(300);
    await p.evaluate(() => { sheet(''); toHill(D.pid); openBuild(); }); return p;
  };
  const PHONE = { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true };
  // 見えている物（描いた形そのものに線を当てる）と、hit() の答えをくらべる
  const scan = p => p.evaluate(() => {
    const H = ['cozy', 'tent', ...Object.keys(HOUSES).filter(k => !['cozy', 'tent'].includes(k)).slice(0, 2)], rc = new T.Raycaster(), R0 = {};
    const count = (name, a, p, views) => {
      BM.a = a; BM.p = p; redrawLot(); const v = HM.view.get(BM.i), blocks = []; v.g.updateMatrixWorld(true); v.g.traverse(o => { let q = o; while (q && q !== v.pm && q !== v.bm) q = q.parent; if (o.isMesh && !q) blocks.push(o); });
      const ps = BM.p.map((p, i) => { const g = propMesh(p, ''); g.position.set(BM.lot[0] + (p[1] + .5) * HB, p[2] * HB + .03, BM.lot[1] + (p[3] + .5) * HB); g.rotation.y = -p[4] * Math.PI / 2; g.updateMatrixWorld(true); const l = []; g.traverse(o => { if (o.isMesh && !(p[0] === 'chim' && new T.Box3().setFromObject(o).min.y > 1.03)) { o.userData.i = i; l.push(o); } }); return l; }).flat();
      const r = { n: 0, slope: [0, 0], prop: [0, 0], cube: [0, 0] };
      for (const [view, yaw, pit, dist] of views) {
        BM.view = view; BM.yaw = yaw; BM.pit = BM.wp = pit; BM.dist = BM.wd = dist; BM.cut = HH; BM.wn = undefined; me.position.set(BM.lot[0] + 4, 0, BM.lot[1] + 8.7); BM.look.set(BM.lot[0] + 4, 1.2, BM.lot[1] + 4); for (let i = 0; i < 3; i++) buildFrame(.016, 1); if (BM.vt < HH) continue;
        for (let y = 130; y < innerHeight * .7; y += 17) for (let x = 12; x < innerWidth; x += 17) {
          const see = (x, y) => {
            rc.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); const b = rc.intersectObjects(blocks, false)[0], q = rc.intersectObjects(ps, false)[0]; if (!b && !q) return null; if (q && (!b || q.distance < b.distance)) return ['prop', BM.p[q.object.userData.i].slice(1, 4).join()];
            const n = b.face.normal, o = b.point.clone().addScaledVector(n, -.004), c = [Math.floor((o.x - BM.lot[0]) / HB), Math.floor((o.y - .03) / HB), Math.floor((o.z - BM.lot[1]) / HB)]; return inLot(...c) && BM.a[cellI(...c)] ? [BDEF[BM.a[cellI(...c)]].k === 'slope' ? 'slope' : 'cube', c.join()] : null;
          }, t = see(x, y); if (!t) continue; const h = hit(x, y)?.c.join(); r[t[0]][1]++;
          if (h !== t[1] && ![[5, 0], [-5, 0], [0, 5], [0, -5], [4, 4], [-4, 4], [4, -4], [-4, -4]].some(([a, b]) => see(x + a, y + b)?.[1] === h)) r[t[0]][0]++; // ふちから5ドットまでは、となりでもよい（細い家具を押しやすくするため）
        }
      } return r;
    };
    const V = [['top', 0, .7, 14], ['top', .8, .5, 14], ['top', 3.6, 1.1, 16], ['walk', 0, .55, 9], ['walk', .6, .25, 9]];
    for (const k of H) { const q = housePlan(k), a = new Uint8Array(BM.a.length); a.set(homeArr('', '', D.pid)); a.set(q.a.subarray(0, GND)); R0[k] = count(k, a, cleanProps(q.p), V); }
    { const a = homeArr('', '', D.pid); R0.furni = count('furni', a, Object.keys(PROP).filter(k => !FURN[k]).map((k, i) => k === 'case' ? [k, 1 + i % 5 * 3, 0, 2 + (i / 5 | 0) * 4, i % 4, []] : [k, 1 + i % 5 * 3, 0, 2 + (i / 5 | 0) * 4, i % 4]), V); } return R0;
  });
  const sum = r => { const s = {}; for (const q of Object.values(r)) for (const k of ['cube', 'slope', 'prop']) { s[k] = s[k] || [0, 0]; s[k][0] += q[k][0]; s[k][1] += q[k][1]; } return s; }, show = s => Object.entries(s).map(([k, [a, b]]) => `${{ cube: '四角', slope: '屋根', prop: '家具' }[k]} ${a}/${b}（${(a / b * 100).toFixed(1)}%）`).join('、');
  if (OLD) { const p = await open('old/index.html', PHONE); console.log('前の版のずれ', show(sum(await scan(p)))); await p.context().close(); }
  const p = await open('index.html', PHONE), s = sum(await scan(p)); for (const k in s) ok(`見えている物が選ばれる：${k}`, s[k][1] > 50 && s[k][0] / s[k][1] < .01, show({ [k]: s[k] }));

  // 本当に指やマウスで操作する
  const play = async (name, opt) => {
    const p = await open('index.html', opt), ev = (f, a) => p.evaluate(f, a), touch = !!opt.hasTouch, tap = (x, y) => touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y), W = opt.viewport.width / 2, Y = opt.viewport.height * .42, say = (t, v, x) => ok(`${name}：${t}`, v, x), wait = n => p.waitForTimeout(n), until = async f => { await wait(150); await p.waitForFunction(f, null, { timeout: 8000 }).catch(() => 0); };
    const N = () => ev(() => BM.a.subarray(0, GND).filter(v => v).length + BM.p.length), mode = k => ev(k => document.querySelector(`[data-bm=${k}]`).click(), k), c = touch && await p.context().newCDPSession(p), T = (type, l) => c.send('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) });
    const clear = (a = [], ps = []) => ev(([a, ps]) => { BM.a = homeArr('', '', D.pid); BM.p = ps; for (const [x, y, z, k] of a) BM.a[cellI(x, y, z)] = BID.get(k); BM.sel = 'c'; BM.tab = 'wall'; BM.mode = 'put'; BM.box = null; BM.rot = 0; BM.undo = []; BM.hop = null; D.bl = { stone: 90 }; BM.yaw = 0; BM.pit = .7; BM.dist = innerWidth < innerHeight ? 21 : 14; BM.look.set(BM.lot[0] + 4, 1.2, BM.lot[1] + 4); $('bstart').hidden = true; redrawLot(); palette(); tools(); }, [a, ps]).then(() => wait(150));
    const at = (x, y, z) => ev(([x, y, z]) => { const v = new T.Vector3(BM.lot[0] + x * HB, y * HB + .03, BM.lot[1] + z * HB).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, [x, y, z]), has = (x, y, z) => ev(c => BDEF[BM.a[cellI(...c)]]?.c, [x, y, z]);
    await ev(() => setView('top')); await clear(); await tap(...await at(8.5, 0, 8.5)); await wait(250); say('押した所に1つ置ける', await has(8, 0, 8) === 'c' && await N() === 1);
    await tap(...await at(8.5, 1, 8.5)); await wait(250); say('上に重ねられる', await has(8, 1, 8) === 'c' && await N() === 2);
    await clear(); await mode('box'); await tap(...await at(5.5, 0, 9.5)); await wait(150); await tap(...await at(8.5, 0, 9.5)); await wait(250); say('「まとめて」で4つ並ぶ', await N() === 4 && await has(5, 0, 9) === 'c' && await has(8, 0, 9) === 'c', await N());
    await clear([[8, 0, 8, 'A']]); await tap(...await at(8.5, .8, 8.2)); await wait(250); say('斜めの屋根の上側を押すと、上に置く', await has(8, 1, 8) === 'c'); await clear([[8, 0, 8, 'A']]); await tap(...await at(8.5, .2, 8.8)); await wait(250); say('斜めの屋根の下側を押すと、手前に置く', await has(8, 0, 9) === 'c');
    await clear([0, 1, 2, 3].flatMap(y => [6, 7, 8, 9, 10].map(x => [x, y, 7, 'c'])), [['door', 8, 0, 8, 0]]); await mode('del'); await tap(...await at(8.5, 2.5, 8.7)); await until(() => !BM.dig); say('扉の上のほうを押すと、うしろの壁ではなく扉がはずれる', await ev(() => BM.p.length === 0) && await N() === 20);
    await clear(); const o = await at(8.5, 0, 8.5); if (!touch) {
      await p.mouse.move(...o); await wait(60); const g = await ev(() => BM.gh?.visible && BM.gh.position.distanceTo(cellPos([8, 0, 8])) < .01); say('置く前に、置く物がうすく見える', g); await ev(() => { BM.sel = 'P:bed'; BM.rot = 1; tools(); }); await p.mouse.move(o[0] + 2, o[1]); await wait(150); await p.screenshot({ path: OUT + '/pc_bed.png' }); await ev(() => { BM.sel = 'c'; tools(); });
      await tap(...o); await p.mouse.move(5, 300); await wait(250); await p.mouse.click(...await at(8.5, .5, 9), { button: 'right' }); await until(() => !BM.dig && !BM.a.subarray(0, GND).some(v => v)); say('右クリックで壊せる', await N() === 0);
    } else {
      await T('touchStart', [o]); await wait(60); await p.screenshot({ path: OUT + '/phone_press.png' }); await T('touchCancel', []); await wait(300); await clear(); await T('touchStart', [o]); await wait(50); say('押しているあいだ、置く物がうすく見える', await ev(() => BM.gh?.visible && BM.gh.position.distanceTo(cellPos([8, 0, 8])) < .01)); await T('touchMove', [[o[0] + 8, o[1] + 8]]); await T('touchEnd', []); await wait(250); say('指が少しすべっても、見せた所に置く', await has(8, 0, 8) === 'c' && await N() === 1);
      const d = await ev(() => BM.dist); await T('touchStart', [[150, 330]]); await T('touchStart', [[150, 330], [250, 330]]); for (let i = 1; i < 5; i++) await T('touchMove', [[150 - i * 10, 330], [250 + i * 10, 330]]); await T('touchEnd', []); await wait(200); say('2本指で近づける。何も置かない', await ev(() => BM.dist) < d * .8 && await N() === 1);
      await T('touchStart', [[W, Y]]); for (let i = 1; i < 5; i++) await T('touchMove', [[W + i * 15, Y]]); await T('touchEnd', []); await wait(150); say('なぞると回るだけ。何も置かない', await N() === 1 && await ev(() => Math.abs(BM.yaw) > .2));
    }
    await clear(); await ev(() => { BM.yaw = Math.PI / 2; }); await wait(100); say('向きの矢印が、画面の向きに合う', await ev(() => $('brot').textContent) === '向き →');
    await clear(); await ev(() => { setView('walk'); me.position.set(BM.lot[0] + 4, 0, BM.lot[1] + 6.2); BM.yaw = 0; BM.wp = .55; }); await wait(700); await tap(...await at(8.5, 0, 8.5)); await wait(300); say('歩いて建てるときも、押した所に置ける', await has(8, 0, 8) === 'c' && await N() === 1); await p.screenshot({ path: `${OUT}/${touch ? 'phone' : 'pc'}_walk.png` });
    await tap(...await at(8.5, .99, 8.5)); await wait(250); await ev(() => undo()); say('もどせる', await N() === 1); await ev(() => closeBuild()); await wait(150); say('終えると、うすい形は残らない', await ev(() => !BM.gh && !BM.mark.parent)); await p.context().close();
  };
  await Promise.all([play('スマホ', PHONE), play('パソコン', { viewport: { width: 1100, height: 700 } })]);
  ok('エラーなし', !errs.length, errs.slice(0, 3).join(' / ')); await br.close(); srv.close(); console.log(bad ? `NG ${bad}` : '全部ok'); process.exit(bad ? 1 : 0);
})();
