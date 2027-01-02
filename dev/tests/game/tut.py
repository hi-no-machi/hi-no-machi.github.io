# はじめての案内： 新しい人の通し、続きの人、もう慣れた人
from mock3 import *
import json,sys
OUT='/tmp/tut'; import os; os.makedirs(OUT,exist_ok=True); bad=[]
def ck(n,ok,v=''): print('ok ' if ok else 'NG ',n,v); ok or bad.append(n)
async def page(b,old=None,size=(390,780),touch=True):
    c=await b.new_context(viewport={'width':size[0],'height':size[1]},has_touch=touch,is_mobile=touch); await c.add_init_script(MOCK); await c.add_init_script(DB)
    if old: await c.add_init_script("if(!localStorage.getItem('__o')){localStorage.setItem('__o','1');localStorage.setItem('chika3-v1',%r)}"%json.dumps(old))
    await c.route('**/three.min.js',lambda r:r.fulfill(content_type='text/javascript',body=three)); await c.route('**/fonts.g*/**',lambda r:r.abort())
    a=await c.new_page(); a.on('pageerror',lambda e:ck('エラー',False,str(e)[:300])); await a.goto('http://localhost:8123/index.html'); await a.wait_for_function('typeof musicTick==="function"',timeout=40000); await a.wait_for_timeout(1200); return a
AVA={'type':'human','name':'ためし'}
async def new(b,size,tag,touch=True):
    a=await page(b,None,size,touch); ev=a.evaluate; W=a.wait_for_timeout; n=[0]
    async def S(): n[0]+=1; await a.screenshot(path=f'{OUT}/{tag}{n[0]}.png')
    tip=lambda:ev("$('tip').hidden?'':$('tip').innerText.replace(/\\n/g,' ')"); st=lambda:ev("$('step').hidden?'':$('step').innerText.replace(/\\n/g,' ')")
    async def to(js): await ev("p=>{me.position.set(p[0],0,p[1]);camT.copy(me.position)}",await ev(js)); await W(700)
    await ev("()=>{D.sky=1}"); await a.fill('#mkname','ルカ'); await a.click('#mkok'); await W(3800); await S(); await a.click('#sheet [data-close]'); await W(900); await S()
    ck(tag+'まずは、ひとまわり',await ev("walkOn()&&!stepAim()&&!document.querySelector('#state .chips')") and '見つけた場所' in await st(),await st()); far=await ev("ST.sg.filter(s=>s.visible).length"); ck(tag+'名札は近くだけ',far<6,far)
    for k in ('board','mix','cook','build','shelf','home','store','furni'): await to(f"(()=>{{const s=spotsT.find(s=>s.id==='{k}');return [s.x,s.z]}})()"); await a.wait_for_function("k=>Object.keys(D.walk.p).length>7||D.walk.p[k]",arg=k,timeout=9000)
    ck(tag+'8か所でひとまわり',await ev("D.walk.ok===1&&!walkOn()&&Object.keys(D.walk.p).length>=8"),await tip()); await S(); await to("[0,2.4]")
    ck(tag+'矢印は右',0.8<await ev("()=>{const q=stepAim(),p=me.position;return Math.atan2(q.x-p.x,p.z-q.z)}")<2.2,await st())
    await to("[PLOT(0).x-.6,PLOT(0).z+.6]"); await a.wait_for_function("$('step').innerText.includes('押そう')",timeout=8000); ck(tag+'畑に着いた','種をまく' in await st(),await st()); await ev("useNear()"); await W(300); await S(); ck(tag+'畑の案内',await a.locator('.tipc').count()==1); await a.click('[data-t=plantall]'); await W(1400); ck(tag+'つなぎ','パン' in await tip(),await tip()); await S()
    sp=lambda i:f"(()=>{{const s=spotsT.find(s=>s.id==='{i}');return [s.x,s.z]}})()"
    await to(sp('cook')); await ev("useNear()"); await W(200); ck(tag+'台所の案内',await a.locator('.tipc').count()==1); await S(); await ev("V.make(COOK,'台所','')"); ck(tag+'描き直しても残る',await a.locator('.tipc').count()==1); await a.locator('[data-t=make]:not([disabled])').first.click(); await W(200); ck(tag+'押したら消える',await a.locator('.tipc').count()==0); await a.click('[data-close]'); await W(1200); print(await st(),'|',await tip())
    await to(sp('board')); await ev("useNear()"); await W(200); await a.locator('[data-t=order]:not([disabled])').first.click(); await W(1300); print(await st(),'|',await tip()); ck(tag+'頼みごと',await ev("D.fs.includes(2)"))
    await to(sp('board')); await ev("useNear()"); await W(200); ck(tag+'2度目は出ない',await a.locator('.tipc').count()==0); await a.click('[data-close]')
    await ev("mapView()"); await W(300); await S(); await ev("sheet('')")
    await ev("toHill()"); await W(1200); ck(tag+'丘の案内','みんなの丘' in await tip(),await st()); await S()
    await to(sp('guide')); await ev("useNear()"); await W(300); await a.click('[data-rk=claim]'); await a.wait_for_function("!BM.on||!document.body.querySelector('#build.film')",timeout=30000); await W(600); await ev("()=>{BM.on&&closeBuild();sheet('')}"); await W(1500); ck(tag+'テント',await ev("!!D.home&&D.fs.includes(3)"),await st()+'|'+await tip()); await ev("toTown()"); await W(900); print(await st())
    await to("[1.2,-6.0]"); print(await st()); await to("[0,CVZ+2.6]"); await ev("GD.on=1"); await W(400); print(await st()); await ev("GD.on=0;V.cave()"); await ev("sheet('');near={t:'cave'};useNear()"); await W(300); await S(); await a.click('#dive'); await W(1700); ck(tag+'洞窟の案内',bool(await tip()),await tip()); await S()
    seen=set()
    for i in range(12):
        await ev("async()=>{if(!S||S.over)return;for(let i=0;i<5;i++)await act({a:'move',d:Math.random()*8|0})}"); await W(600); seen.add(await tip())
    await ev("()=>{S.over=null;D.tip.foe=1;TP.t=0;S.p.hp=5;sheet('')}"); await a.wait_for_function("D.tip.hurt",timeout=8000); seen.add(await tip()); print(seen); ck(tag+'体力の案内',await ev("!!D.tip.hurt")); await S()
    await ev("()=>{S.over={win:true,depth:1};settle(null)}"); await W(1800); ck(tag+'全部おわり',await ev("D.fs.length===5&&$('step').classList.contains('idle')"),await tip()); await S()
    await a.reload(); await W(2500); ck(tag+'開き直しても、終わったまま',await ev("D.fs.length===5&&$('step').classList.contains('idle')&&$('tip').hidden"))
async def olds(b):
    base={'ava':AVA,'hello':1,'eco':1,'sky':1,'store':['maru'],'res':{'wood':9,'stone':9,'crystal':9,'wheat':9,'shroom':0},'rec':{'dive':0,'win':0,'best':0}}
    async def vet(name,extra):
        a=await page(b,{**base,**extra}); ev=a.evaluate; ck(name+'：案内は出ない',await ev("D.tip.all===1&&$('step').classList.contains('idle')&&$('tip').hidden")); ck(name+'：データはそのまま',await ev("D.res.wood===9&&D.store.length===1&&D.ava.name==='ためし'"))
        await ev("toHill()"); await a.wait_for_timeout(700); await ev("near={t:'cook'};useNear()"); ck(name+'：丘と台所も静か',await ev("$('tip').hidden&&!document.querySelector('.tipc')")); await ev("sheet('');guideView('aim')"); await a.click('[data-tipsw]'); await ev("sheet('');near={t:'cook'};useNear()"); ck(name+'：もう一度出せる',await a.locator('.tipc').count()==1)
    async def mid():
        a=await page(b,{**base,'fs':[0,1],'done':0}); ev=a.evaluate; ck('途中の人：続きから',await ev("stepNow()===2&&!$('step').hidden&&!D.tip.all"),await a.inner_text('#step')); await ev("guideView('aim')"); await a.wait_for_timeout(200); await a.screenshot(path=OUT+'/mid.png'); await a.click('[data-tipsw]'); ck('途中の人：消せる',await ev("$('step').classList.contains('idle')&&!stepAim()"))
    async def cave():
        a=await page(b,{**base,'fs':[0,1,2,3],'rec':{'dive':2,'win':1,'best':0},'done':1}); ev=a.evaluate; await ev("()=>{begin(Core.start(['maru'],{}))}"); await a.wait_for_timeout(1200); ck('潜ったことがある人：洞窟は静か',await ev("$('tip').hidden"))
    await asyncio.gather(vet('古い人',{'done':12}),vet('全部終えた人',{'fs':[0,1,2,3,4],'done':3}),mid(),cave())
async def main():
  async with async_playwright() as p:
    go=lambda:p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    w=sys.argv[1:] or ['p','w','old']; bs=[await go() for _ in w]; r=await asyncio.gather(*[new(b,(390,780),'p') if k=='p' else new(b,(1100,640),'w',False) if k=='w' else olds(b) for k,b in zip(w,bs)],return_exceptions=True) # 引数で、p スマホ／w パソコン／old もう遊んでいる人 だけにできる
    for x in r:
        if x: ck('止まった',False,repr(x)[:600])
    print('だめだった物',bad)
    for b in bs: await b.close()
if __name__=="__main__": asyncio.run(main())
