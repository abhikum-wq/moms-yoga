/* store.js: what the app remembers. It stays in this browser on this phone and is never sent anywhere. */
(function () {
  'use strict';
  const Y = globalThis.Y, KEY = 'moms-yoga.v1';
  const fresh = () => ({ v: 1, name: '', setup: false, care: [], floor: true, level: 0, goal: '', mins: 20, voice: true, voiceName: '', chime: true, weights: false, open: {}, look: 2, size: 1, sore: {}, soreDay: '', shuffle: 0, shuffleDay: '', hide: [], log: [] });
  const pad = n => String(n).padStart(2, '0');
  const St = Y.Store = { saved: true };
  // Shown inside another website, iPhones and Safari drop what a page saved as soon as the browser closes. The app says so there.
  const nav = globalThis.navigator, ua = (nav && nav.userAgent) || ''; St.brief = !!globalThis.document && globalThis.self !== globalThis.top && (/iPhone|iPad|iPod/.test(ua) || (/Safari/.test(ua) && !/Chrom|Android/.test(ua)));
  // In an ordinary Safari tab, an iPhone may clear what is saved after a week without use. Opened from the home screen it is kept, separately from Safari.
  St.tab = !!globalThis.document && globalThis.self === globalThis.top && nav.standalone === false;
  St.day = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;   // the local date
  // read what was saved, and quietly repair anything missing or odd
  St.clean = o => {
    const f = fresh(), d = { ...f, ...(o && typeof o === 'object' ? o : {}) }, ids = Y.Guide || {};
    for (const k of ['care', 'hide', 'log']) if (!Array.isArray(d[k])) d[k] = []; if (!d.sore || typeof d.sore !== 'object') d.sore = {};
    d.care = d.care.filter(k => Y.CARE[k]); d.hide = d.hide.filter(id => ids[id]); d.name = String(d.name || '').slice(0, 30); d.level = Math.min(2, Math.max(0, +d.level || 0));
    if (![10, 20, 30].includes(d.mins)) d.mins = 20; if (!['', 'both', 'strength', 'flex', 'ease'].includes(d.goal)) d.goal = ''; if (![1, 1.15, 1.3].includes(d.size)) d.size = 1;
    if (!d.open || typeof d.open !== 'object') d.open = {};
    for (const z in d.sore) if (!Y.Muscles.ZONES[Y.Planner.base(z)] || !(d.sore[z] >= 1 && d.sore[z] <= 3)) delete d.sore[z];
    for (const z in d.open) if (!d.sore[z] || d.sore[z] > 2) delete d.open[z];
    // The easiest moves have gone and she found the start too easy, so an existing app moves up one step, once
    if (o && o.setup && !o.look) d.level = Math.max(d.level, 1); d.look = 2; delete d.wait;
    if (d.live && !(d.live.plan && Array.isArray(d.live.plan.items) && d.live.plan.items.every(i => i && ids[i.id]))) d.live = null;   // an unfinished session with a move that no longer exists
    d.log = d.log.filter(l => l && /^\d{4}-\d\d-\d\d$/.test(l.day) && Array.isArray(l.ids)).map(l => ({ ...l, n: +l.n || l.ids.length, ids: l.ids.filter(id => ids[id]), sore: l.sore || {}, mins: +l.mins || 0 })).slice(-400); return d;
  };
  St.load = () => { let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) { St.saved = false; } St.data = St.clean(o); return St.data; };
  St.save = patch => { Object.assign(St.data, patch); if (patch.sore) for (const z in St.data.open) if (!patch.sore[z] || patch.sore[z] > 2) delete St.data.open[z]; try { localStorage.setItem(KEY, JSON.stringify(St.data)); } catch (e) { St.saved = false; } };
  St.reset = () => { St.data = fresh(); try { localStorage.removeItem(KEY); } catch (e) { } };
  // everything the planner needs for today
  St.ctx = (more = {}) => { const d = St.data, day = St.day(); return { goal: St.goal(), mins: d.mins, sore: d.sore, open: d.open, weights: d.weights, care: d.care, floor: d.floor, level: d.level, hide: d.hide, log: d.log, day, shuffle: d.shuffleDay === day ? d.shuffle : 0, ...more }; };
  St.goal = () => { const d = St.data; return d.goalDay === St.day() && d.goal ? d.goal : Y.Planner.suggest({ sore: d.sore, log: d.log, day: St.day() })[0]; };
})();
