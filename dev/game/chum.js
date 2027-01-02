// ===== 友達になった古いもの：洞窟でごくまれに、灯を分けた子が家に来て、家の中で暮らす =====
// D.pal = [{ k: 種類, n: 名前, d: 出会った階, z: 底なしの洞窟なら1, t: 日時, w: 1＝家の前で待っている, o: 1＝部屋に出ている }]。1種類に1体で、減ることはない
// 街へは、部屋に出ている子だけを D.home.r の m = [[種類, 名前], ...] として送る（部屋の文字の中に入るので、街のルールは変わらない）。正しいのは D.pal で、m が抜けたら chSync が直す
// 強さには関わらない。洞窟へは連れていけない。かげ（忘れられた人たち）、主、とても大きな敵は、友達にならない。種類の名前（k）は変えない
const CHOUT = 5, CHNO = ['kage', 'umbra', 'dragon', 'nushi'], CHNAME = ['ポポ', 'モコ', 'コロ', 'ルル', 'ムニ', 'ネム', 'まめ', 'ゴン', 'ギギ', 'ユラ', 'フク', 'オト', 'ピノ', 'ころも', 'ぽつり', 'しずく'];
const CH = { g: null, l: [], key: '', tick: 0, c: null, d: 0, t0: 0, at: null, told: 0, no: 0 };
const chOk = k => typeof k === 'string' && Object.hasOwn(MOBS, k) && !MOBS[k].big && !CHNO.includes(k), chName = s => homeName(s).slice(0, 8);
const cleanChums = m => Array.isArray(m) ? m.filter(q => Array.isArray(q) && chOk(q[0])).slice(0, CHOUT).map(([k, n]) => [k, chName(n) || MOBS[k].n.slice(0, 8)]) : []; // 街から届いた形も、ここで確かめる
D.pal = Array.isArray(D.pal) ? D.pal : [];
const chums = () => D.pal.filter(q => q && chOk(q.k)), chWait = () => chums().filter(q => q.w), chHome = () => chums().filter(q => !q.w), chOut = () => chHome().filter(q => q.o);
function chSync() { // 部屋に出ている子を、家の記録に合わせる
  const r = D.home?.r; if (!r || typeof r !== 'object') return; const m = cleanChums(chOut().map(q => [q.k, q.n])); if (JSON.stringify(m) === JSON.stringify(r.m || [])) return;
  if (m.length) r.m = m; else delete r.m; D.home.v = Date.now(); save(); sendHome(); if (RM?.id === D.pid && HM.on && !BM.on) refreshHill();
}

// ----- 洞窟：倒れぎわに、こちらの灯を見つめる子がいる -----
const chRate = n => Math.min(.05, .003 + n * .00012), chCost = () => S && S.p.hp > 1 ? Math.max(1, S.p.hp >> 2) : 0; // 平均で100体に1回くらい
function chDrop(k, boss, id) { // relDrop から。答えるまでは D.palq に残るので、途中で閉じても、また会える
  if (boss || !chOk(k) || D.palq || D.pal.some(q => q?.k === k)) return false; const n = D.paln = (D.paln || 0) + 1; if (Math.random() >= chRate(n)) return false;
  const g = mobs.get(id); CH.at = g ? [g.to.x, g.to.z, S?.depth] : null; D.paln = 0; D.palq = k; save(); relQ.push('p:' + k); return true;
}
function chSpot() { // 倒れた場所が近ければそこ、遠ければ、となりの空いた所（顔が見えるように、奥から）
  const p = S.p, a = CH.at; if (a && a[2] === S.depth && Math.hypot(a[0] - p.x, a[1] - p.y) < 3.2) return a; const f = F(); for (const i of [1, 7, 2, 6, 0, 3, 5, 4]) { const [dx, dy] = DIRS[i], x = p.x + dx, y = p.y + dy; if (Core.walk(f, x, y) && !f.mobs.some(m => m.x === x && m.y === y)) return [x, y]; } return [p.x, p.y];
}
function chScene() {
  const k = D.palq; if (!k || CH.c || !S || S.over || S.p.dn) return; if (!chOk(k)) { delete D.palq; return; } auto = held = null; const [x, z] = chSpot(), g = CH.c = mobMesh({ k, id: -1 }); CH.d = S.depth; CH.t0 = Date.now(); g.position.set(x, 0, z); g.to = g.position.clone(); g.k = k; g.al = true; g.ang = Math.atan2(hero.to.x - x, hero.to.z - z); g.rotation.y = g.ang; actors.add(g);
  burst(x, z, 0xffe08a, 8, .5); [392, 523, 659].forEach((h, i) => beep(h, .5, 'sine', .05, h, i * .18)); say(`倒れかけた${MOBS[k].n}が、こちらの灯を、じっと見ている…`, 'good'); setTimeout(() => { if (CH.c === g) chAsk(); }, 1100);
}
function chAsk() {
  const k = D.palq, g = CH.c; if (!k || !g) return; if (!S || S.over || S.depth !== CH.d) return chGone(); const c = chCost();
  sheet(`<div class="reveal rel"><small>${MOBS[k].n}</small><canvas width="${PX}" height="${PX}"></canvas><h2>灯を、じっと見ている</h2><p>もう、向かってくる気はないようだ。灯を見るのは、はじめてなのかもしれない。</p><button class="big" data-chq="give">灯を分ける${c ? `（HP −${c}）` : ''}</button><button data-chq="leave">そっとしておく</button></div>`); foePic(k, $('sheet').querySelector('canvas'));
}
function chGone() { const g = CH.c; CH.c = null; if (g) fxs.push({ g, t: 0 }); }
async function chReply(give) {
  const k = D.palq, g = CH.c, n = k && MOBS[k].n; sheet(''); if (!k || !S) return; delete D.palq;
  if (!give) { D.paln = 60; save(); chGone(); return say(`${n}は、しばらく灯をながめて、暗がりへ帰っていった`); }
  if (!D.pal.some(q => q?.k === k)) D.pal.push({ k, n: '', d: S.depth, z: S.deep ? 1 : 0, t: Date.now(), w: 1, o: 0 }); CH.told = 0; save(); // 先に残すので、このあと倒れても、いなくならない
  if (g) { if (g.pal) { g.pal.hey = 0; g.pal.aft = 1; } for (let i = 1; i < 6; i++) burst(hero.position.x + (g.to.x - hero.position.x) * i / 6, hero.position.z + (g.to.z - hero.position.z) * i / 6, 0xffd257, 2, .6); burst(g.to.x, g.to.z, 0xffe08a, 14, .5); } SFX.win(); say(`${n}に、灯を分けた。うれしそうに、暗がりへ消えていった`, 'good');
  setTimeout(chGone, 1300); setTimeout(() => { if (S) say('また、会えるかもしれない。街へ帰ったら、家の前を見てみよう', 'good'); }, 2000); await act({ a: 'warm' });
}
setInterval(() => { // 階を移った、画面を閉じた、開き直した。答えていなければ、もう一度出てくる
  if (!D.palq) return; if (!S) { if (!busy && !D.run) { CH.c = null; delete D.palq; save(); } return; } if (CH.c && CH.d !== S.depth) { actors.remove(CH.c); CH.c = null; }
  if (S.over || busy || !$('sheet').hidden || relQ.length) return; if (!CH.c) chScene(); else if (Date.now() - CH.t0 > 2000) chAsk();
}, 1000);
$('sheet').addEventListener('click', e => { const b = e.target.closest('[data-chq]'); if (b) chReply(b.dataset.chq === 'give'); });

// ----- 家の前と、家の中の部屋。見えている子を、毎コマ動かす -----
function chClear() { for (const q of CH.l) { free(q.g); q.tag.material.map.dispose(); q.tag.material.dispose(); } CH.g?.clear(); CH.l = []; }
function chBuild(key, l) { // l = [[種類, 名前, D.pal の中身], ...]
  chClear(); CH.key = key; if (!l.length) return; CH.g ||= grp(); const lot = RM ? null : chLot(), [lx, lz] = lotAt(RM ? ROOMI : lot), door = RM && roomDoor();
  l.forEach(([k, n, me0], i) => { const g = mobMesh({ k, id: -1 }), q = { k, n, g, p: me0, ph: i * 1.7, wait: 1 + Math.random() * 3, to: null, near: 0, v: MOBS[k].fixed ? 0 : MOBS[k].slow ? .45 : MOBS[k].fast ? 1.1 : .75 }; g.k = k; g.scale.setScalar(.95); q.tag = sign(RM ? n : MOBS[k].n, 0, 0, 0); q.tag.scale.multiplyScalar(.6); CH.g.add(g, q.tag);
    if (!RM) { const [x, z] = chPorch(lx, lz); g.position.set(x, .03, z); } else { let at = null; for (let n = 0; n < 60 && !at; n++) { const x = lx + (RM.x0 + Math.random() * (RM.x1 - RM.x0)) * HB, z = lz + (RM.z0 + Math.random() * (RM.z1 - RM.z0)) * HB; if (chFree(x, z, q)) at = [x, z]; } at ||= [door[0], door[1] - 1]; g.position.set(at[0], .03, at[1]); } CH.l.push(q); });
}
function chPorch(lx, lz) { // 家の前の、空いている所。南の家の屋根にかくれにくいように、できるだけ土地の中に立つ
  const v = HM.view.get(chLot()), ps = v?.h?.p || [], roof = (x, z) => { for (let y = 0; y < HH; y++) if (solidAt(v, Math.floor(x / HB), y, Math.floor(z / HB))) return true; return false; }; for (const z of [6.3, 7.2, 7.8, 8.8]) for (const x of [5.5, 2.5, 6.5, 1.5, .6]) { if (z < 8 && (!v?.a || roof(x, z))) continue; const X = lx + x, Z = lz + z, g = groundAt(X, Z, 0); if (g !== null && Math.abs(g) < .1 && !ps.some(p => p[0] !== 'rug' && p[2] < 3 && Math.hypot((p[1] + .5) * HB - x, (p[3] + .5) * HB - z) < .7) && !CH.l.some(o => Math.hypot(o.g.position.x - X, o.g.position.z - Z) < .6)) return [X, Z]; } return [lx + 2.3 - CH.l.length * .95, lz + 8.8];
}
const chLot = () => { if (HM.on && !RM) for (const [i, v] of HM.view) if (v.h?.id === D.pid && v.h.co === undefined) return i; return -1; };
function chFree(x, z, q) { // 立てる所か。壁、段、家具、ほかの子をよける
  const [lx, lz] = lotAt(ROOMI), m = .45; if (x < lx + RM.x0 * HB + m || x > lx + RM.x1 * HB - m || z < lz + RM.z0 * HB + m || z > lz + RM.z1 * HB - m) return false; const [dx, dz] = roomDoor(); if (Math.hypot(dx - x, dz - z) < 1.3) return false; /* 出口のボタンを、ふさがない */ const g = groundAt(x, z, 0); if (g === null || Math.abs(g) > .1) return false;
  for (const p of HM.view.get(ROOMI)?.h?.p || []) if (p[0] !== 'rug' && p[2] < 3 && Math.hypot(lx + (p[1] + .5) * HB - x, lz + (p[3] + .5) * HB - z) < .6) return false; return !CH.l.some(o => o !== q && Math.hypot(o.g.position.x - x, o.g.position.z - z) < .65);
}
function chWalk(q) { // まっすぐ歩いて行ける所を、1つ選ぶ
  const a = q.g.position; for (let n = 0; n < 6; n++) { const r = .6 + Math.random() * 2.4, w = Math.random() * 6.283, dx = Math.sin(w) * r, dz = Math.cos(w) * r, c = Math.ceil(r / .25); let ok = true; for (let i = 1; i <= c && ok; i++) ok = chFree(a.x + dx * i / c, a.z + dz * i / c, q); if (ok) return { x: a.x + dx, z: a.z + dz }; } return null;
}
function chStep(dt, t) { // town.js の毎コマから
  if (CH.rm !== RM) { CH.rm = RM; CH.tick = 0; } // 部屋を出入りしたら、すぐに入れかえる
  if ((CH.tick -= dt) < 0) { CH.tick = .25; const i = RM ? -1 : HM.dark ? -1 : chLot(), v = RM && HM.view.get(ROOMI)?.h, w = i >= 0 ? chWait().slice(0, 4) : [], l = v ? (v.rm?.m || []).map(([k, n]) => [k, n, v.id === D.pid ? chums().find(q => q.k === k) : null]) : w.map(q => [q.k, '', q]), key = l.length ? `${RM ? 'r' + RM.id : 'w' + i}|${JSON.stringify(l.map(q => q.slice(0, 2)))}` : ''; if (key !== CH.key) chBuild(key, l); if (CH.g && CH.g.parent !== HM.group) HM.group.add(CH.g); chTell(); }
  if (!CH.l.length) return; CH.g.visible = true; const p = me.position, night = SKY(HOUR()).night;
  for (const q of CH.l) { const g = q.g, a = g.position, b = g.body, d = Math.hypot(p.x - a.x, p.z - a.z), near = d < 1.7 && Math.abs(p.y - a.y) < 1; let go = 0; g.nap = !!night && RM && !near && !q.to && q.ph % 3 < 1.8 && q.near <= 0; q.near = near ? 6 : q.near - dt; // 夜は、うとうとする子もいる
    if (near && !q.to) g.ang = Math.atan2(p.x - a.x, p.z - a.z); g.al = near;
    if (q.to) { const dx = q.to.x - a.x, dz = q.to.z - a.z, l = Math.hypot(dx, dz), s = q.v * dt; if (l < .04 || d < .6 && dx * (p.x - a.x) + dz * (p.z - a.z) > 0) { q.to = null; q.wait = 2 + Math.random() * 6; } else { go = 1; a.x += dx / l * Math.min(s, l); a.z += dz / l * Math.min(s, l); g.ang = Math.atan2(dx, dz); } }
    else if (RM && q.v && !g.nap && !calm && (!near || d > 1.2) && (q.wait -= dt) < 0) { q.to = chWalk(q); q.wait = 2; }
    turnTo(g, dt * .5); const s = Math.sin(t * 3 + q.ph) * .02; b.position.set(0, go ? Math.abs(Math.sin(t * 9 + q.ph)) * .07 : 0, 0); b.rotation.x = 0; b.scale.set(1 - s * .6, g.nap ? .78 + Math.sin(t * 2 + q.ph) * .03 : 1 + s, 1 - s * .6); actFrame(g, b, dt, t + q.ph, go ? .1 : 0); if (g.pal) palFrame(g, b, dt, t + q.ph, go ? .1 : 0);
    q.tag.position.set(a.x, a.y + 1.15, a.z); q.tag.visible = d < (RM ? 2.4 : 5);
  }
}
const chHide = () => { if (CH.g) CH.g.visible = false; }; // 模様がえの間は、じゃまにならないように隠す
function chTell() { // 街へ戻ったときに、1度だけ知らせる
  if (CH.told || S || NG.on || !$('sheet').hidden || !chWait().length) return; CH.told = 1; setTimeout(() => { if (!S) say(D.home ? '丘の家の前で、だれかが待っているようだ' : 'だれかが、住む家をさがしているようだ。丘に土地をもらえば、来られるかもしれない', 'good'); }, 1500);
}
function chNear(p, bd) { let b = null; for (const q of CH.l) { const d = Math.hypot(q.g.position.x - p.x, q.g.position.z - p.z); if (d < (RM ? .95 : 1.2) && d < bd && Math.abs(q.g.position.y - p.y) < 1) { bd = d; b = q; } } return b && { t: RM ? 'chum' : 'chumw', q: b }; }

// ----- なでる、名前をつける、名札の一覧 -----
const CHSAY = ['うれしそうに、体をゆらした', 'あなたの灯を、じっと見ている', 'あなたの足音を、もう覚えたようだ', '何か言いたそうに、こちらを見ている', '少し、あたたかくなった気がする', '気に入った場所を、教えようとしている'];
function chPet(q) {
  const P = q.g.pal, a = q.g.position; q.to = null; q.wait = 4; if (P) { P.hey = P.qt = 0; P.aft = 1; } puff(a.x, a.z, 0xffc86a, 5, .6); [660, 880].forEach((h, i) => beep(h, .16, 'sine', .06, h * 1.08, i * .1)); CH.no = (CH.no + 1 + Math.floor(Math.random() * 2)) % CHSAY.length; const h = HM.view.get(ROOMI)?.h; say(`${q.n}は、${!q.p && h && Math.random() < .3 ? `${h.by}の灯で、安心して暮らしているようだ` : CHSAY[CH.no]}`);
}
const chAt = q => `${q.z ? '底なしの洞窟の' : '洞窟の'}地下${q.d}階`, chPick = () => { const used = new Set(chHome().map(q => q.n)), l = CHNAME.filter(n => !used.has(n)), o = []; while (o.length < 4 && l.length) o.push(l.splice(Math.floor(Math.random() * l.length), 1)[0]); return o; };
function chNameView(q) { // 名前をつける、かえる
  const n = MOBS[q.k].n; sheet(`<div class="reveal rel"><small>${n}</small><canvas width="${PX}" height="${PX}"></canvas><h2>${q.w ? '灯を分けた子が来た' : '名前をかえる'}</h2><p>${q.w ? `${chAt(q)}で会った子だ。まだ、名前がないらしい。つけてあげよう。` : '新しい名前で、呼んであげよう。'}</p><input id="chn" maxlength="8" placeholder="8文字まで" aria-label="名前" autocomplete="off" value="${esc(q.n || '')}"><div class="row">${chPick().map(s => `<button data-chn="${s}">${s}</button>`).join('')}</div><p class="how">家に来た人にも見える名前です。</p><button class="big" data-chok="${q.k}">この名前にする</button><button data-close>あとで</button></div>`); foePic(q.k, $('sheet').querySelector('canvas'));
}
function chNamed(q, s) {
  const n = chName(s), first = q.w; if (!n) { $('chn')?.focus(); return say('名前を入れるか、下から選ぼう'); } q.n = n; if (first) { q.w = 0; q.o = chOut().length < CHOUT ? 1 : 0; } save(); chSync(); tune([523, 659, 784]); if (!first) return chCard(q);
  sheet(`<div class="reveal rel"><small>${MOBS[q.k].n}</small><canvas width="${PX}" height="${PX}"></canvas><h2>${esc(n)}</h2><p>名前を呼ぶと、うれしそうに体をゆらした。もう、暗がりへ帰らなくていい。</p><p class="how">${q.o ? '家の中で暮らします。' : `部屋に出ていられるのは${CHOUT}体までなので、今は奥で休んでいます。部屋の入口の「友達の名札」で、入れかえられます。`}世話をしなくても、いなくなりません。</p><button class="big" data-room="${esc(D.pid)}">家の中へ行く</button><button data-close>あとで</button></div>`); foePic(q.k, $('sheet').querySelector('canvas'));
}
function chView() {
  const l = chHome(), w = chWait().length; sheet(`${head('友達の名札')}<p class="how">洞窟で灯を分けて、家に来た子たちです。部屋には${CHOUT}体まで出ていられます（今は${chOut().length}体）。ほかの子は、奥で休んでいます。</p>${w ? `<div class="card"><b>家の前で、${w}体が待っています</b></div>` : ''}<div class="pics">${l.map(q => `<button data-chc="${q.k}" class="${q.o ? 'on' : ''}"><canvas width="${PX}" height="${PX}"></canvas>${esc(q.n)}</button>`).join('')}</div>`); [...$('sheet').querySelectorAll('[data-chc]')].forEach(b => foePic(b.dataset.chc, b.firstChild));
}
function chCard(q) {
  sheet(`<div class="reveal rel"><small>${MOBS[q.k].n}</small><canvas width="${PX}" height="${PX}"></canvas><h2>${esc(q.n)}</h2><p>${PALT[q.k] || ''}</p><p class="how">${day(q.t)}、${chAt(q)}で出会った</p><button class="big" data-cho="${q.k}">${q.o ? '奥で休ませる' : '部屋に出す'}</button><button data-chr="${q.k}">名前をかえる</button><button data-chv>一覧へ戻る</button></div>`); foePic(q.k, $('sheet').querySelector('canvas'));
}
$('sheet').addEventListener('keydown', e => { if (e.target.id === 'chn' && e.key !== 'Escape') e.stopPropagation(); }); // 名前を打っている間は、近道のキーを働かせない
Object.assign(VS, { chum: () => chPet(near.q), chumw: () => near.q.p && chNameView(near.q.p), rpal: chView });
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-chn],[data-chok],[data-chc],[data-cho],[data-chr],[data-chv]'); if (!b || S) return; const d = b.dataset, of = k => chums().find(q => q.k === k); if (d.chn) { $('chn').value = d.chn; return beep(480, .05); } if (d.chv !== undefined) return chView();
  const q = of(d.chok || d.chc || d.cho || d.chr); if (!q) return; if (d.chok) return chNamed(q, $('chn').value); if (d.chc) return chCard(q); if (d.chr) return chNameView(q);
  if (!q.o && chOut().length >= CHOUT) return say(`部屋に出ていられるのは${CHOUT}体まで。だれかを先に休ませよう`); q.o = q.o ? 0 : 1; save(); chSync(); beep(520, .06); chCard(q);
});
