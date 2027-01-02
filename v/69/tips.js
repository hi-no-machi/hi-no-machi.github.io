// ===== 場所ごとの、はじめての案内：街の人が、初めての場所でひとことだけ教える =====
// D.tip：見た案内の印。all があれば、もう出さない。物語や結びのことは、ここには書かない
const TP = { sh: '', k: '', t: 0, until: 0, turn: 0 }, byHand = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
const TIPS = { // 開いた画面のいちばん上に出す
  plot: ['農家のソラ', 'まずは、小麦がおすすめ。空いた畑に、まとめて植えてもいいよ。'],
  cook: ['街の子ハル', '小麦が2つあれば、まるパンが焼けるよ。できたパンは、倉庫に入るんだ。'],
  board: ['街の子ハル', '頼まれた物を持っていたら、「渡す」を押してね。お礼がもらえるよ。'],
  store: ['商人のトト', 'いらない物を売って、好きな家具を買うニャ。見るだけでも、いいニャ。'],
  furni: ['家具屋のナラ', '気に入った物から、1つずつでいいよ。買った家具は、家の「家具」から置けるよ。'],
  lamp: ['道具屋のルク', 'ここの品は、家に置いて近づくと、動かせるんだ。'],
  build: ['棟梁のゲン', '木や石を持ってくれば、街に新しい物を建ててやる。急がなくていいぞ。'],
  mix: ['冒険者のミナ', '灯を2つ選んで、混ぜてみて。新しい灯が生まれるの。もとの灯は、減らないよ。'],
  shelf: ['農家のソラ', '余った物を置いておくと、誰かが使ってくれるの。ほしい物は、もらっていいんだよ。'],
  fishya: ['釣り堀のタヌ吉', '池の桟橋に立って、「釣りをする」を押してごらん。何が釣れるかは、お楽しみだよ。'],
  forge: ['棟梁のゲン', '洞窟の石や水晶があれば、武器や盾を作ってやる。'],
  cave: ['冒険者のミナ', '持っていく物は、もう選んであるよ。そのまま「潜る」で大丈夫。']
}, SPOTT = { // 歩いている画面に、小さく出す
  hill: ['棟梁のゲン', 'ここは、みんなの丘。まずは案内板で、自分の土地をもらうといい。'],
  lot: ['棟梁のゲン', 'テントのそばで「建てる」を押せば、好きな形に作っていけるぞ。'],
  site: ['棟梁のゲン', 'ここは、何人でも一緒に、1つの建物を作る場所だ。のぞくだけでもいいぞ。'],
  move: ['冒険者のミナ', () => `${byHand() ? '矢印キー' : '左下の矢印'}で、1歩ずつ歩くよ。こっちが動くと、敵も1歩動くの。急がなくて大丈夫。`],
  foe: ['冒険者のミナ', '敵だよ。となりに来たら、敵のいるほうへ進んで。それが攻撃になるの。'],
  hurt: ['冒険者のミナ', '体力が減ってきたね。敵がいないときに「休む」を押すと、回復するよ。'],
  item: ['冒険者のミナ', '道具を拾ったね。「持ち物」を開くと、使ったり、投げたりできるよ。'],
  mat: ['冒険者のミナ', '木や石は、街へ持って帰ると使えるの。'],
  one: ['冒険者のミナ', () => S.depth === 1 ? '下りの階段だ。下りたら、もう上へは戻れないの。帰るなら、はじめの階段から。先へ行くなら、地下3階で「帰り火」をさがしてね。' : 'ここから先は、下りるだけ。帰りたくなったら、落ちている「帰り火」を拾って、使ってね。']
}, LEAD = [null, // はじめの一歩ができたあと、次の一歩へつなぐひとこと
  ['農家のソラ', '育つのを待つあいだに、手持ちの小麦で、パンを焼いてみたら？'],
  ['街の子ハル', 'いいにおい！ 掲示板、見た？ おなかをすかせてる人が、いるみたい。'],
  ['棟梁のゲン', '南の門の先に、空いた土地がある。自分のテントを張ってみな。'],
  ['農家のソラ', '北の森の入口に、ミナがいるよ。いつも、誰かを待ってるの。']];
if (!D.tip || typeof D.tip !== 'object') { // もう遊んでいる人には、知っている場所の案内を出さない
  D.tip = {}; const on = (...k) => k.forEach(x => { D.tip[x] = 1; });
  if (D.hello && !(D.fs && D.fs.length < 5) || !D.hello && (D.done || D.home || D.rec.dive)) on('all'); else { if (D.done) on('plot', 'cook', 'board'); if (D.home) on('hill', 'lot'); if (D.rec.dive) on('cave', 'move', 'foe', 'hurt', 'item', 'mat'); }
}
const tipNew = k => !D.tip.all && !D.tip[k], tipSaw = k => { D.tip[k] = 1; save(); };
function tipSheet(k) { TP.sh = TIPS[k] && tipNew(k) ? k : ''; }
function tipPut(h) { // sheet() から呼ばれる。画面が描き直されても、何か押すまでは残す
  if (!h) { TP.sh = ''; return; } if (!TP.sh) return; const [n, s] = TIPS[TP.sh], e = document.createElement('div'); e.className = 'tipc'; e.innerHTML = `<b>${n}</b>「${s}」`; const b = $('sheet').firstElementChild, a = b.querySelector('.h'); a ? a.after(e) : b.prepend(e); if (!D.tip[TP.sh]) tipSaw(TP.sh);
}
$('sheet').addEventListener('click', e => { if (e.target.closest('button')) TP.sh = ''; }, true);
function tipCard([n, s], k = '', sec = 14) { TP.k = k; TP.t = Date.now(); TP.until = TP.t + sec * 1000; $('tip').innerHTML = `<span><b>${n}</b>「${typeof s === 'function' ? s() : s}」</span><button>わかった</button>`; $('tip').hidden = false; beep(560, .06); }
function tipOff() { TP.k = ''; $('tip').hidden = true; }
$('tip').onclick = e => { if (e.target.closest('button')) tipOff(); };
function tipSpot(k) { if (!tipNew(k)) return false; tipSaw(k); tipCard(SPOTT[k], k); return true; }
function tipTick() { // 洞窟では、そのことが起きたときに教える
  const cave = !!S; if (!$('tip').hidden && (Date.now() > TP.until || NG.on || cave !== TP.cave || S?.over || TP.k === 'move' && S && S.turn > TP.turn + 4 || TP.k === 'one' && S?.depth !== TP.dep || TP.k === 'hill' && (D.home || !HM.on) || (TP.k === 'site' || TP.k === 'lot') && !HM.on)) tipOff(); TP.cave = cave;
  if (OP.on || MK.on || BM.on || NG.on || !$('sheet').hidden) return;
  if (S && S.one && !S.over && !S.test && !busy && !D.tip.one && (D.tip.all || S.turn > 0) && ($('tip').hidden || Date.now() - TP.t > 5000)) { const f = F(); if (S.depth > 1 || f.down && f.seen[at(f.down.x, f.down.y)]) { D.tip.one = 1; TP.dep = S.depth; save(); return void tipCard(SPOTT.one, 'one'); } } // 帰り方が変わったので、慣れた人にも1度だけ伝える
  if (D.tip.all) return;
  if (!S) { if (HM.on && HM.page !== COP && !RM && !HM.dark && D.home && $('tip').hidden) tipSpot('lot'); return; } if (S.over || S.test || busy) return;
  const f = F(), p = S.p, idle = $('tip').hidden || Date.now() - TP.t > 5000;
  if (tipNew('foe') && f.mobs.some(m => !m.hide && !hid(m) && Math.max(Math.abs(m.x - p.x), Math.abs(m.y - p.y)) < 5 && Core.visible(f, p, m.x, m.y))) return void tipSpot('foe');
  if (!idle) return; if (tipNew('move')) { TP.turn = S.turn; return void tipSpot('move'); }
  if (p.hp < p.mhp * .5 && tipSpot('hurt')) return; if (p.inv.some(i => !i.b) && tipSpot('item')) return; if (Object.keys(S.bag || {}).length && tipSpot('mat')) return;
}
setInterval(tipTick, 400);
$('sheet').addEventListener('click', e => { if (!e.target.closest('[data-tipsw]')) return; const on = !D.tip.all; D.tip = on ? { all: 1, one: 1 } : {}; if (on) tipOff(); save(); if (!S) townHud(); guideView('aim'); say(on ? '案内を消した' : '初めての場所の案内を、もう一度出すようにした'); });
const tipSwitch = () => `<div class="row"><button data-tipsw>${D.tip.all ? '場所の案内を、もう一度出す' : '案内を消して、自由に歩く'}</button></div>`;
