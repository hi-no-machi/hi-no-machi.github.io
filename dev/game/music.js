// ===== 音楽：録音した曲ではなく、その場で演奏する。場所と時刻で曲が変わり、同じ旋律が姿を変えて出てくる =====
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const score = s => s.trim().split('|').map(b => { let t = 0; return b.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'), r = [t, +d, n === 'r' ? 0 : midi(n)]; t += +d; return r; }).filter(r => r[2]); }); // 「音名:拍数」を小節ごとに
const CHD = { '': [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], '7': [0, 4, 7, 10], M9: [0, 4, 11, 14] }, chords = s => s.trim().split(/\s+/).map(x => { const m = /^([A-G][#b]?)(.*)$/.exec(x), r = midi(m[1] + '3'); return { r: r > 55 ? r - 12 : r, n: CHD[m[2]] }; });
// 街の旋律（灯の歌）
const A1 = 'E5:1.5 G5:.5 A5:1 G5:1 | E5:1 C5:1 E5:2 | F5:1.5 E5:.5 D5:1 C5:1 | D5:3 r:1', A2 = 'E5:1.5 G5:.5 A5:1 G5:1 | C6:1 B5:.5 A5:.5 E5:2 | F5:1 A5:1 G5:1 F5:1 | E5:1 D5:1 C5:2';
const TOWNM = score(`${A1} | ${A2} | A5:1.5 C6:.5 A5:1 F5:1 | G5:1.5 B5:.5 G5:1 D5:1 | G5:1 E5:1 B4:2 | C5:1 E5:1 A5:2 | A5:1 G5:.5 F5:.5 C5:2 | B4:1 D5:1 G5:2 | F5:1.5 E5:.5 D5:1 F5:1 | G5:2 D5:1 r:1 | ${A1} | ${A2}`), TOWNC = chords('C Am F G C Am Dm7 C F G Em Am F G Dm7 G C Am F G C Am Dm7 C');
const HILLM = score('D5:1 G5:1 A5:1 | A5:2 F#5:1 | G5:1 E5:1 B4:1 | E5:3 | D5:1 G5:1 B5:1 | C6:2 G5:1 | A5:1 B5:1 C6:1 | A5:3 | C6:1.5 B5:.5 G5:1 | B5:2 D5:1 | C6:1 A5:1 E5:1 | G5:3 | E5:1 G5:1 C6:1 | D6:1 A5:1 F#5:1 | G5:3 | r:3'), HILLC = chords('G D Em C G C Am D C G Am Em C D G G');
// 洞窟の曲（chip）：初期の家庭用ゲーム機のような、素朴な音だけで鳴らす。四角い波（旋律と、こまかい分散和音）、三角の波（低音）、ざらざらの音（太鼓）
// d:旋律の波の細さ a:分散和音の並び（小節を等分） ao:その高さ l:低音 [拍, 和音の根もとからの半音, 長さ] n:太鼓（k どん s たん h ち）e:旋律が遅れて返る拍 wet:洞窟の響き
const SONGS = { // t:1分の拍数 b:1小節の拍数 up:移調 lead:旋律の楽器 s:伴奏の形
  day: { t: 96, b: 4, m: TOWNM, c: TOWNC, lead: 'flute', s: 'walk', v: .9 }, dusk: { t: 78, b: 4, m: TOWNM, c: TOWNC, up: -2, lead: 'pluck', s: 'roll', v: 1.45 }, night: { t: 62, b: 4, m: TOWNM, c: TOWNC, up: -4, lead: 'box', s: 'air', v: 1.3 },
  hill: { t: 112, b: 3, m: HILLM, c: HILLC, lead: 'flute', s: 'waltz', v: .85 }, hilln: { t: 88, b: 3, m: HILLM, c: HILLC, up: -3, lead: 'box', s: 'waltz', v: .75 },
  moss: { chip: 1, m: score('G5:.5 r:.5 D5:.5 G5:.5 B5:1 A5:1 | F5:.5 r:.5 C5:.5 F5:.5 A5:2 | E5:.5 G5:.5 C6:1 B5:.5 G5:.5 E5:1 | D5:1 F#5:1 A5:2 | G5:.5 r:.5 D5:.5 G5:.5 B5:1 A5:1 | F5:.5 r:.5 C5:.5 F5:.5 A5:2 | E5:.5 G5:.5 C6:1 B5:.5 G5:.5 E5:1 | D5:.5 G5:.5 B5:.5 A5:.5 G5:2 | E5:1 B5:1 A5:.5 G5:.5 E5:1 | C5:1 G5:1 E5:2 | A5:1 C6:1 B5:.5 A5:.5 E5:1 | D5:.5 E5:.5 F#5:.5 A5:.5 D6:2 | G5:.5 r:.5 D5:.5 G5:.5 B5:1 A5:1 | F5:.5 r:.5 C5:.5 F5:.5 A5:2 | E5:.5 G5:.5 C6:1 B5:.5 G5:.5 E5:1 | D5:.5 G5:.5 B5:.5 A5:.5 G5:2'), c: chords('G F C D G F C G Em C Am D G F C G'), t: 132, b: 4, d: .25, a: [1, 2, 3, 2, 1, 2, 3, 2], l: [[0, 0, .9], [1.5, 0, .4], [2, 7, .9], [3, 12, .4], [3.5, 7, .4]], n: 'k.h.s.h.k.hhs.h.', v: 1.5 }, // 1〜2階
  drop: { chip: 1, m: score('B4:2 E5:1 G5:1 | E5:4 | D5:2 G5:1 B5:1 | A5:4 | G5:2 F#5:1 E5:1 | C5:4 | E5:1 G5:1 C6:2 | B5:2 D#5:2 | F#5:2 G5:1 D5:1 | B4:4 | C5:2 E5:1 A5:1 | G5:4 | A5:2 B5:1 C6:1 | B5:2 G5:2 | F#5:1 E5:1 C5:2 | D#5:2 F#5:2'), c: chords('Em C G D Em Am C B Bm Em Am Em Am Em C B'), t: 108, b: 4, d: .125, a: [0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1], ao: 12, l: [[0, 0, 1.8], [2, 7, 1.8]], n: '....h.......h.h.', v: 2.3 }, // 3〜4階
  dark: { chip: 1, m: score('A4:1.5 C5:.5 E5:2 | D5:.5 C5:.5 B4:1 C5:2 | F5:1.5 E5:.5 C5:2 | B4:1 D5:1 E5:2 | A4:1.5 C5:.5 E5:2 | D5:.5 C5:.5 B4:1 C5:2 | F5:1.5 E5:.5 C5:2 | B4:1 D5:1 E5:2 | A5:1 G5:.5 A5:.5 F5:2 | G5:1 F5:.5 G5:.5 E5:2 | D5:1 F5:1 A5:1 C6:1 | B5:2 G#5:2 | A4:1.5 C5:.5 E5:2 | D5:.5 C5:.5 B4:1 C5:2 | F5:1.5 E5:.5 C5:2 | B4:.5 C5:.5 B4:1 A4:2'), c: chords('Am Am F E Am Am F E F C Dm E Am Am F Am'), t: 104, b: 4, d: .5, a: [0, 2, 1, 2, 0, 2, 1, 2], l: [[0, 0, .4], [.5, 0, .4], [1.5, 0, .4], [2, 0, .4], [3, -2, .4], [3.5, -1, .4]], n: 'k.......s.....h.', v: 1.3 }, // 5〜7階
  lake: { chip: 1, m: score('E5:2 A5:1 | G5:2 E5:1 | D5:2 F5:1 | E5:3 | C5:2 F5:1 | E5:1 D5:1 C5:1 | B4:2 D5:1 | E5:3 | E5:2 A5:1 | C6:2 B5:1 | A5:2 F5:1 | G5:3 | A5:1 G5:1 F5:1 | E5:2 C5:1 | D5:2 B4:1 | A4:3'), c: chords('Am C Dm Am F C G Em Am Am F C F Am E7 Am'), t: 138, b: 3, d: .5, a: [0, 1, 2, 3, 2, 1], ao: 12, l: [[0, 0, 1.9], [2, 7, .8]], n: 'k...h.h.h...', e: 1, v: 1.5 }, // 8〜11階
  fire: { chip: 1, m: score('D5:1.5 E5:.5 F5:1 D5:1 | A4:3 r:1 | D5:1.5 E5:.5 F5:1 A5:1 | G5:3 r:1 | Bb5:1.5 A5:.5 G5:1 F5:1 | E5:1 F5:1 D5:2 | G5:1 F5:.5 E5:.5 C5:2 | D5:3 r:1 | F5:2 A5:2 | C6:1 Bb5:1 A5:2 | G5:2 Bb5:2 | A5:3 r:1 | Bb5:1 A5:.5 G5:.5 F5:1 D5:1 | C5:1 E5:1 G5:2 | E5:1 C#5:1 E5:1 G5:1 | D5:3 r:1'), c: chords('Dm Dm Dm C Bb Dm C Dm F F Gm A Bb C A7 Dm'), t: 126, b: 4, d: .25, a: [0, 0, 2, 0, 1, 0, 2, 1], l: [[0, 0, .4], [.5, 0, .4], [1, 12, .4], [1.5, 0, .4], [2, 0, .4], [2.5, 0, .4], [3, 12, .4], [3.5, 7, .4]], n: 'k..kh.k.s..kh.hh', v: 1.6 }, // 12〜15階
  street: { chip: 1, m: score('Eb5:1.5 G5:.5 Ab5:1 G5:1 | Eb5:1 C5:1 Eb5:2 | F5:1.5 Eb5:.5 D5:1 C5:1 | D5:4 | Eb5:1.5 G5:.5 Ab5:1 G5:1 | C6:1 Bb5:.5 Ab5:.5 Eb5:2 | F5:1 Ab5:1 G5:1 F5:1 | Eb5:1 D5:1 C5:2 | Ab5:1.5 C6:.5 Ab5:1 F5:1 | G5:1.5 Bb5:.5 G5:1 Eb5:1 | F5:1 D5:1 Bb4:2 | C5:1 Eb5:1 G5:2 | Ab5:1 G5:.5 F5:.5 C5:2 | Eb5:1 D5:1 C5:2 | D5:1.5 C5:.5 B4:1 D5:1 | G5:4'), c: chords('Cm Cm Fm G Cm Ab Fm Cm Fm Eb Bb Cm Fm Cm G G7'), t: 84, b: 4, up: -3, d: .5, l: [[0, 0, 2.8], [3, 7, .9]], n: 'k.......h.......', e: .75, wet: .5, v: 1.2 }, // 16〜19階。灯の歌が、暗くなって遅れて返ってくる
  lamp: { chip: 1, m: TOWNM, c: TOWNC, t: 92, b: 4, up: -4, d: .25, a: [0, 1, 2, 3, 2, 1, 2, 1], l: [[0, 0, 1.8], [2, 7, 1.8]], n: 'k...h...s...h...', v: 1.9 }, // いちばん下の20階。灯の歌
  shroom: { chip: 1, m: score('G5:1 B5:.5 G5:.5 D5:1 | F5:1 A5:.5 F5:.5 C5:1 | Eb5:1 G5:1 Bb5:1 | A5:2 F#5:1 | G5:1 B5:.5 G5:.5 D6:1 | C6:1 A5:1 F5:1 | Eb5:1 D5:1 C5:1 | D5:2 r:1 | B5:1 r:.5 B5:.5 A5:1 | G5:1 E5:1 r:1 | A5:1 r:.5 A5:.5 G5:1 | F5:1 D5:1 r:1 | G5:1 F#5:1 F5:1 | E5:1 Eb5:1 D5:1 | C5:1 D5:1 F#5:1 | G5:2 r:1'), c: chords('G F Eb D G F Cm D G Em F Dm G C D G'), t: 156, b: 3, d: .25, a: [null, null, 1, 2, 1, 3], l: [[0, 0, .7], [2.5, 7, .3]], n: 'k...h...s.h.', v: 1.5 }, // きのこの森
  ice: { chip: 1, m: score('F#5:2 E5:1 D5:1 | A5:4 | B5:1.5 A5:.5 F#5:2 | E5:4 | G5:2 F#5:1 E5:1 | D5:2 B4:2 | E5:1 F#5:1 G5:2 | F#5:4 | D6:2 C#6:1 A5:1 | B5:4 | A5:1.5 G5:.5 D5:2 | F#5:4 | G5:1 A5:1 B5:2 | A5:1 F#5:1 D5:2 | E5:2 C#5:2 | D5:4'), c: chords('D A Bm Em7 G Bm Em7 D D G G D G D A D'), t: 84, b: 4, up: -2, d: .125, a: [4, 3, 2, 3, 5, 3, 2, 3], ao: 12, l: [[0, 0, 3.6]], n: '......h.......h.', e: .5, wet: .4, v: 3 }, // 氷の洞
  gear: { chip: 1, m: score('A4:.5 C5:.5 E5:.5 C5:.5 A5:1 E5:1 | G4:.5 B4:.5 D5:.5 B4:.5 G5:1 D5:1 | F5:.5 E5:.5 D5:.5 C5:.5 D5:1 A4:1 | E5:1 G#4:1 B4:2 | A4:.5 C5:.5 E5:.5 C5:.5 A5:1 C6:1 | B5:.5 A5:.5 G5:.5 F5:.5 G5:1 D5:1 | F5:1 E5:.5 D5:.5 C5:1 D5:1 | A4:2 r:2 | C5:1 G5:.5 E5:.5 C6:1 G5:1 | B5:1 G5:.5 D5:.5 B4:2 | A5:1 F5:.5 C5:.5 F5:1 A5:1 | G5:1 E5:1 C5:2 | D5:.5 F5:.5 A5:.5 F5:.5 D6:1 A5:1 | C6:.5 B5:.5 A5:.5 E5:.5 C5:2 | B4:.5 D5:.5 E5:.5 G#5:.5 B5:1 E5:1 | A5:2 r:2'), c: chords('Am G Dm E Am G Dm Am C G F C Dm Am E Am'), t: 138, b: 4, d: .5, a: [null, 1, null, 2, null, 1, null, 3], l: [[0, 0, .3], [1, 7, .3], [2, 0, .3], [3, 7, .3]], n: 'h.hhs.h.h.hhs.hh', v: 1.3 }, // からくりの街
  star: { chip: 1, m: score('r:1 C5:1 G5:2 | B5:3 A5:1 | r:1 E5:1 A5:2 | G5:4 | r:1 D5:1 A5:2 | C6:3 B5:1 | G5:2 E5:2 | D5:4 | r:1 C5:1 G5:2 | E6:3 D6:1 | B5:2 G5:2 | A5:4 | F5:1 G5:1 A5:2 | C6:2 G5:2 | B5:1 A5:1 E5:2 | G5:4'), c: chords('FM7 CM7 Am7 CM7 Dm7 FM7 CM7 G FM7 CM7 Em7 Am7 FM7 CM7 Am7 CM7'), t: 88, b: 4, d: .25, a: [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1], ao: 12, l: [[0, 0, 3.8]], n: '........h.......', e: .75, wet: .4, v: 2.3 }, // 星の見える底
  dawn: { chip: 1, m: TOWNM, c: TOWNC, t: 120, b: 4, d: .25, a: [1, 2, 3, 2, 1, 2, 3, 2], l: [[0, 0, .9], [1.5, 0, .4], [2, 7, .9], [3, 12, .4], [3.5, 7, .4]], n: 'k.h.s.h.k.h.s.hh', v: 1.8 }, // 底なしの100階。灯の歌、朝
  cave2: { t: 72, b: 4, m: score('B4:2 E5:1 G5:1 | E5:4 | D5:2 G5:1 B5:1 | A5:4 | G5:2 F#5:1 E5:1 | C5:4 | E5:1 G5:1 C6:2 | B5:2 D#5:2'), c: chords('Em C G D Em Am C B'), lead: 'box', s: 'drip', v: 1.2 },
  cave3: { t: 58, b: 4, m: score('r:4 | E5:1.5 G5:.5 A5:2 | r:4 | G5:1 E5:1 C5:2 | r:4 | A5:1.5 C6:.5 A5:2 | r:4 | B5:4'), c: chords('FM9 CM7 Am7 FM7 Dm7 FM9 Am7 Em7'), lead: 'box', s: 'deep', v: .95 },
  long: { t: 126, b: 4, m: score('F5:1.5 A5:.5 Bb5:1 A5:1 | F5:1 D5:1 F5:2 | D5:1.5 F5:.5 Bb5:2 | G5:1 E5:1 C5:2 | F5:1.5 A5:.5 Bb5:1 A5:1 | D6:1 C6:.5 Bb5:.5 F5:2 | G5:1 Bb5:1 A5:1 G5:1 | A5:2 C#5:2'), c: chords('Dm Dm Bb C Dm Bb Gm A'), lead: 'horn', s: 'chase', v: .9 }
};
// 洞窟の曲は、景色の変わり目（view.js の ZN）と一緒に変わる。1〜2階、3〜4階、5〜7階、8〜11階、12〜15階、（いちばん下の20階）、底なしの洞窟の10階ごと、16〜19階、底なしの100階
const CAVEM = ['moss', 'drop', 'dark', 'lake', 'fire', 'lamp', 'moss', 'shroom', 'lake', 'drop', 'ice', 'fire', 'gear', 'street', 'star', 'dark', 'street', 'dawn'];
const MU = { ac: null, out: null, wet: null, bus: null, k: '', bar: {}, at: 0, ns: null };
function muSet(ac) { // 出口と、残響
  MU.ac = ac; const out = MU.out = ac.createGain(), lim = ac.createDynamicsCompressor(); out.gain.value = .55; lim.threshold.value = -14; lim.ratio.value = 5; out.connect(lim).connect(ac.destination);
  const n = ac.sampleRate * 2.2 | 0, ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let q = 0; for (let i = 0; i < n; i++) { q += ((Math.random() * 2 - 1) - q) * .35; d[i] = q * (1 - i / n) ** 3; } } const w = MU.wet = ac.createConvolver(); w.buffer = ir; w.connect(out);
  MU.ns = ac.createBuffer(1, ac.sampleRate * .2 | 0, ac.sampleRate); const d = MU.ns.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function muBus(v, wet = .5) { const a = MU.ac, g = a.createGain(), s = a.createGain(); g.gain.value = v; s.gain.value = wet; g.connect(MU.out); g.connect(s).connect(MU.wet); g.send = s; return g; }
const INS = { // 楽器 [波形と倍音, 立ち上がり, 減り方, 伸ばすか, 大きさ, こもり]
  flute: [[['sine', 1, 1], ['triangle', 2, .12]], .06, .25, 1, .12, 3200], box: [[['sine', 1, 1], ['sine', 3, .22], ['sine', 5.4, .06]], .004, 1.7, 0, .13, 7000], pluck: [[['triangle', 1, 1], ['sine', 2, .3]], .005, .65, 0, .15, 2400], horn: [[['sawtooth', 1, .5], ['triangle', 1, .7]], .04, .22, 1, .11, 1500],
  bass: [[['sine', 1, 1], ['triangle', 1, .45]], .012, .55, 0, .24, 700], pad: [[['triangle', 1, .6], ['sawtooth', 1.004, .16]], .9, 1.1, 1, .05, 900], str: [[['sawtooth', 1, .4], ['sawtooth', 1.006, .3]], .02, .12, 0, .085, 1300]
};
function voice(k, m, t, d, v = 1) {
  const [w, at, rel, hold, vol, cut] = INS[k], a = MU.ac, f = 440 * 2 ** ((m - 69) / 12), g = a.createGain(), l = a.createBiquadFilter(), end = t + (hold ? d + rel : Math.max(d * .4, .05) + rel); l.type = 'lowpass'; l.frequency.value = cut; const p = vol * v; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p, t + at);
  if (hold) { g.gain.setValueAtTime(p, Math.max(t + at, t + d * .8)); g.gain.linearRampToValueAtTime(.0001, end); } else g.gain.exponentialRampToValueAtTime(.0004, end); l.connect(g).connect(MU.bus);
  for (const [ty, r, q] of w) { const o = a.createOscillator(), h = a.createGain(); o.type = ty; o.frequency.value = f * r; h.gain.value = q; if (k === 'flute') { o.detune.setValueAtTime(-18, t); o.detune.linearRampToValueAtTime(0, t + .09); for (let s = .35; s < d; s += .09) o.detune.linearRampToValueAtTime(Math.sin(s * 34) * 7, t + s); } o.connect(h).connect(l); o.start(t); o.stop(end + .02); }
}
function noise(t, len, vol, hz) { const a = MU.ac, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = MU.ns; f.type = 'highpass'; f.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); s.connect(f).connect(g).connect(MU.bus); s.start(t); s.stop(t + len); }
function drum(t, v, f0 = 110) { const a = MU.ac, o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + .28); o.connect(g).connect(MU.bus); o.start(t); o.stop(t + .3); }

// ----- 洞窟の曲の音 -----
const CW = {}; // 波の形。四角い波は細さごと、三角の波は32段の階段
function chipWave(d) {
  if (CW.ac !== MU.ac) { for (const k in CW) delete CW[k]; CW.ac = MU.ac; } if (CW[d]) return CW[d]; const N = 48, re = new Float32Array(N), im = new Float32Array(N);
  if (d) for (let n = 1; n < N; n++) { re[n] = Math.sin(2 * Math.PI * n * d) * 2 / (n * Math.PI); im[n] = (1 - Math.cos(2 * Math.PI * n * d)) * 2 / (n * Math.PI); }
  else for (let n = 1; n < N; n++) for (let j = 0; j < 128; j++) { const q = j >> 2, y = (q < 16 ? q : 31 - q) / 7.5 - 1, w = 2 * Math.PI * n * (j + .5) / 128; re[n] += y * Math.cos(w) / 64; im[n] += y * Math.sin(w) / 64; }
  return CW[d] = MU.ac.createPeriodicWave(re, im);
}
let CNEW = 1; // 今風の飾り（ふくらむ低音、やわらかい和音、左右の広がり、太鼓の強弱）。0 にすると、素朴な音だけの版に戻る
function chipSide(x) { // 左右に振った出口。曲ごとに1つずつ作って使い回す
  const g = MU.bus; if (!CNEW || !x || !MU.ac.createStereoPanner) return g; const k = x < 0 ? 'sl' : 'sr'; if (!g[k]) { g[k] = MU.ac.createStereoPanner(); g[k].pan.value = x; g[k].connect(g); } return g[k];
}
function chipWarm(Q, ch, r, t, bt) { // 素朴な音の下に、うすく敷く
  const a = MU.ac, bar = Q.b * bt, end = t + bar + .25, k = bar / Q.n.length, kicks = [...Q.n].map((c, j) => c === 'k' ? t + j * k : 0).filter(Boolean);
  const f = a.createBiquadFilter(), g = a.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(650, t); f.frequency.linearRampToValueAtTime(1300, t + bar * .5); f.frequency.linearRampToValueAtTime(650, end); g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .22); g.gain.setValueAtTime(1, t + bar); g.gain.linearRampToValueAtTime(0, end); f.connect(g);
  const duck = a.createGain(); for (const q of kicks) { duck.gain.setValueAtTime(.55, q); duck.gain.linearRampToValueAtTime(1, q + Math.min(.24, k * 2)); } g.connect(duck).connect(MU.bus); // どん、と鳴るたびに、和音が少し引く
  ch.slice(0, 3).forEach((m, j) => { const o = a.createOscillator(), h = a.createGain(), p = a.createStereoPanner?.(); o.type = 'sawtooth'; o.frequency.value = 440 * 2 ** ((m + (m < 52 ? 12 : 0) - 69) / 12); o.detune.value = [-6, 5, 0][j]; h.gain.value = .02; o.connect(h); if (p) { p.pan.value = [-.6, .6, 0][j]; h.connect(p).connect(f); } else h.connect(f); o.start(t); o.stop(end + .02); });
  for (const [b, x, l] of Q.l) { const o = a.createOscillator(), h = a.createGain(), at = t + b * bt, m = r + x + (r < 36 ? 12 : 0), L = l * bt; o.frequency.value = 440 * 2 ** ((m - 69) / 12); h.gain.value = 0; h.gain.setValueAtTime(0, at); h.gain.linearRampToValueAtTime(.11, at + .012); h.gain.setTargetAtTime(.06, at + .02, .12); h.gain.setTargetAtTime(0, at + L, .05); o.connect(h).connect(MU.bus); o.start(at); o.stop(at + L + .3); }
  for (const q of kicks) { const o = a.createOscillator(), h = a.createGain(); o.frequency.setValueAtTime(120, q); o.frequency.exponentialRampToValueAtTime(46, q + .09); h.gain.value = 0; h.gain.setValueAtTime(.16, q); h.gain.setTargetAtTime(0, q + .03, .05); o.connect(h).connect(MU.bus); o.start(q); o.stop(q + .3); }
}
function chip(d, m, t, len, v, soft = 0, x = 0) { // 音の大きさは、なめらかにせず、段で下げる。d が 0 なら三角の波で、大きさは変わらない
  const a = MU.ac, o = a.createOscillator(), g = a.createGain(), f = 440 * 2 ** ((m - 69) / 12); g.gain.value = 0; o.setPeriodicWave(chipWave(d)); o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .003);
  if (d) { const st = soft ? [.7, .45, .25] : [.8, .65, .55, .45]; st.forEach((q, i) => { const at = t + (soft ? .035 : .07) * (i + 1); if (at < t + len - .01) g.gain.setValueAtTime(v * q, at); }); if (len > .4) for (let s = .25, i = 0; s < len; s += .045, i++) o.frequency.setValueAtTime(f * [1, 1.006, 1, .994][i % 4], t + s); } // 長い音は、少しふるわせる
  g.gain.setTargetAtTime(0, t + len, .006); o.connect(g).connect(chipSide(x)); o.start(t); o.stop(t + len + .05);
}
function chipHit(c, t, v = 1) {
  const a = MU.ac; if (c === 'k') { const o = a.createOscillator(), g = a.createGain(); g.gain.value = 0; o.setPeriodicWave(chipWave(0)); [190, 130, 90, 62, 48].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * .016)); g.gain.setValueAtTime(.2 * v, t); g.gain.setValueAtTime(.1 * v, t + .06); g.gain.setTargetAtTime(0, t + .09, .006); o.connect(g).connect(MU.bus); o.start(t); o.stop(t + .14); }
  if (MU.cac !== a) { MU.cac = a; const b = MU.cn = a.createBuffer(1, a.sampleRate * .5 | 0, a.sampleRate), d = b.getChannelData(0), w = a.sampleRate / 11025; let q = 1, at = 0; for (let i = 0; i < d.length; i++) { if (i >= at) { at += w; q = Math.random() < .5 ? -1 : 1; } d[i] = q; } } // あらい雑音
  const s = a.createBufferSource(), g = a.createGain(), [rate, len, vol] = { k: [.5, .03, .035], s: [.9, .11, .05], h: [1.9, .03, .022] }[c]; g.gain.value = 0; s.buffer = MU.cn; s.playbackRate.value = rate; [1, .6, .35, .15].forEach((q, i) => g.gain.setValueAtTime(vol * v * q, t + len * i / 4)); g.gain.setValueAtTime(0, t + len); s.connect(g).connect(MU.bus); s.start(t, Math.random() * .2); s.stop(t + len + .01);
}
function chipBar(Q, n, t, mood) {
  const L = Q.m.length, i = n % L, turn = Math.floor(n / L), up = Q.up || 0, bt = 60 / Q.t, C = Q.c[i], ch = C.n.map(x => C.r + x + up), r = C.r + up - (C.r + up > 47 ? 12 : 0), tone = j => ch[j % ch.length] + 12 * Math.floor(j / ch.length), d = turn % 2 ? (Q.d === .5 ? .25 : .5) : Q.d; // くり返すたびに、旋律の音色が入れかわる
  for (const [b, l, m] of Q.m[i]) { chip(d, m + up, t + b * bt, l * bt * .88, .085); if (Q.e) chip(.125, m + up, t + (b + Q.e) * bt, l * bt * .6, .026, 1, .5); }
  (Q.a || []).forEach((j, q, a) => { if (j != null) { const w = Q.b * bt / a.length; chip(.125, tone(j) + (Q.ao || 0), t + q * w, w * .8, q % 4 ? .03 : .038, 1, q % 2 ? .5 : -.5); } });
  for (const [b, x, l] of Q.l) chip(0, r + x + (r < 36 ? 12 : 0), t + b * bt, l * bt, .13);
  const k = Q.b * bt / Q.n.length; [...Q.n].forEach((c, j) => { if (c !== '.') chipHit(c, t + j * k, CNEW && c === 'h' ? [1, .6, .8, .5][j % 4] : 1); }); if (CNEW) chipWarm(Q, ch, r, t, bt); if (i % 8 === 7) for (let j = 0; j < 4; j++) chipHit('s', t + (Q.b - 1 + j * .25) * bt, .4 + j * .15); // 8小節の終わりに、たたたた
  if (mood) for (let b = 0; b < Q.b; b += .5) { chipHit(b % 1 ? 'h' : 'k', t + b * bt); chip(.25, r + 24, t + b * bt, bt * .2, .03, 1); } // 宝を取ったあとの、急ぎ足
  return Q.b * bt;
}

function playBar(k, n, t, mood = 0) { // k番の曲の、n小節目をt秒から演奏する。mood：緊張の強さ0〜3
  const Q = SONGS[k]; if (Q.chip) return chipBar(Q, n, t, mood); const L = Q.m.length, i = n % L, turn = Math.floor(n / L), up = Q.up || 0, bt = 60 / Q.t, C = Q.c[i], ch = C.n.map(x => C.r + x + up), r = C.r + up - (C.r + up > 47 ? 12 : 0), at = b => t + b * bt + Math.random() * .008, hum = () => .86 + Math.random() * .24, tone = j => ch[j % ch.length] + 12 * Math.floor(j / ch.length);
  const s = Q.s, rest = s !== 'chase' && turn % 3 === 2 && i < L / 2; // 3回に1度、前半は旋律をオルゴールで静かに鳴らす。まるごと休むと、スマホの小さなスピーカーでは曲が止まって聞こえる
  if (!(s === 'chase' && mood < 1)) { const o = rest ? 'box' : turn % 2 && s !== 'chase' ? ({ flute: 'pluck', pluck: 'flute', box: 'box' })[Q.lead] || Q.lead : Q.lead, oct = Q.lead === 'box' && s !== 'drip' ? 12 : 0; for (const [b, d, m] of Q.m[i]) voice(o, m + up + oct, at(b), d * bt * .94, (rest ? .5 : 1) * hum()); }
  if (s === 'walk') { voice('bass', r, at(0), bt); voice('bass', r + 7, at(2), bt, .8); [1, 1.5, 3, 3.5].forEach((b, j) => { voice('pluck', tone(j % 3 + 1), at(b), bt * .5, .42 * hum()); voice('pluck', tone(j % 3), at(b), bt * .5, .34 * hum()); }); for (let b = 0; b < 4; b += .5) noise(at(b), .045, b % 1 ? .022 : .012, 6500); if (i % 8 === 7) voice('box', tone(4) + 12, at(3), bt, .4); }
  if (s === 'roll') { voice('bass', r, at(0), bt * 2, .8); ch.forEach(m => voice('pad', m, t, bt * 3.6, .7)); [0, 1, 2, 3, 2, 1].forEach((j, q) => voice('pluck', tone(j), at(.5 + q * .5), bt, .3 * hum())); }
  if (s === 'air') { voice('bass', r, at(0), bt * 3, .6); ch.forEach(m => voice('pad', m, t, bt * 3.8, .9)); [2, 4, 3].forEach((j, q) => voice('box', tone(j), at(1 + q), bt, .26 * hum())); }
  if (s === 'waltz') { voice('bass', r, at(0), bt, .9); for (const b of [1, 2]) { voice('pluck', tone(1), at(b), bt * .5, .38 * hum()); voice('pluck', tone(2), at(b), bt * .5, .34 * hum()); } if (i % 2) voice('pad', tone(0) + 12, t, bt * 2.7, .7); }
  if (s === 'drip') { ch.forEach(m => voice('pad', m, t, bt * 3.9, 1)); voice('bass', r, at(0), bt * 3, .6); for (let j = 0; j < 3; j++) { const b = Math.floor(Math.random() * 8) / 2, m = tone(3 + (Math.random() * 4 | 0)) + 12; voice('box', m, at(b), bt, .22); voice('box', m, at(b + .75), bt, .1); } }
  if (s === 'deep') { ch.forEach(m => voice('pad', m, t, bt * 4, 1.15)); voice('bass', r - (r > 40 ? 12 : 0), at(0), bt * 4, .8); for (let j = 0; j < 4; j++) if (Math.random() < .75) voice('box', tone(2 + (Math.random() * 5 | 0)) + 12, at(j + (Math.random() < .5 ? .5 : 0)), bt, .16 * hum()); }
  if (s === 'chase') { for (let b = 0; b < 4; b += .5) voice('str', r + (b === 1.5 || b === 3 ? 12 : b === 3.5 ? 7 : 0) + 12, at(b), bt * .3, (b % 2 ? .75 : 1.05)); voice('bass', r, at(0), bt * 2); ch.forEach(m => voice('pad', m, t, bt * 3.8, .75)); drum(at(0), .26); drum(at(2.5), .16); if (mood >= 1) { drum(at(1), .13, 190); drum(at(3), .15, 190); for (let b = .5; b < 4; b++) noise(at(b), .04, .026, 7000); } if (mood >= 2) { for (let j = 0; j < 8; j++) voice('pluck', tone([0, 1, 2, 3, 4, 3, 2, 1][j]) + 12, at(j * .5), bt * .3, .32); if (i % 4 === 3) for (let j = 0; j < 4; j++) drum(at(3 + j * .25), .1 + j * .03, 160); } }
  else if (mood) { for (let b = 0; b < 4; b++) drum(at(b), b ? .1 : .18); for (let b = 0; b < 4; b += .5) voice('str', r + 12, at(b), bt * .3, .5); } // 宝を取ったあとの、急ぎ足
  return Q.b * bt;
}
function scene() { // 今、流れる曲
  if (OP.on) return OP.list[OP.beat]?.m || 'night'; if (MK.on) return MU.k || 'day'; if (nestOn()) return 'nest'; if (S) return S.over ? '' : inHouseF() ? 'long' : CAVEM[ZN(S.depth)]; if (NG.on) return Date.now() - NG.t0 > NLEN * 1e3 ? '' : 'long'; if (WR.rec) return WR.rec; const h = HOUR(), n = h >= 19 || h < 5; if (HM.on) return n ? 'hilln' : 'hill'; return n ? 'night' : h >= 16 ? 'dusk' : 'day';
}
const inHouseF = () => { const f = S && !S.over && F(); return !!f?.house?.on && f.mobs.some(m => m.hs && !m.nap); };
const moodNow = () => nestOn() ? 0 : S && inHouseF() ? 1 : NG.on ? Math.min(2, Math.max(0, NG.wave)) : S && S.treasure ? 1 : 0;
const AHEAD = 2.5; // 何秒先まで音を予約しておくか。短いと、画面が重くなって次の予約が遅れたときに途切れる
let wakeAt = 0;
function wakeAC() { if (!AC || !D.snd || document.hidden || AC.state === 'running' || AC.state === 'closed') return; try { AC.resume().catch(() => {}); } catch (e) {} } // 電話や、ほかのアプリの音で止められたあと、鳴らしなおす
function musicTick() {
  if (!AC || document.hidden) return; if (!MU.ac) { if (!D.snd || D.nomu) return; muSet(AC); } const now = AC.currentTime, k = D.snd && !D.nomu ? scene() : '';
  if (k !== MU.k) { const o = MU.bus, mix = S && CAVEM.includes(k) && CAVEM.includes(MU.k); if (o) { // mix：階を下りたときは、前の曲の残りと次の曲の始まりを、少し重ねる
      o.gain.cancelScheduledValues(now); o.gain.setValueAtTime(o.gain.value, now); o.gain.linearRampToValueAtTime(0, now + (k === 'nest' ? .15 : mix ? 1.3 : 1.1)); setTimeout(() => { o.disconnect(); o.send.disconnect(); }, 3500); } MU.bus = null; MU.k = k; MU.at = now + (k === 'nest' ? 1 : mix ? .4 : o ? .7 : .15); if (k) { MU.bus = muBus(SONGS[k].v, SONGS[k].wet ?? (SONGS[k].chip ? .2 : .5)); if (k === 'long' || k === 'nest') MU.bar[k] = 0; else MU.bar[k] = Math.ceil((MU.bar[k] || 0) / 8) * 8; } } // 同じ場所へ戻ったら、曲の区切りから続ける
  if (AC.state !== 'running') { if (Date.now() - wakeAt > 1000) { wakeAt = Date.now(); wakeAC(); } return; } if (!k) return; if (MU.at < now) MU.at = now + .06; while (MU.at < now + AHEAD) { MU.at += playBar(k, MU.bar[k], MU.at, moodNow()); MU.bar[k]++; }
}
setInterval(musicTick, 120);
for (const e of ['touchend', 'click']) addEventListener(e, wakeAC, true); // iPhoneは、指を離したときでないと音を始められないことがある
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) AC.suspend(); else AC.resume().catch(() => {}); });
{ // 音のボタン：全部 → 音楽だけ消す → 全部消す
  const b = $('snd'), show = () => b.textContent = !D.snd ? '音 切' : D.nomu ? '曲 切' : '音 入'; b.onclick = () => { if (!D.snd) { D.snd = true; D.nomu = false; } else if (!D.nomu) D.nomu = true; else D.snd = false; show(); save(); musicTick(); say(!D.snd ? '音を全部消した' : D.nomu ? '音楽を消した。効果音は鳴る' : '音楽と効果音を鳴らす'); }; show();
}
