// node rules.js <合言葉> → Firebase に貼るルール
const w = process.argv[2], own = process.argv[3]; if (!/^[a-z0-9]{16,40}$/.test(own || '')) throw Error('作った人の鍵'); if (!/^[a-z0-9]{16,40}$/.test(w || '')) throw Error('合言葉'); const cols = 'gifts|shelf|homes|duels|replies|lights|hurt|yard|yops', A = 'auth != null', O = `root.child('worlds/${w}/owners/' + auth.uid).exists()`;
console.log(JSON.stringify({ rules: { '.read': false, '.write': false, worlds: { [w]: {
  room: { '.read': A, $p: { '.write': `${A} && $p.beginsWith(auth.uid + '_')`, $f: { '.validate': "$f.length == 1 && newData.isString() && newData.val().length < 4000" } } },
  duo: { $r: { '.read': `${A} && $r.length >= 12 && $r.length < 40`, $p: { '.write': `${A} && $p.beginsWith(auth.uid + '_')`, $f: { '.validate': "$f.length == 1 && newData.isString() && newData.val().length < 12000" } } } },
  mv: { $k: { $t: { '.read': A, '.write': `${A} && auth.uid.beginsWith($k) && $t.length < 5`, '.validate': "newData.isString() && newData.val().length < 80" } } }, // 近くの人の細かい動き。$k はIDの頭、$t は画面ごとの印。まとめては読めない。書けるのは本人だけ
  db: { '.read': A, $c: { '.validate': `$c.matches(/^(${cols})$/)`, $d: { '.write': `${A} && $d.length < 80`, '.validate': "newData.hasChildren()", $f: { '.validate': "$f.length < 8 && (!newData.isString() || newData.val().length < 30000)" } } } },
  lock: { $d: { '.read': A, '.write': `${A} && $d.length < 90`, '.validate': "newData.child('h').isString() && newData.child('x').isNumber()" } },
  saves: { $s: { '.read': `${A} && $s.length >= 24`, '.write': `${A} && $s.length >= 24 && $s.length < 61 && newData.exists()`, '.validate': "newData.child('d').isString() && newData.child('d').val().length < 400000 && newData.child('t').isNumber()" } },
  use: { '.read': `${A} && ${O}`, '.write': `${A} && ${O} && !newData.exists()`, $u: { $d: { '.write': `${A} && $u == auth.uid && $d.length == 10 && newData.exists()`, '.validate': "newData.child('n').isString() && newData.child('n').val().length < 30 && newData.child('a').isNumber() && newData.child('d').isNumber()", $f: { '.validate': "$f.length == 1 && (newData.isNumber() || newData.isString() && newData.val().length < 200)" } } } },
  owners: { $u: { '.write': `${A} && $u == auth.uid && newData.val() == '${own}'` } }
} } } }, null, 1));
