# 名前： bash dev/test.sh names.py 。同じ名前を選べない、変えた名前が家や挑戦状にも届く、前の版で変えた人の家も直る、つながる前に決めた名前を確かめ直す
import asyncio,os
from playwright.async_api import async_playwright
P=int(os.environ.get('P') or 0); H=f'http://localhost:{8124+P}/index.html#w=testworldcode123456'; bad=[]
def ck(n,ok,v=''): print('ok ' if ok else 'NG ',n,'' if ok else v,flush=True); ok or bad.append(n)
async def main():
  async with async_playwright() as p:
    g='/usr/bin/google-chrome'; b=await p.chromium.launch(executable_path=g if os.path.exists(g) else '/opt/pw-browsers/chromium',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]
    on="typeof musicTick==='function'&&SH.state==='on'"
    async def pg(u,name):
      c=await b.new_context(viewport={'width':390,'height':780}); await c.add_init_script('window.__notitle=1'); await c.route('**/fonts.g*/**',lambda r:r.abort())
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body=f"window.FB_CONFIG={{apiKey:'x',projectId:'demo',databaseURL:'http://localhost:{5555+P}?ns={u}',test:'{u}'}}"))
      x=await c.new_page(); x.set_default_timeout(15000); x.on('pageerror',lambda e:errs.append((u,str(e)[:200]))); await x.goto(H); await x.wait_for_function(on,timeout=60000)
      if name: await x.evaluate("n=>{D.ava={...AVA0,name:n};D.eco=1;D.hello=1;D.tip={all:1};D.sky=1;D.home=newHome();save();sendHome()}",name); await x.wait_for_timeout(500); await re(x)
      return x
    async def re(x): await x.reload(); await x.wait_for_function(on+'&&NM.ok',timeout=60000); await x.wait_for_timeout(600)
    db=lambda x,q:x.evaluate("q=>FB.db.ref(FB.W+'/db/'+q).get().then(s=>s.val())",q)
    async def pick(x,n,ok=True):
      await x.evaluate("()=>{sheet('');MK.on||maker()}"); await x.fill('#mkname',n); warn=await x.is_visible('#mknm'); await x.click('#mkok'); await x.wait_for_timeout(700); return warn,await x.evaluate("[MK.on,D.ava?.name]")
    a,f=await asyncio.gather(pg('ua','ソラ子'),pg('ub','Kai')); pa,pb=await a.evaluate('D.pid'),await f.evaluate('D.pid'); await f.wait_for_function("SH.homes.length===2")
    for n in ('ソラ子','ｿﾗ子',' ソラ 子'): r=await pick(f,n); ck(f'使われている名前「{n}」は選べない',r==(True,[True,'Kai']),r)
    os.environ.get('SHOT') and await f.screenshot(path='/tmp/names.png')
    await f.click('#mkcancel'); ck('やめると、前の名前のまま',await f.evaluate('D.ava.name')=='Kai')
    r=await pick(f,'Kai'); ck('自分の今の名前のままなら、着替えられる',r==(False,[False,'Kai']),r)
    await f.evaluate("ask({o:'c',x:{h:myHand(),t:Date.now(),a:D.ava}})"); await f.wait_for_timeout(600); bt=(await db(f,'homes/'+pb))
    r=await pick(f,'ユウ'); h=await db(f,'homes/'+pb); d=await db(f,'duels/'+pb); ck('空いている名前に変えられる',r==(False,[False,'ユウ']),r); ck('家の名前も変わる',h['n']=='ユウ' and h['hn']=='ユウの家',h); ck('家の形は同じ',[h[k] for k in 'bupt']==[bt[k] for k in 'bupt']); ck('挑戦状の名前も変わる',bool(d) and d['n']=='ユウ',d)
    ck('ほかの人の画面でも変わる',await a.evaluate("p=>[homes().find(h=>h.id===p).by,[...NET.others.values()].map(o=>o.name).join(),gpPeople().find(x=>x.id===p).n].join()",pb)=='ユウ,ユウ,ユウ')
    r=await pick(a,'kai'); ck('変える前の古い名前は、空く',r==(False,[False,'kai']),r)
    await f.evaluate("()=>{D.home.hn='ねこ屋敷';D.home.v=Date.now();save();sendHome()}"); await pick(f,'ミオ'); h=await db(f,'homes/'+pb); ck('自分で付けた家の名前は、変わらない',[h['n'],h['hn']]==['ミオ','ねこ屋敷'],h)
    # 前の版：名前だけが変わり、街の家は前の名前のまま
    await a.evaluate("()=>{D.ava.name='リク';save()}"); await re(a)
    for _ in range(40):
      h=await db(a,'homes/'+pa)
      if h['n']=='リク': break
      await a.wait_for_timeout(200)
    ck('前の版で変えた人の家も、開くと直る',[h['n'],h['hn']]==['リク','リクの家'],h)
    v=h['v']; await a.evaluate("()=>{D.ava.name='古い名';D.home.v-=5000;save()}"); await re(a); await a.wait_for_timeout(4000); h=await db(a,'homes/'+pa); ck('古い端末は、新しい名前を上書きしない',h['n']=='リク' and h['v']==v,h); await a.evaluate("v=>{D.ava.name='リク';D.home.v=v;save()}",v); await re(a)
    # はじめての人
    c=await pg('uc',None); await c.evaluate("()=>{OP.on&&opClose();MK.on||maker(true)}"); r=await pick(c,'リク'); ck('はじめての人も、同じ名前は選べない',r==(True,[True,None]),r); r=await pick(c,''); ck('空のままなら、旅人',r[1]==[False,'旅人'],r); ck('次の人は、旅人2',await a.evaluate('nmFree()')=='旅人2')
    # つながる前に、同じ名前に決めていた
    await c.evaluate("()=>{D.ava.name='リク';D.nmq=1;D.hello=1;D.tip={all:1};save()}"); await re(c); await c.evaluate("()=>{OP.on&&opClose();document.querySelector('[data-tw=name]')||sheet('')}"); await c.click('[data-tw=name]'); r=await pick(c,'リク'); ck('つながったあとに、決め直しを頼む',r==(True,[True,'リク']),r); r=await pick(c,'ナギ'); ck('決め直せる',r==(False,[False,'ナギ']) and not await c.evaluate("'nmq' in D"),r)
    ck('エラーなし',not errs,errs); await b.close(); print('NG '+' / '.join(bad) if bad else '全部ok')
asyncio.run(main())
