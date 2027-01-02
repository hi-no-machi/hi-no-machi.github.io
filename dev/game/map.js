// ===== 右上の地図と、設定画面 =====
const MAPT = { x: 0, z: -1, w: 66, h: 66 }, MAPH = { x: HC[0], z: HC[1], w: 64, h: 56 }; // 街と、丘。地図に入れる範囲（中心と大きさ）
const MP = { roads: [], t: 0 }; // 道の点（town.js が街を作るときに入れる）と、描き直すまでの時間
// 場所の印：[色, 名前, 名前を書く向き]
const MAPP = { cook: ['#e8724f', '台所', 'u'], build: ['#4f9fb0', '工務店', 'd'], board: ['#fff6e2', '掲示板', 'd'], mix: ['#ffb23c', '灯の祠', 'r'], shelf: ['#5fc0b6', 'みんなの棚', 'd'], store: ['#c08ab8', 'よろず屋', 'l'], home: ['#e0a045', '倉庫', 'r'], furni: ['#3f9f94', '家具屋', 'u'], lamp: ['#8a78d0', '灯りの道具屋', 'd'], forge: ['#ff8a4a', '鍛冶場', 'd'], fishya: ['#5fb0e0', '釣り堀', 'd'], gwood: ['#b07a45', 'まき場', 'r'], gstone: ['#b9b2a4', '石切り場', 'l'], gsoil: ['#9a6b45', '土取り場', 'd'], gwater: ['#7fd6f2', '水くみ場', 'r'], view: ['#ffe46b', '見晴らし台', 'u'], rest: ['#ffe46b', '木かげの庭', 'd'], hill: ['#ffd98a', 'みんなの丘へ', 'l'], site: ['#ffcf5c', 'みんなの現場へ', 'r'] };
const MAPN = [['洞窟への森', 0, -28.2, 'c', 0, -10], ['畑', 13.1, 3.2, 'c', 10, 3.4], ['池', -23.5, 9, 'l'], ['風車', 25.2, 1.4, 'c'], ['花畑', 26, 9.4, 'c'], ['大きな木', 17, 20.2, 'l'], ['たき火', -24.2, 2.4, 'u'], ['石の橋', -3.95, 18.45, 'r']]; // 名前, 印の場所, 名前を書く向き, 走っていくときの行き先（印とちがうとき）
function mapDraw(c, big) { // 小さい地図は印だけ。大きい地図には名前も書く
  const g = c.getContext('2d'), a = HM.on ? MAPH : MAPT, k = Math.min(c.width / a.w, c.height / a.h), X = x => c.width / 2 + (x - a.x) * k, Z = z => c.height / 2 + (z - a.z) * k;
  const oval = (col, x, z, rx, rz) => { g.fillStyle = col; g.beginPath(); g.ellipse(X(x), Z(z), rx * k, rz * k, 0, 0, 7); g.fill(); }, dot = (col, x, z, r) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Z(z), r, 0, 7); g.fill(); };
  const u = big ? c.width / 340 : 2, pin = (col, x, z, r = big ? 5 : 3) => { r *= u; g.fillStyle = col; g.strokeStyle = '#2a1826'; g.lineWidth = u; g.beginPath(); g.roundRect(X(x) - r, Z(z) - r, r * 2, r * 2, r * .5); g.fill(); g.stroke(); };
  const word = (s, x, z, to = 'c') => { if (!big) return; const d = 9 * u; g.font = `700 ${12 * u}px "Zen Maru Gothic",sans-serif`; g.textAlign = to === 'l' ? 'right' : to === 'r' ? 'left' : 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3.5 * u; g.strokeStyle = '#2a1826'; g.fillStyle = '#fff6e6'; const p = [s, X(x) + (to === 'l' ? -d : to === 'r' ? d : 0), Z(z) + (to === 'd' ? 13 * u : to === 'u' ? -12 * u : 0)]; g.strokeText(...p); g.fillText(...p); };
  g.clearRect(0, 0, c.width, c.height); if (RM) return roomMap(c, g, u);
  if (HM.on) {
    oval('#86a955', a.x, a.z, 31, 27); const names = [];
    for (let i = 0; i < PER; i++) { const h = HM.view.get(i)?.h, [x, z] = lotAt(i), mine = h && h.id === D.pid; g.fillStyle = mine ? '#ffcf5c' : h ? '#e9dcc2' : '#6f9147'; g.beginPath(); g.roundRect(X(x), Z(z), 8 * k, 8 * k, k); g.fill(); if (mine) names.push(['自分の家', x + 4, z + 4]); }
    for (const s of spotsT) if (s.id === 'back' || s.id === 'guide') { pin(s.id === 'back' ? '#ffd98a' : '#fff6e2', s.x, s.z); names.push([s.id === 'back' ? '街へ戻る' : '案内板', s.x, s.z, s.id === 'back' ? 'l' : 'r']); }
    for (const n of names) word(...n);
  } else {
    oval('#3f6f52', 0, -19.8, 12.5, 13.5); oval('#86a955', 0, CZ, RX + 1.4, RZ + 1.5);
    for (let z = -6; z > CVZ + 3; z -= .5) if (seenC(fcx(z), z)) dot('#b9a985', fcx(z), z, .8 * k); g.strokeStyle = '#6cc6e4'; g.lineWidth = 1.3 * k; g.lineCap = 'round'; for (let i = 1; i < brookL.length - 1; i++) { const p = brookL[i], q = brookL[i + 1]; if (!seenC(p.x, p.z)) continue; g.beginPath(); g.moveTo(X(p.x), Z(p.z)); g.lineTo(X(q.x), Z(q.z)); g.stroke(); } for (const [x, z, r] of MP.roads) if (seenC(x, z)) dot('#e3cd9c', x, z, r * k);
    if (seenP('池')) oval('#6cc6e4', -23.5, 9, 2.6, 2); if (seenP('花畑')) oval('#e79ab0', 26, 9.5, 2, 1.8); if (seenP('風車')) dot('#fff0d8', 25.2, 1.4, 1.1 * k); if (seenP('大きな木')) dot('#4f8f46', 17, 20.2, 1.5 * k); if (seenP('たき火')) dot('#ff9a4a', -24.2, 2.4, .8 * k);
    if (seenP('畑')) g.fillStyle = '#7d5538'; if (seenP('畑')) for (let i = 0; i < 9; i++) { const q = PLOT(i); g.fillRect(X(q.x - .7), Z(q.z - .7), 1.4 * k, 1.4 * k); }
    const at = spotsT.filter(s => MAPP[s.id] && seenP(s.id)); for (const s of at) pin(MAPP[s.id][0], s.x, s.z); for (const s of at) word(MAPP[s.id][1], s.x, s.z, MAPP[s.id][2]); for (const n of MAPN) if (seenP(n[0])) word(...n); if (big && walkFog() && !fresh()) for (const q of places()) if (!seenP(q.k)) word('？', q.x, q.z);
  }
  { const q = stepAim(); if (q) { dot('#2a1826', q.x, q.z, 7 * u); dot('#ffcf5c', q.x, q.z, 5.5 * u); dot('#e2503a', q.x, q.z, 2.5 * u); if (big) word('次はここ', q.x, q.z, 'd'); } } // はじめの一歩の行き先
  for (const o of NET.others.values()) if (o.g?.visible) dot('#9fe8ff', o.g.position.x, o.g.position.z, 3.5 * u);
  g.save(); g.translate(X(me.position.x), Z(me.position.z)); g.rotate(Math.PI - (me.ang || 0)); const r = (big ? 8 : 6) * u; g.beginPath(); g.moveTo(0, -r); g.lineTo(r * .75, r * .8); g.lineTo(0, r * .4); g.lineTo(-r * .75, r * .8); g.closePath(); g.fillStyle = '#ef5a3c'; g.strokeStyle = '#fff'; g.lineWidth = 1.5 * u; g.lineJoin = 'round'; g.fill(); g.stroke(); g.restore(); // 自分。とがったほうが、向いている先
}
function mapStep(dt) { if (NG.on || (MP.t += dt) < .12) return; MP.t = 0; mapDraw($('tmap').firstElementChild); const b = $('bigmap'); if (b) mapDraw(b, true); }
function mapView() {
  const a = HM.on ? MAPH : MAPT, w = 1040; sheet(`${head(HM.on ? '丘の地図' : '街の地図')}<canvas id="bigmap" width="${w}" height="${Math.round(w * a.h / a.w)}" role="img" aria-label="${HM.on ? '丘の地図' : '街の地図'}"></canvas><p class="how">${HM.on ? '' : walkFog() ? '歩いて見つけた場所が、ここにかきこまれます。押すと、そこまで走ります。' : '行きたい場所を押すと、そこまで走ります。'}赤い矢印が、あなたです。${NET.others.size ? '水色の丸は、ほかの夜守りです。' : ''}</p>`); mapDraw($('bigmap'), true); $('bigmap').onclick = mapTap;
}
function mapTap(e) { // 大きい地図を押したら、いちばん近い印まで走る
  if (HM.on || NG.on || S) return; const c = $('bigmap'), b = c.getBoundingClientRect(), a = MAPT, k = Math.min(b.width / a.w, b.height / a.h), x = a.x + (e.clientX - b.left - b.width / 2) / k, z = a.z + (e.clientY - b.top - b.height / 2) / k;
  const q = places().filter(q => seenP(q.k)).map(q => [Math.hypot(q.x - x, q.z - z), q]).sort((a, b) => a[0] - b[0])[0]; if (!q || q[0] * k > 34) return; const { n, gx, gz } = q[1]; ST.sit = ST.look = 0; if (!runTo(gx ?? q[1].x, gz ?? q[1].z)) return; sheet(''); beep(520, .07); say(`${n.replace(/へ$/, '')}へ、走っていく`);
}
$('tmap').onclick = () => { if (!S) mapView(); };

// ----- 設定画面。もとのボタンは #tools にかくしてあり、ここから押す -----
function confView() {
  const row = (k, n, sub, now) => `<button class="it" data-conf="${k}"><span>${n}<small>${sub}</small></span>${now ? `<b class="now">${now}</b>` : ''}</button>`, snd = row('snd', '音', '音楽と効果音を切りかえます', $('snd').textContent), glow3 = row('look', '灯のにじみ', 'にじむ光、夜の色、水の映りこみ。重い端末では自動で切れます', lookT());
  sheet(`${head('設定')}<div class="list one">${S ? row('cam', '視点', '見下ろす高さを変えます', ['ふつう', '低い', '高い'][D.cam] || 'ふつう') + glow3 + snd
    : row('chara', '着替え', '姿と服、名前を変えます') + row('book', '灯の本', '見つけた灯をながめます') + row('cam', '昼と夜', '街の明るさを選びます', ['時刻どおり', '昼', '夜'][D.sky] || '時刻どおり') + glow3 + snd + row('guide', '遊び方', '動かし方や、街のことを読みます')}</div>`);
}
$('conf').onclick = () => { if (!S?.over) confView(); };
$('sheet').addEventListener('click', e => { const k = e.target.closest('[data-conf]')?.dataset.conf; if (!k) return; const stay = k === 'cam' || k === 'snd' || k === 'look'; if (!stay) sheet(''); $(k).click(); if (stay) confView(); });
