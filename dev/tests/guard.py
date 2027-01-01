# 街の守り： 守りのルールに替えても、家、現場、棚、寄付、灯が残るか。知らない人に家をこわされないか。現場を戻せるか
# 引数 move（切り替え。OLDRULE=1 と OLD=前の版のフォルダ が要る）、site（守りと、みんなの現場の控え）、fog（知らせと霧）、who（受付を休む、別の端末）
#   git worktree などで前の版を /tmp/v43 に出し、OLDRULE=1 OLD=/tmp/v43 bash dev/test.sh guard.py move
import asyncio,os,sys,signal,mimetypes
from playwright.async_api import async_playwright
Q=int(os.environ.get('P') or 0); PART=sys.argv[1]; B=f'http://localhost:{8124+Q}/index.html'; WORD='testworldcode123456'; H='#w='+WORD; OLD=os.environ.get('OLD'); bad=[]; ver={'d':None}
def ck(n,ok,v=''): print('ok ' if ok else 'NG ',n,'' if ok else v,flush=True); ok or bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None,args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-web-security','--disable-features=LocalNetworkAccessChecks,LocalNetworkAccessChecksWebSockets,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights']); errs=[]
    async def ctx(u,old=False):
      c=await b.new_context(viewport={'width':390,'height':780}); c.old=old; await c.add_init_script('window.__notitle=1;window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),150)')
      async def serve(r): # 前の版のファイルを、同じアドレスのまま出す
        q=r.request.url.split('?')[0].split('#')[0].split('/',3)[3] or 'index.html'; await r.fulfill(path=os.path.join(OLD,q)) if c.old and os.path.exists(os.path.join(OLD,q)) else await r.continue_()
      if OLD: await c.route(f'http://localhost:{8124+Q}/**',serve)
      await c.route('**/fonts.g*/**',lambda r:r.abort()); f=f"{{apiKey:'x',projectId:'demo',databaseURL:'http://localhost:{5555+Q}?ns={u}',test:'{u}'}}"; await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body=f"window.FB_CONFIG={f};")); return c
    rdy=lambda x:x.wait_for_function('typeof musicTick==="function"&&typeof D==="object"',timeout=25000); on=lambda x:x.wait_for_function("SH.state==='on'",timeout=30000)
    async def pg(c,n,h=H):
      x=await c.new_page(); x.set_default_timeout(15000); x.on('pageerror',lambda e:errs.append((n,str(e)[:300]))); x.on('dialog',lambda d:asyncio.ensure_future(d.accept())); await x.goto(B+h); await rdy(x); return x
    async def re(x):
      await x.bring_to_front(); await x.reload(); await rdy(x)
      try: await on(x)
      except Exception: print('つながらない',errs[:5],await x.evaluate("[SH.state,SH.ready,FB.ok,FB.W,FB.bad,OP.on,MK.on].join()")); raise
      await x.wait_for_timeout(1200)
    make="n=>{D.ava={...AVA0,name:n};D.eco=1;D.hello=1;D.tip={all:1};D.sky=1;D.amb=500;D.res={...D.res,wood:30,stone:30};D.store=['maru','maru','sword'];D.home={hn:n+'の家',b:'3a5.3c',u:'',p:[],t:Date.now(),v:Date.now()};save();sendHome()}"
    path=lambda x,q:x.evaluate("q=>FB.db.ref(FB.W+'/'+q).get().then(s=>s.val())",q); no="([q,v])=>FB.db.ref(FB.W+'/'+q).set(v).then(()=>1,()=>0)"; n=lambda x,k:x.evaluate("k=>D.store.filter(v=>v===k).length",k)
    async def new(u,name,h=H,old=False): c=await ctx(u,old); x=await pg(c,name,h); await x.evaluate(make,name); await re(x); return c,x
    dig="(d,a='')=>ask({o:'y',x:{c:0,d,a:[],r:[],h:a}})"; blocks="CO.s[0].a.subarray(0,GND).reduce((t,v)=>t+(v?1:0),0)"
    if PART=='move':
      ca,a=await new('ua','ソラ子',old=True); cb,f=await new('ub','カイ',old=True); await a.bring_to_front(); pa=await a.evaluate('D.pid'); pb=await f.evaluate('D.pid'); ov=await a.evaluate('GAME_V'); print('前の版',ov)
      await a.evaluate("()=>{ask({o:'g',b:'field',k:'wood',n:2});D.store.splice(D.store.indexOf('maru'),1);ask({o:'p',k:'maru'});ask({o:'y',x:{c:0,d:'000a001a002a',a:[],r:[],h:'時計塔'}})}"); await a.wait_for_timeout(1500)
      await f.bring_to_front(); await f.evaluate("()=>{for(let i=3;i<48;i++)ask({o:'y',x:{c:0,d:i.toString(36).padStart(3,'0')+'a',a:[],r:[],h:''}})}"); await f.wait_for_timeout(9000); await f.evaluate('coTidy()'); await f.wait_for_timeout(2500)
      snap=lambda x:x.evaluate("()=>FB.db.ref(FB.W+'/db').get().then(s=>{const d=s.val();return JSON.stringify([d.homes,d.gifts,d.shelf,d.lights||0])})"); s0=await snap(a); n0=await a.evaluate(blocks); ck('前の版で、家、寄付、棚、現場ができた',n0==48 and 'maru' in s0,n0); print('まとめた現場',bool(await path(a,'db/yard')))
      await a.evaluate("()=>{D.home.b='3a5.3A,2A';D.home.v=Date.now();save();sendHome()}"); await a.wait_for_timeout(1500); print('前の版で、色をぬった家は',repr((await path(a,'db/homes/'+pa))['b']))
      # となりの街に行っていた人（届ける途中の品が、両方の街に1つずつ）
      await a.evaluate("()=>{D.at='open';D.tw={home:{pend:[{i:newId(),o:'p',k:'sword'}],gin:['x-aaa']}};D.store.splice(D.store.indexOf('sword'),1);D.store.splice(D.store.indexOf('maru'),1);D.pend=[{i:newId(),o:'p',k:'maru'},{i:newId(),o:'v',to:'u-zzz',x:{w:1}}];D.gin=['x-bbb'];D.opn=1;save();localStorage.setItem('hi-town','open');localStorage.setItem('hi-both','1')}")
      ca.old=False; await re(a); await a.wait_for_timeout(1500); ck('版が替わった',await a.evaluate('GAME_V')!=ov); ck('新しい版でも、前のルールのまま遊べる',await a.evaluate("[FB.guard,SH.state,SH.write,NET.others.size].join()")=='false,on,true,1',await a.evaluate("[FB.guard,SH.state,SH.write,NET.others.size].join()"))
      ck('となりの街の途中の品も、この街に1つずつ届く',sorted(x['k'] for x in (await path(a,'db/shelf')).values())==['maru','maru','sword'] and await a.evaluate("D.pend.length+'|'+D.gin.join()+'|'+('tw' in D)+('at' in D)")=='0|x-aaa,x-bbb|falsefalse',await a.evaluate("JSON.stringify(D.pend)+D.gin")); ck('色をぬった家が、街に届き直す',(await path(a,'db/homes/'+pa))['b']=='3a5.3A,2A',await path(a,'db/homes/'+pa)); ck('舟がない',not await a.evaluate("spotsT.some(s=>s.id==='boat')")); ck('現場が同じ',await a.evaluate(blocks)==n0)
      s1=await snap(a); g1=await path(a,'db/yard'); y1=await path(a,'db/yops')
      os.kill(int(os.environ['MINI']),signal.SIGUSR2); await a.wait_for_timeout(600); ck('ルールを替えても、街の記録はそのまま',await snap(a)==s1 and await path(a,'db/yard')==g1 and await path(a,'db/yops')==y1)
      await a.evaluate("ask({o:'g',b:'field',k:'wood',n:1})"); await a.wait_for_timeout(3000); ck('遊んでいる最中に替わっても、届け出て続けられる',await a.evaluate("[FB.guard,D.pend.length,given('field','wood')].join()")=='true,0,3',await a.evaluate("[FB.guard,D.pend.length,given('field','wood')].join()"))
      await f.bring_to_front(); await f.evaluate("()=>{D.store.splice(D.store.indexOf('sword'),1);ask({o:'p',k:'sword'});D.home.hn='あたらしい家';D.home.v=Date.now();save();sendHome()}"); await f.wait_for_timeout(1500); ck('前の版のままの人は、書けない間も、品をなくさない',await f.evaluate("D.pend.filter(q=>q.o==='p').length")==1)
      cb.old=False; await re(f); await f.wait_for_timeout(1500); ck('その人も、開き直すと届く',await f.evaluate('D.pend.length')==0 and (await path(f,'db/homes/'+pb))['hn']=='あたらしい家' and sum(x['k']=='sword' for x in (await path(f,'db/shelf')).values())==2); ck('現場が、替えたあとも同じ',await f.evaluate(blocks)==n0 and await f.evaluate('CO.s[0].name')=='時計塔'); ck('家が2軒とも同じ',(await path(f,'db/homes/'+pa))['b']=='3a5.3A,2A'); await re(a); ck('互いに見える',await a.evaluate("[...NET.others.values()].map(o=>o.name).join()")=='カイ'); await a.evaluate("toHill(D.pid)"); await a.wait_for_timeout(1500); await a.screenshot(path='/tmp/gd1.png')
    elif PART=='site':
      ca,a=await new('ua','ソラ子',H+'&own=testownerkey123456'); cb,f=await new('ub','カイ'); pid=await a.evaluate('D.pid'); pb=await f.evaluate('D.pid'); ck('届け出が通る',await a.evaluate('FB.guard') and await f.evaluate("FB.claimed"))
      home={'n':'x','b':'','u':'','p':'[]','t':1,'v':2}; ck('人の家は、書けない・消せない',await f.evaluate(no,['db/homes/'+pid,None])==0 and await f.evaluate(no,['db/homes/'+pid,home])==0); ck('人の番号を名乗れない',await f.evaluate(no,[f'mem/{pid}/ub','0'*64])==0)
      # 現場
      await a.bring_to_front(); await a.evaluate("()=>{for(let i=0;i<45;i++)ask({o:'y',x:{c:0,d:i.toString(36).padStart(3,'0')+'a',a:[],r:[],h:i?'':'時計塔'}})}"); await a.wait_for_timeout(8000); await a.evaluate('coTidy()'); await a.wait_for_timeout(2500); print('置いた数',await f.evaluate(blocks),bool(await path(a,'db/yard/co0'))); await f.bring_to_front(); await f.wait_for_function(blocks+'===45'); await a.bring_to_front(); await a.evaluate('coTidy()'); await a.wait_for_timeout(2500); ck('現場で一緒に建てられる',await f.evaluate(blocks)==45 and bool(await path(a,'db/yard/co0')))
      await f.bring_to_front(); await f.evaluate("()=>{for(let i=0;i<45;i++)ask({o:'y',x:{c:0,d:i.toString(36).padStart(3,'0')+'.',a:[],r:[],h:''}})}"); await f.wait_for_timeout(8000); await f.evaluate('coTidy()'); await f.wait_for_timeout(3000); ck('こわされた',await a.evaluate(blocks)==0 and not await path(a,'db/yops'))
      await a.bring_to_front(); await a.wait_for_function('US.own'); await a.evaluate('coView(0)'); await a.click('[data-yd=baks]'); await a.wait_for_selector('[data-yd=old]'); await a.screenshot(path='/tmp/gd2.png'); await a.click('[data-yd=old]'); await a.wait_for_timeout(2500); bk=await a.evaluate("FB.db.ref(FB.W+'/ybak/co0').get().then(s=>unpack16(Object.values(s.val())[0].b).reduce((t,v)=>t+(v?1:0),0))"); N=[await a.evaluate(blocks),await f.evaluate(blocks),bk]; ck('作った人が、前の姿に戻せる',N[0]==N[1]==bk>20 and await a.evaluate('CO.s[0].name')=='時計塔',N); print('戻した数',N); ck('ほかの人は控えを読めない',await f.evaluate("FB.db.ref(FB.W+'/ybak').get().then(()=>1,()=>0)")==0)
    elif PART=='fog':
      ca,a=await new('ua','ソラ子',H+'&own=testownerkey123456'); cb,f=await new('ub','カイ'); pid=await a.evaluate('D.pid'); pb=await f.evaluate('D.pid'); await a.wait_for_function('US.own')
      await f.bring_to_front(); await f.evaluate("p=>{toHill(p)}",pid); await f.wait_for_timeout(1000); await f.evaluate("p=>twAsk(p,'ソラ子')",pid); await f.wait_for_timeout(300); await f.click('[data-tw=rep][data-k="1"]'); await f.wait_for_timeout(1200); hid="p=>{const h=homes().find(h=>h.id===p);return [h.by,h.hn,h.b].join()}"; ck('知らせた人には、すぐ霧がかかる',await f.evaluate(hid,pid)=='霧の人,霧の中の家,'); ck('本人の家は、そのまま',await a.evaluate('homes().find(h=>h.id===D.pid).b')=='3a5.3c')
      ws=[(await new(f'uw{i}',f'客{i}'))[1] for i in range(2)]; await a.evaluate("p=>FB.db.ref(FB.W+'/mod/'+p).set('h')",pb); await ws[0].wait_for_timeout(1000); ck('作った人が霧をかけると、みんなに見えなくなる',(await ws[0].evaluate(hid,pb)).startswith('霧の人')); await a.bring_to_front(); await a.evaluate('twMod()'); await a.wait_for_selector('[data-tw=mod]'); await a.screenshot(path='/tmp/gd3.png'); await a.click(f'[data-tw=mod][data-i="{pb}"]'); await a.wait_for_timeout(1200); ck('晴らせる',(await ws[0].evaluate(hid,pb)).startswith('カイ')); ck('ほかの人は晴らせない',await f.evaluate(no,['mod/'+pid,'h'])==0)
    else:
      ca,a=await new('ua','ソラ子',H+'&own=testownerkey123456'); cb,f=await new('ub','カイ'); pb=await f.evaluate('D.pid'); await a.wait_for_function('US.own'); await a.bring_to_front()
      await a.evaluate('twMod()'); await a.wait_for_timeout(600); await a.click('[data-tw=shut]'); await a.wait_for_timeout(800); ck('受付を休める',await path(a,'shut')==1); cz=await ctx('uz'); z=await pg(cz,'Z'); await z.evaluate(make,'新人'); await re(z); await z.wait_for_selector('text=お休みしています'); ck('新しい人は置けない',not await path(z,'db/homes/'+await z.evaluate('D.pid')) and 'お休み' in await z.inner_text('#sheet')); ck('もう入っている人は置ける',await f.evaluate("p=>FB.db.ref(FB.W+'/db/homes/'+p+'/hn').set('カイの家2').then(()=>1,()=>0)",pb)==1); await a.evaluate("FB.db.ref(FB.W+'/shut').remove()"); await re(z); ck('受付を始めると入れる',bool(await path(z,'db/homes/'+await z.evaluate('D.pid'))))
      # 別の端末
      me=await f.evaluate('BT.me'); await f.evaluate('btSave(true)'); cc=await ctx('uc'); g=await pg(cc,'C',f'{H}&me={me}'); await on(g); ck('自分専用のリンクなら、別の端末でも続けられる',await g.evaluate("FB.claimed.then(x=>[x,D.pid,D.ava.name].join())")==f'true,{pb},カイ'); await g.close()
      cd,d=await new('ud','迷子'); await d.evaluate("p=>{D.pid=p;save()}",pb); await d.reload(); await rdy(d); await on(d); await d.wait_for_selector('[data-tw=new]'); await d.screenshot(path='/tmp/gd4.png'); await d.evaluate("window.__o=1"); await d.click('[data-tw=new]'); await d.wait_for_function("!window.__o&&typeof SH==='object'&&SH.state==='on'&&D.pend.length===0",timeout=30000); q=await d.evaluate('D.pid'); ck('番号が重なった端末は、新しい人として入れる',q!=pb and (await path(d,'db/homes/'+q))['hn']=='迷子の家' and await n(d,'maru')==2)
    print('errors',errs[:8]); errs and bad.append('errors'); print('NG' if bad else 'ALL OK',bad); await b.close()
asyncio.run(main())
