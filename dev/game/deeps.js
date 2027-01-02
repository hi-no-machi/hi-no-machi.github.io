// ===== 洞窟の立札：だれが、どこまで深く灯を届けたか。順位の数字は付けない =====
// 自分の記録は D.rec.deep（20階の洞窟）と D.rec.bot（底なしの洞窟）。下りた時に数えるので、倒れても残る
// 街へは、灯の記録と同じ所に lights/dive-{a か b}{階}-{持ち主} の名前で置く。深くなるたびに1つ増え、いちばん深い物だけを見せる
// この形なら、街のルールを変えなくてよい。前の版の人の画面では、灯の番号ではないので読みとばされる（light() が null）
const DP = { l: new Map(), got: false, sent: {}, tab: 'a' }, DPK = { a: ['deep', 20, '20階の洞窟'], b: ['bot', 100, '底なしの洞窟'] };
const dpMine = c => num(D.rec[DPK[c][0]], 0, DPK[c][1]);
function dpSee() { // 洞窟で1手進むたびに呼ばれる
  if (!S || S.test) return; const k = S.deep ? 'bot' : 'deep'; if (S.depth > (D.rec[k] || 0)) { D.rec[k] = S.depth; save(); }
}
function dpHear(list) { // 街の記録が届いた。ほかの人が送った物なので、形を確かめる
  DP.l = new Map(); DP.got = true;
  for (const x of list) { const m = /^dive-([ab])([1-9]\d{0,2})-(.+)$/.exec(x.id); if (!m || +m[2] > DPK[m[1]][1] || x.p !== m[3] || !idOk(m[3])) continue; const k = m[1] + m[3], o = DP.l.get(k); if (!o || +m[2] > o.d) DP.l.set(k, { c: m[1], p: m[3], d: +m[2], n: cleanName(x.n), t: num(x.t, 0, 1e14) }); }
  dpSend(); if (SH.view === 'deeps' && !$('sheet').hidden && !S) redraw();
}
function dpSend() { // 街に出ている分より深ければ、書き足す。断られても、開いている間はくり返さない
  if (!DP.got || !SH.db || !D.ava || S) return;
  for (const c in DPK) { const d = dpMine(c); if (d < 1 || d <= Math.max(DP.l.get(c + D.pid)?.d || 0, DP.sent[c] || 0)) continue; DP.sent[c] = d; SH.db.doc(`lights/dive-${c}${d}-${D.pid}`).set({ n: D.ava.name, p: D.pid, t: Date.now() }).catch(() => {}); }
}
const dpName = o => o.p === D.pid ? D.ava?.name || o.n : twHid(o.p) ? FOGN : [...NET.others.values()].find(q => q.pid === o.p && !/（/.test(q.name))?.name || SH.homes.find(h => h.id === o.p)?.by || o.n; // 名前を変えた人は、今の名前で
function dpRows(c) { // 深い順。同じ深さなら、先に着いた人から
  const l = [...DP.l.values()].filter(o => o.c === c && o.p !== D.pid), d = dpMine(c); if (d) l.push({ c, p: D.pid, d, n: '', t: DP.l.get(c + D.pid)?.d === d ? DP.l.get(c + D.pid).t : Date.now() }); return l.sort((a, b) => b.d - a.d || a.t - b.t);
}
VS.deeps = () => { // 底なしの洞窟は、物語を結んだ人にだけ見せる
  const c = D.end ? DP.tab : 'a', l = dpRows(c), end = DPK[c][1];
  sheet(`${head('洞窟の立札')}${D.end ? `<div class="ctab two">${Object.entries(DPK).map(([k, v]) => `<button data-dp="${k}" class="${k === c ? 'on' : ''}" aria-pressed="${k === c}">${v[2]}</button>`).join('')}</div>` : ''}<p class="how">暗い洞窟の、どこまで灯を届けたか。とちゅうで倒れても、着いた階は残ります。</p>${status()}${l.length ? `<div class="list one">${l.map(o => `<div class="it${o.p === D.pid ? ' on' : ''}">${flame(light('o.hearth'))}<span>${esc(dpName(o))}${o.p === D.pid ? '（あなた）' : ''}<small>地下${o.d}階${o.d === end ? '、いちばん底' : ''}まで灯を届けた</small></span></div>`).join('')}</div>` : '<p>まだ、何も書かれていない。</p>'}`); SH.view = 'deeps';
};
$('sheet').addEventListener('click', e => { const k = e.target.closest('[data-dp]')?.dataset.dp; if (!DPK[k] || S) return; DP.tab = k; beep(420, .05); VS.deeps(); });
MAPP.deeps = ['#a9743f', '洞窟の立札', 'r'];
const DPAT = [-3.5, -7.5]; // 森の入口の、左手。2人で乗る石（trial.js の PAIR）を踏まずに読める所
function dpPut(wall, night) {
  const [x, z] = DPAT, g = grp(); g.position.set(x, 0, z); g.rotation.y = .12; TS.add(g); wall(x - .55, z, .3); wall(x, z, .3); wall(x + .55, z, .3);
  for (const k of [-1, 1]) { add(g, 'box', 0x6b4a34, k * .78, .85, 0, .12, 1.7, .12); add(g, 'rock', 0x9c9484, k * .78, .06, .06, .18, .12, .16); }
  add(g, 'box', 0xc08a52, 0, 1.08, 0, 1.5, .96, .07); add(g, 'box', 0xe8d3a4, 0, 1.08, .045, 1.32, .8, .02); for (const k of [-1, 1]) add(g, 'box', 0x7a4f32, 0, 1.78 - Math.abs(k) * .03, k * .13, 1.95, .07, .34, k * .5);
  const n = Math.min(5, Math.max(1, dpRows('a').length)); for (let i = 0; i < n; i++) { const y = 1.36 - i * .14; add(g, 'box', 0xe2703a, -.54, y, .06, .07, .07, .01); add(g, 'box', 0x5a4030, -.27, y, .06, .3, .045, .01); add(g, 'box', 0x8a6a4c, .24, y, .06, .5 - (i % 3) * .07, .035, .01); }
  add(g, 'cyl', 0x3a2c28, .95, 1.62, .12, .02, .2, .02); add(g, 'ball', glow(0xffc45a), .95, 1.42, .12, .1, .13, .1); add(g, 'cone', 0x3a2c28, .95, 1.57, .12, .13, .1, .13); halo(g, 0xffb040, .95, 1.42, .16, night ? 2.6 : 1.3);
}
