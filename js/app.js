/* app.js: starts the app and moves between screens (#today, #moves, #move-bridge, #progress, #you). */
(function () {
  'use strict';
  const Y = globalThis.Y, { Store, Stage, UI: U } = Y, A = Y.App = { came: false }, main = document.getElementById('main'), tabs = document.querySelector('.tabs'); let now = null, name = '';
  const SCREENS = { today: Y.Today, moves: Y.Library, progress: Y.Progress, you: Y.You };
  tabs.innerHTML = [['today', 'Today'], ['moves', 'Moves'], ['progress', 'Progress']].map(([k, t]) => `<a href="#${k}">${U.icon(k)}<span>${t}</span></a>`).join('');

  A.show = to => {
    if (to && location.hash !== '#' + to) { location.hash = to; return; } let k = location.hash.slice(1), id = ''; if (k.startsWith('move-') && Y.Guide[k.slice(5)]) { id = k.slice(5); k = 'move'; } else if (!SCREENS[k]) k = 'today';
    const next = k === 'move' ? Y.MovePage : SCREENS[k]; if (now && now.leave) now.leave(); now = next; const first = !name; name = k + id; document.body.dataset.screen = k;
    for (const a of tabs.children) a.toggleAttribute('aria-current', a.hash === '#' + (k === 'move' ? 'moves' : k)); for (const a of tabs.children) if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page');
    next.render(main, id); if (k !== 'moves') scrollTo(0, 0); if (!first) main.focus({ preventScroll: true });
  };
  addEventListener('hashchange', () => { if (Y.Player.active()) return; A.came = true; A.show(); });

  // text size: the phone's own setting first, then her choice on top of it
  let base = 0; A.size = () => { const r = document.documentElement; r.style.fontSize = ''; base = parseFloat(getComputedStyle(r).fontSize); if (Store.data.size !== 1) r.style.fontSize = (base * Store.data.size).toFixed(1) + 'px'; };
  // light or dark, whichever way it is set
  const dark = matchMedia('(prefers-color-scheme: dark)'), theme = () => { const t = document.documentElement.dataset.theme || (dark.matches ? 'dark' : 'light'); Stage.setTheme(t); Stage.redraw(); };
  dark.addEventListener('change', theme); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const start = d => {
    Store.load(); if (!localOK() && d && d.store) Store.data = Store.clean(d.store); A.size(); theme();
    let went = false; const go = () => { if (went) return; went = true; Stage.init(); theme(); A.show(); }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 400);   // paint the first words, then build the figure
  };
  const localOK = () => { try { return !!localStorage.getItem('moms-yoga.v1'); } catch (e) { return false; } };
  const hot = globalThis.claude && globalThis.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ store: Store.data })); let begun = false; const begin = d => { if (!begun) { begun = true; start(d); } };
  if (hot && hot.ready) { hot.ready(begin); setTimeout(() => begin({}), 2500); } else begin((hot && hot.data) || {});
  // opened from the home screen: ask the phone to keep what is saved
  try { if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) navigator.storage.persist().catch(() => { }); } catch (e) { /* not available here */ }
  // works offline once it is hosted on a site of its own
  try { if (self === top && navigator.serviceWorker && !globalThis.claude) navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { /* not available here */ }
})();
