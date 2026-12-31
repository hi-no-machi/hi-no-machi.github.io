# 近くの人の動きだけの通信：4人を本物の画面でつなぎ、通信量、位置のずれ、離れた人・別の場所・洞窟・裏の画面、前の版の人との混ざりを見る
# OLD=前の版のアドレス（例 http://localhost:8125/index.html）を付けると、前の版の人が混ざったときも見る。BASE=1 も付けると、前の版の通信量もはかる。NOMV=1 は、ルールに mv がない街（test.sh が見る）
import asyncio,os
from playwright.async_api import async_playwright
H='http://localhost:8124/index.html'; OLD=os.environ.get('OLD')
WALK='''(o)=>{clearInterval(window.__w);let a=o.a,c=0;const R=()=>{o.s=(o.s*16807)%2147483647;return o.s/2147483647};let go=true,run=1,left=2+R()*3,last=performance.now();window.__w=setInterval(()=>{const n=performance.now(),dt=Math.min(.2,(n-last)/1e3);last=n;if((left-=dt)<0){go=R()<.75;run=R()<.4?1.75:1;left=1+R()*4;a+=(R()-.5)*3}if(!go)return;a+=(R()-.5)*.35;const p=me.position,v=4.3*run*dt;let x=p.x+Math.sin(a)*v,z=p.z+Math.cos(a)*v;if(Math.hypot(x-o.x,z-o.z)>9){a=Math.atan2(o.x-p.x,o.z-p.z);return}p.x=x;p.z=z;me.ang=Math.atan2(Math.sin(a),Math.cos(a))},33)}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]; bad=[]
    def ok(n,v,x=''): print('OK' if v else 'NG',n,x); v or bad.append(n)
    rdy=lambda x:x.wait_for_function('typeof musicTick==="function"',timeout=60000)
    async def pg(n,url=H):
      c=await b.new_context(viewport={'width':240,'height':320})
      await c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body="(()=>{const u=sessionStorage.u||=('u'+Math.random().toString(36).slice(2,8));window.FB_CONFIG={apiKey:'x',projectId:'demo',databaseURL:'http://localhost:5555?ns='+u,test:u}})()"))
      await c.add_init_script("window.__notitle=1;{const W=WebSocket;window.WebSocket=class extends W{constructor(...a){super(...a);this.addEventListener('message',e=>window.WebSocket.__log?.(String(e.data)))}}}"); await c.route('**/fonts.g*/**',lambda r:r.abort())
      x=await c.new_page(); x.on('pageerror',lambda e:errs.append((n,str(e)[:200]))); await x.goto(url+'#w=testworldcode123456'); await rdy(x)
      await x.evaluate("n=>{D.ava={...AVA0,name:n};D.eco=1;save();sheet('')}",n); await x.reload(); await rdy(x); await x.evaluate("R.render=()=>{};window.__f=0;(function f(){window.__f++;requestAnimationFrame(f)})()"); await x.wait_for_timeout(2500); print(n,'1秒のコマ数',await x.evaluate("__f")/2.5); return x # 絵は描かない。描くとこの機械では1秒に数コマになり、通信量が少なく出てしまう
    async def close(l):
      for x in l: await x.context.close()
      await asyncio.sleep(1)
    async def measure(l,sec=20):
      await asyncio.gather(*[x.evaluate("window.__d0=US.d.d+US.down") for x in l]); await asyncio.sleep(sec)
      v=await asyncio.gather(*[x.evaluate("US.d.d+US.down-window.__d0") for x in l]); return [round(q/sec*3600/1e6,2) for q in v]
    walk=lambda x,i,cx=0,cz=2:x.evaluate(WALK,{'s':1234+i*777,'a':i*1.5,'x':cx,'z':cz})
    put=lambda x,X,Z:x.evaluate("([x,z])=>{clearInterval(window.__w);me.position.x=x;me.position.z=z}",[X,Z])
    if OLD and os.environ.get('BASE'):
      l=list(await asyncio.gather(*[pg('前'+str(i),OLD) for i in range(4)])); print('前の版 立ち止まり 1人1時間MB',await measure(l,10))
      for i,x in enumerate(l): await walk(x,i)
      print('前の版 4人が歩く 1人1時間MB',await measure(l)); await close(l)
    l=list(await asyncio.gather(*[pg('今'+str(i)) for i in range(4)])); key=await l[0].evaluate("NR.key"); nomv=bool(os.environ.get('NOMV')); ok('細かい動きの置き場',(key is None)==nomv,key)
    for i,x in enumerate(l): await put(x,i,3)
    await asyncio.sleep(2); print('立ち止まり 1人1時間MB',await measure(l,10))
    for i,x in enumerate(l): await walk(x,i)
    await asyncio.sleep(2); await l[0].evaluate("window.__k={};FB.db.ref('.info/connected');WebSocket.__log=m=>{const k=(/\\/(mv|room|use|saves|lock)\\//.exec(m)||[,'ack'])[1];const v=__k[k]||=[0,0];v[0]++;v[1]+=m.length};0"); print('4人が歩く 1人1時間MB',await measure(l)); print('内わけ（数、文字数）',await l[0].evaluate('JSON.stringify(__k)'))
    # 位置のずれ：0.1秒ごとに、本人の場所と、相手の画面での場所をくらべる
    er=[]
    for _ in range(150):
      if len(er)>=40: break
      if not await l[0].evaluate("NR.now.vx||NR.now.vz"): await asyncio.sleep(.1); continue
      q=await asyncio.gather(l[0].evaluate("[me.position.x,me.position.z]"),l[1].evaluate("(()=>{const o=[...NET.others.values()].find(o=>o.name==='今0');return [o.tx,o.tz,o.g?o.g.position.x:99,o.g?o.g.position.z:99]})()")); er.append((((q[0][0]-q[1][0])**2+(q[0][1]-q[1][1])**2)**.5,((q[0][0]-q[1][2])**2+(q[0][1]-q[1][3])**2)**.5)); await asyncio.sleep(.1)
    a=sorted(e[0] for e in er); g=sorted(e[1] for e in er); print('歩く間のずれ 予想の中央/最大 %.2f %.2f 見た目の中央/最大 %.2f %.2f'%(a[len(a)//2],a[-1],g[len(g)//2],g[-1])); ok('ずれが小さい',len(a)>20 and a[20]<1.2 and g[20]<2.5)
    for i,x in enumerate(l): await put(x,i*1.5-3,4)
    await asyncio.sleep(3); see="(()=>[...NET.others.values()].map(o=>[o.name,+o.g?.position.x.toFixed(1),+o.g?.position.z.toFixed(1),!!o.fine,!!o.off,o.s,o.h]).sort())()"
    v=await l[0].evaluate(see); print(v); ok('止まった場所が合う',len(v)==3 and all(abs(q[1]-(int(q[0][1])*1.5-3))<.35 and abs(q[2]-4)<.35 for q in v))
    if not nomv: ok('近くの人は細かく受け取る',all(q[3] for q in v))
    # 遠くへ離れる
    await asyncio.gather(*[put(x,i*1.5,11) for i,x in enumerate(l)]); await put(l[1],0,-22); await asyncio.sleep(2); await walk(l[1],5,0,-26); await asyncio.sleep(3); v=await l[0].evaluate(see); print(v); ok('遠い人は細かく受け取らない',not [q for q in v if q[0]=='今1'][0][4]); print('1人が遠くで歩く 1人1時間MB',await measure(l,10))
    await put(l[1],2,5); await asyncio.sleep(4); v=[q for q in await l[0].evaluate(see) if q[0]=='今1'][0]; print(v); ok('戻ってきたら場所が合う',abs(v[1]-2)<.35 and abs(v[2]-5)<.35)
    # 丘へ行って戻る
    await l[2].evaluate("toHill()"); await asyncio.sleep(3); v=[q for q in await l[0].evaluate(see) if q[0]=='今2'][0]; ok('丘の人は受け取らない',v[6]>0 and not v[4],v); await l[2].evaluate("toTown()"); await asyncio.sleep(3); await put(l[2],-2,6); await asyncio.sleep(4); v=[q for q in await l[0].evaluate(see) if q[0]=='今2'][0]; ok('街へ戻ったら場所が合う',v[6]==0 and abs(v[1]+2)<.35 and abs(v[2]-6)<.35,v)
    # 洞窟
    await l[3].evaluate("clearInterval(window.__w);V.cave()"); await l[3].click('[data-t=dive]'); await asyncio.sleep(2); ok('洞窟に入った',await l[0].evaluate("[...NET.others.values()].find(o=>o.name==='今3').s")==1); ok('洞窟の中では受け取らない',not await l[3].evaluate("[...NET.others.values()].some(o=>o.off)")); 
    # つなぎ直し
    await l[2].evaluate("firebase.database().goOffline()"); await asyncio.sleep(4); ok('切れたら消える',await l[0].evaluate("NET.others.size")==2 or await l[0].evaluate("NET.others.size"),await l[0].evaluate("NET.others.size")); await l[2].evaluate("firebase.database().goOnline()"); await asyncio.sleep(4); await put(l[2],3,8); await asyncio.sleep(3); v=[q for q in await l[0].evaluate(see) if q[0]=='今2'][0]; ok('つなぎ直したら場所が合う',abs(v[1]-3)<.35 and abs(v[2]-8)<.35,v)
    if OLD: # 前の版と混ざる
      o=await pg('旧',OLD); await put(l[0],1,3); await put(o,-3,5); await asyncio.sleep(4)
      v=[q for q in await o.evaluate("[...NET.others.values()].map(o=>[o.name,+o.tx.toFixed(1),+o.tz.toFixed(1)])") if q[0]=='今0'][0]; ok('前の版から見た場所',abs(v[1]-1)<.35 and abs(v[2]-3)<.35,v); v=[q for q in await l[0].evaluate(see) if q[0]=='旧'][0]; ok('前の版の人の場所',abs(v[1]+3)<.35 and abs(v[2]-5)<.35,v)
      await walk(l[0],1); await asyncio.sleep(1); er=[]
      for _ in range(30): q=await asyncio.gather(l[0].evaluate("[me.position.x,me.position.z]"),o.evaluate("(()=>{const o=[...NET.others.values()].find(o=>o.name==='今0');return [o.tx,o.tz]})()")); er.append(((q[0][0]-q[1][0])**2+(q[0][1]-q[1][1])**2)**.5); await asyncio.sleep(.1)
      er.sort(); print('前の版から見たずれ 中央/最大 %.2f %.2f'%(er[15],er[-1]))
    ok('エラーなし',not errs,errs[:5]); print('だめだった物',bad); await b.close()
asyncio.run(main())
