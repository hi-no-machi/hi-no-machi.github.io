# 左上の知らせ：続けて拾ったときのまとまり方、危ない知らせが残ること、消えるまでの時間。 python3 ../tests/game/log.py [ポート] [画像の名前の頭]
import sys
from mock3 import *
PORT=sys.argv[1] if len(sys.argv)>1 else '8123'; PRE=sys.argv[2] if len(sys.argv)>2 else 'log'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=2,has_touch=True,is_mobile=True); await c.add_init_script(MOCK+';'+DB)
    g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:300])); await g.route('**/three.min.js',lambda r:r.fulfill(body=three,content_type='text/javascript')); await g.route('**/fonts.g*/**',lambda r:r.abort())
    await g.goto(f'http://localhost:{PORT}/index.html'); await g.wait_for_timeout(1500); await g.fill('#mkname','ためし'); await g.click('#mkok'); await g.wait_for_timeout(300); await g.click('[data-close]')
    ev=g.evaluate; W=g.wait_for_timeout; L=lambda n:g.evaluate("[...document.querySelectorAll('#log p')].map(p=>p.textContent+(p.className?' <'+p.className+'>':''))"); bad=[]
    def ck(n,ok): print('OK ' if ok else 'NG ',n); ok or bad.append(n)
    # 街：落とし物を続けて4つ拾う
    await ev("()=>{D.tip={all:1};D.sky=1;D.rank=4;buildTown();sheet('');tipOff()}"); await W(8500)
    n=await ev("OUT.drops.filter(Boolean).length")
    for i in range(4): await ev("()=>{const d=OUT.drops.find(Boolean);me.position.set(d.x,0,d.z)}"); await W(700)
    t=await L(0); print('街',n,t); await g.screenshot(path=PRE+'_town.png'); ck('街：拾った知らせは1行',sum('拾った' in x for x in t)==1)
    await W(7500); ck('街：しばらくで消える',not await L(0))
    # 洞窟：道に物を並べて歩く
    await ev("""async()=>{begin(Core.start(['sword','ishield'],{one:1}));S.p.hp=S.p.mhp=200;logs.length=0;const f=F();f.mobs=[];f.items=[];f.seen.fill(1);if(f.trap)f.trap=[];if(f.traps)f.traps=[];
      let best=null;for(let y=0;y<f.t.length/34;y++)for(let x=0;x<34;x++){let n=0;while(Core.walk(f,x+n,y)&&f.t[y*34+x+n]===1&&n<9)n++;if(!best||n>best[2])best=[x,y,n]}
      const [x,y,n]=best;S.p.x=x;S.p.y=y;window.__n=n;['wood','stone','wood','yakuso','amb','kinoko','stone','maru'].slice(0,n-1).forEach((k,i)=>f.items.push({x:x+1+i,y,it:{id:9900+i,k,...(MATS[k]?{n:2}:{})}}));loadFloor()}""")
    await W(500); k=await ev("DIRS.findIndex(([a,b])=>a===1&&b===0)"); m=await ev("__n-1"); 
    for i in range(m): await ev(f"act({{a:'move',d:{k}}})")
    t=await L(0); print('洞窟',m,t,await ev("JSON.stringify(S.bag)+S.p.inv.map(i=>i.k)")); await W(300); await g.screenshot(path=PRE+'_cave.png'); ck('洞窟：拾った知らせは1行',sum('拾った' in x or '手に入れた' in x for x in t)==1)
    # 危ない知らせのあとに、続けて拾ったり、ふつうの知らせが出たりしても残る
    await ev("()=>{logs.length=0;play([{t:'log',m:'お腹がすいてきた',c:'bad'},{t:'log',m:'毒がまわった！',c:'bad'}])}"); await W(200)
    await ev("()=>{for(let i=0;i<9;i++){play([{t:'log',m:'石を拾った',c:'good',g:['石'+i%5,1]},{t:'log',m:'空ぶり…'+i}])}}"); await W(300); t=await L(0); print('危ない',t)
    await g.screenshot(path=PRE+'_bad.png'); ck('危ない知らせが残り、うすくならない',sum('<bad>' in x for x in t)==2)
    await W(12500); t=await L(0); print('止まって12秒',t); ck('洞窟：止まっている間は危ない知らせが残る',sum('<bad>' in x for x in t)==2); ck('拾った知らせは消える',not any('拾った' in x for x in t))
    for i in range(5): await ev("act({a:'wait'})")
    await W(1500); t=await L(0); print('5歩ぶん後',t); ck('動いたあとは消える',not t)
    await b.close(); print('NG: '+'、'.join(bad) if bad else 'すべてOK')
asyncio.run(main())
