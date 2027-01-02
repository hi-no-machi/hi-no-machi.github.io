# 2人で、ねぐらに踏みこむ（bash dev/test.sh nest2.py）。相棒（guest）が起こしても、2人の画面で同じように起きて、曲が変わり、続けて遊べるか
import asyncio,json,os
from playwright.async_api import async_playwright
H='http://localhost:8124/index.html'; SHOT=os.environ.get('SHOT')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    errs=[]; bad=[]
    def ck(n,ok,x=''):
      print('ok ' if ok else 'NG ',n,x); ok or bad.append(n)
    rdy=lambda x:x.wait_for_function('typeof musicTick==="function"',timeout=30000)
    async def pg(n,h='#w=testworldcode123456'):
      c=await b.new_context(viewport={'width':390,'height':780})
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body="(()=>{const u=sessionStorage.u||=('U'+Math.random().toString(36).slice(2,8));window.FB_CONFIG={apiKey:'x',projectId:'demo',databaseURL:'http://localhost:5555?ns='+u.toLowerCase(),test:u.toLowerCase()}})()"))
      await c.add_init_script("window.__notitle=1;if(!localStorage.getItem('chika3-v1'))localStorage.setItem('chika3-v1',JSON.stringify({ava:{type:'human',name:'%s'},hello:1,tip:{all:1,one:1},eco:1,store:['maru','kama','stick'],gear:[{k:'sword',p:3,s:[]}]}))"%n)
      await c.route('**/fonts.g*/**',lambda r:r.abort())
      x=await c.new_page(); x.on('pageerror',lambda e:errs.append((n,str(e)[:300]))); x.on('console',lambda m:errs.append((n,m.text[:200])) if m.type=='error' and 'ERR_' not in m.text else None)
      await x.goto(H+h); await rdy(x); return c,x
    c1,a=await pg('エー'); c2,f=await pg('ビー'); await a.wait_for_function('NET.others.size===1&&typeof PT!=="undefined"'); await f.wait_for_function('NET.others.size===1')
    await a.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await a.wait_for_selector('[data-pt=open]',timeout=8000); 
    # やめると何も減らない
    await a.click('[data-pt=open]'); 
    await f.evaluate("()=>{sheet('');V.pk=null;V.cave()}"); await f.wait_for_selector('[data-pt=join]',timeout=8000)
    await f.click('[data-pt=join]'); await a.wait_for_function('PT.on',timeout=8000); await f.wait_for_function('PT.on',timeout=8000); await a.wait_for_timeout(800)
    await a.evaluate("()=>{S.opt.nest=1;const l=[];for(let d=1;d<5;d++){const f=F();f.mobs=[];f.traps=[];Core.co.use(S,1);S.p.x=f.down.x;S.p.y=f.down.y;Core.co.use(S,0);const e=[...Array(9).keys()].map(k=>({x:f.down.x+k%3-1,y:f.down.y+(k/3|0)-1})).find(q=>Core.walk(f,q.x,q.y)&&(q.x!==f.down.x||q.y!==f.down.y));S.p.x=e.x;S.p.y=e.y;const ev=Core.co.act(S,1,{a:'stairs'},Date.now());ptOut(ev)}ptRun()}")
    await f.wait_for_function('S.depth===5&&PT.fl===5&&!PT.run',timeout=20000); await a.wait_for_function('PT.fl===5&&!PT.run',timeout=20000)
    ck('guest にも、ねぐらだと届く',await f.evaluate('F().house.big===1&&!F().house.on&&F().mobs.filter(m=>m.hs&&m.nap).length>=8'),await f.evaluate('F().mobs.filter(m=>m.hs).length'))
    d=await a.evaluate("()=>{const f=F(),c=f.house.c;f.mobs=f.mobs.filter(m=>m.hs);f.traps=[];for(const i of f.t.keys()){if(f.rm[i]!==c||f.mobs.some(m=>Core.at(m.x,m.y)===i))continue;const x=i%W,y=i/W|0,k=DIRS.findIndex(([a,b])=>Core.walk(f,x+a,y+b)&&f.rm[Core.at(x+a,y+b)]!==c&&Core.canStep(f,x+a,y+b,x,y));if(k>=0){Core.co.use(S,1);S.p.x=x+DIRS[k][0];S.p.y=y+DIRS[k][1];S.p.hp=S.p.mhp=300;Core.co.use(S,0);S.vn++;ptSend();return (k+4)%8}}}")
    await f.wait_for_function('S.p.mhp===300',timeout=8000); await f.evaluate("()=>{window.__seen=0;const o=nestWake;setInterval(()=>{window.__seen=Math.max(window.__seen,fx.children.filter(o=>o.isGroup).length)},15)}")
    r=await f.evaluate("d=>act({a:'move',d}).then(()=>1)",d); await f.wait_for_function('F().house.on&&!PT.run&&!PT.q.length',timeout=15000); await a.wait_for_function('F().house.on',timeout=8000)
    ck('踏みこんだ人の画面で、目が光る',await f.evaluate('window.__seen')>=3,await f.evaluate('window.__seen')); ck('寝ぼけが届く',await f.evaluate('F().mobs.filter(m=>m.gz&&!m.nap&&m.slp>0).length')>2)
    ck('2人とも曲が変わる',await f.evaluate('scene()')=='nest' and await a.evaluate('scene()')=='nest'); ck('相棒に知らせが出る',await a.evaluate("document.body.innerText.includes('ねぐらを起こしてしまった')"))
    t=await f.evaluate('S.p.turn??S.turn'); await f.evaluate("d=>act({a:'move',d:(d+4)%8}).then(()=>1)",d); await f.wait_for_timeout(600); ck('続けて動ける',await f.evaluate('S.turn')>t); ck('2台の敵が同じ',await f.evaluate("JSON.stringify(F().mobs.map(m=>[m.id,m.x,m.y,m.slp]))")==await a.evaluate("JSON.stringify(F().mobs.map(m=>[m.id,m.x,m.y,m.slp]))"))
    ck('エラーなし',not errs,errs); print('NG '+str(bad) if bad else 'ぜんぶ ok'); await b.close()
asyncio.run(main())
