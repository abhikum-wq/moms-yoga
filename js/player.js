/* player.js: leads her through a session: watch, get set, do it, change sides, rest, next. */
(function () {
  'use strict';
  const Y = globalThis.Y, { Store, Planner: P, Stage, Guide: G, Moves, Sound, Motion, UI: U, Muscles: { NAMES, ZONES } } = Y, { esc, el, $, $$, icon } = U;
  const PL = Y.Player = {}, SEC = P.SEC; let r = null, box = null, raf = 0, last = 0;
  PL.active = () => !!r;

  PL.start = (plan, o = {}) => {
    if (!plan.items.length) return; Sound.unlock(); Sound.onfail = () => { if (r) U.toast('Your phone isn’t speaking. Turn the volume up and switch silent mode off.'); };
    r = { plan, i: Math.min(o.at || 0, plan.items.length - 1), set: 1, n: 0, order: ['L'], phase: '', left: 0, total: 1, rep: 0, paused: false, active: 0, done: (o.log || []).slice(), practice: !!plan.practice, ctx: Store.ctx(plan.goal ? { goal: plan.goal } : { goal: 'both' }) };
    box = $('#player'); box.hidden = false; document.body.classList.add('playing'); scrollTo(0, 0);
    box.replaceChildren(el(`<section class="player" aria-label="Session">
      <div class="stage" role="img" aria-label="Moving figure"></div>
      <div class="head"><button class="round" data-quit aria-label="End the session">${icon('close')}</button><div class="bar" aria-hidden="true"></div><button class="round" data-voice></button></div>
      <p class="badge" hidden></p><div class="poster" role="img"></div>
      <div class="panel"><div class="top"><div class="who"><p class="phase"></p><h1></h1></div><div class="ring" role="img"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="35"/><circle class="arc" cx="40" cy="40" r="35" pathLength="100"/></svg><b></b><small></small><span class="tick">${icon('check')}</span></div></div>
        <p class="cue"></p><ul class="key"></ul>
        <div class="pair"><button class="btn" data-hurt>${icon('hurt')}This hurts</button><button class="btn" data-ready></button></div>
        <div class="ctl"><button class="round" data-prev aria-label="Back">${icon('prev')}</button><button class="round big" data-pause></button><button class="round" data-next aria-label="Next move">${icon('next')}</button></div></div></section>`));
    box.firstChild.addEventListener('click', click); Stage.mount($('.stage', box), {}); voice(); addEventListener('keydown', keys); document.addEventListener('visibilitychange', back);
    Sound.awake(true).then(ok => { if (!ok && r && !Store.data.toldAwake) { Store.save({ toldAwake: true }); U.toast('If the screen goes dark, set Auto-Lock to a longer time in your phone’s settings.'); } });
    enter(o.at ? 'back' : 'first'); last = performance.now(); if (!raf) raf = requestAnimationFrame(tick);
  };
  // Small phone or large text: drop the extras so that every button stays on the screen
  const fit = () => { const p = box && box.firstElementChild; if (!r || r.end || !p) return; const q = $('.panel', p); p.classList.remove('tight'); if (p.scrollHeight > box.clientHeight + 1 || q.scrollHeight > q.clientHeight + 1) p.classList.add('tight'); };
  addEventListener('resize', () => fit());
  const item = () => r.plan.items[r.i], g = () => G[item().id], sided = () => !!item().sides, side = () => r.order[r.n], say = t => Y.sideText(t, side());
  const setText = (q, t) => { const n = $(q, box); if (n && n.textContent !== t) n.textContent = t; };

  // ---------------------------------------------------------------- the phases of one move
  function enter(how) { // watch: the figure shows the steps while they are read out
    const it = item(), q = g(), prev = r.plan.items[r.i - 1], moved = how !== 'first' && prev && P.moved(prev.id, it.id); r.set = 1; r.n = 0; r.rep = 0;
    // begin on the comfortable side when only one side is sore
    r.sides = P.sides(it.id, r.ctx.sore); r.order = sided() ? r.sides.order : ['L'];
    r.moved = moved; phase('watch'); poster(); Stage.show(it.id, { side: side() }); const list = Motion.walk(it.id, it.known); r.total = r.left = list.reduce((t, x) => t + x.move + x.hold, 0) + 0.5 + setSec();
    setText('h1', q.name); $('.key', box).innerHTML = legend(q); setText('.cue', say(q.steps[0][0])); bar(); fit(); const hello = how === 'first' ? 'Let’s begin. ' : how === 'back' ? '' : 'Next: ';
    const lead = `${hello}${q.name}.${grab(prev, it)}${moved ? { stand: ' Stand up when you’re ready.', kneel: ' Come down to the mat. Take your time.', floor: ' Come down onto the mat. Take your time.' }[q.pos] : ''}`; Sound.say(lead);
    Stage.run(list, { on: (t, x) => { if (!r || r.phase !== 'watch') return; if (t === 'end') return getSet(); if (x && x.step !== undefined && x.step !== r.step) { r.step = x.step; const line = say(q.steps[x.step][0]); setText('.cue', line); Sound.say(line, { add: true }); } } });
    save();
  }
  // the little picture on the wall: which muscles this move uses, seen from the front and the back
  function poster() { const p = $('.poster', box), q = g(), c = Stage.poster(q, side() === 'R'), n = a => P.list(a.map(m => NAMES[m][0].toLowerCase())); p.hidden = !c; p.classList.toggle('front', !!(Moves[item().id].props || {}).wall); if (c) { p.replaceChildren(c); p.setAttribute('aria-label', [q.work.length && `Strengthens ${n(q.work)}`, q.stretch.length && `Stretches ${n(q.stretch)}`].filter(Boolean).join('. ') || 'Rest'); } }
  function phase(p) { r.phase = p; r.step = -1; box.firstChild.dataset.phase = p; ui(); }
  // dumbbells: when to pick them up and when to put them down
  const kit = x => !!x && !!G[x.id].kit, swapKit = () => kit(item()) !== kit(r.plan.items[r.i - 1]);
  const grab = (a, b) => kit(b) && !kit(a) ? ' Pick up your dumbbells.' : kit(a) && !kit(b) ? ' Put your dumbbells down.' : '';
  const setSec = () => SEC.set + (r.moved ? SEC.shift : 0) + (swapKit() ? SEC.grab : 0);
  function getSet() { // a moment to get into position; it then starts by itself
    phase('set'); r.left = setSec(); r.total = Math.max(r.total, r.left); Stage.goto(0); const it = item(), t = it.reps ? `Your turn. ${it.reps} times${sided() ? `, ${word()} side first` : ''}.` : `Your turn. Get into place${sided() ? `, ${word()} side first` : ''}.`;
    setText('.cue', it.eased ? `${t} A little less than usual, for ${P.your(it.eased, r.ctx.sore)}.` : t); Sound.say(t, { add: true });
  }
  const word = () => side() === 'R' ? 'right' : 'left';
  function work() {
    const it = item(), q = g(); phase('work'); r.rep = 0; Sound.chime(); r.cueAt = 0;
    if (it.reps) {
      r.total = it.reps; r.left = 0; const lines = q.steps.filter(s => s[1] > 0 || q.steps.length < 3);
      setText('.cue', say(lines[0] ? lines[0][0] : q.steps[0][0]));
      Stage.run(Motion.reps(it.id, it.reps), { on: (t, x) => {
        if (!r || r.phase !== 'work') return; if (t === 'end') return next();
        if (t === 'leave' && r.rep < 1) { const s = q.steps.find(k => k[1] === x.to && k[1] !== 0) || (x.to === 0 && q.steps[q.steps.length - 1][1] === 0 ? q.steps[q.steps.length - 1] : null); if (s) setText('.cue', say(s[0])); }
        if (t === 'arrive' && x.last) { r.rep = x.rep; ui(); const n = it.reps, k = x.rep, tip = q.form[(k / 2 - 1) | 0]; if (k < n) { Sound.say(k === n - 1 ? 'Last one' : k % 2 === 0 && tip && k <= 6 ? `${k}. ${say(tip)}` : String(k)); if (k % 2 === 0 && tip && k <= 6) setText('.cue', say(tip)); } }
      } });
    } else {
      r.total = r.left = it.hold; r.hold = false; const k = q.steps.filter(s => s[1] > 0), first = k[0] || q.steps[0]; setText('.cue', say(first[0])); Sound.say(it.hold > 45 ? 'Settle in, and breathe slowly.' : `Move in slowly, and hold for ${it.hold} seconds.`, { add: true });
      Stage.run(Motion.hold(it.id, it.hold), { on: (t, x) => { if (!r || r.phase !== 'work') return; if (t === 'end') return next(); if (t === 'leave' && x.to > 1) { const s = q.steps.find(k => k[1] === x.to); if (s) { setText('.cue', say(s[0])); Sound.say(say(s[0])); } } if (t === 'arrive') { r.hold = !!x.stay; if (x.stay && !r.cueAt) { r.cueAt = 1; Stage.restartBreath(); } } } });
    }
  }
  function next() { // what comes after this side or round
    const it = item(); Sound.chime(396, 2.2);
    if (r.n + 1 < r.order.length) { r.n++; phase('side'); if (g().one) poster(); Stage.show(it.id, { side: side() }); r.total = r.left = SEC.side; const t = `Now the ${word()} side.`; const z = r.sides.sore === side() && r.sides.area[side()], u = z ? `${t} Go gently, it uses ${P.your(P.base(z), { [z]: 1 }).replace('your ', 'your sore ')}.` : t; setText('.cue', u); Sound.say(u); return; }
    if (r.set < it.sets) { r.set++; r.n = 0; phase('rest'); if (g().one && sided()) poster(); Stage.show(it.id, { side: side() }); r.total = r.left = SEC.rest; setText('.cue', `Rest and breathe. Round ${r.set} of ${it.sets} is next.`); Sound.say('Rest. Then once more.'); return; }
    if (!r.done.includes(it.id)) r.done.push(it.id); step(1);
  }
  function step(d) { const to = r.i + d; if (to >= r.plan.items.length) return finish(); r.i = Math.max(0, to); enter(d > 0 ? 'next' : 'back'); }

  // ---------------------------------------------------------------- the clock
  function tick(now) {
    raf = 0; if (!r) return; raf = requestAnimationFrame(tick); const dt = Math.min(0.25, (now - last) / 1000); last = now; if (document.hidden) away();
    if (!r.paused && !r.end) {
      r.active += dt; const was = Math.ceil(r.left);
      if (r.phase === 'watch') r.left = Math.max(0, r.left - dt);
      else if (['set', 'side', 'rest'].includes(r.phase)) { r.left -= dt; if (Math.ceil(r.left) !== was && r.left <= 3 && r.left > 0) Sound.tick(); if (r.left <= 0) { r.left = 0; work(); } }
      else if (r.phase === 'work' && item().hold && r.hold) {
        r.left = Math.max(0, r.left - dt); const b = Stage.breath(), t = r.total - r.left; if (t > 4) setText('.cue', t < 12 ? say(g().form[0]) : r.left < 4 && r.total > 12 ? 'And slowly come out.' : b.phase === 'in' ? 'Breathe in…' : 'Breathe out…');
        if (r.cueAt === 1 && t > 4.5) { r.cueAt = 2; Sound.say(say(g().form[0])); } if (r.cueAt === 2 && t > r.total / 2 && r.total >= 20) { r.cueAt = 3; Sound.say(r.total >= 40 ? 'Halfway. Keep breathing slowly.' : 'Halfway'); } if (r.cueAt < 4 && r.left < 3 && r.total > 12) { r.cueAt = 4; Sound.say('And slowly come out.'); }
      }
      ring();
    }
  }
  const reading = () => r.phase === 'watch' || r.phase === 'set';
  function ring() {
    const it = item(), a = $('.ring', box); if (!a) return; let big, small = '', part;
    if (r.phase === 'work' && it.reps) { big = r.rep; small = `of ${it.reps}`; part = r.rep / it.reps; } else { big = Math.ceil(r.left); small = 'sec'; part = r.total ? r.left / r.total : 0; }
    const out = r.phase === 'work' && !!it.hold && r.left <= 0; a.classList.toggle('done', out); if (out) { small = ''; part = 1; } setText('.ring b', String(big)); setText('.ring small', small); $('.arc', box).style.strokeDashoffset = 100 - 100 * Math.min(1, Math.max(0, part)); a.setAttribute('aria-label', out ? 'Done' : `${big} ${small}`);
  }
  function ui() {
    const it = item(), b = $('.badge', box), rd = $('[data-ready]', box), S = { watch: 'Starts by itself', set: 'Get set', work: it.sets > 1 ? `Round ${r.set} of ${it.sets}` : it.reps ? 'Follow along' : 'Hold and breathe', side: 'Change sides', rest: 'Rest' }; setText('.phase', r.paused ? 'Paused' : S[r.phase]);
    b.hidden = !sided(); if (sided()) b.textContent = side() === 'R' ? 'Right side' : 'Left side'; rd.innerHTML = r.phase === 'work' ? `${icon('bulb')}Make it easier` : 'Start now'; rd.classList.remove('main');
    const p = $('[data-pause]', box); p.innerHTML = icon(r.paused ? 'play' : 'pause'); p.setAttribute('aria-label', r.paused ? 'Carry on' : 'Pause'); box.firstChild.classList.toggle('paused', r.paused); ring();
  }
  const bar = () => { $('.bar', box).innerHTML = r.plan.items.map((x, i) => `<i class="${i < r.i ? 'done' : i === r.i ? 'now' : ''}"></i>`).join(''); };
  const legend = q => [['work', 'work'], ['stretch', 'stretch']].flatMap(([k, c]) => q[k].slice(0, 3).map(m => `<li class="${c}">${NAMES[m][0]}</li>`)).slice(0, 4).join('');
  const voice = () => { const b = $('[data-voice]', box), on = Store.data.voice; b.innerHTML = icon(on ? 'sound' : 'mute'); b.setAttribute('aria-label', on ? 'Turn the voice off' : 'Turn the voice on'); };
  function pause(p) { if (!r || r.paused === p) return; r.paused = p; Stage.pause(p); if (p) Sound.hush(); ui(); }
  // A call or a locked screen pauses the session; it carries on by itself when she comes back
  const away = () => { if (r && !r.paused && !r.end) { pause(true); r.away = true; } };
  const back = () => { if (document.hidden) return away(); if (r && r.away) { r.away = false; if (!document.querySelector('dialog[open]')) { last = performance.now(); pause(false); } } };
  const save = () => { if (!r.practice) Store.save({ live: { plan: r.plan, i: r.i, done: r.done, day: Store.day() } }); };

  // ---------------------------------------------------------------- buttons
  function click(e) {
    const b = e.target.closest('button'); if (!b || !r) return; const q = b.dataset; r.away = false; Sound.unlock();
    if ('pause' in q) pause(!r.paused); else if ('next' in q) { pause(false); step(1); } else if ('prev' in q) { pause(false); step(r.phase === 'watch' ? -1 : 0); }
    else if ('ready' in q) { pause(false); if (r.phase === 'work') easier(); else { Sound.hush(); r.left = 0; work(); } }
    else if ('voice' in q) { Store.save({ voice: !Store.data.voice }); if (!Store.data.voice) Sound.hush(); else Sound.say('The voice is on.'); voice(); U.toast(Store.data.voice ? 'Voice on' : 'Voice off'); }
    else if ('quit' in q) quit(); else if ('hurt' in q) hurt();
  }
  const keys = e => { if (!r || r.end || document.querySelector('dialog[open]')) return; if (e.key === 'Escape') quit(); else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); pause(!r.paused); } else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); };
  function easier() { const t = say(g().easy); setText('.cue', t); Sound.say(t); U.toast(t); }   // she adjusts while the move goes on

  // Something hurts: ask where, then change this move and every later one that uses that area
  function hurt() {
    pause(true); const q = g(), near = Object.keys(q.load).sort((a, b) => q.load[b] - q.load[a]).slice(0, 5), zones = near.flatMap(z => ZONES[z][1] ? [z + 'L', z + 'R'] : [z]); let z = null, lv = 2;
    const d = U.sheet(`<h2>What hurts?</h2><p>We’ll change the session to spare it.</p><div class="grid2">${zones.map(k => `<button class="chip" data-z="${k}" aria-pressed="false">${U.zoneName(k)}</button>`).join('')}<button class="chip" data-other>Somewhere else</button></div>
      <h3>How much?</h3><div class="levels two"><button class="s2" data-l="2" aria-pressed="true"><i></i>It’s sore</button><button class="s3" data-l="3" aria-pressed="false"><i></i>Sharp or strong</button></div><p class="adv red" hidden></p>
      <button class="btn main wide" data-fix disabled>Change my session</button><div class="pair"><button class="btn" data-skip>Just skip this one</button><button class="btn" data-stop>Stop for today</button></div>`, { label: 'This hurts', onclose: v => { if (!v && r) ui(); } });
    const all = () => { $('.grid2', d).innerHTML = Object.keys(ZONES).flatMap(k => ZONES[k][1] ? [k + 'L', k + 'R'] : [k]).map(k => `<button class="chip" data-z="${k}" aria-pressed="false">${U.zoneName(k)}</button>`).join(''); };
    const show = () => { for (const b of $$('[data-z]', d)) b.setAttribute('aria-pressed', b.dataset.z === z); for (const b of $$('[data-l]', d)) b.setAttribute('aria-pressed', +b.dataset.l === lv); $('[data-fix]', d).disabled = !z; const a = $('.adv', d); a.hidden = !(z && (lv === 3 || P.base(z) === 'chest')); if (z) a.innerHTML = `${icon('shield')}<span>${P.ADVICE[P.base(z)][1]}</span>`; };
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset;
      if (k.z) { z = k.z; show(); } else if (k.l) { lv = +k.l; show(); } else if ('other' in k) all(); else if ('skip' in k) { d.shut(1); pause(false); step(1); } else if ('stop' in k) { d.shut(1); finish(); }
      else if ('fix' in k) { d.shut(1); const sore = { ...Store.data.sore, [z]: Math.max(lv, Store.data.sore[z] || 0) }; Store.save({ sore, soreDay: Store.day() }); for (const k in Store.data.open) if (P.base(k) === P.base(z)) delete Store.data.open[k]; Store.save({}); r.ctx = { ...r.ctx, sore, open: Store.data.open };
        if (lv === 3 && P.base(z) === 'chest') { finish(true); return; } const was = item().id; if (r.practice) { U.toast('Rest that today. It’s marked as sore.'); return leave(); }
        const ch = P.adjust(r.plan, r.i, r.ctx); if (!r.plan.items[r.i]) return finish(); U.toast(ch.length ? `${ch.length === 1 ? 'One move' : ch.length + ' moves'} changed, to spare ${P.your(P.base(z), sore)}` : 'The rest of the session already spares it'); pause(false); if (item().id === was) step(1); else enter('next'); } });
  }
  function quit() {
    pause(true); if (r.practice) return leave(); const n = r.done.length;
    const d = U.sheet(`<h2>Stop here?</h2><p>${n ? `You’ve done ${n} of ${r.plan.items.length} moves. That counts.` : 'You can start again whenever you like.'}</p><button class="btn main wide" data-close>Keep going</button><div class="pair">${n ? '<button class="btn" data-save>Finish and save</button>' : ''}<button class="btn" data-leave>Leave</button></div>`, { label: 'Stop the session', onclose: v => { if (!v) pause(false); } });
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('save' in b.dataset) { d.shut(1); finish(); } else if ('leave' in b.dataset) { d.shut(1); leave(); } });
  }
  function leave(to) { Sound.hush(); Sound.awake(false); Sound.onfail = null; setTimeout(() => { if (!r) Sound.release(); }, 3500); removeEventListener('keydown', keys); document.removeEventListener('visibilitychange', back); if (raf) cancelAnimationFrame(raf); raf = 0; r = null; box.hidden = true; box.replaceChildren(); document.body.classList.remove('playing'); Y.App.show(to); }

  // ---------------------------------------------------------------- the end of a session
  function finish(alarm) {
    Sound.hush(); Sound.awake(false); if (r.practice) { U.toast(`${g().name}: well done`); return leave(); }
    const ids = r.done, mins = Math.max(1, Math.round(r.active / 60)), d = Store.data; r.end = true; if (!ids.length) { Store.save({ live: null }); return leave('today'); }
    const work = [...new Set(ids.flatMap(i => G[i].work))], stretch = [...new Set(ids.flatMap(i => G[i].stretch))].filter(m => !work.includes(m)); Sound.chime(528, 3); Sound.say(`Well done${d.name ? ', ' + d.name : ''}.`);
    const entry = { day: Store.day(), at: Date.now(), goal: r.plan.goal, mins, ids, of: r.plan.items.length, sore: { ...d.sore }, feel: '' }; Store.save({ log: [...d.log, entry], live: null });
    const names = a => { const n = a.map(m => NAMES[m][0].toLowerCase()); return n.length > 6 ? n.slice(0, 6).join(', ') + ' and more' : P.list(n); };
    box.replaceChildren(el(`<section class="finish"><div class="sky"><h1>Well done${d.name ? ', ' + esc(d.name) : ''}</h1><p class="lead">${ids.length} move${ids.length === 1 ? '' : 's'} in ${mins} minute${mins === 1 ? '' : 's'}</p><div class="stage" role="img" aria-label="The muscles you used, front and back"></div></div>
      <div class="page">${alarm ? `<div class="card alarm"><p>${icon('shield')}<span>${P.ADVICE.chest[1]} Call 112, 911 or 999.</span></p></div>` : ''}<ul class="key">${work.length ? `<li class="work"><b>Strengthened</b> ${names(work)}</li>` : ''}${stretch.length ? `<li class="stretch"><b>Stretched</b> ${names(stretch)}</li>` : ''}</ul>
        <h2>How was it?</h2><div class="feel3"><button class="btn" data-feel="easy">Too easy</button><button class="btn" data-feel="right">Just right</button><button class="btn" data-feel="hard">Too hard</button></div><p class="hint" id="after" hidden></p>
        <div class="pair"><button class="btn" data-spot>Mark a sore spot</button><button class="btn main" data-ok>Done</button></div></div></section>`));
    Stage.mount($('.stage', box), { spin: false }); Stage.figure({ twin: true, muscles: { work, stretch } }); scrollTo(0, 0);
    box.firstChild.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.feel) { const f = b.dataset.feel, was = entry.feel; if (!was) entry.was = d.level; const level = P.feedback(entry.was, f); entry.feel = f; Store.save({ level, log: Store.data.log }); for (const x of $$('[data-feel]', box)) x.setAttribute('aria-pressed', x === b);
        const a = $('#after', box); a.hidden = false; a.textContent = f === 'hard' ? (Math.round(entry.was) ? 'Thank you. Next time will have fewer repetitions and shorter holds.' : 'Thank you. These are already the gentlest versions, so next time try 10 minutes, or choose “Ease soreness”.') : f === 'easy' ? (P.cap(level) > P.cap(entry.was) ? 'Good to know. Next time brings in some stronger moves.' : Math.round(level) > Math.round(entry.was) ? 'Good to know. Next time has a few more repetitions.' : 'Good to know. Say “too easy” again next time and it will step up.') : 'Lovely. The next one will feel much the same.'; }
      else if ('spot' in b.dataset || 'ok' in b.dataset) leave('spot' in b.dataset ? 'today' : 'progress'); });
  }
})();
