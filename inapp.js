// ===== LINEなどのアプリの中で開いた人への案内：SafariやChromeへ、続きのデータごと移ってもらう =====
// アプリの中のブラウザは保存場所が別なので、あとで外のブラウザやアプリ版で開くと、別のキャラクターになってしまう
const IA = (u => /\bLine\//i.test(u) ? 'LINE' : /Instagram/.test(u) ? 'Instagram' : /FBAN|FBAV|FB_IAB|Messenger/.test(u) ? 'Facebook' : /Twitter/.test(u) ? 'X' : /TikTok|musical_ly|BytedanceWebview/.test(u) ? 'TikTok' : '')(navigator.userAgent);
async function iaReady() { // 続きがある人は、控えを最新にしてから、自分の鍵を付けたリンクにする
  const q = new URLSearchParams(); if (BT.home) q.set('w', BT.home); if (BT.town === 'open') q.set('t', 'open'); const own = lsGet(BT.ownK); if (own) q.set('own', own); const d = lsGet(BT.save); let has = false; try { has = !!JSON.parse(d)?.ava; } catch (e) {}
  if (has && BT.world) { const wait = Date.now() + 15000; while (!BT.checked && Date.now() < wait) await new Promise(r => setTimeout(r, 300)); if (!BT.checked) throw 0; const v = (await btRef().get()).val(), now = lsGet(BT.save); if (!v || v.d !== now && !(v.t > (+lsGet('hi-t') || 0))) await btRef().set({ d: now, t: +lsGet('hi-t') || Date.now() }); q.set('me', BT.me); q.set('mv', '1'); }
  return { has, hash: `#${q}` };
}
function iaShow() {
  let skip = ''; try { skip = sessionStorage.getItem('hi-ia'); } catch (e) {} if (!IA || skip) return; const br = btIOS ? 'Safari' : 'Chrome', line = IA === 'LINE', old = location.hash, o = document.createElement('div'); o.id = 'inapp';
  o.innerHTML = `<style>#inapp{position:fixed;inset:0;z-index:99999;background:#16264af2;color:#fff;display:grid;place-items:center;padding:20px;overflow:auto;font-size:16px;line-height:1.75}#inapp>div{max-width:400px;text-align:center}#inapp img{width:92px;border-radius:21px}#inapp h2{font-size:22px;margin:14px 0 6px;color:#ffe0a0}#inapp p{margin:8px 0}#inapp a.go,#inapp button.go{display:block;width:100%;box-sizing:border-box;margin:18px 0 10px;padding:16px;border:0;border-radius:16px;background:#e2613a;color:#fff;font:inherit;font-size:19px;font-weight:700;text-decoration:none}#inapp .wait{opacity:.55;pointer-events:none}#inapp small{display:block;font-size:14px;opacity:.85}#inapp button.no{margin-top:18px;padding:12px 16px;background:none;border:0;color:#fff;font:inherit;font-size:15px;text-decoration:underline}</style>
<div role="dialog" aria-modal="true"><img src="icon-192.png" alt=""><h2>${br}で開いてください</h2><p>${IA}の中で遊ぶと、あとで続きから遊べなくなることがあります。</p>${line ? `<a class="go wait">準備しています…</a>` : `<button class="go wait">準備しています…</button>`}<small class="st"></small><button class="no">今はこのまま遊ぶ</button></div>`;
  document.body.append(o); const go = o.querySelector('.go'), st = o.querySelector('.st'), menu = line ? `開かないときは、画面の「︙」から、ほかのブラウザで開く項目を選んでください。` : '';
  o.querySelector('.no').onclick = () => { try { sessionStorage.setItem('hi-ia', '1'); } catch (e) {} history.replaceState(null, '', old || location.pathname); o.remove(); };
  iaReady().then(({ has, hash }) => {
    const base = `${location.origin}${location.pathname}`; go.classList.remove('wait'); if (o.isConnected) history.replaceState(null, '', location.pathname + hash);
    if (line) { go.textContent = has ? `続きを${br}で遊ぶ` : `${br}で開く`; go.href = `${base}?openExternalBrowser=1${hash}`; } else { go.textContent = 'リンクをコピー'; go.onclick = async () => { try { await navigator.clipboard.writeText(base + hash); go.textContent = `コピーしました。${br}に貼ってください`; } catch (e) { prompt('この文字をコピーしてください', base + hash); } }; }
    st.innerHTML = `${has ? '今のキャラクターと持ち物も、そのまま移ります。<br>' : ''}${line ? menu : `コピーしたリンクを、${br}のアドレス欄に貼って開いてください。${has ? '自分専用のリンクなので、人には送らないでください。' : ''}`}`;
  }).catch(() => { st.textContent = '続きのデータを準備できませんでした。電波のよい所で、もう一度開いてください。'; go.textContent = '準備できませんでした'; });
}
