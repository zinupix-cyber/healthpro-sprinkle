// ---------- effect menu ----------
const fxBtns = Array.from(document.querySelectorAll('.effects .fx'));
const FX_LABEL = {
  sprinkle: { reset: '글자로 다시 모으기', aria: '중력에 따라 쏟아지는 스프링클 파티클' },
  gumball: { reset: '다시 흩뿌리기', aria: '공간에 퍼져 구 형태로 회전하는 검볼' },
  vine: { reset: '다시 자라기', aria: '위에서 자라나 흔들리는 덩굴 줄기' },
  needle: { reset: '구체로 모으기', aria: '커서를 따라다니다 3D로 흩어지는 바늘 구체' },
  flux: { reset: '다음 형태', aria: '공간 속을 흐르며 형태를 바꾸는 미세 입자 성운' },
  liquid: { reset: '잔잔하게', aria: '커서를 따라 물결이 번지는 수면' },
  wave: { reset: '잔잔하게', aria: '빛나는 입자로 이루어진 파도' },
  face: { reset: '흩어졌다 모이기', aria: '스캔 라인 점으로 그려진 얼굴' },
  globe: { reset: '처음 시점으로', aria: '프리즘 색 점으로 그려진 자전하는 지구와 위성' },
  time: { reset: '색 바꾸기', aria: '유리 링이 떠 있는 현재 시각' },
  city: { reset: '스캔 펄스', aria: '빛나는 선으로 그려진 미래 도시' },
  ribbon: { reset: '흐름 바꾸기', aria: '빛의 입자로 엮은 3D 리본' },
  diamond: { reset: '반짝이기', aria: '빛나는 입자로 이루어져 파편이 흩날리는 3D 다이아몬드' },
  shadow: { reset: '', aria: '빛나는 공이 위에서 떨어지며 기둥에 튕기는 핀볼' }
};
function setEffect(name) {
  if (name === effect || !FX_LABEL[name]) return;
  effect = name;
  syncBar();
  fxBtns.forEach(b => b.setAttribute('aria-current', String(b.dataset.fx === name)));
  pourBtn.textContent = FX_LABEL[name].reset;
  cvs.setAttribute('aria-label', FX_LABEL[name].aria);
  gAngle = gFrom = gTo = Math.PI / 2;
  nextTurn = Infinity;
  cvs.style.cursor = '';
  syncPanel();
  if (name !== 'needle') needle.hide();
  if (name !== 'gumball') gum.hide();
  if (name !== 'flux') flux.hide();
  if (name !== 'liquid') liquid.hide();
  if (name !== 'wave') wave.hide();
  if (name !== 'face') face.hide();
  if (name !== 'globe') globe.hide();
  if (name !== 'time') timefx.hide();
  if (name !== 'city') city.hide();
  if (name !== 'ribbon') ribbon.hide();
  if (name !== 'diamond') diamond.hide();
  if (name !== 'shadow') shadow.hide();
  if (name === 'gumball') {
    gum.refill();
  } else if (name === 'vine') {
    vine.refill();
  } else if (name === 'city') {
    city.refill();
  } else if (name === 'ribbon') {
    ribbon.refill();
  } else if (name === 'diamond') {
    diamond.refill();
  } else if (name === 'shadow') {
    shadow.refill();
  } else if (name === 'time') {
    timefx.refill();
  } else if (name === 'globe') {
    globe.refill();
  } else if (name === 'face') {
    face.refill();
  } else if (name === 'wave') {
    wave.refill();
  } else if (name === 'liquid') {
    liquid.refill();
  } else if (name === 'flux') {
    flux.refill();
  } else if (name === 'needle') {
    needle.refill();
  } else {
    phase = 'text'; fading = false; fadeA = 1; pourDone = true;
    buildText(true);
  }
}
fxBtns.forEach(b => b.addEventListener('click', () => setEffect(b.dataset.fx)));

// ---------- effect switcher (works on every page) ----------
{
  const sw = document.getElementById('fxsw'), nameBtn = document.getElementById('fxName'), list = document.getElementById('fxList');
  const parts = b => ({ n: (b.querySelector('.fx-num') || {}).textContent || '', label: b.textContent.replace((b.querySelector('.fx-num') || {}).textContent || '', '').trim() });
  const idx = () => Math.max(0, fxBtns.findIndex(b => b.dataset.fx === effect));
  const onSub = () => (location.hash.slice(1) || 'home') !== 'home';
  const pick = name => {
    setEffect(name);
    // on a content page the sprinkle word would sit under the copy, so let it fall straight away
    if (name === 'sprinkle' && onSub() && phase === 'text' && T > 0 && !fading) release(W / 2, H * 0.78);
  };
  const render = () => {
    const cur = parts(fxBtns[idx()]);
    nameBtn.innerHTML = `<span class="n">${cur.n}</span><span>${cur.label}</span>`;
    list.innerHTML = '';
    fxBtns.forEach((b, i) => {
      const p = parts(b), it = document.createElement('button');
      it.type = 'button'; it.setAttribute('role', 'option');
      it.setAttribute('aria-selected', String(i === idx()));
      it.innerHTML = `<span class="n">${p.n}</span><span>${p.label}</span>`;
      it.addEventListener('click', () => { pick(b.dataset.fx); setOpen(false); });
      list.appendChild(it);
    });
  };
  const setOpen = open => { sw.classList.toggle('open', open); nameBtn.setAttribute('aria-expanded', String(open)); };
  nameBtn.addEventListener('click', e => { e.stopPropagation(); setOpen(!sw.classList.contains('open')); });
  const step = d => { const n = fxBtns.length; pick(fxBtns[(idx() + d + n) % n].dataset.fx); };
  // swipe the switcher sideways to change the motion: left for the next one, right for the previous.
  // the name follows the finger, then the new name slides in from the side it was pushed toward
  let sw0 = null, swiped = false;
  const pill = sw;
  pill.addEventListener('pointerdown', e => {
    if (e.target.closest('#fxList') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    sw0 = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, dx: 0 }; swiped = false;
  });
  pill.addEventListener('pointermove', e => {
    if (!sw0 || e.pointerId !== sw0.id) return;
    const dx = e.clientX - sw0.x, dy = e.clientY - sw0.y;
    if (!sw0.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      sw0.on = true; try { pill.setPointerCapture(e.pointerId); } catch (err) {}
      nameBtn.classList.add('dragging'); setOpen(false);
    }
    sw0.dx = dx;
    nameBtn.style.setProperty('--dx', (dx * 0.5).toFixed(1) + 'px');
    nameBtn.style.setProperty('--fade', Math.max(0.2, 1 - Math.abs(dx) / 140).toFixed(2));
  });
  const swEnd = e => {
    if (!sw0 || e.pointerId !== sw0.id) return;
    const { dx, on } = sw0; sw0 = null;
    nameBtn.classList.remove('dragging'); nameBtn.style.removeProperty('--dx'); nameBtn.style.removeProperty('--fade');
    if (!on) return;
    swiped = true; setTimeout(() => { swiped = false; }, 350);    // the click after a swipe is not a tap
    if (Math.abs(dx) < 36) return;
    const d = dx < 0 ? 1 : -1;
    step(d);
    if (window.sfxPlay) window.sfxPlay('fx');                 // same sound as the arrows
    nameBtn.classList.remove('sw-in-l', 'sw-in-r'); void nameBtn.offsetWidth;
    nameBtn.classList.add(d > 0 ? 'sw-in-r' : 'sw-in-l');
    setTimeout(() => nameBtn.classList.remove('sw-in-l', 'sw-in-r'), 420);
  };
  pill.addEventListener('pointerup', swEnd);
  pill.addEventListener('pointercancel', swEnd);
  pill.addEventListener('click', e => { if (swiped) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.getElementById('fxPrev').addEventListener('click', () => step(-1));
  document.getElementById('fxNext').addEventListener('click', () => step(1));
  document.addEventListener('click', e => { if (!sw.contains(e.target)) setOpen(false); });
  window.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  // stay in step with the home list and the language toggle
  const mo = new MutationObserver(render);
  fxBtns.forEach(b => mo.observe(b, { attributes: true, attributeFilter: ['aria-current'], childList: true, subtree: true, characterData: true }));
  render();
  // only on content pages
  const place = view => { const on = view !== 'home'; sw.classList.toggle('shown', on); if (!on) setOpen(false); };
  window.addEventListener('pagechange', e => place(e.detail));
  place(location.hash.slice(1) || 'home');
}

// per-effect options
const bindRange = (id, outId, fn) => {
  const el = document.getElementById(id), out = document.getElementById(outId);
  el.addEventListener('input', () => { const v = parseFloat(el.value); out.textContent = '×' + v.toFixed(1); fn(v); });
};
bindRange('spinRange', 'spinOut', v => { spinMul = v; });
bindRange('spreadRange', 'spreadOut', v => { spreadMul = v; });
bindRange('windRange', 'windOut', v => { windMul = v; });
bindRange('fluxSizeRange', 'fluxSizeOut', v => { fluxSize = v; });
bindRange('fluxFlowRange', 'fluxFlowOut', v => { fluxFlow = v; });
bindRange('liquidDampRange', 'liquidDampOut', v => { liquidDamp = 0.982 + v * 0.0155; });
bindRange('liquidRefractRange', 'liquidRefractOut', v => { liquidRefract = v; });
bindRange('liquidScaleRange', 'liquidScaleOut', v => { liquidScale = v; });
bindRange('waveAmpRange', 'waveAmpOut', v => { waveAmp = v; });
bindRange('waveSpeedRange', 'waveSpeedOut', v => { waveSpeed = v; });
bindRange('faceGlitchRange', 'faceGlitchOut', v => { faceGlitch = v; });
bindRange('faceSizeRange', 'faceSizeOut', v => { faceSize = v; });
bindRange('timeRefractRange', 'timeRefractOut', v => { timeRefract = v; });
bindRange('timeRingRange', 'timeRingOut', v => { timeRing = v; });
bindRange('citySpeedRange', 'citySpeedOut', v => { citySpeed = v; });
bindRange('diamondZoomRange', 'diamondZoomOut', v => { diamondZoom = v; });
bindRange('diamondShardRange', 'diamondShardOut', v => { diamondShards = v; });
bindRange('shadowSpeedRange', 'shadowSpeedOut', v => { shadowSpeed = v; });
{ const el = document.getElementById('shadowLightsRange'), out = document.getElementById('shadowLightsOut');
  el.addEventListener('input', () => { shadowLights = parseInt(el.value, 10); out.textContent = el.value; }); }
{ const el = document.getElementById('globeSatRange'), out = document.getElementById('globeSatOut');
  el.addEventListener('input', () => { globeSats = parseInt(el.value, 10); out.textContent = el.value; }); }
// globe input: zoom on wheel/pinch, drag to spin
cvs.addEventListener('pointerdown', e => { if (effect === 'globe') globe.onDown(e); });
window.addEventListener('pointermove', e => { if (effect === 'globe') globe.onMove(e); });
window.addEventListener('pointerup', e => { if (effect === 'globe') globe.onUp(e); });
window.addEventListener('pointercancel', e => { if (effect === 'globe') globe.onUp(e); });
// diamond: wheel or pinch zooms the stone (pinch works anywhere on the page, not only on the bare canvas)
window.addEventListener('pointerdown', e => { if (effect === 'diamond' && !(e.target.closest && e.target.closest('button, a, input, .mp, .lyr, .controls'))) diamond.onDown(e); }, true);
window.addEventListener('pointermove', e => { if (effect === 'diamond') diamond.onMove(e); });
window.addEventListener('pointerup', e => { if (effect === 'diamond') diamond.onUp(e); });
window.addEventListener('pointercancel', e => { if (effect === 'diamond') diamond.onUp(e); });
// tap the compass: gravity turns 90° clockwise right away
document.getElementById('compassBtn').addEventListener('click', () => {
  const now = performance.now();
  const next = Math.round(gTo / (Math.PI / 2)) * (Math.PI / 2) + Math.PI / 2;
  gAngle = gFrom = gTo = next;
  arrow.setAttribute('transform', `rotate(${(next - Math.PI / 2) * 180 / Math.PI} 10 10)`);
  if (autoRotate) nextTurn = now + TURN_EVERY;
});
syncPanel();
// leaving home breaks the word so the page copy isn't sitting on top of it
window.addEventListener('pagechange', e => {
  if (e.detail !== 'home' && effect === 'sprinkle' && phase === 'text' && T > 0 && !fading) release(W / 2, H * 0.78);
});
themeBtn.addEventListener('click', toggleTheme);
radSlider.addEventListener('input', () => { if (radAuto) setRadAuto(false); setRadScale(parseFloat(radSlider.value)); });
radAutoBtn.addEventListener('click', () => setRadAuto(!radAuto));
cvs.addEventListener('wheel', e => {
  e.preventDefault();
  if (effect === 'globe') { globe.onWheel(e); return; }
  if (effect === 'diamond') { diamond.onWheel(e); return; }
  if (radAuto) setRadAuto(false);
  setRadScale(radScale * Math.exp(-e.deltaY * 0.0015));
}, { passive: false });
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readTheme);

window.addEventListener('keydown', e => {
  const now = performance.now();
  const map = { ArrowDown: Math.PI / 2, ArrowUp: -Math.PI / 2, ArrowLeft: Math.PI, ArrowRight: 0 };
  if (e.key in map) {
    e.preventDefault();
    setGravity(map[e.key], now);
    if (autoRotate) nextTurn = now + TURN_EVERY;
  } else if (e.key === ' ' && e.target === document.body) {
    e.preventDefault(); setAuto(!autoRotate, now);
  } else if (e.key === 'r' || e.key === 'R') {
    resetCurrent();
  } else if (/^[1-9]$/.test(e.key) && fxBtns[+e.key - 1]) {
    setEffect(fxBtns[+e.key - 1].dataset.fx);
  } else if (e.key === 'Escape') {
    setMenu(false);
  } else if (e.key === 't' || e.key === 'T') {
    toggleTheme();
  } else if (e.key === '[' || e.key === ']') {
    if (radAuto) setRadAuto(false);
    setRadScale(radScale + (e.key === ']' ? 0.15 : -0.15));
  } else if (e.key === 'a' || e.key === 'A') {
    setRadAuto(!radAuto);
  }
});

let rt, lastW = window.innerWidth;
window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => {
  // phone toolbars change only the height: keep vines, just resize the canvas
  const widthChanged = Math.abs(window.innerWidth - lastW) > 40;
  lastW = window.innerWidth;
  resize(false); gum.grid();
  if (effect === 'vine' && widthChanged) vine.refill();
  needle.resize();
  flux.resize();
  liquid.resize();
  wave.resize();
  face.resize();
  globe.resize();
  timefx.resize();
  city.resize();
  ribbon.resize();
  diamond.resize();
  shadow.resize();
  if (effect === 'sprinkle' && phase === 'text') buildText(false);
}, 120); });

resize(true);
readTheme();
setAuto(autoRotate, performance.now());
setHint();
const fontReady = (document.fonts && document.fonts.load)
  ? Promise.race([document.fonts.load('400 100px "Archivo Black"'), new Promise(r => setTimeout(r, 1500))])
  : Promise.resolve();
// every visit opens on a different motion. it is chosen now, before the fonts arrive, so a 3D one can
// start fetching its engine in parallel instead of waiting for the type
const pickFx = fxBtns[Math.floor(Math.random() * fxBtns.length)].dataset.fx;
if (!['sprinkle', 'vine', 'globe'].includes(pickFx)) loadThree().catch(() => {});
fontReady.catch(() => {}).then(() => {
  buildText(true);
  const startPage = location.hash.slice(1);
  if (pickFx !== 'sprinkle') setEffect(pickFx);
  else if (startPage && startPage !== 'home') release(W / 2, H * 0.78);
  window.__fxPicked = effect; window.dispatchEvent(new CustomEvent('fxpicked', { detail: effect })); // the music player picks a song to match
  last = performance.now();
  requestAnimationFrame(frame);
});
