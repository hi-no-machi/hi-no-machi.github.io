# 2人で潜る洞窟：誘う、入る、一緒に動く、下りる、通信が切れる、引きつぐ、開き直す、帰る。持ち物が消えない・増えないか
import asyncio,json,os
from playwright.async_api import async_playwright
H='http://localhost:8124/index.html'; SHOT=os.environ.get('SHOT')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    errs=[]; bad=[]
    def ck(n,ok,x=''):
      print('ok ' if ok else 'NG ',n,x); ok or bad.append(n)
    rdy=lambda x:x.wait_for_function('typeof musicTick==="function"',timeout=30000)
    async def pg(n,h='#w=testworldcode123456'):
      c=await b.new_context(viewport={'width':390,'height':780})
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body="(()=>{const u=sessionStorage.u||=('U'+Math.random().toString(36).slice(2,8));window.FB_CONFIG={apiKey:'x',projectId:'demo',databaseURL:'http://localhost:5555?ns='+u.toLowerCase(),test:u.toLowerCase()}})()"))
      await c.add_init_script("window.__notitle=1;if(!localStorage.getItem('chika3-v1'))localStorage.setItem('chika3-v1',JSON.stringify({ava:{type:'human',name:'%s'},hello:1,tip:{all:1,one:1},eco:1,store:['maru','kama','stick'],gear:[{k:'sword',p:3,s:[]}]}))"%n)
      await c.route('**/fonts.g*/**',lambda r:r.abort())
      x=await c.new_page(); x.on('pageerror',lambda e:errs.append((n,str(e)[:300]))); x.on('console',lambda m:errs.append((n,m.text[:200])) if m.type=='error' and 'ERR_' not in m.text else None)
      await x.goto(H+h); await rdy(x); return c,x
    c1,a=await pg('エー'); c2,f=await pg('ビー'); await a.wait_for_function('NET.others.size===1&&typeof PT!=="undefined"'); await f.wait_for_function('NET.others.size===1')
    base=await a.evaluate("JSON.stringify([D.store,D.gear])")
    await a.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await a.wait_for_selector('[data-pt=open]',timeout=8000); 
    if SHOT: await a.screenshot(path='/tmp/p1.png')
    # やめると何も減らない
    await a.click('[data-pt=open]'); await a.wait_for_timeout(300); await a.click('[data-pt=stop]'); await a.wait_for_timeout(300); ck('やめても減らない',base==await a.evaluate("JSON.stringify([D.store,D.gear])"))
    await a.click('[data-pt=open]'); 
    if SHOT: await a.screenshot(path='/tmp/p2.png')
    await f.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await f.wait_for_selector('[data-pt=join]',timeout=8000)
    if SHOT: await f.screenshot(path='/tmp/p3.png')
    await f.click('[data-pt=join]'); await a.wait_for_function('PT.on',timeout=8000); await f.wait_for_function('PT.on',timeout=8000); await a.wait_for_timeout(800)
    ck('持ち出した',await a.evaluate("D.store.length+D.gear.length")==4-len([1 for i in await a.evaluate("D.run.p.inv") ])+2, await a.evaluate("[D.store.join(),D.gear.length,D.run.p.inv.map(i=>i.k).join()].join('|')"))
    ck('子も持ち出した',await f.evaluate("D.store.length+D.gear.length")==4-await f.evaluate("D.run.p.inv.length")+2, await f.evaluate("[D.store.join(),D.gear.length,D.run.p.inv.map(i=>i.k).join()].join('|')"))
    K="(()=>{const z=structuredClone({...S,ask:0,dl:0,tr:0,cv:0,at:0,p:0,bag:0,treasure:0,tres:0,turn:0,w:0,opt:0});z.floors=[z.floors.at(-1)];const f=z.floors[0];delete f.house;if(f.shop)delete f.shop.in;f.mobs=f.mobs.map(m=>[m.id,m.k,m.x,m.y,m.hp,!!m.nap]);f.items=f.items.map(i=>[i.x,i.y,i.it.id,i.it.k]);z.ps=z.ps.map(q=>[q.p.x,q.p.y,q.p.hp,q.p.inv.map(i=>[i.id,i.k,i.p||0]),q.bag,q.treasure]);f.spawn=0;delete f.co;delete f.calm;return JSON.stringify([z.vn,z.depth,z.gone,z.ln,z.pd,z.ps,f.items,f.mobs,f.t.join(''),f.seen.join('')])})()"
    async def same(n,fx='',h=None):
      for _ in range(30):
        await a.wait_for_timeout(100); x,y=await a.evaluate(K),await f.evaluate(K)
        if x==y: return ck('そろう '+n,True)
      X,Y=json.loads(x),json.loads(y); ck('そろう '+n,False,[ (i,str(u)[:150],str(v)[:150]) for i,(u,v) in enumerate(zip(X,Y)) if u!=v][:3])
    await same('はじめ')
    if SHOT: await a.screenshot(path='/tmp/p4.png')
    WALK="async n=>{for(let i=0;i<n;i++){const p=ptPos(),f=F();const d=[0,1,2,3,4,5,6,7].filter(d=>Core.canStep(f,p.x,p.y,p.x+DIRS[d][0],p.y+DIRS[d][1]));await act({a:'move',d:d[Math.random()*d.length|0]})}return S.turn}"
    r=await asyncio.gather(a.evaluate(WALK,14),f.evaluate(WALK,14)); ck('それぞれ歩ける',min(r)>=8,r); await same('歩いたあと')
    # 友達になる子。呼んだ側（親）と、来た側（子）の、どちらが灯を分けても、両方の体力がそろう
    for n,x in (('親',a),('子',f)):
      h=await x.evaluate("()=>{const s=S.p;D.palq=D.palq||'moss';chScene();return s.hp}"); await x.click('[data-chq=give]',timeout=8000); await x.wait_for_timeout(900)
      q=await x.evaluate("[S.p.hp,D.pal.length,D.palq||'']"); ck(n+'が灯を分ける',q[0]<h and q[1]==1 and q[2]=='',[h,q]); await same(n+'が灯を分けたあと')
    # 物を渡す：置いて、相棒が拾う
    n0=await a.evaluate("S.ps.map(q=>q.p.inv.length).join()"); it=await a.evaluate("async()=>{const i=S.p.inv.find(i=>i.k==='yakuso');await act({a:'drop',id:i.id});return i.id}")
    await a.evaluate("([id])=>{const o=F().items.find(q=>q.it.id===id),z=S.ps[1].p,t=DIRS.map(([x,y])=>({x:o.x+x,y:o.y+y})).find(q=>Core.canStep(F(),o.x,o.y,q.x,q.y)&&!(q.x===S.p.x&&q.y===S.p.y)&&!F().mobs.some(m=>m.x===q.x&&m.y===q.y));z.x=t.x;z.y=t.y;const u=[...F().t.keys()].map(k=>({x:k%W,y:k/W|0})).find(q=>F().t[at(q.x,q.y)]===1&&Core.cheb(q,t)>2&&!F().mobs.some(m=>m.x===q.x&&m.y===q.y)&&!F().traps.some(m=>m.x===q.x&&m.y===q.y));S.p.x=u.x;S.p.y=u.y;S.vn++;ptSend()}",[it]); await same('置いたあと')
    await f.evaluate("async id=>{const o=F().items.find(q=>q.it.id===id);await act({a:'move',d:DIRS.findIndex(([x,y])=>S.p.x+x===o.x&&S.p.y+y===o.y)})}",it); await f.wait_for_timeout(500); ck('相棒が拾えた',await f.evaluate("id=>S.p.inv.some(i=>i.id===id&&!i.b)",it) and await a.evaluate("id=>!S.p.inv.some(i=>i.id===id)",it)); await same('拾ったあと')
    # いっしょの時間：同じ敵のそば
    await a.evaluate("()=>{F().mobs=[];const p=S.p,f=F(),c=DIRS.map(([x,y])=>({x:p.x+x,y:p.y+y})).filter(q=>Core.canStep(f,p.x,p.y,q.x,q.y));const m=Core.add(S,'golem',c[0]);m.al=20;m.hp=m.mhp=400;m.atk=1;const t=DIRS.map(([x,y])=>({x:m.x+x,y:m.y+y})).find(q=>Core.canStep(f,m.x,m.y,q.x,q.y)&&!(q.x===p.x&&q.y===p.y));S.ps[1].p.x=t.x;S.ps[1].p.y=t.y;S.vn++;ptSend()}"); await same('敵を置く')
    HIT="async n=>{const l=[];for(let i=0;i<n;i++){const m=F().mobs[0],p=S.p;if(!m)break;const d=DIRS.findIndex(([x,y])=>p.x+x===m.x&&p.y+y===m.y);const t=performance.now();await act(d>=0?{a:'move',d}:{a:'wait'});l.push(performance.now()-t|0)}return [S.ln,l.join(),F().mobs[0]?.hp]}"
    r=await asyncio.gather(a.evaluate(HIT,6),f.evaluate(HIT,6)); print('   一緒の番の長さ',r); ck('いっしょの時間',r[0][0]==1); await same('一緒に戦ったあと')
    t=await a.evaluate("async()=>{const t=performance.now();for(let i=0;i<2;i++)await act({a:'wait'});return performance.now()-t}"); ck('相棒が動かなくても進む',1200<t<4500,int(t))
    if SHOT: await a.screenshot(path='/tmp/p5.png'); await f.screenshot(path='/tmp/p6.png')
    # 倒れる、起こす
    await a.evaluate("()=>{const m=F().mobs[0];if(m)m.atk=0;F().mobs=[];S.p.hp=S.p.mhp;S.ps[1].p.hp=1;S.ps[1].p.food=0;S.ps[1].p.inv=S.ps[1].p.inv.filter(i=>i.k!=='life');S.vn++;ptSend()}"); await same('お腹ゼロ'); await f.evaluate("act({a:'wait'})"); await a.wait_for_timeout(700); ck('倒れる',await a.evaluate("S.ps[1].p.dn")==1 and await f.evaluate("S.p.dn")==1 and not await a.evaluate("S.over"))
    if SHOT: await f.screenshot(path='/tmp/p7.png')
    ck('倒れていても、保存は続けられる形',await f.evaluate("D.run.p.hp>0&&!D.run.ps&&!D.run.over"))
    await a.evaluate("async()=>{const o=S.ps[1].p,f=F();const t=DIRS.map(([x,y])=>({x:o.x+x,y:o.y+y})).find(q=>Core.canStep(f,o.x,o.y,q.x,q.y));S.p.x=t.x;S.p.y=t.y;await act({a:'move',d:DIRS.findIndex(([x,y])=>t.x+x===o.x&&t.y+y===o.y)})}"); await a.wait_for_timeout(500); print('  ',await a.evaluate("JSON.stringify([S.p.hp,S.p.x,S.p.y,S.ps[1].p.x,S.ps[1].p.y,S.ps[1].p.dn,S.ln,PT.role,logs.map(l=>l.m)])")); ck('灯を分ける',not await f.evaluate("S.p.dn") and await f.evaluate("S.p.hp")>0); await same('起きたあと')
    # 下りる。子が押す
    await a.evaluate("()=>{const f=F();f.mobs=[];S.ps[1].p.x=f.down.x;S.ps[1].p.y=f.down.y;S.ps[1].p.food=90;const t=DIRS.map(([x,y])=>({x:f.down.x+x,y:f.down.y+y})).find(q=>Core.canStep(f,f.down.x,f.down.y,q.x,q.y));S.p.x=t.x;S.p.y=t.y;S.vn++;ptSend()}"); await same('階段へ'); await f.evaluate("act({a:'stairs'})"); await a.wait_for_timeout(1500); ck('2人とも地下2階',await a.evaluate("[S.depth,PT.fl].join()")=='2,2' and await f.evaluate("[S.depth,PT.fl].join()")=='2,2'); await same('地下2階')
    if SHOT: await a.wait_for_timeout(600); await a.screenshot(path='/tmp/p8.png'); await f.screenshot(path='/tmp/p9.png')
    ck('描く回数',True,[await a.evaluate("R.info.render.calls"),await f.evaluate("R.info.render.calls")])
    # 親の通信が切れる → 子が引きつぐ → 戻ると合流
    await a.evaluate("FB.db.goOffline()"); await f.wait_for_function("PT.role==='host'&&S.gone[0]",timeout=15000); ck('子が引きつぐ',True); await f.evaluate(WALK,5); await a.evaluate("FB.db.goOnline()"); await a.wait_for_function("PT.role==='guest'",timeout=15000); await f.wait_for_function("!S.gone[0]",timeout=15000); await same('合流')
    r=await asyncio.gather(a.evaluate(WALK,6),f.evaluate(WALK,6)); ck('合流のあとも歩ける',min(r)>0,r); await same('合流のあと')
    # 両方が進んでいたら、それぞれの続きを守る
    await f.evaluate("FB.db.goOffline()"); await a.wait_for_function("PT.role==='host'",timeout=15000); await f.wait_for_function("S.gone[0]",timeout=15000); ia,ib=await a.evaluate("S.p.inv.map(i=>i.id).join()"),await f.evaluate("S.p.inv.map(i=>i.id).join()")
    await asyncio.gather(a.evaluate("act({a:'wait'})"),f.evaluate("act({a:'wait'})")); await f.evaluate("FB.db.goOnline()"); await f.wait_for_function("!PT.on",timeout=15000); await a.wait_for_function("!PT.on",timeout=15000); ck('はぐれても持ち物はそのまま',ia==await a.evaluate("S.p.inv.map(i=>i.id).join()") and ib==await f.evaluate("S.p.inv.map(i=>i.id).join()")); await asyncio.gather(a.evaluate(WALK,4),f.evaluate(WALK,4)); ck('1人で続けられる',await a.evaluate("!S.ps&&!D.run.ps&&D.run.v===1"))
    # 開き直し → 1人で続き
    ia=await a.evaluate("S.p.inv.map(i=>i.id).join()") # 歩く間に拾うことがある
    await a.reload(); await rdy(a); ck('開き直しても続き',await a.evaluate("!!S&&S.depth===2&&S.p.inv.map(i=>i.id).join()")==ia)
    # 帰る → もう一度2人で
    for x in (a,f):
      await x.evaluate("async()=>{const i={id:++S.seq,k:'homef'};S.p.inv=S.p.inv.slice(0,8);S.p.inv.push(i);await act({a:'use',id:i.id})}"); await x.wait_for_selector('[data-home]'); await x.click('[data-home]')
    await a.wait_for_timeout(500); ck('街へ戻った',await a.evaluate("!S&&!D.run") and await f.evaluate("!S&&!D.run"),await a.evaluate("[D.store.join(),D.gear.length].join('|')"))
    await f.wait_for_function('NET.others.size===1'); await f.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await f.click('[data-pt=open]'); await a.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await a.wait_for_selector('[data-pt=join]',timeout=8000); await a.click('[data-pt=join]'); await a.wait_for_function('PT.on'); await same('2回目')
    # 宝は2人とも。1人が帰り火を使うと、2人で帰る
    await f.evaluate("()=>{const t=F();t.tre={...DIRS.map(([x,y])=>({x:S.p.x+x,y:S.p.y+y})).find(q=>Core.canStep(t,S.p.x,S.p.y,q.x,q.y)&&!(q.x===S.ps[1].p.x&&q.y===S.ps[1].p.y))};t.mobs=[];S.p.inv.push({id:++S.seq,k:'homef'});S.vn++;ptSend()}"); await f.evaluate("async()=>{const t=F().tre;await act({a:'move',d:DIRS.findIndex(([x,y])=>S.p.x+x===t.x&&S.p.y+y===t.y)})}"); await same('宝'); ck('宝は2人とも',await a.evaluate("!!S.treasure&&S.ps[0].treasure===S.ps[1].treasure"))
    n=[await x.evaluate("[D.tre.length,D.store.length+D.gear.length+S.p.inv.length]") for x in (a,f)]
    await f.evaluate("act({a:'use',id:S.p.inv.find(i=>i.k==='homef').id})"); 
    for x in (a,f): await x.wait_for_selector('[data-home]',timeout=8000)
    if SHOT: await a.screenshot(path='/tmp/p10.png')
    # 結果の画面で開き直しても、受けとれる
    await a.reload(); await rdy(a); await a.wait_for_selector('[data-home]')
    for x in (a,f): await x.click('[data-home]')
    await a.wait_for_timeout(400); m=[await x.evaluate("[D.tre.length,D.store.length+D.gear.length]") for x in (a,f)]; ck('宝と持ち物が倉庫に',m[0][0]==n[0][0]+1 and m[1][0]==n[1][0]+1 and m[0][1]==n[0][1] and m[1][1]==n[1][1]-1,[n,m])
    # 地下30階の主：2人とも同じ映像を見て、一緒に戦い、灯を分けると2人とも外へ
    await a.wait_for_function('NET.others.size===1'); await f.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await f.click('[data-pt=open]'); await a.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await a.wait_for_selector('[data-pt=join]',timeout=8000); await a.click('[data-pt=join]'); await a.wait_for_function('PT.on'); await same('主の前')
    await f.evaluate("async()=>{while(S.depth<29){const t=F();t.mobs=[];t.traps=[];S.ps.forEach(q=>{q.p.hp=q.p.mhp=300;q.p.food=100});Core.co.use(S,PT.seat);S.p.x=t.down.x;S.p.y=t.down.y;const z=S.depth;let w=Date.now();Core.co.act(S,PT.seat,{a:'stairs'},w);if(S.depth===z)Core.co.act(S,PT.seat,{a:'stairs'},w+9000);Core.co.use(S,PT.seat)}const t=F(),o=S.ps[1-PT.seat].p;S.p.x=t.down.x;S.p.y=t.down.y;const q=DIRS.map(([x,y])=>({x:S.p.x+x,y:S.p.y+y})).find(q=>Core.canStep(t,S.p.x,S.p.y,q.x,q.y));o.x=q.x;o.y=q.y;S.vn++;ptSend();loadFloor();window.__g=act({a:'stairs'})}")
    for x in (a,f): await x.wait_for_selector('#cine p.on',timeout=20000)
    ck('2人とも、出会いの映像',await a.evaluate("S.depth")==30 and await f.evaluate("S.depth")==30); await f.wait_for_timeout(600)
    for x in (a,f): await x.click('#cine button'); await x.wait_for_function('!CINE&&!busy',timeout=15000)
    await same('30階'); ck('火皿と主が、相棒にも見える',await a.evaluate("F().fire.length===4&&fixed.filter(g=>g.dish).length===4&&lordM()?.mhp===F().mobs[0].hp"))
    await f.evaluate("()=>{const p=S.p,o=S.ps[1-PT.seat].p;p.x=16;p.y=9;o.x=15;o.y=9;p.hp=o.hp=300;S.vn++;ptSend()}"); await same('主のそば')
    LD="async n=>{for(let i=0;i<n&&S&&!lordM().kn;i++)await act({a:'move',d:0});return [lordM().hp,S.ln]}"
    r=await asyncio.gather(a.evaluate(LD,5),f.evaluate(LD,5)); ck('一緒に戦える',r[0][0]<930,r); await same('主と戦ったあと')
    await f.evaluate("()=>{const t=F();t.mark=[200,201,202];t.fire[0].on=0;S.vn++;ptSend()}"); await a.wait_for_function("LD.mk?.count===3&&fixed.filter(g=>g.dish&&!g.fl.visible).length===1",timeout=5000); ck('床の光と火皿が、相棒にも届く',True); await f.evaluate("()=>{F().mark=null;S.vn++;ptSend()}"); await same('光が消えたあと')
    await f.evaluate("()=>{const m=lordM();m.hp=2;S.ps.forEach(q=>q.p.hp=300);S.vn++;ptSend()}"); await same('あと少し'); await asyncio.gather(a.evaluate(LD,12),f.evaluate(LD,12))
    for x in (a,f): await x.wait_for_selector('#cine button, [data-lord]',timeout=15000); await x.evaluate("CINE&&$('cine').lastChild.click()"); await x.wait_for_selector('[data-lord]',timeout=15000)
    ck('2人とも、灯を分ける札',True); await a.click('[data-lord]')
    for x in (a,f): await x.wait_for_selector('#cine button',timeout=15000); await x.evaluate("$('cine').lastChild.click()"); await x.wait_for_function('!CINE&&!S',timeout=15000)
    ck('2人とも外へ。宝も2人とも',all([await x.evaluate("D.tre.includes('大主の寝息')&&!D.run&&!PT.on&&D.nuw===1") for x in (a,f)])); await a.evaluate("sheet('')"); await f.evaluate("sheet('')")
    # 相棒が画面を閉じる
    await a.wait_for_function('NET.others.size===1'); await f.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await f.click('[data-pt=open]'); await a.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await a.wait_for_selector('[data-pt=join]',timeout=8000); await a.click('[data-pt=join]'); await a.wait_for_function('PT.on'); await same('3回目'); await c2.close(); await a.wait_for_function("PT.role==='host'&&S.gone[0]",timeout=15000); r=await a.evaluate(WALK,6); ck('相棒が閉じても、1人で続く',r>0)
    if SHOT: await a.screenshot(path='/tmp/p11.png')
    print('エラー',errs[:8]); print('NG' if bad or errs else '全部OK',bad); await b.close()
asyncio.run(main())
