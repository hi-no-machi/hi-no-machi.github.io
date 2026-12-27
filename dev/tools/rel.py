import asyncio,sys,base64
from playwright.async_api import async_playwright
JS='''([ks,C,ty])=>{const N=8,cv=document.createElement('canvas'),r=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true}),R_=Math.ceil(ks.length/N);r.setSize(C*N,C*R_,false);r.setClearColor(0x41605c);r.setScissorTest(true);const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0x88907a,1.6));const d=new T.DirectionalLight(0xffffff,2.2);d.position.set(2,4,3);s.add(d);const cam=new T.PerspectiveCamera(26,1,.1,50);
ks.forEach((k,i)=>{const p=RL[k].p,m=heroMesh({...AVA0,...ty,head:'none',glass:'none',neck:'none',back:'none',[p]:'r_'+k});m.rotation.y=p==='back'?Math.PI-.5:.4;s.add(m);const y={head:.95,glass:.8,neck:.62,back:.6}[p],D={head:2.7,glass:1.9,neck:1.8,back:3.1}[p];cam.position.set(0,y+.3,D);cam.lookAt(0,y,0);const x=i%N,Y=R_-1-(i/N|0);r.setViewport(x*C,Y*C,C,C);r.setScissor(x*C,Y*C,C,C);r.render(s,cam);s.remove(m)});return cv.toDataURL('image/png')}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); c=await b.new_context(viewport={'width':390,'height':780}); await c.add_init_script('window.__notitle=1'); await c.route('**/fonts.g*/**',lambda r:r.abort()); x=await c.new_page(); x.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    await x.goto('http://localhost:8124/index.html'); await x.wait_for_function('typeof musicTick==="function"',timeout=40000); ks=await x.evaluate('Object.keys(RL)')
    for i in ([] if len(sys.argv)>1 else range(0,len(ks),32)):
      q=ks[i:i+32]; print(q); d=await x.evaluate(JS,[q,230,{}]); open(f'/tmp/rel{i//32}.png','wb').write(base64.b64decode(d.split(',')[1]))
    d=await x.evaluate(JS,[[k for k in ks if await x.evaluate('k=>RL[k].p',k) in('head','glass')],180,{'type':'animal','kind':'cat'}]); open('/tmp/relc.png','wb').write(base64.b64decode(d.split(',')[1]))
    await b.close()
asyncio.run(main())
