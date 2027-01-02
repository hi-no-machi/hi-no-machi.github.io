// ===== ゲームのルール（画面とは切り離してある）=====
const Core = (() => {
  const W = 34, H = 26, LAST = 30, HOARD = [3, 10, 20], QUIET = 29, DEEP = 100, NEST = .03, SLABS = [2, 5, 8, 12, 16, 20]; // 宝のある階、敵のいない静かな階、石板のある階
  const eff = d => S?.deep ? 2.5 + d * .36 : d < 4 ? d : 3 + (d - 3) * .58, last = () => S?.deep ? DEEP : LAST; // 階の数字を「きびしさ」に直す。深い洞窟は、ゆるやかに長く続く
  const DIRS = [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
  const at = (x, y) => y * W + x;
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

  // c: 種類  food: 満腹度  pow: 攻撃力  def: 守り  w: 出やすさ  from: 何階から落ちているか  sk: 特別な力
  const ITEMS = {
    maru:    { n:'まるパン', c:'bread', food:50, w:5, d:'満腹度が50回復する。素朴でうまい。' },
    kinoko:  { n:'光るキノコパン', c:'bread', food:25, w:3, d:'満腹度25回復。この階の地図、道具、わなが全部見える。まぶしい光で、かげは眠り、化けた物は正体をあらわす。' },
    chikara: { n:'力こぶくるみパン', c:'bread', food:25, w:3, d:'満腹度25回復。40ターンの間、攻撃力が4上がる。' },
    brioche: { n:'ふわふわブリオッシュ', c:'bread', food:25, w:2, d:'満腹度25回復。HPが全部回復する。' },
    baguette:{ n:'コチコチバゲット', c:'weapon', pow:3, food:40, w:4, d:'攻撃力+3の武器。困ったら食べられる（満腹度40回復）。' },
    stick:   { n:'木のめん棒', c:'weapon', pow:2, w:5, d:'攻撃力+2の武器。手になじむ。' },
    peel:    { n:'窯の長ヘラ', c:'weapon', pow:3, sk:'reach', w:5, d:'攻撃力+3の武器。2マス先の敵にも届く。' },
    sword:   { n:'鉄の剣', c:'weapon', pow:6, w:3, d:'攻撃力+6の武器。鍛冶屋の自信作。' },
    kama:    { n:'三日月の鎌', c:'weapon', pow:5, sk:'wide', w:4, from:3, d:'攻撃力+5。正面と、その両どなりの敵をまとめて斬る。' },
    hammer:  { n:'石割りの大づち', c:'weapon', pow:8, sk:'stone', w:4, from:4, d:'攻撃力+8。石や土でできた敵には1.5倍きく。' },
    csword:  { n:'水晶の剣', c:'weapon', pow:11, sk:'crit', w:4, from:5, d:'攻撃力+11。5回に1回、2倍の一撃が出る。' },
    fsword:  { n:'火ふきの剣', c:'weapon', pow:14, sk:'fire', w:4, from:7, d:'攻撃力+14。ときどき火が噴き出して、追加で10ダメージ。' },
    msword:  { n:'月明かりの剣', c:'weapon', pow:19, sk:'sure', w:3, from:9, d:'攻撃力+19。決して空ぶりしない。' },
    lid:     { n:'鍋のふた', c:'shield', def:2, w:5, d:'守り+2の盾。台所から転がり落ちたらしい。' },
    wshield: { n:'木の盾', c:'shield', def:3, w:4, d:'守り+3の盾。軽くて扱いやすい。' },
    ishield: { n:'鉄の盾', c:'shield', def:5, w:3, from:2, d:'守り+5の盾。ずっしり頼もしい。' },
    shell:   { n:'甲羅の盾', c:'shield', def:6, sk:'trap', w:4, from:4, d:'守り+6。トゲ、落とし穴、さび水のわなが効かない。' },
    cshield: { n:'水晶の盾', c:'shield', def:9, w:4, from:5, d:'守り+9の盾。透きとおっていて、前がよく見える。' },
    mirror:  { n:'鏡の盾', c:'shield', def:10, sk:'mirror', w:4, from:7, d:'守り+10。受けたダメージの半分を、相手にはね返す。' },
    sunsh:   { n:'日だまりの盾', c:'shield', def:14, sk:'sun', w:3, from:9, d:'守り+14。体力が、いつもの3倍の速さで戻る。' },
    spear:   { n:'星くずの槍', c:'weapon', pow:22, sk:'reach', w:3, from:12, d:'攻撃力+22。2マス先の敵にも届く。' },
    dsword:  { n:'竜骨の大剣', c:'weapon', pow:27, sk:'crit', w:3, from:16, d:'攻撃力+27。5回に1回、2倍の一撃が出る。' },
    ysword:  { n:'夜明けの剣', c:'weapon', pow:34, sk:'drain', w:3, from:23, d:'攻撃力+34。あたえたダメージの一部で、体力が戻る。' },
    lsword:  { n:'灯守りの剣', c:'weapon', pow:42, sk:'sure', w:3, from:31, d:'攻撃力+42。決して空ぶりしない。' },
    scale:   { n:'竜うろこの盾', c:'shield', def:18, sk:'ward', w:3, from:14, d:'守り+18。火、氷、いかずちなど、離れた所からの力を半分にする。' },
    starsh:  { n:'星空の盾', c:'shield', def:22, sk:'calm', w:3, from:21, d:'守り+22。毒、混乱、しびれ、口封じにかからない。' },
    yshield: { n:'夜守りの盾', c:'shield', def:27, sk:'sun', w:3, from:29, d:'守り+27。体力が、いつもの3倍の速さで戻る。' },
    whet:    { n:'とぎ石', c:'tool', w:7, d:'装備している武器を+1する。まれに+3になる。' },
    oil:     { n:'みがき油', c:'tool', w:7, d:'装備している盾を+1する。まれに+3になる。' },
    moss:    { n:'さび苔', c:'tool', w:4, d:'使うと、装備している武器か盾が−1になってしまう。敵に投げると、力と守りが半分になる。' },
    fuse:    { n:'合わせ火', c:'tool', w:3, from:2, d:'装備している武器か盾に、同じ種類をもう1つ溶かしこむ。プラスの値と、特別な力を受け継ぐ。' },
    homef:   { n:'帰り火', c:'tool', w:0, from:4, d:'灯をともすと、どの階からでも、持ち物ごと街へ帰れる。' },
    star:    { n:'星の札', c:'tool', w:3, from:5, d:'見えている敵ぜんぶに、星を落とす。深い階ほど強い。' },
    ice:     { n:'氷の札', c:'tool', w:3, from:4, d:'見えている敵ぜんぶを、7ターンこおらせる。' },
    life:    { n:'命の灯', c:'tool', w:1.4, from:8, d:'持っているだけでよい。倒れたとき、1度だけ体力が全部戻る。' },
    yakuso:  { n:'薬草', c:'herb', w:11, d:'HPが18回復する。毒と混乱もなおる。' },
    taiyo:   { n:'太陽草', c:'herb', w:9, from:7, d:'HPが80回復して、最大HPが3増える。毒と混乱もなおる。' },
    nemuri:  { n:'眠り草', c:'herb', w:9, d:'敵に投げると10ターン眠らせる。自分で食べると自分が眠る。' },
    warp:    { n:'ワープ草', c:'herb', w:8, d:'食べると、この階のどこかへ飛ぶ。投げると敵を飛ばす。' },
    hi:      { n:'火ふき草', c:'herb', w:8, d:'食べると、向いている方向へ火をふく（16ダメージ）。投げても10ダメージ。' }
  };
  // 街で使う物資。持ち物の数には入らないが、倒れると失う
  const MATS = { amb:'こはく', wood:'木材', stone:'石材', crystal:'水晶', s_kinoko:'光るキノコの菌', s_nemuri:'眠り草の種', s_hi:'火ふき草の種' };
  const SEEDS = ['s_kinoko', 's_nemuri', 's_hi'];
  const MOBS = {
    slime: { n:'もちスライム', hp:7, atk:4, exp:3 },
    rat:   { n:'くすね小鬼', hp:7, atk:3, exp:4 },
    golem: { n:'石の番人', hp:24, atk:11, exp:14, slow:true, up:[6, 2.4, 3] },
    bat:   { n:'とび面', hp:14, atk:8, exp:9, flit:true, up:[4, 1.6, 3] },
    kage:  { n:'さまようかげ', hp:22, atk:11, exp:16, fast:true, up:[5, 2, 4] },
    beetle:{ n:'よろい土偶', hp:30, atk:16, exp:24, def:7, up:[6, 2.2, 5] },
    wisp:  { n:'火の玉', hp:28, atk:17, exp:28, breath:5, up:[6, 2.2, 6] },
    dragon:{ n:'地底の竜', hp:85, atk:27, exp:80, breath:4, up:[10, 3, 8] },
    slug:  { n:'さび粘菌', hp:20, atk:7, exp:12, up:[5, 1.6, 3] },
    monkey:{ n:'石なげ鬼', hp:22, atk:10, exp:18, stone:6, up:[5, 1.8, 4] },
    flute: { n:'笛ふき埴輪', hp:18, atk:6, exp:20, up:[4, 1.2, 5] },
    mimic: { n:'ものまね箱', hp:34, atk:15, exp:30, up:[7, 2.4, 4] },
    // ここから下は、階のきびしさに合わせて強さが決まる。g：[体力, 力, 経験値]の倍率
    mole:  { n:'つち鬼', g:[1, .9, 1], dbl:.3 },
    bee:   { n:'毒もや', g:[.6, .7, .9], flit:true, on:'poi' },
    boar:  { n:'石ぐるま', g:[1.2, 1.05, 1.1], charge:5 },
    leaf:  { n:'かくれ葉', g:[.8, 1.15, 1.1], inv:true },
    spore: { n:'ふらふらダケ', g:[.9, .7, .9], fixed:true, on:'conf', ray:[2, .4, .3, 'conf'] },
    frog:  { n:'ひきこみ泥', g:[1, .95, 1], pull:4 },
    snail: { n:'目ざめた化石', g:[1.2, 1, 1.2], slow:true, df:.5 },
    moth:  { n:'ふるい札', g:[.8, .7, 1], flit:true, on:'seal' },
    mother:{ n:'きのこの古母', g:[1.7, .7, 1.8], slow:true, spawn:'spore' },
    crab:  { n:'つるぎ食い', g:[1, 1, 1.1], df:.25, on:'disarm' },
    jelly: { n:'しびれアメーバ', g:[.8, .75, 1], flit:true, on:'stun' },
    puffer:{ n:'ふくれ泥', g:[.8, 1, 1.1], boom:1.7 },
    turtle:{ n:'いやし水がめ', g:[1.3, .7, 1.3], df:.35, slow:true, heal:true },
    eel:   { n:'いかずち銅鐸', g:[.95, .95, 1.2], ray:[6, .35, .7, 'bolt'] },
    hedge: { n:'とげ黒曜石', g:[1, .9, 1.1], counter:.3 },
    mantis:{ n:'二刀の骨武者', g:[.95, .95, 1.2], dbl:.45 },
    spider:{ n:'からまり糸玉', g:[.95, .9, 1.1], ray:[5, .3, 0, 'web'] },
    prism: { n:'ひかりの目', g:[.8, 1, 1.2], fixed:true, ray:[8, .5, .6, 'star'] },
    yuki:  { n:'つらら入道', g:[1.2, .95, 1.1], slow:true, ray:[6, .5, .6, 'ice'] },
    wolf:  { n:'こがらし小僧', g:[1, 1, 1.3], fast:true },
    pen:   { n:'すべる石棺', g:[.9, .9, 1.1], charge:6, on:'push' },
    sala:  { n:'火ふき土器', g:[1, 1, 1.2], fireb:true, ray:[4, .4, .7, 'fire'] },
    bomb:  { n:'パチパチ岩', g:[1.1, 1.05, 1.2], boom:2, slow:true },
    magma: { n:'とけ石スライム', g:[1.1, 1, 1], fireb:true, split:true },
    chick: { n:'よみがえり鬼火', g:[.8, .95, 1.3], fireb:true, revive:true, flit:true },
    cog:   { n:'はぐるま兵', g:[1.1, 1.05, 1.2], df:.4 },
    cannon:{ n:'からくり大砲', g:[1.1, 1.1, 1.3], fixed:true, ray:[9, .45, .8, 'shot'] },
    doll:  { n:'おどり埴輪', g:[.85, .85, 1.2], dbl:.25, on:'conf' },
    drum:  { n:'あばれ太鼓', g:[.9, .7, 1.4], drum:true },
    lantern:{ n:'灯くいちょうちん', g:[.85, .85, 1.1], flit:true, on:'hunger' },
    armor: { n:'からっぽの鎧', g:[1.1, 1.1, 1.4], df:.4, revive:true },
    ghost: { n:'壁ぬけおばけ', g:[.8, .95, 1.3], phase:true },
    cat:   { n:'こがね袋', g:[.8, .7, 1.2], fast:true, on:'amber' },
    book:  { n:'うたう本', g:[.8, .8, 1.3], on:'seal', ray:[4, .3, .2, 'seal'] },
    starl: { n:'まわる星盤', g:[1.05, 1, 1.4], fast:true, ray:[6, .2, .6, 'star'] },
    moon:  { n:'月の古鏡', g:[1, 1.05, 1.3], charge:5, on:'warp' },
    comet: { n:'ほうき星', g:[.9, 1.15, 1.4], charge:8, fireb:true },
    umbra: { n:'夜をまとう者', g:[1.4, 1.2, 1.8], on:'drain' },
    // 浅い階の、森の精
    acorn: { n:'どんぐりの精', g:[.75, .75, .8], charge:3 },
    sprout:{ n:'ふたばの精', g:[.7, .7, .75], gift:.45 },
    puff:  { n:'わたげの精', g:[.5, .6, .8], flit:true, on:'push' },
    dew:   { n:'つゆの精', g:[.7, .75, .9], ray:[4, .35, .6, 'dew'] },
    bell:  { n:'すずらんの精', g:[.7, .75, 1], on:'stun' },
    moss:  { n:'こけ玉の精', g:[1.1, .7, .9], regen:.08 },
    // 奥深くの、大きなもの
    oldtree:{ n:'うらみの古木', g:[1.8, 1.05, 2], big:1.4, slow:true, ray:[5, .35, 0, 'web'], spawn:'leaf' },
    giant: { n:'泥の大巨人', g:[2.1, 1.1, 2.4], big:1.45, slow:true, slam:[2, 1.3], pull:3 },
    idol:  { n:'四つ面の神像', g:[1.8, 1, 2.4], big:1.4, slow:true, df:.3, ray:[6, .35, .7, 'fire'], ray2:[6, .35, .7, 'bolt'] },
    gasha: { n:'がしゃ骨', g:[2, 1.1, 2.4], big:1.45, dbl:.35, slam:[1, 1.3] },
    maw:   { n:'底なしの口', g:[1.7, 1.15, 2.3], big:1.35, pull:5, on:'hunger', on2:'drain' },
    nushi: { n:'灯を待つ大主', hp:620, atk:50, exp:0 }, // 地下30階の主。動きは lordTurn
    eyes:  { n:'千の目', g:[1.6, 1, 2.3], big:1.35, ray:[7, .3, .7, 'dark'], ray2:[5, .3, 0, 'conf'] }
  };
  // きびしい階（めやすは、洞窟の14階、底なしの洞窟の18階から）で増える、2つめの技
  const MORE = { golem:{ slam:[1, 1.2] }, bat:{ ray:[5, .3, .5, 'star'] }, kage:{ on2:'seal' }, beetle:{ slam:[1, 1.1] }, wisp:{ charge:4 }, dragon:{ slam:[1, 1.2] }, slug:{ on2:'poi' }, monkey:{ on2:'push' }, flute:{ ray2:[5, .25, .3, 'seal'] }, frog:{ on2:'conf' }, snail:{ charge:3 }, moth:{ ray2:[4, .3, 0, 'web'] }, mother:{ on2:'poi' }, crab:{ slam:[1, 1.1] }, jelly:{ ray:[4, .3, .5, 'bolt'] }, puffer:{ on2:'poi' }, turtle:{ ray:[4, .35, .6, 'ice'] }, eel:{ slam:[1, 1] }, hedge:{ ray:[5, .3, .6, 'thorn'] }, mantis:{ charge:4 }, spider:{ on2:'poi' }, prism:{ ray2:[6, .3, .5, 'conf'] }, yuki:{ slam:[2, 1] }, wolf:{ on2:'stun' }, pen:{ ray:[5, .3, .5, 'ice'] }, sala:{ counter:.25 }, bomb:{ ray:[4, .3, .5, 'fire'] }, magma:{ ray:[4, .3, .6, 'fire'] }, chick:{ ray:[4, .35, .6, 'fire'] }, cog:{ slam:[1, 1.2] }, cannon:{ on2:'push' }, doll:{ ray:[3, .3, 0, 'conf'] }, drum:{ slam:[2, .8] }, lantern:{ ray:[4, .3, .6, 'fire'] }, armor:{ charge:5 }, ghost:{ on2:'conf' }, cat:{ pull:3 }, book:{ ray2:[4, .3, .4, 'conf'] }, starl:{ on2:'stun' }, moon:{ ray:[6, .3, .6, 'star'] }, comet:{ ray:[5, .3, .6, 'fire'] }, umbra:{ ray:[5, .3, .5, 'dark'], pull:4 } };
  const ADV = Object.fromEntries(Object.keys(MORE).map(k => [k, { ...MOBS[k], ...MORE[k] }])), kd = m => m.adv && ADV[m.k] || MOBS[m.k];
  const TREASURES = ['古代麦の種', '光る窯石', '王さまのめん棒', '月色の酵母', '地底湖の塩', '水底の鐘', '眠る火種', 'はじまりの灯', // 0〜4は3階、5と6は10階、7は20階
    '根っこの冠', '笑うきのこ', '湖の真珠', '虹のプリズム', 'とけない雪', '火山の心臓', '止まらない時計', '沈んだ街の表札', '落ちてきた星', '夜明けの種', // 8〜17は、底なしの洞窟の10階ごと
    '大主の寝息']; // 18は、地下30階の主から。並びの番号は変えない（持っている人の宝が、別の物になる）
  // 1つの階で初めて会う敵は、2種類まで（地下1階だけ3種類）。1〜28階に散らしてある。29階に敵はいない。30階は主だけ
  // どの敵が、どこに出るか。m：洞窟の[最初の階, 最後の階, 出やすさ]　z：底なしの洞窟の[最初の層, 最後の層]（1層は10階）
  const WHERE = {
    slime:{ m:[1, 5, 2], z:[0, 1] }, rat:{ m:[2, 7, 2], z:[0, 1] }, golem:{ m:[4, 10, 1.3], z:[3, 6] }, bat:{ m:[4, 9, 2], z:[0, 3] }, kage:{ m:[9, 28, 2.4], z:[7, 9] }, beetle:{ m:[11, 17, 1.8], z:[3, 5] }, wisp:{ m:[16, 22, 2], z:[5, 7] }, dragon:{ m:[20, 28, 1.6], z:[5, 9] }, slug:{ m:[5, 10, 1.4], z:[1, 2] }, monkey:{ m:[7, 13, 1.6], z:[1, 3] }, flute:{ m:[8, 14, 1], z:[0, 8] },
    mole:{ m:[6, 11, 2.4], z:[0, 0] }, bee:{ m:[6, 11, 2], z:[0, 1] }, boar:{ m:[8, 13, 2], z:[0, 1] }, leaf:{ m:[7, 12, 1.8], z:[0, 1] }, spore:{ m:[9, 14, 1.4], z:[1, 1] }, frog:{ m:[10, 15, 2], z:[1, 2] }, snail:{ m:[10, 15, 1.6], z:[1, 2] }, moth:{ m:[13, 18, 1.4], z:[1, 1] }, mother:{ m:[14, 18, .8], z:[1, 1] },
    crab:{ m:[11, 16, 2], z:[2, 2] }, jelly:{ m:[12, 17, 1.8], z:[2, 2] }, puffer:{ m:[12, 17, 1.6], z:[2, 2] }, turtle:{ m:[14, 19, 1.2], z:[2, 2] }, eel:{ m:[15, 20, 1.4], z:[2, 2] }, spider:{ m:[15, 20, 1.6], z:[3, 4] }, hedge:{ m:[16, 21, 1.8], z:[3, 3] }, mantis:{ m:[17, 23, 2], z:[3, 4] }, prism:{ z:[3, 3] },
    yuki:{ z:[4, 4] }, wolf:{ m:[21, 26, 1.8], z:[4, 5] }, pen:{ z:[4, 4] }, sala:{ m:[18, 24, 2], z:[5, 5] }, bomb:{ m:[19, 24, 1.5], z:[5, 5] }, magma:{ m:[21, 26, 1.4], z:[5, 5] }, chick:{ z:[5, 6] }, cog:{ z:[6, 6] }, cannon:{ z:[6, 6] }, doll:{ z:[6, 7] }, drum:{ m:[20, 25, .9], z:[6, 6] },
    lantern:{ m:[22, 28, 1.6], z:[7, 7] }, armor:{ m:[25, 28, 1.8], z:[7, 9] }, ghost:{ m:[24, 28, 1.6], z:[7, 9] }, cat:{ m:[13, 20, 1], z:[7, 8] }, book:{ m:[26, 28, 1.1], z:[7, 7] }, starl:{ z:[8, 9] }, moon:{ z:[8, 8] }, comet:{ z:[8, 9] }, umbra:{ z:[9, 9] },
    acorn:{ m:[1, 4, 1], z:[0, 0] }, sprout:{ m:[1, 5, 1.4], z:[0, 0] }, puff:{ m:[2, 6, 1.8], z:[0, 0] }, dew:{ m:[3, 7, 2], z:[0, 1] }, bell:{ m:[5, 10, 2], z:[0, 1] }, moss:{ m:[3, 8, 1.8], z:[0, 1] },
    oldtree:{ m:[17, 23, .9], z:[3, 4] }, giant:{ m:[23, 28, .9], z:[4, 6] }, idol:{ z:[5, 8] }, gasha:{ m:[27, 28, .7], z:[6, 8] }, maw:{ z:[7, 9] }, eyes:{ z:[7, 9] }
  };
  const LORDS = [['mole', '根の国の大鬼'], ['mother', '森の大いなる母'], ['crab', '湖の大剣ぐい'], ['mantis', '百本刀の骨武者'], ['yuki', '万年氷の大入道'], ['dragon', '火口の古竜'], ['cog', '時計塔の番人'], ['armor', '名を忘れた騎士'], ['starl', '天をまわす大星盤'], ['umbra', 'いちばん長い夜']]; // 底なしの洞窟の、9のつく階にいる主
  const TRAPS = { pit:'落とし穴', sleep:'眠りガス', warp:'ワープの床', spike:'トゲ', rust:'さび水' };
  const lvNeed = l => Math.round(3.2 * (l - 1) * (l + 1) + 20 * Math.max(0, l - 30) ** 2); // レベルlに必要な経験値

  let S = null, ev = [];
  const oneway = s => !!(s.deep || s.one); // 下りるだけの洞窟。one の印がない、前の版で潜りはじめた続きだけは、のぼり階段が残る
  const log = (m, c, g) => ev.push({ t:'log', m, c, g }); // g は拾った物の [名前, 数]。画面では1行にまとまる
  const F = () => S.floors[S.depth - 1];
  const uid = () => ++S.seq;
  const newItem = (k, b, g) => ({ id: uid(), k, b: !!b, ...(g ? { p: g.p || 0, s: g.s?.slice() } : {}) });
  const gear = it => ['weapon', 'shield'].includes(ITEMS[it.k]?.c), plusT = it => it.u ? '？' : it.p ? (it.p > 0 ? '+' : '−') + Math.abs(it.p) : ''; // u：装備するまで、プラスがわからない
  const lot = (m, e) => { const n = m === 'wood' || m === 'stone' ? e < 2 ? 1 : Math.min(5, 2 + (e >> 2)) : m === 'crystal' ? Math.min(3, 1 + (e >> 3)) : 1; return n > 1 ? { ...newItem(m), n } : newItem(m); }; // 落ちている資材。1か所に落ちている数
  const name = it => MATS[it.k] || ITEMS[it.k].n + plusT(it);
  const mn = m => m.boss || MOBS[m.k].n;
  const found = (k, d) => { const it = newItem(k); if (gear(it)) { const r = Math.random(); it.p = r < .14 ? -1 - rnd(2) : r < .5 ? 0 : r < .8 ? 1 : r < .94 ? 2 : 3; if (it.p > 0) it.p += rnd(1 + (d / 3 | 0)); it.u = 1; } return it; };
  const has = (it, s) => !!it && (ITEMS[it.k].sk === s || !!it.s?.includes(s));

  let genD = 1;
  function randomKind(only) {
    const d = S ? genD : 1, w = k => { const K = ITEMS[k], f = K.from || 1; return d < f || only && K.c !== 'weapon' && K.c !== 'shield' ? 0 : K.pow || K.def ? K.w * (d - f > 4 ? .15 : d - f > 2 ? .5 : 1) : K.w; }; // 深い階では、弱い武器と盾は出にくくなる
    const ks = Object.keys(ITEMS); let r = Math.random() * ks.reduce((a, k) => a + w(k), 0);
    return ks.find(k => (r -= w(k)) < 0) || 'yakuso';
  }

  // 帰り火は、1回の冒険に1つ。だれかが持っている間は、もう出ない。使わずになくすと（置いてきた、盗まれたまま下りた）、次の決まった階でまた出る。持ち物を見るだけなので、印は保存しない
  const lit = () => !!S && [S.p, ...(S.ps || []).filter((q, i) => !S.gone?.[i]).map(q => q.p)].some(p => p?.inv?.some(i => i.k === 'homef'));
  const light = (f, p) => { f.items = f.items.filter(o => o.it.k !== 'homef'); dropItem(f, p.x, p.y, newItem('homef')); }; // 足元にともす。同じ階に2つは置かない
  const heap = l => l.reduce((a, it) => { const o = a.find(q => q.k === it.k); if (o) o.n = (o.n || 1) + (it.n || 1); else a.push(it); return a; }, []); // 同じ資材は、数を変えずに1か所へまとめる

  // ----- 階をつくる -----
  function gen(depth, opt) {
    if (!S?.deep && depth === LAST) return hall(depth);
    const e = genD = eff(depth), deep = !!S?.deep, rest = deep && depth % 10 === 0, end = last(), quiet = !deep && depth === QUIET;
    const t = Array(W * H).fill(0), rm = Array(W * H).fill(-1), cells = [];
    const order = [...Array(9).keys()].sort(() => Math.random() - .5), small = new Set(order.slice(0, 1 + rnd(3)));
    const nest = depth > 3 && !rest && (deep ? depth % 10 !== 9 : depth < QUIET && depth !== 19 && !HOARD.includes(depth)) && (opt.nest || Math.random() < NEST) ? pick([0, 1, 3, 4, 6, 7]) : -1, inN = c => nest >= 0 && (c === nest || c === nest + 1); // ごくたまにある「ねぐら」。横にならんだ2部屋ぶんを、1つの広い部屋にする
    if (nest >= 0) { small.delete(nest); small.delete(nest + 1); }
    for (let c = 0; c < 9; c++) {
      const cx = c % 3, cy = (c / 3) | 0, s = small.has(c);
      const w = s ? 1 : 4 + rnd(5), h = s ? 1 : 3 + rnd(4);
      const r = { x: cx * 11 + 1 + rnd(10 - w), y: cy * 8 + 1 + rnd(8 - h), w, h, s };
      cells.push(r);
      for (let y = r.y; y < r.y + h; y++) for (let x = r.x; x < r.x + w; x++) { t[at(x, y)] = s ? 2 : 1; if (!s) rm[at(x, y)] = c; }
    }
    const dig = (x, y) => { if (!t[at(x, y)]) t[at(x, y)] = 2; };
    const join = (a, b, hor) => {
      const A = cells[a], B = cells[b];
      if (hor) {
        const x0 = A.x + A.w, x1 = B.x - 1, y0 = A.y + rnd(A.h), y1 = B.y + rnd(B.h), m = x0 + rnd(x1 - x0 + 1);
        for (let x = x0; x <= m; x++) dig(x, y0);
        for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) dig(m, y);
        for (let x = m; x <= x1; x++) dig(x, y1);
      } else {
        const y0 = A.y + A.h, y1 = B.y - 1, x0 = A.x + rnd(A.w), x1 = B.x + rnd(B.w), m = y0 + rnd(y1 - y0 + 1);
        for (let y = y0; y <= m; y++) dig(x0, y);
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) dig(x, m);
        for (let y = m; y <= y1; y++) dig(x1, y);
      }
    };
    const edges = [];
    for (let c = 0; c < 9; c++) { if (c % 3 < 2) edges.push([c, c + 1, true]); if (c < 6) edges.push([c, c + 3, false]); }
    const par = [...Array(9).keys()], root = i => par[i] === i ? i : root(par[i]);
    edges.sort(() => Math.random() - .5); let doors = 0; if (nest >= 0) edges.sort((a, b) => (inN(a[0]) || inN(a[1])) - (inN(b[0]) || inN(b[1]))); // ねぐらは最後につなぐ。だから、通らなくても必ず下り階段へ行ける
    edges.forEach(([a, b, h]) => {
      if (inN(a) || inN(b)) { if (!(inN(a) && inN(b)) && (doors++ < 2 || Math.random() < .3)) join(a, b, h); return; } // 入り口は2つ以上
      if (root(a) !== root(b)) { par[root(a)] = root(b); join(a, b, h); } else if (Math.random() < .3) join(a, b, h);
    });
    if (nest >= 0) { const A = cells[nest], B = cells[nest + 1], cx = nest % 3 * 11, cy = (nest / 3 | 0) * 8, x0 = Math.min(A.x, cx + 3), x1 = Math.max(B.x + B.w - 1, cx + 19), y0 = Math.min(A.y, B.y, cy + 2), y1 = Math.max(A.y + A.h, B.y + B.h, cy + 7) - 1; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { t[at(x, y)] = 1; rm[at(x, y)] = nest; } cells[nest] = cells[nest + 1] = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, s: false }; }
    if (depth > 1) cells.forEach((r, c) => { if (inN(c) || r.s || r.w < 6 || r.h < 5 || Math.random() < .4) return; const x0 = r.x + 2, y0 = r.y + 2, w = r.w - 4, h = r.h - 4; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) t[at(x0 + x, y0 + y)] = 3; }); // 部屋のまん中の水たまり。まわりは必ず歩ける
    const f = { t, rm, seen: Array(W * H).fill(0), items: [], mobs: [], traps: [], tre: null, up: null, down: null, spawn: 0 };
    const used = new Set();
    const spot = (not = -1, only = -1) => {
      for (;;) {
        const x = rnd(W), y = rnd(H), i = at(x, y);
        if (t[i] === 1 && !used.has(i) && rm[i] !== not && (only < 0 ? nest < 0 || rm[i] !== nest : rm[i] === only)) { used.add(i); return { x, y }; }
      }
    };
    f.up = spot();
    const start = rm[at(f.up.x, f.up.y)], d = flow(f, f.up);
    let far = -1, best = -1;
    cells.forEach((r, c) => { if (!r.s && c !== start && !inN(c)) { const v = d[at(r.x, r.y)]; if (v > best) { best = v; far = c; } } });
    const goal = spot(-1, far);
    if (rest || !deep && HOARD.includes(depth)) f.tre = goal; if (depth < end) f.down = f.tre ? spot(start) : goal; if (rest || quiet) { f.calm = 1; f.rest = { ...spot(start), used: 0 }; }
    for (let i = 0; i < (depth < 4 ? 4 : 5); i++) f.items.push({ ...spot(), it: found(randomKind(), e) });
    if (depth > 1 && Math.random() < .55) f.items.push({ ...spot(), it: found(randomKind(true), e) });
    if (!lit() && (!deep && [...(S?.one ? [3] : []), 6, 13, 17, 23, 27].includes(depth) || deep && depth % 10 === 5)) f.items.push({ ...spot(), it: newItem('homef') }); // のぼり階段がないので、持っていなければ必ず1つ落ちている。10階と20階は、宝を取ったときに出る
    if (deep ? depth % 3 : depth === 2 || depth > 3) f.items.push({ ...spot(), it: newItem('maru') }); // 確実に落ちている食べ物はここだけ
    const ms = [['wood', 'wood', 'stone', pick(['wood', 'stone'])], ['stone', 'wood', 'crystal', pick(SEEDS)], ['crystal', 'crystal', 'stone', pick(SEEDS)]][Math.min(3, depth) - 1]; if (depth > 3) ms.push(pick(['wood', 'stone'])); // 深い階ほど、家の材料が多い
    for (const it of heap(ms.map(m => lot(m, e)))) f.items.push({ ...spot(), it });
    if (depth === 2 && opt.camp) f.camp = { ...spot(start), used: 0 }; // 工務店が建てた休憩所
    // 特別な部屋：同じ階に2つまで
    const free = cells.map((r, c) => c).filter(c => !cells[c].s && c !== start && c !== far && !inN(c) && cells[c].w * cells[c].h >= 16).sort(() => Math.random() - .5), into = c => { for (let n = 0; n < 300; n++) { const r = cells[c], x = r.x + rnd(r.w), y = r.y + rnd(r.h), i = at(x, y); if (t[i] === 1 && !used.has(i)) { used.add(i); return { x, y }; } } return null; };
    if (depth > 1 && free.length && (opt.shop || rest || quiet || Math.random() < .2)) { const c = free.pop(), k = into(c); f.shop = { c, ...k }; for (let i = 0; i < 5; i++) { const q = into(c); if (!q) break; const it = i ? found(i < 3 ? pick(['whet', 'oil', 'yakuso', 'maru', 'warp', 'fuse', 'brioche']) : randomKind(true), e + 1) : newItem(depth > 3 && !lit() && !f.items.some(o => o.it.k === 'homef') ? 'homef' : 'brioche'); it.u = 0; if (it.p < 0) it.p = 0; f.items.push({ ...q, it, price: price(it) }); } }
    if (!deep && SLABS.includes(depth)) f.slab = spot(start); // 古い石板
    if (depth > 3 && free.length && (opt.altar || Math.random() < (deep ? .1 : .13))) { const q = into(free.pop()); if (q) f.altar = { ...q, used: 0 }; }
    if (nest >= 0) { // ねぐらの中身。逃げられなくなる敵（速い、しびれさせる、引きよせる、とても大きい、など）は入れない。入り口のそばには寝かせない
      f.house = { c: nest, on: 0, big: 1 }; const gate = []; t.forEach((v, i) => { const x = i % W, y = i / W | 0; if (v && rm[i] !== nest && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => rm[at(x + a, y + b)] === nest)) gate.push({ x, y }); });
      const ks = nestKinds(depth), bed = () => { for (let n = 0; n < 200; n++) { const q = into(nest); if (!q) return null; if (gate.every(g => cheb(g, q) > (n < 120 ? 3 : 1))) return q; used.delete(at(q.x, q.y)); } return null; }, n = Math.min(12, 7 + (e >> 1));
      for (let i = 0; i < n; i++) { const q = bed(); if (q) addMob(f, depth, q, true, ks[i % ks.length]).hs = 1; }
      const lay = it => { const q = into(nest); if (q) f.items.push({ ...q, it }); }; for (let i = 0; i < 9; i++) { let k; do k = randomKind(i < 3); while (k === 'homef'); lay(found(k, e + 1)); } for (let i = 0; i < 2; i++) lay({ ...newItem('amb'), n: 20 + rnd(20 + e * 12 | 0) + (e * 6 | 0) }); lay(lot(pick(['wood', 'stone', 'crystal']), e)); // この階にふつうに落ちている道具とは別
    }
    if (nest < 0 && depth > 2 && !rest && !quiet && free.length && (opt.house || Math.random() < .13)) { const c = free.pop(); f.house = { c, on: 0 }; for (let i = 0; i < Math.min(8, 4 + (e >> 1)); i++) { const q = into(c); if (q) addMob(f, depth, q, true).hs = 1; } for (let i = 0; i < 6; i++) { const q = into(c); if (q) f.items.push({ ...q, it: found(randomKind(i < 2), e + 1) }); } }
    for (let i = 0, c = 1 + rnd(3); i < c; i++) f.items.push({ ...spot(), it: { ...newItem('amb'), n: Math.round(1.5 * (10 + rnd(12 + e * 9 | 0) + (e * 4 | 0))) } });
    if (depth > 3 && !rest && !quiet && Math.random() < Math.min(.5, .28 + e * .02)) { const m = addMob(f, depth, spot(start), true, 'mimic'); m.hide = pick(['whet', 'fuse', 'brioche', 'sword', 'cshield']); }
    if (!rest && !quiet) for (let i = 0; i < Math.min(9, 3 + depth); i++) {
      const p = spot(start), ks = [...(depth < end && !(deep && depth % 10 === 9) && !(S?.one && depth === 3) ? ['pit'] : []), 'sleep', 'warp', 'spike', ...(depth > 2 ? ['rust'] : [])];
      f.traps.push({ ...p, k: pick(ks), on: 0 });
    }
    if (!rest && !quiet) for (let i = 0; i < (nest < 0 ? Math.min(8, 3 + depth) : 4); i++) addMob(f, depth, spot(start), Math.random() < .45);
    const L = deep && depth % 10 === 9 ? LORDS[depth / 10 | 0] : !deep && depth === 19 ? ['dragon', '火守りの古竜'] : null; if (L) { const q = into(far) || spot(start), m = addMob(f, depth, q, true, L[0]); m.boss = L[1]; if (MORE[m.k]) m.adv = 1; m.hp = m.mhp = Math.round(m.hp * 2.6); m.atk = Math.round(m.atk * 1.15); }
    return f;
  }
  function hall(depth) { // 地下30階。大きな広間が1つだけ。奥に主、四すみに火皿
    const t = Array(W * H).fill(0), rm = Array(W * H).fill(-1), x0 = 9, y0 = 5, w = 15, h = 15, cx = x0 + (w >> 1); genD = eff(depth);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { if ((x === x0 || x === x0 + w - 1) && (y === y0 || y === y0 + h - 1)) continue; t[at(x, y)] = 1; rm[at(x, y)] = 4; }
    const f = { t, rm, seen: Array(W * H).fill(0), items: [], mobs: [], traps: [], tre: null, up: { x: cx, y: y0 + h - 1 }, down: null, spawn: 0, calm: 1, mark: null, fire: [[x0 + 2, y0 + 2], [x0 + w - 3, y0 + 2], [x0 + 2, y0 + h - 4], [x0 + w - 3, y0 + h - 4]].map(([x, y]) => ({ x, y, on: 1 })) };
    f.fire.forEach(q => { t[at(q.x, q.y)] = 4; }); // 4：歩けないが、向こうは見える
    for (const [x, k] of [[cx - 2, 'brioche'], [cx + 2, 'taiyo']]) f.items.push({ x, y: y0 + h - 2, it: newItem(k) });
    addMob(f, depth, { x: cx, y: y0 + 2 }, true, 'nushi').boss = MOBS.nushi.n; return f;
  }
  const price = it => { const K = ITEMS[it.k]; return Math.round((K.pow || K.def ? 30 + (K.pow || K.def) * 26 + Math.max(0, it.p || 0) * 40 : { maru: 40, brioche: 90, kinoko: 80, chikara: 90, yakuso: 45, nemuri: 50, warp: 70, hi: 60, whet: 120, oil: 120, moss: 40, fuse: 280, homef: 220 }[it.k] || 60) / 10) * 10; };
  function nestKinds(depth) { // ねぐらで一緒に眠っている仲間、3種類まで
    const l = []; for (let n = 0; n < 80 && l.length < 3; n++) { const k = addMob({ mobs: [] }, depth, { x: 0, y: 0 }, true).k, K = { ...MOBS[k], ...(eff(depth) >= 9 ? MORE[k] : 0) }, bad = [K.on, K.on2, K.ray?.[3], K.ray2?.[3]]; if (l.includes(k) || K.big || K.fast || K.spawn || K.drum || K.boom || K.pull || K.phase || K.fixed || K.inv || k === 'flute' || k === 'dragon' || bad.some(q => ['stun', 'conf', 'web', 'bolt', 'ice', 'seal'].includes(q))) continue; l.push(k); }
    return l.length ? l : ['golem'];
  }
  function addMob(f, depth, p, nap, kind) {
    const r = Math.random();
    const deep = !!S?.deep, e = eff(depth), z = Math.min(9, (depth - 1) / 10 | 0), pool = l => { const t = l.reduce((a, [, w]) => a + w, 0); let q = r * t; return (l.find(([, w]) => (q -= w) < 0) || l[0])[0]; };
    const k = kind || (deep ? pool(Object.entries(WHERE).filter(([, w]) => z >= w.z[0] && z <= w.z[1]).map(([k, w]) => [k, k === 'flute' ? .6 : k === 'mother' ? .5 : MOBS[k].big ? .75 : w.z[0] === z ? 1.6 : 1])) : depth < 4 ? pool([[['slime', 4], ['sprout', 3], ['acorn', 2.5]], [['slime', 2.5], ['sprout', 1.5], ['acorn', 1.8], ['puff', 1.8], ['rat', 2]], [['slime', 1.3], ['sprout', .8], ['acorn', .8], ['puff', 1.5], ['dew', 1.8], ['moss', 1.5], ['rat', 1.6]]][depth - 1]) : pool(Object.entries(WHERE).filter(([, w]) => w.m && depth >= w.m[0] && depth <= w.m[1]).map(([k, w]) => [k, w.m[2]])));
    const K = MOBS[k]; if (k === 'nushi') { const m = { id: uid(), k, x: p.x, y: p.y, hp: K.hp, mhp: K.hp, atk: K.atk, def: 0, nap: true, slp: 0, al: 0, loot: null, tk: 0, cd: 1 }; f.mobs.push(m); return m; }
    const m = { id: uid(), k, x: p.x, y: p.y, hp: Math.round(K.g ? K.g[0] * (6 + e * 5.2) : K.hp + (K.up ? Math.max(0, e - K.up[2]) * K.up[0] : (e - 1) * 3)), def: Math.round(K.df ? K.df * (2 + e * 1.1) : K.def || 0), nap: !!nap, slp: 0, al: 0, loot: null };
    if (e >= 9 && MORE[k]) m.adv = 1; m.mhp = m.hp; m.atk = Math.round(K.g ? K.g[1] * (3 + e * 2.1) : K.atk + (K.up ? Math.max(0, e - K.up[2]) * K.up[1] : (e - 1) * (deep ? 1.8 : 1))); f.mobs.push(m); return m;
  }

  // ----- 位置と距離 -----
  const walk = (f, x, y) => x >= 0 && y >= 0 && x < W && y < H && f.t[at(x, y)] > 0 && f.t[at(x, y)] < 3; // 3：水や溶岩。歩けないが、向こうは見えるし、物も飛びこえる
  const over = (f, x, y, nx, ny) => { const o = (a, b) => a >= 0 && b >= 0 && a < W && b < H && f.t[at(a, b)] > 0; return o(nx, ny) && (x === nx || y === ny || (o(nx, y) && o(x, ny))); };
  const canStep = (f, x, y, nx, ny) => walk(f, nx, ny) && (x === nx || y === ny || (walk(f, nx, y) && walk(f, x, ny)));
  function flow(f, g) {
    const d = Array(W * H).fill(999), q = [[g.x, g.y]]; d[at(g.x, g.y)] = 0;
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i], v = d[at(x, y)] + 1;
      for (const [dx, dy] of DIRS) if (canStep(f, x, y, x + dx, y + dy) && d[at(x + dx, y + dy)] > v) { d[at(x + dx, y + dy)] = v; q.push([x + dx, y + dy]); }
    }
    return d;
  }
  // 部屋の中は部屋全体、通路では1マス先まで見える
  function visible(f, p, x, y) {
    if (Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) <= 1) return true;
    const r = f.rm[at(p.x, p.y)];
    if (r < 0) return false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H && f.rm[at(x + dx, y + dy)] === r) return true;
    return false;
  }
  function look() {
    const f = F(), p = S.p;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (visible(f, p, x, y)) f.seen[at(x, y)] = 1;
  }
  const mate = (x, y) => !!S.ps && S.ps.some((q, i) => i !== S.at && !S.gone[i] && q.p.x === x && q.p.y === y); // 2人で潜っているとき、相棒がそこにいるか
  const mobAt = (f, x, y) => f.mobs.find(m => m.x === x && m.y === y || m.k === 'nushi' && Math.abs(m.x - x) < 2 && Math.abs(m.y - y) < 2); // 大主の体は、3マス四方
  function freeSpot(f, away) {
    const nz = f.house?.big && !f.house.on ? f.house.c : -2; // 眠っているねぐらの中へは、飛ばされない
    for (let n = 0; n < 500; n++) {
      const x = rnd(W), y = rnd(H);
      if (f.t[at(x, y)] === 1 && f.rm[at(x, y)] !== nz && !mobAt(f, x, y) && !mate(x, y) && !(S.p.x === x && S.p.y === y) && (!away || (cheb({ x, y }, S.p) > 7 && !visible(f, S.p, x, y)))) return { x, y };
    }
    return null;
  }
  function dropItem(f, x, y, it) {
    const d = flow(f, { x, y }), c = [], ok = i => walk(f, i % W, (i / W) | 0);
    d.forEach((v, i) => { if (v < 6 && ok(i)) c.push([v, i]); }); if (!c.length) f.t.forEach((v, i) => { if (ok(i)) c.push([cheb({ x: i % W, y: (i / W) | 0 }, { x, y }), i]); }); // 水の上や壁の中なら、いちばん近い床へ
    c.sort((a, b) => a[0] - b[0]);
    const same = (o, i) => o && at(o.x, o.y) === i;
    const g = c.find(([, i]) => !f.items.some(o => same(o, i)) && !same(f.up, i) && !same(f.down, i) && !same(f.tre, i) && !same(f.camp, i) && !same(f.altar, i) && !same(f.slab, i) && !same(f.rest, i) && !same(f.shop, i) && !f.traps.some(o => o.on && same(o, i)));
    if (g) f.items.push({ x: g[1] % W, y: (g[1] / W) | 0, it });
  }

  // ----- 主人公 -----
  const weapon = () => S.p.inv.find(i => i.id === S.p.wep);
  const shield = () => S.p.inv.find(i => i.id === S.p.shd), guard = () => shield() ? Math.max(0, ITEMS[shield().k].def + (shield().p || 0)) : 0;
  const lose = it => { const p = S.p; p.inv = p.inv.filter(o => o !== it); if (p.wep === it.id) p.wep = null; if (p.shd === it.id) p.shd = null; };
  const pack = f => { if (Array.isArray(f.t)) { f.t = f.t.join(''); f.seen = f.seen.join(''); f.rm = f.rm.map(v => v + 1).join(''); } }, unpack = f => { if (typeof f.t === 'string') { f.t = [...f.t].map(Number); f.seen = [...f.seen].map(Number); f.rm = [...f.rm].map(v => v - 1); } }; // 離れた階は、小さくたたんでおく
  const enter = d => { const o = S.floors[S.depth - 1]; S.depth = d; if (S.floors[d - 1]) unpack(S.floors[d - 1]); else { S.floors[d - 1] = 0; S.floors[d - 1] = gen(d, S.opt || {}); } if (o && o !== S.floors[d - 1]) { if (oneway(S)) S.floors[S.floors.indexOf(o)] = 0; else pack(o); } };
  const attack = () => 3 + S.p.lv + (weapon() ? Math.max(0, ITEMS[weapon().k].pow + (weapon().p || 0)) : 0) + (S.p.buff > 0 ? 4 : 0);
  function hurt(n, cause, from) {
    const p = S.p; if (p.dn) return; p.hp = Math.max(0, p.hp - n);
    ev.push({ t:'hit', id: 0, n, hp: p.hp, from });
    if (p.hp <= 0 && !S.over) { const l = p.inv.find(i => i.k === 'life'); if (l) { lose(l); p.hp = p.mhp; p.poi = p.conf = 0; ev.push({ t:'light' }, { t:'heal', n: p.mhp, hp: p.hp }); log('命の灯が燃えつきて、体力が全部戻った！', 'good'); return; } }
    if (p.hp <= 0 && !S.over && S.ps && awake(1 - S.at)) return down(cause);
    if (p.hp <= 0 && !S.over) { S.over = { win: false, cause, depth: S.depth }; ev.push({ t:'over' }); }
  }
  function heal(n) { const p = S.p, v = Math.min(n, p.mhp - p.hp); p.hp += v; ev.push({ t:'heal', n: v, hp: p.hp }); return v; }
  function eat(n) { S.p.food = Math.min(100, S.p.food + n); }
  function damageMob(m, n, by) {
    const f = F(); if (m.kn) return; if (m.hide) reveal(m); if (by === 'fire' && (m.k === 'wisp' || MOBS[m.k].fireb)) { m.hp = Math.min(m.mhp, m.hp + n); m.al = 12; m.nap = false; return log(`${mn(m)}は、火を吸って元気になった！`, 'bad'); } m.hp -= n; m.nap = false; m.slp = 0; m.al = 12;
    ev.push({ t:'hit', id: m.id, n });
    if (m.hp <= 0 && kd(m).revive && !m.rv) { m.rv = 1; m.hp = Math.ceil(m.mhp * .4); m.slp = 3; ev.push({ t:'zzz', id: m.id }); return log(`${mn(m)}は倒れたが、また起き上がろうとしている！`, 'bad'); }
    if (m.hp <= 0 && m.k === 'nushi') { m.hp = 1; m.kn = 1; f.mark = null; ev.push({ t:'kneel', id: m.id }); if (S.ps) ev.push({ t:'kneel', id: m.id, w: 1 - S.at }); return log('大主が、ひざをついた', 'good'); } // 倒さない。灯を分けて（share）終わる
    if (m.hp <= 0) {
      f.mobs = f.mobs.filter(o => o !== m); S.kills++;
      ev.push({ t:'die', id: m.id, k: m.k, b: m.boss ? 1 : 0 });
      log(`${mn(m)}を倒した${m.boss ? '！！' : ''}`, m.boss ? 'good' : ''); if (m.boss) { genD = eff(S.depth) + 3; dropItem(f, m.x, m.y, newItem('life')); dropItem(f, m.x, m.y, found(randomKind(true), genD)); dropItem(f, m.x, m.y, { ...newItem('amb'), n: Math.round(200 + eff(S.depth) * 40) }); } if (m.k === 'mimic') dropItem(f, m.x, m.y, (genD = eff(S.depth) + 2, found(randomKind(true), genD)));
      if (m.loot) { dropItem(f, m.x, m.y, m.loot); log(`盗まれた${name(m.loot)}を落とした`, 'good'); }
      if (MOBS[m.k].gift && Math.random() < MOBS[m.k].gift) dropItem(f, m.x, m.y, newItem(pick(['yakuso', 'yakuso', 'nemuri', 'hi', 'warp']))); else if (m.k === 'golem') { dropItem(f, m.x, m.y, newItem('stone')); if (Math.random() < .5) dropItem(f, m.x, m.y, newItem('crystal')); }
      else if (m.k === 'rat' && S.depth > 1 && Math.random() < .4) dropItem(f, m.x, m.y, newItem('crystal'));
      else if (Math.random() < (m.k === 'dragon' ? 1 : S.depth > 3 ? .16 : .12)) { genD = eff(S.depth); dropItem(f, m.x, m.y, found(randomKind(m.k === 'dragon'), genD)); }
      const e = eff(S.depth), K = MOBS[m.k]; const n = Math.round((K.g ? K.g[2] * (6 + e * 3.2) : K.exp * (1 + Math.max(0, e - 3) * .12)) * (m.boss ? 6 : 1)); if (S.ps) each(() => gain(here(0) && here(1) ? Math.round(n * .7) : n)); else gain(n);
    } else if ((m.k === 'slime' || MOBS[m.k].split) && !m.boss && by !== 'fire' && m.hp >= 2 && f.mobs.length < 12 && Math.random() < .28) {
      const c = DIRS.map(([dx, dy]) => [m.x + dx, m.y + dy]).filter(([x, y]) => canStep(f, m.x, m.y, x, y) && !mobAt(f, x, y) && !mate(x, y) && !(S.p.x === x && S.p.y === y));
      if (c.length) {
        const [x, y] = pick(c), h = m.hp >> 1; m.hp -= h;
        f.mobs.push({ ...m, id: uid(), x, y, hp: h, loot: null });
        log(`${mn(m)}がちぎれて増えた！`, 'bad');
      }
    }
  }
  function gain(n) { const p = S.p; p.exp += n; while (p.exp >= lvNeed(p.lv + 1)) { p.lv++; p.mhp += 5; if (!p.dn) p.hp += 5; log(`レベル${p.lv}に上がった！`, 'good'); ev.push({ t:'lv', hp: p.hp }); } }
  function reveal(m) { m.hide = null; m.nap = false; m.al = 15; ev.push({ t:'reveal', id: m.id }); log('道具じゃない！ ものまね箱だ！', 'bad'); }
  function swing(m) {
    ev.push({ t:'atk', id: 0, x: m.x, y: m.y });
    const w = weapon(); if (Math.random() < .07 && !has(w, 'sure') && !m.nap && !m.slp) { ev.push({ t:'miss', id: m.id }); log('空ぶり…'); return; }
    let n = attack() * (.85 + Math.random() * .3); if (has(w, 'stone') && (['golem', 'beetle', 'bomb', 'cog', 'cannon', 'snail', 'armor', 'magma', 'boar', 'hedge', 'sala', 'turtle', 'flute', 'doll', 'pen', 'idol'].includes(m.k))) n *= 1.5; if (has(w, 'crit') && Math.random() < .2) { n *= 2; log('水晶がきらめいた！ 2倍の一撃！', 'good'); }
    n -= m.def || 0; if (has(w, 'fire') && m.k !== 'wisp' && Math.random() < .3) { ev.push({ t:'fire', x: m.x, y: m.y, short: 1 }); n = Math.max(1, n) + 10; }
    n = Math.max(1, Math.round(n)); damageMob(m, n); if (has(w, 'drain') && S.p.hp < S.p.mhp && !S.p.dn) S.p.hp = Math.min(S.p.mhp, S.p.hp + Math.ceil(n * .12)); if (kd(m).counter && !S.over && m.hp > 0) { log('とがった石が、手にささった！', 'bad'); hurt(Math.max(1, Math.round(cut(m.atk) * kd(m).counter)), `${mn(m)}のトゲ`, m.id); }
  }
  function stepOn() {
    const f = F(), p = S.p;
    const k = f.items.findIndex(o => o.x === p.x && o.y === p.y);
    if (k >= 0 && S.ps && f.items[k].it.b && f.items[k].it.b !== S.at + 1) f.items[k].it.b = false; // 相棒が街から持ってきた物は、ひろうと「拾った物」になる
    if (k >= 0 && f.items[k].price) log(`${name(f.items[k].it)}　${f.items[k].price}こはく。手持ちは${S.bag?.amb || 0}`);
    else if (k >= 0) {
      const o = f.items[k];
      if (MATS[o.it.k]) { f.items.splice(k, 1); S.bag = S.bag || {}; S.bag[o.it.k] = (S.bag[o.it.k] || 0) + (o.it.n || 1); ev.push({ t:'get' }); log(`${name(o.it)}を${o.it.n ? o.it.n + 'こ' : ''}手に入れた`, 'good', [name(o.it), o.it.n || 1]); }
      else if (p.inv.length >= 10) log(o.it.k === 'homef' ? '持ち物がいっぱい。何か1つ使うか置くと、帰り火を拾える' : `持ち物がいっぱい。${name(o.it)}は拾えない`, 'bad');
      else { f.items.splice(k, 1); p.inv.push(o.it); ev.push({ t:'get' }); log(o.it.k === 'homef' ? '帰り火を拾った。1回の冒険に、1つだけの灯。持ち物から使うと、いつでも街へ帰れる' : `${name(o.it)}を拾った`, 'good', o.it.k === 'homef' ? null : [name(o.it), 1]); }
    }
    if (f.tre && f.tre.x === p.x && f.tre.y === p.y) {
      S.treasure = S.deep ? TREASURES[7 + S.depth / 10] : pick(S.depth === 3 ? TREASURES.slice(0, 5) : S.depth < 20 ? TREASURES.slice(5, 7) : TREASURES.slice(7, 8)); (S.tres = S.tres || []).push(S.treasure); if (S.ps) both(q => { q.treasure = S.treasure; (q.tres ||= []).push(S.treasure); }, `相棒と、宝「${S.treasure}」を手に入れた！`); f.tre = null; const hf = !lit() && (S.deep ? S.depth === DEEP : S.depth >= 10); if (hf) light(f, p); ev.push({ t:'treasure' });
      log(`宝「${S.treasure}」を手に入れた！`, 'good'); if (!S.deep) { log(S.depth === 20 ? '地下がざわめきはじめた…。街へ帰るか、もっと下へ行くか' : '地下がざわめきはじめた…急いで街へ！', 'bad'); if (hf) log('足元に、帰り火がともった', 'good'); S.floors.forEach(g => { if (g) g.mobs.forEach(m => m.nap = false); }); }
    }
    if (f.slab && f.slab.x === p.x && f.slab.y === p.y) ev.push({ t:'slab', d: S.depth });
    if (f.rest && f.rest.x === p.x && f.rest.y === p.y) ev.push({ t:'rest' });
    if (f.altar && !f.altar.used && f.altar.x === p.x && f.altar.y === p.y) ev.push({ t:'altar' });
    if (f.camp && !f.camp.used && f.camp.x === p.x && f.camp.y === p.y) { f.camp.used = 1; each(() => { rise(); heal(999); eat(20); log('休憩所でひと息ついた。体力が全部戻った', 'good'); }); }
    const tr = f.traps.find(o => o.x === p.x && o.y === p.y);
    if (tr) {
      const safe = has(shield(), 'trap');
      if (tr.on && Math.random() < .5) { log(`${TRAPS[tr.k]}は動かなかった`); return; }
      tr.on = 1; ev.push({ t:'trap', k: tr.k });
      if (tr.k === 'sleep') { log('眠りガスだ！…ぐう', 'bad'); p.slp = 4; }
      if (tr.k === 'spike') { if (safe) log('トゲを、甲羅の盾がはじいた', 'good'); else { log('トゲがささった！', 'bad'); hurt(3 + Math.round(eff(S.depth) * 1.2), 'トゲのわな'); } }
      if (tr.k === 'rust') { const s = shield(); if (safe) log('さび水を、甲羅の盾がはじいた', 'good'); else if (s && (s.p || 0) > -5) { s.p = (s.p || 0) - 1; log(`さび水だ！ 盾がさびて、${name(s)}になった`, 'bad'); } else log('さび水をかぶった。冷たい！'); }
      if (tr.k === 'warp') { log('足元が光って飛ばされた！'); warpMe(); }
      if (tr.k === 'pit') {
        log('落とし穴！ 下の階へ落ちた', 'bad'); enter(S.depth + 1); if (!safe) hurt(3, '落とし穴');
        const q = freeSpot(F()); p.x = q.x; p.y = q.y; ev.push({ t:'floor' }); return 'moved';
      }
    }
  }
  function warpMe() { const q = freeSpot(F()); if (q) { S.p.x = q.x; S.p.y = q.y; ev.push({ t:'warp', id: 0 }); } }

  function useTool(it, to) { // 強くする道具。使えないときは減らない
    const p = S.p, w = weapon(), s = shield(), up = g => { const n = Math.random() < .1 ? 3 : 1, o = name(g); g.p = Math.min(20, (g.p || 0) + n); lose(it); ev.push({ t:'lv', hp: p.hp, s: `+${n}` }); log(`${o}が、${name(g)}になった！`, 'good'); return true; };
    if (it.k === 'whet') return w ? up(w) : (log('武器を装備していないと使えない', 'bad'), false);
    if (it.k === 'oil') return s ? up(s) : (log('盾を装備していないと使えない', 'bad'), false);
    if (it.k === 'moss') { const g = w && s ? pick([w, s]) : w || s; if (!g) { log('装備がないので、何も起きそうにない'); return false; } g.p = Math.max(-5, (g.p || 0) - 1); lose(it); ev.push({ t:'trap', k:'rust' }); log(`さびてしまった… ${name(g)}`, 'bad'); return true; }
    if (it.k === 'fuse') { const x = p.inv.find(o => o.id === to), g = x && (ITEMS[x.k].c === 'shield' ? s : w); if (!x || !gear(x) || !g || g === x) return false; const n = Math.max(0, x.p || 0), sk = [...new Set([...(g.s || []), ...(x.s || []), ITEMS[x.k].sk].filter(q => q && q !== ITEMS[g.k].sk))].slice(-3), o = name(x); lose(x); lose(it); g.p = Math.min(20, (g.p || 0) + n); g.s = sk; ev.push({ t:'lv', hp: p.hp, s: '合成' }, { t:'fire', x: p.x, y: p.y, short: 1 }); log(`${o}を溶かしこんで、${name(g)}になった！`, 'good'); return true; }
    if (it.k === 'life') { log('持っているだけで、倒れたときに助けてくれる'); return false; }
    if (it.k === 'star' || it.k === 'ice') { const l = F().mobs.filter(m => !m.hide && visible(F(), p, m.x, m.y)); if (!l.length) { log('近くに敵がいない'); return false; } lose(it); ev.push({ t:'light' }); log(it.k === 'star' ? '星がふりそそいだ！' : 'あたりがこおりついた！', 'good'); for (const m of l) { ev.push({ t:'fire', x: m.x, y: m.y, short: 1, c: it.k }); if (it.k === 'ice') { m.slp = 7; m.nap = false; } else damageMob(m, Math.round(20 + eff(S.depth) * 5), 'star'); } return true; }
    if (it.k === 'homef') { lose(it); S.over = { win: true, depth: 0 }; log('帰り火が、街までの道を照らした', 'good'); ev.push({ t:'over' }); return true; }
    return false;
  }
  function useItem(it) {
    const p = S.p, K = ITEMS[it.k];
    lose(it); ev.push({ t:'eat' }, { t:'used', k: it.k });
    if (K.food) { eat(K.food); log(`${K.n}を食べた。満腹度${p.food}`, 'good'); } else log(`${K.n}を食べた`);
    if (it.k === 'baguette') log('歯がじんじんする');
    if (it.k === 'kinoko') { F().seen.fill(1); F().traps.forEach(t => t.on = 1); log('お腹が光って、この階が全部見えた！', 'good'); for (const m of F().mobs) { if (m.k === 'mimic' && m.hide) { m.hide = null; m.al = 0; ev.push({ t:'reveal', id: m.id }); } if (m.k === 'kage' && cheb(m, p) < 10) { m.slp = 15; m.nap = false; ev.push({ t:'zzz', id: m.id }); } } ev.push({ t:'light' }); }
    if (it.k === 'chikara') { p.buff = 40; log('力がわいてきた！', 'good'); }
    if (it.k === 'brioche') heal(999);
    if (it.k === 'yakuso') { heal(18); p.poi = p.conf = 0; }
    if (it.k === 'taiyo') { p.mhp += 3; heal(80); p.poi = p.conf = 0; }
    if (it.k === 'nemuri') { p.slp = 5; log('眠ってしまった…', 'bad'); }
    if (it.k === 'warp') warpMe();
    if (it.k === 'hi') {
      const [dx, dy] = DIRS[p.dir], f = F(); let x = p.x, y = p.y, n = 0; const hits = [];
      while (n < 8 && over(f, x, y, x + dx, y + dy)) { x += dx; y += dy; n++; const m = mobAt(f, x, y); if (m && !hits.includes(m)) hits.push(m); }
      ev.push({ t:'fire', x, y }); log('火をふいた！'); hits.forEach(m => damageMob(m, 16, 'fire'));
    }
  }
  function throwItem(it, d) {
    const p = S.p, f = F(), K = ITEMS[it.k], [dx, dy] = DIRS[d]; p.dir = d;
    lose(it);
    let x = p.x, y = p.y, m = null, c = false;
    for (let n = 0; n < 8 && over(f, x, y, x + dx, y + dy) && !m && !c; n++) { x += dx; y += dy; m = mobAt(f, x, y); c = mate(x, y); }
    ev.push({ t:'throw', k: it.k, x, y }, ...(c ? [] : [{ t:'used', k: it.k }])); log(`${name(it)}を投げた`); if (c) return toss(it, x, y);
    if (m && m.hide) reveal(m);
    if (m && m.k === 'monkey' && !m.nap && !m.slp && cheb(m, p) > 1) { ev.push({ t:'throw', k: it.k, sx: m.x, sy: m.y, x: p.x, y: p.y }); log('石なげ鬼が受け止めて、投げ返してきた！', 'bad'); hurt(cut(6 + eff(S.depth)), '投げ返された物', m.id); return dropItem(f, p.x, p.y, it); }
    if (!m) return dropItem(f, x, y, it);
    const mn = m.boss || MOBS[m.k].n;
    if (K.c === 'weapon') { dropItem(f, x, y, it); return damageMob(m, Math.max(1, 4 + K.pow + (it.p || 0))); }
    if (K.c === 'shield') { dropItem(f, x, y, it); return damageMob(m, 3); }
    if (m.k === 'nushi' && it.k === 'warp') return log(`${mn}は大きすぎて、びくともしない`);
    if (m.k === 'nushi' && it.k === 'moss') { if (!m.ru) { m.ru = 1; m.atk = Math.round(m.atk * .85); } return log(`${mn}の腕が、少しさびついた`, 'good'); }
    if (it.k === 'moss') { m.atk = Math.ceil(m.atk / 2); m.def = 0; m.nap = false; ev.push({ t:'trap', k:'rust', x, y }); return log(`${mn}はさびついて、力と守りが半分になった`, 'good'); }
    if (K.c === 'tool') { log(`${mn}には、何も起きなかった`); return dropItem(f, x, y, it); }
    if (K.c === 'bread') {
      if (['golem', 'wisp', 'beetle', 'bomb', 'magma', 'cog', 'cannon', 'doll', 'armor', 'ghost', 'book', 'prism', 'comet', 'umbra', 'bat', 'flute', 'boar', 'snail', 'moth', 'turtle', 'eel', 'hedge', 'spider', 'pen', 'sala', 'chick', 'drum', 'starl', 'moon', 'moss', 'idol', 'gasha', 'eyes', 'oldtree'].includes(m.k)) { log(`${mn}はパンに興味がない`); return dropItem(f, x, y, it); }
      if (m.k === 'rat' && !m.loot) { m.loot = it; m.nap = false; return log(`${mn}はパンをくわえて逃げだした`); }
      m.slp = m.boss ? 3 : 8; m.nap = false; return log(`${mn}はパンを夢中で食べている`, 'good');
    }
    if (it.k === 'nemuri') { m.slp = m.boss ? 4 : 10; ev.push({ t:'zzz', id: m.id }); return log(`${mn}は眠った`, 'good'); }
    if (it.k === 'warp') { const q = freeSpot(f, true) || freeSpot(f); m.x = q.x; m.y = q.y; m.al = 0; ev.push({ t:'warp', id: m.id }); return log(`${mn}をどこかへ飛ばした`, 'good'); }
    if (it.k === 'hi') { ev.push({ t:'fire', x, y, short: 1 }); return damageMob(m, 10, 'fire'); }
    if (it.k === 'yakuso' || it.k === 'taiyo') { m.hp = m.k === 'nushi' ? Math.min(m.mhp, m.hp + 80) : m.mhp; m.nap = false; return log(`${mn}が元気になってしまった`, 'bad'); }
  }

  // ----- 敵の番 -----
  const cut = atk => Math.max(1, Math.round(atk * (.8 + Math.random() * .4) * .945 ** guard() * (S.deep ? 1 : .92))); // 守り1ごとに、約5.5%ずつ軽くなる。20階の洞窟だけ、敵の力を8%ゆるめてある
  // 大主の番。大きな技は、先に床が光り（f.mark）、次の番に当たる。1歩でよけられる形だけにする
  const lordHit = (m, n, w, push) => { // 床の光の中にいる人に当たる。2人なら、2人とも見る
    const f = F(), a = S.at, l = f.mark || []; f.mark = null; ev.push({ t:'crash', id: m.id, c: l, ...(S.ps ? { w: 0 } : {}) }); if (S.ps) ev.push({ t:'crash', id: m.id, c: l, w: 1 }); let hit = 0;
    for (const i of S.ps ? live() : [0]) { if (S.ps) use(i); const p = S.p; if (S.over || !l.includes(at(p.x, p.y))) continue; hit = 1; log(`${mn(m)}の大技が当たった！`, 'bad'); hurt(cut(n * w), `${mn(m)}の大技`, m.id); if (push && !S.over && !p.dn) touch(m, 'push'); }
    if (S.ps) use(a); if (!hit) log('大技をかわした！', 'good');
  };
  const tellAll = (m, c, e) => { log(m, c); if (e) ev.push({ ...e }); if (S.ps && here(1 - S.at)) { tellTo(1 - S.at, m, c); if (e) ev.push({ ...e, w: 1 - S.at }); } };
  function lordTurn(m) {
    const f = F(), p = S.p, d = cheb(m, p) - 1, NM = mn(m); if (m.kn) return; if (m.slp > 0) { m.slp--; return; }
    if (m.nap) { if (d > 6) return; m.nap = false; return tellAll(`${NM}が、大きな手を、のばしてきた！`, 'bad', { t:'rise', id: m.id }); }
    const on = f.fire.filter(q => q.on), pw = m.atk * (1 + (4 - on.length) * .08); m.tk++;
    if (!on.length) { const a = S.at; for (const i of S.ps ? live() : [0]) { if (S.ps) use(i); if (!S.over) hurt(Math.max(1, Math.round(S.p.mhp * .025)), 'こごえる寒さ'); } if (S.ps) use(a); if (S.over) return; if (m.tk % 4 === 0) log('火皿が全部消えて、こごえそうだ！ そばへ行けば、ともせる', 'bad'); }
    if (f.mark) return lordHit(m, pw, 1.5, m.ring);
    if (!m.half && m.hp <= m.mhp / 2) { m.half = 1; m.tk = 0; f.fire.forEach(q => q.on = 0); m.cd = 2; return tellAll('「……さむい」 火皿の灯が、全部消えた！', 'bad', { t:'cold', id: m.id }); }
    if (m.tk % 9 === 0 && on.length) { const q = pick(on); q.on = 0; return tellAll(`${NM}が、火皿の灯を吸いこんだ。力が強くなった！`, 'bad', { t:'suck', id: m.id, x: q.x, y: q.y }); }
    if (m.cd-- <= 0) { // 合図。光った床から、1歩はなれればよけられる
      const P = S.ps ? live().map(i => i === S.at ? S.p : S.ps[i].p) : [p], lane = (v, h) => (x, y) => P.some(q => v && x === q.x || h && y === q.y), ringF = (x, y) => Math.max(Math.abs(x - m.x), Math.abs(y - m.y)) === 2;
      const l = [P.some(q => cheb(m, q) === 2) && Math.random() < .45 && ringF, m.half && Math.random() < .5 && lane(1, 1), ...(Math.random() < .5 ? [lane(1, 0), lane(0, 1)] : [lane(0, 1), lane(1, 0)])].filter(Boolean); let c = [], ring = 0;
      for (const g of l) { c = [...f.t.keys()].filter(i => f.t[i] === 1 && Math.max(Math.abs(i % W - m.x), Math.abs((i / W | 0) - m.y)) > 1 && g(i % W, i / W | 0)); ring = g === ringF ? 1 : 0; if (P.every(q => !c.includes(at(q.x, q.y)) || DIRS.some(([x, y]) => canStep(f, q.x, q.y, q.x + x, q.y + y) && !mobAt(f, q.x + x, q.y + y) && !P.some(o => o.x === q.x + x && o.y === q.y + y) && !c.includes(at(q.x + x, q.y + y))))) break; c = []; } // だれかが1歩でよけられない形は、選ばない
      if (!c.length) { m.cd = 1; return; }
      f.mark = c; m.ring = ring; m.cd = m.half ? 1 : 2; return tellAll(ring ? `${NM}が、両腕をふり上げた！ 光った床からはなれよう！` : `${NM}が、腕を高く上げた！ 光った床からはなれよう！`, 'bad', { t:'mark', id: m.id });
    }
    if (d === 1) { ev.push({ t:'atk', id: m.id, x: p.x, y: p.y }); if (Math.random() < .1) { ev.push({ t:'miss', id: 0 }); return; } const n = cut(pw * .85); hurt(n, NM, m.id); if (has(shield(), 'mirror') && !S.over) { log('鏡の盾がはね返した！', 'good'); damageMob(m, Math.max(1, Math.round(n / 2))); } }
  }
  function kindle() { const f = F(), p = S.p; for (const q of f.fire || []) if (!q.on && cheb(q, p) < 2) { q.on = 1; tellAll('火皿に、灯をともした', 'good', { t:'relit', x: q.x, y: q.y }); } }
  function mobTurn(m, dm, step) { // step：速い敵の、2回目の動き。近づくだけで、たたかない
    if (m.k === 'nushi') return lordTurn(m); const f = F(), p = S.p, K = kd(m), d = cheb(m, p);
    if (m.hide) return; if (m.slp > 0) { if (!--m.slp && m.gz) m.gz = 0; return; }
    if (m.nap) { if (m.hs && f.house?.big && !f.house.on) return;  if (d <= 4 && Math.random() < .3) { m.nap = false; m.al = 8; } return; }
    if (m.bf > 0) m.bf--; if (K.slow && (m.tick = !m.tick)) return;
    const sees = visible(f, m, p.x, p.y);
    if (sees) m.al = 9; else if (m.al > 0) m.al--;
    const opts = DIRS.map(([dx, dy]) => ({ x: m.x + dx, y: m.y + dy })).filter(q => canStep(f, m.x, m.y, q.x, q.y) && !mobAt(f, q.x, q.y) && !mate(q.x, q.y) && !(q.x === p.x && q.y === p.y));
    const go = (val) => { if (!opts.length) return; opts.sort((a, b) => val(a) - val(b)); const v = val(opts[0]), b = opts.filter(o => val(o) === v); const q = pick(b); m.x = q.x; m.y = q.y; };
    const NM = mn(m), pw = m.atk * (m.bf > 0 ? 1.3 : 1);
    if (K.regen && !step && m.hp < m.mhp && m.al > 0) m.hp = Math.min(m.mhp, m.hp + Math.ceil(m.mhp * K.regen));
    if (m.wd && !step) { m.wd = 0; const [q, w] = K.slam; ev.push({ t:'quake', id: m.id, x: m.x, y: m.y, r: q }); if (d <= q) { log(`${NM}の大技が当たった！`, 'bad'); hurt(cut(pw * w), `${NM}の大技`, m.id); if (!S.over && Math.random() < .5) touch(m, 'push'); } else log(`${NM}の大技をかわした！`, 'good'); return; }
    if (K.slam && !step && m.al > 0 && sees && d <= K.slam[0] && Math.random() < .28) { m.wd = 1; ev.push({ t:'fuse', id: m.id, w0: 1 }); log(`${NM}が力をためている！ ${K.slam[0] + 1}歩はなれよう！`, 'bad'); return; }
    if (K.phase && m.al > 0 && !step) { const w = walk(f, m.x, m.y); if (!(w && d === 1 && canStep(f, m.x, m.y, p.x, p.y))) { const c = DIRS.map(([dx, dy]) => ({ x: m.x + dx, y: m.y + dy })).filter(q => q.x > 0 && q.y > 0 && q.x < W - 1 && q.y < H - 1 && !mobAt(f, q.x, q.y) && !mate(q.x, q.y) && !(q.x === p.x && q.y === p.y)), v = q => cheb(q, p) + (walk(f, q.x, q.y) ? 0 : cheb(q, p) < 2 ? 1.5 : .1) + Math.random() * .05; if (c.length) { const q = c.sort((a, b) => v(a) - v(b))[0]; m.x = q.x; m.y = q.y; } return; } }
    if (m.loot) { if (Math.random() < .28) return; if (d < 12) go(q => -dm[at(q.x, q.y)]); return; }
    if (K.breath && !step && sees && m.al > 0 && d > 1 && d <= K.breath && Math.random() < .4) { // まっすぐ並ぶと火をはく
      const dx = p.x - m.x, dy = p.y - m.y; if (!dx || !dy || Math.abs(dx) === Math.abs(dy)) { let x = m.x, y = m.y, ok = true; while (ok && !(x === p.x && y === p.y)) { const nx = x + Math.sign(dx), ny = y + Math.sign(dy); ok = over(f, x, y, nx, ny); x = nx; y = ny; } if (ok) { ev.push({ t:'fire', id: m.id, sx: m.x, sy: m.y, x: p.x, y: p.y }); log(`${K.n}が火をはいた！`, 'bad'); hurt(cut(m.atk * .7), `${K.n}の火`, m.id); return; } }
    }
    if (m.k === 'flute' && !step && sees && m.al > 0) { // 弱いが、放っておくと仲間を呼ぶ
      if (Math.random() < .3) { const l = f.mobs.filter(o => o !== m && !o.hide && (o.nap || o.al < 5)).slice(0, 4); l.forEach(o => { o.nap = false; o.al = 25; }); ev.push({ t:'flute', id: m.id }); log(l.length ? 'ピーヒョロロ… 笛の音で、階じゅうの敵が目をさました！' : 'ピーヒョロロ… 笛の音がひびいた', 'bad'); return; }
      if (d < 4) { go(q => -dm[at(q.x, q.y)]); return; }
    }
    if (K.stone && !step && sees && m.al > 0 && d > 1 && d <= K.stone && Math.random() < .5) { // まっすぐ並ぶと石を投げる
      const dx = p.x - m.x, dy = p.y - m.y; if (!dx || !dy || Math.abs(dx) === Math.abs(dy)) { let x = m.x, y = m.y, ok = true; while (ok && !(x === p.x && y === p.y)) { const nx = x + Math.sign(dx), ny = y + Math.sign(dy); ok = over(f, x, y, nx, ny) && !(mobAt(f, nx, ny)); x = nx; y = ny; } if (ok) { ev.push({ t:'throw', k:'stone', sx: m.x, sy: m.y, x: p.x, y: p.y }); if (Math.random() < .2) { ev.push({ t:'miss', id: 0 }); return; } hurt(cut(m.atk * .6), `${K.n}の石`, m.id); return; } }
    }
    if (m.al > 0 && !step && sees) {
      const dx = p.x - m.x, dy = p.y - m.y, line = d > 1 && (!dx || !dy || Math.abs(dx) === Math.abs(dy)), sx = Math.sign(dx), sy = Math.sign(dy), clear = by => { let x = m.x, y = m.y; while (x + sx !== p.x || y + sy !== p.y) { if (!over(f, x, y, x + sx, y + sy) || by && (!canStep(f, x, y, x + sx, y + sy) || mobAt(f, x + sx, y + sy) || mate(x + sx, y + sy))) return null; x += sx; y += sy; } return (by ? canStep : over)(f, x, y, p.x, p.y) ? { x, y } : null; };
      for (const RY of [K.ray, K.ray2]) if (RY && line && d <= RY[0] && Math.random() < RY[1] && clear()) { const [, , q, c] = RY; ev.push({ t:'fire', id: m.id, sx: m.x, sy: m.y, x: p.x, y: p.y, c }); log(`${NM}${{ fire:'が火をはいた！', ice:'が氷を飛ばした！', bolt:'のいなずま！', star:'が光を放った！', shot:'の砲撃！', web:'が糸を飛ばした！', conf:'が胞子をまいた！', seal:'の声が、口にからみつく！', dew:'がしずくを飛ばした！', thorn:'がとげを飛ばした！', dark:'の目が、闇を放った！' }[c]}`, 'bad'); if (q) hurt(cut(pw * q * (has(shield(), 'ward') ? .5 : 1)), `${NM}の${{ fire:'火', ice:'氷', bolt:'いなずま', star:'光', shot:'砲撃', dew:'しずく', thorn:'とげ', dark:'闇' }[c] || '攻撃'}`, m.id); if (!S.over) touch(m, { ice: Math.random() < .3 && 'stun', bolt: Math.random() < .25 && 'stun', web:'web', conf:'conf', seal:'seal' }[c]); return; }
      if (K.pull && line && d <= K.pull && Math.random() < .5) { const q = { x: m.x + sx, y: m.y + sy }; if (clear(true) && !mobAt(f, q.x, q.y)) { p.x = q.x; p.y = q.y; ev.push({ t:'pull', id: m.id, x: p.x, y: p.y }); log(`${NM}の手に、引きよせられた！`, 'bad'); return; } }
      if (K.charge && line && d <= K.charge && Math.random() < .6) { const q = clear(true); if (q) { m.x = q.x; m.y = q.y; ev.push({ t:'dash', id: m.id, x: q.x, y: q.y }); log(`${NM}が突っこんできた！`, 'bad'); hurt(cut(pw * 1.2), `${NM}の体当たり`, m.id); if (!S.over) touch(m, K.on || 'push'); return; } }
      if (K.heal) { const o = f.mobs.filter(q => q !== m && cheb(q, m) < 6 && q.hp < q.mhp * .8)[0]; if (o && Math.random() < .6) { o.hp = Math.min(o.mhp, o.hp + Math.ceil(o.mhp * .3)); ev.push({ t:'mheal', id: o.id }); log(`${NM}が、${mn(o)}の傷をいやした`, 'bad'); return; } }
      if (K.drum && Math.random() < .35) { const l = f.mobs.filter(q => q !== m && cheb(q, m) < 7 && !(q.bf > 0)); if (l.length) { l.forEach(q => { q.bf = 8; q.nap = false; q.al = 12; }); ev.push({ t:'flute', id: m.id, d: 1 }); log('ドンドコドン！ 太鼓の音で、まわりの敵が力づいた！', 'bad'); return; } }
      if (K.spawn && f.mobs.length < 11 && Math.random() < .16) { const q = opts[0]; if (q) { const c = addMob(f, S.depth, q, false, K.spawn); c.hp = c.mhp = Math.ceil(c.hp * .6); c.al = 9; ev.push({ t:'mheal', id: m.id }); log(`${NM}から、${MOBS[K.spawn].n}が生まれた！`, 'bad'); return; } }
      if (K.boom && d === 1) { if (!m.fz) { m.fz = 1; ev.push({ t:'fuse', id: m.id }); log(`${NM}が、大きくふくらんだ！ 離れよう！`, 'bad'); return; } }
    }
    if (m.fz && !step) { ev.push({ t:'boom', id: m.id, x: m.x, y: m.y }, { t:'die', id: m.id, k: '' }); f.mobs = f.mobs.filter(o => o !== m); log(`${NM}がはじけた！`, 'bad'); for (const o of [...f.mobs]) if (cheb(o, m) < 2 && !o.hide) damageMob(o, Math.round(m.atk * 1.5), 'boom'); if (d < 2) hurt(cut(m.atk * K.boom), `${NM}の爆発`, m.id); return; }
    if (K.flit && Math.random() < .4) { if (opts.length) { const q = pick(opts); m.x = q.x; m.y = q.y; } return; }
    if (m.al > 0 && d === 1 && canStep(f, m.x, m.y, p.x, p.y)) {
      if (step) return;
      ev.push({ t:'atk', id: m.id, x: p.x, y: p.y });
      if (Math.random() < .1) { ev.push({ t:'miss', id: 0 }); return; }
      if (m.k === 'rat' && Math.random() < .4) {
        const c = p.inv.filter(i => i.id !== p.wep && i.id !== p.shd);
        if (c.length) { m.loot = pick(c); p.inv = p.inv.filter(i => i !== m.loot); ev.push({ t:'steal', id: m.id }); log(`${name(m.loot)}を盗まれた！ 倒せば取り返せる`, 'bad'); return; }
      }
      const n = cut(pw); hurt(n, NM, m.id); if (!S.over && K.on) touch(m, K.on, n); if (!S.over && K.on2) touch(m, K.on2, n); if (!S.over && K.dbl && Math.random() < K.dbl) { ev.push({ t:'atk', id: m.id, x: p.x, y: p.y }); log(`${NM}の、すばやい2回目！`, 'bad'); hurt(cut(pw * .8), NM, m.id); } if (m.k === 'slug' && !S.over && Math.random() < .5) { const s = shield(), g = s && weapon() ? pick([s, weapon()]) : s || weapon(); if (has(s, 'trap')) log('甲羅の盾が、ねばねばをはじいた', 'good'); else if (g && (g.p || 0) > -5) { g.p = (g.p || 0) - 1; ev.push({ t:'trap', k:'rust' }); log(`ねばねばで、${name(g)}にさびてしまった！`, 'bad'); } } if (has(shield(), 'mirror') && !S.over) { log('鏡の盾がはね返した！', 'good'); damageMob(m, Math.max(1, Math.round(n / 2))); }
      return;
    }
    if (K.fixed) return;
    if (m.al > 0) { const here = dm[at(m.x, m.y)]; const o = opts.filter(q => dm[at(q.x, q.y)] <= here); if (o.length) { opts.length = 0; opts.push(...o); go(q => dm[at(q.x, q.y)]); } return; }
    if (m.gx == null || (m.x === m.gx && m.y === m.gy) || Math.random() < .03) { const g = freeSpot(f); if (!g) return; m.gx = g.x; m.gy = g.y; }
    const w = flow(f, { x: m.gx, y: m.gy }); go(q => w[at(q.x, q.y)]);
  }
  function touch(m, k, n) { // たたかれたとき、おまけに起きること
    const p = S.p, f = F(); if (!k) return; if (['poi', 'conf', 'stun', 'seal', 'web'].includes(k) && has(shield(), 'calm')) { if (Math.random() < .5) log('星空の盾が、悪い力をはらった', 'good'); return; }
    const luck = q => Math.random() < q;
    if (k === 'poi' && luck(.45)) { p.poi = 12; log('毒がまわった！ じわじわ体力が減る。薬草でなおる', 'bad'); }
    if (k === 'conf' && luck(.45)) { p.conf = 6; log('頭がくらくらする！ 思った向きに歩けない', 'bad'); }
    if (k === 'stun' && luck(.35)) { p.slp = Math.max(p.slp, 1); p.why = 1; log('しびれて動けない！', 'bad'); }
    if (k === 'web' && p.slp < 1) { p.slp = 2; p.why = 1; log('糸がからんで動けない！', 'bad'); }
    if (k === 'seal' && luck(.45)) { p.seal = 8; log('口がむずむずする！ しばらく、食べたり札を使ったりできない', 'bad'); }
    if (k === 'hunger') { p.food = Math.max(0, p.food - 7); log('灯を食べられて、お腹がすいた', 'bad'); }
    if (k === 'drain') { m.hp = Math.min(m.mhp, m.hp + (n || 0)); ev.push({ t:'mheal', id: m.id }); }
    if (k === 'disarm' && p.wep && luck(.3)) { const w = weapon(); p.wep = null; log(`${name(w)}を、はじき落とされた！ 持ち物から装備しなおそう`, 'bad'); ev.push({ t:'steal', id: m.id }); }
    if (k === 'amber' && S.bag?.amb && luck(.7)) { const g = Math.ceil(S.bag.amb * .15); S.bag.amb -= g; if (!S.bag.amb) delete S.bag.amb; m.loot = { ...newItem('amb'), n: g }; ev.push({ t:'steal', id: m.id }); log(`こはくを${g}こ盗まれた！ 倒せば取り返せる`, 'bad'); }
    if (k === 'warp' && luck(.35)) { log('月の光に飛ばされた！', 'bad'); warpMe(); }
    if (k === 'push') { const dx = Math.sign(p.x - m.x), dy = Math.sign(p.y - m.y); let c = 0; while (c < 3 && canStep(f, p.x, p.y, p.x + dx, p.y + dy) && !mobAt(f, p.x + dx, p.y + dy) && !mate(p.x + dx, p.y + dy)) { p.x += dx; p.y += dy; c++; } if (c) { ev.push({ t:'pull', id: 0, x: p.x, y: p.y }); log('はね飛ばされた！', 'bad'); } }
  }
  function endTurn() {
    if (S.ps) { spent2 = 1; return; } // 2人のときは、下の co が時間を進める
    const p = S.p;
    do {
      S.turn++;
      const f = F();
      if (S.turn % (S.depth < 4 && !S.deep ? 4 : 5) === 0) { if (p.food > 0) { p.food--; if (p.food === 20) log('お腹がすいてきた', 'bad'); if (p.food === 0) log('お腹がぺこぺこで倒れそうだ！', 'bad'); } }
      if (p.food === 0) hurt(1, '空腹'); else { p.reg = (p.reg || 0) + p.mhp / 130 * (has(shield(), 'sun') ? 3 : 1); while (p.reg >= 1) { p.reg--; if (p.hp < p.mhp && !p.dn) p.hp++; } }
      if (p.poi > 0) { p.poi--; if (p.poi % 2) { const n = Math.min(p.hp - 1, 1 + Math.round(p.mhp * .015)); if (n > 0) hurt(n, '毒'); } } if (p.conf > 0 && --p.conf === 0) log('頭がすっきりした'); if (p.seal > 0 && --p.seal === 0) log('口がきくようになった');
      if (p.buff > 0 && --p.buff === 0) log('くるみパンの力が切れた');
      if (S.over) break;
      const dm = flow(f, p);
      for (const m of [...f.mobs]) if (!S.over && f.mobs.includes(m)) { mobTurn(m, dm); if (MOBS[m.k].fast && !S.over && f.mobs.includes(m)) mobTurn(m, dm, true); }
      const rush = S.treasure && !S.deep; if (!f.calm && ++f.spawn >= (rush ? 16 : 45)) { f.spawn = 0; if (f.mobs.length < (rush ? 9 : 7)) { const q = freeSpot(f, true); if (q) addMob(f, S.depth, q).al = rush ? 30 : 0; } }
      if (p.slp > 0) { p.slp--; ev.push({ t:'zzz', id: 0, s: p.why ? '！？' : 0 }); ev.push({ t:'gap' }); }
      else { p.why = 0; break; }
    } while (!S.over);
    look(); rooms();
  }
  function rooms() { // 特別な部屋に入ったときのこと
    const f = F(), p = S.p, r = f.rm[at(p.x, p.y)]; if (S.over) return;
    if (f.house?.big && !f.house.on && r === f.house.c) { // ねぐら。目をさましても、しばらくは寝ぼけている。そのあいだに逃げるか、拾うか、構えるか
      f.house.on = 1; ev.push({ t:'alarm', b: 1 }); log('古いものたちの、ねぐらだ！ 起こしてしまった！', 'bad'); log('まだ寝ぼけている。逃げるなら、今のうち！', 'bad'); if (S.ps && awake(1 - S.at)) { if (visible(f, S.ps[1 - S.at].p, p.x, p.y)) ev.push({ t:'alarm', b: 1, w: 1 - S.at }); tellTo(1 - S.at, `${ME2}が、古いものたちのねぐらを起こしてしまった！`, 'bad'); }
      for (const m of f.mobs) if (m.hs && m.nap) { m.slp = 3 + rnd(4); if (Math.random() < .25) continue; m.nap = false; m.gz = 1; m.al = 12; }
    }
    if (f.house && !f.house.on && r === f.house.c) { f.house.on = 1; ev.push({ t:'alarm' }); log('しまった！ かげのすみかだ！', 'bad'); f.mobs.forEach(m => { if (m.hs) { m.nap = Math.random() < .35; m.al = 20; } }); }
    if (f.shop && r === f.shop.c !== !!f.shop.in) { f.shop.in = r === f.shop.c; if (f.shop.in) log(f.shop.met ? 'もぐら商人「また来たね。ゆっくり見てって」' : 'もぐら商人「おや、お客さん。洞窟で拾ったこはくで買えるよ。いらない物も買い取るよ」', 'good'); f.shop.met = 1; }
  }

  // ----- 行動。起きたことの一覧を返す -----
  function act(s, a) {
    S = s; if (!S.ps) ev = []; const p = S.p, f = F(); if (S.over) return ev;
    let spent = true;
    if (a.a === 'move') {
      if (p.conf > 0 && Math.random() < .45) a = { a:'move', d: rnd(8) };
      const [dx, dy] = DIRS[a.d], nx = p.x + dx, ny = p.y + dy; p.dir = a.d;
      const ok = canStep(f, p.x, p.y, nx, ny); let m = ok && mobAt(f, nx, ny);
      if (m?.kn) { ev.push({ t:'kneel', id: m.id }); return ev; }
      if (m && m.hide) { reveal(m); hurt(cut(m.atk), mn(m), m.id); if (!S.over) endTurn(); return ev; } // 道具だと思って踏みだすと、かまれる
      if (ok && !m && has(weapon(), 'reach') && canStep(f, nx, ny, nx + dx, ny + dy)) { m = mobAt(f, nx + dx, ny + dy); if (m && (m.hide || m.kn)) m = null; }
      if (m) { swing(m); if (has(weapon(), 'wide')) for (const k of [1, 7]) { const [sx, sy] = DIRS[(a.d + k) % 8], o = canStep(f, p.x, p.y, p.x + sx, p.y + sy) && mobAt(f, p.x + sx, p.y + sy); if (o && o !== m) swing(o); } }
      else if (ok && mate(nx, ny)) spent = meet(nx, ny); else if (ok) { p.x = nx; p.y = ny; if (stepOn() === 'moved') { look(); return ev; } }
      else spent = false;
    } else if (a.a === 'use') {
      const it = p.inv.find(i => i.id === a.id); if (p.seal > 0) { log(`口がきかなくて、使えない（あと${p.seal}ターン）`, 'bad'); return ev; } if (ITEMS[it.k].c === 'tool') spent = useTool(it, a.to); else useItem(it);
    } else if (a.a === 'equip') {
      const it = p.inv.find(i => i.id === a.id); sl = ITEMS[it.k].c === 'shield' ? 'shd' : 'wep'; p[sl] = p[sl] === it.id ? null : it.id; const q = it.u; if (p[sl]) it.u = 0;
      log(p[sl] ? `${name(it)}を装備した${q ? it.p > 0 ? '。いい出来だ！' : it.p < 0 ? '。少し傷んでいる…' : '' : ''}` : `${name(it)}を外した`, q && it.p > 0 ? 'good' : ''); ev.push({ t:'get' });
    } else if (a.a === 'throw') {
      throwItem(p.inv.find(i => i.id === a.id), a.d);
    } else if (a.a === 'drop') {
      const it = p.inv.find(i => i.id === a.id); lose(it);
      dropItem(f, p.x, p.y, it); log(`${name(it)}を置いた`);
    } else if (a.a === 'buy') {
      const o = f.items.find(q => q.price && q.x === p.x && q.y === p.y); spent = false; if (!o) return ev; const g = S.bag?.amb || 0;
      if (g < o.price) log(`こはくが${o.price - g}足りない`, 'bad'); else if (p.inv.length >= 10) log('持ち物がいっぱいだ', 'bad'); else { S.bag.amb -= o.price; if (!S.bag.amb) delete S.bag.amb; f.items = f.items.filter(q => q !== o); p.inv.push(o.it); ev.push({ t:'get' }); log(`${name(o.it)}を買った。もぐら商人「まいど！」`, 'good'); }
    } else if (a.a === 'sell') {
      const it = p.inv.find(i => i.id === a.id); spent = false; if (!it || !f.shop?.in) return ev; const g = Math.round(price(it) * .4 / 5) * 5; lose(it); S.bag = S.bag || {}; S.bag.amb = (S.bag.amb || 0) + g; ev.push({ t:'get' }); log(`${name(it)}を${g}こはくで売った`, 'good');
    } else if (a.a === 'rest') {
      spent = false; if (!f.rest || f.rest.used) return ev; f.rest.used = 1; each(() => { rise(); heal(9999); S.p.poi = S.p.conf = S.p.seal = 0; eat(50); log(S.deep ? '踊り場の灯で、ゆっくり休んだ' : '小さな灯のそばで、ゆっくり休んだ', 'good'); });
    } else if (a.a === 'share') { // ひざをついた大主に、灯を分ける。ここで冒険が終わり、みんな外へ出る
      spent = false; const m = f.mobs.find(q => q.kn); if (!m) return ev; const T = TREASURES[18]; each(() => { rise(); S.treasure = T; (S.tres ||= []).push(T); S.bag = S.bag || {}; S.bag.amb = (S.bag.amb || 0) + 900; });
      S.over = { win: true, depth: 0, lord: 1 }; ev.push({ t:'over' });
    } else if (a.a === 'warm') { // 倒れかけた子に、灯を分ける（chum.js）。体力が減るだけで、番は進まない。これで倒れることはない
      spent = false; if (p.hp > 1) { const n = Math.max(1, p.hp >> 2); p.hp -= n; log(`自分の灯が、少し小さくなった（HP-${n}）`); }
    } else if (a.a === 'bless') {
      spent = false; if (!f.altar || f.altar.used) return ev; f.altar.used = 1; each(() => { const p = S.p; ev.push({ t:'lv', hp: p.hp, s: '祝福' });
      if (a.n === 0) { p.mhp += 10; heal(999); log('沈んだ祠の灯が、体にしみこんだ。最大HPが10増えた', 'good'); }
      if (a.n === 1) { for (const g of [weapon(), shield()]) if (g) g.p = Math.min(20, (g.p || 0) + 2); log('武器と盾が、灯をまとって+2になった', 'good'); } });
      if (a.n === 2) { f.seen.fill(1); f.traps.forEach(t => t.on = 1); if (lit()) { dropItem(f, p.x, p.y, newItem('brioche')); log('この階の道が、全部見えた。足元に、ふわふわブリオッシュがある', 'good'); } else { light(f, p); log('この階の道が、全部見えた。足元に帰り火がともっている', 'good'); } }
    } else if (a.a === 'stairs') {
      const st = stairs(S); if (!st) return ev;
      if (st === 'home') { S.over = { win: true, depth: 0 }; ev.push({ t:'over' }); return ev; }
      enter(S.depth + (st === 'down' ? 1 : -1));
      const g = F(), q = st === 'down' ? g.up : g.down; const b = mobAt(g, q.x, q.y);
      p.x = q.x; p.y = q.y; if (b) { const z = freeSpot(g); b.x = z.x; b.y = z.y; }
      log(`地下${S.depth}階`); ev.push({ t:'floor' }); look(); return ev;
    }
    if (spent) { if (f.fire) kindle(); endTurn(); }
    return ev;
  }
  function stairs(s) {
    const f = s.floors[s.depth - 1], p = s.p;
    if (f.up.x === p.x && f.up.y === p.y) return s.depth === 1 ? 'home' : oneway(s) ? null : 'up';
    if (f.down && f.down.x === p.x && f.down.y === p.y) return 'down';
    return null;
  }
  function mend(s) { // 20階までだった版で、20階まで下りていた続き。下への階段を足す
    S = s; const f = F(); if (!S.deep && S.depth < LAST && f && !f.down) { const keep = ev; ev = []; const o = [f.up, f.tre, f.slab, f.altar, f.shop, f.camp, ...f.items, ...f.traps].filter(Boolean); for (let n = 0; n < 200; n++) { const q = freeSpot(f); if (q && !o.some(z => z.x === q.x && z.y === q.y)) { f.down = q; break; } } ev = keep; } return s;
  }
  function start(pack, opt = {}) {
    S = { v: 1, seq: 0, depth: 1, turn: 0, kills: 0, treasure: null, bag: {}, over: null, floors: [], opt: { camp: opt.camp }, tres: [], p: null }; if (opt.deep) S.deep = 1; else S.one = 1; ev = [];
    enter(1); // 階は、初めて足を踏み入れたときに作る
    const inv = pack.map(k => typeof k === 'string' ? newItem(k, true) : newItem(k.k, true, k)), u = S.floors[0].up;
    S.p = { x: u.x, y: u.y, dir: 4, hp: 22 + (opt.hp || 0), mhp: 22 + (opt.hp || 0), lv: 1, exp: 0, food: 100, buff: 0, slp: 0, inv, wep: null, shd: null };
    const w = inv.find(i => ITEMS[i.k].c === 'weapon'); if (w) S.p.wep = w.id; const sd = inv.find(i => ITEMS[i.k].c === 'shield'); if (sd) S.p.shd = sd.id;
    look(); return S;
  }
  // ===== 2人で潜る（相棒と一緒の洞窟）=====
  // S.ps = [席0, 席1]。S.p や S.bag には、いま動かしている席（S.at）の物が入る。1人のときは S.ps がないので、上のルールはそのまま
  // 離れているあいだは、それぞれの時間が進む。同じ敵のそばにいるときだけ、2人が動いてから敵が動く（S.ln）
  const SEAT = ['p', 'bag', 'treasure', 'tres', 'turn'], LIM = 2000, ME2 = '相棒'; let spent2 = 0;
  const use = i => { if (S.at !== i) { const o = S.ps[S.at], n = S.ps[i]; for (const k of SEAT) { o[k] = S[k]; S[k] = n[k]; } S.at = i; } else for (const k of SEAT) S.ps[i][k] = S[k]; const f = F(); if (f?.shop) f.shop.in = !!S.p.si; };
  const events = () => { ev = []; const l = ev; ev.push = (...a) => { for (const e of a) { if (e.w === undefined) e.w = S.at; Array.prototype.push.call(l, e); } return l.length; }; return l; }; // e.w：だれに起きたことか
  const here = i => !S.gone[i], awake = i => here(i) && !S.ps[i].p.dn, live = () => [0, 1].filter(awake), tellTo = (i, m, c) => ev.push({ t:'log', m, c, w: i });
  const each = fn => { if (!S.ps) return fn(); const a = S.at; for (const i of [0, 1]) if (here(i)) { use(i); fn(); } use(a); }; // 2人とも、同じことをする
  const both = (fn, m) => { const o = 1 - S.at; if (here(o)) { fn(S.ps[o]); if (m) { ev.push({ t:'treasure', w: o }); tellTo(o, m, 'good'); } } };
  function down(cause) { const p = S.p; p.dn = 1; p.hp = 0; p.poi = p.conf = p.seal = p.slp = p.buff = p.why = 0; ev.push({ t:'down' }); log(`${cause}で倒れてしまった… 相棒がとなりへ来て、灯を分けてくれるのを待とう`, 'bad'); tellTo(1 - S.at, `${ME2}が倒れた！ となりへ行って、${ME2}の方へ動くと、灯を分けられる`, 'bad'); }
  const rise = () => { const p = S.p; if (p.dn) { p.dn = 0; p.hp = Math.max(1, p.hp); p.food = Math.max(p.food, 10); ev.push({ t:'lit', hp: p.hp }); } };
  function meet(x, y) { // 相棒のいるマスへ動いた。倒れていれば灯を分け、通路なら入れかわる
    const p = S.p, f = F(), o = 1 - S.at, q = S.ps[o].p;
    if (q.dn) { const n = p.hp >> 1; if (n < 2) { log('自分の灯が弱っていて、分けられない。少し休もう', 'bad'); return false; } p.hp -= n; ev.push({ t:'give', hp: p.hp }); log(`${ME2}に灯を分けた。${ME2}が起き上がった！`, 'good'); const a = S.at; use(o); S.p.hp = Math.min(S.p.mhp, n); rise(); log('灯を分けてもらって、起き上がった！', 'good'); use(a); return true; }
    if (f.rm[at(x, y)] >= 0 && f.rm[at(p.x, p.y)] >= 0) return false;
    q.x = p.x; q.y = p.y; p.x = x; p.y = y; ev.push({ t:'swap', w: o }); return true;
  }
  function toss(it, x, y) { const q = S.ps[1 - S.at].p; it.b = false; if (q.dn || q.inv.length >= 10) { tellTo(1 - S.at, `${ME2}が、${name(it)}を足元に投げてくれた`, 'good'); return dropItem(F(), x, y, it); } q.inv.push(it); ev.push({ t:'get', w: 1 - S.at }); log(`${ME2}が受けとった`, 'good'); tellTo(1 - S.at, `${ME2}から、${name(it)}を受けとった！`, 'good'); }
  function beside(i) { // 席iを、もう1人のそばの空いているマスへ
    const f = F(), q = S.ps[1 - i].p, p = S.ps[i].p, d = flow(f, q), a = S.at; use(i); let b = null, v = 99; d.forEach((n, k) => { const x = k % W, y = k / W | 0; if (n > 0 && n < v && !mobAt(f, x, y) && !f.traps.some(t => t.x === x && t.y === y) && !(f.house && !f.house.on && f.rm[k] === f.house.c)) { v = n; b = { x, y }; } }); if (b) { p.x = b.x; p.y = b.y; } use(a);
  }
  function more() { // 2人なので、敵を増やし、食べ物と薬草も少し足す
    const f = F(); if (f.co || !here(0) || !here(1)) return; f.co = 1; const n = Math.round(Math.min(8, 3 + S.depth) * .6);
    if (!f.calm) for (let i = 0; i < n; i++) { const q = freeSpot(f, true); if (q && !(f.shop && f.rm[at(q.x, q.y)] === f.shop.c)) addMob(f, S.depth, q, Math.random() < .55); }
    if (f.house?.big) { const c = [...f.rm.keys()].filter(i => f.rm[i] === f.house.c && !mobAt(f, i % W, i / W | 0)), hs = f.mobs.filter(m => m.hs), ks = [...new Set(hs.map(m => m.k))]; for (let i = Math.round(hs.length * .3); i > 0 && c.length && ks.length; i--) { const q = c.splice(rnd(c.length), 1)[0]; addMob(f, S.depth, { x: q % W, y: q / W | 0 }, true, pick(ks)).hs = 1; } }
    for (const k of ['maru', 'yakuso', ...(Math.random() < .5 ? [pick(['maru', 'yakuso', 'hi', 'nemuri'])] : [])]) { const q = freeSpot(f, true); if (q) dropItem(f, q.x, q.y, newItem(k)); }
    f.mobs.forEach(m => { if (m.boss) { m.hp = m.mhp = Math.round(m.mhp * 1.5); } });
  }
  const nearest = m => { let b = -1, v = 1e9; for (const i of live()) { const d = cheb(m, S.ps[i].p) + (S.ps[i].p.idl > 1 ? 3 : 0); if (d < v) { v = d; b = i; } } return b; };
  function link() { // いっしょの時間にするか
    const on = !S.over && live().length === 2 && !S.ps.some(q => q.p.idl > 1) && F().mobs.some(m => !m.nap && !m.hide && S.ps.every(q => cheb(m, q.p) <= (S.ln ? 3 : 2)));
    if (on && !S.ln) { S.ln = 1; S.pd = [0, 0]; S.tn++; S.dl = 0; } else if (!on && S.ln) { S.ln = 0; S.pd = [0, 0]; S.dl = 0; } return S.ln;
  }
  function upkeep() { // 1人ぶんの、お腹と体力
    const p = S.p; S.turn++;
    if (S.turn % (S.depth < 4 ? 4 : 5) === 0 && p.food > 0) { p.food--; if (p.food === 20) log('お腹がすいてきた', 'bad'); if (p.food === 0) log('お腹がぺこぺこで倒れそうだ！', 'bad'); }
    if (p.food === 0) hurt(1, '空腹'); else { p.reg = (p.reg || 0) + p.mhp / 130 * (has(shield(), 'sun') ? 3 : 1); while (p.reg >= 1) { p.reg--; if (p.hp < p.mhp && !p.dn) p.hp++; } }
    if (p.poi > 0) { p.poi--; if (p.poi % 2) { const n = Math.min(p.hp - 1, 1 + Math.round(p.mhp * .015)); if (n > 0) hurt(n, '毒'); } } if (p.conf > 0 && --p.conf === 0) log('頭がすっきりした'); if (p.seal > 0 && --p.seal === 0) log('口がきくようになった'); if (p.buff > 0 && --p.buff === 0) log('くるみパンの力が切れた');
  }
  function foes(only) { // 敵は、近い方の人をねらう。only があれば、その人に近い敵だけが動く
    const f = F(), dm = {}; for (const m of [...f.mobs]) for (const step of MOBS[m.k].fast ? [false, true] : [false]) { if (S.over || !f.mobs.includes(m)) break; const i = nearest(m); if (i < 0 || only != null && i !== only) break; use(i); mobTurn(m, dm[i] ||= flow(f, S.p), step); }
    if (S.over || f.calm) return; const rush = S.ps.some(q => q.treasure); f.spawn += only == null ? 1 : .5; if (f.spawn >= (rush ? 16 : 45)) { f.spawn = 0; if (f.mobs.length < (rush ? 12 : 10)) { const q = freeSpot(f, true), o = S.ps[1 - S.at].p; if (q && !(here(1 - S.at) && visible(f, o, q.x, q.y))) addMob(f, S.depth, q).al = rush ? 30 : 0; } }
  }
  const zz = i => { use(i); const p = S.p; p.slp--; ev.push({ t:'zzz', id: 0, s: p.why ? '！？' : 0 }, { t:'gap' }); };
  function alone(i) { // それぞれの時間。眠っていれば、さめるまで進む
    for (;;) { use(i); upkeep(); if (S.over || S.p.dn) return; foes(i); use(i); if (S.over || S.p.dn || link()) return; if (S.p.slp > 0) zz(i); else { S.p.why = 0; return; } }
  }
  function round(now) { // いっしょの時間。2人とも動いたら、敵が動く
    while (S.ln && !S.over) {
      const l = live(); for (const i of l) if (!S.pd[i] && S.ps[i].p.slp > 0) { zz(i); S.pd[i] = 1; }
      if (!l.every(i => S.pd[i])) { S.dl = l.some(i => S.pd[i]) ? S.dl || now + LIM : 0; return; }
      for (const i of l) { use(i); upkeep(); } if (S.over) return; foes(); if (S.over) return; S.pd = [0, 0]; S.dl = 0; S.tn++; for (const i of l) { const p = S.ps[i].p; if (!(p.slp > 0)) p.why = 0; }
      if (!link()) for (const i of live()) if (S.ps[i].p.slp > 0) { zz(i); alone(i); if (S.over) return; }
    }
  }
  const wrap = now => { if (!S.over) { link(); round(now); const a = S.at; for (const i of [0, 1]) if (here(i)) { use(i); look(); rooms(); S.p.si = !!F().shop?.in; } use(a); } if (S.over) S.ln = 0; S.vn++; use(S.at); };
  const valid = a => { // 相手から届いた動きは、できることだけを通す
    const p = S.p, it = p.inv.find(i => i.id === a.id), dir = Number.isInteger(a.d) && a.d >= 0 && a.d < 8, K = it && ITEMS[it.k];
    return { move: dir, wait: true, warm: true, stairs: true, share: F()?.mobs.some(m => m.kn), rest: !!F()?.rest && F().rest.x === p.x && F().rest.y === p.y, buy: true, use: !!it && !!(K.food || K.c === 'herb' || K.c === 'tool'), equip: !!it && gear(it), throw: !!it && dir, drop: !!it, sell: !!it, bless: [0, 1, 2].includes(a.n) && !!F().altar && F().altar.x === p.x && F().altar.y === p.y }[a.a] === true;
  };
  const co = {
    LIM,
    start(packs, opt) { // packs：2人が持っていく物
      const s = start(packs[0], { camp: opt.camp, hp: opt.hp[0] }), q = { p: null, bag: {}, treasure: null, tres: [], turn: 0 }; s.p.inv.forEach(i => i.b = 1);
      const inv = packs[1].map(k => typeof k === 'string' ? newItem(k, true) : newItem(k.k, true, k)), h = 22 + (opt.hp[1] || 0), w = inv.find(i => ITEMS[i.k].c === 'weapon'), d = inv.find(i => ITEMS[i.k].c === 'shield'); inv.forEach(i => i.b = 2);
      q.p = { x: s.p.x, y: s.p.y, dir: 4, hp: h, mhp: h, lv: 1, exp: 0, food: 100, buff: 0, slp: 0, inv, wep: w ? w.id : null, shd: d ? d.id : null };
      Object.assign(s, { at: 0, ps: [{}, q], gone: [0, 0], pd: [0, 0], ln: 0, tn: 0, dl: 0, vn: 1, e: 0, u: 0, n: [0, 0], ask: null }); events(); use(0); beside(1); more(); use(1); look(); use(0); return s;
    },
    act(s, i, a, now) { // 席iが動く。動けないときは null
      S = s; if (S.over || !awake(i) || S.ln && S.pd[i] || !(a && typeof a === 'object')) return null; const l = events(), o = 1 - i, d0 = S.depth; use(i); S.p.idl = 0; if (!valid(a)) return null; spent2 = 0;
      if (a.a === 'stairs' && stairs(S) && here(o)) { // 下りるときも帰るときも、2人一緒。離れていれば、まず知らせる
        const far = cheb(S.p, S.ps[o].p) > 3 && !S.ps[o].p.dn, k = `${i}.${S.depth}`; if (far) { if (S.ask?.k !== k) S.ask = { k, t: now }; const z = Math.ceil((S.ask.t + 8000 - now) / 1000); if (z > 0) { log(`${ME2}が離れている。来るのを待とう（${z}秒たつと、一緒に連れていける）`); if (z === 8) tellTo(o, `${ME2}が階段で待っている`, 'good'); S.vn++; return l; } }
      }
      act(S, a);
      if (!S.over && S.depth !== d0) { S.ask = null; S.ln = 0; S.pd = [0, 0]; S.dl = 0; more(); if (here(o)) { beside(o); ev.push({ t:'floor', w: o }); tellTo(o, `相棒と一緒に、地下${S.depth}階へ下りた`); } else beside(o); S.ps.forEach((q, j) => { if (awake(j) && q.p.slp > 0) q.p.slp = 0; }); }
      else if (!S.over && spent2) { if (S.ln) { S.pd[i] = 1; round(now); } else alone(i); }
      use(i); wrap(now); return l;
    },
    tick(s, now) { // 時間切れ。2回続いたら、その人は待たない
      S = s; if (S.over || !S.ln || !S.dl || now < S.dl) return null; const l = events(); for (const i of live()) if (!S.pd[i]) { S.pd[i] = 1; const p = S.ps[i].p; p.idl = (p.idl || 0) + 1; ev.push({ t:'slow', w: i }); } round(now); wrap(now); return l;
    },
    gone(s, i, v, now) { // 相棒がいなくなった、戻ってきた
      S = s; if (S.over || !!S.gone[i] === !!v) return null; const l = events(), a = S.at, o = 1 - i; if (v) { S.gone[i] = 1; S.pd[i] = 0; use(o); if (S.p.dn) { S.p.hp = Math.ceil(S.p.mhp / 2); rise(); log('自分の灯を起こして、立ち上がった', 'good'); } tellTo(o, '相棒が、灯になって休んでいる。戻るまで、1人で進める'); } else { S.gone[i] = 0; S.ps[i].p.idl = 0; if (S.ps[o].p.dn || mobAt(F(), S.ps[i].p.x, S.ps[i].p.y) || S.ps[i].p.x === S.ps[o].p.x && S.ps[i].p.y === S.ps[o].p.y || !walk(F(), S.ps[i].p.x, S.ps[i].p.y)) beside(i); tellTo(o, '相棒が戻ってきた！', 'good'); }
      use(a); wrap(now); return l;
    },
    use(s, i) { S = s; events(); use(i); return s; }, live: s => { S = s; return live(); },
    part(s) { // 相棒がもう戻らない、1人の続き。今いる階の敵を、1人用の数と強さに戻す。減らすのは、見えない所で眠っている敵だけ。落とし物を持つ敵は残す
      S = s; const f = F(); if (S.ps || !f.co) return s; delete f.co; if (S.depth === 20 && !f.tre && !lit() && ![...f.items.map(o => o.it), ...f.mobs.map(m => m.loot)].some(i => i?.k === 'homef')) light(f, S.p); // 20階で、帰り火を持つ相棒がいなくなっても、帰れるように
      f.mobs.forEach(m => { if (m.boss) { m.hp = Math.max(1, Math.round(m.hp / 1.5)); m.mhp = Math.max(m.hp, Math.round(m.mhp / 1.5)); } });
      const l = f.mobs.filter(m => m.nap && !m.boss && !m.loot && !m.hide && !visible(f, S.p, m.x, m.y)); for (let n = Math.round(f.mobs.length * .375); n > 0 && l.length; n--) { const m = l.splice(Math.random() * l.length | 0, 1)[0]; f.mobs.splice(f.mobs.indexOf(m), 1); } return s;
    },
    solo(s) { // 1人用の続きとしてそのまま使える形。保存は、いつもこの形にする
      const { ps, at, gone, pd, ln, tn, dl, vn, e, u, n, ask, ...r } = s, p = { ...s.p }; if (p.dn) { p.dn = 0; p.hp = Math.ceil(p.mhp / 2); p.food = Math.max(10, p.food); } delete p.idl; delete p.si; r.v = 1; r.p = p; return r;
    }
  };
  return { co, mobAt, W, H, DIRS, ITEMS, MATS, TREASURES, MOBS, TRAPS, at, act, start, stairs, oneway, lit: s => { S = s; return lit(); }, visible, canStep, walk, flow, cheb, lvNeed, LAST, QUIET, DEEP, SLABS, mend, MORE, WHERE, LORDS, eff: s => { S = s; return eff(s.depth); }, zone: s => s.deep ? Math.min(9, (s.depth - 1) / 10 | 0) : -1, mn, add: (s, k, p) => { S = s; return addMob(F(), s.depth, p, false, k); }, gear, name, has, price, guard: s => { S = s; return guard(); }, attack: s => { S = s; return attack(); } };
})();
