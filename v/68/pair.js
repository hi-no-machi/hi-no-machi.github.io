// ===== 2人で潜る洞窟：つなぎ役と画面（ルールは core.js の co）=====
// 1台（host）がルールを動かし、様子を配る。もう1台（guest）は、したい動きだけを送る。host がいなくなったら、guest が続きを引きつぐ
// 保存（D.run）は、いつも「1人用の続き」の形。だから、画面を閉じても、通信が切れても、自分の持ち物のまま1人で続けられる
const PT = { api: null, ok: null, on: false, role: '', ch: null, code: '', me: '', mate: '', seat: 0, name: '', pid: '', ava: null, pack: null, q: [], out: [], n: 0, evs: [], seen: 0, run: null, stop: false, fl: 0, lost: 0, at: 0, k: 0, fin: 0, g: null, ver: () => String(window.GAME_V || 'dev') };
const ptCode = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''), ptCodeOk = c => typeof c === 'string' && /^[a-z0-9]{16}$/.test(c);
const ptOther = () => S.ps[1 - PT.seat].p, ptAlone = () => !!S.gone[1 - PT.seat];

// ----- 届いた物を確かめる。他の端末が送った物は、決めた形だけを通す（保存や画面に入るので）-----
const pI = (v, a, b, d = 0) => Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : d, pF = (v, a, b, d = 0) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d, pS = (v, n) => typeof v === 'string' ? v.replace(/[<>&"'`\p{C}\p{Zl}\p{Zp}]/gu, '').slice(0, n) : '', pXY = (o, f) => o && typeof o === 'object' && Number.isInteger(o.x) && Number.isInteger(o.y) && o.x >= 0 && o.y >= 0 && o.x < W && o.y < H && (!f || Core.walk(f, o.x, o.y)) ? { x: o.x, y: o.y } : null;
function ptItem(o) {
  if (!o || typeof o !== 'object' || !Number.isInteger(o.id) || o.id < 1 || typeof o.k !== 'string') return null; const mt = Object.hasOwn(MATS, o.k); if (!mt && !Object.hasOwn(ITEMS, o.k)) return null; const it = { id: o.id, k: o.k, b: o.b ? pI(o.b, 0, 2) || true : false };
  if (mt) { if (o.n) it.n = pI(o.n, 1, 2000); return it; } if (o.p) it.p = pI(o.p, -5, 20); if (o.u) it.u = 1; if (Array.isArray(o.s)) it.s = o.s.filter(k => typeof k === 'string' && Object.hasOwn(SKN, k)).slice(0, 3); return it;
}
const ptPack = l => (Array.isArray(l) ? l : []).slice(0, 5).map(k => typeof k === 'string' ? Object.hasOwn(ITEMS, k) ? k : null : k && typeof k.k === 'string' && ['weapon', 'shield'].includes(ITEMS[k.k]?.c) ? { k: k.k, p: pI(k.p, -5, 20), s: (Array.isArray(k.s) ? k.s : []).filter(q => typeof q === 'string' && Object.hasOwn(SKN, q)).slice(0, 3) } : null).filter(Boolean);
function ptSeat(o, f) {
  const q = o?.p, xy = pXY(q, f); if (!xy || !Array.isArray(q.inv)) return null; const inv = q.inv.slice(0, 12).map(ptItem).filter(i => i && ITEMS[i.k]), mhp = pI(q.mhp, 1, 2000, 22), own = (id, c) => inv.some(i => i.id === id && ITEMS[i.k].c === c) ? id : null;
  const p = { ...xy, dir: pI(q.dir, 0, 7), hp: pI(q.hp, 0, mhp), mhp, lv: pI(q.lv, 1, 99, 1), exp: pI(q.exp, 0, 1e7), food: pI(q.food, 0, 100), buff: pI(q.buff, 0, 99), slp: pI(q.slp, 0, 20), inv, wep: own(q.wep, 'weapon'), shd: own(q.shd, 'shield') }; for (const k of ['poi', 'conf', 'seal', 'why', 'idl', 'dn', 'si']) if (q[k]) p[k] = pI(q[k] === true ? 1 : q[k], 0, 99); if (q.reg) p.reg = pF(q.reg, 0, 1);
  const bag = {}; for (const [k, n] of Object.entries(o.bag || {})) if (Object.hasOwn(MATS, k) && pI(n, 0, 99999)) bag[k] = pI(n, 0, 99999); const T9 = t => Core.TREASURES.slice(0, 8).includes(t) || t === Core.TREASURES[18]; return { p, bag, treasure: T9(o.treasure) ? o.treasure : null, tres: (Array.isArray(o.tres) ? o.tres : []).filter(T9).slice(0, 5), turn: pI(o.turn, 0, 1e6) };
}
const MOBN = { hp: 1e5, mhp: 1e5, atk: 5e3, def: 5e3, slp: 99, al: 999, bf: 99, wd: 1, fz: 1, rv: 1, adv: 1, hs: 1, gz: 1, kn: 1, half: 1, ru: 1, ring: 1, cd: 9, tk: 1e5 };
function ptMob(o) {
  const xy = pXY(o); if (!xy || !Number.isInteger(o.id) || o.id < 1 || typeof o.k !== 'string' || !Object.hasOwn(MOBS, o.k)) return null; const m = { id: o.id, k: o.k, ...xy, def: 0, nap: !!o.nap, slp: 0, al: 0, loot: o.loot ? ptItem(o.loot) : null }; for (const k in MOBN) if (o[k] !== undefined) m[k] = pI(o[k], k === 'hp' ? -1e5 : 0, MOBN[k]); if (!(m.mhp > 0) || !(m.hp > 0) || !(m.atk >= 0)) return null;
  if (o.tick) m.tick = true; if (o.boss) m.boss = pS(o.boss, 14); if (typeof o.hide === 'string' && Object.hasOwn(ITEMS, o.hide)) m.hide = o.hide; if (Number.isInteger(o.gx) && Number.isInteger(o.gy) && pXY({ x: o.gx, y: o.gy })) { m.gx = o.gx; m.gy = o.gy; } return m;
}
const EVT = ['log', 'hit', 'over', 'light', 'heal', 'zzz', 'die', 'lv', 'reveal', 'atk', 'miss', 'fire', 'get', 'treasure', 'slab', 'altar', 'trap', 'floor', 'warp', 'eat', 'used', 'steal', 'throw', 'quake', 'fuse', 'pull', 'dash', 'mheal', 'flute', 'boom', 'gap', 'alarm', 'down', 'lit', 'give', 'swap', 'slow', 'rest', 'rise', 'mark', 'crash', 'suck', 'relit', 'cold', 'kneel'];
function ptEv(o) {
  if (!o || !EVT.includes(o.t)) return null; const e = { t: o.t, w: o.w === 1 ? 1 : 0 }; for (const k of ['id', 'x', 'y', 'sx', 'sy', 'n', 'hp', 'from', 'r', 'd', 'b', 'short', 'w0']) if (Number.isFinite(o[k])) e[k] = pI(o[k], -99, 1e7);
  if (typeof o.k === 'string' && (Object.hasOwn(ITEMS, o.k) || Object.hasOwn(MATS, o.k) || Object.hasOwn(MOBS, o.k) || Object.hasOwn(TRAPS, o.k))) e.k = o.k; if (o.s) e.s = pS(o.s, 12); if (o.t === 'log') { e.m = pS(o.m, 90); e.c = ['good', 'bad'].includes(o.c) ? o.c : ''; if (Array.isArray(o.g) && Number.isFinite(o.g[1])) e.g = [pS(o.g[0], 24), pI(o.g[1], 1, 9999)]; } else if (typeof o.c === 'string') e.c = pS(o.c, 6);
  if (o.t === 'throw' && !(ITEMS[e.k] || MATS[e.k]) || o.t === 'slab' && !Core.SLABS.includes(e.d) || ['atk', 'fire', 'throw', 'boom', 'quake', 'dash', 'pull'].includes(o.t) && !(Number.isFinite(e.x) && Number.isFinite(e.y))) return null; return e;
}
function ptMeta(m) { return m && typeof m === 'object' && Array.isArray(m.w) && m.w.length === 2 && m.w.every(x => typeof x === 'string' && x.length < 80) && Array.isArray(m.g) && Array.isArray(m.p) && Array.isArray(m.n) && Number.isInteger(m.e) && Number.isInteger(m.v) && Number.isInteger(m.d) && m.d >= 1 && m.d <= Core.LAST ? { e: m.e, v: m.v, d: m.d, s: pI(m.s, 0, 1e9), k: pI(m.k, 0, 1e5), l: m.l ? 1 : 0, p: [m.p[0] ? 1 : 0, m.p[1] ? 1 : 0], t: pI(m.t, 0, 1e7), g: [m.g[0] ? 1 : 0, m.g[1] ? 1 : 0], b: m.b ? 1 : 0, n: [pI(m.n[0], 0, 1e9), pI(m.n[1], 0, 1e9)], u: pI(m.u, 0, 1e7), c: m.c ? 1 : 0, w: m.w, o: m.o && typeof m.o === 'object' ? { win: !!m.o.win, cause: pS(m.o.cause, 24), depth: pI(m.o.depth, 0, 100), ...(m.o.lord ? { lord: 1 } : {}) } : null } : null; }
const ptPackSeen = a => { let s = ''; for (let i = 0; i < a.length; i += 4) s += (a[i] * 8 + (a[i + 1] || 0) * 4 + (a[i + 2] || 0) * 2 + (a[i + 3] || 0)).toString(16); return s; };
function ptRead(q) { // 相手の様子から、洞窟を組み立てる。おかしければ null
  const m = ptMeta(q.a), t = q.c?.t, r = q.c?.r, N = W * H; if (!m || typeof t !== 'string' || t.length !== N || /[^0-4]/.test(t) || typeof r !== 'string' || r.length !== N || /[^0-9]/.test(r) || typeof q.d !== 'string' || q.d.length !== Math.ceil(N / 4) || /[^0-9a-f]/.test(q.d) || !q.b || typeof q.b !== 'object') return null;
  const B = q.b, seen = []; for (const c of q.d) { const v = parseInt(c, 16); seen.push(v >> 3 & 1, v >> 2 & 1, v >> 1 & 1, v & 1); } const f = { t: [...t].map(Number), rm: [...r].map(v => v - 1), seen: seen.slice(0, N), items: [], mobs: [], traps: [], tre: null, up: null, down: null, spawn: pF(B.spawn, 0, 99), co: 1 };
  for (const k of ['up', 'down', 'tre', 'camp', 'altar', 'slab', 'shop', 'rest']) if (B[k]) { const xy = pXY(B[k], f); if (xy) { f[k] = xy; if (k === 'camp' || k === 'altar' || k === 'rest') f[k].used = B[k].used ? 1 : 0; if (k === 'shop') { f.shop.c = pI(B.shop.c, 0, 8); f.shop.met = B.shop.met ? 1 : 0; } } } if (!f.up || !f.down && m.d < Core.LAST) return null; if (B.house) f.house = { c: pI(B.house.c, 0, 8), on: B.house.on ? 1 : 0, ...(B.house.big ? { big: 1 } : {}) };
  if (B.calm) f.calm = 1; if (Array.isArray(B.fire)) f.fire = B.fire.slice(0, 4).map(o => { const xy = pXY(o); return xy && f.t[at(xy.x, xy.y)] === 4 ? { ...xy, on: o.on ? 1 : 0 } : null; }).filter(Boolean); if (Array.isArray(B.mark)) f.mark = B.mark.slice(0, 200).filter(i => Number.isInteger(i) && i >= 0 && i < N); // 地下30階の、火皿と床の光
  f.traps = (Array.isArray(B.traps) ? B.traps : []).slice(0, 30).map(o => { const xy = pXY(o, f); return xy && Object.hasOwn(TRAPS, o.k) ? { ...xy, k: o.k, on: o.on ? 1 : 0 } : null; }).filter(Boolean);
  f.items = (Array.isArray(q.e) ? q.e : []).slice(0, 120).map(o => { const xy = pXY(o, f), it = ptItem(o?.it); return xy && it ? { ...xy, it, ...(o.price ? { price: pI(o.price, 1, 1e5) } : {}) } : null; }).filter(Boolean); f.mobs = (Array.isArray(q.f) ? q.f : []).slice(0, 40).map(ptMob).filter(Boolean);
  const ps = [ptSeat(q.g, f), ptSeat(q.h, f)]; if (!ps[0] || !ps[1]) return null; const floors = Array(m.d).fill(0); floors[m.d - 1] = f; const i = PT.seat = m.w.indexOf(PT.me), s = { v: 1, one: 1, seq: m.s, depth: m.d, kills: m.k, over: m.o, floors, opt: { camp: m.c }, at: i, ps, gone: m.g, pd: m.p, ln: m.l, tn: m.t, dl: m.b, vn: m.v, e: m.e, u: m.u, n: m.n, ask: null, w: m.w, ...ps[i] };
  if (f.shop) f.shop.in = !!s.p.si; return s;
}

// ----- 送る -----
function ptSend() { // host：洞窟の様子を配る。変わった項目だけが、実際に送られる（fb.js）
  if (!PT.ch || !S?.ps) return; const f = F(), { t, rm, seen, items, mobs: m, ...b } = f; if (b.shop) { b.shop = { ...b.shop }; delete b.shop.in; } Core.co.use(S, PT.seat);
  PT.ch.send({ a: { e: S.e, v: S.vn, d: S.depth, s: S.seq, k: S.kills, l: S.ln, p: S.pd, t: S.tn, g: S.gone, o: S.over, b: S.dl ? 1 : 0, n: S.n, u: S.u, c: S.opt?.camp ? 1 : 0, w: S.w }, b, c: { t: t.join(''), r: rm.map(v => v + 1).join('') }, d: ptPackSeen(seen), e: items, f: m, g: S.ps[0], h: S.ps[1], i: PT.evs, l: null });
}
function ptOut(ev) { // host：起きたことを、相手にも送る
  const o = 1 - PT.seat, l = ev.filter(e => e.t !== 'gap' && e.t !== 'used' && (e.t !== 'log' || e.w === o)); PT.evs.push([S.vn, l]); PT.evs = PT.evs.slice(-3); while (PT.evs.length > 1 && JSON.stringify(PT.evs).length > 8000) PT.evs.shift(); ptSend(); PT.q.push(ev);
}
const ptAsk = () => PT.ch?.send({ l: { to: PT.mate, q: PT.out } });
const ptBeat = () => PT.ch?.send({ k: [++PT.k, document.hidden ? 1 : 0] });

// ----- 保存。いつでも1人用の形 -----
let ptSaved = 0; function ptSave(now) { if (!PT.on || !S) return; const t = Date.now(); if (!now && t - ptSaved < 900) { PT.dirty = 1; return; } ptSaved = t; PT.dirty = 0; D.run = Core.co.solo(S); save(); }
addEventListener('pagehide', () => ptSave(true)); document.addEventListener('visibilitychange', () => { if (PT.ch) ptBeat(); if (document.hidden) ptSave(true); });

// ----- 誘う、入る -----
async function ptProbe() { if (PT.ok || PT.asking) return; PT.asking = 1; try { PT.api ||= await window.claude?.use?.('duo') || null; PT.ok = !!PT.api && await PT.api.probe(); } catch (e) { PT.ok = false; } PT.asking = 0; if (PT.ok && !S && $('dive')) V.cave(); }
const ptInvites = () => [...NET.others.entries()].filter(([, o]) => o.co && !o.s), ptWaiting = () => PT.role === 'wait' ? [PT.code, PT.ver()] : null;
function ptRow() { // 洞窟の画面に出すボタン。使えないときは、何も出さない
  if (!PT.ok) { ptProbe(); return ''; } if (!NET.on || V.deep) return ''; const l = ptInvites();
  return `${l.map(([id, o]) => `<button class="big till" data-pt="join" data-id="${esc(id)}">${esc(o.name)}と一緒に潜る</button>`).join('')}<button class="big sub" data-pt="open">相棒を待って、2人で潜る</button><p class="how">2人で潜ると、敵は少し多くなります。落とした物は、相棒も拾えます。倒れても、相棒が灯を分けてくれれば起き上がれます。</p>`;
}
const ptCall = () => PT.ok && NET.on && !V.deep ? ptInvites().map(([, o]) => `<div class="card"><b>${esc(o.name)}が、相棒を待っています</b><p>持っていく物を選んだら、下の「${esc(o.name)}と一緒に潜る」を押してください。</p></div>`).join('') : '';
const ptSheet = (t, m) => sheet(`<div class="h" id="ptw"><h2>${t}</h2></div><p>${m}</p><button class="big" data-pt="stop">やめる</button>`);
function ptHello() { const l = V.pk.map(x => V.list[x]).filter(Boolean); PT.pack = l.map(([k, free, g]) => ({ k, free, g })); return { v: PT.ver(), i: D.pid, n: D.ava?.name || '', a: { ...D.ava, lit: D.lit }, k: l.map(([k, , g]) => g ? { k: g.k, p: g.p || 0, s: g.s || [] } : k), h: built('fountain') ? 5 : 0, c: built('camp') ? 1 : 0 }; }
function ptJoin(code, role) { ptDrop(); const h = ptHello(); Object.assign(PT, { role, code, mate: '', q: [], out: [], n: 0, evs: [], seen: 0, lost: 0, k: 0, fin: 0, stop: false, t0: Date.now() }); PT.ch = PT.api.join(code, ptHear, () => ptFail('つなげませんでした。少しあとで、もう一度ためしてください。')); PT.me = PT.ch.id; PT.ch.send({ j: h }); ptBeat(); }
function ptDrop() { if (PT.ch) PT.ch.leave(); Object.assign(PT, { ch: null, role: '', code: '', mate: '' }); }
function ptFail(m) { if (PT.on) return; ptDrop(); tell(true); if ($('ptw')) sheet(`${head('2人で潜る')}<p>${m}</p><button class="big" data-pt="back">洞窟の画面へ</button>`); }
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-pt]'); if (!b || S) return; const k = b.dataset.pt;
  if (k === 'open') { ptJoin(ptCode(), 'wait'); tell(true); ptSheet('相棒を待っています', '同じ街にいる人が「洞窟」を開くと、あなたの名前が出ます。押してもらうと、すぐに始まります。'); }
  if (k === 'join') { const o = NET.others.get(b.dataset.id); if (!o?.co) return V.cave(); if (o.co[1] !== PT.ver()) return sheet(`${head('2人で潜る')}<p>${esc(o.name)}と、ゲームの版がちがいます。2人とも、この画面を開き直してから、もう一度ためしてください。</p>`); ptJoin(o.co[0], 'ask'); ptSheet('つないでいます', '少しお待ちください。'); }
  if (k === 'stop') { ptDrop(); tell(true); V.cave(); } if (k === 'back') V.cave();
});

// ----- 相手の様子が変わるたびに -----
const ptAliveQ = q => q && !q.x && !q.k?.[1] && Date.now() - q.at < 9000;
function ptHear() {
  if (!PT.ch) return; const P = PT.ch.peers();
  if (PT.role === 'wait') { for (const [id, q] of P) { const h = q.j; if (!h || typeof h !== 'object' || h.v !== PT.ver() || !ptAliveQ(q)) continue; return ptOpen(id, h); } return; }
  if (PT.role === 'ask') { for (const [id, q] of P) { const m = ptMeta(q.a); if (!m) continue; if (!m.w.includes(PT.me)) return ptFail('いま、ほかの2人で潜りはじめたところです。'); const s = ptRead(q); if (!s) continue; PT.mate = id; PT.role = 'guest'; PT.seen = s.vn; ptWho(q.j); return ptBegin(s); } return; }
  if (!PT.on || !S?.ps) return; const q = P.get(PT.mate); if (!q) return;
  if (PT.role === 'guest') { if (q.a) ptFollow(q); return; }
  const m = ptMeta(q.a); if (m && m.w.includes(PT.me)) { // 通信が切れているあいだに、どちらも host になった
    const mine = S.u, his = m.u; if (mine && his || m.o && m.g[PT.seat]) return ptSplit(); if (his && !mine || !his === !mine && (m.e > S.e || m.e === S.e && PT.mate < PT.me)) { PT.role = 'guest'; PT.out = []; PT.n = Math.max(PT.n, m.n[PT.seat]); PT.seen = m.v; PT.ch.send({ a: null, b: null, c: null, d: null, e: null, f: null, g: null, h: null, i: null }); ptAsk(); PT.force = 1; return ptFollow(q); } return;
  }
  const o = 1 - PT.seat, l = q.l; if (S.gone[o] || S.over || !l || l.to !== PT.me || !Array.isArray(l.q)) return;
  for (const a of l.q.slice(0, 4)) { // guest のしたい動き
    if (!Array.isArray(a) || !Number.isInteger(a[0]) || a[0] <= S.n[o] || !a[1] || typeof a[1] !== 'object') continue; if (S.ln && S.pd[o]) break; S.n[o] = a[0]; const b = { a: String(a[1].a) }; for (const k of ['d', 'id', 'to', 'n']) if (Number.isInteger(a[1][k])) b[k] = a[1][k];
    const old = a[3] !== S.depth || S.ln && a[2] < S.tn && b.a === 'move', ev = old ? null : Core.co.act(S, o, b, Date.now()); Core.co.use(S, PT.seat); if (ev) ptOut(ev); else { S.vn++; ptSend(); } ptRun(); if (S.over) break;
  }
}
function ptWho(h) { PT.pid = idOk(h?.i) ? h.i : ''; PT.name = cleanName(h?.n); PT.ava = cleanAva(h?.a); }
function ptOpen(id, h) { // host：相棒が来たので始める
  const my = PT.ch.mine().j; ptWho(h); PT.mate = id; PT.seat = 0; PT.role = 'host'; const s = Core.co.start([ptPack(my.k), ptPack(h.k)], { camp: my.c, hp: [my.h, h.h ? 5 : 0] }); s.w = [PT.me, id]; ptBegin(s); ptSend(); tell(true);
}
function ptBegin(s) { // ここで初めて、持っていく物を倉庫から出す。1回の保存で、洞窟の続きと一緒に書く
  for (const { k, free, g } of PT.pack || []) { if (free) continue; if (g) { const i = D.gear.findIndex(q => q === g || q.k === g.k && (q.p || 0) === (g.p || 0) && String(q.s) === String(g.s)); if (i >= 0) D.gear.splice(i, 1); } else { const i = D.store.indexOf(k); if (i >= 0) D.store.splice(i, 1); } } PT.pack = null;
  D.rec.dive++; S = s; PT.on = true; ptSave(true); if (PT.role === 'guest') ptAsk(); /* まだ1歩も動いていなくても、離れて戻ったときに合流できるように */ V.pk = null; logs.length = 0; sheet(''); $('cam').textContent = '視点'; padC('待つ'); $('state').textContent = ''; $('keys').textContent = KEYT[1]; document.body.classList.remove('intown'); document.body.classList.add('pair'); $('hud').hidden = false; $('mate').hidden = false; ptLights(true); loadFloor(); resize(); say(`${PT.name}と一緒に、地下1階。宝は地下3階にあるらしい`, 'good'); SFX.floor(); tell(true);
}
function ptFollow(q) { // guest：届いた様子に合わせる
  const m = ptMeta(q.a); if (!m || !PT.force && (m.e < S.e || m.e === S.e && m.v <= S.vn)) return; if (m.w.indexOf(PT.me) < 0) return; if (m.o && m.g[m.w.indexOf(PT.me)]) return ptSplit(); const s = ptRead(q); if (!s) return; PT.force = 0; const { tr, cv } = S, d0 = S.depth; if (tr) s.tr = tr; if (cv) s.cv = cv; PT.out = PT.out.filter(a => a[0] > s.n[PT.seat]); S = s; PT.lost = 0;
  const l = []; for (const b of Array.isArray(q.i) ? q.i.slice(-6) : []) if (Array.isArray(b) && Number.isInteger(b[0]) && b[0] > PT.seen && Array.isArray(b[1])) l.push(...b[1].slice(0, 120).map(ptEv).filter(Boolean)); PT.seen = s.vn; if (l.length || d0 !== S.depth) PT.q.push(l); else if (!PT.run) sync(false); ptSave(!!S.over || d0 !== S.depth); ptRun();
}
function ptSplit(left) { // 離れているあいだに、どちらも進んでいた。それぞれの続きを守るため、ここからは1人ずつ。left：相棒が洞窟を出て、もう戻らない
  if (!S?.ps) return; S = Core.co.solo(S); if (!S.over) Core.co.part(S); ptEnd(); D.run = S; save(); if (S.over) return finish(); say(left ? `${PT.name}は、洞窟の外へ出た。ここからは1人で進もう` : '相棒と、はぐれてしまった。ここからは1人で進もう', 'bad'); loadFloor(); hud(); tell(true);
}
const PTWAIT = 18e4; // つながりが消えた相棒を待つ時間
function ptLeft(q, now) { // 相棒は、もう戻らないか。街のほかの所（街の中、1人の洞窟）にいるとわかれば、すぐ。どこにもいなければ、しばらく待ってから
  if (!PT.lost || ptAliveQ(q)) return false; const l = PT.pid ? [...NET.others.values()].filter(o => o.pid === PT.pid) : []; if (l.some(o => o.duo === PT.code)) return false; return l.length > 0 || !q && now - PT.lost > PTWAIT;
}
function ptEnd() { // 洞窟から出たとき。相手に最後の様子が届くように、少しだけつないでおく
  const ch = PT.ch; PT.ch = null; PT.on = false; PT.role = ''; PT.code = ''; PT.q = []; PT.out = []; document.body.classList.remove('pair'); $('mate').hidden = true; ptLights(false); if (ch) setTimeout(() => ch.leave(), 10000);
}
setInterval(() => {
  const now = Date.now(); if (!PT.ch) return; if (now - PT.at > 3000) { PT.at = now; ptBeat(); }
  if (PT.role === 'wait' || PT.role === 'ask') { if (S || !$('ptw')) { ptDrop(); tell(true); return; } if (PT.role === 'ask' && now - PT.t0 > 12000) return ptFail('相手が見つかりませんでした。もう一度ためしてください。'); ptHear(); return; }
  if (!PT.on || !S?.ps) return; if (PT.dirty) ptSave(); if (S.over) return; const o = 1 - PT.seat, q = PT.ch.peers().get(PT.mate), al = ptAliveQ(q); if (al) PT.lost = 0; else PT.lost ||= now; const lost = PT.lost && now - PT.lost > (q?.x ? 0 : 1800); if (lost && !busy && !PT.run && !PT.q.length && ptLeft(q, now)) return ptSplit(1);
  if (PT.role === 'guest') { if (lost) { PT.role = 'host'; PT.out = []; S.e++; S.u = 0; S.dl = 0; S.gone[PT.seat] = 0; /* 自分が休んでいる印のまま引きつぐと、動けなくなる */ const ev = Core.co.gone(S, o, 1, now); PT.evs = []; PT.ch.send({ l: null }); if (ev) { ptOut(ev); ptRun(); } else ptSend(); } return; } // host がいなくなった。続きを引きつぐ
  if (lost && !S.gone[o]) { S.u = 0; ptGone(o, 1); } if (al && S.gone[o] && !q.a && q.l?.to === PT.me) { S.u = 0; ptGone(o, 0); }
  const ev = Core.co.tick(S, now - (S.pd[PT.seat] ? 250 : 0)); if (ev) { ptOut(ev); ptRun(); }
}, 120);
function ptGone(i, v) { const ev = Core.co.gone(S, i, v, Date.now()); if (ev) { ptOut(ev); ptRun(); } }

// ----- 自分の動き -----
function ptPos() { // guest は、返事を待たずに先に歩いて見せる
  const p = S.p; if (!PT.on || !PT.out.length) return p; const f = F(), o = ptOther(), q = { x: p.x, y: p.y, dir: p.dir };
  for (const [, a, , d] of PT.out) if (a.a === 'move' && d === S.depth) { const [dx, dy] = DIRS[a.d], x = q.x + dx, y = q.y + dy; q.dir = a.d; if (p.conf || p.slp || !Core.canStep(f, q.x, q.y, x, y) || Core.mobAt(f, x, y) || !ptAlone() && o.x === x && o.y === y) break; q.x = x; q.y = y; } return q;
}
const ptFree = a => PT.role === 'host' ? PT.q.length + (PT.run ? 1 : 0) < 2 && !(S.ln && S.pd[PT.seat]) : !(S.ln && S.pd[PT.seat]) && PT.q.length < 2 && PT.out.length < (a.a === 'move' && !S.ln && !lastSeen.size ? 2 : 1);
async function ptAct(a) {
  if (busy || !S || S.over) return true; if (S.p.dn) { say('起き上がれない。相棒を待とう'); return true; } busy = 1; turnN++; PT.stop = false;
  try {
    const t0 = performance.now(), sheet0 = $('sheet').hidden; while (PT.on && S && !S.over && !S.p.dn && !ptFree(a)) { await wait(12); if (performance.now() - t0 > 4000) return true; } // 相棒を待つあいだに押した動きは、次の番に使う
    if (!PT.on || !S || S.over || S.p.dn) return true; const mv = a.a === 'move', p = ptPos(), m0 = mv && Core.mobAt(F(), p.x + DIRS[a.d][0], p.y + DIRS[a.d][1]), m = m0 && !m0.hide && !m0.kn ? m0 : undefined;
    if (PT.role === 'host') { const ev = Core.co.act(S, PT.seat, a, Date.now()); if (!ev) return true; if (ptAlone()) S.u++; ptOut(ev); await ptRun(); if (!ev.some(e => e.t === 'atk')) await wait(mv ? 95 : 40); }
    else {
      PT.out.push([++PT.n, a, S.tn, S.depth]); ptAsk(); if (mv) { const q = ptPos(); hero.to.set(q.x, 0, q.y); aimAt(hero, q.dir); if (m && Core.canStep(F(), p.x, p.y, p.x + DIRS[a.d][0], p.y + DIRS[a.d][1])) { ptSwing(hero, m.x, m.y); hero.pre = performance.now() + 1500; await wait(185); } else await wait(95); }
      else { const n = PT.n, t = performance.now(); while (PT.on && PT.out.some(q => q[0] === n) && performance.now() - t < 3000) await wait(16); await wait(40); }
    }
  } finally { busy = 0; }
  if (relQ.length) { PT.stop = true; setTimeout(relShow, 450); } tell();
  if (S && !S.over && pend) { const [d, t] = pend; pend = null; if (held === null && !PT.stop && performance.now() - t < 700) setTimeout(() => go(d), 0); }
  return PT.stop;
}

// ----- 起きたことを画面に出す -----
function ptRun() { return PT.run ||= (async () => { await null;
  try { while (PT.q.length && S?.ps) {
    const ev = PT.q.shift(), me = PT.seat, own = ev.filter(e => e.w === me); if (own.length) { watchCave(own); trialCave(own); for (const e of own) if (e.t === 'die' && MOBS[e.k]) { D.foe = D.foe || {}; if (!D.foe[e.k]) setTimeout(() => say(`${MOBS[e.k].n}の戦い方を、覚え書きに書いた`), 900); D.foe[e.k] = (D.foe[e.k] || 0) + 1; relDrop(e.k, e.b, e.id); } } ptSave(!!S.over || ev.some(e => e.t === 'floor' || e.t === 'get'));
    if (PT.fl !== S.depth && !own.some(e => e.t === 'floor')) { own.forEach(e => e.t === 'log' && say(e.m, e.c, e.g)); loadFloor(); continue; } if (PT.fl === S.depth) ptShow(ev.filter(e => e.w !== me));
    if (own.some(e => e.t === 'floor')) $('go').hidden = true; if (own.length) { if (await play(own)) { PT.stop = true; held = null; auto = null; pend = null; } } else if (S?.ps) sync(false);
    if (relQ.length && !busy) setTimeout(relShow, 450);
  } } finally { PT.run = null; }
  if (PT.on && S?.over && !PT.fin) { PT.fin = 1; ptSave(true); finish(); }
})(); }
const ptSwing = (g, x, y) => { g.ang = Math.atan2(x - g.to.x, y - g.to.z); g.rotation.y = g.ang; g.lunge = g.swing = 1; g.lx = Math.sign(x - g.to.x); g.lz = Math.sign(y - g.to.z); g.stab = g.wk === 'peel' || !g.wk; setTimeout(() => S && slash(g), 90); beep(g.wk ? 700 : 420, .13, 'sine', .05, 180, .05); };
function ptShow(ev) { // 相棒の側で起きたこと。待たせないように、重ねて流す
  let t = 0; const later = (ms, f) => setTimeout(() => { if (PT.on && S) f(); }, ms), M = PT.g; if (!M) return;
  for (const e of ev) {
    const g = e.id === 0 ? M : e.id !== undefined ? mobs.get(e.id) : null, vis = g && (g === M ? !ptAlone() : g.visible), at2 = t;
    if (e.t === 'atk' && vis) { if (g === M) { ptSwing(g, e.x, e.y); t += 120; } else { later(at2, () => { g.ang = Math.atan2(e.x - g.to.x, e.y - g.to.z); g.lunge = 1; g.lx = Math.sign(e.x - g.to.x); g.lz = Math.sign(e.y - g.to.z); actGo(g, 'hit'); }); t += 90; } }
    if (e.t === 'hit' && vis) later(at2, () => { pop(g.to.x, g.to.z, e.n, g === M ? '#ffb0a0' : '#ffe08a'); g.flash = 1; burst(g.to.x, g.to.z, 0xffe2a8, 5); beep(g === M ? 170 : 220, .09, 'square', .03, 90); });
    if (e.t === 'miss' && vis) later(at2, () => pop(g.to.x, g.to.z, 'ミス', '#d9c3c6')); if (e.t === 'die' && vis) later(at2, () => burst(g.to.x, g.to.z, 0xffffff, 12)); if (e.t === 'zzz' && vis) later(at2, () => pop(g.to.x, g.to.z, e.s || 'ぐう', '#c9bbff'));
    if (e.t === 'heal') { pop(M.to.x, M.to.z, '+' + e.n, '#a5e27f'); burst(M.to.x, M.to.z, 0x8ecb6b, 8); } if (e.t === 'lv') { pop(M.to.x, M.to.z, e.s || 'レベルアップ', '#ffe08a'); burst(M.to.x, M.to.z, 0xffd257, 12); } if (e.t === 'warp' && e.id === 0) { burst(M.to.x, M.to.z, 0x54bfe0, 12); M.jump = 1; } if (e.t === 'lit') { burst(M.to.x, M.to.z, 0xffc65c, 24); SFX.lv(); }
    if (e.t === 'fuse' && g) { g.warn = e.w0 ? performance.now() : 0; if (g.puff) g.puff.scale.setScalar(1.45); if (vis) pop(g.to.x, g.to.z, '！', '#ffb23c'); } if (e.t === 'slow') pop(M.to.x, M.to.z, '時間切れ', '#c9bbff'); if (e.t === 'treasure') SFX.treasure();
    if (e.t === 'dash' && g) g.to.set(e.x, 0, e.y); if (e.t === 'boom' || e.t === 'quake') later(at2, () => { for (let i = 0; i < 10; i++) burst(e.x + Math.cos(i * .63) * (e.r || .5), e.y + Math.sin(i * .63) * (e.r || .5), 0xffc04d, 3); beep(80, .3, 'sawtooth', .08, 40); });
    if (e.t === 'fire' || e.t === 'throw') { const a = e.sx === undefined ? { x: M.to.x, z: M.to.z } : { x: e.sx, z: e.sy }, [c1, c2] = e.t === 'throw' ? [0xffe0b0, 0xffffff] : RAYC[e.c] || RAYC.fire, n = 10; for (let i = 1; i <= n; i++) later(at2 + i * 14, () => { if (e.short) burst(e.x, e.y, i % 2 ? c1 : c2, 1); else burst(a.x + (e.x - a.x) * i / n, a.z + (e.y - a.z) * i / n, i % 2 ? c1 : c2, 1); }); }
  }
}

// ----- 相棒の姿と、2人の様子の欄 -----
function meld(root) { // 細かい部品を、動く所ごとに1つの形にまとめる。見た目は同じで、描く手間が減る
  const keep = new Set(), look = v => { if (v?.isMesh) keep.add(v); else if (Array.isArray(v)) v.forEach(look); }; root.traverse(o => { for (const k in o) if (!['parent', 'children', 'geometry', 'material'].includes(k)) look(o[k]); }); const gs = []; root.traverse(o => { if (o.isGroup) gs.push(o); });
  for (const g of gs) { const sets = {}; for (const o of [...g.children]) { const m = o.material; if (!o.isMesh || o.children.length || keep.has(o) || m.transparent || m.map || !(m.isMeshLambertMaterial || m.isMeshBasicMaterial) || m.emissive?.getHex()) continue; (sets[m.isMeshBasicMaterial ? 'b' : m.side === T.DoubleSide ? 'd' : 'l'] ||= []).push(o); }
    for (const [k, l] of Object.entries(sets)) { if (l.length < 2) continue; const P = [], N = [], K = [], v = new T.Vector3(), nm = new T.Matrix3(); for (const o of l) { o.updateMatrix(); nm.getNormalMatrix(o.matrix); const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, a = q.attributes.position, n = q.attributes.normal, c = o.material.color, flip = o.matrix.determinant() < 0; for (let i = 0; i < a.count; i++) { const j = flip ? i - i % 3 + [0, 2, 1][i % 3] : i; v.fromBufferAttribute(a, j).applyMatrix4(o.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, j).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); K.push(c.r, c.g, c.b); } if (q !== o.geometry) q.dispose(); g.remove(o); }
      const b = new T.BufferGeometry(); [['position', P], ['normal', N], ['color', K]].forEach(([n, d]) => b.setAttribute(n, new T.Float32BufferAttribute(d, 3))); const o = new T.Mesh(b, k === 'b' ? new T.MeshBasicMaterial({ vertexColors: true }) : new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: k === 'd' ? T.DoubleSide : T.FrontSide })); o.castShadow = o.receiveShadow = k !== 'b'; o.baked = true; g.add(o); } }
  return root;
}
const ptMeld = g => PT.on ? meld(g) : g; let ptLamp = null, ptRing = null;
function ptLights(on) { if (on && !ptLamp) { ptLamp = new T.PointLight(0xffc07a, 8, 7, 1.6); sc.add(ptLamp); ptRing = new T.Mesh(new T.RingGeometry(.97, 1, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0, depthWrite: false })); ptRing.position.y = .04; sc.add(ptRing); } if (!on && ptLamp) { sc.remove(ptLamp, ptRing); ptRing.geometry.dispose(); ptRing.material.dispose(); ptLamp = ptRing = null; } if (!on) { if (PT.g?.tag) { sc.remove(PT.g.tag); PT.g.tag.material.map.dispose(); PT.g.tag.material.dispose(); } PT.g = null; } }
function ptTag(text) { const c = document.createElement('canvas'), g = c.getContext('2d'), f = '700 34px "Zen Maru Gothic","Hiragino Maru Gothic ProN",sans-serif'; g.font = f; const w = Math.ceil(g.measureText(text).width) + 30; c.width = w; c.height = 50; g.font = f; g.fillStyle = '#1b0f19b0'; g.beginPath(); g.roundRect(0, 0, w, 50, 18); g.fill(); g.fillStyle = '#ffe9c4'; g.textBaseline = 'middle'; g.fillText(text, 15, 27); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, fog: false, depthTest: false })); s.scale.set(w / 50 * .3, .3, 1); s.renderOrder = 8; return s; }
function ptMesh() {
  const g = meld(heroMesh(PT.ava)), r = new T.Mesh(new T.RingGeometry(.4, .49, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffa94a, transparent: true, opacity: .8, depthWrite: false })); r.position.y = .03; g.add(r); g.ring = r; const l = grp(); add(l, 'cone', glow(0xffb84a), 0, .4, 0, .16, .5, .16); add(l, 'cone', glow(0xfff2c0), 0, .33, .04, .08, .28, .08); halo(l, 0xffc060, 0, .4, 0, 2.2); l.visible = false; g.add(l); g.lt = l; g.tag = ptTag(PT.name); sc.add(g.tag); if (PT.g?.tag) { sc.remove(PT.g.tag); PT.g.tag.material.map.dispose(); PT.g.tag.material.dispose(); } return g;
}
function ptSync(snap) { // view.js の sync から
  if (!PT.on || !S?.ps) return; const p = ptOther(); let g = PT.g; if (!g || g.parent !== actors) { g = PT.g = ptMesh(); g.position.set(p.x, 0, p.y); g.to = g.position.clone(); g.ang = null; g.wk = g.sk = null; actors.add(g); }
  if (snap || g.jump || Math.hypot(g.to.x - p.x, g.to.z - p.y) > 4) { g.position.set(p.x, 0, p.y); g.jump = 0; } g.to.set(p.x, 0, p.y); if (!g.swing) aimAt(g, p.dir); const w = p.inv.find(i => i.id === p.wep)?.k || null, sh = p.inv.find(i => i.id === p.shd)?.k || null;
  if (g.wk !== w) { g.wk = w; g.hand.clear(); if (w) { const m = itemMesh(w, 1); m.position.set(.27, -.1, 0); g.hand.add(m); } } if (g.sk !== sh) { g.sk = sh; if (g.shm) g.shm.removeFromParent(); g.shm = sh ? shieldOn(g, sh) : null; } g.fallen = p.dn ? 1 : 0; hero.fallen = S.p.dn ? 1 : 0;
}
let ptBar = 0, ptKey = '';
function ptHud(dot) { // view.js の hud から
  if (!PT.on || !S?.ps) return; const o = 1 - PT.seat, p = ptOther(), a = ptAlone(); dot(p, a ? '#ffb84a' : '#9dffb0', 5); const e = $('mate'); e.querySelector('i').style.width = `calc(${p.hp / p.mhp * 100}% - 6px)`; e.querySelector('b').textContent = `${PT.name}　${a ? '休んでいる' : p.dn ? '倒れている！' : `${p.hp} / ${p.mhp}`}`;
  const me = S.pd[PT.seat] || S.ln && PT.out.length, his = S.pd[o], t = $('mtime'); t.className = S.ln ? 'on' : ''; t.querySelector('span').textContent = S.ln ? me && !his ? '相棒を待っている' : his && !me ? 'あなたの番' : 'いっしょの時間' : ''; const k = S.ln && !me !== !his ? `${S.tn}` : ''; if (k !== ptKey) { ptKey = k; ptBar = k ? performance.now() : 0; }
  if (S.p.dn) $('state').textContent = '倒れている。相棒を待とう';
}
function ptFrame(dt, t, move) { // view.js の frame から
  const g = PT.g; if (!PT.on || !g || !S?.ps) return; const a = ptAlone(); g.lt.visible = a; g.body.visible = g.ring.visible = !a; move(g); g.tag.position.set(g.position.x, 1.62, g.position.z); g.ring.material.color.set(S.ln && S.pd[1 - PT.seat] ? 0x9dffb0 : S.ln ? 0xfff0b8 : 0xffa94a); ptLamp.position.set(g.position.x, 1.5, g.position.z + .5);
  ptRing.material.opacity += ((S.ln ? .5 + Math.sin(t * 4) * .15 : 0) - ptRing.material.opacity) * Math.min(1, dt * 6); ptRing.position.set((g.position.x + hero.position.x) / 2, .04, (g.position.z + hero.position.z) / 2); ptRing.scale.setScalar(g.position.distanceTo(hero.position) / 2 + 1); $('mtime').querySelector('i').style.width = `${ptBar ? Math.max(0, 1 - (performance.now() - ptBar) / Core.co.LIM) * 100 : 100}%`;
}
function ptClear() { if (!PT.on) return; for (const r of [actors, things]) r.traverse(o => { if (o.baked) { o.geometry.dispose(); o.material.dispose(); } }); } // 階を移るとき、まとめた形を片づける
