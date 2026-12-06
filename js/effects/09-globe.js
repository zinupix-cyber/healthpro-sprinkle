// ---------- effect 09: globe (canvas 3D) ----------
// continents drawn as prism-coloured dots of random size, a few of them tagged with their live x,y;
// the earth turns while satellites trace their own orbits with tails of light.
// drag to spin, wheel or pinch to zoom, click to launch another satellite.
const globe = (() => {
  const LAND = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8AFb///wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///+x/////76fAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gD/p////////AAAAAAAAAACxBwAAAAHgAAAAAAAAAAAAAAAAAAAAAAAAAAA///uAf//////+AAAABrvwAAAAAAAAAAH8AAAAAAAAAAAAAAAAAAAAAAAAeHznn/h////////4AAAABXsAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAEcIA5MfAI///////8AAAAAPFAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAABoCGc8X/AH///////4AAAAAAAAAAAAAB4AAAAB9+AAAAAAAAAAAAAAAAAAAAAD/wMzz8AAAP/////2AAAAAAAAAAAAD4AAAA////AAAB/oAAAAAAAAAAAAAACAwACAcAAAAP/////+AAAAAAAAAAAAMAAAAX///6AAAAAAAAAAAAAAAAAAAAP+Ac8+M/gAAD////+8AAAAAAAAAAAA4AAAH///+O+HAAHAAAAAAAAAAAAAAAf/+4/Y/94AAD////+wAAAAAAAAAAABwAHhH///////8AHwAAAAAwAAAAAAAAON/8E4//9AADf////gAAAAAAAAAAABwAPZ+///////4nv/gAAAAAAAH8gAAAAAP+A8f//8AA3///ogAAAAAABtgAAAAAfv/////////////8AAAAAB///+B/2H/+DnDxf8AAz////AAAAAAA//wAAAA8Pv//////////////9H8wAP////////QsDPzwD8AAf///wAAAAAAG///wIBe/3+/////////////////+AD////////+//fz4Y/wA7//4AAAAAAAD///+I////v//////////////////4EP///////////5gD/8A///gAAAAAAAf//5+P///8//////////////////7w/////////////qAD+QAP/wABr8AAAAf8f+D///////////////////////AwAf///////////zwx/AAP/wAAP8AAAB/4/+f//////////////////////4AMAf//////////+DBAbwAH/AAADAAAAN/j/////////////////////////+AAH///////////4AwgHQAD/AAAAAAAAf/H///////////////////////n/6AAP///////////wAA/AAAB+AAAAAAAB/+H//////////////////////jP+AAAH/9z////////gAA/wAAAMAAAAAACB//D7////////////////////+A/YAAAA/xAD///////gAA/wQAAAAAAAAAAB9/Ab///////////////////+ODgAAAAAB0AAX//////4AA/94AAAAAAAAAYA5+C///////////////////4AAHQAAAAABcAAP//////8AAf/+AAAAAAAAB8AA+i///////////////////wAAfgAAAAAMAAAC///////wAf/+AAAAAAAAAYAOeH///////////////////AAA/gAAAABQAAADf//////8Af//AAAAAAAAAcAPQH//////////////////8AAA/AAAAAEAAAAAP///////z///4AAAAAAADuAEDv//////////////////+AAA+AAAAAAAAAABP///////x///8AAAAAAAPHAf/////////////////////4AA8AAAAAAAAAAAn///////x///8AAAAAAAPPx//////////////////////6AA4AAAAAAAAAAAD///////////6AAAAAAAAPH//////////////////////6AAwAAAAAAAAAAAC///////////kAAAAAAAAQP//////////////////////zAAAAAAAAAAAAAABv////////+MMAAAAAAAAC///////////////////////7AAAAAAAAAAAAAAAL////////7wPgAAAAAAAf///////////////////////yAAAAAAAAAAAAAAAP/////////gCgAAAAAAAD///////////////////////iAAAAAAAAAAAAAAAP/////////pAAAAAAAAAD/////vP////////////////BAAAAAAAAAAAAAAAP/////////+AAAAAAAAAB//v//GP///////////////+AAAAAAAAAAAAAAAAP////////8wAAAAAAAAAB//P/+EP///////////////8CAAAAAAAAAAAAAAAP////////wgAAAAAAAADj/jz/+AD///////////////4HgAAAAAAAAAAAAAAP////////gAAAAAAAAAH/4Fw/4AA//////////////+ACAAAAAAAAAAAAAAAP////////gAAAAAAAAAH/wAcP8PA//////////////8AAAAAAAAAAAAAAAAAP///////8AAAAAAAAAAH/gMHfV///////////////v4AMAAAAAAAAAAAAAAAP///////8AAAAAAAAAAH/IMCOH//////////////+ZwAMAAAAAAAAAAAAAAAH///////oAAAAAAAQAAH/AACGP//////////////8BwAMAAAAAAAAAAAAAAAH///////wAAAAAAAAAAH+AAYDH//////////////+g4AYAAAAAAAAAAAAAAAD///////wAAAAAAAAAAAgf+AABs//////////////g4D4AAAAAAAAAAAAAAAB///////wAAAAAAAAAAAh/+AAAA//////////////A4fwAAAAAAAAAAAAAAAB///////gAAAAAAAAAAB//8AAAA//////////////Ah2AAAAAAAAAAAAAAAAAP/////+AAAAAAAAAAAD//+AAAB//////////////gjwAAAAAAAAAAAAAAAAAH/////4AAAAAAAAAAQH///4GAB//////////////gBAAAAAAAAAAAAAAAAAAG/////4AAAAAAAAAAAP///8PwD//////////////gCAAAAAAAAAAAAAAAAAACf////4AAAAAAAAAAAP////v////////////////gAAAAAAAAAAAAAAAAAAABv//xAYAAAAAAAAAAAP//////3//H///////////gAAAAAAAAAAAAAAAAAAAAv//AAYAAAAAAAAAAAf/////////H///////////wAAAAAAAAAAAAAAAAAAAB3/+AAcAAAAAAAAAAB///////8//h///////////gAAAAAAAAAAAAAAAAAAAAZ/+AAMAAAAAAAAAAD///////8//wH//////////AAAAAAAAAAAAAAAAAAAAAJ/+AAEAAAAAAAAAAH///////+f/wB/f////////AAAAAAAAAAAAAAAAAAAAAI/8AAAAAAAAAAAAAH///////+f/44Af///////8QAAAAAAAAAAAAAAAAAAAACf8AAAAAAAAAAAAAP///////+H//+AP///////4gAAAAAAAAAAAAAAAAAAAAAP8AAvAAAAAAAAAAP////////H///AD///////ggAAAAAAAAAAAAAAAAAAAAAH8AQBggAAAAAAAAf////////n//+ADf/4P//YAAAAAAAAAAAAAAAAAAAAAAAH+A4AYAAAAAAAAAP////////j//+AAf/4H/+IAAAAAAAAAAAAAAAgAAAAAAAH/B4ABwAAAAAAAAP////////h//8AAf/gD/8YAAAAAAAAAAAAAAAAAAAAAAAD/lwAD8AAAAAAAAP////////x//4AAf/AD/8QAAAAAAAAAAAAAAAAAAAAAAAAf/wAAAAAAAAAAAP////////4//gAAf+AB/+AAwAAAAAAAAAAAAAAAAAAAAAAH/wAAAAAAAAAAAP////////4f+AAAf8AD//AAwAAAAAAAAAAAAAAAAAAAAAAAH/AAAAAAAAAAAf////////8/8AAAPwAAP/gAgAAAAAAAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAf////////+fgAAAPwAAP/gAwAAAAAAAAAAAAAAAAAAAAAAAA/AAAAAAAAAAAf/////////eAAAAHwAAP/gAsAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAf/////////gBAAAHwAAM/gAKAAAAAAAAAAAAAAAAAAAAAAAADABIAAAAAAAAH/////////gIAAADwAAEfgALAAAAAAAAAAAAAAAAAAAAAAAADgPfIAAAAAAAH/////////34AAADwAAIPABIAAAAAAAAAAAAAAAAAAAAAAAAAyPf+AAAAAAAD//////////4AAADoAAIEACBAAAAAAAAAAAAAAAAAAAAAAAAA8///AAAAAAAB//////////wAAABIAAMAAEHAAAAAAAAAAAAAAAAAAAAAAAAAE///gAAAAAAB//////////wAAAAMAAEAAADgIAAAAAAAAAAAAAAAAAAAAAAAAf//wAAAAAAAf/////////gAAAAMAADAAMDAAAAAAAAAAAAAAAAAAAAAAAAAA////gAAAAAAP/B///////gAAAAAABDgAeAAAAAAAAAAAAAAAAAAAAAAAAAAAf///wAAAAAACAA3//////AAAAAAAAxgA+AAAAAAAAAAAAAAAAAAAAAAAAAAAf///4AAAAAAAAAD/////+AAAAAAAAZgB8BAAAAAAAAAAAAAAAAAAAAAAAAAB////4AAAAAAAAAD/////8AAAAAAAAMwH8AIAAAAAAAAAAAAAAAAAAAAAAAAB////8AAAAAAAAAD/////wAAAAAAAAHQf8AIAAAAAAAAAAAAAAAAAAAAAAAAD////4AAAAAAAAAH/////gAAAAAAAAHgf8cIAAAAAAAAAAAAAAAAAAAAAAAAD/////AAAAAAAAAH/////AAAAAAAAAD4f8ASgAAAAAAAAAAAAAAAAAAAAAAAH////+4AAAAAAAAH/////AAAAAAAAABwP50QwAAAAAAAAAAAAAAAAAAAAAAAH/////+AAAAAAAAD////+AAAAAAAAAB8P5wAL4AgAAAAAAAAAAAAAAAAAAAAD//////4AAAAAAAB////8AAAAAAAAAA8AxQif/AAAAAAAAAAAAAAAAAAAAAAH//////8AAAAAAAA////4AAAAAAAAAAcAAQAD/gAAAAAAAAAAAAAAAAAAAAAH///////gAAAAAAA////4AAAAAAAAAAMABAAI/ywAAAAAAAAAAAAAAAAAAAAD///////gAAAAAAA////4AAAAAAAAAADgAAAIf8BAAAAAAAAAAAAAAAAAAAAD///////gAAAAAAAf///4AAAAAAAAAAB+AABA/4AAAAAAAAAAAAAAAAAAAAAB///////gAAAAAAAf///4AAAAAAAAAAAAfsgAOMAAAAAAAAAAAAAAAAAAAAAA///////AAAAAAAAf///8AAAAAAAAAAAABCAAAGgAAAAAAAAAAAAAAAAAAAAA///////AAAAAAAAP///+AAAAAAAAAAAAAAAAAAgBAAAAAAAAAAAAAAAAAAAAf/////+AAAAAAAAP///8AAAAAAAAAAAAAACgCAEAAAAAAAAAAAAAAAAAAAAAf/////8AAAAAAAAf///8AQAAAAAAAAAAAAB+CAAAAAAAQAAAAAAAAAAAAAAAP/////4AAAAAAAAf///+AQAAAAAAAAAAAAD8DAAAAAAAAAAAAAAAAAAAAAAAP/////4AAAAAAAA////+AwAAAAAAAAAAAA38DgAAAAAAAAAAAAAAAAAAAAAAH/////4AAAAAAAA////+BwAAAAAAAAAAAD/8HgAAAAAAAAAAAAAAAAAAAAAAB/////4AAAAAAAA////8PwAAAAAAAAAAAH//XgAABABAAAAAgAAAAAAAAAAAAf////4AAAAAAAA////wPgAAAAAAAAAAAP//3wAAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAA////gPgAAAAAAAAAAAP///wAAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAAf//+APgAAAAAAAAAAAf///8AAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAAf//+APgEAAAAAAAAAD////+AAIAAAAAAAAAIAAAAAAAAAAP////gAAAAAAAAP//+AfAAAAAAAAAAAf////+AAEAAAAAAAAAAAAAAAAAAAAP////AAAAAAAAAP///AfAAAAAAAAAAA//////AAAAAAAAAAAAAAAAAAAAAAAP///4AAAAAAAAAP//+APAAAAAAAAAAA//////gAAAAAAAAAAAAAAAAAAAAAAf///gAAAAAAAAAH//+AOAAAAAAAAAAB//////wAAAAAAAAAAAAAAAAAAAAAAf//+AAAAAAAAAAH//4AEAAAAAAAAAAA//////4AAAAAAAAAAAAAAAAAAAAAAf//+AAAAAAAAAAH//4AAAAAAAAAAAAB//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAH//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAAf//+AAAAAAAAAAD//wAAAAAAAAAAAAAf/////8AAAAAAAAAAAAAAAAAAAAAAf//8AAAAAAAAAAB//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///8AAAAAAAAAAB//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAAAAA//AAAAAAAAAAAAAAP/////4AAAAAAAAAAAAAAAAAAAAAAf//wAAAAAAAAAAA/+AAAAAAAAAAAAAAP/AP//wAAAAAAAAAAAAAAAAAAAAAA//vgAAAAAAAAAAA/4AAAAAAAAAAAAAAP8AG//gAAAAAAAAAAAAAAAAAAAAAA//3AAAAAAAAAAAAQAAAAAAAAAAAAAAAOAAF//gAAAAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//AAABAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/AAAAgAAAAAAAAAAAAAAAAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/AAAAQAAAAAAAAAAAAAAAAAD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABYAAAAcAAAAAAAAAAAAAAAAAB/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAADQAAAAAAAAAAAAAAAAAD/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAHAAAAAAAAAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAOAAAAAAAAAAAAAAAAAAF/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/AAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAP4AAAAAAL+HgBj/AAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAADf/gAAB//////////AAAAAAAAAAAAAAAAAAAAAAAABoAAAAAAAAAAAAAAAAB////8A////////////mAAAAAAAAAAAAAAAAAAAAAB38AAAAAAAAAAAAAAAGD////4D/////////////4AAAAAAAAAAAAAAAAAAAAAb+AAAAAAAAAAAM/gB//////4//////////////+gAAAAAAAAAAAAAAAAAAAD/8AAAAAAAA7+///////////5////////////////4AAAAAAAAAAAAAAHQABh5+AAAAAAAA//////////////////////////////gAAAAAAAAABgAAAP/+Gl/8AAAAAAAf/////////////////////////////+AAAAAAAAAAiARsAv/////+AAAAAAA//////////////////////////////sAAAAAAAAX////////////wAAAAAAF//////////////////////////////gAAAAAAAX///////////PwAAAAAAf///////////////////////////////gAAAAAD+P///////////8AAAAAAP////////////////////////////////zgAAAAAP///////////fgCAAD8A/////////////////////////////////+AAAAD4B///////////7wwAAD+AB///////////////////////////////+AAAAAAAA////////////wAAA/wAH///////////////////////////////+AAAAAAAP//////////////AAAA/////////////////////////////////+AAAAAAAH//////////////4D/n//////////////////////////////////8AAAAAH//////////////////////////////////////////////////////8A/wAP////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////';
  const TILT = 0.41; // axial tilt, radians
  let mask = null, dots = [], sats = [], active = false, builtW = 0;
  let rotY = -2.6, spin = 0, zoom = 1, zoomT = 1, lastT = 0, seen = 0;
  let dragX = null, dragY = null, tiltX = TILT, launches = 0;
  const pts = new Map(); // active touch pointers for pinch
  let pinchD = 0;

  function isLand(lat, lon) {
    if (!mask) {
      const bin = atob(LAND); mask = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) mask[i] = bin.charCodeAt(i);
    }
    const r = Math.min(179, Math.max(0, Math.floor(90 - lat)));
    const c = ((Math.floor(lon + 180) % 360) + 360) % 360;
    const k = r * 360 + c;
    return (mask[k >> 3] >> (7 - (k & 7))) & 1;
  }

  class GlobeParticle {
    constructor(lat, lon, land) {
      const la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
      this.x = Math.cos(la) * Math.sin(lo); this.y = Math.sin(la); this.z = Math.cos(la) * Math.cos(lo);
      this.land = land;
      const t = Math.random();
      this.size = land ? 0.5 + t * t * 2.4 : 0.45 + t * 0.5;
      this.hue = (lon + 180 + (Math.random() - 0.5) * 70 + 360) % 360; // prism sweep around the globe
      this.label = land && Math.random() < 0.05;
      this.phase = Math.random() * Math.PI * 2;
      this.tw = 0.6 + Math.random() * 1.4;
      this.sx = 0; this.sy = 0; this.sz = 0;
    }
  }

  class SatelliteParticle {
    constructor(burst) {
      this.r = 1.16 + Math.random() * 0.75;
      this.inc = (Math.random() - 0.5) * Math.PI * 0.95;
      this.node = Math.random() * Math.PI * 2;
      this.a = Math.random() * Math.PI * 2;
      this.speed = (0.35 + Math.random() * 0.55) / Math.pow(this.r, 1.5) * (Math.random() < 0.15 ? -1 : 1);
      this.hue = Math.random() * 360;
      this.len = 70 + (Math.random() * 70 | 0); // long, thin trails
      this.trail = [];
      this.born = burst ? performance.now() : -1e9;
    }
    update(dt) {
      this.a += this.speed * dt;
      // orbit in its own plane, then tilt and turn that plane
      const ox = Math.cos(this.a) * this.r, oz = Math.sin(this.a) * this.r;
      const y1 = -oz * Math.sin(this.inc), z1 = oz * Math.cos(this.inc);
      const x2 = ox * Math.cos(this.node) + z1 * Math.sin(this.node);
      const z2 = -ox * Math.sin(this.node) + z1 * Math.cos(this.node);
      this.trail.push([x2, y1, z2]);
      if (this.trail.length > this.len) this.trail.shift();
    }
  }

  function build() {
    builtW = W;
    dots = [];
    const want = W < 700 ? 2300 : 4200, sea = W < 700 ? 500 : 900;
    let tries = 0, landN = 0, seaN = 0;
    while ((landN < want || seaN < sea) && tries < 200000) {
      tries++;
      const u = Math.random() * 2 - 1, lon = Math.random() * 360 - 180;
      const lat = Math.asin(u) * 180 / Math.PI;
      const land = isLand(lat, lon);
      if (land && landN < want) { dots.push(new GlobeParticle(lat, lon, true)); landN++; }
      else if (!land && seaN < sea) { dots.push(new GlobeParticle(lat, lon, false)); seaN++; }
    }
    sats = [];
    for (let i = 0; i < globeSats; i++) sats.push(new SatelliteParticle(false));
  }

  function refill() {
    active = true;
    if (!dots.length || Math.abs(W - builtW) > 40) build();
    lastT = performance.now(); seen = ptr.presses || 0;
    zoom = 0.35; zoomT = 1; spin = 1.4; rotY = -2.6 - 1.2; // swing in and settle facing Korea
  }
  function hide() { active = false; dragX = null; pts.clear(); }
  function resize() { if (active && Math.abs(W - builtW) > 40) build(); }
  function reset() { zoomT = 1; spin = 0; tiltX = TILT; }

  // input: wheel and pinch zoom, drag spin
  function onWheel(e) { zoomT = Math.max(0.55, Math.min(2.8, zoomT * Math.exp(-e.deltaY * 0.0012))); }
  function onDown(e) {
    if (e.pointerType !== 'mouse') pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinchD = Math.hypot(a[0] - b[0], a[1] - b[1]); }
    dragX = e.clientX; dragY = e.clientY;
  }
  function onMove(e) {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinchD > 0) zoomT = Math.max(0.55, Math.min(2.8, zoomT * d / pinchD));
      pinchD = d; return;
    }
    if (dragX === null || !ptr.down) return;
    const dx = e.clientX - dragX, dy = e.clientY - dragY;
    const R = Math.min(W, H) * 0.34 * zoom;
    rotY += dx / R; tiltX = Math.max(-1.1, Math.min(1.3, tiltX + dy / R));
    spin = dx / R * 40;
    dragX = e.clientX; dragY = e.clientY;
  }
  function onUp(e) { pts.delete(e.pointerId); if (pts.size < 2) pinchD = 0; dragX = null; }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!active) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    const dark = (themeBtn.dataset.mode || 'dark') === 'dark';
    const t = now / 1000;

    // a click launches a satellite (a drag doesn't)
    if ((ptr.presses || 0) !== seen) { seen = ptr.presses || 0; launches++; }
    if (launches && !ptr.down) {
      if (sats.length > 48) sats.splice(0, launches);
      for (; launches > 0; launches--) sats.push(new SatelliteParticle(true));
    }
    while (sats.length < globeSats) sats.push(new SatelliteParticle(true));
    while (sats.length > globeSats + 40) sats.shift();

    zoom += (zoomT - zoom) * (1 - Math.exp(-dt * 4));
    spin *= Math.exp(-dt * 1.6);
    if (dragX === null) rotY += ((autoRotate ? 0.14 : 0) + spin) * dt;
    if (dragX === null) tiltX += (TILT - tiltX) * (1 - Math.exp(-dt * 0.8));

    const mobile = W < 700;
    const R = Math.min(W, H) * (mobile ? 0.36 : 0.34) * zoom;
    const cx = mobile ? W * 0.5 : W * 0.63, cy = mobile ? H * 0.64 : H * 0.52;
    const camD = 3.4;
    const sy = Math.sin(rotY), cyR = Math.cos(rotY), sx = Math.sin(tiltX), cxR = Math.cos(tiltX);
    const proj = (x, y, z, out) => {
      const f = camD / (camD - z);
      out[0] = cx + x * R * f; out[1] = cy - y * R * f; out[2] = z; out[3] = f;
    };
    const tmp = [0, 0, 0, 0];

    // glow behind the sphere
    const g = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.35);
    g.addColorStop(0, dark ? 'rgba(120,140,255,0.10)' : 'rgba(60,80,160,0.06)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2); ctx.fill();

    // project dots; the cursor gently lifts the ground beneath it
    const hover = ptr.inside && !ptr.down, hr = curRad * 0.8;
    for (const d of dots) {
      const x1 = d.x * cyR + d.z * sy, z1 = -d.x * sy + d.z * cyR;
      const y2 = d.y * cxR - z1 * sx, z2 = d.y * sx + z1 * cxR;
      proj(x1, y2, z2, tmp);
      let lift = 0;
      if (hover && z2 > 0) {
        const dd = Math.hypot(tmp[0] - ptr.x, tmp[1] - ptr.y);
        if (dd < hr) { lift = 1 - dd / hr; proj(x1 * (1 + lift * 0.09), y2 * (1 + lift * 0.09), z2 * (1 + lift * 0.09), tmp); }
      }
      d.sx = tmp[0]; d.sy = tmp[1]; d.sz = z2; d.f = tmp[3]; d.lift = lift;
    }

    const drawSats = front => {
      ctx.lineCap = 'round';
      for (const s of sats) {
        const tr = s.trail, n = tr.length;
        if (n < 2) continue;
        const age = Math.min(1, (now - s.born) / 900);
        let prev = null;
        for (let i = 0; i < n; i++) {
          const p = tr[i];
          // satellites share the camera tilt but not the earth's spin
          const y2 = p[1] * cxR - p[2] * sx, z2 = p[1] * sx + p[2] * cxR;
          proj(p[0], y2, z2, tmp);
          const cur = [tmp[0], tmp[1], z2, tmp[3]];
          const hidden = z2 < 0 && Math.hypot(cur[0] - cx, cur[1] - cy) < R * cur[3];
          if (prev && (z2 >= 0) === front && !hidden && !prev[4]) {
            const k = i / (n - 1);
            // thin solid line that fades from nothing at the tail to full colour at the satellite
            ctx.strokeStyle = `hsla(${(s.hue + (1 - k) * 60) % 360},95%,${dark ? 62 + k * 18 : 40 + k * 8}%,${Math.pow(k, 1.6) * 0.95 * age})`;
            ctx.lineWidth = (0.25 + k * 0.3) * cur[3]; // hairline
            ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(cur[0], cur[1]); ctx.stroke();
          }
          cur.push(hidden); prev = cur;
        }
        const h = prev;
        if (h && (h[2] >= 0) === front && !h[4]) {
          ctx.fillStyle = dark ? '#ffffff' : `hsl(${s.hue},80%,35%)`;
          ctx.beginPath(); ctx.arc(h[0], h[1], 1.0 * h[3] * age, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `hsla(${s.hue},100%,70%,${0.25 * age})`;
          ctx.beginPath(); ctx.arc(h[0], h[1], 3 * h[3] * age, 0, Math.PI * 2); ctx.fill();
        }
      }
    };

    if (dark) ctx.globalCompositeOperation = 'lighter';
    for (const s of sats) s.update(dt);
    drawSats(false);

    // dots: far side faint, near side bright; prism hue, random size, slow shimmer
    const L = dark ? 64 : 46;
    for (let pass = 0; pass < 2; pass++) {
      for (const d of dots) {
        const front = d.sz >= 0;
        if ((pass === 1) !== front) continue;
        const depth = (d.sz + 1) / 2;
        const shimmer = 0.75 + 0.25 * Math.sin(t * d.tw + d.phase);
        const a = (front ? 0.35 + 0.65 * depth : 0.05 + 0.12 * depth) * shimmer * (d.land ? 1 : 0.35);
        ctx.fillStyle = `hsla(${d.hue},${d.land ? 90 : 40}%,${L + d.lift * 20}%,${Math.min(1, a + d.lift * 0.5)})`;
        const r = d.size * d.f * (zoom * 0.6 + 0.4) * (1 + d.lift * 1.2);
        if (r < 1.1) ctx.fillRect(d.sx - r, d.sy - r, r * 2, r * 2);
        else { ctx.beginPath(); ctx.arc(d.sx, d.sy, r, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    ctx.globalCompositeOperation = 'source-over';

    // 5% of the land dots carry their live screen coordinates, blinking in and out
    ctx.font = `500 ${mobile ? 8 : 9}px "IBM Plex Mono", ui-monospace, Menlo, monospace`;
    ctx.textBaseline = 'middle';
    let shown = 0;
    const cap = mobile ? 14 : 34;
    for (const d of dots) {
      if (!d.label || d.sz < 0.25 || shown >= cap) continue;
      const on = Math.sin(t * 0.7 + d.phase * 3);
      if (on < 0.15) continue;
      shown++;
      const a = Math.min(1, (on - 0.15) * 3) * (0.35 + 0.65 * d.sz);
      ctx.strokeStyle = `hsla(${d.hue},80%,${dark ? 70 : 40}%,${a * 0.6})`;
      ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(d.sx + 2, d.sy - 2); ctx.lineTo(d.sx + 9, d.sy - 9); ctx.lineTo(d.sx + 14, d.sy - 9); ctx.stroke();
      ctx.fillStyle = dark ? `rgba(235,235,230,${a})` : `rgba(30,30,28,${a})`;
      ctx.fillText(`x${Math.round(d.sx)} y${Math.round(d.sy)}`, d.sx + 16, d.sy - 9);
    }

    if (dark) ctx.globalCompositeOperation = 'lighter';
    drawSats(true);
    ctx.globalCompositeOperation = 'source-over';
    cvs.style.cursor = dragX !== null && ptr.down ? 'grabbing' : 'grab';
  }

  return { refill, hide, resize, reset, draw, onWheel, onDown, onMove, onUp, update() {}, step() {}, isDone: () => true,
    get count() { return sats.length; } };
})();
