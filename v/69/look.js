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
  // ----- 水の映りこみ：洞窟の「部屋のまん中の水たまり」と、街の池。水が画面に入っているときだけ、水の見えている四角の中だけを描く -----
  const mir = new T.PerspectiveCamera(), half = R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float'), wetT = new T.WebGLRenderTarget(4, 4, { type: half ? T.HalfFloatType : T.UnsignedByteType }), wm = { value: new T.Matrix4() }, wt = { value: 0 }, dry = poolI.material, up = new T.Vector3(0, 1, 0), v = new T.Vector3(), m4 = new T.Matrix4();
  const wetM = (pos, col, mix, un) => new T.ShaderMaterial({ uniforms: { a: { value: wetT.texture }, m: wm, t: wt, ...un },
    vertexShader: `uniform mat4 m;varying vec4 q;varying vec3 w,k;uniform vec3 c;void main(){vec4 p=${pos}*vec4(position,1.);w=p.xyz;q=m*p;k=${col};gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform sampler2D a;uniform float t;uniform vec2 g;varying vec4 q;varying vec3 w,k;void main(){vec2 d=vec2(sin(w.z*8.+t*1.2+sin(w.x*3.)),sin(w.x*6.-t))*.004;vec2 s=q.xy/q.w+d,e=vec2(0.,.006);vec3 r=(texture2D(a,s).rgb*2.+texture2D(a,s+e).rgb+texture2D(a,s-e).rgb)*.25;
      gl_FragColor=vec4(${mix},1.);\n#include <colorspace_fragment>\n}` });
  const wetCave = wetM('modelMatrix*instanceMatrix', 'instanceColor', 'k*vec3(.16,.2,.26)+r*1.25', {}), pondC = { value: new T.Color() }, pondG = { value: new T.Vector2() }, wetPond = wetM('modelMatrix', 'c', 'k*g.x+r*g.y', { c: pondC, g: pondG });
  // pts: 水面の角の点。画面に入っていなければ false
  const box = new T.Box2(), p2 = new T.Vector2();
  function mirror(s, c, y, cut, pts, hide) {
    c.updateMatrixWorld(); box.makeEmpty(); for (const [x, z] of pts) { v.set(x, y, z).project(c); if (v.z < 1) box.expandByPoint(p2.set(v.x, v.y)); }
    if (box.isEmpty() || box.min.x > 1 || box.max.x < -1 || box.min.y > 1 || box.max.y < -1) return false;
    const o = new T.Vector3(0, y, 0), rot = new T.Matrix4().extractRotation(c.matrixWorld), at = new T.Vector3().setFromMatrixPosition(c.matrixWorld), to = new T.Vector3(0, 0, -1).applyMatrix4(rot).add(at);
    mir.position.copy(o).sub(at).reflect(up).negate().add(o); mir.up.set(0, 1, 0).applyMatrix4(rot).reflect(up); mir.lookAt(o.clone().sub(to).reflect(up).negate().add(o)); mir.updateMatrixWorld(); mir.projectionMatrix.copy(c.projectionMatrix);
    // 水のある四角だけに、しぼりこむ
    box.makeEmpty(); for (const [x, z] of pts) { v.set(x, y, z).applyMatrix4(mir.matrixWorldInverse).applyMatrix4(mir.projectionMatrix); if (v.z < 1) box.expandByPoint(p2.set(v.x, v.y)); }
    const x0 = Math.max(-1.1, box.min.x - .04), x1 = Math.min(1.1, box.max.x + .04), y0 = Math.max(-1.1, box.min.y - .04), y1 = Math.min(1.1, box.max.y + .04), kx = 2 / (x1 - x0), ky = 2 / (y1 - y0);
    mir.projectionMatrix.premultiply(m4.set(kx, 0, 0, -(x0 + x1) / 2 * kx, 0, ky, 0, -(y0 + y1) / 2 * ky, 0, 0, 1, 0, 0, 0, 0, 1)); mir.projectionMatrixInverse.copy(mir.projectionMatrix).invert();
    R.getDrawingBufferSize(size); const w = Math.ceil(size.x / 2 / 64) * 64, h = Math.ceil(size.y / 2 / 64) * 64, W2 = Math.min(w, Math.ceil(size.x / 2 / kx)), H2 = Math.min(h, Math.ceil(size.y / 2 / ky)); if (wetT.width !== w || wetT.height !== h) wetT.setSize(w, h);
    wetT.viewport.set(0, 0, W2, H2); wetT.scissor.set(0, 0, W2, H2); wetT.scissorTest = true; const u = W2 / w / 2, n = H2 / h / 2;
    wm.value.set(u, 0, 0, u, 0, n, 0, n, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mir.projectionMatrix).multiply(mir.matrixWorldInverse);
    // 水面より下は写さない
    const pl = new T.Plane().setFromNormalAndCoplanarPoint(up, new T.Vector3(0, cut, 0)).applyMatrix4(mir.matrixWorldInverse), q = new T.Vector4(Math.sign(pl.normal.x), Math.sign(pl.normal.y), 1, 1).applyMatrix4(mir.projectionMatrixInverse), cp = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), P = mir.projectionMatrix.elements;
    cp.multiplyScalar(2 / cp.dot(q)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1; P[14] = cp.w;
    const au = R.shadowMap.autoUpdate; hide = hide.filter(x => x.visible); for (const x of hide) x.visible = false; R.shadowMap.autoUpdate = false; R.setRenderTarget(wetT);
    try { draw(s, mir); } finally { R.setRenderTarget(null); R.shadowMap.autoUpdate = au; for (const x of hide) x.visible = true; }
    wt.value = calm ? 0 : performance.now() / 1000; return true;
  }
  const pool = [], ring = Array.from({ length: 10 }, (_, i) => [-16 + Math.sin(i * .628) * 2.6, 7 + Math.cos(i * .628) * 2]);
  function water(s, c) {
    LOOK.wet = false; poolI.material = dry; if (LOOK.dry) return;
    if (s === sc) {
      if (!S || HOT() || [5, 14, 17].includes(ZN(S.depth))) return; // 溶岩や光る床は、今のまま
      pool.length = 0; c.updateMatrixWorld(); for (let i = 0; i < poolI.count; i++) { poolI.getMatrixAt(i, m4); v.setFromMatrixPosition(m4); const { x, z } = v; v.project(c); if (Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2) pool.push([x - .5, z - .5], [x + .5, z - .5], [x - .5, z + .5], [x + .5, z + .5]); }
      if (pool.length && mirror(s, c, -.2, .02, pool, [poolI, floorI, tuftI])) { poolI.material = wetCave; LOOK.wet = true; }
    } else if (!HM.on && OUT.pond?.parent && mirror(s, c, .05, .055, ring, [OUT.pond, tufts])) { const o = OUT.pond; o.dry = o.material; pondC.value.copy(o.dry.color); SKY(HOUR()).night ? pondG.value.set(.45, .75) : pondG.value.set(.62, .42); o.material = wetPond; LOOK.wet = true; }
  }
  const unwet = () => { const o = OUT.pond; if (o?.dry) { o.material = o.dry; o.dry = null; } }; // 街を作り直すときに困らないよう、毎回もとの材質へ戻す
  // 重いと感じたら切る。読みこみなどの一瞬の引っかかりは数えない
  function watch() {
    const now = performance.now(), d = now - LOOK.t; LOOK.t = now; if (d < 1) return; if (d > 250) LOOK.big++; else { LOOK.big = 0; LOOK.ms += (d - LOOK.ms) * .03; }
    if (LOOK.ms > 27 || LOOK.big > 3) { if (LOOK.wet) LOOK.dry = true; else LOOK.tired = true; LOOK.ms = slow = 16; LOOK.big = 0; lowAt = now; } // 画質を下げる前に、水の映りこみ、にじみの順に切って様子を見る
  }
  R.render = (s, c) => {
    if (c !== cam || s !== TS && s !== sc || BM.on || R.getRenderTarget() || !lookOn()) { if (s === sc) poolI.material = dry; return draw(s, c); } // 建てている間は、ブロックの色をそのまま見せる
    watch(); const { autoClear, shadowMap } = R, bg = s.background, au = shadowMap.autoUpdate;
    try {
      water(s, c); c.layers.disable(TAGS); draw(s, c); unwet(); shadowMap.autoUpdate = false; paint(s);
      R.autoClear = false; s.background = null; s.matrixWorldAutoUpdate = false; c.layers.set(TAGS); draw(s, c);
    } catch (e) { LOOK.ok = false; unwet(); poolI.material = dry; R.setRenderTarget(null); }
    s.background = bg; s.matrixWorldAutoUpdate = true; R.autoClear = autoClear; shadowMap.autoUpdate = au; c.layers.set(0); c.layers.enable(TAGS);
    if (!LOOK.ok) draw(s, c);
  };
})();
// 設定の「灯のにじみ」
const lookT = () => D.look === 'off' ? '切' : !LOOK.ok || LOOK.tired || low > 1 ? '自動で切' : '入';
{ const b = document.createElement('button'); b.id = 'look'; b.onclick = () => { if (D.look === 'off') { delete D.look; LOOK.tired = LOOK.dry = false; LOOK.ms = 16; LOOK.big = 0; } else D.look = 'off'; save(); }; $('tools').append(b); }
