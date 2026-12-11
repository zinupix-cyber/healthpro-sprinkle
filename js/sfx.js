/* button sounds: page moves (main menu, "next", back to home) and switching the motion effect.
   Synthesised on the fly (no files). The main menu is a weighty, muted "thock"; next, home and the effect switch are lighter taps.
   The thock: a low body that drops in pitch,
   a touch of overtone so phone speakers still carry it, and a tiny soft click on the attack. */
(() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  let ac = null, bus = null, noise = null;
  function ctx() {
    if (!ac) {
      ac = new AC();
      bus = ac.createGain(); bus.gain.value = 0.32;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.5;
      bus.connect(lp).connect(ac.destination);
      noise = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.6), ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function env(g, t, peak, len) {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  }
  // one press: body + overtone + click
  function thock(f, at = 0, lvl = 1, len = 0.24) {
    const t = ac.currentTime + at;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    env(g, t, lvl, len); o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.02);
    const h = ac.createOscillator(), hg = ac.createGain();
    h.type = 'triangle'; h.frequency.setValueAtTime(f * 2.4, t); h.frequency.exponentialRampToValueAtTime(f * 2, t + 0.05);
    env(hg, t, lvl * 0.28, len * 0.45); h.connect(hg).connect(bus); h.start(t); h.stop(t + len);
    const n = ac.createBufferSource(), bp = ac.createBiquadFilter(), ng = ac.createGain();
    n.buffer = noise; bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.9;
    env(ng, t, lvl * 0.22, 0.025); n.connect(bp).connect(ng).connect(bus); n.start(t); n.stop(t + 0.04);
  }
  // a short, bright air brush for the effect switch
  function air(at = 0, len = 0.16) {
    const t = ac.currentTime + at;
    const n = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    n.buffer = noise; bp.type = 'bandpass'; bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(2200, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + len * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    n.connect(bp).connect(g).connect(bus); n.start(t); n.stop(t + len + 0.02);
  }
  const SOUNDS = {
    menu: () => thock(150),                                   // one firm press
    home: () => { thock(340, 0, 0.45, 0.12); thock(270, 0.06, 0.4, 0.16); }, // two light taps, stepping down
    get next() { return this.home; },                         // next page: the same light taps
    fx:   () => { thock(420, 0, 0.4, 0.1); air(0.005); }      // a light flick with a short airy brush
  };
  const FX = '.effects .fx, #fxPrev, #fxNext, #fxList [role="option"]';
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('.pages a, a.next, a.back, ' + FX);
    if (!a) return;
    const kind = a.matches(FX) ? 'fx' : a.matches('.pages a') ? 'menu' : a.matches('a.back') || a.getAttribute('href') === '#home' ? 'home' : 'next';
    try { ctx(); SOUNDS[kind](); } catch (err) {}
  }, true);
  window.sfxPlay = kind => { try { ctx(); SOUNDS[kind](); } catch (err) {} };   // for gestures that are not clicks
})();

/* haptics: a light tick under the finger on the main menu and on the ways back home only.
   Android: the Vibration API. iPhone (iOS 18+): Safari has no Vibration API, but toggling a native
   "switch" checkbox gives the system's own tick, so a hidden one is flipped. Desktop: nothing happens. */
(() => {
  let tick = null;
  if (navigator.vibrate) {
    tick = pattern => { try { navigator.vibrate(pattern); } catch (e) {} };
  } else if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform))) {
    const label = document.createElement('label'), input = document.createElement('input');
    input.type = 'checkbox'; input.setAttribute('switch', ''); input.tabIndex = -1;
    label.setAttribute('aria-hidden', 'true'); label.style.display = 'none';
    label.appendChild(input); document.head.appendChild(label);
    tick = () => label.click();
  }
  if (!tick) return;
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('.pages a, a.back, a.next[href="#home"]');
    if (!a) return;
    // the menu gets one firm tick; going home a softer double tick (a single tick on iPhone)
    tick(a.matches('.pages a') ? 14 : [8, 45, 8]);
  }, true);
})();
