// ===== 遠くの景色：街と丘のまわりの山なみ、洞窟の森のうしろにそびえる岩山。見た目だけで、歩く所や当たりにはさわらない =====
// 山なみは、どのカメラから見ても、いつも同じ遠さにある絵。いちばん先に、奥ゆきを付けずに描くので、街の物に重なることはない。色は空の色とまぜるので、昼も、夜も、長い夜も、森の暗がりも、空に合う
const FAR = { g: null, tilt: 0, s: 0, z: 0, beam: [] };
const FARC = { 昼: [0x6f9fbc, 0xf4fbff, 0x4f8f86], 夕方: [0xa86a86, 0xffe6cc, 0x7d5468], 朝: [0xb08aa6, 0xfff4ea, 0x86818c], 夜: [0x24386a, 0x7f97cf, 0x101c38] }; // 岩、雪、森
const FARM = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { bg: { value: new T.Color() }, a: { value: new T.Color() }, b: { value: new T.Color() }, c: { value: new T.Color() }, v: { value: 1 }, o: { value: new T.Vector3() } },
  vertexShader: 'attribute vec3 k;attribute vec2 h;uniform vec3 o;varying vec3 q;varying vec2 w;void main(){q=k;w=h;gl_Position=projectionMatrix*viewMatrix*vec4((modelMatrix*vec4(position,1.)).xyz+cameraPosition+o,1.);}', // k: 岩、雪、森のどれか。h: 空へのとけこみ、面の明るさ
  fragmentShader: 'uniform vec3 bg,a,b,c;uniform float v;varying vec3 q;varying vec2 w;void main(){gl_FragColor=vec4(mix(bg,(a*q.x+b*q.y+c*q.z)*w.y,w.x*v),1.);\n#include <colorspace_fragment>\n}' });
const farRnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
function peak(out, r, x, y0, z, w, h, o) { // 角ばった山を1つ。out(三角形の3点, 高さの割合, 雪か)
  const n = o.n || 7, rows = o.rows || [[0, 1], [.34, .7], [.66, .34]], a0 = r() * 6.28, P = rows.map(([t, s], j) => Array.from({ length: n }, (_, i) => { const a = a0 + (i + (j % 2) * .5) / n * 6.283, q = s * (.84 + r() * .32); return [x + Math.cos(a) * w * q, y0 + h * (t + (j ? (r() - .5) * .14 : 0)), z + Math.sin(a) * w * q * (o.deep || .7)]; })), top = [x + (r() - .5) * w * .12, y0 + h, z];
  const put = (a, b, c, t) => out([a, b, c], t, (a[1] + b[1] + c[1]) / 3 > y0 + h * (o.snow ?? 9)); // 向きは、外から見て左まわり
  for (let j = 0; j < P.length; j++) for (let i = 0; i < n; i++) { const A = P[j], i2 = (i + 1) % n, B = P[j + 1]; if (!B) { put(A[i2], A[i], top, 1); continue; } if (j % 2) { put(A[i2], A[i], B[i2], j); put(A[i], B[i], B[i2], j); } else { put(A[i2], A[i], B[i], j); put(A[i2], B[i], B[i2], j); } }
}
function farGeo(list) { // 三角形の集まりを、1つの形に
  const P = [], K = [], H = []; for (const [ps, k, h, s] of list) ps.forEach((p, i) => { P.push(...p); K.push(...k); H.push(h[i], s); }); const g = new T.BufferGeometry(); for (const [n, a, c] of [['position', P, 3], ['k', K, 3], ['h', H, 2]]) g.setAttribute(n, new T.Float32BufferAttribute(a, c)); return g;
}
const faceN = (() => { const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); return ps => { a.set(...ps[0]); b.set(...ps[1]).sub(a); c.set(...ps[2]).sub(a); return b.cross(c).normalize(); }; })();
function farMake() { // 高さは、カメラの高さを 0 とした値
  const g = FAR.g = grp(), L = [], shade = ps => { const n = faceN(ps); return .84 + Math.max(0, n.x * -.62 + n.y * .5 + n.z * .6) * .4; }, mist = (y, lo, hi) => smooth(lo, hi, y);
  const range = (seed, D0, n, w, hh, base, lo, hi, op, snow) => { const r = farRnd(seed), l = []; for (let i = 0; i < n; i++) { const a = (i + .5 + (r() - .5) * .7) / n * 6.283, d = D0 + r() * 6, h = hh * (.62 + r() * .5); l.push([d, a, h]); } l.sort((p, q) => q[0] - p[0]); for (const [d, a, h] of l) peak((ps, t, s) => L.push([ps, s ? [0, 1, 0] : [1, 0, 0], ps.map(p => mist(p[1], lo, hi) * op), shade(ps)]), r, Math.sin(a) * d, base, -Math.cos(a) * d, w * (.8 + r() * .5), h, { snow }); };
  range(11, 78, 36, 15, 17, -19, -15, -5, .62, .68); range(29, 66, 36, 11, 9.5, -17.5, -15, -8, .78, 9); // 奥の雪の山と、手前の低い山
  const far = L.splice(0); // ここまでが山、ここからが森
  { const r = farRnd(47), l = [], hgt = a => -11.6 + Math.sin(a * 5 + 1) * .9 + Math.sin(a * 12) * .5, D1 = 56, at = (a, y, d = D1) => [Math.sin(a) * d, y, -Math.cos(a) * d], M = 144; // 森の丘と、その上の小さな木
    for (let i = 0; i < 360; i++) l.push([(i + r() * .8) / 360 * 6.283, .9 + r() * .9]); for (const [a, h] of l) { const y = hgt(a) - .5, w = .34 + h * .18; for (const [q, s] of [[-1, 1.1], [1, .86]]) L.push([q < 0 ? [at(a - w / D1, y), at(a, y - .1), at(a, y + h)] : [at(a, y - .1), at(a + w / D1, y), at(a, y + h)], [0, 0, 1], [.66, .66, .78], s]); }
    for (let i = 0; i < M; i++) { const a = i / M * 6.283, b = (i + 1) / M * 6.283, p = at(a, hgt(a)), q = at(b, hgt(b)), u = at(a, -17), v = at(b, -17), s = .95 + r() * .12; L.push([[u, v, q], [0, 0, 1], [0, 0, .72], s], [[u, q, p], [0, 0, 1], [0, .72, .72], s]); } }
  for (const [l, o] of [[far, -9], [L, -7]]) { const m = new T.Mesh(farGeo(l), FARM); m.renderOrder = o; m.frustumCulled = false; g.add(m); }
  const C2 = []; caveRock((ps, t) => C2.push([ps, [.55, 0, .45], ps.map(p => mist(p[1], -1, 7) * .95), shade(ps)])); const c = FAR.cm = new T.Mesh(farGeo(C2), FARM); c.renderOrder = -8; c.frustumCulled = false; g.add(c); // 丘から見た、洞窟の岩山
  FAR.cg = beam(g, 0, 0, 0, 6, 9);
}
function caveRock(out) { // 洞窟のうしろの岩山。まん中の高い峰と、よりそう峰
  const r = farRnd(83), R2 = [[0, 1], [.3, .76], [.58, .46], [.8, .22]]; for (const [x, z, w, h] of [[2.6, -6, 6, 14.5], [-5.2, -5, 5.6, 9.6], [8.6, -4.4, 5, 7.6], [-10.2, -3.4, 4.4, 5.6], [-1.6, -3.4, 4.4, 10.8]]) peak(out, r, x, -4, z, w, h + 4, { n: 7, deep: .72, rows: R2 });
}
function beam(p, x, y, z, w, h) { const s = new T.Sprite(new T.SpriteMaterial({ map: haloT, color: 0x3fe8d8, blending: T.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(x, y, z); s.scale.set(w, h, 1); s.w = w; p.add(s); return s; }
function farRock(g, keep) { // 森の奥に置く、本物の岩山
  const P = [], K = [], a = new T.Color(), lo = new T.Color(0x2f4f52), hi = new T.Color(0x76828c); caveRock(ps => { const y = (ps[0][1] + ps[1][1] + ps[2][1]) / 3; a.copy(lo).lerp(hi, smooth(0, 12, y)).multiplyScalar(.92 + Math.abs(Math.sin(y * 9 + ps[0][0] * 5)) * .16); for (const p of ps) { P.push(...p); K.push(a.r, a.g, a.b); } });
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('color', new T.Float32BufferAttribute(K, 3)); b.computeVertexNormals(); const m = new T.Mesh(b, mat(0xffffff, { vertexColors: true })); m.position.set(0, 0, CVZ - 2.5); g.add(keep(m, 1));
  FAR.beam = [beam(g, 0, 3.4, CVZ + .6, 5.5, 8), beam(g, 2.2, 8.6, CVZ - 4.5, 7, 7)];
}
function farAt(t, hill) { // 山なみの置き場所と色。hill は、丘を歩いているとき（街のかわりに、岩山を遠くに見せる）
  if (!FAR.g) farMake(); const g = FAR.g, c = cam.position, u = FARM.uniforms, s = SKY(HOUR()), [p, q, w] = FARC[s.n], dx = -(c.x - (HM.on ? HC[0] : 0)) * .12, dy = hill ? -10 : 0; if (g.parent !== TS) TS.add(g); g.visible = !RM && !HM.dark; FAR.cm.visible = FAR.cg.visible = !!hill;
  u.o.value.set(dx, dy, 0); u.bg.value.copy(TS.background); u.a.value.set(p); u.b.value.set(q); u.c.value.set(w); u.v.value = NG.on ? .55 : 1 - (HM.on ? 0 : FR.k * .75);
  const o = (s.night ? .5 : .26) * (calm ? 1 : 1 + Math.sin(t * .7) * .18); FAR.beam.forEach((b, i) => { b.material.opacity = o * (i ? .55 : 1) * (1 - FR.k * .6); });
  if (hill) { FAR.cm.position.set(-dx * .5, -9.5, -54); FAR.cm.scale.setScalar(.62); FAR.cg.position.set(c.x + dx * .5, c.y + dy - 6.5, c.z - 50); FAR.cg.material.opacity = o; }
}
const farHid = [];
function farStep(dt, t) { // 描く直前に、毎回よぶ。カメラを少し上へ向けて、遠くが見えるようにする
  const walk = HM.on && !RM && !HM.dark, tall = innerWidth < innerHeight ? .05 : 0, want = RM || HM.dark || NG.on || HM.inside ? 0 : ((HM.on ? .18 : .15) + tall) * (1 - FAR.s * .5); const vz = (me.position.z - FAR.z) / Math.max(dt, .001); FAR.z = me.position.z; FAR.s += ((vz > 1.5 ? 1 : 0) - FAR.s) * Math.min(1, dt); /* 手前へ歩き続けるときは、足もとの先が見えるように、少しずつ戻す */ FAR.tilt += (want - FAR.tilt) * Math.min(1, dt * 2.5); if (FAR.tilt > .001) { cam.rotateX(FAR.tilt); cam.updateMatrixWorld(); }
  farAt(t, walk); if (walk) for (const o of TS.children) if (o.visible && o.position.z < 42 && o !== FAR.g && o !== HM.group && !o.isLight) { o.visible = false; farHid.push(o); } // 丘の後ろに、街が宙に浮いて見えないように
}
function farDone() { for (const o of farHid) o.visible = true; farHid.length = 0; } // 描き終えたら、すぐ戻す
// ----- 街と丘をつなぐ橋。どちらの端からも伸びて、もやの中へ消える。見た目だけで、歩く範囲は変わらない -----
function roadOut(p, x, z0, dir, w) { // z0 から dir（1 は南、-1 は北）へ。w は道の幅の半分
  const L = 15, P = [], N = [], K = [], c = new T.Color(), box = (col, bx, y, z, sx, sy, sz) => { c.set(col); const g = G.box.toNonIndexed(), a = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < a.count; i++) { const q = z + a.getZ(i) * sz; P.push(x + bx + a.getX(i) * sx, y + a.getY(i) * sy, z0 + dir * q); N.push(n.getX(i), n.getY(i), n.getZ(i) * dir); K.push(c.r, c.g, c.b, 1 - smooth(L * .3, L, q)); } g.dispose(); };
  for (let i = 0; i * .5 < L; i++) box(i % 2 ? 0xecd6a6 : 0xe2c993, 0, -.06, i * .5 + .25, w * 2, .16, .5); // 道と同じ色の板
  for (const k of [-1, 1]) { box(0x7a4f32, k * w, -.1, L / 2, .14, .3, L); for (let i = 0; i < 6; i++) box(0x7a4f32, k * w, .3, 1 + i * 2.6, .12, .8, .12); for (let i = 0; i < 5; i++) box(0xa9743f, k * w, .56, 2.3 + i * 2.6, .07, .08, 2.6); }
  const b = new T.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', K, 4]]) b.setAttribute(n, new T.Float32BufferAttribute(a, s)); if (dir < 0) { for (const a of Object.values(b.attributes)) for (let i = 0; i < a.count; i += 3) for (let j = 0; j < a.itemSize; j++) { const t = a.array[(i + 1) * a.itemSize + j]; a.array[(i + 1) * a.itemSize + j] = a.array[(i + 2) * a.itemSize + j]; a.array[(i + 2) * a.itemSize + j] = t; } } // 裏返しを直す
  const g = grp(), m = new T.Mesh(b, mat(0xffffff, { vertexColors: true, transparent: true })); m.receiveShadow = true; g.add(m); g.road = m;
  for (const i of [0, 2, 4]) for (const k of [-1, 1]) { const q = 1 + i * 2.6, v = 1 - smooth(L * .4, L * 1.1, q), z = z0 + dir * q; add(g, 'ball', glow(0xffd98a, v), x + k * w, .8, z, .11); halo(g, 0xffb860, x + k * w, .8, z, 1.5); g.children.at(-1).material.opacity = v * .65; } // 小さな灯
  p.add(g); return g;
}
cam.far = 170; cam.updateProjectionMatrix();
