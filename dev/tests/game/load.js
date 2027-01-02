// 起動： cd dev && NODE_PATH=$(npm root -g) node tests/game/load.js   （先に build.py で書き出す）前の入口が残った端末、読めないファイル、番号の確かめ、セーブが変わらないか。OLD=前の版を書き出したフォルダ（:で区切る）を付けると、その入口でも見る
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), TOP = path.join(__dirname, '../../../'); let bad = 0;
const ok = (n, v, x = '') => { console.log(v ? 'ok' : 'NG', n, v ? '' : JSON.stringify(x)); if (!v) bad++; }, V = fs.readFileSync(TOP + 'version.txt', 'utf8').trim(), HASH = '#w=testworldcode123456';
const AVA = { type: 'human', name: 'テスト', skin: 0, hair: 'bob', hairc: 2, wear: 'tunic', c1: 0, c2: 8, c3: 1, head: 'none', neck: 'none', back: 'none', eye: 'round' };
const SAVE = JSON.stringify({ ava: AVA, hello: 1, eco: 1, amb: 500, pid: 'testtesttest', store: ['hi'], res: { wood: 7, stone: 3, crystal: 0, wheat: 5, shroom: 0 }, built: { well: 1 }, rec: { dive: 3, win: 0, best: 0 }, furn: { orgel: 1 } });
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost'] });
  // o.hit(u, n) が、そのファイルを何回目に読んだかを見て、番号（失敗）、別の中身、0（返事をしない）を返せる
  const go = async (o, f) => {
    const n = {}, srv = http.createServer((q, r) => { const U = new URL(q.url, 'http://x'), u = U.pathname.slice(1) || 'index.html'; n[u] = (n[u] || 0) + 1; const h = o.hit?.(u, n[u], U.searchParams); if (h === 0) return; if (typeof h === 'number') { r.writeHead(h); return r.end(); }
      fs.readFile(h ?? path.join(TOP, u), (e, d) => { r.writeHead(e ? 404 : 200, { 'cache-control': 'max-age=600', 'content-type': u.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(u === 'config.js' ? 'window.FB_CONFIG=null' : d); }); }).listen(0), c = await br.newContext({ viewport: { width: 390, height: 780 } }), p = await c.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(s => { window.__notitle = 1; if (!localStorage['chika3-v1']) localStorage['chika3-v1'] = s; }, SAVE); await p.goto(`http://localhost:${srv.address().port}/${HASH}`);
    const play = (t = 20000) => p.waitForFunction('typeof musicTick==="function"&&typeof me!=="undefined"&&!!me&&typeof nestOn!=="undefined"', null, { timeout: t }).then(() => true, () => false); try { await f({ p, n, errs, play, ev: p.evaluate.bind(p) }); } catch (e) { ok(o.name, false, e.message); } await c.close(); srv.closeAllConnections(); srv.close(); };
  const same = async ev => { const a = JSON.parse(await ev(() => localStorage['chika3-v1'])), b = JSON.parse(SAVE); return Object.keys(b).every(k => k === 'res' ? Object.keys(b.res).every(r => a.res[r] === b.res[r]) : JSON.stringify(a[k]) === JSON.stringify(b[k])); };
  let L0; const L = [
    [{ name: 'ふつう' }, async ({ n, errs, play, ev }) => { ok('ふつうに始まる', await play() && !errs.length, errs); ok('版の番号', await ev(() => GAME_V) === V); ok('ファイルを2回ずつ取りに行かない', Object.entries(n).every(([k, v]) => v === 1), n); ok('版の置き場所だけから読む', !Object.keys(n).some(k => /^(?!config)[a-z]+\.js$/.test(k)), n); ok('セーブはそのまま', await same(ev)); }],
    ...(process.env.OLD || '').split(':').filter(Boolean).map(d => [{ name: '前の入口', hit: (u, k, q) => u === 'index.html' && !q.has('n') ? path.join(d, 'index.html') : undefined }, async ({ errs, play, ev }) => { const r = await play(), s = await ev(() => [GAME_V, location.search, location.hash]); ok(`前の入口（${path.basename(d)}）でも、今の版で始まる`, r && s[0] === V && !s[1] && s[2] === HASH && !errs.length, [s, errs]); ok('セーブはそのまま', await same(ev)); }]),
    [{ name: '2回失敗', hit: (u, k) => u.endsWith('/net.js') && k < 3 ? 503 : undefined }, async ({ errs, play }) => ok('読めなかったファイルは、読み直して始まる', await play() && !errs.length, errs)],
    [{ name: 'ずっと失敗', hit: (() => { const t = { on: true }; L0 = t; return u => u.endsWith('/net.js') && t.on ? 503 : undefined; })() }, async ({ p, errs, play, ev }) => { await p.waitForSelector('#load button', { timeout: 15000 }); ok('欠けたままでは始めない', await ev(() => typeof Core === 'undefined') && !errs.length, errs); ok('セーブは1文字も変わらない', await ev(() => localStorage['chika3-v1']) === SAVE); ok('記録に残る', (await ev(() => US.d.r)).includes('net.js')); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT }); L0.on = false; await p.click('#load button'); ok('もう一度開くと始まる', await play()); }],
    [{ name: '番号が読めない', hit: u => u === 'version.txt' ? 404 : undefined }, async ({ play }) => ok('番号が読めなくても始まる', await play())],
    [{ name: '番号の返事がない', hit: u => u === 'version.txt' ? 0 : undefined }, async ({ play }) => ok('番号の返事がなくても始まる', await play())],
    [{ name: '番号だけ新しい', hit: u => u === 'version.txt' ? NEXT : undefined }, async ({ n, play }) => { ok('番号だけ先に新しくなっても、読み直しは1回だけ', await play() && n['index.html'] === 2, n); }]
  ], NEXT = path.join(require('os').tmpdir(), 'hi-next.txt'); fs.writeFileSync(NEXT, `${+V + 1}\n`);
  for (let i = 0; i < L.length; i += 3) await Promise.all(L.slice(i, i + 3).map(([o, f]) => go(o, f)));
  await br.close(); console.log(bad ? `NG ${bad}` : 'すべてok'); process.exit(bad ? 1 : 0);
})();
