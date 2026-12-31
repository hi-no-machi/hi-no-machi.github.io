// node rules-open.js <作った人の鍵> → だれでも来られる街の Firebase に貼るルール
// 家族の街（rules.js）は「合言葉を知っている人は仲間」という前提。こちらは知らない人が来るので、自分の物しか書けない
//  keys/{pid}＝持ち主の番号と、その人だけの鍵（読めない）。mem/{pid}/{ログイン}＝鍵を示して通った端末。M(p) は「この端末は p の持ち主か」
const own = process.argv[2]; if (!/^[a-z0-9]{16,40}$/.test(own || '')) throw Error('作った人の鍵');
const W = "root.child('worlds/open')", A = 'auth != null', O = `${W}.child('owners/' + auth.uid).exists()`, pid = v => `${v}.matches(/^[a-z0-9-]+$/) && ${v}.length >= 3 && ${v}.length < 61`;
const M = p => `${W}.child('mem/' + ${p} + '/' + auth.uid).exists()`, nv = k => `newData.child('${k}').val()`, ov = k => `data.child('${k}').val()`, same = l => l.map(k => `${nv(k)} == ${ov(k)}`).join(' && ');
const NEW = '!data.exists() && newData.exists()', DEL = 'data.exists() && !newData.exists()', by = "newData.child('p').isString() && " + M(nv('p')), str = (k, n) => `newData.child('${k}').isString() && newData.child('${k}').val().length < ${n}`, only = l => ({ $f: { '.validate': `$f.matches(/^(${l})$/)` } });
const T = "newData.child('t').isNumber() && newData.child('t').val() < now + 600000", DAY = 864e5;
const who = { '.validate': "newData.hasChildren(['n', 'p', 'i']) || newData.hasChildren(['n', 'p'])", n: { '.validate': 'newData.isString() && newData.val().length < 20' }, p: { '.validate': `newData.isString() && ${pid('newData.val()')}` }, i: { '.validate': 'newData.isString() && newData.val().length < 61' }, $o: { '.validate': false } };
const f = (l, x = {}) => ({ ...x, ...only(l) }), id = l => ({ '.validate': `$d.length < 80 && ${l}` });
console.log(JSON.stringify({ rules: { '.read': false, '.write': false, worlds: { open: {
  // 今いる人。名乗る番号（i）は、自分の物だけ
  room: { '.read': A, $p: { '.write': `${A} && $p.beginsWith(auth.uid + '_')`, i: { '.validate': `newData.isString() && ${W}.child('mem/' + newData.val().replace('"', '') + '/' + auth.uid).exists()` }, $f: { '.validate': '$f.length == 1 && newData.isString() && newData.val().length < 4000' } } },
  mv: { $k: { $t: { '.read': A, '.write': `${A} && auth.uid.beginsWith($k) && $t.length < 5`, '.validate': "newData.isString() && newData.val().length < 80" } } }, // 近くの人の細かい動き（rules.js と同じ）
  duo: { $r: { '.read': `${A} && $r.length >= 12 && $r.length < 40`, $p: { '.write': `${A} && $p.beginsWith(auth.uid + '_')`, $f: { '.validate': "$f.length == 1 && newData.isString() && newData.val().length < 12000" } } } }, // 2人で潜る洞窟（rules.js と同じ）
  db: { '.read': A,
    homes: { '.indexOn': ['v'], $d: { '.write': `${A} && ${M('$d')}`, ...id(`${str('n', 20)} && ${str('b', 15000)} && ${str('u', 15000)} && ${str('p', 30000)} && newData.child('t').isNumber() && newData.child('v').isNumber() && newData.child('v').val() < now + 600000`), ...f('n|hn|b|u|p|t|v', { hn: { '.validate': 'newData.isString() && newData.val().length < 20' } }) } },
    duels: { '.indexOn': ['t'], $d: { '.write': `${A} && ${M('$d')}`, ...id(`${str('n', 20)} && ${T} && ${str('a', 2000)}`), ...f('n|h|a|t', { h: { $i: { '.validate': '$i.length < 3 && newData.isString() && newData.val().length < 40' } } }) } },
    // 出した人だけが置ける。もらえるのは1人だけで、ほかの所は書きかえられない。消せるのは、置いた人か、受け取りが済んで長くたったとき
    shelf: { '.indexOn': ['t', 'p', 'to'], $d: { '.write': `${A} && (${NEW} && ${by} && !newData.child('w').exists() || data.exists() && newData.exists() && !data.child('w').exists() && ${M(nv('w/p'))} && (!data.child('to').exists() || ${ov('to')} == ${nv('w/p')}) && ${same(['k', 'n', 'p', 't', 'shop', 'y', 'g', 'to', 'tn', 'i', 'm'])} || ${DEL} && (${M(ov('p'))} || data.child('w').exists() && ${ov('t')} < now - ${7 * DAY}))`,
      ...id(`${str('n', 20)} && ${T} && (${str('k', 20)} || ${str('i', 20)} && ${str('to', 61)})`), ...f('k|n|p|t|shop|y|g|to|tn|i|m', { w: who, y: { '.validate': 'newData.isString() && newData.val().length < 12' }, tn: { '.validate': 'newData.isString() && newData.val().length < 20' }, shop: { '.validate': 'newData.val() == 1' }, g: { '.validate': 'newData.val() == 1' }, m: { '.validate': 'newData.isNumber()' } }) } },
    replies: { '.indexOn': ['to', 'p'], $d: { '.write': `${A} && (${NEW} && ${by} || ${DEL} && (${M(ov('to'))} || ${M(ov('p'))} || ${ov('t')} < now - ${14 * DAY}))`, ...id(`${str('n', 20)} && ${str('to', 61)} && ${T}`), ...f('n|p|to|t', { w: { '.validate': 'newData.isNumber()' }, g: { '.validate': 'newData.isString() && newData.val().length < 40' } }) } },
    lights: { $d: { '.write': `${A} && ${NEW} && ${by}`, ...id(`${str('n', 20)} && ${T}`), ...f('n|p|t') } },
    gifts: { $d: { '.write': `${A} && ${NEW} && ${by}`, ...id(`${str('n', 20)} && ${str('b', 12)} && ${str('k', 12)} && newData.child('c').isNumber() && newData.child('c').val() >= 1 && newData.child('c').val() <= 20 && ${T}`), ...f('b|k|c|n|p|t') } },
    // 長い夜の傷。いたずらで壊し続けられないよう、同じ建物に付くのは20時間に1度まで。直すのは1度だけ
    hurt: { $d: { '.write': `${A} && newData.exists() && (newData.child('f').exists() ? data.exists() && !data.child('f').exists() && ${M(nv('f/p'))} && ${same(['l', 'i', 't'])} : (!data.exists() || ${ov('t')} < now - ${20 * 36e5}) && ${nv('t')} > now - 600000)`, '.validate': `$d.matches(/^b[0-7]$/) && newData.child('l').isNumber() && ${nv('l')} >= 0 && ${nv('l')} <= 3 && ${str('i', 61)} && ${T}`, ...f('l|i|t', { f: who }) } }
  },
  lock: { $d: { '.read': A, '.write': `${A} && $d.length < 90`, '.validate': "newData.child('h').isString() && newData.child('h').val().length < 130 && newData.child('x').isNumber()", ...only('h|x') } },
  saves: { $s: { '.read': `${A} && $s.length >= 24`, '.write': `${A} && $s.length >= 24 && $s.length < 61 && newData.exists()`, '.validate': "newData.child('d').isString() && newData.child('d').val().length < 400000 && newData.child('t').isNumber()", ...only('d|t') } },
  keys: { $u: { '.write': `${A} && !data.exists()`, '.validate': `${pid('$u')} && newData.isString() && newData.val().length == 64 && newData.val().matches(/^[0-9a-f]+$/)` } },
  mem: { $q: { $u: { '.write': `${A} && $u == auth.uid && newData.exists() && newData.val() == ${W}.child('keys/' + $q).val()` } } },
  // 困ったことの知らせ。1人1回。作った人は mod で、霧をかける（h）、晴らす（o）を決める
  rep: { '.read': A, $q: { $u: { '.write': `${A} && $u == auth.uid`, '.validate': `${pid('$q')} && newData.child('k').isNumber() && ${T}`, ...only('k|t') } } },
  mod: { '.read': A, $q: { '.write': `${A} && ${O}`, '.validate': `${pid('$q')} && newData.val().matches(/^[ho]$/)` } },
  use: { '.read': `${A} && ${O}`, '.write': `${A} && ${O} && !newData.exists()`, $u: { $d: { '.write': `${A} && $u == auth.uid && $d.length == 10 && newData.exists()`, '.validate': "newData.child('n').isString() && newData.child('n').val().length < 30 && newData.child('a').isNumber() && newData.child('d').isNumber()", $f: { '.validate': '$f.length == 1 && (newData.isNumber() || newData.isString() && newData.val().length < 200)' } } } },
  owners: { $u: { '.write': `${A} && $u == auth.uid && newData.val() == '${own}'` } }
} } } }, null, 1));
