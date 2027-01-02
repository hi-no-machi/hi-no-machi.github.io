# 同じ主人公を、2つの画面で同時に開けない。名前と3つの言葉で、ほかの端末でも続きから。1台を交代で使う
#   bash dev/test.sh login.py seat（席と控え）、word（3つの言葉と交代）、old（OLD=前の版のフォルダ。前の版の端末から）。OLDRULE=1 で、find のない前のルール。SHOT=出力先 で写真
import asyncio,os,sys,json
from playwright.async_api import async_playwright
Q=int(os.environ.get('P') or 0); PART=sys.argv[1]; B=f'http://localhost:{8124+Q}/index.html'; H='#w=testworldcode123456'; OLD=os.environ.get('OLD'); SHOT=os.environ.get('SHOT'); bad=[]
def ck(n,ok,v=''): print('ok ' if ok else 'NG ',n,'' if ok else v,flush=True); ok or bad.append(n)
async def main():
  async with async_playwright() as p:
    g='/usr/bin/google-chrome'; b=await p.chromium.launch(executable_path=g if os.path.exists(g) else '/opt/pw-browsers/chromium',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-web-security','--disable-features=LocalNetworkAccessChecks,LocalNetworkAccessChecksWebSockets,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights']); errs=[]
    async def ctx(u,old=False):
      c=await b.new_context(viewport={'width':390,'height':780}); c.old=old; c.cut=False; await c.add_init_script('window.__notitle=1;window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),150)'); await c.route('**/fonts.g*/**',lambda r:r.abort())
      async def serve(r):
        q=r.request.url.split('?')[0].split('#')[0].split('/',3)[3] or 'index.html'; f=os.path.join(OLD,q); await r.fulfill(path=f) if c.old and os.path.exists(f) else await r.continue_()
      if OLD: await c.route(f'http://localhost:{8124+Q}/**',serve)
      async def conf(r): await r.fulfill(content_type='text/javascript',body=f"window.FB_CONFIG={{apiKey:'x',projectId:'demo',databaseURL:'http://localhost:{1 if c.cut else 5555+Q}?ns={u}',test:'{u}'}};")
      await c.route('**/config.js*',conf); return c
    play=lambda x:x.wait_for_function("typeof musicTick==='function'&&typeof D==='object'&&typeof me==='object'&&!!me",timeout=40000)
    async def pg(c,h=H,wait=True):
      x=await c.new_page(); x.set_default_timeout(20000); x.on('pageerror',lambda e:errs.append(str(e)[:300])); x.on('dialog',lambda d:asyncio.ensure_future(d.accept())); await x.goto(B+h)
      if wait: await play(x); await x.wait_for_function('!BT.P&&BT.checked||BT.P&&BT.P[0].checked',timeout=20000)
      return x
    make="n=>{D.ava={...AVA0,name:n};D.eco=1;D.hello=1;D.tip={all:1};D.sky=1;D.amb=500;D.store=['maru'];save();OP.on&&opClose();sheet('')}"
    amb=lambda x,v:x.evaluate("v=>{D.amb=v;save()}",v); cloud=lambda x,m:x.evaluate("m=>FB.db.ref(FB.W+'/saves/'+m).get().then(s=>JSON.parse(s.val().d).amb)",m)
    async def card(x,t):
      try: return await x.wait_for_selector(f'#btcard h2:has-text("{t}")',timeout=12000)
      except Exception: print('札が出ない',t,await x.evaluate("[document.querySelector('#btcard')?.innerText,BT.base,[...BT.sent].join('/'),BT.checked,BT.sat,BT.off,BT.leaving,BT.err,BT.busy,FB.ok,D.amb].join(' | ')"),errs,flush=True); raise
    again=lambda x:x.click('#btcard button')
    async def back(x): await again(x); await x.wait_for_function("!document.querySelector('#btcard')&&typeof musicTick==='function'&&typeof me==='object'&&!!me&&BT.checked",timeout=40000)
    shot=lambda x,n:x.screenshot(path=f'{SHOT}/{n}.png') if SHOT else asyncio.sleep(0)
    if PART=='seat':
      ca,cb,cw=await ctx('ua'),await ctx('ub'),await ctx('uw'); a=await pg(ca); w=await pg(cw); await a.evaluate(make,'ソラ子'); k=await a.evaluate('BT.me'); await amb(a,601)
      f=await pg(cb,f'{H}&me={k}'); await card(a,'続きを遊んでいます'); ck('送る前の続きも、あとの端末に届く',await f.evaluate('D.amb')==601,await f.evaluate('D.amb')); ck('前の端末は止まる',await a.evaluate("window.HALT&&BT.off&&(D.amb=1,save(),JSON.parse(localStorage.getItem('chika3-v1')).amb)")==601); await shot(a,'止まった画面')
      await w.wait_for_timeout(800); ck('街には1人だけ見える',await w.evaluate("[...NET.others.values()].filter(o=>o.name==='ソラ子').length")==1,await w.evaluate("[...NET.others.values()].map(o=>o.name)"))
      await amb(f,702); await back(a); await card(f,'続きを遊んでいます'); ck('元の端末へ戻しても、続きから',await a.evaluate('D.amb')==702)
      # 裏で眠っていた端末：つながりが切れている間に、別の端末で進んで、閉じた
      await a.evaluate("btFlush()"); await a.evaluate("FB.db.goOffline()"); await back(f); await amb(f,803); await f.evaluate('btFlush()'); await f.close(); await w.wait_for_timeout(500); await a.bring_to_front(); await a.evaluate("FB.db.goOnline()"); await card(a,'続きが進んでいます'); await a.wait_for_timeout(500); ck('目をさました端末は、新しい続きを消さない',await cloud(w,k)==803); await back(a); ck('選ばなくても、新しい続きになる',await a.evaluate('D.amb')==803,await a.evaluate('D.amb'))
      # 電波のない所で、両方が進んだ
      await a.evaluate("btFlush()"); await a.evaluate("FB.db.goOffline()"); await amb(a,904); await a.evaluate("btSave(true)&&0"); f=await pg(cb); ck('電波のない端末が残っていても、開ける',await f.evaluate('D.amb')==803); await amb(f,805); await f.evaluate('btFlush()'); await f.close(); await a.bring_to_front(); await a.evaluate("FB.db.goOnline()"); await card(a,'続き'); await a.wait_for_timeout(500); ck('電波が戻っても、上書きしない',await cloud(w,k)==805); await again(a); await card(a,'続きが、2つあります'); t=await a.inner_text('#btcard'); ck('どちらにするか聞く','805' in t and '904' in t,t); await shot(a,'2つある'); await a.click('#btcard [data-v="0"]'); await play(a); ck('選んだほうで続く',await a.evaluate('D.amb')==904); ck('選ばなかったほうは控えに残る',await a.evaluate("JSON.parse(JSON.parse(localStorage.getItem('hi-alt')).d).amb")==805); await a.evaluate('btFlush()'); ck('街にも届く',await cloud(w,k)==904)
      # 返事のない端末（画面が固まっている）
      await a.evaluate('BT.leaving=true'); t0=asyncio.get_event_loop().time(); f=await pg(cb,H,False); await f.wait_for_function("typeof BT==='object'&&BT.sat"); dt=asyncio.get_event_loop().time()-t0; await play(f); await f.wait_for_function('BT.checked'); ck('返事がなくても、待ちすぎない',dt<9 and await f.evaluate('D.amb')==904,dt); await amb(a,1); await a.evaluate('btSave(true)'); await a.wait_for_timeout(600); ck('固まっていた端末があとで書いても、断る',await cloud(w,k)==904)
      await a.close(); await f.evaluate("BT.seat.remove()"); await f.wait_for_timeout(500); ck('席が空いたら、座り直す',await f.evaluate("BT.seat.get().then(s=>!!s.val())"))
      # 同じブラウザの、2つのタブ
      await amb(f,910); g2=await pg(cb); await card(f,'別の画面で'); ck('別のタブも、1つだけ',await g2.evaluate('D.amb')==910); await amb(g2,911); await f.evaluate("D.amb=5;save()"); ck('前のタブは、もう書かない',await g2.evaluate("JSON.parse(localStorage.getItem('chika3-v1')).amb")==911); await g2.reload(); await play(g2); ck('読み直しても続きから',await g2.evaluate('D.amb')==911 and not await g2.query_selector('#btcard')); await g2.evaluate('btFlush()')
      # つながらない所で開いた
      cb.cut=True; await g2.reload(); await play(g2); ck('つながらなくても、この端末の続きで遊べる',await g2.evaluate('D.amb')==911); await amb(g2,912); cb.cut=False; await g2.evaluate("localStorage.removeItem('firebase:previous_websocket_failure')"); await g2.reload(); await play(g2); await g2.wait_for_function('BT.checked'); ck('次に開いたとき、その分も残る',await g2.evaluate('D.amb')==912 and not await g2.query_selector('#btcard'))
      cz=await ctx('uz'); cz.cut=True; z=await pg(cz,f'{H}&me={k}',False); await z.wait_for_selector('#load button'); ck('続きが届かないときは、新しい人として始めない',await z.evaluate("localStorage.getItem('chika3-v1')")is None); cz.cut=False; await z.evaluate("localStorage.removeItem('firebase:previous_websocket_failure')"); await z.click('#load button'); await play(z); ck('つながれば、続きから',await z.evaluate('D.amb')==912,await z.evaluate('D.amb'))
    elif PART=='word':
      ca,cb=await ctx('ua'),await ctx('ub'); a=await pg(ca,H+'&own=testownerkey123456'); await a.evaluate(make,'ソラ子'); await amb(a,611); k=await a.evaluate('BT.me')
      async def words(x): await x.evaluate('FBUI.open()'); await shot(x,'招待とデータ'); await x.click('[data-lk=make]'); await x.click('[data-lk=next]'); w=await x.eval_on_selector_all('.lkw b','l=>l.map(e=>e.textContent)'); await shot(x,'言葉'); await x.click('[data-lk=ok]'); await x.wait_for_selector('h2:has-text("言葉が決まりました")'); await x.evaluate("sheet('')"); return w
      async def enter(x,n,w):
        await x.fill('#lkn',n)
        for i in range(3): await x.fill(f'[data-lkw] >> nth={i}',w[i])
        await x.click('[data-lk=go]')
      w=await words(a); ck('言葉は3つ',len(set(w))==3,w); s=await a.evaluate("FB.db.ref(FB.W+'/saves/'+BT.me).get().then(s=>s.val().d+JSON.stringify(localStorage))"); ck('言葉は、そのままでは保存されない',not any(f'"{x}"' in s for x in w)); lk=await a.evaluate("FB.db.ref(FB.W+'/lock/'+D.lk.id).get().then(s=>s.val().h)"); ck('鍵は、そのままでは置かれない',k not in lk)
      f=await pg(cb); await f.evaluate("()=>{D.ava=null;opTitle(true)}"); await shot(f,'題名'); await f.click('[data-lk=in]'); await enter(f,'ソラ子',[w[1],w[0],w[2]]); await f.wait_for_selector('#lkm:has-text("ちがうようです")'); await enter(f,'ほかの人',w); await f.wait_for_selector('#lkm:has-text("ちがうようです")'); ck('言葉の順番や名前がちがうと入れない',await f.evaluate('BT.me')!=k)
      kata=[''.join(chr(ord(c)+96) if 'ぁ'<=c<='ん' else c for c in x) for x in w]; await shot(f,'入れる'); await enter(f,'ソラ子',kata); await f.wait_for_function("k=>typeof BT==='object'&&BT.me===k&&typeof D==='object'&&D.amb===611",arg=k,timeout=40000); await card(a,'続きを遊んでいます'); ck('カタカナで入れても、続きから始まる',True); await play(f); await f.wait_for_function('BT.checked'); ck('次からは聞かれない',not await f.evaluate("location.hash.includes('me=')"))
      await f.evaluate("()=>{OP.on&&opClose();D.ava.name='ソラ';save()}"); await f.wait_for_function("D.lk.n==='ソラ'",timeout=15000); await f.evaluate('btFlush()'); old=await f.evaluate("async w=>[await lkFind('ソラ子',w),await lkFind('ソラ',w)]",w); ck('名前を変えると、新しい名前で入れる',old==[None,k],old)
      w2=await words(f); r=await f.evaluate("async([a,b])=>[await lkFind('ソラ',a),await lkFind('ソラ',b)]",[w,w2]); ck('作り直すと、前の言葉では入れない',r==[None,k],r)
      # 交代
      async def who(x): await x.evaluate("()=>{OP.on&&opClose();sheet('')}"); await x.evaluate('lkWho()'); await x.wait_for_timeout(300)
      go=lambda x,m,v:x.wait_for_function("([m,v])=>typeof BT==='object'&&(!m||BT.me===m)&&typeof me==='object'&&!!me&&BT.checked&&(v===null?!D.ava:D.amb===v)",arg=[m,v],timeout=40000)
      await amb(f,622); await who(f); await f.click('[data-lk=new]'); await go(f,'',None); k2=await f.evaluate('BT.me'); ck('はじめての人は、何も持っていない',k2!=k and not await f.evaluate('D.ava||D.lk')); await f.evaluate(make,'ミナト'); await amb(f,33); p2=await f.evaluate('D.pid')
      await who(f); await shot(f,'だれで遊ぶ'); await f.evaluate("FB.db.goOffline()"); await amb(f,34); await f.click('[data-lk=to]'); await f.wait_for_selector('#lkm:has-text("まだ代わっていません")',timeout=20000); ck('保存できないときは、代わらない',await f.evaluate('[BT.me,D.amb,BT.off,!!window.HALT].join()')==f'{k2},34,false,false'); await f.bring_to_front(); await f.evaluate("FB.db.goOnline()"); await f.wait_for_function('FB.ok'); await f.wait_for_timeout(500)
      await f.click('[data-lk=to]'); await go(f,k,622); ck('前の人に代わると、その人の続き',await f.evaluate("D.ava.name+D.pid")!='ミナト'+p2 and await f.evaluate("D.ava.name")=='ソラ'); ck('前の人の続きは、街にある',await cloud(f,k2)==34); ck('消えていない',len(await f.evaluate('lkOthers()'))==1)
      await who(f); await f.click('[data-lk=lock]'); await f.click('[data-lk=to]'); await go(f,k2,34); s=await f.evaluate('JSON.stringify(localStorage)'); ck('「言葉を聞く」人の鍵は、端末に残らない',k not in s,s[:0]); await who(f); await shot(f,'だれで遊ぶ_言葉を聞く'); await f.click('[data-lk=to]'); ck('言葉を聞く',await f.input_value('#lkn')=='ソラ'); await enter(f,'ソラ',w2); await go(f,k,622); ck('言葉を入れると代わる',True)
      await f.evaluate('btFlush()'); await f.goto(B+H+'&me='+k2); await go(f,k2,34); ck('リンクで代わっても、前の人が一覧に残る','ソラ' in json.dumps(await f.evaluate('lkOthers().map(p=>p.n)'),ensure_ascii=False))
      # 端末も言葉もなくした人
      await back(a); await a.wait_for_function('US.own'); await f.wait_for_timeout(6000); await a.evaluate("()=>{OP.on&&opClose();twLost()}"); await a.wait_for_timeout(1000); t=await a.inner_text('#sheet')
      if os.environ.get('OLDRULE'): print('前のルール',t[:60])
      else: ck('作った人は、リンクを作り直せる',await a.evaluate("p=>TW.find[p]",p2)==k2 and bool(await a.query_selector(f'[data-tw=link][data-i="{p2}"]')),t); ck('ほかの人は読めない',await f.evaluate("FB.db.ref(FB.W+'/find').get().then(()=>1,()=>0)")==0); await shot(a,'戻れなくなった人')
    else:
      ca,cb=await ctx('ua',True),await ctx('ub'); a=await pg(ca); await a.evaluate(make,'ソラ子'); await amb(a,640); await a.wait_for_timeout(300); await a.evaluate('btSave(true)'); await a.wait_for_timeout(500); await amb(a,641); k=await a.evaluate('BT.me'); ca.old=False; await a.reload(); await play(a); await a.wait_for_function('BT.checked'); ck('前の版から、そのまま続く',await a.evaluate('D.amb')==641 and not await a.query_selector('#btcard')); await a.evaluate('btFlush()'); ck('街に届く',await cloud(a,k)==641)
      cb.old=True; f=await pg(cb,f'{H}&me={k}'); await amb(f,650); await f.wait_for_timeout(300); await f.evaluate('btSave(true)'); await card(a,'続きが進んでいます'); await a.wait_for_timeout(500); ck('前の版の端末が進めた分も、消さない',await cloud(f,k)==650); await f.close(); await back(a); ck('その続きから',await a.evaluate('D.amb')==650)
    ck('エラーなし',not errs,errs); await b.close(); print('NG '+' / '.join(bad) if bad else '全部ok')
asyncio.run(main())
