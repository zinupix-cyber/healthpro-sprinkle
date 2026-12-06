// visitor count: each browser counts once per (Korean) calendar day, kept by the free Abacus counter service.
// only the published github.io site adds to the count; previews just read it.
(() => {
  const box = document.getElementById('visits');
  if (!box || !window.fetch) return;
  const BASE = 'https://abacus.jasoncameron.dev', NS = 'zinupix-cyber.github.io';
  const live = /\.github\.io$/.test(location.hostname);
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const kTotal = 'healthpro-sprinkle-total';
  let last = null;
  try { last = localStorage.getItem('sc-visit-day'); } catch (e) {}
  const fresh = live && last !== day;
  const call = (op, key) => fetch(`${BASE}/${op}/${NS}/${key}`, { cache: 'no-store' })
    .then(r => r.status === 404 ? { value: 0 } : (r.ok ? r.json() : Promise.reject(r.status)))
    .then(j => Number(j.value) || 0);
  const tween = (el, to) => {
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e).toLocaleString('en-US');
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  call(fresh ? 'hit' : 'get', kTotal)
    .then(total => {
      if (fresh) { try { localStorage.setItem('sc-visit-day', day); } catch (e) {} }
      box.hidden = false;
      requestAnimationFrame(() => box.classList.add('on'));
      tween(document.getElementById('vTotal'), total);
    })
    .catch(() => { box.hidden = true; }); // if the counter service is unreachable, show nothing
})();
