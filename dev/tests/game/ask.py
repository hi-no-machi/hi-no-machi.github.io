# 次は何をしよう？（ask.js）： 聞く、選ぶ、矢印が付く、着いたら消える。新しい人、古いデータの人、丘と街の行き来
from tut import *
OUT='/tmp/ask'; os.makedirs(OUT,exist_ok=True)
BASE={'ava':AVA,'hello':1,'eco':1,'sky':1,'mat1':1,'store':['stick'],'res':{'wood':9,'stone':9,'crystal':0,'wheat':1,'shroom':0},'rec':{'dive':0,'win':0,'best':0}}
T="$('sheet').innerText"
async def one(b,tag,size,touch):
    a=await page(b,{**BASE,'fs':[0]},size,touch); ev=a.evaluate; W=a.wait_for_timeout
    async def to(js): await ev("p=>{me.position.set(p[0],0,p[1]);camT.copy(me.position)}",await ev(js)); await W(500)
    async def ask(): (await a.click('#step')) if touch else (await a.keyboard.press('h')); await W(150)
    async def pick(i): # その案が出るまで「ほかの話」を押して、選ぶ
        for _ in range(12):
            if await a.locator(f'[data-nx=go][data-i="{i}"]').count(): await a.click(f'[data-nx=go][data-i="{i}"]'); await W(300); return True
            await a.click('[data-nx=more]')
        return False
    ix=lambda at:ev("at=>NXI.find(x=>x.at===at&&x.when())?.i??-1",at); st=lambda:ev("$('step').innerText.replace(/\\n/g,' ')")
    await a.screenshot(path=f'{OUT}/{tag}1.png'); await ask(); await a.screenshot(path=f'{OUT}/{tag}2.png'); t=await ev(T); ck(tag+'一歩と、3つの話','はじめの一歩 2/5' in t and await a.locator('[data-nx=go]').count()==3,t.replace('\n',' ')[:400])
    ck(tag+'同じ行き先は並ばない',await ev("!nxPick().some(x=>x.at==='cook')"))
    ck(tag+'石切り場を選ぶ',await pick(await ix('gstone'))); ck(tag+'矢印が石切り場へ',await ev("(s=>Math.hypot(stepAim().x-s.x,stepAim().z-s.z)<.1)(spotsT.find(s=>s.id==='gstone'))&&stepM.visible"),await st()); await a.screenshot(path=f'{OUT}/{tag}3.png')
    await to("(s=>[s.x,s.z+1.2])(spotsT.find(s=>s.id==='gstone'))"); await ev("near={t:'gstone'};useNear()"); await W(300); ck(tag+'着いたら一歩へ戻る',await ev("!NX.go&&stepNow()===1"),await st())
    await ask(); ck(tag+'土地を選ぶ',await pick(await ix('guide'))); ck(tag+'まず丘の入口へ',await ev("Math.abs(stepAim().z-28)<.1"),await st()); await ev("toHill()"); await W(600); ck(tag+'丘では案内板へ',await ev("(q=>q.x===stepAim().x&&q.z===stepAim().z)(spotsT.find(s=>s.id==='guide'))"),await st())
    await ask(); await a.click('[data-nx=stop]'); await W(200); ck(tag+'やめられる',await ev("!NX.go")); await ask(); ck(tag+'丘から畑を選ぶ',await pick(await ix('empty'))); ck(tag+'まず街へ',await ev("(q=>q.x===stepAim().x)(spotsT.find(s=>s.id==='back'))"),await st()); await ev("toTown()"); await W(500)
    await to("[PLOT(0).x-.6,PLOT(0).z+.6]"); ck(tag+'押すボタンの名前','種をまく' in await st(),await st()); await ev("useNear()"); await a.click('[data-t=plantall]'); await W(300); ck(tag+'植えたら終わり',await ev("!NX.go&&nxPlot(false)<0"))
    await ev("()=>{D.plots.forEach(p=>p&&(p.t=0))}"); await ask(); ck(tag+'実ったら先に出る',await ev("nxPick()[0].at==='ripe'")); await pick(await ix('ripe')); await ev("harvest()"); await W(400); ck(tag+'ほかの畑で採っても消える',await ev("!NX.go"))
    await ask(); ck(tag+'ミナを選ぶ',await pick(await ix('mina'))); ck(tag+'ミナへ',await ev("stepAim().lb==='話す'"),await st())
    bad0=await ev("(()=>{const o=[];for(const x of NXI){NX.go=x;for(const h of [0,1]){HM.on=!!h;let q;try{q=stepAim()}catch(e){o.push(x.t+e)}}HM.on=false;NX.go=x;if(x.when()&&!stepAim())o.push(x.t)}NX.go=null;return o})()"); ck(tag+'出ている案は、どれも行き先がある',not bad0,bad0)
async def old(b):
    a=await page(b,{**BASE,'done':12,'rec':{'dive':5,'win':3,'best':0}}); ev=a.evaluate; k=await ev("Object.keys(D).sort().join()"); ck('古い人：札は静か',await ev("$('step').classList.contains('idle')&&!stepAim()"),await a.inner_text('#step')); await a.screenshot(path=OUT+'/old1.png')
    await a.click('#step'); await a.wait_for_timeout(200); t=await ev(T); ck('古い人：一歩は出ない','はじめの一歩' not in t and await a.locator('[data-nx=go]').count()==3); await a.click('[data-nx=go]'); await a.wait_for_timeout(300); ck('古い人：矢印',await ev("!!stepAim()&&stepM.visible")); ck('古い人：保存の形は同じ',k==await ev("Object.keys(D).sort().join()"))
    await ev("()=>{NX.go=null;begin(Core.start(['maru'],{}))}"); await a.wait_for_timeout(900); ck('洞窟では出ない',await ev("getComputedStyle($('step')).display==='none'"))
async def main():
  async with async_playwright() as p:
    go=lambda:p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    bs=[await go() for _ in range(3)]
    for x in await asyncio.gather(one(bs[0],'p',(390,780),True),one(bs[1],'w',(1100,640),False),old(bs[2]),return_exceptions=True):
        if x: ck('止まった',False,repr(x)[:600])
    print('だめだった物',bad)
if __name__=='__main__': asyncio.run(main())
