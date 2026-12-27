import cv2,numpy as np
from mock3 import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=await b.new_context(viewport={'width':390,'height':780}); await c.add_init_script(MOCK+';'+DB)
    await c.add_init_script("if(window.name==='B'){window.__deny=1;const g=Storage.prototype.getItem,s=Storage.prototype.setItem;Storage.prototype.getItem=function(k){return g.call(this,k==='chika3-v1'?'B':k)};Storage.prototype.setItem=function(k,v){return s.call(this,k==='chika3-v1'?'B':k,v)}}")
    async def pg(n):
      g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',e,(e.stack or '')[:300])); await g.route('**/three.min.js',lambda r:r.fulfill(body=three,content_type='text/javascript')); await g.route('**/fonts.g*/**',lambda r:r.abort()); await g.evaluate(f"window.name='{n}'")
      await g.goto('http://localhost:8123/index.html'); await g.wait_for_timeout(1500); await g.fill('#mkname',n+'さん'); await g.click('#mkok'); await g.wait_for_timeout(300); await g.click('[data-close]'); return g
    a=await pg('A'); ev=a.evaluate; W=a.wait_for_timeout
    await ev("()=>{D.bell=today();mixView()}"); await a.click('[data-sh=night]'); print(await a.inner_text('[data-nb]')); await a.click('[data-nb=drill]'); await W(800); print(await ev("[NG.on,D.amb].join()"))
    await ev("()=>{NG.t0=Date.now()-(NLEN-2)*1e3;NG.dirty=true}"); await W(4500); print((await a.inner_text('#sheet')).replace('\n',' ')[:300]); print(await ev("[NG.on,D.amb,hurtList().length,D.nights||0].join()")); await b.close()
asyncio.run(main())
