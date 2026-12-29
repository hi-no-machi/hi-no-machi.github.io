// ===== 2人の洞窟（試作）：ルール。画面も通信もなしで動く =====
// 2人は席 0 と 1。どちらか1台（親）だけがここを動かし、結果をもう1台へ送る。だから2人の画面はずれない
// 時間の決まり：近くにいて、起きている敵がいる時だけ「同じ時間」。2人とも決めたら、いっせいに動き、そのあと敵が動く
const Duo = (() => {
  const { W, H, DIRS, at, cheb, canStep, walk, flow, visible } = Core, GRACE = 250; // GRACE：通信で遅れる分のおまけ（ミリ秒）
  const ROOMS = [null, [3, 9, 7, 13], [25, 9, 29, 13], [11, 6, 21, 16]], t = new Array(W * H).fill(0); // 1 と 2：それぞれの入口の部屋　3：広間
  ROOMS.forEach(r => { if (r) for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) t[at(x, y)] = 1; });
  for (const x of [8, 9, 10, 22, 23, 24]) t[at(x, 11)] = 2; for (const [x, y] of [[13, 8], [19, 8], [13, 14], [19, 14]]) t[at(x, y)] = 0;
  const f = { t, seen: new Array(W * H).fill(0), rm: t.map((v, i) => ROOMS.findIndex(r => r && i % W >= r[0] && i % W <= r[2] && (i / W | 0) >= r[1] && (i / W | 0) <= r[3])) }, room = p => ROOMS.findIndex(r => r && p.x >= r[0] && p.x <= r[2] && p.y >= r[1] && p.y <= r[3]);
  // 敵：[体力, 力]。強さは1人の時のまま、数だけ増やす考え方で置く
  const KIND = { slime: [16, 4], acorn: [14, 3], rat: [16, 4], dew: [14, 3], mole: [20, 5], moss: [34, 4] }, HERO = { hp: 52, atk: 8 };
  const make = (lim = 2000) => ({ e: 0, v: 1, tn: 0, h: 0, seats: ['', ''], gone: [0, 0], lim, ln: 0, pd: [null, null], first: 0, dl: 0, over: '', cnt: [0, 0], ev: [], id: 9,
    p: [{ x: 4, y: 11, d: 2 }, { x: 28, y: 11, d: 6 }].map(p => ({ ...p, hp: HERO.hp, mhp: HERO.hp, dn: 0, k: 0 })),
    m: [['slime', 6, 10, 1], ['acorn', 26, 12, 1], ['rat', 14, 11, 1], ['dew', 18, 10, 1], ['mole', 16, 14, 1], ['moss', 16, 7, 1], ['slime', 20, 15, 1], ['acorn', 12, 7, 1]].map(([k, x, y, nap], i) => ({ id: i + 1, k, x, y, nap, hp: KIND[k][0], mhp: KIND[k][0], al: 0 })), it: [[12, 15], [20, 7], [16, 11]] });
  const alive = (G, i) => !G.gone[i] && !G.p[i].dn, mobAt = (G, x, y) => G.m.find(m => m.x === x && m.y === y), rnd = Math.random;
  const near = G => { const [a, b] = G.p; return !G.gone[0] && !G.gone[1] && ((room(a) > 0 && room(a) === room(b)) || cheb(a, b) <= 3 && flow(f, a)[at(b.x, b.y)] <= 3); };
  const danger = G => G.m.some(m => !m.nap && G.p.some((p, i) => alive(G, i) && cheb(p, m) <= 7 && visible(f, p, m.x, m.y)));
  const relink = G => { G.ln = !G.over && near(G) && danger(G) ? 1 : 0; if (!G.ln) { G.dl = 0; } };
  const push = (G, ev) => { G.v++; if (ev.length) G.ev.push([G.v, ev]); G.ev = G.ev.slice(-5); while (G.ev.length > 1 && JSON.stringify(G.ev).length > 1700) G.ev.shift(); };
  const spare = (G, x, y, me) => DIRS.map(([a, b]) => [x + a, y + b]).find(([a, b]) => walk(f, a, b) && !mobAt(G, a, b) && !G.p.some((p, i) => i !== me && !G.gone[i] && p.x === a && p.y === b));

  function hurtMob(G, m, i, ev) { const n = Math.max(1, Math.round(HERO.atk * (.85 + rnd() * .3))); m.hp -= n; m.nap = 0; m.al = 9; ev.push(['hit', `m${m.id}`, n]); if (m.hp <= 0) { G.m = G.m.filter(o => o !== m); ev.push(['die', `m${m.id}`]); } }
  function hurtP(G, i, n, ev) { const p = G.p[i]; p.hp = Math.max(0, p.hp - n); ev.push(['hit', `p${i}`, n]); if (!p.hp) { p.dn = 1; ev.push(['down', `p${i}`]); } }
  // acts：[席, 動き] を、決めた順に。いっせいに動く
  function heroes(G, acts, ev) {
    const go = {}; for (const [i, a] of acts) {
      const p = G.p[i], o = G.p[1 - i]; if (!alive(G, i)) continue; if (a.a !== 'move') { ev.push([a.slow ? 'slow' : 'rest', `p${i}`]); if (a.slow) G.cnt[i]++; continue; }
      p.d = a.d; const [dx, dy] = DIRS[a.d], x = p.x + dx, y = p.y + dy; if (!canStep(f, p.x, p.y, x, y)) continue; const m = mobAt(G, x, y);
      if (m) { ev.push(['atk', `p${i}`, x, y]); hurtMob(G, m, i, ev); } else if (o.dn && !G.gone[1 - i] && o.x === x && o.y === y) { o.dn = 0; o.hp = Math.ceil(o.mhp / 2); ev.push(['lit', `p${1 - i}`, `p${i}`]); } else go[i] = [x, y];
    }
    const free = i => { const q = go[i], o = G.p[1 - i]; if (!q) return false; if (G.gone[1 - i] || o.x !== q[0] || o.y !== q[1]) return true; const r = go[1 - i]; return !!r && !(r[0] === q[0] && r[1] === q[1]); }; // 相手のいる場所へは、相手もよけるなら入れる（すれちがいもできる）
    const ok = [free(0), free(1)]; if (ok[0] && ok[1] && go[0][0] === go[1][0] && go[0][1] === go[1][1]) { const late = acts[1][0]; ok[late] = false; ev.push(['bump', `p${late}`]); } // 同じ場所なら、先に決めた人が入る
    for (const i of [0, 1]) if (ok[i]) { const p = G.p[i]; [p.x, p.y] = go[i]; const k = G.it.findIndex(q => q[0] === p.x && q[1] === p.y); if (k >= 0 && p.hp < p.mhp) { G.it.splice(k, 1); const n = Math.min(15, p.mhp - p.hp); p.hp += n; ev.push(['heal', `p${i}`, n]); } }
  }
  function foes(G, who, ev) { // who：この番に時間が進む人。敵は、いちばん近い人の時間で動く
    for (const m of [...G.m]) {
      const l = [0, 1].filter(i => alive(G, i)).sort((a, b) => cheb(G.p[a], m) - cheb(G.p[b], m) || (visible(f, m, G.p[b].x, G.p[b].y) - visible(f, m, G.p[a].x, G.p[a].y)) || rnd() - .5); if (!l.length) return; if (!who.includes(l[0])) continue;
      const i = l[0], p = G.p[i], d = cheb(m, p), sees = visible(f, m, p.x, p.y);
      if (m.nap) { if (sees && d <= 4 && rnd() < .4) { m.nap = 0; m.al = 9; ev.push(['wake', `m${m.id}`]); } continue; }
      if (sees) m.al = 9; else if (--m.al <= 0) { m.al = 0; m.nap = 1; continue; }
      if (d === 1 && canStep(f, m.x, m.y, p.x, p.y)) { ev.push(['atk', `m${m.id}`, p.x, p.y]); if (rnd() < .08) ev.push(['miss', `p${i}`]); else hurtP(G, i, Math.max(1, Math.round(KIND[m.k][1] * (.8 + rnd() * .4))), ev); continue; }
      const dm = flow(f, p), c = DIRS.map(([dx, dy]) => [m.x + dx, m.y + dy]).filter(([x, y]) => canStep(f, m.x, m.y, x, y) && !mobAt(G, x, y) && !G.p.some((q, j) => !G.gone[j] && q.x === x && q.y === y)).sort((a, b) => dm[at(...a)] - dm[at(...b)]);
      if (c.length && dm[at(...c[0])] <= dm[at(m.x, m.y)]) [m.x, m.y] = c[0];
    }
  }
  function finish(G) { if (!G.m.length) G.over = 'win'; else if (![0, 1].some(i => alive(G, i))) G.over = 'lose'; relink(G); }
  function together(G) { const o = [G.first, 1 - G.first].filter(i => G.pd[i]).map(i => [i, G.pd[i]]), ev = [['turn']]; G.pd = [null, null]; G.dl = 0; G.tn++; heroes(G, o, ev); foes(G, [0, 1], ev); finish(G); push(G, ev); }
  function choose(G, i, a, now) { // 動きを決める。true：受けとった
    if (G.over || !alive(G, i) || !(a.a === 'wait' || a.a === 'move' && DIRS[a.d])) return false;
    if (!G.ln) { const ev = []; heroes(G, [[i, a]], ev); foes(G, [i], ev); finish(G); push(G, ev); return true; }
    if (G.pd[i]) return false; if (!G.pd[1 - i]) { G.first = i; G.dl = G.lim ? now + G.lim : 0; } G.pd[i] = { a: a.a, d: a.d }; if ([0, 1].every(j => G.pd[j] || !alive(G, j))) together(G); else push(G, []); return true;
  }
  function tick(G, now, extra = GRACE) { // 時間切れと、相手がいなくなった時
    if (G.over || !G.pd.some(Boolean)) return false; const left = [0, 1].filter(j => !G.pd[j] && alive(G, j));
    if (!left.length || !G.ln) { together(G); return true; } if (G.dl && now >= G.dl + (left[0] === G.h ? 0 : extra)) { for (const j of left) G.pd[j] = { a: 'wait', slow: 1 }; together(G); return true; } return false;
  }
  function gone(G, i, on) { if (!!G.gone[i] === !!on) return; G.gone[i] = on ? 1 : 0; if (on) G.pd[i] = null; else { const p = G.p[i]; if (mobAt(G, p.x, p.y) || G.p[1 - i].x === p.x && G.p[1 - i].y === p.y) { const q = spare(G, p.x, p.y, i); if (q) [p.x, p.y] = q; } } if (!G.over) finish(G); push(G, [[on ? 'gone' : 'back', `p${i}`]]); }
  const setLim = (G, n) => { if ([0, 1000, 2000, 3000].includes(n) && G.lim !== n) { G.lim = n; G.dl = 0; if (n && G.pd.some(Boolean)) G.dl = Date.now() + n; push(G, []); } };
  function again(G) { const N = make(G.lim); Object.assign(N, { e: G.e, v: G.v, h: G.h, seats: G.seats, gone: G.gone }); N.p.forEach((p, i) => p.k = G.p[i].k); push(N, [['new']]); return N; }
  function guess(G, i, acts) { // 送った動きの結果を待つ間、自分だけ先に歩いて見せる
    let { x, y, d } = G.p[i]; for (const a of acts) { if (a.a !== 'move') continue; d = a.d; const nx = x + DIRS[d][0], ny = y + DIRS[d][1], o = G.p[1 - i]; if (canStep(f, x, y, nx, ny) && !mobAt(G, nx, ny) && (G.gone[1 - i] || o.x !== nx || o.y !== ny)) { x = nx; y = ny; } } return { x, y, d };
  }
  function clean(s) { // もう1台から届いた様子。決めた形のものだけを通す
    try {
      const n = (v, a, b) => { if (!Number.isFinite(v) || v < a || v > b) throw 0; return v; }, two = (l, g) => { if (!Array.isArray(l) || l.length !== 2) throw 0; return l.map(g); }, id = v => { if (typeof v !== 'string' || !/^[pm]\d{1,3}$/.test(v)) throw 0; return v; }, spot = v => { if (!walk(f, n(v.x, 0, W - 1), n(v.y, 0, H - 1))) throw 0; return { x: v.x, y: v.y }; }, act = a => a ? { a: a.a === 'move' ? 'move' : 'wait', d: n(a.d ?? 0, 0, 7) } : null, big = v => n(v, 0, 1e9);
      if (!Array.isArray(s.m) || s.m.length > 12 || !Array.isArray(s.it) || s.it.length > 8 || !Array.isArray(s.ev) || s.ev.length > 5) throw 0;
      return { e: big(s.e), v: big(s.v), tn: big(s.tn), h: n(s.h, 0, 1), seats: two(s.seats, q => String(q).slice(0, 64)), gone: two(s.gone, q => q ? 1 : 0), lim: n(s.lim, 0, 9999), ln: s.ln ? 1 : 0, pd: two(s.pd, act), first: n(s.first, 0, 1), dl: 0, over: ['win', 'lose'].includes(s.over) ? s.over : '', cnt: two(s.cnt, big), id: 9,
        p: two(s.p, p => ({ ...spot(p), d: n(p.d, 0, 7), hp: n(p.hp, 0, 999), mhp: n(p.mhp, 1, 999), dn: p.dn ? 1 : 0, k: big(p.k) })), m: s.m.map(m => { if (!Object.hasOwn(KIND, m.k)) throw 0; return { id: n(m.id, 1, 999), k: m.k, ...spot(m), nap: m.nap ? 1 : 0, hp: n(m.hp, 0, 999), mhp: n(m.mhp, 1, 999), al: n(m.al, 0, 99) }; }), it: s.it.map(q => { const o = spot({ x: q[0], y: q[1] }); return [o.x, o.y]; }),
        ev: s.ev.map(([v, l]) => [big(v), l.slice(0, 40).map(e => [String(e[0]).slice(0, 8), ...(e.length > 1 ? [id(e[1])] : []), ...e.slice(2, 4).map(q => typeof q === 'string' ? id(q) : n(q, 0, 999))])]) };
    } catch (e) { return null; }
  }
  function bot(G, i) { // 相棒役の考え
    const p = G.p[i], o = G.p[1 - i], to = q => { const dm = flow(f, q); let b = null, v = dm[at(p.x, p.y)]; DIRS.forEach(([dx, dy], d) => { const x = p.x + dx, y = p.y + dy; if (!canStep(f, p.x, p.y, x, y) || mobAt(G, x, y) || o.x === x && o.y === y && !(q.x === x && q.y === y)) return; if (dm[at(x, y)] < v) { v = dm[at(x, y)]; b = d; } }); return b === null ? { a: 'wait' } : { a: 'move', d: b }; }, dir = q => DIRS.findIndex(([dx, dy]) => p.x + dx === q.x && p.y + dy === q.y);
    const hit = G.m.filter(m => cheb(m, p) === 1 && canStep(f, p.x, p.y, m.x, m.y)).sort((a, b) => a.hp - b.hp)[0]; if (o.dn && cheb(o, p) === 1 && canStep(f, p.x, p.y, o.x, o.y)) return { a: 'move', d: dir(o) }; if (hit) return { a: 'move', d: dir(hit) }; if (o.dn) return to(o);
    const m = G.m.filter(m => room(m) === room(p) || !m.nap && visible(f, p, m.x, m.y)).sort((a, b) => cheb(a, p) - cheb(b, p))[0]; if (m) return to(m); return cheb(o, p) > 2 ? to(room(p) === 3 && room(o) !== 3 ? { x: 16, y: 11 } : room(p) === 3 ? o : { x: 16, y: 11 }) : { a: 'wait' };
  }
  return { f, room, make, choose, tick, gone, setLim, again, guess, clean, bot, relink, alive, near, danger, mobAt, KIND };
})();
if (typeof module !== 'undefined') module.exports = Duo;
