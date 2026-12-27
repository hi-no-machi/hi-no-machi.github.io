import asyncio
from playwright.async_api import async_playwright
H='http://localhost:8124/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]
    async def mk(u):
      c=await b.new_context(viewport={'width':390,'height':780}); await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body="window.FB_CONFIG={apiKey:'x',projectId:'demo',databaseURL:'http://localhost:5555?ns=%s',test:'%s'}"%(u,u)))
      await c.add_init_script('window.__notitle=1'); await c.route('**/fonts.g*/**',lambda r:r.abort()); x=await c.new_page(); x.on('pageerror',lambda e:errs.append((u,str(e)[:200]))); await x.goto(H+'#w=testworldcode123456'); r=lambda:x.wait_for_function('typeof musicTick==="function"',timeout=40000); await r(); await x.evaluate("n=>{D.ava={...AVA0,name:n};D.eco=1;save();sheet('')}",u); await x.reload(); await r(); await x.wait_for_timeout(1500); return x
    f=await mk('friend'); a=await mk('papa')
    print('前',await a.evaluate("[relN(),ownL(HEAD).length,ownL(BACK).length].join()"))
    await a.evaluate("()=>{S=Core.start(['maru'],{});D.run=S;begin(S)}"); await a.wait_for_timeout(1500)
    print(await a.evaluate("""async()=>{D.foe={dragon:60};const r=Math.random;let t=0;while(!D.rel&&t<12){t++;const f=F(),p=S.p;p.hp=p.mhp=500;const i=Core.DIRS.findIndex(([x,y])=>Core.canStep(f,p.x,p.y,p.x+x,p.y+y));const[x,y]=Core.DIRS[i];f.mobs=[{id:9000+t,k:'dragon',x:p.x+x,y:p.y+y,hp:1,mhp:1,atk:1,def:0,nap:true}];sync(true);const old=relDrop;let c=0;Math.random=()=>{const v=r();return v<.5?v*.04+.0:v};await act({a:'move',d:i});Math.random=r}return JSON.stringify([t,D.rel,D.foe])}"""))
    await a.wait_for_timeout(1500); await a.screenshot(path='/tmp/x1.png'); await a.click('[data-relw]'); await a.wait_for_timeout(900); print('着けた',await a.evaluate("D.ava.back")); await a.screenshot(path='/tmp/x2.png')
    await a.evaluate("()=>{S.over={win:false,cause:'t',depth:1};finish()}"); await a.wait_for_timeout(800); print('倒れても残る',await a.evaluate("JSON.stringify(D.rel)")); await a.evaluate("()=>{try{settle(null)}catch(e){}}"); await a.wait_for_timeout(1500)
    await a.evaluate("()=>{Object.keys(RL).slice(0,40).forEach(k=>{D.rel[k]=1});['umbra','gasha','yuki'].forEach(k=>D.foe[k]=7);save();relView()}"); await a.wait_for_timeout(5000); await a.screenshot(path='/tmp/x3.png'); await a.evaluate("()=>{sheet('');maker()}"); await a.click('[data-tab=item]'); await a.wait_for_timeout(5000); await a.screenshot(path='/tmp/x4.png'); await a.evaluate("closeMaker(true)")
    await f.bring_to_front(); await f.wait_for_timeout(1500); await a.evaluate("()=>news('rel',RL.moon.n)"); await f.wait_for_timeout(1500); print('友だちから見える',await f.evaluate("[...NET.others.values()].map(o=>o.name+':'+o.ava.back).join()+' / '+logs.map(l=>l[0]).join(' | ')")); await a.evaluate("()=>news('rel','<b>にせもの')"); await f.wait_for_timeout(1000); print(await f.evaluate("logs.at(-1)[0]"))
    print(await a.evaluate("(()=>{const q=(k,b)=>{let s=0,N=4000;for(let i=0;i<N;i++){let n=0;for(;;){n++;if(Math.random()<relRate(k,n)*(b?5:1))break}s+=n}return +(s/N).toFixed(1)};return ['ふつう平均',q('slime'),'大型',q('gasha'),'主',q('dragon',1)].join(' ')})()"))
    print(errs); await b.close()
asyncio.run(main())
