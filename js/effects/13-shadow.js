// ---------- effect 13: pinball (bulbs falling through a field of pegs, GPU) ----------
// a staggered lattice of polished pegs, like a pachinko board. dark glass bulbs drop in from the top;
// each strike on a peg makes it flash for an instant, then it falls dark again. a lit bulb is a
// light: the pegs around it throw long soft shadows away from it and catch a glint on the side facing
// it. a struck peg flashes and gives a little, springing back with a short wobble. the cursor (or a
// finger) is a glowing bumper the bulbs bounce off; a press drops a fresh bulb right there.
let shadowLights = 14, shadowSpeed = 1;
const shadow = (() => {
  let ready = false, active = false;
  let T, renderer, scene, cam, glc, mat, uni;
  let lastT = 0, seen = 0, themeMode = '', curOn = 0, hitIdx = 0;
  const NB = 16, NL = NB + 1, NH = 14, NM = 12;   // balls, lights (balls + cursor), peg flashes, motes
  let S = 120, SY = 104, PR = 14, BR = 7, gx = 0, gy = 0;
  const balls = [], motes = [];
  const rnd = (a, b) => a + Math.random() * (b - a);

  const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
  const FRAG = `
    precision highp float;
    uniform vec2 uRes, uG0;
    uniform float uPR, uS, uSY, uR, uBR, uDark;
    uniform vec4 uL[${NL}];      // x, y, intensity, reach
    uniform vec4 uV[${NL}];      // velocity (px/s) for the motion streak, ball radius
    uniform vec3 uH[${NH}];      // a peg just struck: x, y (at rest), flash
    uniform vec2 uHO[${NH}];     // how far that peg is pushed out of place as it springs back
    uniform vec4 uM[${NM}];      // drifting motes: x, y, size, alpha
    uniform vec3 uTint;
    // the peg lattice: rows SY apart, every other row shifted by half a step
    vec2 pegAt(float row, float col){
      float off = mod(row, 2.0) * 0.5 * uS;
      return uG0 + vec2(col * uS + off, row * uSY);
    }
    vec2 nearestPeg(vec2 p){
      float r0 = floor((p.y - uG0.y) / uSY + 0.5);
      vec2 best = vec2(1e5); float bd = 1e9;
      for (int k = -1; k <= 1; k++) {
        float row = r0 + float(k);
        float off = mod(row, 2.0) * 0.5 * uS;
        float col = floor((p.x - uG0.x - off) / uS + 0.5);
        vec2 c = pegAt(row, col);
        float d = dot(p - c, p - c);
        if (d < bd) { bd = d; best = c; }
      }
      return best;
    }
    void main(){
      vec2 p = vec2(gl_FragCoord.x, uRes.y * uPR - gl_FragCoord.y) / uPR;
      vec2 c = nearestPeg(p);
      float hit = 0.0;
      for (int k = 0; k < ${NH}; k++) {
        vec3 H = uH[k];
        if (H.z > 0.001 && length(c - H.xy) < 1.0) { c += uHO[k]; hit = max(hit, H.z); }
      }
      vec2 dp = p - c; float dpeg = length(dp);
      float inPeg = smoothstep(uR + 0.9, uR - 0.9, dpeg);
      // the peg as a little sphere: its surface normal at this pixel
      vec2 q = dp / uR; float qq = clamp(dot(q, q), 0.0, 1.0);
      vec3 n3 = normalize(vec3(q, sqrt(1.0 - qq) + 0.001));
      float light = 0.0, shade = 0.0, glow = 0.0, diff = 0.0, spec = 0.0, bulb = 0.0, bdrop = 0.0;
      vec3 bulbCol = vec3(0.0);
      bool dk = uDark > 0.5;
      for (int i = 0; i < ${NL}; i++) {
        vec4 L = uL[i];
        vec2 v = p - L.xy; float dv = length(v);
        // the bulb's glass, lit or not
        float br = uV[i].z, lit = uV[i].w;
        if (br > 0.0) {
          float m = smoothstep(br + 0.8, br - 0.8, dv);
          if (m > 0.0) {
            vec2 bq = v / br; vec3 bn = normalize(vec3(bq, sqrt(max(1.0 - dot(bq, bq), 0.0)) + 0.001));
            float gl = pow(max(dot(bn, normalize(vec3(-0.5, -0.6, 0.8))), 0.0), 30.0);   // a window glint
            vec3 off, on;
            if (dk) {
              off = vec3(0.035) + vec3(0.1) * pow(1.0 - bn.z, 2.0) + vec3(0.35) * gl;
              on = mix(uTint, vec3(1.0), 0.75) * (1.4 + 1.2 * bn.z);
            } else {
              // on paper: clear glass with a darker edge; lit, it turns white hot with a cool rim
              off = vec3(0.86, 0.865, 0.87) - vec3(0.34) * pow(1.0 - bn.z, 1.6) + vec3(0.2) * gl;
              on = mix(vec3(0.62, 0.74, 0.95), vec3(1.0), smoothstep(0.0, 0.8, bn.z));
            }
            bulbCol = mix(bulbCol, mix(off, on, lit), m); bulb = max(bulb, m);
          }
          bdrop = max(bdrop, smoothstep(br * 1.7, br * 0.6, length(v - vec2(br * 0.28, br * 0.4))));   // a soft drop shadow on paper
        }
        if (L.z <= 0.001) continue;
        float R = L.w, qd = dv / R;
        if (qd > 7.0) continue;
        float fall = L.z / (1.0 + qd * qd * 2.4) * exp(-qd * 0.3);
        // shadows: each peg near the ball blocks a wedge of its light
        float vis = 1.0;
        float lr = floor((L.y - uG0.y) / uSY + 0.5);
        for (int a = -1; a <= 1; a++) {
          float row = lr + float(a);
          float off = mod(row, 2.0) * 0.5 * uS;
          float lc = floor((L.x - uG0.x - off) / uS + 0.5);
          for (int b = -1; b <= 1; b++) {
            vec2 ac = pegAt(row, lc + float(b)) - L.xy;
            float da = length(ac);
            if (da < uR * 1.05) continue;
            float t = dot(ac, v) / max(dv, 1e-3);
            if (t <= 0.0 || dv < da - uR * 0.5) continue;
            float perp = abs(v.x * ac.y - v.y * ac.x) / max(dv, 1e-3);
            float pen = 0.7 + (dv - da) * 0.045;
            vis *= 1.0 - 0.92 * smoothstep(uR + pen, uR - pen * 0.4, perp);
          }
        }
        light += fall * vis; shade += fall * (1.0 - vis);
        // the ball itself: a hot core, a halo, and a short streak along its path
        vec2 vel = uV[i].xy;
        float sp = length(vel);
        float streak = 0.0;
        if (sp > 1.0 && br > 0.0) {
          vec2 dir = vel / sp; float len = min(sp * 0.045, br * 7.0);
          float along = clamp(dot(v, -dir), 0.0, len);
          float dl = length(v + dir * along);
          streak = smoothstep(br * 1.1, 0.0, dl) * (1.0 - along / max(len, 1e-3)) * 0.55;
        }
        glow += L.z * (exp(-dv / (br * 2.2 + 4.0)) * 0.6 + streak);
        // the peg's lit side and its glint
        vec2 lv = L.xy - c; float dl2 = length(lv);
        vec3 ld = normalize(vec3(lv, uR * 2.4));
        float f2 = L.z / (1.0 + (dl2 / R) * (dl2 / R) * 2.4);
        diff += max(dot(n3, ld), 0.0) * f2;
        vec3 h = normalize(ld + vec3(0.0, 0.0, 1.0));
        spec += pow(max(dot(n3, h), 0.0), 60.0) * f2 * 2.2;
      }
      float rim = smoothstep(1.3, 0.0, abs(dpeg - uR)) * 0.08;
      vec3 col;
      if (dk) {
        col = uTint * light * 0.4;
        // pegs have no glow of their own: dark polished metal that is only lit by a bulb's flash nearby
        float sheen = pow(max(dot(n3, normalize(vec3(-0.35, -0.45, 1.8))), 0.0), 40.0);
        vec3 peg = vec3(0.012) * (0.5 + n3.z) + vec3(rim * 0.6) + vec3(0.07) * sheen
                 + uTint * diff * 0.28 + mix(uTint, vec3(1.0), 0.6) * spec * 0.55;
        col = mix(col, peg, inPeg);
        col += mix(uTint, vec3(1.0), 0.55) * glow;
        col = mix(col, bulbCol, bulb);
        for (int k = 0; k < ${NM}; k++) {
          vec4 M = uM[k];
          col += mix(uTint, vec3(1.0), 0.4) * smoothstep(M.z, M.z * 0.5, length(p - M.xy)) * M.w;
        }
        col = 1.0 - exp(-col * 1.25);
      } else {
        // light mode, like a white board under a lamp: the paper brightens around a lit bulb, the pegs'
        // shadows fall across it in soft grey, and pegs and bulbs sit on it as pale objects with drop shadows
        vec3 paper = vec3(0.947, 0.947, 0.94);
        float la = 1.0 - exp(-light * 0.9), sa = 1.0 - exp(-shade * 1.3);
        col = paper * (1.0 - 0.3 * sa);
        col = mix(col, vec3(1.0, 0.997, 0.985), la * 0.6);
        col = mix(col, vec3(0.72, 0.82, 0.98), clamp(glow * 0.22, 0.0, 0.45));     // a cool aura around a lit bulb
        float pdrop = smoothstep(uR * 1.7, uR * 0.6, length(dp - vec2(uR * 0.28, uR * 0.4)));
        col *= 1.0 - 0.16 * max(pdrop * (1.0 - inPeg), bdrop * (1.0 - bulb));
        // the peg: near-white porcelain, brightened only by a bulb's flash nearby
        float amb = 0.86 + 0.14 * max(dot(n3, normalize(vec3(-0.4, -0.5, 0.8))), 0.0);
        vec3 peg = vec3(1.0, 1.0, 0.995) * amb * (1.0 - 0.14 * pow(1.0 - n3.z, 2.0)) + vec3(diff * 0.06 + spec * 0.35);
        col = mix(col, clamp(peg, 0.0, 1.0), inPeg);
        col = mix(col, bulbCol, bulb);
        for (int k = 0; k < ${NM}; k++) {
          vec4 M = uM[k];
          col -= vec3(0.05) * smoothstep(M.z, M.z * 0.5, length(p - M.xy)) * M.w;
        }
      }
      gl_FragColor = vec4(col, 1.0);
    }`;

  function init() {
    T = window.THREE;
    glc = document.createElement('canvas');
    glc.setAttribute('aria-hidden', 'true');
    glc.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:none;z-index:1;pointer-events:none;';
    cvs.parentNode.insertBefore(glc, cvs);
    renderer = new T.WebGLRenderer({ canvas: glc, antialias: false, alpha: false });
    uni = {
      uRes: { value: new T.Vector2(1, 1) }, uG0: { value: new T.Vector2() }, uPR: { value: 1 },
      uS: { value: 120 }, uSY: { value: 104 }, uR: { value: 14 }, uBR: { value: 7 }, uDark: { value: 1 },
      uTint: { value: new T.Color(0.8, 0.88, 1.0) },
      uL: { value: Array.from({ length: NL }, () => new T.Vector4()) },
      uV: { value: Array.from({ length: NL }, () => new T.Vector4()) },
      uH: { value: Array.from({ length: NH }, () => new T.Vector3()) },
      uHO: { value: Array.from({ length: NH }, () => new T.Vector2()) },
      uM: { value: Array.from({ length: NM }, () => new T.Vector4()) }
    };
    mat = new T.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG, depthTest: false });
    scene = new T.Scene();
    scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat));
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    for (let i = 0; i < NB; i++) balls.push({ x: 0, y: 0, vx: 0, vy: 0, b: rnd(0.85, 1.1), lit: 0 });
    for (let i = 0; i < NM; i++) motes.push({ x: Math.random(), y: Math.random(), vy: rnd(0.004, 0.02), s: rnd(5, 16), a: rnd(0.04, 0.22), ph: rnd(0, 6.28) });
    ready = true;
    resize();
  }

  function resize() {
    if (!ready) return;
    renderer.setPixelRatio(Math.min(1.5, glDPR()));
    renderer.setSize(W, H, false);
    uni.uRes.value.set(W, H); uni.uPR.value = renderer.getPixelRatio();
    // fewer, larger pegs: about five or six across
    S = Math.round(Math.max(78, Math.min(150, Math.min(W, H) * (W < 700 ? 0.24 : 0.17))));
    SY = Math.round(S * 0.86); PR = S * 0.12; BR = PR;   // bulbs the same size as the pegs
    gx = (W / 2) % S; gy = SY * 0.75;
    uni.uS.value = S; uni.uSY.value = SY; uni.uR.value = PR; uni.uBR.value = BR;
    uni.uG0.value.set(gx, gy);
  }

  function drop(b, x, y) {
    b.x = x == null ? rnd(W * 0.08, W * 0.92) : x;
    b.y = y == null ? -rnd(20, H * 0.6) : y;       // staggered entries so they don't arrive as a pack
    b.vx = rnd(-30, 30); b.vy = rnd(0, 40); b.lit = 0;   // every bulb enters dark
  }
  function refill() {
    active = true;
    loadThree().then(() => {
      if (!ready) init();
      if (!active) return;
      glc.style.display = 'block';
      lastT = performance.now(); seen = ptr.presses || 0; themeMode = '';
      resize();
      balls.forEach((b, i) => drop(b, null, -20 - i * H * 0.14));
    }).catch(() => console.warn('three.js failed to load'));
  }
  function hide() { active = false; if (glc) glc.style.display = 'none'; }

  const pegX = (row, col) => gx + col * S + (((row % 2) + 2) % 2) * 0.5 * S;
  // a struck peg: it flashes, gets knocked a little away from the ball and springs back with a wobble
  const springs = Array.from({ length: NH }, () => ({ ox: 0, oy: 0, vx: 0, vy: 0 }));
  function flashPeg(x, y, amt, nx, ny) {
    const H3 = uni.uH.value;
    let k = -1;
    for (let j = 0; j < NH; j++) if (H3[j].z > 0.02 && Math.abs(H3[j].x - x) < 1 && Math.abs(H3[j].y - y) < 1) { k = j; break; }
    if (k < 0) { k = hitIdx; hitIdx = (hitIdx + 1) % NH; H3[k].set(x, y, 0); springs[k].ox = springs[k].oy = springs[k].vx = springs[k].vy = 0; }
    H3[k].z = Math.max(H3[k].z, amt);
    const kick = PR * 9 * amt;                               // pushed away from the ball
    springs[k].vx -= nx * kick; springs[k].vy -= ny * kick;
  }

  // physics: fixed steps from the main loop (120 per second)
  function step() {
    if (!ready || !active) return;
    const dt = 1 / 120, g = H * 1.05 * (0.35 + 0.65 * shadowSpeed), n = Math.round(shadowLights);
    const rr = PR + BR, cur = ptr.inside && (ptr.type === 'mouse' || ptr.down), bump = BR * 4.5;
    for (let i = 0; i < n; i++) {
      const b = balls[i];
      b.vy += g * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      // the pegs around the ball
      const r0 = Math.round((b.y - gy) / SY);
      for (let a = -1; a <= 1; a++) {
        const row = r0 + a, py = gy + row * SY;
        if (Math.abs(b.y - py) > rr) continue;
        const off = (((row % 2) + 2) % 2) * 0.5 * S, c0 = Math.round((b.x - gx - off) / S);
        for (let k = -1; k <= 1; k++) {
          const px = pegX(row, c0 + k), dx = b.x - px, dy = b.y - py, d2 = dx * dx + dy * dy;
          if (d2 >= rr * rr || d2 === 0) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
          b.x = px + nx * rr; b.y = py + ny * rr;                 // out of the peg
          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) {
            const e = 0.62;                                        // a lively bounce, losing a little each time
            b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny;
            b.vx += rnd(-12, 12);                                  // no two drops take the same path
            const hard = Math.min(1, -vn / (H * 0.9));
            flashPeg(px, py, Math.max(0.25, hard), nx, ny);
            b.lit = Math.min(1, Math.max(b.lit, 0.6 + hard * 0.8));       // a flash only at the moment of the strike
          }
        }
      }
      // the cursor is a round bumper
      if (cur) {
        const dx = b.x - ptr.x, dy = b.y - ptr.y, d2 = dx * dx + dy * dy, rb = bump + BR;
        if (d2 < rb * rb && d2 > 0) {
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
          b.x = ptr.x + nx * rb; b.y = ptr.y + ny * rb;
          if (vn < 0) { b.vx -= 1.9 * vn * nx; b.vy -= 1.9 * vn * ny; b.vx += nx * 60; b.vy += ny * 60; }
        }
      }
      // side walls
      if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx) * 0.7; }
      if (b.x > W - BR) { b.x = W - BR; b.vx = -Math.abs(b.vx) * 0.7; }
      const vmax = H * 1.6, sp = Math.hypot(b.vx, b.vy);
      if (sp > vmax) { b.vx *= vmax / sp; b.vy *= vmax / sp; }
      b.lit *= Math.exp(-dt * 7);                                 // gone again in a blink: dark until the next peg
      if (b.y > H + BR * 6) drop(b);                                // out the bottom, back in at the top
    }
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!ready || !active) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    const tm = themeBtn.dataset.mode || 'dark';
    if (tm !== themeMode) { themeMode = tm; uni.uDark.value = tm === 'dark' ? 1 : 0; }

    // a press drops a fresh ball right there (the one furthest down is recycled)
    if ((ptr.presses || 0) !== seen) {
      seen = ptr.presses || 0;
      const n = Math.round(shadowLights);
      let k = 0; for (let i = 1; i < n; i++) if (balls[i].y > balls[k].y) k = i;
      drop(balls[k], ptr.x, ptr.y); balls[k].vy = 0; balls[k].vx = rnd(-20, 20);
    }

    const reach = S * 0.95, n = Math.round(shadowLights);
    const L = uni.uL.value, V = uni.uV.value;
    for (let i = 0; i < NB; i++) {
      const b = balls[i];
      if (i >= n) { L[i].set(0, 0, 0, 1); V[i].set(0, 0, 0, 0); continue; }
      const lv = b.lit * b.lit * (3 - 2 * b.lit);                  // eased: a bright flare that dies away softly
      L[i].set(b.x, b.y, b.b * lv, reach * (0.6 + 0.4 * lv)); V[i].set(b.vx, b.vy, BR, lv);
    }
    const on = ptr.inside && (ptr.type === 'mouse' || ptr.down);
    curOn += ((on ? 1 : 0) - curOn) * (1 - Math.exp(-dt * 5));
    L[NB].set(ptr.x, ptr.y, 0.7 * curOn, reach * 1.1); V[NB].set(0, 0, 0, 0);   // the bumper glows softly, no core

    const H3 = uni.uH.value, HO = uni.uHO.value, fk = Math.exp(-dt * 4);
    for (let k = 0; k < NH; k++) {
      H3[k].z *= fk;
      // a stiff, lightly damped spring: a quick give and a few small wobbles back to rest
      const sp = springs[k], st = Math.min(dt, 1 / 30);
      sp.vx += (-sp.ox * 900 - sp.vx * 14) * st; sp.vy += (-sp.oy * 900 - sp.vy * 14) * st;
      sp.ox += sp.vx * st; sp.oy += sp.vy * st;
      const lim = PR * 0.6, m = Math.hypot(sp.ox, sp.oy);
      if (m > lim) { sp.ox *= lim / m; sp.oy *= lim / m; }
      HO[k].set(sp.ox, sp.oy);
      if (H3[k].z < 0.02 && m < 0.05) H3[k].z = 0.0;
    }
    const M = uni.uM.value;
    motes.forEach((m, k) => {
      m.y += m.vy * dt * (0.5 + shadowSpeed * 0.5);
      if (m.y > 1.05) { m.y -= 1.1; m.x = Math.random(); }
      M[k].set(m.x * W, m.y * H, m.s, m.a * (0.6 + 0.4 * Math.sin(now * 0.0008 + m.ph)));
    });
    renderer.render(scene, cam);
  }

  return { refill, hide, draw, resize, step, update() {}, isDone: () => true };
})();
