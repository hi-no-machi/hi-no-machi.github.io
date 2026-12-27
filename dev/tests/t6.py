import asyncio
from playwright.async_api import async_playwright
H='http://localhost:8124/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]
    c=await b.new_context(viewport={'width':390,'height':780}); await c.add_init_script('window.__notitle=1'); await c.route('**/fonts.g*/**',lambda r:r.abort()); x=await c.new_page(); x.on('pageerror',lambda e:errs.append(str(e)[:200])); await x.goto(H); r=lambda:x.wait_for_function('typeof musicTick==="function"',timeout=40000); await r(); await x.evaluate("()=>{D.ava={...AVA0,name:'ためし'};D.eco=1;D.hello=1;D.fs=[0,1,2,3];D.sky=1;save();sheet('')}"); await x.reload(); await r(); await x.wait_for_timeout(1500)
    sh=lambda n:x.screenshot(path=f'/tmp/f{n}.png')
    await sh(1); await x.evaluate("()=>{me.position.set(0,0,-4.6);camT.copy(me.position)}"); await x.wait_for_timeout(1500); await sh(2); print('呼びかけ',await x.evaluate("logs.map(l=>l[0]).join('|')"))
    # 歩いて話しかける
    await x.evaluate("()=>{me.position.set(1.2,0,-6.2)}"); await x.wait_for_timeout(700); print('近く',await x.evaluate("$('go').textContent")); await x.click('#go'); await x.wait_for_timeout(500); await sh(3); await x.click('[data-guide]')
    # 案内に付いていく（ゲームの時計を進める）
    seen=await x.evaluate("""async()=>{const L=[];const o=say;let far=0;for(let i=0;i<2600&&GD.on===1;i++){const p=me.position;const dx=GD.x-p.x,dz=GD.z-p.z,d=Math.hypot(dx,dz);if(d>1.4){goal={x:GD.x,z:GD.z}}else goal=null;townFrame(1/30,i/30);const c=Math.abs(p.x-fcx(p.z));if(p.z<-9&&c>fhw(p.z)+.01)far++;for(const l of logs)if(!L.includes(l[0]))L.push(l[0]);if(i%60===0)await new Promise(r=>setTimeout(r))}for(let i=0;i<60;i++)townFrame(1/30,i/30);for(const l of logs)if(!L.includes(l[0]))L.push(l[0]);return JSON.stringify([L,GD.on,[me.position.x,me.position.z].map(v=>+v.toFixed(1)),'はみ出し',far])}"""); print(seen)
    await x.wait_for_timeout(800); await sh(4)
    # 道なりにあちこち歩いて、外へ出られないか
    print('壁',await x.evaluate("""()=>{let bad=0,mz=9,big=0;for(let k=0;k<60;k++){me.position.set(0,0,-7+(k%3));let a=Math.random()*6.28;for(let i=0;i<400;i++){if(i%25===0)a=Math.random()<.6?Math.PI+Math.random()*1.4-.7:Math.random()*6.28;const p=me.position,ox=p.x,oz=p.z;p.x+=Math.sin(a)*.25;p.z+=Math.cos(a)*.25;for(const[x,z,r]of solid){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz),m=r+.28;if(d<m&&d>.001){p.x=x+dx/d*m;p.z=z+dz/d*m}}townEdge(p);if(Math.hypot(p.x-ox,p.z-oz)>1.2)big++;mz=Math.min(mz,p.z);const ok=edgeOf(p.x,p.z)<=1.001||p.z<=FZ0&&Math.abs(p.x-fcx(p.z))<=fhw(p.z)+.05;if(!ok)bad++}}return JSON.stringify({bad,mz,big})}"""))
    for i,z in ((5,-13.5),(6,-19.5)): await x.evaluate("z=>{GD.on=0;me.position.set(fcx(z),0,z);me.ang=Math.PI;camT.copy(me.position)}",z); await x.evaluate("()=>{logs.length=0;$('log').replaceChildren()}"); await x.wait_for_timeout(1300); await sh(i)
    await x.evaluate("()=>{me.position.set(0,0,-23.9);camT.copy(me.position)}"); await x.wait_for_timeout(900); print('洞窟前',await x.evaluate("$('go').textContent"))
    await x.evaluate("()=>{D.sky=2;buildTown();me.position.set(.4,0,-22.4);camT.copy(me.position)}"); await x.wait_for_timeout(1300); await sh(7); await x.evaluate("()=>{me.position.set(0,0,-5);camT.copy(me.position)}"); await x.wait_for_timeout(1300); await sh(8)
    await x.evaluate("()=>{D.rec.dive=3;D.sky=1;buildTown();S=Core.start(['maru'],{});begin(S)}"); await x.wait_for_timeout(800); await x.evaluate("()=>{S.over={win:true,depth:1};settle(null)}"); await x.wait_for_timeout(1200); print('帰り',await x.evaluate("[me.position.x,me.position.z,folk.find(g=>g.who==='mina').mark.visible].join()")); print('描画',await x.evaluate("[R.info.render.calls,R.info.render.triangles].join()")); await x.evaluate("()=>{me.position.set(0,0,12);camT.copy(me.position)}"); await x.wait_for_timeout(900); print('南では',await x.evaluate("[R.info.render.calls,R.info.render.triangles].join()"))
    await x.evaluate("()=>{for(let i=0;i<6;i++)buildTown()}"); print('作り直し後',await x.evaluate("[R.info.memory.geometries,FR.trash.length].join()"))
    v='long-test'
    print('長い夜',await x.evaluate("()=>{me.position.set(0,0,-20);forestStep(0,0);try{nightStart({i:'x'+Date.now(),t:Date.now(),by:'t'})}catch(e){return 'ERR '+e.message}return [NG.on,me.position.z,GD.on,FR.k].join()}")); await x.wait_for_timeout(1500); await x.evaluate("()=>{me.position.set(0,0,-8);const p=me.position;p.z=-12;townEdge(p)}"); print('夜は森へ入れない',await x.evaluate("me.position.z"))
    print(errs); await b.close()
asyncio.run(main())
