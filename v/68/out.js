// ===== 街の外れ：池、風車、花畑、大きな木、たき火と、日に2度の落とし物。街を見渡すピンチ操作 =====
const OUT = { blades: null, till: null, drops: [], key: '', t: 0 };
function outskirts(A, wall, house, night) {
  strollPut(A, wall, night); // 小川と橋、見晴らし台、木かげの庭（stroll.js）
  const win = night ? 0xffd98a : 0xffeeb8;
  // 池と桟橋
  A('cyl', 0xd9c79a, -23.5, .01, 9, 2.9, .04, 2.3); OUT.pond = A('cyl', glow(night ? 0x2f6f9c : 0x6cc6e4), -23.5, .03, 9, 2.6, .04, 2); for (const [x, z, r] of [[-24.7, 9, 1.35], [-22.3, 9, 1.2], [-23.5, 9, 1.75], [-23.5, 10, .9]]) wall(x, z, r);
  for (let i = 0; i < 5; i++) A('box', i % 2 ? 0xa9743f : 0xb98450, -20.9 - i * .3, .2, 8.6, .28, .07, .8); for (const x of [-20.9, -22]) for (const k of [-1, 1]) A('cyl', 0x7a4f32, x, .18, 8.6 + k * .38, .05, .42, .05);
  for (const [x, z, r] of [[-24.6, 8.3, .26], [-24.1, 9.9, .3], [-23.2, 8, .22]]) { A('cyl', 0x5f9a5a, x, .06, z, r, .02, r); A('ball', 0xffc4d6, x + .05, .12, z, .08, .07, .08); }
  for (let i = 0; i < 9; i++) { const a = 2.2 + i * .27, x = -23.5 + Math.cos(a) * 2.7, z = 9 + Math.sin(a) * 2.05; A('cyl', 0x6f9a4a, x, .35, z, .025, .7, .025, 0, 0, (i % 3 - 1) * .12); A('cap', 0x8a5a34, x, .74, z, .045, .07, .045); }
  { const x = -22.12, z = 8.18; A('cyl', 0x7a4f32, x, .6, z, .045, 1.2, .045); A('box', 0x7a4f32, x - .14, 1.18, z, .36, .05, .05); A('cone', 0x4a3a3a, x - .28, 1.1, z, .15, .1, .15); A('box', glow(night ? 0xffd98a : 0xffeeb8), x - .28, .95, z, .16, .2, .16); if (night) halo(TS, 0xffb860, x - .28, .95, z, 2.2); } // 桟橋の灯
  sign('池', -23.5, 1.6, 9); fishPut(A, wall, night); gaPut(A, wall); // 釣り堀（fish.js）と、力仕事の場所（gather.js）
  // 風車
  { const g = grp(); g.position.set(25.2, 0, 1.4); TS.add(g); wall(25.2, 1.4, 1.15); add(g, 'cyl', 0x9a8d7a, 0, .15, 0, 1.05, .3, 1.05); for (const [y, r, c] of [[.9, .88, 0xfff0d8], [1.9, .76, 0xf4e3c8], [2.8, .64, 0xfff0d8]]) add(g, 'cyl', c, 0, y, 0, r, 1.1, r); add(g, 'cone', 0xd9603f, 0, 3.75, 0, .86, .95, .86); add(g, 'box', 0x6b4027, 0, .75, .86, .5, .95, .1); add(g, 'box', glow(win), 0, 2.05, .74, .34, .36, .06); if (night) halo(g, 0xffb860, 0, 2.05, .9, 1.6);
    const b = OUT.blades = grp(); b.position.set(0, 2.95, .92); g.add(b); add(b, 'ball', 0x7a4f32, 0, 0, 0, .14); for (let i = 0; i < 4; i++) { const w = grp(); w.rotation.z = i * Math.PI / 2; b.add(w); add(w, 'box', 0x7a4f32, 0, .85, 0, .07, 1.7, .05); add(w, 'box', 0xfff6e6, .2, 1, .02, .36, 1.25, .03); } sign('風車', 25.2, 5, 1.4); }
  // 花畑
  const fl = [0xf5806a, 0xffd86b, 0xffffff, 0xc79af0, 0xf7a8c4], im = new T.InstancedMesh(G.ball, mat(0xffffff), 170), st = new T.InstancedMesh(G.cyl, mat(0x6f9a4a), 170); let n = 0;
  for (let r = 0; r < 5; r++) for (let i = 0; i < 17; i++) for (let k = 0; k < 2; k++) { const x = 24.1 + i * .22 + k * .1, z = 8 + r * .75 + k * .17, h = .24 + ((i * 7 + r * 3 + k) % 5) * .035; O.rotation.set(0, 0, 0); O.position.set(x, h, z); O.scale.set(.085, .07, .085); O.updateMatrix(); im.setMatrixAt(n, O.matrix); im.setColorAt(n, C.set(fl[r])); O.position.y = h / 2; O.scale.set(.012, h, .012); O.updateMatrix(); st.setMatrixAt(n++, O.matrix); }
  im.frustumCulled = st.frustumCulled = false; TS.add(im, st); sign('花畑', 26, 1.5, 9.4);
  // 大きな木と、まわりのベンチ
  { const g = grp(); g.position.set(17, 0, 20.2); TS.add(g); wall(17, 20.2, .95); add(g, 'cyl', 0x7f5636, 0, 1.1, 0, .42, 2.4, .42); for (const [x, y, z, r, c] of [[0, 3.1, 0, 1.6, 0x79aa4a], [-1, 2.7, .3, 1.05, 0x8dbd58], [1.05, 2.8, .2, 1.1, 0x86b551], [.2, 3.9, .1, 1.05, 0x9acb64], [-.2, 2.8, .9, .9, 0x94c45e]]) add(g, 'ball', c, x, y, z, r, r * .85, r); for (let i = 0; i < 10; i++) add(g, 'ball', 0xf0643c, Math.cos(i * 2.4) * 1.35, 2.5 + (i % 4) * .4, .5 + Math.sin(i * 1.7) * .9, .09); for (let i = 0; i < 8; i++) { const a = i * .785; add(g, 'box', i % 2 ? 0xa9743f : 0xb98450, Math.cos(a) * .85, .32, Math.sin(a) * .85, .3, .08, .68, 0, -a); } sign('大きな木', 17, 5.2, 20.2); }
  // たき火
  { const x = -24.2, z = 2.4; wall(x, z, .45); for (let i = 0; i < 8; i++) A('rock', i % 2 ? 0xb0a896 : 0x9c9484, x + Math.cos(i * .785) * .45, .08, z + Math.sin(i * .785) * .45, .14, .12, .14, 0, i); for (const r of [.4, 1.9, 3.1]) A('cyl', 0x6b4028, x, .16, z, .06, .7, .06, Math.PI / 2 - .25, r); fire(TS, x, .1, z, .8, 1.05); halo(TS, 0xff9a4a, x, .5, z, night ? 4 : 1.8); if (night) { const l = new T.PointLight(0xffa04a, 6, 7, 1.4); l.position.set(x, 1, z); TS.add(l); } for (const a of [.6, 2.6, 4.4]) { const u = x + Math.cos(a) * 1.5, w = z + Math.sin(a) * 1.3; A('cyl', 0x9a6a3e, u, .2, w, .2, 1.1, .2, Math.PI / 2, 0, a); wall(u, w, .4); } sign('たき火', x, 1.9, z); }
  // 南の通りの家
  /* 西がわの2軒は、家具屋と灯りの道具屋（wares.js） */ house(6, 19.4, -.15, 0xf7ecd6, 0x4f6fa0, .95);
  // 丘への門
  for (const k of [-1, 1]) { A('box', 0x7a4f32, k * 1.25, 1, 28.6, .2, 2, .2); A('ball', glow(0xffd98a), k * 1.25, 2.12, 28.6, .15); wall(k * 1.25, 28.6, .15); } A('box', 0xa9743f, 0, 1.85, 28.6, 2.8, .18, .22);
  // 現場への看板
  for (const k of [-1, 1]) A('box', 0x7a4f32, 4.6 + k * .55, .7, 26.6, .1, 1.4, .1); A('box', 0xffcf5c, 4.6, 1.05, 26.6, 1.35, .62, .08); for (let i = 0; i < 4; i++) A('box', 0x3a2a26, 4.15 + i * .3, 1.05, 26.65, .1, .6, .02, 0, 0, .5); wall(4.6, 26.6, .5);
  // よろず屋に売り上げがあるときの目印
  { const g = OUT.till = grp(); g.position.set(3.25, 2.1, 11.5); TS.add(g); add(g, 'rock', glow(0xffb23c), 0, 0, 0, .2, .26, .2); halo(g, 0xffb040, 0, 0, 0, 1.6); g.visible = false; }
}

// ----- 落とし物：朝と昼すぎに、街の外れへ新しく落ちる。拾うのは自分の分だけなので、取り合いにならない -----
const DROPS = [[-15.3, 2.7], [-19, 1.5], [-25.4, 5.8], [-26.6, 9.7], [-19.1, 8.2], [-18.1, 15.1], [-26.3, 18.2], [-21, 19.1], [-15.5, 21.6], [-14.1, 15.9], [-8.7, 24.3], [-2.7, 23.1], [-3, 17.8], [2.8, 23.6], [9.3, 19.6], [10.2, 22.8], [18.1, 24.2], [18.4, 19.5], [12.3, 15.7], [20.7, 16.8], [25.2, 15.3], [19.8, 11.9], [26.6, 8], [21.4, 6.2], [19.9, 0], [26.1, 4.6], [16, -0.4], [12, -2.2]];
const DTAB = [['wood', 4], ['stone', 4], ['wheat', 4], ['shroom', 3], ['yakuso', 3], ['stick', 1], ['maru', 1], ['crystal', 1]], DROPN = 8, dropKey = () => today() + (new Date().getHours() < 13 ? 'a' : 'b');
function dropsNow() { const f = dayR(dropKey()), pool = DROPS.map((_, i) => i), tot = DTAB.reduce((a, [, w]) => a + w, 0); return Array.from({ length: DROPN }, () => { const i = pool.splice(f(pool.length), 1)[0]; let v = f(tot), k = DTAB[0][0]; for (const [q, w] of DTAB) { if (v < w) { k = q; break; } v -= w; } return { x: DROPS[i][0], z: DROPS[i][1], k }; }); }
const dropGot = () => D.pick?.d === dropKey() && Array.isArray(D.pick.g) ? D.pick.g : [];
function dropMesh(k) { if (k === 'wheat') { const g = grp(); for (let i = -2; i < 3; i++) { add(g, 'cyl', 0xf0c050, i * .05, .22, 0, .014, .44, .014, 0, 0, -i * .16); add(g, 'ball', 0xf0c050, i * .09, .46, 0, .04, .1, .04, 0, 0, -i * .2); } add(g, 'tor', 0xb5743a, 0, .2, 0, .08, .08, .12, Math.PI / 2); return g; } return itemMesh(k === 'shroom' ? 'kinoko' : k); }
function dropsPut() { OUT.key = dropKey(); const got = dropGot(); OUT.drops = dropsNow().map((d, i) => { if (got.includes(i)) return null; const g = grp(); g.position.set(d.x, 0, d.z); const m = dropMesh(d.k); m.scale.setScalar(1.15); g.add(m); halo(g, 0xffe9a0, 0, .62, 0, 1.15); TS.add(g); return { ...d, g, i }; }); }
function outStep(dt, t) {
  fishStep(dt, t); gaStep(dt); if (HM.on || !OUT.blades) return; if (!calm) OUT.blades.rotation.z -= dt * .5; OUT.till.visible = D.till > 0; OUT.till.position.y = 2.1 + (calm ? 0 : Math.sin(t * 2.4) * .08); OUT.till.rotation.y = t;
  if (OUT.key !== dropKey()) { for (const d of OUT.drops) if (d) TS.remove(d.g); dropsPut(); } if (NG.on) return; const p = me.position;
  for (const d of OUT.drops) if (d && Math.hypot(d.x - p.x, d.z - p.z) < .75) { const g = [...dropGot(), d.i]; D.pick = { d: dropKey(), g }; gain(d.k, 1); save(); TS.remove(d.g); OUT.drops[d.i] = null; puff(d.x, d.z, 0xffe9a0, 8, .4); SFX.get(); townHud(); const n = DROPN - g.length; say('', 'good', [nameOf(d.k), 1], n > 0 ? `（あと${n}つ、街のどこかに）` : ''); if (n <= 0) say('落とし物を全部見つけた！ また半日すると落ちている', 'good'); }
}

// ----- 2本の指で、近づける・遠ざける。スティックで歩いている最中の、もう1本の指は数えない -----
const PZ = { z: Math.min(1.9, Math.max(.5, +D.zoom || 1)), on: false, d: 1, z0: 1, p: new Map() };
{
  const gap = () => { const [a, b] = [...PZ.p.values()]; return Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])); }, set = z => { PZ.z = Math.min(1.9, Math.max(.5, z)); }, free1 = () => !S && !MK.on && !BM.on && !DU.on && $('sheet').hidden;
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !free1() || !e.target.closest?.('#view,#stick')) return; if (PZ.on) { e.stopPropagation(); return; }
    if (PZ.p.size === 1 && STK.on && Math.hypot(STK.x, STK.y) > .35 && performance.now() - STK.t > 250) return; if (e.isPrimary) PZ.p.clear();
    PZ.p.set(e.pointerId, [e.clientX, e.clientY]); if (PZ.p.size === 2) { PZ.on = true; PZ.d = gap(); PZ.z0 = PZ.z; STK.end(); goal = null; e.stopPropagation(); e.preventDefault(); }
  }, true);
  addEventListener('pointermove', e => { const q = PZ.p.get(e.pointerId); if (!q) return; q[0] = e.clientX; q[1] = e.clientY; if (PZ.on) { set(PZ.z0 * PZ.d / gap()); e.stopPropagation(); } }, true);
  const up = e => { if (!PZ.p.delete(e.pointerId) || !PZ.on) return; PZ.on = false; PZ.p.clear(); D.zoom = +PZ.z.toFixed(2); save(); }; addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  let w = 0; $('view').addEventListener('wheel', e => { if (!free1()) return; e.preventDefault(); set(PZ.z * (1 + Math.sign(e.deltaY) * .08)); clearTimeout(w); w = setTimeout(() => { D.zoom = +PZ.z.toFixed(2); save(); }, 400); }, { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());
}
