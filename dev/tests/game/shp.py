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
    a=await pg('A'); ev=a.evaluate; W=a.wait_for_timeout; S=lambda n,g=a:g.screenshot(path=n+'.png')
    Q="construct(housePlan('shop'));TS.remove(BM.film.g);BM.film=null;BM.grow=0;$('build').classList.remove('film');redrawLot()"
    await ev("()=>{D.sky=1;D.rank=4;D.debt=0;D.amb=99999;D.store=['maru','kinoko','sword','yakuso','baguette','brioche','maru'];toHill();VS.guide();D.home={hn:'家',b:'',u:'',p:[],t:Date.now(),v:Date.now()};save();sendHome();sheet('');toHill(D.pid);openBuild();"+Q+";$('bname').value='イサムの店';closeBuild()}"); await W(800)
    await ev("()=>{const l=lotAt(HM.page*0+rankOf(D.pid)%12);me.position.set(l[0]+2.2,0,l[1]+7.9)}"); await W(900); print(await a.inner_text('#go')); await S('h1'); await a.click('#go'); await W(200)
    await a.click('[data-sp=wish][data-y=a]'); await a.click('[data-k=maru][data-sp]'); await W(150); await a.click('[data-y=c]'); await a.click('[data-k=sword][data-sp]'); await W(100); await a.click('[data-y=a]')
    for k in ['kinoko','yakuso','baguette']: await a.click(f'[data-k={k}][data-sp]'); await W(120)
    await W(500); await S('h2'); print('stock',await ev("stockOf(D.pid).map(x=>x.k+x.y).join()"),'store',await ev("D.store.join()"),'pend',await ev("D.pend.length"),'shelf free',await ev("SH.shelf.filter(x=>!x.shop).length")); await a.click('[data-close]'); await W(700); await S('h3')
    # Bが訪ねる（書き込めない人）
    f=await pg('B'); fe=f.evaluate; await fe("()=>{D.sky=1;D.rank=4;D.debt=0;D.amb=99999;D.amb=5000;VS.shelf()}"); await f.wait_for_timeout(400); await S('h4',f); await f.click('[data-go]'); await f.wait_for_timeout(600); await fe("()=>{const h=homes().find(h=>!h.id.startsWith('npc')),l=lotAt(rankOf(h.id)%12);me.position.set(l[0]+2.2,0,l[1]+7.9)}"); await f.wait_for_timeout(700); print('B',await f.inner_text('#go')); await f.click('#go'); await f.wait_for_timeout(200); await S('h5',f)
    r0=await ev("D.amb"); await f.locator('[data-sp=take]').nth(1).click(); await f.wait_for_timeout(300); await a.bring_to_front(); await W(1200); await f.bring_to_front(); await f.wait_for_timeout(900); print('B wood',await fe("D.amb"),'store',await fe("D.store.join()"),'pend',await fe("D.pend.length"),'| A wood',r0,await ev("D.amb"),await ev("JSON.stringify(D.slog)"))
    await f.locator('[data-sp=take]').nth(0).click(); await a.bring_to_front(); await W(1200); await f.bring_to_front(); await f.wait_for_timeout(700); print('B limit',await f.locator('[data-sp=take]:not([disabled])').count(),await fe("D.store.join()"))
    # 2人が同時に：交換の材料が返る
    print('race',await fe("()=>{D.amb=0;D.stook=null;SH.shelf.push({id:'zz-1',k:'maru',by:'x',p:'zz',t:1,shop:true,y:'a',w:{n:'y',p:'q',i:'other'}});D.pend=[{i:'me-1',o:'t',s:'zz-1',y:35}];onShelf({metadata:{},docs:SH.shelf.map(x=>({id:x.id,data:()=>({k:x.k,n:x.by,p:x.p,t:x.t,shop:1,y:x.y,w:x.w})}))});return [D.amb,D.pend.length].join()}"))
    # 街の人が来る
    await a.bring_to_front(); s0=await ev("[stockOf(D.pid).length,Object.values(D.res).reduce((a,b)=>a+b)+'/'+D.amb].join()"); await ev("()=>{D.npc.at=Date.now()-VISIT*1.01;SH.shelf.forEach(x=>x.t-=VISIT*2);shopTick()}"); await W(1500); print('npc',s0,await ev("[stockOf(D.pid).length,Object.values(D.res).reduce((a,b)=>a+b)+'/'+D.amb,D.slog[0].n+D.slog[0].s,D.store.join(),D.pend.length].join()"))
    await ev("()=>{shopView(homes().find(h=>h.id===D.pid))}"); await W(200); await ev("()=>{$('sheet').firstElementChild.scrollTop=9999}"); await W(200); await S('h6')
    # 引っこめる・台をこわす
    await ev("()=>{$('sheet').firstElementChild.scrollTop=0}"); n=await ev("D.store.length"); await a.locator('[data-sp=back]').first.click(); await W(500); print('back',n,await ev("D.store.length")); await a.click('[data-close]'); n=await ev("[stockOf(D.pid).length,D.store.length].join()"); await ev("()=>{openBuild();BM.p=BM.p.filter(p=>p[0]!=='stall');BM.dirty=true;closeBuild()}"); await W(900); print('no stall',n,await ev("[stockOf(D.pid).length,D.store.length].join()"))
    print('bad',await ev("JSON.stringify([jobs({i:'abc',p:'abc',o:'p',k:'maru',x:{y:'constructor'}}),jobs({i:'abc',p:'abc',o:'p',k:'maru'}).x])")); await b.close()
asyncio.run(main())
j=lambda o,l:cv2.imwrite(o,np.hstack([cv2.resize(cv2.imread(i+'.png'),(390,780)) for i in l]))
j('A.png',['h1','h2','h3']); j('B.png',['h4','h5','h6'])
