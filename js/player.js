// floating music player: a small disc in the corner that opens into a pill, a track list, and a
// full-screen lyric view that lights each line and word in time with the song, like the notes.
(() => {
  const SONGS = (window.SITE_SONGS || []).filter(s => !s.hidden); // hidden: true keeps a song on file but off the player
  const root = document.getElementById('mp');
  if (!root || !SONGS.length) return;
  const $ = id => document.getElementById(id);
  const disc = $('mpDisc'), play = $('mpPlay'), titleBtn = $('mpTitle'), listBtn = $('mpListBtn'), list = $('mpList');
  const tEl = $('mpT'), aEl = $('mpA'), prog = $('mpProg');
  const lyr = $('lyr'), lyrWrap = $('lyrLines'), lyrTitle = $('lyrTitle'), lyrBy = $('lyrBy'), lyrClose = $('lyrClose'),
    lyrPlay = $('lyrPlay'), ring = $('mpRing'), shareBtn = $('lyrShare'), toast = $('lyrToast'), lyrBar = $('lyrBar'), lyrFill = $('lyrFill'), lyrNow = $('lyrNow'), lyrDur = $('lyrDur'), lyrList = $('lyrListBtn');

  const audio = new Audio();
  audio.preload = 'none';
  // the instrumental (MR) runs in lockstep beside the full mix; the vocal slider crossfades the two.
  // the band is identical in both, so a linear crossfade keeps it steady and only the voice fades.
  const mr = new Audio();
  mr.preload = 'none';
  let vocal = 1, ac = null, gV = null, gM = null, mrOn = false, an = null, bins = null;
  try { const v = parseFloat(localStorage.getItem('mp-vocal')); if (v >= 0 && v <= 1) vocal = v; } catch (e) {}
  // phones and tablets suspend Web Audio when the page goes to the background or the screen locks, and
  // anything routed through it falls silent; there the music stays on the plain media element (the disc's
  // waveform then breathes on its own) unless a song needs the vocal mix
  const TOUCH_DEV = matchMedia('(hover: none) and (pointer: coarse)').matches || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  function graph() {
    if (ac || !(window.AudioContext || window.webkitAudioContext)) return;
    if (TOUCH_DEV && !(cur >= 0 && SONGS[cur] && SONGS[cur].mr)) return;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      gV = ac.createGain(); gM = ac.createGain();
      ac.createMediaElementSource(audio).connect(gV).connect(ac.destination);
      ac.createMediaElementSource(mr).connect(gM).connect(ac.destination);
      an = ac.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = 0.6;
      gV.connect(an); gM.connect(an); bins = new Uint8Array(an.frequencyBinCount);
    } catch (e) { ac = null; }
  }
  function applyMix() {
    const hasMr = cur >= 0 && !!SONGS[cur].mr;
    const v = hasMr ? vocal : 1;
    if (ac) { gV.gain.setTargetAtTime(v, ac.currentTime, 0.04); gM.gain.setTargetAtTime(1 - v, ac.currentTime, 0.04); }
    else { audio.volume = v; mr.volume = 1 - v; }
    mrOn = hasMr && v < 0.999;
    if (mrOn && !audio.paused && mr.paused) { mr.currentTime = audio.currentTime; realPlay.call(mr).catch(() => {}); }
  }
  let cur = -1, lines = [], lit = -1, raf = 0, scrub = null;
  // the site's language, as the router keeps it (the page's lang attribute starts as ko even in English)
  let curLang = 'en';
  try { curLang = localStorage.getItem('site-lang') === 'ko' ? 'ko' : 'en'; } catch (e) {}
  const lang = () => curLang;
  const markLang = () => { root.dataset.lang = curLang; lyr.dataset.lang = curLang; };
  window.addEventListener('langchange', e => { curLang = e.detail === 'ko' ? 'ko' : 'en'; markLang(); });
  const T = {
    ko: { next: '다음 곡', full: '전체 가사', sync: '싱크 가사', mic: '보컬 끄기/켜기 (MR로 따라 부르기)', vocal: '보컬', share: '공유', copied: '링크를 복사했어요', copyFail: '링크를 복사하지 못했어요', open: '뮤직 플레이어', close: '플레이어 접기', play: '재생', pause: '일시정지', lyrics: '가사 보기', list: '곡 목록', shut: '가사 닫기', soon: '가사 준비 중' },
    en: { next: 'Next track', full: 'Full lyrics', sync: 'Synced lyrics', mic: 'Vocals off/on (sing along to the instrumental)', vocal: 'Vocals', share: 'Share', copied: 'Link copied', copyFail: 'Couldn\u2019t copy the link', open: 'Music player', close: 'Collapse player', play: 'Play', pause: 'Pause', lyrics: 'Show lyrics', list: 'Track list', shut: 'Close lyrics', soon: 'Lyrics coming soon' }
  };
  const tx = k => T[lang()][k];
  const pick = v => (v && typeof v === 'object' ? (v[lang()] || v.ko || v.en) : v || '');
  const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  // only one voice at a time: the song pauses any other sound on the page, and gives way to it
  const others = new Set();
  const realPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (this === mr) return realPlay.apply(this, arguments);
    // silent videos (the moving covers) are no rival voice: they must never pause the song
    if (this !== audio && this.muted) return realPlay.apply(this, arguments);
    if (this === audio) { graph(); if (ac && ac.state === 'suspended') ac.resume(); others.forEach(a => { try { a.pause(); } catch (e) {} }); }
    else { others.add(this); if (!audio.paused) audio.pause(); }
    return realPlay.apply(this, arguments);
  };

  function renderList() {
    list.innerHTML = '';
    SONGS.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mp-item'; b.setAttribute('aria-current', String(i === cur));
      b.innerHTML = '<span class="mp-it"></span><span class="mp-id"></span>';
      b.querySelector('.mp-it').textContent = pick(s.title);
      b.querySelector('.mp-id').textContent = s.dur || '';
      b.addEventListener('click', () => { select(i, true); list.hidden = true; listBtn.setAttribute('aria-expanded', 'false'); }); // just change the song; the pill stays as it is
      list.appendChild(b);
    });
    showCurrent(list);
  }
  // a long list scrolls inside its box; on opening, the song that is playing is brought into view
  function showCurrent(box) {
    requestAnimationFrame(() => {
      const c = box.querySelector('[aria-current="true"]');
      if (!c) return;
      const top = c.offsetTop - box.clientHeight / 2 + c.offsetHeight / 2;
      box.scrollTop = Math.max(0, Math.min(top, box.scrollHeight - box.clientHeight));
    });
  }
  function labels() {
    disc.setAttribute('aria-label', root.dataset.open === 'true' ? tx('close') : tx('open'));
    const playing = !audio.paused;
    [play, lyrPlay].forEach(b => b.setAttribute('aria-label', playing ? tx('pause') : tx('play')));
    ['mpNext', 'lyrNext'].forEach(id => { const b = $(id); b.setAttribute('aria-label', tx('next')); b.title = tx('next'); b.hidden = SONGS.length < 2; });
    titleBtn.setAttribute('aria-label', tx('lyrics'));
    listBtn.setAttribute('aria-label', tx('list')); lyrList.setAttribute('aria-label', tx('list'));
    lyrClose.setAttribute('aria-label', tx('shut'));
    { const fb = $('lyrFullBtn'), on = fb.getAttribute('aria-pressed') === 'true'; fb.setAttribute('aria-label', on ? tx('sync') : tx('full')); fb.title = on ? tx('sync') : tx('full'); }
    $('vox').setAttribute('aria-label', tx('vocal')); $('vox').title = tx('mic');
    shareBtn.setAttribute('aria-label', tx('share')); shareBtn.title = tx('share');
    if (cur >= 0) { const s = SONGS[cur]; tEl.textContent = pick(s.title); aEl.textContent = s.artist || ''; // the song's own name is already large in the middle, so the corner names the view and the place in the list
      lyrTitle.textContent = 'Soundtrack'; lyrBy.textContent = 'Track ' + String(cur + 1).padStart(2, '0') + ' / ' + String(SONGS.length).padStart(2, '0'); }
    renderList();
  }
  function setState() {
    const st = audio.paused ? 'paused' : 'playing';
    root.dataset.state = st; lyr.dataset.state = st; labels();
  }

  // lyrics, built like a note: one block per line, a span per word so the words can light in turn
  function buildLines() {
    const s = SONGS[cur];
    lyrWrap.innerHTML = ''; lines = []; lit = -1;
    const src = s.lyrics || [];
    if (!src.length) {
      const p = document.createElement('p'); p.className = 'ln on lyr-soon'; p.textContent = tx('soon'); lyrWrap.appendChild(p);
      return;
    }
    let stanza = false, prevEnd = 0;
    // like Apple Music: across the intro and any long instrumental gap, three dots count down
    // (3 · 2 · 1) and the next line takes over the moment the voice comes in
    const wait = (t0, t1) => {
      const p = document.createElement('p');
      p.className = 'ln wait'; p.setAttribute('aria-hidden', 'true');
      p.innerHTML = '<i></i><i></i><i></i>';
      p.addEventListener('click', () => { if (marks) return; audio.currentTime = t0; if (audio.paused) audio.play().catch(() => {}); });
      lyrWrap.appendChild(p);
      lines.push({ el: p, t0, t1, words: [], dots: [...p.children] });
    };
    src.forEach(row => {
      const [t0, t1, text, gloss] = row;
      if (!text) { stanza = true; return; } // an empty row is a breath between verses: just more space
      if (!marks && !SYNC && t0 - prevEnd >= (lines.length ? 6 : 1.5)) wait(lines.length ? prevEnd + 0.3 : 0, t0 - 0.05);
      prevEnd = t1;
      const p = document.createElement('p');
      p.className = stanza ? 'ln stanza' : 'ln'; stanza = false;
      text.split(/(\s+)/).forEach(w => {
        if (/^\s+$/.test(w)) { p.appendChild(document.createTextNode(w)); return; }
        const sp = document.createElement('span'); sp.className = /^\(.*\)$/.test(w) ? 'wd bgv' : 'wd'; sp.textContent = w; p.appendChild(sp);
      });
      if (gloss && pick(gloss)) { const g = document.createElement('span'); g.className = 'gl'; g.textContent = pick(gloss); p.appendChild(g); }
      p.addEventListener('click', () => { if (marks) return; audio.currentTime = t0; if (audio.paused) audio.play().catch(() => {}); });
      lyrWrap.appendChild(p);
      lines.push({ el: p, t0, t1, words: [...p.querySelectorAll('.wd')] });
    });
  }
  function centre(i, now) {
    if (!lines[i]) return;
    const el = lines[i].el, box = lyrWrap.parentNode;
    // set the states first: a finished countdown folds away, so measure only after it has
    lines.forEach((l, k) => {
      l.el.classList.toggle('on', k === i);
      l.el.classList.toggle('done', k < i);
      const d = Math.abs(k - i);
      l.el.style.setProperty('--blur', (lyr.hidden ? 0 : Math.min(d * 0.8, 3)) + 'px');
    });
    const y = box.clientHeight * 0.48 - (el.offsetTop + el.offsetHeight / 2);
    lyrWrap.style.setProperty('--y', y + 'px');
  }
  const listDur = s => { const m = s && /^(\d+):(\d\d)$/.exec(s.dur || ''); return m ? +m[1] * 60 + +m[2] : 0; };
  function tick() {
    raf = 0;
    const t = audio.currentTime, d = audio.duration || listDur(SONGS[cur]) || 0;
    const f = d ? t / d : 0;
    pulse(t);
    prog.style.transform = 'scaleX(' + f + ')';
    if (ring) ring.style.strokeDashoffset = (109.96 * (1 - f)).toFixed(2);
    if (!scrub) { lyrFill.style.transform = 'scaleX(' + f + ')'; lyr.style.setProperty('--pos', f); lyrNow.textContent = fmt(t); }
    if (d) lyrDur.textContent = fmt(d);
    if (lines.length) {
      let i = -1;
      for (let k = 0; k < lines.length; k++) if (t >= lines[k].t0 - 0.15) i = k;
      if (i !== lit) { lit = i; if (i >= 0) centre(i); else { lyrWrap.style.setProperty('--y', (lyrWrap.parentNode.clientHeight * 0.48) + 'px'); lines.forEach(l => l.el.classList.remove('on', 'done')); } }
      if (i >= 0 && lines[i].dots) {
        const L = lines[i], p = Math.min(1, Math.max(0, (t - L.t0) / Math.max(0.3, L.t1 - L.t0)));
        L.dots.forEach((d, j) => d.style.setProperty('--f', Math.min(1, Math.max(0, p * 3 - j)).toFixed(3)));
        L.el.classList.toggle('go', p > 0.94);
      } else if (i >= 0) {
        const L = lines[i], span = Math.max(0.4, L.t1 - L.t0), n = L.words.length;
        const k = Math.floor(((t - L.t0) / span) * n + 0.35);
        L.words.forEach((w, j) => w.classList.toggle('lit', j < k));
      }
    }
    if (fullOpen) fullTick(t);
    eqTick();
    // keep the instrumental locked to the mix: nudge its speed for small drift, jump for large
    if (mrOn && !audio.paused && !mr.paused) {
      const d = audio.currentTime - mr.currentTime;
      if (Math.abs(d) > 0.25) { mr.currentTime = audio.currentTime; mr.playbackRate = 1; }
      else mr.playbackRate = Math.abs(d) > 0.012 ? 1 + Math.max(-0.04, Math.min(0.04, d * 0.6)) : 1;
    }
    if (!audio.paused) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  function select(i, autoplay) {
    if (i !== cur) {
      cur = i;
      const s = SONGS[i];
      // nothing is fetched up front; the song downloads when it is played, so a visit that never presses
      // play (every phone, until a tap) costs nothing in audio. the length shown meanwhile comes from the list
      audio.src = s.src; audio.preload = autoplay ? 'auto' : 'none';
      mr.pause(); if (s.mr) { mr.src = s.mr; mr.preload = 'none'; } else mr.removeAttribute('src');
      if (fullOpen) { renderFull(); fullAt = -2; }
      mixUI(); applyMix(); // a song without an instrumental always plays with its voice
      buildLines();
      labels();
      mediaMeta();
    }
    if (autoplay) audio.play().catch(() => {});
    kick();
  }
  let userPaused = false;
  function toggle() {
    if (cur < 0) select(0, false);
    userPaused = !audio.paused;
    if (audio.paused) audio.play().catch(() => {}); else audio.pause();
  }
  // ?sync in the address: tap (or press space) as each line begins, then copy the timings out
  const SYNC = /[?&]sync\b/.test(location.search);
  let marks = null, syncBox = null;
  function startSync() {
    marks = [];
    lines.forEach(l => { l.t0 = Infinity; l.t1 = Infinity; });
    audio.currentTime = 0; audio.play().catch(() => {});
    lyr.dataset.sync = '1';
    syncBox = document.createElement('div');
    syncBox.className = 'lyr-sync';
    syncBox.textContent = lang() === 'ko' ? '싱크 모드 · 각 줄이 시작될 때 화면을 탭하거나 스페이스를 누르세요' : 'Sync mode · tap the screen or press space as each line begins';
    lyr.appendChild(syncBox);
  }
  function mark() {
    if (!marks || marks.length >= lines.length) return;
    const t = Math.round(audio.currentTime * 100) / 100, i = marks.length;
    marks.push(t);
    lines[i].t0 = t; lines[i].t1 = t + 3;
    if (i > 0) lines[i - 1].t1 = Math.max(lines[i - 1].t0 + 0.3, t - 0.15);
    lit = -2; kick(); tick();
    syncBox.textContent = (i + 1) + ' / ' + lines.length;
    if (marks.length === lines.length) setTimeout(finishSync, 1500);
  }
  function finishSync() {
    if (!marks || syncBox.querySelector('textarea')) return;
    const src = (SONGS[cur].lyrics || []).filter(r => r[2]);
    const out = lines.map((l, i) => [marks[i] ?? null, i < marks.length ? Math.round(Math.min(l.t1, (marks[i + 1] ?? l.t0 + 3.5) - 0.15) * 100) / 100 : null, src[i] ? src[i][2] : '']);
    syncBox.innerHTML = '';
    const ta = document.createElement('textarea'); ta.readOnly = true; ta.value = JSON.stringify(out);
    const b = document.createElement('button'); b.type = 'button'; b.textContent = lang() === 'ko' ? '타이밍 복사' : 'Copy timings';
    b.addEventListener('click', () => { ta.select(); (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).catch(() => document.execCommand('copy')); b.textContent = lang() === 'ko' ? '복사됨' : 'Copied'; });
    syncBox.append(ta, b); syncBox.classList.add('done');
  }
  lyr.addEventListener('pointerdown', e => { if (marks && !e.target.closest('button, .lyr-bar, .lyr-sync')) mark(); });
  document.addEventListener('keydown', e => { if (marks && !lyr.hidden && e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); mark(); } }, true);
  audio.addEventListener('ended', () => { if (marks) finishSync(); });

  function openLyrics() {
    if (cur < 0) select(0, false);
    lyr.hidden = false;
    if (SYNC && !marks) startSync();
    else if (!SYNC) setFull(true); // lyrics are shown as the whole song; the line being sung is marked as it plays
    document.documentElement.classList.add('lyr-open');
    requestAnimationFrame(() => { lyr.classList.add('in'); lit = -2; kick(); tick(); });
    lyrClose.focus({ preventScroll: true });
  }
  function closeLyrics() {
    lyr.classList.remove('in');
    document.documentElement.classList.remove('lyr-open');
    setTimeout(() => { if (!lyr.classList.contains('in')) lyr.hidden = true; }, 450);
    titleBtn.focus({ preventScroll: true });
  }

  disc.addEventListener('click', () => {
    const open = root.dataset.open !== 'true';
    root.dataset.open = String(open);
    if (open) closeMenu();
    if (!open) { list.hidden = true; listBtn.setAttribute('aria-expanded', 'false'); }
    if (open && cur < 0) select(0, false);
    labels();
  });
  // the player and the effect controls share the bottom row: opening one closes the other
  const controls = document.getElementById('controls');
  function closeMenu() { if (controls && controls.dataset.open === 'true' && typeof setMenu === 'function') setMenu(false); }
  function collapse() { root.dataset.open = 'false'; list.hidden = true; listBtn.setAttribute('aria-expanded', 'false'); labels(); }
  // with the pill open, a tap anywhere else folds it back to the disc
  document.addEventListener('pointerdown', e => {
    if (root.dataset.open !== 'true' || !lyr.hidden) return;
    if (e.target.closest && e.target.closest('#mp')) return;
    collapse();
  }, true);
  if (controls) new MutationObserver(() => { if (controls.dataset.open === 'true') collapse(); }).observe(controls, { attributes: true, attributeFilter: ['data-open'] });
  play.addEventListener('click', toggle);
  lyrPlay.addEventListener('click', toggle);
  // the title in the middle-sized pill: a tap opens the full view; a sideways swipe (or drag)
  // goes to the previous / next song, the words following the finger and sliding in from that side
  const tWrap = titleBtn;
  let sw = null, swiped = false;
  titleBtn.addEventListener('pointerdown', e => {
    if (root.dataset.open !== 'true' || (e.pointerType === 'mouse' && e.button !== 0)) return;
    sw = { x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0, on: false }; swiped = false;
  });
  titleBtn.addEventListener('pointermove', e => {
    if (!sw || e.pointerId !== sw.id) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (!sw.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      sw.on = true; try { titleBtn.setPointerCapture(e.pointerId); } catch (err) {}
      tWrap.classList.add('dragging');
    }
    sw.dx = dx;
    tWrap.style.setProperty('--dx', (dx * 0.6).toFixed(1) + 'px');
    tWrap.style.setProperty('--fade', Math.max(0.25, 1 - Math.abs(dx) / 160).toFixed(2));
  });
  const swEnd = () => {
    if (!sw) return;
    const { dx, on } = sw; sw = null;
    tWrap.classList.remove('dragging');
    tWrap.style.removeProperty('--dx'); tWrap.style.removeProperty('--fade');
    if (!on) return;
    swiped = true; setTimeout(() => { swiped = false; }, 350); // the click that follows a swipe is not a tap
    if (Math.abs(dx) < 40) return;
    const dir = dx < 0 ? 1 : -1;
    if (dir > 0) nextTrack(true); else prevTrack(true);
    tWrap.classList.remove('sw-in-l', 'sw-in-r'); void tWrap.offsetWidth;
    tWrap.classList.add(dir > 0 ? 'sw-in-r' : 'sw-in-l');
    setTimeout(() => tWrap.classList.remove('sw-in-l', 'sw-in-r'), 420);
  };
  titleBtn.addEventListener('pointerup', swEnd);
  titleBtn.addEventListener('pointercancel', swEnd);
  titleBtn.addEventListener('click', e => { if (swiped) { e.preventDefault(); e.stopImmediatePropagation(); return; } openLyrics(); });
  const flipList = () => { list.hidden = !list.hidden; listBtn.setAttribute('aria-expanded', String(!list.hidden)); if (!list.hidden) { closeMenu(); root.dataset.open = 'true'; renderList(); } };
  listBtn.addEventListener('click', flipList);
  // track list at the top of the lyric view: pick a song without leaving the lyrics
  const tracks = $('lyrTracks');
  function renderTracks() {
    tracks.innerHTML = '';
    SONGS.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mp-item'; b.setAttribute('aria-current', String(i === cur));
      b.innerHTML = '<span class="mp-it"></span><span class="mp-id"></span>';
      b.querySelector('.mp-it').textContent = pick(s.title); b.querySelector('.mp-id').textContent = s.dur || '';
      b.addEventListener('click', () => { const same = i === cur; select(i, true); if (!same) { lit = -2; kick(); } setTracks(false); });
      tracks.appendChild(b);
    });
    showCurrent(tracks);
  }
  function setTracks(on) { tracks.hidden = !on; lyrList.setAttribute('aria-expanded', String(on)); if (on) renderTracks(); }
  lyrList.setAttribute('aria-expanded', 'false');
  lyrList.addEventListener('click', e => { e.stopPropagation(); setTracks(tracks.hidden); });
  document.addEventListener('pointerdown', e => { if (!tracks.hidden && !e.target.closest('#lyrTracks, #lyrListBtn')) setTracks(false); });
  lyrClose.addEventListener('click', closeLyrics);
  document.addEventListener('keydown', e => {
    if (lyr.hidden) return;
    if (e.key === 'Escape') closeLyrics();
    else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); toggle(); }
  });
  // the timeline: tap a spot to jump there, or press and drag to scrub — the bar, the knob and the time
  // follow the finger, and the music moves when it is let go
  const frac = x => { const r = lyrBar.getBoundingClientRect(); return Math.min(1, Math.max(0, (x - r.left) / r.width)); };
  const showAt = f => {
    const d = audio.duration || listDur(SONGS[cur]) || 0;
    lyrFill.style.transform = 'scaleX(' + f + ')'; lyr.style.setProperty('--pos', f);
    if (d) lyrNow.textContent = fmt(f * d);
  };
  lyrBar.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    scrub = { id: e.pointerId, f: frac(e.clientX) };
    try { lyrBar.setPointerCapture(e.pointerId); } catch (err) {}
    lyrBar.classList.add('scrubbing'); showAt(scrub.f);
  });
  lyrBar.addEventListener('pointermove', e => { if (scrub && e.pointerId === scrub.id) { scrub.f = frac(e.clientX); showAt(scrub.f); } });
  const scrubEnd = e => {
    if (!scrub || e.pointerId !== scrub.id) return;
    const d = audio.duration || listDur(SONGS[cur]) || 0, f = scrub.f; scrub = null;
    lyrBar.classList.remove('scrubbing');
    if (d) audio.currentTime = Math.min(d - 0.05, f * d);
    lit = -2; kick(); tick();
  };
  lyrBar.addEventListener('pointerup', scrubEnd);
  lyrBar.addEventListener('pointercancel', scrubEnd);
  lyrBar.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5);
    else if (e.key === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5);
    else return;
    e.preventDefault(); lit = -2; kick(); tick();
  });
  ['play', 'pause', 'ended'].forEach(ev => audio.addEventListener(ev, () => { setState(); kick(); window.dispatchEvent(new Event('songstate')); }));
  // let the rest of the page know which song started (the visit counter listens for this)
  audio.addEventListener('play', () => {
    if (cur < 0) return;
    const detail = { id: SONGS[cur].id, title: SONGS[cur].title.en || pick(SONGS[cur].title) };
    window.__songPlaying = detail;   // for listeners that load after the first song has already started
    window.dispatchEvent(new CustomEvent('songplay', { detail }));
  });
  audio.addEventListener('play', () => { applyMix(); if (mrOn) { mr.currentTime = audio.currentTime; realPlay.call(mr).catch(() => {}); } });
  audio.addEventListener('pause', () => mr.pause());
  audio.addEventListener('seeked', () => { if (mrOn) mr.currentTime = audio.currentTime; });
  audio.addEventListener('waiting', () => mr.pause());
  audio.addEventListener('playing', () => { if (mrOn && mr.paused) { mr.currentTime = audio.currentTime; realPlay.call(mr).catch(() => {}); } });

  // the vocal slider, shown in the lyric view for songs that have an instrumental
  // the vocal pill (like Apple Music Sing): drag up and down to set how much of the voice stays;
  // a tap turns the voice off and back on
  const vox = $('vox');
  function mixUI() {
    const has = cur >= 0 && !!SONGS[cur].mr;
    vox.hidden = !has;
    vox.style.setProperty('--v', vocal);
    vox.setAttribute('aria-valuenow', String(Math.round(vocal * 100)));
    vox.setAttribute('aria-valuetext', Math.round(vocal * 100) + '%');
    vox.classList.toggle('off', vocal < 0.02);
    vox.classList.toggle('low', vocal < 0.36);
  }
  function setVocal(v) {
    vocal = Math.min(1, Math.max(0, v));
    try { localStorage.setItem('mp-vocal', String(vocal)); } catch (e) {}
    graph(); applyMix(); mixUI();
  }
  let lastVocal = 1, drag = null;
  const fromY = y => { const r = vox.getBoundingClientRect(); return 1 - (y - r.top) / r.height; };
  vox.addEventListener('pointerdown', e => {
    drag = { y: e.clientY, v: vocal, moved: false };
    vox.setPointerCapture(e.pointerId); vox.classList.add('drag'); e.preventDefault();
  });
  vox.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.moved && Math.abs(e.clientY - drag.y) < 4) return;
    drag.moved = true;
    const r = vox.getBoundingClientRect();
    setVocal(drag.v - (e.clientY - drag.y) / r.height);
  });
  const end = () => {
    if (!drag) return;
    if (!drag.moved) { if (vocal > 0.02) { lastVocal = vocal; setVocal(0); } else setVocal(lastVocal > 0.02 ? lastVocal : 1); }
    else if (vocal > 0.02) lastVocal = vocal;
    drag = null; vox.classList.remove('drag');
  };
  vox.addEventListener('pointerup', end); vox.addEventListener('pointercancel', end);
  vox.addEventListener('keydown', e => {
    const k = { ArrowUp: .1, ArrowRight: .1, ArrowDown: -.1, ArrowLeft: -.1, PageUp: .25, PageDown: -.25 }[e.key];
    if (e.key === 'Home') setVocal(0); else if (e.key === 'End') setVocal(1);
    else if (k) setVocal(vocal + k); else if (e.key === 'Enter' || e.key === ' ') { vocal > 0.02 ? (lastVocal = vocal, setVocal(0)) : setVocal(lastVocal || 1); } else return;
    e.preventDefault(); e.stopPropagation();
  });
  audio.addEventListener('loadedmetadata', () => { lyrDur.textContent = fmt(audio.duration); kick(); });
  // next track: the button skips ahead, and a song that ends rolls into the next one
  // the lock screen, notification shade and media keys: title and artist, play / pause, previous / next, seek
  const MS = 'mediaSession' in navigator ? navigator.mediaSession : null;
  function mediaMeta() {
    if (!MS || cur < 0 || typeof MediaMetadata === 'undefined') return;
    const s = SONGS[cur];
    // the song's cover on the lock screen, notification shade and watch (jpg: the format every system's
    // now-playing view reads; images/covers/<id>.jpg sits beside the .webp the player itself shows)
    const art = s.loop || s.desc ? [{ src: new URL('images/covers/' + s.id + '.jpg', location.href).href, sizes: '512x512', type: 'image/jpeg' }] : [];
    try { MS.metadata = new MediaMetadata({ title: s.title.en || pick(s.title), artist: s.artist || 'Steve Choo', album: 'Steve Choo', artwork: art }); } catch (e) {}
  }
  function mediaPos() {
    if (!MS || !MS.setPositionState || !audio.duration || !isFinite(audio.duration)) return;
    try { MS.setPositionState({ duration: audio.duration, playbackRate: audio.playbackRate || 1, position: Math.min(audio.currentTime, audio.duration) }); } catch (e) {}
  }
  if (MS) {
    const on = (k, f) => { try { MS.setActionHandler(k, f); } catch (e) {} };
    // Safari on iPhone only keeps buttons whose handlers are set while the song is actually playing (and
    // forgets them when the source changes), so they are set again each time a song starts or loads
    const bindMS = () => {
      on('play', () => { userPaused = false; audio.play().catch(() => {}); });
      on('pause', () => { userPaused = true; audio.pause(); });
      on('nexttrack', () => nextTrack(true));
      on('previoustrack', () => prevTrack(true));
      on('seekto', d => { if (d && isFinite(d.seekTime)) { audio.currentTime = d.seekTime; mediaPos(); } });
      // no 10-second skip buttons: iPhone shows those in place of previous / next whenever they are offered,
      // and moving between songs is what the lock screen and watch controls should do here
      on('seekbackward', null); on('seekforward', null);
    };
    bindMS();
    ['play', 'playing', 'loadedmetadata'].forEach(ev => audio.addEventListener(ev, bindMS));
    audio.addEventListener('play', () => { MS.playbackState = 'playing'; mediaPos(); });
    audio.addEventListener('pause', () => { MS.playbackState = 'paused'; mediaPos(); });
    ['loadedmetadata', 'seeked', 'ratechange'].forEach(ev => audio.addEventListener(ev, mediaPos));
  }
  function prevTrack(autoplay) {
    if (SONGS.length < 2) { audio.currentTime = 0; lit = -2; tick(); return; }
    select((cur - 1 + SONGS.length) % SONGS.length, autoplay);
    lit = -2; kick(); tick();
  }
  function nextTrack(autoplay) {
    if (SONGS.length < 2) { audio.currentTime = 0; lit = -2; tick(); return; }
    select((cur + 1) % SONGS.length, autoplay);
    lit = -2; kick(); tick();
  }
  ['mpNext', 'lyrNext'].forEach(id => $(id).addEventListener('click', () => nextTrack(true)));
  audio.addEventListener('ended', () => { if (marks) return; nextTrack(true); });
  // back from the background (or a locked screen): wake the audio graph if the system suspended it mid-song
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && ac && ac.state !== 'running' && !audio.paused) ac.resume().catch(() => {});
  });
  window.addEventListener('langchange', () => { if (cur >= 0) { buildLines(); lit = -2; tick(); } labels(); });
  window.addEventListener('resize', () => { lit = -2; kick(); });
  // instrumentals have no words: the lyric view shows the title, and the effect behaves as always
  const isInst = i => i >= 0 && !(SONGS[i].lyrics || []).some(r => r[2]);

  // the disc shows one fine waveform line drawn from the music itself:
  // bass sets the swell, mids and highs ripple it, a faint echo line trails behind
  const wv = document.querySelector('.mp-wv'), wv2 = document.querySelector('.mp-wv2');
  const BANDS = [[1, 4], [5, 14], [15, 45], [46, 120]];
  const eqLv = [0, 0, 0, 0], eqPk = [0.2, 0.2, 0.2, 0.2];
  let eqLive = false, eqSilent = 0, ph = 0, lastT = 0;
  const reduceMo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function wave(amp, ripple, phase, cyc) {
    let d = '';
    for (let n = 0; n <= 40; n++) {
      const u = n / 40, x = 1 + u * 18;
      const taper = Math.pow(Math.sin(Math.PI * u), 1.4); // ends rest on the centre line
      const y = 7 - taper * (amp * Math.sin(u * Math.PI * 2 * cyc + phase) + ripple * Math.sin(u * Math.PI * 2 * cyc * 2.6 - phase * 1.7)) * 6;
      d += (n ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
    }
    return d;
  }
  function eqTick() {
    if (!wv || audio.paused) { if (eqLive) { eqLive = false; root.classList.remove('eq-live'); } return; }
    const now = performance.now(), dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0.016); lastT = now;
    let sum = 0;
    if (an) {
      an.getByteFrequencyData(bins);
      BANDS.forEach(([a, b], k) => {
        let v = 0; for (let j = a; j <= b; j++) v += bins[j]; v /= (b - a + 1) * 255;
        eqPk[k] = Math.max(eqPk[k] * 0.996, v);
        v = Math.pow(Math.min(1, v / Math.max(eqPk[k], 0.04)), 1.8);
        eqLv[k] += (v - eqLv[k]) * (v > eqLv[k] ? 0.5 : 0.14); // soft rise, slow settle
        sum += v;
      });
    }
    eqSilent = sum < 0.01 ? eqSilent + 1 : 0;
    const live = eqSilent < 30;
    if (live !== eqLive) { eqLive = live; root.classList.toggle('eq-live', live); }
    let amp, rip;
    if (live) { amp = 0.18 + eqLv[0] * 0.55 + eqLv[1] * 0.25; rip = eqLv[2] * 0.16 + eqLv[3] * 0.12; }
    else { amp = 0.45 + Math.sin(now / 900) * 0.15; rip = 0.08; } // no signal: a calm breathing line
    if (reduceMo) { amp = 0.5; rip = 0; } else ph += dt * (2.2 + (live ? eqLv[1] * 3 : 0));
    wv.setAttribute('d', wave(Math.min(amp, 0.95), rip, ph, 1.5));
    wv2.setAttribute('d', wave(Math.min(amp * 0.6, 0.6), rip * 0.5, ph - 1.1, 1.5));
  }

  // full lyrics: the whole song to read or scroll, the music carries on; the sung line stays marked
  const fullBtn = $('lyrFullBtn'), full = $('lyrFull');
  // full view: a sideways swipe on the big title (and only there) goes to the previous / next song;
  // the rest of the screen stays with the motion underneath
  let fsw = null, fswDir = 0, fswJust = false;
  full.addEventListener('click', e => { if (fswJust) { e.stopPropagation(); e.preventDefault(); } }, true);
  full.addEventListener('pointerdown', e => {
    const t = e.target.closest && e.target.closest('.inst-t, .inst-s, .inst-d');
    if (!t || (e.pointerType === 'mouse' && e.button !== 0)) return;
    fsw = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, dx: 0, el: t.parentNode };
  });
  full.addEventListener('pointermove', e => {
    if (!fsw || e.pointerId !== fsw.id) return;
    const dx = e.clientX - fsw.x, dy = e.clientY - fsw.y;
    if (!fsw.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      fsw.on = true; try { full.setPointerCapture(e.pointerId); } catch (err) {}
      fsw.el.classList.add('dragging');
    }
    fsw.dx = dx;
    fsw.el.style.setProperty('--dx', (dx * 0.7).toFixed(1) + 'px');
    fsw.el.style.setProperty('--fade', Math.max(0.2, 1 - Math.abs(dx) / 260).toFixed(2));
  });
  const fswEnd = e => {
    if (!fsw || e.pointerId !== fsw.id) return;
    const { dx, on, el } = fsw; fsw = null;
    el.classList.remove('dragging'); el.style.removeProperty('--dx'); el.style.removeProperty('--fade');
    if (on) { fswJust = true; setTimeout(() => { fswJust = false; }, 350); }   // the click after a swipe isn't a tap on a line
    if (!on || Math.abs(dx) < 50) return;
    fswDir = dx < 0 ? 1 : -1;               // the new title comes in from the side the finger moved away from
    if (fswDir > 0) nextTrack(true); else prevTrack(true);
  };
  full.addEventListener('pointerup', fswEnd);
  full.addEventListener('pointercancel', fswEnd);
  let fullOpen = false, fullRows = [], fullAt = -1, userScroll = 0;
  // the big title in the full view pulses on the beat: each song's beats were found in the audio
  // beforehand (js/beats-data.js), so it lands on time on every device, with no live analysis needed.
  // a beat swells the title by a few percent and lets it settle; stronger beats swell it more.
  const beatCache = {};
  function beatsOf(id) {
    if (beatCache[id]) return beatCache[id];
    const raw = (window.SITE_BEATS || {})[id] || '';
    const t = [], v = [];
    raw.split(';').forEach(x => { const [a, b] = x.split(','); if (a) { t.push(+a); v.push(+b || 0); } });
    return (beatCache[id] = { t, v });
  }
  function pulse(time) {
    if (!fullOpen || lyr.hidden || cur < 0) return;
    const el = full.querySelector('.inst');
    if (!el) return;
    let p = 0;
    if (!audio.paused && !reduceMo) {
      const B = beatsOf(SONGS[cur].id);
      let lo = 0, hi = B.t.length - 1, k = -1;
      while (lo <= hi) { const m = (lo + hi) >> 1; if (B.t[m] <= time + 0.02) { k = m; lo = m + 1; } else hi = m - 1; }
      if (k >= 0) {
        const dt = time + 0.02 - B.t[k], s = B.v[k];
        p = s * s * Math.exp(-dt * 6.5);     // quick swell, soft settle; quiet beats barely move it
      }
    }
    el.style.setProperty('--pulse', p.toFixed(3));
  }
  // the title arrives letter by letter: each one rises out of a soft blur, a few hundredths apart;
  // words stay whole so a long title still wraps between words
  function letters(el, text) {
    el.textContent = ''; el.classList.add('tm'); el.setAttribute('aria-label', text);
    let k = 0;
    text.split(' ').forEach((word, wi) => {
      if (wi) el.appendChild(document.createTextNode(' '));
      const w = document.createElement('span'); w.className = 'tm-w'; w.setAttribute('aria-hidden', 'true');
      [...word].forEach(ch => { const c = document.createElement('span'); c.className = 'tm-c'; c.style.setProperty('--i', k++); c.textContent = ch; w.appendChild(c); });
      el.appendChild(w);
    });
    el.style.setProperty('--n', k);
  }
  function renderFull() {
    const s = SONGS[cur]; full.innerHTML = ''; fullRows = []; fullAt = -1;
    if (isInst(cur)) { // no words: the title rests in the middle while the motion keeps time with the music
      const w = document.createElement('div'); w.className = 'inst';
      // the cover: a still of the song's own motion, held like a card that tilts in 3D toward the
      // cursor or finger and flips in when the song changes
      w.innerHTML = '<div class="inst-cv" aria-hidden="true"><div class="inst-rock">'
        + '<img class="inst-shade" alt="" decoding="async" src="images/covers/' + s.id + '.webp"><div class="inst-card">'
        + '<img alt="" decoding="async" src="images/covers/' + s.id + '.webp"></div></div></div>'
        + '<p class="inst-t"></p><p class="inst-s"></p><p class="inst-d"></p>';
      const cv = w.querySelector('.inst-cv'), card = w.querySelector('.inst-card');
      w.querySelector('.inst-card img').addEventListener('error', () => cv.remove());
      // a song with a moving cover plays a short silent loop of its motion over the still
      if (s.loop && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
        v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
        v.className = 'inst-loop'; v.src = 'images/covers/' + s.id + '.mp4';
        v.addEventListener('playing', () => v.classList.add('on'));
        v.addEventListener('error', () => v.remove());
        card.appendChild(v);
        // start it once it is in the page (and again when it can play), since a detached video won't autoplay
        const go = () => { if (v.isConnected && v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } };
        v.addEventListener('canplay', go); requestAnimationFrame(go); setTimeout(go, 400);
      }
      // mouse: the card follows the cursor; touch: it follows the finger while pressed, then springs back
      let touching = false;
      cv.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse') return;
        touching = true; try { cv.setPointerCapture(e.pointerId); } catch (err) {}
        tilt(e);
      });
      const release = e => { if (e.pointerType === 'mouse' || !touching) return; touching = false; untilt(); };
      cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
      cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || touching) tilt(e); });
      function tilt(e) {
        const r = cv.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
        card.style.setProperty('--ry', ((x - 0.5) * 56).toFixed(1) + 'deg');
        card.style.setProperty('--rx', ((0.5 - y) * 44).toFixed(1) + 'deg');
        card.classList.add('hot'); cv.classList.add('hot');
      }
      function untilt() { ['--rx', '--ry'].forEach(k => card.style.removeProperty(k)); card.classList.remove('hot'); cv.classList.remove('hot'); }
      cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') untilt(); });
      // a tap on the cover turns the background into the motion the song's cover came from
      if (s.fx && typeof setEffect === 'function') { cv.classList.add('has-fx'); cv.addEventListener('click', () => {
        setEffect(s.fx);
        // the sprinkle word would sit under the song's title, so let it fall straight away (as the effect switcher does)
        try { if (s.fx === 'sprinkle' && phase === 'text' && T > 0 && !fading) release(W / 2, H * 0.78); } catch (err) {}
      }); }
      letters(w.querySelector('.inst-t'), pick(s.title));
      w.querySelector('.inst-s').textContent = s.artist || '';
      const dsc = w.querySelector('.inst-d');            // one line on the idea behind the song
      if (s.desc) dsc.textContent = pick(s.desc); else dsc.remove();
      if (fswDir) { w.classList.add(fswDir > 0 ? 'sw-in-r' : 'sw-in-l'); fswDir = 0; }
      full.appendChild(w); return;
    }
    const h = document.createElement('h3'); letters(h, pick(s.title)); full.appendChild(h);
    let stanza = false;
    (s.lyrics || []).forEach(r => {
      if (!r[2]) { stanza = true; return; }
      const p = document.createElement('p');
      p.className = stanza ? 'fl stanza' : 'fl'; stanza = false;
      p.textContent = r[2];
      p.addEventListener('click', () => { audio.currentTime = r[0]; if (audio.paused) audio.play().catch(() => {}); });
      full.appendChild(p); fullRows.push({ el: p, t0: r[0] });
    });
    if (!fullRows.length) { const p = document.createElement('p'); p.className = 'fl'; p.textContent = tx('soon'); full.appendChild(p); }
  }
  function fullTick(t) {
    let i = -1;
    for (let k = 0; k < fullRows.length; k++) if (t >= fullRows[k].t0 - 0.15) i = k;
    if (i === fullAt) return;
    fullAt = i;
    fullRows.forEach((r, k) => { r.el.classList.toggle('on', k === i); r.el.classList.toggle('done', k < i); });
    if (i >= 0 && performance.now() - userScroll > 3500) {
      const el = fullRows[i].el;
      full.scrollTo({ top: el.offsetTop - full.clientHeight * 0.38, behavior: 'smooth' });
    }
  }
  function setFull(on) {
    fullOpen = on;
    if (on) { renderFull(); full.hidden = false; fullAt = -2; fullTick(audio.currentTime); userScroll = 0; }
    else full.hidden = true;
    lyr.classList.toggle('is-full', on);
    fullBtn.setAttribute('aria-pressed', String(on));
    labels();
    if (!on) { lit = -2; kick(); tick(); }
  }
  ['wheel', 'touchmove'].forEach(ev => full.addEventListener(ev, () => { userScroll = performance.now(); }, { passive: true }));
  fullBtn.addEventListener('click', () => setFull(!fullOpen));
  fullBtn.hidden = !SYNC; // only the sync tool still uses the line-by-line view
  window.addEventListener('langchange', () => { if (fullOpen) renderFull(); });

  // share: the phone's share sheet where there is one, otherwise copy a link that opens this song
  let toastT = 0;
  const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 2200); };
  const copyText = text => {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((ok, fail) => {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;opacity:0';
      document.body.appendChild(ta); ta.select(); let done = false; try { done = document.execCommand('copy'); } catch (e) {} ta.remove(); done ? ok() : fail();
    });
  };
  shareBtn.addEventListener('click', () => {
    const s = SONGS[Math.max(0, cur)];
    const url = location.origin + location.pathname + '?song=' + encodeURIComponent(s.id) + location.hash;
    const title = pick(s.title) + ' — ' + (s.artist || 'Steve Choo');
    if (navigator.share && matchMedia('(hover: none)').matches) { navigator.share({ title, text: title, url }).catch(() => {}); return; }
    copyText(url).then(() => say(tx('copied')), () => say(tx('copyFail')));
  });

  // a shared link (?song=id) opens that song's lyrics, ready to play
  const want = new URLSearchParams(location.search).get('song');
  const wi = SONGS.findIndex(s => s.id === want);
  markLang();
  // on arrival a random song starts; if the browser holds sound back until the visitor
  // interacts, it begins with their first tap, click or key
  // the first song is the one that suits the motion the visitor landed on
  // (tempo, weight and colour of each track, matched to the feel of each effect)
  const FX_SONG = {
    sprinkle: 'gravity-well', gumball: 'paperwork-sunlight', vine: 'the-quiet-pull', needle: 'under-the-iron-press',
    flux: 'velvet-gravity', liquid: 'beneath-the-surface-tide', wave: 'the-weight-of-the-current', face: 'neon-slipstream',
    globe: 'looming-horizon', city: 'glass-city-overdrive', ribbon: 'racing-the-spectrum', diamond: 'pressure-at-depth', shadow: 'blackwater-meridian', time: 'iron-horizon'
  };
  const fitFor = fx => SONGS.findIndex(s => s.id === FX_SONG[fx]);
  // a small handle for the rest of the page (the motion info card plays a motion's own song)
  window.sitePlayer = {
    songFor: fx => { const s = SONGS.find(x => x.id === FX_SONG[fx]); return s ? { id: s.id, title: s.title.en || pick(s.title), dur: s.dur } : null; },
    current: () => (cur >= 0 ? SONGS[cur].id : null),
    playing: () => !audio.paused,
    play: id => {
      const i = SONGS.findIndex(x => x.id === id);
      if (i < 0) return;
      userPaused = false;
      if (i !== cur) select(i, true); else audio.play().catch(() => {});
    },
    pause: () => { userPaused = true; audio.pause(); }
  };
  function start(fx) {
    const f = fitFor(fx);
    select(wi >= 0 ? wi : f >= 0 ? f : Math.floor(Math.random() * SONGS.length), false);
    setState();
    intro();
    if (SYNC) return;
    // phones and tablets: no sound on arrival — the music waits for the play button
    const touchDev = matchMedia('(hover: none) and (pointer: coarse)').matches || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
    if (touchDev) return;
    // desktop browsers may also refuse sound until a real tap: only the end of a tap (touchend / pointerup)
    // counts there, and a scroll does not, so keep listening until a play actually succeeds
    const EVS = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
    let waiting = false;
    const stop = () => { waiting = false; EVS.forEach(ev => window.removeEventListener(ev, go, true)); };
    const go = e => {
      if (!waiting) return;
      if (e.target && e.target.closest && e.target.closest('#mp, #lyr')) return stop(); // the player's own controls decide for themselves
      if (!audio.paused || userPaused) return stop();
      audio.play().then(stop, () => {}); // a refused attempt (say, a pointerdown) just waits for the next event
    };
    audio.play().then(() => {}, () => { if (audio.paused && !userPaused) { waiting = true; EVS.forEach(ev => window.addEventListener(ev, go, true)); } });
  }
  // on arrival the player shows itself at the middle size for a few seconds, then folds back to the disc;
  // a pointer resting on it (or keyboard focus inside) holds it open until it leaves
  function intro() {
    if (wi >= 0 || SYNC || root.dataset.open === 'true') return;
    root.dataset.open = 'true'; labels();
    let hover = false, due = false, done = false;
    const fold = () => { if (done) return; done = true; if (list.hidden && root.dataset.open === 'true') collapse(); };
    root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    root.addEventListener('pointerleave', () => { hover = false; if (due) fold(); });
    root.addEventListener('pointerdown', () => { done = true; }, { once: true }); // they took it over: leave it to them
    setTimeout(() => { due = true; if (!hover && !root.contains(document.activeElement)) fold(); }, 2000);
  }
  // the motion is chosen once the fonts are in; the song follows it (or a deep link wins)
  select(wi >= 0 ? wi : 0, false); setState();
  let started = false;
  const once = fx => { if (started) return; started = true; start(fx); };
  if (window.__fxPicked) once(window.__fxPicked);
  else { window.addEventListener('fxpicked', e => once(e.detail), { once: true }); setTimeout(() => once(typeof effect !== 'undefined' ? effect : ''), 2500); }
  if (wi >= 0 && !SYNC) { root.dataset.open = 'true'; labels(); setTimeout(openLyrics, 600); }
})();
