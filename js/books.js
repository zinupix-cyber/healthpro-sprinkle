// Note & Books: the tabs on the note page, and the bookshelf.
// #note shows the notes, #note/books the shelf (first book open), #note/books/<id> a given book.
// the shelf: books stand spine-out; the chosen one slides out and turns in 3D to show its cover,
// its neighbours making room, and its reading essay fades in below.
(() => {
  const view = document.querySelector('.view-note');
  const box = document.getElementById('books');
  const list = document.getElementById('noteList');
  const tabs = document.querySelectorAll('.nb-tab');
  if (!view || !box) return;
  const BOOKS = window.SITE_BOOKS || [];
  const lb = document.getElementById('langBtn');
  let lang = lb && lb.textContent.trim() === 'EN' ? 'ko' : 'en';
  let tab = 'note', cur = 0, built = false;
  const L = o => (o && (o[lang] || o.en)) || '';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- covers: an original editorial illustration per book, drawn as SVG ----------
  const MOTIF = {
    // a low warm sun over a fence line: light still rising beyond the wire
    frankl: c => `
      <defs><radialGradient id="glw" cx="0.68" cy="0.34" r="0.5"><stop offset="0" stop-color="${c.accent}" stop-opacity=".55"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></radialGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient></defs>
      <rect width="200" height="300" fill="url(#sky)"/>
      <rect width="200" height="300" fill="url(#glw)"/>
      <circle cx="136" cy="104" r="19" fill="${c.accent}"/>
      <path d="M0 196 H200" stroke="${c.ink}" stroke-opacity=".35" stroke-width=".8"/>
      <g stroke="${c.ink}" stroke-opacity=".85" stroke-width="1.6" stroke-linecap="round">
        <path d="M30 168 V262M86 172 V262M142 168 V262M188 172 V262"/>
      </g>
      <g stroke="${c.ink}" stroke-opacity=".7" stroke-width=".9" fill="none">
        <path d="M0 184 Q58 178 116 186 T200 182"/><path d="M0 210 Q58 204 116 212 T200 208"/><path d="M0 236 Q58 230 116 238 T200 234"/>
      </g>
      <g stroke="${c.ink}" stroke-opacity=".8" stroke-width=".9">
        ${[[16, 182], [52, 181], [70, 182], [104, 184], [124, 186], [162, 184], [8, 209], [44, 207], [100, 210], [126, 212], [170, 210], [22, 234], [60, 232], [112, 237], [156, 236]].map(([x, y]) => `<path d="M${x - 3} ${y - 3} L${x + 3} ${y + 3} M${x + 3} ${y - 3} L${x - 3} ${y + 3}"/>`).join('')}
      </g>
      <path d="M58 262 C58 250 62 244 66 240 M66 240 C70 238 74 240 75 243 M66 240 C63 236 59 236 57 238" stroke="${c.accent}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    // a field of watching eyes, all turned toward one small warm light that has closed its own:
    // the self in the middle of other people's gaze
    gaze: c => {
      const cx = 100, cy = 196; let eyes = '';
      for (let y = 112; y <= 286; y += 22) for (let x = 14 + ((y / 22) % 2) * 14; x <= 190; x += 28) {
        const dx = cx - x, dy = cy - y, d = Math.hypot(dx, dy);
        if (d < 46) continue;
        const px = x + dx / d * 2.4, py = y + dy / d * 1.6, o = Math.max(.25, Math.min(.75, 1.15 - d / 130));
        eyes += `<path d="M${x - 8} ${y} Q${x} ${y - 6.5} ${x + 8} ${y} Q${x} ${y + 6.5} ${x - 8} ${y}Z" fill="none" stroke="${c.ink}" stroke-opacity="${o.toFixed(2)}" stroke-width=".8"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.1" fill="${c.ink}" fill-opacity="${o.toFixed(2)}"/>`;
      }
      return `<defs><linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient>
        <radialGradient id="warm" cx="0.5" cy="0.65" r="0.32"><stop offset="0" stop-color="${c.accent}" stop-opacity=".35"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></radialGradient></defs>
        <rect width="200" height="300" fill="url(#paper)"/><rect width="200" height="300" fill="url(#warm)"/>${eyes}
        <circle cx="${cx}" cy="${cy}" r="27" fill="none" stroke="${c.accent}" stroke-opacity=".35" stroke-width=".8"/>
        <circle cx="${cx}" cy="${cy}" r="15" fill="${c.accent}"/>
        <path d="M${cx - 6} ${cy + 1} Q${cx} ${cy + 5} ${cx + 6} ${cy + 1}" fill="none" stroke="${c.bg}" stroke-width="1.3" stroke-linecap="round"/>`;
    },
    // two people leaning in, each wrapped in their own ripples; where the circles meet, a warm light:
    // a relationship is the space two people choose to share
    meet: c => {
      const ay = 198, ax = 74, bx = 126; let rings = '';
      for (let r = 34; r <= 118; r += 12) {
        const o = Math.max(.08, .42 - (r - 34) / 240).toFixed(2);
        rings += `<circle cx="${ax}" cy="${ay}" r="${r}" fill="none" stroke="${c.ink}" stroke-opacity="${o}" stroke-width=".7"/><circle cx="${bx}" cy="${ay}" r="${r}" fill="none" stroke="${c.ink}" stroke-opacity="${o}" stroke-width=".7"/>`;
      }
      return `<defs><linearGradient id="mtbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient>
        <radialGradient id="mtgl" cx="0.5" cy="0.66" r="0.3"><stop offset="0" stop-color="${c.accent}" stop-opacity=".45"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></radialGradient>
        <clipPath id="mtcl"><circle cx="${ax}" cy="${ay}" r="34"/></clipPath></defs>
        <rect width="200" height="300" fill="url(#mtbg)"/><rect width="200" height="300" fill="url(#mtgl)"/>${rings}
        <circle cx="${ax}" cy="${ay}" r="34" fill="none" stroke="${c.ink}" stroke-opacity=".85" stroke-width="1.2"/>
        <circle cx="${bx}" cy="${ay}" r="34" fill="none" stroke="${c.ink}" stroke-opacity=".85" stroke-width="1.2"/>
        <circle cx="${bx}" cy="${ay}" r="34" fill="${c.accent}" clip-path="url(#mtcl)"/>
        <circle cx="${ax - 10}" cy="${ay - 6}" r="3" fill="${c.ink}"/><circle cx="${bx + 10}" cy="${ay - 6}" r="3" fill="${c.ink}"/>`;
    }
    ,
    // an open ring with its gap facing up, small birds leaving through it: letting go
    release: c => {
      const cx = 100, cy = 206, r = 46; let birds = '';
      [[100, 150, 1], [84, 128, .85], [118, 116, .75], [96, 96, .6], [128, 88, .5], [76, 82, .45]].forEach(([x, y, o]) => {
        birds += `<path d="M${x - 7} ${y} Q${x - 3.5} ${y - 4.5} ${x} ${y} Q${x + 3.5} ${y - 4.5} ${x + 7} ${y}" fill="none" stroke="${c.ink}" stroke-opacity="${o}" stroke-width="1.4" stroke-linecap="round"/>`;
      });
      const a0 = -Math.PI / 2 + .5, a1 = Math.PI * 1.5 - .5;
      const p = a => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
      return `<defs><linearGradient id="rlbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient>
        <radialGradient id="rlgl" cx="0.5" cy="0.69" r="0.28"><stop offset="0" stop-color="${c.accent}" stop-opacity=".4"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></radialGradient></defs>
        <rect width="200" height="300" fill="url(#rlbg)"/><rect width="200" height="300" fill="url(#rlgl)"/>
        <path d="M${p(a0)} A${r} ${r} 0 1 1 ${p(a1)}" fill="none" stroke="${c.ink}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="${cx}" cy="${cy + 8}" r="13" fill="${c.accent}"/>${birds}`;
    },
    // a row of dominoes, each half again as tall as the last; only the first, smallest one is lit
    domino: c => {
      const base = 262, hs = [0, 1, 2, 3, 4, 5].map(k => 14 * Math.pow(1.45, k)), gap = k => 7 + k * 1.5;
      const total = hs.reduce((n, h, k) => n + h * .42 + (k < 5 ? gap(k) : 0), 0);
      let x = 100 - total / 2, out = '';
      for (let k = 0; k < 6; k++) {
        const h = hs[k], w = h * .42;
        out += `<rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(w * .12).toFixed(1)}" fill="${k ? 'none' : c.accent}" stroke="${k ? c.ink : c.accent}" stroke-opacity="${k ? (.9 - k * .1).toFixed(2) : 1}" stroke-width="1.2"/>
          <path d="M${(x + w * .2).toFixed(1)} ${(base - h / 2).toFixed(1)} H${(x + w * .8).toFixed(1)}" stroke="${k ? c.ink : c.bg}" stroke-opacity="${k ? .5 : 1}" stroke-width="1"/>`;
        x += w + gap(k);
      }
      return `<defs><linearGradient id="dmbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient>
        <radialGradient id="dmgl" cx="0.25" cy="0.86" r="0.3"><stop offset="0" stop-color="${c.accent}" stop-opacity=".45"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></radialGradient></defs>
        <rect width="200" height="300" fill="url(#dmbg)"/><rect width="200" height="300" fill="url(#dmgl)"/>
        <path d="M12 262.6 H188" stroke="${c.ink}" stroke-opacity=".35" stroke-width=".8"/>${out}`;
    },
    // a figure eight drawn as one line, eight points resting on it; one of them lit
    eight: c => {
      const cx = 100, r = 34, y1 = 160, y2 = 228;
      const pts = [[0, y1, -1], [Math.PI / 2, y1, -1], [Math.PI, y1, -1], [Math.PI * 1.5, y1, -1], [0, y2, 1], [Math.PI / 2, y2, 1], [Math.PI, y2, 1], [Math.PI * 1.5, y2, 1]]
        .map(([a, y], k) => `<circle cx="${(cx + r * Math.cos(a + .4)).toFixed(1)}" cy="${(y + r * Math.sin(a + .4)).toFixed(1)}" r="${k === 5 ? 5.5 : 3.4}" fill="${k === 5 ? c.accent : c.ink}"${k === 5 ? ` stroke="${c.ink}" stroke-width="1.2"` : ''}/>`).join('');
      return `<defs><linearGradient id="egbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient></defs>
        <rect width="200" height="300" fill="url(#egbg)"/>
        <circle cx="${cx}" cy="${y1}" r="${r}" fill="none" stroke="${c.ink}" stroke-width="1.6"/>
        <circle cx="${cx}" cy="${y2}" r="${r}" fill="none" stroke="${c.ink}" stroke-width="1.6"/>${pts}`;
    },
    // a field of identical strokes all leaning the same way; one stands upright in another colour
    odd: c => {
      let g = '';
      for (let r = 0; r < 9; r++) for (let q = 0; q < 7; q++) {
        const x = 28 + q * 24, y = 112 + r * 19, odd = r === 5 && q === 4;
        g += odd ? `<path d="M${x} ${y - 8} V${y + 8}" stroke="${c.accent}" stroke-width="3.2" stroke-linecap="round"/>`
                 : `<path d="M${x - 4} ${y + 6} L${x + 4} ${y - 6}" stroke="${c.ink}" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>`;
      }
      return `<defs><linearGradient id="odbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient></defs>
        <rect width="200" height="300" fill="url(#odbg)"/>${g}`;
    },
    // days counted in tally marks across an empty sea; far below, one small raft with two people
    adrift: c => {
      let t = '';
      for (let k = 0; k < 24; k++) {   // 24 groups of five: about the 118 days
        const x = 18 + (k % 8) * 21, y = 100 + Math.floor(k / 8) * 22, n = k === 23 ? 3 : 5;
        for (let j = 0; j < Math.min(n, 4); j++) t += `<path d="M${x + j * 3.6} ${y} v12" />`;
        if (n === 5) t += `<path d="M${x - 2} ${y + 9} L${x + 13} ${y + 3}" />`;
      }
      let waves = '';
      for (let r = 0; r < 6; r++) { const y = 196 + r * 16; waves += `<path d="M0 ${y} Q25 ${y - 3} 50 ${y} T100 ${y} T150 ${y} T200 ${y}" stroke-opacity="${(.32 - r * .04).toFixed(2)}"/>`; }
      return `<defs><linearGradient id="adbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient></defs>
        <rect width="200" height="300" fill="url(#adbg)"/>
        <g stroke="${c.ink}" stroke-opacity=".7" stroke-width="1.1" stroke-linecap="round" fill="none">${t}</g>
        <g stroke="${c.ink}" stroke-width=".8" fill="none">${waves}</g>
        <ellipse cx="128" cy="236" rx="12" ry="3.6" fill="${c.accent}"/>
        <circle cx="124" cy="229.5" r="2.4" fill="${c.ink}"/><circle cx="132" cy="229.8" r="2.4" fill="${c.ink}"/>`;
    },
    // specks drifting in along spiral paths toward one warm point of light
    attract: c => {
      const cx = 100, cy = 196; let d = '';
      for (let arm = 0; arm < 7; arm++) for (let k = 0; k < 11; k++) {
        const t = k / 10, a = arm / 7 * Math.PI * 2 + t * 2.4, r = 16 + (1 - t) * 74;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .9;
        d += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.9 - t * 1.1).toFixed(2)}" fill="${c.ink}" fill-opacity="${(.25 + t * .6).toFixed(2)}"/>`;
      }
      return `<defs><linearGradient id="atbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient>
        <radialGradient id="atgl" cx="0.5" cy="0.653" r="0.22"><stop offset="0" stop-color="${c.accent}" stop-opacity=".55"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></radialGradient></defs>
        <rect width="200" height="300" fill="url(#atbg)"/><rect width="200" height="300" fill="url(#atgl)"/>${d}
        <circle cx="${cx}" cy="${cy}" r="7" fill="${c.accent}"/>`;
    },
    // one small figure standing alone in a cone of light, its shadow cast on an empty stage
    spot: c => `<defs><linearGradient id="spbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient>
        <linearGradient id="spcn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.accent}" stop-opacity=".05"/><stop offset="1" stop-color="${c.accent}" stop-opacity=".38"/></linearGradient></defs>
        <rect width="200" height="300" fill="url(#spbg)"/>
        <path d="M92 86 H108 L150 252 H50 Z" fill="url(#spcn)"/>
        <ellipse cx="100" cy="252" rx="50" ry="7" fill="${c.accent}" fill-opacity=".3"/>
        <path d="M100 252 L136 262" stroke="${c.bg2}" stroke-opacity=".9" stroke-width="7" stroke-linecap="round"/>
        <circle cx="100" cy="214" r="6.5" fill="${c.ink}"/>
        <path d="M91 250 V232 a9 9 0 0 1 18 0 V250 Z" fill="${c.ink}"/>
        <path d="M0 252.5 H200" stroke="${c.ink}" stroke-opacity=".25" stroke-width=".8"/>`
  };
  // the real cover when one is given (cover.img: a path or { ko, en }), else the drawn one
  const coverImg = b => { const m = b.cover.img; return m ? (typeof m === 'string' ? m : (m[lang] || m.ko || m.en)) : ''; };
  function coverFace(b) {
    const src = coverImg(b);
    return src ? `<img class="bk-img" src="${esc(src)}" alt="" loading="lazy" decoding="async" data-fb="1">` : coverSVG(b);
  }
  function coverSVG(b) {
    const c = b.cover, t = L(b.title), a = L(b.author), ko = lang === 'ko';
    // the title set in two lines when long
    const words = t.split(' '); let lines = [t];
    if (ko && t.length > 9 && words.length > 1) { const h = Math.ceil(words.length / 2); lines = [words.slice(0, h).join(' '), words.slice(h).join(' ')]; }
    else if (!ko && words.length > 2) {   // english: wrap at ~16 characters a line
      lines = []; let ln = '';
      words.forEach(w => { if (ln && (ln + ' ' + w).length > 16) { lines.push(ln); ln = w; } else ln = ln ? ln + ' ' + w : w; });
      lines.push(ln);
    }
    const lh = ko ? 19 : 21, size = ko ? 15 : 17;
    const fam = ko ? '"Gothic A1", sans-serif' : '"Fraunces", "Cormorant Garamond", Georgia, serif';
    return `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(MOTIF[c.motif] || (() => `<rect width="200" height="300" fill="${c.bg}"/>`))(c)}
      ${lines.map((l, k) => `<text x="16" y="${34 + k * lh}" fill="${c.ink}" font-family='${fam}' font-size="${size}" font-weight="${ko ? 800 : 500}" letter-spacing="${ko ? -0.5 : 0}">${esc(l)}</text>`).join('')}
      <text x="16" y="${34 + (lines.length - 1) * lh + 18}" fill="${c.ink}" fill-opacity=".65" font-family='"IBM Plex Mono", monospace' font-size="7.5" letter-spacing=".8">${esc(a.toUpperCase())}</text>
      <text x="184" y="288" fill="${c.ink}" fill-opacity=".45" font-family='"IBM Plex Mono", monospace' font-size="6.5" text-anchor="end" letter-spacing="1">SC · BOOKS</text>
    </svg>`;
  }

  // ---------- build ----------
  function build() {
    box.innerHTML = `
      <div class="shelf-wrap rv">
        <div class="shelf" role="listbox" aria-label="${lang === 'ko' ? '책장' : 'Bookshelf'}"></div>
      </div>
      <div class="es-stick" aria-hidden="true"><div class="es-stick-bar"><span class="es-stick-t"></span></div></div>
      <article class="essay" aria-live="polite"></article>`;
    const shelf = box.querySelector('.shelf');
    box.style.setProperty('--n', BOOKS.length);
    shelf.addEventListener('scroll', edges, { passive: true });
    shelf.addEventListener('transitionend', e => { if (e.propertyName === 'width') edges(); });
    if (!edges.bound) { window.addEventListener('resize', edges); edges.bound = true; }
    BOOKS.forEach((b, i) => {
      const c = b.cover;
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'bk'; el.setAttribute('role', 'option'); el.dataset.i = i;
      el.style.setProperty('--bg', c.bg); el.style.setProperty('--ink', c.ink); el.style.setProperty('--ac', c.accent);
      el.style.setProperty('--k', i);
      // each book's real proportions, measured from a photo of the books side by side:
      // h = its height against the tallest, sw = spine thickness, ca = cover width / height
      if (c.h) el.style.setProperty('--bh', c.h);
      if (c.sw) el.style.setProperty('--sw', c.sw);
      if (c.ca) el.style.setProperty('--ca', c.ca);
      // the spine title shrinks to fit: a rough length of the title in ems
      const tt = L(b.title), em = lang === 'ko' ? [...tt].reduce((n, ch) => n + (ch === ' ' ? .35 : 1), 0) : tt.length * .68;
      el.style.setProperty('--sl', Math.max(1, em).toFixed(2));
      el.setAttribute('aria-label', L(b.title) + ' — ' + L(b.author));
      const spineImg = c.spine ? `<img class="bk-simg" src="${esc(c.spine)}" alt="" loading="lazy" decoding="async">` : '';
      el.innerHTML = `<span class="bk-3d"><span class="bk-spine${spineImg ? ' has-img' : ''}">${spineImg}<span class="bk-st">${esc(L(b.title))}</span><span class="bk-sa">${esc(L(b.author).split(" · ")[0])}</span><span class="bk-sm">SC</span></span>
        <span class="bk-cover">${coverFace(b)}<i class="bk-sheen"></i></span><span class="bk-pages"></span></span>`;
      // a click opens a book; a click on the open book closes it again
      // a missing image falls back to the drawn cover
      const si = el.querySelector('.bk-simg');   // a missing spine photo falls back to the typeset spine
      if (si) si.addEventListener('error', () => { si.parentNode.classList.remove('has-img'); si.remove(); }, { once: true });
      const im = el.querySelector('.bk-img');
      if (im) im.addEventListener('error', () => { im.outerHTML = coverSVG(b); }, { once: true });
      el.addEventListener('click', () => { location.hash = i === cur ? 'note/books/shelf' : 'note/books/' + b.id; });
      shelf.appendChild(el);
    });
    built = true;
  }
  // share a book: the phone's share sheet where there is one, otherwise copy its link
  let toast = null, toastT = 0;
  function say(msg) {
    if (!toast) { toast = document.createElement('div'); toast.className = 'note-toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite'); document.body.appendChild(toast); }
    toast.textContent = msg; toast.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 2200);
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
  function share(b) {
    const url = location.origin + location.pathname + '#note/books/' + b.id;
    const title = L(b.title) + ' — Steve Choo';
    if (navigator.share && matchMedia('(hover: none)').matches) { navigator.share({ title, text: title, url }).catch(() => {}); return; }
    copyText(url).then(() => say(lang === 'ko' ? '링크를 복사했어요' : 'Link copied'), () => say(lang === 'ko' ? '링크를 복사하지 못했어요' : 'Couldn\u2019t copy the link'));
  }
  function step(d) {
    if (!BOOKS.length) return;
    const i = cur < 0 ? (d > 0 ? 0 : BOOKS.length - 1) : (cur + d + BOOKS.length) % BOOKS.length;
    location.hash = 'note/books/' + BOOKS[i].id;
  }
  // when the shelf scrolls, glide the open book to the middle. its final place is worked out from the
  // sizes the books are heading to (each takes S × its scale; the open one is C wide), not where they are mid-animation
  function centre() {
    const shelf = box.querySelector('.shelf'), els = box.querySelectorAll('.bk');
    if (!shelf || cur < 0 || !els.length) return;
    // books differ in height, thickness and cover width, so each one's size is read from its own values
    const v = (el, n, d) => parseFloat(el.style.getPropertyValue(n)) || d;
    const S = el => el.offsetHeight * .14 * v(el, '--sw', 1) * v(el, '--sc', 1) + 2;
    const C = els[cur].offsetHeight * v(els[cur], '--ca', .66);
    let x = parseFloat(getComputedStyle(shelf).paddingLeft) || 0;
    els.forEach((el, k) => { if (k < cur) x += S(el); });
    const total = x + C + [...els].slice(cur + 1).reduce((n, el) => n + S(el), 0);
    if (total <= shelf.clientWidth + 1) return;
    shelf.scrollTo({ left: Math.max(0, x + C / 2 - shelf.clientWidth / 2), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  // fade an edge only while there are books hidden past it
  function bleed() {
    const v = view.getBoundingClientRect(), r = box.getBoundingClientRect();
    if (!r.width) return;
    const b = Math.max(0, Math.round(v.left + view.clientWidth - (parseFloat(getComputedStyle(view).paddingRight) || 0) - r.right)) + 'px';
    if (box.style.getPropertyValue('--bleed') !== b) box.style.setProperty('--bleed', b);
  }
  function edges() {
    bleed();
    const shelf = box.querySelector('.shelf'), wrap = box.querySelector('.shelf-wrap');
    if (!shelf || !wrap) return;
    const max = shelf.scrollWidth - shelf.clientWidth;
    wrap.classList.toggle('fade-l', max > 2 && shelf.scrollLeft > 2);
    wrap.classList.toggle('fade-r', max > 2 && shelf.scrollLeft < max - 2);
  }
  // once the essay's title scrolls up out of view, a slim bar holding just the title stays pinned to the top
  let io = null;
  function stickOff() { if (io) io.disconnect(); const bar = box.querySelector('.es-stick'); if (bar) bar.classList.remove('on'); }
  function watchTitle(art) {
    const t = art.querySelector('.es-title'), bar = box.querySelector('.es-stick');
    if (!t || !bar || !('IntersectionObserver' in window)) return;
    bar.querySelector('.es-stick-t').textContent = t.textContent;
    if (!bar.dataset.bound) {
      bar.dataset.bound = '1';
      bar.addEventListener('click', () => view.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));   // back to the top of the page
    }
    if (!io) io = new IntersectionObserver(([e]) => {
      const top = e.rootBounds ? e.rootBounds.top : 0;
      box.querySelector('.es-stick').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.bottom <= top + 1);
    }, { root: view, rootMargin: '-76px 0px 0px 0px', threshold: 0 });
    io.disconnect(); io.observe(t);
  }
  function select(i, animate) {
    cur = i < 0 || !BOOKS.length ? -1 : Math.min(BOOKS.length - 1, i);
    // the open book at full size; its neighbours step down in scale the further away they stand
    box.querySelectorAll('.bk').forEach((el, k) => {
      el.classList.toggle('open', k === cur); el.setAttribute('aria-selected', String(k === cur));
      el.style.setProperty('--sc', cur < 0 ? 1 : (.78 + .22 * Math.pow(.62, Math.abs(k - cur))).toFixed(3));
    });
    centre();
    const art = box.querySelector('.essay');
    if (cur < 0) {   // every book back on the shelf: no essay
      stickOff();
      art.classList.remove('in'); setTimeout(() => { if (cur < 0) art.innerHTML = ''; }, 500);
      return;
    }
    const b = BOOKS[cur];
    const e = b.essay[lang] || b.essay.en;
    art.classList.remove('in');
    const fill = () => {
      art.innerHTML = `<div class="es-top"><p class="es-kick">Books · ${String(cur + 1).padStart(2, '0')}</p>
        <button type="button" class="note-btn es-share" aria-label="${lang === 'ko' ? '공유' : 'Share'}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 10V2.2M5 5.1 8 2.2l3 2.9"/><path d="M4.6 7.2H3.8a1.3 1.3 0 0 0-1.3 1.3v4.4a1.3 1.3 0 0 0 1.3 1.3h8.4a1.3 1.3 0 0 0 1.3-1.3V8.5a1.3 1.3 0 0 0-1.3-1.3h-.8"/></svg><span>${lang === 'ko' ? '공유' : 'Share'}</span></button></div>
        <h3 class="es-title">${esc(L(b.title))}</h3>
        <p class="es-meta">${esc(L(b.author))} · ${b.year} · ${esc(L(b.tag))}</p>
        <p class="es-lead">${esc(e.lead)}</p>
        ${e.sections.map((s, k) => `<section class="es-sec"><h4><span>${String(k + 1).padStart(2, '0')}</span>${esc(s.h)}</h4>${s.p.map(p => `<p>${esc(p)}</p>`).join('')}</section>${k === 1 && e.pull ? `<blockquote class="es-pull">${esc(e.pull)}</blockquote>` : ''}`).join('')}`;
      art.querySelector('.es-share').addEventListener('click', () => share(b));
      watchTitle(art);
      void art.offsetWidth; art.classList.add('in');
    };
    if (animate) setTimeout(fill, 260); else fill();
  }

  // ---------- tabs ----------
  function want() {
    const [page, t, id] = location.hash.slice(1).split('/');
    if (page !== 'note') return null;
    if (t !== 'books') return { tab: 'note' };
    // no id: the first book open; 'shelf' (or an unknown id): every book closed
    return { tab: 'books', i: id ? BOOKS.findIndex(b => b.id === id) : 0 };
  }
  function apply(w, animate) {
    if (!w) return;
    const changed = w.tab !== tab;
    tab = w.tab;
    view.dataset.tab = tab;
    tabs.forEach(t => { const on = t.dataset.tab === tab; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); });
    if (list) list.hidden = tab !== 'note';
    box.hidden = tab !== 'books';
    if (tab === 'books') {
      if (!built) build();
      bleed();
      if (changed) {
        box.classList.remove('in', 'settled'); void box.offsetWidth;
        requestAnimationFrame(() => { box.classList.add('in'); setTimeout(() => box.classList.add('settled'), 1100); });
        box.querySelectorAll('.bk').forEach(el => el.classList.remove('open'));
        setTimeout(() => select(w.i, false), animate ? 520 : 0);
      } else select(w.i, true);
    }
    document.title = (tab === 'books' ? (lang === 'ko' ? '책' : 'Books') : (lang === 'ko' ? '노트' : 'Note')) + ' — Steve Choo';
  }
  // the Books tab opens on a closed shelf: every book spine-out until one is picked
  // the count chips on the two tabs (the tab labels are re-written on a language switch, so refill then)
  const counts = () => document.querySelectorAll('.nb-count').forEach(c => {
    const n = c.dataset.count === 'books' ? BOOKS.length : (window.SITE_NOTES || []).length;
    c.textContent = n;
    c.setAttribute('aria-label', c.dataset.count === 'books' ? (lang === 'ko' ? n + '권' : n + ' books') : (lang === 'ko' ? n + '개' : n + ' notes'));
  });
  counts();
  window.addEventListener('langchange', () => setTimeout(counts, 0));
  window.addEventListener('hashchange', () => apply(want(), true));
  window.addEventListener('pagechange', e => { if (e.detail === 'note') setTimeout(() => apply(want(), true), 0); });
  window.addEventListener('langchange', e => {
    lang = e.detail === 'ko' ? 'ko' : 'en';
    if (built) { build(); if (tab === 'books') { box.querySelectorAll('.bk').forEach(el => el.style.transition = 'none'); select(cur, false); requestAnimationFrame(() => box.querySelectorAll('.bk').forEach(el => el.style.transition = '')); } }
  });
  window.addEventListener('keydown', e => {
    if (tab !== 'books' || box.hidden || view.hidden) return;
    if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
  });
  if (!view.hidden) apply(want(), false);
})();
