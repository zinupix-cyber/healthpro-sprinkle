// ---------- effect 06: liquid (GPU water surface) ----------
// a height-field water simulation: the cursor leaves wakes, a press drops a splash,
// and the surface refracts a slow caustic backdrop with light catching every ripple.
const liquid = (() => {
  let ready = false, active = false, failed = false;
  let T, renderer, glc, cam, quad, simScene, viewScene, rtA, rtB;
  let dropMat, stepMat, viewMat, clearPending = false;
  let simW = 0, simH = 0, seen = 0, lastT = 0, themeMode = '', nextRain = 0;
  let lx = -1, ly = -1;
  const pending = [];

  const QUAD_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
  const DROP_FRAG = `
    uniform sampler2D uTex; uniform vec2 uCenter; uniform float uRadius, uStrength, uAspect; varying vec2 vUv;
    void main(){
      vec4 info = texture2D(uTex, vUv);
      vec2 d = (vUv - uCenter) * vec2(uAspect, 1.0);
      float drop = max(0.0, 1.0 - length(d) / uRadius);
      drop = 0.5 - cos(drop * 3.14159) * 0.5;
      info.r += drop * uStrength;
      gl_FragColor = info;
    }`;
  const STEP_FRAG = `
    uniform sampler2D uTex; uniform vec2 uDelta; uniform float uDamp, uKeep; varying vec2 vUv;
    float h(vec2 o){ return texture2D(uTex, vUv + o * uDelta).r; }
    void main(){
      vec4 info = texture2D(uTex, vUv);
      // 9-point isotropic Laplacian: rings spread as circles, not diamonds or squares
      float n4 = h(vec2(-1.0, 0.0)) + h(vec2(1.0, 0.0)) + h(vec2(0.0, -1.0)) + h(vec2(0.0, 1.0));
      float nd = h(vec2(-1.0, -1.0)) + h(vec2(1.0, -1.0)) + h(vec2(-1.0, 1.0)) + h(vec2(1.0, 1.0));
      float lap = (4.0 * n4 + nd - 20.0 * info.r) / 6.0;
      info.g += lap * 0.22;   // a gentle Courant number keeps the wave speed the same in every direction
      info.g *= uDamp;
      info.r += info.g;
      info.r *= uKeep;
      gl_FragColor = info;
    }`;
  const VIEW_FRAG = `
    uniform sampler2D uTex; uniform vec2 uDelta; uniform float uTime, uAspect, uRefract, uDark;
    uniform vec3 uDeep, uShallow, uSpec, uCaust;
    varying vec2 vUv;
    float h(vec2 uv){ return texture2D(uTex, uv).r; }
    // soft moving light web on the floor of the pool
    float caustic(vec2 p, float t){
      vec2 i = p; float c = 0.0;
      for (int n = 0; n < 4; n++) {
        float tt = t * (1.0 - 3.5 / float(n + 1));
        i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
        c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / 0.005), p.y / (cos(i.y + tt) / 0.005)));
      }
      c /= 4.0;
      c = 1.17 - pow(c, 1.4);
      return clamp(pow(abs(c), 8.0), 0.0, 1.0);
    }
    vec3 backdrop(vec2 uv){
      float g = smoothstep(-0.1, 1.1, uv.y);
      vec3 base = mix(uDeep, uShallow, g);
      vec2 p = mod(vec2(uv.x * uAspect, uv.y) * 6.28318 * 0.9, 6.28318) - 250.0;
      float c = caustic(p, uTime * 0.35);
      float glow = smoothstep(1.1, 0.0, length((uv - vec2(0.68, 0.42)) * vec2(uAspect, 1.0)));
      // dark water glows; pale water takes the tint like light through glass
      return uDark > 0.5 ? base + uCaust * (c * 0.2 + glow * 0.06) : mix(base, uCaust, c * 0.38 + glow * 0.06);
    }
    void main(){
      float hc = h(vUv);
      float hl = h(vUv - vec2(uDelta.x, 0.0)), hr = h(vUv + vec2(uDelta.x, 0.0));
      float hd = h(vUv - vec2(0.0, uDelta.y)), hu = h(vUv + vec2(0.0, uDelta.y));
      vec3 n = normalize(vec3((hl - hr) * 9.0, (hd - hu) * 9.0, 1.0));
      // calm water is invisible: only moving water catches light, like the other objects
      float slope = length(n.xy);
      float mask = smoothstep(0.01, 0.14, slope);
      float lap = hl + hr + hd + hu - 4.0 * hc;
      float foc = clamp(-lap * 26.0, 0.0, 1.0);
      float shade = dot(n.xy, normalize(vec2(-0.55, 0.6))) * 2.2;
      vec3 L = normalize(vec3(-0.45, 0.6, 0.75));
      vec3 Hh = normalize(L + vec3(0.0, 0.0, 1.0));
      float spec = pow(max(dot(n, Hh), 0.0), 160.0) * 1.6;
      float fres = pow(1.0 - n.z, 2.0) * 0.7;
      vec2 uv = vUv + n.xy * 0.045 * uRefract;
      vec2 cp = mod(vec2(uv.x * uAspect, uv.y) * 6.28318 * 0.9, 6.28318) - 250.0;
      float c = caustic(cp, uTime * 0.35) * mask;   // pool light only inside the ripples
      if (uDark > 0.5) {
        float b = clamp((max(shade, 0.0) * 0.55 + spec + fres + foc * 0.4 + c * 0.2) * mask, 0.0, 0.9);
        vec3 col = mix(uCaust, uSpec, clamp(spec + max(shade, 0.0) * 0.6, 0.0, 1.0));
        gl_FragColor = vec4(col * b, b);
      } else {
        float dk = clamp((max(-shade, 0.0) * 0.55 + fres * 0.5 + foc * 0.25 + c * 0.15) * mask, 0.0, 0.8);
        float hi = clamp(spec + max(shade, 0.0) * 0.5, 0.0, 1.0);
        vec3 col = mix(uCaust, vec3(1.0), hi / (dk + hi + 1e-4));
        float a = clamp(dk + hi * 0.8, 0.0, 0.95);
        gl_FragColor = vec4(col * a, a);
      }
    }`;

  const THEMES = {
    dark:  { deep: '#000000', shallow: '#000000', spec: '#eaf7ff', caust: '#3fa9d0' },
    light: { deep: '#000000', shallow: '#000000', spec: '#ffffff', caust: '#1f5f7a' }
  };

  function makeRT() {
    return new T.WebGLRenderTarget(simW, simH, {
      type: T.HalfFloatType, format: T.RGBAFormat,
      minFilter: T.LinearFilter, magFilter: T.LinearFilter,
      wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping,
      depthBuffer: false, stencilBuffer: false
    });
  }

  function init() {
    T = window.THREE;
    glc = document.createElement('canvas');
    glc.setAttribute('aria-hidden', 'true');
    glc.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:none;z-index:1;pointer-events:none;';
    cvs.parentNode.insertBefore(glc, cvs);
    renderer = new T.WebGLRenderer({ canvas: glc, antialias: false, alpha: true });
    renderer.setPixelRatio(glDPR());
    renderer.autoClear = false;
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geo = new T.PlaneGeometry(2, 2);
    dropMat = new T.ShaderMaterial({
      uniforms: { uTex: { value: null }, uCenter: { value: new T.Vector2() }, uRadius: { value: 0.03 }, uStrength: { value: 0.5 }, uAspect: { value: 1 } },
      vertexShader: QUAD_VERT, fragmentShader: DROP_FRAG
    });
    stepMat = new T.ShaderMaterial({
      uniforms: { uTex: { value: null }, uDelta: { value: new T.Vector2() }, uDamp: { value: 0.993 }, uKeep: { value: 0.9995 } },
      vertexShader: QUAD_VERT, fragmentShader: STEP_FRAG
    });
    viewMat = new T.ShaderMaterial({
      uniforms: {
        uTex: { value: null }, uDelta: { value: new T.Vector2() }, uTime: { value: 0 }, uAspect: { value: 1 },
        uRefract: { value: 1 }, uDark: { value: 1 },
        uDeep: { value: new T.Color() }, uShallow: { value: new T.Color() }, uSpec: { value: new T.Color() }, uCaust: { value: new T.Color() }
      },
      vertexShader: QUAD_VERT, fragmentShader: VIEW_FRAG
    });
    quad = new T.Mesh(geo, stepMat);
    simScene = new T.Scene(); simScene.add(quad);
    viewScene = new T.Scene(); viewScene.add(new T.Mesh(geo, viewMat));
    ready = true;
    resize();
  }

  function pass(mat) {
    mat.uniforms.uTex.value = rtA.texture;
    quad.material = mat;
    renderer.setRenderTarget(rtB);
    renderer.render(simScene, cam);
    const t = rtA; rtA = rtB; rtB = t;
  }
  function clearSurface() {
    [rtA, rtB].forEach(rt => { renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); });
    renderer.setRenderTarget(null);
  }

  function resize() {
    if (!ready) return;
    renderer.setSize(W, H, false);
    const sw = Math.max(64, Math.round(Math.min(W, 1600) / 3)), sh = Math.max(64, Math.round(sw * H / W));
    if (sw === simW && sh === simH) return;
    simW = sw; simH = sh;
    if (rtA) { rtA.dispose(); rtB.dispose(); }
    rtA = makeRT(); rtB = makeRT();
    clearSurface();
    stepMat.uniforms.uDelta.value.set(1 / simW, 1 / simH);
    viewMat.uniforms.uDelta.value.set(1 / simW, 1 / simH);
    dropMat.uniforms.uAspect.value = W / H;
    viewMat.uniforms.uAspect.value = W / H;
  }

  // queue a drop in screen pixels; applied on the next frame
  const CALM = 0.8; // a touch softer than a hard splash
  function drop(x, y, radiusPx, strength) {
    pending.push(x / W, 1 - y / H, radiusPx / H, strength * CALM);
  }

  function refill() {
    active = true;
    loadThree().then(() => {
      if (!ready) init();
      if (!active) return;
      glc.style.display = 'block';
      const now = performance.now();
      lastT = now; seen = ptr.presses || 0; themeMode = ''; nextRain = now + 300;
      lx = ly = -1;
      // open with a few rings so the surface reads as water right away
      drop(W * 0.62, H * 0.5, 60, -0.7);
      drop(W * 0.78, H * 0.32, 34, -0.45);
    }).catch(() => { failed = true; console.warn('three.js failed to load'); });
  }
  function hide() { active = false; if (glc) glc.style.display = 'none'; }
  function calm() { if (ready) clearPending = true; }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!ready || !active) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    const tm = themeBtn.dataset.mode || 'dark';
    if (tm !== themeMode) {
      themeMode = tm;
      const th = THEMES[tm] || THEMES.dark, u = viewMat.uniforms;
      u.uDeep.value.set(th.deep); u.uShallow.value.set(th.shallow); u.uSpec.value.set(th.spec); u.uCaust.value.set(th.caust);
      u.uDark.value = tm === 'dark' ? 1 : 0;
    }
    if (clearPending) { clearSurface(); clearPending = false; pending.length = 0; }

    // wake behind the cursor, sampled along the path so fast strokes stay continuous
    if (ptr.inside) {
      if (lx >= 0) {
        const dx = ptr.x - lx, dy = ptr.y - ly, d = Math.hypot(dx, dy);
        if (d > 1) {
          const steps = Math.min(8, Math.ceil(d / 14));
          const s = Math.min(0.9, d * 0.012) * (ptr.down ? 1.6 : 1);
          const rad = (ptr.down ? 26 : 16) * liquidScale;
          for (let k = 1; k <= steps; k++) drop(lx + dx * k / steps, ly + dy * k / steps, rad, -s / steps * 2);
        }
      }
      lx = ptr.x; ly = ptr.y;
    } else { lx = ly = -1; }

    // a press drops a splash
    if ((ptr.presses || 0) !== seen) {
      seen = ptr.presses || 0;
      drop(ptr.x, ptr.y, 60 * liquidScale, -2.2);
      drop(ptr.x, ptr.y, 18 * liquidScale, 1.4);
    }
    // gentle rain
    if (now >= nextRain) { // the rain always falls; there is no on/off for it
      drop(Math.random() * W, Math.random() * H, 8 + Math.random() * 16, -(0.35 + Math.random() * 0.6));
      nextRain = now + 260 + Math.random() * 700;
    }

    while (pending.length) {
      const s = pending.splice(0, 4), u = dropMat.uniforms;
      u.uCenter.value.set(s[0], s[1]); u.uRadius.value = s[2]; u.uStrength.value = s[3];
      pass(dropMat);
    }
    // two steps per frame: rings travel at an unhurried pace and fade like real water
    stepMat.uniforms.uDamp.value = liquidDamp;
    pass(stepMat); pass(stepMat);

    renderer.setRenderTarget(null);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    viewMat.uniforms.uTex.value = rtA.texture;
    viewMat.uniforms.uTime.value = now / 1000;
    viewMat.uniforms.uRefract.value = liquidRefract;
    renderer.render(viewScene, cam);
  }

  return { refill, hide, calm, draw, resize, update() {}, step() {}, isDone: () => true };
})();
