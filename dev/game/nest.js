// ===== 古いものたちの、ねぐら：ごくたまにある、敵も道具も多い広い部屋（ルールは core.js の nest）。ここは、起きる演出と、専用の曲 =====
// 灯の歌を、短調にして、息を切らせて走らせた曲。時計のような刻みと、心臓の音
SONGS.nest = { t: 164, b: 4, m: score('E5:.75 G5:.25 A5:.5 G5:.5 E5:.5 C5:.5 E5:1 | F5:.75 E5:.25 D5:.5 C5:.5 D5:1 r:1 | E5:.75 G5:.25 A5:.5 G5:.5 C6:.5 B5:.5 A5:1 | G#5:.5 B5:.5 G#5:.5 E5:.5 F5:.5 E5:.5 D5:1 | A5:.5 r:.5 A5:.5 C6:.5 A5:.5 F5:.5 A5:1 | G#5:.5 r:.5 G#5:.5 B5:.5 G#5:.5 E5:.5 G#5:1 | F5:.5 E5:.5 D#5:.5 E5:.5 F5:.5 E5:.5 D#5:.5 E5:.5 | G#5:.5 A5:.5 B5:.5 C6:.5 B5:1 r:1'), c: chords('Am Dm Am E F E Dm E'), lead: 'pluck', s: 'panic', v: 1.15 };
function nestBar({ r, ch, at, bt, tone, i, turn, t }) {
  for (let b = 0; b < 4; b += .5) { voice('str', r + 12 + (b === 1.5 || b === 3.5 ? 1 : b === 2.5 ? 12 : 0), at(b), bt * .28, b % 1 ? .7 : 1); noise(at(b), .03, b % 1 ? .016 : .034, b % 2 ? 5200 : 7400); } // 半音のぶつかりと、カチカチ
  voice('bass', r, at(0), bt); voice('bass', r, at(1.5), bt * .5, .8); voice('bass', r + 7, at(2.5), bt, .8); for (const m of ch) { voice('horn', m + 12, at(0), bt * .3, .34); voice('horn', m + 12, at(2.5), bt * .3, .28); }
  drum(at(0), .28, 95); drum(at(.5), .2, 80); drum(at(2), .28, 95); drum(at(2.5), .2, 80); noise(at(1), .07, .05, 3000); noise(at(3), .07, .05, 3000); // 心臓の音
  if (turn % 2) for (let j = 0; j < 8; j++) voice('box', tone([0, 2, 1, 2, 3, 2, 1, 2][j]) + 24, at(j * .5), bt * .3, .2); if (i % 4 === 3) for (let j = 0; j < 4; j++) drum(at(3 + j * .25), .1 + j * .04, 150);
}
let nestAt = 0, nestF = null;
function nestOn() { // 起きている敵が、まだこちらを追っているあいだ。切れぎれにならないよう、3秒は続ける
  const f = S && !S.over && F(); if (!f || !f.house?.big || !f.house.on) { nestF = null; return false; }
  const n = Date.now(); if (f.mobs.some(m => m.hs && !m.nap && m.al > 0)) { nestAt = n; nestF = f.house.c + S.depth * 10; } return nestF === f.house.c + S.depth * 10 && n - nestAt < 3000;
}
async function nestWake() { // 灯が小さくなって、しんとする → 暗がりに、目が1組ずつ光る → いっせいに起きる
  sync(false); held = null; auto = null; pend = null; const d0 = S.depth, l = F().mobs.filter(m => m.hs && mobs.get(m.id)?.visible).sort((a, b) => Core.cheb(a, S.p) - Core.cheb(b, S.p)), eyes = [], L0 = [hemi, sun, lamp, ...spots].map(o => [o, o.intensity]), dim = k => L0.forEach(([o, v], i) => o.intensity = v * (i === 2 ? .25 + k * .75 : k));
  if (l.length) { const c = l.slice(0, 8), x = c.reduce((a, m) => a + m.x, 0) / c.length, y = c.reduce((a, m) => a + m.y, 0) / c.length; NV.at = new T.Vector3(hero.to.x + (x - hero.to.x) * .6, 0, hero.to.z + (y - hero.to.z) * .6); NV.k = 1.3; } glowT = -9;
  try {
    for (let i = 5; i >= 0; i--) { dim(.06 + i * .17); await wait(28); } beep(70, .5, 'sine', .12, 45); await wait(260);
    for (const [i, m] of l.entries()) { const g = mobs.get(m.id); if (!g) continue; const e = grp(), h = .42 * (g.big || 1); e.position.set(g.to.x, h + .25, g.to.z + .36); for (const k of [-1, 1]) add(e, 'ball', glow(0xffd23c), k * .12, 0, 0, .07, .095, .03); halo(e, 0xffb020, 0, 0, 0, 1); fx.add(e); eyes.push(e); beep(520 + i * 34, .07, 'triangle', .07, 500 + i * 34); await wait(Math.max(28, 75 - i * 5)); }
    await wait(300); if (S?.depth !== d0) return;
    [98, 104, 147, 156].forEach((h, i) => beep(h, .7, 'sawtooth', .075, h * .7, i * .012)); beep(55, .6, 'sawtooth', .16, 32); dim(1); if (!calm) { $('flash').animate([{ opacity: .5 }, { opacity: 0 }, { opacity: .28 }, { opacity: 0 }], 620); shake = .34; } if (coarse()) try { navigator.vibrate?.([40, 50, 90]); } catch (e) {}
    for (const m of l) { const g = mobs.get(m.id); if (!g) continue; if (!m.nap) { g.nap = false; g.flash = 1; g.lunge = 1; g.lx = g.lz = 0; pop(g.to.x, g.to.z, '！', '#ffcf4d'); } burst(g.to.x, g.to.z, 0xffd27a, 3); } await wait(430);
  } finally { eyes.forEach(e => fx.remove(e)); NV.at = null; NV.k = 1; glowT = 1; L0.forEach(([o, v]) => o.intensity = v); if (S) dress(); }
}
