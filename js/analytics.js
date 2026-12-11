/* visit analytics (GoatCounter: no cookies, no personal data, so no consent banner needed).
   The site moves between pages with #about, #note/... — each of those is counted as its own page view.
   Songs that get played are counted as events, once per song per visit.
   Only the live site is counted; previews and local copies are not. */
(() => {
  if (location.hostname !== 'zinupix-cyber.github.io') return;
  window.goatcounter = { no_onload: true };           // we count ourselves, so hash pages are counted too
  let last = '';
  const path = () => {
    const h = location.hash.replace(/^#\/?/, '');
    return '/healthpro-sprinkle/' + (h && h !== 'home' ? h : '');
  };
  const hit = () => {
    const gc = window.goatcounter;
    if (!gc || !gc.count) return;
    const p = path();
    if (p === last) return;
    last = p;
    gc.count({ path: p, title: document.title });
  };
  // song plays: queued until the counter script has arrived (the first song can start before it does)
  const played = new Set(), queue = [];
  const send = o => { const gc = window.goatcounter; if (gc && gc.count) gc.count(o); else queue.push(o); };
  const onSong = d => {
    const { id, title } = d || {};
    if (!id || played.has(id)) return;
    played.add(id);
    send({ path: 'song/' + id, title: 'Played: ' + title, event: true });
  };
  window.addEventListener('songplay', e => onSong(e.detail));
  if (window.__songPlaying) onSong(window.__songPlaying);   // a song that started before this script ran
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = 'https://stevechoo.goatcounter.com/count';
  s.onload = () => { hit(); queue.splice(0).forEach(send); };
  document.head.appendChild(s);
  window.addEventListener('hashchange', hit);
})();
