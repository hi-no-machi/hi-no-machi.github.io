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
    a=await pg('A'); f=await pg('B'); ev=a.evaluate; fe=f.evaluate; W=a.wait_for_timeout; S=lambda n,g=a:g.screenshot(path=n+'.png')
    async def both(ms):
      for _ in range(2): await a.bring_to_front(); await W(ms); await f.bring_to_front(); await f.wait_for_timeout(ms)
    eq="(()=>{const s=CO.s[0];return pack16(s.a)+'|'+s.p.map(pkey).sort().join()+'|'+s.name})()"
    await a.bring_to_front(); print('town spot',await ev("()=>{D.sky=1;buildTown();const p=spotsT.find(s=>s.id==='site');me.position.set(p.x,0,p.z);return !solid.some(([x,z,r])=>Math.hypot(x-p.x,z-p.z)<r+.28)}")); await W(700); await S('s1'); print(await a.inner_text('#go')); await a.click('#go'); await W(900); await S('s2')
    await ev("()=>{D.res.wood=30;D.res.stone=30;const [x,z]=lotAt(5);me.position.set(x+4,0,z+8.8)}"); await W(700); print(await a.inner_text('#go')); await a.click('#go'); await W(300); await S('s3'); await a.click('[data-yd=sup]'); await W(200); print('sup',await ev("D.res.wood+'/'+D.res.stone")); await a.click('[data-yd=go]'); await W(900); print('on',await ev("[BM.on,BM.co,BM.tab].join()"))
    put="([c,cs])=>{BM.sel=c;BM.tab='wall';snapU();let n=0;for(const q of cs)if(!putAt(q))n++;done(n,'',false);return n}"
    wall=[[x,y,2] for x in range(3,12) for y in range(4)]
    print('A put',await ev(put,['c',wall])); await W(900)
    # B（書きこめない人）も入って、同時に別の所を建てる
    await f.bring_to_front(); await fe("()=>{D.sky=1;D.res.wood=30;D.res.stone=30;toSite();CO.at=0;openBuild(0)}"); await f.wait_for_timeout(900); print('B sees',await fe("BM.a.subarray(0,GND).reduce((t,v)=>t+(v?1:0),0)"))
    print('B put',await fe(put,['m',[[x,0,8] for x in range(2,14)]])); await a.bring_to_front(); print('A same time',await ev(put,['h',[[5,y,8] for y in range(4)]+[[1,0,1]]])); await both(1200)
    print('same',await ev(eq)==await fe(eq),'pend',await ev("D.pend.length"),await fe("D.pend.length"),await ev("JSON.stringify(Object.values(CO.s[0].w))"))
    # Aが元にもどしても、Bの分は残る
    await a.bring_to_front(); await ev("undo()"); await W(900); await both(900); print('undo',await ev("[BM.a[cellI(1,0,1)],BM.a[cellI(5,1,8)],BM.a[cellI(5,0,8)]>0,BM.a[cellI(9,0,8)]>0].join()"),await ev(eq)==await fe(eq))
    # 家具、こわす、名前
    await f.bring_to_front(); print('prop',await fe("()=>{BM.sel='P:bed';BM.tab='prop';snapU();const r=putAt([7,0,5]);snapU();const d=delAt([3,0,2]);$('bname').value='みんなの塔';done(1,'',false);return [r,d,items().some(i=>i.v==='P:case')].join()}")); await both(1300); print(await ev("[CO.s[0].p.length,BM.p.length,CO.s[0].name,$('bname').value,BM.a[cellI(3,0,2)]].join()"),await ev(eq)==await fe(eq))
    await a.bring_to_front(); await ev("setView('top')"); await W(900); await S('s4'); await ev("setView('walk')")
    # 大きな埋め立て（書きこめない人）
    await f.bring_to_front(); print('fill',await fe("()=>{D.res.wood=99;BM.sel='g';snapU();let n=0;for(let y=5;y<8;y++)for(let x=0;x<16;x++)for(let z=0;z<16;z++)if(!putAt([x,y,z]))n++;done(n,'',false);return n}")); 
    for _ in range(5): await both(1100)
    print('fill same',await ev(eq)==await fe(eq),await fe("D.pend.length"),'presence',await fe("NET.last.length"))
    # 記録をまとめる
    await a.bring_to_front(); await ev("()=>{for(let i=0;i<45;i++){BM.sel='c';putAt([i%16,9,i>>4]);coFlush()}}"); await W(1500); n0=await ev("CO.ops.length"); await W(5600); await ev("coTidy()"); await W(2500); print('tidy',n0,await ev("[CO.ops.length,CO.base.length,CO.busy].join()")); await both(900); print('same',await ev(eq)==await fe(eq))
    # 作業を終えて、読み直す
    await a.bring_to_front(); await a.click('#bdone'); await W(900); await S('s5'); print('home safe',await ev("[BM.co,JSON.stringify(D.home)?.length,D.pend.length].join()")); e0=await ev(eq); await a.reload(); await W(2500); print('reload',e0==await ev(eq)); await ev("()=>{toSite();toTown();toHill()}"); await W(600); print('page',await ev("HM.page"),await a.inner_text('#where'))
    print('bad',await ev("JSON.stringify([coClean({c:9,d:''}),coClean({c:0,d:'<b>',a:[['case',1,1,1,0,[]],['bed',99,0,0,0]],r:[-1,'x',5],h:'a'}),jobs({i:'abc',p:'abc',o:'y',x:null})])")); await b.close()
asyncio.run(main())
j=lambda o,l:cv2.imwrite(o,np.hstack([cv2.imread(i+'.png') for i in l])); j('S1.png',['s1','s2','s3']); j('S2.png',['s4','s5'])
