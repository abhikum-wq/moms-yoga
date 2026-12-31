/* ui.js: small helpers shared by every screen: icons, sheets, messages and the words for doses. */
(function () {
  'use strict';
  const Y = globalThis.Y, U = Y.UI = {};
  U.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  U.$ = (q, r = document) => r.querySelector(q); U.$$ = (q, r = document) => [...r.querySelectorAll(q)];

  const ICON = {
    today: '<circle cx="12" cy="13" r="4.4"/><path d="M12 3v2.600M4.900 6l1.800 1.800M19.100 6l-1.800 1.800M2.500 13.500h2.600M18.900 13.500h2.600M3 20.500h18"/>',
    moves: '<circle cx="12" cy="4.700" r="2.200"/><path d="M4 8.600l8 2.200 8-2.200M12 10.800v4.400l-4.200 5.800M12 15.200l4.200 5.800"/>',
    progress: '<path d="M4 20.500h16M6.500 17v-4M12 17V5.500M17.500 17V9"/>',
    you: '<circle cx="12" cy="8" r="3.900"/><path d="M4.600 20.300c.9-3.900 3.800-6 7.400-6s6.500 2.100 7.400 6"/>',
    back: '<path d="M14.500 5l-7 7 7 7"/>', more: '<path d="M9.500 5l7 7-7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M4.500 12.800l4.800 4.700L19.500 7"/>',
    play: '<path d="M8 5.200v13.600a.8.8 0 001.200.700l10.900-6.800a.8.8 0 000-1.400L9.200 4.500A.8.8 0 008 5.200z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8.600 5.500v13M15.400 5.500v13" stroke-width="3.600"/>',
    next: '<path d="M6 6v12l9-6zM18 6v12" fill="currentColor"/>', prev: '<path d="M18 6v12l-9-6zM6 6v12" fill="currentColor"/>',
    sound: '<path d="M4 9.700v4.600h3.300l4.700 4V5.700l-4.700 4z"/><path d="M15.500 9.200a4 4 0 010 5.600M18.200 6.500a7.800 7.800 0 010 11"/>', mute: '<path d="M4 9.700v4.600h3.300l4.700 4V5.700l-4.700 4zM16 9.700l4.600 4.600M20.600 9.700L16 14.300"/>',
    swap: '<path d="M7.500 4L4 7.500 7.500 11M4 7.500h13.500M16.500 13l3.500 3.500-3.500 3.500M20 16.500H6.500"/>', shuffle: '<path d="M3.500 7h3.200c5 0 5.600 10 10.600 10h3M17.500 4l3 3-3 3M3.500 17h3.200c1.600 0 2.700-1 3.500-2.500M13.800 9.500C14.600 8 15.700 7 17.300 7h3M17.500 14l3 3-3 3"/>',
    turn: '<path d="M4.500 9.500C4.500 7 7.900 5 12 5s7.500 2 7.500 4.500S16.100 14 12 14c-.7 0-1.300 0-2-.1"/><path d="M12.500 10.500L9.500 14l3.400 3"/>', list: '<path d="M9 6.500h11M9 12h11M9 17.500h11"/><path d="M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01" stroke-width="3"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/>',
    hurt: '<path d="M13.300 3L5.500 13.200h5.200L9.700 21l8.800-11h-5.700z"/>', search: '<circle cx="11" cy="11" r="6.300"/><path d="M15.800 15.800L20.500 20.500"/>', plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.300V12l3.300 2"/>', shield: '<path d="M12 3l7.500 2.800v5.700c0 4.700-3.200 8-7.500 9.500-4.300-1.500-7.500-4.800-7.500-9.500V5.800z"/><path d="M8.700 12l2.400 2.400 4.300-4.500"/>', heart: '<path d="M12 20s-7.800-4.500-7.800-10.300A4.300 4.300 0 0112 7.300a4.300 4.300 0 017.800 2.400C19.800 15.500 12 20 12 20z"/>', bulb: '<path d="M9.500 17.500h5M10.300 20.500h3.400M8.800 14.700A6 6 0 1115.200 14.700c-.5.500-.7 1-.7 1.700h-5c0-.7-.2-1.200-.7-1.700z"/>'
  };
  U.icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

  // ---- pictures of the moves, one sheet of small drawings made from the same figure
  const ORDER = Y.PICS || []; U.pic = id => { const i = ORDER.indexOf(id); return `<span class="pic" aria-hidden="true"${i < 0 ? '' : ` style="--x:${i % 8};--y:${Math.floor(i / 8)}"`}></span>`; };

  // ---- a sheet that slides up from the bottom (a native dialog, so focus and Escape just work)
  U.sheet = (html, o = {}) => {
    const d = U.el(`<dialog class="sheet ${o.cls || ''}" aria-label="${U.esc(o.label || 'Options')}"><div class="in" tabindex="-1" autofocus>${o.fixed ? '' : `<button class="x round" data-close aria-label="Close">${U.icon('close')}</button>`}${html}</div><i class="edge" aria-hidden="true"></i></dialog>`);
    document.body.append(d); const done = v => { if (d.open) d.close(); d.remove(); if (o.onclose) o.onclose(v); };
    d.addEventListener('click', e => { if ((e.target === d && !o.fixed) || e.target.closest('[data-close]')) done(); }); d.addEventListener('cancel', e => { e.preventDefault(); if (!o.fixed) done(); });
    d.shut = done; if (d.showModal) d.showModal(); else d.setAttribute('open', ''); U.$('.in', d).focus({ preventScroll: true }); U.$('.in', d).scrollTop = 0; return d;
  };
  let timer = 0;
  U.toast = t => { const n = U.$('#toast'), said = U.$('#said') || {}; n.textContent = said.textContent = t; n.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => { n.classList.remove('on'); said.textContent = ''; }, 4200); };   // shown in one place, read aloud by VoiceOver from the other

  // ---- words
  const P = Y.Planner, G = Y.Guide;
  U.dose = it => { const each = it.sides ? ' each side' : '', one = it.reps ? `${it.reps} times` : U.secs(it.hold); return it.sets > 1 ? `${it.sets} rounds of ${it.reps ? it.reps : one}${each}` : one + each; };
  U.secs = s => s < 60 ? `${s} seconds` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} minute${s === 60 ? '' : 's'}`;
  U.usual = id => { const g = G[id], v = (g.reps || g.hold); return (g.reps ? `${v[0]} to ${v[2]} times` : `${v[0]} to ${v[2]} seconds`) + (Y.Moves[id].sides ? ' each side' : ''); };
  U.zoneName = z => { const b = P.base(z), n = P.your(b, { [z]: 1 }).replace(/^your /, '').replace(/^the /, '').replace('of your', 'of'); return n[0].toUpperCase() + n.slice(1); };
  U.LEVEL = ['', 'a little sore', 'quite sore', 'painful'];
  U.tone = g => g.kind === 'strength' || g.kind === 'balance' ? 'work' : g.kind === 'stretch' ? 'stretch' : 'move';
  // The muscle key under the figure: names in place of a colour code to learn
  U.key = (g, max = 9) => [['work', 'Strengthens'], ['assist', 'Also working'], ['stretch', 'Stretches']].filter(([k]) => g[k].length).map(([k, w]) => `<li class="${k}"><b>${w}</b> ${g[k].slice(0, max).map(m => `<button class="mus" data-m="${m}">${Y.Muscles.NAMES[m][0]}</button>`).join(' ')}</li>`).join('');
})();
