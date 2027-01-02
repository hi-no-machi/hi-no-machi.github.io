// ===== 灯を待つ大主：洞窟の地下30階（ルールは core.js の hall と lordTurn）。姿、火皿、映像（出会い、ひざをつく、外へ帰る）、21〜30階の景色 =====
// D.nu：大主に会ったことがある　D.nuw：灯を分けた回数　S.nm：この冒険で、出会いの映像を見た
const LD = { c: null, h: 8, z: 6, y: .2, m: null, pose: null, on: 0, mk: null, sink: 0 };
const NUSHI = '灯を待つ大主', lordM = () => F()?.mobs.find(m => m.k === 'nushi');
{
  KIND3.stone += ' nushi'; FTIP.nushi = '洞窟のいちばん底で、灯の帰りを待っていた、いちばん古いもの。床が光ったら、次の番に大きな技がくる。1歩はなれよう。火皿の灯が減るほど強くなるので、そばへ行って、ともしなおそう。たたかいで倒すのではなく、灯を分けると、また眠る。';
  PALT.nushi = '眠ると、寝息が風になって、洞窟の外までとどく。';
}

// ----- 姿：山のような、石と土の体。胸に、灯を抱いていた丸い穴がある -----
const LROCK = (() => { const c = {}; return (k, n, a) => c[k] ||= (() => { const g = new T.IcosahedronGeometry(1, n), p = g.attributes.position, col = [], A = new T.Vector3(), B = new T.Vector3(), q = new T.Vector3(), rn = (x, y, z) => { const v = Math.sin(x * 12.9 + y * 78.2 + z * 37.7 + k.length * 5) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); const r = [q.x, q.y, q.z].map(v => Math.round(v * 50) / 50), s = 1 + (rn(...r) - .5) * a; p.setXYZ(i, q.x * s, q.y * s, q.z * s); }
  for (let i = 0; i < p.count; i += 3) { q.fromBufferAttribute(p, i); A.fromBufferAttribute(p, i + 1).sub(q); B.fromBufferAttribute(p, i + 2).sub(q); const up = A.cross(B).normalize().y, v = .84 + rn(i, 2, 7) * .28, t = up > .62 ? [.47, .6, .33] : up > .3 ? [.66, .6, .5] : up < -.3 ? [.33, .29, .31] : [.56, .51, .47]; for (let j = 0; j < 3; j++) col.push(t[0] * v, t[1] * v, t[2] * v); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; })(); })();
function lordMesh(g) {
  const b = g.body, M = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), P = g.lord = { up: 0, kn: 0, lit: 0, hand: 0, b: 0 }, rock = (p, k, n, a, x, y, z, sx, sy, sz, ry = 0, rz = 0) => { const o = new T.Mesh(LROCK(k, n, a), M); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(0, ry, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  g.big = 1; const t = P.t = grp(); b.add(t); // t：腰から上。眠ると、しずむ
  rock(b, 'foot', 2, .3, 0, .28, .1, 1.62, .55, 1.3); for (const k of [-1, 1]) rock(b, 'knee', 1, .3, k * .85, .35, .85, .58, .48, .62, k);
  rock(t, 'trunk', 2, .24, 0, 1.25, 0, 1.38, 1.3, 1.02); rock(t, 'back', 1, .3, 0, 2, -.45, 1.2, .9, .8, .6); for (const k of [-1, 1]) rock(t, 'shoul', 1, .28, k * 1.15, 1.95, -.05, .66, .6, .66, k * 2);
  // 胸の穴。まわりを、すり減った石がかこむ
  P.hole = add(t, 'ball', glow(0x120c18), 0, 1.3, .84, .46, .46, .3); for (let i = 0; i < 9; i++) { const a = i * .698 + .2; rock(t, 'ring', 0, .2, Math.cos(a) * .53, 1.3 + Math.sin(a) * .53, 1.03 - Math.abs(Math.cos(a)) * .12, .24, .19, .17, i, a); }
  P.ember = add(t, 'ball', glow(0x5a3040), 0, 1.24, 1.02, .09); P.fire = fire(t, 0, .96, 1.34, .7, .95, { e: 0 }); halo(P.fire, 0xffb050, 0, .35, 0, 2.8); P.fire.visible = false;
  const h = P.h = grp(); h.position.set(0, 2.45, .3); t.add(h); rock(h, 'head', 1, .2, 0, .2, .1, .66, .56, .58, .4); rock(h, 'brow', 0, .2, 0, .4, .48, .58, .15, .24); rock(h, 'nose', 0, .16, 0, .1, .66, .15, .2, .16); rock(h, 'jaw', 1, .2, 0, -.14, .36, .5, .2, .36, 1);
  P.eye = []; for (const k of [-1, 1]) { const e = add(h, 'ball', new T.MeshBasicMaterial({ color: 0xffb43c }), k * .27, .2, .63, .115, .1, .06), q = add(h, 'ball', glow(0x3a1c10), k * .26, .2, .68, .058, .07, .025); P.eye.push(e, q); for (let i = 0; i < 3; i++) limb(h, 0x7d8a5a, [k * (.1 + i * .13), -.2, .55 - i * .07], [k * (.11 + i * .14), -.52 + i * .07, .58 - i * .06], .035); } // ひげのような苔
  // 背中の上の、小さな木と、消えた灯ろう
  limb(t, 0x6b4a2a, [-.75, 2.5, -.35], [-.85, 3.05, -.4], .06); for (const [x, y, z, s] of [[-.85, 3.2, -.4, .3], [-1.08, 3.02, -.3, .2], [-.62, 3.05, -.5, .22]]) add(t, 'ball', 0x7a9a52, x, y, z, s, s * .8, s);
  const ln = grp(); ln.position.set(.95, 2.42, -.25); ln.rotation.z = -.16; t.add(ln); add(ln, 'cyl', 0x8c8694, 0, .14, 0, .07, .3, .07); add(ln, 'box', 0x8c8694, 0, .36, 0, .24, .2, .24); add(ln, 'box', glow(0x2a2230), 0, .36, .125, .12, .11, .01); add(ln, 'cone', 0x7c7684, 0, .54, 0, .25, .2, .25, 0, .785); P.ln = add(ln, 'box', glow(0xffd070), 0, .36, .13, .12, .11, .01); P.ln.visible = false;
  g.arms = [-1, 1].map(k => { const a = grp(); a.position.set(k * 1.3, 1.95, .1); t.add(a); rock(a, 'arm1', 1, .3, k * .16, -.5, .12, .36, .56, .38, k); rock(a, 'arm2', 1, .3, k * .1, -1.12, .5, .4, .5, .46, k * 2); const f = grp(); f.position.set(k * .02, -1.45, .9); a.add(f); rock(f, 'palm', 1, .2, 0, 0, 0, .42, .24, .42); for (let i = 0; i < 4; i++) rock(f, 'fing', 0, .2, (i - 1.5) * .2, -.02, .46 - Math.abs(i - 1.5) * .05, .11, .11, .25); rock(f, 'fing', 0, .2, -k * .42, .02, .12, .2, .11, .12); return a; });
  lordPose(g, 1, 0, 0, 0, 0); return g;
}
function lordPose(g, up, kn, br, hand, t) { // up：0 眠っている 1 起きている　kn：ひざをつく　hand：灯へ、手をのばす
  const P = g.lord, L = g.lunge ? Math.sin(g.lunge * Math.PI) : 0, hi = LD.up || 0; P.t.position.y = -.62 * (1 - up) - .5 * kn + br * .03; P.t.rotation.x = .26 * (1 - up) + .1 * kn + L * .12 - hi * .1; P.h.rotation.x = .42 * (1 - up) + .12 * kn - hi * .18; P.h.position.y = 2.45 - .12 * (1 - up) + br * .02;
  g.arms.forEach((a, i) => { const one = hi && (LD.ring || i); a.rotation.x = -.12 * (1 - up) - .38 * kn - L * .9 * (i ? 1 : .3) - (one ? hi * 2.3 : 0) - (i ? hand * 1.15 : 0) + Math.sin(t * 1.1 + i * 2) * .03 * up; a.rotation.z = (i ? 1 : -1) * ((1 - up) * -.18 + hi * .12) + (i ? -hand * .22 : 0); a.position.y = 1.95 - br * .01; });
  const o = Math.max(.08, up * (1 - kn * .55)); P.eye.forEach((e, i) => { e.scale.y = (i % 2 ? .07 : .09) * o; });
}
function lordFrame(g, b, dt, t) { // view.js の move から、毎回よばれる
  const P = g.lord, m = LD.m, Q = LD.pose || {}, to = (k, v, s) => { P[k] += (v - P[k]) * Math.min(1, dt * s); }; if (g.ang != null) g.ang = Math.max(-.5, Math.min(.5, g.ang));
  to('up', Q.up ?? (m && (!m.nap || S?.nm) ? 1 : 0), 1.6); to('kn', Q.kn ?? (m?.kn ? 1 : 0), 1.8); to('hand', Q.hand || 0, 2); LD.up = (LD.up || 0) + ((m && !m.kn && LD.mark ? 1 : 0) - (LD.up || 0)) * Math.min(1, dt * 6);
  const br = Math.sin(t * (P.up < .5 || P.kn > .5 ? .9 : 1.5)), k = 1 + (calm ? 0 : br * .012); b.position.y = 0; b.rotation.set(0, 0, 0); b.scale.set(k, k, k); if (g.flash) b.position.x += Math.sin(t * 60) * .03 * g.flash; lordPose(g, P.up, P.kn, br, P.hand, t);
  const lit = !!Q.lit; P.fire.visible = P.ln.visible = lit; P.ember.visible = !lit; P.hole.material.color.set(lit ? 0x8a4420 : 0x120c18); if (LD.mk?.count) LD.mk.material.opacity = .34 + Math.sin(t * 9) * .12;
}

// ----- 火皿と、床の光 -----
function dishMesh(q) { const g = grp(); for (const [r, y, h] of [[.44, .08, .16], [.3, .24, .16]]) add(g, 'hex', 0x7c7488, 0, y, 0, r, h, r); add(g, 'cyl', 0x8c8498, 0, .52, 0, .13, .44, .13); add(g, 'cyl', 0xa89a80, 0, .8, 0, .46, .16, .46); add(g, 'cyl', glow(0x241a22), 0, .885, 0, .38, .02, .38); const f = g.fl = grp(); fire(f, 0, .84, 0, .8, 1.15); halo(f, 0xff9a4a, 0, 1.25, 0, 3); g.add(f); g.dish = 1; f.visible = !!q.on; return g; }
function lordSync() { // 場所の更新のたびに。火皿、床の光、広間の明るさ、大主の体力
  const f = F(), hp = $('lordhp'); if (!NV.at) NV.k = f.fire ? 1.18 : 1; LD.mark = f.mark || null; if (LD.mk) LD.mk.count = 0; if (!f.fire) { LD.m = null; hp.hidden = true; return; }
  const m = LD.m = lordM(), n = f.fire.filter(q => q.on).length, k = m?.kn ? .8 : .42 + n * .145; LD.ring = m?.ring; for (const g of fixed) if (g.dish) { const q = f.fire.find(q => q.x === g.userData.p.x && q.y === g.userData.p.y); if (q) g.fl.visible = !!q.on; } for (const s of sites) if (s.q) s.q = f.fire.find(q => q.x === s.x && q.y === s.y) || s.q;
  hemi.intensity = L.hemi[2] * .74 * k; sun.intensity = L.sun[1] * 1.55 * k; if (f.mark) { if (!LD.mk) { LD.mk = new T.InstancedMesh(new T.PlaneGeometry(.94, .94).rotateX(-Math.PI / 2), glow(0xff6a2a, .4), 220); LD.mk.frustumCulled = false; LD.mk.renderOrder = 3; sc.add(LD.mk); } f.mark.forEach((i, j) => { O.rotation.set(0, 0, 0); O.scale.set(1, 1, 1); O.position.set(i % W, .03, i / W | 0); O.updateMatrix(); LD.mk.setMatrixAt(j, O.matrix); }); LD.mk.count = f.mark.length; LD.mk.instanceMatrix.needsUpdate = true; }
  hp.hidden = !m || m.nap || !!m.kn; if (m) hp.innerHTML = `${NUSHI}<i><u style="width:${m.hp / m.mhp * 100}%"></u></i>`;
}
const LORDEV = { // 戦いの中の、知らせ（core.js の lordTurn）
  async rise(e, g) { lordRoar(); if (!calm) shake = .3; if (g) pop(g.to.x, g.to.z, '！', '#ffb23c'); await wait(520); },
  async mark() { beep(196, .3, 'sawtooth', .07, 330); beep(98, .4, 'triangle', .1, 165); await wait(160); },
  async crash(e, g) { if (g) { g.lunge = 1; g.lx = g.lz = 0; } LD.mark = null; if (LD.mk) LD.mk.count = 0; beep(62, .5, 'sawtooth', .17, 30); if (!calm) shake = .34; (e.c || []).forEach((i, j) => { if (!(j % 3)) burst(i % W, i / W | 0, j % 2 ? 0xffa04a : 0xc8b090, 2, .1); }); await wait(260); },
  async suck(e, g) { const d = fixed.find(q => q.dish && q.userData.p.x === e.x && q.userData.p.y === e.y); if (d) d.fl.visible = false; beep(520, .5, 'sine', .08, 90); if (g) for (let i = 1; i < 9; i++) { burst(e.x + (g.to.x - e.x) * i / 8, e.y + (g.to.z + .9 - e.y) * i / 8, i % 2 ? 0xffc04d : 0xff8a3a, 3, .9); await wait(38); } await wait(160); },
  async cold() { for (const q of fixed) if (q.dish) { if (q.fl.visible) burst(q.userData.p.x, q.userData.p.y, 0x9fd0ff, 8, 1); q.fl.visible = false; } lordRoar(.7); beep(880, .9, 'sine', .05, 220); if (!calm) $('flash').animate([{ opacity: .3, background: '#9fc8ff' }, { opacity: 0, background: '#9fc8ff' }], 900); await wait(700); },
  async relit(e) { const d = fixed.find(q => q.dish && q.userData.p.x === e.x && q.userData.p.y === e.y); if (d) d.fl.visible = true; burst(e.x, e.y, 0xffc04d, 16, 1); tune([523, 784]); await wait(160); },
  async kneel() { if (LD.kn) { setTimeout(lordAsk, 200); return; } LD.kn = 1; await lordKneel(); setTimeout(lordAsk, 200); }
};
const lordRoar = (k = 1) => { beep(70 * k, 1.1, 'sawtooth', .13, 38); beep(105 * k, .9, 'triangle', .12, 52, .06); };

// ----- 映像：上下の黒い帯と、短い語り。押すと次へ。「とばす」で、終わりまで進む -----
let CINE = null;
function cine(o = {}) { // say(文, 声か) wait(ミリ秒) title(名前) end()
  const el = document.createElement('div'), C = CINE = { el, skip: false, next: null }; el.id = 'cine'; el.innerHTML = '<i></i><i></i><b><small></small><span></span></b><p role="status"></p><button>とばす</button>'; if (o.cls) el.className = o.cls; document.body.append(el); document.body.classList.add('cine'); sheet(''); held = auto = null; pend = null;
  const p = el.querySelector('p'), b = el.querySelector('b'), go = () => C.next?.(), key = e => { e.stopImmediatePropagation(); if (['Enter', ' ', 'z'].includes(e.key) && !e.repeat) { e.preventDefault(); if (document.activeElement === el.lastChild && e.key !== 'z') el.lastChild.click(); else go(); } if (e.key === 'Escape') el.lastChild.click(); };
  el.lastChild.onclick = e => { e.stopPropagation(); C.skip = true; C.next?.(1); C.cut?.(); }; el.addEventListener('pointerdown', e => { if (e.target !== el.lastChild) go(); }); addEventListener('keydown', key, true);
  C.wait = ms => C.skip ? null : new Promise(r => { const t = setTimeout(r, ms); C.cut = () => { clearTimeout(t); r(); }; });
  C.say = async (s, v) => { if (C.skip) return; p.className = ''; await C.wait(p.textContent ? 260 : 60); if (C.skip) return; p.textContent = s; p.className = v ? 'on v' : 'on'; if (v) beep(82 + Math.random() * 14, .5, 'triangle', .09, 66); const t0 = performance.now(); await new Promise(r => { const t = PT.on || o.auto ? setTimeout(r, 1500 + s.length * 75) : 0; C.next = f => { if (!f && performance.now() - t0 < 450) return; clearTimeout(t); C.next = null; r(); }; }); };
  C.title = async s => { p.className = ''; if (C.skip) return; b.children[0].textContent = '洞窟のいちばん底'; b.children[1].textContent = s; b.className = 'on'; lordRoar(); if (!calm) shake = .3; await C.wait(2300); b.className = ''; await C.wait(400); };
  C.end = () => { removeEventListener('keydown', key, true); el.remove(); document.body.classList.remove('cine'); if (CINE === C) CINE = null; LD.pose = null; if (LD.c) { cH = LD.h; cZ = LD.z; LD.c = null; } };
  return C;
}
function lordCam(x, z, h, d, y, v = 1.4) { // 広間の (x, z) を見る。h 高さ d 手前へ引く長さ y 見る高さ
  if (!LD.c) { LD.h = cH; LD.z = cZ; LD.y = .2; } const k = innerWidth < innerHeight ? 1.5 : 1; LD.c = { at: new T.Vector3(x, 0, z), h: h * k, z: d * k, y, v: calm ? 99 : v };
}
async function lordIntro() { // 出会い。1度目は全部、2度目からは短く
  const m = lordM(); if (!m || !m.nap || CINE) return; const long = !D.nu, won = D.nuw > 0, C = cine(), x = m.x, y = m.y;
  try {
    LD.pose = { up: 0 }; hero.ang = Math.PI; lordCam(hero.to.x, hero.to.z - 1.5, 3.4, 5.5, 1); await C.wait(500); await C.say(long ? '階段は、ここで終わっていた。灯をかかげても、天井が見えない。' : 'いちばん底。岩山のような背中が、灯のほうをむいている。');
    lordCam(x, y, 4.2, 8.5, 1.5, 1); if (long) { await C.wait(900); await C.say('目の前の岩山が、ゆっくりと、息をした。'); }
    LD.pose = { up: 1 }; if (!C.skip) { lordRoar(.8); if (!calm) shake = .2; } lordCam(x, y + .6, 3, 5.4, 2.1, 1.1); await C.wait(1300);
    for (const s of won ? ['「……また、来てくれたのか」', '「灯が、小さくなってしまってな。……その灯を、おくれ」'] : long ? ['「……あたたかい。灯の、においがする」', '「むかし、ここにも、ひとつあった。抱いて、ねむっていた」', '「ちいさな手が、もっていった。かえしに来ると、いった」', '「ずっと、待っていた。……その灯を、おくれ」'] : ['「……まだ、そこにあるな。……その灯を、おくれ」']) { if (s.includes('ねむっていた')) lordCam(x, y + .9, 1.9, 4, 1.35); if (s.includes('その灯を')) { LD.pose = { up: 1, hand: 1 }; lordCam(x, y + 1, 3.6, 7.4, 1.8); } await C.say(s, 1); }
    LD.pose = { up: 1, hand: 1 }; await C.title(NUSHI);
  } finally { if (S && !S.over) { S.nm = 1; } C.end(); if (!S?.test) D.nu = 1; D.run = S; save(); }
}
const lordSide = m => { hero.to.set(m.x + 1.25, 0, m.y + 3); hero.ang = Math.atan2(-1.25, -3); }; // 胸の穴が見えるように、わきへ立つ
async function lordKneel() { // 力がつきて、ひざをつく
  const m = lordM(); if (!m || CINE) return; const C = cine(), x = m.x, y = m.y;
  try { lordSide(m); LD.pose = { up: 1, kn: 1 }; LD.mark = null; if (LD.mk) LD.mk.count = 0; $('lordhp').hidden = true; lordRoar(.9); if (!calm) shake = .35; lordCam(x, y + .7, 3.2, 6.4, 1.3); for (let i = 0; i < 8 && !C.skip; i++) burst(x + Math.cos(i) * 1.8, y + .6 + Math.sin(i) * 1.2, 0xc8b8a0, 4, .2); await C.wait(1400); await C.say('大主は、ひざをついた。胸の穴を、冷たい風が通りぬけていく。'); } finally { C.end(); }
}
function lordAsk() { if (!S || S.over || CINE || !lordM()?.kn) return; sheet(`<div class="h"><h2>${NUSHI}</h2><button class="x" data-close>あとで</button></div><p>大主は、もう戦わない。胸の穴は、まだ、からっぽのまま。</p><button class="big" data-lord="1">灯を分ける</button><p class="how">灯を分けると、冒険が終わって、持ち物を全部持って外へ帰ります。</p>`); }
function lordFloor() { // 新しい階に着いたとき
  LD.kn = 0; if (S.deep) return; const s = { 21: '古い石段がつづく。灯を運んだ人たちの道だ', 24: '木も葉も、石になっている。音のない森', 27: '壁が、ほんのり温かい。とおくで、なにかが脈をうっている', 29: 'しずかだ。なにも、おそってこない。小さな灯が、ともっている' }[S.depth]; if (s) say(s, 'good'); if (S.depth === Core.LAST) return lordIntro();
}
function lordBack() { // 途中から開いたとき
  LD.kn = 0; const m = lordM(); if (!m) return; if (m.kn) { LD.kn = 1; setTimeout(lordAsk, 600); } else if (m.nap && !S.nm) lordIntro();
}
function lordRest() { const f = F(); sheet(`<div class="h"><h2>小さな灯</h2><button class="x" data-close>${f.rest.used ? '閉じる' : 'あとで'}</button></div><p>だれかが、ここに灯をひとつ残していった。この下の階段は、ひとつだけ。とても大きな寝息が、聞こえてくる。</p>${f.rest.used ? '<p class="how">よく休んだ。</p>' : '<div class="list"><button class="it" data-rs="rest"><span>灯のそばで休む<small>体力が全部戻り、満腹度が50回復する</small></span></button></div>'}`); }
async function lordEnd() { // 灯を分けたあと。語りが終わると、自動で洞窟の外にいる
  if (LD.end || !S?.over?.lord) return; LD.end = 1; CINE?.end(); const test = S.test, first = !D.nuw, x = S.treasure, m = lordM() || { x: 16, y: 7 }, C = cine(), b = bagList(), fx2 = facts();
  try {
    LD.kn = 1; lordSide(m); LD.pose = { up: 1, kn: 1 }; lordCam(m.x + .3, m.y + 1, 2.6, 5.4, 1.1); await C.wait(700);
    LD.pose = { up: 1, kn: 1, lit: 1 }; if (!C.skip) { burst(m.x, m.y + 1.2, 0xffd27a, 26, 1.1); tune([523, 659, 784, 1047]); for (const q of fixed) if (q.dish) q.fl.visible = true; hemi.intensity = L.hemi[2] * .95; }
    await C.say('あなたは、自分の灯をひとつ分けて、胸の穴に、そっと置いた。灯は、分けても減らない。'); await C.say(first ? '「……ああ。かえって、きた」' : '「……ああ。あたたかい。……また、な」', 1);
    LD.pose = { up: 0, kn: 0, lit: 1 }; lordCam(m.x, m.y, 4.4, 9, 1.4, .7); await C.say('大主は灯を抱いて、目をとじた。その夜、洞窟は、とても静かだった。');
    if (!C.skip) { beep(140, 2.2, 'sine', .07, 420); for (let i = 0; i < 3; i++) burst(hero.to.x, hero.to.z, 0xfff0d0, 10, .3 + i * .5); } lordCam(hero.to.x, hero.to.z, 7, 7, 2.5, .8); await C.say('あたたかな寝息が風になって、あなたを上へ、上へと運んでいく。');
    const h = HOUR(), [sky, s] = h >= 19 || h < 5 ? ['#0c1030,#2a3266 60%,#5a5a92', '星が、手のとどきそうなところで光っていた'] : h < 9 ? ['#3a3a72,#d9826a 62%,#ffcf8a', '東の空が、明るくなりはじめていた'] : h < 16 ? ['#4a8cc8,#9fd0ea 60%,#c8a888', 'ひさしぶりの青い空が、まぶしかった'] : ['#4a3a72,#e0785a 62%,#ffc070', '西の空が、灯の色にそまっていた'];
    C.el.style.background = `linear-gradient(${sky})`; C.el.classList.add('out'); C.el.animate([{ opacity: 0 }, { opacity: 1 }], 1200); await C.wait(1300); await C.say(`目をあけると、洞窟の外。${s}。`);
  } finally { LD.end = 0; if (!S?.over?.lord) { C.end(); } else { if (!test) { D.foe = D.foe || {}; D.foe.nushi = (D.foe.nushi || 0) + 1; D.nuw = (D.nuw || 0) + 1; D.nu = 1; } settle(null); C.end(); SFX.win(); save(); sheet(`<div class="h"><h2>洞窟の、いちばん底から帰ってきた</h2><button class="x" data-close>閉じる</button></div><p>${first ? '大主は、分けてもらった灯を抱いて、眠っている。' : '大主は、また灯を抱いて、眠った。'}手の中に、「${x}」がのこっていた。${test ? 'ためし歩きなので、記録には残りません。' : '家の前の台に飾れる。お礼に水晶をもらった。持ち物と物資は全部、倉庫に入った。'}</p>${b}${fx2}<button class="big" data-close>街へ</button>`); } }
}

// ----- 21〜30階の景色（foes.js の DEPTHS の 18〜21） -----
DEPTHS.push( // 灯を運んだ道、石になった森、大主の寝床、いちばん底の広間
  { bg: 0x1c1826, hemi: [0xffe0c0, 0x4a4058, .95], sun: [0xffd8b0, .75], lamp: [0xffd8a0, 9], P: [0xa8987e, 0x9c8c74, 0xbba888, 0x5a5160, 0x8c8068], tuft: [0x8a9a6a, 0xd8b878], ui: ['#3e3444', '#1e1826', '#d9582a'], vig: .54, mote: [0xffd8a0, .6] },
  { bg: 0x1a2428, hemi: [0xe0ecec, 0x4a5a5e, 1], sun: [0xe0f0f0, .8], lamp: [0xffe0b8, 8], P: [0x92a09e, 0x869492, 0x707e7e, 0x4c5a5e, 0xa8b2a4], tuft: [0xb8c8c0, 0x9fe0d0], ui: ['#34464a', '#182226', '#c8622a'], vig: .52, mote: [0xe0f4f0, .6] },
  { bg: 0x200f12, hemi: [0xffc8a0, 0x5a2c30, .9], sun: [0xffb890, .7], lamp: [0xffd0a0, 9], P: [0x9a6e58, 0x8e644f, 0x775242, 0x55343a, 0x8a7a4a], tuft: [0xc89a5a, 0xff9a6a], ui: ['#4e2e30', '#28161a', '#d9582a'], vig: .58, mote: [0xffb080, .9] },
  { bg: 0x120c16, hemi: [0xffd8b8, 0x4a3a50, 1.05], sun: [0xffd0a0, 1], lamp: [0xffd8a0, 9], P: [0x8c7a78, 0x80706e, 0x6c5e60, 0x4a3e4c, 0x75785a], tuft: [0x9a9a60, 0xffc070], ui: ['#3c2e3c', '#1a1220', '#d9582a'], vig: .5, mote: [0xffd090, .8] }
);
GLOW.push([0xffc070, 0xffe0a0, 0xd8c0ff], [0x9fe0d0, 0xe0f0e0, 0xffe0b0], [0xff9a6a, 0xffc890, 0xffb0a0], [0xffc070, 0xffe0a0, 0xffb0a0]);
Object.assign(DECO, {
  18: (g, h, lit) => { const s = 0x8a8490, on = h > .86; add(g, 'box', 0x6e6878, 0, .05, .05, .5, .12, .42); if (h < .2) { add(g, 'box', s, -.1, .17, .1, .24, .22, .24, .3, .4, .5); add(g, 'cone', 0x746e7c, .2, .16, .1, .24, .2, .24, 1.7); return; } add(g, 'cyl', s, 0, .34, .05, .085, .5, .085); add(g, 'box', s, 0, .64, .05, .32, .1, .32); add(g, 'box', on ? glow(0xffd88a) : glow(0x241c2a), 0, .79, .05, .22, .2, .22); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(g, 'box', s, x * .12, .79, .05 + z * .12, .05, .2, .05); add(g, 'cone', 0x746e7c, 0, .99, .05, .34, .22, .34, 0, .785); add(g, 'ball', 0x746e7c, 0, 1.12, .05, .05); if (on) lit(0xffc878, .8, 2.8); else if (h > .6) add(g, 'ball', 0x7a8a52, .14, 1, .16, .1, .06, .1); }, // 道ばたの灯ろう。たいていは、消えている
  19: (g, h, lit) => { const c = h < .5 ? 0xa4aeaa : 0x8c9896, H2 = .8 + h * .6; limb(g, c, [0, 0, 0], [(h - .5) * .3, H2, 0], .11); for (let i = 0; i < 4; i++) { const a = i * 1.7 + h * 9, y = H2 * (.5 + i * .13); limb(g, c, [(h - .5) * .3 * y / H2, y, 0], [Math.cos(a) * .36, y + .24, Math.abs(Math.sin(a)) * .24], .045); add(g, 'rock', i % 2 ? 0xb8c2ba : 0x9aa6a0, Math.cos(a) * .38, y + .3, Math.abs(Math.sin(a)) * .26, .13, .09, .12); } if (h > .72) { add(g, 'ball', glow(0xbff0e0), .2, .1, .24, .05); lit(0xa8e8d8, .2, 1.8); } },
  20: (g, h, lit) => { for (let i = 0; i < 3; i++) add(g, 'ball', i % 2 ? 0x8a5c4c : 0x7a4e44, -.26 + i * .26, .1 + (i % 2) * .08, .04, .24, .2 + h * .1, .22); if (h < .74) for (let i = 0; i < 3; i++) limb(g, 0x6a4434, [-.3 + i * .28, .05, .2], [-.2 + i * .28, .5 + i * .1, .02], .05); else { add(g, 'box', glow(0xff8a5a), 0, .24, .26, .05, .26, .03, 0, 0, .4); lit(0xff8a5a, .3, 2.2); } },
  21: (g, h, lit) => { add(g, 'hex', 0x5e5264, 0, .75, 0, .3, 1.5 - h * .7, .3); add(g, 'hex', 0x6e6274, 0, .08, 0, .4, .18, .38); add(g, 'hex', 0x6e6274, 0, 1.5 - h * .35, 0, .36, .12, .34); if (h > .8) { add(g, 'ball', glow(0xffd08a), 0, 1.5, 0, .08); lit(0xffc070, 1.4, 2); } }
});
GEM3[18] = (g, s) => { s(0xd8ccb8, 0, .42, 0, .18, .07, .16); for (let i = 0; i < 5; i++) s(glow([0xffe8c0, 0xffd8a0, 0xfff4e0][i % 3], .75), Math.cos(i * 1.3) * (.13 - i * .02), .48 + i * .07, Math.sin(i * 1.3) * (.13 - i * .02), .07 - i * .008); s(glow(0xffc878), 0, .5, 0, .06); halo(g, 0xffd8a0, 0, .58, 0, 1.3); }; // 大主の寝息：石の皿の上で、あたたかい息がうずをまいている
function lordSong() { // 29〜30階だけの曲
  if (!S || S.deep || S.depth < Core.QUIET) return ''; const m = S.depth === Core.LAST && lordM(); return !m || m.nap ? 'pulse' : m.kn ? 'lamp' : 'lord';
}
