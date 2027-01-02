// ===== 次は何をしよう？：迷ったときに、街の人へ聞く。今できることを、暮らす・建てる・もぐるから1つずつ教えてくれる =====
// 選んだ行き先（NX.go）は保存しない。結びや物語の条件につながることは、ここでは言わない
const NX = { go: null, n: 0 };
const nxLack = () => SH.state === 'on' ? Object.entries(JOINT).some(([k, b]) => !built(k) && (!b.after || built(b.after)) && Object.keys(b.need).some(r => lack(k, r) && D.res[r])) : !joint() && Object.entries(BUILDS).some(([k, b]) => !built(k) && (!b.after || built(b.after)) && enough(b.need));
const nxPlot = ripe => { for (let i = 0; i < plotN(); i++) { const p = D.plots[i]; if (ripe ? p && grown(p) >= 1 : !p) return i; } return -1; };
const NXT = { live: ['暮らす', 'wheat'], build: ['建てる', 'wood'], dive: ['もぐる', 'sword'] };
// [種類, 先に出す度合い, だれ, ひとこと, すること, 行き先, 出す条件]　行き先は spotsT の id か、ripe 実った畑、empty 空いた畑、mina ミナ
const NXI = [
  ['live', 3, '農家のソラ', '畑の作物、もう育ってるよ。', '畑で収穫する', 'ripe', () => nxPlot(true) >= 0],
  ['live', 3, '街の子ハル', '掲示板の頼みごと、今の持ち物でかなえられるのがあるよ。', '頼まれた物を渡す', 'board', () => openOrders().some(o => enough(ORDERS[o.i][1]))],
  ['live', 2, '農家のソラ', '畑が空いてるよ。植えておけば、ほかのことをしてるあいだに育つの。', '畑に種をまく', 'empty', () => nxPlot(false) >= 0],
  ['live', 2, '釣り堀のタヌ吉', '今日の1回目は、ただだよ。のんびり、釣っていかないかい。', '池で釣りをする', 'fish', () => fishD().free !== today()],
  ['live', 2, '街の子ハル', '今ある物で、おいしい物が作れそうだよ。', '台所で料理する', 'cook', () => COOK.some(([, n]) => enough(n))],
  ['live', 1, '街の子ハル', '掲示板、見た？ みんな何か困ってるよ。', '頼みごとを見る', 'board', () => openOrders().length && !openOrders().some(o => enough(ORDERS[o.i][1]))],
  ['live', 3, '街の子ハル', '丘のおうちの前に、だれか来てるよ。こわい子じゃ、なさそうだよ。', '家の前を、見に行く', 'lot', () => !!D.home && chWait().length > 0],
  ['live', 1, '家具屋のナラ', '家に、何か1つ足してみない？ 南の通りで、待ってるよ。', '家具屋をのぞく', 'furni', () => !!D.home],
  ['live', 1, '商人のトト', 'いらない物を売って、好きな家具を買うニャ。見るだけでも、いいニャ。', 'よろず屋をのぞく', 'store', () => true],
  ['live', 1, '冒険者のミナ', '灯が2つあれば、混ぜて遊べるよ。何色になるかな。', '灯の祠で、灯を混ぜる', 'mix', () => Object.keys(D.lights || {}).length > 1],
  ['live', 1, '釣り堀のタヌ吉', '池の魚は、昼と夜でちがうんだよ。', '池で釣りをする', 'fish', () => fishD().free === today() && (fishD().left > 0 || (D.amb || 0) >= FEE)],
  ['build', 3, '棟梁のゲン', '南の門の先に、空いた土地がある。自分のテントを張ってみな。', '丘に、自分の土地をもらう', 'guide', () => !D.home],
  ['build', 3, '棟梁のゲン', '長い夜で、こわれた建物がある。直すのを、手伝ってくれねえか。', '工務店で、建物を直す', 'build', () => hurtList().some(([b, v]) => !fixing(b) && (D.amb || 0) >= HCOST[v.l])],
  ['build', 2, '棟梁のゲン', 'いい材料を持ってるな。街のために、使ってみないか。', '工務店で、街の物を建てる', 'build', nxLack],
  ['build', 2, '棟梁のゲン', '家は、少しずつ手を入れるのが楽しいんだ。', '自分の家に手を入れる', 'lot', () => !!D.home],
  ['build', 2, '棟梁のゲン', '北の森に、まきがある。今日の分は、まだ残ってるぞ。', 'まき場で、木材を集める', 'gwood', () => gaLeft('gwood') > 0],
  ['build', 2, '棟梁のゲン', '北西のはずれで、いい石が取れる。今日の分は、まだ残ってるぞ。', '石切り場で、石材を集める', 'gstone', () => gaLeft('gstone') > 0],
  ['build', 1, '棟梁のゲン', '南東の大きな木の先で、土が掘れる。草や砂のブロックになるぞ。', '土取り場で、土を集める', 'gsoil', () => !!D.home && gaLeft('gsoil') > 0],
  ['build', 1, '棟梁のゲン', 'みんなで1つの建物を作ってるんだ。のぞくだけでもいいぞ。', 'みんなの現場へ行く', 'site', () => true],
  ['dive', 3, '冒険者のミナ', '森の奥に、洞窟があるの。のぞくだけでも、いいんだよ。', '北の森の入口で、ミナと話す', 'mina', () => newbie()],
  ['dive', 2, '冒険者のミナ', '洞窟は、入るたびに形が変わるの。帰り火を拾ったら、すぐ帰るのも腕のうち。', '洞窟へ潜る', 'cave', () => !newbie()],
  ['dive', 2, '棟梁のゲン', '潜る前に、武器や盾を用意していくか？ 材料は、足りてるぞ。', '鍛冶場で、武器や盾を作る', 'forge', () => built('forge') && FORGE.some(([, n]) => enough(n))],
  ['dive', 1, '冒険者のミナ', 'ひとりで森を歩くのがこわかったら、入口まで一緒に行くよ。', '北の森の入口で、ミナと話す', 'mina', () => !newbie()]
].map(([c, p, who, s, t, at, when], i) => ({ i, c, p, who, s, t, at, when }));
const NXSTEP = ['empty', 'cook', 'board', 'guide', 'mina']; // はじめの一歩と同じ行き先は、2つ並べない
const nxStep = () => D.tip.all ? -1 : stepNow();
function nxPick() { // 種類ごとに1つ。今ちょうどできることが先で、「ほかの話」で順に替わる
  const n = nxStep(), skip = new Set([NX.go?.at, n < 0 ? '' : NXSTEP[n]]);
  return Object.keys(NXT).map(c => { const l = NXI.filter(x => x.c === c && !skip.has(x.at) && x.when()).sort((a, b) => b.p - a.p || a.i - b.i); return l[NX.n % l.length]; }).filter(Boolean);
}
function nxView() {
  const n = nxStep(), g = NX.go;
  sheet(`${head('次は何をしよう？')}<p class="how">街のみんなに聞いてみました。どれからでも、気が向いたものだけで大丈夫です。</p>${g ? `<div class="card"><b>今の行き先：${g.t}</b><button data-nx="stop">行くのをやめる</button></div>` : ''}${walkOn() ? `<p class="how">今は、街をひとまわりしているところ。歩きながら、気になる場所をのぞくだけでも大丈夫です。</p>` : ''}${n >= 0 ? `<div class="card"><b>はじめの一歩 ${n + 1}/${STEPS.length}：${STEPS[n][0]}</b><p>${STEPS[n][1]}</p><button data-nx="step">これにする</button></div>` : ''}<div class="list one">${nxPick().map(x => `<button class="it nxi" data-nx="go" data-i="${x.i}">${ICON(NXT[x.c][1])}<span><small>${NXT[x.c][0]}　${x.who}</small>「${x.s}」<b>${x.t}</b></span></button>`).join('')}</div><div class="row"><button data-nx="more">ほかの話も聞く</button><button data-gv="aim">遊び方を読む</button></div>`);
}
$('sheet').addEventListener('click', e => {
  const q = e.target.closest('[data-nx]')?.dataset; if (!q || S) return; beep(520, .07);
  if (q.nx === 'more') { NX.n++; return nxView(); }
  NX.go = q.nx === 'go' ? NXI[+q.i] : null; if (q.nx === 'step' && walkOn()) { D.walk.ok = 1; save(); townHud(); } sheet(''); stepHud();
});
function nxAim() { // 選んだ行き先。丘と街をまたぐときは、先に出入口へ
  const g = NX.go; if (!g) return null; const hill = g.at === 'lot' || g.at === 'guide', plot = g.at === 'ripe' || g.at === 'empty', spot = id => { const s = spotsT.find(s => s.id === id); return s && { x: s.x, z: s.z, lb: LABEL[id] }; };
  if (RM) return spot('rout'); if (HM.on && (!hill || HM.page === COP)) return spot('back'); if (hill && !HM.on) return spot('hill'); if (g.at === 'lot') return spot('lot') || spot('guide');
  if (plot) { const i = nxPlot(g.at === 'ripe'); if (i >= 0) return { ...PLOT(i), lb: g.at === 'ripe' ? '収穫する' : '種をまく' }; NX.go = null; return null; }
  if (g.at === 'fish' && FS.on) { NX.go = null; return null; }
  if (g.at === 'mina') { const m = folk.find(f => f.who === 'mina'); return GD.on || me.position.z < FZ0 - 3 ? spot('cave') : m && { x: m.position.x, z: m.position.z, lb: '話す' }; }
  return spot(g.at);
}
function nxUse(n) { // 行き先でボタンを押したら、案内は終わり
  const a = NX.go?.at, p = n.t === 'plot' ? D.plots[n.i] : null; if (!a) return;
  if (a === n.t || a === 'lot' && n.t === 'chumw' || a === 'mina' && (n.t === 'cave' || n.t === 'talk' && n.g.who === 'mina') || n.t === 'plot' && (a === 'empty' && !p || a === 'ripe' && p && grown(p) >= 1)) { NX.go = null; stepHud(); }
}
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'h' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !$('step').hidden) $('step').click(); });
