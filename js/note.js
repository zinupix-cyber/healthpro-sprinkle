// note: a list of notes; each opens as full-screen lyrics read one line at a time (Apple Music style sync)
(() => {
  const view = document.querySelector('.view-note');
  const box = document.getElementById('lyrics');
  const listEl = document.getElementById('noteList');
  const playBtn = document.getElementById('notePlay');
  const voiceBtn = document.getElementById('noteVoice') || document.createElement('button'); // only notes with a recording show it
  const voiceLabel = document.getElementById('noteVoiceLabel') || document.createElement('span');
  const titleEl = document.getElementById('noteTitle');
  const shareBtn = document.getElementById('noteShare');
  const shareLabel = document.getElementById('noteShareLabel');
  const toast = document.getElementById('noteToast');
  const byEl = document.getElementById('noteBy');
  const countEl = document.getElementById('noteCount');
  if (!view || !box || !listEl) return;

  const NOTES = window.SITE_NOTES || [];

  const UI = {
    ko: { voice: '목소리', pause: '일시정지', play: '재생', again: '처음부터 다시', back: '노트', share: '공유', copied: '링크를 복사했어요', copyFail: '링크를 복사하지 못했어요' },
    en: { voice: 'Voice', pause: 'Pause', play: 'Play', again: 'Play again', back: 'Note', share: 'Share', copied: 'Link copied', copyFail: 'Couldn\u2019t copy the link' }
  };
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const synth = window.speechSynthesis || null;

  const lb = document.getElementById('langBtn');
  let lang = lb && lb.textContent.trim() === 'EN' ? 'ko' : 'en'; // the button names the other language
  let note = null, textLang = 'en';
  let lines = [], idx = -1, timer = 0, wordTimers = [];
  let state = 'paused';           // playing | paused | ended
  let onPage = false;             // the note view is showing
  let mode = 'index';             // index | reader
  let voice = false;
  let token = 0;                  // invalidates stale speech callbacks
  let audio = null, audioSrc = null, raf = 0;
  let fullOpen = false;
  const active = () => onPage && mode === 'reader' && !fullOpen;
  const OFF = 0;                  // the title sits in the top-left bar, not in the flow

  // ---------- index: the list of notes ----------
  function buildList() {
    listEl.textContent = '';
    NOTES.forEach((n, i) => {
      const a = document.createElement('a');
      a.className = 'note-item rv';
      a.href = '#note/' + n.id;
      a.style.setProperty('--i', 3 + i);
      a.innerHTML = '<span class="n">' + String(i + 1).padStart(2, '0') + '</span><span class="t"></span><span class="by"></span><span class="arr">&rarr;</span>';
      a.querySelector('.t').textContent = n.title[lang] || n.title.en;
      a.querySelector('.by').textContent = n.by.split(',')[0];
      listEl.appendChild(a);
    });
  }

  // ---------- reader ----------
  const wordsOf = (el, text) => text.split(' ').forEach((w, wi, all) => {
    const s = document.createElement('span');
    s.className = 'wd'; s.textContent = w;
    el.appendChild(s);
    if (wi < all.length - 1) el.appendChild(document.createTextNode(' '));
  });
  function build() {
    box.textContent = '';
    if (!note) return;
    textLang = note.lines[lang] ? lang : 'en';
    titleEl.textContent = note.title[lang] || note.title.en;
    byEl.textContent = note.by.split(',')[0];
    // every line carries the other language quietly underneath
    const src = note.lines[textLang], other = textLang === 'ko' ? 'en' : 'ko';
    const gl = note.gloss && note.gloss[textLang] && note.gloss[textLang].length === src.length ? note.gloss[textLang]
      : note.lines[other] && note.lines[other].length === src.length ? note.lines[other] : null;
    const body = src.map((t, i) => {
      const el = document.createElement('p');
      el.className = 'ln';
      el.lang = textLang;
      wordsOf(el, t);
      if (gl && gl[i]) { const g = document.createElement('span'); g.className = 'gl'; g.lang = other; g.textContent = gl[i]; el.appendChild(g); }
      return el;
    });
    const credit = document.createElement('p');
    credit.className = 'ln credit'; credit.textContent = !note.by && !note.credit ? '' : '— ' + (note.credit ? (typeof note.credit === 'string' ? note.credit : note.credit[textLang] || note.credit.en) : note.by);
    lines = [...body, credit];
    lines.forEach((el, i) => {
      el.style.margin = '0';
      el.addEventListener('click', () => { stopSpeech(); go(i); play(); });
      box.appendChild(el);
    });
    idx = -1;
    labels();
  }
  const total = () => lines.length - 1; // the credit is not counted
  const vo = () => note && note.vo && note.vo[textLang] && textLang === lang ? note.vo[textLang] : null;

  function labels() {
    const u = UI[lang];
    voiceLabel.textContent = u.voice;
    voiceBtn.hidden = !vo();
    voiceBtn.setAttribute('aria-pressed', String(voice && !!vo()));
    shareLabel.textContent = u.share;
    shareBtn.setAttribute('aria-label', u.share);
    playBtn.dataset.state = state;
    playBtn.setAttribute('aria-label', state === 'playing' ? u.pause : state === 'ended' ? u.again : u.play);
    playBtn.title = playBtn.getAttribute('aria-label');
    const back = view.querySelector('.note-reader .back');
    if (back) back.innerHTML = '&larr; ' + u.back;
  }

  // move the column so the current line sits a little above the middle
  function layout(animate) {
    if (!lines.length) return;
    const cur = lines[Math.max(0, idx)];
    const H = view.clientHeight || innerHeight;
    const anchor = H * (H < 520 ? 0.56 : 0.5);
    const y = anchor - (cur.offsetTop + cur.offsetHeight / 2);
    lines.forEach((el, i) => {
      const d = i - Math.max(0, idx);
      el.style.setProperty('--y', y + 'px');
      el.style.setProperty('--d', animate && !reduce ? Math.min(Math.abs(d), 8) * 45 + (d < 0 ? 0 : 30) + 'ms' : '0ms');
      el.style.setProperty('--blur', reduce || d === 0 ? '0px' : Math.min(Math.abs(d), 4) * 0.7 + 'px');
      el.classList.toggle('on', d === 0);
      el.classList.toggle('done', d < 0);
      if (d !== 0) el.querySelectorAll('.wd').forEach(w => w.classList.remove('lit'));
    });
    if (!animate) { lines.forEach(el => el.style.transition = 'none'); void box.offsetWidth; lines.forEach(el => el.style.transition = ''); }
  }

  const pace = i => { const f = note.fast && (typeof note.fast === 'number' ? note.fast : note.fast[textLang]); return f != null ? (i - OFF >= f ? 0.72 : 1) : (note.pace || 1); };
  // timed to an ordinary reader: about 7 Hangul syllables or 3.8 English words a second,
  // plus a moment to take the line in. Only the line itself counts, not the caption under it.
  const READ = { ko: 1000 / 4.6, en: 60000 / 145 }; // the pace of a poem read aloud
  function lineDur(i) {
    const el = lines[i];
    if (el.classList.contains('ttl')) return 2400;
    if (el.classList.contains('credit')) return 2600;
    const t = (note.lines[textLang] || [])[i - OFF] || '';
    const read = textLang === 'ko'
      ? (t.match(/[\uAC00-\uD7A3]/g) || []).length * READ.ko + (t.match(/[A-Za-z0-9]+/g) || []).length * READ.en
      : (t.match(/[\w\u2019'-]+/g) || []).length * READ.en;
    const pauses = (t.match(/[,;:\u2014]/g) || []).length * 260;
    const base = Math.max(2300, 1100 + read + pauses);
    const last = i === lines.length - 2;
    const bl = note.breaks ? (Array.isArray(note.breaks) ? note.breaks : note.breaks[textLang] || []) : [];
    const brk = bl.includes(i - OFF) ? 1600 : 0;
    return base + (last ? 1400 : 0) + brk;
  }

  function lightWords(i, dur) {
    wordTimers.forEach(clearTimeout); wordTimers = [];
    const ws = Array.from(lines[i].querySelectorAll('.wd'));
    if (!ws.length) return;
    const span = dur * 0.78;
    let acc = 0;
    const len = ws.reduce((a, w) => a + w.textContent.length + 1, 0);
    ws.forEach(w => {
      const at = (acc / len) * span;
      acc += w.textContent.length + 1;
      wordTimers.push(setTimeout(() => w.classList.add('lit'), at));
    });
  }

  function go(i, animate = true) {
    i = Math.max(0, Math.min(lines.length - 1, i));
    idx = i;
    const shown = Math.max(1, Math.min(i + 1, total()));
    countEl.textContent = String(shown).padStart(2, '0') + ' / ' + String(total()).padStart(2, '0');
    layout(animate);
    if (state === 'ended') { state = 'paused'; labels(); }
    if (state !== 'playing') {
      wordTimers.forEach(clearTimeout); wordTimers = [];
      lines[i].querySelectorAll('.wd').forEach(w => w.classList.add('lit'));
    }
  }

  function stopSpeech() {
    token++;
    if (synth) synth.cancel();
    if (audio) audio.pause();
    cancelAnimationFrame(raf);
    clearTimeout(timer);
  }

  function getAudio() {
    const v = vo();
    if (!v) return null;
    if (!audio || audioSrc !== v.src) {
      if (audio) audio.pause();
      audio = new Audio(v.src);
      audio.preload = 'auto';
      audioSrc = v.src;
    }
    return audio;
  }

  // the recording drives the lines: whichever line the voice is on is the current one
  function playRecording() {
    const a = getAudio(), T = vo().t;
    wordTimers.forEach(clearTimeout); wordTimers = [];
    const k0 = Math.max(0, Math.min(idx - OFF, T.length - 1));
    const from = T[k0][0];
    if (Math.abs(a.currentTime - from) > 0.25 || a.ended) { try { a.currentTime = from; } catch (e) {} }
    const p = a.play();
    if (p && p.catch) p.catch(() => { // blocked or failed: fall back to silent reading
      voice = false; voiceBtn.setAttribute('aria-pressed', 'false'); step();
    });
    const my = token;
    const sync = () => {
      if (my !== token || state !== 'playing') return;
      const t = a.currentTime;
      if (a.ended || t >= T[T.length - 1][2] + 0.6) {
        if (idx < lines.length - 1) go(lines.length - 1);
        clearTimeout(timer);
        timer = setTimeout(() => { if (my === token && state === 'playing') { state = 'ended'; labels(); } }, 2600);
        return;
      }
      let k = 0;
      while (k + 1 < T.length && t >= T[k + 1][0]) k++;
      if (k + OFF !== idx) go(k + OFF);
      const [, s0, s1] = T[k];
      const prog = Math.max(0, Math.min(1, (t - s0) / Math.max(0.3, s1 - s0)));
      const ws = lines[k + OFF].querySelectorAll('.wd');
      let tot = 0; ws.forEach(w => tot += w.textContent.length + 1);
      let acc = 0;
      ws.forEach(w => { w.classList.toggle('lit', acc / tot <= prog * 1.04 && t >= s0); acc += w.textContent.length + 1; });
      raf = requestAnimationFrame(sync);
    };
    raf = requestAnimationFrame(sync);
  }

  function step() {
    clearTimeout(timer);
    if (!active() || state !== 'playing') return;
    if (voice && vo() && idx >= OFF) { cancelAnimationFrame(raf); token++; playRecording(); return; }
    const i = idx, dur = lineDur(i);
    const my = ++token;
    const advance = () => {
      if (my !== token || state !== 'playing') return;
      if (i >= lines.length - 1) { state = 'ended'; labels(); return; }
      go(i + 1); step();
    };
    const plain = lines[i].classList.contains('credit') || lines[i].classList.contains('ttl');
    if (false && voice && synth && !plain && !vo()) { // no synthetic voice: only real recordings are played
      synth.cancel();
      const u = new SpeechSynthesisUtterance(lines[i].textContent);
      u.lang = textLang === 'ko' ? 'ko-KR' : 'en-US';
      u.rate = (textLang === 'ko' ? 0.95 : 0.92) / Math.sqrt(pace(i));
      const v = synth.getVoices().find(v => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(textLang));
      if (v) u.voice = v;
      u.onstart = () => { if (my === token) lightWords(i, dur); };
      u.onend = () => { timer = setTimeout(advance, 300); };
      u.onerror = () => { timer = setTimeout(advance, 300); };
      lightWords(i, dur);
      synth.speak(u);
      timer = setTimeout(advance, dur * 2.6 + 1500); // safety net if speech never reports back
    } else {
      lightWords(i, dur);
      timer = setTimeout(advance, dur);
    }
  }

  function play() {
    if (state === 'ended') go(0);
    state = 'playing'; labels(); step();
  }
  function pause() {
    state = 'paused'; labels();
    stopSpeech();
    wordTimers.forEach(clearTimeout); wordTimers = [];
    if (lines[idx]) lines[idx].querySelectorAll('.wd').forEach(w => w.classList.add('lit'));
  }
  function startNote(delay) {
    state = 'paused';
    setTimeout(() => {
      if (!active()) return;
      go(0, false);
      lines[0].querySelectorAll('.wd').forEach(w => w.classList.remove('lit'));
      setTimeout(() => { if (active()) play(); }, reduce ? 200 : 700);
    }, delay);
  }

  playBtn.addEventListener('click', () => state === 'playing' ? pause() : play());

  // full text: every line at once; tap a line to carry on from there
  const fullEl = document.getElementById('noteFull');
  const fullBtn = document.getElementById('noteFullBtn');
  const fullLabel = document.getElementById('noteFullLabel');
  const copyBtn = document.getElementById('noteCopy');
  const copyLabel = document.getElementById('noteCopyLabel');
  // copy the whole note: title, the lines (a blank line where it pauses) and the credit
  copyBtn.addEventListener('click', () => {
    if (!note) return;
    const body = note.lines[textLang] || [];
    const bl = note.breaks ? (Array.isArray(note.breaks) ? note.breaks : note.breaks[textLang] || []) : [];
    const credit = lines.length ? lines[lines.length - 1].textContent : '';
    const text = [note.title[lang] || note.title.en, '', body.map((t, i) => bl.includes(i) && i < body.length - 1 ? t + '\n' : t).join('\n')]
      .concat(credit ? ['', credit] : []).join('\n');
    copyText(text).then(() => say(lang === 'ko' ? '전체 문장을 복사했어요' : 'Copied the full text'),
                        () => say(lang === 'ko' ? '복사하지 못했어요' : 'Couldn\u2019t copy'));
  });
  let resumeAfterFull = false;
  function fullLabels() {
    const on = fullOpen;
    fullLabel.textContent = lang === 'ko' ? (on ? '흐름 보기' : '전체 보기') : (on ? 'Flow' : 'Full text');
    fullBtn.setAttribute('aria-pressed', String(on));
    copyBtn.hidden = !on;
    copyLabel.textContent = lang === 'ko' ? '복사' : 'Copy';
  }
  function renderFull() {
    fullEl.textContent = '';
    if (!note) return;
    const body = note.lines[textLang] || [];
    const bl = note.breaks ? (Array.isArray(note.breaks) ? note.breaks : note.breaks[textLang] || []) : [];
    body.forEach((t, i) => {
      const p = document.createElement('p');
      p.className = 'nf-ln' + (i === idx ? ' cur' : '') + (bl.includes(i) ? ' brk' : '');
      p.lang = textLang;
      p.textContent = t;
      p.addEventListener('click', () => {
        if (window.getSelection && String(window.getSelection())) return; // selecting text, not jumping
        closeFull(false); go(i); play();
      });
      fullEl.appendChild(p);
    });
    const c = lines[lines.length - 1];
    if (c && c.textContent) { const cr = document.createElement('p'); cr.className = 'nf-credit'; cr.textContent = c.textContent; fullEl.appendChild(cr); }
  }
  function placeFull() {
    const bar = view.querySelector('.note-bar');
    if (bar) fullEl.style.setProperty('--nf-top', Math.round(bar.getBoundingClientRect().bottom + 26) + 'px');
  }
  function openFull() {
    if (!note || fullOpen) return;
    resumeAfterFull = state === 'playing';
    pause();
    fullOpen = true;
    view.classList.add('full');
    placeFull();
    renderFull();
    fullEl.hidden = false;
    fullEl.scrollTop = 0;
    const cur = fullEl.querySelector('.cur');
    if (cur && idx > 2) fullEl.scrollTop = Math.max(0, cur.offsetTop - fullEl.clientHeight * 0.3);
    requestAnimationFrame(() => fullEl.classList.add('on'));
    fullLabels();
  }
  function closeFull(resume) {
    if (!fullOpen) return;
    fullOpen = false;
    view.classList.remove('full');
    fullEl.classList.remove('on');
    fullEl.hidden = true;
    fullLabels();
    layout(false);
    if (resume && resumeAfterFull) play();
  }
  fullBtn.addEventListener('click', () => fullOpen ? closeFull(true) : openFull());
  document.addEventListener('keydown', e => { if (fullOpen && e.key === 'Escape') { e.stopPropagation(); closeFull(true); } }, true);
  window.addEventListener('resize', () => { if (fullOpen) placeFull(); });

  // share: the phone's share sheet where there is one, otherwise copy the note's link
  let toastT = 0;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('on'), 2200);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((ok, fail) => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;opacity:0';
      document.body.appendChild(ta); ta.select();
      let done = false; try { done = document.execCommand('copy'); } catch (e) {}
      ta.remove(); done ? ok() : fail();
    });
  }
  shareBtn.addEventListener('click', () => {
    if (!note) return;
    const url = location.origin + location.pathname + '#note/' + note.id;
    const title = (note.title[lang] || note.title.en) + ' — Steve Choo';
    const u = UI[lang];
    if (navigator.share && matchMedia('(hover: none)').matches) {
      navigator.share({ title, text: title, url }).catch(() => {});
      return;
    }
    copyText(url).then(() => say(u.copied), () => say(u.copyFail));
  });
  voiceBtn.addEventListener('click', () => {
    voice = !voice;
    voiceBtn.setAttribute('aria-pressed', String(voice));
    stopSpeech();
    if (voice && state !== 'playing') play(); else if (state === 'playing') step();
  });

  // wheel / swipe / keys move line by line
  const nudge = dir => {
    const playing = state === 'playing';
    stopSpeech();
    go(idx + dir);
    if (playing) step();
  };
  let wheelLock = 0;
  window.addEventListener('wheel', e => {
    if (!active()) return;
    e.preventDefault();
    const now = performance.now();
    if (now < wheelLock || Math.abs(e.deltaY) < 8) return;
    wheelLock = now + 420;
    nudge(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  let ty = null;
  window.addEventListener('touchstart', e => { ty = active() && !(e.target.closest && e.target.closest('button, a, .controls')) ? e.touches[0].clientY : null; }, { passive: true });
  window.addEventListener('touchend', e => {
    if (ty == null || !active()) return;
    const dy = ty - e.changedTouches[0].clientY; ty = null;
    if (Math.abs(dy) < 40) return;
    nudge(dy > 0 ? 1 : -1);
  });
  window.addEventListener('keydown', e => {
    if (!active() || e.target.closest && e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); nudge(e.key === 'ArrowDown' ? 1 : -1); }
    else if (e.key === ' ' && !(e.target.closest && e.target.closest('button, a'))) { e.preventDefault(); state === 'playing' ? pause() : play(); }
  });

  // ---------- routing inside the note page: #note (list) and #note/<id> (reader) ----------
  function wanted() {
    const [page, id] = location.hash.slice(1).split('/');
    if (page !== 'note') return null;
    if (id === 'books') return { mode: 'index', note: null };   // the Books tab (js/books.js)
    const n = NOTES.find(x => x.id === id);
    return n ? { mode: 'reader', note: n } : { mode: 'index', note: null };
  }
  function setTitle() {
    if (!onPage) return;
    if (mode !== 'reader' && /^#note\/books/.test(location.hash)) return;   // books.js names the Books tab
    const t = mode === 'reader' && note ? (note.title[lang] || note.title.en) : (lang === 'ko' ? '노트' : 'Note');
    document.title = t + ' — Steve Choo';
  }
  function apply(w) {
    stopSpeech();
    if (fullOpen) { resumeAfterFull = false; closeFull(false); }
    mode = w.mode; note = w.note;
    view.dataset.mode = mode;
    if (mode === 'reader') { build(); voice = !!vo(); labels(); startNote(420); }
    else { lines = []; box.textContent = ''; }
    setTitle();
  }
  window.addEventListener('pagechange', e => {
    const on = e.detail === 'note';
    onPage = on;
    if (!on) { stopSpeech(); if (fullOpen) { resumeAfterFull = false; closeFull(false); } state = 'paused'; labels(); return; }
    const w = wanted() || { mode: 'index', note: null };
    // the router plays the page entrance; switch content while the old page is leaving
    setTimeout(() => { if (onPage) apply(w); }, 0);
  });
  // moving between the list and a note stays on the same page, so play the entrance here
  window.addEventListener('hashchange', () => {
    const w = wanted();
    if (!w || !onPage || (w.mode === mode && w.note === note)) return;
    stopSpeech();
    view.classList.remove('entered');
    view.classList.add('leaving');
    setTimeout(() => {
      if (!onPage) return;
      view.classList.remove('leaving');
      apply(w);
      view.scrollTop = 0;
      void view.offsetWidth;
      requestAnimationFrame(() => view.classList.add('entered'));
    }, 380);
  });
  window.addEventListener('langchange', e => {
    lang = e.detail === 'ko' ? 'ko' : 'en';
    buildList();
    setTitle();
    fullLabels();
    if (onPage && mode === 'reader' && fullOpen) { stopSpeech(); build(); voice = !!vo(); state = 'paused'; go(0, false); renderFull(); return; }
    if (!active()) { labels(); return; }
    const was = state;
    stopSpeech();
    build();
    voice = !!vo(); labels(); // the dub belongs to the Korean text only
    state = 'paused'; go(0, false);
    if (was !== 'paused') play();
  });
  let rz = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => active() && layout(false)); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => active() && layout(false));
  window.addEventListener('pagehide', stopSpeech);

  buildList();
  labels();
  fullLabels();
  // how many notes, shown as a badge on the home menu
  const countBadges = () => document.querySelectorAll('[data-note-count]').forEach(b => { b.textContent = NOTES.length; b.setAttribute('aria-label', NOTES.length + (lang === 'ko' ? '개의 노트' : ' notes')); });
  countBadges();
  window.addEventListener('langchange', countBadges);
  // the router already showed the first page before this script ran
  if (!view.hidden) window.dispatchEvent(new CustomEvent('pagechange', { detail: 'note' }));
})();
