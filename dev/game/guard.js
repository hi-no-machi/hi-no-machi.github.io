// ===== 街の守り：知らせのあった人の霧、届け出、新しい人の受付 =====
// 街は1つ。招待リンクを持つ人だけが入れて、自分の物しか書きかえられない（守りは dev/rules.js、届け出は fb.js の FB.claim）
const GRD = () => typeof FB !== 'undefined' && FB.guard; // 守りのルールが貼られた街か
if (D.at || D.tw) { // 版40〜43にあった「となりの街」から戻る。届ける途中だった物をまとめ、どちらの街の分も消さない
  const tw = D.tw && typeof D.tw === 'object' ? D.tw : {}, K = ['pend', 'shared', 'gout', 'gin', 'hurt', 'rseen'], far = D.at === 'open', o = far ? Object.fromEntries(K.map(k => [k, D[k]])) : tw.open || {};
  if (far) for (const k of K) { const v = tw.home?.[k]; if (v === undefined) delete D[k]; else D[k] = v; }
  const l = v => Array.isArray(v) ? v : []; D.pend = [...l(D.pend), ...l(o.pend).filter(q => ['g', 'p', 't', 'l'].includes(q?.o))]; D.gout = [...l(D.gout), ...l(o.gout)]; D.gin = [...l(D.gin), ...l(o.gin)];
  if (D.home && !D.pend.some(q => q.o === 'h')) D.pend.push({ i: `${D.pid}-${Date.now().toString(36)}h`, o: 'h' }); delete D.at; delete D.tw; delete D.opn; save();
}
const TW = { rep: {}, mod: {} }, REPN = 3; // REPN人から知らせがあると、霧がかかる

// ----- 見えなくする：知らせのあった人の家と名前を、霧でつつむ -----
D.hid = Array.isArray(D.hid) ? D.hid : [];
const twHid = id => GRD() && id !== D.pid && typeof id === 'string' && (D.hid.includes(id) || TW.mod[id] === 'h' || TW.mod[id] !== 'o' && Object.keys(TW.rep[id] || {}).length >= REPN), FOGN = '霧の人';
const twName = (id, n) => GRD() && (!id || twHid(id)) ? FOGN : n;
if (typeof FB !== 'undefined') FB.mask = (c, id, v) => { // 届いた記録を、ゲームに渡す前に通す
  const p = c === 'homes' || c === 'duels' ? id : v.p, h = twHid(p); if (!h && !v.w?.p && !v.f?.p) return v; const o = { ...v };
  if (h) { if ('n' in o) o.n = FOGN; if (c === 'homes') Object.assign(o, { hn: '霧の中の家', b: '', u: '', p: '[]' }); } for (const k of ['w', 'f']) if (o[k]?.p && twHid(o[k].p)) o[k] = { ...o[k], n: FOGN }; if (c === 'shelf' && o.to && twHid(o.to)) o.tn = FOGN; return o;
};
function twFog(g, h, x, z) { // 霧のかかった区画の見た目
  if (!twHid(h.id)) return; for (let i = 0; i < 9; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: haloT, color: 0xe8eef4, transparent: true, opacity: .8, depthWrite: false })); s.position.set(x + 1.6 + (i % 3) * 2.4, .9 + (i % 2) * .5, z + 1.6 + Math.floor(i / 3) * 2.4); s.scale.set(5.4, 3.6, 1); g.add(s); }
}
function twSeen() { if (GRD()) { FB.subs.forEach(s => s(true)); if (NET.room?.peers) hear(NET.room.peers()); } } // 霧のかかり方が変わったら、届いている分を通し直す
async function twWatch() { // 知らせと、作った人の判断を受け取る
  if (!GRD() || !FB.db || TW.on) return; TW.on = true; const take = k => s => { TW[k] = s.val() || {}; const sig = JSON.stringify([Object.keys(TW.rep).filter(i => Object.keys(TW.rep[i]).length >= REPN), TW.mod]); if (sig !== TW.sig) { TW.sig = sig; twSeen(); }
    if (!TW.told && D.home && (TW.mod[D.pid] === 'h' || TW.mod[D.pid] !== 'o' && Object.keys(TW.rep[D.pid] || {}).length >= REPN)) { TW.told = 1; say('あなたの家と名前は、いま霧につつまれて、ほかの人には見えません。作った人が確かめるまで、お待ちください'); } };
  for (const k of ['rep', 'mod']) FB.db.ref(`${FB.W}/${k}`).on('value', take(k), () => {});
}
const twButton = (id, n) => GRD() && idOk(id) && id !== D.pid && !npcHomes().some(h => h.id === id) ? `<div class="row"><button data-tw="ask" data-i="${esc(id)}" data-n="${esc(n)}">${D.hid.includes(id) ? 'また見えるようにする' : '困ったことを知らせる'}</button></div>` : '';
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
  const ids = [...new Set([...Object.keys(TW.rep), ...Object.keys(TW.mod)])].filter(idOk).sort((a, b) => Object.keys(TW.rep[b] || {}).length - Object.keys(TW.rep[a] || {}).length).slice(0, 60); sheet(`${head('街の見守り')}<p>読みこんでいます…</p>`);
  const l = await Promise.all(ids.map(async i => { let v = null; try { v = (await FB.db.ref(`${FB.W}/db/homes/${i}`).get()).val(); } catch (e) {} return [i, v]; }));
  sheet(`${head('街の見守り')}<div class="card"><b>新しい人の受付</b><p>${FB.shut ? 'いまは、お休みしています。もう入っている人は、そのまま遊べます。' : 'いまは、招待リンクを開いた人が、だれでも入れます。リンクが広まりすぎたときは、休みにできます。もう入っている人は、そのまま遊べます。'}</p><button data-tw="shut">${FB.shut ? '受付を始める' : '受付を休む'}</button></div><div class="card"><b>続きに戻れなくなった人</b><p>端末も3つの言葉もなくした人に、続きから遊べるリンクを作れます。必ず、本人だと確かめてから送ってください。</p><button data-tw="lost">人を選ぶ</button></div><h3>知らせのあった人</h3><p class="how">${REPN}人から知らせがあると、自動で霧がかかります。「霧を晴らす」を選ぶと、そのあと知らせが増えても、かかりません。</p>${l.length ? l.map(([i, v]) => { const r = Object.values(TW.rep[i] || {}), m = TW.mod[i], on = m === 'h' || m !== 'o' && r.length >= REPN, w = REPW.map((n, k) => [n, r.filter(x => x.k === k).length]).filter(x => x[1]).map(([n, c]) => `${n} ${c}`).join('、'); return `<div class="card"><b>${esc(v ? cleanName(v.n) : '家のない人')}${v?.hn ? `「${esc(homeName(v.hn))}」` : ''}</b><p>${on ? '霧がかかっています' : '見えています'}。知らせ${r.length}人${w ? `（${w}）` : ''}</p><button data-tw="mod" data-i="${esc(i)}" data-k="${on ? 'o' : 'h'}">${on ? '霧を晴らす' : '霧をかける'}</button></div>`; }).join('') : '<p>知らせは、まだありません。</p>'}`);
}
async function twLost() { // 作った人だけ：端末も言葉もなくした人の、自分専用のリンクを作り直す。鍵は find にあり、作った人しか読めない
  sheet(`${head('続きに戻れなくなった人')}<p>読みこんでいます…</p>`); let v; try { v = (await FB.db.ref(`${FB.W}/find`).get()).val() || {}; } catch (e) { return sheet(`${head('続きに戻れなくなった人')}<p>まだ使えません。Firebaseのルールに find の行を足すと、使えるようになります。</p>`); }
  const n = nmAll(), l = Object.keys(v).filter(i => i !== D.pid && btOk(v[i], 24)).map(i => [n.get(i) || '名前のわからない人', i]).sort((a, b) => a[0].localeCompare(b[0], 'ja')); TW.find = v;
  sheet(`${head('続きに戻れなくなった人')}<p class="how">リンクを開いた人は、その主人公で遊べてしまいます。本人にだけ送ってください。</p><div class="list">${l.map(([n, i]) => `<button class="it" data-tw="link" data-i="${esc(i)}"><span>${esc(n)}<small>押すと、リンクを送る</small></span></button>`).join('') || '<p>まだ、だれもいません。</p>'}</div>`);
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-tw]'), q = b?.dataset; if (!b || b.disabled || S) return;
  if (q.tw === 'ask') twAsk(q.i, q.n); if (q.tw === 'rep') twRep(+q.k); if (q.tw === 'list') twMod(); if (q.tw === 'lost') twLost(); if (q.tw === 'link' && TW.find?.[q.i]) btShare(btLink(false) + `&me=${TW.find[q.i]}`, '灯の街（あなた専用のリンク）', b.querySelector('small')); if (q.tw === 'name') { sheet(''); maker(); } if (q.tw === 'new') { b.disabled = true; twNew(); } if (q.tw === 'shut') { b.disabled = true; try { await FB.db.ref(`${FB.W}/shut`).set(FB.shut ? null : 1); FB.shut = !FB.shut; twMod(); } catch (x) { b.textContent = 'できませんでした。作った人のリンクで開いてください'; } }
  if (q.tw === 'mod') { b.disabled = true; try { await FB.db.ref(`${FB.W}/mod/${q.i}`).set(q.k); TW.mod = { ...TW.mod, [q.i]: q.k }; twMod(); } catch (x) { b.textContent = 'できませんでした。作った人のリンクで開いてください'; } }
});

if (typeof BT !== 'undefined' && BT.world) { const p = document.createElement('p'); p.className = 'how'; p.textContent = '街のみんなに見えます。本名は使わないでください。'; $('mkname').closest('.r')?.after(p); }

// ----- 届け出：「この主人公は、この端末の物」 -----
function twBad() { // 届け出が通らなかったとき。遊べるが、街には何も置けないので、わけと直し方を伝える
  if (TW.bad || !FB.bad) return; TW.bad = 1; const t = setInterval(() => { if (S || OP.on || MK.on || BM.on || !me || !$('sheet').hidden) return; clearInterval(t); SFX.floor();
    sheet(FB.bad === 'shut' ? `${head('街の受付')}<p>いま、この街は、新しい人の受付をお休みしています。</p><p class="how">ひとりで遊ぶことはできます。入りたいときは、招待してくれた人に聞いてください。</p><div class="row"><button class="p" data-close>わかった</button></div>`
      : `${head('街の受付')}<p>「${esc(D.ava?.name || AVA0.name)}」は、別の端末で、もう街に届け出てあります。この端末からは、街に物を置いたり、家を直したりできません。</p><div class="card"><b>同じ人として続ける</b><p>前から遊んでいる端末の「招待とデータ」で「3つの言葉」を作り、この端末の題名の画面の「だれで遊ぶ？」から、名前と言葉を入れてください。</p></div><div class="card"><b>新しい人として入る</b><p>この端末の持ち物や家は、そのままです。家は、新しい区画にも建ちます。</p><button data-tw="new">新しい人として入る</button></div><div class="row"><button data-close>あとで</button></div>`); }, 800);
}
async function twNew() { const p = 'u' + Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(36).padStart(2, '0')).join(''); D.pid = p; D.pend = D.pend.filter(q => q.o === 'p' || q.o === 'g').map((q, i) => ({ ...q, i: `${p}-${Date.now().toString(36)}${i}` })); if (D.home) { D.home.v = Date.now(); D.pend.push({ i: `${p}-${Date.now().toString(36)}h`, o: 'h' }); } save(); await btSave(true); location.reload(); }
function twDenied(q, mine) { // 街に断られたとき
  if (!GRD()) { if (mine && typeof FB !== 'undefined' && Date.now() - (TW.at || 0) > 60000) { TW.at = Date.now(); FB.claimed = null; FB.claim().then(ok => { if (!GRD()) return; twWatch(); twBad(); if (ok) { SH.did.delete(q.i); flush(); } }); } return; } // 遊んでいる間に、守りのルールが貼られた
  if (['x', 'v', 'r'].includes(q.o)) { D.pend = D.pend.filter(x => x.i !== q.i); save(); } // もう送る意味のない物は、手もとから片づける
}
