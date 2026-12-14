// ---------- effect 10: city (matrix-style wireframe metropolis, GPU) ----------
// a futuristic city drawn only in glowing strokes: towers, floor lines and a street grid stream toward
// the viewer while data runs up the edges and code rain falls between the towers.
// the cursor steers the flight, a press sends a scan pulse across the skyline.
const city = (() => {
  let ready = false, active = false;
  let T, renderer, scene, camera, glc, lines, rain, grid, lineMat, rainMat, gridMat, uni;
  let travel = 0, lastT = 0, seen = 0, themeMode = '', yaw = 0, pitch = 0, height = 0, nextPulse = 0;
  let ray, plane, hit, ndc;
  const CELL = 46, NX = 22, NZ = 44, SPAN = CELL * NZ;

  const COMMON = `
    uniform float uTime, uTravel, uSpan, uFar, uPulseT, uDark;
    uniform vec3 uPulse;
    float wrapZ(float z){ return mod(z + uTravel, uSpan) - uSpan * 0.86; }
    float fog(float d){ return 1.0 - smoothstep(uFar * 0.35, uFar, d); }
    float pulseAt(vec3 p){
      float age = uTime - uPulseT;
      if (age < 0.0 || age > 4.0) return 0.0;
      float r = age * 520.0;
      float d = length(p.xz - uPulse.xz);
      return exp(-pow((d - r) / 26.0, 2.0)) * (1.0 - age / 4.0);
    }`;

  const LINE_VERT = `
    ${COMMON}
    attribute vec3 aBase;   // building footprint centre (x, 0, z) and height in .y
    attribute vec2 aSeed;
    varying float vA, vY, vS, vP, vH;
    void main(){
      vec3 p = position;
      float zb = wrapZ(aBase.z);
      p.z = zb + (p.z - aBase.z);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float d = -mv.z;
      vA = fog(d) * smoothstep(-60.0, 40.0, -zb - 0.0 + 0.0 * d) ;
      vA = fog(d);
      vY = p.y / max(aBase.y, 1.0);
      // data running up the edges
      vS = pow(max(0.0, 1.0 - abs(fract(p.y * 0.006 - uTime * (0.25 + aSeed.x * 0.5) + aSeed.y) - 0.5) * 9.0), 2.0);
      vP = pulseAt(p);
      vH = aSeed.x;
    }`;
  const LINE_FRAG = `
    uniform vec3 uLow, uHigh, uHot;
    uniform float uTime;
    varying float vA, vY, vS, vP, vH;
    void main(){
      vec3 c = mix(uLow, uHigh, clamp(vY, 0.0, 1.0));
      float flick = 0.75 + 0.25 * step(0.5, fract(sin(floor(uTime * 6.0) + vH * 91.7) * 4375.5));
      c = c * flick + uHot * (vS * 0.9 + vP * 1.6);
      gl_FragColor = vec4(c, vA * (0.35 + 0.45 * vY + vS * 0.6 + vP));
    }`;

  const RAIN_VERT = `
    ${COMMON}
    uniform float uPR, uScale, uSize;
    attribute vec4 aRain; // x, z, phase, speed
    varying float vA, vG, vHead;
    void main(){
      float fall = mod(aRain.z * 400.0 - uTime * aRain.w, 420.0);
      vec3 p = vec3(aRain.x, fall - 20.0, wrapZ(aRain.y));
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float d = -mv.z;
      gl_PointSize = min(uSize * uPR * (uScale / max(1.0, d)), 22.0 * uPR); // no giant glyphs right at the lens
      vA = fog(d) * (0.35 + 0.65 * fract(aRain.z * 13.7)) * smoothstep(30.0, 140.0, d);
      vG = floor(fract(aRain.z * 7.3 + floor(uTime * (2.0 + aRain.w * 0.02)) * 0.37) * 16.0);
      vHead = step(0.92, fract(aRain.z * 31.0));
    }`;
  const RAIN_FRAG = `
    uniform sampler2D uGlyphs;
    uniform vec3 uLow, uHot;
    varying float vA, vG, vHead;
    void main(){
      vec2 uv = vec2((mod(vG, 4.0) + gl_PointCoord.x) / 4.0, 1.0 - (floor(vG / 4.0) + gl_PointCoord.y) / 4.0);
      float g = texture2D(uGlyphs, uv).a;
      if (g < 0.1) discard;
      vec3 c = mix(uLow * 1.3, uHot, vHead);
      gl_FragColor = vec4(c, g * vA);
    }`;

  const GRID_VERT = `
    ${COMMON}
    attribute float aBaseZ;
    varying float vA, vP;
    void main(){
      vec3 p = position;
      float zb = wrapZ(aBaseZ);
      p.z = zb + (p.z - aBaseZ);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      vA = fog(-mv.z);
      vP = pulseAt(p);
    }`;
  const GRID_FRAG = `
    uniform vec3 uLow, uHot;
    varying float vA, vP;
    void main(){ gl_FragColor = vec4(uLow * 0.8 + uHot * vP * 1.5, vA * (0.22 + vP)); }`;

  const PAL = {
    dark:  { low: '#0d7a3e', high: '#39ff88', hot: '#c8ffe0' },
    light: { low: '#7fae93', high: '#0a6b37', hot: '#003d1c' }
  };

  function glyphAtlas() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 52px "IBM Plex Mono", ui-monospace, Menlo, monospace';
    const chars = 'ｱｲｳｴｵｶｷｸ01ﾀﾁﾂﾃ7Z';
    for (let i = 0; i < 16; i++) g.fillText(chars[i], (i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 34);
    const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false;
    return t;
  }

  function build() {
    const pos = [], base = [], seed = [];
    const push = (a, b, bx, bz, h, s0, s1) => {
      pos.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      base.push(bx, h, bz, bx, h, bz);
      seed.push(s0, s1, s0, s1);
    };
    for (let ix = 0; ix < NX; ix++) {
      for (let iz = 0; iz < NZ; iz++) {
        const cx = (ix - (NX - 1) / 2) * CELL, cz = -iz * CELL;
        if (Math.abs(cx) < CELL * 0.7) continue;                 // a boulevard down the middle to fly along
        if (Math.random() < 0.12) continue;                      // open plazas
        const centre = Math.abs(cx) / (NX * CELL * 0.5);
        const h = 18 + Math.pow(Math.random(), 2.2) * (360 - centre * 200) + (Math.random() < 0.04 ? 300 : 0);
        const w = CELL * (0.42 + Math.random() * 0.22), d = CELL * (0.42 + Math.random() * 0.22);
        const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
        const s0 = Math.random(), s1 = Math.random();
        const C = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
        for (let k = 0; k < 4; k++) {
          const a = C[k], b = C[(k + 1) % 4];
          push([a[0], 0, a[1]], [a[0], h, a[1]], cx, cz, h, s0, s1);       // vertical edge
          push([a[0], h, a[1]], [b[0], h, b[1]], cx, cz, h, s0, s1);       // roof
        }
        // floor lines on the front faces give the towers their scale
        const step = 9 + Math.random() * 10;
        if (Math.random() < 0.7) for (let y = step; y < h - 2; y += step) {
          push([x0, y, z1], [x1, y, z1], cx, cz, h, s0, s1);
          push([cx > 0 ? x0 : x1, y, z0], [cx > 0 ? x0 : x1, y, z1], cx, cz, h, s0, s1);
        }
        // antennas on the tallest
        if (h > 260) push([cx, h, cz], [cx, h + 40 + Math.random() * 60, cz], cx, cz, h + 80, s0, s1);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('aBase', new T.Float32BufferAttribute(base, 3));
    g.setAttribute('aSeed', new T.Float32BufferAttribute(seed, 2));
    lines = new T.LineSegments(g, lineMat); lines.frustumCulled = false; scene.add(lines);

    // street grid
    const gp = [], gz = [];
    const halfW = NX * CELL * 0.5;
    for (let iz = 0; iz < NZ; iz++) {
      const z = -iz * CELL + CELL / 2;
      gp.push(-halfW, 0, z, halfW, 0, z); gz.push(z, z);
      for (let ix = 0; ix <= NX; ix++) {
        const x = (ix - NX / 2) * CELL;
        gp.push(x, 0, z, x, 0, z - CELL); gz.push(z, z);
      }
    }
    const gg = new T.BufferGeometry();
    gg.setAttribute('position', new T.Float32BufferAttribute(gp, 3));
    gg.setAttribute('aBaseZ', new T.Float32BufferAttribute(gz, 1));
    grid = new T.LineSegments(gg, gridMat); grid.frustumCulled = false; scene.add(grid);

    // code rain
    const n = W < 700 ? 2600 : 5200, r = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      r[i * 4] = (Math.random() - 0.5) * NX * CELL;
      r[i * 4 + 1] = -Math.random() * SPAN;
      r[i * 4 + 2] = Math.random();
      r[i * 4 + 3] = 40 + Math.random() * 120;
    }
    const rg = new T.BufferGeometry();
    rg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
    rg.setAttribute('aRain', new T.BufferAttribute(r, 4));
    rain = new T.Points(rg, rainMat); rain.frustumCulled = false; scene.add(rain);
  }

  function init() {
    T = window.THREE;
    glc = document.createElement('canvas');
    glc.setAttribute('aria-hidden', 'true');
    glc.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:none;z-index:1;pointer-events:none;';
    cvs.parentNode.insertBefore(glc, cvs);
    renderer = new T.WebGLRenderer({ canvas: glc, antialias: true, alpha: true });
    renderer.setPixelRatio(glDPR());
    renderer.setClearColor(0x000000, 0);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(62, 1, 1, 6000);
    uni = {
      uTime: { value: 0 }, uTravel: { value: 0 }, uSpan: { value: SPAN }, uFar: { value: SPAN * 0.8 },
      uPulseT: { value: -100 }, uPulse: { value: new T.Vector3() }, uDark: { value: 1 },
      uLow: { value: new T.Color() }, uHigh: { value: new T.Color() }, uHot: { value: new T.Color() },
      uPR: { value: 1 }, uScale: { value: 600 }, uSize: { value: 7 }, uGlyphs: { value: null }
    };
    const mk = (v, f) => new T.ShaderMaterial({ uniforms: uni, vertexShader: v, fragmentShader: f, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    lineMat = mk(LINE_VERT, LINE_FRAG); gridMat = mk(GRID_VERT, GRID_FRAG); rainMat = mk(RAIN_VERT, RAIN_FRAG);
    uni.uGlyphs.value = glyphAtlas();
    ray = new T.Raycaster(); plane = new T.Plane(new T.Vector3(0, 1, 0), 0); hit = new T.Vector3(); ndc = new T.Vector2();
    ready = true;
    resize();
    build();
  }

  function resize() {
    if (!ready) return;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.fov = W < 700 ? 72 : 62;
    camera.updateProjectionMatrix();
    uni.uPR.value = renderer.getPixelRatio();
    uni.uScale.value = H * 0.9;
  }

  function pulse(x, z) {
    uni.uPulse.value.set(x, 0, z);
    uni.uPulseT.value = performance.now() / 1000;
  }
  function scan() { pulse(0, -380); }

  function refill() {
    active = true;
    loadThree().then(() => {
      if (!ready) init();
      if (!active) return;
      glc.style.display = 'block';
      const now = performance.now();
      lastT = now; seen = ptr.presses || 0; themeMode = ''; nextPulse = now + 2500;
      height = 320; // start high and dive in
      setTimeout(scan, 600);
    }).catch(() => console.warn('three.js failed to load'));
  }
  function hide() { active = false; if (glc) glc.style.display = 'none'; }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!ready || !active) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    const tm = themeBtn.dataset.mode || 'dark', dark = tm === 'dark';
    if (tm !== themeMode) {
      themeMode = tm;
      const p = PAL[tm] || PAL.dark;
      uni.uLow.value.set(p.low); uni.uHigh.value.set(p.high); uni.uHot.value.set(p.hot);
      const b = dark ? T.AdditiveBlending : T.NormalBlending;
      [lineMat, gridMat, rainMat].forEach(m => { m.blending = b; m.needsUpdate = true; });
      uni.uDark.value = dark ? 1 : 0;
    }

    // fly down the boulevard; the cursor steers and sets the altitude
    if (autoRotate) travel += dt * 70 * citySpeed;
    const follow = 1 - Math.exp(-dt * 2.5);
    const ty = ptr.inside ? -(ptr.x / W - 0.5) * 0.9 : Math.sin(now * 0.00018) * 0.25;
    const tp = ptr.inside ? -(ptr.y / H - 0.5) * 0.5 - 0.12 : -0.14 + Math.sin(now * 0.00023) * 0.05;
    const th = ptr.inside ? 60 + (1 - ptr.y / H) * 160 : 95 + Math.sin(now * 0.0002) * 30;
    yaw += (ty - yaw) * follow; pitch += (tp - pitch) * follow; height += (th - height) * follow * 0.6;
    camera.position.set(Math.sin(now * 0.0001) * 12, height, 40);
    camera.rotation.set(pitch, yaw, -yaw * 0.25, 'YXZ');
    camera.updateMatrixWorld();

    if ((ptr.presses || 0) !== seen) {
      seen = ptr.presses || 0;
      ndc.set((ptr.x / W) * 2 - 1, -(ptr.y / H) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(plane, hit)) pulse(hit.x, hit.z); else scan();
      nextPulse = now + 7000;
    }
    if (now >= nextPulse) { pulse((Math.random() - 0.5) * 600, -200 - Math.random() * 800); nextPulse = now + 5000 + Math.random() * 3000; }

    uni.uTime.value = now / 1000;
    uni.uTravel.value = travel;
    uni.uSize.value = (W < 700 ? 6 : 7) * (dark ? 1 : 0.9);
    renderer.render(scene, camera);
  }

  return { refill, hide, scan, draw, resize, update() {}, step() {}, isDone: () => true };
})();

// ---------- loop ----------
const STEP_MS = 1000 / 120;
let acc = 0, last = performance.now();
function frame(now) {
  let dt = now - last; last = now;
  if (dt > 100) dt = 100;
  acc += dt;

  // pointer velocity per physics step
  const steps = Math.max(1, Math.floor(acc / STEP_MS));

  // cursor radius
  const baseR = baseRadius();
  let targetR;
  if (radAuto) {
    const sp = ptr.lx > -9000 ? Math.hypot(ptr.x - ptr.lx, ptr.y - ptr.ly) / Math.max(dt, 1) : 0; // px per ms
    targetR = baseR * (0.45 + Math.min(2.55, sp * 1.1));
    // grow quickly when moving fast, shrink back slowly
    curRad += (targetR - curRad) * (targetR > curRad ? 0.25 : 0.04);
    const shown = curRad / baseR;
    if (Math.abs(shown - autoScaleShown) > 0.05) {
      autoScaleShown = shown;
      radSlider.value = shown;
      radOut.textContent = '×' + shown.toFixed(1);
    }
  } else {
    targetR = baseR * radScale;
    curRad = curRad === 0 ? targetR : curRad + (targetR - curRad) * 0.3;
  }
  if (ptr.lx > -9000) { ptr.vx = (ptr.x - ptr.lx) / steps; ptr.vy = (ptr.y - ptr.ly) / steps; }
  ptrStill = (ptr.x === ptr.lx && ptr.y === ptr.ly && !ptr.down) ? ptrStill + 1 : 0;   // frames the cursor has rested
  if (ptr.inside !== frame.inside) { frame.inside = ptr.inside; sceneDirty = true; }   // the cursor ring appears / goes
  ptr.lx = ptr.x; ptr.ly = ptr.y;
  const cap = R * 2;
  ptr.vx = Math.max(-cap, Math.min(cap, ptr.vx));
  ptr.vy = Math.max(-cap, Math.min(cap, ptr.vy));

  soft = Math.min(1, 0.06 + (now - releaseT) / 1400);

  // fade out the extra sprinkles while the word re-forms
  if (fading) {
    fadeA = 1 - (now - fadeT0) / 500;
    if (fadeA <= 0) { fading = false; fadeA = 1; spawned = T; }
  }

  if (effect === 'gumball') gum.update(now);
  else if (effect === 'vine') vine.update(now);

  // pour
  if (effect === 'sprinkle' && phase === 'live' && !pourDone) {
    const rate = Math.ceil(N / 160);
    const end = Math.min(N, spawned + rate);
    for (let s = spawned; s < end; s++) spawnOne(s);
    spawned = end;
    if (spawned >= N) {
      pourDone = true;
      if (autoRotate) nextTurn = now + TURN_EVERY;
    }
  }

  if (false && autoRotate && effect === 'sprinkle' && now >= nextTurn) { // sprinkles: gravity turns only from the compass
    rotateGravity(now);
    nextTurn = now + TURN_EVERY;
  }
  updateGravity(now);

  // sprinkles at rest: once the whole pile sleeps and nothing touches it, skip the physics and keep the last
  // drawn frame on the canvas (it only redraws after a resize, a theme change or an effect switch)
  if (effect === 'sprinkle' && phase === 'live' && pourDone && awakeN === 0 && !fading && ptrStill > 2 && Math.abs(gTo - gAngle) < 1e-6 && lastG !== null && Math.abs(gAngle - lastG) < 1e-4) {
    acc = 0;
    if (sceneDirty) draw();
    requestAnimationFrame(frame);
    return;
  }

  let guard = 0;
  const sim = effect === 'gumball' ? gum : effect === 'vine' ? vine : effect === 'needle' ? needle : effect === 'flux' ? flux : effect === 'liquid' ? liquid : effect === 'wave' ? wave : effect === 'face' ? face : effect === 'globe' ? globe : effect === 'time' ? timefx : effect === 'city' ? city : effect === 'ribbon' ? ribbon : effect === 'diamond' ? diamond : effect === 'shadow' ? shadow : null;
  while (acc >= STEP_MS && guard < 3) { if (sim) sim.step(); else step(now); acc -= STEP_MS; guard++; }
  if (guard >= 3) acc = 0;

  if (sim) sim.draw(); else draw();
  requestAnimationFrame(frame);
}

// ---------- UI ----------
function toggleTheme() {
  const root = document.documentElement;
  const cur = root.getAttribute('data-theme') ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const next = cur === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('sprinkle-theme', next); } catch (e) {}
  readTheme();
}
try {
  const saved = localStorage.getItem('sprinkle-theme');
  if (saved === 'dark' || saved === 'light') document.documentElement.setAttribute('data-theme', saved);
} catch (e) {}

autoBtn.addEventListener('click', () => setAuto(!autoRotate, performance.now()));
function resetCurrent() { if (effect === 'gumball') gum.refill(); else if (effect === 'vine') vine.refill(); else if (effect === 'needle') needle.gather(); else if (effect === 'flux') flux.nextShape(); else if (effect === 'liquid') liquid.calm(); else if (effect === 'wave') wave.calm(); else if (effect === 'face') face.scatter(); else if (effect === 'globe') globe.reset(); else if (effect === 'time') timefx.shift(); else if (effect === 'city') city.scan(); else if (effect === 'ribbon') ribbon.shift(); else if (effect === 'diamond') diamond.shift(); else pour(); }
pourBtn.addEventListener('click', resetCurrent);
