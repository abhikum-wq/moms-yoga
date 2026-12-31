/* library.js: the list of all moves, and the page that teaches one move. */
(function () {
  'use strict';
  const Y = globalThis.Y, { Store, Planner: P, Stage, Guide: G, Moves, UI: U, Muscles: { NAMES, ZONES } } = Y, { esc, el, $, $$, icon } = U;

  // ---------------------------------------------------------------- turning a move into a list of steps for the figure
  const Mo = Y.Motion = {
    // through the written steps, slowly, one position at a time
    walk: (id, short) => (short ? G[id].steps.slice(0, 1) : G[id].steps).map(([t, f], i) => ({ to: f, move: Math.max(1.1, (G[id].pace || [1.6])[0]), hold: Math.max(1, P.stepSec(t) - 1.4), step: i })),
    // n repetitions at the right speed; starts from position 0
    reps: (id, n) => {
      const L = P.loop(id), W = P.pauses(id), g = G[id], out = []; if (L[0] !== 0) out.push({ to: L[0], move: g.pace[0], hold: W[0] });
      for (let r = 1; r <= n; r++) for (let i = 1; i <= L.length; i++) { const k = i % L.length; out.push({ to: L[k], move: g.pace[0], hold: W[k], rep: r, last: i === L.length }); }
      if (L[0] !== 0) out.push({ to: 0, move: g.pace[0], hold: 0.3 }); return out;
    },
    // into the stretch, stay, and slowly out; the time is shared when there is more than one position
    hold: (id, secs) => { const n = Moves[id].frames.length - 1, out = []; if (!n) return [{ to: 0, move: 1, hold: secs, stay: true }]; for (let f = 1; f <= n; f++) out.push({ to: f, move: 2, hold: secs / n, stay: true }); out.push({ to: 0, move: 2, hold: 0.4 }); return out; }
  };
  const demo = id => G[id].reps ? Mo.reps(id, 3) : Mo.hold(id, 6 * Math.max(1, Moves[id].frames.length - 1));

  // ---------------------------------------------------------------- all moves
  const L = Y.Library = { kind: '', pos: '', zone: '', text: '', scroll: 0 };
  const KINDS = [['', 'All'], ['strength', 'Strength'], ['stretch', 'Flexibility'], ['mobility', 'Gentle'], ['balance', 'Balance'], ['rest', 'Rest']], POSN = [['', 'Anywhere'], ['stand', 'Standing'], ['mat', 'On the mat'], ['kit', 'With dumbbells']];
  const words = id => { const g = G[id]; return [g.name, g.sk, Y.KIND[g.kind], Y.where(id), ...[...g.work, ...g.assist, ...g.stretch].flatMap(m => NAMES[m].slice(0, 2))].join(' ').toLowerCase(); };
  const match = id => { const g = G[id]; return (!L.kind || g.kind === L.kind) && (!L.pos || (L.pos === 'mat' ? ['kneel', 'floor'].includes(g.pos) : L.pos === 'kit' ? g.kit : g.pos === L.pos)) && (!L.zone || ((g.help[L.zone] || 0) >= 1 && (g.load[L.zone] || 0) < 2)) && L.text.toLowerCase().split(/\s+/).every(w => words(id).includes(w)); };
  const chips = (name, a, v) => `<div class="scroll" role="group" aria-label="${name === 'kind' ? 'Type of move' : 'Position'}">${a.map(([k, t]) => `<button class="chip" data-f="${name}" data-v="${k}" aria-pressed="${v === k}">${t}</button>`).join('')}</div>`;
  L.render = main => {
    const root = el(`<section class="page moves"><div class="head"><h1>All moves</h1><a class="round" href="#you" aria-label="About you and settings">${icon('you')}</a></div>
      <label class="find">${icon('search')}<input id="find" type="search" placeholder="Search, such as knee" aria-label="Search moves" autocomplete="off" value="${esc(L.text)}"></label>
      ${chips('kind', KINDS, L.kind)}${chips('pos', POSN, L.pos)}
      <label class="pick">Good for a sore <select id="zone"><option value="">any area</option>${Object.keys(ZONES).map(z => `<option value="${z}"${L.zone === z ? ' selected' : ''}>${ZONES[z][0].toLowerCase()}</option>`).join('')}</select></label>
      <p class="need" role="status" id="count"></p><div class="tiles"></div></section>`);
    main.replaceChildren(root); const list = () => { const ids = Object.keys(G).filter(match).sort((a, b) => L.zone ? G[b].help[L.zone] - G[a].help[L.zone] : 0), c = Store.ctx({ goal: 'both' }); $('#count', root).textContent = ids.length ? `${ids.length} move${ids.length === 1 ? '' : 's'}` : 'Nothing matches. Try another word or area.';
      $('.tiles', root).innerHTML = ids.map(id => { const w = P.blocked(id, c), off = w && w.type === 'care' ? 'Not with ' + Y.CARE[w.key][0].toLowerCase() : w && w.type === 'sore' ? `Rest ${P.your(w.key, c.sore)}` : ''; return `<a class="tile" href="#move-${id}">${U.pic(id)}<b>${G[id].name}</b><small class="${off ? 'off' : U.tone(G[id])}">${off || `${Y.KIND[G[id].kind]}, ${Y.POS[G[id].pos].toLowerCase()}`}</small></a>`; }).join(''); };
    list();
    root.addEventListener('input', e => { if (e.target.id === 'find') { L.text = e.target.value; list(); } }); root.addEventListener('change', e => { if (e.target.id === 'zone') { L.zone = e.target.value; list(); } });
    root.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; L[b.dataset.f] = b.dataset.v; for (const x of $$(`[data-f="${b.dataset.f}"]`, root)) x.setAttribute('aria-pressed', x === b); list(); });
    requestAnimationFrame(() => scrollTo(0, L.scroll));
  };
  L.leave = () => { L.scroll = scrollY; };

  // ---------------------------------------------------------------- one move, taught step by step
  const M = Y.MovePage = {}; let id = '', side = 'L', mode = 'steps', root = null, seen = 0;
  M.render = (main, move) => {
    id = move; const g = G[id], mv = Moves[id], c = Store.ctx({ goal: 'both' }), w = P.blocked(id, c), kind = U.tone(g); side = 'L'; mode = 'steps';
    const hard = Object.keys(g.load).filter(z => g.load[z] >= 2), say = t => Y.sideText(esc(t), side);
    const note = w && w.type === 'care' ? `You told the app: ${Y.CARE[w.key][0].toLowerCase()}. It leaves this move out of your sessions.` : w && w.type === 'sore' ? `This asks ${['', 'something', 'quite a bit', 'a lot'][w.load]} of ${P.your(w.key, c.sore)}, so it is left out today.` : '';
    root = el(`<section class="move">
      <div class="sky"><div class="head"><button class="round" data-back aria-label="Back">${icon('back')}</button>
        <div class="seg" role="group" aria-label="View"><button data-mode="steps" aria-pressed="true"><span>Steps</span></button><button data-mode="flow" aria-pressed="false"><span>Motion</span></button><button data-mode="muscles" aria-pressed="false"><span>Muscles</span></button></div>
        <button class="round" data-spin aria-label="Turn the figure">${icon('turn')}</button></div>
        <div class="stage" role="img" aria-label="Moving figure showing ${esc(g.name)}"></div>
        <div class="tools">${mv.sides ? `<button class="pill" data-side>${icon('swap')}<span>Left side</span></button>` : '<span></span>'}<button class="pill" data-hold>${icon('pause')}<span>Pause</span></button></div></div>
      <div class="page"><h1>${g.name}</h1><p class="sk">${esc(g.sk)}</p>
        <p class="facts"><span class="${kind}">${Y.KIND[g.kind]}</span><span>${Y.where(id)}</span><span>${['', 'Gentle', 'Medium', 'Stronger'][g.level]}</span><span>${U.usual(id)}</span></p>
        ${g.kit ? `<p class="hint">${Y.KIT}</p>` : ''}${note ? `<div class="card warn"><p>${icon('shield')}<span>${note}</span></p></div>` : ''}
        <ul class="key" aria-label="Muscles used">${U.key(g)}</ul>
        <h2>How to do it</h2><ol class="steps">${g.steps.map(([t], i) => `<li><button data-step="${i}"><span data-t="${esc(t)}">${say(t)}</span></button></li>`).join('')}</ol>
        <p class="feel"><b>Where you feel it:</b> <span data-t="${esc(g.feel)}">${say(g.feel)}</span>.</p>
        <p class="feel"><b>Breathing:</b> ${g.kind === 'strength' || g.kind === 'balance' ? (g.reps ? 'breathe out as you work and in as you return. Never hold your breath.' : 'slow and steady the whole time. Never hold your breath.') : g.kind === 'mobility' ? 'let each movement follow one slow breath.' : 'slow and easy through your nose. Let each breath out soften you a little more.'}</p>
        <h2>Get it right</h2><ul class="ticks">${g.form.map(t => `<li>${icon('check')}<span data-t="${esc(t)}">${say(t)}</span></li>`).join('')}</ul>
        <h2>Not like this</h2><ul class="ticks no">${g.wrong.map(t => `<li>${icon('close')}<span>${esc(t)}</span></li>`).join('')}</ul>${mv.bad ? `<button class="btn wide" data-bad aria-pressed="false">Show me the mistake</button>` : ''}
        <h2>Make it suit you</h2><dl class="suit"><div><dt>Easier</dt><dd data-t="${esc(g.easy)}">${say(g.easy)}</dd></div><div><dt>Stronger</dt><dd data-t="${esc(g.hard)}">${say(g.hard)}</dd></div>${Object.entries(g.tips).map(([k, t]) => `<div><dt>${Y.CARE[k][0]}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>
        ${g.no.length || hard.length ? `<h2>Leave it out</h2><ul class="ticks no">${g.no.map(k => `<li>${icon('shield')}<span>If ${Y.CARE[k][2]}</span></li>`).join('')}${hard.length ? `<li>${icon('hurt')}<span>When ${hard.length > 1 ? 'any of these is' : 'this is'} quite sore: ${P.list(hard.map(z => ZONES[z][0].toLowerCase())).replace(/ and ([^,]*)$/, ' or $1')}</span></li>` : ''}</ul>` : ''}
        <div class="go"><button class="btn main big" data-try>${icon('play')}Try it now</button></div>
      </div></section>`);
    main.replaceChildren(root); Stage.mount($('.stage', root), { onTurn: null }); start(); root.addEventListener('click', click);
  };
  M.leave = () => { root = null; };
  const mark = i => { for (const b of $$('[data-step]', root)) b.setAttribute('aria-current', +b.dataset.step === i ? 'step' : 'false'); };
  function start() {
    if (!root) return; const st = $('.stage', root), b = $('[data-bad]', root); root.classList.remove('wrong'); if (b) { b.setAttribute('aria-pressed', 'false'); b.textContent = 'Show me the mistake'; }
    for (const x of $$('[data-mode]', root)) x.setAttribute('aria-pressed', x.dataset.mode === mode); $('[data-spin]', root).hidden = $('[data-hold]', root).hidden = mode === 'muscles'; hold(false); $$('.view', st).forEach(x => x.remove());
    if (!Stage.ready && !Stage.init()) { st.innerHTML = U.pic(id); st.classList.add('flat'); return; }
    if (mode === 'muscles') { Stage.figure({ twin: true, muscles: G[id], right: side === 'R', zoom: 1.05 }); st.append(el('<span class="view">Front</span>'), el('<span class="view b">Back</span>')); mark(-1); return; }
    Stage.show(id, { side }); play();
  }
  const play = () => { if (mode === 'steps') { const s = Mo.walk(id); mark(0); Stage.run([...s, { to: s[0].to, move: 1.4, hold: 0.6 }], { loop: true, on: (t, g) => { if (root && g && g.step !== undefined) mark(g.step); } }); } else { mark(-1); Stage.run(demo(id), { loop: true }); } };
  function hold(p) { const b = $('[data-hold]', root); if (!b) return; Stage.pause(p); b.innerHTML = p ? `${icon('play')}<span>Play</span>` : `${icon('pause')}<span>Pause</span>`; b.dataset.on = p ? '1' : ''; }
  function click(e) {
    const m = e.target.closest('.mus'); if (m) return only(m.dataset.m); const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
    if ('back' in q) { if (Y.App.came) history.back(); else location.hash = 'moves'; }
    else if (q.mode) { mode = q.mode; start(); scrollTo({ top: 0, behavior: 'smooth' }); }
    else if ('spin' in q) Stage.turn(Stage.view.az + 90);
    else if ('hold' in q) { if (Stage.lone) { Stage.lone = false; start(); } else hold(!q.on); }
    else if ('side' in q) { side = side === 'L' ? 'R' : 'L'; $('span', b).textContent = side === 'L' ? 'Left side' : 'Right side'; for (const s of $$('[data-t]', root)) s.textContent = Y.sideText(s.dataset.t, side); start(); }
    else if (q.step) { if (mode !== 'steps' || root.classList.contains('wrong')) { mode = 'steps'; start(); } const i = +q.step; mark(i); Stage.goto(G[id].steps[i][1]); hold(true); Stage.pause(false); Stage.lone = true; $('.sky', root).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if ('bad' in q) { const on = b.getAttribute('aria-pressed') !== 'true'; mode = 'steps'; if (!on) return start(); start(); Stage.show(id, { side, bad: true, bare: true }); root.classList.add('wrong'); b.setAttribute('aria-pressed', 'true'); b.textContent = 'Show me the right way'; mark(-1); const n = Moves[id].frames.length; $('.stage', root).append(el('<span class="view w">Not like this</span>')); Stage.run([{ to: n - 1, move: 0.9, hold: 0.7 }, { to: n, move: 1.3, hold: 3 }], { loop: true }); scrollTo({ top: 0, behavior: 'smooth' }); }
    else if ('try' in q) Y.Player.start({ items: [{ ...P.item(id, Store.ctx({ goal: 'both' }), 'main'), known: false }], practice: true });
  }
  // Tap a muscle name to see just that one
  function only(m) {
    if (mode !== 'muscles') { mode = 'muscles'; start(); scrollTo({ top: 0, behavior: 'smooth' }); } const g = G[id], k = ['work', 'assist', 'stretch'].find(x => g[x].includes(m));
    Stage.setMask(Y.Muscles.paint({ [k]: [m], one: g.one }, side === 'R')); Stage.redraw(); for (const b of $$('.mus', root)) b.setAttribute('aria-pressed', b.dataset.m === m); clearTimeout(seen); seen = setTimeout(() => { if (root && mode === 'muscles') { Stage.setMask(Y.Muscles.paint(g, side === 'R')); Stage.redraw(); for (const b of $$('.mus', root)) b.removeAttribute('aria-pressed'); } }, 3500);
  }
})();
