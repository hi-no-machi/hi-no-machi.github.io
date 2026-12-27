// 確認用：Realtime Database のやり取りをまねる小さなサーバー。?ns= をその人のIDとして扱い、本番と同じルールで判定する
const { Server } = require('ws'), T = require('targaryen'); let db = T.database(require('/tmp/r.json'), {}), data = {}; const C = new Set(), DENY = []; let out = 0;
const seg = p => p.split('/').filter(Boolean).map(decodeURIComponent), get = p => seg(p).reduce((o, k) => o && typeof o === 'object' ? o[k] : undefined, data) ?? null;
const prune = o => { if (o && typeof o === 'object') { for (const k in o) { o[k] = prune(o[k]); if (o[k] === null || o[k] === undefined) delete o[k]; } return Object.keys(o).length ? o : null; } return o; };
const put = (p, v) => { const s = seg(p); let o = data; if (!s.length) return; for (const k of s.slice(0, -1)) o = o[k] && typeof o[k] === 'object' ? o[k] : (o[k] = {}); if (v === null) delete o[s.at(-1)]; else o[s.at(-1)] = v; data = prune(data) || {}; };
const norm = p => '/' + seg(p).join('/');
function tell(p, v, act) { p = norm(p); for (const c of C) for (const l of c.L) { if (p === l || p.startsWith(l === '/' ? '/' : l + '/')) c.send({ a: act, b: { p: p.slice(1), d: v } }); else if (l.startsWith(p + '/')) c.send({ a: 'd', b: { p: l.slice(1), d: get(l) } }); } }
function write(c, p, v, act, sys) {
  v = JSON.parse(JSON.stringify(v ?? null)); if (!sys) { const u = db.as(c.uid ? { uid: c.uid } : null), n = norm(p).slice(1), r = act === 'm' ? u.update(n, v) : u.write(n, v); if (!r.allowed) { DENY.push(`${c.uid} ${act} ${p}`); console.log('DENY', c.uid, act, p, JSON.stringify(v).slice(0, 120)); return 'permission_denied'; } db = r.newDatabase || r.database || db; }
  if (act === 'm') for (const k in v) put(`${p}/${k}`, v[k]); else put(p, v); if (sys) db = db.with({ data: JSON.parse(JSON.stringify(data)) }); tell(p, v, act === 'm' ? 'm' : 'd'); return 'ok';
}
new Server({ port: 5555 }).on('connection', (ws, rq) => {
  const c = { uid: new URL(rq.url, 'http://x').searchParams.get('ns'), L: new Set(), off: [], send(d) { const s = JSON.stringify({ t: 'd', d }), n = Math.ceil(s.length / 16000); out += s.length; if (n > 1) ws.send(String(n)); for (let i = 0; i < s.length; i += 16000) ws.send(s.slice(i, i + 16000)); } }; C.add(c); let buf = '', left = 0;
  ws.on('message', m => { m = String(m); if (m === '0') return; if (!left && /^\d+$/.test(m)) { left = +m; buf = ''; return; } if (left) { buf += m; if (--left) return; m = buf; } const q = JSON.parse(m); if (q.t !== 'd') return; const { a, b, r } = q.d, ok = (s, d = {}) => c.send({ r, b: { s, d } });
    if (a === 'q' || a === 'g') { if (!db.as(c.uid ? { uid: c.uid } : null).read(norm(b.p).slice(1)).allowed) { console.log('DENY read', c.uid, b.p); return ok('permission_denied', 'Permission denied'); } if (a === 'g') return ok('ok', get(b.p)); c.L.add(norm(b.p)); c.send({ a: 'd', b: { p: norm(b.p).slice(1), d: get(b.p) } }); return ok('ok'); }
    if (a === 'n') c.L.delete(norm(b.p)); if (a === 'p' || a === 'm') { const s = write(c, b.p, b.d, a); return ok(s, s === 'ok' ? {} : 'Permission denied'); } if (a === 'o') c.off.push(b); if (a === 'oc') c.off = c.off.filter(x => x.p !== b.p); ok('ok'); });
  ws.on('close', () => { C.delete(c); for (const b of c.off) write(c, b.p, b.d, 'p', true); }); ws.send(JSON.stringify({ t: 'c', d: { t: 'h', d: { ts: Date.now(), v: '5', h: 'localhost:5555', s: 'x' } } }));
}); console.log('up'); setInterval(() => { if (out) { console.log('bytes', out); out = 0; } }, 5000);
