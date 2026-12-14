// page router: typography layer switches pages, particle canvas keeps running underneath
(() => {
  const views = {};
  document.querySelectorAll('.view').forEach(v => { views[v.dataset.view] = v; });
  const TITLES = {
    home: 'Steve Choo — Principal Product Designer & AX/DX Architect',
    about: 'About — Steve Choo',
    experience: 'Experience — Steve Choo',
    recognition: 'Honors — Steve Choo',
    contact: 'Contact — Steve Choo',
    note: 'Note & Books — Steve Choo'
  };

  // split big titles into letters for the rise-in
  function splitTitle(el) {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    let c = 0;
    text.split(/\s+/).forEach((word, wi, all) => {
      const w = document.createElement('span');
      w.className = 'w'; w.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const s = document.createElement('span');
        s.className = 'ch'; s.textContent = ch; s.style.setProperty('--c', c++);
        w.appendChild(s);
      }
      el.appendChild(w);
      if (wi < all.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }
  document.querySelectorAll('.split').forEach(splitTitle);
  Object.values(views).forEach(v => v.querySelectorAll('.rv').forEach((el, i) => el.style.setProperty('--i', Math.min(i, 16))));

  let current = null, timer = 0;
  function show(name, focus) {
    const next = views[name] || views.home;
    if (next === current) return;
    const prev = current;
    current = next;
    document.title = ((typeof lang !== 'undefined' && lang === 'ko') ? TITLES_KO : TITLES)[next.dataset.view] || TITLES.home;
    window.dispatchEvent(new CustomEvent('pagechange', { detail: next.dataset.view }));
    clearTimeout(timer);
    const enter = () => {
      Object.values(views).forEach(v => { if (v !== next) { v.hidden = true; v.classList.remove('entered', 'leaving'); } });
      next.classList.remove('leaving', 'entered');
      next.hidden = false;
      next.scrollTop = 0;
      void next.offsetWidth;
      requestAnimationFrame(() => next.classList.add('entered'));
      if (focus) { const h = next.querySelector('.display'); if (h) h.focus({ preventScroll: true }); }
    };
    if (prev) {
      prev.classList.remove('entered');
      prev.classList.add('leaving');
      timer = setTimeout(enter, 380);
    } else enter();
  }
  // ---------- English / Korean ----------
  const langBtn = document.getElementById('langBtn');
  const TITLES_KO = {
    home: 'Steve Choo — 수석 프로덕트 디자이너 & AX/DX 아키텍트',
    about: '소개 — Steve Choo',
    experience: '경력 — Steve Choo',
    recognition: '수상 · 특허 — Steve Choo',
    contact: '연락처 — Steve Choo',
    note: '노트 & 책 — Steve Choo'
  };
  const i18n = Array.from(document.querySelectorAll('[data-ko]'));
  i18n.forEach(el => { el.dataset.en = el.classList.contains('split') ? el.getAttribute('aria-label') : el.innerHTML; });
  let lang = 'en';
  function setLang(next, animate) {
    lang = next === 'ko' ? 'ko' : 'en';
    document.documentElement.lang = lang;
    i18n.forEach(el => {
      const val = el.dataset[lang];
      if (el.classList.contains('split')) { el.textContent = val; splitTitle(el); }
      else el.innerHTML = val;
    });
    langBtn.textContent = lang === 'ko' ? 'EN' : 'KO';
    langBtn.setAttribute('aria-label', lang === 'ko' ? 'View in English' : '한국어로 보기');
    const v = current ? current.dataset.view : 'home';
    document.title = (lang === 'ko' ? TITLES_KO : TITLES)[v] || TITLES.home;
    try { localStorage.setItem('site-lang', lang); } catch (e) {}
    window.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
    if (animate && current) { // replay the page's entrance in the new language
      current.classList.remove('entered');
      void current.offsetWidth;
      requestAnimationFrame(() => current.classList.add('entered'));
    }
  }
  langBtn.addEventListener('click', () => setLang(lang === 'ko' ? 'en' : 'ko', true));

  const page = () => (location.hash.slice(1) || 'home').split('/')[0];
  const route = () => show(page(), true);
  window.addEventListener('hashchange', route);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && current && current !== views.home) location.hash = /^#note\/books(\/(?!shelf$).+)?$/.test(location.hash) ? 'note/books/shelf' : /^#note\//.test(location.hash) ? 'note' : 'home';
  });
  let saved = null;
  try { saved = localStorage.getItem('site-lang'); } catch (e) {}
  if (saved === 'ko') setLang('ko', false);
  show(page(), false);
})();
