// ===== 近くの人の動きだけをやり取りする（通信を減らす） =====
// 動きは2通りで送る。
//   大まか：room の p。街にいる全員に届く。予想から数メートルずれたときだけ送る
//   細かい：mv/{IDの頭}/{画面ごとの印}。近くの人だけが、その人の分を受け取る。ルールに mv がない街では使わず、p を細かく送る
// 「まっすぐ歩いている間は、受け取る側が続きを予想する」ので、曲がる、止まる、ずれる、のときだけ送ればよい
const NR = { key: null, now: null, at: 0, mv: null, p: null, sent: 0, stop: 0, tick: 0, by: 99 }; // by は、いちばん近い人までの距離。遠ければ、ずれが目立たないので粗くする
const NRIN = 18, NROUT = 23, NRSEE = 32, NRMAX = 30, NRCAP = 3500; // 受け取りはじめる距離、やめる距離、送る側が「近くに人がいる」と見る距離、細かく見る人数、予想を続ける長さ
const r1 = v => Math.round(v * 10) / 10 || 0, r2 = v => Math.round(v * 100) / 100 || 0;
const deepN = () => !HM.on ? 0 : RM ? RM.d : HM.deep != null ? HM.deep + 1 : 0, nrArea = () => `${HM.on ? HM.page + 1 : 0}/${deepN()}`; // 2つ目は、だれの地下か、だれの部屋か
const nrGuess = (q, now) => { const s = Math.min(now - q.t, NRCAP) / 1e3; return [q.x + q.vx * s, q.z + q.vz * s]; }; // 送った物から、相手が今どこだと思っているか

function nrLook(now) { // 自分の動きをはかる
  const p = me ? me.position : { x: 0, z: 0, y: 0 }, area = nrArea(), o = NR.now, s = o ? (now - o.t) / 1e3 : 0; let vx = 0, vz = 0;
  if (o && o.area === area) { if (s < .08) { vx = o.vx; vz = o.vz; } else if (s < 1) { vx = (p.x - o.x) / s; vz = (p.z - o.z) / s; if (o.vx || o.vz) { vx = vx * .6 + o.vx * .4; vz = vz * .6 + o.vz * .4; if (Math.hypot(p.x - o.x, p.z - o.z) < .02) vx = vz = 0; } } } const v = Math.hypot(vx, vz); if (v < .3 || v > 16) vx = vz = 0; // 速すぎるのは、歩いたのではなく移った
  const n = { x: p.x, z: p.z, y: p.y || 0, a: me?.ang || 0, d: +area.split('/')[1], h: +area.split('/')[0], area, vx, vz, t: now }; if (!o || o.area !== area || s >= .08) NR.now = n; if (vx || vz) NR.stop = 0; else NR.stop ||= now; return n;
}
function nrDue(q, n, fine, raw) { // 前に送った物 q のままで、まだ足りるか
  if (!q || q.area !== n.area) return true; const [x, z] = raw ? [q.x, q.z] : nrGuess(q, n.t), e = Math.hypot(n.x - x, n.z - z), go = !!(n.vx || n.vz), was = !!(q.vx || q.vz), c = NET.others.size;
  if (!fine) return e > 5 + Math.min(4, c / 10) || !go && n.t - NR.stop > 1500 && (was || e > .8 || Math.abs(n.y - q.y) > .5);
  if (go !== was || Math.abs(n.y - q.y) > .25) return true; if (!go) return e > .1 || Math.abs(Math.atan2(Math.sin(n.a - q.a), Math.cos(n.a - q.a))) > .3;
  return e > (NR.by > 9 ? 1 : c < 10 ? .55 : c < 20 ? .75 : 1) || n.t - q.t > NRCAP - 500;
}
function nrSend() { // tell() から呼ぶ。room に載せる p を返す
  const now = Date.now(), n = nrLook(now); let old = false, fit = false, raw = false; NR.by = 99;
  if (!S) for (const o of NET.others.values()) { const far = Math.hypot(o.tx - n.x, o.tz - n.z); if (o.s || o.h !== n.h || o.d !== n.d || far >= NRSEE) continue; NR.by = Math.min(NR.by, far); if (o.mk) fit = true; else old = true; raw ||= o.old; } // old は、mv を読めない人（前の版か、ルールがまだの街）。raw は、続きを予想しない前の版の人
  if (nrDue(NR.p, n, old || !NR.key && fit, raw)) { NR.p = n; NR.pv = [r2(n.x), r2(n.z), r2(n.a), r2(n.y), n.d, r1(n.vx), r1(n.vz)]; }
  if (NR.key && fit && now - NR.sent > 150 && nrDue(NR.mv, n, true)) { NR.mv = n; NR.sent = now; const go = n.vx || n.vz; NET.room.move([r1(n.x), r1(n.z), go ? 0 : r1(n.a), r1(n.vx), r1(n.vz), n.h, r2(n.y), n.d].join().replace(/(,0)+$/, '')); }
  return NR.pv;
}

// ----- 受け取る -----
function nrSet(o, x, z, a, y, d, vx, vz, t) { o.bx = num(x, -40, 40); o.bz = num(z, -40, 110); o.ta = num(a, -7, 7); o.ty = num(y, -6, 9); o.d = pickN(d, 13, 0); o.vx = num(vx, -16, 16); o.vz = num(vz, -16, 16); o.bt = t; nrAhead(o, Date.now()); }
function nrAhead(o, now) { const s = Math.max(0, Math.min(now - o.bt, NRCAP)) / 1e3; o.tx = num(o.bx + o.vx * s, -40, 40); o.tz = num(o.bz + o.vz * s, -40, 110); }
function nrRough(o) { const a = o.pa; nrSet(o, a[0], a[1], a[2], a[3], a[4], a[5], a[6], o.pt); o.old = a.length < 6; } // old：続きの予想がない、前の版の人
function nrHear(o, r, moved) { // room から届いた大まかな位置。moved は、丘や街へ移ったとき
  const at = Array.isArray(r.p) ? r.p : [], k = at.join(), mk = typeof r.m === 'string' && /^[A-Za-z0-9]{1,30}\/[a-z0-9]{1,4}$/.test(r.m) ? r.m : null; if (mk !== o.mk || moved) { nrDrop(o); o.mk = mk; } if (o.pk === k && !moved) return;
  o.pk = k; o.pa = at; o.pt = Date.now(); if (!o.fine) nrRough(o); else if (pickN(at[4], 13, 0) !== o.d) { nrDrop(o); nrRough(o); }
}
function nrFine(o, s) { // 近くの人の細かい位置
  if (typeof s !== 'string' || !s || !NET.on && !NET.room) return; const v = s.split(',').map(Number), now = Date.now(); if ((v[5] || 0) !== o.h) return; // 移る前の古い物
  if (!o.fine && Math.hypot(num(v[0], -40, 40) - o.tx, num(v[1], -40, 110) - o.tz) > 13) return; o.fine = true; o.seenAt = now; nrSet(o, v[0], v[1], v[2], v[6] || 0, v[7] || 0, v[3] || 0, v[4] || 0, now);
}
function nrDrop(o) { if (o.off) { o.off(); o.off = null; } if (o.fine) { o.fine = false; if (o.pa) nrRough(o); } }
function nrOff() { for (const o of NET.others.values()) nrDrop(o); } // 洞窟の中や、画面を見ていない間は、だれの細かい動きも受け取らない
document.addEventListener('visibilitychange', () => { if (document.hidden) nrOff(); });
function nrStep() { // 毎コマ：続きを予想する。0.5秒ごと：だれの動きを受け取るかを決めなおす
  const now = Date.now(); for (const o of NET.others.values()) nrAhead(o, now); if (now - NR.tick < 500 || !NET.room?.follow || document.hidden) return; NR.tick = now;
  const n = nrArea(), p = me.position, l = []; for (const o of NET.others.values()) { const d = Math.hypot(o.tx - p.x, o.tz - p.z); if (o.mk && !o.s && `${o.h}/${o.d}` === n && d < (o.off ? NROUT : NRIN)) l.push([d, o]); else nrDrop(o); }
  l.sort((a, b) => a[0] - b[0]).forEach(([, o], i) => { if (i >= NRMAX) nrDrop(o); else if (!o.off) o.off = NET.room.follow(o.mk, s => nrFine(o, s)); });
}
