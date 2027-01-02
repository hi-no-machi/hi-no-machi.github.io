// ===== 起動：招待リンクを読み、自分のデータを確かめてから、ゲームを読みこむ =====
const BT = { save: 'chika3-v1', me: '', world: '', ownK: 'hi-own', useK: 'hi-use', seen: '', at: 0, busy: false, err: false, dirty: false, checked: false, base: 0, sent: new Set(), sat: false, off: false, leaving: false };
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const btKey = n => { const c = 'abcdefghjkmnpqrstuvwxyz23456789'; return Array.from(crypto.getRandomValues(new Uint8Array(n)), b => c[b % c.length]).join(''); }, btOk = (s, n) => typeof s === 'string' && s.length >= n && /^[a-z0-9]{1,60}$/.test(s);
// アプリとして入れる：iPhoneはアプリ用の保存場所が別なので、自分専用のアドレスのまま置いてもらう（manifestを付けると開始アドレスが置きかわり、データを引き継げない）
const btIOS = /iPhone|iPad/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1; let btAsk = null;
if (!btIOS) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'app.webmanifest'; document.head.append(l); }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); btAsk = e; });
// 前の入口（index.html）が端末に残っていると、新しいファイルと混ざって動かなくなる。ゲームを読みこむ前に番号を確かめ、古ければ入口から読み直す（1つの版につき1回だけ）
async function btFresh() {
  const q = new URLSearchParams(location.search); if (q.has('n')) history.replaceState(null, '', location.pathname + location.hash);
  const v = await Promise.race([fetch(`version.txt?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.ok ? r.text() : '').catch(() => ''), new Promise(r => setTimeout(r, 3000, ''))]), n = /^\d{1,6}\s*$/.test(v) ? +v : 0;
  if (n <= +window.GAME_V) return true; try { if (sessionStorage.getItem('hi-re') === String(n)) return true; sessionStorage.setItem('hi-re', String(n)); } catch (e) { return true; }
  location.replace(`${location.pathname}?n=${n}${location.hash}`); return false;
}
// 1つでも欠けたまま始めると、街が出なかったり、エラーが出続けたりする。全部そろうまで始めず、読めなければ、少し待ってやり直す
const btWait = ms => new Promise(r => setTimeout(r, ms)), btTry = async f => { for (const ms of [0, 500, 1500, 4000]) { await btWait(ms); try { return await f(ms); } catch (e) {} } throw 0; };
const btGet = f => btTry(async ms => { const r = await fetch(f, ms ? { cache: 'reload' } : {}); if (!r.ok) throw 0; await r.text(); });
const btRun = f => btTry(ms => new Promise((ok, no) => { const s = document.createElement('script'); s.src = ms ? `${f}${f.includes('?') ? '&' : '?'}r=${ms}` : f; s.onload = ok; s.onerror = () => { s.remove(); no(); }; document.body.append(s); }));
function btFail(f) {
  if (typeof US !== 'undefined' && US.d) { US.d.e++; US.d.r = `版${window.GAME_V} 読めないファイル ${String(f).split('/').pop()}`.slice(0, 160); try { localStorage.setItem(BT.useK, JSON.stringify(US.d)); } catch (e) {} }
  const p = document.getElementById('load'); if (!p) return; p.hidden = false; p.innerHTML = '<span style="text-align:center;padding:24px;line-height:1.8">ゲームの一部を、読みこめませんでした。<br>持ち物や家は、そのまま残っています。<br>電波のよい所で、もう一度開いてください。<br><button style="margin-top:16px;padding:0 24px;background:#26302c;color:#fff">もう一度開く</button></span>'; p.querySelector('button').onclick = () => location.reload();
}
const btRef = () => FB.db.ref(`${FB.W}/saves/${BT.me}`);
const btNum = k => { const v = lsGet(k); return v === null || !Number.isFinite(+v) ? null : +v; };
const btSum = s => { let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b, 33) ^ c; } return `${s.length}.${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`; };
(async () => {
  const lack = typeof THREE === 'undefined' ? 'three.min.js' : typeof FB === 'undefined' ? 'fb.js' : typeof US === 'undefined' ? 'usage.js' : typeof IA === 'undefined' ? 'inapp.js' : ''; if (lack) return btFail(lack);
  if (!await btFresh()) return;
  await btTab(); const h = new URLSearchParams(location.hash.slice(1)), w = h.get('w'), m = h.get('me'); if (btOk(w, 16)) lsSet('hi-w', w); BT.world = btOk(w, 16) ? w : lsGet('hi-w') || '';
  const own = lsGet('hi-me'), app = navigator.standalone || matchMedia('(display-mode: standalone)').matches, same = own && m !== own && app && btSeen().includes(btSum(m || '')); // ホーム画面のアイコンは、いつも置いた人のアドレスで開く。交代したあとなら、今の人のまま始める
  if (!same && btOk(m, 24) && m !== own && (!own || !lsGet(BT.save) || confirm('このリンクは、別のキャラクターの物です。\nこの端末で、そのキャラクターに切り替えますか？\n（今のデータは控えに残ります）'))) { if (lsGet(BT.save)) lsSet('hi-old', JSON.stringify({ me: own, d: lsGet(BT.save) })); let was = null; try { was = own && btEntry(JSON.parse(lsGet(BT.save)), own); } catch (e) {} lsSet('hi-ppl', JSON.stringify([...(was ? [was] : []), ...btPpl().filter(p => p.me !== m && ![btSum(m), was?.id].includes(p.id))])); if (own) btKnow(own); btKnow(m); btClear(m, true); }
  const ow = h.get('own'); if (btOk(ow, 16)) lsSet(BT.ownK, ow); // 作った人の鍵。アドレスからはすぐ消す
  BT.me = lsGet('hi-me') || btKey(26); lsSet('hi-me', BT.me); if (BT.world && (!h.get('me') || h.get('mv') || same)) history.replaceState(null, '', btLink(false)); // ふだんのアドレスは招待リンクと同じ。自分専用の鍵は載せない
  addEventListener('hashchange', () => { const k = new URLSearchParams(location.hash.slice(1)).get('me'); if (btOk(k, 24) && k !== BT.me) location.reload(); });
  try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw 0; } catch (e) { btSay('このブラウザでは、3Dの画面を出せません。<br>SafariかChromeで開きなおしてください。'); return; }
  FB.start(window.FB_CONFIG, BT.world); usStart(); iaShow(); let miss = ''; const files = Promise.all(window.GAME_FILES.map(f => btGet(f).catch(() => { miss ||= f; })));
  // 街にある控えを確かめてから始める。7秒で届かなければ、この端末の続きで始め、届いたときに確かめ直す
  BT.t0 = btNum('hi-t') || 0; let late = false; const got = btJoin().catch(() => { BT.err = true; }), v = await Promise.race([got, btWait(7000).then(() => { late = true; })]);
  if (BT.off) return; if (!late && v !== undefined) await btPick(v);
  if (btNum('hi-b') === -1 && !BT.checked && !lsGet(BT.save) && fbCan(window.FB_CONFIG, BT.world)) { btSay('続きを読みこめませんでした。<br>電波のよい所で、もう一度ためしてください。<br><button style="margin-top:14px;padding:0 22px;background:#ef5a3c;color:#fff">もう一度</button>').querySelector('button').onclick = () => location.reload(); return; } // 続きが届かないまま、新しい人として始めない
  BT.seen = lsGet(BT.save) || ''; if (late) got.then(v => { if (v !== undefined) btLate(v); });
  await files; if (BT.off) return; if (miss) return btFail(miss); for (const f of window.GAME_FILES) try { await btRun(f); } catch (e) { return btFail(f); }
  if (BT.checked) { BT.dirty = !!BT.seen; btSave(true); }
  setInterval(btSave, 5000); addEventListener('pagehide', () => btSave(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) btSave(true); });
})();
// ----- この端末で遊ぶ人（交代は login.js） -----
function btPpl() { try { const l = JSON.parse(lsGet('hi-ppl')); return Array.isArray(l) ? l.filter(p => p && typeof p === 'object' && typeof p.n === 'string') : []; } catch (e) { return []; } }
function btEntry(d, me) { const key = lsGet(BT.ownK); return d?.ava ? { n: String(d.ava.name), a: d.ava, id: btSum(me), w: d.lk ? 1 : 0, ...(d.lk?.k ? {} : { me }), ...(key ? { own: key } : {}) } : null; } // 「言葉を聞く」にした人は、鍵を端末に残さない
const btSeen = () => { try { const l = JSON.parse(lsGet('hi-seen')); return Array.isArray(l) ? l : []; } catch (e) { return []; } }, btKnow = me => lsSet('hi-seen', JSON.stringify([...new Set([btSum(me), ...btSeen()])].slice(0, 40)));
function btClear(me, linked) { try { for (const k of [BT.save, 'hi-h', 'hi-s', 'hi-b', 'hi-alt', BT.ownK]) localStorage.removeItem(k); } catch (e) {} lsSet('hi-me', me); lsSet('hi-t', '0'); if (linked) lsSet('hi-b', '-1'); } // 人ごとの物を片づけて、次の人を迎える
function btSay(t) { const p = document.getElementById('load') || document.body.appendChild(document.createElement('p')); p.innerHTML = t; return p; }

// ----- 続きは1つ：同じ主人公を、2つの画面で同時に動かさない -----
// あとから開いたほうで続き、前のほうは保存して止まる。守りは2段ある
//  席：lock/seat{鍵から作った文字} に、いま遊んでいる画面の印を置く。ほかの印に変わったら、保存して、合図（〜a）を返して止まる
//  控え：街の控え（saves）は、「自分が最後に見た控え」（hi-b）の上にだけ書ける。ほかの端末で進んでいたら、書かずに止まる。電波が切れていた端末や、裏で眠っていた画面が、古い続きで上書きしないため
// hi-b 最後に合わせた控えの日時（-1＝リンクで来て、まだ受け取っていない）、hi-h そのときの中身の印、hi-s 送っている途中の日時、hi-alt 選ばれなかったほうの続き
const btDevName = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || btIOS ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows|Macintosh|CrOS/.test(u) ? 'パソコン' : '別の端末'; };
const btMine = t => t === BT.base || BT.sent.has(t) || t === btNum('hi-s');
function btSynced(t, d) { BT.base = t; lsSet('hi-b', String(t)); lsSet('hi-h', btSum(d)); lsSet('hi-t', String(t)); }
function btTab() { // 同じブラウザの中の、別のタブ。保存場所が同じなので、先に閉じてもらってから読む
  if (!navigator.locks || !window.BroadcastChannel) return; const ch = new BroadcastChannel('hi-tab'), ac = new AbortController(); let have = false;
  return new Promise(go => { const hold = () => new Promise(free => { have = true; ch.onmessage = async () => { if (BT.off) return free(); await btStop('tab'); free(); }; go(); }), lost = () => { if (have) btStop('tab', null, true); };
    navigator.locks.request('hi-tab', { signal: ac.signal }, hold).catch(lost); ch.postMessage('give'); setTimeout(() => { if (have) return; ac.abort(); navigator.locks.request('hi-tab', { steal: true }, hold).catch(() => { lost(); go(); }); }, 2500); });
}
async function btJoin() { // 席について、街の控えを受け取る。つながらなければ undefined
  if (!await FB.ready) return; if (!BT.dev) { BT.dev = lsGet('hi-dev') || btKey(10); lsSet('hi-dev', BT.dev); BT.tab = btKey(8); }
  const id = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`seat/${BT.me}`))), b => b.toString(16).padStart(2, '0')).join('').slice(0, 40), seat = BT.seat = FB.db.ref(`${FB.W}/lock/seat${id}`), ack = BT.ack = FB.db.ref(`${FB.W}/lock/seat${id}a`), me = () => ({ h: `${BT.tab}|${BT.dev}|${btDevName()}`, x: Date.now() });
  FB.db.ref('.info/connected').on('value', s => { if (s.val() && !BT.off) seat.onDisconnect().remove().catch(() => {}); });
  const was = String((await seat.get()).val()?.h || '').split('|'); await seat.set(me());
  if (was[1] && was[1] !== BT.dev) { btSay('前の端末から、続きを受け取っています…'); await new Promise(r => { const f = s => { if (s.val()?.h === BT.tab) end(); }, end = () => { clearTimeout(t); ack.off('value', f); r(); }, t = setTimeout(end, 3500); ack.on('value', f, end); }); ack.remove().catch(() => {}); btSay('読み込んでいます…'); }
  BT.sat = true; seat.on('value', s => { const v = s.val(); if (BT.off) return; if (!v) { seat.transaction(c => c ? undefined : me(), undefined, false).catch(() => {}); return; } const q = String(v.h).split('|'); if (q[0] !== BT.tab) btStop('seat', q); });
  return new Promise((r, no) => btRef().on('value', s => { const v = s.val(); r(v); if (v && BT.checked && !btMine(v.t)) btStop('ahead'); }, no)); // 見張り続けるので、中身が届くのは、開いたときと、ほかの端末が書いたときだけ
}
async function btPick(v) { // この端末の続きと、街の控えの、どちらで始めるか
  const d = lsGet(BT.save), b = btNum('hi-b'), ok = () => { BT.checked = true; }; if (!v || typeof v.d !== 'string') { if (b !== null && b > 0) lsSet('hi-b', '0'); return ok(); }
  const keep = () => { BT.base = v.t; lsSet('hi-b', String(v.t)); ok(); }, take = () => { try { JSON.parse(v.d); } catch (e) { BT.err = true; return; } if (d && d !== v.d) lsSet('hi-alt', JSON.stringify({ me: BT.me, d })); lsSet(BT.save, v.d); if (lsGet(BT.save) !== v.d) { BT.err = true; return; } btSynced(v.t, v.d); ok(); };
  if (d === v.d) { btSynced(v.t, d); return ok(); } if (!d || b === -1) return take();
  if (b === null) return v.t > (btNum('hi-t') || 0) ? take() : keep(); // 前の版から来た端末。日時の新しいほう
  if (v.t === b || v.t === btNum('hi-s')) return keep(); if (btSum(d) === lsGet('hi-h')) return take();
  if (await btAsk2(v, d)) return take(); lsSet('hi-alt', JSON.stringify({ me: BT.me, d: v.d })); keep(); // 両方で進んでいた（電波のない所で遊んだときなど）
}
function btLate(v) { // 遊びはじめたあとで、控えが届いた
  if (BT.off) return; const b = btNum('hi-b'); if (!v || b === null && v.t <= BT.t0 || btMine(v.t) || v.d === lsGet(BT.save)) { BT.base = v ? v.t : 0; lsSet('hi-b', String(BT.base)); BT.checked = true; BT.dirty = true; btSave(true); } else btStop('ahead');
}
function btCard(title, html) { // ゲームの外側に出す、大きな知らせ
  document.getElementById('btcard')?.remove(); const o = document.createElement('div'); o.id = 'btcard'; o.innerHTML = `<style>#btcard{position:fixed;inset:0;z-index:99998;background:#1c1226f2;color:#fff6e6;display:grid;place-items:center;padding:20px;overflow:auto;font-size:16px;line-height:1.75;text-align:center}#btcard>div{width:min(400px,100%)}#btcard h2{font-size:22px;margin:0 0 8px;color:#ffe0a0}#btcard p{margin:8px 0}#btcard small{display:block;font-size:14px;opacity:.85;line-height:1.6}#btcard button{display:block;width:100%;margin:14px 0;padding:14px;border-radius:16px;background:#e2613a;color:#fff;font-size:18px}#btcard button small{font-weight:500}</style><div role="dialog" aria-modal="true"><h2></h2>${html}</div>`; o.querySelector('h2').textContent = title; for (const k of ['pointerdown', 'keydown']) o.addEventListener(k, e => e.stopPropagation()); document.body.append(o); return o; // 下のゲームには、押したことを伝えない
}
function btAsk2(v, d) { // true なら、街の控えのほう
  const t = btNum('hi-t') || 0, at = n => new Date(n).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }), sum = s => { let o = {}; try { o = JSON.parse(s) || {}; } catch (e) {} const n = k => Number.isFinite(k) ? k : 0; return `こはく ${n(o.amb)}、灯 ${Object.keys(o.lights || {}).length}${n(o.rec?.deep) ? `、洞窟は地下${o.rec.deep}階まで` : ''}`; };
  return new Promise(r => { const o = btCard('続きが、2つあります', `<p>電波のない所で遊んだときなどに、別々に進むことがあります。どちらで続けますか？</p><button data-v="1">ほかの端末の続き${v.t > t ? '（新しい）' : ''}<small>${at(v.t)}<br>${sum(v.d)}</small></button><button data-v="0">この端末の続き${v.t > t ? '' : '（新しい）'}<small>${at(t)}<br>${sum(d)}</small></button><small>選ばなかったほうは、この端末に1つだけ控えを残します。</small>`); o.onclick = e => { const b = e.target.closest('[data-v]'); if (b) { o.remove(); r(b.dataset.v === '1'); } }; });
}
async function btStop(why, who, dead) { // この画面を止める。why：seat ほかの端末が開いた、tab 別のタブが開いた、ahead 街の控えが先に進んでいた。dead：もう保存してはいけない
  if (BT.off || BT.leaving) return; BT.leaving = true; const d0 = lsGet(BT.save), calm0 = !BT.dirty && d0 === BT.seen; let ok = false;
  if (!dead && why !== 'ahead' && typeof D === 'object' && BT.game()) { try { if (BM.on) keepHome(); ptSave(true); save(); } catch (e) {} }
  if (!dead && why !== 'ahead' && BT.checked) { ok = await btFlush(2500); if (!ok && calm0 && d0 && why === 'seat') lsSet(BT.save, d0); } // 間に合わなかった。もともと合っていたなら、眠っている間に動いた分だけなので、元に戻す
  window.HALT = true; BT.off = true; window.requestAnimationFrame = () => 0; try { AC?.suspend(); } catch (e) {}
  const seat = why === 'seat', n = ['iPhone', 'iPad', 'Android', 'パソコン'].includes(who?.[2]) ? who[2] : '別の端末';
  const o = btCard(seat ? `${n}で、続きを遊んでいます` : why === 'tab' ? '別の画面で、続きを遊んでいます' : 'ほかの端末で、続きが進んでいます', `<p>${ok ? 'ここまでの分は、保存しました。' : ''}同じ主人公で遊べるのは、1度に1つの画面だけです。</p><button>${why === 'ahead' ? '続きを読みこむ' : `この${why === 'tab' ? '画面' : '端末'}で続ける`}</button>${why === 'ahead' ? '' : '<small>押すと、もう1つのほうが止まります。</small>'}`); o.querySelector('button').onclick = () => location.reload();
  if (FB.db) { try { await Promise.race([Promise.all([BT.seat?.onDisconnect().cancel(), seat && who ? BT.ack.set({ h: who[0], x: Date.now() }) : 0]), btWait(1500)]); } catch (e) {} FB.db.goOffline(); }
}
BT.game = () => typeof me !== 'undefined' && !!me; // ゲームが始まっているか
async function btFlush(ms = 8000) { // 街に届いたと確かめられたら true
  const end = Date.now() + ms; while (Date.now() < end && !BT.off) { if (BT.checked && !BT.busy && await Promise.race([btSave(true), btWait(end - Date.now())]) && !BT.dirty && lsGet(BT.save) === BT.seen) return true; await btWait(120); } return false;
}
async function btSave(now) { // 変わったときだけ、30秒に1度、控えを送る。送る物がなければ true
  if (BT.off) return false; const d = lsGet(BT.save); if (!d) return false; if (d !== BT.seen) { BT.seen = d; BT.dirty = true; lsSet('hi-t', String(Date.now())); } if (!BT.dirty) return true;
  if (BT.busy || !BT.checked || now !== true && Date.now() - BT.at < 30000 || d.length > 390000) return false;
  const t = Math.max(Date.now(), BT.base + 1); BT.busy = true; BT.dirty = false; BT.sent.add(t); lsSet('hi-s', String(t)); let ok = false;
  try { const r = await btRef().transaction(c => c && !btMine(c.t) ? undefined : { d, t }, undefined, false); ok = r.committed; BT.err = false; if (ok) { const n = btNum('hi-t'); btSynced(t, d); if (n > t) lsSet('hi-t', String(n)); } else { BT.dirty = true; btStop('ahead'); } } catch (e) { BT.dirty = true; BT.err = true; } BT.at = Date.now(); BT.busy = false; return ok;
}
function btLine(on) { if (FB.db && !BT.off) on ? FB.db.goOnline() : FB.db.goOffline(); } // 裏に回ったときに、つながりを切る・戻す
function btLink(me) { return `${location.origin}${location.pathname}#w=${BT.world}${me ? `&me=${BT.me}` : ''}`; }
async function btShare(url, text, b) { try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title: '灯の街', text, url }); return; } await navigator.clipboard.writeText(url); b.textContent = 'コピーしました'; } catch (e) { if (e?.name !== 'AbortError') prompt('この文字をコピーしてください', url); } }
window.FBUI = { open() {
  const ios = btIOS, app = matchMedia('(display-mode: standalone)').matches || navigator.standalone, t = BT.at ? `${Math.max(1, Math.round((Date.now() - BT.at) / 60000))}分以内に保存済み` : BT.err ? '保存できていません。電波を確かめてください' : 'まもなく保存します';
  sheet(`${head('招待とデータ')}${US.own ? `<div class="card"><b>テストの記録</b><p>遊んだ時間、通信量、動きの軽さを、人ごとに見られます。この欄は、作った人にだけ見えます。</p><button data-us>記録を見る</button>${FB.guard ? '<button data-tw="list">街の見守り</button>' : ''}</div>` : ''}${BT.world ? `<div class="card"><b>家族や友だちを招く</b><p>リンクを開いた人が、同じ街に来られます。知っている人にだけ送ってください。</p><button data-fb="inv">招待リンクを送る</button></div>${typeof lkCard === 'function' ? lkCard() : ''}<div class="card"><b>自分のデータ</b><p>${t}</p><p>${ios ? 'iPhoneは、しばらく開かないと記録を消すことがあります。下のボタンのあと、共有メニューから「ホーム画面に追加」を選ぶと安心です。' : '下のボタンのあと、ブラウザのメニューから「ホーム画面に追加」を選ぶと、いつでも続きから遊べます。'}</p>${app ? '' : `<button data-fb="home">${btAsk ? 'アプリとして入れる' : 'ホーム画面に置く準備をする'}</button>`}<button data-fb="mine">自分専用のリンクを送る</button><p class="how">リンクでも、別の端末で続けられます。自分専用なので、ほかの人に送ると、同じキャラクターになってしまいます。</p></div>` : '<p>今はひとりで遊んでいます。招待リンクから開くと、みんなの街に入れます。</p>'}${BT.world ? '<p class="how">いまはテスト中です。名前、遊んだ時間、通信量、端末の種類、動きの軽さ、エラーの内容が、ゲームを良くするために、作った人に届きます。</p>' : ''}${moveCard()}`);
} };
document.addEventListener('click', e => { const b = e.target.closest('[data-fbui],[data-fb]'); if (!b || b.disabled) return; const k = b.dataset.fb; if (b.dataset.fbui !== undefined) return FBUI.open(); if (k === 'inv') btShare(btLink(false), '「灯の街」で一緒に遊ぼう', b); if (k === 'mine') { btSave(true); btShare(btLink(true), '灯の街（自分専用のリンク）', b); } if (k === 'home' && btAsk) { btSave(true); const a = btAsk; btAsk = null; a.prompt(); return; } if (k === 'home') { btSave(true); history.replaceState(null, '', btLink(true)); b.textContent = '準備できました。メニューから追加してください'; b.disabled = true; } });
