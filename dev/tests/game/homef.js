// 帰り火は1回の冒険に1つ： cd dev/game && node ../tests/game/homef.js（数秒）
const C=new Function(require('fs').readFileSync('core.js','utf8')+';return Core')();let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('だめ：'+m)}};
const F=S=>S.floors[S.depth-1],hs=S=>F(S).items.filter(o=>o.it.k==='homef'),fire=S=>({id:++S.seq,k:'homef'});
const down=S=>{const f=F(S);f.mobs=[];S.p.x=f.down.x;S.p.y=f.down.y;C.act(S,{a:'stairs'})};
const step=(S,t)=>{const f=F(S);f.mobs=[];f.traps=[];f.items=f.items.filter(o=>o.x===t.x&&o.y===t.y||o.price);const i=C.DIRS.findIndex(([x,y])=>C.canStep(f,t.x-x,t.y-y,t.x,t.y));S.p.x=t.x-C.DIRS[i][0];S.p.y=t.y-C.DIRS[i][1];return C.act(S,{a:'move',d:i})};
const FIX=[3,6,13,17,23,27];
for(let g=0;g<150;g++){const deep=g%3===2?1:0,top=deep?40:C.LAST;
 { // 拾わずに下りる：決まった階に必ずある。1つの階に2つはない
  const S=C.start(['maru'],{deep});for(let d=1;d<=top;d++){const free=hs(S).filter(o=>!o.price).length,want=deep?d%10===5:FIX.includes(d);ok(free===(want?1:0),`${deep?'底なし':''}${d}階に${free}`);ok(hs(S).length<2,'同じ階に2つ');if(d<top)down(S)}}
 { // 拾ったら、宝でも、祠でも、店でも、もう出ない
  const S=C.start(['maru'],{deep});let got=0;for(let d=1;d<=top;d++){if(got)ok(!hs(S).length,`拾ったあと${d}階に出た`);const h=hs(S).find(o=>!o.price);if(h&&!got){step(S,h);got=S.p.inv.some(i=>i.k==='homef');ok(got,'拾えない')}
   if(F(S).tre&&d>9){step(S,F(S).tre);ok(!hs(S).length,'持っているのに、宝で出た')}
   if(got&&d%4===0){F(S).altar={x:S.p.x,y:S.p.y,used:0};C.act(S,{a:'bless',n:2});ok(!hs(S).length&&F(S).items.some(o=>o.it.k==='brioche'),'祠')}if(d<top)down(S)}ok(got,'1度も出ない')}
 if(!deep){ // 持たずに宝を取ると、10階と20階で出る。置いてきたら、また出る
  const S=C.start(['maru']);S.p.inv.push(fire(S));for(let d=1;d<=20;d++){if(d===4){ok(!hs(S).length,'持っているのに出た');C.act(S,{a:'drop',id:S.p.inv.find(i=>i.k==='homef').id});ok(hs(S).length===1,'置けない')}if(d===6)ok(hs(S).filter(o=>!o.price).length===1,'なくしたあと、出ない');if(d===10||d===20){step(S,F(S).tre);ok(hs(S).length===1&&!hs(S)[0].price,d+'階の宝')}if(d<20)down(S)}}
 { // 2人：どちらかが持っていれば出ない。20階で、持つ相棒がいなくなっても帰れる
  const S=C.co.start([['maru'],['maru']],{hp:[0,0]});S.ps[1].p.inv.push(fire(S));C.co.use(S,0);let now=1e6;for(let d=1;d<20;d++){ok(!hs(S).length,`2人、${d}階に出た`);const f=F(S);f.mobs=[];f.traps=[];C.co.use(S,0);S.p.x=f.down.x;S.p.y=f.down.y;S.ps[0].p.hp=S.ps[1].p.hp=20;S.ps[1].p.x=f.up.x;S.ps[1].p.y=f.up.y;S.ln=0;C.co.act(S,0,{a:'stairs'},now);now+=9000;if(S.depth===d)C.co.act(S,0,{a:'stairs'},now)}
  ok(S.depth===20,'2人で20階へ行けない');F(S).tre=null;C.co.use(S,0);const s=C.co.part(JSON.parse(JSON.stringify(C.co.solo(S))));ok(hs(s).length===1,'20階に取り残された');C.co.use(S,1);const q=C.co.part(JSON.parse(JSON.stringify(C.co.solo(S))));ok(!hs(q).length,'持っている人の足元に出た')}
}
console.log(bad?`おかしな所 ${bad}`:'ok 帰り火');process.exit(bad?1:0);
