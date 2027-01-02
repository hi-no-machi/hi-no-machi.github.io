# 2人で潜っていて、1人が倒れて開き直し、街へ帰ったとき。残った人の画面から、相棒がちゃんと消えるか
# 画面を裏に回しただけ、通信が切れただけのときは、今まで通り「休んでいる」で待ち、戻れば合流できるか
import asyncio,os
from playwright.async_api import async_playwright
H='http://localhost:8124/index.html'; SHOT=os.environ.get('SHOT')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]; bad=[]
    def ck(n,ok,x=''): print('ok ' if ok else 'NG ',n,x,flush=True); ok or bad.append(n)
    rdy=lambda x:x.wait_for_function('typeof musicTick==="function"',timeout=30000)
    async def leave(x): # 倒れた画面で、残す物を選んで街へ
      await x.wait_for_selector('[data-keep],[data-home]',timeout=9000)
      if await x.locator('[data-pick]').count(): await x.locator('[data-pick]').first.click()
      await x.click('[data-keep],[data-home]')
    async def pg(n):
      c=await b.new_context(viewport={'width':390,'height':780})
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body="(()=>{const u=sessionStorage.u||=('U'+Math.random().toString(36).slice(2,8));window.FB_CONFIG={apiKey:'x',projectId:'demo',databaseURL:'http://localhost:5555?ns='+u.toLowerCase(),test:u.toLowerCase()}})()"))
      await c.add_init_script("window.__notitle=1;if(!localStorage.getItem('chika3-v1'))localStorage.setItem('chika3-v1',JSON.stringify({ava:{type:'human',name:'%s'},hello:1,tip:{all:1,one:1},eco:1,store:['maru','kama','stick'],gear:[]}))"%n)
      await c.route('**/fonts.g*/**',lambda r:r.abort()); x=await c.new_page(); x.on('pageerror',lambda e:errs.append((n,str(e)[:300]))); await x.goto(H+'#w=testworldcode123456'); await rdy(x); return x
    SEE="(()=>({on:PT.on,ps:!!S.ps,gone:S.gone,bar:!$('mate').hidden&&$('mate').innerText,tag:sc.children.filter(o=>o.isSprite&&o.renderOrder===8).length,log:logs.slice(-3).map(l=>l.m)}))()"
    async def pair(a,f): # a が誘い（親）、f が来る（子）
      for x in (a,f): await x.wait_for_function('NET.others.size===1',timeout=15000)
      await a.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await a.click('[data-pt=open]'); await f.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await f.click('[data-pt=join]',timeout=9000)
      for x in (a,f): await x.wait_for_function('PT.on',timeout=8000); await x.evaluate('sheet("")')
      await a.wait_for_timeout(600); await a.evaluate("()=>{F().mobs=[];F().calm=1;S.vn++;ptSend()}")
    HOME="async()=>{S.p.hp=1;S.p.food=0;S.p.inv=S.p.inv.filter(i=>i.k!=='life');for(let i=0;i<5&&!S.over;i++)await act({a:'wait'})}"
    a=await pg('エー'); f=await pg('ビー')
    TAG="sc.children.filter(o=>o.isSprite&&o.renderOrder===8).length"; DIVE="()=>{sheet('');V.pk=null;V.cave();document.querySelector('[data-t=dive]').click()}"
    # 2人とも倒れて（または帰って）街へ → それぞれ1人で入り直す。前の相棒の名前が残らないか
    await pair(a,f); await a.evaluate("()=>{S.ps.forEach((q,i)=>{const p=i===PT.seat?S.p:q.p;p.hp=1;p.food=0;p.inv=p.inv.filter(i=>i.k!=='life')});S.vn++;ptSend()}"); await f.wait_for_function('S.p.hp===1'); await f.evaluate("act({a:'wait'})"); await a.wait_for_function('S.ps[1].p.dn===1',timeout=5000); await a.evaluate("act({a:'wait'})")
    for n,x in (('子',f),('親',a)): await leave(x); await x.wait_for_function('!S'); await x.evaluate(DIVE); await x.wait_for_timeout(700); ck(n+'が1人で入り直すと、前の相棒の名前は出ない',await x.evaluate('!!S&&!S.ps') and await x.evaluate(TAG)==0,await x.evaluate(TAG))
    if SHOT: await f.screenshot(path='/tmp/again.png')
    for x in (a,f): await x.evaluate("()=>{S.over={win:true};finish()}"); await x.click('[data-home]'); await x.wait_for_function('!S')
    for who,stay,left in (('来た側',a,f),('呼んだ側',f,a)):
      await pair(a,f); seat=await left.evaluate('PT.seat')
      await a.evaluate("i=>{const p=S.ps[i].p;if(i===PT.seat){S.p.hp=1;S.p.food=0;S.p.inv=S.p.inv.filter(i=>i.k!=='life')}else{p.hp=1;p.food=0;p.inv=p.inv.filter(i=>i.k!=='life')}S.vn++;ptSend()}",seat); await left.wait_for_function('S.p.hp===1'); await left.evaluate("act({a:'wait'})"); await stay.wait_for_function('S.ps[1-PT.seat].p.dn===1',timeout=5000)
      await left.reload(); await rdy(left); ck(who+'は倒れたあと、開き直すと1人で続き',await left.evaluate('!!S&&!S.ps&&S.p.hp>0')); await left.evaluate(HOME); await leave(left); await left.wait_for_function('!S')
      await stay.wait_for_timeout(4500); s=await stay.evaluate(SEE); ck(who+'が街に帰ると、相棒の姿と欄が消える',not s['bar'] and not s['tag'],s)
      if SHOT: await stay.screenshot(path=f'/tmp/left{seat}.png')
      n=await stay.evaluate("[S.turn,S.p.inv.length,act({a:'wait'})].slice(0,2)"); await stay.wait_for_timeout(300); ck('残った人は、持ち物そのままで続けられる',await stay.evaluate("S.turn")>n[0] and await stay.evaluate("S.p.inv.length")==n[1] and await stay.evaluate("D.run&&!D.run.ps"))
      await stay.evaluate("()=>{S.over={win:true};finish()}"); await stay.click('[data-home]'); await stay.wait_for_function('!S')
    # 裏に回しただけ → 休んでいる → 戻る
    await pair(a,f); await f.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}"); await a.wait_for_function('S.gone?.[1]',timeout=8000); await a.wait_for_timeout(3000); s=await a.evaluate(SEE); ck('裏に回しただけなら、休んでいる',s['on'] and '休んでいる' in s['bar'],s)
    await f.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))}"); await a.wait_for_function('!S.gone[1]',timeout=8000); ck('戻ると合流する',True)
    # 通信が切れただけ → 休んでいる → つながると合流
    await f.evaluate('FB.db.goOffline()'); await a.wait_for_function('S.gone?.[1]',timeout=15000); await a.wait_for_timeout(3000); s=await a.evaluate(SEE); ck('通信が切れただけなら、休んでいる',s['on'] and '休んでいる' in s['bar'],s); await f.evaluate('FB.db.goOnline()'); await a.wait_for_function('!S.gone[1]',timeout=15000); ck('つながると合流する',True)
    # 離れているあいだに、2人とも進んだ → それぞれ1人に。名前だけが残らないか
    await f.evaluate('FB.db.goOffline()'); await a.wait_for_function('S.gone?.[1]',timeout=15000); await f.wait_for_function("PT.role==='host'&&S.gone[0]",timeout=15000); await a.evaluate("act({a:'wait'})"); await f.evaluate("act({a:'wait'})"); await f.evaluate('FB.db.goOnline()')
    for x in (a,f): await x.wait_for_function('!PT.on',timeout=15000); await x.wait_for_timeout(500); s=await x.evaluate(SEE); ck('はぐれたあと、名前も欄も残らない',not s['bar'] and not s['tag'] and not s['ps'],s); await x.evaluate("()=>{S.over={win:true};finish()}"); await x.click('[data-home]'); await x.wait_for_function('!S')
    # ずっと戻らない
    await pair(a,f)
    await f.close(); await a.wait_for_function('S.gone?.[1]',timeout=15000); await a.evaluate('PT.lost-=2e5'); await a.wait_for_timeout(600); s=await a.evaluate(SEE); ck('3分戻らなければ、1人の冒険になる',not s['on'] and not s['ps'] and not s['bar'],s)
    print('エラー',errs[:6]); print('NG' if bad or errs else '全部OK',bad); await b.close()
asyncio.run(main())
