// ===== 広い部屋：家の中から入れる、外から見るより広い部屋。好きに飾れる =====
// 外の家（D.home の b u p）には、いっさい触らない。部屋は D.home.r = { b: ブロック, p: 家具と飾り, f: 床, w: 壁, k: 広さの段階 }
// 部屋にいるあいだだけ RM が入り、home.js の inLot と cellI が、部屋のマスを指す。ふだんの家を読み書きする所は、flat() で包むか inLot0 を使う
const ROOMP = 420, ROOMN = 70, ROOMI = 5, ROOMZ = [[10, 8, 7], [14, 10, 8], [20, 14, 8], [24, 16, 9], [28, 18, 10]]; // 通信で使う番号の始まりと数、置く区画、段階ごとの [幅, 奥行き, 高さ]
const RFLOOR = ['g', 'i', 'g!', 'i(', 'h', 'n', 'l', 'k', 'm', 'b', 'z', 'x'], RWALL = ['c', 'd', 'e', 'f', 'd!', 'd#', 'd$', 'e%', 'e(', 'f)', 'f*', 'c+', 'f,', 'g', 'i', 'g!', 'i!', 'i#', 'i$', 'i%', 'h', 'k', 'l', 'm', 'm!'].filter(k => BID.has(k));
const roomSize = k => { const [w, d, h] = ROOMZ[k]; return { x0: 8 - w / 2, x1: 8 + w / 2, z0: 8 - d / 2, z1: 8 + d / 2, h }; }, inRoom = (s, x, y, z) => y >= 0 && y < s.h && x >= s.x0 && x < s.x1 && z >= s.z0 && z < s.z1;
const roomProp = k => k !== 'stall'; // 店の台は外の家だけ。お店の品の数え方が、外の家を見ているため
function cleanRoom(r) { // 形を確かめる。おかしければ null
  if (typeof r === 'string') { if (r.length >= 30000) return null; try { r = JSON.parse(r); } catch (e) { return null; } } if (!r || typeof r !== 'object' || Array.isArray(r)) return null; const k = pickN(r.k, ROOMZ.length, 0), s = roomSize(k);
  return { b: typeof r.b === 'string' && r.b.length <= 14000 ? r.b : '', p: cleanProps(r.p, (x, y, z) => inRoom(s, x, y, z)).filter(p => roomProp(p[0])), f: RFLOOR.includes(r.f) ? r.f : 'g', w: RWALL.includes(r.w) ? r.w : 'c', k, ...(cleanChums(r.m).length ? { m: cleanChums(r.m) } : {}) }; // m：部屋で暮らす友達（chum.js）
}
const packRoom = r => { const q = cleanRoom(r), s = q ? JSON.stringify(q) : ''; return s.length < 30000 ? s : ''; }; // 街に送る形
const roomP = () => cleanRoom(D.home?.r)?.p || [], homeP = () => cleanProps(D.home?.p);
const allP = () => !BM.on || BM.co != null ? [...homeP(), ...roomP()] : BM.rm ? [...BM.p, ...homeP()] : [...BM.p, ...roomP()]; // 自分が飾っている物の全部。外と部屋の両方で数えないと、同じ宝や家具を2つ置けてしまう
const roomHash = id => { let s = 7; for (const c of String(id)) s = (s * 31 + c.charCodeAt(0)) % 1000003; return s; };

// ----- 出入り -----
const roomOwner = () => RM && (RM.id === D.pid ? myHome() : SH.homes.find(h => h.id === RM.id));
function roomHome() { const o = roomOwner(), r = o && cleanRoom(o.r); return r && { id: o.id, by: o.by, hn: o.hn, b: '', u: '', p: r.p, t: 0, v: `m${o.v}|${r.f}${r.w}${r.k}`, a: roomArr(r.b), rm: r }; }
const roomArr = b => unpack16(b, RMAX), roomCan = h => !!h && h.co === undefined && !h.rm && (h.id === D.pid ? !!D.home : !!cleanRoom(h.r) && !twHid(h.id));
function setRoom(id, k) { const s = roomHash(id); RM = { id, ...roomSize(k), d: 1 + s % 12 }; HM.page = ROOMP + (s >> 4) % ROOMN; }
function hillClear() { for (const v of HM.view.values()) { HM.group.remove(v.g); wipe(v.g); } HM.view.clear(); HM.inside = HM.inIdx = HM.deep = null; solid = []; goal = null; }
const roomDoor = () => { const [x, z] = lotAt(ROOMI); return [x + 4, z + RM.z1 * HB - .75]; };
function toRoom(id) {
  const mine = id === D.pid, first = mine && D.home && !D.home.r; if (!mine && !roomCan(SH.homes.find(h => h.id === id)) || mine && !D.home) return;
  if (mine) { const r = cleanRoom(D.home.r) || { b: '', p: [], f: 'g', w: 'c', k: 0 }; if (!D.home.r || rankN() > r.k) { r.k = Math.max(r.k, Math.min(rankN(), ROOMZ.length - 1)); D.home.r = r; D.home.v = Date.now(); save(); sendHome(); } chSync(); }
  const r = cleanRoom(mine ? D.home.r : SH.homes.find(h => h.id === id).r); if (!r) return; HM.on = true; hillClear(); setRoom(id, r.k); const [x, z] = roomDoor(); me.position.set(x, 0, z - .3); me.ang = Math.PI; camT.copy(roomEye(me.position)); buildTown(); me.rotation.y = me.ang; townHud(); tell(true); SFX.floor();
  if (first) say('灯をかざすと、壁が遠のいていく。灯のとどくところまでが、この家の中だ', 'good');
}
const eyeV = new T.Vector3(), roomEye = p => eyeV.set(p.x, p.y, Math.min(p.z, roomDoor()[1] - 1.5)); // 入口に立っても、画面の下半分が外の暗がりにならないように
function leaveRoom() { const id = RM?.id; if (!id) return; roomOff(); toHill(id); }
function roomOff() { if (!RM) return; hillClear(); RM = null; HM.page = 0; } // 丘や街へ移る前に、必ず通る
function roomRefresh() { // 持ち主が模様がえをしたら、中にいる人にもすぐ見える
  const h = roomHome(); if (!h) { const id = RM.id; roomOff(); return rankOf(id) < 0 ? toTown() : toHill(id); } if (h.rm.k !== RM.k0) { Object.assign(RM, roomSize(h.rm.k), { k0: h.rm.k }); } drawHome(h, ROOMI); HM.inside = HM.inIdx = null; hillSpots();
}
function roomSpots() {
  const [x, z] = roomDoor(), mine = RM.id === D.pid; spotsT = [{ id: 'rout', x, z: z + .2, r: 1 }]; HM.signs.push(sign('外へ', x, .55, z + .75)); if (mine) { const dx = Math.min(2.2, (RM.x1 - RM.x0) * HB / 2 - .8); spotsT.push({ id: 'rmake', x: x - dx, z: z + .1, r: 1 }); HM.signs.push(sign('模様がえ', x - dx, .55, z + .75)); if (chHome().length) { spotsT.push({ id: 'rpal', x: x + dx, z: z + .1, r: 1 }); HM.signs.push(sign('友達の名札', x + dx, .55, z + .75)); } }
}
function roomLight() { TS.background.set(0x1a1220); TS.fog.color.set(0x1a1220); themi.color.set(0xfff0dc); themi.groundColor.set(0x9a7a64); themi.intensity = 1.35; tsun.color.set(0xffe0b0); tsun.intensity = 1.5; } // いつでも灯のともった色。昼と夜は、窓だけが変わる
function roomNear() { return HM.on && !RM && HM.page < COP && HM.inside && roomCan(HM.inside.h) ? { t: 'room', h: HM.inside.h } : null; }
Object.assign(LABEL, { room: '奥の部屋へ', rout: '外へ出る', rmake: '模様がえをする' });

// ----- 部屋の形。壁は内側からだけ見えるので、カメラの手前の壁は消えて見える -----
function roomShell(r) {
  const [x, z] = lotAt(ROOMI), s = roomSize(r.k), g = grp(), P = [], N = [], U = [], K = []; g.position.set(x, .03, z); const F = BDEF[BID.get(r.f)], W = BDEF[BID.get(r.w)];
  const quad = (ps, n, t, sh) => { for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...ps[i].map(v => v * HB)); N.push(...n); U.push(...uvOf(t, ...UVS[i])); K.push(sh[i], sh[i], sh[i]); } }, e = (v, a, b) => v === a || v === b ? .72 : 1, yk = y => .74 + .26 * Math.min(1, y / 2);
  for (let a = s.x0; a < s.x1; a++) for (let b = s.z0; b < s.z1; b++) quad([[a, 0, b + 1], [a + 1, 0, b + 1], [a + 1, 0, b], [a, 0, b]], [0, 1, 0], F.t, [[a, b + 1], [a + 1, b + 1], [a + 1, b], [a, b]].map(([p, q]) => Math.min(e(p, s.x0, s.x1), e(q, s.z0, s.z1))));
  for (let y = 0; y < s.h; y++) { const sh = [yk(y), yk(y), yk(y + 1), yk(y + 1)];
    for (let a = s.x0; a < s.x1; a++) { quad([[a, y, s.z0], [a + 1, y, s.z0], [a + 1, y + 1, s.z0], [a, y + 1, s.z0]], [0, 0, 1], W.s, sh); quad([[a + 1, y, s.z1], [a, y, s.z1], [a, y + 1, s.z1], [a + 1, y + 1, s.z1]], [0, 0, -1], W.s, sh); }
    for (let b = s.z0; b < s.z1; b++) { quad([[s.x0, y, b + 1], [s.x0, y, b], [s.x0, y + 1, b], [s.x0, y + 1, b + 1]], [1, 0, 0], W.s, sh); quad([[s.x1, y, b], [s.x1, y, b + 1], [s.x1, y + 1, b + 1], [s.x1, y + 1, b]], [-1, 0, 0], W.s, sh); } }
  const q = new T.BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', K, 3]]) q.setAttribute(k, new T.Float32BufferAttribute(v, n)); const m = new T.Mesh(q, new T.MeshLambertMaterial({ map: ATL, vertexColors: true })); m.receiveShadow = true; m.baked = true; g.add(m);
  // はば木、柱、玄関の敷物。どれも飾りで、こわしても材料にはならない
  const f = grp(); f.body = grp(); f.add(f.body); f.legs = []; const b = (...a) => add(f.body, 'box', ...a), X0 = s.x0 * HB, X1 = s.x1 * HB, Z0 = s.z0 * HB, Z1 = s.z1 * HB, H = s.h * HB, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
  b(0x6b4028, cx, .07, Z0 - .04, X1 - X0 + .2, .14, .12); for (const k of [X0 - .04, X1 + .04]) b(0x6b4028, k, .07, cz, .12, .14, Z1 - Z0 + .2); b(0x6b4028, cx, H, Z0 - .05, X1 - X0 + .3, .14, .18); for (const k of [X0 - .05, X1 + .05]) { b(0x6b4028, k, H, cz, .18, .14, Z1 - Z0 + .2); b(0x6b4028, k, H / 2, Z0 - .05, .2, H, .2); }
  b(0x8a5a34, cx, .02, Z1 - .5, 1.7, .03, .9); b(0xd9a25a, cx, .03, Z1 - .5, 1.4, .03, .64); const q2 = bake(f); q2.traverse(o => { o.castShadow = false; }); g.add(q2); return g;
}

// ----- 床と壁をえらぶ。ブロックは増えないので、ぬるのと同じく無料 -----
function shellView() {
  const r = cleanRoom(D.home.r), row = (l, v, k) => `<div class="osw">${l.map(c => swatch(c, BDEF[BID.get(c)].n.replace('しっくい', '').replace(/の$/, ''), c === v, k)).join('')}</div>`; sheet(`${head('床と壁')}<h3>床</h3>${row(RFLOOR, r.f, 'rf')}<h3>壁</h3>${row(RWALL, r.w, 'rw')}`); for (const c of $('sheet').querySelectorAll('[data-sw]')) tileTo(c, +c.dataset.sw);
}
$('sheet').addEventListener('click', e => {
  const q = e.target.closest('button')?.dataset; if (!q || S) return; if (q.room) { sheet(''); return toRoom(q.room); } if (!q.rf && !q.rw || !BM.rm) return; const r = cleanRoom(D.home.r); if (q.rf && RFLOOR.includes(q.rf)) r.f = q.rf; if (q.rw && RWALL.includes(q.rw)) r.w = q.rw; D.home.r = r; BM.dirty = true; save(); beep(480, .05); redrawLot(); keepScroll(shellView);
});
$('bshell').onclick = () => { if (BM.rm) shellView(); };
$('broom').onclick = () => { closeBuild(); toRoom(D.pid); openBuild('room'); }; // 外の家を建てる画面から、部屋の模様がえへ
function roomMap(c, g, u) { // 部屋にいるときの地図。部屋の形と、出口と、飾り
  const W = RM.x1 - RM.x0, H = RM.z1 - RM.z0, k = Math.min(c.width / (W + 3), c.height / (H + 3)), [lx, lz] = lotAt(ROOMI), X = x => c.width / 2 + ((x - lx) / HB - 8) * k, Z = z => c.height / 2 + ((z - lz) / HB - 8) * k; g.fillStyle = '#c99a62'; g.strokeStyle = '#fbf3e2'; g.lineWidth = 2 * u; g.beginPath(); g.rect(c.width / 2 - W * k / 2, c.height / 2 - H * k / 2, W * k, H * k); g.fill(); g.stroke();
  const dot = (col, x, z, r) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Z(z), r, 0, 7); g.fill(); }; for (const p of HM.view.get(ROOMI)?.h?.p || []) dot('#7a4c30', lx + (p[1] + .5) * HB, lz + (p[3] + .5) * HB, k * .4); const [dx, dz] = roomDoor(); dot('#ffd98a', dx, dz + .5, 4 * u); for (const o of NET.others.values()) if (o.g?.visible) dot('#9fe8ff', o.g.position.x, o.g.position.z, 3.5 * u); dot('#fff', me.position.x, me.position.z, 5.5 * u); dot('#ef5a3c', me.position.x, me.position.z, 4 * u);
}
