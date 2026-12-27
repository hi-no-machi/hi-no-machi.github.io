import asyncio
from playwright.async_api import async_playwright
H='http://localhost:8124/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    errs=[]
    rdy=lambda x:x.wait_for_function('typeof musicTick==="function"',timeout=30000)
    async def pg(n,h=''):
      c=await b.new_context(viewport={'width':390,'height':780}); 
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body="(()=>{const u=sessionStorage.u||=('U'+Math.random().toString(36).slice(2,8));window.FB_CONFIG={apiKey:'x',projectId:'demo',databaseURL:'http://localhost:5555?ns='+u.toLowerCase(),test:u.toLowerCase()}})()"))
      await c.add_init_script('window.__notitle=1')
      await c.route('**/fonts.g*/**',lambda r:r.abort())
      x=await c.new_page(); x.on('pageerror',lambda e:errs.append((n,str(e)[:200]))); x.on('console',lambda m:errs.append((n,m.text[:200])) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
      await x.goto(H+h); await rdy(x); return c,x
    c1,a=await pg('A','#w=testworldcode123456'); 
    ava="n=>{D.ava={...AVA0,name:n};D.eco=1;D.res.wood=20;D.res.stone=20;save();sheet('');if(MK.on)location.reload()}"
    await a.wait_for_timeout(1500); print('A',await a.evaluate("[SH.state,NET.on,MK.on,location.hash,FB.uid].join()")); await a.evaluate(ava,'エー'); await a.wait_for_timeout(9000); await rdy(a)
    c2,f=await pg('B','#w=testworldcode123456'); await f.wait_for_timeout(1500); await f.evaluate(ava,'ビー'); await f.wait_for_timeout(9000)
    for x in (a,f): await rdy(x)
    await a.wait_for_timeout(1500)
    print('state',await a.evaluate("[SH.state,NET.on,NET.others.size,SH.write].join()"),await f.evaluate("[SH.state,NET.on,NET.others.size,[...NET.others.values()].map(o=>o.name)].join()"))
    await a.bring_to_front(); await a.evaluate("()=>{me.position.set(3,0,3);tell(true)}"); await a.wait_for_timeout(900); print('pos',await f.evaluate("JSON.stringify([...NET.others.values()].map(o=>[o.tx,o.tz]))"))
    # 寄付、棚、現場
    await a.evaluate("()=>{ask({o:'g',b:'field',k:'wood',n:3});ask({o:'p',k:'maru'})}"); await a.wait_for_timeout(1200); print('gift',await f.evaluate("[given('field','wood'),SH.shelf.length].join()"),'pend',await a.evaluate("D.pend.length"))
    await f.bring_to_front(); await f.evaluate("ask({o:'t',s:SH.shelf[0].id})"); await f.wait_for_timeout(1500); print('take',await f.evaluate("[SH.shelf.length,D.pend.length].join()"))
    for x in (a,f): await x.bring_to_front(); await x.evaluate("()=>{toSite();CO.at=0;openBuild(0)}"); await x.wait_for_timeout(700)
    put="([c,cs])=>{BM.sel=c;BM.tab='wall';snapU();let n=0;for(const q of cs)if(!putAt(q))n++;done(n,'',false);return n}"
    print(await f.evaluate(put,['c',[[x,0,3] for x in range(3,9)]])); await a.bring_to_front(); print(await a.evaluate(put,['h',[[5,y,8] for y in range(4)]])); await a.wait_for_timeout(1800); await f.bring_to_front(); await f.wait_for_timeout(900)
    eq="pack16(CO.s[0].a)"; print('co',await a.evaluate(eq)==await f.evaluate(eq),await a.evaluate(eq),await a.evaluate("D.pend.length"))
    # 保存と引き継ぎ
    await a.bring_to_front(); await a.evaluate("()=>{closeBuild();D.amb=7777;save()}"); await a.wait_for_timeout(300); await a.evaluate("async()=>{BT.at=0;await btSave(true)}"); key=await a.evaluate("BT.me"); print('saved',await a.evaluate("[BT.err,BT.dirty,BT.checked,BT.at>0].join()"))
    await a.evaluate("FBUI.open()"); await a.wait_for_timeout(300); await a.screenshot(path='/tmp/u1.png')
    c3,g=await pg('C','#w=testworldcode123456&me='+key); await g.wait_for_timeout(1500); print('restored',await g.evaluate("[D.amb,D.ava.name,BT.me.length,D.pid].join()"),await a.evaluate("D.pid"))
    # 引っ越しコード
    code=await a.evaluate("()=>{D.pend=[];return moveOut()}"); print('code',len(code)); g.on('dialog',lambda d:asyncio.ensure_future(d.accept())); f.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    await f.bring_to_front(); await f.evaluate("()=>{closeBuild();FBUI.open()}"); await f.wait_for_timeout(200); await f.fill('#mvt',code); await f.click('[data-mv=in]'); await f.wait_for_timeout(9000); await rdy(f); print('moved',await f.evaluate("[D.amb,D.ava.name].join()"))
    # 抜けた人が消えるか
    await c3.close(); await a.bring_to_front(); await a.wait_for_timeout(1500); print('left',await a.evaluate("NET.others.size"))
    c4,s=await pg('solo'); await s.wait_for_timeout(1500); print('solo',await s.evaluate("[SH.state,NET.on,typeof town].join()"))
    print(errs[:12]); await b.close()
asyncio.run(main())
