// ルールの確認： node dev/duo/check.js （相棒役2人に何百回も遊ばせて、異常をさがし、難しさの目安を出す）
const fs = require('fs'), vm = require('vm'), D = __dirname; const Duo = vm.runInNewContext(fs.readFileSync(D + '/../game/core.js', 'utf8') + ';' + fs.readFileSync(D + '/rule.js', 'utf8') + ';Duo', { console, Math, Date }); // core.js と同じ場所で動かす
let win = 0, turns = 0, solo = 0, big = 0, slow = 0, revive = 0, bad = []; const N = 500, ask = (c, m) => { if (!c && !bad.includes(m)) bad.push(m); };
for (let n = 0; n < N; n++) {
  let G = Duo.make(2000, n % 2), now = 0, k = 0; G.gone = [0, 0];
  for (; k < 3000 && !G.over; k++) {
    now += 100 + Math.random() * 300; const i = Math.random() < .5 ? 0 : 1, a = Math.random() < .1 ? { a: 'move', d: Math.random() * 8 | 0 } : Duo.bot(G, i), was = G.ln, tn = G.tn; if (Math.random() < .8) { const ok = Duo.choose(G, i, a, now); if (ok && !was) solo++; } if (Duo.tick(G, now)) slow++;
    if (n % 5 === 0 && Math.random() < .01) Duo.gone(G, 1, !G.gone[1]);
    ask(G.p.every(p => Duo.f.t[p.y * 34 + p.x] > 0), '人が壁の中'); ask(G.gone.some(Boolean) || G.p[0].x !== G.p[1].x || G.p[0].y !== G.p[1].y, '2人が重なった'); ask(new Set(G.m.map(m => m.x + ',' + m.y)).size === G.m.length, '敵が重なった'); ask(!G.m.some(m => G.p.some((p, j) => !G.gone[j] && p.x === m.x && p.y === m.y)), '人と敵が重なった'); ask(G.tn - tn <= 1, '番がとんだ'); ask(G.p.every(p => !p.dn === p.hp > 0), '倒れ方'); ask(!G.over || !G.pd.some(Boolean), '終わったあとの動き');
    const s = JSON.stringify(G); big = Math.max(big, s.length); const c = Duo.clean(JSON.parse(s)); ask(c && JSON.stringify(c.p) === JSON.stringify(G.p) && JSON.stringify(c.m) === JSON.stringify(G.m), '送る形'); revive += (G.ev.at(-1)?.[1] || []).some(e => e[0] === 'lit') && G.ev.at(-1)[0] === G.v ? 1 : 0;
  }
  ask(G.over, '終わらない'); if (G.over === 'win') win++; turns += G.tn;
}
{ // 決まりごと
  const G = Duo.make(2000, 1); G.m = [{ id: 1, k: 'moss', x: 16, y: 7, nap: 0, hp: 30, mhp: 30, al: 9 }]; Object.assign(G.p[0], { x: 15, y: 11 }); Object.assign(G.p[1], { x: 17, y: 11 }); Duo.relink(G); ask(G.ln, '同じ部屋で時間が重ならない');
  Duo.choose(G, 0, { a: 'move', d: 2 }, 0); ask(G.tn === 0 && G.p[0].x === 16, 'すぐ動かない'); ask(!Duo.choose(G, 0, { a: 'move', d: 2 }, 0) && G.p[0].x === 16, '1つの番に2回動いた'); ask(!Duo.tick(G, 1900), '早すぎる時間切れ'); Duo.choose(G, 1, { a: 'move', d: 6 }, 1950); ask(G.tn === 1 && G.p[0].x === 16 && G.p[1].x === 17, '同じ場所は先に動いた人');
  { const Q = Duo.make(2000, 0); Q.m = [{ id: 1, k: 'moss', x: 21, y: 16, nap: 1, hp: 30, mhp: 30, al: 0 }]; Object.assign(Q.p[0], { x: 9, y: 11 }); Object.assign(Q.p[1], { x: 10, y: 11 }); Duo.choose(Q, 0, { a: 'move', d: 2 }, 0); ask(Q.p[0].x === 10 && Q.p[1].x === 9, '通路のすれちがい'); Object.assign(Q.p[0], { x: 13, y: 11 }); Object.assign(Q.p[1], { x: 20, y: 11 }); Object.assign(Q.m[0], { x: 14, y: 11, nap: 0, al: 9 }); Duo.relink(Q); ask(!Q.ln, '別の敵なのに待つ'); Q.p[1].x = 16; Duo.relink(Q); ask(Q.ln, '同じ敵なのに待たない'); } Duo.choose(G, 0, { a: 'wait' }, 0); ask(!Duo.tick(G, 2100) && Duo.tick(G, 2300) && G.cnt[1] === 1, '時間切れ');
  Duo.choose(G, 0, { a: 'wait' }, 0); Duo.gone(G, 1, 1); ask(Duo.tick(G, 1) || !G.pd[0], '相手がいなくなると止まる'); G.p[1].dn = 1; ask(Duo.clean({ ...G, m: [{ ...G.m[0], k: '__proto__' }] }) === null && Duo.clean(null) === null, 'こわれた様子を通した');
}
console.log(`${N}回：勝ち ${win / N * 100 | 0}%　2人の番 平均${(turns / N).toFixed(1)}　1人の歩数 ${(solo / N).toFixed(0)}　時間切れ ${(slow / N).toFixed(1)}　助け起こし ${(revive / N).toFixed(2)}　送る大きさ 最大${big}文字`); console.log(bad.length ? 'NG ' + bad.join('、') : '異常なし'); process.exit(bad.length ? 1 : 0);
