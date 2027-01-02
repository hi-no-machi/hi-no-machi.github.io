# 広い部屋を、2人で見る： bash dev/test.sh room.py 。部屋の中身が届く、同じ部屋の人だけが見える、模様がえがすぐ見える、色をぬった家も届く
import asyncio,os
from playwright.async_api import async_playwright
P=int(os.environ.get('P','0')); H=f'http://localhost:{8124+P}/index.html#w=testworldcode123456'; bad=[]
def ck(n,ok,v=''): print('ok ' if ok else 'NG ',n,v); ok or bad.append(n)
async def main():
  async with async_playwright() as p:
    g='/usr/bin/google-chrome'; b=await p.chromium.launch(executable_path=g if os.path.exists(g) else '/opt/pw-browsers/chromium',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]
    async def pg(u,name):
      c=await b.new_context(viewport={'width':390,'height':780}); await c.add_init_script('window.__notitle=1'); await c.route('**/fonts.g*/**',lambda r:r.abort())
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body=f"window.FB_CONFIG={{apiKey:'x',projectId:'demo',databaseURL:'http://localhost:{5555+P}?ns={u}',test:'{u}'}}"))
      x=await c.new_page(); x.set_default_timeout(12000); x.on('pageerror',lambda e:errs.append((name,str(e)[:200]))); await x.goto(H); await x.wait_for_function('typeof musicTick==="function"',timeout=60000)
      await x.evaluate("n=>{D.ava={...AVA0,name:n};D.eco=1;D.hello=1;D.tip={all:1};D.sky=1;D.rank=2;D.res.wood=50;save()}",name); await x.reload(); await x.wait_for_function("typeof musicTick==='function'&&SH.state==='on'",timeout=60000); await x.wait_for_timeout(600); return x
    a,f=await asyncio.gather(pg('ua','ソラ子'),pg('ub','カイ')); pa=await a.evaluate('D.pid')
    hm=lambda k:f"FB.db.ref(FB.W+'/db/homes/'+'{pa}').get().then(s=>(s.val()||{{}}).{k}||'')"
    await a.evaluate("()=>{const q=housePlan('cozy','d!','E,');D.home={...newHome(),b:pack16(q.a),p:cleanProps(q.p)};save();sendHome();toRoom(D.pid);openBuild('room');BM.p.push(['shelf',6,0,4,0]);BM.dirty=true;closeBuild()}")
    async def till(t):
      for _ in range(40):
        if await t(): return True
        await a.wait_for_timeout(200)
      return False
    async def rin(): return 'shelf' in await a.evaluate(hm('r'))
    async def bin_(): return await a.evaluate(hm('b'))==await a.evaluate('D.home.b')!=''
    ck('部屋が街に届く',await till(rin)); ck('色をぬった家も、形のまま届く',await bin_())
    await f.wait_for_function("id=>{const h=SH.homes.find(h=>h.id===id);return h&&roomCan(h)}",arg=pa); await f.evaluate("id=>{toHill(id)}",pa); await f.wait_for_timeout(1500)
    vis="()=>[...NET.others.values()].some(o=>o.g&&o.g.visible)"
    ck('外にいる人からは、部屋の人が見えない',not await f.evaluate(vis)); await f.evaluate("id=>toRoom(id)",pa)
    try: await f.wait_for_function(vis); await a.wait_for_function(vis); ck('同じ部屋では、おたがいが見える',True)
    except Exception: ck('同じ部屋では、おたがいが見える',False,await f.evaluate("()=>[HM.page,deepN(),...[...NET.others.values()].map(o=>[o.h,o.d])]"))
    await a.evaluate("()=>{const r=cleanRoom(D.home.r);r.w='f';r.s=2;D.home.r=r;D.furn={train:1};openBuild('room');BM.p.push(['train',10,0,5,0]);BM.dirty=true;closeBuild()}")
    await f.wait_for_function("()=>HM.view.get(ROOMI)?.h?.p.some(p=>p[0]==='train')&&HM.view.get(ROOMI).h.rm.w==='f'"); ck('模様がえが、中にいる人にすぐ見える',True)
    ck('買った汽車が、ほかの人の画面でも走る',await f.evaluate("async()=>{const l=(HM.view.get(ROOMI).pm.lives||[])[0];if(!l)return false;const x=l.g.children[0].position.x;await new Promise(r=>setTimeout(r,900));return l.k==='train'&&x!==l.g.children[0].position.x}"))
    await a.evaluate("()=>{D.pal=[{k:'slime',n:'モコ',d:1,z:0,t:1,w:0,o:1}];save();chSync()}")
    try: await f.wait_for_function("()=>CH.l.length===1&&CH.l[0].n==='モコ'&&CH.l[0].g.visible"); ck('友達になった子が、ほかの人の画面でも見える',True)
    except Exception: ck('友達になった子が、ほかの人の画面でも見える',False,await f.evaluate("()=>[CH.key,CH.l.length]"))
    # 前の版の端末が保存すると、街の部屋や色が抜ける。持ち主が次に開くと、元にもどる
    await a.evaluate(f"FB.db.ref(FB.W+'/db/homes/{pa}').update({{r:null,b:''}})"); await a.wait_for_timeout(500); await a.reload(); await a.wait_for_function("typeof SH!=='undefined'&&SH.state==='on'",timeout=30000)
    ck('抜けた部屋と家が、持ち主が開くと元にもどる',await till(rin) and await till(bin_))
    ck('エラーなし',not errs,errs); await b.close(); print('NG '+' / '.join(bad) if bad else '全部ok')
asyncio.run(main())
