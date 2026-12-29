// ===== 灯が引き立つ画面：にじむ光（ブルーム）と、色の調整 =====
// 描き終えた画面を写しとって、その上に重ねる。使えない端末や重い端末では自動で切れて、もとの画面のままになる
const LOOK = { ok: true, tired: false, checked: false, t: 0, ms: 16, big: 0, wet: false, dry: false };
const TAGS = 1; // 名札と吹き出しの層（town.js の sign と net.js の bubble が 1 を入れる）。にじませず、最後にくっきり描く
const lookOn = () => LOOK.ok && !LOOK.tired && low < 2 && D.look !== 'off';
cam.layers.enable(TAGS);
(() => {
  const draw = R.render.bind(R), size = new T.Vector2(), zero = new T.Vector2(), flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(); quad.frustumCulled = false; qs.add(quad);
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
  let shot = null, rt = [];
  const fit = () => {
    R.getDrawingBufferSize(size); if (shot && shot.image.width === size.x && shot.image.height === size.y) return;
    shot?.dispose(); rt.forEach(x => x.dispose()); shot = new T.FramebufferTexture(size.x, size.y); shot.minFilter = shot.magFilter = T.LinearFilter;
    const mk = k => new T.WebGLRenderTarget(Math.ceil(size.x / k), Math.ceil(size.y / k), { depthBuffer: false }); rt = [mk(4), mk(4), mk(12), mk(12)];
  };
  const go = (m, to) => { quad.material = m; R.setRenderTarget(to); draw(qs, flat); };
  const smear = (from, to, x, y) => { blur.uniforms.a.value = from.texture; blur.uniforms.p.value.set(x / to.width, y / to.height); go(blur, to); };
  const soft = (a, b, n) => { for (let i = 1; i <= n; i++) { smear(a, b, i, 0); smear(b, a, 0, i); } };
  const lit = () => { const gl = R.getContext(), q = new Uint8Array(4); let n = 0; for (let i = 1; i < 8; i++) { gl.readPixels(size.x * i / 8 | 0, size.y * (i % 3 + 1) / 4 | 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q); n += q[0] + q[1] + q[2]; } return n; };
  function paint(s) {
    const town = s === TS, h = HOUR(), bg = s.background, night = town ? !!SKY(h).night : bg.r + bg.g + bg.b < .15 /* 浅い階は明るいので、昼と同じ控えめに */, m = mixM.uniforms; fit(); const was = LOOK.checked ? 0 : lit();
    R.copyFramebufferToTexture(zero, shot); pick.uniforms.a.value = shot; pick.uniforms.p.value.set(1 / size.x, 1 / size.y); pick.uniforms.lo.value = night ? .72 : .93;
    go(pick, rt[0]); soft(rt[0], rt[1], 2); smear(rt[0], rt[2], .5, .5); soft(rt[2], rt[3], 3);
    m.a.value = shot; m.b.value = rt[0].texture; m.c.value = rt[2].texture; m.bl.value = !night ? .2 : town ? 1 : .55; m.gr.value = town ? 1 : .35; /* 洞窟は、階ごとの色を残す */ m.nt.value = night ? 1 : 0; go(mixM, null);
    if (!LOOK.checked) { LOOK.checked = true; if (was > 60 && lit() < was * .4) LOOK.ok = false; } // うまく写せない端末では、真っ暗になる前にやめる
  }
  // ----- 洞窟の水：部屋のまん中の水たまりに、まわりを映す。水が画面に入っているときだけ描く -----
  const mir = new T.PerspectiveCamera(), half = R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float'), wetT = new T.WebGLRenderTarget(4, 4, { type: half ? T.HalfFloatType : T.UnsignedByteType }), wm = { value: new T.Matrix4() }, dry = poolI.material, up = new T.Vector3(0, 1, 0), v = new T.Vector3(), m4 = new T.Matrix4(), WY = -.2; // WY: 水面の高さ
  const wet = new T.ShaderMaterial({ uniforms: { a: { value: wetT.texture }, m: wm, t: { value: 0 } },
    vertexShader: 'uniform mat4 m;varying vec4 q;varying vec3 w,k;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=p.xyz;q=m*p;k=instanceColor;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform sampler2D a;uniform float t;varying vec4 q;varying vec3 w,k;void main(){vec2 d=vec2(sin(w.z*8.+t*1.2+sin(w.x*3.)),sin(w.x*6.-t))*.003;vec2 s=q.xy/q.w+d;vec3 r=(texture2D(a,s).rgb*2.+texture2D(a,s+vec2(0.,.005)).rgb+texture2D(a,s-vec2(0.,.005)).rgb)*.25;
      gl_FragColor=vec4(k*vec3(.16,.2,.26)+r*1.25,1.);\n#include <colorspace_fragment>\n}` });
  const wetSeen = c => { if (HOT() || [5, 14, 17].includes(ZN(S.depth))) return false; for (let i = 0; i < poolI.count; i++) { poolI.getMatrixAt(i, m4); v.setFromMatrixPosition(m4).project(c); if (Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.15) return true; } return false; }; // 溶岩や光る床は、今のまま
  function mirror(c) {
    c.updateMatrixWorld(); R.getDrawingBufferSize(size); const w = size.x >> 1, h = size.y >> 1; if (wetT.width !== w || wetT.height !== h) wetT.setSize(w, h);
    const o = new T.Vector3(0, WY, 0), rot = new T.Matrix4().extractRotation(c.matrixWorld), at = new T.Vector3().setFromMatrixPosition(c.matrixWorld), to = new T.Vector3(0, 0, -1).applyMatrix4(rot).add(at);
    mir.position.copy(o).sub(at).reflect(up).negate().add(o); mir.up.set(0, 1, 0).applyMatrix4(rot).reflect(up); mir.lookAt(o.clone().sub(to).reflect(up).negate().add(o)); mir.updateMatrixWorld(); mir.projectionMatrix.copy(c.projectionMatrix);
    wm.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mir.projectionMatrix).multiply(mir.matrixWorldInverse);
    // 床より下は写さない
    const pl = new T.Plane().setFromNormalAndCoplanarPoint(up, new T.Vector3(0, .02, 0)).applyMatrix4(mir.matrixWorldInverse), cp = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), P = mir.projectionMatrix.elements, q = new T.Vector4((Math.sign(cp.x) + P[8]) / P[0], (Math.sign(cp.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]);
    cp.multiplyScalar(2 / cp.dot(q)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1; P[14] = cp.w;
    const hide = [poolI, floorI, tuftI], au = R.shadowMap.autoUpdate; for (const x of hide) x.visible = false; R.shadowMap.autoUpdate = false; R.setRenderTarget(wetT);
    try { draw(sc, mir); } finally { R.setRenderTarget(null); R.shadowMap.autoUpdate = au; for (const x of hide) x.visible = true; }
  }
  function water(c) { LOOK.wet = false; poolI.material = dry; if (!S || LOOK.dry || !wetSeen(c)) return; mirror(c); wet.uniforms.t.value = calm ? 0 : performance.now() / 1000; poolI.material = wet; LOOK.wet = true; }
  // 重いと感じたら切る。読みこみなどの一瞬の引っかかりは数えない
  function watch() {
    const now = performance.now(), d = now - LOOK.t; LOOK.t = now; if (d < 1) return; if (d > 250) LOOK.big++; else { LOOK.big = 0; LOOK.ms += (d - LOOK.ms) * .03; }
    if (LOOK.ms > 27 || LOOK.big > 3) { if (LOOK.wet) LOOK.dry = true; else LOOK.tired = true; LOOK.ms = slow = 16; LOOK.big = 0; lowAt = now; } // 画質を下げる前に、水の映りこみ、にじみの順に切って様子を見る
  }
  R.render = (s, c) => {
    if (c !== cam || s !== TS && s !== sc || BM.on || R.getRenderTarget() || !lookOn()) { if (s === sc) poolI.material = dry; return draw(s, c); } // 建てている間は、ブロックの色をそのまま見せる
    watch(); const { autoClear, shadowMap } = R, bg = s.background, au = shadowMap.autoUpdate;
    try {
      if (s === sc) water(c); else LOOK.wet = false; c.layers.disable(TAGS); draw(s, c); shadowMap.autoUpdate = false; paint(s);
      R.autoClear = false; s.background = null; s.matrixWorldAutoUpdate = false; c.layers.set(TAGS); draw(s, c);
    } catch (e) { LOOK.ok = false; poolI.material = dry; R.setRenderTarget(null); }
    s.background = bg; s.matrixWorldAutoUpdate = true; R.autoClear = autoClear; shadowMap.autoUpdate = au; c.layers.set(0); c.layers.enable(TAGS);
    if (!LOOK.ok) draw(s, c);
  };
})();
// 設定の「灯のにじみ」
const lookT = () => D.look === 'off' ? '切' : !LOOK.ok || LOOK.tired || low > 1 ? '自動で切' : '入';
{ const b = document.createElement('button'); b.id = 'look'; b.onclick = () => { if (D.look === 'off') { delete D.look; LOOK.tired = LOOK.dry = false; LOOK.ms = 16; LOOK.big = 0; } else D.look = 'off'; save(); }; $('tools').append(b); }
