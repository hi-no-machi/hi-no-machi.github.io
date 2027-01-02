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
    await ev("()=>{D.store=['sword','ishield','stick','kama'];D.gear=[{k:'csword',p:3,s:['wide']}];D.res.stone=9;D.res.crystal=3;D.amb=5000;D.built={forge:1};forgeView()}"); await W(300); print('forge',await a.locator('[data-tm]').count()); await a.click('[data-tm="0"]'); await W(200); await a.click('[data-tm=s][data-k=sword]'); await W(200); print(await ev("[JSON.stringify(D.gear),D.store.join(),D.res.stone,D.amb].join('|')"))
    await a.locator('[data-tm]').first.scroll_into_view_if_needed(); await sh('s1'); await ev("()=>{YZ.tab='sell';VS.store()}"); await a.locator('[data-yg]').first.scroll_into_view_if_needed(); await sh('s2'); await a.click('[data-yg="0"]'); await W(200); print('sold',await ev("[D.amb,D.gear.length].join()"))
    await ev("()=>{sheet('');V.cave()}"); await W(200); await sh('s3'); print('pk',await ev("V.pk.map(i=>V.list[i][0]).join()")); await a.click('#dive'); await W(1500); print('in',await ev("[S.p.inv.map(i=>Core.name(i)).join(),S.p.wep,S.p.shd,Core.guard(S),D.store.join(),D.gear.length].join('|')"))
    await ev("""()=>{const f=F(),add=k=>S.p.inv.push({id:++S.seq,k,b:false,p:2,u:['kama','mirror'].includes(k)?1:0});['kama','mirror','whet','oil','fuse','moss'].forEach(add);S.p.inv=S.p.inv.filter(i=>!['maru','yakuso'].includes(i.k));bag()}"""); await W(300); await sh('s4')
    use="k=>{const i=S.p.inv.find(i=>i.k===k);itemMenu(i.id)}"
    await ev(use,'whet'); await a.click('[data-do=use]'); await W(900); await ev(use,'oil'); await a.click('[data-do=use]'); await W(900); await ev(use,'fuse'); await W(100); await sh('s5'); await a.locator('[data-to]').first.click(); await W(900); print('fused',await ev("JSON.stringify(S.p.inv.map(i=>[Core.name(i),i.s]))"),await a.inner_text('#log'))
    # 深い階の見た目と敵
    for d,ks in [(4,['kage','bat']),(6,['wisp','beetle']),(8,['dragon','golem']),(10,['dragon','kage'])]:
      await ev("""([d,ks])=>{while(S.floors.length<d)Core.act(S,{a:'debug'})||0;}""",[d,ks]) if 0 else None
      print(d,await ev("""([d,ks])=>{S.over=null;S.p.hp=S.p.mhp=300;while(S.depth<d){const f=F();S.p.x=f.down.x;S.p.y=f.down.y;f.mobs=[];Core.act(S,{a:'stairs'})}const f=F();const r=[...Array(9).keys()].map(c=>f.rm.map((v,i)=>v===c?i:-1).filter(i=>i>=0)).sort((a,b)=>b.length-a.length)[0],xs=r.map(i=>i%34),ys=r.map(i=>i/34|0),x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys);const cx=(x0+x1)>>1,cy=Math.min(y1,y0+2);S.p.x=cx;S.p.y=cy;const its=['msword','sunsh','cshield','fsword','homef','hammer'];f.mobs=ks.map((k,n)=>({id:9000+d*10+n,k,x:cx-1+n*2,y:cy-1,hp:99,mhp:99,atk:5,def:0,nap:false,slp:50,al:9,loot:null}));its.forEach((k,n)=>{const x=x0+n%(x1-x0+1),y=y1;f.items=f.items.filter(o=>o.x!==x||o.y!==y);f.items.push({x,y,it:{id:9500+d*10+n,k,p:0}})});for(let i=0;i<f.seen.length;i++)f.seen[i]=1;S.p.dir=4;loadFloor();S.p.hp=300;return [S.depth,f.mobs.length,!!f.tre,!!f.down].join()}""",[d,ks])); await W(1500); await sh(f'q{d}')
    await ev("()=>{const m=F().mobs[0];m.slp=0;m.al=9;S.p.dir=0;act({a:'wait'})}"); await W(900)
    await ev("()=>{S.p.inv.push({id:7777,k:'homef'});S.treasure='はじまりの灯';S.tres=['水底の鐘','はじまりの灯'];act({a:'use',id:7777})}"); await W(1200); print((await a.inner_text('#sheet')).replace('\n',' ')[:160]); await a.click('[data-home]'); await W(900); print('home',await ev("[JSON.stringify(D.gear),D.store.join(),D.tre.join(),D.rec.deep].join('|')"))
    await ev("()=>{Core;begin(Core.start(['maru',{k:'csword',p:4,s:[]}],{}));S.p.food=0;S.p.hp=1;act({a:'wait'})}"); await W(1200); print('lost',await a.locator('[data-pick]').count()); await a.locator('[data-pick]').last.click(); await a.click('[data-keep]'); await W(800); print(await ev("JSON.stringify(D.gear)")); await b.close()
asyncio.run(main())
import cv2,numpy as np
for o,l in (('S1',['s1','s2','s3']),('S2',['s4','s5','q4']),('S3',['q6','q8','q10'])): cv2.imwrite(o+'.png',np.hstack([cv2.imread(x+'.png') for x in l]))
