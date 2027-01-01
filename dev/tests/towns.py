# 2つの街の行き来： 舟で渡っても、物が消えない・増えない・ちがう街に届かないか。知らない人に家をこわされないか。家族の合言葉がもれないか
# 引数 go（行き来と持ち物）か fog（知らせと霧）で、片方だけにできる
import asyncio,os,sys
from playwright.async_api import async_playwright
Q=int(os.environ.get('P') or 0); PART=sys.argv[1] if len(sys.argv)>1 else ''; B=f'http://localhost:{8124+Q}/index.html'; WORD='testworldcode123456'; bad=[]
def ck(n,ok,v=''): print('ok ' if ok else 'NG ',n,v); ok or bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]
    async def ctx(u,open_=True):
      c=await b.new_context(viewport={'width':390,'height':780}); await c.add_init_script('window.__notitle=1;window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),150)'); await c.route('**/fonts.g*/**',lambda r:r.abort())
      f=f"{{apiKey:'x',projectId:'demo',databaseURL:'http://localhost:{5555+Q}?ns={u}',test:'{u}'}}"; await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body=f"window.FB_CONFIG={f};window.FB_OPEN={f if open_ else 'null'}")); return c
    rdy=lambda x:x.wait_for_function('typeof musicTick==="function"&&typeof D==="object"',timeout=25000)
    on=lambda x:x.wait_for_function("SH.state==='on'",timeout=30000)
    async def pg(c,n,h):
      x=await c.new_page(); x.set_default_timeout(15000); x.on('pageerror',lambda e:errs.append((n,str(e)[:300]))); await x.goto(B+h)
      try: await rdy(x)
      except Exception: print(n,'が開かない',errs,await x.evaluate("[typeof D,typeof town,document.scripts.length].join()")); raise
      return x
    make="n=>{D.ava={...AVA0,name:n};D.eco=1;D.hello=1;D.tip={all:1};D.sky=1;D.amb=500;D.store=['maru','maru','sword'];D.home={hn:n+'の家',b:'3a5.3c',u:'',p:[],t:Date.now(),v:Date.now()};save()}"
    async def go(x,to): await x.bring_to_front(); await x.evaluate("t=>{window.__old=1;twGo(t)}",to); await x.wait_for_function("!window.__old&&typeof musicTick==='function'",timeout=30000); await on(x); await x.wait_for_timeout(1200)
    n=lambda x,k:x.evaluate("k=>D.store.filter(v=>v===k).length",k); 
    path=lambda x,q:x.evaluate("q=>FB.db.ref(FB.W+'/'+q).get().then(s=>s.val())",q)
    if PART!='fog':
      # 準備ができるまでは、今までと同じ
      c0=await ctx('uz',False); z=await pg(c0,'Z','#w='+WORD); await on(z); ck('準備前は舟が出ない',not await z.evaluate("spotsT.some(s=>s.id==='boat')")); await z.goto(B+'#t=open'); await z.reload(); await rdy(z); ck('準備前は、もう1つの街に入らない',await z.evaluate("TOWN")=='home'); await c0.close()
      # 家族の街から、舟で渡る
      ca=await ctx('ua'); a=await pg(ca,'A','#w='+WORD); await a.evaluate(make,'ソラ子'); await a.reload(); await rdy(a); await on(a); await a.evaluate("()=>{sendHome();ask({o:'g',b:'field',k:'wood',n:1})}"); await a.wait_for_timeout(1500); pid=await a.evaluate('D.pid')
      ck('舟がある',await a.evaluate("spotsT.some(s=>s.id==='boat')")); await a.evaluate("()=>{me.position.set(BOAT[0]+.4,0,BOAT[1]+.4);camT.copy(me.position)}"); await a.wait_for_function("$('go').textContent==='渡し舟に乗る'"); await a.wait_for_timeout(600); await a.screenshot(path='/tmp/w1.png'); await a.click('#go'); await a.wait_for_timeout(300); await a.screenshot(path='/tmp/w2.png'); t=await a.inner_text('#sheet'); ck('入る前に、見える物を伝える','ソラ子' in t and '本名' in t)
      # 家族の街に届く途中の物を持ったまま渡る
      await a.evaluate("()=>{FB.db.goOffline();D.store.splice(D.store.indexOf('maru'),1);ask({o:'p',k:'maru'})}"); before=await a.evaluate("[D.pend.length,D.amb,D.store.join()].join('|')"); await go(a,'open')
      ck('となりの街に着く',await a.evaluate("[TOWN,FB.W,SH.state].join()")=='open,worlds/open,on',await a.evaluate('location.hash')); ck('家族の合言葉が、アドレスと招待に出ない',WORD not in a.url and WORD not in await a.evaluate('btLink(false)'))
      ck('持ち物とこはくは同じ',await n(a,'maru')==1 and await n(a,'sword')==1 and await a.evaluate('D.amb')==500); await a.wait_for_timeout(1500); ck('途中の品は、ちがう街に届かない',not await path(a,'db/shelf') and await a.evaluate("D.tw.home.pend.some(q=>q.o==='p')"))
      ck('家も写る',(await path(a,'db/homes/'+pid) or {}).get('hn')=='ソラ子の家'); ck('家族の街の建物は、混ざらない',await a.evaluate("given('field','wood')")==0); await a.screenshot(path='/tmp/w3.png')
      # 知らない人
      cb=await ctx('ub'); f=await pg(cb,'B','#t=open'); await f.wait_for_timeout(800); ck('名前の注意が出る','本名' in await f.inner_text('#maker')); await f.screenshot(path='/tmp/w4.png'); await f.evaluate(make,'カイ'); await f.evaluate('()=>{D.opn=1;save()}'); await f.reload(); await rdy(f); await on(f); await f.wait_for_timeout(1500); pb=await f.evaluate('D.pid')
      ck('初めての人には、舟が出ない',not await f.evaluate("spotsT.some(s=>s.id==='boat')")); ck('互いに見える',await f.evaluate("[...NET.others.values()].map(o=>o.name).join()")=='ソラ子')
      await a.bring_to_front(); await a.evaluate("()=>{me.position.set(3,0,3);tell(true)}"); await a.wait_for_timeout(1500); ck('となりの街でも、動きと2人の洞窟が使える',await f.evaluate("(()=>{const o=[...NET.others.values()][0];return Math.hypot(o.tx-3,o.tz-3)<.5})()") and await f.evaluate("claude.use('duo').then(d=>d.probe())"),await f.evaluate("[...NET.others.values()].map(o=>[o.tx,o.tz].join()).join()")); await f.bring_to_front()
      no="([q,v])=>FB.db.ref(FB.W+'/'+q).set(v).then(()=>1,()=>0)"; ck('人の家は、書けない・消せない',await f.evaluate(no,['db/homes/'+pid,None])==0 and await f.evaluate(no,['db/homes/'+pid,{'n':'x','b':'','u':'','p':'[]','t':1,'v':2}])==0); ck('人の番号を名乗れない',await f.evaluate(no,[f'mem/{pid}/ub','0'*64])==0)
      # 棚と贈り物
      await a.bring_to_front(); await a.evaluate("()=>{D.store.splice(D.store.indexOf('sword'),1);ask({o:'p',k:'sword'})}"); await a.wait_for_timeout(1200); await f.bring_to_front(); await f.wait_for_timeout(900); await f.evaluate("()=>ask({o:'t',s:SH.shelf.find(x=>x.k==='sword').id})"); await f.wait_for_timeout(1500); ck('棚の品を、ゆずり合える',await n(f,'sword')==2 and await n(a,'sword')==0)
      await f.evaluate("([to])=>{GP.to={id:to,n:'ソラ子'};GP.k='sword';GP.m=1;gpSend()}",[pid]); await f.wait_for_timeout(1200); ck('贈り物を送れる',await n(f,'sword')==1 and await f.evaluate('D.gout.length')==0); await a.bring_to_front(); await a.wait_for_function('gpMine().length===1'); await a.evaluate("gpOpen(gpMine()[0].id)"); await a.wait_for_timeout(1500); ck('贈り物を開ける',await n(a,'sword')==1)
      # 帰る
      await go(a,'home'); await a.wait_for_timeout(2500); ck('家族の街に帰る',await a.evaluate("[TOWN,location.hash].join()")=='home,#w='+WORD); sh=await path(a,'db/shelf') or {}; ck('途中だった品が、家族の街に1つだけ届く',[x.get('k') for x in sh.values()]==['maru'] and await a.evaluate('D.pend.length')==0 and await n(a,'maru')==1,sh); ck('家族の街の寄付が残っている',await a.evaluate("given('field','wood')")==1); ck('贈り物は増えない',await n(a,'sword')==1); await a.screenshot(path='/tmp/w5.png')
      # 控え：どちらの街から開いても、いちばん新しい続き
      me=await a.evaluate('BT.me'); await a.evaluate("()=>{D.amb=777;save()}"); await a.evaluate('btSave(true)'); two=await a.evaluate("async()=>{const r=[];for(const p of BT.P){const v=(await p.get().get()).val();r.push(JSON.parse(v.d).amb)}return r}"); ck('控えは両方に同じ物',two==[777,777],two)
      cc=await ctx('uc'); g=await pg(cc,'C',f'#t=open&me={me}'); await on(g); ck('別の端末で、となりの街から続ける',await g.evaluate('[D.amb,D.ava.name,D.pid].join()')==f'777,ソラ子,{pid}'); await g.evaluate("()=>{D.amb=888;save()}"); await g.evaluate('btSave(true)'); await g.close(); await a.reload(); await rdy(a); ck('その続きが、家族の街でも出る',await a.evaluate('D.amb')==888,await a.evaluate('D.amb'))
    if PART!='go':
      # 知らせと霧
      ca=await ctx('ua'); a=await pg(ca,'A','#t=open'); await a.evaluate(make,'ソラ子'); await a.evaluate('()=>{D.opn=1;save()}'); await a.reload(); await rdy(a); await on(a); await a.wait_for_timeout(1500); pid=await a.evaluate('D.pid'); cb=await ctx('ub'); f=await pg(cb,'B','#t=open'); await f.evaluate(make,'カイ'); await f.evaluate('()=>{D.opn=1;save()}'); await f.reload(); await rdy(f); await on(f); await f.wait_for_timeout(1500)
      no="([q,v])=>FB.db.ref(FB.W+'/'+q).set(v).then(()=>1,()=>0)"; await f.bring_to_front(); await f.evaluate("p=>{toHill(p)}",pid); await f.wait_for_timeout(1200); await f.screenshot(path='/tmp/w6.png'); await f.evaluate("p=>twAsk(p,'ソラ子')",pid); await f.wait_for_timeout(300); await f.screenshot(path='/tmp/w7.png'); await f.click('[data-tw=rep][data-k="1"]'); await f.wait_for_timeout(1200); hid="p=>{const h=homes().find(h=>h.id===p);return [h.by,h.hn,h.b].join()}"; ck('知らせた人には、すぐ霧がかかる',await f.evaluate(hid,pid)=='霧の人,霧の中の家,' and await f.evaluate("[...NET.others.values()].map(o=>o.name).join()")=='霧の人',await f.evaluate(hid,pid)); await f.wait_for_timeout(500); await f.screenshot(path='/tmp/w8.png')
      ck('本人の家は、そのまま',(await path(a,'db/homes/'+pid))['b']=='3a5.3c' and await a.evaluate('homes().find(h=>h.id===D.pid).b')=='3a5.3c')
      ws=[]
      for i in range(3): c=await ctx(f'uw{i}'); w=await pg(c,f'W{i}','#t=open' + ('&own=testownerkey123456' if i==2 else '')); await w.evaluate(make,f'客{i}'); await w.evaluate('()=>{D.opn=1;save()}'); await w.reload(); await rdy(w); await on(w); ws.append(w)
      ck('1人の知らせでは、ほかの人には見える',(await ws[2].evaluate(hid,pid)).startswith('ソラ子')); [await w.evaluate("p=>{TW.who=p;return twRep(0)}",pid) for w in ws[:2]]; await ws[2].bring_to_front(); await ws[2].wait_for_timeout(1500); ck('3人の知らせで、みんなに霧',await ws[2].evaluate(hid,pid)=='霧の人,霧の中の家,')
      await ws[2].wait_for_function('US.own'); await ws[2].evaluate('twMod()'); await ws[2].wait_for_selector('[data-tw=mod]'); await ws[2].screenshot(path='/tmp/w9.png'); await ws[2].click('[data-tw=mod]'); await ws[2].wait_for_timeout(1500); ck('作った人が晴らせる',(await ws[2].evaluate(hid,pid)).startswith('ソラ子')); ck('ほかの人は晴らせない',await f.evaluate(no,['mod/'+pid,'h'])==0)
    print('errors',errs[:8]); errs and bad.append('errors'); print('NG' if bad else 'ALL OK',bad); await b.close()
asyncio.run(main())
