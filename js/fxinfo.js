/* motion info: with the motion options open, an (i) button sits above the close button. it fades the
   whole site away so only the motion is left, and brings up a short card in the middle: the motion's
   name set in a typeface chosen for it, what it means (the design idea behind it) and how it is built.
   the switcher pill at the bottom (or the arrow keys) step through the motions without leaving; × or Esc goes back. */
(() => {
  const INFO = {
    sprinkle: { font: '"Fredoka", sans-serif', weight: 600,
      ko: '이름을 이루던 스프링클이 중력을 만나 쏟아집니다. 무너진 질서도 언제든 다시 쌓을 수 있습니다.',
      en: 'Sprinkles that spell a name give way to gravity. Order can fall apart, and can always be built again.',
      tech: ['Canvas 2D', 'Fixed-step physics · 120 Hz', 'Text-to-particle sampling', 'Rotating gravity', 'Sleep-at-rest'] },
    gumball: { font: '"Bagel Fat One", sans-serif', weight: 400,
      ko: '크기도 색도 다른 공들이 하나의 구로 함께 돕니다. 부딪혀도 흩어지지 않는, 다양성의 균형입니다.',
      en: 'Balls of every size and colour turn as one sphere. They collide, yet hold together: the balance of diversity.',
      tech: ['three.js', 'InstancedMesh', 'Clearcoat PBR material', 'Mass-weighted collisions', 'Studio environment light'] },
    vine: { font: '"Cormorant Garamond", serif', weight: 500, italic: true,
      ko: '덩굴은 손길에 흔들리다가도 제자리를 찾아갑니다. 유연함이 곧 회복력이라는 자연의 문법입니다.',
      en: 'Vines sway at every touch and find their way back. Nature’s grammar: flexibility is resilience.',
      tech: ['Canvas 2D', 'Verlet integration', 'Rope constraints', 'Bending stiffness', 'Grab & fling'] },
    needle: { font: '"Syncopate", sans-serif', weight: 700,
      ko: '하나로 응축된 바늘들이 공간으로 흩어졌다 다시 모입니다. 집중과 확산, 생각이 움직이는 방식입니다.',
      en: 'Needles packed into one sphere burst through space, then gather again. Focus and expansion: how ideas move.',
      tech: ['three.js', '1,800 instanced needles', 'Quaternion slerp morph', 'ACES tone mapping', 'Depth fog'] },
    flux: { font: '"Syne", sans-serif', weight: 800,
      ko: '수만 개의 입자가 은하, 매듭, 물결로 끝없이 형태를 바꿉니다. 의미는 그 흐름 속에서 생겨납니다.',
      en: 'Countless particles shift from galaxy to knot to wave. Form never settles; meaning emerges in the flow.',
      tech: ['three.js', 'Custom GLSL shaders', '3D simplex noise flow', '60K GPU particles', 'Morph targets'] },
    liquid: { font: '"Fraunces", serif', weight: 300, italic: true,
      ko: '지나간 자리마다 잔물결이 번지고 빛이 휘어집니다. 작은 움직임도 반드시 흔적을 남깁니다.',
      en: 'Ripples spread wherever you pass, and light bends with them. Even the smallest gesture leaves a trace.',
      tech: ['WebGL', 'Height-field water simulation', 'Ping-pong render targets', '9-point Laplacian', 'Refraction & caustics'] },
    wave: { font: '"Instrument Serif", serif', weight: 400, italic: true,
      ko: '빛나는 점들이 너울이 되어 바다를 이룹니다. 멀리선 하나의 흐름, 가까이선 모두 하나의 점입니다.',
      en: 'Glowing points swell into an ocean. From afar, one vast motion; up close, every wave is a single point.',
      tech: ['three.js', 'Point-field ocean', 'Layered swell shader', 'Ripple rings', 'Raycast cursor lift'] },
    face: { font: '"VT323", monospace', weight: 400,
      ko: '얼굴이 스캔 라인 위의 점으로 흩어졌다 다시 모입니다. 디지털 안에서 사람을 그리는 방식에 대한 질문입니다.',
      en: 'A face dissolves into scanline points and comes back. A question of how we draw people in the digital.',
      tech: ['three.js', 'Image-to-scanline sampling', 'Relief from light', 'Glitch tearing shader', 'Head tracking'] },
    globe: { font: '"Orbitron", sans-serif', weight: 700,
      ko: '프리즘 빛 지구 위로 위성들이 저마다의 궤도를 돕니다. 연결된 세계, 그 사이를 오가는 데이터의 궤적입니다.',
      en: 'Satellites circle a prism-dotted earth on orbits of their own. A connected world, and the paths data travels.',
      tech: ['Canvas 2D', 'Hand-built 3D projection', 'Land-mask dot sampling', 'Orbital light trails', 'Drag · wheel · pinch camera'] },
    city: { font: '"Share Tech Mono", monospace', weight: 400,
      ko: '빛나는 선으로만 그린 미래 도시를 비행합니다. 모든 경험은 설계도에서 시작됩니다.',
      en: 'A flight through a future city drawn only in light. Every experience starts as a blueprint.',
      tech: ['three.js', 'LineSegments city', 'Endless world wrap', 'Glyph-atlas code rain', 'Scan-pulse shader'] },
    ribbon: { font: '"Italiana", serif', weight: 400,
      ko: '빛 입자로 엮은 리본이 깊은 공간을 유영합니다. 흩어진 점도 하나의 결을 이룰 때 이야기가 됩니다.',
      en: 'Ribbons of light drift through deep space. Scattered points become a story when they form one weave.',
      tech: ['three.js', 'GPU particle ribbons', 'Silk sheen shading', 'Depth-of-field bokeh', 'Pose interpolation'] },
    diamond: { font: '"Cinzel", serif', weight: 600,
      ko: '가장 깊은 압력이 가장 단단한 빛을 만듭니다. 회전하는 다이아몬드, 그 파편은 꿈처럼 흩날립니다.',
      en: 'The deepest pressure makes the hardest light. A diamond turns while its shards drift away like a dream.',
      tech: ['three.js', 'Brilliant-cut point sampling', 'Iridescent facet shading', 'Shader-driven shards', 'Pinch & wheel zoom'] },
    shadow: { font: '"Bungee", sans-serif', weight: 400,
      ko: '꺼진 전구는 부딪히는 순간에만 빛납니다. 충돌은 피할 것이 아니라, 빛이 나는 순간입니다.',
      en: 'Dark bulbs light up only at the moment they strike. Collision is not to avoid; it is when light happens.',
      tech: ['WebGL fragment shader', 'Soft shadow casting', 'Circle collision physics', 'Spring-damped pegs', 'Sphere shading'] }
  };
  const FONTS = 'family=Fredoka:wght@600&family=Bagel+Fat+One&family=Cormorant+Garamond:ital,wght@1,500&family=Syncopate:wght@700'
    + '&family=Syne:wght@800&family=Fraunces:ital,wght@1,300&family=Instrument+Serif:ital@1&family=VT323&family=Orbitron:wght@700'
    + '&family=Share+Tech+Mono&family=Italiana&family=Cinzel:wght@600&family=Bungee';

  const btns = () => Array.from(document.querySelectorAll('.effects .fx'));
  // a motion's name in either language, from the button's own copies (the site swaps them in place)
  const nameOf = (b, lang) => {
    const html = (lang === 'ko' ? b.dataset.ko : b.dataset.en) || b.innerHTML;
    return html.replace(/<span class="fx-num">[^<]*<\/span>/, '').replace(/<[^>]+>/g, '').trim();
  };
  // the titles are always set in English, in their own typeface
  const EN = {};
  btns().forEach(b => { EN[b.dataset.fx] = nameOf(b, 'en'); });

  let lang = 'en';
  try { lang = localStorage.getItem('site-lang') === 'ko' ? 'ko' : 'en'; } catch (e) {}
  window.addEventListener('langchange', e => { lang = e.detail === 'ko' ? 'ko' : 'en'; if (open) render(false); });

  // ---- the overlay ----
  const box = document.createElement('div');
  box.id = 'fxInfo'; box.className = 'fxi'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'false'); box.setAttribute('aria-labelledby', 'fxiTitle');
  box.innerHTML = `
    <button type="button" class="fxi-view" role="switch" aria-checked="false">
      <span class="fxi-view-l">Effect only</span><span class="fxi-view-t" aria-hidden="true"><i></i></span>
    </button>
    <button type="button" class="icon-btn fxi-close" aria-label="Close">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
    <div class="fxi-card">
      <h2 class="fxi-title" id="fxiTitle"></h2>
      <p class="fxi-sub"></p>
      <p class="fxi-desc"></p>
      <p class="fxi-tech"></p>
      <button type="button" class="fxi-song">
        <span class="fxi-song-ic" aria-hidden="true">
          <svg class="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>
          <span class="i-eq"><i></i><i></i><i></i></span>
        </span>
        <span class="fxi-song-txt"><span class="fxi-song-l"></span><span class="fxi-song-t"></span></span>
      </button>
    </div>`;
  document.body.appendChild(box);
  const $ = s => box.querySelector(s);

  // the (i) button, above the options' close button
  const controls = document.getElementById('controls');
  const ib = document.createElement('button');
  ib.type = 'button'; ib.id = 'fxInfoBtn'; ib.className = 'icon-btn fx-info-btn';
  // a plus, the same mark the home list shows beside the motion that is on: there is more to this motion
  ib.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13"/></svg>';
  if (controls) controls.insertBefore(ib, controls.firstChild);
  const label = () => { ib.setAttribute('aria-label', lang === 'ko' ? '효과 정보 보기' : 'About this motion'); ib.title = ib.getAttribute('aria-label'); };
  label(); window.addEventListener('langchange', label);
  // on a content page it sits just right of the effect switcher pill (‹ 02 Gumball ›);
  // on home there is no icon: the effects list does it (first tap switches, a second tap on the same one opens this)
  const mb = document.getElementById('menuBtn'), swPill = document.getElementById('fxsw');
  const place = () => {
    const menuOpen = controls && controls.dataset.open === 'true';
    const atSw = !!(swPill && swPill.classList.contains('shown') && swPill.parentNode === controls && !menuOpen);
    const atMenu = false;   // home has no icon: tapping the motion that is already on opens its info
    ib.classList.toggle('at-sw', atSw); ib.classList.toggle('at-menu', atMenu);
    if (atSw) {
      const c = controls.getBoundingClientRect();
      ib.style.left = Math.round(c.left + swPill.offsetLeft + swPill.offsetWidth + 8) + 'px';
      ib.style.bottom = Math.round(window.innerHeight - (c.top + swPill.offsetTop + swPill.offsetHeight)) + 'px';
    } else if (atMenu && mb) {
      const r = mb.getBoundingClientRect();
      ib.style.left = Math.round(r.left) + 'px';
      ib.style.bottom = Math.round(window.innerHeight - r.top + 8) + 'px';
    }
  };
  place();
  window.addEventListener('resize', place);
  window.addEventListener('pagechange', () => requestAnimationFrame(place));
  if (controls) new MutationObserver(place).observe(controls, { attributes: true, attributeFilter: ['data-open'] });
  if (swPill) new MutationObserver(place).observe(swPill, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true, characterData: true });

  let open = false, fontsAsked = false;
  function loadFonts() {
    if (fontsAsked) return; fontsAsked = true;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + FONTS + '&display=swap&text=' + encodeURIComponent(Object.values(EN).join('') + 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz');
    document.head.appendChild(l);
  }

  // the title arrives with a motion of its own, in the spirit of the effect behind it.
  // every letter is its own span with a little randomness to play with (--rx, --ry, --rr)
  function title(el, text, fx, animate) {
    el.dataset.m = fx;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    let k = 0;
    text.split(' ').forEach((word, wi) => {
      if (wi) el.appendChild(document.createTextNode(' '));
      const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
      [...word].forEach(ch => {
        const c = document.createElement('span'); c.className = 'c'; c.textContent = ch;
        c.style.setProperty('--i', k++);
        c.style.setProperty('--rx', ((Math.random() - 0.5) * 2).toFixed(2));
        c.style.setProperty('--ry', ((Math.random() - 0.5) * 2).toFixed(2));
        c.style.setProperty('--rr', ((Math.random() - 0.5) * 2).toFixed(2));
        w.appendChild(c);
      });
      el.appendChild(w);
    });
    el.style.setProperty('--n', k);
    if (animate) { el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }
  }

  // the motion's own song, ready to play from the card
  let curFx = '';
  const sb = $('.fxi-song');
  function song() {
    const P = window.sitePlayer, info = P && P.songFor(curFx);
    sb.hidden = !info;
    if (!info) return;
    const on = P.current() === info.id && P.playing();
    sb.classList.toggle('on', on);
    $('.fxi-song-l').textContent = on ? (lang === 'ko' ? '재생 중' : 'Now playing') : (lang === 'ko' ? '추천 곡 듣기' : 'Listen to its song');
    $('.fxi-song-t').textContent = info.title;
    sb.setAttribute('aria-label', (on ? (lang === 'ko' ? '일시정지: ' : 'Pause: ') : (lang === 'ko' ? '재생: ' : 'Play: ')) + info.title);
  }
  sb.addEventListener('click', () => {
    const P = window.sitePlayer, info = P && P.songFor(curFx);
    if (!info) return;
    if (P.current() === info.id && P.playing()) P.pause(); else P.play(info.id);
  });
  window.addEventListener('songstate', () => { if (open) song(); });

  function render(animate) {
    const list = btns(), i = Math.max(0, list.findIndex(b => b.dataset.fx === effect));
    const b = list[i], fx = b.dataset.fx, d = INFO[fx] || {};
    const t = $('.fxi-title');
    t.style.fontFamily = d.font || ''; t.style.fontWeight = d.weight || ''; t.style.fontStyle = d.italic ? 'italic' : 'normal';
    title(t, EN[fx] || fx, fx, animate);
    $('.fxi-sub').textContent = lang === 'ko' ? nameOf(b, 'ko') : '';
    $('.fxi-sub').hidden = lang !== 'ko';
    $('.fxi-desc').textContent = (lang === 'ko' ? d.ko : d.en) || '';
    $('.fxi-tech').textContent = (d.tech || []).join('  ·  ');
    $('.fxi-close').setAttribute('aria-label', lang === 'ko' ? '닫기' : 'Close');
    viewLabel();
    curFx = fx; song();
    if (animate) { const c = $('.fxi-card'); c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); }
  }

  // "effect only": the words step aside so the motion fills the screen; the same button brings them back
  let only = false;
  function viewLabel() {
    const v = $('.fxi-view');
    v.setAttribute('aria-checked', String(only));
    $('.fxi-view-l').textContent = lang === 'ko' ? '효과만 보기' : 'Effect only';
  }
  function setOnly(on) { only = on; box.classList.toggle('only', on); viewLabel(); }
  function show() {
    if (open) return;
    open = true; loadFonts(); render(true);
    box.hidden = false; borrowNav(true);
    requestAnimationFrame(() => { document.body.classList.add('fxi-on'); });
    setTimeout(() => $('.fxi-close').focus({ preventScroll: true }), 400);
  }
  function hide() {
    if (!open) return;
    open = false;
    setTimeout(() => { if (!open) setOnly(false); }, 480);
    document.body.classList.add('fxi-leaving');            // the site fades back in rather than popping
    document.body.classList.remove('fxi-on');
    setTimeout(() => { document.body.classList.remove('fxi-leaving'); if (!open) { box.hidden = true; borrowNav(false); } }, 480);
    if (typeof setMenu === 'function') setMenu(false);       // closing the info also folds the options away
    const mb = document.getElementById('menuBtn'); if (mb) mb.focus({ preventScroll: true });
  }
  function step(dir) {
    // the switcher's own arrows: same sound and the same care for the sprinkles
    const a = document.getElementById(dir > 0 ? 'fxNext' : 'fxPrev');
    if (a) a.click();                                      // the card follows through the observer below
  }
  // the site's own switcher pill (‹ 02 Gumball ›) is borrowed for the info view, swipe and list included,
  // then put back where it came from
  const sw = document.getElementById('fxsw'), swHome = sw && sw.parentNode, swNext = sw && sw.nextSibling;
  function borrowNav(on) {
    if (!sw) return;
    if (on) box.appendChild(sw);
    else if (sw.parentNode === box) swHome.insertBefore(sw, swNext);
    place();
  }
  const fxName = document.getElementById('fxName');
  if (fxName) new MutationObserver(() => {
    if (!open) return;
    const fx = (btns().find(b => b.dataset.fx === effect) || {}).dataset;
    if (fx && fx.fx !== curFx) render(true);
  }).observe(fxName, { childList: true, subtree: true, characterData: true });

  ib.addEventListener('click', show);
  // the motion that is on tells, on hover, that a second tap opens its story
  const hint = () => btns().forEach(b => {
    if (b.getAttribute('aria-current') === 'true') b.title = lang === 'ko' ? '한 번 더 누르면 효과 소개' : 'Tap again for its story';
    else b.removeAttribute('title');
  });
  hint();
  const hmo = new MutationObserver(hint);
  btns().forEach(b => hmo.observe(b, { attributes: true, attributeFilter: ['aria-current'] }));
  window.addEventListener('langchange', () => setTimeout(hint));
  // home's effects list: a tap on the motion that is already playing opens its info
  btns().forEach(b => b.addEventListener('click', e => {
    if (b.dataset.fx !== effect || open) return;            // a different motion: the list just switches to it
    e.preventDefault(); show();
  }, true));
  $('.fxi-close').addEventListener('click', hide);
  $('.fxi-view').addEventListener('click', () => setOnly(!only));
  window.addEventListener('keydown', e => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); hide(); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); step(e.key === 'ArrowRight' ? 1 : -1); }
  }, true);
  // stepping through the motions happens only on the switcher pill at the bottom (its arrows, its swipe) or the arrow keys
})();
