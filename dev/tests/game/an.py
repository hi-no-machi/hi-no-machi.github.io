from mock3 import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=await b.new_context(viewport={'width':390,'height':780}); await c.add_init_script(MOCK+';'+DB)
    await c.add_init_script("if(window.name==='B'){window.__deny=1;const g=Storage.prototype.getItem,s=Storage.prototype.setItem;Storage.prototype.getItem=function(k){return g.call(this,k==='chika3-v1'?'B':k)};Storage.prototype.setItem=function(k,v){return s.call(this,k==='chika3-v1'?'B':k,v)}}")
    async def pg(n):
      g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',e,(e.stack or '')[:300])); await g.route('**/three.min.js',lambda r:r.fulfill(body=three,content_type='text/javascript')); await g.route('**/fonts.g*/**',lambda r:r.abort()); await g.evaluate(f"window.name='{n}'")
      await g.goto('http://localhost:8123/index.html'); await g.wait_for_timeout(1500); await g.fill('#mkname',n+'さん'); await g.click('#mkok'); await g.wait_for_timeout(300); await g.click('[data-close]'); return g
    a=await pg('A'); ev=a.evaluate; W=a.wait_for_timeout; sh=lambda n:a.screenshot(path=n+'.png')
    go="(q)=>{if(S){S.over={win:true};settle(null)}sheet('');testView();$('sheet').querySelector(`[data-ts=\"${q[0]}\"]${q[1]?'[data-dp]':':not([data-dp])'}`).click()}"
    room="()=>{const f=F();f.seen.fill(1);const p=S.p,m=f.mobs.filter(m=>!m.hide).slice(0,3),c=f.rm.map((v,i)=>v).filter(v=>v>=0);const cnt={};c.forEach(v=>cnt[v]=(cnt[v]||0)+1);const r=+Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];const t=f.t.map((v,i)=>i).filter(i=>f.rm[i]===r&&f.t[i]===1);const mid=t[t.length>>1];p.x=mid%W;p.y=mid/W|0;let n=0;for(const q of m){const s=t.filter(i=>{const d=Math.max(Math.abs(i%W-p.x),Math.abs((i/W|0)-p.y));return d>0&&d<3&&!f.mobs.some(o=>o.x===i%W&&o.y===(i/W|0))});if(s.length){const i=s[(n++*5)%s.length];q.x=i%W;q.y=i/W|0;q.nap=false;q.slp=9}}loadFloor();hud()}"
    await a.set_viewport_size({'width':300,'height':300})
    ks=await ev("Object.keys(MOBS)"); print(len(ks),await ev("[Object.keys(MOBS).filter(k=>!ACTS[k]||!FTIP[k]).join('/'),Object.keys(Core.MORE).filter(k=>!XTIP[k]).join('/')].join('|')"))
    await ev(go,[31,1]); await W(300)
    await a.add_style_tag(content='#hud,#log,#build,#stick,.toast{display:none!important}body>*:not(canvas):not(#view){visibility:hidden!important}#view,#view *{visibility:visible!important}')
    # 1体ずつ、動きの途中の形を撮る
    await ev("""()=>{window.STG=(k,adv)=>{const f=F();f.seen.fill(1);const cnt={};f.rm.forEach((v,i)=>{if(v>=0&&f.t[i]===1)(cnt[v]||=[]).push(i)});const r=Object.values(cnt).sort((a,b)=>b.length-a.length)[0];const s=new Set(r);const i=r.find(i=>s.has(i+1)&&s.has(i+2)&&s.has(i-1)&&s.has(i+W)&&s.has(i+W+1))||r[0];S.p.x=i%W;S.p.y=i/W|0;f.items=[];f.traps=[];f.mobs=[];const m=Core.add(S,k,{x:S.p.x+1,y:S.p.y});m.al=9;loadFloor();return m.id}}""")
    import cv2,numpy as np
    rows=[]
    for k in ['acorn','bell','sprout','rat','golem','slug','monkey','mantis','drum','boar','giant','gasha','idol','maw','cog','oldtree']:
      idm=await ev("k=>STG(k)",k); await W(250); fr=[]
      await ev("()=>{const g=[...mobs.values()][0];window.G0=g;g.ang=-Math.PI/2+.9}"); await W(200)
      for q in [0,.2,.45,.6,.85]:
        await ev("q=>{actGo(G0,'hit');G0.act.t=q*G0.act.d;G0.act.d=1e9;G0.act.q=q}",q)
        await ev("q=>{const A=G0.act;Object.defineProperty(A,'t',{get:()=>q*1e9,set(){}})}",q); await W(330)
        await a.screenshot(path='t.png',clip={'x':95,'y':20,'width':190,'height':190}); fr.append(cv2.imread('t.png'))
      rows.append(np.hstack(fr))
    cv2.imwrite('S1.png',np.vstack([np.hstack(rows[i:i+2]) for i in range(0,16,2)])); await b.close()
asyncio.run(main())
