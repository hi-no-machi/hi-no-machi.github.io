import asyncio
from playwright.async_api import async_playwright
H='http://localhost:8124/index.html'; IL='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/15.1.0'; AL='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36 Line/15.1.0/IAB'; IG='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Mobile Instagram 300'; SF='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Version/18 Safari/604.1'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]; n=[0]
    async def ctx(ua):
      n[0]+=1; u=f'user{n[0]}'; c=await b.new_context(viewport={'width':390,'height':760},user_agent=ua)
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body="window.FB_CONFIG={apiKey:'x',projectId:'demo',databaseURL:'http://localhost:5555?ns=%s',test:'%s'}"%(u,u)))
      await c.add_init_script('window.__notitle=1'); await c.route('**/fonts.g*/**',lambda r:r.abort()); x=await c.new_page(); x.on('pageerror',lambda e:errs.append(str(e)[:200])); return x
    r=lambda x:x.wait_for_function('typeof musicTick==="function"',timeout=40000); rd=lambda x:x.wait_for_selector('#inapp .go:not(.wait)',timeout=30000)
    x=await ctx(IL); await x.goto(H+'#w=testworldcode123456'); await rd(x); print('新規',await x.evaluate("[document.querySelector('#inapp .go').innerText,document.querySelector('#inapp .go').href,location.href].join(' | ')")); await r(x); await x.screenshot(path='/tmp/i1.png')
    await x.click('#inapp .no'); print('このまま',await x.evaluate("[!!document.querySelector('#inapp'),location.href].join()")); await x.evaluate("()=>{D.ava={...AVA0,name:'おいなり'};D.eco=1;D.amb=4321;save();sheet('')}"); await x.reload(); await r(x); print('読み直しは出ない',await x.evaluate("!!document.querySelector('#inapp')"))
    await x.evaluate("sessionStorage.clear()"); await x.evaluate("()=>{D.amb=5555;save()}"); await x.reload(); await rd(x); await r(x); await x.screenshot(path='/tmp/i2.png'); L=await x.evaluate("document.querySelector('#inapp .go').href"); print('続き',L[:200])
    s=await ctx(SF); await s.goto(L); await r(s); await s.wait_for_timeout(500); print('Safari側',await s.evaluate("[D.ava?.name,D.amb,location.href,!!document.querySelector('#inapp')].join(' | ')"))
    await s.evaluate("()=>{D.amb=9999;save()}"); await s.wait_for_timeout(200); await s.evaluate("async()=>{BT.at=0;await btSave(true)}")
    await x.reload(); await rd(x); await r(x); print('LINEを開き直しても古い物で上書きしない',await x.evaluate("D.amb"), await s.evaluate("btRef().get().then(v=>JSON.parse(v.val().d).amb)"))
    for u in (AL,IG,SF):
      y=await ctx(u); await y.goto(H+'#w=testworldcode123456'); await r(y); await y.wait_for_timeout(800); print(await y.evaluate("document.querySelector('#inapp>div')?.innerText.replace(/\\n+/g,' / ')"))
      if u==IG: await y.screenshot(path='/tmp/i3.png')
    print(errs); await b.close()
asyncio.run(main())
