// ---------- effect 03: tendrils ----------
// hanging root-like vines: Verlet ropes with bending stiffness that grow in from the top.
// hover brushes them aside; press near a strand to grab it, drag, and let go to fling.
const vine = (() => {
  let n = 0, ns = 0, endAt = 0;
  let px, py, ox, oy, pin;
  let sa, sb, sr, sk;
  let strands = [];
  let t0 = 0, done = true, grabbed = -1, wasDown = false;

  function build() {
    const P = [], S = [];
    strands = [];
    endAt = 0;
    const add = (x, y, pinned) => { P.push(x, y, pinned ? 1 : 0); return P.length / 3 - 1; };
    const stick = (a, b, k) => {
      S.push(a, b, Math.hypot(P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1]), k);
    };
    const seg = Math.max(9, Math.min(15, Math.min(W, H) / 60));
    function chain(start, ang, count, curl, bend, jitter) {
      const ids = [start];
      let x = P[start * 3], y = P[start * 3 + 1];
      for (let k = 0; k < count; k++) {
        ang += curl + (Math.random() - 0.5) * jitter;
        x += Math.cos(ang) * seg; y += Math.sin(ang) * seg;
        const i = add(x, y, false);
        stick(ids[ids.length - 1], i, 1);
        if (ids.length >= 2) stick(ids[ids.length - 2], i, bend);
        ids.push(i);
      }
      return ids;
    }
    const count = Math.max(2, Math.min(5, Math.round(W / 360)));
    for (let v = 0; v < count; v++) {
      const x0 = W * (0.14 + 0.8 * (v + 0.5) / count) + (Math.random() - 0.5) * W * 0.05;
      const a0 = add(x0, -seg * 1.5, true);
      const a1 = add(x0, -seg * 0.5, true);
      stick(a0, a1, 1);
      const len = Math.round((H * (0.42 + Math.random() * 0.3)) / seg);
      const stem = chain(a1, Math.PI / 2, len, 0, 0.85, 0.06);
      stem.unshift(a0);
      const vDelay = v * 140 + Math.random() * 120;
      const stemDur = 900 + len * 18;
      strands.push({ ids: stem, green: Math.random() < 0.25, w: 1.9, birth: vDelay, dur: stemDur, root: false, big: true });
      endAt = Math.max(endAt, vDelay + stemDur);
      let side = Math.random() < 0.5 ? 1 : -1;
      for (let k = 3; k < stem.length - 1; k++) {
        if (Math.random() > 0.8) continue;
        side = -side;
        const f = k / stem.length;
        const ang = Math.PI / 2 - side * (0.45 + Math.random() * 0.9);
        const bl = Math.max(4, Math.round((8 + Math.random() * 20) * (1 - f * 0.5)));
        const ids = chain(stem[k], ang, bl, side * (0.02 + Math.random() * 0.05), 0.5, 0.25);
        stick(stem[k - 1], ids[1], 0.65); // holds the branch angle against the stem
        const birth = vDelay + stemDur * f, dur = 260 + bl * 30;
        strands.push({ ids, green: Math.random() < 0.45, w: 1.25, birth, dur, root: true });
        endAt = Math.max(endAt, birth + dur);
        if (bl > 6 && Math.random() < 0.6) {
          const at = 2 + ((Math.random() * (bl - 4)) | 0);
          const sub = chain(ids[at], ang + side * (0.3 + Math.random() * 0.5), 3 + ((Math.random() * 8) | 0), side * 0.05, 0.45, 0.3);
          stick(ids[at - 1], sub[1], 0.55);
          const sb0 = birth + 200 + at * 30;
          strands.push({ ids: sub, green: Math.random() < 0.5, w: 1, birth: sb0, dur: 300, root: true });
          endAt = Math.max(endAt, sb0 + 300);
        }
      }
    }
    n = P.length / 3;
    px = new Float32Array(n); py = new Float32Array(n);
    ox = new Float32Array(n); oy = new Float32Array(n); pin = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      px[i] = ox[i] = P[i * 3]; py[i] = oy[i] = P[i * 3 + 1]; pin[i] = P[i * 3 + 2];
    }
    ns = S.length / 4;
    sa = new Int32Array(ns); sb = new Int32Array(ns); sr = new Float32Array(ns); sk = new Float32Array(ns);
    for (let s = 0; s < ns; s++) { sa[s] = S[s * 4]; sb[s] = S[s * 4 + 1]; sr[s] = S[s * 4 + 2]; sk[s] = S[s * 4 + 3]; }
    strands.forEach(s => { s.ids = Int32Array.from(s.ids); });
  }

  function refill() {
    build();
    t0 = performance.now();
    done = false; grabbed = -1;
    gAngle = gFrom = gTo = Math.PI / 2;
    nextTurn = Infinity;
  }
  function update(now) {
    if (!done && now - t0 > endAt) { done = true; if (autoRotate) nextTurn = now + TURN_EVERY; }
  }

  function step() {
    if (!n) return;
    const gx = 0, gy = G * 0.22 * gMag; // vines always hang straight down
    const t = performance.now() * 0.001;
    for (let i = 0; i < n; i++) {
      if (pin[i]) continue;
      const wind = Math.sin(t * 0.9 + py[i] * 0.012 + px[i] * 0.004) * 0.012 * windMul; // a slow living sway
      const vx = (px[i] - ox[i]) * 0.98 + gx + wind, vy = (py[i] - oy[i]) * 0.98 + gy;
      ox[i] = px[i]; oy[i] = py[i];
      px[i] += vx; py[i] += vy;
    }

    // grab the nearest node on press
    if (ptr.down && !wasDown) {
      grabbed = -1;
      let best = Math.max(36, curRad * 0.9); best *= best;
      for (let i = 0; i < n; i++) {
        if (pin[i]) continue;
        const dx = px[i] - ptr.x, dy = py[i] - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < best) { best = d2; grabbed = i; }
      }
    }
    if (!ptr.down) grabbed = -1;
    wasDown = ptr.down;

    if (grabbed >= 0) {
      px[grabbed] = ptr.x; py[grabbed] = ptr.y;
      ox[grabbed] = ptr.x - ptr.vx; oy[grabbed] = ptr.y - ptr.vy; // keeps momentum for the fling
    } else if (ptr.inside) {
      const rad = curRad, rad2 = rad * rad;
      for (let i = 0; i < n; i++) {
        if (pin[i]) continue;
        const dx = px[i] - ptr.x, dy = py[i] - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 >= rad2) continue;
        const d = Math.sqrt(d2) || 0.001, fall = 1 - d / rad;
        px[i] += (dx / d) * (rad - d) * 0.16 + ptr.vx * 0.5 * fall;
        py[i] += (dy / d) * (rad - d) * 0.16 + ptr.vy * 0.5 * fall;
      }
    }

    for (let it = 0; it < 10; it++) {
      for (let s = 0; s < ns; s++) {
        const a = sa[s], b = sb[s];
        const wa = pin[a] || a === grabbed ? 0 : 1, wb = pin[b] || b === grabbed ? 0 : 1;
        const tot = wa + wb;
        if (!tot) continue;
        const dx = px[b] - px[a], dy = py[b] - py[a];
        const d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
        const k = ((d - sr[s]) / d) * sk[s] / tot;
        px[a] += dx * k * wa; py[a] += dy * k * wa;
        px[b] -= dx * k * wb; py[b] -= dy * k * wb;
      }
    }
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const dark = themeBtn.dataset.mode === 'dark';
    const COL = [dark ? 'rgba(236, 236, 230, 0.92)' : 'rgba(40, 40, 38, 0.82)', dark ? '#62D83A' : '#2E9E45'];
    const el = performance.now() - t0;
    const tips = [[], []], roots = [[], []];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const s of strands) {
      const prog = Math.min(1, (el - s.birth) / s.dur);
      if (prog <= 0) continue;
      const ids = s.ids, L = ids.length;
      const e = prog * (L - 1), m = Math.floor(e), fr = e - m;
      let ex, ey;
      if (m >= L - 1) { ex = px[ids[L - 1]]; ey = py[ids[L - 1]]; }
      else {
        const a = ids[m], b = ids[m + 1];
        ex = px[a] + (px[b] - px[a]) * fr; ey = py[a] + (py[b] - py[a]) * fr;
      }
      ctx.beginPath();
      ctx.moveTo(px[ids[0]], py[ids[0]]);
      for (let k = 1; k < m; k++) {
        const c = ids[k], d = ids[k + 1];
        ctx.quadraticCurveTo(px[c], py[c], (px[c] + px[d]) / 2, (py[c] + py[d]) / 2);
      }
      ctx.lineTo(ex, ey);
      const ci = s.green ? 1 : 0;
      ctx.lineWidth = s.w;
      ctx.strokeStyle = COL[ci];
      ctx.stroke();
      tips[ci].push(ex, ey, s.big ? 2.8 : 2.1);
      if (s.root) roots[ci].push(px[ids[0]], py[ids[0]]);
    }
    for (let ci = 0; ci < 2; ci++) {
      ctx.beginPath();
      const t = tips[ci];
      for (let k = 0; k < t.length; k += 3) { ctx.moveTo(t[k] + t[k + 2], t[k + 1]); ctx.arc(t[k], t[k + 1], t[k + 2], 0, Math.PI * 2); }
      const r = roots[ci];
      for (let k = 0; k < r.length; k += 2) { ctx.moveTo(r[k] + 1.5, r[k + 1]); ctx.arc(r[k], r[k + 1], 1.5, 0, Math.PI * 2); }
      ctx.fillStyle = COL[ci];
      ctx.fill();
    }
    if (grabbed < 0) drawRing(false);
    cvs.style.cursor = grabbed >= 0 ? 'grabbing' : '';
  }

  return { refill, update, step, draw, isDone: () => done };
})();
