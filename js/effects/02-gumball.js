// ---------- effect 02: gumballs ----------
// round candies of mixed sizes: bouncy walls, mass-weighted collisions, same gravity + cursor
function drawRing(pulling) {
  if (!(ptr.inside && (ptr.type === 'mouse' || ptr.down))) return;
  ctx.beginPath();
  ctx.arc(ptr.x, ptr.y, pulling ? curRad * 2.4 : curRad, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.setLineDash(pulling ? [3, 5] : []);
  ctx.strokeStyle = ringColor;
  ctx.stroke();
  ctx.setLineDash([]);
}

// shared three.js loader for the 3D effects
let threeLoading = null;
function loadThree() {
  if (window.THREE) return Promise.resolve();
  if (!threeLoading) threeLoading = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload = res;
    s.onerror = () => { threeLoading = null; rej(new Error('three.js load failed')); };
    document.head.appendChild(s);
  });
  return threeLoading;
}

// glossy 3D gumballs: a cluster held to its centre that turns in space with perspective.
// hover pushes balls out of the cluster; press and drag to spin the whole cluster.
const gum = (() => {
  let ready = false, active = false;
  let T, renderer, scene, camera, group, mesh, glc, hemi;
  let N = 0, dist = 1000, Rc = 200, builtW = 0;
  let p, v, r, m, colIdx, hm, Rv = 600;
  let dq, qi, eul, vec, mtx, col, scl, qId;
  let avX = 0, avY = 0, themeMode = '', lastT = 0, camX = 0, camY = 0;

  function init() {
    T = window.THREE;
    glc = document.createElement('canvas');
    glc.setAttribute('aria-hidden', 'true');
    glc.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:none;z-index:1;pointer-events:none;';
    cvs.parentNode.insertBefore(glc, cvs);
    renderer = new T.WebGLRenderer({ canvas: glc, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setClearColor(0x000000, 0);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(35, 1, 1, 10000);

    // a small studio of soft light panels baked into reflections
    const pm = new T.PMREMGenerator(renderer);
    const env = new T.Scene();
    env.add(new T.Mesh(new T.BoxGeometry(12, 12, 12), new T.MeshBasicMaterial({ color: 0x15171a, side: T.BackSide })));
    const panel = (w, h, x, y, z, k) => {
      const mm = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide }));
      mm.position.set(x, y, z); mm.lookAt(0, 0, 0); env.add(mm);
    };
    panel(6, 3, -2.5, 4.5, 2, 5);
    panel(1.6, 6, 5, 0.5, 1, 2.4);
    panel(4, 2, 0, -5, -2, 0.7);
    panel(3, 3, 0.5, 2, -5, 1.4);
    scene.environment = pm.fromScene(env, 0.03).texture;
    pm.dispose();

    hemi = new T.HemisphereLight(0xffffff, 0x222222, 0.35); scene.add(hemi);
    const key = new T.DirectionalLight(0xffffff, 1.1); key.position.set(-1, 1.4, 1.2); scene.add(key);
    scene.fog = new T.Fog(0x000000, 1, 2);
    group = new T.Group(); scene.add(group);

    dq = new T.Quaternion(); qi = new T.Quaternion(); qId = new T.Quaternion();
    eul = new T.Euler(); vec = new T.Vector3(); mtx = new T.Matrix4(); col = new T.Color(); scl = new T.Vector3();
    ready = true;
    resize();
    build();
  }

  function build() {
    const mn = Math.min(W, H);
    builtW = W;
    Rv = Math.max(W, H) * (W < 700 ? 0.62 : 0.5);   // radius of the spread-out sphere
    const rMin = mn * 0.012, rMax = mn * 0.034;
    N = W < 700 ? 150 : 260;
    if (mesh) { group.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); }
    const geo = W < 700 ? new T.SphereGeometry(1, 22, 16) : new T.SphereGeometry(1, 32, 24);
    const mat = new T.MeshPhysicalMaterial({ roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1 });
    mesh = new T.InstancedMesh(geo, mat, N);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    group.add(mesh);
    p = new Float32Array(N * 3); v = new Float32Array(N * 3); hm = new Float32Array(N * 3);
    r = new Float32Array(N); m = new Float32Array(N); colIdx = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      const t = Math.random();
      r[i] = rMin + (rMax - rMin) * t * t; // more small balls than big ones
      m[i] = r[i] * r[i] * r[i];
      colIdx[i] = i % COLORS.length;
    }
    themeMode = '';
  }

  // new resting spots spread through a big sphere, then burst out to them from the centre
  function scatter() {
    for (let i = 0; i < N; i++) {
      // golden-spiral directions keep the balls evenly apart; the radius bias keeps the sphere readable
      const y = 1 - ((i + 0.5) / N) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.399963;
      const rad = Rv * (0.3 + 0.7 * Math.cbrt(Math.random()));
      hm[i * 3] = Math.cos(th) * rr * rad; hm[i * 3 + 1] = y * rad; hm[i * 3 + 2] = Math.sin(th) * rr * rad;
      p[i * 3] = hm[i * 3] * 0.04; p[i * 3 + 1] = hm[i * 3 + 1] * 0.04; p[i * 3 + 2] = hm[i * 3 + 2] * 0.04;
      v[i * 3] = v[i * 3 + 1] = v[i * 3 + 2] = 0;
    }
  }

  function refill() {
    active = true;
    loadThree().then(() => {
      if (!ready) init();
      else if (Math.abs(W - builtW) > 40) build();
      if (!active) return;
      glc.style.display = 'block';
      lastT = performance.now();
      scatter();
    }).catch(() => console.warn('three.js failed to load'));
  }
  function hide() { active = false; if (glc) glc.style.display = 'none'; }

  function resize() {
    if (!ready) return;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    dist = (H / 2) / Math.tan((35 / 2) * Math.PI / 180); // 1 world unit = 1 css px at z = 0
    camera.near = dist * 0.05; camera.far = dist * 4;
    camera.position.set(0, 0, dist);
    camera.updateProjectionMatrix();
    scene.fog.near = dist * 0.9; scene.fog.far = dist * 2.2;
  }

  function step() {
    if (!ready || !active) return;
    const kh = 0.0035, damp = 0.955, sp = spreadMul;
    const cx = ptr.x - W / 2, cy = H / 2 - ptr.y;
    const hover = ptr.inside && !ptr.down;
    const rad = curRad, gq = group.quaternion, gp = group.position;
    qi.copy(gq).conjugate();
    for (let i = 0; i < N; i++) {
      const i3 = i * 3;
      v[i3] = v[i3] * damp + (hm[i3] * sp - p[i3]) * kh;
      v[i3 + 1] = v[i3 + 1] * damp + (hm[i3 + 1] * sp - p[i3 + 1]) * kh;
      v[i3 + 2] = v[i3 + 2] * damp + (hm[i3 + 2] * sp - p[i3 + 2]) * kh;
      if (hover) {
        vec.set(p[i3], p[i3 + 1], p[i3 + 2]).applyQuaternion(gq).add(gp);
        const f = dist / Math.max(1, dist - vec.z);
        const dx = vec.x * f - cx, dy = vec.y * f - cy, d2 = dx * dx + dy * dy, reach = rad + r[i] * f;
        if (d2 < reach * reach) {
          const d = Math.sqrt(d2) || 1, fall = 1 - d / reach, k = (reach - d) * 0.03;
          vec.set((dx / d) * k + ptr.vx * 0.05 * fall, (dy / d) * k - ptr.vy * 0.05 * fall, k * 0.4).applyQuaternion(qi);
          v[i3] += vec.x; v[i3 + 1] += vec.y; v[i3 + 2] += vec.z;
        }
      }
      p[i3] += v[i3]; p[i3 + 1] += v[i3 + 1]; p[i3 + 2] += v[i3 + 2];
    }
    // ball-to-ball contacts: separate by mass, bounce a little
    const E = 0.25;
    for (let i = 0; i < N; i++) {
      const i3 = i * 3, ri = r[i], mi = m[i];
      for (let j = i + 1; j < N; j++) {
        const j3 = j * 3, rs = ri + r[j];
        const dx = p[j3] - p[i3]; if (dx > rs || dx < -rs) continue;
        const dy = p[j3 + 1] - p[i3 + 1]; if (dy > rs || dy < -rs) continue;
        const dz = p[j3 + 2] - p[i3 + 2];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= rs * rs || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, ov = rs - d, mj = m[j];
        const wi = mj / (mi + mj), wj = mi / (mi + mj);
        p[i3] -= nx * ov * wi; p[i3 + 1] -= ny * ov * wi; p[i3 + 2] -= nz * ov * wi;
        p[j3] += nx * ov * wj; p[j3 + 1] += ny * ov * wj; p[j3 + 2] += nz * ov * wj;
        const vn = (v[j3] - v[i3]) * nx + (v[j3 + 1] - v[i3 + 1]) * ny + (v[j3 + 2] - v[i3 + 2]) * nz;
        if (vn < 0) {
          const J = -(1 + E) * vn / (1 / mi + 1 / mj), ji = J / mi, jj = J / mj;
          v[i3] -= nx * ji; v[i3 + 1] -= ny * ji; v[i3 + 2] -= nz * ji;
          v[j3] += nx * jj; v[j3 + 1] += ny * jj; v[j3 + 2] += nz * jj;
        }
      }
    }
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
      for (let i = 0; i < N; i++) { col.set(COLORS[colIdx[i]]).convertSRGBToLinear(); mesh.setColorAt(i, col); }
      mesh.instanceColor.needsUpdate = true;
      scene.fog.color.set(getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#080808');
      hemi.groundColor.set(tm === 'dark' ? 0x222222 : 0x8a8a86);
    }

    // drag to spin, otherwise a slow turn in space
    if (ptr.down && ptr.inside) { avY += ptr.vx * 0.03; avX += -ptr.vy * 0.03; }
    const k = Math.exp(-dt * 2.2); avX *= k; avY *= k;
    const spin = spinMul; // no on/off for the gumballs: the speed slider (down to 0) is the control
    eul.set(0.05 * spin * dt + avX * dt, 0.22 * spin * dt + avY * dt, 0);
    dq.setFromEuler(eul);
    group.quaternion.premultiply(dq).normalize();

    const follow = 1 - Math.exp(-dt * 3);
    const tx = W < 700 ? 0 : W * 0.06, ty = 0, tz = -Rv * 0.45 * spreadMul;
    group.position.x += (tx - group.position.x) * follow;
    group.position.y += (ty - group.position.y) * follow;
    group.position.z += (tz - group.position.z) * follow;

    const pcx = ptr.inside ? (ptr.x - W / 2) * 0.04 : 0, pcy = ptr.inside ? (H / 2 - ptr.y) * 0.04 : 0;
    camX += (pcx - camX) * follow; camY += (pcy - camY) * follow;
    camera.position.set(camX, camY, dist);
    camera.lookAt(0, 0, 0);

    for (let i = 0; i < N; i++) {
      vec.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      scl.set(r[i], r[i], r[i]);
      mtx.compose(vec, qId, scl);
      mesh.setMatrixAt(i, mtx);
    }
    mesh.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
    if (!ptr.down) drawRing(false);
    cvs.style.cursor = ptr.down && ptr.inside ? 'grabbing' : '';
  }

  return { refill, hide, resize, grid: resize, update() {}, step, draw, isDone: () => true };
})();
