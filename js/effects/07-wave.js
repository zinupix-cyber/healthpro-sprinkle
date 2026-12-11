// ---------- effect 07: waves (particle ocean, GPU) ----------
// a field of glowing points shaped by layered swells; the cursor lifts the water beneath it,
// a press throws a ring of waves, dragging turns the view.
const wave = (() => {
  let ready = false, active = false;
  let T, renderer, scene, camera, points, glc, mat, uni, ray, plane, hit, ndc;
  let builtW = 0, seen = 0, lastT = 0, themeMode = '', nextSwell = 0, ripIdx = 0, lastEmit = 0;
  let yaw = 0, yawT = 0, camR = 1000, camH = 400, lookZ = -400, mouseOn = 0;
  const MAXR = 8;

  const VERT = `
    uniform float uTime, uAmp, uSpeed, uMouseOn, uSize, uPR, uScale, uFar, uLift, uRad;
    uniform vec2 uMouse;
    uniform vec4 uRip[${MAXR}];
    uniform vec3 uLow, uMid, uHigh;
    attribute vec2 aRand;
    varying vec3 vColor;
    varying float vAlpha;
    float swell(vec2 p, float t){
      float h = 0.0;
      h += sin(p.x * 0.0042 + t * 1.05) * 38.0;
      h += sin(p.y * 0.0061 - t * 0.83) * 30.0;
      h += sin((p.x + p.y) * 0.0029 + t * 0.62) * 52.0;
      h += sin((p.x - p.y * 0.6) * 0.0093 + t * 1.6) * 11.0;
      h += sin((p.x * 0.4 + p.y) * 0.016 + t * 2.3) * 4.0;
      return h;
    }
    void main(){
      vec3 pos = position;
      vec2 p = pos.xz;
      float t = uTime * uSpeed;
      float h = swell(p, t) * uAmp;
      // the cursor lifts the water beneath it
      float dm = length(p - uMouse);
      float lift = exp(-dm * dm / (uRad * uRad)) * uLift * uMouseOn;
      h += lift;
      // rings thrown by presses and swells
      float ringGlow = 0.0;
      for (int i = 0; i < ${MAXR}; i++) {
        vec4 r = uRip[i];
        float age = uTime - r.z;
        if (age > 0.0 && age < 7.0 && r.w != 0.0) {
          float d = length(p - r.xy);
          float front = age * 420.0;
          float env = exp(-pow((d - front) / 170.0, 2.0)) * exp(-age * 0.55);
          h += sin((d - front) * 0.028) * r.w * env;
          ringGlow += env * abs(r.w) / 120.0;
        }
      }
      pos.y = h;
      vec4 mv = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mv;
      float depth = -mv.z;
      gl_PointSize = uSize * (0.75 + aRand.x * 0.5) * uPR * (uScale / max(1.0, depth)) * (1.0 + lift / 160.0);
      // colour by height: troughs deep, crests bright
      float k = clamp((h / max(1.0, uAmp * 110.0)) * 0.5 + 0.5, 0.0, 1.0);
      vec3 c = k < 0.55 ? mix(uLow, uMid, k / 0.55) : mix(uMid, uHigh, (k - 0.55) / 0.45);
      c = mix(c, uHigh, clamp(lift / 220.0 + ringGlow * 0.6, 0.0, 0.8));
      vColor = c;
      float tw = 0.8 + 0.2 * sin(uTime * (1.5 + aRand.y * 3.0) + aRand.x * 30.0);
      vAlpha = tw * smoothstep(uFar, uFar * 0.35, depth) * smoothstep(40.0, 260.0, depth);
    }`;
  const FRAG = `
    uniform float uOpacity;
    varying vec3 vColor;
    varying float vAlpha;
    void main(){
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float a = smoothstep(0.5, 0.15, d);
      gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
    }`;

  const PAL = {
    dark:  { low: '#16205a', mid: '#2fb8ff', high: '#f2fbff' },
    light: { low: '#9aa8c4', mid: '#1f6fd1', high: '#0b1a3a' }
  };

  function build() {
    builtW = W;
    if (points) { scene.remove(points); points.geometry.dispose(); }
    const nx = W < 700 ? 150 : 240, nz = W < 700 ? 120 : 170;
    const spanX = (W < H ? Math.max(W * 3.4, H * 1.3) : Math.max(W, H) * 3.2), // portrait phones: keep the points where the eye can see them
       near = H * 0.5, far = -H * 4.2;
    const posA = new Float32Array(nx * nz * 3), rnd = new Float32Array(nx * nz * 2);
    let k = 0;
    for (let j = 0; j < nz; j++) {
      // rows get further apart toward the horizon so the grid reads evenly in perspective
      const tz = j / (nz - 1), z = near + (far - near) * Math.pow(tz, 1.35);
      for (let i = 0; i < nx; i++) {
        const x = (i / (nx - 1) - 0.5) * spanX * (0.55 + tz * 0.9);
        posA[k * 3] = x; posA[k * 3 + 1] = 0; posA[k * 3 + 2] = z;
        rnd[k * 2] = Math.random(); rnd[k * 2 + 1] = Math.random();
        k++;
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(posA, 3));
    geo.setAttribute('aRand', new T.BufferAttribute(rnd, 2));
    points = new T.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);
  }

  function init() {
    T = window.THREE;
    glc = document.createElement('canvas');
    glc.setAttribute('aria-hidden', 'true');
    glc.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:none;z-index:1;pointer-events:none;';
    cvs.parentNode.insertBefore(glc, cvs);
    renderer = new T.WebGLRenderer({ canvas: glc, antialias: false, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setClearColor(0x000000, 0);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(50, 1, 1, 40000);
    const rips = [];
    for (let i = 0; i < MAXR; i++) rips.push(new T.Vector4(0, 0, -100, 0));
    uni = {
      uTime: { value: 0 }, uAmp: { value: 1 }, uSpeed: { value: 1 }, uMouseOn: { value: 0 },
      uSize: { value: 2.4 }, uPR: { value: 1 }, uScale: { value: 1000 }, uFar: { value: 6000 },
      uLift: { value: 120 }, uRad: { value: 220 }, uOpacity: { value: 1 },
      uMouse: { value: new T.Vector2(0, -1e5) }, uRip: { value: rips },
      uLow: { value: new T.Color() }, uMid: { value: new T.Color() }, uHigh: { value: new T.Color() }
    };
    mat = new T.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false });
    ray = new T.Raycaster(); plane = new T.Plane(new T.Vector3(0, 1, 0), 0); hit = new T.Vector3(); ndc = new T.Vector2();
    ready = true;
    resize();
    build();
  }

  function resize() {
    if (!ready) return;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camR = H * 1.15; camH = H * 0.42; lookZ = -H * 0.9;
    camera.near = 5; camera.far = H * 12;
    camera.updateProjectionMatrix();
    uni.uPR.value = renderer.getPixelRatio();
    uni.uScale.value = H * 0.95;
    uni.uFar.value = H * 5.2;
    if (points && Math.abs(W - builtW) > 40) build();
  }

  function ripple(x, z, strength) {
    uni.uRip.value[ripIdx].set(x, z, performance.now() / 1000, strength);
    ripIdx = (ripIdx + 1) % MAXR;
  }
  function pick(px, py) {
    ndc.set((px / W) * 2 - 1, -(py / H) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.ray.intersectPlane(plane, hit);
  }

  function refill() {
    active = true;
    loadThree().then(() => {
      if (!ready) init();
      if (!active) return;
      glc.style.display = 'block';
      const now = performance.now();
      lastT = now; seen = ptr.presses || 0; themeMode = ''; nextSwell = now + 1500;
      ripple(0, -H * 0.8, 90); // open with one rolling ring
    }).catch(() => console.warn('three.js failed to load'));
  }
  function hide() { active = false; if (glc) glc.style.display = 'none'; }
  function calm() {
    if (!ready) return;
    uni.uRip.value.forEach(r => r.set(0, 0, -100, 0));
    yawT = 0;
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!ready || !active) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    const tm = themeBtn.dataset.mode || 'dark';
    if (tm !== themeMode) {
      themeMode = tm;
      const pal = PAL[tm] || PAL.dark;
      uni.uLow.value.set(pal.low); uni.uMid.value.set(pal.mid); uni.uHigh.value.set(pal.high);
      mat.blending = tm === 'dark' ? T.AdditiveBlending : T.NormalBlending;
      uni.uOpacity.value = tm === 'dark' ? 0.9 : 0.75;
      mat.needsUpdate = true;
    }

    // drag turns the view a little; it settles back slowly when left alone
    if (ptr.down && ptr.inside) yawT = Math.max(-0.75, Math.min(0.75, yawT - ptr.vx * 0.004));
    yaw += (yawT - yaw) * (1 - Math.exp(-dt * 4));
    const D = camR - lookZ; // orbit around a point out on the water
    camera.position.set(Math.sin(yaw) * D, camH, lookZ + Math.cos(yaw) * D);
    camera.lookAt(0, 0, lookZ);
    camera.updateMatrixWorld();

    const p = ptr.inside ? pick(ptr.x, ptr.y) : null;
    mouseOn += ((p ? 1 : 0) - mouseOn) * (1 - Math.exp(-dt * 5));
    if (p) {
      uni.uMouse.value.set(p.x, p.z);
      // moving the cursor leaves small wakes
      const sp = Math.hypot(ptr.vx, ptr.vy);
      if (sp > 2 && now - lastEmit > 140) { ripple(p.x, p.z, Math.min(40, sp * 3) * waveAmp); lastEmit = now; }
    }
    if ((ptr.presses || 0) !== seen) {
      seen = ptr.presses || 0;
      const q = pick(ptr.x, ptr.y);
      if (q) ripple(q.x, q.z, 150 * waveAmp);
    }
    if (now >= nextSwell) { // swells always roll in; there is no on/off for the waves
      ripple((Math.random() - 0.5) * W * 2, -H * (0.6 + Math.random() * 2.6), 70 + Math.random() * 60);
      nextSwell = now + 2200 + Math.random() * 2600;
    }

    uni.uMouseOn.value = mouseOn;
    uni.uRad.value = curRad * 1.6;
    uni.uLift.value = 110 + curRad * 0.3;
    uni.uTime.value = now / 1000;
    uni.uAmp.value = waveAmp;
    uni.uSpeed.value = waveSpeed;
    renderer.render(scene, camera);
  }

  return { refill, hide, calm, draw, resize, update() {}, step() {}, isDone: () => true };
})();
