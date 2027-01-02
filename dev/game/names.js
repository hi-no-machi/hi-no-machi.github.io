// ===== 名前：すでにいる人と同じ名前を選べないようにする。変えた名前を、街の記録にも届ける =====
// 名前の一覧は、別に作らない。もう届いている街の記録（家、今いる人、挑戦状、棚、寄付、灯）から集めるので、ルールは変わらない
// 前から同じ名前だった人は、そのまま遊べる（名前を変えるときだけ確かめる）
// D.nmq = 1：街につながる前に決めた名前。つながったら1度確かめ、かぶっていたら決め直してもらう
const NM = { ok: false, told: false, sent: false };
const nmKey = s => cleanName(s).normalize('NFKC').toLowerCase().replace(/\s/g, ''); // 全角と半角、大文字と小文字、空白のちがいだけなら、同じ名前とみなす
function nmAll() { // 持ち主の番号 → 名前。今いる人、家、ほかの記録（新しい順）の順に信じる。だから、変える前の古い名前は、空く
  const m = new Map(), put = (id, n) => { if (idOk(id) && id !== D.pid && !m.has(id)) m.set(id, n); };
  for (const o of NET.others.values()) put(o.pid, o.name); for (const h of SH.homes) put(h.id, h.by);
  [...SH.duels.map(d => [d.id, d.by, d.t]), ...[...SH.gifts, ...SH.shelf, ...SH.lights.values()].map(x => [x.p, x.by, x.t])].sort((a, b) => b[2] - a[2]).forEach(([id, n]) => put(id, n)); return m;
}
const nmTaken = n => { const k = nmKey(n); return [...nmAll().values()].some(v => nmKey(v) === k); };
const nmFree = () => { let n = AVA0.name; for (let i = 2; nmTaken(n) && i < 999; i++) n = AVA0.name + i; return n; }; // 何も入れなかった人：旅人、旅人2、旅人3…
const nmBad = s => !!s.trim() && !(D.ava && !D.nmq && nmKey(s) === nmKey(D.ava.name)) && nmTaken(s); // 今の名前のままなら、いつでもよい
function nmShow() { const bad = MK.on && nmBad($('mkname').value); $('mknm').hidden = !bad; $('mkold').hidden = !!D.ava || !LK.on(); $('mkname').setAttribute('aria-invalid', bad); return bad; }
function nmPick() { // 「これにする」を押したとき。使えない名前なら null
  const s = $('mkname').value; if (nmShow()) { beep(160, .09); $('mkname').focus(); return null; }
  if (!D.ava || nmKey(s) !== nmKey(D.ava.name)) { if (NM.ok || typeof BT === 'undefined' || !BT.world) delete D.nmq; else D.nmq = 1; } else if (NM.ok) delete D.nmq;
  return s.trim() ? cleanName(s) : nmFree();
}
const nmHome = n => `${n.slice(0, 7)}の家`;
function nmSpread(old) { // 変えた名前を、家と挑戦状にも届ける。自分で付けた家の名前は、変えない
  const n = D.ava.name; if (D.home) { if (D.home.hn === nmHome(old)) D.home.hn = nmHome(n); D.home.v = Date.now(); save(); sendHome(); }
  const d = SH.duels.find(x => x.id === D.pid), q = D.pend.find(x => x.o === 'c'); if (d || q) { D.pend = D.pend.filter(x => x.o !== 'c'); ask({ o: 'c', x: { h: q ? q.x.h : d.h, t: Date.now(), a: q ? q.x.a : d.a } }); }
}
function nmMend(m) { // 前の版で名前を変えた人は、街の家が前の名前のまま。1度だけ届け直す。別の端末のほうが新しいときは、さわらない
  NM.ok = true; if (MK.on) nmShow(); if (NM.sent || !m || !D.home || !D.ava || m.v > D.home.v || m.by === cleanName(D.ava.name) || D.pend.some(q => q.o === 'h')) return; NM.sent = true; nmSpread(m.by);
}
setInterval(() => {
  if (!D.nmq || NM.told || !NM.ok || SH.state !== 'on' || S || OP.on || MK.on || BM.on || NG.on || DU.on || !me || !D.ava || !$('sheet').hidden) return; if (!nmTaken(D.ava.name)) { delete D.nmq; return save(); }
  NM.told = true; sheet(`${head('名前が重なっています')}<p>「${esc(D.ava.name)}」さんは、もうこの街にいます。見分けがつくように、別の名前を付けてください。</p><p class="how">持ち物や家は、そのままです。</p><div class="row"><button class="p" data-tw="name">名前を決め直す</button></div>`);
}, 3000);
