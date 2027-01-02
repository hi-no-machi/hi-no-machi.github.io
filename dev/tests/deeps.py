# 洞窟の立札を、2人で見る： bash dev/test.sh deeps.py 。潜った深さが街に届く、倒れても残る、深い順、底なしは結んだ人だけ、霧、写真
# OLD=前の版のアドレス（http://localhost:8200/index.html など）を付けると、前の版の人が混ざっても、灯の記録がこわれないかも見る
import asyncio,os
from playwright.async_api import async_playwright
P=int(os.environ.get('P','0')); W='#w=testworldcode123456'; H=f'http://localhost:{8124+P}/index.html{W}'; OLD=os.environ.get('OLD'); OUT=os.environ.get('SHOT'); bad=[]
def ck(n,ok,v=''): print('ok ' if ok else 'NG ',n,v); ok or bad.append(n)
async def main():
  async with async_playwright() as p:
    g='/usr/bin/google-chrome'; b=await p.chromium.launch(executable_path=g if os.path.exists(g) else '/opt/pw-browsers/chromium',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]
    async def pg(u,name,extra='',url=H):
      c=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=2 if OUT else 1); await c.add_init_script('window.__notitle=1'); await c.route('**/fonts.g*/**',lambda r:r.abort())
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body=f"window.FB_CONFIG={{apiKey:'x',projectId:'demo',databaseURL:'http://localhost:{5555+P}?ns={u}',test:'{u}'}}"))
      x=await c.new_page(); x.set_default_timeout(15000); x.on('pageerror',lambda e:errs.append((name,str(e)[:200]))); await x.goto(url); await x.wait_for_function('typeof musicTick==="function"',timeout=20000)
      await x.evaluate("([n,e])=>{D.ava={...AVA0,name:n};D.eco=1;D.hello=1;D.tip={all:1,one:1};D.sky=1;D.rank=2;eval(e);save()}",[name,extra]); await x.reload()
      try: await x.wait_for_function("typeof musicTick==='function'&&SH.state==='on'",timeout=20000)
      except Exception: print('つながらない',name,errs,await x.evaluate("typeof SH==='undefined'?0:[SH.state,SH.ready,FB.ok,DP.got]")); raise
      await x.wait_for_timeout(800); return x
    a,f=await asyncio.gather(pg('ua','ソラ子','D.rec.deep=7;D.end=1;D.rec.bot=31;D.lights["o.hearth"]={t:1}'),pg('ub','カイ')); rows="()=>[...document.querySelectorAll('#sheet .it')].map(e=>e.textContent)"
    async def shot(x,n):
      if OUT: await x.wait_for_timeout(1200); await x.screenshot(path=f'{OUT}/{n}.png')
    # 歩いて近づくと読める
    await f.evaluate("()=>{sheet('');me.position.set(DPAT[0],0,DPAT[1]+.8);me.ang=Math.PI;camT.copy(me.position)}"); await f.wait_for_timeout(900); ck('2人で乗る石は踏まない',await f.evaluate("PAIR.every(([x,z])=>Math.hypot(x-me.position.x,z-me.position.z)>1)&&!pairStep.said")); ck('近づくとボタンが出る',await f.text_content('#go')=='立札を読む' and not await f.evaluate("$('go').hidden")); await shot(f,'town')
    await f.click('#go'); await f.wait_for_function("()=>document.querySelectorAll('#sheet .it').length===1"); r=await f.evaluate(rows); ck('前の記録が街に届く',r==['ソラ子地下7階まで灯を届けた'],r); ck('結んでいない人に、底なしは見えない','底なし' not in await f.text_content('#sheet'))
    # 潜って、倒れる。立札を開いたままの人にも届く
    await a.evaluate("()=>{sheet('');begin(Core.start(['sword'],{one:1}))}"); dive="async n=>{while(S.depth<n){const f=F();f.mobs=[];S.p.x=f.down.x;S.p.y=f.down.y;S.p.hp=99;await act({a:'stairs'});await wait(50)}}"
    await a.evaluate(dive,9); ck('着いた階を数える',await a.evaluate('D.rec.deep')==9,await a.evaluate('[S.depth,D.rec.deep]')); await a.evaluate("()=>{S.over={win:false,cause:'てすと'};settle(null)}")
    await f.wait_for_function("()=>document.querySelector('#sheet .it')?.textContent.includes('地下9階')"); ck('倒れても残り、すぐ見える',True)
    await f.evaluate("()=>{sheet('');begin(Core.start(['sword'],{one:1}))}"); await f.evaluate(dive,12); await f.evaluate("()=>{S.over={win:false,cause:'てすと'};settle(null)}"); await f.evaluate('()=>VS.deeps()'); r=await f.evaluate(rows); ck('深い順に並び、自分がわかる',r==['カイ（あなた）地下12階まで灯を届けた','ソラ子地下9階まで灯を届けた'],r)
    await a.wait_for_timeout(800); await a.evaluate('()=>VS.deeps()'); ck('相手にも同じ順',len(await a.evaluate(rows))==2); await a.click('[data-dp=b]'); r=await a.evaluate(rows); ck('結んだ人は、底なしも見られる',r==['ソラ子（あなた）地下31階まで灯を届けた'],r)
    n="async()=>Object.keys((await FB.db.ref(FB.W+'/db/lights').get()).val()||{}).filter(k=>k.startsWith('dive-')).length"; k=await a.evaluate(n); await a.reload(); await a.wait_for_function("typeof SH!=='undefined'&&SH.state==='on'&&DP.got",timeout=30000); await a.wait_for_timeout(800); ck('開き直しても、記録は増えない',await a.evaluate(n)==k==4,k)
    ck('灯の記録は、そのまま',await a.evaluate("SH.lights.has('o-hearth')&&![...SH.lights.keys()].some(k=>k.startsWith('dive'))"))
    await a.evaluate("()=>{D.ava.name='ソラ';save();tell(true)}"); await f.wait_for_timeout(1200); await f.evaluate('()=>VS.deeps()'); ck('名前を変えたら、今の名前',(await f.evaluate(rows))[1].startswith('ソラ地下'))
    pa=await a.evaluate('D.pid'); await f.evaluate("i=>{D.hid=[i];twSeen();VS.deeps()}",pa); r=await f.evaluate(rows); ck('霧の人は、名前が出ない',r[1].startswith('霧の人'),r); await f.evaluate("()=>{D.hid=[];twSeen()}")
    w="async p=>{try{await FB.db.ref(FB.W+'/db/lights/dive-a20-'+p).set({n:'x',p,t:Date.now()});return 1}catch(e){return 0}}"; ck('ほかの人の記録は書けない',await f.evaluate(w,pa)==0)
    if OLD:
      o=await pg('uc','むかし','D.rec.deep=5',OLD+W); ck('前の版でも動き、灯の記録もそのまま',await o.evaluate("SH.state==='on'&&SH.lights.has('o-hearth')&&![...SH.lights.keys()].some(k=>k.startsWith('dive'))"))
    if OUT:
      for i,(nm,d) in enumerate([('ハヤト',20),('みどり',16),('タケル',9),('ゆず',6),('もも',3),('りく',2)]): await f.evaluate("([n,d,i])=>{const o=window.__o||=dpRows;(window.__x||=[]).push({c:'a',p:'test'+i,d,n,t:i});dpRows=c=>[...o(c),...__x].sort((a,b)=>b.d-a.d||a.t-b.t)}",[nm,d,i])
      await f.evaluate("()=>{buildTown();VS.deeps()}"); await shot(f,'board'); await f.evaluate("()=>{sheet('');D.sky=2;buildTown();me.position.set(DPAT[0]+1,0,DPAT[1]+1.5);camT.copy(me.position)}"); await shot(f,'night'); await f.evaluate('()=>mapView()'); await shot(f,'map')
    ck('エラーなし',not errs,errs); await b.close(); print('NG '+' / '.join(bad) if bad else '全部ok')
asyncio.run(main())
