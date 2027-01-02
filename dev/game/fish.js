// ===== 池の釣りと、釣り堀やさん：ボタン1つで遊べる。急がなくてよく、にげられた分は料金に数えない =====
// D.fish = { bag: { 種類: 数 }, rec: { 種類: { n: 釣った数, m: いちばん大きい cm } }, sold: { d: 日, n: その日に売った数 }, gift: 1, left: 払った分の残り, free: 無料で遊んだ日 }
// 釣った物は倉庫（D.store）に入れない。前の版が知らない品を読んで止まらないように、ここだけで数える
// 魚はただの魚として描く。街の住人（カエル、カニ、カメなど）は、釣れる物に入れない
const FISH = { // n 名前, w 釣れやすさ, p 値段, s 大きさ(cm), c 色, l 体の長さ, h 体の高さ, at いつ釣れるか, r めずらしい, g 光る
  medaka: { n: 'メダカ', w: 15, p: 8, s: [2, 4], c: [0xe8b878, 0xfff0d0], l: .26, h: .09, t: '小さくても、光に向かって、いっしょうけんめい泳ぐ。' },
  funa: { n: 'フナ', w: 18, p: 14, s: [12, 32], c: [0x8a8a5a, 0xe8dcb0], l: .36, h: .19, t: '池のことなら、何でも知っていそうな顔をしている。' },
  dojo: { n: 'ドジョウ', w: 13, p: 16, s: [8, 18], c: [0xa07a4a, 0xe8cfa0], l: .5, h: .08, b: 1, t: 'つかんだと思ったら、もう手の中にいない。' },
  oikawa: { n: 'オイカワ', w: 11, p: 20, s: [9, 17], c: [0x6fb8b0, 0xf6b0a0], l: .36, h: .13, at: 'd', t: '日の光をあびると、虹の色にひかる。' },
  kingyo: { n: '金魚', w: 9, p: 28, s: [4, 20], c: [0xf0603a, 0xffd0a0], l: .28, h: .2, f: 1, t: 'むかしの夏まつりから、ここに住んでいるらしい。' },
  koi: { n: 'コイ', w: 8, p: 38, s: [35, 88], c: [0xf8f0e4, 0xe8542f], l: .5, h: .2, b: 1, k: 1, t: '橋に人がいると、ごはんをくれると思って寄ってくる。' },
  masu: { n: 'ニジマス', w: 7, p: 45, s: [22, 60], c: [0x7f9a8a, 0xf0a0a8], l: .52, h: .16, k: 1, t: '北の森の、冷たいわき水から来た。' },
  namazu: { n: 'ナマズ', w: 9, p: 50, s: [30, 72], c: [0x5a5266, 0xc8bcc8], l: .54, h: .18, b: 1, at: 'n', t: '夜ふかしで、昼はずっとねている。' },
  unagi: { n: 'ウナギ', w: 7, p: 65, s: [40, 95], c: [0x4a4a42, 0xe0d4a8], l: .8, h: .08, at: 'n', t: 'どこから来て、どこへ帰るのか、だれも知らない。' },
  hotaru: { n: 'ほたる魚', w: 1.7, p: 150, s: [5, 11], c: [0x3a5a6a, 0xc8ff8a], l: .3, h: .13, at: 'n', r: 1, g: 0xb8ff7a, t: 'おなかに小さな灯をともして、夜の池を見まわっている。' },
  kohaku: { n: 'こはくマス', w: 1.3, p: 220, s: [28, 66], c: [0xf0982e, 0xffd884], l: .52, h: .18, r: 1, g: 0xffb040, t: 'うろこが、こはく色にすきとおっている。' },
  hoshi: { n: '星くずウオ', w: .8, p: 320, s: [15, 40], c: [0x3a3f8a, 0xfff0b0], l: .42, h: .2, f: 1, k: 1, at: 'n', r: 1, g: 0xb8b0ff, t: '池に映った星を食べて、大きくなった。' },
  nushi: { n: '池のぬし', w: .35, p: 800, s: [120, 190], c: [0x3f7a6a, 0xe0b34a], l: .74, h: .32, b: 1, k: 1, r: 1, g: 0x9fe8c0, t: '灯が消えた長いあいだも、ずっとここで、街を見ていた。' }
}, JUNK = {
  boot: { n: '長ぐつ', w: 9, p: 5, t: '右だけ。左は、今もどこかを歩いているのかもしれない。' },
  pot: { n: '穴のあいた鍋', w: 7, p: 5, t: '池の水が、底からきれいにこぼれていく。' },
  lamp: { n: 'さびたランタン', w: 6, p: 8, t: '持ち手が、すりへっている。だれかが、夜どおし持って歩いた物らしい。' }
};
const FEE = 30, FEEN = 5; // 1回の料金（こはく）と、釣れる数。売りすぎて安くなった日でも、ならすと損をしない額
const FULL = 12, HALF = 30, FGIFT = 10, POND = [-23.5, 9], FSPOT = [-20.65, 8.65], FBOB = [-23.25, 9.05]; // 1日に、ふつうの値段で売れる数、半分の値段になる数。帳面が何種類でお礼が届くか。池と、立つ場所と、うきの場所
const catchOf = k => Object.hasOwn(FISH, k) ? FISH[k] : Object.hasOwn(JUNK, k) ? JUNK[k] : null, fishN = () => Object.keys(FISH).filter(k => fishD().rec[k]).length;
function fishD() { // 古いデータや、こわれたデータでも動くようにする
  const o = v => v && typeof v === 'object' && !Array.isArray(v); if (!o(D.fish)) D.fish = {}; const f = D.fish; if (!o(f.bag)) f.bag = {}; if (!o(f.rec)) f.rec = {}; if (!Number.isInteger(f.left) || f.left < 0) f.left = 0; return f;
}
const bagL = () => Object.keys({ ...FISH, ...JUNK }).filter(k => fishD().bag[k] > 0), soldF = () => fishD().sold?.d === today() ? fishD().sold.n || 0 : 0;
const fishP = (k, i) => FISH[k]?.r || JUNK[k] ? catchOf(k).p : Math.max(1, Math.floor(FISH[k].p * (i < FULL ? 1 : i < HALF ? .5 : .2))); // めずらしい魚とハズレの値段は、いつも同じ
function fishSum(l) { let i = soldF(), t = 0; for (const [k, n] of l) for (let j = 0; j < n; j++) { t += fishP(k, i); if (FISH[k] && !FISH[k].r) i++; } return t; } // l: [種類, 数]
const bagAll = () => bagL().map(k => [k, fishD().bag[k]]).sort((a, b) => catchOf(b[0]).p - catchOf(a[0]).p); // 高い魚から数えるので、まとめて売っても損をしない

// ----- 姿。魚は x+ を向く -----
function fishMesh(k) {
  const g = grp(), F = FISH[k];
  if (k === 'boot') { add(g, 'cyl', 0x4a6a8a, -.08, .2, 0, .11, .34, .11); add(g, 'ball', 0x4a6a8a, .06, .05, 0, .2, .1, .11); add(g, 'cyl', 0x6f90ae, -.08, .36, 0, .125, .05, .125); add(g, 'box', 0x2f4558, .04, -.03, 0, .36, .05, .2); add(g, 'ball', 0x5f9a5a, .12, .15, .05, .06, .02, .05); return g; }
  if (k === 'pot') { add(g, 'cyl', 0x6a6460, 0, .1, 0, .22, .22, .22); add(g, 'cyl', 0x8a827a, 0, .22, 0, .245, .04, .245); add(g, 'cyl', 0x2c2826, 0, .235, 0, .19, .03, .19); add(g, 'ball', glow(0x1c1614), .05, .09, .2, .07, .06, .035); for (const s of [-1, 1]) add(g, 'box', 0x4a4440, s * .28, .2, 0, .12, .04, .08); add(g, 'ball', 0x5f9a5a, -.12, .24, .12, .07, .03, .05); return g; }
  if (k === 'lamp') { add(g, 'cyl', 0x9a5a34, 0, .03, 0, .15, .06, .15); add(g, 'cyl', 0x8a9a92, 0, .19, 0, .1, .26, .1); for (let i = 0; i < 4; i++) add(g, 'box', 0x8a4a2c, Math.cos(i * 1.571 + .785) * .125, .19, Math.sin(i * 1.571 + .785) * .125, .03, .28, .03); add(g, 'cone', 0x9a5a34, 0, .4, 0, .17, .14, .17); add(g, 'tor', 0x7a4a30, 0, .52, 0, .075, .075, .12); return g; }
  const [c, d] = F.c, L = F.l, H = F.h, eel = k === 'unagi' || k === 'dojo', tail = grp(); g.tail = tail; tail.position.x = -L * .42; g.add(tail);
  if (eel) { for (let i = 0; i < 6; i++) { const u = i / 5; add(i > 3 ? tail : g, 'ball', c, (.42 - u * .84) * L + (i > 3 ? L * .42 : 0), Math.sin(u * 5) * .02, Math.sin(u * 5.5) * .05, L * .15, H * (1 - u * .45), H * .8 * (1 - u * .4)); } add(g, 'ball', d, .1 * L, -H * .35, .01, L * .3, H * .6, H * .62); }
  else { add(g, 'ball', c, 0, 0, 0, L * .5, H * .62, H * .42); add(g, 'ball', F.k ? c : d, .02, -H * .16, 0, L * .42, H * .5, H * .43); }
  const s = F.f ? 1.7 : 1, m = F.g ? glow(d) : mat(d), fin = F.r ? m : c; for (const q of [-1, 1]) add(tail, 'cone', fin, -L * .15 * s, q * H * .27 * s, 0, H * .3 * s, L * .3 * s, .025, 0, 0, -Math.PI / 2 + q * .55); // 尾びれ
  if (!eel) { add(g, 'cone', fin, -.02, H * .66, 0, L * .17 * s, H * .5 * s, .025, 0, 0, .35); add(g, 'cone', fin, -L * .08, -H * .6, 0, L * .09 * s, H * .34, .02, 0, 0, Math.PI - .3); } for (const q of [-1, 1]) add(g, 'ball', fin, L * .14, -H * .2, q * H * .42, L * .1, H * .13, .02, q * .5, 0, -.5);
  for (const q of [-1, 1]) { const e = Math.max(.022, H * .13), z = eel ? H * .6 : H * .3; add(g, 'ball', glow(0xffffff), L * .35, H * .13, q * z, e, e, e * .6); add(g, 'ball', glow(0x241820), L * .365, H * .13, q * (z + e * .4), e * .6, e * .6, e * .4); }
  if (F.b) for (const q of [-1, 1]) limb(g, eel ? c : d, [L * .46, -H * .12, q * H * .15], [L * .46 + H * .45, -H * .42, q * H * .5], .009); // ひげ
  if (k === 'koi') for (const [x, y, r] of [[.1, .06, .1], [-.09, .07, .08]]) add(g, 'ball', d, x, y, 0, r, .06, H * .42);
  if (k === 'masu' || k === 'kohaku') add(g, 'box', F.g ? m : d, -.02, .005, 0, L * .7, .025, H * .86);
  if (k === 'hoshi') for (let i = 0; i < 6; i++) for (const q of [-1, 1]) add(g, 'ball', m, (.2 - i * .075) * L * 2, Math.sin(i * 2.2) * H * .28, q * H * .37, .016);
  if (k === 'nushi') { for (let i = 0; i < 4; i++) add(g, 'ball', i % 2 ? 0x5f9a5a : 0x7fb86a, .14 - i * .1, H * (.55 - Math.abs(i - 1.5) * .06), 0, .08, .035, .08); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) add(g, 'ball', m, .08 - i * .11, -.02, q * H * .41, .025, .035, .012); }
  return g;
}
function fishPic(k, cv) { // 帳面の絵
  const K = 'W:' + k, x = cv.getContext('2d'); if (!PICK[K]) { const g = grp(), m = fishMesh(k); m.rotation.y = FISH[k] ? -.45 : -.3; g.add(m); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()).length(); PS.add(g); pcam.position.set(c.x, c.y + s * .6, c.z + s * 2.1); pcam.lookAt(c); const px = snapPS(); PS.remove(g); free(g); const q = document.createElement('canvas'); q.width = q.height = PX; q.getContext('2d').putImageData(px, 0, 0); PICK[K] = q; } x.drawImage(PICK[K], 0, 0);
}
const fishCv = k => `<canvas width="${PX}" height="${PX}" data-fp="${k}"></canvas>`, fishPics = () => { for (const c of $('sheet').querySelectorAll('[data-fp]')) fishPic(c.dataset.fp, c); };

// ----- 釣り堀のお店 -----
const FS = { on: false, st: '', t: 0, g: null, tank: [], keep: null, k: '', nib: [] }, FKEEP = { type: 'animal', kind: 'tanuki', wear: 'happi', c1: 3, c2: 8, c3: 1, head: 'straw', neck: 'none', back: 'none', eye: 'smile' };
function fishPut(A, wall, night) { // 街を作るときに呼ぶ（out.js）
  if (FS.keep) unbake(FS.keep); FS.tank = []; const g = grp(), x = -20.9, z = 5.9; g.position.set(x, 0, z); TS.add(g); wall(x, z, .95);
  for (const k of [-1, 1]) for (const q of [-.45, .45]) add(g, 'box', 0x7a4f32, k * .92, .95, q, .1, 1.9, .1); for (let i = 0; i < 8; i++) add(g, 'box', i % 2 ? 0xfff6e6 : 0x4f8fb0, -.91 + i * .26, 1.94, .08, .26, .06, 1.2, .24);
  add(g, 'box', 0xa9743f, 0, .34, .4, 1.9, .62, .3); add(g, 'box', 0xc99a62, 0, .68, .42, 2, .07, .42); for (const k of [-.62, .1]) add(g, 'box', 0x8a5a34, k, .34, .56, .05, .62, .02);
  for (let i = 0; i < 3; i++) limb(g, 0xc9a04a, [-1.08 - i * .08, 0, .3 - i * .12], [-1.2 - i * .1, 1.75, .12 - i * .14], .018); // 貸しざお
  add(g, 'box', 0x7a4f32, .48, .75, .42, .82, .07, .36); add(g, 'box', glow(0x7fd6f2, .3), .48, .97, .42, .76, .38, .3); // 生けす。帳面にのっている魚が泳ぐ
  const own = Object.keys(FISH).filter(k => fishD().rec[k]); (own.length ? own : ['medaka']).sort(() => Math.random() - .5).slice(0, 3).forEach((k, i) => { const m = fishMesh(k); m.scale.setScalar(.26 / FISH[k].l); m.position.set(.48, .87 + i * .1, .42); g.add(m); FS.tank.push({ m, ph: i * 2.1, y: .87 + i * .1 }); });
  if (night) halo(g, 0xffb860, -.7, 1.45, .6, 1.8); add(g, 'box', glow(night ? 0xffd98a : 0xffeeb8), -.72, 1.45, .56, .16, .22, .16);
  const m = FS.keep = bake(heroMesh(FKEEP)); m.scale.setScalar(1.1); m.position.set(x - .35, 0, z - .1); TS.add(m); sign('釣り堀', x, 2.6, z);
  spotsT.push({ id: 'fishya', x: -20.05, z: 7.1, r: 1.05 }, { id: 'fish', x: FSPOT[0], z: FSPOT[1], r: 1 }); if (FS.g) TS.add(FS.g); // 釣っている途中で街が作り直されても、続けられる
}
const YF = { tab: 'sell' };
VS.fishya = () => {
  const f = fishD(), l = bagAll(), n = fishN(), all = Object.keys(FISH).length; let h = `${head('釣り堀')}<div class="purse">${amb(D.amb || 0)}</div><div class="ctab two">${[['sell', '魚を売る'], ['book', `魚の帳面 ${n}/${all}`]].map(([k, t]) => `<button data-fs="tab" data-k="${k}" class="${YF.tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  if (YF.tab === 'sell') {
    const left = Math.max(0, FULL - soldF()); h += `<p>タヌ吉「1回${FEE}こはくで、${FEEN}つ釣れるまで遊べるよ。毎日、最初の1回は、ただ。買った魚は、うちの生けすで、のんびり泳がせておくからね」</p><p class="how">${f.left ? `あと${f.left}つ釣れます。` : f.free !== today() ? '今日の1回目は、まだです。無料で遊べます。' : `次の1回は${FEE}こはくです。`}</p>${l.length ? `<button class="big till" data-fs="all">全部売る　${amb(fishSum(l))}</button><div class="list">${l.map(([k, m]) => `<div class="it sell">${fishCv(k)}<span>${catchOf(k).n} ×${m}<small>${FISH[k]?.r ? 'めずらしい魚！　' : JUNK[k] ? '直して使うよ　' : ''}1つ ${fishP(k, soldF())}こはく</small></span><button data-fs="one" data-k="${k}">1つ</button></div>`).join('')}</div><p class="how">${left ? `今日は、あと${left}ひきまで、ふつうの値段で買います。それより多いと、安くなります。` : '今日はたくさん買ったので、安くなっています。明日になると、もとの値段に戻ります。'}めずらしい魚は、いつでも同じ値段です。</p>` : '<p class="how">まだ何も釣っていません。池の桟橋で、「釣りをする」を押してみましょう。</p>'}`;
  } else {
    h += `<p class="how">${n >= all ? '全部の魚に会いました！' : f.gift ? '昼だけ、夜だけの魚もいます。' : `${FGIFT}種類の魚に会うと、タヌ吉からお礼が届きます。`}</p><div class="cgrid fbook">${Object.entries(FISH).map(([k, F]) => { const r = f.rec[k]; return r ? `<div class="fcell">${fishCv(k)}<span>${F.n}</span><small>${r.n}ひき<br>最大${r.m}cm</small></div>` : `<div class="no"><i>？</i><span>${F.r ? 'めずらしい魚' : 'まだ見ぬ魚'}</span><small>${F.at === 'n' ? '夜' : F.at === 'd' ? '昼' : 'いつでも'}</small></div>`; }).join('')}</div>`;
  }
  sheet(h); SH.view = 'fishya'; fishPics();
};
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-fs]'), q = b?.dataset; if (!b || b.disabled || S) return; const f = fishD();
  if (q.fs === 'tab') { YF.tab = q.k; beep(440, .05); VS.fishya(); }
  if (q.fs === 'again') { sheet(''); if (near?.t === 'fish') VS.fish(); }
  if (q.fs === 'pay') { if (f.left || (D.amb || 0) < FEE) return; D.amb -= FEE; f.left = FEEN; save(); townHud(); sheet(''); tune([523, 659]); say(`${FEE}こはくを払った。${FEEN}つ釣れるまで遊べる`, 'good'); if (near?.t === 'fish') fishGo(); }
  if (q.fs === 'shop') { YF.tab = 'sell'; VS.fishya(); }
  if (q.fs === 'one' || q.fs === 'all') {
    const l = q.fs === 'all' ? bagAll() : f.bag[q.k] > 0 && catchOf(q.k) ? [[q.k, 1]] : []; if (!l.length) return; const t = fishSum(l), n = l.reduce((a, [k, m]) => a + (FISH[k] && !FISH[k].r ? m : 0), 0);
    for (const [k, m] of l) if ((f.bag[k] -= m) < 1) delete f.bag[k]; f.sold = { d: today(), n: soldF() + n }; earn(t); life('trade', t); townHud(); keepScroll(VS.fishya); say(`${q.fs === 'all' ? '釣った物' : catchOf(q.k).n}を売って、${t.toLocaleString()}こはくを受け取った`, 'good');
  }
});

// ----- 釣る -----
function fishPick(rnd = Math.random) { // 次にかかる物
  const n = !!SKY(HOUR()).night, l = Object.entries({ ...FISH, ...JUNK }).filter(([, F]) => !F.at || (F.at === 'n') === n); let v = rnd() * l.reduce((a, [, F]) => a + F.w, 0); for (const [k, F] of l) if ((v -= F.w) < 0) return k; return 'funa';
}
function fishWait() { const len = 2.6 + Math.random() * 3.6; FS.st = 'wait'; FS.t = 0; FS.len = len; FS.nib = len > 3.6 ? [len * .35, len * .68] : [len * .5]; }
function fishGo() {
  if (FS.on || NG.on || HM.on || S) return; const p = me.position, g = FS.g = grp(); p.set(FSPOT[0], 0, FSPOT[1]); goal = null; me.ang = -Math.PI / 2; FS.on = true; FS.st = 'cast'; FS.t = 0; FS.fish = null;
  g.rod = limb(g, 0xc9a04a, [0, 0, 0], [0, 1, 0], .02); g.line = new T.Line(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Array(27).fill(0), 3)), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 })); g.line.frustumCulled = false; g.add(g.line);
  const b = g.bob = grp(); add(b, 'ball', 0xe2503a, 0, .05, 0, .085); add(b, 'ball', 0xfff6e6, 0, 0, 0, .08); add(b, 'cyl', 0xe2503a, 0, .16, 0, .015, .14, .015); g.add(b); g.ring = add(g, 'tor', glow(0xe8fbff, .6), FBOB[0], .07, FBOB[1], .01, .01, .02, Math.PI / 2);
  const k = g.mark = sign('！', 0, 0, 0); k.scale.multiplyScalar(1.7); k.visible = false; g.add(k); TS.add(g); if (me.hand.children.length) me.hand.visible = false; SFX.throw();
  if (!Object.keys(fishD().rec).length) tipCard(['釣り堀のタヌ吉', 'うきがしずんで「！」が出たら、ボタンを押してね。']);
}
function fishAsk() { // 残りがないとき。今日の最初の1回は無料、次からは料金を聞く
  const f = fishD(), a = D.amb || 0; if (f.free !== today()) { f.free = today(); f.left = FEEN; save(); say(`タヌ吉「今日の1回目は、ただだよ。${FEEN}つ釣れるまで、どうぞ」`, 'good'); return fishGo(); }
  const ok = a >= FEE, sell = bagL().length > 0; sheet(`${head('釣り堀')}<div class="purse">${amb(a)}</div><p>タヌ吉「${ok ? `もう1回、どうだい？ ${FEE}こはくで、${FEEN}つ釣れるまで遊べるよ」` : sell ? 'こはくが足りないね。釣った魚を、うちで売っていくかい？」' : 'こはくが足りないね。明日になれば、また1回、ただで遊べるよ」'}</p><p class="how">にげられた分は、数えません。残りは、いつまでもなくなりません。</p><div class="row">${ok ? `<button class="p" data-fs="pay">${FEE}こはくで釣る</button>` : ''}${sell ? `<button${ok ? '' : ' class="p"'} data-fs="shop">魚を売る</button>` : ''}<button data-close>やめる</button></div>`);
}
function fishEnd() { // さおをしまう
  if (!FS.g) return; const g = FS.g; TS.remove(g); g.mark.material.map.dispose(); g.line.geometry.dispose(); g.rod.geometry.dispose(); free(g); FS.g = null; FS.on = false; FS.st = ''; me.hand.visible = true; me.arm.rotation.x = 0;
}
VS.fish = () => { // 赤いボタン、Enter、画面を押したとき
  if (!FS.on) return fishD().left ? fishGo() : fishAsk();
  if (FS.st === 'bite') { FS.st = 'pull'; FS.t = 0; FS.g.mark.visible = false; const m = FS.fish = fishMesh(FS.k); m.scale.setScalar(1.25); FS.g.add(m); puff(FBOB[0], FBOB[1], 0xbfeaff, 14, .2); SFX.throw(); }
  else if (FS.st === 'wait' && FS.t > .4) { say('まだ、まだ。うきが、ぐっとしずむまで待とう'); beep(300, .05, 'sine', .04); }
};
function fishTap(q) { // 釣っている間に、池や自分のまわりを押したら、ボタンと同じにする。遠くを押したら、そこへ歩く
  if (!FS.on || Math.hypot(q.x - POND[0], q.z - POND[1]) > 4.4 && FS.st !== 'bite' && FS.st !== 'pull') return false; VS.fish(); return true;
}
function fishGot() {
  const k = FS.k, F = catchOf(k), f = fishD(), fish = !!FISH[k], old = f.rec[k], u = Math.random(), cm = fish ? Math.round((F.s[0] + (F.s[1] - F.s[0]) * (u * .6 + u * u * .4)) * 10) / 10 : 0, big = old && fish && cm > (old.m || 0); fishEnd();
  f.bag[k] = (+f.bag[k] || 0) + 1; f.rec[k] = { n: (old?.n || 0) + 1, m: Math.max(old?.m || 0, cm) }; f.left = Math.max(0, f.left - 1); const more = f.left ? `あと${f.left}つ` : 'この回は、おしまい', gift = !f.gift && fishN() >= FGIFT; if (gift) { f.gift = 1; (D.furn ||= {}).bigfish = (D.furn.bigfish || 0) + 1; } save(); townHud(); puff(me.position.x, me.position.z, fish ? F.g || 0xbfeaff : 0x9a8a6a, F.r ? 30 : 8, 1); F.r ? SFX.treasure() : fish ? SFX.get() : beep(260, .16, 'triangle', .07, 170);
  if (old && !F.r) say(fish ? `${F.n}が釣れた！ ${cm}cm${big ? '。これまでで、いちばん大きい！' : ''}（${more}）` : `${F.n}が釣れた……（${more}）`, fish ? 'good' : '');
  else { sheet(`${head(F.r ? 'めずらしい魚だ！' : fish ? 'はじめての魚！' : 'あれれ……')}<div class="fgot">${fishCv(k)}<b>${F.n}</b>${fish ? `<span>${cm}cm${big ? '　いちばん大きい！' : ''}</span>` : ''}<p>${F.t}</p><small>${more}</small></div><div class="row"><button class="p" data-fs="again">もう1回</button><button data-close>終わる</button></div>`); fishPics(); }
  if (gift) setTimeout(() => say(`タヌ吉から「${FURN.bigfish[0]}」が届いた。家の「家具」から置ける`, 'good'), 1500);
}
const FH = new T.Vector3(), FT = new T.Vector3(), FBB = new T.Vector3(), FY = new T.Vector3(0, 1, 0), FD = new T.Vector3();
function fishStep(dt, t) { // 毎回の描画で呼ぶ（out.js）
  if (FS.keep) { FS.keep.visible = !NG.on; FS.keep.body.scale.y = 1 + Math.sin(t * 2.2) * .018; const p = me.position, d = Math.hypot(p.x - FS.keep.position.x, p.z - FS.keep.position.z); FS.keep.ang = d < 4 ? Math.atan2(p.x - FS.keep.position.x, p.z - FS.keep.position.z) : 0; turnTo(FS.keep, dt * .5); }
  if (!calm) for (const q of FS.tank) { const a = t * .7 + q.ph; q.m.position.x = .48 + Math.sin(a) * .22; q.m.position.y = q.y + Math.sin(t * 1.7 + q.ph) * .012; q.m.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; q.m.tail.rotation.y = Math.sin(t * 9 + q.ph) * .35; }
  LABEL.fish = !FS.on ? '釣りをする' : FS.st === 'bite' ? '釣り上げる！' : FS.st === 'pull' ? 'よいしょ！' : 'うきを見て'; if (!FS.on) return;
  const p = me.position, g = FS.g; if (NG.on || HM.on || Math.hypot(p.x - FSPOT[0], p.z - FSPOT[1]) > .12) { fishEnd(); return; } // 歩きだしたら、おしまい
  if ($('sheet').hidden && !DU.on) FS.t += dt; me.hand.visible = false; me.ang = -Math.PI / 2;
  const q = FS.t, B = FBB.set(FBOB[0], .1, FBOB[1]); let lift = .55, ring = 0;
  if (FS.st === 'cast') { const u = Math.min(1, q / .6); B.set(p.x - .3 + (FBOB[0] - p.x + .3) * u, 1.2 + (.1 - 1.2) * u + Math.sin(u * Math.PI) * .9, p.z + (FBOB[1] - p.z) * u); lift = .95 - u * .4; if (u >= 1) { puff(B.x, B.z, 0xbfeaff, 5, .12); beep(520, .09, 'sine', .05, 260); fishWait(); } }
  else if (FS.st === 'wait') { B.y += calm ? 0 : Math.sin(t * 2.3) * .015; ring = q < .8 ? q / .8 : 0; for (const n of FS.nib) if (q > n && q < n + .28) { B.y -= .045; ring = (q - n) / .28; if (FS.pip !== n) { FS.pip = n; beep(700, .04, 'sine', .035); } } if (q > FS.len) { FS.st = 'bite'; FS.t = 0; FS.k = fishPick(); FS.g.mark.visible = true; beep(880, .1, 'square', .05); beep(1175, .14, 'square', .05, 1175, .11); navigator.vibrate?.(60); } }
  else if (FS.st === 'bite') { B.y = -.02 + (calm ? 0 : Math.sin(t * 26) * .03); lift = .42; ring = (q * 1.8) % 1; g.mark.position.set(p.x, p.y + 2.75, p.z); if (q > 2.2) { g.mark.visible = false; say('にげられた。でも、また来るみたい'); beep(300, .14, 'sine', .05, 190); fishWait(); } }
  else { const u = Math.min(1, q / .75); B.set(FBOB[0] + (p.x - .45 - FBOB[0]) * u, .1 + 1.1 * u + Math.sin(u * Math.PI) * 1.1, FBOB[1] + (p.z - FBOB[1]) * u); lift = .5 + u * .6; const m = FS.fish; m.position.copy(B); m.position.y -= .22; if (FISH[FS.k]) { m.rotation.z = 1.1 + (calm ? 0 : Math.sin(t * 22) * .25); m.tail.rotation.y = Math.sin(t * 28) * .5; } if (u >= 1) return fishGot(); }
  g.bob.position.copy(B); g.ring.visible = ring > 0 && ring < 1; g.ring.scale.set(.1 + ring * .42, .1 + ring * .42, .02); g.ring.material.opacity = .65 * (1 - ring);
  me.arm.rotation.x = -.9; FH.set(p.x - .32, p.y + .78, p.z + .12); FD.set(-Math.cos(lift), Math.sin(lift), 0); FT.copy(FH).addScaledVector(FD, 1.35); g.rod.position.copy(FH).add(FT).multiplyScalar(.5); g.rod.quaternion.setFromUnitVectors(FY, FD); g.rod.scale.y = 1.35;
  const a = g.line.geometry.attributes.position; for (let i = 0; i < 9; i++) { const u = i / 8; a.setXYZ(i, FT.x + (B.x - FT.x) * u, FT.y + (B.y + .2 - FT.y) * u - (FS.st === 'wait' ? Math.sin(u * Math.PI) * .22 : 0), FT.z + (B.z - FT.z) * u); } a.needsUpdate = true;
}

// ----- お礼の家具。値段が0なので、よろず屋には並ばない -----
FURN.bigfish = ['木ぼりの大魚', 0, (b, c, s) => { b(0x7a4f32, 0, .06, 0, .7, .12, .34); c(0x8a5a34, 0, .26, 0, .035, .3, .035); s(0xb98450, 0, .6, 0, .42, .22, .15); s(0xe0bd8a, .04, .54, 0, .34, .16, .155); for (const q of [-1, 1]) { add(b.g, 'cone', 0xa9743f, -.48, .6 + q * .1, 0, .1, .28, .04, 0, 0, -Math.PI / 2 + q * .5); s(0xfff6e6, .28, .66, q * .11, .045, .045, .03); s(0x2a1c18, .29, .66, q * .135, .025, .025, .015); } add(b.g, 'cone', 0xa9743f, -.02, .85, 0, .15, .16, .04, 0, 0, .3); for (let i = 0; i < 3; i++) for (const q of [-1, 1]) s(0x9a6a3e, .1 - i * .13, .6, q * .142, .035, .07, .015); }];
PROP.bigfish = [FURN.bigfish[0], '', FURN.bigfish[2]];
