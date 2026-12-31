// 丘の家が、外から透けないか。中に入ると上が消えて見えるか： cd dev && NODE_PATH=$(npm root -g) node tests/game/wall.js [絵の置き場]
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const D0 = path.join(__dirname, '../../'), OUT = process.argv[2] || '/tmp/wall'; fs.mkdirSync(OUT, { recursive: true }); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'NG  ', n, x); };
(async () => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; fs.readFile(path.join(D0, 'game', u), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': (/html/.test(u) ? 'text/html' : 'text/javascript') + '; charset=utf-8' }); r.end(b); }); }).listen(8145);
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const c = await br.newContext({ viewport: { width: 390, height: 700 } }), p = await c.newPage(), ev = (f, a) => p.evaluate(f, a); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.min.js', r => r.fulfill({ path: D0 + 'node_modules/three/build/three.min.js' })); await p.route(/fonts\.g/, r => r.abort());
  await p.addInitScript(s => { window.__notitle = true; localStorage.setItem('chika3-v1', JSON.stringify(s)); }, { ava: { type: 'human', name: 'テスト', skin: 0, hair: 'bob', hairc: 2, wear: 'tunic', c1: 0, c2: 8, c3: 1, head: 'none', neck: 'none', back: 'none', eye: 'round' }, hello: 1, tip: { all: 1, one: 1 }, eco: 1, amb: 500, rank: 0, debt: 0, pid: 'testtesttest', store: [], res: { wood: 7, stone: 3, crystal: 1, wheat: 5, shroom: 2 }, bl: {}, sky: 1, rec: { dive: 3, win: 1, best: 0 } });
  await p.goto('http://localhost:8145/index.html'); await p.waitForFunction('typeof musicTick==="function"&&!!me'); await p.waitForTimeout(300);
  await ev(() => { // 自分のテントと、頼める家を全部ならべる
    const q = housePlan('tent'); D.home = { ...newHome(), b: pack16(q.a), p: cleanProps(q.p), t: -500 }; SH.homes = Object.keys(HOUSES).slice(1).map((k, i) => { const q = housePlan(k); return { id: 'aaaaaaaaaaa' + i, by: '人' + i, hn: HOUSES[k][0], b: pack16(q.a), u: '', p: cleanProps(q.p), t: -99 + i, v: 1 }; }); toHill(); sheet('');
    window.put = (i, x, z) => { const [lx, lz] = lotAt(i); me.position.set(lx + x, 0, lz + z); me.position.y = groundAt(lx + x, lz + z, .5) ?? 0; camT.copy(me.position); goal = null; for (let n = 0; n < 25; n++) townFrame(.05, n * .05); };
    window.clean = () => [...HM.view.values()].every(q => !q.h || q.top === undefined && q.mats.every(m => !m.clippingPlanes?.length));
  });
  // 外を一周：ドアから出て、軒下を通り、裏へまわっても、どの家も透けない
  for (let i = 0; i < 12; i++) {
    const r = await ev(i => {
      const [lx, lz] = lotAt(i), v = HM.view.get(i), bad = []; let n = 0, hid = 0; const open = (x, z) => { const g = groundAt(lx + x, lz + z, .5); return g !== null && g < .6; };
      const cells = []; const name = v.h.hn;
      for (const [x, z] of [[.25, .25], [4, .25], [7.75, .25], [.25, 4], [7.75, 4], [.25, 7.75], [4, 7.75], [7.75, 7.75]]) cells.push([x, z]);
      for (let x = 1; x < 15; x++) for (const d of [1, -1]) { let z = d > 0 ? 0 : 15, y = 0; const wall = z => [1, 2, 3, 4, 5].some(k => solidAt(v, x, k, z) && (i === 0 || BDEF[v.a[cellI(x, k, z)]].k !== 'slope')); /* 入口の上の壁も、壁と数える */ while (z >= 0 && z < 16 && !wall(z)) z += d; if (z < 0 || z > 15 || z === 0 || z === 15) continue; cells.push([(x + .5) / 2, (z - d + .5) / 2]); }
      HM.inIdx = i; for (const [x, z] of cells) { if (!open(x, z)) continue; n++; me.position.set(lx + x, groundAt(lx + x, lz + z, .5), lz + z); goal = null; hillStep(.05); if (!clean()) bad.push([x, z]); cam.position.set(lx + x, me.position.y + 9, lz + z + 9); if (behind()) hid++; } return { name, n, hid, bad };
    }, i); if (['トゲ丸の城', 'きのこの家'].includes(r.name)) console.log('参考', r.name, JSON.stringify(r)); else ok(r.name + '：外は透けない', r.n > 5 && !r.bad.length, `${r.n}か所、うち家のかげ${r.hid}` + (r.bad.length ? JSON.stringify(r.bad) : ''));
  }
  const at = async (n, i, x, z) => { const r = await ev(([i, x, z]) => { put(i, x, z); return { clean: clean(), ghost: !!me.ghost, top: HM.view.get(i).top, hid: behind() }; }, [i, x, z]); await p.waitForTimeout(150); await p.screenshot({ path: `${OUT}/${n}.png` }); return r; };
  let r = await at('1_tent_back', 0, 4, 1.8); ok('テントの裏：透けず、影の形が出る', r.clean && r.ghost);
  r = await at('2_tent_in', 0, 4, 3.8); ok('テントの中：上が消える', !r.clean && r.top > 0 && !r.ghost); r = await at('3_tent_front', 0, 4, 5.8); ok('テントの前：もとに戻る', r.clean);
  r = await at('4_house_in', 2, 4, 3.5); ok('家の中：上が消える', !r.clean && !r.ghost); r = await at('5_house_side', 2, 7.1, 3.5); ok('家の横：透けない', r.clean);
  r = await at('6_open', 2, 4, 7.6); ok('何もさえぎらない所では、影の形は出ない', r.clean && !r.ghost);
  await ev(() => { PZ.z = .5; }); r = await at('7_tower_zoom', 7, 4, 2); ok('近づけても、カメラが塔の中に入らない', await ev(() => { const L = lotUnder(cam.position.x, cam.position.z); return !L || cam.position.y > topOf(L[0]); }) && r.clean); await ev(() => { PZ.z = 1; });
  for (const [n, i, x, z] of [['8_tree', 10, 4, 1.5], ['9_castle', 9, 4, 5.3]]) await at(n, i, x, z);
  await at('x', 0, 4, 1.8); ok('建てはじめると、影の形は消える', await ev(() => { openBuild(); return !me.ghost; })); await ev(() => { closeBuild(); sheet(''); put(0, 4, 1.8); }); ok('建て終わると、また出る', await ev(() => me.ghost && clean())); await ev(() => toTown()); await p.waitForTimeout(200); ok('街では出ない', await ev(() => !me.ghost));
  ok('エラーなし', !errs.length, errs.join(' / ')); await br.close(); srv.close(); console.log(bad ? `NG ${bad}` : 'ぜんぶok'); process.exit(bad ? 1 : 0);
})();
