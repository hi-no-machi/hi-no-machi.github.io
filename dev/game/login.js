// ===== だれで遊ぶ？：名前と3つの言葉で、ほかの端末でも続きから。1台を何人かで交代で使う =====
// 言葉そのものは、どこにも保存しない。言葉から時間をかけて作った値 W（D.lk.w、自分の控えの中だけ）と名前から、置き場所と鍵を作り、
// lock/login〜 に「自分専用の鍵（BT.me）を暗号にした物」を置く。場所の一覧は読めないので、名前と言葉の両方がそろわないと、見つけることも開けることもできない
// 言葉の一覧（LKW）は公開でかまわない。512×512×512 とおりで、1回ためすのにも時間がかかる。LKN と塩を変えると、前に作った言葉が使えなくなる
// 交代：今の人の続きが街に届いたと確かめてから、端末の中身を片づけて、次の人の控えを受け取る（boot.js の hi-b = -1）。この端末の人の一覧は hi-ppl
const LKN = 1000000, LK = { on: () => typeof BT !== 'undefined' && !!BT.world && typeof FB !== 'undefined' && !!window.FB_CONFIG, w: null, bad: 0, wait: 0, busy: false };
const LKW = `いぬ ねこ うさぎ きつね たぬき くま しか さる うま うし ひつじ やぎ ぶた りす ねずみ もぐら はりねずみ かわうそ らっこ あざらし ぺんぎん いるか くじら さめ たこ いか かに えび かめ かえる とかげ へび わに ぞう きりん らいおん とら ひょう ごりら ぱんだ こあら かんがるー らくだ さい かば しろくま おおかみ いたち すずめ つばめ からす はと ふくろう たか わし つる あひる にわとり ひよこ くじゃく いんこ だちょう ふらみんご ちょう とんぼ せみ ばった こおろぎ すずむし ほたる てんとうむし かぶとむし くわがた はち あり だんごむし かたつむり きんぎょ めだか こい ふな まぐろ さけ いわし さんま あじ ひらめ ふぐ うなぎ くらげ ひとで
りんご みかん ぶどう もも なし かき くり いちご めろん すいか ばなな れもん さくらんぼ ぱいなっぷる きうい まんごー ゆず うめ びわ いちじく とまと きゅうり なす にんじん だいこん かぶ ごぼう れんこん たまねぎ じゃがいも さつまいも かぼちゃ ぴーまん きゃべつ れたす ほうれんそう ぶろっこりー とうもろこし えだまめ しいたけ まいたけ しょうが にんにく ごま こめ むぎ まめ
おにぎり おむすび ぱん とーすと さんどいっち はんばーぐ かれー しちゅー すーぷ らーめん うどん そば すぱげってぃ ぴざ ころっけ てんぷら からあげ ぎょうざ しゅうまい たまごやき めだまやき おむれつ やきそば おこのみやき たこやき おでん みそしる なっとう とうふ のり うめぼし つけもの せんべい だんご もち おはぎ ようかん どらやき たいやき まんじゅう かすてら けーき くっきー ぷりん ぜりー どーなつ ほっとけーき わっふる ちょこれーと あめ がむ らむね あいす かきごおり はちみつ じゃむ ばたー ちーず ぎゅうにゅう よーぐると おちゃ こうちゃ ここあ じゅーす しお さとう みそ しょうゆ
さくら ひまわり たんぽぽ すみれ あさがお ちゅーりっぷ ばら ゆり あじさい こすもす きく つばき すずらん しろつめくさ つくし もみじ いちょう まつ たけ すぎ やなぎ どんぐり まつぼっくり おちば くさ はな つぼみ たね ねっこ みき えだ はっぱ きのこ こけ さぼてん すすき
やま かわ うみ みずうみ いけ たき もり はやし のはら おか たに しま はま いずみ さばく こおりやま どうくつ みち はし さか いわ いし すな つち どろ そら くも あめふり ゆき かぜ かみなり にじ きり しも つらら あられ あらし ゆうやけ あさひ つき ほし ながれぼし たいよう まんげつ みかづき ぎんが はる なつ あき ふゆ あさ ひる よる なみ しぶき かいがら さんご まぐま かざん おんせん
いえ やね まど とびら かべ ゆか はしら かいだん えんとつ だんろ にわ へい もん かぎ すず かね とけい つくえ いす たな ひきだし べっど まくら もうふ ふとん かがみ かーてん じゅうたん らんぷ ろうそく ちょうちん たいまつ まっち やかん なべ ふらいぱん おたま しゃもじ はし（） ふぉーく すぷーん おさら ちゃわん こっぷ ゆのみ すいとう べんとう かご たる つぼ はこ ふくろ ばけつ ほうき ちりとり ぞうきん せっけん たおる はぶらし くし
ぼうし てぶくろ まふらー めがね くつ ながぐつ げた くつした ゆかた きもの まんと りぼん ぼたん ゆびわ くびかざり かばん りゅっく さいふ かさ つえ はんかち えぷろん
えんぴつ けしごむ のーと じょうぎ はさみ のり（） ふで えのぐ くれよん ほん てがみ はがき きって ふうとう ちず しんぶん かれんだー おりがみ つみき こま たこあげ けんだま びーだま おてだま あやとり なわとび ぶらんこ すべりだい しーそー てつぼう すなば かくれんぼ おにごっこ つなひき かけっこ ぬいぐるみ にんぎょう ぱずる とらんぷ すごろく かるた ふうせん しゃぼんだま はなび まつり みこし
ぴあの ぎたー ばいおりん ふえ たいこ らっぱ はーもにか すずのおと もっきん おるごーる うた おどり えほん しゃしん てじな げきじょう
ふね ぼーと いかだ よっと ひこうき へりこぷたー ききゅう ろけっと でんしゃ きかんしゃ ばす とらっく じてんしゃ いちりんしゃ そり ばしゃ えき みなと とうだい すいしゃ ふうしゃ いど はたけ たんぼ まきば ぼくじょう のこぎり かなづち くぎ つるはし すこっぷ くわ かま おの ろーぷ あみ つりざお てこ はぐるま ばね じしゃく ぼうえんきょう むしめがね こんぱす すなどけい てんびん
たからばこ おうかん こはく すいしょう しんじゅ るびー きんか ぎんか つるぎ たて よろい かぶと ゆみや まほう ほうき（） とんがりぼうし ゆうれい かっぱ てんぐ ざしきわらし りゅう ようせい こびと きょじん おしろ とう ぴらみっど ちかしつ めいろ たんけん
ぱんや はなや ほんや さかなや やおや ゆうびんきょく としょかん びょういん がっこう こうえん どうぶつえん すいぞくかん だいく りょうし せんせい いしゃ おまわりさん しょうぼうし せんちょう おうさま おひめさま にんじゃ さむらい たびびと`.split(/\s+/).filter(w => w && !w.includes('（')).slice(0, 512);
const lkNorm = s => String(s).normalize('NFKC').toLowerCase().replace(/\s/g, '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[~〜―‐−-]/g, 'ー'); // カタカナで入れても同じ
const lkHex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join(''), lkSha = s => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)), lkB64 = u => btoa(String.fromCharCode(...u)), lkPick = () => { const s = new Set(); while (s.size < 3) s.add(LKW[crypto.getRandomValues(new Uint16Array(1))[0] & 511]); return [...s]; };
async function lkW(words) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(words.map(lkNorm).join('/')), 'PBKDF2', false, ['deriveBits']); return lkHex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: LKN, salt: new TextEncoder().encode(`hi-no-machi/${BT.world}`) }, k, 256)); }
async function lkAt(w, name) { const n = nmKey(name); return { n, id: 'login' + lkHex(await lkSha(`at/${w}/${n}`)).slice(0, 40), key: await crypto.subtle.importKey('raw', await lkSha(`key/${w}/${n}`), 'AES-GCM', false, ['encrypt', 'decrypt']) }; }
const lkRef = id => FB.db.ref(`${FB.W}/lock/${id}`), lkIn = (p, ms = 10000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('時間切れ')), ms))]);
async function lkPut(w) { // 置き場所に書く。前の場所は消すので、前の言葉（前の名前）では入れなくなる
  const o = await lkAt(w, D.ava.name), iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, o.key, new TextEncoder().encode(BT.me)));
  await lkIn(lkRef(o.id).set({ h: lkB64(new Uint8Array([...iv, ...c])), x: Date.now() })); const old = D.lk?.id; D.lk = { ...D.lk, w, n: o.n, id: o.id }; save(); if (old && old !== o.id) lkRef(old).remove().catch(() => {});
}
async function lkFind(name, words) { // 名前と言葉から、その人の鍵を取り出す。合わなければ null
  const o = await lkAt(await lkW(words), name), v = (await lkIn(lkRef(o.id).get())).val(); if (!v) return null; const u = Uint8Array.from(atob(v.h), c => c.charCodeAt(0)), me = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, o.key, u.slice(12))); return btOk(me, 24) ? me : null;
}
setInterval(async () => { // 名前を変えたら、新しい名前の場所へ置き直す。作った人だけが読める所へも、1度だけ届け出る（言葉を忘れて端末もない人を助けるため。ルールに find がない街では断られるだけ）
  if (!LK.on() || !FB.ok || BT.off || !BT.checked || LK.busy || !D.ava) return; if (D.lk?.w && D.lk.n !== nmKey(D.ava.name) && !D.nmq) { LK.busy = true; try { await lkPut(D.lk.w); } catch (e) {} LK.busy = false; }
  const k = btSum(`${BT.me}/${D.pid}`); if (GRD() && !LK.find && lsGet('hi-find') !== k) { LK.find = 1; try { if (await FB.claim()) { await FB.db.ref(`${FB.W}/find/${D.pid}`).set(BT.me); lsSet('hi-find', k); } } catch (e) {} }
}, 4000);

// ----- 画面 -----
const lkPpl = () => btPpl();
const lkOthers = () => lkPpl().map((p, i) => ({ ...p, i })).filter(p => !p.me || p.me !== BT.me);
const lkTitle = () => !LK.on() ? '' : D.ava ? '<button class="lkb" data-lk="who">だれで遊ぶ？</button>' : `<button class="lkb" data-lk="${lkOthers().length ? 'who' : 'in'}">前に遊んだことがある</button>`; // 題名の画面
const lkCard = () => !LK.on() ? '' : `<div class="card"><b>ほかの端末でも遊ぶ</b><p>${D.lk ? '名前と3つの言葉を入れると、ほかの端末でも続きから遊べます。言葉を忘れたら、作り直せます。' : '3つの言葉を作っておくと、ほかの端末で、名前と言葉を入れるだけで続きから遊べます。'}</p><button data-lk="make">${D.lk ? '言葉を作り直す' : '3つの言葉を作る'}</button></div><div class="card"><b>この端末を、交代で使う</b><p>家族や友だちと、1台を代わりばんこに使えます。</p><button data-lk="who">だれで遊ぶ？</button></div>`;
function lkMake(again) { // 言葉を見せる。決めるまでは、前の言葉のまま
  if (!D.ava) return; if (!again || !LK.w) LK.w = lkPick(); sheet(`${head('ほかの端末でも遊ぶ')}<p>ほかの端末で、名前の「${esc(D.ava.name)}」といっしょに入れる言葉です。紙に書くか、写真にとっておいてください。</p><div class="lkw">${LK.w.map(w => `<b>${w}</b>`).join('')}</div><div class="row"><button data-lk="next">別の言葉にする</button><button class="p" data-lk="ok">これにする</button></div><p class="how">ほかの人に教えると、あなたの主人公で遊べてしまいます。${D.lk ? '決めると、前の言葉は使えなくなります。' : ''}</p><p class="ng" id="lkm" role="status"></p>`);
}
function lkForm(name = '') { sheet(`${head('続きから遊ぶ')}<label class="lkf">名前<input id="lkn" maxlength="8" autocomplete="off" value="${esc(name)}"></label><div class="lkf">3つの言葉<div class="lk3">${[1, 2, 3].map(i => `<input data-lkw maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${i}つ目の言葉">`).join('')}</div></div><div class="row"><button class="p" data-lk="go">続きから遊ぶ</button></div><p class="ng" id="lkm" role="status"></p><p class="how">言葉は、前に遊んだ端末の「招待とデータ」で作れます。忘れたときも、そこで作り直せます。その端末がもうないときは、招待してくれた人に聞いてください。</p>`); $('lkn').oninput = () => { LK.bad = Math.min(LK.bad, 4); }; }
function lkWho() {
  const l = lkOthers(), row = (n, s, a, d, c = '') => `<div class="it lkp ${c}"${d ? '' : ' aria-current="true"'}><button ${d || 'disabled'}><canvas width="${PX}" height="${PX}" data-face="${a}"></canvas><span>${esc(n)}<small>${s}</small></span></button></div>`;
  sheet(`${head('だれで遊ぶ？')}<div class="list">${D.ava ? row(D.ava.name, 'いま遊んでいる', -1, '', 'on') : ''}${l.map(p => row(p.n, p.me ? '押すと、代わる' : '3つの言葉を聞く', p.i, `data-lk="to" data-i="${p.i}"`).replace('</button></div>', `</button>${p.w || !p.me ? `<button class="x" data-lk="off" data-i="${p.i}" aria-label="${esc(p.n)}を、この端末から外す">外す</button>` : ''}</div>`)).join('')}<div class="it lkp"><button data-lk="in"><i>＋</i><span>前に遊んだ人<small>名前と3つの言葉で、続きから</small></span></button></div>${D.ava ? '<div class="it lkp"><button data-lk="new"><i>＋</i><span>はじめての人<small>新しい主人公で始める</small></span></button></div>' : ''}</div>${D.ava ? `<p class="how">${esc(D.ava.name)}の続きを街に保存してから、代わります。</p>${D.lk ? `<div class="row"><button data-lk="lock" aria-pressed="${!!D.lk.k}">${esc(D.ava.name)}に代わるとき、言葉を${D.lk.k ? '聞く（押すと、聞かない）' : '聞かない（押すと、聞く）'}</button></div>` : '<p class="how">先に「3つの言葉」を作っておくと、この端末がこわれても、続きから遊べます。</p><div class="row"><button data-lk="make">3つの言葉を作る</button></div>'}` : ''}<p class="ng" id="lkm" role="status"></p>`);
  const q = [...$('sheet').querySelectorAll('[data-face]')]; (function next() { const c = q.shift(); if (!c || !c.isConnected) return; const i = +c.dataset.face; photo(cleanAva(i < 0 ? D.ava : lkPpl()[i]?.a), 'head', c); requestAnimationFrame(next); })();
}
const lkSay = t => { const e = $('lkm'); if (e) e.textContent = t; };
async function lkSwitch(to, own, i) { // to：その人の鍵。null なら、はじめての人。own は、作った人の鍵（作った人に戻るときだけ）
  if (to && to === BT.me) return lkSay('いま遊んでいる人です'); let l = lkPpl(); if (D.ava) {
    lkSay('今の続きを、街に保存しています…'); save(); if (!await btFlush(10000)) return lkSay('今の続きを、街に保存できませんでした。まだ代わっていません。電波のよい所で、もう一度ためしてください。');
  } else if (to === null) return sheet('');
  const d = lsGet(BT.save); window.HALT = true; BT.off = true; // ここから先は、だれの続きも書かない
  const now = btEntry(D, BT.me);
  if (to) l = l.filter(p => p.me !== to && p.id !== btSum(to)); if (now) l = [now, ...l.filter(p => p.id !== now.id)]; const s = JSON.stringify(l); lsSet('hi-ppl', s);
  if (now && lsGet('hi-ppl') !== s) { window.HALT = false; BT.off = false; return lkSay('この端末に空きがなくて、代われませんでした。'); } // 覚えられないまま片づけない
  btKnow(BT.me); if (to) btKnow(to); btClear(to || btKey(26), to); if (own) lsSet(BT.ownK, own); try { await lkIn(Promise.all([BT.seat?.onDisconnect().cancel(), BT.sat ? BT.seat.remove() : 0]), 1500); } catch (e) {} history.replaceState(null, '', btLink(false)); location.reload();
}
async function lkGo() {
  const n = $('lkn').value, w = [...document.querySelectorAll('[data-lkw]')].map(e => e.value).join(' ').trim().split(/[\s、,・]+/).filter(Boolean), left = Math.ceil((LK.wait - Date.now()) / 1000); if (left > 0) return lkSay(`${left}秒たってから、もう一度ためしてください。`); if (!n.trim() || w.length !== 3) return lkSay('名前と、3つの言葉を入れてください。'); lkSay('さがしています…');
  let me = null; try { if (!await lkIn(FB.ready)) throw Error('つながらない'); me = await lkFind(n, w); } catch (e) { return lkSay('つながりませんでした。電波のよい所で、もう一度ためしてください。'); }
  if (!me) { if (++LK.bad >= 5) { LK.wait = Date.now() + 30000; } return lkSay('名前か言葉が、ちがうようです。言葉の順番も、たしかめてください。'); } LK.bad = 0; const p = lkPpl().find(p => p.id === btSum(me)); await lkSwitch(me, p?.own);
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-lk]'), k = b?.dataset.lk; if (!b || b.disabled || LK.busy) return; if (S && k !== 'make') return say('洞窟から戻ってからにしましょう'); const p = lkPpl()[+b.dataset.i];
  if (k === 'make') lkMake(); if (k === 'next') { LK.w = null; lkMake(true); } if (k === 'in') lkForm(); if (k === 'who') { if (BM.on || MK.on) return; lkWho(); }
  if (k === 'to' && p && !p.me) return lkForm(p.n); if (k === 'lock' && D.lk) { D.lk.k = D.lk.k ? 0 : 1; save(); return lkWho(); }
  if (k === 'off' && p && confirm(`「${p.n}」を、この端末の一覧から外します。続きは街に残ります。また遊ぶときは、名前と3つの言葉を入れてください。`)) { lsSet('hi-ppl', JSON.stringify(lkPpl().filter((x, i) => i !== +b.dataset.i))); return lkWho(); }
  if (!['ok', 'go', 'to', 'new'].includes(k) || k === 'to' && !p) return; LK.busy = true; b.disabled = true;
  try {
    if (k === 'ok') { lkSay('街に届けています…'); const w = LK.w; try { if (!await lkIn(FB.ready) || !FB.ok || !BT.checked) throw 0; const id = D.lk?.id; await lkPut(await lkW(w)); if (!await btFlush(8000)) throw 0; LK.w = null; sheet(`${head('言葉が決まりました')}<div class="lkw">${w.map(x => `<b>${x}</b>`).join('')}</div><p>ほかの端末で題名の画面の「前に遊んだことがある」を押し、名前の「${esc(D.ava.name)}」と、この3つを順番どおりに入れてください。</p><p class="how">この画面を閉じると、言葉はもう見られません。忘れたら、ここで作り直せます。</p><div class="row"><button class="p" data-close>書きとめた</button></div>`); } catch (x) { lkSay('街に届きませんでした。電波のよい所で、もう一度ためしてください。'); } }
    if (k === 'go') await lkGo(); if (k === 'to') await lkSwitch(p.me, p.own); if (k === 'new') await lkSwitch(null);
  } finally { LK.busy = false; b.disabled = false; }
});
