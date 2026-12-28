from mock3 import *
import cv2,numpy as np
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=await b.new_context(viewport={'width':390,'height':780}); await c.add_init_script('window.__title=1;'+MOCK); await c.add_init_script(DB)
    await c.route('**/three.min.js',lambda r:r.fulfill(content_type='text/javascript',body=three)); await c.route('**/fonts.g*/**',lambda r:r.abort())
    a=await c.new_page(); errs=set(); a.on('pageerror',lambda e:errs.add(str(e)[:200])); ev=a.evaluate; W=a.wait_for_timeout; S=lambda n:a.screenshot(path=n+'.png')
    await a.goto('http://localhost:8123/index.html'); await W(3500); await S('o0'); await a.click('[data-op=how]'); await W(300); await S('o6'); await a.click('[data-close]')
    await a.click('[data-op=go]')
    for i in range(1,6): await W(400); await ev("OP.hold=1"); await W(9000 if i in (2,3) else 5500); await S(f'o{i}'); print(i,await ev("[OP.beat,OP.l.toFixed(2),OP.k.toFixed(2)].join()")); await a.mouse.click(190,400)
    await W(1500); print('maker',await ev("[OP.on,MK.on,document.body.className,OP.sc===null].join()")); await a.fill('#mkname','ルカ'); await a.click('#mkok'); await W(700); await S('o7'); await a.click('#sheet [data-close]'); await W(1200); await S('o8'); print('step',await a.inner_text('#step'))
    await ev("()=>{D.plots[0]={k:'mugi',t:Date.now()};D.store.push('maru')}"); await W(1500); print(await a.inner_text('#step'),await ev("D.fs.join()+' '+D.amb"),await a.inner_text('#log'))
    await ev("()=>{D.done=1;D.rec.dive=1;D.home=null}"); await W(1200); print(await a.inner_text('#step')); await ev("toHill()"); await W(900); await S('o9'); await a.click('#conf'); await a.click('[data-conf=guide]'); await W(300); await a.click('[data-gv=dive]'); await W(200); print((await a.inner_text('#sheet'))[:60].replace('\n',' '))
    await ev("()=>{for(let i=0;i<60;i++)D.lights['o.x'+i]={t:1};save()}"); await a.reload(); await W(4000); await S('o10'); print('again',await a.inner_text('[data-op=go]')); await a.click('[data-op=tale]'); await W(600); await a.click('[data-op=skip]'); await W(300); await a.click('[data-op=go]'); await W(900); print('back',await ev("[OP.on,MK.on,$('sheet').hidden].join()"))
    await ev("()=>{begin(Core.start(['maru'],{}));act({a:'wait'})}"); await W(700); await a.reload(); await W(2500); print('dive',await a.inner_text('[data-op=go]')); await a.click('[data-op=go]'); await W(600); print(await ev("[OP.on,!!S].join()"))
    await a.set_viewport_size({'width':1100,'height':640}); await ev("()=>{S=null;opTitle()}"); await W(2500); await S('w0'); print(errs); await b.close()
asyncio.run(main())
for o,l in (('S1',[0,1,2,3]),('S2',[4,5,6,7]),('S3',[8,9,10])): cv2.imwrite(o+'.png',np.hstack([cv2.imread(f'o{x}.png') for x in l]))
