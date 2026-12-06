// ---------- effect 10: time (glass ring over a live clock, GPU + canvas) ----------
// the current time in huge numerals; a glass torus floats over it, refracting and splitting the digits,
// inside a cloud of dust. the ring follows the cursor, a press spins it and shifts the colour.
const timefx = (() => {
  let ready = false, active = false;
  let T, renderer, scene, cam, glc, mat, uni, tex, tc, tctx;
  let lastT = 0, seen = 0, lastStamp = '', pal = 0, nextPal = 0, themeMode = '';
  let clkYaw = 0, clkPit = 0;
  let rx = 0, ry = 0, rz = 0, spin = 0, ringX = 0, ringY = 0, tiltX = 0, tiltY = 0;
  let dust = [];
  const PAL = {
    dark:  ['#3dff6a', '#ff3b2e', '#f4f4f0', '#4d8bff'],
    light: ['#0b9e3c', '#e0321f', '#141414', '#2156d6']
  };

  const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
  const FRAG = `
    precision highp float;
    uniform vec2 uRes, uC, uK0, uRingC;
    uniform float uPR, uR, uT, uK, uDark, uA, uF, uRc, uHa, uMa, uSa;
    uniform mat3 uRot, uRotT, uClk, uClkT;
    uniform vec3 uCol, uInk;
    // ---- analog clock in a tilted 3D plane ----
    float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
    float line(float d, float w){ return 1.0 - smoothstep(w - 0.6, w + 0.6, d); }
    vec2 onPlane(vec2 px, float lift){
      // ray from the eye through this pixel, met with the clock plane raised by 'lift' toward the viewer
      vec3 dir = vec3(px.x - uRes.x * 0.5, -(px.y - uRes.y * 0.5), uF);
      vec3 n = uClk * vec3(0.0, 0.0, -1.0);
      vec3 pc = vec3(uC.x - uRes.x * 0.5, -(uC.y - uRes.y * 0.5), uF) + n * lift;
      float t = dot(pc, n) / dot(dir, n);
      vec3 l = uClkT * (dir * t - pc);
      return l.xy;
    }
    vec2 rot(vec2 p, float a){ return vec2(cos(a) * p.x - sin(a) * p.y, sin(a) * p.x + cos(a) * p.y); }
    // tapered blade along +y: x = coverage, y = which facet (left/right of the ridge)
    vec2 blade(vec2 p, float ang, float len, float tail, float w0){
      vec2 q = rot(p, ang);
      float w = q.y > 0.0 ? w0 * (1.0 - q.y / len) : w0 * (1.0 + q.y / tail * 0.6);
      float sd = max(abs(q.x) - w, max(q.y - len, -q.y - tail));
      return vec2(1.0 - smoothstep(-0.7, 0.7, sd), q.x);
    }
    float bar(vec2 p, float ang, float len, float tail, float w){
      vec2 q = rot(p, ang);
      return line(seg(q, vec2(0.0, -tail), vec2(0.0, len)), w);
    }
    float disc(vec2 p, float r){ return 1.0 - smoothstep(r - 0.7, r + 0.7, length(p)); }
    vec4 over(vec4 dst, vec3 c, float a){ return vec4(c * a + dst.rgb * (1.0 - a), a + dst.a * (1.0 - a)); }
    // only the three hands: solid blades floating at different heights, with depth and shadow
    vec4 clock(vec2 px){
      vec4 o = vec4(0.0);
      float hs = uRc * 0.04, ms = uRc * 0.085, ss = uRc * 0.13, th = uRc * 0.03;
      float hl = uRc * 0.55, ml = uRc * 0.85, hw = uRc * 0.075, mw = uRc * 0.06, sw = uRc * 0.014;
      vec3 top = uInk;
      vec3 low = uDark > 0.5 ? uInk * 0.62 : uInk + vec3(0.2);
      vec3 side = uDark > 0.5 ? uInk * 0.32 : uInk * 0.55;
      // soft shadows on the invisible dial (visible on a light page)
      vec2 p0 = onPlane(px, 0.0);
      float sh = blade(p0 - vec2(hs, -hs) * 0.5, uHa, hl, uRc * 0.12, hw).x
               + blade(p0 - vec2(ms, -ms) * 0.5, uMa, ml, uRc * 0.12, mw).x
               + bar(p0 - vec2(ss, -ss) * 0.5, uSa, uRc * 0.9, uRc * 0.18, sw) * 0.6;
      o = over(o, vec3(0.0), clamp(sh, 0.0, 1.0) * (uDark > 0.5 ? 0.0 : 0.12));
      // hour hand: sides first, then the faceted top
      for (int i = 0; i < 3; i++) o = over(o, side, blade(onPlane(px, hs - th * (1.0 - float(i) / 3.0)), uHa, hl, uRc * 0.12, hw).x);
      vec2 bh = blade(onPlane(px, hs), uHa, hl, uRc * 0.12, hw);
      o = over(o, bh.y > 0.0 ? top : low, bh.x);
      // minute hand
      for (int i = 0; i < 3; i++) o = over(o, side, blade(onPlane(px, ms - th * (1.0 - float(i) / 3.0)), uMa, ml, uRc * 0.12, mw).x);
      vec2 bm = blade(onPlane(px, ms), uMa, ml, uRc * 0.12, mw);
      o = over(o, bm.y > 0.0 ? top : low, bm.x);
      // hub post
      for (int i = 0; i < 4; i++) o = over(o, side * 0.8, disc(onPlane(px, ms + (ss - ms) * float(i) / 4.0), uRc * 0.045));
      // second hand and its cap, in the accent colour
      o = over(o, uCol * 0.55, bar(onPlane(px, ss - th * 0.4), uSa, uRc * 0.9, uRc * 0.18, sw));
      vec2 ps = onPlane(px, ss);
      o = over(o, uCol, bar(ps, uSa, uRc * 0.9, uRc * 0.18, sw));
      o = over(o, uCol * 0.6, disc(ps, uRc * 0.035));
      o = over(o, uCol, disc(onPlane(px, ss + th * 0.3), uRc * 0.035));
      return o;
    }
    // ---- glass ring ----
    float sdT(vec3 p){ vec2 q = vec2(length(p.xz) - uR, p.y); return length(q) - uT; }
    vec3 env(vec3 r){
      // a dark studio with two soft boxes and a floor glow
      float top = smoothstep(0.25, 0.75, r.y) * smoothstep(0.95, 0.15, abs(r.x));
      float side = smoothstep(0.35, 0.85, -r.x) * smoothstep(0.8, 0.1, abs(r.y));
      float rim = smoothstep(0.75, 0.98, r.x) * 0.35;
      float floorg = smoothstep(-0.4, -0.9, r.y) * 0.12;
      float e = top * 1.4 + side * 0.9 + rim + floorg;
      return uDark > 0.5 ? vec3(e) : vec3(0.93 - e * 0.55 + top * 0.6);
    }
    void main(){
      vec2 px = vec2(gl_FragCoord.x, uRes.y * uPR - gl_FragCoord.y) / uPR;
      vec4 ck = clock(px) * uA;
      vec3 pre = ck.rgb;
      float alpha = ck.a;
      vec2 d = px - uRingC;
      if (length(d) < uR + uT + 2.0) {
        float far = (uR + uT) * 2.2;
        vec3 ro = uRot * vec3(d.x, -d.y, -far), rd = uRot * vec3(0.0, 0.0, 1.0);
        float t = 0.0; bool hit = false;
        for (int i = 0; i < 80; i++) {
          float sd = sdT(ro + rd * t);
          if (sd < 0.25) { hit = true; break; }
          t += sd;
          if (t > far * 2.0) break;
        }
        if (hit) {
          vec3 p = ro + rd * t;
          vec2 e = vec2(0.35, 0.0);
          vec3 n = normalize(vec3(sdT(p + e.xyy) - sdT(p - e.xyy), sdT(p + e.yxy) - sdT(p - e.yxy), sdT(p + e.yyx) - sdT(p - e.yyx)));
          vec3 nw = uRotT * n;
          vec3 v = vec3(0.0, 0.0, 1.0);
          float cosi = clamp(abs(dot(v, nw)), 0.0, 1.0);
          float F = 0.04 + 0.96 * pow(1.0 - cosi, 5.0);          // Schlick fresnel
          vec2 off = vec2(nw.x, -nw.y) * uT * uK;
          vec4 cr = clock(px + off * 1.0) * uA, cg = clock(px + off * 1.08) * uA, cb = clock(px + off * 1.16) * uA;
          vec3 bent = vec3(cr.r, cg.g, cb.b);
          float ba = clamp(max(max(cr.a, cg.a), cb.a), 0.0, 1.0);
          // thicker glass near the tube centre absorbs a little and tints cool
          float thick = cosi;
          vec3 tint = mix(vec3(1.0), vec3(0.82, 0.93, 1.0), thick * 0.6);
          vec3 refl = env(reflect(v, nw));
          vec3 spec = vec3(pow(max(dot(reflect(v, nw), normalize(vec3(-0.45, 0.7, -0.55))), 0.0), 120.0) * 2.2);
          // edges facing away read dark, like real glass against a dark room
          float edge = smoothstep(0.35, 0.0, cosi);
          // premultiplied layers: bent clock seen through the glass, a faint body, then reflections on top
          vec3 bodyC = uDark > 0.5 ? vec3(0.55, 0.62, 0.7) : vec3(0.35, 0.4, 0.45);
          float bodyA = 0.04 + edge * 0.4;
          vec3 p1 = bent * tint;                       // already premultiplied by coverage
          float a1 = ba;
          p1 = p1 * (1.0 - bodyA) + bodyC * bodyA * (uDark > 0.5 ? 0.25 : 1.0);
          a1 = a1 + bodyA * (1.0 - a1);
          vec3 R = (refl * F * 1.4 + spec);
          float ra = clamp(max(max(R.r, R.g), R.b), 0.0, 1.0);
          if (uDark < 0.5) {
            // on a light page: a clear body, darker rims where light skims the edge, bright glints
            float dk = clamp(edge * 0.55 + F * 0.25, 0.0, 0.8);
            float wt = clamp(spec.r * 0.9, 0.0, 1.0);
            p1 = bent * tint + vec3(0.25, 0.28, 0.32) * dk * (1.0 - ba);
            a1 = ba + dk * (1.0 - ba);
            R = vec3(1.0) * wt; ra = wt;
          }
          pre = p1 * (1.0 - ra) + R;
          alpha = clamp(a1 + ra * (1.0 - a1), 0.0, 1.0);
          if (alpha > 0.003) { gl_FragColor = vec4(clamp(pre / alpha, 0.0, 1.0), alpha); return; }
        }
      }
      if (alpha < 0.003) discard;
      gl_FragColor = vec4(pre / alpha, alpha);
    }`;

  class Dust {
    constructor() { this.reset(true); }
    reset() {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const r = 1.1 + Math.pow(Math.random(), 0.9) * 2.4;
      this.x = Math.cos(th) * s * r; this.y = u * r * 0.8; this.z = Math.sin(th) * s * r;
      this.size = 0.7 + Math.pow(Math.random(), 3) * 3.6;
      this.bubble = this.size > 3.0;                 // the big ones read as glass beads
      this.vx = this.vy = 0; this.ox = 0; this.oy = 0;
      this.ph = Math.random() * 6.283;
    }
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
    tc = document.createElement('canvas'); tctx = tc.getContext('2d');
    uni = {
      uRes: { value: new T.Vector2(1, 1) }, uC: { value: new T.Vector2() }, uRingC: { value: new T.Vector2() }, uK0: { value: new T.Vector2() },
      uF: { value: 1000 }, uRc: { value: 200 }, uHa: { value: 0 }, uMa: { value: 0 }, uSa: { value: 0 },
      uClk: { value: new T.Matrix3() }, uClkT: { value: new T.Matrix3() }, uInk: { value: new T.Color() },
      uPR: { value: 1 }, uR: { value: 100 }, uT: { value: 30 }, uK: { value: 1.4 }, uDark: { value: 1 }, uA: { value: 0.42 },
      uRot: { value: new T.Matrix3() }, uRotT: { value: new T.Matrix3() },
      uCol: { value: new T.Color() }, uGlass: { value: new T.Color() }
    };
    mat = new T.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false });
    scene = new T.Scene();
    scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat));
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    ready = true;
    resize();
  }

  const layout = () => {
    const mobile = W < 700;
    return { mobile, cx: mobile ? W * 0.5 : W * 0.63, cy: mobile ? H * 0.66 : H * 0.5,
      fs: mobile ? Math.min(W * 0.4, H * 0.24) : Math.min(H * 0.33, W * 0.22),   // clock radius
      R: Math.min(W, H) * (mobile ? 0.15 : 0.13) * timeRing };
  };

  function paintClock(force) {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0'), ss = String(d.getSeconds()).padStart(2, '0');
    const stamp = hh + mm + ss + W + 'x' + H;
    if (!force && stamp === lastStamp) return;
    lastStamp = stamp;
    const L = layout();
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.clearRect(0, 0, tc.width, tc.height);
    tctx.fillStyle = '#fff';
    tctx.textAlign = 'center'; tctx.textBaseline = 'middle';
    tctx.font = `800 ${L.fs}px "Unbounded", "Archivo Black", "Arial Black", sans-serif`;
    const blink = d.getMilliseconds() < 500 || true;
    const colon = d.getSeconds() % 2 === 0 ? ':' : ' ';
    // fixed-width layout so the numerals don't jump when a digit changes
    const cw = tctx.measureText('0').width * 1.0, gap = cw * 0.38;
    const total = cw * 4 + gap;
    let x = L.cx - total / 2 + cw / 2;
    const chars = [hh[0], hh[1], colon, mm[0], mm[1]];
    chars.forEach((c, i) => {
      if (i === 2) { tctx.fillText(c, x - cw / 2 + gap / 2, L.cy - L.fs * 0.04); x += gap; return; }
      tctx.fillText(c, x, L.cy); x += cw;
    });
    tctx.font = `500 ${Math.max(11, L.fs * 0.07)}px "IBM Plex Mono", ui-monospace, Menlo, monospace`;
    tctx.fillText(`${ss} SEC · ${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`, L.cx, L.cy + L.fs * 0.62);
    tex.needsUpdate = true;
  }

  function resize() {
    if (!ready) return;
    renderer.setSize(W, H, false);
    uni.uRes.value.set(W, H); uni.uPR.value = renderer.getPixelRatio();
    uni.uF.value = H * 1.3;
  }

  function refill() {
    active = true;
    if (!dust.length) for (let i = 0; i < (W < 700 ? 600 : 1300); i++) dust.push(new Dust());
    loadThree().then(() => {
      if (!ready) init();
      if (!active) return;
      glc.style.display = 'block';
      const now = performance.now();
      lastT = now; seen = ptr.presses || 0; themeMode = ''; nextPal = now + 9000;
      const L = layout(); ringX = L.cx; ringY = L.cy; spin = 3;
    }).catch(() => console.warn('three.js failed to load'));
  }
  function hide() { active = false; if (glc) glc.style.display = 'none'; }
  function shift() {
    pal = (pal + 1) % 4; spin = 6;
    for (const p of dust) { const r = Math.hypot(p.x, p.y, p.z) || 1; p.vx += p.x / r * 0.06; p.vy += p.y / r * 0.06; }
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!ready || !active) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    const tm = themeBtn.dataset.mode || 'dark', dark = tm === 'dark';
    if ((ptr.presses || 0) !== seen) { seen = ptr.presses || 0; shift(); nextPal = now + 12000; }
    if (autoRotate && now >= nextPal) { shift(); nextPal = now + 9000; }
    const col = (PAL[tm] || PAL.dark)[pal];
    uni.uCol.value.set(col);
    uni.uGlass.value.set(dark ? '#ffffff' : '#2a2a2a');
    uni.uDark.value = dark ? 1 : 0;
    uni.uK.value = timeRefract;
    uni.uA.value = 0.92;
    // hands: smooth sweep, local time
    const dd = new Date(), sec = dd.getSeconds() + dd.getMilliseconds() / 1000, min = dd.getMinutes() + sec / 60, hrs = (dd.getHours() % 12) + min / 60;
    uni.uSa.value = sec / 60 * Math.PI * 2; uni.uMa.value = min / 60 * Math.PI * 2; uni.uHa.value = hrs / 12 * Math.PI * 2;
    uni.uInk.value.set(dark ? '#e9e9e4' : '#1a1a1a');

    const L = layout();
    // the lens drifts toward the cursor and leans into the motion
    const follow = 1 - Math.exp(-dt * 3.5);
    const tx = ptr.inside ? ptr.x : L.cx + Math.sin(now * 0.0004) * L.fs * 0.9;
    const ty = ptr.inside ? ptr.y : L.cy + Math.sin(now * 0.00057) * L.fs * 0.12;
    const vx = (tx - ringX), vy = (ty - ringY);
    ringX += vx * follow; ringY += vy * follow;
    tiltX += ((Math.max(-0.6, Math.min(0.6, vy * 0.004))) - tiltX) * follow;
    tiltY += ((Math.max(-0.6, Math.min(0.6, -vx * 0.004))) - tiltY) * follow;
    spin *= Math.exp(-dt * 1.2);
    rz += dt * 0.12;
    ry += dt * (0.55 + spin);
    // ring: stand it up facing the viewer, spin about its vertical axis, plus tilt from motion
    // the ring tumbles slowly about the vertical, so it turns from a full hoop to a thin edge and back
    const m4 = new T.Matrix4().makeRotationY(ry * 0.45 + tiltY)
      .multiply(new T.Matrix4().makeRotationX(Math.PI / 2 + 0.5 + tiltX))
      .multiply(new T.Matrix4().makeRotationZ(rz * 0.3));
    const m3 = new T.Matrix3().setFromMatrix4(m4);    // local -> screen
    uni.uRotT.value.copy(m3);
    uni.uRot.value.copy(m3).transpose();             // screen -> local
    uni.uRingC.value.set(ringX, ringY);
    uni.uC.value.set(L.cx, L.cy); uni.uRc.value = L.fs;
    // the clock face leans toward the cursor, or sways slowly on its own
    const cyaw = ptr.inside ? Math.max(-0.5, Math.min(0.5, (ptr.x - L.cx) / W * 1.2)) : Math.sin(now * 0.00035) * 0.3;
    const cpit = ptr.inside ? Math.max(-0.4, Math.min(0.4, (ptr.y - L.cy) / H * 1.0)) : Math.sin(now * 0.00027) * 0.18;
    clkYaw += (cyaw - clkYaw) * follow; clkPit += (cpit - clkPit) * follow;
    const cm = new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(-clkPit, clkYaw, 0)));
    uni.uClk.value.copy(cm); uni.uClkT.value.copy(cm).transpose();
    uni.uR.value = L.R; uni.uT.value = L.R * 0.3;
    renderer.render(scene, cam);

    // dust around the clock
    const S = L.fs * 0.62, cs = Math.cos(now * 0.00008), sn = Math.sin(now * 0.00008), camD = 6;
    const hr = curRad;
    const c0 = new T.Color(col);
    const base = `${Math.round(c0.r * 255)},${Math.round(c0.g * 255)},${Math.round(c0.b * 255)}`;
    if (dark) ctx.globalCompositeOperation = 'lighter';
    for (const p of dust) {
      p.vx *= 0.94; p.vy *= 0.94;
      p.ox += p.vx; p.oy += p.vy; p.ox *= 0.985; p.oy *= 0.985;
      const x = p.x * cs + p.z * sn, z = -p.x * sn + p.z * cs;
      const f = camD / (camD - z);
      let sx = L.cx + (x + p.ox) * S * f, sy = L.cy - (p.y + p.oy) * S * f;
      if (ptr.inside) {
        const dx = sx - ptr.x, dy = sy - ptr.y, dd = Math.hypot(dx, dy);
        if (dd < hr) { const k = (1 - dd / hr); p.vx += dx / (dd || 1) * k * 0.02; p.vy -= dy / (dd || 1) * k * 0.02; }
      }
      const a = (0.25 + 0.75 * (z + 4) / 8) * (0.7 + 0.3 * Math.sin(now * 0.002 + p.ph));
      const r = p.size * f * 0.8;
      if (p.bubble) {
        ctx.strokeStyle = dark ? `rgba(255,255,255,${a * 0.55})` : `rgba(20,20,20,${a * 0.45})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(sx, sy, r * 1.4, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = dark ? `rgba(255,255,255,${a * 0.7})` : `rgba(20,20,20,${a * 0.5})`;
        ctx.beginPath(); ctx.arc(sx - r * 0.45, sy - r * 0.45, r * 0.35, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = (p.ph > 3.6 ? (dark ? `rgba(255,255,255,${a})` : `rgba(20,20,20,${a})`) : `rgba(${base},${a})`);
        ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  return { refill, hide, shift, draw, resize, update() {}, step() {}, isDone: () => true };
})();
