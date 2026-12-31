/* today.js: the first screen. She taps where it is sore and today's session changes to suit. */
(function () {
  'use strict';
  const Y = globalThis.Y, { Store, Planner: P, Stage, Guide: G, Moves, UI: U, Muscles: { ZONES } } = Y, { esc, el, $, $$, icon } = U;
  const T = Y.Today = {}; let plan = null, key = '', root = null, panel = null, zone = null;

  const GOALS = { both: ['Strength and flexibility', 'A bit of everything'], strength: ['Strength', 'The whole body'], flex: ['Flexibility', 'Stretch all over'], ease: ['Ease soreness', 'Slow and gentle'] };
  // Today's plan is kept, with any swaps she made, until something it depends on changes
  T.plan = () => { const c = Store.ctx(), k = JSON.stringify([c.goal, c.mins, c.sore, c.open, c.weights, c.care, c.floor, c.level, c.hide, c.day, c.shuffle, c.log.length]); if (k !== key || !plan) { key = k; plan = P.build(c); } return plan; };
  T.setPlan = p => { plan = p; };
  const NEED = { wall: 'a wall', cushion: 'a cushion', block: 'a yoga block or thick book' }, HELD = { strap: 'a strap or scarf', towel: 'a towel', dumbbells: 'two light dumbbells' };
  T.needs = p => { const s = new Set(); for (const it of p.items) { const m = Moves[it.id]; for (const k in m.props || {}) s.add(NEED[k]); if (m.held) s.add(HELD[m.held.type]); if (['kneel', 'floor'].includes(G[it.id].pos)) s.add('a mat'); } return P.list([...s]); };

  T.render = main => {
    const h = new Date().getHours(), d = Store.data, hello = (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening') + (d.name ? ', ' + d.name : '');
    root = el(`<section class="today">
      <div class="sky">
        <div class="head"><p class="hello">${esc(hello)}</p><a class="round" href="#you" aria-label="About you and settings">${icon('you')}</a></div><h1>Where are you sore?</h1>
        <div class="note"></div>
        <div class="stage body" aria-label="Body map"></div>
        <div class="tools"><button class="pill tellme" data-tell>${icon('mic')}Tell me</button><button class="pill" data-list>${icon('list')}List</button><button class="pill" data-turn>${icon('turn')}<span>See the back</span></button></div>
      </div>
      <div class="page">
        <div class="cards"></div><div class="start"><button class="btn main big" data-start></button></div>
        <fieldset class="goals"><legend>What would you like today?</legend>${Object.entries(GOALS).map(([k, [a, b]]) => `<label><input type="radio" name="goal" id="goal-${k}" value="${k}"><span><b>${a}</b><small>${b}</small></span></label>`).join('')}</fieldset>
        <p class="hint" id="hint"></p>
        <fieldset class="seg mins"><legend>How long?</legend>${[10, 20, 30].map(m => `<label><input type="radio" name="mins" id="mins-${m}" value="${m}"><span>${m} min</span></label>`).join('')}</fieldset>
        <label class="sw kit"><span><b>Use dumbbells</b><small>Adds curls, presses, rows and squats with weights</small></span><input type="checkbox" role="switch" id="weights"><i></i></label><p class="hint" id="kithint" hidden></p>
        <div class="plan" id="plan"></div>
      </div></section>`);
    main.replaceChildren(root);
    Stage.mount($('.stage', root), { tap: onTap, onTurn: label }); Stage.figure({ sore: d.sore }); if (!Stage.ready) $('.stage', root).innerHTML = `<p class="lead">The 3D figure can’t be shown on this browser. Use “Tell me” or “List” instead.</p>`;
    root.addEventListener('click', click); root.addEventListener('change', change); refresh();
    const s = $('.start', root); new IntersectionObserver(([e]) => s.classList.toggle('float', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(s);   // Start stays in reach while she reads the plan
    if (T.plan().stop) setTimeout(() => { const a = root && $('.alarm', root); if (a) a.scrollIntoView({ block: 'center' }); }, 60);
  };
  T.leave = () => { shut(); root = null; };

  function refresh(before) {
    if (!root) return; const d = Store.data, p = T.plan(), c = Store.ctx();
    $(`#goal-${c.goal}`, root).checked = true; $(`#mins-${d.mins}`, root).checked = true; $('#weights', root).checked = d.weights;
    const kh = $('#kithint', root); kh.hidden = !d.weights; kh.textContent = c.goal === 'both' || c.goal === 'strength' ? Y.KIT : 'Dumbbells join in when you pick Strength, or Strength and flexibility.';
    const why = P.suggest({ sore: d.sore, log: d.log, day: Store.day() }); $('#hint', root).textContent = why[0] === c.goal ? why[1] : ''; $('#hint', root).hidden = !(why[0] === c.goal && why[1]);
    const z = Object.keys(d.sore); $('.note', root).innerHTML = z.length ? `<div class="scroll" role="group" aria-label="Sore areas">${z.map(k => `<button class="chip s${d.sore[k]}" data-z="${k}"><b>${U.zoneName(k)}</b> ${U.LEVEL[d.sore[k]]}${d.open[k] ? ', opening up' : ''}</button>`).join('')}<button class="chip" data-clearall>Clear${z.length > 1 ? ' all' : ''}</button></div>` : '<p class="lead">Tap the spot, or press “Tell me” and say it. Nothing sore? Just press Start.</p>';
    $('.cards', root).innerHTML = p.stop === 'chest' ? ALARM : p.stop ? REST : cards(); $('.start', root).hidden = !!p.stop || T.unfinished(); $('[data-start]', root).innerHTML = p.stop ? '' : `${icon('play')}Start, ${Math.round(p.total / 60)} minutes`; $('#plan', root).innerHTML = p.stop ? '' : planHtml(p, c);
    if (before && !p.stop) { const now = p.items.map(i => i.id), n = now.filter(id => !before.includes(id)).length; U.toast(n ? `${n === 1 ? 'One move' : n + ' moves'} changed to suit` : 'Today’s moves already suit that'); }
  }
  T.refresh = refresh;

  // Things worth saying before the session: an unfinished one, old sore spots, or an area that keeps coming back
  T.unfinished = () => { const l = Store.data.live; return !!l && l.day === Store.day() && l.i > 0 && l.i < l.plan.items.length; };
  function cards() {
    const d = Store.data, day = Store.day(), out = [], live = d.live;
    if (T.unfinished()) out.push(`<div class="card"><h2>Carry on where you stopped?</h2><p>You had done ${live.i} of ${live.plan.items.length} moves.</p><div class="pair"><button class="btn" data-fresh>Start again</button><button class="btn main" data-resume>Carry on</button></div></div>`);
    if (Object.keys(d.sore).length && d.soreDay && d.soreDay !== day) { const ago = P.daysBetween(d.soreDay, day); out.push(`<div class="card"><h2>Still sore?</h2><p>${ago === 1 ? 'Yesterday' : 'Last time'} you marked ${P.list(Object.keys(P.levels(d.sore)).map(b => P.your(b, d.sore)))}.</p><div class="pair"><button class="btn" data-better>All better</button><button class="btn main" data-same>Still sore</button></div></div>`); }
    const keep = P.persistent(d.log, day); if (keep.length) out.push(`<div class="card warn"><h2>${icon('shield')}Worth a proper look</h2><p>You have marked ${P.list(keep.map(b => P.your(b, {})))} as sore in most sessions lately. Please show a doctor or physiotherapist.</p></div>`);
    return out.join('');
  }

  const PART = { warm: 'Warm up', main: 'Main moves', cool: 'Cool down' };
  const ALARM = `<div class="card alarm" role="alert"><h2>${icon('shield')}Please don’t exercise with chest pain</h2><p>If it feels tight or heavy, spreads to an arm, your neck, jaw, stomach or back, or comes with sweating, sickness, dizziness or breathlessness, <b>call your emergency number now</b> (112, 911 or 999).</p><p>If you are sure it is only a sore muscle from exercise, change it to “Quite sore” and the session will avoid it.</p></div>`;
  const REST = `<div class="card"><h2>A rest day fits best</h2><p>With what hurts today, no move here is gentle enough. Rest, and come back when it has settled.</p></div>`;
  function planHtml(p, c) {
    const n = p.items.length, m = Math.round(p.total / 60), short = m < p.mins * 0.8, pain = Object.keys(c.sore).filter(z => c.sore[z] === 3);
    let part = ''; const rows = p.items.map((it, i) => {
      const g = G[it.id], grp = it.part === 'close' ? 'cool' : it.part, head = grp !== part ? `<h3>${PART[part = grp]}</h3>` : '', kind = it.eases.length ? 'ease' : U.tone(g);
      return `${head}<div class="row"><a href="#move-${it.id}">${U.pic(it.id)}<span class="txt"><b>${g.name}</b><small>${U.dose(it)}</small><em class="${kind}">${esc(it.why)}</em></span></a>${it.part === 'close' ? '' : `<button class="round" data-swap="${i}" aria-label="Swap ${esc(g.name)} for another move">${icon('swap')}</button>`}</div>`;
    }).join('');
    return `<h2>${esc(p.title)}</h2><p class="need">${n} moves. You’ll need ${T.needs(p)}.</p>
      ${short ? `<p class="hint">With what you’re resting today, ${m} minutes is as much as fits safely.</p>` : ''}
      ${pain.length ? `<div class="card warn"><p>${icon('shield')}<span>${pain.map(z => P.ADVICE[P.base(z)][1]).filter((x, i, a) => a.indexOf(x) === i).join(' ')}</span></p></div>` : ''}
      ${rows}
      <button class="btn wide" data-shuffle>${icon('shuffle')}Show me different moves</button>
      ${p.left.length ? `<details class="left"><summary>Left out today: ${p.left.length === 1 ? 'one move' : p.left.length + ' moves'}</summary><ul>${p.left.map(l => `<li><a href="#move-${l.id}">${G[l.id].name}</a> asks ${['', 'something', 'quite a bit', 'a lot'][G[l.id].load[l.zone]]} of ${P.your(l.zone, c.sore)}</li>`).join('')}</ul></details>` : ''}`;
  }

  // ---------------------------------------------------------------- choices
  function change(e) {
    const t = e.target; if (t.name === 'goal') { Store.save({ goal: t.value, goalDay: Store.day() }); refresh(); } if (t.name === 'mins') { Store.save({ mins: +t.value }); refresh(); }
    if (t.id === 'weights') { const was = T.plan().items.map(i => i.id); Store.save({ weights: t.checked }); refresh(was); }
  }
  function click(e) {
    const b = e.target.closest('button'); if (!b) return; const q = b.dataset, d = Store.data;
    if ('turn' in q) { Stage.turn(Stage.facing() === 'front' ? 180 : 0); label(); }
    else if ('list' in q) list();
    else if ('tell' in q) { shut(); Y.Tell.open(() => { if (!root) return; paint(); refresh(); }, p => { if (p) begin(p); else { refresh(); start(); } }); }
    else if (q.z) open(q.z);
    else if ('clearall' in q) { Store.save({ sore: {}, soreDay: '' }); paint(); refresh(); }
    else if ('better' in q) { Store.save({ sore: {}, soreDay: '' }); paint(); refresh(); U.toast('Lovely. Back to a full session.'); }
    else if ('same' in q) { Store.save({ soreDay: Store.day() }); refresh(); }
    else if ('start' in q) start();
    else if ('resume' in q) { const l = d.live; P.adjust(l.plan, l.i, Store.ctx({ goal: l.plan.goal })); Y.Player.start(l.plan, { at: l.i, log: l.done }); }   // whatever she has marked since then counts too
    else if ('fresh' in q) { Store.save({ live: null }); refresh(); }
    else if ('shuffle' in q) { const day = Store.day(); Store.save({ shuffle: (d.shuffleDay === day ? d.shuffle : 0) + 1, shuffleDay: day }); refresh(); U.toast('Here’s a different mix'); }
    else if (q.swap) swap(+q.swap);
  }
  const start = () => { if (!Store.data.setup) return Y.You.first(() => { const q = T.plan(); if (!q.stop) Y.Player.start(q); }); const p = T.plan(); if (!p.stop) Y.Player.start(p); };
  // the short session from “Tell me”; her answers to the first questions may still change it
  const begin = p => { const go = () => { P.adjust(p, 0, Store.ctx({ goal: p.goal })); if (p.items.length) Y.Player.start(p); }; if (!Store.data.setup) Y.You.first(go); else go(); };

  function swap(i) {
    const c = Store.ctx(), p = T.plan(), it = p.items[i], ids = P.options(p, i, c, 5);
    const d = U.sheet(`<h2>Instead of ${esc(P.lower(G[it.id].name))}</h2>${ids.length ? '' : '<p>Nothing else suits today’s sore spots for this one.</p>'}<div class="opts">${ids.map(id => `<button class="row" data-id="${id}">${U.pic(id)}<span class="txt"><b>${G[id].name}</b><small>${Y.where(id)}</small><em class="${U.tone(G[id])}">${P.why(P.item(id, c, it.part), c)}</em></span></button>`).join('')}</div>
      <div class="pair"><button class="btn" data-drop>${icon('trash')}Take it out</button><button class="btn" data-hide>Never show it</button></div>`, { label: 'Swap this move' });
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.id) { P.swap(p, i, b.dataset.id, c); d.shut(); refresh(); U.toast(`${G[b.dataset.id].name} is in`); }
      else if ('drop' in b.dataset) { P.remove(p, i, c); d.shut(); refresh(); }
      else if ('hide' in b.dataset) { const id = it.id; if (ids[0]) P.swap(p, i, ids[0], c); else P.remove(p, i, c); const keep = plan; Store.save({ hide: [...new Set([...Store.data.hide, id])] }); T.plan(); plan = keep; d.shut(); refresh(); U.toast('You can bring it back in your settings'); } });
  }

  // ---------------------------------------------------------------- marking a sore area
  const label = () => { const s = root && $('[data-turn] span', root); if (s) s.textContent = Stage.facing() === 'front' ? 'See the back' : 'See the front'; };
  const paint = extra => { if (Stage.scene() && Stage.soreMode) { Stage.setMask(Y.Muscles.paintSore({ ...Store.data.sore, ...extra })); Stage.redraw(); } };
  function onTap(v) { const z = v === null ? null : Y.Muscles.data().zones.id[v]; if (z) open(z); else shut(); }
  const both = (b, s) => s === 'B' ? [b + 'L', b + 'R'] : [b + s];

  function open(z) {
    const b = P.base(z), sided = ZONES[b][1]; let s = sided ? z.slice(-1) : ''; if (sided && Store.data.sore[b + 'L'] && Store.data.sore[b + 'R'] === Store.data.sore[b + 'L']) s = 'B'; zone = { b, s }; show();
    const v = ZONES[b][2]; if (Stage.facing() !== v && !visible(z)) { Stage.turn(v === 'front' ? 0 : 180); label(); }
  }
  const visible = z => ['neck', 'shoulder', 'arm', 'wrist', 'hip', 'calf', 'foot', 'knee'].includes(P.base(z));
  const keys = () => ZONES[zone.b][1] ? both(zone.b, zone.s) : [zone.b];
  function show() {
    const d = Store.data, ks = keys(), lv = d.sore[ks[0]] || 0, sided = ZONES[zone.b][1], name = P.your(zone.b, Object.fromEntries(ks.map(k => [k, 1]))), adv = P.ADVICE[zone.b], plural = zone.s === 'B', op = !!d.open[ks[0]];
    const h = `${lv ? '<button class="x btn main" data-x>Done</button>' : `<button class="x round" data-x aria-label="Close">${icon('close')}</button>`}<h2>How ${plural ? 'are' : 'is'} ${name}?</h2>
      ${sided ? `<div class="seg" role="group" aria-label="Which side">${[['L', 'Left'], ['R', 'Right'], ['B', 'Both']].map(([k, t]) => `<button data-s="${k}" aria-pressed="${zone.s === k}"><span>${t}</span></button>`).join('')}</div>` : ''}
      <div class="levels">${['Not sore', 'A little sore', 'Quite sore', 'Painful'].map((t, i) => `<button class="s${i}" data-l="${i}" aria-pressed="${!!i && lv === i}"><i></i>${t}</button>`).join('')}</div>
      ${lv && lv < 3 && P.canOpen(zone.b) ? `<div class="seg want" role="group" aria-label="What would help"><button data-o="0" aria-pressed="${!op}"><span>Go easy on it</span></button><button data-o="1" aria-pressed="${op}"><span>Open it up</span></button></div>` : ''}
      ${lv ? `<p class="adv">${lv === 3 ? 'We’ll rest it completely today.' : op ? 'We’ll add stretches that open it up and hold them longer. Stop if it turns sharp.' : lv === 1 ? 'We’ll go easy on it today and loosen it gently.' : adv[0]}</p>${lv === 3 ? `<p class="adv red">${icon('shield')}<span>${adv[1]}</span></p>` : ''}` : ''}`;
    if (!panel) { panel = el('<div class="ask" role="dialog" aria-label="How sore is it?"></div>'); document.body.append(panel); panel.addEventListener('click', ask); }
    panel.innerHTML = h; paint(lv ? {} : Object.fromEntries(ks.map(k => [k, 1]))); reveal(ks[0]);
  }
  // Keep the sore spot in sight above the panel
  let moved = 0;
  function reveal(z) { const y = Stage.where && Stage.where(v => Y.Muscles.data().zones.id[v] === z), top = panel.getBoundingClientRect().top; if (y === null || y === undefined || innerWidth >= 860) return; const d = y + 46 - top; if (d > 0) { moved += d; scrollBy({ top: d, behavior: 'smooth' }); } }
  function ask(e) {
    const b = e.target.closest('button'); if (!b) return; const q = b.dataset; if ('x' in q) return shut(); if (q.s) { const was = Store.data.sore, lv = was[keys()[0]]; if (lv) { const o = { ...was }; for (const k of keys()) delete o[k]; zone.s = q.s; for (const k of keys()) o[k] = lv; const open = { ...Store.data.open }; for (const k of both(zone.b, 'B')) if (open[k]) { delete open[k]; for (const j of keys()) open[j] = true; } Store.data.open = open; set(o); } else { zone.s = q.s; show(); } return; }
    if (q.o) { const open = { ...Store.data.open }; for (const k of keys()) if (q.o === '1') open[k] = true; else delete open[k]; const before = T.plan().items.map(i => i.id); Store.save({ open, soreDay: Store.day() }); show(); refresh(before); return; }
    if (q.l === '0') { const o = { ...Store.data.sore }; for (const k of keys()) delete o[k]; set(o); shut(); return; }
    if (q.l) { const o = { ...Store.data.sore }; for (const k of both(zone.b, 'B')) if (ZONES[zone.b][1] && zone.s === 'B') o[k] = +q.l; for (const k of keys()) o[k] = +q.l; set(o); }
  }
  function set(sore) { const before = T.plan().items.map(i => i.id); Store.save({ sore, soreDay: Store.day() }); if (zone) show(); paint(); refresh(before); }
  function shut() { if (panel) { panel.remove(); panel = null; zone = null; paint(); if (moved && scrollY <= moved + 4) scrollTo({ top: 0, behavior: 'smooth' }); moved = 0; } }

  function list() {
    const s = Store.data.sore, one = z => `<button class="chip${s[z] ? ' s' + s[z] : ''}" data-z="${z}">${U.zoneName(z)}</button>`;
    const GROUPS = [['Neck and back', ['neck', 'upperback', 'lowback']], ['Front', ['chest', 'belly']], ['Shoulders and arms', ['shoulder', 'arm', 'wrist']], ['Hips and thighs', ['hip', 'buttock', 'groin', 'thighF', 'thighB']], ['Knees and below', ['knee', 'calf', 'foot']]];
    const d = U.sheet(`<h2>Where is it sore?</h2>${GROUPS.map(([t, zs]) => `<h3>${t}</h3><div class="grid2">${zs.map(z => ZONES[z][1] ? one(z + 'L') + one(z + 'R') : one(z)).join('')}</div>`).join('')}`, { label: 'Pick a sore area' });
    d.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (b) { d.shut(); open(b.dataset.z); } });
  }
})();
