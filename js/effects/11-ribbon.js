// ---------- effect 11: ribbons (silk of light in 3D, GPU) ----------
// long ribbons woven from tens of thousands of points sweep through deep space, twisting as they go.
// points stream along each ribbon, folds catch the light like silk, near and far points melt into
// soft bokeh, and drifting dust gives the depth. the cursor draws the ribbons toward it and turns
// the view; a press bursts them into sparks that stream back into place.
const ribbon = (() => {
  let ready = false, active = false;
  let T, renderer, scene, camera, glc, mat, dustMat, uni, pts, dust;
  let lastT = 0, seen = 0, themeMode = '', builtFor = 0, flowT = 0, nextShift = 0;
  let camA = 0, camE = 0, burst = 0, mOn = 0, dA = 0, vA = 0, dE = 0;
  const R = 7;
  // each ribbon: phases, tilt, offset, width, twist — eased toward a new set on every shift
  const cur = [], tgt = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function pose() {
    return Array.from({ length: R }, (_, i) => ({
      p: [rnd(0, 6.28), rnd(0, 6.28), rnd(0, 6.28), rnd(0, 6.28)],
      yaw: (i / R) * Math.PI + rnd(-0.25, 0.25), roll: rnd(-0.6, 0.6), pitch: rnd(-0.35, 0.35),
      off: [rnd(-0.8, 0.8), rnd(-1.0, 1.0), rnd(-1.2, 1.2)],
      w: rnd(0.28, 0.85), tw: rnd(1.2, 3.6) * (Math.random() < 0.5 ? -1 : 1), sp: rnd(0.025, 0.05)
    }));
  }
  const flat = r => [...r.p, r.yaw, r.roll, r.pitch, r.w, ...r.off, r.tw, r.sp, 0];

  const VERT = `
    precision highp float;
    attribute vec4 aR;            // ribbon index, u, across (-1..1), random
    uniform float uTime, uFlow, uPR, uSize, uFocus, uAp, uBurst, uLight;
    uniform vec4 uP[${R * 4}];    // 4 vec4 per ribbon
    uniform vec3 uMouse; uniform float uMouseOn;
    varying float vA, vSheen, vU, vR, vBlur;
    vec3 curve(float s, vec4 ph, float t){
      return vec3(s * 7.2,
        sin(s * 1.7 + ph.x + t * 0.21) * 1.5 + sin(s * 3.3 + ph.y - t * 0.13) * 0.45,
        cos(s * 1.25 + ph.z + t * 0.17) * 2.3 + sin(s * 2.4 + ph.w + t * 0.09) * 0.7);
    }
    mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
    mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
    mat3 rotZ(float a){ float c = cos(a), s = sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
    float h(float n){ return fract(sin(n * 91.345) * 47453.123); }
    void main(){
      int ri = int(aR.x + 0.5);
      vec4 ph = vec4(0.), A = vec4(0.), O = vec4(0.), X = vec4(0.);
      for (int k = 0; k < ${R}; k++) { if (k == ri) { ph = uP[k * 4]; A = uP[k * 4 + 1]; O = uP[k * 4 + 2]; X = uP[k * 4 + 3]; } }
      float u = fract(aR.y + uFlow * X.y);
      float s = u * 2.0 - 1.0, t = uTime;
      mat3 M = rotY(A.x) * rotZ(A.y) * rotX(A.z);
      vec3 c0 = M * curve(s, ph, t) + O.xyz;
      vec3 c1 = M * curve(s + 0.01, ph, t) + O.xyz;
      vec3 T3 = normalize(c1 - c0);
      vec3 up = abs(T3.y) > 0.9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.);
      vec3 N = normalize(cross(T3, up)), B = cross(N, T3);
      float tw = X.x;
      float ang = s * tw + t * 0.35 + ph.x;
      vec3 side = N * cos(ang) + B * sin(ang);
      float taper = sin(3.14159 * u);
      float w = A.w * (0.35 + 0.65 * taper);
      vec3 p = c0 + side * aR.z * w;
      // a little loose thread around the weave
      p += (vec3(h(aR.w * 7.1), h(aR.w * 3.7), h(aR.w * 5.3)) - 0.5) * 0.022 * (1.0 + abs(aR.z) * 1.5);
      // the cursor draws the silk toward it
      vec3 dm = uMouse - p; float dd = dot(dm, dm);
      p += dm * 0.45 * exp(-dd / 3.2) * uMouseOn;
      // a press bursts the ribbon into sparks
      vec3 dir = normalize(vec3(h(aR.w * 1.3), h(aR.w * 2.9), h(aR.w * 4.1)) - 0.5 + 1e-4);
      p += (dir * (0.5 + 1.6 * h(aR.w * 6.6)) + side * aR.z * 0.9 + T3 * (h(aR.w * 8.2) - 0.5) * 2.0) * uBurst;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float z = -mv.z;
      float blur = clamp(abs(z - uFocus) * uAp, 0.0, 9.0);
      vBlur = blur;
      gl_PointSize = (uSize * (1.0 + blur) * (8.0 / z) * (0.75 + 0.5 * h(aR.w * 9.9))) * uPR;
      // silk sheen: folds that face the eye catch the light
      vec3 nrm = normalize(cross(T3, side));
      vec3 vd = normalize(-mv.xyz);
      vec3 nv = normalize((modelViewMatrix * vec4(nrm, 0.0)).xyz);
      float facing = abs(dot(nv, vd));
      vSheen = pow(facing, 3.0) * 0.9 + pow(abs(aR.z), 6.0) * 0.6;
      float ends = smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.88, u);
      vA = ends * (0.35 + 0.65 * taper) / (1.0 + blur * blur * 0.35);
      vU = u; vR = aR.x;
    }`;
  const FRAG = `
    precision highp float;
    uniform float uLight;
    uniform vec3 uC[4];
    varying float vA, vSheen, vU, vR, vBlur;
    void main(){
      vec2 q = gl_PointCoord - 0.5; float r = length(q);
      float k = mix(smoothstep(0.5, 0.0, r), smoothstep(0.5, 0.42, r) * 0.75 + smoothstep(0.42, 0.0, r) * 0.35, clamp(vBlur / 5.0, 0.0, 1.0));
      if (k <= 0.001) discard;
      float m = fract(vR * 0.37 + vU * 0.6);
      vec3 col = m < 0.5 ? mix(uC[0], uC[1], m * 2.0) : mix(uC[1], uC[2], m * 2.0 - 1.0);
      col = mix(col, uC[3], vSheen * 0.7);
      float a = k * vA * (uLight > 0.5 ? (0.45 + vSheen) : (0.75 + 1.6 * vSheen));
      gl_FragColor = uLight > 0.5 ? vec4(col, a) : vec4(col * a, a);
    }`;
  const DVERT = `
    precision highp float;
    attribute vec4 aD;
    uniform float uTime, uPR, uFocus, uAp, uSize, uBurst;
    varying float vA, vBlur;
    void main(){
      vec3 p = aD.xyz;
      p.x += sin(uTime * 0.05 + aD.w * 10.0) * 0.6;
      p.y += mod(uTime * 0.08 * (0.3 + aD.w) + aD.w * 30.0, 14.0) - 7.0;
      p *= 1.0 + uBurst * 0.15;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float z = -mv.z;
      float blur = clamp(abs(z - uFocus) * uAp * 1.3, 0.0, 14.0);
      vBlur = blur;
      gl_PointSize = uSize * (0.8 + aD.w) * (1.0 + blur) * (8.0 / max(z, 0.3)) * uPR;
      vA = (0.25 + 0.75 * aD.w) / (1.0 + blur * blur * 0.25) * smoothstep(0.3, 2.0, z);
    }`;
  const DFRAG = `
    precision highp float;
    uniform vec3 uDust; uniform float uLight;
    varying float vA, vBlur;
    void main(){
      vec2 q = gl_PointCoord - 0.5; float r = length(q);
      float k = mix(smoothstep(0.5, 0.0, r), smoothstep(0.5, 0.4, r) * 0.6 + 0.25 * smoothstep(0.4, 0.0, r), clamp(vBlur / 6.0, 0.0, 1.0));
      if (k <= 0.001) discard;
      float a = k * vA * (uLight > 0.5 ? 0.55 : 0.9);
      gl_FragColor = uLight > 0.5 ? vec4(uDust, a) : vec4(uDust * a, a);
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
    camera = new T.PerspectiveCamera(50, 1, 0.1, 100);
    uni = {
      uTime: { value: 0 }, uFlow: { value: 0 }, uPR: { value: 1 }, uSize: { value: 1.6 }, uFocus: { value: 10 },
      uAp: { value: 0.55 }, uBurst: { value: 0 }, uLight: { value: 0 },
      uP: { value: Array.from({ length: R * 4 }, () => new T.Vector4()) },
      uMouse: { value: new T.Vector3() }, uMouseOn: { value: 0 },
      uC: { value: [new T.Color(), new T.Color(), new T.Color(), new T.Color()] }
    };
    mat = new T.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending });
    dustMat = new T.ShaderMaterial({
      uniforms: { uTime: uni.uTime, uPR: uni.uPR, uFocus: uni.uFocus, uAp: uni.uAp, uBurst: uni.uBurst, uLight: uni.uLight, uSize: { value: 1.7 }, uDust: { value: new T.Color() } },
      vertexShader: DVERT, fragmentShader: DFRAG, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending
    });
    ready = true;
    build();
  }
  function build() {
    if (pts) { scene.remove(pts); pts.geometry.dispose(); }
    if (dust) { scene.remove(dust); dust.geometry.dispose(); }
    const mobile = W < 700;
    const per = mobile ? 4200 : 9000, n = per * R;
    const a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const r = i % R;
      const across = Math.random() < 0.3 ? (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 0.1) : Math.random() * 2 - 1;
      a[i * 4] = r; a[i * 4 + 1] = Math.random(); a[i * 4 + 2] = across; a[i * 4 + 3] = Math.random();
    }
    let g = new T.BufferGeometry();
    g.setAttribute('aR', new T.BufferAttribute(a, 4));
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
    pts = new T.Points(g, mat); pts.frustumCulled = false; scene.add(pts);
    const dn = mobile ? 700 : 1400, d = new Float32Array(dn * 4);
    for (let i = 0; i < dn; i++) { d[i * 4] = rnd(-12, 12); d[i * 4 + 1] = rnd(-7, 7); d[i * 4 + 2] = rnd(-12, 9); d[i * 4 + 3] = Math.pow(Math.random(), 2); }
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
  function setPose(p) { tgt.length = 0; p.forEach(r => tgt.push(flat(r))); }
  function shift() { setPose(pose()); nextShift = performance.now() + 11000; burst = Math.max(burst, 0.25); }
  function refill() {
    active = true;
    loadThree().then(() => {
      if (!ready) init();
      if (!active) return;
      glc.style.display = 'block';
      lastT = performance.now(); seen = ptr.presses || 0; themeMode = '';
      setPose(pose()); cur.length = 0; tgt.forEach(t => cur.push(t.slice()));
      nextShift = lastT + 11000; burst = 1.2; flowT = Math.random() * 10;
      resize();
    }).catch(() => console.warn('three.js failed to load'));
  }
  function hide() { active = false; if (glc) glc.style.display = 'none'; }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!ready || !active || !cur.length) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    const t = now / 1000;
    const tm = themeBtn.dataset.mode || 'dark', dark = tm === 'dark';
    if (tm !== themeMode) {
      themeMode = tm;
      const C = uni.uC.value;
      if (dark) { C[0].set(0xd9c7a0); C[1].set(0xf4efe6); C[2].set(0x9fb7d6); C[3].set(0xffffff); dustMat.uniforms.uDust.value.set(0xe8dcc6); }
      else { C[0].set(0x6b5a3e); C[1].set(0x2a2a2e); C[2].set(0x3e5470); C[3].set(0x0c0c0e); dustMat.uniforms.uDust.value.set(0x5a5650); }
      const bl = dark ? T.AdditiveBlending : T.NormalBlending;
      mat.blending = bl; dustMat.blending = bl; mat.needsUpdate = true; dustMat.needsUpdate = true;
      uni.uLight.value = dark ? 0 : 1;
    }
    if (autoRotate && now > nextShift) shift();
    // touch screens: a finger only turns the view (drag sideways to orbit, up and down to raise or
    // lower it); no burst and no pull on the silk. the mouse keeps its hover and click play.
    const touch = ptr.type !== 'mouse';
    if ((ptr.presses || 0) !== seen) { seen = ptr.presses || 0; if (!touch) burst = 1.25; }
    if (touch && ptr.down) {
      vA = -ptr.vx * 0.01;
      dE = Math.max(-0.6, Math.min(0.6, dE + ptr.vy * 0.005));
    } else vA *= Math.exp(-dt * 2.5);   // let go: the turn carries on a moment and eases out
    dA += vA;
    burst *= Math.exp(-dt * 1.6);

    // ease every ribbon toward its pose
    const f = 1 - Math.exp(-dt * 0.6);
    for (let i = 0; i < R; i++) for (let k = 0; k < 16; k++) cur[i][k] += (tgt[i][k] - cur[i][k]) * f;
    const P = uni.uP.value;
    for (let i = 0; i < R; i++) {
      const c = cur[i];
      P[i * 4].set(c[0], c[1], c[2], c[3]);
      P[i * 4 + 1].set(c[4], c[5], c[6], c[7]);
      P[i * 4 + 2].set(c[8], c[9], c[10], 0);
      P[i * 4 + 3].set(c[11], c[12], 0, 0);
    }
    flowT += dt * (autoRotate ? 1 : 0.35) * (1 + burst * 0.8);
    uni.uFlow.value = flowT; uni.uTime.value = t; uni.uBurst.value = burst * burst;

    // camera: a slow orbit that the cursor leans, breathing in and out for perspective
    const hov = ptr.inside && !touch;
    const nx = hov ? (ptr.x / W) * 2 - 1 : 0, ny = hov ? (ptr.y / H) * 2 - 1 : 0;
    camA += dt * (autoRotate ? 0.045 : 0.01);
    const ang = camA + dA + nx * 0.5;
    camE += ((dE - ny * 0.3 + Math.sin(t * 0.07) * 0.12) - camE) * (1 - Math.exp(-dt * 2));
    const dist = (W < 700 ? 13 : 10.5) + Math.sin(t * 0.11) * 1.4;
    camera.position.set(Math.sin(ang) * dist * Math.cos(camE), Math.sin(camE) * dist, Math.cos(ang) * dist * Math.cos(camE));
    camera.lookAt(0, 0, 0);
    uni.uFocus.value = dist - 0.5;
    // the cursor, set into the scene on the plane through the centre
    mOn += ((hov ? 1 : 0) - mOn) * (1 - Math.exp(-dt * 3));
    if (hov) {
      const v = new T.Vector3((ptr.x / W) * 2 - 1, -(ptr.y / H) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
      const n = camera.position.clone().normalize(), den = v.dot(n);
      if (Math.abs(den) > 1e-4) { const s = -camera.position.dot(n) / den; uni.uMouse.value.copy(camera.position).addScaledVector(v, s); }
    }
    uni.uMouseOn.value = mOn;
    renderer.render(scene, camera);
  }

  return { refill, hide, shift, draw, resize, update() {}, step() {}, isDone: () => true };
})();
