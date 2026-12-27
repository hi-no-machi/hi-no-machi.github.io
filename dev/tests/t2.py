import asyncio
from playwright.async_api import async_playwright
H='http://localhost:8124/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]
    rdy=lambda x:x.wait_for_function('typeof musicTick==="function"',timeout=30000)
    async def pg(n,h):
      c=await b.new_context(viewport={'width':390,'height':780})
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body="(()=>{const u=sessionStorage.u||=('U'+Math.random().toString(36).slice(2,8));window.FB_CONFIG={apiKey:'x',projectId:'demo',databaseURL:'http://localhost:5555?ns='+u.toLowerCase(),test:u.toLowerCase()};window.US_HIDE=1500})()"))
      await c.add_init_script('window.__notitle=1'); await c.route('**/fonts.g*/**',lambda r:r.abort())
      x=await c.new_page(); x.on('pageerror',lambda e:errs.append((n,str(e)[:200]))); await x.goto(H+h); await rdy(x); return x
    a=await pg('A','#w=testworldcode123456&own=testownerkey123456'); f=await pg('B','#w=testworldcode123456')
    for x,n in ((a,'父'),(f,'ビー')): await x.bring_to_front(); await x.evaluate("n=>{D.ava={...AVA0,name:n};D.eco=1;save();sheet('')}",n); await x.reload(); await rdy(x); await x.wait_for_timeout(2500)
    print('owner',await a.evaluate("[US.own,location.hash].join()"),await f.evaluate("[US.own,location.hash].join()"))
    for i in range(3):
      for x in (a,f): await x.bring_to_front(); await x.evaluate("()=>{me.position.x+=1;tell(true)}"); await x.wait_for_timeout(2500)
    await f.evaluate("()=>{setTimeout(()=>{throw Error('ためしのエラー')},0)}"); await f.wait_for_timeout(1500); print('B',await f.evaluate("JSON.stringify(US.d)"))
    await f.evaluate("usSend(true)"); await f.evaluate("FBUI.open()"); await f.wait_for_timeout(300); print('Bに見える?',await f.evaluate("!!document.querySelector('[data-us]')")); await f.screenshot(path='/tmp/v2.png')
    await f.evaluate("usView()"); await f.wait_for_timeout(1000); print('B view',await f.evaluate("document.querySelector('#sheet')?.innerText.slice(0,80)"))
    await a.bring_to_front(); await a.evaluate("FBUI.open()"); await a.wait_for_timeout(300); await a.click('[data-us]'); await a.wait_for_timeout(1500); print(await a.evaluate("document.querySelector('#sheet')?.innerText")); await a.screenshot(path='/tmp/v1.png')
    await a.evaluate("document.querySelector('.usc').scrollIntoView()"); await a.wait_for_timeout(300); await a.screenshot(path='/tmp/v3.png'); print(await a.evaluate("US.csv"))
    # 裏に回る → 切れる → 戻る
    hid="h=>{Object.defineProperty(document,'hidden',{get:()=>h,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>h?'hidden':'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"
    await f.evaluate(hid,True); await a.wait_for_timeout(4000); print('hidden',await f.evaluate("[FB.ok,US.off].join()"),'A sees',await a.evaluate("NET.others.size"))
    await f.bring_to_front(); await f.evaluate(hid,False); await f.wait_for_timeout(3000); await f.evaluate("()=>{me.position.x+=1;tell(true)}"); await f.wait_for_timeout(1500); print('back',await f.evaluate("[FB.ok,NET.others.size,SH.state].join()"),'A sees',await a.evaluate("[NET.others.size,[...NET.others.values()].map(o=>o.name)].join()"))
    print(errs); await b.close()
asyncio.run(main())
