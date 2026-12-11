// ---------- effect 12: diamond (a brilliant-cut gem of light, shedding shards, GPU) ----------
// a brilliant-cut diamond drawn with tens of thousands of glittering points turns slowly in deep space.
// each facet throws iridescent colour as it swings past the light, single points twinkle like cut
// edges catching a lamp, and from its trailing side fine shards come loose and drift away in a slow,
// dreamy stream. wheel or pinch (or the size slider) zooms; the cursor tilts the gem and loosens the
// points it passes over; a press bursts it into a cloud that gathers back into the stone.
let diamondZoom = 2.2, diamondShards = 2;
const diamond = (() => {
  let ready = false, active = false;
  let T, renderer, scene, camera, glc, mat, dustMat, uni, pts, dust;
  let lastT = 0, seen = 0, themeMode = '', builtFor = 0;
  let ang = 0, dYaw = 0, vYaw = 0, dTilt = 0, lean = 0, tiltV = 0, burst = 0, glint = 0, mOn = 0, zoom = 0.4, zoomT = 2.2;
  const pinch = new Map(); let pinchD = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---- the cut: table, crown, girdle, pavilion, culet ----
  function cut() {
    const tris = [];
    const ring = (n, r, y, off) => Array.from({ length: n }, (_, i) => { const a = (i + off) / n * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
    const G = ring(16, 1.0, 0.0, 0), Tb = ring(8, 0.56, 0.36, 0), P = ring(8, 0.5, -0.5, 0.5);
    const top = [0, 0.36, 0], culet = [0, -0.92, 0];
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8, g0 = G[2 * i], g1 = G[2 * i + 1], g2 = G[(2 * i + 2) % 16];
      tris.push([top, Tb[i], Tb[j]]);                                     // table
      tris.push([Tb[i], g0, g1], [Tb[i], g1, Tb[j]], [Tb[j], g1, g2]);   // crown
      const pp = P[(i + 7) % 8];
      tris.push([g0, g1, P[i]], [g1, g2, P[i]], [g0, P[i], pp]);         // pavilion mains and halves
      tris.push([P[i], P[j], culet]);
    }
    const C = [0, -0.2, 0];
    return tris.map(t => {
      const [a, b, c] = t.map(v => [v[0], v[1] + 0.25, v[2]]);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const area = Math.hypot(...n) / 2; n = n.map(x => x / (area * 2));
      const m = [(a[0] + b[0] + c[0]) / 3 - C[0], (a[1] + b[1] + c[1]) / 3 - 0.25 - C[1], (a[2] + b[2] + c[2]) / 3 - C[2]];
      if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) n = n.map(x => -x);
      return { a, b, c, n, area };
    });
  }

  const COMMON = `
    precision highp float;
    uniform float uTime, uAng, uTilt, uLean, uScale, uPR, uSize, uFocus, uAp, uBurst, uLight, uGlint, uShards;
    uniform vec3 uMouse; uniform float uMouseOn;
    mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
    mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
    mat3 rotZ(float a){ float c = cos(a), s = sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
    float h(float n){ return fract(sin(n * 91.345) * 47453.123); }
    vec3 iri(float t){ // a loop of pink → violet → blue → cyan → pale gold → pink
      t = fract(t) * 5.0;
      vec3 c0 = vec3(1.0, 0.32, 0.72), c1 = vec3(0.62, 0.38, 1.0), c2 = vec3(0.22, 0.52, 1.0), c3 = vec3(0.25, 0.95, 1.0), c4 = vec3(1.0, 0.85, 0.55);
      if (t < 1.0) return mix(c0, c1, t);
      if (t < 2.0) return mix(c1, c2, t - 1.0);
      if (t < 3.0) return mix(c2, c3, t - 2.0);
      if (t < 4.0) return mix(c3, c4, t - 3.0);
      return mix(c4, c0, t - 4.0);
    }`;
  const VERT = COMMON + `
    attribute vec3 aP;       // point on (or in) the stone
    attribute vec3 aN;       // facet normal
    attribute vec4 aR;       // random, kind (0 facet, 1 edge, 2 inside, 3 shard), phase, size
    varying vec3 vCol; varying float vA, vBlur, vSpark;
    void main(){
      float r = aR.x, kind = aR.y;
      mat3 M = rotZ(uLean) * rotX(uTilt);
      vec3 p, n;
      float alpha = 1.0, age = 0.0;
      if (kind > 2.5) {
        // a shard: it left the surface "age" ago, when the stone was turned less far, and drifts off
        float spd = 0.045 + 0.05 * h(r * 3.1);
        age = fract(uTime * spd + aR.z);
        float born = uAng - age / spd * 0.16;
        mat3 B = M * rotY(born);
        vec3 p0 = B * aP * uScale;
        n = B * aN;
        vec3 dir = normalize(vec3(-1.0, -0.35, 0.25) + (vec3(h(r * 1.7), h(r * 2.3), h(r * 4.9)) - 0.5) * 1.3 + n * 0.5);
        float travel = pow(age, 1.35) * (2.2 + 4.5 * h(r * 5.5)) * uScale;
        vec3 swirl = vec3(sin(age * 5.0 + r * 20.0), cos(age * 4.3 + r * 13.0), sin(age * 3.7 + r * 7.0)) * 0.45 * age * uScale;
        p = p0 + dir * travel + swirl;
        alpha = smoothstep(0.0, 0.05, age) * pow(1.0 - age, 1.2) * step(h(r * 8.8), uShards * 0.6);
      } else {
        mat3 R = M * rotY(uAng);
        p = R * aP * uScale; n = R * aN;
        // the cursor loosens the points it passes over
        vec3 dm = p - uMouse; float dd = dot(dm, dm);
        p += normalize(dm + 1e-4) * 0.55 * exp(-dd / (0.35 * uScale * uScale)) * uMouseOn * (0.4 + h(r * 6.1));
      }
      // a press: everything flies out and gathers back
      vec3 bd = normalize(vec3(h(r * 1.3), h(r * 2.9), h(r * 4.1)) - 0.5 + 1e-4);
      p += (bd * (0.6 + 2.4 * h(r * 6.6)) + n * 0.8) * uBurst * uScale;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float z = -mv.z;
      float blur = clamp(abs(z - uFocus) * uAp, 0.0, 9.0);
      if (kind > 2.5) blur += age * age * 2.2;   // shards soften into bokeh as they go
      vBlur = blur;
      // light: a lamp up and to the right; facets flash as they swing through its reflection
      vec3 V = normalize(-mv.xyz);
      vec3 nv = normalize((modelViewMatrix * vec4(n, 0.0)).xyz);
      vec3 L = normalize(vec3(0.5, 0.75, 0.6));
      float spec = pow(max(dot(reflect(-L, nv), V), 0.0), 28.0);
      float fres = pow(1.0 - abs(dot(nv, V)), 2.0);
      float tw = pow(0.5 + 0.5 * sin(uTime * (1.5 + 5.0 * h(r * 7.7)) + r * 60.0), 14.0) * step(0.72, h(r * 9.3));
      vSpark = clamp(spec * 1.6 + tw * 1.2 + uGlint * step(0.6, h(r * 3.3)) * 0.8, 0.0, 2.5);
      float hue = 0.8 + aP.y * 0.6 + dot(nv, V) * 0.35 + uTime * 0.02 + r * 0.22 + spec * 0.15;
      vCol = mix(iri(hue), vec3(1.0), clamp(vSpark * 0.45, 0.0, 0.8));
      float base = kind < 0.5 ? 0.9 : kind < 1.5 ? 1.3 : kind < 2.5 ? 0.45 : 1.15;
      vA = alpha * base * (0.55 + fres * 0.6) / (1.0 + blur * blur * 0.3);
      float sz = (0.7 + 0.6 * aR.w) * (kind < 1.5 && kind > 0.5 ? 1.1 : 1.0) * (1.0 + vSpark * 0.9) * (kind > 2.5 ? 1.0 + age * 1.5 : 1.0);
      gl_PointSize = uSize * sz * (1.0 + blur) * (8.0 / max(z, 0.3)) * uPR;
    }`;
  const FRAG = `
    precision highp float;
    uniform float uLight;
    varying vec3 vCol; varying float vA, vBlur, vSpark;
    void main(){
      vec2 q = gl_PointCoord - 0.5; float r = length(q);
      float core = smoothstep(0.5, 0.0, r);
      float ring = smoothstep(0.5, 0.42, r) * 0.7 + smoothstep(0.42, 0.0, r) * 0.3;   // out-of-focus points read as bokeh rings
      float k = mix(core, ring, clamp(vBlur / 5.0, 0.0, 1.0));
      // a bright point grows a little four-pointed star
      float star = vSpark > 0.6 ? (exp(-abs(q.x) * 40.0) + exp(-abs(q.y) * 40.0)) * smoothstep(0.5, 0.0, r) * (vSpark - 0.6) * 0.6 : 0.0;
      k += star;
      if (k <= 0.002) discard;
      float a = clamp(k * vA * (1.0 + vSpark), 0.0, 1.0);
      if (uLight > 0.5) { vec3 c = vCol * 0.55; gl_FragColor = vec4(c, a * 0.85 / (1.0 + vBlur * 0.5)); } // on paper, soft bokeh stays faint
      else gl_FragColor = vec4(vCol * a, a);
    }`;
  const DVERT = `
    precision highp float;
    attribute vec4 aD;
    uniform float uTime, uPR, uFocus, uAp, uSize;
    varying float vA, vBlur, vH;
    void main(){
      vec3 p = aD.xyz;
      p.x = mod(aD.x + 12.0 - uTime * 0.06 * (0.3 + aD.w), 24.0) - 12.0;   // the dust drifts the way the shards go
      p.y += sin(uTime * 0.07 + aD.w * 20.0) * 0.5;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float z = -mv.z;
      float blur = clamp(abs(z - uFocus) * uAp * 1.3, 0.0, 14.0);
      vBlur = blur; vH = aD.w;
      gl_PointSize = uSize * (0.8 + aD.w) * (1.0 + blur) * (8.0 / max(z, 0.3)) * uPR;
      vA = (0.2 + 0.8 * aD.w) / (1.0 + blur * blur * 0.22) * smoothstep(0.3, 2.0, z);
    }`;
  const DFRAG = `
    precision highp float;
    uniform float uLight;
    varying float vA, vBlur, vH;
    void main(){
      vec2 q = gl_PointCoord - 0.5; float r = length(q);
      float k = mix(smoothstep(0.5, 0.0, r), smoothstep(0.5, 0.4, r) * 0.6 + 0.25 * smoothstep(0.4, 0.0, r), clamp(vBlur / 6.0, 0.0, 1.0));
      if (k <= 0.002) discard;
      vec3 c = 0.6 + 0.4 * cos(6.28318 * (vH * 1.7 + vec3(0.0, 0.33, 0.62)));
      float a = k * vA * (uLight > 0.5 ? 0.14 : 0.7);
      gl_FragColor = uLight > 0.5 ? vec4(c * 0.5, a) : vec4(c * a, a);
    }`;

  function init() {
    T = window.THREE;
    glc = document.createElement('canvas');
    glc.setAttribute('aria-hidden', 'true');
    glc.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:none;z-index:1;pointer-events:none;';
    cvs.parentNode.insertBefore(glc, cvs);
    renderer = new T.WebGLRenderer({ canvas: glc, antialias: false, alpha: true, premultipliedAlpha: true });
    renderer.setClearColor(0x000000, 0);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(45, 1, 0.1, 100);
    uni = {
      uTime: { value: 0 }, uAng: { value: 0 }, uTilt: { value: 0.42 }, uLean: { value: 0 }, uScale: { value: 1 },
      uPR: { value: 1 }, uSize: { value: 1.45 }, uFocus: { value: 8 }, uAp: { value: 0.5 }, uBurst: { value: 0 },
      uLight: { value: 0 }, uGlint: { value: 0 }, uShards: { value: 2 },
      uMouse: { value: new T.Vector3(99, 99, 99) }, uMouseOn: { value: 0 }
    };
    mat = new T.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending });
    dustMat = new T.ShaderMaterial({
      uniforms: { uTime: uni.uTime, uPR: uni.uPR, uFocus: uni.uFocus, uAp: uni.uAp, uLight: uni.uLight, uSize: { value: 1.5 } },
      vertexShader: DVERT, fragmentShader: DFRAG, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending
    });
    ready = true;
    build();
  }

  function build() {
    if (pts) { scene.remove(pts); pts.geometry.dispose(); }
    if (dust) { scene.remove(dust); dust.geometry.dispose(); }
    const mobile = W < 700;
    const F = cut();
    const total = F.reduce((s, f) => s + f.area, 0);
    const cum = []; let acc = 0; F.forEach(f => { acc += f.area / total; cum.push(acc); });
    const pickF = () => { const x = Math.random(); let i = 0; while (i < cum.length - 1 && cum[i] < x) i++; return F[i]; };
    const onFace = f => { let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      return [0, 1, 2].map(k => f.a[k] + (f.b[k] - f.a[k]) * u + (f.c[k] - f.a[k]) * v); };
    // unique edges of the cut, for the bright lines that define it
    const E = new Map();
    F.forEach(f => [[f.a, f.b], [f.b, f.c], [f.c, f.a]].forEach(([a, b]) => {
      const key = [a, b].map(v => v.map(x => x.toFixed(3)).join(',')).sort().join('|');
      if (!E.has(key)) E.set(key, { a, b, n: f.n.slice(), len: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) });
      else { const e = E.get(key); e.n = e.n.map((x, k) => x + f.n[k]); }
    }));
    const edges = [...E.values()]; edges.forEach(e => { const l = Math.hypot(...e.n); e.n = e.n.map(x => x / l); });
    const eTot = edges.reduce((s, e) => s + e.len, 0);

    const k = mobile ? 0.5 : 1;
    const nFace = Math.round(24000 * k), nEdge = Math.round(9000 * k), nIn = Math.round(6000 * k), nShard = Math.round(16000 * k);
    const n = nFace + nEdge + nIn + nShard;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), R = new Float32Array(n * 4);
    let i = 0;
    const put = (p, nn, kind) => { P.set(p, i * 3); N.set(nn, i * 3); R.set([Math.random(), kind, Math.random(), Math.random()], i * 4); i++; };
    for (let j = 0; j < nFace; j++) { const f = pickF(); put(onFace(f), f.n, 0); }
    for (let j = 0; j < nEdge; j++) {
      let x = Math.random() * eTot, e = edges[0]; for (const ed of edges) { if (x < ed.len) { e = ed; break; } x -= ed.len; }
      const t = Math.random(), j3 = 0.012;
      put([0, 1, 2].map(q => e.a[q] + (e.b[q] - e.a[q]) * t + rnd(-j3, j3)), e.n, 1);
    }
    for (let j = 0; j < nIn; j++) { const f = pickF(), p = onFace(f), s = Math.pow(Math.random(), 0.6) * 0.92; put([p[0] * s, (p[1] - 0.05) * s + 0.05, p[2] * s], f.n, 2); }
    for (let j = 0; j < nShard; j++) { const f = pickF(); put(onFace(f), f.n, 3); }

    let g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aP', new T.BufferAttribute(P, 3));
    g.setAttribute('aN', new T.BufferAttribute(N, 3));
    g.setAttribute('aR', new T.BufferAttribute(R, 4));
    pts = new T.Points(g, mat); pts.frustumCulled = false; scene.add(pts);

    const dn = mobile ? 600 : 1200, d = new Float32Array(dn * 4);
    for (let j = 0; j < dn; j++) { d[j * 4] = rnd(-12, 12); d[j * 4 + 1] = rnd(-7, 7); d[j * 4 + 2] = rnd(-12, 6); d[j * 4 + 3] = Math.pow(Math.random(), 2); }
    g = new T.BufferGeometry();
    g.setAttribute('aD', new T.BufferAttribute(d, 4));
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(dn * 3), 3));
    dust = new T.Points(g, dustMat); dust.frustumCulled = false; scene.add(dust);
    builtFor = mobile ? 1 : 2;
    resize();
  }
  function resize() {
    if (!ready) return;
    if ((W < 700 ? 1 : 2) !== builtFor) { build(); return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    uni.uPR.value = renderer.getPixelRatio() * Math.min(1.2, Math.max(0.7, H / 800));
  }
  function refill() {
    active = true;
    loadThree().then(() => {
      if (!ready) init();
      if (!active) return;
      glc.style.display = 'block';
      lastT = performance.now(); seen = ptr.presses || 0; themeMode = '';
      burst = 1.1; zoom = 0.45; glint = 1; // arrive out of a cloud of light and settle into the stone
      resize();
    }).catch(() => console.warn('three.js failed to load'));
  }
  function hide() { active = false; pinch.clear(); pinchD = 0; if (glc) glc.style.display = 'none'; }
  function shift() { glint = 1.2; }   // a wave of sparkle across every facet

  // zoom: wheel, pinch, or the size slider
  const clampZ = z => Math.max(0.5, Math.min(2.2, z));
  function setZoom(z, fromSlider) {
    zoomT = clampZ(z); diamondZoom = zoomT;
    if (!fromSlider) { const el = document.getElementById('diamondZoomRange'), out = document.getElementById('diamondZoomOut');
      if (el) { el.value = zoomT.toFixed(2); out.textContent = '×' + zoomT.toFixed(1); } }
  }
  function onWheel(e) { setZoom(zoomT * Math.exp(-e.deltaY * 0.0012)); }
  function onDown(e) {
    if (e.pointerType === 'mouse') return;
    pinch.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch.size === 2) { const [a, b] = [...pinch.values()]; pinchD = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  }
  function onMove(e) {
    if (!pinch.has(e.pointerId)) return;
    pinch.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch.size === 2 && pinchD > 0) {
      const [a, b] = [...pinch.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      setZoom(zoomT * d / pinchD); pinchD = d;
    }
  }
  function onUp(e) { pinch.delete(e.pointerId); if (pinch.size < 2) pinchD = 0; }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!ready || !active) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    const t = now / 1000;
    const tm = themeBtn.dataset.mode || 'dark', dark = tm === 'dark';
    if (tm !== themeMode) {
      themeMode = tm;
      const bl = dark ? T.AdditiveBlending : T.NormalBlending;
      mat.blending = bl; dustMat.blending = bl; mat.needsUpdate = true; dustMat.needsUpdate = true;
      uni.uLight.value = dark ? 0 : 1;
    }
    // touch screens: a finger only turns the stone (drag sideways to spin it, up and down to tip it);
    // no burst, no loosened points. the mouse keeps its hover and click play.
    const touch = ptr.type !== 'mouse';
    if ((ptr.presses || 0) !== seen) { seen = ptr.presses || 0; if (!touch && !pinch.size) { burst = 1.15; glint = 1; } }
    if (touch && ptr.down && pinch.size < 2) {
      vYaw = ptr.vx * 0.012;
      dTilt = Math.max(-0.7, Math.min(0.7, dTilt + ptr.vy * 0.006));
    } else vYaw *= Math.exp(-dt * 2.5);   // let go: the spin carries on a moment and eases out
    dYaw += vYaw;
    burst *= Math.exp(-dt * 1.5);
    glint *= Math.exp(-dt * 1.8);
    if (diamondZoom !== zoomT) zoomT = clampZ(diamondZoom);
    zoom += (zoomT - zoom) * (1 - Math.exp(-dt * 3));

    // the stone turns; the cursor tilts and leans it
    const hov = ptr.inside && !touch;
    const nx = hov ? (ptr.x / W) * 2 - 1 : 0, ny = hov ? (ptr.y / H) * 2 - 1 : 0;
    ang += dt * 0.16 * (1 + burst * 2); // always turning; there is no on/off for the stone
    tiltV += ((0.42 + dTilt + ny * 0.35 + Math.sin(t * 0.21) * 0.08) - tiltV) * (1 - Math.exp(-dt * 2));
    lean += ((-nx * 0.22 + Math.sin(t * 0.13) * 0.06) - lean) * (1 - Math.exp(-dt * 2));
    uni.uAng.value = ang + dYaw + nx * 0.35; uni.uTilt.value = tiltV; uni.uLean.value = lean;
    uni.uTime.value = t; uni.uBurst.value = burst * burst; uni.uGlint.value = glint;
    uni.uShards.value = diamondShards;
    const mobile = W < 700;
    const s = (mobile ? 1.35 : 1.55) * zoom * Math.min(1.25, Math.max(0.8, W / H));
    uni.uScale.value = s;

    // camera: still, breathing a touch closer and further; the stone sits a little right of centre on wide screens
    const dist = 8 + Math.sin(t * 0.09) * 0.4;
    const ox = mobile ? 0 : -0.9 * Math.min(1, s);
    camera.position.set(ox, 0.15, dist); camera.lookAt(ox, 0, 0);
    uni.uFocus.value = dist;
    // the cursor, on the plane through the stone
    mOn += ((hov ? 1 : 0) - mOn) * (1 - Math.exp(-dt * 3));
    if (ptr.inside) {
      const v = new T.Vector3((ptr.x / W) * 2 - 1, -(ptr.y / H) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
      if (Math.abs(v.z) > 1e-4) { const k = -camera.position.z / v.z; uni.uMouse.value.copy(camera.position).addScaledVector(v, k); }
    }
    uni.uMouseOn.value = mOn;
    renderer.render(scene, camera);
  }

  return { refill, hide, shift, draw, resize, onWheel, onDown, onMove, onUp, setZoom, update() {}, step() {}, isDone: () => true };
})();
