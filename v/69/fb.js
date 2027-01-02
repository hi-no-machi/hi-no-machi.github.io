// ===== Firebase とのつなぎ役 =====
// ゲーム本体は window.claude.use('room' | 'db' | 'user') だけを使う。同じ形の道具を Firebase Realtime Database で用意する
// worlds/{合言葉}/room = 今いる人、db = みんなの街の記録、lock = 同時書きこみの順番、saves = 自分のデータの控え
const FB = { db: null, uid: '', W: '', pend: 0, subs: new Set(), ok: false, ready: null, guard: false, claimed: null, bad: '', mask: null };
const fbClean = v => JSON.parse(JSON.stringify(v)); // undefined は保存できないので落とす
const fbErr = e => { throw { code: /permission/i.test(`${e?.code} ${e?.message}`) || /invalid|failed/i.test(String(e?.message)) ? 'invalid_argument' : 'unavailable', message: String(e?.message || e) }; };
async function fbJoin(conf) {
  const app = firebase.initializeApp(conf), db = app.database(); if (conf.test) return { db, uid: conf.test };
  const a = app.auth(); await new Promise(r => { const off = a.onAuthStateChanged(() => { off(); r(); }); }); if (!a.currentUser) await a.signInAnonymously(); return { db, uid: a.currentUser.uid };
}
const fbCan = (conf, world) => !!(conf?.databaseURL && world && window.firebase);
FB.start = (conf, world) => FB.ready = (async () => {
  if (!fbCan(conf, world)) return false; const { db, uid } = await fbJoin(conf); FB.db = db; FB.uid = uid; FB.W = `worlds/${world}`;
  FB.db.ref('.info/connected').on('value', s => { FB.ok = !!s.val(); }); return true;
})().catch(e => { console.warn('firebase', e?.code || e?.message); return false; });
// 「この持ち主の番号（pid）は、この端末の物」と届け出る。自分専用の鍵を知っている端末だけが通る
// 守りのルールを貼る前の街では、shut が読めないので、何もせずに今まで通り遊べる（FB.guard が false のまま）
FB.claim = () => FB.claimed ||= (async () => {
  const at = p => FB.db.ref(`${FB.W}/${p}`); let shut; try { shut = (await at('shut').get()).val(); } catch (e) { return true; } FB.guard = true; FB.shut = !!shut;
  const h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`town/${BT.me}`))), b => b.toString(16).padStart(2, '0')).join(''), mem = () => at(`mem/${D.pid}/${FB.uid}`).set(h);
  try { await mem(); return true; } catch (e) {} // もう届け出てあれば、これだけで通る
  try { await at(`keys/${D.pid}`).set(h); await mem(); return true; } catch (e) { FB.bad = shut ? 'shut' : 'other'; console.warn('claim', e?.message); return false; }
})();
const FBQ = { // 守りのルールがある街では、記録がいくら増えても、読むのは新しい分と自分に関わる分だけにする
  homes: r => [r.orderByChild('v').limitToLast(80), [D.pid]], duels: r => [r.orderByChild('t').limitToLast(40), [D.pid]],
  shelf: r => [r.orderByChild('t').limitToLast(200), r.orderByChild('p').equalTo(D.pid), r.orderByChild('to').equalTo(D.pid)], replies: r => [r.orderByChild('to').equalTo(D.pid), r.orderByChild('p').equalTo(D.pid)]
};

function fbDb() {
  const ref = p => FB.db.ref(`${FB.W}/${p}`), write = async f => { FB.pend++; try { return await f(); } catch (e) { fbErr(e); } finally { if (!--FB.pend) FB.subs.forEach(s => s()); } };
  const doc = p => ({
    set: v => write(() => ref(`db/${p}`).set(fbClean(v))), delete: () => write(() => ref(`db/${p}`).remove()),
    get: async () => { try { const s = await ref(`db/${p}`).get(), v = s.val(); return { exists: v !== null, data: () => v }; } catch (e) { fbErr(e); } },
    update: v => write(async () => { const s = await ref(`db/${p}`).get(); if (s.val() === null) throw Error('invalid: no document'); await ref(`db/${p}`).update(fbClean(v)); }),
    acquire: ({ holder, ttlMs }) => write(async () => { const now = Date.now(), r = await ref(`lock/${p.replaceAll('/', '~')}`).transaction(c => c && c.h !== holder && c.x > now && c.x < now + 6e4 ? undefined : { h: holder, x: now + ttlMs }, undefined, false); return { acquired: r.committed }; })
  });
  return { doc, collection: c => ({ onSnapshot(f, bad) { // まだ届いていない自分の書きこみがある間は fromCache とする
    let last = null; const mask = d => FB.mask ? d.map(x => { const v = FB.mask(c, x.id, x.data()); return { id: x.id, data: () => v }; }) : d, emit = () => { if (last) f({ metadata: { fromCache: FB.pend > 0 }, docs: mask(last) }); }; FB.subs.add(emit);
    const r = ref(`db/${c}`), no = e => { FB.subs.delete(emit); bad?.(e); }, put = v => { last = Object.keys(v).filter(k => v[k] && typeof v[k] === 'object').map(k => ({ id: k, data: () => v[k] })); emit(); };
    if (FB.guard && FBQ[c]) { const l = FBQ[c](r), got = l.map(() => null), offs = l.map((q, i) => { const one = Array.isArray(q), t = one ? r.child(q[0]) : q, cb = t.on('value', s => { got[i] = one ? { [q[0]]: s.val() } : s.val() || {}; if (got.every(Boolean)) put(Object.assign({}, ...got)); }, no); return () => t.off('value', cb); }); return () => { offs.forEach(o => o()); FB.subs.delete(emit); }; }
    const cb = r.on('value', s => put(s.val() || {}), no); return () => { r.off('value', cb); FB.subs.delete(emit); }; } }) };
}

function fbRoom() { // 自分の様子は、変わった項目だけを送る。通信量をおさえるため、1秒に6回まで
  const id = `${FB.uid}_${Math.random().toString(36).slice(2, 7)}`, all = FB.db.ref(`${FB.W}/room`), me = all.child(id), P = new Map(), hs = []; const mv = FB.db.ref(`${FB.W}/mv`), mk = FB.uid.slice(0, 10) + '/' + Math.random().toString(36).slice(2, 4).padEnd(2, '0'), mine = mv.child(mk), mh = []; let want = {}, sent = {}, at = 0, timer = 0, kick = 0, up = false;
  const peers = () => [...P.values()], fire = () => { if (!kick) kick = setTimeout(() => { kick = 0; hs.forEach(h => h({ peers: peers() })); }, 16); };
  const push = () => { timer = 0; if (!up) return; const d = {}; let n = 0; for (const k in want) { const v = JSON.stringify(want[k] ?? null); if (sent[k] !== v) { d[k] = sent[k] = v; n++; } } if (!n) return; at = Date.now(); me.update(d).catch(() => {}); };
  FB.db.ref('.info/connected').on('value', async s => { up = false; if (!s.val()) return; try { await me.onDisconnect().remove(); } catch (e) { return; } sent = {}; up = true; push(); try { await mine.onDisconnect().remove(); await mine.set(''); mh.forEach(f => f(mk)); } catch (e) {} }); // mv は細かい動きの置き場。ルールに mv がない街では断られるので、使わない
  const take = s => { if (s.key === id) return; const v = s.val(), p = {}; if (!v || typeof v !== 'object') return; for (const k in v) { try { p[k] = JSON.parse(v[k]); } catch (e) {} } P.set(s.key, { peer: s.key, sameTab: false, isMe: s.key.startsWith(`${FB.uid}_`), kind: 'viewer', presence: p, updatedAt: Date.now() }); fire(); };
  addEventListener('pagehide', () => { me.remove().catch(() => {}); mine.remove().catch(() => {}); sent = {}; }); addEventListener('pageshow', e => { if (e.persisted) push(); });
  const follow = (k, f) => { const r = mv.child(k), cb = r.on('value', s => f(s.val()), () => {}); return () => r.off('value', cb); };
  return { peers, follow, move: s => { mine.set(s).catch(() => {}); }, onMover: f => { mh.push(f); }, presence: async m => { want = { ...want, ...m }; if (!timer) timer = setTimeout(push, Math.max(0, 165 - (Date.now() - at))); }, onPeers(h, bad) { hs.push(h); all.on('child_added', take, bad); all.on('child_changed', take); all.on('child_removed', s => { P.delete(s.key); fire(); }); fire(); }, onConnection: h => FB.db.ref('.info/connected').on('value', s => h(!!s.val())) };
}
function fbDuo() { // 2人で潜る洞窟。worlds/{合言葉}/duo/{その回だけの番号} に、2人の様子を置く。変わった項目だけを送り、終わったら消える
  const root = c => FB.db.ref(`${FB.W}/duo/${c}`);
  return {
    probe: async () => { try { await root('probe0probe0').get(); return true; } catch (e) { return false; } }, // ルールがまだ貼られていなければ false
    join(code, hear, bad) {
      const id = `${FB.uid}_${Math.random().toString(36).slice(2, 7)}`, all = root(code), me = all.child(id), P = new Map(), raw = new Map(), con = FB.db.ref('.info/connected'); let want = {}, sent = {}, up = false, timer = 0, at = 0, off = false, kick = 0;
      const push = () => { timer = 0; if (!up || off) return; const d = {}; let n = 0; for (const k in want) { const v = want[k] == null ? null : JSON.stringify(want[k]); if ((sent[k] ?? null) !== v) { d[k] = sent[k] = v; n++; } } if (!n) return; at = Date.now(); me.update(d).catch(e => { if (/permission/i.test(`${e?.code} ${e?.message}`)) bad?.(e); }); };
      const fire = () => { if (!kick) kick = setTimeout(() => { kick = 0; if (!off) hear(); }, 0); };
      const take = s => { if (s.key === id) return; const v = s.val(); if (!v || typeof v !== 'object') return; const o = raw.get(s.key) || {}, p = P.get(s.key) || {}; for (const k in o) if (!(k in v)) { delete o[k]; delete p[k]; } for (const k in v) if (o[k] !== v[k]) { o[k] = v[k]; try { p[k] = JSON.parse(v[k]); } catch (e) { delete p[k]; } } p.at = Date.now(); raw.set(s.key, o); P.set(s.key, p); fire(); };
      const gone = s => { P.delete(s.key); raw.delete(s.key); fire(); }, link = async s => { up = false; if (!s.val() || off) return; try { await me.onDisconnect().remove(); } catch (e) { return bad?.(e); } sent = {}; up = true; push(); };
      all.on('child_added', take, e => { if (!off) bad?.(e); }); all.on('child_changed', take); all.on('child_removed', gone); con.on('value', link);
      const hide = () => { me.remove().catch(() => {}); sent = {}; }, show = e => { if (e.persisted) push(); }; addEventListener('pagehide', hide); addEventListener('pageshow', show);
      return { id, peers: () => P, mine: () => want, send(m) { Object.assign(want, m); if (!timer) timer = setTimeout(push, Math.max(0, 60 - (Date.now() - at))); }, leave() { if (off) return; off = true; clearTimeout(timer); all.off(); con.off('value', link); removeEventListener('pagehide', hide); removeEventListener('pageshow', show); me.onDisconnect().cancel().catch(() => {}); me.remove().catch(() => {}); } };
    }
  };
}
window.claude = { use: async n => { if (!await FB.ready) return null; await Promise.race([FB.claim(), new Promise(r => setTimeout(r, 8000))]); return n === 'db' ? FB.d ||= fbDb() : n === 'room' ? FB.r ||= fbRoom() : n === 'duo' ? FB.o ||= fbDuo() : n === 'user' ? { can: async () => true } : null; } };
