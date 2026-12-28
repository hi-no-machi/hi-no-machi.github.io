// ===== 試し：灯が引き立つ画面（にじむ光、色の調整、水たまりの映りこみ）=====
// ゲーム本体からは読みこんでいない。shoot.js が、見くらべる画像を撮るときだけ使う。セーブデータにはさわらない
const LOOK = { bloom: 0, grade: 0, refl: 0 };
(() => {
  const draw = R.render.bind(R), size = new T.Vector2(), ident = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(); quad.frustumCulled = false; qs.add(quad);
  const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const pass = (fs, un) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 u;' + fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false });
  const tx = () => ({ value: null }), v2 = () => ({ value: new T.Vector2() });
  // 明るいところだけを取り出す。暖かい色（灯）は少し早めに光らせる
  const pick = pass('uniform sampler2D a;uniform vec2 p;uniform float lo;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec3 c=texture2D(a,u+p*vec2(i<2?-1.:1.,i==0||i==2?-1.:1.)).rgb;float m=max(c.r,max(c.g,c.b)),w=clamp((c.r-c.b)*4.,0.,1.);s+=c*mix(.3*smoothstep(lo+.16,1.04,m),smoothstep(lo,1.02,m),w);}gl_FragColor=vec4(s*.25,1.);}', { a: tx(), p: v2(), lo: { value: .7 } });
  const blur = pass('uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+p*1.385).rgb+texture2D(a,u-p*1.385).rgb)*.3162;c+=(texture2D(a,u+p*3.231).rgb+texture2D(a,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { a: tx(), p: v2() });
  const mixM = pass(`uniform sampler2D a,b,c;uniform float bl,gr,nt;
  void main(){vec3 o=texture2D(a,u).rgb,n=texture2D(b,u).rgb,w=texture2D(c,u).rgb;
    if(gr>0.){float l=dot(o,vec3(.3,.59,.11)),near=clamp(max(w.r,max(w.g,w.b))*2.2+smoothstep(.45,.95,l)*.6,0.,1.),fire=clamp(.5+(w.r-w.b)*4.,0.,1.);
      vec3 cool=mix(vec3(l),o,.9)*vec3(.8,.9,1.08),warm=mix(vec3(l),o,1.14)*mix(vec3(.98,1.03,1.08),vec3(1.13,1.02,.86),fire),day=mix(vec3(l),o,1.05)*vec3(1.01,1.,.985);
      vec3 g=mix(day,mix(cool,warm,near),nt);g=clamp(g,0.,1.);g=mix(g,g*g*(3.-2.*g),.22);o=mix(o,g,gr);}
    vec3 k=clamp((n*.55+w*.95)*bl,0.,1.);o=1.-(1.-o)*(1.-k);gl_FragColor=vec4(o,1.);}`, { a: tx(), b: tx(), c: tx(), bl: { value: 0 }, gr: { value: 0 }, nt: { value: 1 } });
  let shot = null, t = [];
  const fit = () => { R.getDrawingBufferSize(size); if (shot && shot.image.width === size.x && shot.image.height === size.y) return; shot?.dispose(); t.forEach(x => x.dispose()); shot = new T.FramebufferTexture(size.x, size.y); shot.minFilter = shot.magFilter = T.LinearFilter; const mk = k => new T.WebGLRenderTarget(Math.ceil(size.x / k), Math.ceil(size.y / k), { depthBuffer: false }); t = [mk(4), mk(4), mk(12), mk(12)]; };
  const go = (m, to) => { quad.material = m; R.setRenderTarget(to); draw(qs, ident); };
  const soft = (from, a, b, n) => { for (let i = 0; i < n; i++) { blur.uniforms.a.value = (i ? b : from).texture; blur.uniforms.p.value.set((1 + i) / a.width, 0); go(blur, a); blur.uniforms.a.value = a.texture; blur.uniforms.p.value.set(0, (1 + i) / a.height); go(blur, b); } };

  // ----- 映りこみ：地面の高さに鏡を1枚だけ置き、水たまりと池の形にだけ見せる -----
  const mir = new T.PerspectiveCamera(), Y = .045, wet = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }), wm = { value: new T.Matrix4() }, waters = new T.Group();
  const waterM = (c, k) => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: wet.texture }, m: wm, t: { value: 0 }, c: { value: new T.Color(c) }, k: { value: k } },
    vertexShader: 'uniform mat4 m;varying vec4 q;varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=m*p;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform sampler2D a;uniform float t,k;uniform vec3 c;varying vec4 q;varying vec3 w;void main(){vec2 d=vec2(sin(w.z*9.+t*1.3+sin(w.x*3.)),sin(w.x*7.-t))*.0035;vec2 s=q.xy/q.w+d;vec3 r=(texture2D(a,s).rgb*2.+texture2D(a,s+vec2(0.,.006)).rgb+texture2D(a,s-vec2(0.,.006)).rgb)*.25;
      vec3 e=normalize(cameraPosition-w);float f=.62+.38*pow(1.-e.y,2.);gl_FragColor=vec4(mix(c,r*1.35,f),k);\n#include <colorspace_fragment>\n}` });
  // 角のはっきりした、平らな水たまり
  const pool = (x, z, rx, rz, s) => { const h = new T.Shape(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = .78 + .22 * Math.sin(s * 9 + i * 2.4); h[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * rx, Math.sin(a) * r * rz); } const g = new T.Mesh(new T.ShapeGeometry(h), waterM(0x18233c, .86)); g.rotation.x = -Math.PI / 2; g.position.set(x, .034, z); g.renderOrder = 1; waters.add(g); };
  LOOK.pools = l => { waters.clear(); l.forEach((p, i) => pool(...p, i + 1)); const g = new T.Mesh(new T.CircleGeometry(1, 10, Math.PI / 2), waterM(0x1d4f78, .8)); g.scale.set(2.6, 2, 1); g.rotation.x = -Math.PI / 2; g.position.set(-16, .056, 7); g.renderOrder = 1; waters.add(g); };
  const fr = new T.Frustum(), pv = new T.Matrix4(), seen = c => { c.updateMatrixWorld(); waters.updateMatrixWorld(); fr.setFromProjectionMatrix(pv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); return waters.children.some(g => fr.intersectsObject(g)); }; // 水が画面に入っていないときは、鏡を描かない
  const cp = new T.Vector4(), q = new T.Vector4(), pl = new T.Plane();
  function mirror(s, c) {
    R.getDrawingBufferSize(size); const w = Math.ceil(size.x / 2), h = Math.ceil(size.y / 2); if (wet.width !== w || wet.height !== h) wet.setSize(w, h);
    c.updateMatrixWorld(); const n = new T.Vector3(0, 1, 0), o = new T.Vector3(0, Y, 0), rot = new T.Matrix4().extractRotation(c.matrixWorld), cw = new T.Vector3().setFromMatrixPosition(c.matrixWorld);
    const v = o.clone().sub(cw).reflect(n).negate().add(o), look = new T.Vector3(0, 0, -1).applyMatrix4(rot).add(cw), g = o.clone().sub(look).reflect(n).negate().add(o);
    mir.position.copy(v); mir.up.set(0, 1, 0).applyMatrix4(rot).reflect(n); mir.lookAt(g); mir.updateMatrixWorld(); mir.projectionMatrix.copy(c.projectionMatrix);
    wm.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mir.projectionMatrix).multiply(mir.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(n, new T.Vector3(0, .075, 0)).applyMatrix4(mir.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = mir.projectionMatrix.elements; // 水面より下は写さない
    q.set((Math.sign(cp.x) + P[8]) / P[0], (Math.sign(cp.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); cp.multiplyScalar(2 / cp.dot(q)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1 - .003; P[14] = cp.w;
    waters.visible = false; R.setRenderTarget(wet); const au = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; draw(s, mir); R.shadowMap.autoUpdate = au; R.setRenderTarget(null); waters.visible = true;
  }

  R.render = (s, c) => {
    if (R.getRenderTarget() || s !== TS && s !== sc || !(LOOK.bloom || LOOK.grade || LOOK.refl)) { waters.removeFromParent(); return draw(s, c); }
    const town = s === TS, night = town ? !!SKY(HOUR()).night : true, au = R.shadowMap.autoUpdate, tags = [];
    s.traverse(o => { if (o.isSprite && !o.material.depthTest) { o.layers.set(1); tags.push(o); } }); // 名札は、にじませず最後にくっきり描く
    const wetOn = LOOK.refl && town && !HM.on; if (wetOn) { s.add(waters); waters.children.forEach(g => { g.material.uniforms.t.value = performance.now() / 1000; }); if (seen(c)) mirror(s, c); } else waters.removeFromParent();
    draw(s, c); R.shadowMap.autoUpdate = false;
    if (LOOK.bloom || LOOK.grade) {
      fit(); R.copyFramebufferToTexture(new T.Vector2(), shot); pick.uniforms.a.value = shot; pick.uniforms.p.value.set(1 / size.x, 1 / size.y); pick.uniforms.lo.value = night ? .72 : .93; go(pick, t[0]); soft(t[0], t[1], t[0], 2); blur.uniforms.p.value.set(0, 0); blur.uniforms.a.value = t[0].texture; go(blur, t[2]); soft(t[2], t[3], t[2], 3);
      Object.assign(mixM.uniforms.a, { value: shot }); mixM.uniforms.b.value = t[0].texture; mixM.uniforms.c.value = t[2].texture; mixM.uniforms.bl.value = LOOK.bloom * (night ? 1 : .2); mixM.uniforms.gr.value = LOOK.grade * (town ? 1 : .55); mixM.uniforms.nt.value = night ? 1 : 0; go(mixM, null);
    }
    const ac = R.autoClear, bg = s.background; R.autoClear = false; s.background = null; c.layers.set(1); draw(s, c); c.layers.set(0); s.background = bg; R.autoClear = ac; R.shadowMap.autoUpdate = au; tags.forEach(o => o.layers.set(0));
  };
})();
