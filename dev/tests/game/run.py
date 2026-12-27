import asyncio
from playwright.async_api import async_playwright
three=open('node_modules/three/build/three.min.js').read()
MOCK='''window.__notitle=!window.__title;(()=>{const id='p'+Math.random().toString(36).slice(2),bc=new BroadcastChannel('r'),P=new Map();let mine={},hs=[],q=0;const kick=()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;hs.forEach(h=>h({peers:peers()}))})};
const peers=()=>[{peer:id,sameTab:true,isMe:true,kind:'viewer',presence:mine,updatedAt:Date.now()},...P.values()];
bc.onmessage=e=>{const m=e.data;if(m.bye){P.delete(m.id);return kick()}if(m.ask)bc.postMessage({id,p:mine});if(m.p){P.set(m.id,{peer:m.id,sameTab:false,isMe:false,kind:'viewer',presence:m.p,updatedAt:Date.now()});kick()}};
window.__sent=0;window.claude={use:async n=>n!=='room'?null:{presence:async p=>{mine={...mine,...p};__sent++;bc.postMessage({id,p:mine})},onPeers:h=>{hs.push(h);bc.postMessage({id,ask:1,p:mine});kick()},onConnection:h=>setTimeout(()=>h(true),50),peers}};
window.__fake=(k,p)=>bc.postMessage({id:k,p});window.__bye=k=>bc.postMessage({id:k,bye:1})})()'''
DB='''(()=>{const bc=new BroadcastChannel('db'),KEY='mockdb',load=()=>JSON.parse(localStorage.getItem(KEY)||'{}'),L=[];const fire=()=>L.forEach(l=>l());bc.onmessage=()=>setTimeout(fire,30);const put=d=>{localStorage.setItem(KEY,JSON.stringify(d));bc.postMessage(1);fire()};
const deny=()=>{if(window.__deny)throw{code:'invalid_argument',message:'no'}};const ref=p=>({set:async v=>{await 0;deny();const d=load();d[p]=v;put(d)},update:async v=>{deny();const d=load();if(!d[p])throw{code:'invalid_argument'};Object.assign(d[p],v);put(d)},delete:async()=>{deny();const d=load();delete d[p];put(d)},get:async()=>{const v=load()[p];return{exists:!!v,data:()=>v}},acquire:async()=>{deny();return{acquired:true}}});
const DB={doc:ref,collection:c=>({onSnapshot:f=>{const l=()=>{const d=load();f({metadata:{fromCache:false},docs:Object.entries(d).filter(([k])=>k.startsWith(c+'/')).map(([k,v])=>({id:k.split('/')[1],data:()=>v}))})};L.push(l);setTimeout(l,80)}})};
const u=window.claude.use;window.claude.use=async n=>n==='db'?(window.__nodb?null:DB):n==='user'?{can:async()=>null}:u(n)})()'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); await c.add_init_script('window.__notitle=1');await c.add_init_script(MOCK+';'+DB)
    async def pg(n):
      g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',e,(e.stack or '')[:300])); await g.route('**/three.min.js',lambda r:r.fulfill(body=three,content_type='text/javascript')); await g.route('**/fonts.g*/**',lambda r:r.abort())
      await g.goto('http://localhost:8123/index.html'); await g.wait_for_timeout(1500); return g
    g=await pg('A'); await g.fill('#mkname','イサム'); await g.click('#mkok'); await g.wait_for_timeout(300); await g.click('[data-close]'); await g.evaluate("__game.D.sky=1;D.rank=4;D.debt=0;D.amb=99999;__game.build()")
    await g.evaluate("me.position.set(0,0,3)"); await g.wait_for_timeout(600); await g.screenshot(path='h1.png'); d=await c.new_cdp_session(g)
    T=lambda t,x,y:d.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y}]})
    P=lambda:g.evaluate("[me.position.x.toFixed(2),me.position.z.toFixed(2)].join()")
    async def go(n,dx,dy,ms=1500):
      await g.evaluate("me.position.set(-6,0,9)"); a0=[float(x) for x in (await P()).split(',')]; await T('touchStart',90,690); await T('touchMove',90+dx,690+dy); t0=await g.evaluate('performance.now()'); await g.wait_for_timeout(ms); s=await g.evaluate("[STK.run,me.run].join()"); p1=[float(x) for x in (await P()).split(',')]; t1=await g.evaluate('performance.now()')
      import math; print(n,s,'速さ',round(math.dist(a0,p1)/(t1-t0)*1000,2)); 
    await go('半分',24,0); await T('touchEnd',0,0); await go('輪のふち',46,0); await T('touchEnd',0,0); await go('大きく',72,0,900); await g.screenshot(path='h2.png'); await T('touchMove',142,690); await g.wait_for_timeout(200); print('少し戻す(52)',await g.evaluate("STK.run")); await T('touchMove',130,690); await g.wait_for_timeout(200); print('戻す(40)',await g.evaluate("STK.run")); await T('touchEnd',0,0); await g.wait_for_timeout(200); print('離す',await g.evaluate("[STK.on,STK.run,me.run].join()"))
    await go('左いっぱい',-60,0,900); await T('touchEnd',0,0)
    await g.evaluate("()=>{toHill('npc-castle');sheet('')}"); await g.wait_for_timeout(600); await T('touchStart',90,690); await T('touchMove',90,610); await g.wait_for_timeout(2500); print('城へ走る',await g.evaluate("(()=>{const [x,z]=lotAt(rankOf('npc-castle'));return [me.run,((me.position.x-x)/HB).toFixed(1),((me.position.z-z)/HB).toFixed(1),me.position.y].join()})()")); await T('touchEnd',0,0); await b.close()
asyncio.run(main())
