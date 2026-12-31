// ===== 2人の洞窟（試作）：画面と操作 =====
const S = { depth: 6, deep: false }, FL = Duo.f, NAMES = ['きつね', 'うさぎ'];
const AVA = [{ type: 'animal', kind: 'fox', wear: 'tunic', c1: 1, neck: 'scarf', c3: 2 }, { type: 'animal', kind: 'rabbit', wear: 'cape', c1: 4, c2: 8, neck: 'bell' }];
const R = new T.WebGLRenderer({ canvas: $('view'), antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
function pack(root) { // 細かい部品を、動く所ごとに1つの形にまとめる。見た目は同じで、描く手間が減る
  const keep = new Set(), look = v => { if (v?.isMesh) keep.add(v); else if (Array.isArray(v)) v.forEach(look); }; root.traverse(o => { for (const k in o) if (!['parent', 'children', 'geometry', 'material'].includes(k)) look(o[k]); });
  const gs = []; root.traverse(o => { if (o.isGroup) gs.push(o); });
  for (const g of gs) { const sets = {}; for (const o of [...g.children]) { const m = o.material; if (!o.isMesh || o.children.length || keep.has(o) || m.transparent || m.map || !(m.isMeshLambertMaterial || m.isMeshBasicMaterial) || m.emissive?.getHex()) continue; (sets[m.isMeshBasicMaterial ? 'b' : m.side === T.DoubleSide ? 'd' : 'l'] ||= []).push(o); }
    for (const [k, l] of Object.entries(sets)) { if (l.length < 2) continue; const P = [], N = [], K = [], v = new T.Vector3(), nm = new T.Matrix3(); for (const o of l) { o.updateMatrix(); nm.getNormalMatrix(o.matrix); const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, a = q.attributes.position, n = q.attributes.normal, c = o.material.color, flip = o.matrix.determinant() < 0; for (let i = 0; i < a.count; i++) { const j = flip ? i - i % 3 + [0, 2, 1][i % 3] : i; v.fromBufferAttribute(a, j).applyMatrix4(o.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, j).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); K.push(c.r, c.g, c.b); } g.remove(o); o.material.dispose(); if (q !== o.geometry) q.dispose(); }
      const b = new T.BufferGeometry(); [['position', P], ['normal', N], ['color', K]].forEach(([n, d]) => b.setAttribute(n, new T.Float32BufferAttribute(d, 3))); const o = new T.Mesh(b, k === 'b' ? new T.MeshBasicMaterial({ vertexColors: true }) : new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: k === 'd' ? T.DoubleSide : T.FrontSide })); o.castShadow = o.receiveShadow = k !== 'b'; g.add(o); } }
  return root;
}
L = DEPTHS[2]; const sc = new T.Scene(), cam = new T.PerspectiveCamera(44, 1, .1, 90); sc.background = new T.Color(L.bg); sc.fog = new T.Fog(L.bg, 14, 30);
sc.add(new T.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2] * .95)); const sun = new T.DirectionalLight(L.sun[0], L.sun[1] * 1.7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.002; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); sc.add(sun, sun.target);
const actors = grp(), fx = grp(), things = grp(), lamps = [0, 1].map(() => { const l = new T.PointLight(0xffc07a, 9, 7.5, 1.6); sc.add(l); return l; }); sc.add(actors, fx, things);
const slab = (a, b) => new T.CylinderGeometry(a * Math.SQRT1_2, b * Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4), NT = W * H, inst = g => { const m = new T.InstancedMesh(g, mat(0xffffff), NT); m.frustumCulled = false; m.receiveShadow = true; sc.add(m); return m; }, floorI = inst(slab(.93, 1)), wallI = inst(slab(.97, 1)), topI = inst(slab(.86, 1)); wallI.castShadow = true;
{ // 部屋を並べる。形は変わらないので1度だけ
  const O = new T.Object3D(), C = new T.Color(), [floor, alt, path, side, top] = L.P; let a = 0, b = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = ((x * 73 + y * 151) % 11) / 11, i = at(x, y); O.rotation.set(0, 0, 0);
    if (FL.t[i]) { O.position.set(x, -.1, y); O.scale.set(.975, .2, .975); O.updateMatrix(); floorI.setMatrixAt(a, O.matrix); floorI.setColorAt(a++, C.set(FL.t[i] === 2 ? path : (x + y) % 2 ? floor : alt).multiplyScalar(.93 + h * .1)); continue; }
    if (!DIRS.some(([dx, dy]) => Core.walk(FL, x + dx, y + dy))) continue; const ht = [.62, .8, 1][Math.floor(h * 2.99)] * (Core.walk(FL, x, y - 1) ? .5 : 1);
    O.position.set(x, ht / 2 - .1, y); O.scale.set(1.04, ht + .2, 1.04); O.updateMatrix(); wallI.setMatrixAt(b, O.matrix); wallI.setColorAt(b, C.set(side).multiplyScalar(.86 + h * .28)); O.position.y = ht + .04; O.scale.set(1.04, .2, 1.04); O.updateMatrix(); topI.setMatrixAt(b, O.matrix); topI.setColorAt(b++, C.set(top).multiplyScalar(.88 + h * .2));
    const v = Math.sin(x * 12.99 + y * 78.23 + 22.2) * 43758.5, r = v - Math.floor(v); if (r < .5 && Core.walk(FL, x, y + 1) && !Core.walk(FL, x, y - 1)) { const g = pack(decor(x, y, r / .5, 3)); g.position.set(x, .72, y); sc.add(g); }
  } floorI.count = a; wallI.count = topI.count = b;
}
sites.slice(0, 3).forEach(q => { const l = new T.PointLight(q.c, 10, 5.5, 1.5); l.position.set(q.x, q.py + .5, q.y + .7); sc.add(l); });

const mk = (g, x, y) => { g.position.set(x, 0, y); g.to = g.position.clone(); actors.add(g); return g; };
const heroes = AVA.map((a, i) => { const g = mk(pack(heroMesh({ ...a, lit: 's.0' })), 0, 0), w = pack(itemMesh('sword', 1)); w.position.set(.27, -.1, 0); g.hand.add(w); g.wk = 'sword'; const ring = new T.Mesh(new T.RingGeometry(.4, .49, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: .8, depthWrite: false })); ring.position.y = .03; g.add(ring); g.ring = ring; const lt = grp(); add(lt, 'cone', glow(0xffb84a), 0, .4, 0, .16, .5, .16); add(lt, 'cone', glow(0xfff2c0), 0, .33, .04, .08, .28, .08); halo(lt, 0xffc060, 0, .4, 0, 2.2); lt.visible = false; g.add(lt); g.lt = lt; return g; });
const link = new T.Mesh(new T.RingGeometry(.97, 1, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0, depthWrite: false })); link.position.y = .04; sc.add(link); // 2つの灯が重なった印
const mark = new T.Mesh(new T.ConeGeometry(.17, .34, 4).rotateX(Math.PI), glow(0xffe08a)); mark.visible = false; sc.add(mark); // 自分の選んだ先
const mobs = new Map(), herbs = new Map(), parts = [], fxs = [], arcs = [], v3 = new T.Vector3(); let shake = 0, st = null, seenV = 0, epoch = -1, lock = 0, held = null, buf = null, started = false;
const who = id => id[0] === 'p' ? heroes[+id[1]] : mobs.get(+id.slice(1)), later = (ms, f) => setTimeout(f, ms);
const face2 = (g, d) => { g.ang = Math.atan2(DIRS[d][0], DIRS[d][1]); };

function burst(x, y, c, n = 8, h = .4) { if (calm) n = 3; for (let i = 0; i < n; i++) { const m = add(fx, 'ball', glow(c), x, h, y, .04 + Math.random() * .05); parts.push({ m, t: 0, v: [(Math.random() - .5) * 3, 1.5 + Math.random() * 2, (Math.random() - .5) * 3] }); } }
function pop(x, y, s, c) { v3.set(x, 1.1, y).project(cam); if (Math.abs(v3.x) > 1.1) return; const b = document.createElement('b'); b.textContent = s; b.style.cssText = `left:${(v3.x + 1) * 50}%;top:${(1 - v3.y) * 50}%;color:${c}`; $('pops').append(b); setTimeout(() => b.remove(), 800); }
function slash(g) { const m = new T.Mesh(new T.RingGeometry(.5, 1.2, 28, 1, -Math.PI / 2 - 1.25, 2.5), new T.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: .75, side: T.DoubleSide, depthWrite: false })), o = grp(); m.rotation.x = -Math.PI / 2; o.add(m); o.position.set(g.to.x, .46, g.to.z); o.rotation.y = g.ang; fx.add(o); arcs.push({ o, m, t: 0 }); }
const swingAt = (g, x, y) => { g.ang = Math.atan2(x - g.to.x, y - g.to.z); g.rotation.y = g.ang; g.lunge = g.swing = 1; g.lx = Math.sign(x - g.to.x); g.lz = Math.sign(y - g.to.z); later(90, () => slash(g)); beep(700, .13, 'sine', .05, 180, .05); };
let logs = [], logT = 0; function say(m, c = '') { if (!m) return; clearTimeout(logT); logT = setTimeout(() => { logs = []; $('log').replaceChildren(); }, 7000); logs.push([m, c]); logs = logs.slice(-3); $('log').replaceChildren(...logs.map(([a, b], i) => { const p = document.createElement('p'); p.textContent = a; p.className = b + (i < logs.length - 2 ? ' old' : ''); return p; })); }

// ----- 待ち時間をはかる -----
const W8 = { l: [], at: 0, tn: 0, slow: 0 }, sec = ms => (ms / 1000).toFixed(1);
function measure(G) { if (W8.at && G.tn > W8.tn) { W8.l.push(performance.now() - W8.at); W8.at = 0; } if (!G.ln) W8.at = 0; W8.tn = G.tn; }

// ----- 届いた様子を、画面に映す -----
function place(G) { // 自分は、結果を待たずに先に歩いて見せる
  G.p.forEach((p, i) => { const g = heroes[i], q = i === Link.seat ? Duo.guess(G, i, Link.pending()) : p; if (i !== Link.seat || q.x !== g.to.x || q.y !== g.to.z || !g.swing) if (!g.swing) face2(g, q.d); if (Math.hypot(g.to.x - q.x, g.to.z - q.y) > 3) g.position.set(q.x, 0, q.y); g.to.set(q.x, 0, q.y); g.fallen = !!p.dn; });
}
Link.onState = G => {
  if (!started) begin(); const me = Link.seat, fresh = !st || epoch !== G.e && !seenV; measure(G); epoch = G.e;
  const evs = G.ev.filter(([v]) => v > seenV).flatMap(([, l]) => l); seenV = Math.max(seenV, G.v); if (G.v < seenV - 50) seenV = G.v; st = G; if (evs.some(e => e[0] === 'new')) { mobs.forEach(g => actors.remove(g)); mobs.clear(); W8.l = []; W8.at = 0; heroes.forEach(g => g.position.set(99, 0, 99)); sheet(''); say('もう一度、はじめから', 'good'); }
  let t = 0; const own = g => g === heroes[me];
  place(G); const live = new Set(); let mobN = 0;
  for (const e of evs) { // 演出は短く、重ねて流す
    const g = e[1] ? who(e[1]) : null, k = e[0]; if (!g && k !== 'turn') continue;
    if (k === 'atk' && e[1][0] === 'p') { if (g.pre) g.pre = 0; else swingAt(g, e[2], e[3]); t = Math.max(t, 90); }
    if (k === 'atk' && e[1][0] === 'm') { t = 60 + 80 * mobN++; later(t, () => { g.ang = Math.atan2(e[2] - g.to.x, e[3] - g.to.z); g.lunge = 1; g.lx = Math.sign(e[2] - g.to.x); g.lz = Math.sign(e[3] - g.to.z); actGo(g, 'hit'); }); }
    if (k === 'hit') { const mine = own(g), mob = e[1][0] === 'm'; later(t + (mob ? 40 : 90), () => { pop(g.to.x, g.to.z, e[2], mob ? '#ffe08a' : '#ff8f78'); g.flash = 1; if (mob) { burst(g.to.x, g.to.z, 0xffe2a8, 6); beep(220, .1, 'square', .05, 90); } else { if (mine) { beep(150, .18, 'sawtooth', .07, 60); if (!calm) { $('flash').animate([{ opacity: .3 }, { opacity: 0 }], 260); shake = .14; } } } }); }
    if (k === 'miss') later(t + 90, () => pop(g.to.x, g.to.z, 'ミス', '#d9c3c6'));
    if (k === 'die') { later(t + 60, () => { burst(g.to.x, g.to.z, 0xffffff, 12); beep(400, .2, 'triangle', .07, 80); }); }
    if (k === 'heal') { pop(g.to.x, g.to.z, '+' + e[2], '#a5e27f'); burst(g.to.x, g.to.z, 0x8ecb6b, 10); beep(520, .16, 'triangle', .07, 780); if (own(g)) say('薬草で、体力が戻った', 'good'); }
    if (k === 'wake') pop(g.to.x, g.to.z, '！', '#ffb23c');
    if (k === 'slow') { pop(g.to.x, g.to.z, '時間切れ', '#c9bbff'); if (own(g)) say('時間切れ。その場で待った', 'bad'); }
    if (k === 'bump' && own(g)) say('同じ場所へ行こうとして、道をゆずった');
    if (k === 'down') later(t + 120, () => { say(own(g) ? '倒れてしまった…。灯を分けてもらうのを待とう' : '相棒が倒れた！ となりへ行って、相棒の方へ動くと、灯を分けられる', 'bad'); beep(300, .5, 'triangle', .09, 90); });
    if (k === 'lit') { burst(g.to.x, g.to.z, 0xffc65c, 24); [523, 659, 784].forEach((h, i) => beep(h, .16, 'triangle', .08, h, i * .1)); say(own(g) ? '灯を分けてもらって、起き上がった！' : '灯を分けた。相棒が起き上がった！', 'good'); }
    if (k === 'gone') say('相棒の通信が切れた。灯になって休んでいる'); if (k === 'back') say(G.wait ? '' : '相棒が来た！', 'good');
  }
  if (evs.length) lock = Math.max(lock, performance.now() + (mobN ? 130 : 0)); // 演出の終わりは待たせない
  for (const m of G.m) { live.add(m.id); let g = mobs.get(m.id); if (!g) { g = mk(pack(mobMesh({ k: m.k })), m.x, m.y); g.k = m.k; const b = new T.Sprite(new T.SpriteMaterial({ color: 0xff7a5a, depthTest: false, fog: false })); b.center.set(0, .5); b.renderOrder = 9; g.add(b); g.bar = b; mobs.set(m.id, g); } const dx = m.x - g.to.x, dz = m.y - g.to.z; if (dx || dz) { g.ang = Math.atan2(dx, dz); later(evs.some(e => e[0] === 'atk') ? 110 : 0, () => g.to.set(m.x, 0, m.y)); } g.nap = !!m.nap; g.bar.visible = m.hp < m.mhp; g.bar.position.set(-.35, 1.25, 0); g.bar.scale.set(Math.max(.02, .7 * m.hp / m.mhp), .07, 1); }
  for (const [id, g] of mobs) if (!live.has(id)) { mobs.delete(id); later(fresh ? 0 : 130, () => fxs.push({ g, t: 0 })); }
  const hs = new Set(G.it.map(String)); G.it.forEach(q => { if (!herbs.has(String(q))) { const g = itemMesh('yakuso'); g.scale.setScalar(1.25); g.position.set(q[0], 0, q[1]); things.add(g); herbs.set(String(q), g); } }); for (const [k, g] of herbs) if (!hs.has(k)) { things.remove(g); herbs.delete(k); }
  hud(G); if (G.over && G.over !== Link.shown) { Link.shown = G.over; held = null; later(900, () => { if (st?.over) ending(st); }); } if (!G.over) Link.shown = '';
};
let barAt = 0, barKey = '';
function hud(G) {
  const me = Link.seat; [me, 1 - me].forEach((i, n) => { const p = G.p[i], e = $('who').children[n]; e.querySelector('b').textContent = n ? Link.bot ? '相棒' : `相棒（${NAMES[i]}）` : `あなた（${NAMES[i]}）`; e.querySelector('i').style.width = `${p.hp / p.mhp * 100}%`; e.querySelector('.n').textContent = p.hp;
    const mine = !n && Link.q.length, ch = G.pd[i] || G.ln && mine, nx = !n && ch && buf, s = G.gone[i] ? G.wait ? 'まだいない' : '休んでいる' : p.dn ? '倒れている' : !G.ln ? '自由に歩ける' : ch ? nx ? '次も決めた' : '動いた' : '考え中'; const q = e.querySelector('.s'); q.textContent = s; q.className = 's' + (G.ln && ch ? ' ok' : ''); });
  $('time').hidden = false; $('time').className = G.ln ? 'on' : ''; $('time').firstElementChild.textContent = G.ln ? 'いっしょの時間' : 'それぞれの時間'; const one = G.ln && [0, 1].filter(i => G.pd[i]).length + (G.ln && !G.pd[me] && Link.q.length ? 1 : 0) === 1, key = one ? `${G.tn}` : ''; if (key !== barKey) { barKey = key; barAt = one ? performance.now() : 0; }
}

// ----- 操作 -----
const waitingMe = () => !st || st.over || st.p[Link.seat].dn || performance.now() < lock || st.ln && Link.done();
function doAct(a) {
  if (waitingMe()) return false; const G = st, me = Link.seat, ln = G.ln, q = Duo.guess(G, me, Link.pending()), g = heroes[me], v = G.v;
  if (a.a === 'move') { const m = Duo.mobAt(G, q.x + DIRS[a.d][0], q.y + DIRS[a.d][1]); if (m && Core.canStep(FL, q.x, q.y, m.x, m.y)) { swingAt(g, m.x, m.y); g.pre = 1; later(1200, () => { g.pre = 0; }); lock = performance.now() + 150; } }
  if (ln) { W8.at = performance.now(); W8.tn = G.tn; } if (!Link.act(a)) { W8.at = 0; g.pre = 0; return false; } if (st.v === v) { place(st); hud(st); } if (!lock || lock < performance.now()) lock = performance.now() + 95; return true;
}
const press = d => { held = d; buf = [{ a: 'move', d }, performance.now()]; }, waitTurn = () => { buf = [{ a: 'wait' }, performance.now()]; };
// 相手を待つ間に押した動きは、次の番に使う
function step() { if ($('sheet').hidden === false || !st) return; if (buf) { if (doAct(buf[0])) { buf = null; return; } if (!(st.ln && Link.done()) && performance.now() - buf[1] > 500) buf = null; } if (held !== null && !buf) doAct({ a: 'move', d: held }); }
$('pad').innerHTML = [7, 0, 1, 6, -1, 2, 5, 4, 3].map(d => d < 0 ? '<button class="c" data-w aria-label="その場で1回待つ">待つ</button>' : `<button data-d="${d}" aria-label="${['上', '右上', '右', '右下', '下', '左下', '左', '左上'][d]}"><svg viewBox="0 0 24 24" style="transform:rotate(${d * 45}deg)"><path d="M12 2.5l8 9h-5v9.5h-6v-9.5h-5Z"/></svg></button>`).join('');
$('pad').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); b.dataset.w !== undefined ? waitTurn() : press(+b.dataset.d); }); $('pad').addEventListener('contextmenu', e => e.preventDefault());
$('pad').addEventListener('click', e => { const b = e.target.closest('button'); if (b && e.detail === 0) { b.dataset.w !== undefined ? waitTurn() : press(+b.dataset.d); held = null; } });
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => { held = null; });
const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hitP = new T.Vector3();
$('view').addEventListener('pointerdown', e => { if (!st || !$('sheet').hidden) return; ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); if (!ray.ray.intersectPlane(plane, hitP)) return; const p = heroes[Link.seat].to, dx = Math.round(hitP.x) - p.x, dy = Math.round(hitP.z) - p.z; if (!dx && !dy) waitTurn(); else press((Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) + 8) % 8); });
const keys = new Set(), KD = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], q: [-1, -1], e: [1, -1], z: [-1, 1], c: [1, 1] }, kn = e => e.key.length === 1 ? e.key.toLowerCase() : e.key, keyDir = () => { let x = 0, y = 0; for (const k of keys) { x += KD[k][0]; y += KD[k][1]; } x = Math.sign(x); y = Math.sign(y); return DIRS.findIndex(([a, b]) => a === x && b === y); };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || !$('sheet').hidden) return; const k = kn(e); if (KD[k]) { e.preventDefault(); if (e.repeat) return; keys.add(k); setTimeout(() => { const d = keys.size ? keyDir() : DIRS.findIndex(([a, b]) => a === KD[k][0] && b === KD[k][1]); if (d >= 0) { press(d); if (!keys.size) held = null; } }, 45); } if (k === ' ') { e.preventDefault(); if (!e.repeat) waitTurn(); } });
addEventListener('keyup', e => { if (keys.delete(kn(e))) { const d = keys.size ? keyDir() : -1; held = d >= 0 ? d : null; } }); addEventListener('blur', () => keys.clear());

// ----- 案内 -----
const sheet = h => { $('sheet').hidden = !h; $('sheet').firstElementChild.innerHTML = h; };
const seg = (n, v, l) => `<div class="seg" role="group">${l.map(([k, t]) => `<button data-${n}="${k}" aria-pressed="${String(k) === String(v)}">${t}</button>`).join('')}</div>`;
const limNow = () => st?.lim ?? Link.want ?? 2000, SPANS = [[0, '同じ敵と戦う時'], [1, '部屋に敵がいる時']], spanNow = () => st?.span ?? Link.span, LIMS = [[1000, '1秒'], [2000, '2秒'], [3000, '3秒'], [0, 'なし']], SPD = [['fast', '早い'], ['mid', 'ふつう'], ['slow', 'おそい']]; let speed = 'mid';
function title(note = '') {
  sheet(`<h1>2人で潜る洞窟</h1><p>1部屋だけの試作です。離れている時は、それぞれ自由に歩けます。2人が同じ敵のそばにいる時だけ、時間が重なります。</p><div class="big"><button data-go="solo">1人で試す</button><button data-go="pair" class="sub">2台をつないで試す</button></div>${note ? `<p class="note">${note}</p>` : ''}<h2>相棒が決める早さ（1人で試す時）</h2>${seg('spd', speed, SPD)}<h2>相手を待つ時間（最大）</h2>${seg('lim', limNow(), LIMS)}<h2>時間が重なる時</h2>${seg('span', spanNow(), SPANS)}<p class="fine">街のデータや、遊んでいる人の記録には、つながっていません。</p>`);
}
Link.onWait = k => { if (started) return; const m = { look: '相手を待っています。もう1台でもこのページを開いて、「2台をつないで試す」を押してください。', found: '相手が見つかりました。つないでいます。', full: 'いま、ほかの2人が遊んでいます。終わるまで待つか、1人で試してください。', dead: 'この開き方では、2台をつなげませんでした。1人で試すことはできます。' }[k]; sheet(`<h1>${k === 'look' ? '相手を待っています' : 'つないでいます'}</h1><p>${m}</p><div class="big"><button data-go="home" class="sub">もどる</button></div>`); };
function begin() { started = true; sheet(''); $('hud').hidden = false; logs = []; say('敵をぜんぶ倒すと、おしまい'); say('敵の方へ動くと、たたかう'); }
function ending(G) {
  const l = W8.l, avg = l.length ? l.reduce((a, b) => a + b) / l.length : 0, win = G.over === 'win';
  sheet(`<h1>${win ? '部屋に、灯がともった' : '2人とも倒れてしまった'}</h1><div class="facts"><span><b>${sec(avg)}秒</b>待った時間（平均）</span><span><b>${sec(l.length ? Math.max(...l) : 0)}秒</b>いちばん長い待ち</span><span><b>${Link.bot || !Link.rtt.length ? 'なし' : sec(Link.rtt.reduce((a, b) => a + b) / Link.rtt.length) + '秒'}</b>通信の往復</span><span><b>${Math.round(fpsN / Math.max(.1, fpsT))}枚</b>1秒に描けた画面</span><span><b>${G.tn}回</b>2人で動いた番</span><span><b>${G.cnt[Link.seat]}回</b>あなたの時間切れ</span></div><p>待った時間は、あなたが動いてから、次に動けるまでの長さです。</p><div class="big"><button data-go="again">もう一度</button><button data-go="home" class="sub">はじめの画面へ</button></div><h2>相手を待つ時間（最大）</h2>${seg('lim', limNow(), LIMS)}<h2>時間が重なる時</h2>${seg('span', spanNow(), SPANS)}${Link.bot ? `<h2>相棒が決める早さ</h2>${seg('spd', speed, SPD)}` : ''}`);
}
$('conf').onclick = () => { if ($('sheet').hidden) sheet(`<h1>設定</h1><h2>相手を待つ時間（最大）</h2>${seg('lim', limNow(), LIMS)}<h2>時間が重なる時</h2>${seg('span', spanNow(), SPANS)}${Link.bot ? `<h2>相棒が決める早さ</h2>${seg('spd', speed, SPD)}` : '<p>変えると、2人とも同じ長さになります。</p>'}<div class="big"><button data-go="close">つづける</button><button data-go="home" class="sub">はじめの画面へ</button></div>`); };
$('sheet').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const { go, spd, lim, span } = b.dataset; if (spd || lim || span) { b.parentNode.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b)); if (spd) { speed = spd; if (Link.bot) Link.bot = spd; } else if (span) Link.setLim(limNow(), +span); else Link.setLim(+lim); return; }
  if (go === 'close') sheet(''); if (go === 'again') Link.retry(); if (go === 'home') home(); if (go === 'solo') { reset(); Link.solo(speed); }
  if (go === 'pair') { reset(); sheet('<h1>つないでいます</h1><p>少しお待ちください。</p><div class="big"><button data-go="home" class="sub">もどる</button></div>'); if (Link.dead || !await Link.ready) title('この開き方では、2台をつなげません。ClaudeのアプリかWebで、このページを開いてください。'); else Link.pair(); }
});
function reset() { st = null; seenV = 0; fpsN = fpsT = 0; Link.rtt = []; epoch = -1; started = false; lock = 0; W8.l = []; W8.at = 0; Link.shown = ''; for (const g of mobs.values()) actors.remove(g); mobs.clear(); }
function home() { Link.stop(); reset(); $('hud').hidden = true; title(); }

// ----- 毎コマの描画 -----
const camPos = new T.Vector3(16, 0, 11); let slow = 16, slowAt = 0, fpsN = 0, fpsT = 0, last = 0, cH = 8.6, cZ = 6.6;
function resize() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); } addEventListener('resize', resize); resize();
function turnTo(g, dt) { if (g.ang == null) return; let d = g.ang - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * 18); }
function move(g, dt, t) {
  const d = v3.copy(g.to).sub(g.position), l = d.length(); if (g.legs) { const w = l > .06 ? Math.sin(t * 20) * .9 : 0; g.legs[0].rotation.x = w; g.legs[1].rotation.x = -w; } if (l > .001) g.position.add(d.multiplyScalar(Math.max(Math.min(1, dt * 11 / Math.max(l, .6)), .08))); turnTo(g, dt);
  const b = g.body, hop = l > .06 ? Math.abs(Math.sin(t * 16)) * .09 : 0; g.lunge = Math.max(0, (g.lunge || 0) - dt * 7); const Z = Math.sin(g.lunge * Math.PI) * .42, ry = -g.rotation.y, lx = (g.lx || 0) * Z, lz = (g.lz || 0) * Z; b.position.set(lx * Math.cos(ry) + lz * Math.sin(ry), hop, -lx * Math.sin(ry) + lz * Math.cos(ry)); const q = Math.sin(t * 3 + g.to.x) * .03; b.scale.set(1 - q * .6, g.nap ? .72 + Math.sin(t * 2) * .04 : 1 + q, 1 - q * .6);
  if (g.arm) { g.swing = Math.max(0, (g.swing || 0) - dt * 2.9); const q = 1 - g.swing, ez = x => x * x * (3 - 2 * x), on = g.swing > 0, w = !on ? 0 : q < .25 ? ez(q / .25) : q < .55 ? 1 - 2 * ez((q - .25) / .3) : -1 + ez((q - .55) / .45); g.arm.rotation.y = w * 1.55; g.hand.rotation.z = on ? .75 - .7 * Math.min(1, q < .55 ? q * 4 : (1 - q) * 2.2) : .75; b.rotation.y = w * .4; }
  g.flash = Math.max(0, (g.flash || 0) - dt * 6); if (g.flash) b.scale.multiplyScalar(1 + g.flash * .2); b.rotation.x = g.fallen ? -1.4 : 0; if (g.fallen) b.position.y = .15; if (g.k) actFrame(g, b, dt, t, l);
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; if (now - last < 1000 && last) { if (st && !st.over) { fpsN++; fpsT += (now - last) / 1000; } slow += (now - last - slow) * .05; } last = now; if (document.hidden) return; if (slow > 30 && now - slowAt > 4000 && now > 4000 && R.getPixelRatio() > 1) { slowAt = now; R.setPixelRatio(Math.max(1, R.getPixelRatio() - .4)); resize(); } step(); const G = st, me = heroes[Link.seat], ot = heroes[1 - Link.seat];
  if (!G) { heroes[0].to.set(15, 0, 11); heroes[1].to.set(17, 0, 11); heroes.forEach((g, i) => { g.ang = i ? -.5 : .5; g.fallen = false; g.body.visible = true; g.lt.visible = false; g.position.copy(g.to); }); } else heroes.forEach((g, i) => { g.lt.visible = !!G.gone[i] && !G.wait; g.body.visible = !G.gone[i]; g.ring.visible = !G.gone[i]; });
  heroes.forEach((g, i) => { move(g, dt, t); lamps[i].position.set(g.position.x, 1.5, g.position.z + .5); lamps[i].visible = !(G?.wait && i !== Link.seat); g.ring.material.color.set(G?.ln && G.pd[i] ? 0x9dffb0 : G?.ln ? 0xfff0b8 : 0xffa94a); }); for (const g of mobs.values()) move(g, dt, t);
  const on = G?.ln, D2 = me.position.distanceTo(ot.position); link.material.opacity += ((on ? .55 + Math.sin(t * 4) * .15 : 0) - link.material.opacity) * Math.min(1, dt * 6); link.position.set((me.position.x + ot.position.x) / 2, .04, (me.position.z + ot.position.z) / 2); link.scale.setScalar(D2 / 2 + 1);
  const pd = on && Link.done(); mark.visible = !!pd && !me.swing; if (mark.visible) mark.position.set(me.to.x, 1.75 + Math.sin(t * 6) * .06, me.to.z);
  const lim = G?.lim, left = barAt && lim ? Math.max(0, 1 - (now - barAt) / lim) : on ? 1 : 0; $('time').lastElementChild.firstElementChild.style.width = `${left * 100}%`;
  for (let i = fxs.length - 1; i >= 0; i--) { const q = fxs[i]; q.t += dt * 4; q.g.scale.setScalar(Math.max(.01, 1 - q.t)); if (q.t >= 1) { actors.remove(q.g); fxs.splice(i, 1); } } for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt * 1.8; q.v[1] -= dt * 7; q.m.position.x += q.v[0] * dt; q.m.position.y = Math.max(.03, q.m.position.y + q.v[1] * dt); q.m.position.z += q.v[2] * dt; q.m.scale.multiplyScalar(1 - dt * 2.4); if (q.t >= 1) { fx.remove(q.m); q.m.material.dispose(); parts.splice(i, 1); } } for (let i = arcs.length - 1; i >= 0; i--) { const q = arcs[i]; q.t += dt * 5; q.m.material.opacity = .75 * (1 - q.t); if (q.t >= 1) { fx.remove(q.o); arcs.splice(i, 1); } }
  for (const g of herbs.values()) { g.position.y = .06 + Math.sin(t * 2.4 + g.position.x) * .04; g.rotation.y = t * .8; }
  camPos.lerp(G ? me.position : v3.set(16, 0, 11), 1 - Math.pow(.001, dt)); const tall = innerWidth < innerHeight, k = tall ? 1.6 : 1; cH += (7.4 * k - cH) * .12; cZ += (6.4 * k - cZ) * .12; shake = Math.max(0, shake - dt * .6); const sx = (Math.random() - .5) * shake; cam.position.set(camPos.x + sx, cH, camPos.z + cZ); cam.lookAt(camPos.x + sx, .2, camPos.z);
  sun.position.set(camPos.x - 5, 11, camPos.z + 4); sun.target.position.copy(camPos); sc.fog.near = cH + 5; sc.fog.far = cH + 20; R.render(sc, cam);
}
title(); requestAnimationFrame(frame);
