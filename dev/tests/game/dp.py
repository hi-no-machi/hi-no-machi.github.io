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
    go="(q)=>{if(S){S.over={win:true};settle(null)}sheet('');testView();$('sheet').querySelector(`[data-ts=\"${q[0]}\"]${q[1]?'[data-dp]':':not([data-dp])'}`).click()}"
    room="()=>{const f=F();f.seen.fill(1);const p=S.p,m=f.mobs.filter(m=>!m.hide).slice(0,3),c=f.rm.map((v,i)=>v).filter(v=>v>=0);const cnt={};c.forEach(v=>cnt[v]=(cnt[v]||0)+1);const r=+Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];const t=f.t.map((v,i)=>i).filter(i=>f.rm[i]===r&&f.t[i]===1);const mid=t[t.length>>1];p.x=mid%W;p.y=mid/W|0;let n=0;for(const q of m){const s=t.filter(i=>{const d=Math.max(Math.abs(i%W-p.x),Math.abs((i/W|0)-p.y));return d>0&&d<3&&!f.mobs.some(o=>o.x===i%W&&o.y===(i/W|0))});if(s.length){const i=s[(n++*5)%s.length];q.x=i%W;q.y=i/W|0;q.nap=false;q.slp=9}}loadFloor();hud()}"
    fl=[(1,1),(11,1),(21,1),(31,1),(41,1),(51,1),(61,1),(71,1),(81,1),(91,1),(100,1),(19,0)]
    for i,q in enumerate(fl):
      await ev(go,list(q)); await W(250); await ev(room); await W(900); await sh(f'd{i}')
    print('test leaves no trace',await ev("()=>{const b=JSON.stringify([D.foe,D.rec,D.gear]);settle(null);return b===JSON.stringify([D.foe,D.rec,D.gear])+''&&!S}"))
    # 本物の底なし
    await ev("()=>{D.end=1;D.store=['sword','ishield'];save();V.pk=null;V.deep=1;V.cave()}"); await W(200); await sh('r0'); await a.click('#dive'); await W(500)
    dn="(n)=>{while(S.depth<n){const f=F();S.p.x=f.down.x;S.p.y=f.down.y;f.mobs=[];S.p.hp=S.p.mhp;Core.act(S,{a:'stairs'})}loadFloor();hud()}"
    print('deep',await ev("[S.deep,S.depth,Core.LAST].join()")); await ev(dn,10); await ev("()=>{S.bag={amb:50,wood:2};const f=F(),r=f.rest,d=DIRS.findIndex(([x,y])=>Core.canStep(f,r.x-x,r.y-y,r.x,r.y));S.p.x=r.x-DIRS[d][0];S.p.y=r.y-DIRS[d][1];S.p.hp=5;loadFloor();act({a:'move',d})}"); await W(1500); await sh('r1')
    print('rest',await ev("[S.depth,D.rec.bot,!!D.lights['t.x1'],S.floors.filter(x=>x).length].join()")); await a.click('[data-rs=rest]'); await W(1500); print('hp',await ev("[S.p.hp,S.p.mhp].join()")); am=await ev("D.amb"); await a.click('[data-rs=freeze]'); await W(500)
    print('town',await ev("[!S,D.deepS.depth,D.run,D.amb].join()"),am, 'size',await ev("localStorage.getItem('chika3-v1').length")); await a.reload(); await W(2500); await ev("()=>{sheet('');V.cave()}"); await W(200); await sh('r2'); await a.click('[data-t=redive]'); await W(700); print('back',await ev("[S.depth,D.deepS,S.p.lv].join()"))
    await ev(dn,19); await ev(room); await W(700); await sh('r3'); await ev(dn,40); await ev("()=>{S.floors[S.depth-1].mobs=[];const f=F();S.p.x=f.tre.x;S.p.y=f.tre.y+0;}"); print('d40',await ev("[S.depth,!!F().rest,!!F().tre,S.floors.length].join()"))
    await ev("()=>{const f=F(),r=f.tre,d=DIRS.findIndex(([x,y])=>Core.canStep(f,r.x-x,r.y-y,r.x,r.y));S.p.x-=DIRS[d][0];S.p.y-=DIRS[d][1];act({a:'move',d})}"); await W(1500); print('tre',await ev("S.tres.join()"))
    await ev("()=>{S.p.hp=1;S.p.inv=S.p.inv.filter(i=>i.k!=='life');const q=DIRS.map(([x,y])=>({x:S.p.x+x,y:S.p.y+y})).find(q=>Core.canStep(F(),S.p.x,S.p.y,q.x,q.y));const m=Core.add(S,'wolf',q);m.al=9;m.atk=999;}"); 
    for i in range(6):
      await ev("act({a:'wait'})"); await W(300)
      if await ev("!!S?.over"): break
    await W(600); print('over',await ev("JSON.stringify(S.over)")); await sh('r4')
    await b.close()
asyncio.run(main())
import cv2,numpy as np
for o,l in (('S1',['d0','d1','d2','d3','d4','d5']),('S2',['d6','d7','d8','d9','d10','d11']),('S3',['r0','r1','r2','r3','r4'])): cv2.imwrite(o+'.png',np.hstack([cv2.imread(x+'.png') for x in l]))
