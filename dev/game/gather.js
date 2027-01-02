// ===== 街の力仕事：まき拾い、石切り、土取り、水くみ。毎日、自分の分だけ取れる。冒険しない人も、ここで家の材料を集められる =====
// 家のブロックに、使い放題の物はない。土・草・砂は「土」、水・雪は「水」、しっくいと岩は「石材」から作る（home.js の BLK）
const GATH = { // n 場所の名前, k 取れる物, d 1日に取れる数, tool 道具, snd 音, c かけらの色, do ボタンの言葉
  gwood: { n: 'まき場', k: 'wood', d: 4, tool: 'axe', snd: 'wood', c: 0xc99a62, do: 'まきを割る' },
  gstone: { n: '石切り場', k: 'stone', d: 4, tool: 'pick', snd: 'stone', c: 0xb9b2a4, do: '石を切り出す' },
  gsoil: { n: '土取り場', k: 'soil', d: 3, tool: 'shovel', snd: 'soft', c: 0x9a6b45, do: '土を掘る' },
  gwater: { n: '水くみ場', k: 'water', d: 3, tool: '', snd: 'water', c: 0xbfeaff, do: '水をくむ' }
}, GHIT = 5, GSEC = .55; // 1つ取るのに道具を振る回数と、1回の秒数
const GA = { k: '', t: 0, n: 0, x: 0, z: 0, me: null, tool: null, at: {}, bits: {} };
RICON.soil = '<path d="M3 26C5 15 11 9 16 9s11 6 13 17Z" fill="#9a6b45"/><path d="M8 17c2-5 5-8 8-8s6 3 8 8c-3 2-5-1-8 1s-5 1-8-1Z" fill="#b98558"/><g fill="#6f4a2e"><circle cx="11" cy="22" r="1.5"/><circle cx="18" cy="23" r="1.8"/><circle cx="23" cy="21" r="1.3"/></g>';
RICON.water = '<path d="M5 11h22l-3 18H8Z" fill="#b07a45"/><path d="M6 16h20M7 24h18" stroke="#6b4a30" stroke-width="2.2"/><ellipse cx="16" cy="11" rx="11" ry="4" fill="#5fc2e8"/><path d="M5 11C6 1 26 1 27 11" fill="none" stroke="#6b4a30" stroke-width="2"/>';
const gaDone = k => D.gat?.d === today() ? Math.min(GATH[k].d, Math.max(0, +D.gat[k] || 0)) : 0, gaLeft = k => GATH[k].d - gaDone(k);

// ----- もう遊んでいる人への引きつぎ：足りない欄を足し、家を直している途中の人には、当面の材料を渡す -----
for (const k of ['soil', 'water']) D.res[k] = Math.max(0, +D.res[k] || 0);
if (!D.mat1) { D.mat1 = 1; if (D.home) { D.res.stone = (+D.res.stone || 0) + 8; D.res.soil += 4; D.res.water += 2; D.mat1n = 1; } save(); }
const gaNews = setInterval(() => {
  if (!D.mat1n) return clearInterval(gaNews); if (OP.on || D.hello2 || S || MK.on || BM.on || NG.on || DU.on || !me || !$('sheet').hidden) return; delete D.mat1n; save(); clearInterval(gaNews);
  sheet(`${head('建てる材料のこと')}<p>ゲン「これからは、どのブロックにも材料がいるぞ。おまえさんの家は、今のまま。こわれも、くずれもしねえ」</p><div class="chips"><span>${ICON('stone')}石材 +8</span><span>${ICON('soil')}土 +4</span><span>${ICON('water')}水 +2</span></div><p>直している途中で困らないように、ゲンが届けてくれました。</p>${gaHow()}<button class="big" data-close>わかった</button>`);
}, 700);
const gaHow = () => `<div class="list">${Object.entries(GATH).map(([k, g]) => `<div class="it">${ICON(g.k)}<span>${g.n}　${RES[g.k]}<small>${{ gwood: '北の森の小道', gstone: '街の北西のはずれ', gsoil: '街の南東、大きな木の先', gwater: '西の池のほとり' }[k]}。今日は、あと${gaLeft(k)}つ</small></span></div>`).join('')}</div><p class="how">毎日、新しく取れるようになります。洞窟の深い階では、一度にたくさん拾えます。</p>`;

// ----- 場所の形 -----
function gaPut(A, wall) { // 街を作るときに呼ぶ（out.js）
  GA.bits = {}; const put = (k, x, z, lx, y) => { GA.at[k] = [x, z]; const g = grp(); g.position.set(x, 0, z); (k === 'gwood' ? FR.g : TS).add(g); wall(x, z, .55); spotsT.push({ id: k, x, z, r: 1.45 }); sign(GATH[k].n, x + lx, y, z); GA.bits[k] = []; return g; }, bit = (k, o) => { GA.bits[k].push(o); return o; };
  { const g = put('gwood', fcx(-16.3) + 1.75, -16.3, 0, 2.3); add(g, 'cyl', 0x7a5a40, -.15, .2, .1, .3, .4, .3); add(g, 'cyl', 0xd8b88a, -.15, .41, .1, .26, .03, .26); // 切り株と、積んだ枝
    for (let i = 0; i < GATH.gwood.d; i++) { const q = bit('gwood', grp()); g.add(q); const x = .3 + (i % 2) * .26, y = .12 + (i >> 1) * .22; add(q, 'cyl', i % 2 ? 0x8a5a36 : 0x9a6a3e, x, y, -.2, .12, .95, .12, Math.PI / 2); add(q, 'cyl', 0xe2b984, x, y, .29, .095, .03, .095, Math.PI / 2); } }
  { const g = put('gstone', -19.8, -2.6, 0, 2.4); for (const [x, z, h, r] of [[-.45, -.45, 1.35, .42], [.1, -.6, 1.6, .46], [.6, -.42, 1.1, .4]]) add(g, 'hex', x ? 0x9c968a : 0xaaa396, x, h / 2, z, r, h, r, 0, x); add(g, 'ball', 0x7da554, .1, 1.6, -.6, .36, .1, .34);
    for (let i = 0; i < GATH.gstone.d; i++) { const q = bit('gstone', grp()); g.add(q); add(q, 'box', i % 2 ? 0xcfc8ba : 0xb9b2a4, -.42 + (i % 3) * .4 + (i > 2 ? .2 : 0), .14 + (i > 2 ? .27 : 0), .12, .36, .26, .3, 0, i * .5); } }
  { const g = put('gsoil', 23.8, 15.4, 0, 2.3); add(g, 'cyl', 0x7d5538, 0, .02, 0, .95, .04, .8); for (let i = 0; i < GATH.gsoil.d; i++) { const q = bit('gsoil', grp()); g.add(q); const a = i * 2.1; add(q, 'cone', i % 2 ? 0x9a6b45 : 0x8a5d3b, Math.cos(a) * .32, .22, Math.sin(a) * .28, .42, .46, .4); } limb(g, 0x9a6a3e, [.62, .1, .2], [.78, .95, .12], .03); add(g, 'box', 0xb9c3cc, .6, .1, .21, .2, .24, .04, .1); }
  { const g = put('gwater', -24.1, 5.75, 0, 2.3); for (let i = 0; i < 4; i++) add(g, 'box', i % 2 ? 0xa9743f : 0xb98450, -.45 + i * .3, .06, .62, .28, .07, .75); for (let i = 0; i < GATH.gwater.d; i++) { const q = bit('gwater', grp()); g.add(q); const x = -.38 + i * .38, z = i === 1 ? -.24 : .06; add(q, 'cyl', 0xb07a45, x, .17, z, .17, .32, .17); add(q, 'cyl', 0x5a6472, x, .23, z, .178, .035, .178); add(q, 'cyl', glow(0x7fd6f2), x, .335, z, .14, .015, .14); } }
  gaShow();
}
function gaShow() { for (const k in GA.bits) GA.bits[k].forEach((q, i) => { q.visible = i < gaLeft(k); }); GA.day = today(); } // 残りの分だけ見せる

// ----- 働く。始めると続けて取り、歩きだすとやめる -----
function gaGo(k) {
  if (GA.k) return gaEnd(); if (NG.on || HM.on || S) return; const g = GATH[k]; if (gaLeft(k) < 1) { say(`${g.n}の今日の分は、もう取った。また明日`); beep(240, .08, 'sine', .05); return; }
  const p = me.position, [x, z] = GA.at[k]; goal = null; Object.assign(GA, { k, t: GSEC * .6, n: 0, x: p.x, z: p.z }); me.ang = Math.atan2(x - p.x, z - p.z); gaHold();
}
function gaHold() { // 道具を持つ。街が作り直されたときは、持ち直す
  GA.me = me; for (const o of me.hand.children) o.visible = false; const t = GATH[GA.k].tool; if (t) GA.tool = toolMesh(t); else { GA.tool = grp(); add(GA.tool, 'cyl', 0xb07a45, .2, -.12, 0, .13, .24, .13); add(GA.tool, 'cyl', glow(0x7fd6f2), .2, .005, 0, .11, .015, .11); } me.hand.add(GA.tool);
}
function gaEnd() { if (!GA.k) return; GA.k = ''; const m = GA.me; if (GA.tool) { m.hand.remove(GA.tool); free(GA.tool); GA.tool = null; } for (const o of m.hand.children) o.visible = true; m.arm.rotation.x = 0; m.body.rotation.x = 0; m.sw = undefined; GA.me = null; }
function gaStep(dt) { // 毎回の描画で呼ぶ（out.js）
  if (GA.day !== today()) gaShow(); for (const k in GATH) LABEL[k] = GA.k ? 'やめる' : gaLeft(k) ? `${GATH[k].do}（あと${gaLeft(k)}）` : 'また明日';
  if (!GA.k) return; const p = me.position, k = GA.k, g = GATH[k], [x, z] = GA.at[k]; if (NG.on || HM.on || DU.on || !$('sheet').hidden || Math.hypot(p.x - GA.x, p.z - GA.z) > .2) return gaEnd(); if (GA.me !== me) gaHold();
  me.ang = Math.atan2(x - p.x, z - p.z); GA.t += dt; if (GA.t >= GSEC) { GA.t = 0; swing(GSEC * .85); GA.hit = 1; } armStep(dt); if (!GA.hit || !(me.sw > .5)) return;
  GA.hit = 0; GA.n++; crunch(g.snd); puff(x, z, g.c, 4, .45); if (GA.n < GHIT) return;
  GA.n = 0; if (gaLeft(k) < 1) return gaEnd(); D.gat = { ...(D.gat?.d === today() ? D.gat : { d: today() }), [k]: gaDone(k) + 1 }; D.res[g.k]++; save(); gaShow(); townHud(); crunch(g.snd, true); puff(x, z, g.c, 10, .6); SFX.get(); const n = gaLeft(k);
  say('', 'good', [RES[g.k], 1], n ? `（今日は、あと${n}つ）` : ''); if (!n) { gaEnd(); say(`${g.n}の今日の分は、これで全部。また明日`, 'good'); }
}
for (const k in GATH) VS[k] = () => gaGo(k);
