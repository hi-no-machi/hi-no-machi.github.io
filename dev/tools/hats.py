import asyncio,sys,base64
from playwright.async_api import async_playwright
O=sys.argv[1]; HS=sys.argv[2].split(',') if len(sys.argv)>2 else None; Z=float(sys.argv[3]) if len(sys.argv)>3 else 1
JS='''([hs,Z])=>{const C=Math.round(112*Z),cols=[...HAIRS.map(h=>({type:'human',hair:h[0],hairc:0})),...Object.keys(FUR).map(k=>({type:'animal',kind:k}))],rows=hs||[...HEAD.map(h=>h[0]),'hood','flame','crown'].filter((x,i,a)=>a.indexOf(x)===i);
const cv=document.createElement('canvas');const r=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setSize(C*cols.length,C*rows.length,false);r.setClearColor(0xbfe0da);r.setScissorTest(true);
const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0x88907a,1.6));const d=new T.DirectionalLight(0xffffff,2.2);d.position.set(2,4,3);s.add(d);const cam=new T.PerspectiveCamera(26,1,.1,50);
rows.forEach((h,y)=>cols.forEach((c,x)=>{const m=heroMesh({...AVA0,...c,head:h,back:'none'});m.rotation.y=.45;s.add(m);cam.position.set(0,1.35,2.5);cam.lookAt(0,.95,0);r.setViewport(x*C,(rows.length-1-y)*C,C,C);r.setScissor(x*C,(rows.length-1-y)*C,C,C);r.render(s,cam);s.remove(m)}));return [cv.toDataURL('image/png'),rows.join(),cols.map(c=>c.hair||c.kind).join()]}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); c=await b.new_context(viewport={'width':390,'height':780}); await c.add_init_script('window.__notitle=1'); await c.route('**/fonts.g*/**',lambda r:r.abort()); x=await c.new_page(); x.on('pageerror',lambda e:print('ERR',str(e)[:200]))
    await x.goto('http://localhost:8124/index.html'); await x.wait_for_function('typeof musicTick==="function"',timeout=40000); await x.evaluate('FR=1') if False else None
    d,a,k=await x.evaluate(JS,[HS,Z]); open(O,'wb').write(base64.b64decode(d.split(',')[1])); print(a); print(k); await b.close()
asyncio.run(main())
