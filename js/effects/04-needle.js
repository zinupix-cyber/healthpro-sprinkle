// ---------- effect 04: needles (3D, three.js) ----------
// a sphere of radial needles that follows the cursor; press to burst it into a deep 3D field,
// press again to pull everything back into the sphere where you pressed.
const needle = (() => {
  const PAL = {
    dark:  ['#2FE3A8', '#17A57F', '#F3D9BA', '#E7A57E', '#A9D2FF', '#7A5442'],
    light: ['#0E9F77', '#0A7A5B', '#C48A5C', '#B5653E', '#3F6FD1', '#3B2A22']
  };
  const WEIGHTS = [0.3, 0.18, 0.18, 0.1, 0.09, 0.15];
  let ready = false, active = false;
  let T, renderer, scene, camera, mesh, glc, hemi;
  let N = 0, dist = 1000, Rs = 100, lenBase = 100, thBase = 2;
  let dLoc, qLoc, ePos, qBur, lS, lE, tS, tE, dly, off, colIdx;
  let mode = 'sphere', tMode = 0, seen = 0, nextAuto = Infinity, lastT = 0, themeMode = '';
  let cX = 0, cY = 0, avX = 0, avY = 0, camX = 0, camY = 0;
  let qSphere, qField, dq, eul, vS, vB, pos, q, qS, qB, scl, mtx, col;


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
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(35, 1, 1, 10000);
    hemi = new T.HemisphereLight(0xffffff, 0x1c2a33, 0.6);
    scene.add(hemi);
    const key = new T.DirectionalLight(0xffffff, 1.7); key.position.set(-1, 1.3, 1.5); scene.add(key);
    const rim = new T.DirectionalLight(0x7fffd4, 1.0); rim.position.set(1.3, -0.5, -1); scene.add(rim);
    const warm = new T.PointLight(0xffd2a8, 0.6, 0, 2); warm.position.set(600, 400, 600); scene.add(warm);
    scene.fog = new T.Fog(0x000000, 1, 2);

    N = W < 700 ? 900 : 1800;
    const geo = new T.CylinderGeometry(1, 1, 1, 8, 1);
    const mat = new T.MeshStandardMaterial({ metalness: 0.45, roughness: 0.3 });
    mesh = new T.InstancedMesh(geo, mat, N);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const UP = new T.Vector3(0, 1, 0), v = new T.Vector3();
    dLoc = new Float32Array(N * 3); ePos = new Float32Array(N * 3); off = new Float32Array(N * 3);
    lS = new Float32Array(N); lE = new Float32Array(N); tS = new Float32Array(N); tE = new Float32Array(N);
    dly = new Float32Array(N); colIdx = new Uint8Array(N);
    qLoc = []; qBur = [];
    for (let i = 0; i < N; i++) {
      // even spread on the sphere (golden spiral)
      const y = 1 - ((i + 0.5) / N) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
      v.set(Math.cos(th) * r, y, Math.sin(th) * r);
      dLoc[i * 3] = v.x; dLoc[i * 3 + 1] = v.y; dLoc[i * 3 + 2] = v.z;
      qLoc.push(new T.Quaternion().setFromUnitVectors(UP, v.clone()));
      v.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize();
      qBur.push(new T.Quaternion().setFromUnitVectors(UP, v.clone()));
      lS[i] = 0.75 + Math.random() * 0.55;
      tS[i] = 0.8 + Math.random() * 0.4;
      const dot = Math.random() < 0.12; // a few become specks in the burst
      lE[i] = dot ? 0.05 + Math.random() * 0.04 : 0.3 + Math.random() * 1.3;
      tE[i] = dot ? 2.4 : 0.7 + Math.random() * 0.7;
      dly[i] = Math.random() * 0.35;
      let p = Math.random(), k = 0;
      while (k < WEIGHTS.length - 1 && p > WEIGHTS[k]) { p -= WEIGHTS[k]; k++; }
      colIdx[i] = k;
    }
    qSphere = new T.Quaternion(); qField = new T.Quaternion(); dq = new T.Quaternion(); eul = new T.Euler();
    vS = new T.Vector3(); vB = new T.Vector3(); pos = new T.Vector3(); q = new T.Quaternion();
    qS = new T.Quaternion(); qB = new T.Quaternion(); scl = new T.Vector3(); mtx = new T.Matrix4(); col = new T.Color();
    ready = true;
    resize();
  }

  function recolor() {
    const pal = PAL[themeMode] || PAL.dark;
    for (let i = 0; i < N; i++) { col.set(pal[colIdx[i]]).convertSRGBToLinear(); mesh.setColorAt(i, col); }
    mesh.instanceColor.needsUpdate = true;
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#080808';
    scene.fog.color.set(bg);
    hemi.groundColor.set(themeMode === 'dark' ? 0x1c2a33 : 0x8a8f94);
  }

  function layoutBurst() {
    for (let i = 0; i < N; i++) {
      const z = -Math.random() * dist * 0.9 + Math.random() * dist * 0.22;
      const spread = (dist - z) / dist; // fill the view at every depth
      ePos[i * 3] = (Math.random() - 0.5) * W * 1.15 * spread;
      ePos[i * 3 + 1] = (Math.random() - 0.5) * H * 1.15 * spread;
      ePos[i * 3 + 2] = z;
    }
  }

  function resize() {
    if (!ready) return;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    dist = (H / 2) / Math.tan((35 / 2) * Math.PI / 180); // 1 world unit = 1 css px at z = 0
    camera.near = dist * 0.05; camera.far = dist * 4;
    camera.position.set(0, 0, dist);
    camera.updateProjectionMatrix();
    scene.fog.near = dist * 0.85; scene.fog.far = dist * 2.1;
    const m = Math.min(W, H);
    Rs = Math.max(70, m * 0.15);
    lenBase = m * 0.17;
    thBase = Math.max(1.1, m * 0.0026);
    layoutBurst();
  }

  function toggle(now) {
    if (mode === 'sphere') { mode = 'burst'; }
    else {
      mode = 'sphere';
      if (ptr.inside) { cX = ptr.x - W / 2; cY = H / 2 - ptr.y; } // collapse into where you pressed
    }
    tMode = now;
  }

  function refill() {
    active = true;
    loadThree().then(() => {
      if (!ready) init();
      if (!active) return;
      glc.style.display = 'block';
      const now = performance.now();
      mode = 'sphere'; tMode = now - 2000; lastT = now;
      cX = W * 0.12; cY = -H * 0.06;
      nextAuto = now + 3500; seen = ptr.presses || 0;
      themeMode = '';
    }).catch(() => { console.warn('three.js failed to load'); });
  }
  function hide() { active = false; if (glc) glc.style.display = 'none'; }
  function gather() {
    if (!ready) return;
    if (mode === 'burst') toggle(performance.now());
  }

  const easeOutBack = p => { const c = 1.4; const x = p - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
  const easeInOut = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!ready || !active) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    const tm = themeBtn.dataset.mode || 'dark';
    if (tm !== themeMode) { themeMode = tm; recolor(); }

    // count presses from the event itself so even a very quick tap toggles
    if ((ptr.presses || 0) !== seen) { seen = ptr.presses || 0; toggle(now); nextAuto = now + 9000; }
    if (autoRotate && now >= nextAuto) { toggle(now); nextAuto = now + (mode === 'burst' ? 5200 : 4200); }

    const cx = ptr.x - W / 2, cy = H / 2 - ptr.y;
    let tx, ty;
    if (ptr.inside && !(ptr.down && mode === 'burst')) { tx = cx; ty = cy; }
    else { tx = W * 0.12 + Math.sin(now * 0.0004) * W * 0.06; ty = -H * 0.06 + Math.cos(now * 0.00031) * H * 0.05; }
    const follow = 1 - Math.exp(-dt * 4.5);
    cX += (tx - cX) * follow; cY += (ty - cY) * follow;

    // flick the sphere to spin it
    if (ptr.inside) { avX += -ptr.vy * 0.012; avY += ptr.vx * 0.012; }
    const damp = Math.exp(-dt * 1.8); avX *= damp; avY *= damp;
    eul.set(avX * dt, (0.22 + avY) * dt, 0.04 * dt);
    dq.setFromEuler(eul); qSphere.premultiply(dq).normalize();
    eul.set(Math.sin(now * 0.00009) * 0.08, Math.sin(now * 0.00012) * 0.25, 0);
    qField.setFromEuler(eul);

    // gentle parallax
    const ctx2 = ptr.inside ? cx * 0.05 : 0, cty = ptr.inside ? cy * 0.05 : 0;
    camX += (ctx2 - camX) * follow; camY += (cty - camY) * follow;
    camera.position.set(camX, camY, dist);
    camera.lookAt(0, 0, 0);

    const t = (now - tMode) / 1000;
    const rad = curRad, offDecay = Math.exp(-dt * 2.2);
    const sLen = Rs * 0.32, sTh = Rs * 0.026;
    const mvx = ptr.vx, mvy = -ptr.vy;
    for (let i = 0; i < N; i++) {
      const p = Math.min(1, Math.max(0, (t - dly[i]) / 1.25));
      const b = mode === 'burst' ? easeOutBack(p) : 1 - easeInOut(p);
      const bc = Math.min(1, Math.max(0, b));
      const i3 = i * 3;

      const L = sLen * lS[i] + (lenBase * lE[i] - sLen * lS[i]) * bc;
      const th = sTh * tS[i] + (thBase * tE[i] - sTh * tS[i]) * bc;

      vS.set(dLoc[i3], dLoc[i3 + 1], dLoc[i3 + 2]).applyQuaternion(qSphere).multiplyScalar(Rs + sLen * lS[i] * 0.5);
      vS.x += cX; vS.y += cY;
      vB.set(ePos[i3], ePos[i3 + 1], ePos[i3 + 2]).applyQuaternion(qField);

      // push needles away from the cursor while the field is open
      if (bc > 0.6 && ptr.inside) {
        const f = dist / Math.max(1, dist - vB.z);
        const dx = vB.x * f - cx, dy = vB.y * f - cy, d2 = dx * dx + dy * dy;
        if (d2 < rad * rad) {
          const d = Math.sqrt(d2) || 1, push = (rad - d) * 0.05 / f;
          off[i3] += (dx / d) * push + mvx * 0.15 / f;
          off[i3 + 1] += (dy / d) * push + mvy * 0.15 / f;
          off[i3 + 2] += (rad - d) * 0.03;
        }
      }
      off[i3] *= offDecay; off[i3 + 1] *= offDecay; off[i3 + 2] *= offDecay;
      vB.x += off[i3]; vB.y += off[i3 + 1]; vB.z += off[i3 + 2];

      // travel with a slight swirl
      const dx = vB.x - vS.x, dy = vB.y - vS.y, sw = Math.sin(Math.PI * bc) * 0.18;
      pos.set(vS.x + dx * b - dy * sw, vS.y + dy * b + dx * sw, vS.z + (vB.z - vS.z) * b);

      qS.copy(qSphere).multiply(qLoc[i]);
      qB.copy(qField).multiply(qBur[i]);
      q.copy(qS).slerp(qB, bc);
      scl.set(th, Math.max(0.5, L), th);
      mtx.compose(pos, q, scl);
      mesh.setMatrixAt(i, mtx);
    }
    mesh.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
    if (mode === 'burst') drawRing(false);
  }

  return {
    refill, hide, gather, draw, resize,
    update() {}, step() {}, isDone: () => true
  };
})();
