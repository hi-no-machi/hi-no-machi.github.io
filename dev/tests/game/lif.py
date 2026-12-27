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
    print('keys',await ev("[LTOWN.has('wheat'),LTOWN.has('crystal'),[...LTOWN.s].join('/'),daily().furn.length].join()"))
    await ev("()=>{D.fs=null;D.res.wheat=9;loreView('tale')}"); await W(200); await sh('l0'); await ev("loreView('folk')"); await W(100); await sh('l1')
    print('cook',await ev("()=>{let r=[];for(let i=0;i<6;i++){D.res.wheat=9;V.make(COOK,'台所','');$('sheet').querySelector('[data-t=make]').click()}return [D.life.cook,lifeLv('cook')].join()}"))
    print('farm',await ev("()=>{sheet('');D.life.farm=69;for(let i=0;i<plotN();i++)D.plots[i]={k:'mugi',t:1,sec:1};harvest();return [D.life.farm,lifeLv('farm'),D.furn?.scarecrow].join()}")); await W(4200); await sh('l2')
    print('talk',await ev("()=>[lifeTalk('sora'),lifeTalk('sora')].join()")); await W(200); await sh('l3')
    print('sell',await ev("()=>{sheet('');D.res.wheat=30;D.res.crystal=5;YZ.tab='sell';VS.store();$('sheet').querySelector('[data-ys=wheat][data-n=\"1\"]').click();const a=D.life.trade;$('sheet').querySelector('[data-ys=crystal][data-n=\"1\"]').click();return [a,D.life.trade].join()}"))
    # 見ばえの点：見本の家
    print('score',await ev("()=>{const r=[];const go=(k)=>{D.home=D.home||{...newHome(),b:'',p:[]};D.rank=4;const pl=housePlan(k,...HOUSES[k].slice(2,4));return k};return Object.keys(HOUSES).join()}"))
    await ev("()=>{sheet('');D.debt=0;claimTent()}"); await W(6000); await ev("closeBuild()"); await W(500); print('tent',await ev("homeScore()"))
    for k in []:
        try: await ev("(k)=>{D.rank=4;D.debt=0;const p=housePlan(k,...HOUSES[k].slice(2,4));D.home.b=pack16(p.a);D.home.p=p.p;}",k); print(k,await ev("homeScore()"))
        except Exception as x: print(k,str(x)[:100])
    for k in await ev("Object.keys(HOUSES)"): 
        print(k,await ev("(k)=>{const p=housePlan(k,...HOUSES[k].slice(2,4));D.home.b=pack16(p.a);D.home.p=p.p;return homeScore()}",k))
    # 家具10こ
    await ev("()=>{sheet(Object.keys(FURN).filter(k=>!FURN[k][1]).map(k=>`<div class=it><canvas width=${PX} height=${PX} data-th=P:${k} style='width:110px;height:110px'></canvas><span>${FURN[k][0]}</span></div>`).join('').replace(/^/,'<div style=display:grid;grid-template-columns:1fr_1fr;gap:4px>'.replace('_',' '))+'</div>');for(const x of $('sheet').querySelectorAll('[data-th]'))thumb(x.dataset.th,x);$('sheet').firstElementChild.style.cssText='max-height:none;font-size:12px'}"); await W(800); await a.set_viewport_size({'width':390,'height':900}); await W(600); await sh('l5'); await a.set_viewport_size({'width':390,'height':780})
    await ev("()=>{for(const k of LIFEK)life(k,1e6);save()}"); await W(500); await ev("()=>{D.end=1;lifeView()}"); await W(300); await sh('l4'); print('max',await ev("[LIFEK.map(lifeLv).join('/'),Object.keys(D.lights).filter(i=>/^t.y/.test(i)).length,ownN(),COMP.map(c=>compN(c).join('/')).join(' ')].join(' ')")); 
    print('whisp',await ev("()=>LIFEK.map(k=>{let n=0;while(lifeTalk(LIFE[k].who))n++;return n}).join()")); await ev("compPage('z9')"); await W(200); await sh('l6')
    await a.reload(); await W(2000); print('reload',await ev("[lifeLv('farm'),D.wh.farm,D.furn.minilight].join()")); await b.close()
asyncio.run(main())
import cv2,numpy as np
for o,l in (('S1',['l0','l1','l2','l3']),('S2',['l4','l6'])): cv2.imwrite(o+'.png',np.hstack([cv2.imread(x+'.png') for x in l]))
