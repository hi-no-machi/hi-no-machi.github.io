// ===== 2つの街の行き来：家族の街（home）と、だれでも来られる街（open） =====
// 主人公は1人。倉庫、こはく、灯、物語、家は、どちらの街でも同じ物（D にそのまま入っている）
// 街ごとに分けるのは、その街へ「届ける途中」の物と、その街の様子だけ（TWK）。今いる街の分だけが D の表に出ていて、もう1つの街の分は D.tw にしまってある。
// こうしないと、家族の街に置くはずの品が、もう1つの街に届いてしまう
const TOWN = typeof BT !== 'undefined' && BT.town === 'open' ? 'open' : 'home', OPENT = TOWN === 'open', TWK = ['pend', 'shared', 'gout', 'gin', 'hurt', 'rseen'];
if ((D.at || 'home') !== TOWN) { // 前とちがう街に来た：今の分をしまい、この街の分を出す。1度の保存で入れかえるので、途中で消えることはない
  const w = D.tw && typeof D.tw === 'object' ? D.tw : {}, now = w[TOWN] || {}, old = {}; for (const k of TWK) { if (D[k] !== undefined) old[k] = D[k]; if (now[k] === undefined) delete D[k]; else D[k] = now[k]; }
  D.tw = { ...w, [D.at || 'home']: old }; delete D.tw[TOWN]; D.at = TOWN; save();
}
const TW = { rep: {}, mod: {}, go: false, last: {}, names: new Map(), n: 0 }, REPN = 3; // REPN人から知らせがあると、霧がかかる
const twOther = OPENT ? 'home' : 'open', twCan = () => typeof BT !== 'undefined' && (OPENT ? !!BT.home : !!window.FB_OPEN);

// ----- 見えなくする：知らせのあった人の家と名前を、霧でつつむ -----
D.hid = Array.isArray(D.hid) ? D.hid : [];
const twHid = id => OPENT && id !== D.pid && typeof id === 'string' && (D.hid.includes(id) || TW.mod[id] === 'h' || TW.mod[id] !== 'o' && Object.keys(TW.rep[id] || {}).length >= REPN), FOGN = '霧の人';
const twName = (id, n) => OPENT && (!id || twHid(id)) ? FOGN : n;
if (OPENT) FB.mask = (c, id, v) => { // 届いた記録を、ゲームに渡す前に通す
  const p = c === 'homes' || c === 'duels' ? id : v.p, h = twHid(p); if (!h && !v.w?.p && !v.f?.p) return v; const o = { ...v };
  if (h) { if ('n' in o) o.n = FOGN; if (c === 'homes') Object.assign(o, { hn: '霧の中の家', b: '', u: '', p: '[]' }); } for (const k of ['w', 'f']) if (o[k]?.p && twHid(o[k].p)) o[k] = { ...o[k], n: FOGN }; if (c === 'shelf' && o.to && twHid(o.to)) o.tn = FOGN; return o;
};
function twFog(g, h, x, z) { // 霧のかかった区画の見た目
  if (!twHid(h.id)) return; for (let i = 0; i < 9; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: haloT, color: 0xe8eef4, transparent: true, opacity: .8, depthWrite: false })); s.position.set(x + 1.6 + (i % 3) * 2.4, .9 + (i % 2) * .5, z + 1.6 + Math.floor(i / 3) * 2.4); s.scale.set(5.4, 3.6, 1); g.add(s); }
}
function twSeen() { if (OPENT) { FB.subs.forEach(s => s(true)); if (NET.room?.peers) hear(NET.room.peers()); } } // 霧のかかり方が変わったら、届いている分を通し直す
async function twWatch() { // 知らせと、作った人の判断を受け取る
  if (!OPENT || !FB.db || TW.on) return; TW.on = true; const take = k => s => { TW[k] = s.val() || {}; const sig = JSON.stringify([Object.keys(TW.rep).filter(i => Object.keys(TW.rep[i]).length >= REPN), TW.mod]); if (sig !== TW.sig) { TW.sig = sig; twSeen(); }
    if (!TW.told && D.home && (TW.mod[D.pid] === 'h' || TW.mod[D.pid] !== 'o' && Object.keys(TW.rep[D.pid] || {}).length >= REPN)) { TW.told = 1; say('あなたの家と名前は、いま霧につつまれて、ほかの人には見えません。作った人が確かめるまで、お待ちください'); } };
  for (const k of ['rep', 'mod']) FB.db.ref(`${FB.W}/${k}`).on('value', take(k), () => {});
}
const twButton = (id, n) => OPENT && idOk(id) && id !== D.pid && !npcHomes().some(h => h.id === id) ? `<div class="row"><button data-tw="ask" data-i="${esc(id)}" data-n="${esc(n)}">${D.hid.includes(id) ? 'また見えるようにする' : '困ったことを知らせる'}</button></div>` : '';
const REPW = ['名前がよくない', '家や看板がよくない', 'そのほか'];
function twAsk(id, n) {
  if (D.hid.includes(id)) { D.hid = D.hid.filter(x => x !== id); save(); FB.db.ref(`${FB.W}/rep/${id}/${FB.uid}`).remove().catch(() => {}); twSeen(); sheet(''); return say('霧が晴れた。また見えるようになった'); }
  TW.who = id; sheet(`${head('困ったことを知らせる')}<p><b>${esc(n)}さん</b>の名前と家が、あなたの画面では、すぐに霧につつまれて見えなくなります。相手には伝わりません。</p><p class="how">${REPN}人から知らせがあると、みんなの画面でも見えなくなり、作った人が確かめます。</p><div class="list">${REPW.map((w, i) => `<button class="it" data-tw="rep" data-k="${i}"><span>${w}</span></button>`).join('')}</div>`);
}
async function twRep(k) {
  const id = TW.who; if (!idOk(id) || D.hid.includes(id)) return; D.hid = [...D.hid, id].slice(-200); save(); twSeen(); sheet(''); say('知らせました。この人の名前と家は、霧につつまれました');
  try { await FB.db.ref(`${FB.W}/rep/${id}/${FB.uid}`).set({ k, t: Date.now() }); } catch (e) {}
}
async function twMod() { // 作った人だけの画面：知らせを見て、霧をかける・晴らす
  const ids = [...new Set([...Object.keys(TW.rep), ...Object.keys(TW.mod)])].filter(idOk).sort((a, b) => Object.keys(TW.rep[b] || {}).length - Object.keys(TW.rep[a] || {}).length).slice(0, 60); sheet(`${head('知らせのあった人')}<p>読みこんでいます…</p>`);
  const l = await Promise.all(ids.map(async i => { let v = null; try { v = (await FB.db.ref(`${FB.W}/db/homes/${i}`).get()).val(); } catch (e) {} return [i, v]; }));
  sheet(`${head('知らせのあった人')}<p class="how">${REPN}人から知らせがあると、自動で霧がかかります。「霧を晴らす」を選ぶと、そのあと知らせが増えても、かかりません。</p>${l.length ? l.map(([i, v]) => { const r = Object.values(TW.rep[i] || {}), m = TW.mod[i], on = m === 'h' || m !== 'o' && r.length >= REPN, w = REPW.map((n, k) => [n, r.filter(x => x.k === k).length]).filter(x => x[1]).map(([n, c]) => `${n} ${c}`).join('、'); return `<div class="card"><b>${esc(v ? cleanName(v.n) : '家のない人')}${v?.hn ? `「${esc(homeName(v.hn))}」` : ''}</b><p>${on ? '霧がかかっています' : '見えています'}。知らせ${r.length}人${w ? `（${w}）` : ''}</p><button data-tw="mod" data-i="${esc(i)}" data-k="${on ? 'o' : 'h'}">${on ? '霧を晴らす' : '霧をかける'}</button></div>`; }).join('') : '<p>知らせは、まだありません。</p>'}`);
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-tw]'), q = b?.dataset; if (!b || b.disabled || S) return;
  if (q.tw === 'ask') twAsk(q.i, q.n); if (q.tw === 'rep') twRep(+q.k); if (q.tw === 'list') twMod(); if (q.tw === 'go') twGo(q.k); if (q.tw === 'name') { sheet(''); maker(); } if (q.tw === 'in') { D.opn = 1; save(); sheet(''); TW.enter?.(); }
  if (q.tw === 'mod') { b.disabled = true; try { await FB.db.ref(`${FB.W}/mod/${q.i}`).set(q.k); TW.mod = { ...TW.mod, [q.i]: q.k }; twMod(); } catch (x) { b.textContent = 'できませんでした。作った人のリンクで開いてください'; } }
});

// ----- 知らない人もいる街へ入る前に、1度だけ確かめる -----
if (OPENT) FB.gate = D.opn || !D.ava ? Promise.resolve() : new Promise(r => { TW.enter = r; const t = setInterval(() => { if (D.opn) return clearInterval(t); if (S || OP.on || MK.on || !me || !$('sheet').hidden) return; sheet(twWarn(true)); }, 600); });
const twWarn = here => `${head('となりの街')}<p>ここから先は、<b>知らない人も遊びに来る街</b>です。</p><div class="card"><b>ほかの人に見える物</b><p>名前「${esc(D.ava?.name || AVA0.name)}」と姿${D.home ? `、丘の家${D.home.hn ? `「${esc(homeName(D.home.hn))}」` : ''}` : ''}。名前や家の看板に、本名や学校の名前が入っていないか、確かめてください。</p></div><p class="how">持ち物、こはく、灯、物語の進みは、どちらの街でも同じです。家族の街の場所は、だれにも知られません。</p><div class="row"><button class="p" data-tw="${here ? 'in' : 'go'}" data-k="open">${here ? 'この街に入る' : '舟に乗る'}</button><button data-tw="name">名前を変える</button>${here && BT.home ? '<button data-tw="go" data-k="home">自分の街へ帰る</button>' : ''}</div>`;
if (OPENT) { const p = document.createElement('p'); p.className = 'how'; p.textContent = '知らない人も来る街です。本名は使わないでください。'; $('mkname').closest('.r')?.after(p); }

// ----- 渡し舟 -----
const BOAT = [-17.7, 10.6];
function boatPut(A, wall, night) { // 池の南の舟着き場。行き先があるときだけ、舟がいる
  if (!twCan()) return; const [x, z] = BOAT, g = grp(); g.position.set(x + .5, 0, z - 1.75); g.rotation.y = .35; TS.add(g); OUT.boat = g;
  for (let i = 0; i < 4; i++) A('box', i % 2 ? 0xa9743f : 0xb98450, x + .35, .12, z - .45 - i * .3, .8, .07, .28);
  add(g, 'box', 0x6b4028, 0, .16, 0, .62, .14, 1.5); for (const k of [-1, 1]) add(g, 'box', 0x8a5a36, k * .34, .3, 0, .07, .24, 1.6, 0, 0, -k * .25); for (const k of [-1, 1]) add(g, 'box', 0x8a5a36, 0, .32, k * .8, .6, .26, .08, k * .35); add(g, 'box', 0xc99a62, 0, .32, .1, .6, .05, .24);
  limb(g, 0x7a4f32, [0, .3, -.72], [0, 1.25, -.86], .03); add(g, 'box', glow(night ? 0xffd98a : 0xffeeb8), 0, 1.2, -.66, .17, .22, .17); if (night) halo(g, 0xffb860, 0, 1.2, -.66, 2.2);
  sign('渡し舟', x + .4, 1.9, z - .9); spotsT.push({ id: 'boat', x, z, r: 1.3 });
}
function boatView() {
  if (OPENT) return sheet(`${head('渡し舟')}<p>舟の人「もとの街へ、帰るかい。灯は、こっちからも見えているよ」</p><div class="row"><button class="p" data-tw="go" data-k="home">自分の街へ帰る</button><button data-close>もう少しいる</button></div>`);
  sheet(D.opn ? `${head('渡し舟')}<p>舟の人「となりの街にも、灯がともったよ。乗っていくかい」</p><div class="row"><button class="p" data-tw="go" data-k="open">となりの街へ渡る</button><button data-close>また今度</button></div>` : twWarn(false));
}
async function twGo(to) { // 届ける途中の物をできるだけ届け、控えを送ってから、もう1つの街を開く
  if (TW.go || S || NG.on || to === TOWN) return; TW.go = true; if (to === 'open') D.opn = 1; save(); sheet(`<div class="reveal"><h2>舟は、霧の中をすすむ</h2><p>${to === 'open' ? '向こう岸に、灯が見える。' : '見なれた灯が、近づいてくる。'}</p></div>`); SFX.floor();
  flush(); gpFlush(); const end = Date.now() + 3000; while (Date.now() < end && (FB.pend > 0 || SH.state === 'on' && (D.pend.length || D.gout.length))) await new Promise(r => setTimeout(r, 120));
  save(); try { await Promise.race([btSave(true), new Promise(r => setTimeout(r, 4000))]); } catch (e) {} btTown(to);
}
function twHome(m) { // もう1つの街で直した家を、この街にも写す
  if (!D.opn || !D.home || D.pend.some(q => q.o === 'h') || m && m.v >= D.home.v) return; sendHome();
}
function twDenied(q) { // 街に断られた物のうち、もう送る意味のない物は、手もとから片づける
  if (OPENT && ['x', 'v', 'r'].includes(q.o)) { D.pend = D.pend.filter(x => x.i !== q.i); save(); }
}
function twArrive() { // 舟で着いたとき
  let b = null; try { b = sessionStorage.getItem('hi-boat'); sessionStorage.removeItem('hi-boat'); } catch (e) {} if (!b || S || !me || !twCan()) return; me.position.set(BOAT[0] + .6, 0, BOAT[1] + .5); camT.copy(me.position); say(OPENT ? 'となりの街に着いた' : '自分の街へ帰ってきた', 'good');
}
