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
    for i,q in enumerate([(19,0),(99,1)]):
      await ev(go,list(q)); await W(250); await ev("()=>{F().mobs=F().mobs.filter(m=>m.boss);return F().mobs.map(m=>m.boss+m.hp+'/'+m.atk).join()}"); print(await ev("F().mobs.map(m=>m.boss+' '+m.hp+'/'+m.atk).join()")); await ev(room); await W(900); await sh(f'b{i}')
    await ev(go,[100,1]); await ev("restView()"); await W(300); await sh('b2'); await ev("()=>{sheet('');bag()}"); await W(200); await sh('b3')
    await ev("()=>{if(S){S.over={win:true};settle(null)}D.end=1;D.gz={};compView();compPage('z4')}"); await W(200); await sh('b4'); await ev("compPage('z6')"); await W(200); await sh('b5'); await b.close()
asyncio.run(main())
import cv2,numpy as np
cv2.imwrite('S1.png',np.hstack([cv2.imread(f'b{i}.png') for i in range(6)]))
