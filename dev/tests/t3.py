import asyncio,subprocess
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]
    c=await b.new_context(viewport={'width':390,'height':780})
    await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body="window.FB_CONFIG={apiKey:'x',projectId:'demo',databaseURL:'http://localhost:5555?ns=me1',test:'me1'}"))
    await c.add_init_script('window.__notitle=1'); await c.route('**/fonts.g*/**',lambda r:r.abort()); x=await c.new_page(); x.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await x.goto('http://localhost:8124/index.html#w=testworldcode123456'); r=lambda:x.wait_for_function('typeof musicTick==="function"',timeout=30000); await r(); await x.evaluate("()=>{D.ava={...AVA0,name:'父'};D.eco=1;save();sheet('')}"); await x.reload(); await r()
    for n in (4,9):
      for w in ('1','0.4'):
        q=subprocess.Popen(['node','bots.js',str(n),w]); await x.wait_for_timeout(5000); a=await x.evaluate("US.d.d+US.down"); await x.wait_for_timeout(20000); d=(await x.evaluate("US.d.d+US.down"))-a; per=d/20*3600/1e6; tot=per*(n+1)
        print(f"{n+1}人 歩く割合{w}: 見えている{await x.evaluate('NET.others.size')} 1人1時間{per:.1f}MB 全員で1時間{tot:.0f}MB 10GBで{10000/tot:.0f}時間")
        if n==9 and w=='1': await x.evaluate("me.position.set(0,0,9)"); await x.wait_for_timeout(1500); await x.screenshot(path='/tmp/ten.png')
        q.kill(); q.wait(); await x.wait_for_timeout(1500)
    print(errs); await b.close()
asyncio.run(main())
