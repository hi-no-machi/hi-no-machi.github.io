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
    await g.evaluate("()=>{const D=__game.D;Object.assign(D.res,{wood:30,stone:12,crystal:5});D.store.push('maru','yakuso')}"); at=lambda x,p,q:x.evaluate(f"()=>__game.me.position.set({p},0,{q})")
    await at(g,-6.6,4.3); await g.wait_for_timeout(500); await g.click('#go'); await g.wait_for_timeout(300); await g.click('[data-t=give][data-k=well]'); await g.wait_for_timeout(250); await g.screenshot(path='h1.png'); await g.click('[data-t=giveall][data-k=forge]'); await g.wait_for_timeout(300); print('res',await g.evaluate('JSON.stringify([__game.D.res,__game.D.pend.length])')); await g.click('[data-close]')
    await at(g,1.9,-1.1); await g.wait_for_timeout(500); await g.click('#go'); await g.wait_for_timeout(300); await g.click('[data-t=put][data-k=maru]'); await g.wait_for_timeout(200); await g.click('[data-t=put][data-k=stick]'); await g.wait_for_timeout(400); await g.screenshot(path='h2.png'); await g.click('[data-close]')
    keep=await g.evaluate("localStorage.getItem('mockdb')"); A=await g.evaluate("localStorage.getItem('chika3-v1')")
    # B は別の人。書き込みは許されない
    c2=None
    await c.add_init_script("if(window.name==='B'){window.__deny=1;const g=Storage.prototype.getItem,s=Storage.prototype.setItem;Storage.prototype.getItem=function(k){return g.call(this,k==='chika3-v1'?'B':k)};Storage.prototype.setItem=function(k,v){return s.call(this,k==='chika3-v1'?'B':k,v)}}")
    f=await c.new_page(); f.on('pageerror',lambda e:print('B ERR',e,(e.stack or '')[:300])); await f.route('**/three.min.js',lambda r:r.fulfill(body=three,content_type='text/javascript')); await f.route('**/fonts.g*/**',lambda r:r.abort())
    await f.evaluate("window.name='B'"); await f.goto('http://localhost:8123/index.html'); await f.wait_for_timeout(1500); await f.evaluate("window.name"); await f.fill('#mkname','ともだち'); await f.click('[data-k=type][data-v=animal]'); await f.click('#mkok'); await f.wait_for_timeout(300); await f.click('[data-close]')
    print('B pid differs',await f.evaluate('__game.D.pid')!=await g.evaluate('__game.D.pid'),'deny',await f.evaluate('window.__deny'))
    await f.evaluate("()=>{const D=__game.D;D.sky=1;D.rank=4;D.debt=0;D.amb=99999;Object.assign(D.res,{stone:9});__game.build()}"); await at(f,-6.6,4.3); await f.wait_for_timeout(500); await f.click('#go'); await f.wait_for_timeout(300); await f.click('[data-t=giveall][data-k=well]'); await f.wait_for_timeout(500); print('B write',await f.evaluate('JSON.stringify([__game.SH.write,__game.D.pend.length,__game.D.res.stone])')); await f.screenshot(path='h3.png')
    await g.bring_to_front(); await g.wait_for_timeout(900); print('A log',(await g.inner_text('#log')).replace('\n','/')); await at(g,2.5,3); await g.wait_for_timeout(1200); await g.screenshot(path='h4.png')
    await f.bring_to_front(); await f.wait_for_timeout(500); print('B pend',await f.evaluate('JSON.stringify([__game.D.pend,Object.keys(__game.D.shared)])')); await f.click('[data-close]') if await f.is_visible('[data-close]') else None
    await at(f,1.9,-1.1); await f.wait_for_timeout(500); await f.click('#go'); await f.wait_for_timeout(300); await f.screenshot(path='h5.png'); n0=await f.evaluate('__game.D.store.length'); await f.click('[data-t=take]'); await f.wait_for_timeout(300)
    await g.bring_to_front(); await g.wait_for_timeout(2800); print('A log',(await g.inner_text('#log')).replace('\n','/'),'thx',await g.evaluate('__game.D.thx')); await f.bring_to_front(); await f.wait_for_timeout(500); print('B got',await f.evaluate('__game.D.store.length')-n0,await f.evaluate('JSON.stringify(__game.D.pend)'),'shelf',await f.evaluate('__game.SH.shelf.length'))
    await g.bring_to_front(); await g.evaluate("Object.assign(__game.D.res,{wood:99,stone:99,crystal:99})")
    for k in ['fountain','lamp','camp','field','field2']:
      await at(g,-6.6,4.3); await g.wait_for_timeout(400); await g.click('#go'); await g.wait_for_timeout(200); await g.click(f'[data-t=giveall][data-k={k}]'); await g.wait_for_timeout(300); await g.click('[data-close]')
    await at(g,.3,2.6); await g.wait_for_timeout(1300); await g.screenshot(path='h6.png'); print('built',await g.evaluate('JSON.stringify([__game.D.shared,__game.D.res,__game.D.pend.length])')); await g.reload(); await g.wait_for_timeout(1500); print('after reload',(await g.inner_text('#log')).replace('\n','/')); await b.close()
asyncio.run(main())
import cv2,numpy as np
cv2.imwrite('A.png',np.hstack([cv2.imread(f'h{i}.png') for i in (1,2,3)])); cv2.imwrite('B.png',np.hstack([cv2.imread(f'h{i}.png') for i in (4,5,6)]))
