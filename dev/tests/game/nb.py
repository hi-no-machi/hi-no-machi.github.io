from mock3 import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=await b.new_context(viewport={'width':390,'height':780}); await c.add_init_script(MOCK+';'+DB)
    await c.add_init_script("if(window.name==='B'){window.__deny=1;const g=Storage.prototype.getItem,s=Storage.prototype.setItem;Storage.prototype.getItem=function(k){return g.call(this,k==='chika3-v1'?'B':k)};Storage.prototype.setItem=function(k,v){return s.call(this,k==='chika3-v1'?'B':k,v)}}")
    async def pg(n):
      g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',e,(e.stack or '')[:300])); await g.route('**/three.min.js',lambda r:r.fulfill(body=three,content_type='text/javascript')); await g.route('**/fonts.g*/**',lambda r:r.abort()); await g.evaluate(f"window.name='{n}'")
      await g.goto('http://localhost:8123/index.html'); await g.wait_for_timeout(1500); await g.fill('#mkname',n+'さん'); await g.click('#mkok'); await g.wait_for_timeout(300); await g.click('[data-close]'); return g
    a=await pg('A'); ev=a.evaluate; W=a.wait_for_timeout; sh=lambda n:a.screenshot(path=n+'.png')
    await ev("()=>{D.fs=null;D.sky=1;buildTown();sheet('')}"); await W(1200); print('town',await ev("WK.map(w=>w.k+':'+w.g.position.x.toFixed(1)+','+w.g.position.z.toFixed(1)).join(' ')"),await ev("walkN()"))
    for i,k in enumerate(['pen','hedge']): await ev("([k,i])=>{while(i===0&&WK.length)walkDel(WK[0]);walkAdd(k,[me.position.x-1.1+i*2.2,me.position.z+.4]).wait=9}",[k,i])
    await ev("()=>{walkAdd('frog',[me.position.x-1.9,me.position.z+1.6]).wait=9;walkAdd('moon',[me.position.x+1.9,me.position.z+1.8]).wait=9;walkAdd('wolf',[me.position.x,me.position.z+2.4]).wait=9}"); await W(900); print('label',await ev("[near?.t,document.getElementById('go').textContent].join()")); await ev("useNear()"); await W(500); await sh('n0')
    await ev("()=>{const w=WK[0];w.wait=0;me.position.set(12,0,6)}"); p0=await ev("[WK[0].g.position.x,WK[0].g.position.z].join()"); await W(3500); print('moved',p0,'->',await ev("[WK[0].g.position.x,WK[0].g.position.z].join()"))
    await a.set_viewport_size({'width':760,'height':620})
    hs=['npc-ship','npc-castle','npc-tree','npc-shroom']
    for i,h in enumerate(hs):
      await ev("h=>{sheet('');toHill(h);sheet('')}",h); await W(500)
      await ev("()=>{const c=document.createElement('canvas');}"); 
      await ev("""([h,i])=>{const q=npcPlan(h);const c=document.createElement('canvas');c.width=760;c.height=620;shootHouse(q,c,0);window['C'+i]=c.toDataURL();shootHouse(q,c,1);window['E'+i]=c.toDataURL()}""",[h,i])
      import base64
      for L in 'CE': open(f'{L}{i}.png','wb').write(base64.b64decode((await ev(f"window.{L}{i}")).split(',')[1]))
    print('sizes',await ev("npcHomes().map(h=>h.b.length).join()")); await a.set_viewport_size({'width':390,'height':780}); await ev("()=>{toHill('npc-castle');sheet('')}"); await W(1500); print('hill',await ev("WK.map(w=>w.n).join()"),await ev("rankOf(D.pid)")); await ev("()=>{me.position.x-=2.2}"); await W(500); print(await ev("near?.t")); await sh('n1')
    await ev("()=>{sheet('');claimTent()}"); await W(5000); await ev("closeBuild()"); await W(800); print('mine',await ev("[rankOf(D.pid),homes().length].join()")); await ev("()=>{toTown()}"); await W(800); print('back',await ev("WK.length")); await b.close()
asyncio.run(main())
import cv2,numpy as np
cv2.imwrite('S2.png',np.vstack([np.hstack([cv2.imread(f'{L}{i}.png') for i in range(4)]) for L in 'CE'])); cv2.imwrite('S3.png',np.hstack([cv2.imread('n0.png'),cv2.imread('n1.png')]))
