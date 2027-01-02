// ===== 広い部屋：家に入ると、ひとりでに移る、外から見るより広い部屋。好きに飾れる =====
// 外の家のブロック（D.home の b u）には、いっさい触らない。家具（p）は、家の中にある物だけ、部屋へ移す（carryIn）。部屋は D.home.r = { b: ブロック, p: 家具と飾り, f: 床, w: 壁, k: 広さの段階 }
// 部屋にいるあいだだけ RM が入り、home.js の inLot と cellI が、部屋のマスを指す。ふだんの家を読み書きする所は、flat() で包むか inLot0 を使う
const ROOMP = 420, ROOMN = 70, ROOMI = 5, ROOMZ = [[10, 8, 7], [14, 10, 8], [20, 14, 8], [24, 16, 9], [28, 18, 10]]; // 通信で使う番号の始まりと数、置く区画、段階ごとの [幅, 奥行き, 高さ]
const RFLOOR = ['g', 'i', 'g!', 'i(', 'h', 'n', 'l', 'k', 'm', 'b', 'z', 'x'], RWALL = ['c', 'd', 'e', 'f', 'd!', 'd#', 'd$', 'e%', 'e(', 'f)', 'f*', 'c+', 'f,', 'g', 'i', 'g!', 'i!', 'i#', 'i$', 'i%', 'h', 'k', 'l', 'm', 'm!'].filter(k => BID.has(k));
const roomSize = k => { const [w, d, h] = ROOMZ[k]; return { x0: 8 - w / 2, x1: 8 + w / 2, z0: 8 - d / 2, z1: 8 + d / 2, h }; }, inRoom = (s, x, y, z) => y >= 0 && y < s.h && x >= s.x0 && x < s.x1 && z >= s.z0 && z < s.z1;
const roomProp = k => k !== 'stall'; // 店の台は外の家だけ。お店の品の数え方が、外の家を見ているため
function cleanRoom(r) { // 形を確かめる。おかしければ null
  if (typeof r === 'string') { if (r.length >= 30000) return null; try { r = JSON.parse(r); } catch (e) { return null; } } if (!r || typeof r !== 'object' || Array.isArray(r)) return null; const k = pickN(r.k, ROOMZ.length, 0), s = roomSize(k);
  return { b: typeof r.b === 'string' && r.b.length <= 14000 ? r.b : '', p: cleanProps(r.p, (x, y, z) => inRoom(s, x, y, z)).filter(p => roomProp(p[0])), f: RFLOOR.includes(r.f) ? r.f : 'g', w: RWALL.includes(r.w) ? r.w : 'c', k, s: pickN(r.s, 4, (r.f !== undefined && r.f !== 'g' && RFLOOR.includes(r.f) ? 1 : 0) | (r.w !== undefined && r.w !== 'c' && RWALL.includes(r.w) ? 2 : 0)), ...(cleanChums(r.m).length ? { m: cleanChums(r.m) } : {}) }; // s：自分でえらんだ所（1 床、2 壁）。えらんでいなければ、外の家に合わせる。m：部屋で暮らす友達（chum.js）
}
const packRoom = r => { const q = cleanRoom(r), s = q ? JSON.stringify(q) : ''; return s.length < 30000 ? s : ''; }; // 街に送る形
const roomP = () => cleanRoom(D.home?.r)?.p || [], homeP = () => cleanProps(D.home?.p);
const allP = () => !BM.on || BM.co != null ? [...homeP(), ...roomP()] : BM.rm ? [...BM.p, ...homeP()] : [...BM.p, ...roomP()]; // 自分が飾っている物の全部。外と部屋の両方で数えないと、同じ宝や家具を2つ置けてしまう
const roomHash = id => { let s = 7; for (const c of String(id)) s = (s * 31 + c.charCodeAt(0)) % 1000003; return s; };

// ----- 外の家を読みとって、部屋に写す。形は写さず、雰囲気（壁と床、窓の数と場所、屋根の色）だけ -----
// 外の家のデータは、ここでは変えない。計算は、ふだんの家のマス（RM が空のとき）でするので、必ず flat() で包む
const LOOKS = new Map(), SIDE4 = [[0, -1, 'b'], [0, 1, 'f'], [-1, 0, 'l'], [1, 0, 'r']]; // 奥、手前、左、右
const roofAt = (v, x, k, z) => { for (let y = k + 3; y < HH; y++) if (solidAt(v, x, y, z)) return true; return false; };
function indoor(v, x, k, z) { // 屋根があって、まわりがほとんど壁か。home.js の inHouse と同じ見方で、少しきびしくして、軒下の物を「中」と思わないようにする
  if (!roofAt(v, x, k, z)) return false; let n = 0; for (let i = 0; i < 16; i++) { const c = Math.cos(i * .3927), s = Math.sin(i * .3927); for (let r = .5; r < 23; r += .5) { const X = Math.floor(x + .5 + c * r), Z = Math.floor(z + .5 + s * r); if (X < 0 || Z < 0 || X >= HN || Z >= HN) break; if (solidAt(v, X, k + 1, Z) || solidAt(v, X, k + 2, Z)) { n++; break; } } } return n >= 12;
}
const standAt = (v, x, k, z) => solidAt(v, x, k - 1, z) && !solidAt(v, x, k, z) && !solidAt(v, x, k + 1, z) && !solidAt(v, x, k + 2, z);
function houseLook(h) {
  const key = `${h.b}|${h.u}|${JSON.stringify(h.p.filter(p => p[0] === 'window'))}`; if (LOOKS.has(key)) return LOOKS.get(key); const L = flat(() => lookOf(h)); if (LOOKS.size > 11) LOOKS.clear(); LOOKS.set(key, L); return L;
}
function lookOf(h) { // { f 床, w 壁, roof 屋根の色, x0 x1 z0 z1 家の中の広さ, win: [[面, まんなか(0〜1), はば, 下の高さ, 高さ]], in: 家の中か, ways: 上と下へ行ける所 }
  const v = { a: homeArr(h.b, h.u, h.id) }, In = new Map(), out = { f: '', w: '', roof: 0, win: [], in: In, ways: {} }, top = (c, m) => { let b = '', n = m; for (const [k, q] of c) if (q > n) { n = q; b = k; } return b; }, up = (c, k) => c.set(k, (c.get(k) || 0) + 1);
  const R = new Map(); for (let i = 0; i < GND; i++) { const B = BDEF[v.a[i]]; if (B?.k === 'slope' && B.s.includes('#')) up(R, B.s.split('#')[1]); } const rc = top(R, 3); out.roof = rc ? parseInt(rc, 16) : 0;
  for (let k = 0; k < HH - 3; k++) for (let z = 0; z < HN; z++) for (let x = 0; x < HN; x++) if (standAt(v, x, k, z) && indoor(v, x, k, z)) In.set(`${x},${k},${z}`, [x, k, z]); if (!In.size) return out;
  const l = [...In.values()], mn = i => Math.min(...l.map(c => c[i])), mx = i => Math.max(...l.map(c => c[i])), base = mn(1); Object.assign(out, { x0: mn(0), x1: mx(0) + 1, z0: mn(2), z1: mx(2) + 1 });
  const F = new Map(), W = new Map(), seen = new Set(), G = { b: new Map(), f: new Map(), l: new Map(), r: new Map() };
  for (const [x, k, z] of l) { const fl = BDEF[v.a[cellI(x, k - 1, z)]]; if (k && fl) up(F, inkOf(v.a[cellI(x, k - 1, z)]));
    for (const [dx, dz, s] of SIDE4) for (let y = k; y < k + 6 && y < HH && !(y > k + 2 && solidAt(v, x, y, z)); y++) for (let n = 1; n < HN; n++) { const X = x + dx * n, Z = z + dz * n; if (X < 0 || Z < 0 || X >= HN || Z >= HN) break; const i = cellI(X, y, Z), q = v.a[i], B = BDEF[q]; if (!q || B.c === 'y') continue;
      if (B.k === 'clear') { let inn = false; for (let m = n + 1; m < HN && !inn; m++) inn = In.has(`${x + dx * m},${k},${z + dz * m}`); if (!inn) G[s].set(`${dx ? Z : X},${y}`, dx ? X : Z); } else if (y < k + 3 && !seen.has(i)) { seen.add(i); up(W, inkOf(q)); } break; } }
  for (const [k, x, y, z] of h.p) if (k === 'window' && y >= base) { const d = { b: z - out.z0, f: out.z1 - 1 - z, l: x - out.x0, r: out.x1 - 1 - x }, s = Object.keys(d).sort((a, b) => d[a] - d[b])[0]; G[s].set(`${s === 'b' || s === 'f' ? x : z},${y}`, -1); } // 家具の「窓」
  out.f = top(F, 0); out.w = top(W, 0);
  for (const [, , s] of SIDE4) { const S = G[s], wd = s === 'b' || s === 'f', gone = new Set(), pane = (p, q, d) => d >= 0 && p >= 0 && p < HN && q >= 0 && q < HH && BDEF[v.a[cellI(wd ? p : d, q, wd ? d : p)]]?.k === 'clear', [a, b] = wd ? [out.x0, out.x1] : [out.z0, out.z1]; for (const [k0, d] of S) { if (gone.has(k0)) continue; const st = [k0], c = []; gone.add(k0); while (st.length) { const [p, q] = st.pop().split(',').map(Number); c.push([p, q]); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = `${p + i},${q + j}`; if (!gone.has(t) && (S.has(t) || pane(p + i, q + j, d))) { gone.add(t); st.push(t); } } } // 中から少しでも見えた窓は、つながったガラスの全体を1つと数える
   
    const u0 = Math.min(...c.map(c => c[0])), u1 = Math.max(...c.map(c => c[0])) + 1, y0 = Math.min(...c.map(c => c[1])), y1 = Math.max(...c.map(c => c[1])) + 1; out.win.push([s, Math.min(1, Math.max(0, ((u0 + u1) / 2 - a) / (b - a))), u1 - u0, Math.max(0, y0 - base), y1 - y0]); } }
  out.ways = waysOf(v, In, l.filter(c => c[1] === base)); return out;
}
function waysOf(v, In, start) { // 家の中からだけ行ける、屋上と地下をさがす。部屋にはしごを付けて、これまでどおり行けるようにする
  const walk = (st, ban) => { const S = new Map(st.map(c => [c.join(), c])), q = [...st]; for (let i = 0; i < q.length && i < 6000; i++) { const [x, k, z] = q[i]; for (const [dx, dz] of SIDE4) { const X = x + dx, Z = z + dz; if (X < -UW || Z < -UW || X >= HN + UW || Z >= HN + UW || k >= 0 && (X < -1 || Z < -1 || X > HN || Z > HN)) continue; let K = k + 1; while (K > -UD && !solidAt(v, X, K - 1, Z)) K--; const n = `${X},${K},${Z}`; if (S.has(n) || ban?.has(n) || !standAt(v, X, K, Z)) continue; S.set(n, [X, K, Z]); q.push([X, K, Z]); } } return S; };
  const A = walk(start), B = walk([[-1, 0, -1]], In), only = [...A].filter(([k]) => !B.has(k)).map(c => c[1]), inl = c => c[0] >= 0 && c[2] >= 0 && c[0] < HN && c[2] < HN, lv = new Map(), w = {}; for (const c of only) if (inl(c) && c[1] >= start[0][1] + 3 && !roofAt(v, ...c)) lv.set(c[1], [...lv.get(c[1]) || [], c]);
  const t = [...lv.values()].sort((a, b) => b.length - a.length)[0]; if (t?.length > 2) { const x = t.reduce((s, c) => s + c[0], 0) / t.length, z = t.reduce((s, c) => s + c[2], 0) / t.length; w.up = t.sort((a, b) => Math.hypot(a[0] - x, a[2] - z) - Math.hypot(b[0] - x, b[2] - z))[0]; }
  const d = only.filter(c => inl(c) && c[1] < -1); if (d.length) w.dn = d.find(c => c[1] <= -4) || d.at(-1); return w;
}

// ----- 外の家の中にある家具を、部屋に運ぶ -----
// 部屋に入ると、外の家の中は見えなくなる。そこに置いてあった物は、なくさずに部屋へ移す。置く所がなければ、外の家に残す（外の家を建てる画面で取り出せる）
const ROOMSTAY = ['door', 'window', 'stall']; // 外に残す物。扉と窓は家の一部、店の台は、お店の品の数え方が外の家を見ているため（部屋には、見えるように写すだけ）
function carryIn(h, r0) { // 元の形は変えずに、{ p: 外に残る家具, r: 部屋, n: 運んだ数, st: 写す店の台 } を返す
  const r = { ...r0, p: [...r0.p] }, L = houseLook(h), s = roomSize(r.k), out = { p: h.p, r, n: 0, st: [] }; if (L.x0 === undefined) return out; const v = { a: flat(() => homeArr(h.b, h.u, h.id)) }, ins = new Set(flat(() => h.p.filter(p => p[2] >= 0 && p[0] !== 'door' && p[0] !== 'window' && indoor(v, p[1], p[2], p[3])))); if (!ins.size) return out;
  const B = roomArr(r.b), blk = (x, y, z) => y >= s.h || B[y * UN * UN + (z + UW) * UN + x + UW], used = r.p.map(p => [p[1], p[3]]), at = new Map(), fy = (x, z) => { let y = 0; while (y < 6 && blk(x, y, z)) y++; return y < 6 && !blk(x, y + 1, z) ? y : -1; };
  const spot = (X, Z) => { for (const gap of [2, 1]) { let b = null, bd = 99; for (let z = s.z0; z < s.z1; z++) for (let x = s.x0; x < s.x1; x++) { const d = Math.hypot(x - X, z - Z); if (d >= bd || x > 5 && x < 10 && z > s.z1 - 4 || used.some(u => Math.max(Math.abs(u[0] - x), Math.abs(u[1] - z)) < gap)) continue; const y = fy(x, z); if (y < 0) continue; bd = d; b = [x, y, z]; } if (b) return b; } return null; };
  const mv = new Set(); for (const p of [...ins].sort((a, b) => a[2] - b[2])) { const on = at.get(`${p[1]},${p[2] - 1},${p[3]}`), st = ROOMSTAY.includes(p[0]); if (!st && r.p.length >= 90) continue; // 机の上の物は、机といっしょに
    const c = on && on[1] + 1 < s.h && !blk(on[0], on[1] + 1, on[2]) ? [on[0], on[1] + 1, on[2]] : spot(Math.round(s.x0 + (p[1] + .5 - L.x0) / (L.x1 - L.x0) * (s.x1 - s.x0) - .5), Math.round(s.z0 + (p[3] + .5 - L.z0) / (L.z1 - L.z0) * (s.z1 - s.z0) - .5)); if (!c) continue;
    const q = [p[0], ...c, ...p.slice(4)]; used.push([c[0], c[2]]); at.set(`${p[1]},${p[2]},${p[3]}`, c); if (st) out.st.push(q); else { r.p.push(q); mv.add(p); out.n++; } }
  if (!out.n || !packRoom(r)) { r.p = r0.p; out.n = 0; return out; } out.p = h.p.filter(p => !mv.has(p)); return out;
}
const roomNew = h => { const L = houseLook(h), w = L.x0 === undefined ? 0 : Math.max(L.x1 - L.x0, L.z1 - L.z0); return { b: '', p: [], f: 'g', w: 'c', s: 0, k: w > 7 ? 2 : w > 5 ? 1 : 0 }; }; // まだ部屋のない人（前の版のままの人）の家にも入れるように、外の家から仮の部屋を作る
function roomWays(r, L, ps) { // はしごを置く所。家具やブロックのない、壁ぎわ
  const s = roomSize(r.k), B = roomArr(r.b), l = [], o = []; for (let x = s.x1 - 2; x > s.x0; x--) l.push([x, s.z0]); for (let z = s.z0 + 2; z < s.z1 - 4; z++) l.push([s.x1 - 1, z]); for (const k of ['up', 'dn']) if (L.ways[k]) { const c = l.find(([x, z]) => !B[(z + UW) * UN + x + UW] && !ps.some(p => Math.abs(p[1] - x) < 2 && Math.abs(p[3] - z) < 2) && !o.some(q => Math.abs(q[1] - x) < 3 && Math.abs(q[2] - z) < 3)); o.push([k, ...(c || [s.x1 - 1, s.z1 - (k === 'up' ? 3 : 5)]), L.ways[k]]); } return o;
}

// ----- 出入り -----
const roomOwner = () => RM && (RM.id === D.pid ? myHome() : SH.homes.find(h => h.id === RM.id));
function roomHome() { // いま入っている部屋。床、壁、窓は、外の家のようすを写す
  const o = roomOwner(); if (!o || !roomCan(o)) return null; const c = carryIn(o, cleanRoom(o.r) || roomNew(o)), r = c.r, L = houseLook(o), ps = [...r.p, ...c.st], ways = roomWays(r, L, ps), f = !(r.s & 1) && BID.has(L.f) ? L.f : r.f, w = !(r.s & 2) && BID.has(L.w) ? L.w : r.w;
  return { id: o.id, by: o.by, hn: o.hn, b: '', u: '', p: ps, t: 0, v: `m${o.v}|${f}${w}${r.k}|${SKY(HOUR()).n}`, a: roomArr(r.b), rm: { ...r, f, w, look: L, ways } };
}
const roomArr = b => unpack16(b, RMAX), roomCan = h => !!h && h.co === undefined && !h.rm && !String(h.id).startsWith('npc-') && (h.id === D.pid ? !!D.home : !twHid(h.id));
function setRoom(id, k) { const s = roomHash(id); RM = { id, ...roomSize(k), d: 1 + s % 12 }; HM.page = ROOMP + (s >> 4) % ROOMN; }
function hillClear() { for (const v of HM.view.values()) { HM.group.remove(v.g); wipe(v.g); } HM.view.clear(); HM.inside = HM.inIdx = HM.deep = null; solid = []; goal = null; }
const roomDoor = () => { const [x, z] = lotAt(ROOMI); return [x + 4, z + RM.z1 * HB - .75]; };
function toRoom(id, out, via) { // out：外へ出たときに戻る所。via：はしごで外へ出ていたなら 'up' か 'dn'
  const mine = id === D.pid, first = mine && D.home && !D.home.r; if (!mine && !roomCan(SH.homes.find(h => h.id === id)) || mine && !D.home) return;
  if (mine) { const r = cleanRoom(D.home.r) || { b: '', p: [], f: 'g', w: 'c', s: 0, k: 0 }; if (!D.home.r || rankN() > r.k) { r.k = Math.max(r.k, Math.min(rankN(), ROOMZ.length - 1)); D.home.r = r; D.home.v = Date.now(); save(); sendHome(); }
    const c = carryIn(myHome(), cleanRoom(D.home.r)); if (c.n) { D.home.p = c.p; D.home.r = c.r; D.home.v = Date.now(); save(); sendHome(); if (!first) setTimeout(() => { if (RM) say(`家の中の家具${c.n}つを、部屋に運んだ`, 'good'); }, 300); } chSync(); }
  const h0 = mine ? null : SH.homes.find(h => h.id === id), r = mine ? cleanRoom(D.home.r) : cleanRoom(h0.r) || roomNew(h0); if (!r) return; warpFx(); HM.out = out || null; HM.via = ''; HM.on = true; hillClear(); setRoom(id, r.k); const [x, z] = roomDoor(); me.position.set(x, 0, z - .3); me.ang = Math.PI; buildTown(); { const w = via && spotsT.find(s => s.id === 'r' + via); if (w) me.position.set(w.x, 0, w.z + .1); } camT.copy(roomEye(me.position)); me.rotation.y = me.ang; townHud(); tell(true); SFX.floor();
  if (first) say('灯をかざすと、壁が遠のいていく。灯のとどくところまでが、この家の中だ', 'good');
}
const eyeV = new T.Vector3(), roomEye = p => eyeV.set(p.x, p.y, Math.min(p.z, roomDoor()[1] - 1.5)); // 入口に立っても、画面の下半分が外の暗がりにならないように
function leaveRoom() { // 入ってきた所の、少し外へ戻る。わからなければ、家の前
  const id = RM?.id, o = HM.out; if (!id) return; warpFx(); roomOff(); toHill(id); if (o && groundAt(o[0], o[2], o[1]) !== null) { me.position.set(...o); me.ang = me.rotation.y = o[3]; camT.copy(me.position); tell(true); } HM.out = null; HM.stay = me.position.clone();
}
function roomWay(k) { // はしごで、屋上や地下へ。そこから家の中へ歩いて戻ると、また部屋に入る
  const id = RM?.id, w = HM.view.get(ROOMI)?.h?.rm.ways.find(q => q[0] === k); if (!id || !w) return; const [x, y, z] = w[3]; warpFx(); roomOff(); toHill(id); const [lx, lz] = lotAt(rankOf(id)); me.position.set(lx + (x + .5) * HB, y * HB, lz + (z + .5) * HB); camT.copy(me.position); HM.stay = me.position.clone(); HM.via = k; HM.trail = []; tell(true);
}
function roomGo(vz, run) { // 家の中へ歩いて入ると部屋へ、部屋の手前の出口へ歩くと外へ、ひとりでに移る。毎コマ、town.js から
  if (!HM.on || HM.going) return; const p = me.position, go = f => { HM.going = true; setTimeout(() => { HM.going = false; if (HM.on && !BM.on && !S && !DU.on && $('sheet').hidden) f(); }, 0); };
  if (RM) { const R = RM, [x, z] = roomDoor(), g = goal && Math.abs(goal.x - x) < .85 && goal.z > z; if (!run || Math.hypot(p.x - x, p.z - z) > 1.2) R.ok = 1; /* 入った勢いのまま、外へ出ないように */ if (R.ok && vz > 0 && Math.abs(p.x - x) < .85 && p.z > z + (g ? .08 : .44)) go(() => { if (RM === R) leaveRoom(); }); return; }
  const T0 = HM.trail ||= [], L = HM.inside, hs = HM.stay; if (hs && (!run || !L && Math.hypot(p.x - hs.x, p.z - hs.z) > 2.5)) HM.stay = null;
  if (!L && !HM.dark) { const q = T0.at(-1); if (Math.abs(p.y) < .1) HM.via = ''; if (!q || Math.hypot(p.x - q[0], p.z - q[2]) > .15) { if (q && Math.hypot(p.x - q[0], p.z - q[2]) > 1.5) T0.length = 0; T0.push([p.x, p.y, p.z]); if (T0.length > 14) T0.shift(); } return; }
  if (!run || HM.stay || !L || HM.dark || HM.page >= COP || !roomCan(L.h) || !underRoof()) return; const id = L.h.id, o = [...T0].reverse().find(q => q[1] < .8 && Math.hypot(p.x - q[0], p.z - q[2]) > 1) || T0.find(q => q[1] < .8), via = HM.via; T0.length = 0; go(() => { if (!RM) toRoom(id, o && [...o, Math.atan2(o[0] - p.x, o[2] - p.z)], via); });
}
const underRoof = () => { const p = me.position, L = lotUnder(p.x, p.z); return !!L && roofAt(L[0], Math.floor((p.x - L[1]) / HB), Math.round(p.y / HB), Math.floor((p.z - L[2]) / HB)); };
function warpFx() { const w = $('warp'); w.style.transition = 'none'; w.style.opacity = 1; setTimeout(() => { w.style.transition = `opacity ${calm ? .15 : .4}s`; w.style.opacity = 0; }, 60); } // 移る間の、短い暗転
function roomOff() { if (!RM) return; hillClear(); RM = null; HM.page = 0; } // 丘や街へ移る前に、必ず通る
function roomRefresh() { // 持ち主が模様がえをしたら、中にいる人にもすぐ見える
  const h = roomHome(); if (!h) { const id = RM.id; roomOff(); return rankOf(id) < 0 ? toTown() : toHill(id); } if (h.rm.k !== RM.k0) { Object.assign(RM, roomSize(h.rm.k), { k0: h.rm.k }); } drawHome(h, ROOMI); HM.inside = HM.inIdx = null; hillSpots();
}
function roomSpots() {
  const [x, z] = roomDoor(), mine = RM.id === D.pid; spotsT = [{ id: 'rout', x, z: z + .2, r: 0 }]; /* r が0なので、ボタンは出ない。道案内の目じるしだけ */ { const [lx, lz] = lotAt(ROOMI); for (const [k, a, b] of HM.view.get(ROOMI)?.h?.rm.ways || []) { spotsT.push({ id: 'r' + k, x: lx + (a + .5) * HB, z: lz + (b + 1) * HB, r: .8 }); HM.signs.push(sign(k === 'up' ? '屋上へ' : '地下へ', lx + (a + .5) * HB, k === 'up' ? 2.5 : .9, lz + (b + .5) * HB)); } } HM.signs.push(sign('外へ', x, .55, z + .75)); if (mine) { const dx = Math.min(2.2, (RM.x1 - RM.x0) * HB / 2 - .8); spotsT.push({ id: 'rmake', x: x - dx, z: z + .1, r: 1 }); HM.signs.push(sign('模様がえ', x - dx, .55, z + .75)); if (chHome().length) { spotsT.push({ id: 'rpal', x: x + dx, z: z + .1, r: 1 }); HM.signs.push(sign('友達の名札', x + dx, .55, z + .75)); } }
}
function roomLight() { TS.background.set(0x1a1220); TS.fog.color.set(0x1a1220); themi.color.set(0xfff0dc); themi.groundColor.set(0x9a7a64); themi.intensity = 1.35; tsun.color.set(0xffe0b0); tsun.intensity = 1.5; } // いつでも灯のともった色。昼と夜は、窓だけが変わる
// 屋根のない、作りかけの家だけ、ボタンで入る（かこいのある庭で、ひとりでに飛ばないように）
function roomNear() { return HM.on && !RM && HM.page < COP && HM.inside && roomCan(HM.inside.h) && !underRoof() ? { t: 'room', h: HM.inside.h } : null; }
Object.assign(LABEL, { room: '部屋に入る', rup: '上へのぼる', rdn: '下へおりる', rmake: '模様がえをする' });

// ----- 部屋の形。壁は内側からだけ見えるので、カメラの手前の壁は消えて見える -----
function roomShell(r) {
  const [x, z] = lotAt(ROOMI), s = roomSize(r.k), g = grp(), P = [], N = [], U = [], K = []; g.position.set(x, .03, z); const F = BDEF[BID.get(r.f)], W = BDEF[BID.get(r.w)];
  const quad = (ps, n, t, sh) => { for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...ps[i].map(v => v * HB)); N.push(...n); U.push(...uvOf(t, ...UVS[i])); K.push(sh[i], sh[i], sh[i]); } }, e = (v, a, b) => v === a || v === b ? .72 : 1, yk = y => .74 + .26 * Math.min(1, y / 2);
  for (let a = s.x0; a < s.x1; a++) for (let b = s.z0; b < s.z1; b++) quad([[a, 0, b + 1], [a + 1, 0, b + 1], [a + 1, 0, b], [a, 0, b]], [0, 1, 0], F.t, [[a, b + 1], [a + 1, b + 1], [a + 1, b], [a, b]].map(([p, q]) => Math.min(e(p, s.x0, s.x1), e(q, s.z0, s.z1))));
  for (let y = 0; y < s.h; y++) { const sh = [yk(y), yk(y), yk(y + 1), yk(y + 1)];
    for (let a = s.x0; a < s.x1; a++) { quad([[a, y, s.z0], [a + 1, y, s.z0], [a + 1, y + 1, s.z0], [a, y + 1, s.z0]], [0, 0, 1], W.s, sh); quad([[a + 1, y, s.z1], [a, y, s.z1], [a, y + 1, s.z1], [a + 1, y + 1, s.z1]], [0, 0, -1], W.s, sh); }
    for (let b = s.z0; b < s.z1; b++) { quad([[s.x0, y, b + 1], [s.x0, y, b], [s.x0, y + 1, b], [s.x0, y + 1, b + 1]], [1, 0, 0], W.s, sh); quad([[s.x1, y, b], [s.x1, y, b + 1], [s.x1, y + 1, b + 1], [s.x1, y + 1, b]], [-1, 0, 0], W.s, sh); } }
  const q = new T.BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', K, 3]]) q.setAttribute(k, new T.Float32BufferAttribute(v, n)); const m = new T.Mesh(q, new T.MeshLambertMaterial({ map: ATL, vertexColors: true })); m.receiveShadow = true; m.baked = true; g.add(m);
  // はば木、柱、玄関の敷物、窓、はしご。どれも飾りで、こわしても材料にはならない
  const f = grp(); f.body = grp(); f.add(f.body); f.legs = []; const b = (...a) => add(f.body, 'box', ...a), X0 = s.x0 * HB, X1 = s.x1 * HB, Z0 = s.z0 * HB, Z1 = s.z1 * HB, H = s.h * HB, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
  b(0x6b4028, cx, .07, Z0 - .04, X1 - X0 + .2, .14, .12); for (const k of [X0 - .04, X1 + .04]) b(0x6b4028, k, .07, cz, .12, .14, Z1 - Z0 + .2); b(0x6b4028, cx, H, Z0 - .05, X1 - X0 + .3, .14, .18); for (const k of [X0 - .05, X1 + .05]) { b(0x6b4028, k, H, cz, .18, .14, Z1 - Z0 + .2); b(0x6b4028, k, H / 2, Z0 - .05, .2, H, .2); }
  b(0x8a5a34, cx, .02, Z1 - .5, 1.7, .03, .9); b(r.look?.roof || 0xd9a25a, cx, .03, Z1 - .5, 1.4, .03, .64); /* 敷物は、屋根の色 */ b(0x6b4028, cx, .03, Z1 + .06, 2, .08, .14); for (const k of [-1, 1]) { b(0x6b4028, cx + k * .98, .3, Z1 + .06, .13, .6, .14); b(0x8a5a34, cx + k * 1.02, .26, Z1 + .5, .07, .5, .8); } for (let i = 0; i < 3; i++) b(0xb3aa98, cx + (i % 2 ? .1 : -.08), -.03, Z1 + .38 + i * .5, 1.25 - i * .12, .05, .36);
  for (const [k, a, c] of r.ways || []) { const X = (a + .5) * HB, Z = (c + .5) * HB, W = a === s.x1 - 1 && c > s.z0; if (k === 'up') { const q = (o, y, w, h) => W ? b(0xa9743f, X1 - .14, y, Z + o, .07, h, w) : b(0xa9743f, X + o, y, Z0 + .14, w, h, .07); for (const o of [-.24, .24]) q(o, H / 2, .07, H); for (let y = .25; y < H; y += .32) q(0, y, .46, .06); } else { b(0x4a3020, X, .03, Z, .84, .05, .84); b(0x15101a, X, .05, Z, .68, .03, .68); b(0xa9743f, X, .09, Z + .3, .6, .05, .07); b(0xa9743f, X, .07, Z + .12, .6, .05, .07); } }
  roomWins(r, s, b, g); const q2 = bake(f); q2.traverse(o => { o.castShadow = false; }); g.add(q2); return g;
}

function winPlan(L, s) { // 外の窓を、部屋の壁のどこに、どの大きさで付けるか。[面, 左, 下, はば, 高さ]
  const out = []; if (!L) return out; for (const [, , d] of SIDE4) { const wide = d === 'b' || d === 'f', A = wide ? s.x0 : s.z0, B = wide ? s.x1 : s.z1, O = wide ? L.x1 - L.x0 : L.z1 - L.z0, l = L.win.filter(w => w[0] === d).sort((a, b) => a[1] - b[1]); for (const up of [0, 1]) { const q = l.filter(w => w[3] > 4 ? up : !up); // 1階の窓と、2階の窓
    for (let k = Math.min(2, Math.max(1, (B - A) / O)); q.length; k = k > 1 ? Math.max(1, k - .5) : 0) { if (!k) { q.pop(); k = 1; if (!q.length) break; } const W = q.map(w => Math.min(B - A - 1, Math.max(1, Math.round(w[2] * k)))), X = q.map((w, i) => Math.round(A + w[1] * (B - A) - W[i] / 2)); for (let i = 0; i < X.length; i++) X[i] = Math.max(i ? X[i - 1] + W[i - 1] + .5 : A + .5, X[i]); for (let i = X.length - 1; i >= 0; i--) X[i] = Math.min(i < X.length - 1 ? X[i + 1] - W[i] - .5 : B - .5 - W[i], X[i]); if (X[0] < A) continue;
      q.forEach((w, i) => { const h = Math.min(up ? 2 : s.h - 2, w[4] + (k > 1.5 ? 1 : 0)), y = Math.min(s.h - .5 - h, up ? w[3] : Math.min(w[3], 2)); if (!up || y >= 4.5) out.push([d, X[i], y, W[i], h]); }); break; } } } return out;
}
function winView() { // 窓の外の景色。丘と空を、昼と夜の色で
  const c = document.createElement('canvas'), q = c.getContext('2d'), sky = SKY(HOUR()), hx = v => '#' + v.toString(16).padStart(6, '0'); c.width = 128; c.height = 64; const g = q.createLinearGradient(0, 0, 0, 50); g.addColorStop(0, hx(sky.bg)); g.addColorStop(1, hx(blend(sky.bg, sky.night ? 0x5f78b0 : 0xffffff, .5))); q.fillStyle = g; q.fillRect(0, 0, 128, 64);
  if (sky.night) { q.fillStyle = '#fff6d0'; for (let i = 0; i < 16; i++) q.fillRect(i * 37 % 127, i * 23 % 34, 1.4, 1.4); q.beginPath(); q.arc(92, 14, 6, 0, 7); q.fill(); } else { q.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, r] of [[28, 15, 6], [36, 13, 8], [45, 16, 6], [95, 21, 5], [102, 19, 7]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } }
  const dim = v => hx(sky.night ? blend(v, 0x101c38, .72) : sky.n === '昼' ? v : blend(v, sky.bg, .35)); q.fillStyle = dim(0x8fb7a0); q.beginPath(); q.moveTo(0, 46); for (let x = 0; x <= 128; x += 4) q.lineTo(x, 42 - Math.sin(x * .07) * 6 - Math.sin(x * .19) * 2); q.lineTo(128, 64); q.lineTo(0, 64); q.fill(); q.fillStyle = dim(0x98c25a); q.beginPath(); q.moveTo(0, 54); for (let x = 0; x <= 128; x += 4) q.lineTo(x, 52 - Math.sin(x * .05 + 2) * 4); q.lineTo(128, 64); q.lineTo(0, 64); q.fill(); q.fillStyle = dim(0x5f9a5a); for (const x of [14, 58, 72, 112]) { q.beginPath(); q.moveTo(x - 6, 55); q.lineTo(x, 38 + x % 5); q.lineTo(x + 6, 55); q.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function roomWins(r, s, b, g) { // 窓。手前の壁は見えないので、手前の窓と出口は、床にさす光で見せる
  const sky = SKY(HOUR()), t = winView(), cx = (s.x0 + s.x1) / 2 * HB, lit = (x, w, z0, d, o) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ color: sky.night ? 0x9db4ff : sky.s, transparent: true, opacity: o * (sky.night ? .55 : 1), depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .05, z0 - d / 2); g.add(m); };
  lit(cx, 1.5, s.z1 * HB - .05, 1.1, .2);
  for (const [d, a, y, w, h] of winPlan(r.look, s)) { const W = w * HB, H = h * HB, U = (a + w / 2) * HB, Y = (y + h / 2) * HB; if (d === 'f') { lit(U, W, s.z1 * HB - .25, .5 + H * .5, .26); continue; } const at = d === 'b' ? s.z0 * HB : d === 'l' ? s.x0 * HB : s.x1 * HB, n = d === 'r' ? -1 : 1, box = (c, u, y2, o, pw, ph, pt) => d === 'b' ? b(c, U + u, y2, at + o, pw, ph, pt) : b(c, at + o * n, y2, U + u, pt, ph, pw);
    const k = 2 * Math.min(1, W / H / 2), G2 = new T.PlaneGeometry(W, H), uv = G2.attributes.uv, o = (a * .37 + 9) % 1 * (1 - k / 2), m = new T.Mesh(G2, new T.MeshBasicMaterial({ map: t, fog: false })); for (let i = 0; i < 4; i++) uv.setX(i, o + uv.getX(i) * k / 2); if (d === 'b') m.position.set(U, Y, at + .02); else { m.position.set(at + .02 * n, Y, U); m.rotation.y = n * Math.PI / 2; } g.add(m);
    for (const e of [-1, 1]) { box(0x6b4028, 0, Y + e * H / 2, .05, W + .14, .09, .1); box(0x6b4028, e * W / 2, Y, .05, .09, H + .1, .1); } box(0x8a5a34, 0, Y - H / 2 - .05, .1, W + .24, .06, .2); box(0x7a4f32, 0, Y + H * .08, .04, W, .045, .05); const c = Math.max(1, Math.round(w / 1.5)); for (let i = 1; i < c + (c === 1 ? 1 : 0); i++) box(0x7a4f32, c === 1 ? 0 : (i / c - .5) * W, Y, .04, .045, H, .05); }
}

// ----- 床と壁をえらぶ。ブロックは増えないので、ぬるのと同じく無料 -----
function shellView() {
  const r = cleanRoom(D.home.r), L = houseLook(myHome()), row = (l, v, k, own, c0) => `<div class="osw">${BID.has(c0) ? swatch(c0, '外の家と同じ', !own, k).replace(`="${c0}"`, '="auto"') : ''}${l.map(c => swatch(c, BDEF[BID.get(c)].n.replace('しっくい', '').replace(/の$/, ''), own && c === v, k)).join('')}</div>`; sheet(`${head('床と壁')}<h3>床</h3>${row(RFLOOR, r.f, 'rf', r.s & 1 || !BID.has(L.f), L.f)}<h3>壁</h3>${row(RWALL, r.w, 'rw', r.s & 2 || !BID.has(L.w), L.w)}`); for (const c of $('sheet').querySelectorAll('[data-sw]')) tileTo(c, +c.dataset.sw);
}
$('sheet').addEventListener('click', e => {
  const q = e.target.closest('button')?.dataset; if (!q || S) return; if (q.room) { sheet(''); return toRoom(q.room); } if (!q.rf && !q.rw || !BM.rm) return; const r = cleanRoom(D.home.r); if (q.rf === 'auto') { r.s &= 2; r.f = 'g'; } if (q.rw === 'auto') { r.s &= 1; r.w = 'c'; } if (q.rf && RFLOOR.includes(q.rf)) { r.f = q.rf; r.s |= 1; } if (q.rw && RWALL.includes(q.rw)) { r.w = q.rw; r.s |= 2; } D.home.r = r; BM.dirty = true; save(); beep(480, .05); redrawLot(); keepScroll(shellView);
});
$('bshell').onclick = () => { if (BM.rm) shellView(); };
$('broom').onclick = () => { closeBuild(); toRoom(D.pid); openBuild('room'); }; // 外の家を建てる画面から、部屋の模様がえへ
function roomMap(c, g, u) { // 部屋にいるときの地図。部屋の形と、出口と、飾り
  const W = RM.x1 - RM.x0, H = RM.z1 - RM.z0, k = Math.min(c.width / (W + 3), c.height / (H + 3)), [lx, lz] = lotAt(ROOMI), X = x => c.width / 2 + ((x - lx) / HB - 8) * k, Z = z => c.height / 2 + ((z - lz) / HB - 8) * k; g.fillStyle = '#c99a62'; g.strokeStyle = '#fbf3e2'; g.lineWidth = 2 * u; g.beginPath(); g.rect(c.width / 2 - W * k / 2, c.height / 2 - H * k / 2, W * k, H * k); g.fill(); g.stroke();
  const dot = (col, x, z, r) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Z(z), r, 0, 7); g.fill(); }; for (const p of HM.view.get(ROOMI)?.h?.p || []) dot('#7a4c30', lx + (p[1] + .5) * HB, lz + (p[3] + .5) * HB, k * .4); const [dx, dz] = roomDoor(); dot('#ffd98a', dx, dz + .5, 4 * u); for (const o of NET.others.values()) if (o.g?.visible) dot('#9fe8ff', o.g.position.x, o.g.position.z, 3.5 * u); dot('#fff', me.position.x, me.position.z, 5.5 * u); dot('#ef5a3c', me.position.x, me.position.z, 4 * u);
}
