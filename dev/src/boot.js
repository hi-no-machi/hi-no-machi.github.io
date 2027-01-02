// ===== 起動：招待リンクを読み、自分のデータを確かめてから、ゲームを読みこむ =====
const BT = { save: 'chika3-v1', me: '', world: '', ownK: 'hi-own', useK: 'hi-use', seen: '', P: [] };
const btPlace = (ready, get) => ({ ready, get, at: 0, busy: false, err: false, dirty: false, checked: false }); // 控えの置き場所
for (const k of ['at', 'busy', 'err', 'dirty', 'checked']) Object.defineProperty(BT, k, { get: () => BT.P[0]?.[k], set: v => { if (BT.P[0]) BT.P[0][k] = v; } }); // 今いる街の控えの様子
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
(async () => {
  const lack = typeof THREE === 'undefined' ? 'three.min.js' : typeof FB === 'undefined' ? 'fb.js' : typeof US === 'undefined' ? 'usage.js' : typeof IA === 'undefined' ? 'inapp.js' : ''; if (lack) return btFail(lack);
  if (!await btFresh()) return;
  const h = new URLSearchParams(location.hash.slice(1)), w = h.get('w'), m = h.get('me'); if (btOk(w, 16)) lsSet('hi-w', w); BT.world = btOk(w, 16) ? w : lsGet('hi-w') || '';
  const own = lsGet('hi-me'); if (btOk(m, 24) && m !== own && (!own || !lsGet(BT.save) || confirm('このリンクは、別のキャラクターの物です。\nこの端末で、そのキャラクターに切り替えますか？\n（今のデータは控えに残ります）'))) { if (lsGet(BT.save)) lsSet('hi-old', JSON.stringify({ me: own, d: lsGet(BT.save) })); lsSet('hi-me', m); lsSet('hi-t', '0'); if (own) { try { localStorage.removeItem(BT.save); } catch (e) {} } }
  const ow = h.get('own'); if (btOk(ow, 16)) lsSet(BT.ownK, ow); // 作った人の鍵。アドレスからはすぐ消す
  BT.me = lsGet('hi-me') || btKey(26); lsSet('hi-me', BT.me); if (BT.world && (!h.get('me') || h.get('mv'))) history.replaceState(null, '', btLink(false)); // ふだんのアドレスは招待リンクと同じ。自分専用の鍵は載せない
  try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw 0; } catch (e) { const p = [...document.querySelectorAll('p')].find(x => /読み込んで/.test(x.textContent)); if (p) p.innerHTML = 'このブラウザでは、3Dの画面を出せません。<br>SafariかChromeで開きなおしてください。'; return; }
  FB.start(window.FB_CONFIG, BT.world); BT.P.push(btPlace(FB.ready, () => btRef()));
  usStart(); iaShow(); let miss = ''; const got = Promise.all(window.GAME_FILES.map(f => btGet(f).catch(() => { miss ||= f; })));
  // 控えを確かめる。先に日時だけを読み、この端末より新しいときだけ、中身を読む。時間切れのあとに届いた分は使わず、その場所には書かない（新しい続きを、古い続きで消さないため）
  let late = false, have = +lsGet('hi-t') || 0; const limit = new Promise(r => setTimeout(r, 7000)), newer = t => t > have;
  await Promise.race([limit, Promise.all(BT.P.map(async p => { try { if (!await p.ready) return; const t = (await p.get().child('t').get()).val(); if (newer(t)) { const v = (await p.get().get()).val(); if (late) { p.err = true; return; } if (v && typeof v.d === 'string' && newer(v.t) && v.d !== lsGet(BT.save)) { JSON.parse(v.d); lsSet(BT.save, v.d); lsSet('hi-t', String(v.t)); have = v.t; } } p.checked = true; } catch (e) { p.err = true; } }))]); late = true;
  BT.seen = lsGet(BT.save) || ''; await got; if (miss) return btFail(miss); for (const f of window.GAME_FILES) try { await btRun(f); } catch (e) { return btFail(f); }
  setInterval(btSave, 5000); addEventListener('pagehide', () => btSave(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) btSave(true); });
})();
async function btSave(now) { // 変わったときだけ、30秒に1度、控えを送る
  const d = lsGet(BT.save); if (!d) return; if (d !== BT.seen) { BT.seen = d; for (const p of BT.P) p.dirty = true; lsSet('hi-t', String(Date.now())); } await Promise.all(BT.P.map(p => btPush(p, d, now)));
}
async function btPush(p, d, now) {
  if (!p.dirty || p.busy || !p.checked || !now && Date.now() - p.at < 30000 || d.length > 390000) return; if (!await p.ready) return;
  p.busy = true; p.dirty = false; try { await p.get().set({ d, t: +lsGet('hi-t') || Date.now() }); p.err = false; } catch (e) { p.dirty = true; p.err = true; } p.at = Date.now(); p.busy = false;
}
function btLine(on) { if (FB.db) on ? FB.db.goOnline() : FB.db.goOffline(); } // 裏に回ったときに、つながりを切る・戻す
function btLink(me) { return `${location.origin}${location.pathname}#w=${BT.world}${me ? `&me=${BT.me}` : ''}`; }
async function btShare(url, text, b) { try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title: '灯の街', text, url }); return; } await navigator.clipboard.writeText(url); b.textContent = 'コピーしました'; } catch (e) { if (e?.name !== 'AbortError') prompt('この文字をコピーしてください', url); } }
window.FBUI = { open() {
  const ios = btIOS, app = matchMedia('(display-mode: standalone)').matches || navigator.standalone, t = BT.at ? `${Math.max(1, Math.round((Date.now() - BT.at) / 60000))}分以内に保存済み` : BT.err ? '保存できていません。電波を確かめてください' : 'まもなく保存します';
  sheet(`${head('招待とデータ')}${US.own ? `<div class="card"><b>テストの記録</b><p>遊んだ時間、通信量、動きの軽さを、人ごとに見られます。この欄は、作った人にだけ見えます。</p><button data-us>記録を見る</button>${FB.guard ? '<button data-tw="list">街の見守り</button>' : ''}</div>` : ''}${BT.world ? `<div class="card"><b>家族や友だちを招く</b><p>リンクを開いた人が、同じ街に来られます。知っている人にだけ送ってください。</p><button data-fb="inv">招待リンクを送る</button></div><div class="card"><b>自分のデータ</b><p>${t}</p><p>${ios ? 'iPhoneは、しばらく開かないと記録を消すことがあります。下のボタンのあと、共有メニューから「ホーム画面に追加」を選ぶと安心です。' : '下のボタンのあと、ブラウザのメニューから「ホーム画面に追加」を選ぶと、いつでも続きから遊べます。'}</p>${app ? '' : `<button data-fb="home">${btAsk ? 'アプリとして入れる' : 'ホーム画面に置く準備をする'}</button>`}<button data-fb="mine">別の端末で続ける</button><p class="how">「別の端末で続ける」のリンクは、自分専用です。ほかの人に送ると、同じキャラクターになってしまいます。</p></div>` : '<p>今はひとりで遊んでいます。招待リンクから開くと、みんなの街に入れます。</p>'}${BT.world ? '<p class="how">いまはテスト中です。名前、遊んだ時間、通信量、端末の種類、動きの軽さ、エラーの内容が、ゲームを良くするために、作った人に届きます。</p>' : ''}${moveCard()}`);
} };
document.addEventListener('click', e => { const b = e.target.closest('[data-fbui],[data-fb]'); if (!b || b.disabled) return; const k = b.dataset.fb; if (b.dataset.fbui !== undefined) return FBUI.open(); if (k === 'inv') btShare(btLink(false), '「灯の街」で一緒に遊ぼう', b); if (k === 'mine') btShare(btLink(true), '灯の街（自分専用のリンク）', b); if (k === 'home' && btAsk) { btSave(true); const a = btAsk; btAsk = null; a.prompt(); return; } if (k === 'home') { btSave(true); history.replaceState(null, '', btLink(true)); b.textContent = '準備できました。メニューから追加してください'; b.disabled = true; } });
