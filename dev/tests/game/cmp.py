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
    # 何もない人
    print('start',await ev("[endOk(),D.cv,D.slabs.length,compPct()].join()")); await ev("()=>{D.fs=null;loreView('tale')}"); await W(300); await sh('c0')
    deep='()=>{sheet("");begin(Core.start(["maru"],{}));S.p.hp=S.p.mhp=500;const f=F();S.p.x=f.down.x;S.p.y=f.down.y;f.mobs=[];act({a:"stairs"})}'
    out='()=>{S.over={win:true};}'
    fin=await ev("()=>Object.getOwnPropertyNames(window).length")
    r=[]
    # 街だけの人：思い出と夜は十分、洞窟0回
    print('noCave',await ev("()=>{D.fr={gen:9,sora:9,mina:9,haru:9};D.done=20;for(const w of WHO)while(loreTalk(w));D.nights=3;return [folkN(),endOk(),loreTalk('mina')].join()}"))
    for i in range(4):
        await ev(deep); await W(1500)
        if i==0: await ev("slabRead(2)"); await W(100)
        print('cv',await ev("[S.depth,D.cv].join()")); await ev("()=>{sheet('');S.over={win:false};leave?.()}") if False else await ev("()=>{S=null;D.run=null;town();copyTell()}"); await W(300)
        print('copy',await ev("()=>{let n=0;while(loreTalk('mina')&&n<9)n++;return [n,D.copy.join('/'),endOk()].join()}"))
    await sh('c1'); await ev("loreView('tale')"); await W(200); await sh('c2')
    await a.click('[data-lo=end]'); await W(400); await a.click('[data-op=skip]'); await W(1500); print('after',await ev("[OP.on,D.end,D.hats.hood,compPct()].join()")); await sh('c3')
    await ev("()=>{D.gz={sword:1,lid:1,stick:1};compView()}"); await a.click('[data-cp=z4]'); await W(200); await sh('c4')
    print(await ev("()=>{D.slabs=[...SKEY];D.nights=8;D.lo={gen:3,sora:3,mina:3,toto:3,haru:3};for(const k in ITEMS)D.gz[k]=1;D.foe={};for(const k in MOBS)D.foe[k]=1;for(const t of Core.TREASURES)D.tz[t]=1;D.furn={};for(const k in FURN)D.furn[k]=1;for(const k in HATS)D.hats[k]=1;for(const k in TR)D.lights['t.'+k]={t:1,m:''};for(let i=1;i<9;i++)D.lights['t.n'+i]={t:1,m:''};for(const x of BK){D.lights['o.'+x]={t:1,m:''};for(const y of BK)if(x!==y)D.lights[mixId(x,y)]={t:1,m:''}}compView();return COMP.map(c=>compN(c).join('/')).join(' ')+' '+compPct()}")); await W(200); await sh('c5')
    for i in range(8): await a.click('[data-cg]:not([data-cg=all])'); await W(150)
    print('lights',await ev("[ownN(),MINE,D.hats.flame,D.amb].join()")); await ev("()=>{for(const k of LIFEK)life(k,1e6);compView()}"); await a.click('[data-cg=z9]'); await W(200); await a.click('[data-cg=all]'); await W(300); print('crown',await ev("[D.hats.flame,hatOk('flame'),compPct()].join()")); await sh('c6')
    await ev("()=>{D.lit='t.z1';D.ava.head='flame';save();sheet('');maker()}"); await W(1500); await ev("()=>{}"); await W(1500); await sh('c7'); await ev("()=>{D.ava.head='hood';maker()}"); await W(2500); await sh('c8')
    await a.reload(); await W(2500); print('reload',await ev("[D.lit,D.end,D.cv].join()")); await b.close()
asyncio.run(main())
import cv2,numpy as np
for o,l in (('S1',['c0','c2','c7','c8']),('S2',['c4','c5','c6','c7','c8'])): cv2.imwrite(o+'.png',np.hstack([cv2.imread(x+'.png') for x in l]))
