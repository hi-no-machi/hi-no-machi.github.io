// ===== 街の北の森：曲がった小道の奥に、洞窟がある。入口にいるミナが、奥まで案内してくれる =====
const CVZ = -26, FZ0 = -7.6, FZ1 = -24.55; // 洞窟の位置、森の始まり、歩ける北の端
const fcx = z => z > -8 || z < -25 ? 0 : 2.3 * Math.sin((-8 - z) / 17 * Math.PI * 2); // 小道の中心
const fhw = z => z > -19 ? 2.35 : Math.min(4.9, 2.35 + (-19 - z) * .9); // 歩ける幅。奥で広場になる
const FR = { g: null, base: null, fly: [], k: 0 }, GD = { on: 0, z: 0, wait: 0, said: 0, call: 0 };
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function townEdge(p) { // 街のふちと、森の小道のふち
  const e = edgeOf(p.x, p.z); if (e <= 1 && p.z > FZ0) return; const c = fcx(p.z), w = fhw(p.z), d = p.x - c;
  if (p.z <= FZ0 && !NG.on && Math.abs(d) < w + .7) { p.z = Math.max(FZ1, p.z); const u = fcx(p.z); p.x = Math.max(u - w, Math.min(u + w, p.x)); return; }
  if (NG.on && p.z < FZ0 - 1.5) { p.set(0, 0, FZ0 + 1); return; } // 長い夜のあいだ、森へは入れない
  if (e > 1) { p.x /= e; p.z = CZ + (p.z - CZ) / e; }
}
function forest(A, wall, night) {
  for (const m of FR.trash || []) { m.isInstancedMesh && m.dispose(); if (m.own) m.geometry.dispose(); } FR.trash = []; FR.sg = null; const keep = (m, own) => { m.own = own; FR.trash.push(m); return m; };
  const g = FR.g = grp(), rnd = k => { const v = Math.sin(k * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); }; TS.add(g); FR.fly = []; FR.base = { bg: TS.background.getHex(), hi: themi.intensity, si: tsun.intensity, night };
  const soil = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 40), mat(0x6d9a4e)); soil.scale.set(12.5, .6, 13.5); soil.position.set(0, -.312, -19.8); soil.receiveShadow = true; g.add(keep(soil, 1)); add(g, 'cyl', 0x7d5b3e, 0, -1.31, -19.8, 12, 1.4, 13); woods(g, keep);
  // 小道
  const pd = []; for (let z = -6; z > CVZ + 1; z -= .42) pd.push([fcx(z), z, .8 + rnd(z) * .12 + (z < -21 ? (-21 - z) * .28 : 0)]); const pm = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 20), mat(0xffffff), pd.length);
  pd.forEach(([x, z, r], i) => { O.rotation.set(0, 0, 0); O.position.set(x, .004 + i * .0002, z); O.scale.set(r, .02, r); O.updateMatrix(); pm.setMatrixAt(i, O.matrix); pm.setColorAt(i, C.set(0xecd6a6).lerp(new T.Color(0x9a8a70), Math.min(1, i / pd.length * 1.25))); }); pm.receiveShadow = true; pm.frustumCulled = false; g.add(keep(pm, 1));
  // 木立。まとめて描くので、本数が多くても軽い
  const tr = []; for (let i = 0; i < 1500 && tr.length < 132; i++) { const x = (rnd(i) - .5) * 23, z = -8.6 - rnd(i + .37) * 22, s = .95 + rnd(i + .71) * .75, d = Math.abs(x - fcx(z)); if (Math.hypot(x / 11.8, (z + 19.8) / 12.8) > 1 || d < fhw(z) + .75 || z < CVZ + 2.2 && Math.abs(x) < 8.2 || z > -10.6 && Math.abs(x) < 3.4 || [1, 2, 3, 4, 5, 6, 7].some(k => Math.abs(x - fcx(z - k)) < 2) || tr.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.12)) continue; tr.push([x, z, d > 5 ? s * 1.25 : s, i]); }
  const N = tr.length, im = (geo, c) => { const m = new T.InstancedMesh(geo, mat(0xffffff), N); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(keep(m)); return (i, x, y, z, sx, sy, col) => { O.rotation.set(0, i * 1.3, 0); O.position.set(x, y, z); O.scale.set(sx, sy, sx); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, C.set(col).multiplyScalar(.9 + rnd(i) * .2)); }; };
  const a = im(G.cyl), b = im(G.cone), c = im(G.cone), d = im(G.cone); tr.forEach(([x, z, s], i) => { const deep = smooth(-9, -22, z), L = new T.Color(0x5f9a50).lerp(new T.Color(0x2f5f55), deep).getHex(), M = new T.Color(0x74ac58).lerp(new T.Color(0x3b7264), deep).getHex(); a(i, x, .5 * s, z, .15 * s, 1.1 * s, 0x6b4a34); b(i, x, 1.25 * s, z, .98 * s, 1.25 * s, L); c(i, x, 1.95 * s, z, .76 * s, 1.1 * s, L); d(i, x, 2.6 * s, z, .5 * s, .95 * s, M); });
  // 森の入口：木の門と、名札
  for (const k of [-1, 1]) { add(g, 'cyl', 0x6b4a34, k * 1.9, 1.35, -8.9, .24, 2.7, .24, 0, 0, k * .08); add(g, 'cyl', 0x6b4a34, k * 1.0, 2.75, -8.9, .15, 1.9, .15, 0, 0, k * 1.25); for (const [x, y, r] of [[2.1, 2.6, .62], [1.5, 3.05, .55], [.75, 3.2, .48], [2.5, 1.9, .42]]) add(g, 'ball', k > 0 ? 0x5f9a50 : 0x6aa656, k * x, y, -8.95 + (x % .4), r, r * .8, r * .9); wall(k * 1.95, -8.9, .28); }
  const lamp = (x, z, c0, dim) => { add(g, 'cyl', 0x5a4030, x, .8, z, .055, 1.6, .055); add(g, 'cyl', 0x5a4030, x + .14, 1.56, z, .035, .36, .035, 0, 0, Math.PI / 2); add(g, 'ball', glow(c0), x + .26, 1.32, z, .11, .14, .11); add(g, 'cone', 0x3a2c28, x + .26, 1.5, z, .15, .12, .15); halo(g, c0, x + .26, 1.32, z, (night ? 3 : 1.9) * dim); };
  add(g, 'ball', glow(0xffc45a), 0, 2.45, -8.75, .14, .18, .14); add(g, 'cone', 0x3a2c28, 0, 2.67, -8.75, .19, .14, .19); halo(g, 0xffb040, 0, 2.45, -8.7, night ? 4 : 2.6);
  lamp(fcx(-12.4) - 1.75, -12.4, 0xffb850, .95); lamp(fcx(-16.4) - 1.7, -16.4, 0xf0a050, .7); // 奥へ行くほど、灯は弱くなる
  // 光るきのこ、倒木、苔むした石
  for (let i = 0; i < 20; i++) { const z = -11 - i * .68, k = i % 2 ? 1 : -1, x = fcx(z) + k * (fhw(z) + .1 + rnd(i + 9) * .45), s = .7 + rnd(i + 4) * .7 + smooth(-12, -23, z) * .5, c0 = i % 5 === 4 ? 0xff8ad0 : 0x5ff0dc; add(g, 'cyl', 0xf0ead8, x, .13 * s, z, .045 * s, .26 * s, .045 * s); add(g, 'ball', glow(c0), x, .28 * s, z, .16 * s, .1 * s, .16 * s); if (i % 3 === 0) halo(g, c0, x, .3 * s, z, 1.2 * s); }
  { const x = fcx(-14.6) + 2.9; add(g, 'cyl', 0x7a5a40, x, .28, -14.4, .28, 2.4, .28, Math.PI / 2, 0, .5); add(g, 'cyl', 0xd8b88a, x + .55, .28, -13.36, .23, .06, .23, Math.PI / 2, 0, .5); add(g, 'ball', 0x7fae4e, x - .1, .5, -14.6, .3, .12, .5); }
  for (const [x, z, s] of [[-3.7, -22.4, 1], [3.8, -22.2, 1.15], [-4.4, -20.6, .75], [4.3, -20.4, .7]]) { add(g, 'box', 0x8a8a80, x, .75 * s, z, .55 * s, 1.5 * s, .34 * s, 0, x * .12, x * .015); add(g, 'ball', 0x7aa04c, x, 1.5 * s, z, .32 * s, .12 * s, .24 * s); add(g, 'tor', glow(0x5fffd8), x, .95 * s, z + .19 * s, .13 * s, .13 * s, .1 * s); halo(g, 0x5fffd8, x, .95 * s, z + .3, .8 * s); wall(x, z, .36 * s); }
  // 洞窟
  const q = FR.cave = grp(); q.position.set(0, 0, CVZ); q.scale.setScalar(1.3); g.add(q);
  for (let i = 0; i < 26; i++) { const t = i / 25, x = -5.4 + t * 10.8, up = Math.sin(t * Math.PI), gap = Math.abs(x) < 1, ht = gap ? 1 : 1.3 + up * 2.2 + (i % 3) * .3, z = -up * .5 - (i % 2) * .22; add(q, 'hex', i % 3 ? 0x7f8078 : 0x92938a, x, gap ? 2.75 : ht / 2, z, .5 + (i % 3) * .06, ht, .62, 0, (i % 2) * .5); if (!gap) add(q, 'hex', i % 2 ? 0x6f7068 : 0x888a80, x + (i % 2 - .5) * .3, ht * .28, .6 - up * .3, .36, ht * .56, .4, 0, i % 3); if (i % 3 === 0) add(q, 'ball', 0x5f8f4a, x, gap ? 3.3 : ht + .05, z, .46, .13, .52); }
  add(q, 'box', glow(0x080b18), 0, 1.05, 0, 1.9, 2.1, .3); halo(q, 0x46f0e0, 0, .9, .45, night ? 3.8 : 3); for (const k of [-1, 1]) { add(q, 'box', 0x5f5f66, k * 1.02, 1.05, .5, .3, 2.2, .3); add(q, 'tor', glow(0x5fffd8), k * 1.02, 1.5, .67, .09, .09, .08); for (let i = 0; i < 3; i++) add(q, 'cyl', 0x5a4636, k * (1.15 + i * .5), 2.1 - i * .5, .5, .07, 1.3, .07, 0, 0, k * (.5 + i * .25)); } add(q, 'box', 0x6c6c74, 0, 2.2, .5, 2.6, .28, .34); for (let i = 0; i < 6; i++) add(q, 'cyl', 0x4f7f42, -1 + i * .4, 1.95 - (i % 3) * .1, .7, .018, .4 + (i % 3) * .2, .018); for (let i = 0; i < 2; i++) add(q, 'box', i ? 0x8a8a84 : 0x9c9c94, 0, .05 + i * .07, 1.0 - i * .28, 2.3 - i * .3, .1, .34);
  // 動かない物は、まとめて1つの形にする。森は遠くからも見えるので、描く回数をへらす
  const one = (from, to) => { const f = grp(); f.body = grp(); f.add(f.body); f.legs = []; for (const o of [...from.children]) if (o.isMesh && !o.isInstancedMesh && !FR.trash.includes(o)) f.body.add(o); for (const o of [...bake(f).body.children]) to.add(keep(o, 1)); }; one(g, g); one(q, q); farRock(g, keep);
  for (let i = 0; i < 9; i++) { const m = new T.Mesh(G.ball, glow(i % 3 ? 0xd8ff8a : 0x8afff0)); m.scale.setScalar(.035); g.add(m); FR.fly.push([m, rnd(i) * 9, -11 - i * 1.5]); }
  sign('洞窟への森', 0, 4.15, -8.8);
  // 広場の道しるべ
  { const s = grp(); s.position.set(-1.35, 0, -3.5); TS.add(s); wall(-1.35, -3.5, .22); add(s, 'cyl', 0x7a4f32, 0, .75, 0, .07, 1.5, .07); add(s, 'box', 0xc08a52, .1, 1.28, .06, .95, .26, .07, 0, .5); add(s, 'box', 0xa9743f, -.1, .92, .06, .85, .24, .07, 0, -.35); sign('↑ 洞窟への森', -1.35, 1.95, -3.5).scale.multiplyScalar(.82); }
}
function forestStep(dt, t) { // 奥へ進むほど、空が木に隠れて暗くなる
  if (!FR.g || HM.on || NG.on || HM.dark) return; const p = me.position; FR.sg = FR.sg || TS.children.filter(o => o.sgn && o.position.z < -8); for (const o of FR.sg) o.visible = Math.hypot(o.position.x - p.x, o.position.z - p.z) < 11; // 森の名札は、近くだけ。遠くの洞窟にかぶらないように
  const k = smooth(-8, -19, p.z); if (Math.abs(k - FR.k) > .002 || FR.k && !k) { FR.k = k; const c = blend(FR.base.bg, FR.base.night ? 0x0c1a2a : 0x2f5a5c, k * .92); TS.background.set(c); TS.fog.color.set(c); themi.intensity = FR.base.hi * (1 - k * .42); tsun.intensity = FR.base.si * (1 - k * .75); }
  if (k) { TS.fog.near *= 1 - k * .25; TS.fog.far *= 1 - k * .3; } if (!calm && p.z < 2) for (const [m, s, z] of FR.fly) m.position.set(fcx(z) + Math.sin(t * .5 + s) * 2.4, .9 + Math.sin(t * .9 + s * 2) * .45, z + Math.cos(t * .4 + s) * 1.2);
}
const forestOff = () => { if (FR.base && FR.k) { TS.background.set(FR.base.bg); TS.fog.color.set(FR.base.bg); themi.intensity = FR.base.hi; tsun.intensity = FR.base.si; FR.k = 0; } GD.on = 0; };
// ----- ミナの案内 -----
const newbie = () => !D.rec.dive;
function minaView() {
  const f = FOLK.mina, m = folk.find(g => g.who === 'mina'), n = newbie(), i = ((m.say ?? -1) + 1) % f.say.length; if (!n) m.say = i;
  sheet(`${head('冒険者のミナ')}${n ? '<p>「はじめて見る顔だね。この森の奥に、洞窟があるの。昔の街の人が、大事な物をたくさん忘れてきた場所」</p><p>「のぞくだけでも、いいんだよ。もし倒れても、街まで運んであげるから。入口まで、一緒に行く？」</p>' : `<p>「${f.say[i]}」</p>`}<button class="big" data-guide="1">洞窟まで案内してもらう</button><button data-close>${n ? '今はやめておく' : 'またね'}</button>`);
}
$('sheet').addEventListener('click', e => { if (!e.target.closest('[data-guide]')) return; sheet(''); const m = folk.find(g => g.who === 'mina'); if (!m || NG.on) return; Object.assign(GD, { on: 1, x: m.position.x, z: m.position.z, wait: 0, said: 0, end: 0 }); beep(520, .08); say('ミナ「ついておいで」', 'good'); });
function minaStep(g, dt, step) { // true を返したら、ふだんの動きはしない
  if (g.mark) { g.mark.visible = newbie() && !GD.on && !NG.on; g.mark.position.set(g.position.x, 2.45 + (calm ? 0 : Math.abs(Math.sin(performance.now() / 260)) * .14), g.position.z); }
  const p = me.position; if (!GD.on) { if (newbie() && D.hello && !GD.call && $('sheet').hidden && Math.hypot(p.x - g.position.x, p.z - g.position.z) < 5.5) { GD.call = 1; beep(620, .07); say('ミナ「ねえ、そこの人。ちょっとこっちへ」'); } return false; }
  if (Math.hypot(g.position.x - GD.x, g.position.z - GD.z) > .6) g.position.set(GD.x, 0, GD.z); // 街を作り直したあとも、続きから
  const dm = Math.hypot(p.x - GD.x, p.z - GD.z); let on = false; const face = () => { g.ang = Math.atan2(p.x - GD.x, p.z - GD.z); };
  if (GD.on === 1) { const nz = Math.max(-23.2, GD.z - .9), nx = fcx(nz) + (nz < -22 ? 1.5 : .55);
    if (GD.z < -22.95) { GD.on = 2; GD.end = 0; } else if (dm < 4.4 || p.z < GD.z - .5) { on = true; GD.wait = 0; const dx = nx - GD.x, dz = nz - GD.z, d = Math.hypot(dx, dz) || 1, v = (me.run ? 6.6 : 4.1) * dt * (dm > 3 && p.z > GD.z ? .6 : 1); GD.x += dx / d * v; GD.z += dz / d * v; g.ang = Math.atan2(dx, dz); g.run = me.run; }
    else { face(); if ((GD.wait += dt) > 5) { GD.wait = 0; if (dm > 13) { GD.on = 3; say('ミナ「また今度ね。いつでも、声をかけて」'); } else say('ミナ「こっち、こっち」'); } }
    const L = [[-12, '「このあたりから、街の灯が届かなくなるの」'], [-17.5, '「光るきのこが、道しるべ。奥に行くほど、よく光るんだ」']]; while (GD.said < 2 && GD.z < L[GD.said][0]) say(`ミナ${L[GD.said++][1]}`);
  } else if (GD.on === 2) { face(); if (!GD.end && dm < 4) { GD.end = 1; beep(660, .1); say(newbie() ? 'ミナ「着いた。ここが入口。地下1階で引き返しても、立派な冒険だよ」' : 'ミナ「着いた。気をつけて、いってらっしゃい」', 'good'); } if (dm > 9) GD.on = 3; }
  else { const f = FOLK.mina, tx = GD.z < -8 ? fcx(GD.z + .9) : f.x, tz = GD.z < -8 ? GD.z + .9 : f.z, dx = tx - GD.x, dz = tz - GD.z, d = Math.hypot(dx, dz); if (d < .15) { GD.on = 0; g.to.copy(g.position); } else { on = true; GD.x += dx / d * 3.4 * dt; GD.z += dz / d * 3.4 * dt; g.ang = Math.atan2(dx, dz); g.run = false; } }
  g.position.set(GD.x, 0, GD.z); step(g, on); g.tag.position.set(GD.x, 1.85, GD.z); g.tag.visible = dm < 6; return true;
}
