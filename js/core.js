// Steve Choo — portfolio. shared top-level scope: core.js -> effects/*.js -> app.js load in order as classic scripts.
const cvs = document.getElementById('c');
const ctx = cvs.getContext('2d');
const arrow = document.getElementById('arrow');
const autoBtn = document.getElementById('autoBtn');
const pourBtn = document.getElementById('pourBtn');
const themeBtn = document.getElementById('themeBtn');
const controls = document.getElementById('controls');
const menuBtn = document.getElementById('menuBtn');
function setMenu(open) {
  controls.dataset.open = String(open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? '제어 메뉴 닫기' : '제어 메뉴 열기');
}
menuBtn.addEventListener('click', () => setMenu(controls.dataset.open !== 'true'));
function syncThemeIcon() {
  const root = document.documentElement;
  const mode = root.getAttribute('data-theme') ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  themeBtn.dataset.mode = mode;
  syncBar();
}
// the phone's status-bar strip takes the colour of whatever the effect paints behind it
function syncBar() {
  const dark = themeBtn.dataset.mode === 'dark';
  const c = dark ? '#080808' : '#F2F2F0';
  const m = document.querySelector('meta[name="theme-color"]');
  if (m && m.content !== c) m.content = c;
}
const radSlider = document.getElementById('radSlider');
const radOut = document.getElementById('radOut');
const radAutoBtn = document.getElementById('radAutoBtn');
const sizeBox = document.getElementById('sizeBox');

// cursor radius: manual scale or auto (follows cursor speed)
let radScale = 2, radAuto = false, curRad = 0, autoScaleShown = 2; // cursor reach: twice the base radius
const baseRadius = () => Math.max(60, Math.min(W, H) * 0.085);
function setRadScale(v) {
  radScale = Math.max(0.4, Math.min(3, v));
  radSlider.value = radScale;
  radOut.textContent = '×' + radScale.toFixed(1);
}
function setRadAuto(on) {
  radAuto = on;
  radAutoBtn.setAttribute('aria-pressed', String(on));
  radAutoBtn.textContent = on ? '크기 자동 켜짐' : '크기 자동 꺼짐';
  sizeBox.classList.toggle('is-auto', on);
  if (!on) setRadScale(radScale);
}

const COLORS = ['#2F6FE0', '#E5413A', '#F5B81C', '#24A156', '#F2771F'];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none)').matches;
const TEXT_LINES_WIDE = ['HealthPro'];
const TEXT_LINES_TALL = ['Health', 'Pro'];
function setHint() {}

// ---------- sizing ----------
let W = 0, H = 0, DPR = 1;
let R, L, HALF, N, P;
let px, py, ox, oy, entered, byColor;
let spawned = 0, spawnSide = 'top', pourDone = false;
let phase = 'text', T = 0, hx, hy;
// resting sprinkles are put to sleep so a settled pile stays perfectly still
let asleep, restN, vel2, bx, by, touch, support, nvx, nvy, lastG = null;
// idle bookkeeping: how many pieces are awake / still clearly moving, how long the pile has been calm,
// and whether the canvas needs one more draw even though nothing moves (resize, theme, effect switch)
let awakeN = 1, fastN = 0, calmSteps = 0, sceneDirty = true, ptrStill = 0, anX, anY;
const SLEEP_V2 = 0.3 * 0.3, WAKE_V2 = 0.8 * 0.8, SLEEP_STEPS = 40;
function wake(s) { if (asleep[s]) { asleep[s] = 0; restN[s] = 0; awakeN++; } }
function wakeAll() { if (asleep) { asleep.fill(0); restN.fill(0); awakeN = 1; calmSteps = 0; } }
let fading = false, fadeT0 = 0, fadeA = 1;
let releaseT = -1e9, soft = 1; // collisions ease in after the word breaks, so it falls instead of bursting
let effect = 'sprinkle';

function computeSizes() {
  const m = Math.min(W, H);
  R = Math.max(2.2, Math.min(4.2, m / 210));   // sprinkle radius (half thickness)
  L = R * 4.6;                                  // end-to-end length
  HALF = L / 2;
  const sprinkleArea = (2 * R) * (L + 2 * R);
  const cap = W < 700 ? 1500 : 2600;   // big screens stop adding pieces here: past this the physics costs more than it adds
  N = Math.min(cap, Math.floor((W * H * 0.32) / sprinkleArea));
  P = N * 3;
}

function allocate() {
  px = new Float32Array(P); py = new Float32Array(P);
  ox = new Float32Array(P); oy = new Float32Array(P);
  entered = new Uint8Array(P);
  hx = new Float32Array(P); hy = new Float32Array(P);
  asleep = new Uint8Array(N); restN = new Uint8Array(N); vel2 = new Float32Array(N);
  bx = new Float32Array(P); by = new Float32Array(P); touch = new Uint16Array(N);
  support = new Uint8Array(N); nvx = new Float32Array(N); nvy = new Float32Array(N);
  anX = new Float32Array(N); anY = new Float32Array(N);
  byColor = COLORS.map(() => []);
  for (let s = 0; s < N; s++) byColor[s % COLORS.length].push(s);
}

// ---------- spatial grid ----------
let cs, cols, rows, cellStart, cellItems, cellOf;
function buildGridArrays() {
  cs = 2 * R;
  cols = Math.ceil(W / cs) + 2;
  rows = Math.ceil(H / cs) + 2;
  cellStart = new Int32Array(cols * rows + 1);
  cellItems = new Int32Array(P);
  cellOf = new Int32Array(P);
}

function resize(first) {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
  sceneDirty = true;
  if (first) { computeSizes(); allocate(); }
  buildGridArrays();
  if (!first) wakeAll();   // the walls moved: let the pile resettle
}

// ---------- gravity ----------
const G = 0.16;                    // px / step^2
const gMag = 1;                    // gravity strength factor
let spinMul = 1.6, spreadMul = 1.4, windMul = 1, fluxSize = 0.8, fluxFlow = 3;
let liquidDamp = 0.9913, liquidRefract = 1, liquidScale = 1, waveAmp = 2.1, waveSpeed = 1.4, faceGlitch = 2.5, faceSize = 0.7, globeSats = 14, timeRefract = 1.4, timeRing = 1, citySpeed = 1; // per-effect options from the control panel
let gAngle = Math.PI / 2;          // radians, PI/2 = down (screen y)
let gFrom = gAngle, gTo = gAngle, gT0 = 0, G_DUR = 1100;
let autoRotate = !reduceMotion;
let nextTurn = Infinity;
const TURN_EVERY = 6500;

function setGravity(target, now) {
  // shortest path to target
  let d = target - gAngle;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  gFrom = gAngle; gTo = gAngle + d; gT0 = now;
}
function rotateGravity(now) {
  gFrom = gAngle; gTo = Math.round((gAngle) / (Math.PI / 2)) * (Math.PI / 2) + Math.PI / 2; gT0 = now;
}
function updateGravity(now) {
  const t = Math.min(1, (now - gT0) / G_DUR);
  const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  gAngle = gFrom + (gTo - gFrom) * e;
  arrow.setAttribute('transform', `rotate(${(gAngle - Math.PI / 2) * 180 / Math.PI} 10 10)`);
}

function setAuto(on, now) {
  autoRotate = on;
  autoBtn.setAttribute('aria-pressed', String(on));
  labelAuto();
  nextTurn = on && (effect === 'gumball' ? gum.isDone() : effect === 'vine' ? vine.isDone() : pourDone) ? now + TURN_EVERY : Infinity;
}
const AUTO_LABEL = { sprinkle: '중력 회전', gumball: '구 회전', needle: '자동 전환', vine: '자동 회전', flux: '자동 전환', liquid: '빗방울', wave: '자동 너울', face: '자동 회전', globe: '자전', time: '색 자동 전환', city: '자동 비행', ribbon: '자동 흐름', diamond: '자동 회전' };
function labelAuto() {
  autoBtn.textContent = (AUTO_LABEL[effect] || '자동 회전') + (autoRotate ? ' 켜짐' : ' 꺼짐');
}
const NO_RESET = ['flux', 'wave', 'face', 'diamond', 'shadow', 'liquid'];
function syncPanel() {
  document.querySelectorAll('#panel [data-for]').forEach(el => { el.hidden = !el.dataset.for.split(' ').includes(effect); });
  pourBtn.hidden = NO_RESET.includes(effect); // some motions change on their own and need no reset button
  labelAuto();
}

// ---------- pouring ----------
function sideOpposite(angle) {
  const gx = Math.cos(angle), gy = Math.sin(angle);
  if (Math.abs(gy) >= Math.abs(gx)) return gy > 0 ? 'top' : 'bottom';
  return gx > 0 ? 'left' : 'right';
}

// ---------- text formation ----------
// place = true: put sprinkles straight on the letters; false: only move their homes (they spring there)
function buildText(place) {
  wakeAll();
  const oc = document.createElement('canvas');
  oc.width = Math.max(1, Math.round(W)); oc.height = Math.max(1, Math.round(H));
  const c2 = oc.getContext('2d');
  const fam = '"Archivo Black", "Gothic A1", "Arial Black", Impact, sans-serif';
  const lines = W / H < 0.9 ? TEXT_LINES_TALL : TEXT_LINES_WIDE;
  c2.font = `400 100px ${fam}`;
  const widest = Math.max(...lines.map(t => c2.measureText(t).width));
  const fs = Math.min((W * 0.86 * 100) / widest, (H * (H < 500 ? 0.2 : 0.3)) / lines.length);
  const midY = H * (lines.length > 1 ? 0.76 : (H < 500 ? 0.86 : 0.78)); // sit below the home menu
  c2.font = `400 ${fs}px ${fam}`;
  c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillStyle = '#000';
  const lh = fs * 0.98;
  lines.forEach((t, k) => c2.fillText(t, W / 2, midY + (k - (lines.length - 1) / 2) * lh));
  const img = c2.getImageData(0, 0, oc.width, oc.height).data;
  const ow = oc.width, oh = oc.height;
  const inside = (x, y) => {
    const xi = x | 0, yi = y | 0;
    return xi >= 0 && yi >= 0 && xi < ow && yi < oh && img[(yi * ow + xi) * 4 + 3] > 110;
  };
  const st = R * 3.2;
  const cand = [];
  for (let y = st / 2; y < oh; y += st) {
    for (let x = st / 2; x < ow; x += st) {
      const jx = x + (Math.random() - 0.5) * st * 0.5, jy = y + (Math.random() - 0.5) * st * 0.5;
      if (inside(jx, jy)) cand.push(jx, jy);
    }
  }
  // shuffle pairs, keep at most N
  const cnt = cand.length / 2;
  const order = Array.from({ length: cnt }, (_, k) => k);
  for (let k = cnt - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [order[k], order[j]] = [order[j], order[k]]; }
  const newT = Math.min(N, cnt);
  const shrink = HALF - R * 0.4;
  for (let s = 0; s < newT; s++) {
    const x = cand[order[s] * 2], y = cand[order[s] * 2 + 1];
    // pick an angle that keeps both ends inside the letter
    let ang = Math.random() * Math.PI;
    for (let tr = 0; tr < 8; tr++) {
      const a = Math.random() * Math.PI;
      const ex = Math.cos(a) * shrink, ey = Math.sin(a) * shrink;
      if (inside(x + ex, y + ey) && inside(x - ex, y - ey)) { ang = a; break; }
    }
    const cx = Math.cos(ang) * HALF, cy = Math.sin(ang) * HALF;
    const i = s * 3;
    for (let k = 0; k < 3; k++) {
      const f = k - 1;
      hx[i + k] = x + cx * f; hy[i + k] = y + cy * f;
      if (place || s >= Math.max(T, spawned)) {
        px[i + k] = ox[i + k] = hx[i + k];
        py[i + k] = oy[i + k] = hy[i + k];
      }
    }
  }
  T = newT;
  if (place) spawned = T;
}

// drop the letters: gravity on, pour the rest from above
function release(x, y) {
  phase = 'live';
  wakeAll();
  releaseT = performance.now();
  gAngle = gFrom = gTo = Math.PI / 2;
  spawnSide = 'top';
  pourDone = false; nextTurn = Infinity;
  entered.fill(1, 0, T * 3);
  entered.fill(0, T * 3);
  const reach = Math.max(W, H) * 0.6;
  for (let s = 0; s < T; s++) {
    const a = s * 3 + 1;
    const dx = px[a] - x, dy = py[a] - y;
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.max(0, 1 - d / reach) * 0.9;
    const vx = (dx / d) * k + (Math.random() - 0.5) * 0.5;
    const vy = (dy / d) * k * 0.4 + Math.random() * 0.4;
    const spin = (Math.random() - 0.5) * 0.5;
    for (let j = 0; j < 3; j++) {
      const i = s * 3 + j;
      ox[i] = px[i] - vx - spin * (j - 1) * (py[s * 3 + 2] - py[s * 3]) * 0.1;
      oy[i] = py[i] - vy + spin * (j - 1) * (px[s * 3 + 2] - px[s * 3]) * 0.1;
    }
  }
  setHint();
}

// gather everything back into the word
function pour() {
  if (phase === 'text') return;
  phase = 'text';
  wakeAll();
  pourDone = true; nextTurn = Infinity;
  buildText(false);
  if (spawned > T) { fading = true; fadeT0 = performance.now(); fadeA = 1; }
  setHint();
}

function spawnOne(s) {
  asleep[s] = 0; restN[s] = 0; vel2[s] = 1;
  const a = Math.random() * Math.PI * 2;
  const cx = Math.cos(a) * HALF, cy = Math.sin(a) * HALF;
  let x, y, vx = 0, vy = 0;
  const depth = R + HALF + Math.random() * 120;
  const v = 2 + Math.random() * 2;
  if (spawnSide === 'top')    { x = R + Math.random() * (W - 2 * R); y = -depth; vy = v; }
  if (spawnSide === 'bottom') { x = R + Math.random() * (W - 2 * R); y = H + depth; vy = -v; }
  if (spawnSide === 'left')   { y = R + Math.random() * (H - 2 * R); x = -depth; vx = v; }
  if (spawnSide === 'right')  { y = R + Math.random() * (H - 2 * R); x = W + depth; vx = -v; }
  vx += (Math.random() - 0.5) * 1.2; vy += (Math.random() - 0.5) * 1.2;
  const i = s * 3;
  for (let k = 0; k < 3; k++) {
    const f = k - 1; // -1, 0, 1
    px[i + k] = x + cx * f; py[i + k] = y + cy * f;
    ox[i + k] = px[i + k] - vx; oy[i + k] = py[i + k] - vy;
    entered[i + k] = 0;
  }
}

// pixel density for the 3D (WebGL) motions: phones are capped at 1.5x, which looks the same on the
// moving particles but is far lighter on the GPU, memory and battery than 3x
function glDPR() { return Math.min(window.innerWidth < 700 ? 1.5 : 2, window.devicePixelRatio || 1); }

// ---------- pointer ----------
const ptr = { x: -9999, y: -9999, lx: -9999, ly: -9999, vx: 0, vy: 0, inside: false, down: false, type: 'mouse' };
function ptrPos(e) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.type = e.pointerType || 'mouse'; }
window.addEventListener('pointermove', e => { ptrPos(e); ptr.inside = (ptr.type === 'mouse' && (e.target === cvs || !!(e.target.closest && e.target.closest('.view')))) || ptr.down; });
cvs.addEventListener('pointerdown', e => {
  ptrPos(e); ptr.lx = ptr.x; ptr.ly = ptr.y;
  ptr.down = true; ptr.inside = true;
  ptr.suppress = false;
  ptr.presses = (ptr.presses || 0) + 1;
  if (effect === 'sprinkle' && phase === 'text' && T > 0 && !fading) { release(ptr.x, ptr.y); ptr.suppress = true; }
  cvs.setPointerCapture(e.pointerId);
});
const up = e => { ptr.down = false; ptr.suppress = false; if (e.pointerType !== 'mouse') { ptr.inside = false; } };
cvs.addEventListener('pointerup', up);
cvs.addEventListener('pointercancel', up);
document.addEventListener('pointerleave', () => { ptr.inside = false; });
document.documentElement.addEventListener('mouseleave', () => { ptr.inside = false; });

// ---------- simulation ----------
const ITER = 8;
const DAMP = 0.996;

function stepText() {
  const n = T * 3;
  for (let i = 0; i < n; i++) {
    let vx = (px[i] - ox[i]) * 0.86, vy = (py[i] - oy[i]) * 0.86;
    vx += (hx[i] - px[i]) * 0.045; vy += (hy[i] - py[i]) * 0.045;
    ox[i] = px[i]; oy[i] = py[i];
    px[i] += vx; py[i] += vy;
  }
  applyPointer(n);
  solve(n, false);
}

function step(now) {
  if (phase === 'text') { stepText(); return; }
  const gx = Math.cos(gAngle) * G * gMag, gy = Math.sin(gAngle) * G * gMag;
  const n = spawned * 3;
  const maxV = R * 1.3;

  if (lastG === null || Math.abs(gAngle - lastG) > 1e-4) { wakeAll(); lastG = gAngle; }
  // integrate
  for (let i = 0; i < n; i++) {
    if (asleep[(i / 3) | 0]) { ox[i] = px[i]; oy[i] = py[i]; continue; }
    let vx = (px[i] - ox[i]) * DAMP, vy = (py[i] - oy[i]) * DAMP;
    vx += gx; vy += gy;
    const v2 = vx * vx + vy * vy;
    if (v2 > maxV * maxV) { const s = maxV / Math.sqrt(v2); vx *= s; vy *= s; }
    ox[i] = px[i]; oy[i] = py[i];
    px[i] += vx; py[i] += vy;
  }

  applyPointer(n);
  touch.fill(0); support.fill(0); nvx.fill(0); nvy.fill(0);
  solve(n, true);
  // contact friction like sand: each piece is pulled toward the motion of what it touches,
  // so a pile calms down while a falling clump keeps falling
  for (let s = 0, m = n / 3; s < m; s++) {
    if (asleep[s] || !touch[s]) continue;
    const ax = nvx[s] / touch[s], ay = nvy[s] / touch[s];
    for (let q = 0; q < 3; q++) {
      const i = s * 3 + q, vx = px[i] - ox[i], vy = py[i] - oy[i];
      ox[i] = px[i] - (vx + (ax - vx) * 0.3); oy[i] = py[i] - (vy + (ay - vy) * 0.3);
    }
  }
  settle(n);
  // a pile that has really stopped and isn't being touched is put to sleep as a whole, so a resting screen
  // costs nothing until something disturbs it. "stopped" is judged by how far each piece got over the last
  // half second, not by its speed, so pieces jittering in place count as still while a slow avalanche doesn't
  if (!(pourDone && !ptr.down && ptrStill > 60) || awakeN === 0) { calmSteps = 0; return; }
  if (calmSteps++ % 60 === 0) {
    let far = 0;
    if (calmSteps > 1) for (let s = 0; s < spawned; s++) {
      if (asleep[s]) continue;
      const dx = px[s * 3 + 1] - anX[s], dy = py[s * 3 + 1] - anY[s];
      if (dx * dx + dy * dy > 1.5 * 1.5) { far = 1; break; }
    }
    if (calmSteps > 1 && !far) {
      for (let s = 0; s < spawned; s++) if (!asleep[s]) { asleep[s] = 1; restN[s] = 0; for (let k = 0; k < 3; k++) { const i = s * 3 + k; ox[i] = px[i]; oy[i] = py[i]; } }
      awakeN = 0; calmSteps = 0;
    } else for (let s = 0; s < spawned; s++) { anX[s] = px[s * 3 + 1]; anY[s] = py[s * 3 + 1]; }
  }
}

// measure how much each sprinkle still moves; nearly still for a while -> sleep
function settle(n) {
  let aw = 0, fast = 0;
  for (let s = 0, m = n / 3; s < m; s++) {
    if (asleep[s]) { vel2[s] = 0; continue; }
    aw++;
    let v = 0;
    for (let k = 0; k < 3; k++) {
      const i = s * 3 + k, dx = px[i] - ox[i], dy = py[i] - oy[i], q = dx * dx + dy * dy;
      if (q > v) v = q;
    }
    vel2[s] = v;
    if (v > 1) fast++;   // over 1px a step: still clearly moving
    // still pieces lose their last bit of drift so they don't creep
    if (v < SLEEP_V2 * 4) for (let k = 0; k < 3; k++) { const i = s * 3 + k; ox[i] += (px[i] - ox[i]) * 0.5; oy[i] += (py[i] - oy[i]) * 0.5; }
    // only a piece resting on the floor, a wall or an already sleeping piece may fall asleep
    if (v < SLEEP_V2 && support[s] && entered[s * 3 + 1]) {
      if (++restN[s] >= SLEEP_STEPS) { asleep[s] = 1; for (let k = 0; k < 3; k++) { const i = s * 3 + k; ox[i] = px[i]; oy[i] = py[i]; } }
    } else restN[s] = 0;
  }
  awakeN = aw; fastN = fast;
}

function applyPointer(n) {
  if (ptr.inside) {
    const attract = ptr.down && ptr.type === 'mouse' && !ptr.suppress && phase === 'live';
    const base = curRad;
    const rad = attract ? base * 2.4 : base;
    const rad2 = rad * rad;
    const mvx = ptr.vx, mvy = ptr.vy, wake2 = rad2 * 2.6, moving = ptr.down || mvx !== 0 || mvy !== 0;
    for (let i = 0; i < n; i++) {
      const dx = px[i] - ptr.x, dy = py[i] - ptr.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < (moving ? wake2 : rad2)) wake((i / 3) | 0);   // wake a margin around a moving cursor so nothing is left hanging
      if (d2 >= rad2) continue;
      const d = Math.sqrt(d2) || 0.001;
      const nx = dx / d, ny = dy / d;
      const fall = 1 - d / rad;
      if (attract) {
        const pull = 0.25 + 0.55 * fall;
        px[i] -= nx * Math.min(d, pull); py[i] -= ny * Math.min(d, pull);
        // calm things down inside the well so they gather instead of orbiting
        ox[i] += (px[i] - ox[i]) * 0.06; oy[i] += (py[i] - oy[i]) * 0.06;
      } else {
        const push = (rad - d) * 0.32;
        px[i] += nx * push + mvx * 0.35 * fall;
        py[i] += ny * push + mvy * 0.35 * fall;
      }
    }
  }
}

function solve(n, full) {
  for (let it = 0; it < ITER; it++) {
    // rod constraints (3 points per sprinkle, kept straight)
    for (let s = 0, m = n / 3; s < m; s++) {
      if (asleep[s]) continue;
      const a = s * 3, b = a + 1, c = a + 2;
      rod(a, c, L); rod(a, b, HALF); rod(b, c, HALF);
    }
    if (!full) continue;
    if (it === 0) buildGrid(n);
    collide(n);
    walls(n);
  }
}

function rod(i, j, rest) {
  const dx = px[j] - px[i], dy = py[j] - py[i];
  const d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
  const k = (d - rest) / d * 0.5;
  px[i] += dx * k; py[i] += dy * k;
  px[j] -= dx * k; py[j] -= dy * k;
}

function buildGrid(n) {
  cellStart.fill(0);
  for (let i = 0; i < n; i++) {
    let cx = ((px[i] / cs) | 0) + 1, cy = ((py[i] / cs) | 0) + 1;
    if (cx < 0) cx = 0; else if (cx >= cols) cx = cols - 1;
    if (cy < 0) cy = 0; else if (cy >= rows) cy = rows - 1;
    const c = cy * cols + cx;
    cellOf[i] = c; cellStart[c + 1]++;
  }
  for (let c = 0; c < cols * rows; c++) cellStart[c + 1] += cellStart[c];
  const fill = cellStart.slice(0, cols * rows);
  for (let i = 0; i < n; i++) cellItems[fill[cellOf[i]]++] = i;
}

function collide(n) {
  const minD = 2 * R, minD2 = minD * minD, wakeD2 = minD2 * 1.5;
  const FR = 0.14; // contact friction
  // pairs are visited from their moving side only: a sleeping piece never starts a check, a moving one
  // checks every neighbour (sleepers whatever their index, other movers only above it, so each pair once).
  // a settled pile then costs next to nothing instead of re-testing every resting contact each pass.
  for (let i = 0; i < n; i++) {
    const gi = (i / 3) | 0;
    if (asleep[gi]) continue;
    const c = cellOf[i];
    const cy = (c / cols) | 0, cx = c - cy * cols;
    for (let yy = cy - 1; yy <= cy + 1; yy++) {
      if (yy < 0 || yy >= rows) continue;
      for (let xx = cx - 1; xx <= cx + 1; xx++) {
        if (xx < 0 || xx >= cols) continue;
        const cc = yy * cols + xx;
        for (let k = cellStart[cc], e = cellStart[cc + 1]; k < e; k++) {
          const j = cellItems[k];
          const gj = (j / 3) | 0;
          if (gj === gi) continue;
          let si = 0, sj = asleep[gj];
          if (!sj && j <= i) continue;
          const dx = px[j] - px[i], dy = py[j] - py[i];
          const d2 = dx * dx + dy * dy;
          // a sleeper wakes when something moving comes close, or it gets pushed hard
          if (d2 < wakeD2 && (si || sj)) {
            if (si && vel2[gj] > WAKE_V2) { wake(gi); si = 0; }
            if (sj && vel2[gi] > WAKE_V2) { wake(gj); sj = 0; }
          }
          if (d2 >= minD2 || d2 === 0) continue;
          const d = Math.sqrt(d2);
          const nx = dx / d, ny = dy / d;
          const over = (minD - d) * soft;
          if ((si || sj) && over > R * 0.6) { wake(si ? gi : gj); si = sj = 0; }
          const wi = si ? 0 : (sj ? 1 : 0.5), wj = sj ? 0 : (si ? 1 : 0.5);
          // note what each piece leans on: its speed for friction, and whether that is a resting piece
          touch[gi]++; touch[gj]++;
          if (sj) support[gi] = 1; else { nvx[gi] += px[j] - ox[j]; nvy[gi] += py[j] - oy[j]; }
          if (si) support[gj] = 1; else { nvx[gj] += px[i] - ox[i]; nvy[gj] += py[i] - oy[i]; }
          px[i] -= nx * over * wi; py[i] -= ny * over * wi;
          px[j] += nx * over * wj; py[j] += ny * over * wj;
          // tangential friction
          const rvx = (px[i] - ox[i]) - (px[j] - ox[j]);
          const rvy = (py[i] - oy[i]) - (py[j] - oy[j]);
          const rn = rvx * nx + rvy * ny;
          const tx = (rvx - rn * nx) * FR * 0.5, ty = (rvy - rn * ny) * FR * 0.5;
          if (!si) { ox[i] += tx; oy[i] += ty; }
          if (!sj) { ox[j] -= tx; oy[j] -= ty; }
        }
      }
    }
  }
}

function walls(n) {
  const minX = R, maxX = W - R, minY = R, maxY = H - R;
  const gdx = Math.cos(gAngle), gdy = Math.sin(gAngle);
  const WF = 0.06;
  for (let i = 0; i < n; i++) {
    if (asleep[(i / 3) | 0]) continue;   // a sleeping piece was already inside the walls when it fell asleep
    let x = px[i], y = py[i];
    if (!entered[i]) {
      // a sprinkle counts as inside only once all three of its points are, so one half-in never snags on the edge
      const s3 = i - i % 3;
      let inside = true;
      for (let q = 0; q < 3; q++) { const xq = px[s3 + q], yq = py[s3 + q]; if (xq < minX || xq > maxX || yq < minY || yq > maxY) { inside = false; break; } }
      if (inside) { entered[s3] = entered[s3 + 1] = entered[s3 + 2] = 1; }
      else {
        // still flying in: only the far walls apply
        if (spawnSide !== 'left' && x < minX) { px[i] = bx[i] = minX; ox[i] = minX; }
        if (spawnSide !== 'right' && x > maxX) { px[i] = bx[i] = maxX; ox[i] = maxX; }
        if (spawnSide !== 'top' && y < minY) { py[i] = by[i] = minY; oy[i] = minY; }
        if (spawnSide !== 'bottom' && y > maxY) { py[i] = by[i] = maxY; oy[i] = maxY; }
        continue;
      }
    }
    // walls set the velocity themselves, so they're left out of the correction that follows the solve
    const sw = (i / 3) | 0;
    if (x < minX || x > maxX || y < minY || y > maxY) {
      // walls have their own friction; they hold a piece up only if they lie in the direction of gravity
      if ((y > maxY && gdy > 0.5) || (y < minY && gdy < -0.5) || (x > maxX && gdx > 0.5) || (x < minX && gdx < -0.5)) support[sw] = 1;
    }
    if (x < minX) { px[i] = bx[i] = minX; ox[i] = minX; oy[i] += (py[i] - oy[i]) * WF; }
    else if (x > maxX) { px[i] = bx[i] = maxX; ox[i] = maxX; oy[i] += (py[i] - oy[i]) * WF; }
    if (y < minY) { py[i] = by[i] = minY; oy[i] = minY; ox[i] += (px[i] - ox[i]) * WF; }
    else if (y > maxY) { py[i] = by[i] = maxY; oy[i] = maxY; ox[i] += (px[i] - ox[i]) * WF; }
  }
}

// ---------- render ----------
let ringColor = 'rgba(0,0,0,.2)';
function readTheme() {
  syncThemeIcon();
  ringColor = getComputedStyle(document.documentElement).getPropertyValue('--ring').trim() || ringColor;
  sceneDirty = true;
}

function draw() {
  sceneDirty = false;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.lineCap = 'round';
  ctx.lineWidth = 2 * R;
  for (let c = 0; c < COLORS.length; c++) {
    const list = byColor[c];
    ctx.beginPath();
    for (let k = 0; k < list.length; k++) {
      const s = list[k];
      if (s >= spawned || (fading && s >= T)) continue;
      const a = s * 3;
      ctx.moveTo(px[a], py[a]);
      ctx.lineTo(px[a + 2], py[a + 2]);
    }
    ctx.strokeStyle = COLORS[c];
    ctx.stroke();
  }
  if (fading) {
    ctx.globalAlpha = Math.max(0, fadeA);
    for (let c = 0; c < COLORS.length; c++) {
      const list = byColor[c];
      ctx.beginPath();
      for (let k = 0; k < list.length; k++) {
        const s = list[k];
        if (s < T || s >= spawned) continue;
        const a = s * 3;
        ctx.moveTo(px[a], py[a]);
        ctx.lineTo(px[a + 2], py[a + 2]);
      }
      ctx.strokeStyle = COLORS[c];
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  if (ptr.inside && (ptr.type === 'mouse' || ptr.down)) {
    const base = curRad;
    ctx.beginPath();
    const pulling = ptr.down && !ptr.suppress && phase === 'live';
    ctx.arc(ptr.x, ptr.y, pulling ? base * 2.4 : base, 0, Math.PI * 2);
    ctx.lineWidth = 1;
    ctx.setLineDash(pulling ? [3, 5] : []);
    ctx.strokeStyle = ringColor;
    ctx.stroke();
    ctx.setLineDash([]);
  }
}
