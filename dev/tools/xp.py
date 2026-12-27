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
    import base64,os,shutil
    O='/tmp/灯の街_モンスター'; shutil.rmtree(O,ignore_errors=True); os.makedirs(O+'/画像'); os.makedirs(O+'/3Dデータ')
    await a.add_script_tag(content=open('../tools/gx.js').read())
    await ev("""()=>{window.XR=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});XR.setSize(1024,1024,false);XR.setClearColor(0,0);
      const s=window.XS=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0x9a8aa8,1.9));const l=new T.DirectionalLight(0xfff0d8,2.2);l.position.set(-2,4,3.5);s.add(l);window.XC=new T.PerspectiveCamera(26,1,.1,60);
      window.XM=k=>{const g=mobMesh({k});const kill=[];g.traverse(o=>{if(o.isSprite||o.isLight||o.isPoints)kill.push(o)});kill.forEach(o=>o.removeFromParent());g.updateMatrixWorld(true);return g}}""")
    ks=await ev("Object.keys(MOBS).map(k=>[k,MOBS[k].n])"); bad=[]
    for i,(k,n) in enumerate(ks):
      f=f'{i+1:02d}_{n}'
      d=await ev("""k=>{const g=XM(k);g.rotation.y=.42;XS.add(g);g.updateMatrixWorld(true);const cs=[];const v=new T.Vector3();g.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)cs.push(v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).clone())}});
        const bx=new T.Box3().setFromPoints(cs),c=bx.getCenter(new T.Vector3());const dir=new T.Vector3(0,.34,1).normalize();let D0=9;XC.position.copy(c).addScaledVector(dir,D0);XC.lookAt(c);XC.updateMatrixWorld(true);
        for(let r=0;r<4;r++){let x0=9,x1=-9,y0=9,y1=-9;for(const q of cs){v.copy(q).project(XC);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}const e=Math.max(x1-x0,y1-y0)/2,h=Math.tan(13*Math.PI/180)*D0;const rt=new T.Vector3(1,0,0).applyQuaternion(XC.quaternion),up=new T.Vector3(0,1,0).applyQuaternion(XC.quaternion);c.addScaledVector(rt,(x0+x1)/2*h).addScaledVector(up,(y0+y1)/2*h);D0*=e/.88;XC.position.copy(c).addScaledVector(dir,D0);XC.updateMatrixWorld(true)}
        XR.render(XS,XC);XS.remove(g);return XR.domElement.toDataURL('image/png')}""",k)
      open(f'{O}/画像/{f}.png','wb').write(base64.b64decode(d.split(',')[1]))
      try:
        d=await ev("""async k=>{const g=XM(k);g.name=MOBS[k].n;g.traverse(o=>{if(!o.isMesh)return;const m=o.material,op={color:m.color,transparent:m.transparent,opacity:m.opacity,side:m.side};o.material=m.isMeshBasicMaterial?new T.MeshBasicMaterial(op):new T.MeshStandardMaterial({...op,roughness:.9,metalness:0,emissive:m.emissive||0});if(!m.isMeshBasicMaterial&&m.flatShading&&!m.vertexColors){o.geometry=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();o.geometry.computeVertexNormals()}});
          const b=await new GX().parseAsync(g,{binary:true});const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)}""",k)
        open(f'{O}/3Dデータ/{f}.glb','wb').write(base64.b64decode(d))
      except Exception as x: bad.append((n,str(x)[:120]))
    print('done',len(os.listdir(O+'/画像')),len(os.listdir(O+'/3Dデータ')),bad); await b.close()
asyncio.run(main())
