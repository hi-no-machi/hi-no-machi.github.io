# 贈り物： 渡す、いない間に届く、途中で通信が切れる、同じ包みが二度来る、断られる、上限。物の数が合うかを見る
import asyncio,os
from playwright.async_api import async_playwright
H='http://localhost:8124/index.html#w=testworldcode123456'; OLD=os.environ.get('OLD') # 前の版を別の番号で開いておくと、混ざっても平気かを見る
bad=[]
def ck(n,ok,v=''): print('ok ' if ok else 'NG ',n,v); ok or bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]
    async def ctx(u):
      c=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=2); await c.add_init_script('window.__notitle=1'); await c.route('**/fonts.g*/**',lambda r:r.abort())
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body=f"window.FB_CONFIG={{apiKey:'x',projectId:'demo',databaseURL:'http://localhost:5555?ns={u}',test:'{u}'}}")); return c
    async def pg(c,n,url=H,name=None):
      x=await c.new_page(); x.set_default_timeout(10000); x.on('pageerror',lambda e:errs.append((n,str(e)[:200]))); await x.goto(url); await x.wait_for_function('typeof musicTick==="function"',timeout=60000)
      if name: await x.evaluate("n=>{D.ava={...AVA0,name:n};D.eco=1;D.hello=1;D.tip={all:1};D.sky=1;D.store=['maru','sword'];save()}",name); await x.reload(); await x.wait_for_function('typeof musicTick==="function"',timeout=60000)
      await x.wait_for_function("SH.state==='on'",timeout=30000); await x.wait_for_timeout(1000); return x
    n=lambda x,k:x.evaluate("k=>D.store.filter(x=>x===k).length",k)
    docs=lambda x:x.evaluate("FB.db.ref(FB.W+'/db/shelf').get().then(s=>Object.keys(s.val()||{}).length)")
    send="([to,n,k])=>{GP.to={id:to,n};GP.k=k;GP.m=3;gpSend()}"
    ca=await ctx('ua'); a=await pg(ca,'A',name='ソラ子'); cb=await ctx('ub'); f=await pg(cb,'B',name='カイ'); pa=await a.evaluate('D.pid'); pb=await f.evaluate('D.pid')
    # 画面から渡す
    await a.bring_to_front(); await f.evaluate("()=>{me.position.set(1,0,11);tell(true)}"); await a.evaluate("()=>{me.position.set(0,0,11);tell(true)}"); await a.wait_for_function("$('go').textContent==='あいさつ'")
    print('近く',await a.evaluate("$('go').textContent")); await a.click('#go'); await a.wait_for_timeout(300); await a.click('[data-gp=to]'); await a.wait_for_timeout(200); await a.click('[data-gp=item][data-k=maru]'); await a.click('[data-gp=note][data-i="1"]'); await a.wait_for_timeout(300); await a.screenshot(path='/tmp/g1.png'); await a.click('[data-gp=send]'); await a.wait_for_timeout(1200); await a.screenshot(path='/tmp/g2.png')
    ck('渡した人から減り、送り終えた',await n(a,'maru')==0 and await a.evaluate('D.gout.length')==0,await a.evaluate("GP.all.length"))
    await f.bring_to_front(); await f.wait_for_timeout(1200); ck('知らせが出る',await f.is_visible('#parcel'),(await f.inner_text('#parcel')).replace('\n',' ')); await f.screenshot(path='/tmp/g3.png'); await f.click('#parcel'); await f.wait_for_timeout(300); await f.screenshot(path='/tmp/g4.png'); await f.click('[data-gp=open]'); await f.wait_for_timeout(400); await f.screenshot(path='/tmp/g5.png')
    ck('もらった人に1つ増える',await n(f,'maru')==2); await a.bring_to_front(); await a.wait_for_timeout(3500); ck('お礼が届き、片づく',await a.evaluate('D.thx')==1 and await docs(a)==0,await a.evaluate("logs.map(l=>l[0]).join('/')"))
    # 送り終えた記録が残らないまま消えた人が、同じ包みを送り直す
    await a.evaluate("([to,id])=>{D.gout.push({i:id,to,tn:'カイ',k:'maru',m:0,t:Date.now()});save();gpFlush()}",[pb,await f.evaluate('D.gin[0]')]); await a.wait_for_timeout(4000); await f.bring_to_front(); await f.wait_for_timeout(1500); ck('同じ包みは二度開かない',await n(f,'maru')==2 and await f.evaluate('gpMine().length')==0 and await docs(f)==0,await docs(f))
    # いない間に、電波が切れたまま贈り、すぐ閉じる
    await f.close(); await a.bring_to_front(); await a.evaluate("FB.db.goOffline()"); await a.evaluate(send,[pb,'カイ','sword']); await a.wait_for_timeout(400); ck('切れている間は手もとで持つ',await a.evaluate('D.gout.length')==1 and await n(a,'sword')==0)
    await a.close(); a=await pg(ca,'A'); await a.wait_for_timeout(2500); ck('開き直すと届く',await a.evaluate('D.gout.length')==0 and await docs(a)==1 and await n(a,'sword')==0)
    if OLD:
      co=await ctx('uo'); o=await pg(co,'前の版',url=OLD+'/index.html#w=testworldcode123456',name='むかし'); await o.evaluate("VS.shelf()"); await o.wait_for_timeout(800); ck('前の版の人には見えず、取れない',await o.evaluate("SH.shelf.length===0&&document.querySelectorAll('[data-t=take]').length===0&&typeof GP==='undefined'")); ck('前の版の人がいても包みは残る',await docs(a)==1); await o.close()
    f=await pg(cb,'B'); ck('次に来たときに届く',await f.is_visible('#parcel'))
    # 開けた直後に電波が切れて閉じる
    await f.evaluate("()=>{FB.db.goOffline();gpOpen(gpMine()[0].id)}"); await f.wait_for_timeout(300); k=await n(f,'sword'); await f.close(); f=await pg(cb,'B'); await f.wait_for_timeout(1500); ck('開けた物は残り、二度開けない',k==2 and await n(f,'sword')==2 and await f.evaluate('gpMine().length')==0); await a.bring_to_front(); await a.wait_for_timeout(4000); ck('あとから片づく',await docs(a)==0)
    # 断られたら戻る。返事がないだけなら戻さない
    await a.evaluate("()=>{D.store=['maru','maru','maru','maru','maru'];D.gday=null;const d=SH.db.doc;window.__d=d;SH.db.doc=p=>({...d(p),set:async()=>{throw{code:'invalid_argument',message:'PERMISSION_DENIED: Permission denied'}}})}"); await a.evaluate(send,[pb,'カイ','maru']); await a.wait_for_timeout(600); ck('断られたら倉庫に戻る',await n(a,'maru')==5 and await a.evaluate('D.gout.length===0&&gpLeft()===3'))
    await a.evaluate("()=>{const d=window.__d;SH.db.doc=p=>({...d(p),set:async v=>{await d(p).set(v);throw{code:'unavailable',message:'network'}}})}"); await a.evaluate(send,[pb,'カイ','maru']); await a.wait_for_timeout(600); ck('返事だけ届かないときは戻さない',await n(a,'maru')==4); await a.evaluate("()=>{SH.db.doc=window.__d;return gpFlush()}"); await a.wait_for_timeout(800); ck('届いていたと分かる',await a.evaluate('D.gout.length')==0 and await docs(a)==1)
    # 上限
    for i in range(4): await a.evaluate(send,[pb,'カイ','maru']); await a.wait_for_timeout(500)
    ck('1日3つまで',await n(a,'maru')==2 and await docs(a)==3,await a.evaluate('gpLeft()')); await a.evaluate("D.gday=null"); await a.evaluate(send,[pa,'自分','maru']); ck('自分には贈れない',await n(a,'maru')==2)
    await f.bring_to_front(); await f.wait_for_timeout(1000); await f.evaluate("()=>{window.__s=D.store;D.store=Array(60).fill('hi');VS.parcel()}"); ck('倉庫がいっぱいなら待つ',await f.locator('[data-gp=open]:not([disabled])').count()==0 and await f.evaluate("()=>{gpOpen(gpMine()[0].id);return D.store.length===60&&gpMine().length===3}")); await f.evaluate("()=>{D.store=window.__s;VS.parcel()}"); m=await n(f,'maru')
    for i in range(3): await f.evaluate("gpOpen(gpMine()[0].id)"); await f.wait_for_timeout(300)
    ck('まとめて開けても数が合う',await n(f,'maru')==m+3); await a.bring_to_front(); await a.wait_for_timeout(4000); ck('最後は何も残らない',await docs(a)==0)
    # へんな値
    if not await a.evaluate('FB.guard'): # 守りのルールの街では、人の名前で書けないので、OLDRULE=1 のときだけ
      await a.evaluate("p=>Promise.all([['zz-1',{g:1,to:p,i:'constructor',n:'x',p:'zz1',t:1}],['zz-2',{g:1,to:p,i:'maru',n:'<b>x',tn:5,m:99,p:'zz1',t:1}],['zz-3',{w:{n:'x'}}]].map(([i,v])=>SH.db.doc('shelf/'+i).set(v)))",pb); await f.bring_to_front(); await f.wait_for_timeout(1500); ck('へんな値を通さない',await f.evaluate("gpMine().length===1&&gpMine()[0].m===0")); await f.evaluate("VS.parcel()"); ck('かけらは片づく',await docs(f)==2)
    await f.evaluate("VS.shelf()"); await f.wait_for_timeout(300); await f.screenshot(path='/tmp/g6.png'); await f.evaluate("people()"); await f.wait_for_timeout(300); await f.screenshot(path='/tmp/g7.png')
    print('エラー',errs,'NG',bad); await b.close()
asyncio.run(main())
