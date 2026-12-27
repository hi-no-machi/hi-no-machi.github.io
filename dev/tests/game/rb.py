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
    for h in ['npc-ship','npc-castle','npc-tree','npc-shroom']:
      await ev("h=>{sheet('');toHill(h);sheet('')}",h); await W(400)
      print(h,await ev("""h=>{const [X,Z]=lotAt(rankOf(h)),st=.25,sx=X+4,sz=Z+9.2,q=[[sx,sz,0]],seen=new Map([['0,0,0',1]]);const hs={};let n=0;while(q.length&&n<60000){const [x,z,y]=q.shift();n++;if(x>X&&x<X+8&&z>Z&&z<Z+8){const c=[Math.floor((x-X)/HB),Math.round(y/HB),Math.floor((z-Z)/HB)].join();hs[Math.round(y/HB)]=hs[Math.round(y/HB)]||new Set();hs[Math.round(y/HB)].add(c)}for(const [a,b] of [[st,0],[-st,0],[0,st],[0,-st]]){const nx=x+a,nz=z+b;if(nx<X-1||nx>X+9||nz<Z-1||nz>Z+10)continue;const g=groundAt(nx,nz,y);if(g==null||g<-.1)continue;const k=[Math.round((nx-sx)/st),Math.round((nz-sz)/st),Math.round(g*4)].join();if(!seen.has(k)){seen.set(k,1);q.push([nx,nz,g])}}}return Object.entries(hs).map(([k,v])=>k+'段:'+v.size).join(' ')}""",h))
    await b.close()
asyncio.run(main())
