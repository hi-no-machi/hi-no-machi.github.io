from mock3 import *
import cv2,numpy as np
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=await b.new_context(viewport={'width':390,'height':780}); await c.add_init_script(MOCK+';'+DB)
    # 前の版で家を持っていた人として始める
    await c.add_init_script("if(!localStorage['chika3-v1'])localStorage['chika3-v1']=JSON.stringify({pid:'uisamu01',home:{hn:'旅人の家',b:'40a16c',u:'',p:[['bed',4,1,4,0],['dish',5,1,5,0,'maru',1]],t:5,v:6,gen:1},ava:{name:'イサム'},tre:[],store:['sword']})")
    g=await c.new_page(); g.set_default_timeout(8000); g.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500])); await g.route('**/three.min.js',lambda r:r.fulfill(body=three,content_type='text/javascript')); await g.route('**/fonts.g*/**',lambda r:r.abort())
    await g.goto('http://localhost:8123/index.html'); ev=g.evaluate; W=g.wait_for_timeout; S=lambda n:g.screenshot(path=n+'.png'); await W(3200)
    print('migrate',await ev("[D.amb,D.debt,D.rank,D.home.b.length,D.home.p.length,D.store.join('+'),!!D.bak,D.pend.length].join()"),'db',await ev("Object.entries(JSON.parse(localStorage.mockdb||'{}')).filter(([k])=>k.startsWith('homes')).map(([k,v])=>k+v.b.length).join()")); await S('h1'); await g.click('[data-go]'); await ev("()=>{D.sky=1;buildTown()}"); await W(900); await S('h2')
    await ev("()=>{const l=lotAt(0);me.position.set(l[0]+4,0,l[1]+3.9)}"); await W(800); await S('h3'); print('in tent',await ev("!!HM.inside"))
    # 掘れない・範囲の外には建たない
    print('limits',await ev("()=>{openBuild();BM.sel='c';const r=[putAt([1,0,1]),putAt([4,7,12]),putAt([4,-1,12]),delAt([4,-1,12]),putAt([4,0,12]),$('bcel').hidden].join();closeBuild();return r}")); 
    # よろず屋
    await ev("()=>{toTown();Object.assign(D.res,{wood:9,stone:14,crystal:2,wheat:20});D.store.push('maru','maru','brioche');D.tre.push(Core.TREASURES[0]);me.position.set(1.5,0,6.6)}"); await W(700); print(await g.inner_text('#go')); await S('h4'); await g.click('#go'); await W(500); await S('h5'); await g.click('[data-yz=sell]'); await W(300); await S('h6'); a0=await ev("D.amb"); await g.click('[data-ys=stone][data-n="14"]'); print('sell14',await ev("D.amb")-a0,await ev("daily().hot"),'left',await ev("D.res.stone")); await ev("()=>{const b=[...$('sheet').querySelectorAll('[data-ys]')].find(x=>TRE.includes(x.dataset.ys));b.click()}"); print('gem',await ev("[D.amb,D.tre.length].join()"))
    # 返済して、小さな家へ
    await ev("()=>{me.position.set(-6.6,0,4.3);sheet('')}"); await W(500); await g.click('#go'); await W(300); await S('h7'); await g.click('[data-pb=all]'); await W(300); print('debt',await ev("[D.debt,D.amb].join()"),(await g.inner_text('#sheet')).replace('\n',' ')[:60]); await g.click('[data-rk=menu]'); await g.click('[data-rk=up]'); await W(500); await S('h8'); print('models',await g.locator('[data-ok]').count()); await g.click('[data-og="1"]'); await g.wait_for_function("!BM.film&&BM.on",timeout=15000); await W(400); await S('h9'); print('rank1',await ev("[D.rank,D.debt].join()"))
    # 壁を1つ直してから、家を残して敷地だけ広げる
    await ev("()=>{BM.sel='m';putAt([5,0,11]);BM.dirty=true;closeBuild();D.debt=0;D.amb=99999;VS.joint()}"); b0=await ev("D.home.b"); await g.click('[data-rk=up]'); await g.click('[data-rk=keep]'); await W(500); print('keep',b0==await ev("pack16(BM.a)"),await ev("[D.rank,D.debt,putAt([1,0,1])].join()")); await ev("()=>{BM.dirty=true;closeBuild();D.debt=0;D.rank=3;VS.joint()}"); await g.click('[data-rk=up]'); await W(400); print('rank4',await ev("[D.rank,D.debt,$('bcel').hidden,delAt([4,-1,14])].join()")); await g.click('#bdone'); await W(300)
    # 家具12種と帽子
    await ev("()=>{sheet('');D.debt=0;D.furn=Object.fromEntries(Object.keys(FURN).map(k=>[k,1]));D.home.b='';D.home.p=[];openBuild();setView('top');BM.rot=0;Object.keys(FURN).forEach((k,i)=>{BM.sel='P:'+k;const w=putAt([2+(i%4)*4,0,3+(i/4|0)*4]);if(w)console.log(k,w)});BM.dirty=true;redrawLot();BM.yaw=.25;BM.pit=.8;BM.dist=22;$('build').querySelector('[data-bt=prop]').click()}"); print('again',await ev("()=>{BM.sel='P:sofa';return putAt([1,0,1])}")); await W(1500); await S('q0'); await ev("()=>{undo;closeBuild()}")
    await ev("()=>{const l=HEAD.length;D.hats={silk:1,star:1,crown:1};window.__h=['silk','star','crown'].map(h=>{const c=document.createElement('canvas');c.width=c.height=PX;photo({...AVA0,head:h,type:'human'},'head',c);return c.toDataURL()})}"); import base64; cv2.imwrite('hats.png',np.hstack([cv2.imdecode(np.frombuffer(base64.b64decode(u.split(',')[1]),np.uint8),1) for u in await ev("__h")])); await ev("()=>{sheet('');D.amb=5000;D.rank=1;D.debt=0;OV.up=false;VS.joint()}"); await g.click('[data-rk=re]'); await W(200); await g.click('[data-og="1"]'); await g.wait_for_function('!BM.film&&BM.on',timeout=15000); x=await ev('D.amb'); await g.click('#bundo'); print('re',x,await ev('D.amb')); await b.close()
asyncio.run(main())
j=lambda o,l:cv2.imwrite(o,np.hstack([cv2.resize(cv2.imread(i+'.png'),(390,780)) for i in l]))
j('A.png',['h1','h2','h3','h4']); j('B.png',['h5','h6','h7','h8']); j('C.png',['h9','q0'])
