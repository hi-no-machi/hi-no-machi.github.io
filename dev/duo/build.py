# 2人の洞窟（試作）を1つのフォルダに書き出す： python3 dev/duo/build.py <出力先>
# 敵、キャラクター、岩の形は、ゲーム本体（dev/game）から必要な所だけを写す。本体のファイルは変えない。セーブデータも読まない
import os, sys, shutil
D = os.path.dirname(os.path.abspath(__file__)) + '/'; G = D + '../game/'; O = (sys.argv[1] if len(sys.argv) > 1 else sys.exit('出力先を付けてください')).rstrip('/') + '/'; os.makedirs(O, exist_ok=True)
rd = lambda p: open(p, encoding='utf-8').read()
def cut(s, a, b): i = s.index(a); return s[i:s.index(b, i)]
v = rd(G + 'view.js'); head = '''// build.py が dev/game/view.js から写したもの。直すときは、もとのファイルを直す
const $ = i => document.getElementById(i), T = window.THREE, D = { ava: null, lit: null }, { W, H, DIRS, ITEMS, MATS, MOBS, at } = Core, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const light = () => ({ c1: 0xffb84a }), litColor = () => 0xffb84a, blend = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k).getHex(), shadowMesh = () => grp(), FTIP = {};
let AC = null; function beep(f, len = .09, type = 'triangle', vol = .09, to = f, wait = 0) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + wait; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len); }
for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) {} }, true);
'''
open(O + 'parts.js', 'w', encoding='utf-8').write(head + cut(v, '// ===== 階ごとの見た目', '// ----- ダンジョンの場面') + cut(v, 'let sites = []', 'const spots = '))
f = rd(G + 'foes.js'); open(O + 'foes.js', 'w', encoding='utf-8').write(cut(f, f[:40], 'const XTIP') + cut(f, 'const ACTS', 'function actHit') + cut(f, 'const DECO = ', 'const ERA = '))
for x in ('core.js', 'chars.js'): shutil.copy(G + x, O + x)
for x in ('index.html', 'rule.js', 'net.js', 'main.js'): shutil.copy(D + x, O + x)
print(O)
