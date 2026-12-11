// ---------- effect 05: nebula (3D particles, GPU) ----------
// tens of thousands of fine points that flow through a noise field and morph between forms
// (galaxy → sphere → knot → wave). hover makes a vortex, a press sends a shockwave and morphs.
const flux = (() => {
  let ready = false, active = false;
  let T, renderer, scene, camera, points, glc, mat, uni;
  let N = 0, dist = 1000, builtW = 0;
  let from = 0, to = 0, tM = 0, seen = 0, nextAuto = Infinity, lastT = 0, themeMode = '';
  let shockT = -1e9, mouseOn = 0, avX = 0, avY = 0, camX = 0, camY = 0;
  let dq, eul;
  const SHAPES = 4, MORPH_MS = 2400;
  const PAL = {
    dark:  ['#5CE1E6', '#8B7CFF', '#FF5FA2', '#FFD08A', '#F4F6FF'],
    light: ['#0B6FD6', '#5B3FD0', '#D62F6B', '#C77700', '#1F2430']
  };

  const VERT = `
    uniform float uTime, uProg, uFrom, uTo, uSize, uFlow, uAspect, uRad, uMouseOn, uShock, uPR, uDist, uPushPx, uShockPx;
    uniform vec2 uMouse, uShockPos;
    uniform vec3 uC0, uC1, uC2, uC3, uC4;
    attribute vec3 aB, aC, aD;
    attribute vec4 aRand;
    varying vec3 vColor;
    varying float vAlpha;
    vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
    vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
    float snoise(vec3 v){
      const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
      vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
      vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
      vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
      i=mod289(i);
      vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
      float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
      vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
      vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
      vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
      vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
      vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
      vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
      vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
      p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
      vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
      return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
    }
    vec3 shapePos(float i){ if(i<0.5) return position; if(i<1.5) return aB; if(i<2.5) return aC; return aD; }
    void main(){
      float pr = clamp(uProg * 1.5 - aRand.x * 0.5, 0.0, 1.0);
      pr = pr * pr * (3.0 - 2.0 * pr);
      vec3 p = mix(shapePos(uFrom), shapePos(uTo), pr);
      float mid = sin(3.14159 * pr);
      float t = uTime * 0.12;
      vec3 q = p * 0.0026;
      vec3 n = vec3(snoise(q + vec3(t, 0.0, 0.0)), snoise(q + vec3(0.0, t + 17.0, 0.0)), snoise(q + vec3(0.0, 0.0, t + 31.0)));
      p += n * (uFlow * 16.0 + mid * 150.0);

      vec4 wp = modelMatrix * vec4(p, 1.0);
      vec4 cp = projectionMatrix * viewMatrix * wp;
      vec2 ndc = cp.xy / cp.w;
      vec2 d = (ndc - uMouse) * vec2(uAspect, 1.0);
      float dl = length(d) + 1e-4;
      float f = smoothstep(uRad, 0.0, dl) * uMouseOn;
      vec2 dir = d / dl;
      vec2 perp = vec2(-dir.y, dir.x);
      vec2 sv = (ndc - uShockPos) * vec2(uAspect, 1.0);
      float sl = length(sv) + 1e-4;
      float ring = uShock >= 0.0 ? exp(-pow((sl - uShock * 1.7) * 6.0, 2.0)) * exp(-uShock * 1.4) : 0.0;
      float scale = cp.w / uDist; // keeps the push the same size on screen at any depth
      wp.xy += (dir * f * f * uPushPx + perp * f * uPushPx * 0.7 + (sv / sl) * ring * uShockPx) * scale;
      wp.z += f * 70.0 + ring * 140.0;

      vec4 mv = viewMatrix * wp;
      gl_Position = projectionMatrix * mv;
      float sz = uSize * (0.55 + aRand.y * 1.45) * (1.0 + f * 1.1 + ring * 1.6);
      gl_PointSize = sz * uPR * (uDist / max(1.0, -mv.z));

      float ci = aRand.z * 5.0;
      vec3 c = ci < 1.0 ? uC0 : ci < 2.0 ? uC1 : ci < 3.0 ? uC2 : ci < 4.0 ? uC3 : uC4;
      vColor = c * (1.0 + f * 0.6 + ring * 0.8);
      float tw = 0.6 + 0.4 * sin(uTime * (1.0 + aRand.w * 3.0) + aRand.x * 40.0);
      vAlpha = tw * smoothstep(uDist * 2.6, uDist * 0.7, -mv.z);
    }`;
  const FRAG = `
    uniform float uOpacity;
    varying vec3 vColor;
    varying float vAlpha;
    void main(){
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float a = pow(1.0 - d * 2.0, 1.6);
      gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
    }`;

  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  function shapes() {
    const S = Math.min(W, H) * 0.36;
    const A = new Float32Array(N * 3), B = new Float32Array(N * 3), C = new Float32Array(N * 3), D = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const i3 = i * 3;
      // galaxy: three arms and a bright core
      let rr, ang, y;
      if (Math.random() < 0.14) { rr = Math.pow(Math.random(), 2) * S * 0.3; ang = Math.random() * Math.PI * 2; y = gauss() * S * 0.08; }
      else {
        rr = Math.pow(Math.random(), 0.7) * S * 1.35;
        ang = (i % 3) * (Math.PI * 2 / 3) + (rr / S) * 2.6 + gauss() * 0.55;
        y = gauss() * S * 0.05 * (1.25 - rr / (1.35 * S));
      }
      A[i3] = Math.cos(ang) * rr; A[i3 + 1] = y; A[i3 + 2] = Math.sin(ang) * rr;
      // sphere: a shell with a softer core inside
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const rad = Math.random() < 0.78 ? S * (0.95 + gauss() * 0.035) : S * 0.8 * Math.cbrt(Math.random());
      B[i3] = Math.cos(th) * s * rad; B[i3 + 1] = u * rad; B[i3 + 2] = Math.sin(th) * s * rad;
      // (2,3) torus knot with a fuzzy tube
      const k = Math.random() * Math.PI * 2, kr = 2 + Math.cos(3 * k), ks = S / 3.1, tube = S * 0.075;
      C[i3] = kr * Math.cos(2 * k) * ks + gauss() * tube;
      C[i3 + 1] = kr * Math.sin(2 * k) * ks + gauss() * tube;
      C[i3 + 2] = Math.sin(3 * k) * ks * 1.4 + gauss() * tube;
      // rolling wave sheet
      const wx = (Math.random() - 0.5) * S * 3.2, wz = (Math.random() - 0.5) * S * 3.2;
      D[i3] = wx; D[i3 + 2] = wz;
      D[i3 + 1] = Math.sin(wx / S * 2.2) * Math.cos(wz / S * 1.7) * S * 0.28 + gauss() * S * 0.015;
    }
    return [A, B, C, D];
  }

  function build() {
    builtW = W;
    N = W < 700 ? 24000 : 60000;
    if (points) { scene.remove(points); points.geometry.dispose(); }
    const [A, B, C, D] = shapes();
    const R = new Float32Array(N * 4);
    for (let i = 0; i < N * 4; i++) R[i] = Math.random();
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(A, 3));
    geo.setAttribute('aB', new T.BufferAttribute(B, 3));
    geo.setAttribute('aC', new T.BufferAttribute(C, 3));
    geo.setAttribute('aD', new T.BufferAttribute(D, 3));
    geo.setAttribute('aRand', new T.BufferAttribute(R, 4));
    points = new T.Points(geo, mat);
    points.frustumCulled = false;
    points.quaternion.setFromEuler(new T.Euler(0.5, 0, 0.12));
    points.position.set(W < 700 ? 0 : W * 0.14, W < 700 ? -H * 0.12 : -H * 0.02, 0); // keep clear of the name and menu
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
    camera = new T.PerspectiveCamera(35, 1, 1, 20000);
    uni = {
      uTime: { value: 0 }, uProg: { value: 1 }, uFrom: { value: 0 }, uTo: { value: 0 },
      uSize: { value: 2.2 }, uFlow: { value: 1 }, uAspect: { value: 1 }, uRad: { value: 0.2 },
      uMouseOn: { value: 0 }, uShock: { value: -1 }, uPR: { value: 1 }, uDist: { value: 1000 },
      uPushPx: { value: 80 }, uShockPx: { value: 240 }, uOpacity: { value: 1 },
      uMouse: { value: new T.Vector2() }, uShockPos: { value: new T.Vector2() },
      uC0: { value: new T.Color() }, uC1: { value: new T.Color() }, uC2: { value: new T.Color() },
      uC3: { value: new T.Color() }, uC4: { value: new T.Color() }
    };
    mat = new T.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false });
    dq = new T.Quaternion(); eul = new T.Euler();
    ready = true;
    resize();
    build();
  }

  function recolor() {
    const pal = PAL[themeMode] || PAL.dark;
    ['uC0', 'uC1', 'uC2', 'uC3', 'uC4'].forEach((k, i) => uni[k].value.set(pal[i]));
    const dark = themeMode === 'dark';
    mat.blending = dark ? T.AdditiveBlending : T.NormalBlending;
    uni.uOpacity.value = dark ? 0.34 : 0.55; // additive glow needs a light touch or it washes out to white
    mat.needsUpdate = true;
  }

  function resize() {
    if (!ready) return;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    dist = (H / 2) / Math.tan((35 / 2) * Math.PI / 180);
    camera.near = dist * 0.05; camera.far = dist * 5;
    camera.position.set(0, 0, dist);
    camera.updateProjectionMatrix();
    uni.uDist.value = dist;
    uni.uAspect.value = W / H;
    uni.uPR.value = renderer.getPixelRatio();
    if (points && Math.abs(W - builtW) > 40) build();
  }

  function next(now, x, y) {
    // finish any morph in progress, then head for the next form
    if (now - tM < MORPH_MS) from = to;
    else from = to;
    to = (to + 1) % SHAPES;
    tM = now;
    shockT = now;
    uni.uShockPos.value.set(x, y);
  }

  function refill() {
    active = true;
    loadThree().then(() => {
      if (!ready) init();
      if (!active) return;
      glc.style.display = 'block';
      const now = performance.now();
      lastT = now; seen = ptr.presses || 0;
      nextAuto = now + 6000;
      themeMode = '';
      shockT = now; uni.uShockPos.value.set(0, 0); // open with a soft pulse from the centre
    }).catch(() => console.warn('three.js failed to load'));
  }
  function hide() { active = false; if (glc) glc.style.display = 'none'; }
  function nextShape() { if (ready) next(performance.now(), 0, 0); }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!ready || !active) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    const tm = themeBtn.dataset.mode || 'dark';
    if (tm !== themeMode) { themeMode = tm; recolor(); }

    const mx = (ptr.x / W) * 2 - 1, my = -(ptr.y / H) * 2 + 1;
    if ((ptr.presses || 0) !== seen) { seen = ptr.presses || 0; next(now, mx, my); nextAuto = now + 9000; }
    if (now >= nextAuto) { next(now, 0, 0); nextAuto = now + 7000; } // the nebula always moves on to its next shape; there is no on/off for it

    mouseOn += ((ptr.inside ? 1 : 0) - mouseOn) * (1 - Math.exp(-dt * 6));
    uni.uMouse.value.set(mx, my);
    uni.uMouseOn.value = mouseOn;
    uni.uRad.value = curRad / (H / 2) * 1.15;
    uni.uPushPx.value = curRad * 0.55;
    uni.uTime.value = now / 1000;
    uni.uProg.value = Math.min(1, (now - tM) / MORPH_MS);
    uni.uFrom.value = from; uni.uTo.value = to;
    uni.uShock.value = (now - shockT) / 1000;
    uni.uSize.value = (W < 700 ? 2.0 : 2.3) * fluxSize;
    uni.uFlow.value = fluxFlow;

    // slow turn in space; drag to spin it yourself
    if (ptr.down && ptr.inside) { avY += ptr.vx * 0.02; avX += -ptr.vy * 0.02; }
    const k = Math.exp(-dt * 2); avX *= k; avY *= k;
    eul.set(avX * dt, (0.1 + avY) * dt, 0);
    dq.setFromEuler(eul);
    points.quaternion.premultiply(dq).normalize();

    const follow = 1 - Math.exp(-dt * 3);
    const pcx = ptr.inside ? (ptr.x - W / 2) * 0.06 : 0, pcy = ptr.inside ? (H / 2 - ptr.y) * 0.06 : 0;
    camX += (pcx - camX) * follow; camY += (pcy - camY) * follow;
    camera.position.set(camX, camY, dist);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    drawRing(false);
  }

  return { refill, hide, nextShape, draw, resize, update() {}, step() {}, isDone: () => true };
})();
