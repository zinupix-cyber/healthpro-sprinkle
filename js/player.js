// floating music player: a small disc in the corner that opens into a pill, a track list, and a
// full-screen lyric view that lights each line and word in time with the song, like the notes.
(() => {
  const SONGS = window.SITE_SONGS || [];
  const root = document.getElementById('mp');
  if (!root || !SONGS.length) return;
  const $ = id => document.getElementById(id);
  const disc = $('mpDisc'), play = $('mpPlay'), titleBtn = $('mpTitle'), listBtn = $('mpListBtn'), list = $('mpList');
  const tEl = $('mpT'), aEl = $('mpA'), prog = $('mpProg');
  const lyr = $('lyr'), lyrWrap = $('lyrLines'), lyrTitle = $('lyrTitle'), lyrBy = $('lyrBy'), lyrClose = $('lyrClose'),
    lyrPlay = $('lyrPlay'), ring = $('mpRing'), shareBtn = $('lyrShare'), toast = $('lyrToast'), lyrBar = $('lyrBar'), lyrFill = $('lyrFill'), lyrNow = $('lyrNow'), lyrDur = $('lyrDur'), lyrList = $('lyrListBtn');

  const audio = new Audio();
  audio.preload = 'none';
  let cur = -1, lines = [], lit = -1, raf = 0;
  const lang = () => (document.documentElement.lang === 'ko' ? 'ko' : 'en');
  const T = {
    ko: { share: '공유', copied: '링크를 복사했어요', copyFail: '링크를 복사하지 못했어요', open: '뮤직 플레이어', close: '플레이어 접기', play: '재생', pause: '일시정지', lyrics: '가사 보기', list: '곡 목록', shut: '가사 닫기', soon: '가사 준비 중' },
    en: { share: 'Share', copied: 'Link copied', copyFail: 'Couldn\u2019t copy the link', open: 'Music player', close: 'Collapse player', play: 'Play', pause: 'Pause', lyrics: 'Show lyrics', list: 'Track list', shut: 'Close lyrics', soon: 'Lyrics coming soon' }
  };
  const tx = k => T[lang()][k];
  const pick = v => (v && typeof v === 'object' ? (v[lang()] || v.ko || v.en) : v || '');
  const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  // only one voice at a time: the song pauses any other sound on the page, and gives way to it
  const others = new Set();
  const realPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (this === audio) others.forEach(a => { try { a.pause(); } catch (e) {} });
    else { others.add(this); if (!audio.paused) audio.pause(); }
    return realPlay.apply(this, arguments);
  };

  function renderList() {
    list.innerHTML = '';
    SONGS.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mp-item'; b.setAttribute('aria-current', String(i === cur));
      b.innerHTML = '<span class="mp-n">' + String(i + 1).padStart(2, '0') + '</span><span class="mp-it"></span><span class="mp-id"></span>';
      b.querySelector('.mp-it').textContent = pick(s.title);
      b.querySelector('.mp-id').textContent = s.dur || '';
      b.addEventListener('click', () => { select(i, true); list.hidden = true; listBtn.setAttribute('aria-expanded', 'false'); openLyrics(); });
      list.appendChild(b);
    });
  }
  function labels() {
    disc.setAttribute('aria-label', root.dataset.open === 'true' ? tx('close') : tx('open'));
    const playing = !audio.paused;
    [play, lyrPlay].forEach(b => b.setAttribute('aria-label', playing ? tx('pause') : tx('play')));
    titleBtn.setAttribute('aria-label', tx('lyrics'));
    listBtn.setAttribute('aria-label', tx('list')); lyrList.setAttribute('aria-label', tx('list'));
    lyrClose.setAttribute('aria-label', tx('shut'));
    shareBtn.setAttribute('aria-label', tx('share')); shareBtn.title = tx('share');
    if (cur >= 0) { const s = SONGS[cur]; tEl.textContent = pick(s.title); aEl.textContent = s.artist || ''; lyrTitle.textContent = pick(s.title); lyrBy.textContent = s.artist || ''; }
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
    const y = box.clientHeight * 0.48 - (el.offsetTop + el.offsetHeight / 2);
    lyrWrap.style.setProperty('--y', y + 'px');
    lines.forEach((l, k) => {
      l.el.classList.toggle('on', k === i);
      l.el.classList.toggle('done', k < i);
      const d = Math.abs(k - i);
      l.el.style.setProperty('--blur', (lyr.hidden ? 0 : Math.min(d * 0.8, 3)) + 'px');
    });
  }
  function tick() {
    raf = 0;
    const t = audio.currentTime, d = audio.duration || SONGS[cur]?.length || 0;
    const f = d ? t / d : 0;
    prog.style.transform = 'scaleX(' + f + ')';
    if (ring) ring.style.strokeDashoffset = (109.96 * (1 - f)).toFixed(2);
    lyrFill.style.transform = 'scaleX(' + f + ')';
    lyrNow.textContent = fmt(t); if (d) lyrDur.textContent = fmt(d);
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
    if (!audio.paused) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  function select(i, autoplay) {
    if (i !== cur) {
      cur = i;
      const s = SONGS[i];
      audio.src = s.src; audio.preload = 'auto';
      buildLines();
      labels();
    }
    if (autoplay) audio.play().catch(() => {});
    kick();
  }
  function toggle() {
    if (cur < 0) select(0, false);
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
  if (controls) new MutationObserver(() => { if (controls.dataset.open === 'true') collapse(); }).observe(controls, { attributes: true, attributeFilter: ['data-open'] });
  play.addEventListener('click', toggle);
  lyrPlay.addEventListener('click', toggle);
  titleBtn.addEventListener('click', openLyrics);
  const flipList = () => { list.hidden = !list.hidden; listBtn.setAttribute('aria-expanded', String(!list.hidden)); if (!list.hidden) { closeMenu(); root.dataset.open = 'true'; renderList(); } };
  listBtn.addEventListener('click', flipList);
  lyrList.addEventListener('click', () => { closeLyrics(); root.dataset.open = 'true'; list.hidden = false; listBtn.setAttribute('aria-expanded', 'true'); renderList(); });
  lyrClose.addEventListener('click', closeLyrics);
  document.addEventListener('keydown', e => {
    if (lyr.hidden) return;
    if (e.key === 'Escape') closeLyrics();
    else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); toggle(); }
  });
  const seek = e => {
    const r = lyrBar.getBoundingClientRect(), d = audio.duration || 0;
    if (!d) return;
    audio.currentTime = Math.min(d, Math.max(0, (e.clientX - r.left) / r.width * d)); lit = -2; kick(); tick();
  };
  lyrBar.addEventListener('click', seek);
  lyrBar.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5);
    else if (e.key === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5);
    else return;
    e.preventDefault(); lit = -2; kick(); tick();
  });
  ['play', 'pause', 'ended'].forEach(ev => audio.addEventListener(ev, () => { setState(); kick(); }));
  audio.addEventListener('loadedmetadata', () => { lyrDur.textContent = fmt(audio.duration); kick(); });
  audio.addEventListener('ended', () => { audio.currentTime = 0; lit = -2; tick(); });
  window.addEventListener('langchange', () => { if (cur >= 0) { buildLines(); lit = -2; tick(); } labels(); });
  window.addEventListener('resize', () => { lit = -2; kick(); });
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
  select(wi >= 0 ? wi : 0, false);
  setState();
  if (wi >= 0 && !SYNC) { root.dataset.open = 'true'; labels(); setTimeout(openLyrics, 600); }
})();
