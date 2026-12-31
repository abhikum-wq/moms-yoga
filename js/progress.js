/* progress.js: this week at a glance, the muscles she has used, and how sore spots come and go. */
(function () {
  'use strict';
  const Y = globalThis.Y, { Store, Planner: P, Stage, Guide: G, UI: U, Muscles: { NAMES } } = Y, { esc, el, $, icon } = U;
  const Pr = Y.Progress = {}, MAIN = ['quads', 'glutes', 'hamstrings', 'calves', 'abs', 'lowback', 'upperback', 'pecs', 'delts'];
  const ago = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], when = day => { const n = P.daysBetween(day, Store.day()); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : ago(n).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }); };
  // What the last seven days add up to
  Pr.week = (log, day) => {
    const w = log.filter(l => P.daysBetween(l.day, day) >= 0 && P.daysBetween(l.day, day) < 7), work = {}, stretch = {}, strong = new Set(), days = new Set();
    for (const l of w) { days.add(l.day); let s = 0; for (const id of l.ids) { for (const m of G[id].work) work[m] = (work[m] || 0) + 1; for (const m of G[id].stretch) stretch[m] = (stretch[m] || 0) + 1; if (G[id].kind === 'strength' || G[id].kind === 'balance') s++; } if (s >= 3) strong.add(l.day); }
    return { mins: w.reduce((t, l) => t + l.mins, 0), days: days.size, strong: strong.size, work, stretch, rest: MAIN.filter(m => !work[m]) };
  };
  Pr.render = main => {
    const { log, name } = Store.data, day = Store.day(), w = Pr.week(log, day), bars = [6, 5, 4, 3, 2, 1, 0].map(n => { const d = ago(n), k = Store.day(d); return [WD[d.getDay()], log.filter(l => l.day === k).reduce((t, l) => t + l.mins, 0), n === 0]; }), top = Math.max(30, ...bars.map(b => b[1]));
    const zones = {}; for (const l of log) { const n = P.daysBetween(l.day, day); if (n >= 0 && n < 14) for (const z in P.levels(l.sore)) (zones[z] = zones[z] || {})[n] = Math.max(zones[z][n] || 0, P.levels(l.sore)[z]); }
    const root = el(`<section class="prog"><div class="sky"><div class="head"><h1>${w.days ? 'Your last 7 days' : 'Your progress'}</h1><a class="round" href="#you" aria-label="About you and settings">${icon('you')}</a></div>
      <p class="lead${w.days ? ' legend' : ''}">${log.length ? (w.days ? '<span>Strengthened</span><span class="stretch">Stretched</span>' : 'Nothing in the last seven days yet. Ten minutes is a good way back in.') : 'After your first session, the muscles you used light up here.'}</p><div class="stage" role="img" aria-label="Muscles used this week, front and back"></div></div>
      <div class="page">
      ${log.length ? `<ul class="nums"><li><b>${w.mins}</b> minutes</li><li><b>${w.days}</b> active day${w.days === 1 ? '' : 's'}</li><li><b>${w.strong} of 2</b> strength days</li></ul>
        <div class="week" role="img" aria-label="Minutes each day: ${bars.map(b => `${b[0]} ${b[1]}`).join(', ')}">${bars.map(([d, m, now]) => `<div class="${now ? 'now' : ''}"><small>${m || ''}</small><i style="height:${m ? Math.max(6, m / top * 100) : 0}%"></i><span>${d}</span></div>`).join('')}</div>
        <p class="hint">${w.strong >= 2 ? 'Two strength days done, which is what the World Health Organization advises each week.' : `Two strength days a week is a good aim. ${w.strong === 1 ? 'One more to go.' : ''}`}</p>
        ${w.days && w.rest.length ? `<h2>Not strengthened yet</h2><p>${P.list(w.rest.map(m => NAMES[m][0].toLowerCase())).replace(/^./, c => c.toUpperCase())}. Your next session leans towards ${w.rest.length === 1 ? 'it' : 'these'}.</p>` : w.days ? '<h2>Every main muscle, done</h2><p>You’ve strengthened all the big ones this week.</p>' : ''}
        ${Object.keys(zones).length ? `<h2>Sore spots, last two weeks</h2><div class="dots">${Object.entries(zones).map(([z, n]) => `<div><span>${U.zoneName(z)}</span><span class="d" role="img" aria-label="Sore on ${Object.keys(n).length} day${Object.keys(n).length === 1 ? '' : 's'}">${[...Array(14).keys()].reverse().map(k => `<i class="${n[k] ? 's' + n[k] : ''}"></i>`).join('')}</span></div>`).join('')}<div class="ends"><span></span><span class="d"><small>Two weeks ago</small><small>Today</small></span></div></div>` : ''}
        <h2>Sessions</h2><ul class="log">${log.slice(-12).reverse().map(l => `<li><b>${when(l.day)}</b><span>${{ strength: 'Strength', flex: 'Flexibility', ease: 'Ease soreness', both: 'Strength and flexibility' }[l.goal] || 'Session'}, ${l.n || l.ids.length} moves${l.feel ? `, ${{ easy: 'too easy', right: 'just right', hard: 'too hard' }[l.feel]}` : ''}</span><em>${l.mins} min</em></li>`).join('')}</ul>`
      : `<h2>What you’ll see here</h2><ul class="ticks"><li>${icon('check')}<span>Minutes for each day of the week</span></li><li>${icon('check')}<span>Which muscles have had their turn, and which are due</span></li><li>${icon('check')}<span>How your sore spots change over two weeks</span></li></ul><a class="btn main big" href="#today">${icon('play')}Go to today’s session</a>`}
      ${!Store.saved ? '<p class="hint">This browser isn’t letting the app save, so progress is lost when the page closes.</p>' : Store.brief ? '<p class="hint">Shown inside another website like this, the app forgets your progress when Safari closes. Opened at its own web address, it remembers.</p>' : Store.tab ? '<p class="hint">Safari can forget your progress if you don’t open the app for a week. Put the app on your home screen and open it from there, and it remembers.</p>' : ''}</div></section>`);
    main.replaceChildren(root); Stage.mount($('.stage', root), { spin: false }); Stage.figure({ twin: true, muscles: { work: Object.keys(w.work), stretch: Object.keys(w.stretch) } });
  };
})();
