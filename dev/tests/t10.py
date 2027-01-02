# ためし歩き：作った人の端末にだけボタンが出て、終わったあと、記録、持ち物、立札、街のデータに何も残らないか。SHOT=1 で絵も撮る
import asyncio,json,os
from playwright.async_api import async_playwright
H='http://localhost:8124/index.html#w=testworldcode123456'; SHOT=os.environ.get('SHOT')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None,args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]; bad=[]
    def ck(n,ok,x=''): print('ok ' if ok else 'NG ',n,'' if ok else x,flush=True); ok or bad.append(n)
    async def pg(u,n,h=''):
      c=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=2 if SHOT and u=='ua' else 1); await c.route('**/fonts.g*/**',lambda r:r.abort())
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body=f"window.FB_CONFIG={{apiKey:'x',projectId:'demo',databaseURL:'http://localhost:5555?ns={u}',test:'{u}'}};"))
      await c.add_init_script("window.__notitle=1;if(!localStorage.getItem('chika3-v1'))localStorage.setItem('chika3-v1',JSON.stringify({ava:{type:'human',name:'%s'},hello:1,tip:{all:1,one:1},eco:1,end:1,amb:500,store:['maru','kama','stick'],gear:[{k:'sword',p:3,s:[]}],rec:{dive:3,win:1,deep:12}}))"%n)
      x=await c.new_page(); x.set_default_timeout(20000); x.on('pageerror',lambda e:errs.append((n,str(e)[:300]))); await x.goto(H+h); await x.wait_for_function("typeof musicTick==='function'&&SH.state==='on'"); return x
    a=await pg('ua','エー','&own=testownerkey123456'); f=await pg('ub','ビー'); g=await pg('uc','シー','&own=wrongownerkey12345'); await a.wait_for_function('US.own===true'); await f.wait_for_function('NET.others.size===2'); await g.wait_for_timeout(1500)
    cave="()=>{sheet('');V.pk=null;V.deep=0;V.cave();return !!document.querySelector('[data-try]')}"
    ck('作った人には、出る',await a.evaluate(cave)); ck('ほかの人には、出ない',not await f.evaluate(cave)); ck('まちがった鍵では、出ない',not await g.evaluate(cave))
    await f.evaluate("()=>{testView();document.querySelector('[data-ts]').click()}"); ck('ほかの人は、画面を無理に開いても始められない',await f.evaluate('!S'))
    await f.evaluate("()=>{sheet('');window.__s=new Set();window.__w=new Set();setInterval(()=>{for(const o of NET.others.values())if(o.name==='エー'){__s.add(o.s);__w.add(o.w||0)}},50)}")
    if SHOT: await a.screenshot(path='/tmp/try1.png')
    await a.wait_for_timeout(2500); MINE="JSON.stringify(Object.fromEntries(Object.entries(D).sort()))"; TOWN="FB.db.ref(FB.W+'/db').get().then(s=>JSON.stringify(s.val()))"
    d0=await a.evaluate(MINE); t0=await a.evaluate(TOWN)
    async def go(d,deep=0): await a.evaluate(cave); await a.click('[data-try=open]'); await a.click(f"[data-ts='{d}']"+('[data-dp]' if deep else ':not([data-dp])')); await a.wait_for_function('!!S')
    async def same(n):
      await a.wait_for_function('!S&&!CINE'); await a.wait_for_timeout(500); d=await a.evaluate(MINE); t=await a.evaluate(TOWN); x,y=json.loads(d0),json.loads(d); ck(n+'：自分のデータは、そのまま',d==d0,{k:(x.get(k),y.get(k)) for k in {*x,*y} if x.get(k)!=y.get(k)}); ck(n+'：街のデータも、そのまま',t==t0)
    # 持ち物から終える。石板を読み、敵を倒し、物を拾う
    await go(16); await a.evaluate("async()=>{await act({a:'wait'});S.bag={wood:5,amb:90};S.p.inv.push({id:++S.seq,k:'nemuri'});slabRead(Object.keys(SLAB)[0]);sheet('');const m=F().mobs.find(m=>!m.boss)||Core.add(S,'nezu',{x:S.p.x,y:S.p.y});for(const[x,y]of DIRS)if(Core.canStep(F(),S.p.x,S.p.y,S.p.x+x,S.p.y+y)&&!Core.mobAt(F(),S.p.x+x,S.p.y+y)){m.x=S.p.x+x;m.y=S.p.y+y;break}m.hp=1;const k=S.kills;for(let i=0;i<30&&S.kills===k&&!S.over;i++){S.p.hp=S.p.mhp;m.slp=9;await act({a:'move',d:DIRS.findIndex(([x,y])=>S.p.x+x===m.x&&S.p.y+y===m.y)})}window.__k=S.kills-k;sheet('');bag()}"); ck('敵を倒した',await a.evaluate('__k')>0)
    if SHOT: await a.screenshot(path='/tmp/try2.png')
    await a.click('[data-try=end]'); await same('途中で終える')
    # 倒れる
    await go(5); await a.evaluate("()=>{S.over={win:false,depth:5,cause:'テスト'};finish()}"); ck('倒れた画面に、残す物の札は出ない',await a.evaluate("!document.querySelector('[data-pick]')&&/残りません/.test($('sheet').textContent)")); await a.wait_for_function("!document.querySelector('[data-home]').disabled"); await a.click('[data-home]'); await same('倒れる')
    # 大主：映像、戦い、灯を分ける、自動で外へ
    await go(30); await a.wait_for_selector('#cine button'); await a.click('#cine button'); await a.wait_for_function('!CINE&&!busy'); ck('30階に大主がいる',await a.evaluate('S.depth===30&&!!lordM()'))
    await a.evaluate("()=>{lordM().nap=false;lordM().kn=1;act({a:'share'})}"); await a.wait_for_selector('#cine button'); await a.click('#cine button'); await same('大主に勝つ')
    # 途中で画面を閉じて、開き直す
    await go(21); await a.evaluate("act({a:'wait'})"); await a.reload(); await a.wait_for_function("typeof musicTick==='function'&&!!S"); ck('開き直しても、ためし歩きのまま',await a.evaluate('S.test===1&&S.depth===21')); await a.wait_for_function("SH.state==='on'"); await a.evaluate('bag()'); await a.click('[data-try=end]'); await same('開き直す')
    # 底なし
    await go(51,1); await a.evaluate("act({a:'wait'})"); await a.evaluate('bag()'); await a.click('[data-try=end]'); await same('底なし')
    s=await f.evaluate('[[...__s].sort().join(),[...__w].join(),DP?JSON.stringify(typeof DP):""]'); ck('ほかの人には、深い階にいるとは伝わらない',s[0]=='0,1' and s[1]=='0',s)
    ck('エラーなし',not errs,errs); print('NG '+str(bad) if bad else '全部OK'); await b.close()
asyncio.run(main())
