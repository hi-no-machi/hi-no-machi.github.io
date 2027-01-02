// node rules.js <街の合言葉> <作った人の鍵> → Firebase に貼るルール
// 招待リンク（合言葉）を持つ人だけが入れて、入っても、自分の物しか書きかえられない
//  keys/{pid}＝持ち主の番号と、その人だけの鍵（読めない）。mem/{pid}/{ログイン}＝鍵を示して通った端末。M(p) は「この端末は p の持ち主か」
//  shut＝新しい人の受付を休む印。リンクが広まりすぎたとき、作った人が付ける。もう届け出た人は、そのまま遊べる
const word = process.argv[2], own = process.argv[3]; for (const [v, n] of [[word, '合言葉'], [own, '作った人の鍵']]) if (!/^[a-z0-9]{16,40}$/.test(v || '')) throw Error(n);
const W = `root.child('worlds/${word}')`, A = 'auth != null', O = `${W}.child('owners/' + auth.uid).exists()`, pid = v => `${v}.matches(/^[a-z0-9-]+$/) && ${v}.length >= 3 && ${v}.length < 61`;
const M = p => `(${W}.child('mem/' + ${p} + '/' + auth.uid).exists() && ${W}.child('mem/' + ${p} + '/' + auth.uid).val() == ${W}.child('keys/' + ${p}).val())`, nv = k => `newData.child('${k}').val()`, ov = k => `data.child('${k}').val()`, same = l => l.map(k => `${nv(k)} == ${ov(k)}`).join(' && ');
const NEW = '!data.exists() && newData.exists()', DEL = 'data.exists() && !newData.exists()', by = "newData.child('p').isString() && " + M(nv('p')), str = (k, n) => `newData.child('${k}').isString() && newData.child('${k}').val().length < ${n}`, only = l => ({ $f: { '.validate': `$f.matches(/^(${l})$/)` } });
const T = "newData.child('t').isNumber() && newData.child('t').val() < now + 86400000", DAY = 864e5;
const who = { '.validate': "newData.hasChildren(['n', 'p', 'i']) || newData.hasChildren(['n', 'p'])", n: { '.validate': 'newData.isString() && newData.val().length < 20' }, p: { '.validate': `newData.isString() && ${pid('newData.val()')}` }, i: { '.validate': 'newData.isString() && newData.val().length < 61' }, $o: { '.validate': false } };
const f = (l, x = {}) => ({ ...x, ...only(l) }), id = l => ({ '.validate': `$d.length < 80 && ${l}` });
console.log(JSON.stringify({ rules: { '.read': false, '.write': false, worlds: { [word]: {
  // 今いる人。名乗る番号（i）は、自分の物だけ
  room: { '.read': A, $p: { '.write': `${A} && $p.beginsWith(auth.uid + '_')`, i: { '.validate': `newData.isString() && ${M("newData.val().replace('\"', '')")}` }, $f: { '.validate': '$f.length == 1 && newData.isString() && newData.val().length < 4000' } } },
  mv: { $k: { $t: { '.read': A, '.write': `${A} && auth.uid.beginsWith($k) && $t.length < 5`, '.validate': "newData.isString() && newData.val().length < 80" } } }, // 近くの人の細かい動き
  duo: { $r: { '.read': `${A} && $r.length >= 12 && $r.length < 40`, $p: { '.write': `${A} && $p.beginsWith(auth.uid + '_')`, $f: { '.validate': "$f.length == 1 && newData.isString() && newData.val().length < 12000" } } } }, // 2人で潜る洞窟
  db: { '.read': A,
    homes: { '.indexOn': ['v'], $d: { '.write': `${A} && ${M('$d')}`, ...id(`${str('n', 20)} && ${str('b', 15000)} && ${str('u', 15000)} && ${str('p', 30000)} && newData.child('t').isNumber() && newData.child('v').isNumber() && newData.child('v').val() < now + 86400000`), ...f('n|hn|b|u|p|t|v', { r: { '.validate': 'newData.isString() && newData.val().length < 30000' }, hn: { '.validate': 'newData.isString() && newData.val().length < 20' } }) } },
    duels: { '.indexOn': ['t'], $d: { '.write': `${A} && ${M('$d')}`, ...id(`${str('n', 20)} && ${T} && ${str('a', 2000)}`), ...f('n|h|a|t', { h: { $i: { '.validate': '$i.length < 3 && newData.isString() && newData.val().length < 40' } } }) } },
    // 出した人だけが置ける。もらえるのは1人だけで、ほかの所は書きかえられない。消せるのは、置いた人か、受け取りが済んで長くたったとき
    shelf: { '.indexOn': ['t', 'p', 'to'], $d: { '.write': `${A} && (${NEW} && ${by} && !newData.child('w').exists() || data.exists() && newData.exists() && !data.child('w').exists() && ${M(nv('w/p'))} && (!data.child('to').exists() || ${ov('to')} == ${nv('w/p')}) && ${same(['k', 'n', 'p', 't', 'shop', 'y', 'g', 'to', 'tn', 'i', 'm'])} || ${DEL} && (${M(ov('p'))} || data.child('w').exists() && ${ov('t')} < now - ${7 * DAY}))`,
      ...id(`${str('n', 20)} && ${T} && (${str('k', 20)} || ${str('i', 20)} && ${str('to', 61)})`), ...f('k|n|p|t|shop|y|g|to|tn|i|m', { w: who, y: { '.validate': 'newData.isString() && newData.val().length < 12' }, tn: { '.validate': 'newData.isString() && newData.val().length < 20' }, shop: { '.validate': 'newData.val() == 1' }, g: { '.validate': 'newData.val() == 1' }, m: { '.validate': 'newData.isNumber()' } }) } },
    replies: { '.indexOn': ['to', 'p'], $d: { '.write': `${A} && (${NEW} && ${by} || ${DEL} && (${M(ov('to'))} || ${M(ov('p'))} || ${ov('t')} < now - ${14 * DAY}))`, ...id(`${str('n', 20)} && ${str('to', 61)} && ${T}`), ...f('n|p|to|t', { w: { '.validate': 'newData.isNumber()' }, g: { '.validate': 'newData.isString() && newData.val().length < 40' } }) } },
    lights: { $d: { '.write': `${A} && ${NEW} && ${by}`, ...id(`${str('n', 20)} && ${T}`), ...f('n|p|t') } },
    gifts: { $d: { '.write': `${A} && ${NEW} && ${by}`, ...id(`${str('n', 20)} && ${str('b', 12)} && ${str('k', 12)} && newData.child('c').isNumber() && newData.child('c').val() >= 1 && newData.child('c').val() <= 20 && ${T}`), ...f('b|k|c|n|p|t') } },
    // 長い夜の傷。いたずらで壊し続けられないよう、同じ建物に付くのは20時間に1度まで。直すのは1度だけ
    hurt: { $d: { '.write': `${A} && newData.exists() && (newData.child('f').exists() ? data.exists() && !data.child('f').exists() && ${M(nv('f/p'))} && ${same(['l', 'i', 't'])} : (!data.exists() || ${ov('t')} < now - ${20 * 36e5}) && ${nv('t')} > now - 600000)`, '.validate': `$d.matches(/^b[0-7]$/) && newData.child('l').isNumber() && ${nv('l')} >= 0 && ${nv('l')} <= 3 && ${str('i', 61)} && ${T}`, ...f('l|i|t', { f: who }) } },
    // みんなの現場。だれでも建てられるし、こわせる。名前を変えて書くことと、記録をまとめずに消すことはできない。こわされたら、作った人が控え（ybak）から戻す
    yops: { $d: { '.write': `${A} && (${NEW} && ${by} || !newData.exists() && (!data.exists() || ${M(ov('p'))} || ${O} || ${W}.child('db/yard/co' + ${ov('c')} + '/ids').val().contains($d)))`, ...id(`${str('n', 20)} && ${T} && newData.child('c').isNumber() && ${nv('c')} >= 0 && ${nv('c')} < 4 && ${str('d', 4500)} && ${str('a', 9000)} && ${str('r', 2000)}`), ...f('n|p|t|c|d|a|r', { h: { '.validate': 'newData.isString() && newData.val().length < 20' } }) } },
    yard: { $d: { '.write': `${A} && newData.exists() && ${M(nv('o'))}`, '.validate': `$d.matches(/^co[0-3]$/) && ${str('b', 15000)} && ${str('p', 30000)} && ${str('w', 30000)} && ${str('ids', 20000)} && ${T}`, ...f('b|p|w|ids|t|o', { h: { '.validate': 'newData.isString() && newData.val().length < 20' } }) } }
  },
  // 現場の控え。曜日のように7つを回す。中身は今の現場と同じ物だけ、6日たつまでは上書きできない
  ybak: { '.read': `${A} && ${O}`, $c: { $s: { '.write': `${A} && newData.exists() && (!data.exists() || ${ov('t')} < now - ${6 * DAY})`, '.validate': `$c.matches(/^co[0-3]$/) && $s.matches(/^[0-6]$/) && ${['b', 'p', 'w', 'h'].map(k => `${nv(k)} == ${W}.child('db/yard/' + $c + '/${k}').val()`).join(' && ')} && newData.child('b').isString() && ${nv('t')} > now - 600000 && ${nv('t')} < now + 600000`, ...only('b|p|w|h|t') } } },
  shut: { '.read': A, '.write': `${A} && ${O}`, '.validate': 'newData.val() == 1' },
  lock: { $d: { '.read': A, '.write': `${A} && $d.length < 90`, '.validate': "newData.child('h').isString() && newData.child('h').val().length < 130 && newData.child('x').isNumber()", ...only('h|x') } },
  saves: { $s: { '.read': `${A} && $s.length >= 24`, '.write': `${A} && $s.length >= 24 && $s.length < 61 && newData.exists()`, '.validate': "newData.child('d').isString() && newData.child('d').val().length < 400000 && newData.child('t').isNumber()", ...only('d|t') } },
  keys: { $u: { '.write': `${A} && (${O} || !data.exists() && !${W}.child('shut').exists())`, '.validate': `${pid('$u')} && newData.isString() && newData.val().length == 64 && newData.val().matches(/^[0-9a-f]+$/)` } },
  mem: { $q: { $u: { '.write': `${A} && $u == auth.uid && newData.exists() && newData.val() == ${W}.child('keys/' + $q).val()` } } },
  // 端末も3つの言葉もなくした人を、作った人が助けるための、自分専用の鍵の届け出。作った人だけが読める
  find: { '.read': `${A} && ${O}`, $q: { '.write': `${A} && ${M('$q')} && newData.exists()`, '.validate': "newData.isString() && newData.val().matches(/^[a-z0-9]+$/) && newData.val().length >= 24 && newData.val().length < 61" } },
  // 困ったことの知らせ。1人1回。作った人は mod で、霧をかける（h）、晴らす（o）を決める
  rep: { '.read': A, $q: { $u: { '.write': `${A} && $u == auth.uid`, '.validate': `${pid('$q')} && newData.child('k').isNumber() && ${T}`, ...only('k|t') } } },
  mod: { '.read': A, $q: { '.write': `${A} && ${O}`, '.validate': `${pid('$q')} && newData.val().matches(/^[ho]$/)` } },
  use: { '.read': `${A} && ${O}`, '.write': `${A} && ${O} && !newData.exists()`, $u: { $d: { '.write': `${A} && $u == auth.uid && $d.length == 10 && newData.exists()`, '.validate': "newData.child('n').isString() && newData.child('n').val().length < 30 && newData.child('a').isNumber() && newData.child('d').isNumber()", $f: { '.validate': '$f.length == 1 && (newData.isNumber() || newData.isString() && newData.val().length < 200)' } } } },
  owners: { $u: { '.write': `${A} && $u == auth.uid && newData.val() == '${own}'` } }
} } } }, null, 1));
