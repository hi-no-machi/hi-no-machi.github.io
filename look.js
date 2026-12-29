// ===== 灯が引き立つ画面：にじむ光（ブルーム）と、色の調整 =====
// 描き終えた画面を写しとって、その上に重ねる。使えない端末や重い端末では自動で切れて、もとの画面のままになる
const LOOK = { ok: true, tired: false, checked: false, t: 0, ms: 16, big: 0 };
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
  // 重いと感じたら切る。読みこみなどの一瞬の引っかかりは数えない
  function watch() {
    const now = performance.now(), d = now - LOOK.t; LOOK.t = now; if (d < 1) return; if (d > 250) LOOK.big++; else { LOOK.big = 0; LOOK.ms += (d - LOOK.ms) * .03; }
    if (LOOK.ms > 27 || LOOK.big > 3) { LOOK.tired = true; slow = 16; lowAt = now; } // 画質を下げる前に、まずこれを切って様子を見る
  }
  R.render = (s, c) => {
    if (c !== cam || s !== TS && s !== sc || BM.on || R.getRenderTarget() || !lookOn()) return draw(s, c); // 建てている間は、ブロックの色をそのまま見せる
    watch(); const { autoClear, shadowMap } = R, bg = s.background, au = shadowMap.autoUpdate;
    try {
      c.layers.disable(TAGS); draw(s, c); shadowMap.autoUpdate = false; paint(s);
      R.autoClear = false; s.background = null; s.matrixWorldAutoUpdate = false; c.layers.set(TAGS); draw(s, c);
    } catch (e) { LOOK.ok = false; R.setRenderTarget(null); }
    s.background = bg; s.matrixWorldAutoUpdate = true; R.autoClear = autoClear; shadowMap.autoUpdate = au; c.layers.set(0); c.layers.enable(TAGS);
    if (!LOOK.ok) draw(s, c);
  };
})();
// 設定の「灯のにじみ」
const lookT = () => D.look === 'off' ? '切' : !LOOK.ok || LOOK.tired || low > 1 ? '自動で切' : '入';
{ const b = document.createElement('button'); b.id = 'look'; b.onclick = () => { if (D.look === 'off') { delete D.look; LOOK.tired = false; LOOK.ms = 16; LOOK.big = 0; } else D.look = 'off'; save(); }; $('tools').append(b); }
