# 南の門： くぐると丘へ自動で移る。戻った直後や、門のそばを通っただけでは飛ばない
from mock3 import *
import json
bad=[]
def ck(n,ok,v=''): print('ok ' if ok else 'NG ',n,v); ok or bad.append(n)
OLD={'ava':{'type':'human','name':'ためし'},'hello':1,'eco':1,'sky':1,'store':['maru'],'res':{'wood':9,'stone':9,'crystal':9,'wheat':9,'shroom':0},'rec':{'dive':0,'win':0,'best':0}}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); await c.add_init_script(MOCK); await c.add_init_script(DB)
    await c.add_init_script("if(!localStorage.getItem('__o')){localStorage.setItem('__o','1');localStorage.setItem('chika3-v1',%r)}"%json.dumps(OLD))
    await c.route('**/three.min.js',lambda r:r.fulfill(content_type='text/javascript',body=three)); await c.route('**/fonts.g*/**',lambda r:r.abort())
    a=await c.new_page(); a.on('pageerror',lambda e:ck('エラー',False,str(e)[:300])); await a.goto('http://localhost:8123/index.html'); await a.wait_for_function('typeof musicTick==="function"',timeout=40000); await a.wait_for_timeout(1200)
    ev=a.evaluate; W=a.wait_for_timeout; K=a.keyboard
    pos=lambda:ev("[HM.on,me.position.x.toFixed(2),me.position.z.toFixed(2)].join()")
    at=lambda x,z:ev("p=>{goal=null;me.position.set(p[0],0,p[1]);camT.copy(me.position)}",[x,z])
    hill=lambda:a.wait_for_function("HM.on",timeout=20000)
    await ev("()=>{sheet('');window.__n=0;const f=toHill;toHill=id=>{__n++;f(id)}}")
    await at(0,15.4); await W(500); ck('門の手前では飛ばない',not await ev("HM.on"),await pos()); await a.screenshot(path='/tmp/gate1.png')
    await K.down('ArrowDown'); await hill(); await W(1500); ck('下へ歩くと丘に着く、1回だけ',await ev("HM.on&&__n===1"),await pos()); await K.up('ArrowDown'); await a.screenshot(path='/tmp/gate2.png')
    await K.down('ArrowDown'); await W(300); await ev("toTown()"); await W(2500); ck('下を押したまま戻っても、飛ばされない',not await ev("HM.on"),await pos())
    await K.up('ArrowDown'); await W(500); ck('立ち止まっても街のまま',not await ev("HM.on"),await pos()); await K.down('ArrowDown'); await hill(); ck('押し直せば、また行ける',True); await K.up('ArrowDown'); await ev("toTown()"); await W(400)
    await at(-2.4,17.8); await K.down('ArrowRight'); await W(1500); await K.up('ArrowRight'); ck('横に通るだけなら飛ばない',not await ev("HM.on"),await pos())
    await at(8,16); await K.down('ArrowDown'); await W(1500); await K.up('ArrowDown'); ck('門から遠い下の端では飛ばない',not await ev("HM.on"),await pos())
    await at(0,15.6); await ev("goal={x:0,z:18}"); await hill(); ck('行き先を押して歩いても着く',True); await ev("toTown()"); await W(400)
    await at(0,16.4); await W(300); await ev("useNear()"); await W(300); ck('これまでのボタンでも行ける',await ev("HM.on")); await ev("toTown()"); await W(400)
    town=lambda:a.wait_for_function("!HM.on",timeout=20000)
    await ev("()=>{window.__t=0;const f=toTown;toTown=()=>{__t++;f()};toHill()}"); await W(400); await K.down('ArrowUp'); await town(); await W(2000); ck('丘で橋へ歩くと街に着く、1回だけ',await ev("!HM.on&&__t===1"),await pos()); await K.up('ArrowUp')
    await ev("toHill()"); await at(-6,49); await K.down('ArrowUp'); await W(1500); await K.up('ArrowUp'); ck('橋から遠い上の端では移らない',await ev("HM.on"),await pos())
    await at(-1.5,47.3); await K.down('ArrowRight'); await W(900); await K.up('ArrowRight'); ck('橋の前を横に通るだけなら移らない',await ev("HM.on"),await pos())
    await at(0,49); await ev("goal={x:0,z:44}"); await town(); ck('橋を押して歩いても街に着く',True)
    ck('データはそのまま',await ev("D.res.wood===9&&D.store.length===1&&D.ava.name==='ためし'"))
    await b.close(); print('NG',bad) if bad else print('全部ok')
asyncio.run(main())
