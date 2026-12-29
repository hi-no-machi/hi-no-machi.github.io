// ===== 2人の洞窟（試作）：2台のつなぎ役 =====
// つなぐのは、このページを今開いている人どうしだけ（claude の room）。何も保存しない。街の Firebase には、いっさいつながない
// 親（host）：ルールを動かし、様子 s を配る　子：自分の動き i を送るだけ。親がいなくなったら、子が続きを引きつぐ
const Link = { room: null, me: '', on: false, t: 0, role: '', G: null, seat: 0, q: [], n: 0, limN: 0, lim: null, seen: {}, k: 0, onState: () => {}, onWait: () => {}, bot: 0, botAt: 0, span: 0, rtt: [], pk: 0, pt: 0, ek: 0, again: 0, ag: 0 };
Link.ready = (async () => { try { Link.room = await window.claude?.use?.('room') || null; } catch (e) {} return !!Link.room; })();
const peersNow = () => Link.room.peers().filter(q => !q.sameTab && q.kind === 'viewer' && q.presence.t && !q.presence.z && Date.now() - q.updatedAt < 6000); // 6秒、合図がなければ「いない」とみなす
const tellRoom = m => { if (Link.room && !Link.bot) Link.room.presence(m).catch(() => {}); };
const publish = () => { const { G } = Link; tellRoom({ s: { ...G, dl: 0 }, i: null }); Link.onState(G); };

Link.solo = speed => { Object.assign(Link, { bot: speed, role: 'host', seat: 0, q: [], n: 0 }); Link.G = Duo.make(Link.want ?? 2000, Link.span); Link.onState(Link.G); };
Link.pair = async () => {
  if (!await Link.ready) return false; const r = Link.room; Link.t = Date.now(); Link.bot = 0; Link.role = 'wait'; Link.G = null; Link.q = []; Link.n = 0;
  Link.me = r.peers().find(q => q.sameTab)?.peer || ''; tellRoom({ t: Link.t, z: null, s: null, i: null }); if (!Link.off) { Link.off = r.onPeers(() => { Link.me ||= r.peers().find(q => q.sameTab)?.peer || ''; meet(); }, () => { Link.dead = true; Link.onWait('dead'); }); } Link.onWait('look'); return true;
};
Link.stop = () => { if (Link.role && !Link.bot) tellRoom({ t: null, s: null, i: null }); Object.assign(Link, { role: '', G: null, q: [], bot: 0 }); };
const newer = (a, b, pa, pb) => a.e - b.e || a.v - b.v || (pa < pb ? 1 : -1);

function meet() { // だれかの様子が変わるたびに
  if (Link.bot || !Link.role || !Link.room) return; const L = Link, P = peersNow(), me = L.me; if (!me) return; ping(P); const hosts = P.map(q => [q, Duo.clean(q.presence.s)]).filter(([, s]) => s);
  if (L.role === 'wait') {
    const mine = hosts.find(([, s]) => s.seats.includes(me)); if (mine) return follow(mine[0], mine[1]);
    const open = hosts.find(([, s]) => s.seats.some((p, i) => i !== s.h && (!p || s.gone[i]))); if (open) { L.host = open[0].peer; tellRoom({ i: { to: L.host, join: 1, q: [] } }); return L.onWait('found'); }
    if (hosts.length) return L.onWait('full'); const rest = P.filter(q => !q.presence.s); if (!rest.length) return L.onWait('look');
    if (rest.every(q => L.t < q.presence.t || L.t === q.presence.t && me < q.peer)) { L.role = 'host'; L.seat = 0; L.G = Duo.make(L.want ?? 2000, L.span); L.G.seats = [me, '']; L.G.gone = [0, 1]; L.G.wait = 1; publish(); } return; // 先に開いた人が親になる
  }
  if (L.role === 'guest') { const h = hosts.find(([q, s]) => q.peer === L.host && s.seats[L.seat] === me); if (h) { L.lost = 0; follow(h[0], h[1]); } return; }
  // 親
  const G = L.G, o = 1 - L.seat, rival = hosts.find(([q, s]) => s.seats.includes(me) && (q.presence.i == null) && newer(s, G, q.peer, me) > 0); if (rival) { L.q = []; return follow(rival[0], rival[1]); } // 通信が切れて、どちらも親になった時は、進んでいる方に合わせる
  let ch = false; const back = P.find(q => q.peer === G.seats[o]); if (back) { if (G.gone[o] && back.presence.i?.to === me) { Duo.gone(G, o, 0); ch = true; } }
  else { const j = P.find(q => q.presence.i?.to === me && q.presence.i.join); if (j && (G.gone[o] || !G.seats[o])) { G.seats[o] = j.peer; G.p[o].k = 0; G.wait = 0; Duo.gone(G, o, 0); ch = true; } else if (!G.gone[o] && G.seats[o]) { L.lost ||= Date.now(); if (Date.now() - L.lost > 1500) { Duo.gone(G, o, 1); L.lost = 0; ch = true; } } }
  if (back) { L.lost = 0; ch = hear(back) || ch; } if (ch) publish();
}
function ping(P) { // 通信の往復をはかる。相手の合図の時刻を、受けとってからの長さと一緒に送り返す
  const L = Link, q = L.G && P.find(q => q.peer === L.G.seats[1 - L.seat]); if (!q) return; const { k, e } = q.presence; if (k !== L.pk) { L.pk = k; L.pt = Date.now(); }
  if (Array.isArray(e) && e[0] !== L.ek && Number.isFinite(e[0]) && Number.isFinite(e[1])) { L.ek = e[0]; const r = Date.now() - e[0] - e[1]; if (r >= 0 && r < 2e4) L.rtt = [...L.rtt.slice(-39), r]; }
}
function hear(q) { // 親が、子の動きを受けとる
  const G = Link.G, o = 1 - Link.seat, i = q.presence.i, p = G.p[o]; let ch = false; if (!i || i.to !== Link.me || !Array.isArray(i.q)) return false;
  for (const a of i.q.slice(0, 4)) { if (!Array.isArray(a) || !Number.isInteger(a[0]) || a[0] <= p.k) continue; if (G.ln && G.pd[o]) break; p.k = a[0]; ch = true; if (G.ln && a[3] < G.tn) continue; Duo.choose(G, o, { a: a[1] === 'move' ? 'move' : 'wait', d: a[2] }, Date.now()); } // 前の番に向けた動きは、使わない
  if (i.lim && i.lim[0] !== Link.limG) { Link.limG = i.lim[0]; Duo.setLim(G, i.lim[1], i.lim[2]); ch = true; } if (i.ag && i.ag !== Link.agG) { Link.agG = i.ag; if (G.over) { Link.G = Duo.again(G); ch = true; } } return ch;
}
function follow(q, s) { const L = Link, first = L.role !== 'guest'; L.role = 'guest'; L.host = q.peer; L.seat = s.seats.indexOf(L.me); if (!first && L.G && L.G.e === s.e && s.v < L.G.v) return; if (first) { L.q = []; L.n = Math.max(L.n, s.p[L.seat].k); tellRoom({ s: null }); say2(); } L.q = L.q.filter(a => a[0] > s.p[L.seat].k); if (first || !L.G || L.G.v !== s.v || L.G.e !== s.e) { L.G = s; L.onState(s); } }
const say2 = () => tellRoom({ i: { to: Link.host, q: Link.q, ...(Link.limN ? { lim: [Link.limN, Link.lim, Link.span] } : {}), ...(Link.ag ? { ag: Link.ag } : {}) } });

Link.act = a => { // 自分の動きを決める
  const L = Link, G = L.G; if (!G || G.over || !Duo.alive(G, L.seat)) return false;
  if (L.role === 'host') { if (G.ln && G.pd[L.seat]) return false; if (!Duo.choose(G, L.seat, a, Date.now())) return false; publish(); return true; }
  const calmNow = !G.ln && !Duo.near(G); if (L.q.length >= (calmNow ? 3 : G.ln ? 1 : 2) || G.ln && G.pd[L.seat]) return false; L.q.push([++L.n, a.a, a.d ?? 0, G.tn]); say2(); return true;
};
Link.pending = () => Link.q.map(a => ({ a: a[1], d: a[2] })); // まだ親に届いていない動き
Link.done = () => !!Link.G.pd[Link.seat] || Link.q.length > 0; // この番は、もう動いた
Link.setLim = (n, span = Link.span) => { Link.want = n; Link.span = span; if (Link.role === 'host') { Duo.setLim(Link.G, n, span); publish(); } else if (Link.role === 'guest') { Link.lim = n; Link.limN = Date.now(); say2(); } };
Link.retry = () => { if (Link.role === 'host') { Link.G = Duo.again(Link.G); publish(); } else { Link.ag = Date.now(); say2(); } };

const BOTS = { fast: [250, 500], mid: [600, 1300], slow: [1400, 3200] };
setInterval(() => { // 時計係
  const L = Link, G = L.G, now = Date.now(); if (!L.role) return; if (!L.bot && now - L.k > 1500) { L.k = now; tellRoom({ k: now, e: L.pk ? [L.pk, now - L.pt] : null }); }
  if (L.role === 'guest') { const h = peersNow().find(q => q.peer === L.host); if (!h) { L.lost ||= now; if (now - L.lost > 1500) { L.role = 'host'; L.q = []; L.lost = 0; G.e++; G.h = L.seat; Duo.gone(G, 1 - L.seat, 1); Duo.tick(G, now); publish(); } } else L.lost = 0; return; } // 親がいなくなった。続きは自分が引きつぐ
  if (!L.bot) meet(); if (L.role !== 'host') return;
  if (L.bot && !G.over && !G.pd[1]) { const key = `${G.ln}${G.tn}`; if (L.botKey !== key) { L.botKey = key; const [a, b] = BOTS[L.bot]; L.botAt = now + (G.ln ? a + Math.random() * (b - a) : 420); } if (now >= L.botAt) { L.botAt = now + 420; if (Duo.alive(G, 1)) { const a = Duo.bot(G, 1); if (G.ln || a.a !== 'wait') { Duo.choose(G, 1, a, now); publish(); } } } }
  if (Duo.tick(L.G, now, L.bot ? 0 : undefined)) publish();
}, 60);
document.addEventListener('visibilitychange', () => { if (Link.role && !Link.bot) tellRoom({ z: document.hidden ? 1 : null, k: Date.now() }); }); // 画面を閉じたら、すぐ知らせる
