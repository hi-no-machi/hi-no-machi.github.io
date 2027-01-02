// ===== 贈り物：倉庫の物を1つ包んで、決めた人へ渡す。相手がいなくても、次に来たときに届く =====
// shelf に { g, to, tn, i, m, n, p, t } で置く。k が無いので、前の版の画面では棚の品物として扱われない（ルールの変更もいらない）
// 消えない・増えないための決まり：
//  渡す人　倉庫から出すのと同時に D.gout に書き、保存できたと返事が来るまで持っておく。同じIDで送り直すので2つにならない
//  もらう人　倉庫に入れるのと同時に D.gin にIDを書く。同じIDの包みは二度と開かない。そのあと、開いた印 w を付ける
//  片づけ　w を見た渡し主が消す。渡し主が来ないときは、60日たってから誰かが消す
const GPDAY = 3, GPWAIT = 10, GPFULL = 60, GPKEEP = 60; // 1日に贈れる数、1人に届いたまま待てる数、倉庫の上限、覚えておくIDの数
const GPNOTE = ['いつもありがとう', 'よかったら、どうぞ', '冒険のおともに', 'おめでとう！', 'また遊ぼうね'];
const GP = { all: [], ready: false, busy: false, to: null, k: '', m: 0, told: new Set(), thx: new Set(), del: new Set(), mark: new Set() };
D.gout = Array.isArray(D.gout) ? D.gout : []; D.gin = Array.isArray(D.gin) ? D.gin : [];
RICON.gift = '<path d="M4 13h24v15H4Z" fill="#e2603a"/><path d="M3 9h26v6H3Z" fill="#f08a5a"/><path d="M14 9h4v19h-4Z" fill="#ffe2a8"/><path d="M16 9C9 9 7 3 11 3s5 6 5 6 1-6 5-6 2 6-5 6Z" fill="none" stroke="#ffe2a8" stroke-width="2.6"/>';
const gpLeft = () => Math.max(0, GPDAY - (D.gday?.d === today() ? D.gday.n : 0)), gpMine = () => GP.all.filter(x => x.to === D.pid && !x.w && !D.gin.includes(x.id)), gpFor = id => GP.all.filter(x => x.to === id && !x.w).length + D.gout.filter(q => q.to === id && !GP.all.some(x => x.id === q.i)).length;
const gpOn = () => SH.state === 'on' && SH.write !== false && GP.ready;

// ----- 渡す -----
function gpSend() {
  const o = GP.to, i = D.store.indexOf(GP.k); if (!o || i < 0 || !gpOn() || S || !gpLeft() || !idOk(o.id) || o.id === D.pid || gpFor(o.id) >= GPWAIT) return;
  D.store.splice(i, 1); D.gday = { d: today(), n: GPDAY - gpLeft() + 1 }; D.gout.push({ i: newId(), to: o.id, tn: o.n, k: GP.k, m: GP.m, t: Date.now() }); save();
  tune([523, 659, 784]); if (me) puff(me.position.x, me.position.z, 0xffcf5c, 14, 1); say(`${ITEMS[GP.k].n}を包んで、${o.n}さんへ贈った`, 'good'); spark('share', `${o.n}さんへ${ITEMS[GP.k].n}を贈った`); GP.k = ''; GP.to = null; gpFlush(); townHud(); VS.parcel();
}
async function gpFlush() { // まだ届いていない包みを届ける。途中で切れたら、次に開いたときに続きから
  if (GP.busy || !gpOn() || !D.gout.length) return; GP.busy = true;
  try {
    for (const q of [...D.gout]) {
      const doc = SH.db.doc(`shelf/${q.i}`), v = await doc.get();
      if (!v.exists) try { await doc.set({ g: 1, to: q.to, tn: q.tn, i: q.k, m: q.m, n: D.ava?.name || AVA0.name, p: D.pid, t: q.t }); } catch (e) { // 街にはっきり断られたときだけ、倉庫に戻す。返事がないだけのときは戻さない（2つに増えるため）
        if (!/permission/i.test(String(e?.message))) throw e; if (D.gout.some(x => x.i === q.i)) { D.gout = D.gout.filter(x => x.i !== q.i); D.store.push(q.k); if (D.gday?.n > 0) D.gday.n--; save(); say(`包みを届けられなかった。${ITEMS[q.k]?.n || '品物'}は倉庫に戻した`); } continue;
      }
      D.gout = D.gout.filter(x => x.i !== q.i); save();
    }
  } catch (e) {} GP.busy = false; if (SH.view === 'parcel') redraw();
}

// ----- 受け取る -----
function onParcel(s) {
  if (s.metadata.fromCache && !GP.ready) return; GP.ready = true;
  const raw = rows(s).filter(x => x.g || !x.k && x.w); // w だけが残ったかけらも、ここで片づける
  GP.all = raw.filter(x => x.g && idOk(x.id) && idOk(x.to) && idOk(x.p) && Object.hasOwn(ITEMS, String(x.i))).map(x => ({ id: x.id, to: x.to, tn: cleanName(x.tn), k: x.i, m: pickN(x.m, GPNOTE.length, 0), by: cleanName(x.n), p: x.p, t: num(x.t, 0, 1e14), w: x.w && typeof x.w === 'object' ? { n: cleanName(x.w.n) } : null })).sort((a, b) => a.t - b.t);
  for (const x of GP.all) if (x.w && x.p === D.pid && !GP.del.has(x.id)) { GP.del.add(x.id); D.gout = D.gout.filter(q => q.i !== x.id); save(); setTimeout(() => SH.db.doc(`shelf/${x.id}`).delete().catch(() => {}).then(() => GP.del.delete(x.id)), 1500); if (GP.thx.has(x.id)) continue; GP.thx.add(x.id); D.thx++; save(); say(`${x.w.n}さんが、贈った${ITEMS[x.k].n}を開けた。「ありがとう！」`, 'good'); if (!S) SFX.lv(); }
  if (SH.write) for (const x of raw) if (x.w && x.p !== D.pid && Date.now() - num(x.t, 0, 1e14) > 5184e6) SH.db.doc(`shelf/${x.id}`).delete().catch(() => {});
  gpMark(); gpHud(); if (SH.view === 'parcel') redraw(); if (D.gout.length) setTimeout(gpFlush, 300);
}
function gpMark() { // 開けた印を付ける。付けそこねても、D.gin に残っているので、次のときに付け直す
  if (SH.state !== 'on') return; for (const x of GP.all) if (x.to === D.pid && !x.w && D.gin.includes(x.id) && !GP.mark.has(x.id)) { GP.mark.add(x.id); SH.db.doc(`shelf/${x.id}`).update({ w: { n: D.ava?.name || AVA0.name, p: D.pid } }).catch(() => {}).then(() => GP.mark.delete(x.id)); }
}
function gpOpen(id) {
  const x = gpMine().find(v => v.id === id); if (!x || S || D.store.length >= GPFULL) return;
  const live = new Set(GP.all.map(v => v.id)); D.gin.push(x.id); D.gin = D.gin.filter((v, i) => live.has(v) || i >= D.gin.length - GPKEEP); D.store.push(x.k); save(); gpMark(); gpHud(); townHud(); SFX.get(); tune([523, 659, 784, 1047]); if (me) puff(me.position.x, me.position.z, 0xffcf5c, 20, 1.2);
  const n = gpMine().length; sheet(`${head('包みを開けた')}<div class="reveal">${ICON(x.k)}<small>${esc(x.by)}さんから「${GPNOTE[x.m]}」</small><h2>${ITEMS[x.k].n}</h2><p>${ITEMS[x.k].d}</p><p class="how">倉庫に入れました。</p></div><div class="row"><button class="p" data-gp="${n ? 'top' : 'back'}" data-i="${esc(x.p)}" data-n="${esc(x.by)}">${n ? `次の包みを見る（あと${n}つ）` : 'お返しを贈る'}</button><button data-close>終わる</button></div>`); say(`${x.by}さんから、${ITEMS[x.k].n}をもらった`, 'good');
}

// ----- 画面 -----
function gpPeople() { // 近くの人、いま遊んでいる人、丘に家がある人の順
  const p = me?.position, seen = new Set([D.pid]), out = [], put = (id, n, s) => { if (idOk(id) && !seen.has(id)) { seen.add(id); out.push({ id, n, s }); } };
  const on = [...NET.others.values()].filter(o => o.pid).map(o => ({ o, d: o.s || !o.g?.visible || !p ? 1e9 : Math.hypot(o.g.position.x - p.x, o.g.position.z - p.z) })).sort((a, b) => a.d - b.d);
  for (const { o, d } of on) put(o.pid, o.name, d < 6 ? 'すぐ近くにいる' : o.s ? '洞窟を冒険中' : 'いま街にいる');
  for (const h of SH.homes) put(h.id, h.by, `${h.hn ? `「${h.hn}」の人。` : ''}次に来たときに届く`); return out.slice(0, 60);
}
VS.parcel = () => {
  const got = gpMine(), on = gpOn(), left = gpLeft(), o = GP.to, full = D.store.length >= GPFULL; let h = `${head('贈り物')}${on ? '' : status() || '<p>贈り物は、街につながっているときに使えます。</p>'}`;
  if (got.length && !o) h += `<h3>届いた包み（${got.length}）</h3>${full ? '<p class="how">倉庫がいっぱいです。物を減らすと、開けられます。包みはなくなりません。</p>' : ''}<div class="list">${got.map(x => `<button class="it" data-gp="open" data-i="${esc(x.id)}"${full ? ' disabled' : ''}>${ICON('gift')}<span>${esc(x.by)}さんから<small>「${GPNOTE[x.m]}」　押すと開ける</small></span></button>`).join('')}</div>`;
  if (o) {
    const c = {}; D.store.forEach(k => c[k] = (c[k] || 0) + 1); if (!c[GP.k]) GP.k = ''; const wait = gpFor(o.id) >= GPWAIT, ok = on && left && GP.k && !wait;
    h += `<p><b>${esc(o.n)}さん</b>へ贈る物を、1つ選びます。</p>${wait ? '<p class="how">この人には、まだ開けていない包みがたくさんあります。開けてもらってから、また贈りましょう。</p>' : ''}${Object.keys(c).length ? `<div class="list">${Object.entries(c).map(([k, n]) => `<button class="it${k === GP.k ? ' on' : ''}" data-gp="item" data-k="${k}" aria-pressed="${k === GP.k}">${ICON(k)}<span>${ITEMS[k].n} ×${n}<small>${ITEMS[k].d}</small></span></button>`).join('')}</div>` : '<p class="how">倉庫に、贈れる物がない。台所で料理を作ると贈れる。</p>'}<h3>そえる言葉</h3><div class="wishes">${GPNOTE.map((s, i) => `<button data-gp="note" data-i="${i}" class="${i === GP.m ? 'on' : ''}">${s}</button>`).join('')}</div><button class="big gpsend" data-gp="send"${ok ? '' : ' disabled'}>${!left ? '今日はもう贈れません' : GP.k ? `${ITEMS[GP.k].n}を包んで贈る` : '贈る物を選んでください'}</button><p class="how">贈った物は、戻りません。</p><div class="row"><button data-gp="top">相手を選び直す</button></div>`;
  } else {
    const l = gpPeople(), out = [...D.gout.map(q => [q.tn, q.k, '届けています…']), ...GP.all.filter(x => x.p === D.pid && !x.w && !D.gout.some(q => q.i === x.id)).map(x => [x.tn, x.k, 'まだ開けていない'])];
    h += `<h3>誰かに贈る</h3><p class="how">倉庫の物を1つ、包んで渡せます。相手がいなくても、次に来たときに届きます。1日${GPDAY}つまで（今日はあと${left}つ）。</p>${l.length ? `<div class="list">${l.map(p => `<button class="it" data-gp="to" data-i="${esc(p.id)}" data-n="${esc(p.n)}"${on && left ? '' : ' disabled'}><span>${esc(p.n)}<small>${esc(p.s)}</small></span></button>`).join('')}</div>` : '<p>まだ、贈る相手がいない。街で会った人や、丘に家がある人に贈れます。</p>'}${out.length ? `<h3>贈った包み</h3><div class="list">${out.map(([n, k, s]) => `<div class="it">${ICON(k)}<span>${esc(n)}さんへ ${ITEMS[k]?.n || ''}<small>${s}</small></span></div>`).join('')}</div>` : ''}`;
  }
  sheet(h); SH.view = 'parcel';
};
const gpButton = () => `<div class="row"><button data-gp="top">贈り物${gpMine().length ? `（${gpMine().length}つ届いています）` : 'を渡す'}</button></div>`;
function gpHud() { // 届いた包みの知らせ
  const n = gpMine().length, b = $('parcel'), show = !!n && !S && !NG.on && !MK.on && !BM.on; b.hidden = !show; document.body.classList.toggle('hasgift', show); if (!show) return;
  const h = `${ICON('gift')}<span>贈り物が届いた<small>${n}つ。押すと見る</small></span>`; if (b.h !== h) { b.h = h; b.innerHTML = h; } document.body.style.setProperty('--logp', `${b.offsetTop + b.offsetHeight + 18}px`);
  const fresh = gpMine().filter(x => !GP.told.has(x.id)); fresh.forEach(x => GP.told.add(x.id)); if (fresh.length) { say(fresh.length > 1 ? `贈り物が${fresh.length}つ届いた` : `${fresh[0].by}さんから、贈り物が届いた`, 'good'); tune([659, 784]); }
}
$('parcel').onclick = () => { if (S || NG.on || !$('sheet').hidden) return; GP.to = null; VS.parcel(); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gp]'), q = b?.dataset; if (!b || b.disabled || S) return;
  if (q.gp === 'top') { GP.to = null; VS.parcel(); }
  if (q.gp === 'to' || q.gp === 'back') { if (!idOk(q.i) || q.i === D.pid) return; GP.to = { id: q.i, n: cleanName(q.n) }; GP.k = ''; VS.parcel(); }
  if (q.gp === 'item') { GP.k = q.k; beep(480, .05); redraw(); } if (q.gp === 'note') { GP.m = pickN(+q.i, GPNOTE.length, 0); beep(480, .05); redraw(); }
  if (q.gp === 'send') gpSend(); if (q.gp === 'open') gpOpen(q.i);
});
setInterval(() => { gpFlush(); gpMark(); gpHud(); }, 4000);
